import { describe, it, expect } from 'vitest';
import {
  doesStudentRangeMatchPlan,
  getLgasForState,
  getStatesForCountry,
  normalizeSchoolName,
  validateAndNormalizePhone,
} from '@/lib/locations';
import {
  createCaptchaChallenge,
  createEmailOtpToken,
  createVerifiedEmailProof,
  detectAllowedFileMagic,
  verifyCaptchaChallenge,
  verifyEmailOtpToken,
  verifyEmailProof,
} from '@/lib/verificationCrypto';
import {
  createAdminSessionCookieValue,
  extractAdminRole,
  verifyAdminSessionCookie,
} from '@/lib/adminSession';

describe('school verification utilities', () => {
  it('validates and normalizes Nigerian and Zimbabwe phone numbers', () => {
    expect(validateAndNormalizePhone('0803 123 4567')).toMatchObject({
      valid: true,
      normalized: '+2348031234567',
      country: 'Nigeria',
    });
    expect(validateAndNormalizePhone('+2349049524320')).toMatchObject({
      valid: true,
      normalized: '+2349049524320',
      country: 'Nigeria',
    });
    expect(validateAndNormalizePhone('+263771234567')).toMatchObject({
      valid: true,
      normalized: '+263771234567',
      country: 'Zimbabwe',
    });
    expect(validateAndNormalizePhone('+15551234567').valid).toBe(false);
    expect(validateAndNormalizePhone('12345').valid).toBe(false);
  });

  it('checks package and student range alignment', () => {
    expect(doesStudentRangeMatchPlan('micro', '0-200')).toBe(true);
    expect(doesStudentRangeMatchPlan('starter', '201-500')).toBe(true);
    expect(doesStudentRangeMatchPlan('growth', '501-1000')).toBe(true);
    expect(doesStudentRangeMatchPlan('enterprise', '1001+')).toBe(true);
    expect(doesStudentRangeMatchPlan('micro', '501-1000')).toBe(false);
  });

  it('provides all 37 Nigerian states + FCT and LGAs', () => {
    const ngStates = getStatesForCountry('Nigeria');
    expect(ngStates.length).toBe(37);
    expect(getLgasForState('Nigeria', 'Lagos')).toContain('Ikeja');
    expect(getLgasForState('Nigeria', 'Bayelsa')).toContain('Yenagoa');
    expect(getStatesForCountry('Zimbabwe')).toContain('Harare');
  });

  it('normalizes school names consistently for duplicate detection', () => {
    expect(normalizeSchoolName('  Greenfield Academy, Ltd. ')).toBe('greenfield academy ltd');
  });

  it('signs and verifies email OTP and verified email proofs', () => {
    const { code, otpToken } = createEmailOtpToken('School@Gmail.com');
    expect(code).toMatch(/^\d{6}$/);
    expect(verifyEmailOtpToken('school@gmail.com', code, otpToken).valid).toBe(true);
    expect(verifyEmailOtpToken('school@gmail.com', '000000', otpToken).valid).toBe(false);
    expect(verifyEmailOtpToken('other@gmail.com', code, otpToken).valid).toBe(false);

    const proof = createVerifiedEmailProof('school@gmail.com');
    expect(verifyEmailProof('SCHOOL@gmail.com', proof)).toBe(true);
    expect(verifyEmailProof('other@gmail.com', proof)).toBe(false);
  });

  it('creates and verifies IP-bound, single-use SVG CAPTCHA challenges', () => {
    const ip = '102.89.1.5';
    const { imageDataUri, challengeToken, _devCode } = createCaptchaChallenge(ip);
    expect(imageDataUri.startsWith('data:image/svg+xml;base64,')).toBe(true);
    expect(_devCode).toMatch(/^[A-Z0-9]{5}$/);

    // Wrong IP rejected
    expect(verifyCaptchaChallenge(_devCode!, challengeToken, '102.89.1.99').valid).toBe(false);
    // Wrong code rejected
    expect(verifyCaptchaChallenge('ZZZZZ', challengeToken, ip).valid).toBe(false);
    // Correct code + IP succeeds once
    expect(verifyCaptchaChallenge(_devCode!, challengeToken, ip).valid).toBe(true);
    // Replay of same token is blocked
    expect(verifyCaptchaChallenge(_devCode!, challengeToken, ip).valid).toBe(false);
  });

  it('validates real file magic bytes and rejects spoofed content', () => {
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const pdf = Buffer.from('%PDF-1.7\n1 0 obj', 'ascii');
    const fake = Buffer.from('<script>alert(1)</script>', 'ascii');

    expect(detectAllowedFileMagic(jpeg)).toBe('image/jpeg');
    expect(detectAllowedFileMagic(png)).toBe('image/png');
    expect(detectAllowedFileMagic(pdf)).toBe('application/pdf');
    expect(detectAllowedFileMagic(fake)).toBeNull();
  });

  it('signs and verifies HttpOnly admin session cookies and roles', () => {
    const cookie = createAdminSessionCookieValue({
      userId: 'user-123',
      email: 'admin@titbeattech.com',
      role: 'superadmin',
    });
    expect(verifyAdminSessionCookie(cookie)).toEqual({
      userId: 'user-123',
      email: 'admin@titbeattech.com',
      role: 'superadmin',
    });
    expect(verifyAdminSessionCookie(`${cookie}tampered`)).toBeNull();
    expect(extractAdminRole({ app_metadata: { role: 'admin' } })).toBe('admin');
    expect(extractAdminRole({ user_metadata: { role: 'student' } })).toBeNull();
  });
});
