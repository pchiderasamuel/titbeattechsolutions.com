import crypto from 'crypto';

function getSigningSecret(): string {
  const secret =
    process.env.VERIFICATION_SIGNING_SECRET ||
    process.env.ADMIN_API_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.PAYSTACK_SECRET_KEY;

  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Missing server signing secret for verification tokens');
    }
    return 'dev-only-titbeat-verification-secret';
  }
  return secret;
}

function sign(data: string): string {
  return crypto.createHmac('sha256', getSigningSecret()).update(data).digest('base64url');
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// Tracks consumed CAPTCHA nonces (prevents token replay within TTL)
const consumedCaptchaNonces = new Map<string, number>();

function pruneConsumedNonces(): void {
  const now = Date.now();
  for (const [nonce, exp] of consumedCaptchaNonces.entries()) {
    if (now > exp) consumedCaptchaNonces.delete(nonce);
  }
}

// ── 1. Email OTP (stateless, 10-min TTL) ───────────────────────────────────

export function createEmailOtpToken(email: string): { code: string; otpToken: string; expiresAt: number } {
  const normalizedEmail = email.trim().toLowerCase();
  const code = crypto.randomInt(100000, 1000000).toString();
  const expiresAt = Date.now() + 10 * 60 * 1000;
  const nonce = crypto.randomBytes(8).toString('hex');

  const payload = Buffer.from(JSON.stringify({ email: normalizedEmail, exp: expiresAt, nonce })).toString('base64url');
  const signature = sign(`otp:${payload}:${code}`);

  return { code, otpToken: `${payload}.${signature}`, expiresAt };
}

export function verifyEmailOtpToken(email: string, code: string, otpToken: string): { valid: boolean; reason?: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const trimmedCode = code.trim();
  const parts = otpToken.split('.');
  if (parts.length !== 2) return { valid: false, reason: 'Invalid verification token' };

  const [payloadB64, providedSig] = parts;
  let parsed: { email?: string; exp?: number };
  try {
    parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    return { valid: false, reason: 'Malformed verification token' };
  }

  if (!parsed.exp || Date.now() > parsed.exp) {
    return { valid: false, reason: 'Verification code expired. Please request a new code.' };
  }

  if (parsed.email !== normalizedEmail) {
    return { valid: false, reason: 'Email address does not match the verification code.' };
  }

  const expectedSig = sign(`otp:${payloadB64}:${trimmedCode}`);
  if (!safeEqual(expectedSig, providedSig)) {
    return { valid: false, reason: 'Incorrect verification code. Please check your email and try again.' };
  }

  return { valid: true };
}

// ── 2. Verified Email Proof Token (30-min TTL) ─────────────────────────────

export function createVerifiedEmailProof(email: string): string {
  const normalizedEmail = email.trim().toLowerCase();
  const expiresAt = Date.now() + 30 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ email: normalizedEmail, exp: expiresAt, verified: true })).toString('base64url');
  const signature = sign(`verified-email:${payload}`);
  return `${payload}.${signature}`;
}

export function verifyEmailProof(email: string, proofToken: string): boolean {
  const normalizedEmail = email.trim().toLowerCase();
  const parts = proofToken.split('.');
  if (parts.length !== 2) return false;

  const [payloadB64, providedSig] = parts;
  const expectedSig = sign(`verified-email:${payloadB64}`);
  if (!safeEqual(expectedSig, providedSig)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      email?: string;
      exp?: number;
      verified?: boolean;
    };
    return Boolean(parsed.verified && parsed.email === normalizedEmail && parsed.exp && Date.now() <= parsed.exp);
  } catch {
    return false;
  }
}

// ── 3. Hardened Server-Signed SVG Image CAPTCHA (5-min TTL, Single-Use, IP-Bound) ──

const CAPTCHA_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function renderDistortedCaptchaSvg(code: string): string {
  const width = 180;
  const height = 54;
  const colors = ['#1E3A8A', '#1D4ED8', '#0F172A', '#334155', '#0369A1'];

  // Background interference lines
  const lines = Array.from({ length: 5 }, () => {
    const x1 = crypto.randomInt(0, 40);
    const y1 = crypto.randomInt(5, height - 5);
    const x2 = crypto.randomInt(width - 40, width);
    const y2 = crypto.randomInt(5, height - 5);
    const cx = crypto.randomInt(50, width - 50);
    const cy = crypto.randomInt(0, height);
    return `<path d="M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}" stroke="#94A3B8" stroke-width="1.3" fill="none" opacity="0.65" />`;
  }).join('');

  // Random noise dots
  const dots = Array.from({ length: 24 }, () => {
    const cx = crypto.randomInt(6, width - 6);
    const cy = crypto.randomInt(6, height - 6);
    const r = (crypto.randomInt(8, 18) / 10).toFixed(1);
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#64748B" opacity="0.45" />`;
  }).join('');

  // Distorted characters with random position, rotation, and font size
  const chars = code
    .split('')
    .map((ch, idx) => {
      const x = 22 + idx * 30 + crypto.randomInt(-3, 4);
      const y = 34 + crypto.randomInt(-5, 6);
      const rotate = crypto.randomInt(-22, 23);
      const fontSize = crypto.randomInt(22, 27);
      const fill = colors[crypto.randomInt(colors.length)];
      return `<text x="${x}" y="${y}" fill="${fill}" font-family="monospace, sans-serif" font-size="${fontSize}" font-weight="800" transform="rotate(${rotate} ${x} ${y})">${ch}</text>`;
    })
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" rx="8" fill="#F1F5F9"/>${lines}${dots}${chars}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`;
}

export function createCaptchaChallenge(clientIp = 'unknown'): {
  imageDataUri: string;
  challengeToken: string;
  _devCode?: string;
} {
  const code = Array.from({ length: 5 }, () => CAPTCHA_ALPHABET[crypto.randomInt(CAPTCHA_ALPHABET.length)]).join('');
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5-minute TTL
  const nonce = crypto.randomBytes(12).toString('hex');
  const ipHash = sign(`ip:${clientIp}`).slice(0, 16);

  const payload = Buffer.from(JSON.stringify({ exp: expiresAt, nonce, ipHash })).toString('base64url');
  const signature = sign(`captcha-v2:${payload}:${code}`);

  return {
    imageDataUri: renderDistortedCaptchaSvg(code),
    challengeToken: `${payload}.${signature}`,
    ...(process.env.NODE_ENV === 'test' ? { _devCode: code } : {}),
  };
}

export function verifyCaptchaChallenge(
  answer: string,
  challengeToken: string,
  clientIp = 'unknown'
): { valid: boolean; reason?: string } {
  pruneConsumedNonces();

  const cleanedAnswer = answer.trim().toUpperCase().replace(/\s+/g, '');
  if (!/^[A-Z0-9]{5}$/.test(cleanedAnswer)) {
    return { valid: false, reason: 'Please enter the 5 characters shown in the security image.' };
  }

  const parts = challengeToken.split('.');
  if (parts.length !== 2) return { valid: false, reason: 'Invalid security challenge. Please refresh it.' };

  const [payloadB64, providedSig] = parts;
  let parsed: { exp?: number; nonce?: string; ipHash?: string };
  try {
    parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    return { valid: false, reason: 'Malformed security challenge. Please refresh it.' };
  }

  if (!parsed.exp || Date.now() > parsed.exp) {
    return { valid: false, reason: 'Security image expired. Please click New and try again.' };
  }

  if (!parsed.nonce || consumedCaptchaNonces.has(parsed.nonce)) {
    return { valid: false, reason: 'Security code already used. Please click New for a fresh image.' };
  }

  const expectedIpHash = sign(`ip:${clientIp}`).slice(0, 16);
  if (parsed.ipHash && !safeEqual(parsed.ipHash, expectedIpHash)) {
    return { valid: false, reason: 'Security session mismatch. Please click New and try again.' };
  }

  const expectedSig = sign(`captcha-v2:${payloadB64}:${cleanedAnswer}`);
  if (!safeEqual(expectedSig, providedSig)) {
    return { valid: false, reason: 'Incorrect security code. Please check the image and try again.' };
  }

  // Mark nonce consumed so this solved CAPTCHA can never be replayed
  consumedCaptchaNonces.set(parsed.nonce, parsed.exp);

  return { valid: true };
}

export function generateVerificationReference(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const suffix = Array.from({ length: 6 }, () => chars[crypto.randomInt(chars.length)]).join('');
  return `TBT-VER-${suffix}`;
}

/**
 * Validates actual file magic bytes so spoofed Content-Type headers are rejected.
 */
export function detectAllowedFileMagic(buf: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf' | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  // PDF: %PDF-
  if (buf.subarray(0, 5).toString('ascii') === '%PDF-') {
    return 'application/pdf';
  }

  return null;
}
