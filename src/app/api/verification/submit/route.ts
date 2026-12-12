import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { getClientIp, rateLimit } from '@/lib/rateLimit';
import {
  doesStudentRangeMatchPlan,
  getLgasForState,
  getStatesForCountry,
  normalizeSchoolName,
  validateAndNormalizePhone,
  type PlanTier,
  type StudentRange,
  type SupportedCountry,
} from '@/lib/locations';
import {
  detectAllowedFileMagic,
  generateVerificationReference,
  verifyCaptchaChallenge,
  verifyEmailProof,
} from '@/lib/verificationCrypto';
import { sendVerificationReceivedEmails } from '@/lib/email';
import { env } from '@/lib/env';

const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB (fits within Vercel's 4.5 MB request body cap)
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const submissionSchema = z.object({
  planTier: z.enum(['micro', 'starter', 'growth', 'enterprise']),
  billingCycle: z.enum(['termly', 'annual']).default('termly'),
  studentRange: z.enum(['0-200', '201-500', '501-1000', '1001+']),

  schoolName: z.string().trim().min(3, 'School name must be at least 3 characters'),
  schoolType: z.enum(['Nursery', 'Primary', 'Secondary', 'Combined']),
  fullAddress: z.string().trim().min(5, 'Full school address is required'),
  country: z.enum(['Nigeria', 'Zimbabwe']).default('Nigeria'),
  state: z.string().trim().min(2, 'State / Province is required'),
  lga: z.string().trim().min(2, 'LGA / District is required'),
  schoolPhone: z.string().trim().min(10, 'School phone number is required'),
  schoolEmail: z.string().trim().email('Valid school email address is required'),
  websiteOrSocial: z.string().trim().max(300).optional().default(''),
  cacOrRegNumber: z.string().trim().max(100).optional().default(''),

  proprietorName: z.string().trim().min(3, 'Full name of the proprietor is required'),
  proprietorPhone: z.string().trim().min(10, 'Proprietor phone/WhatsApp number is required'),
  applicantRole: z.enum(['Proprietor', 'Principal', 'Administrator', 'Other']),
  otherRoleExplanation: z.string().trim().max(500).optional().default(''),
  proofType: z.enum(['signboard_or_gate', 'school_letterhead', 'registration_certificate']),

  payerName: z.string().trim().min(3, "Expected payer's name is required"),

  declOwnerOrRep: z.literal('true', { message: 'You must confirm you are the owner or authorised representative.' }),
  declPhoneCheck: z.literal('true', { message: 'You must acknowledge phone verification before activation.' }),
  declTerms: z.literal('true', { message: 'You must accept the Terms of Use and verification policy.' }),

  verifiedEmailToken: z.string().min(10, 'Please verify your school email address with the 6-digit code first.'),
  captchaAnswer: z.string().trim().min(1, 'Please complete the security check.'),
  captchaToken: z.string().min(10, 'Missing security challenge. Please refresh and try again.'),
});

/**
 * POST /api/verification/submit
 *
 * Receives the 5-section school verification form + uploaded proof document.
 * - Blocks bots via honeypot + server-signed CAPTCHA
 * - Enforces verified school email (OTP), valid NG/+263 phone formats, and package/student-range match
 * - Flags duplicate orders matching an existing school phone number or school name
 * - Saves order strictly as "pending_verification" — NEVER activates an account automatically
 * - Payment is NOT taken on this form; payment happens after manual phone verification approval.
 */
export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const { allowed } = await rateLimit({ windowMs: 15 * 60 * 1000, max: 3, key: `ver-submit:${ip}` });
  if (!allowed) {
    return NextResponse.json(
      { error: 'Too many submissions from your network. Please wait 15 minutes and try again.' },
      { status: 429 }
    );
  }

  try {
    const formData = await req.formData();

    // ── 1. Anti-abuse: Honeypot check ──────────────────────────────
    const honeypot = String(formData.get('website_hp') ?? '').trim();
    if (honeypot.length > 0) {
      console.warn(`[verification/submit] Honeypot triggered by IP ${ip}`);
      return NextResponse.json({ error: 'Unable to process submission.' }, { status: 400 });
    }

    // ── 2. Extract and validate fields ─────────────────────────────
    const rawFields: Record<string, string> = {};
    for (const key of [
      'planTier', 'billingCycle', 'studentRange',
      'schoolName', 'schoolType', 'fullAddress', 'country', 'state', 'lga',
      'schoolPhone', 'schoolEmail', 'websiteOrSocial', 'cacOrRegNumber',
      'proprietorName', 'proprietorPhone', 'applicantRole', 'otherRoleExplanation',
      'proofType', 'payerName',
      'declOwnerOrRep', 'declPhoneCheck', 'declTerms',
      'verifiedEmailToken', 'captchaAnswer', 'captchaToken',
    ]) {
      rawFields[key] = String(formData.get(key) ?? '');
    }

    const parsed = submissionSchema.safeParse(rawFields);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field) fieldErrors[String(field)] = issue.message;
      }
      return NextResponse.json(
        { error: 'Please fix the highlighted fields before submitting.', fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const fieldErrors: Record<string, string> = {};

    // ── 3. Verify CAPTCHA (IP-bound, single-use, 5-min TTL) ────────
    const captchaCheck = verifyCaptchaChallenge(data.captchaAnswer, data.captchaToken, ip);
    if (!captchaCheck.valid) {
      fieldErrors.captchaAnswer = captchaCheck.reason || 'Security check failed.';
    }

    // ── 4. Verify Email OTP Proof ──────────────────────────────────
    if (!verifyEmailProof(data.schoolEmail, data.verifiedEmailToken)) {
      fieldErrors.schoolEmail = 'Email verification expired or does not match. Please verify your email code again.';
    }

    // ── 5. Check Package matches Number of Students ────────────────
    if (!doesStudentRangeMatchPlan(data.planTier as PlanTier, data.studentRange as StudentRange)) {
      fieldErrors.studentRange = 'Number of students does not match the selected package tier. Please select the matching range or switch package.';
    }

    // ── 6. Validate State & LGA dropdowns ──────────────────────────
    const validStates = getStatesForCountry(data.country as SupportedCountry);
    if (!validStates.includes(data.state)) {
      fieldErrors.state = 'Please select a valid State / Province from the list.';
    } else {
      const validLgas = getLgasForState(data.country as SupportedCountry, data.state);
      if (!validLgas.includes(data.lga)) {
        fieldErrors.lga = 'Please select a valid LGA / District from the list.';
      }
    }

    // ── 7. Validate Nigerian / Zimbabwe (+263) phone numbers ───────
    const schoolPhoneResult = validateAndNormalizePhone(data.schoolPhone);
    if (!schoolPhoneResult.valid) {
      fieldErrors.schoolPhone = schoolPhoneResult.error || 'Invalid school phone number.';
    }

    const proprietorPhoneResult = validateAndNormalizePhone(data.proprietorPhone);
    if (!proprietorPhoneResult.valid) {
      fieldErrors.proprietorPhone = proprietorPhoneResult.error || 'Invalid proprietor phone number.';
    }

    // ── 8. Role = "Other" explanation requirement ──────────────────
    if (data.applicantRole === 'Other' && data.otherRoleExplanation.length < 10) {
      fieldErrors.otherRoleExplanation = "Please explain your role and provide the proprietor's contact details (at least 10 characters).";
    }

    // ── 9. Validate uploaded verification document (size + MIME + magic bytes) ─
    const proofFile = formData.get('proofFile');
    let fileBuffer: Buffer | null = null;
    let detectedMime: string | null = null;

    if (!(proofFile instanceof File) || proofFile.size === 0) {
      fieldErrors.proofFile = 'Please upload a signboard/gate photo, school letterhead, or registration certificate.';
    } else {
      if (!ALLOWED_MIME_TYPES.has(proofFile.type)) {
        fieldErrors.proofFile = 'Unsupported file format. Please upload a JPG, PNG, WebP image, or PDF document.';
      } else if (proofFile.size > MAX_FILE_SIZE_BYTES) {
        fieldErrors.proofFile = 'File is too large. Maximum allowed size is 4 MB.';
      } else {
        fileBuffer = Buffer.from(await proofFile.arrayBuffer());
        detectedMime = detectAllowedFileMagic(fileBuffer);
        if (!detectedMime) {
          fieldErrors.proofFile = 'File content does not match a valid JPG, PNG, WebP image, or PDF document.';
        }
      }
    }

    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        { error: 'Please review the highlighted fields below.', fieldErrors },
        { status: 400 }
      );
    }

    const file = proofFile as File;
    const referenceCode = generateVerificationReference();
    const normalizedSchoolName = normalizeSchoolName(data.schoolName);

    // ── 10. Duplicate detection (one order per school phone & name) ─
    let isDuplicateFlagged = false;
    let duplicateReason: string | null = null;

    const { data: existingMatches, error: dupQueryErr } = await supabaseAdmin
      .from('school_verification_orders')
      .select('reference_code, school_name_normalized, school_phone_normalized, status')
      .or(
        `school_phone_normalized.eq.${schoolPhoneResult.normalized},school_name_normalized.eq.${normalizedSchoolName}`
      )
      .in('status', ['pending_verification', 'approved', 'on_hold'])
      .limit(5);

    if (dupQueryErr) {
      console.error('[verification/submit] Duplicate check query error:', dupQueryErr);
      if (dupQueryErr.code === '42P01' || dupQueryErr.message?.includes('school_verification_orders')) {
        return NextResponse.json(
          { error: 'Verification database table is not initialized yet. Please run the Supabase migration first.' },
          { status: 503 }
        );
      }
    } else if (existingMatches && existingMatches.length > 0) {
      isDuplicateFlagged = true;
      const reasons: string[] = [];
      const phoneMatch = existingMatches.find(
        (m) => m.school_phone_normalized === schoolPhoneResult.normalized
      );
      const nameMatch = existingMatches.find(
        (m) => m.school_name_normalized === normalizedSchoolName
      );
      if (phoneMatch) reasons.push(`Same school phone number as order ${phoneMatch.reference_code}`);
      if (nameMatch) reasons.push(`Same school name as order ${nameMatch.reference_code}`);
      duplicateReason = reasons.join('; ');
    }

    // ── 11. Upload proof document to private Supabase Storage ──────
    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100);
    const storagePath = `orders/${referenceCode}/${Date.now()}-${safeFileName}`;

    const { error: uploadErr } = await supabaseAdmin.storage
      .from('verification-documents')
      .upload(storagePath, fileBuffer!, {
        contentType: detectedMime || file.type,
        upsert: false,
      });

    if (uploadErr) {
      console.error('[verification/submit] Storage upload failed:', uploadErr);
      return NextResponse.json(
        { error: 'Failed to upload verification document. Please ensure the verification-documents storage bucket exists and try again.' },
        { status: 500 }
      );
    }

    // ── 12. Save order strictly as "pending_verification" ──────────
    const nowIso = new Date().toISOString();
    const { error: insertErr } = await supabaseAdmin
      .from('school_verification_orders')
      .insert({
        reference_code: referenceCode,
        plan_tier: data.planTier,
        billing_cycle: data.billingCycle,
        student_range: data.studentRange,
        school_name: data.schoolName,
        school_name_normalized: normalizedSchoolName,
        school_type: data.schoolType,
        full_address: data.fullAddress,
        country: data.country,
        state: data.state,
        lga: data.lga,
        school_phone: data.schoolPhone,
        school_phone_normalized: schoolPhoneResult.normalized,
        school_email: data.schoolEmail.toLowerCase(),
        school_email_verified: true,
        website_or_social: data.websiteOrSocial || null,
        cac_or_reg_number: data.cacOrRegNumber || null,
        proprietor_name: data.proprietorName,
        proprietor_phone: data.proprietorPhone,
        proprietor_phone_normalized: proprietorPhoneResult.normalized,
        applicant_role: data.applicantRole,
        other_role_explanation: data.applicantRole === 'Other' ? data.otherRoleExplanation : null,
        proof_type: data.proofType,
        proof_file_path: storagePath,
        proof_file_name: file.name,
        payer_name: data.payerName,
        declarations: {
          owner_or_authorised_rep: true,
          understands_phone_verification: true,
          accepted_terms_and_refund_policy: true,
          accepted_at: nowIso,
        },
        status: 'pending_verification',
        is_duplicate_flagged: isDuplicateFlagged,
        duplicate_reason: duplicateReason,
        checklist: {
          staff_answered: false,
          proprietor_matches: false,
          document_matches: false,
          payer_matches: false,
        },
        created_at: nowIso,
        updated_at: nowIso,
      });

    if (insertErr) {
      console.error('[verification/submit] DB insert failed:', insertErr);
      // Clean up uploaded file if DB insert failed
      await supabaseAdmin.storage.from('verification-documents').remove([storagePath]);
      return NextResponse.json(
        { error: 'Unable to save your verification request right now. Please try again.' },
        { status: 500 }
      );
    }

    // ── 13. Notify buyer & Titbeat verification team ───────────────
    const adminBaseUrl = env.NODE_ENV === 'development' ? req.nextUrl.origin : env.NEXT_PUBLIC_SITE_URL;
    await sendVerificationReceivedEmails({
      schoolEmail: data.schoolEmail,
      schoolName: data.schoolName,
      proprietorName: data.proprietorName,
      schoolPhone: schoolPhoneResult.normalized,
      proprietorPhone: proprietorPhoneResult.normalized,
      planTier: data.planTier,
      billingCycle: data.billingCycle,
      referenceCode,
      isDuplicateFlagged,
      duplicateReason,
      adminBaseUrl,
    });

    return NextResponse.json({
      success: true,
      referenceCode,
      status: 'pending_verification',
      isDuplicateFlagged,
      message:
        'Thank you. We will call you within 24 hours to confirm your school details. Your account will be activated after this check.',
    });
  } catch (err) {
    console.error('[verification/submit] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Unexpected error while submitting your verification request.' },
      { status: 500 }
    );
  }
}
