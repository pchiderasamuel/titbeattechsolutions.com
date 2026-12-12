import crypto from 'crypto';

export const ADMIN_SESSION_COOKIE = 'tbt_admin_session';
export const ADMIN_SESSION_TTL_SECONDS = 12 * 60 * 60; // 12 hours

export interface AdminSessionUser {
  userId: string;
  email: string;
  role: 'admin' | 'superadmin';
}

function getSessionSecret(): string {
  const secret =
    process.env.ADMIN_API_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.PAYSTACK_SECRET_KEY;

  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Missing server signing secret for admin sessions');
    }
    return 'dev-only-titbeat-admin-session-secret';
  }
  return secret;
}

function sign(payloadB64: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(`admin-session:${payloadB64}`)
    .digest('base64url');
}

export function createAdminSessionCookieValue(user: AdminSessionUser): string {
  const exp = Date.now() + ADMIN_SESSION_TTL_SECONDS * 1000;
  const payloadB64 = Buffer.from(
    JSON.stringify({
      userId: user.userId,
      email: user.email,
      role: user.role,
      exp,
    })
  ).toString('base64url');

  const sig = sign(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifyAdminSessionCookie(cookieValue: string | undefined): AdminSessionUser | null {
  if (!cookieValue) return null;
  const parts = cookieValue.split('.');
  if (parts.length !== 2) return null;

  const [payloadB64, providedSig] = parts;
  const expectedSig = sign(payloadB64);
  const bufA = Buffer.from(expectedSig, 'utf8');
  const bufB = Buffer.from(providedSig, 'utf8');
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      userId?: string;
      email?: string;
      role?: string;
      exp?: number;
    };

    if (!parsed.exp || Date.now() > parsed.exp) return null;
    if (!parsed.userId || !parsed.email) return null;
    if (parsed.role !== 'admin' && parsed.role !== 'superadmin') return null;

    return {
      userId: parsed.userId,
      email: parsed.email,
      role: parsed.role,
    };
  } catch {
    return null;
  }
}

export function extractAdminRole(user: {
  app_metadata?: Record<string, unknown>;
  user_metadata?: Record<string, unknown>;
}): 'admin' | 'superadmin' | null {
  const role = user.app_metadata?.role ?? user.user_metadata?.role;
  if (role === 'admin' || role === 'superadmin') {
    return role;
  }
  return null;
}
