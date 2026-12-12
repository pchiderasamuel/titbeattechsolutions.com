import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { getClientIp, rateLimit } from '@/lib/rateLimit';
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_TTL_SECONDS,
  createAdminSessionCookieValue,
  extractAdminRole,
} from '@/lib/adminSession';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid admin email address'),
  password: z.string().min(6, 'Enter your password'),
});

/**
 * POST /api/admin/auth/login
 * Authenticates an admin staff member via Supabase Auth (email + password),
 * verifies their admin/superadmin role, and sets an HttpOnly signed session cookie.
 */
export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const { allowed } = await rateLimit({ windowMs: 15 * 60 * 1000, max: 6, key: `admin-login:${ip}` });
  if (!allowed) {
    return NextResponse.json(
      { error: 'Too many sign-in attempts. Please wait 15 minutes and try again.' },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const { email, password } = loginSchema.parse(body);

    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: 'Server auth configuration is missing.' }, { status: 500 });
    }

    // Use a dedicated non-persisting client so we never mutate the shared supabaseAdmin auth state
    const authClient = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const { data, error } = await authClient.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const role = extractAdminRole(data.user);
    if (!role) {
      return NextResponse.json(
        { error: 'This account does not have admin verification permissions.' },
        { status: 403 }
      );
    }

    const sessionUser = {
      userId: data.user.id,
      email: data.user.email || email,
      role,
    };

    const cookieVal = createAdminSessionCookieValue(sessionUser);
    const res = NextResponse.json({
      authenticated: true,
      user: { email: sessionUser.email, role: sessionUser.role },
    });

    res.cookies.set(ADMIN_SESSION_COOKIE, cookieVal, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: ADMIN_SESSION_TTL_SECONDS,
    });

    return res;
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Invalid credentials' },
        { status: 400 }
      );
    }
    console.error('[admin/auth/login] error:', err);
    return NextResponse.json({ error: 'Unable to sign in right now.' }, { status: 500 });
  }
}
