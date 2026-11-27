import crypto from 'crypto';
import dotenv from 'dotenv';
import express, {type NextFunction, type Request, type Response} from 'express';
import path from 'path';
import {fileURLToPath} from 'url';
import {createServer as createViteServer} from 'vite';
import {
  authenticateAdmin,
  bootstrapFirstAdmin,
  getAdminAuthState,
  revokeSessionToken,
  verifySessionToken,
} from './src/lib/adminAuth.ts';
import {getSupabaseAdminClient, getSupabaseClient, getSupabaseStatus} from './src/lib/supabaseServer.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DEDUP_WINDOW_MS = 5 * 60 * 1000;
const recentSubmissions = new Map<string, number>();

function isDuplicateSubmission(dedupHash: string): boolean {
  const now = Date.now();
  for (const [key, timestamp] of recentSubmissions.entries()) {
    if (now - timestamp > DEDUP_WINDOW_MS) {
      recentSubmissions.delete(key);
    }
  }
  const previous = recentSubmissions.get(dedupHash);
  return Boolean(previous && now - previous <= DEDUP_WINDOW_MS);
}

function markSubmission(dedupHash: string): void {
  recentSubmissions.set(dedupHash, Date.now());
}

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

function isValidFutureOrTodayDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  const today = new Date();
  const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const maxUtc = todayUtc + 180 * 24 * 60 * 60 * 1000;
  return parsed.getTime() >= todayUtc && parsed.getTime() <= maxUtc;
}

function generateReferenceCode(prefix: string): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${datePart}-${randomPart}`;
}

function buildDedupHash(parts: string[]): string {
  return crypto
    .createHash('sha256')
    .update(parts.map((p) => p.toLowerCase().trim()).join('|'))
    .digest('hex');
}

const ALLOWED_APPOINTMENT_STATUSES = ['pending_confirmation', 'confirmed', 'completed', 'cancelled'] as const;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function extractBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice(7).trim() || undefined;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({
      success: false,
      message: 'Your admin session is missing or expired. Please sign in again.',
    });
    return;
  }
  res.locals.adminUser = payload.sub;
  next();
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(express.json({limit: '32kb'}));

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    const supabase = getSupabaseStatus();
    res.json({
      status: 'ok',
      supabaseConfigured: supabase.configured,
      supabaseHost: supabase.host,
      keyKind: supabase.keyKind,
      envFlags: supabase.envFlags,
    });
  });

  app.post('/api/appointments', async (req: Request, res: Response) => {
    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        res.status(503).json({
          success: false,
          message:
            'Supabase database connection is not configured yet. Please set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in Secrets.',
        });
        return;
      }

      const body = req.body ?? {};
      const patientName = sanitizeText(body.patientName, 120);
      const mobile = sanitizeText(body.mobile, 30);
      const email = sanitizeText(body.email, 160).toLowerCase();
      const ageNum = Number(body.age);
      const gender = sanitizeText(body.gender, 30);
      const speciality = sanitizeText(body.speciality, 100);
      const doctor = sanitizeText(body.doctor, 120) || 'First Available Specialist';
      const preferredDate = sanitizeText(body.preferredDate, 20);
      const preferredTime = sanitizeText(body.preferredTime, 40);
      const consultationType = body.consultationType === 'online' ? 'online' : 'in-person';
      const reason = sanitizeText(body.reason, 800);
      const consentGiven = body.consent === true;

      const errors: Record<string, string> = {};
      if (patientName.length < 2) errors.patientName = 'Please enter the patient full name.';
      if (!isValidPhone(mobile)) errors.mobile = 'Please enter a valid mobile number (7 to 15 digits).';
      if (!isValidEmail(email)) errors.email = 'Please enter a valid email address.';
      if (!Number.isInteger(ageNum) || ageNum < 0 || ageNum > 120) {
        errors.age = 'Please enter a valid age between 0 and 120.';
      }
      if (!['Male', 'Female', 'Other', 'Prefer not to say'].includes(gender)) {
        errors.gender = 'Please select a gender option.';
      }
      if (speciality.length < 2) errors.speciality = 'Please select a medical speciality.';
      if (!isValidFutureOrTodayDate(preferredDate)) {
        errors.preferredDate = 'Please choose a valid appointment date from today onward.';
      }
      if (preferredTime.length < 3) errors.preferredTime = 'Please select a preferred appointment time.';
      if (reason.length < 5) {
        errors.reason = 'Please provide a brief reason for your visit (at least 5 characters).';
      }
      if (!consentGiven) {
        errors.consent = 'Patient privacy and scheduling consent is required.';
      }

      if (Object.keys(errors).length > 0) {
        res.status(400).json({
          success: false,
          message: 'Please review the highlighted fields and try again.',
          errors,
        });
        return;
      }

      const dedupHash = buildDedupHash([
        'apt',
        patientName,
        mobile.replace(/\D/g, ''),
        email,
        speciality,
        doctor,
        preferredDate,
        preferredTime,
      ]);

      if (isDuplicateSubmission(dedupHash)) {
        res.status(409).json({
          success: false,
          message:
            'A matching appointment request was already received in the last few minutes. Our scheduling desk will contact you shortly.',
        });
        return;
      }

      const referenceCode = generateReferenceCode('APT');
      const submittedAt = new Date().toISOString();

      // Insert with minimal return so anon/publishable RLS INSERT-only policy works without exposing SELECT
      const {error} = await supabase.from('hospital_appointments').insert([
        {
          reference_code: referenceCode,
          patient_name: patientName,
          mobile,
          email,
          age: ageNum,
          gender,
          speciality,
          doctor,
          preferred_date: preferredDate,
          preferred_time: preferredTime,
          consultation_type: consultationType,
          reason,
          consent_given: true,
          status: 'pending_confirmation',
          dedup_hash: dedupHash,
          submitted_at: submittedAt,
        },
      ]);

      if (error) {
        console.error('Supabase appointment insert error:', error.code, error.message);
        if (error.code === 'PGRST205' || error.code === '42P01') {
          res.status(503).json({
            success: false,
            message:
              'The Supabase hospital_appointments table has not been created yet. Please run supabase/schema.sql in your Supabase SQL Editor.',
          });
          return;
        }
        if (error.code === '42501') {
          res.status(503).json({
            success: false,
            message: `Supabase row-level security blocked the insert (${error.message}). Please apply supabase/schema.sql.`,
          });
          return;
        }
        res.status(500).json({
          success: false,
          message: `Could not save appointment to Supabase (${error.code || 'DB_ERROR'}: ${error.message}).`,
        });
        return;
      }

      markSubmission(dedupHash);

      res.status(201).json({
        success: true,
        storage: 'supabase',
        referenceCode,
        status: 'pending_confirmation',
        submittedAt,
        message:
          'Your appointment request has been securely saved in our database. Our Patient Coordination Desk will confirm your slot by phone or email.',
      });
    } catch (error) {
      console.error('Appointment submission error:', error);
      res.status(500).json({
        success: false,
        message: 'We could not process your request right now. Please try again or call our reception desk.',
      });
    }
  });

  app.post('/api/enquiries', async (req: Request, res: Response) => {
    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        res.status(503).json({
          success: false,
          message:
            'Supabase database connection is not configured yet. Please set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in Secrets.',
        });
        return;
      }

      const body = req.body ?? {};
      const name = sanitizeText(body.name, 120);
      const email = sanitizeText(body.email, 160).toLowerCase();
      const phone = sanitizeText(body.phone, 30);
      const subject = sanitizeText(body.subject, 160);
      const message = sanitizeText(body.message, 1500);

      const errors: Record<string, string> = {};
      if (name.length < 2) errors.name = 'Please enter your name.';
      if (!isValidEmail(email)) errors.email = 'Please enter a valid email address.';
      if (!isValidPhone(phone)) errors.phone = 'Please enter a valid phone number.';
      if (subject.length < 3) errors.subject = 'Please enter a subject.';
      if (message.length < 10) errors.message = 'Please enter a message (at least 10 characters).';

      if (Object.keys(errors).length > 0) {
        res.status(400).json({
          success: false,
          message: 'Please check the form fields and try again.',
          errors,
        });
        return;
      }

      const dedupHash = buildDedupHash(['enq', name, email, subject, message]);
      if (isDuplicateSubmission(dedupHash)) {
        res.status(409).json({
          success: false,
          message: 'This enquiry was already submitted moments ago. Our team will respond shortly.',
        });
        return;
      }

      const referenceCode = generateReferenceCode('ENQ');
      const submittedAt = new Date().toISOString();

      const {error} = await supabase.from('hospital_enquiries').insert([
        {
          reference_code: referenceCode,
          name,
          email,
          phone,
          subject,
          message,
          dedup_hash: dedupHash,
          submitted_at: submittedAt,
        },
      ]);

      if (error) {
        console.error('Supabase enquiry insert error:', error.code, error.message);
        if (error.code === 'PGRST205' || error.code === '42P01') {
          res.status(503).json({
            success: false,
            message:
              'The Supabase hospital_enquiries table has not been created yet. Please run supabase/schema.sql in your Supabase SQL Editor.',
          });
          return;
        }
        res.status(500).json({
          success: false,
          message: 'Unable to save your enquiry right now. Please call our reception desk directly.',
        });
        return;
      }

      markSubmission(dedupHash);

      res.status(201).json({
        success: true,
        storage: 'supabase',
        referenceCode,
        submittedAt,
        message: 'Thank you for contacting us. Our patient relations team will reply within 1 business day.',
      });
    } catch (error) {
      console.error('Enquiry submission error:', error);
      res.status(500).json({
        success: false,
        message: 'Unable to submit your enquiry right now. Please call our reception desk directly.',
      });
    }
  });

  app.get('/api/admin/auth-state', async (_req: Request, res: Response) => {
    try {
      const [authState, supabaseStatus] = await Promise.all([
        getAdminAuthState(),
        Promise.resolve(getSupabaseStatus()),
      ]);
      res.json({
        success: true,
        mode: authState.mode,
        source: authState.source,
        adminDbConfigured: supabaseStatus.adminConfigured,
      });
    } catch (error) {
      console.error('Admin auth-state error:', error);
      res.status(500).json({
        success: false,
        message: 'Unable to check admin authentication state.',
      });
    }
  });

  app.post('/api/admin/bootstrap', async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {};
      const username = typeof body.username === 'string' ? body.username : '';
      const password = typeof body.password === 'string' ? body.password : '';

      const created = await bootstrapFirstAdmin(username, password);
      if (!created.ok) {
        res.status(created.status).json({
          success: false,
          message: created.message,
        });
        return;
      }

      const authResult = await authenticateAdmin(created.username, password, req.ip || 'unknown');
      if (!authResult.ok) {
        res.status(201).json({
          success: true,
          username: created.username,
          message: 'Admin account created. Please sign in.',
        });
        return;
      }

      res.status(201).json({
        success: true,
        username: authResult.username,
        token: authResult.token,
        expiresAt: authResult.expiresAt,
      });
    } catch (error) {
      console.error('Admin bootstrap error:', error);
      res.status(500).json({
        success: false,
        message: 'Unable to create admin account right now.',
      });
    }
  });

  app.post('/api/admin/login', async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {};
      const username = typeof body.username === 'string' ? body.username : '';
      const password = typeof body.password === 'string' ? body.password : '';

      const result = await authenticateAdmin(username, password, req.ip || 'unknown');
      if (!result.ok) {
        res.status(result.status).json({
          success: false,
          message: result.message,
        });
        return;
      }

      res.json({
        success: true,
        username: result.username,
        token: result.token,
        expiresAt: result.expiresAt,
      });
    } catch (error) {
      console.error('Admin login error:', error);
      res.status(500).json({
        success: false,
        message: 'Unable to sign in right now.',
      });
    }
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    revokeSessionToken(extractBearerToken(req));
    res.json({success: true});
  });

  app.get('/api/admin/appointments', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const adminDb = getSupabaseAdminClient();
      if (!adminDb) {
        res.status(503).json({
          success: false,
          code: 'MISSING_SERVICE_ROLE',
          message:
            'Supabase service role key is missing. Add SUPABASE_SERVICE_ROLE_KEY in Settings → Secrets to read booking records.',
        });
        return;
      }

      const {data, error} = await adminDb
        .from('hospital_appointments')
        .select(
          'id, reference_code, patient_name, mobile, email, age, gender, speciality, doctor, preferred_date, preferred_time, consultation_type, reason, consent_given, status, submitted_at',
        )
        .order('submitted_at', {ascending: false})
        .limit(500);

      if (error) {
        console.error('Admin fetch appointments error:', error.code, error.message);
        if (error.code === '42501' || error.code === 'PGRST205' || error.code === '42P01') {
          res.status(503).json({
            success: false,
            code: error.code,
            schemaRequired: true,
            message:
              'Supabase permission or table setup is incomplete. Please run the updated supabase/schema.sql in your Supabase SQL Editor.',
          });
          return;
        }
        res.status(500).json({
          success: false,
          message: 'Could not load appointment bookings from Supabase.',
        });
        return;
      }

      res.json({
        success: true,
        appointments: data ?? [],
      });
    } catch (error) {
      console.error('Admin appointments error:', error);
      res.status(500).json({
        success: false,
        message: 'Could not load appointment bookings.',
      });
    }
  });

  app.patch('/api/admin/appointments/:id', requireAdmin, async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id || '').trim();
      if (!UUID_REGEX.test(id)) {
        res.status(400).json({
          success: false,
          message: 'Invalid appointment identifier.',
        });
        return;
      }

      const nextStatus = typeof req.body?.status === 'string' ? req.body.status.trim() : '';
      if (!ALLOWED_APPOINTMENT_STATUSES.includes(nextStatus as (typeof ALLOWED_APPOINTMENT_STATUSES)[number])) {
        res.status(400).json({
          success: false,
          message: 'Unsupported appointment status value.',
        });
        return;
      }

      const adminDb = getSupabaseAdminClient();
      if (!adminDb) {
        res.status(503).json({
          success: false,
          code: 'MISSING_SERVICE_ROLE',
          message: 'Supabase service role key is missing on the server.',
        });
        return;
      }

      const {data, error} = await adminDb
        .from('hospital_appointments')
        .update({status: nextStatus})
        .eq('id', id)
        .select('id, status')
        .single();

      if (error) {
        console.error('Admin update appointment status error:', error.code, error.message);
        if (error.code === '42501' || error.code === 'PGRST205' || error.code === '42P01') {
          res.status(503).json({
            success: false,
            code: error.code,
            schemaRequired: true,
            message:
              'Supabase permission or table setup is incomplete. Please run the updated supabase/schema.sql in your Supabase SQL Editor.',
          });
          return;
        }
        if (error.code === 'PGRST116') {
          res.status(404).json({
            success: false,
            message: 'Appointment record not found.',
          });
          return;
        }
        res.status(500).json({
          success: false,
          message: 'Unable to update appointment status.',
        });
        return;
      }

      res.json({
        success: true,
        appointment: data,
      });
    } catch (error) {
      console.error('Admin status update error:', error);
      res.status(500).json({
        success: false,
        message: 'Unable to update appointment status.',
      });
    }
  });

  app.get('/api/admin/enquiries', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const adminDb = getSupabaseAdminClient();
      if (!adminDb) {
        res.status(503).json({
          success: false,
          code: 'MISSING_SERVICE_ROLE',
          message:
            'Supabase service role key is missing. Add SUPABASE_SERVICE_ROLE_KEY in Settings → Secrets to read enquiry records.',
        });
        return;
      }

      const {data, error} = await adminDb
        .from('hospital_enquiries')
        .select('id, reference_code, name, email, phone, subject, message, submitted_at')
        .order('submitted_at', {ascending: false})
        .limit(500);

      if (error) {
        console.error('Admin fetch enquiries error:', error.code, error.message);
        if (error.code === '42501' || error.code === 'PGRST205' || error.code === '42P01') {
          res.status(503).json({
            success: false,
            code: error.code,
            schemaRequired: true,
            message:
              'Supabase permission or table setup is incomplete. Please run the updated supabase/schema.sql in your Supabase SQL Editor.',
          });
          return;
        }
        res.status(500).json({
          success: false,
          message: 'Could not load contact enquiries from Supabase.',
        });
        return;
      }

      res.json({
        success: true,
        enquiries: data ?? [],
      });
    } catch (error) {
      console.error('Admin enquiries error:', error);
      res.status(500).json({
        success: false,
        message: 'Could not load contact enquiries.',
      });
    }
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const urls = ['/', '/about', '/services', '/doctors', '/contact'];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${baseUrl.replace(/\/$/, '')}${u}</loc>
    <changefreq>${u === '/' || u === '/services' || u === '/doctors' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${u === '/' ? '1.0' : '0.8'}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res
      .type('text/plain')
      .send(`User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${baseUrl.replace(/\/$/, '')}/sitemap.xml\n`);
  });

  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hospital server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
