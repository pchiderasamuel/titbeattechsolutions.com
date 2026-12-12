import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getClientIp, rateLimit } from '@/lib/rateLimit';
import { createEmailOtpToken } from '@/lib/verificationCrypto';
import { sendVerificationOtpEmail } from '@/lib/email';
import { env } from '@/lib/env';

const sendOtpSchema = z.object({
  email: z.string().trim().email('Please enter a valid school email address'),
});

/**
 * POST /api/verification/send-email-otp
 * Sends a 6-digit verification code to the school's email (Gmail allowed).
 * Rate limited per IP (5 / 10 min) AND per recipient email (3 / 10 min).
 */
export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const ipLimit = await rateLimit({ windowMs: 10 * 60 * 1000, max: 5, key: `ver-otp-send-ip:${ip}` });
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many verification code requests. Please wait a few minutes and try again.' },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const { email } = sendOtpSchema.parse(body);

    const emailLimit = await rateLimit({
      windowMs: 10 * 60 * 1000,
      max: 3,
      key: `ver-otp-send-email:${email.toLowerCase()}`,
    });
    if (!emailLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many codes sent to this email. Please check your inbox/spam or wait 10 minutes.' },
        { status: 429 }
      );
    }

    const { code, otpToken } = createEmailOtpToken(email);
    const sent = await sendVerificationOtpEmail({ to: email, code });

    if (!sent) {
      return NextResponse.json(
        { error: 'Unable to send verification email right now. Please check the email address and try again.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      otpToken,
      expiresInSeconds: 600,
      ...(env.NODE_ENV === 'development' && !env.RESEND_API_KEY ? { devCode: code } : {}),
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Invalid email address' },
        { status: 400 }
      );
    }
    console.error('[verification/send-email-otp] error:', err);
    return NextResponse.json({ error: 'Failed to send verification code.' }, { status: 500 });
  }
}
