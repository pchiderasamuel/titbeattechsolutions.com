import { Resend } from 'resend';
import { env } from '@/lib/env';

if (!env.RESEND_API_KEY) {
  console.warn('[email] RESEND_API_KEY not set — emails will be logged only');
}

const resend  = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;
const FROM    = env.EMAIL_FROM;
const APP_URL = env.APP_URL;

/** Escapes HTML special characters to prevent HTML injection in emails. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** ─────────────────────────────────────────────────────────────────
 *  sendWelcomeEmail
 *  Sends the temporary password + first-login instructions to the
 *  new school admin. Returns true on success, false on failure.
 * ───────────────────────────────────────────────────────────────── */
export async function sendWelcomeEmail(params: {
  to: string;
  adminName: string;
  schoolName: string;
  tempPassword: string;
  planTier: string;
}): Promise<boolean> {
  const { to, adminName, schoolName, tempPassword, planTier } = params;
  const safeAdmin = escapeHtml(adminName);
  const safeSchool = escapeHtml(schoolName);
  const safeTo = escapeHtml(to);
  const safePwd = escapeHtml(tempPassword);
  const safeTier = escapeHtml(planTier.charAt(0).toUpperCase() + planTier.slice(1));

  const html = `
    <!DOCTYPE html>
    <html>
    <body style="font-family:Inter,sans-serif;background:#F8FAFC;padding:40px 0;">
      <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:16px;
                  border:1px solid #D4E5FF;overflow:hidden;">
        <div style="background:#003366;padding:28px 32px;">
          <img src="${env.NEXT_PUBLIC_SITE_URL}/tbt-logo-white.png" alt="TitbeatTech Solutions" width="200" style="display:block;border:none;outline:none;margin-bottom:24px;" />
          <h1 style="color:#fff;margin:0;font-size:22px;font-weight:800;">
            Welcome to Titbeat SchoolPro! 🚀
          </h1>
          <p style="color:#94A3B8;margin:6px 0 0;font-size:14px;">
            Your school management platform is ready
          </p>
        </div>

        <div style="padding:32px;">
          <p style="color:#0F172A;font-size:16px;margin:0 0 16px;">
            Hi <strong>${safeAdmin}</strong>,
          </p>
          <p style="color:#334155;font-size:15px;line-height:1.7;margin:0 0 20px;">
            Your <strong>${safeSchool}</strong> account has been created on the
            <strong style="color:#003366;">${safeTier} Plan</strong>.
            Here are your temporary login credentials:
          </p>

          <div style="background:#F0F7FF;border:1px solid #D4E5FF;border-radius:12px;
                      padding:20px 24px;margin:0 0 24px;">
            <p style="margin:0 0 8px;font-size:13px;color:#64748B;font-weight:600;
                      text-transform:uppercase;letter-spacing:1px;">Login Email</p>
            <p style="margin:0 0 16px;font-size:16px;font-weight:700;color:#0F172A;">${safeTo}</p>

            <p style="margin:0 0 8px;font-size:13px;color:#64748B;font-weight:600;
                      text-transform:uppercase;letter-spacing:1px;">Temporary Password</p>
            <p style="margin:0;font-size:18px;font-weight:900;color:#003366;
                      letter-spacing:2px;font-family:monospace;">${safePwd}</p>
          </div>

          <div style="background:#FFF7ED;border:1px solid #FED7AA;border-radius:10px;
                      padding:14px 18px;margin:0 0 24px;">
            <p style="margin:0;font-size:14px;color:#92400E;font-weight:600;">
              ⚠️ Important: You <em>must</em> change this password when you first log in.
              Do not share it with anyone.
            </p>
          </div>

          <a href="${APP_URL}/login" target="_blank"
             style="display:inline-block;background:#2563EB;color:#fff;
                    text-decoration:none;padding:14px 28px;border-radius:10px;
                    font-weight:700;font-size:15px;">
            Access App &amp; Set New Password →
          </a>

          <hr style="border:none;border-top:1px solid #E2E8F0;margin:28px 0;" />

          <p style="color:#64748B;font-size:13px;line-height:1.7;margin:0;">
            If you did not sign up for Titbeat SchoolPro or believe this email was sent in error,
            please contact us at
            <a href="mailto:titbeattechsolutions@gmail.com" style="color:#2563EB;">
              titbeattechsolutions@gmail.com
            </a>.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    if (!resend) {
      console.log('[email] Welcome email (no Resend configured):', { to, tempPassword });
      return true;
    }

    const { error } = await resend.emails.send({
      from: FROM,
      to,
      subject: `Your Titbeat SchoolPro account is ready — ${schoolName}`,
      html,
    });

    if (error) {
      console.error('[email] Resend error sending welcome email:', error);
      return false;
    }

    return true;
  } catch (err) {
    console.error('[email] Exception sending welcome email:', err);
    return false;
  }
}

/** ─────────────────────────────────────────────────────────────────
 *  sendPaymentFailedEmail
 *  Notifies the admin that a renewal payment failed (≠ canceled).
 * ───────────────────────────────────────────────────────────────── */
export async function sendPaymentFailedEmail(params: {
  to: string;
  adminName: string;
  schoolName: string;
  planTier: string;
}): Promise<boolean> {
  const { to, adminName, schoolName, planTier } = params;
  const safeAdmin = escapeHtml(adminName);
  const safeSchool = escapeHtml(schoolName);
  const safeTier = escapeHtml(planTier);

  const html = `
    <!DOCTYPE html>
    <html>
    <body style="font-family:Inter,sans-serif;background:#F8FAFC;padding:40px 0;">
      <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:16px;
                  border:1px solid #FED7AA;overflow:hidden;">
        <div style="background:#DC2626;padding:28px 32px;">
          <h1 style="color:#fff;margin:0;font-size:22px;font-weight:800;">
            Payment Failed — Action Required
          </h1>
        </div>
        <div style="padding:32px;">
          <p style="color:#0F172A;font-size:16px;margin:0 0 16px;">
            Hi <strong>${safeAdmin}</strong>,
          </p>
          <p style="color:#334155;font-size:15px;line-height:1.7;margin:0 0 20px;">
            We were unable to collect your renewal payment for
            <strong>${safeSchool}</strong> (${safeTier} Plan).
            Your account is now <strong style="color:#DC2626;">past due</strong>.
          </p>
          <p style="color:#334155;font-size:15px;line-height:1.7;margin:0 0 24px;">
            Please update your payment method to avoid service interruption.
            Your data is safe and we will retry the charge automatically.
          </p>
          <a href="${APP_URL}/billing" target="_blank"
             style="display:inline-block;background:#DC2626;color:#fff;
                    text-decoration:none;padding:14px 28px;border-radius:10px;
                    font-weight:700;font-size:15px;">
            Update Payment Method →
          </a>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    if (!resend) {
      console.log('[email] Payment failed email (no Resend):', { to });
      return true;
    }
    const { error } = await resend.emails.send({
      from: FROM,
      to,
      subject: `Action required: Payment failed for ${schoolName}`,
      html,
    });
    if (error) { console.error('[email] Resend payment-failed error:', error); return false; }
    return true;
  } catch (err) {
    console.error('[email] Exception sending payment-failed email:', err);
    return false;
  }
}

/** ─────────────────────────────────────────────────────────────────
 *  sendVerificationOtpEmail
 *  Sends a 6-digit email verification code during school registration.
 *  Intentionally omits arbitrary user-supplied strings to prevent abuse.
 * ───────────────────────────────────────────────────────────────── */
export async function sendVerificationOtpEmail(params: {
  to: string;
  code: string;
}): Promise<boolean> {
  const { to, code } = params;
  const safeCode = escapeHtml(code);

  const html = `
    <!DOCTYPE html>
    <html>
    <body style="font-family:Inter,sans-serif;background:#F8FAFC;padding:40px 0;">
      <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:16px;
                  border:1px solid #D4E5FF;overflow:hidden;">
        <div style="background:#003366;padding:24px 32px;">
          <h1 style="color:#fff;margin:0;font-size:20px;font-weight:800;">
            Verify Your School Email
          </h1>
          <p style="color:#94A3B8;margin:6px 0 0;font-size:13px;">
            Titbeat SchoolPro Verification Request
          </p>
        </div>
        <div style="padding:32px;">
          <p style="color:#334155;font-size:15px;line-height:1.7;margin:0 0 20px;">
            Use the 6-digit code below to verify your email address for your Titbeat SchoolPro registration:
          </p>
          <div style="background:#F0F7FF;border:1px solid #D4E5FF;border-radius:12px;
                      padding:20px 24px;margin:0 0 20px;text-align:center;">
            <p style="margin:0;font-size:32px;font-weight:900;color:#003366;
                      letter-spacing:8px;font-family:monospace;">${safeCode}</p>
          </div>
          <p style="color:#64748B;font-size:13px;line-height:1.6;margin:0;">
            This code expires in <strong>10 minutes</strong>. If you did not request this code, you can safely ignore this email or contact
            <a href="mailto:titbeattechsolutions@gmail.com" style="color:#2563EB;">titbeattechsolutions@gmail.com</a>.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    if (!resend) {
      console.log('[email] Verification OTP (no Resend configured):', { to, code });
      return true;
    }
    const { error } = await resend.emails.send({
      from: FROM,
      to,
      subject: `${safeCode} is your Titbeat SchoolPro verification code`,
      html,
    });
    if (error) {
      console.error('[email] Resend OTP error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[email] Exception sending OTP email:', err);
    return false;
  }
}

/** ─────────────────────────────────────────────────────────────────
 *  sendVerificationReceivedEmails
 *  1. Confirms receipt to the school (Pending Verification).
 *  2. Alerts Titbeat staff at titbeattechsolutions@gmail.com to run
 *     the manual 4-point phone verification checklist.
 * ───────────────────────────────────────────────────────────────── */
export async function sendVerificationReceivedEmails(params: {
  schoolEmail: string;
  schoolName: string;
  proprietorName: string;
  schoolPhone: string;
  proprietorPhone: string;
  planTier: string;
  billingCycle: string;
  referenceCode: string;
  isDuplicateFlagged: boolean;
  duplicateReason?: string | null;
  adminBaseUrl?: string;
}): Promise<void> {
  const safeSchool = escapeHtml(params.schoolName);
  const safeProp = escapeHtml(params.proprietorName);
  const safeSchoolPhone = escapeHtml(params.schoolPhone);
  const safePropPhone = escapeHtml(params.proprietorPhone);
  const safeEmail = escapeHtml(params.schoolEmail);
  const safeTier = escapeHtml(params.planTier.toUpperCase());
  const safeCycle = escapeHtml(params.billingCycle);
  const safeRef = escapeHtml(params.referenceCode);
  const safeDupReason = escapeHtml(params.duplicateReason || 'Matching phone or school name found');

  const buyerHtml = `
    <!DOCTYPE html>
    <html>
    <body style="font-family:Inter,sans-serif;background:#F8FAFC;padding:40px 0;">
      <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:16px;
                  border:1px solid #D4E5FF;overflow:hidden;">
        <div style="background:#003366;padding:24px 32px;">
          <h1 style="color:#fff;margin:0;font-size:20px;font-weight:800;">
            Verification Request Received
          </h1>
          <p style="color:#94A3B8;margin:6px 0 0;font-size:13px;">
            Reference: ${safeRef}
          </p>
        </div>
        <div style="padding:32px;">
          <p style="color:#0F172A;font-size:15px;margin:0 0 16px;">
            Hi <strong>${safeProp}</strong>,
          </p>
          <p style="color:#334155;font-size:15px;line-height:1.7;margin:0 0 20px;">
            Thank you. We will call you within <strong>24 hours</strong> to confirm your school details for
            <strong>${safeSchool}</strong> (${safeTier} — ${safeCycle}). Your account will be activated after this check.
          </p>
          <div style="background:#FFFBEB;border:1px solid #FDE68A;border-radius:10px;padding:14px 18px;margin:0 0 20px;">
            <p style="margin:0;font-size:13px;color:#92400E;">
              <strong>Payment Note:</strong> Payment is only requested after our team verifies your school. No charge has been made today.
            </p>
          </div>
          <p style="color:#64748B;font-size:13px;margin:0;">
            Need assistance? Reply to <a href="mailto:titbeattechsolutions@gmail.com" style="color:#2563EB;">titbeattechsolutions@gmail.com</a>
            and quote reference <strong>${safeRef}</strong>.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const staffHtml = `
    <!DOCTYPE html>
    <html>
    <body style="font-family:Inter,sans-serif;background:#F8FAFC;padding:24px 0;">
      <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;border:1px solid #E2E8F0;padding:24px;">
        <h2 style="margin:0 0 12px;color:#0F172A;">New School Verification Order — ${safeRef}</h2>
        ${params.isDuplicateFlagged ? `<p style="background:#FEF2F2;border:1px solid #FECACA;color:#991B1B;padding:10px 12px;border-radius:8px;font-weight:700;">⚠️ DUPLICATE FLAGGED: ${safeDupReason}</p>` : ''}
        <p><strong>School:</strong> ${safeSchool}</p>
        <p><strong>Package:</strong> ${safeTier} (${safeCycle})</p>
        <p><strong>Proprietor:</strong> ${safeProp}</p>
        <p><strong>School Phone:</strong> ${safeSchoolPhone}</p>
        <p><strong>Proprietor Phone:</strong> ${safePropPhone}</p>
        <p><strong>School Email (Verified):</strong> ${safeEmail}</p>
        <p style="margin-top:16px;">
          <a href="${escapeHtml(params.adminBaseUrl || env.NEXT_PUBLIC_SITE_URL)}/admin/verifications" style="display:inline-block;background:#2563EB;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:700;">
            Open Verification Checklist →
          </a>
        </p>
      </div>
    </body>
    </html>
  `;

  if (!resend) {
    console.log('[email] Verification received (no Resend configured):', {
      referenceCode: params.referenceCode,
      schoolName: params.schoolName,
      schoolEmail: params.schoolEmail,
    });
    return;
  }

  await Promise.allSettled([
    resend.emails.send({
      from: FROM,
      to: params.schoolEmail,
      subject: `We received your verification request (${params.referenceCode}) — Titbeat SchoolPro`,
      html: buyerHtml,
    }),
    resend.emails.send({
      from: FROM,
      to: 'titbeattechsolutions@gmail.com',
      subject: `${params.isDuplicateFlagged ? '[DUPLICATE] ' : ''}[Verify Order] ${params.schoolName} (${params.referenceCode})`,
      html: staffHtml,
    }),
  ]);
}

/** ─────────────────────────────────────────────────────────────────
 *  sendApprovalPaymentEmail
 *  Sent automatically when staff approve a verified school order.
 *  Includes BOTH:
 *   1. Direct Paystack payment link (auto-provisions account via webhook)
 *   2. UBA Bank Transfer option with the school's order reference
 * ───────────────────────────────────────────────────────────────── */
export async function sendApprovalPaymentEmail(params: {
  to: string;
  proprietorName: string;
  schoolName: string;
  payerName: string;
  planTier: string;
  billingCycle: string;
  amountNaira: number;
  referenceCode: string;
  paystackUrl: string | null;
}): Promise<boolean> {
  const safeProp = escapeHtml(params.proprietorName);
  const safeSchool = escapeHtml(params.schoolName);
  const safePayer = escapeHtml(params.payerName);
  const safeTier = escapeHtml(params.planTier.charAt(0).toUpperCase() + params.planTier.slice(1));
  const safeCycle = escapeHtml(params.billingCycle === 'annual' ? 'Annual (3 Terms — 10% off)' : 'Termly');
  const safeRef = escapeHtml(params.referenceCode);
  const amountFormatted = `₦${params.amountNaira.toLocaleString()}${params.planTier === 'enterprise' ? '+' : ''}`;
  const waText = encodeURIComponent(
    `Hello TitbeatTech, I just completed bank transfer for ${params.schoolName}. Order Ref: ${params.referenceCode}`
  );

  const paystackBlock = params.paystackUrl
    ? `
      <div style="background:#F0F7FF;border:1px solid #BFDBFE;border-radius:12px;padding:20px 24px;margin:0 0 20px;">
        <h2 style="margin:0 0 8px;font-size:16px;color:#1E3A8A;">Option 1: Pay Online via Paystack (Instant Activation)</h2>
        <p style="margin:0 0 16px;font-size:14px;color:#334155;line-height:1.6;">
          Pay securely with card, bank transfer, or USSD via Paystack. Your school account and login credentials are created automatically right after payment.
        </p>
        <a href="${escapeHtml(params.paystackUrl)}" target="_blank"
           style="display:inline-block;background:#2563EB;color:#fff;text-decoration:none;
                  padding:13px 26px;border-radius:10px;font-weight:700;font-size:15px;">
          Pay ${amountFormatted} with Paystack →
        </a>
      </div>
    `
    : '';

  const html = `
    <!DOCTYPE html>
    <html>
    <body style="font-family:Inter,sans-serif;background:#F8FAFC;padding:40px 0;">
      <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;
                  border:1px solid #D4E5FF;overflow:hidden;">
        <div style="background:#003366;padding:28px 32px;">
          <h1 style="color:#fff;margin:0;font-size:21px;font-weight:800;">
            School Verified — Complete Your Payment ✅
          </h1>
          <p style="color:#94A3B8;margin:6px 0 0;font-size:13px;">
            Reference: ${safeRef} · ${safeTier} Plan (${safeCycle})
          </p>
        </div>

        <div style="padding:32px;">
          <p style="color:#0F172A;font-size:15px;margin:0 0 14px;">
            Hi <strong>${safeProp}</strong>,
          </p>
          <p style="color:#334155;font-size:15px;line-height:1.7;margin:0 0 20px;">
            Great news! Your school verification for <strong>${safeSchool}</strong> has been approved.
            Please complete your subscription payment of <strong>${amountFormatted}</strong> using either option below.
          </p>

          <div style="background:#FFFBEB;border:1px solid #FDE68A;border-radius:10px;padding:12px 16px;margin:0 0 20px;">
            <p style="margin:0;font-size:13px;color:#92400E;">
              <strong>Important:</strong> The payer&apos;s name must match <strong>${safePayer}</strong> (the school or proprietor&apos;s name).
            </p>
          </div>

          ${paystackBlock}

          <div style="background:#F8FAFC;border:1px solid #CBD5E1;border-radius:12px;padding:20px 24px;margin:0 0 24px;">
            <h2 style="margin:0 0 10px;font-size:16px;color:#0F172A;">
              ${params.paystackUrl ? 'Option 2: ' : ''}Direct Bank Transfer
            </h2>
            <p style="margin:0 0 6px;font-size:14px;color:#334155;"><strong>Bank:</strong> UBA Bank Plc</p>
            <p style="margin:0 0 6px;font-size:14px;color:#334155;"><strong>Account Number:</strong> <span style="font-family:monospace;font-size:16px;font-weight:800;color:#0F172A;">1030718002</span></p>
            <p style="margin:0 0 6px;font-size:14px;color:#334155;"><strong>Account Name:</strong> TITBEAT TECH SOLUTION</p>
            <p style="margin:0 0 12px;font-size:14px;color:#334155;"><strong>Payment Narration / Reference:</strong> <span style="font-family:monospace;font-weight:800;color:#1D4ED8;">${safeRef}</span></p>
            <p style="margin:0;font-size:13px;color:#475569;line-height:1.6;">
              After transferring, send your receipt and reference <strong>${safeRef}</strong> to our WhatsApp onboarding desk at
              <a href="https://wa.me/2349049524320?text=${waText}" style="color:#2563EB;font-weight:700;">+234 904 952 4320</a>
              for activation.
            </p>
          </div>

          <p style="color:#64748B;font-size:13px;margin:0;">
            Questions? Reply to <a href="mailto:titbeattechsolutions@gmail.com" style="color:#2563EB;">titbeattechsolutions@gmail.com</a>.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    if (!resend) {
      console.log('[email] Approval payment email (no Resend configured):', {
        to: params.to,
        referenceCode: params.referenceCode,
        paystackUrl: params.paystackUrl,
      });
      return true;
    }

    const { error } = await resend.emails.send({
      from: FROM,
      to: params.to,
      subject: `Approved: Complete payment for ${params.schoolName} (${params.referenceCode})`,
      html,
    });

    if (error) {
      console.error('[email] Resend approval payment email error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[email] Exception sending approval payment email:', err);
    return false;
  }
}
