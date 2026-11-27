import {createClient, type SupabaseClient} from '@supabase/supabase-js';

let cachedPublicClient: SupabaseClient | null = null;
let cachedPublicKey = '';
let cachedAdminClient: SupabaseClient | null = null;
let cachedAdminKey = '';

function cleanEnvValue(raw: string | undefined): string {
  if (!raw) return '';
  return raw.trim().replace(/^["']|["']$/g, '').trim();
}

function inspectJwtRole(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as {role?: string};
    return typeof payload.role === 'string' ? payload.role : 'unknown_jwt_role';
  } catch {
    return null;
  }
}

export interface SupabaseStatus {
  configured: boolean;
  adminConfigured: boolean;
  host: string | null;
  keyKind: string;
  envFlags: {
    hasUrl: boolean;
    hasServiceRole: boolean;
    hasPublishable: boolean;
    hasAnon: boolean;
  };
}

function resolveUrl(): string {
  const projectId = cleanEnvValue(process.env.SUPABASE_PROJECT_ID);
  let url = cleanEnvValue(process.env.SUPABASE_URL) || (projectId ? `https://${projectId}.supabase.co` : '');
  if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
    url = `https://${url}.supabase.co`;
  }
  return url;
}

function resolvePublicKey(): {key: string; keyKind: string} {
  const publishable = cleanEnvValue(process.env.SUPABASE_PUBLISHABLE_KEY);
  const anon = cleanEnvValue(process.env.SUPABASE_ANON_KEY);
  const serviceRole = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);

  if (publishable) {
    const jwtRole = inspectJwtRole(publishable);
    return {
      key: publishable,
      keyKind: publishable.startsWith('sb_publishable_') ? 'sb_publishable' : `publishable_${jwtRole || 'raw'}`,
    };
  }
  if (anon) {
    const jwtRole = inspectJwtRole(anon);
    return {
      key: anon,
      keyKind: anon.startsWith('sb_publishable_') ? 'sb_publishable_in_anon' : `anon_${jwtRole || 'raw'}`,
    };
  }
  if (serviceRole) {
    const jwtRole = inspectJwtRole(serviceRole);
    return {
      key: serviceRole,
      keyKind: `service_role (${jwtRole || (serviceRole.startsWith('sb_secret_') ? 'sb_secret' : 'raw')})`,
    };
  }
  return {key: '', keyKind: 'missing'};
}

export function getSupabaseStatus(): SupabaseStatus {
  const url = resolveUrl();
  const {key, keyKind} = resolvePublicKey();
  const serviceRole = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
  let host: string | null = null;
  if (url) {
    try {
      host = new URL(url).host;
    } catch {
      host = null;
    }
  }
  return {
    configured: Boolean(url && key),
    adminConfigured: Boolean(url && serviceRole),
    host,
    keyKind,
    envFlags: {
      hasUrl: Boolean(cleanEnvValue(process.env.SUPABASE_URL)),
      hasServiceRole: Boolean(serviceRole),
      hasPublishable: Boolean(cleanEnvValue(process.env.SUPABASE_PUBLISHABLE_KEY)),
      hasAnon: Boolean(cleanEnvValue(process.env.SUPABASE_ANON_KEY)),
    },
  };
}

export function getSupabaseClient(): SupabaseClient | null {
  const url = resolveUrl();
  const {key} = resolvePublicKey();
  if (!url || !key) return null;

  const configKey = `${url}::${key.slice(0, 12)}`;
  if (!cachedPublicClient || cachedPublicKey !== configKey) {
    cachedPublicClient = createClient(url, key, {
      db: {schema: 'public'},
      auth: {autoRefreshToken: false, persistSession: false},
    });
    cachedPublicKey = configKey;
  }
  return cachedPublicClient;
}

export function getSupabaseAdminClient(): SupabaseClient | null {
  const url = resolveUrl();
  const serviceRole = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !serviceRole) return null;

  const configKey = `${url}::admin::${serviceRole.slice(0, 12)}`;
  if (!cachedAdminClient || cachedAdminKey !== configKey) {
    cachedAdminClient = createClient(url, serviceRole, {
      db: {schema: 'public'},
      auth: {autoRefreshToken: false, persistSession: false},
    });
    cachedAdminKey = configKey;
  }
  return cachedAdminClient;
}
