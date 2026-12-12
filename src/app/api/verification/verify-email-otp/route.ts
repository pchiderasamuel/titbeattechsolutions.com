import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getClientIp, rateLimit } from '@/lib/rateLimit';
import { createVerifiedEmailProof, verifyEmailOtpToken } from '@/lib/verificationCrypto';

const verifyOtpSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code sent to your email'),
  otpToken: z.string().min(10, 'Missing verification token — request a new code'),
});

/**
 * POST /api/verification/verify-email-otp
 * Verifies the 6-digit email code and returns a signed proof token valid for 30 minutes.
 */
export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const { allowed } = await rateLimit({ windowMs: 10 * 60 * 1000, max: 10, key: `ver-otp-check:${ip}` });
  if (!allowed) {
    return NextResponse.json(
      { error: 'Too many verification attempts. Please wait a few minutes.' },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const { email, code, otpToken } = verifyOtpSchema.parse(body);

    const check = verifyEmailOtpToken(email, code, otpToken);
    if (!check.valid) {
      return NextResponse.json({ error: check.reason || 'Invalid code' }, { status: 400 });
    }

    const verifiedEmailToken = createVerifiedEmailProof(email);
    return NextResponse.json({
      verified: true,
      verifiedEmailToken,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Invalid verification input' },
        { status: 400 }
      );
    }
    console.error('[verification/verify-email-otp] error:', err);
    return NextResponse.json({ error: 'Verification failed. Please try again.' }, { status: 500 });
  }
}
