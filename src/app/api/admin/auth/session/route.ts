import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_SESSION_COOKIE, verifyAdminSessionCookie } from '@/lib/adminSession';

/**
 * GET /api/admin/auth/session
 * Checks whether the current browser has a valid HttpOnly admin session cookie.
 */
export async function GET(req: NextRequest) {
  const cookieVal = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const user = verifyAdminSessionCookie(cookieVal);

  if (!user) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }

  return NextResponse.json({
    authenticated: true,
    user: { email: user.email, role: user.role },
  });
}
