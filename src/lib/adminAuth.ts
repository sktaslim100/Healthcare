import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import {getSupabaseAdminClient} from './supabaseServer.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const ADMIN_CRED_FILE = path.join(DATA_DIR, 'admin-account.json');

// Ephemeral fallback session secret in memory only (never written to .env.example)
const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');
const revokedTokens = new Map<string, number>();
const failedLoginAttempts = new Map<string, {count: number; resetAt: number}>();

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_FAILURES = 10;

interface StoredAdminRecord {
  username: string;
  passwordHash: string;
  createdAt: string;
}

export interface AdminTokenPayload {
  sub: string;
  jti: string;
  exp: number;
}

let bootstrapLock: Promise<void> = Promise.resolve();
function withBootstrapLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = bootstrapLock.then(fn, fn);
  bootstrapLock = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

function getSessionSecret(): string {
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim();
  return envSecret && envSecret.length >= 16 ? envSecret : EPHEMERAL_SESSION_SECRET;
}

function getEnvAdminCredentials(): {username: string; password: string} | null {
  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (username && password) {
    return {username, password};
  }
  return null;
}

function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordScrypt(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function safeEqualText(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, 'utf8');
  const bBuf = Buffer.from(b, 'utf8');
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

async function readLocalAdminRecord(): Promise<StoredAdminRecord | null> {
  try {
    const raw = await fs.readFile(ADMIN_CRED_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminRecord>;
    if (typeof parsed.username === 'string' && typeof parsed.passwordHash === 'string') {
      return {
        username: parsed.username,
        passwordHash: parsed.passwordHash,
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : new Date().toISOString(),
      };
    }
    return null;
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw err;
  }
}

async function writeLocalAdminRecord(record: StoredAdminRecord): Promise<void> {
  await fs.mkdir(DATA_DIR, {recursive: true, mode: 0o700});
  const tmpPath = `${ADMIN_CRED_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(record, null, 2), {mode: 0o600});
  await fs.rename(tmpPath, ADMIN_CRED_FILE);
}

async function readSupabaseAdminRecord(username?: string): Promise<StoredAdminRecord | null> {
  const adminDb = getSupabaseAdminClient();
  if (!adminDb) return null;

  try {
    let query = adminDb.from('hospital_admin_users').select('username, password_hash, created_at').limit(1);
    if (username) {
      query = query.eq('username', username);
    }
    const {data, error} = await query;
    if (error || !data || data.length === 0) return null;
    const row = data[0] as {username: string; password_hash: string; created_at: string};
    return {
      username: row.username,
      passwordHash: row.password_hash,
      createdAt: row.created_at,
    };
  } catch {
    return null;
  }
}

export async function getAdminAuthState(): Promise<{
  mode: 'login_ready' | 'setup_required';
  source: 'env' | 'database' | 'none';
}> {
  if (getEnvAdminCredentials()) {
    return {mode: 'login_ready', source: 'env'};
  }
  const dbRecord = await readSupabaseAdminRecord();
  if (dbRecord) {
    return {mode: 'login_ready', source: 'database'};
  }
  const localRecord = await readLocalAdminRecord();
  if (localRecord) {
    return {mode: 'login_ready', source: 'database'};
  }
  return {mode: 'setup_required', source: 'none'};
}

export async function bootstrapFirstAdmin(
  usernameRaw: string,
  passwordRaw: string,
): Promise<{ok: true; username: string} | {ok: false; status: number; message: string}> {
  return withBootstrapLock(async () => {
    const state = await getAdminAuthState();
    if (state.mode === 'login_ready') {
      return {
        ok: false,
        status: 409,
        message: 'An admin account is already configured. Please sign in with your credentials.',
      };
    }

    const username = usernameRaw.trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
      return {
        ok: false,
        status: 400,
        message: 'Username must be 3–40 characters using letters, numbers, dots, underscores, or hyphens.',
      };
    }
    if (passwordRaw.length < 8 || passwordRaw.length > 128) {
      return {
        ok: false,
        status: 400,
        message: 'Password must be between 8 and 128 characters.',
      };
    }

    const passwordHash = hashPasswordScrypt(passwordRaw);
    const createdAt = new Date().toISOString();

    // Try Supabase hospital_admin_users first; always persist to local protected store if Supabase table is unavailable
    const adminDb = getSupabaseAdminClient();
    let storedInSupabase = false;
    if (adminDb) {
      const {error} = await adminDb.from('hospital_admin_users').insert([
        {
          username,
          password_hash: passwordHash,
          created_at: createdAt,
        },
      ]);
      if (!error) {
        storedInSupabase = true;
      }
    }

    if (!storedInSupabase) {
      await writeLocalAdminRecord({username, passwordHash, createdAt});
    }

    return {ok: true, username};
  });
}

export function checkLoginRateLimit(clientIp: string): {allowed: boolean; retryAfterSec?: number} {
  const now = Date.now();
  const entry = failedLoginAttempts.get(clientIp);
  if (!entry || entry.resetAt <= now) {
    return {allowed: true};
  }
  if (entry.count >= MAX_LOGIN_FAILURES) {
    return {allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000)};
  }
  return {allowed: true};
}

function recordLoginFailure(clientIp: string): void {
  const now = Date.now();
  const entry = failedLoginAttempts.get(clientIp);
  if (!entry || entry.resetAt <= now) {
    failedLoginAttempts.set(clientIp, {count: 1, resetAt: now + LOGIN_WINDOW_MS});
    return;
  }
  entry.count += 1;
}

function clearLoginFailures(clientIp: string): void {
  failedLoginAttempts.delete(clientIp);
}

export async function authenticateAdmin(
  usernameRaw: string,
  passwordRaw: string,
  clientIp: string,
): Promise<{ok: true; token: string; username: string; expiresAt: string} | {ok: false; status: number; message: string}> {
  const limit = checkLoginRateLimit(clientIp);
  if (!limit.allowed) {
    return {
      ok: false,
      status: 429,
      message: `Too many failed sign-in attempts. Please try again in ${limit.retryAfterSec} seconds.`,
    };
  }

  const username = usernameRaw.trim().toLowerCase();
  if (!username || !passwordRaw) {
    return {ok: false, status: 400, message: 'Please enter both username and password.'};
  }

  // Configured process.env admin credentials always take precedence
  const envCreds = getEnvAdminCredentials();
  if (envCreds) {
    const userMatch = safeEqualText(username, envCreds.username.toLowerCase());
    const passMatch = safeEqualText(passwordRaw, envCreds.password);
    if (!userMatch || !passMatch) {
      recordLoginFailure(clientIp);
      return {ok: false, status: 401, message: 'Invalid admin username or password.'};
    }
    clearLoginFailures(clientIp);
    const issued = issueSessionToken(envCreds.username.toLowerCase());
    return {ok: true, ...issued};
  }

  const dbRecord = await readSupabaseAdminRecord(username);
  const record = dbRecord || (await readLocalAdminRecord());
  if (!record) {
    return {
      ok: false,
      status: 409,
      message: 'No admin account has been created yet. Complete the first-run setup form first.',
    };
  }

  const userMatch = safeEqualText(username, record.username.toLowerCase());
  const passMatch = verifyPasswordScrypt(passwordRaw, record.passwordHash);
  if (!userMatch || !passMatch) {
    recordLoginFailure(clientIp);
    return {ok: false, status: 401, message: 'Invalid admin username or password.'};
  }

  clearLoginFailures(clientIp);
  const issued = issueSessionToken(record.username);
  return {ok: true, ...issued};
}

function issueSessionToken(username: string): {token: string; username: string; expiresAt: string} {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload: AdminTokenPayload = {
    sub: username,
    jti: crypto.randomBytes(12).toString('hex'),
    exp,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
  return {
    token: `${encodedPayload}.${signature}`,
    username,
    expiresAt: new Date(exp).toISOString(),
  };
}

export function verifySessionToken(token: string | undefined): AdminTokenPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');

  if (!safeEqualText(signature, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as AdminTokenPayload;
    if (!payload.sub || !payload.jti || typeof payload.exp !== 'number') return null;
    if (Date.now() > payload.exp) return null;

    // Clean up expired revocations and check active revocation
    const now = Date.now();
    for (const [jti, exp] of revokedTokens.entries()) {
      if (exp <= now) revokedTokens.delete(jti);
    }
    if (revokedTokens.has(payload.jti)) return null;

    return payload;
  } catch {
    return null;
  }
}

export function revokeSessionToken(token: string | undefined): void {
  const payload = verifySessionToken(token);
  if (payload) {
    revokedTokens.set(payload.jti, payload.exp);
  }
}
