import { NextRequest, NextResponse } from 'next/server';
import { createCaptchaChallenge } from '@/lib/verificationCrypto';
import { getClientIp, rateLimit } from '@/lib/rateLimit';

/**
 * GET /api/verification/captcha
 * Generates a fresh distorted SVG CAPTCHA bound to the caller's IP (5-min TTL, single-use).
 */
export async function GET(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const { allowed } = await rateLimit({ windowMs: 10 * 60 * 1000, max: 30, key: `ver-captcha:${ip}` });
  if (!allowed) {
    return NextResponse.json({ error: 'Too many security check requests. Please wait a moment.' }, { status: 429 });
  }

  const challenge = createCaptchaChallenge(ip);
  return NextResponse.json(challenge, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
