'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import styles from './CheckoutModal.module.css';
import {
  PLAN_TO_STUDENT_RANGE,
  STUDENT_RANGE_OPTIONS,
  STUDENT_RANGE_TO_PLAN,
  doesStudentRangeMatchPlan,
  getLgasForState,
  getStatesForCountry,
  validateAndNormalizePhone,
  type PlanTier,
  type StudentRange,
  type SupportedCountry,
} from '@/lib/locations';

const PLANS: Record<PlanTier, { name: string; students: string; basePrice: number; isCustom?: boolean }> = {
  micro:      { name: 'Micro',      students: '0–200 students (₦300/student)',     basePrice: 60000 },
  starter:    { name: 'Starter',    students: '201–500 students (₦300/student)',   basePrice: 150000 },
  growth:     { name: 'Growth',     students: '501–1,000 students (₦300/student)', basePrice: 300000 },
  enterprise: { name: 'Enterprise', students: '1,001+ students (₦300/student)',    basePrice: 300000, isCustom: true },
};

const SCHOOL_TYPES = ['Nursery', 'Primary', 'Secondary', 'Combined'] as const;
const ROLES = ['Proprietor', 'Principal', 'Administrator', 'Other'] as const;
const PROOF_TYPES = [
  { value: 'signboard_or_gate', label: 'Photo of school signboard or gate' },
  { value: 'school_letterhead', label: 'School letterhead' },
  { value: 'registration_certificate', label: 'Registration or approval certificate' },
] as const;

interface Props {
  plan: string | null;
  isAnnual?: boolean;
  onClose: () => void;
}

export default function CheckoutModal({ plan, isAnnual = false, onClose }: Props) {
  const initialPlan: PlanTier =
    plan && plan in PLANS ? (plan as PlanTier) : 'starter';

  // Section 1: Package
  const [selectedPlan, setSelectedPlan] = useState<PlanTier>(initialPlan);
  const [studentRange, setStudentRange] = useState<StudentRange>(PLAN_TO_STUDENT_RANGE[initialPlan]);

  // Section 2: School details
  const [schoolName, setSchoolName] = useState('');
  const [schoolType, setSchoolType] = useState<(typeof SCHOOL_TYPES)[number]>('Combined');
  const [fullAddress, setFullAddress] = useState('');
  const [country, setCountry] = useState<SupportedCountry>('Nigeria');
  const [stateLoc, setStateLoc] = useState('');
  const [lga, setLga] = useState('');
  const [schoolPhone, setSchoolPhone] = useState('');
  const [schoolEmail, setSchoolEmail] = useState('');
  const [websiteOrSocial, setWebsiteOrSocial] = useState('');
  const [cacOrRegNumber, setCacOrRegNumber] = useState('');

  // Email OTP state
  const [otpToken, setOtpToken] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpMessage, setOtpMessage] = useState('');
  const [verifiedEmailToken, setVerifiedEmailToken] = useState('');

  // Section 3: Proprietor or owner
  const [proprietorName, setProprietorName] = useState('');
  const [proprietorPhone, setProprietorPhone] = useState('');
  const [applicantRole, setApplicantRole] = useState<(typeof ROLES)[number]>('Proprietor');
  const [otherRoleExplanation, setOtherRoleExplanation] = useState('');
  const [proofType, setProofType] = useState<(typeof PROOF_TYPES)[number]['value']>('signboard_or_gate');
  const [proofFile, setProofFile] = useState<File | null>(null);

  // Section 4: Payment
  const [payerName, setPayerName] = useState('');

  // Section 5: Declarations
  const [declOwnerOrRep, setDeclOwnerOrRep] = useState(false);
  const [declPhoneCheck, setDeclPhoneCheck] = useState(false);
  const [declTerms, setDeclTerms] = useState(false);

  // Anti-abuse: Honeypot + Hardened SVG CAPTCHA
  const [honeypot, setHoneypot] = useState('');
  const [captchaImage, setCaptchaImage] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');

  // Submission state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [refCopied, setRefCopied] = useState(false);

  const loadCaptcha = useCallback(async () => {
    try {
      const res = await fetch('/api/verification/captcha', { cache: 'no-store' });
      const data = await res.json();
      if (data.imageDataUri && data.challengeToken) {
        setCaptchaImage(data.imageDataUri);
        setCaptchaToken(data.challengeToken);
        setCaptchaAnswer('');
      }
    } catch {
      setCaptchaImage('');
    }
  }, []);

  useEffect(() => {
    if (!plan) return;
    let cancelled = false;

    // Lock background scroll & allow Escape to close modal
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    fetch('/api/verification/captcha', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && data.imageDataUri && data.challengeToken) {
          setCaptchaImage(data.imageDataUri);
          setCaptchaToken(data.challengeToken);
          setCaptchaAnswer('');
        }
      })
      .catch(() => {
        if (!cancelled) setCaptchaImage('');
      });

    return () => {
      cancelled = true;
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [plan, onClose]);

  if (!plan) return null;

  const p = PLANS[selectedPlan];
  const finalPrice = isAnnual ? p.basePrice * 3 * 0.9 : p.basePrice;
  const priceStr = p.isCustom
    ? 'Custom (Quoted after verification)'
    : `₦${finalPrice.toLocaleString()} / ${isAnnual ? 'year (3 terms)' : 'term'}`;

  const rangeMatchesPlan = doesStudentRangeMatchPlan(selectedPlan, studentRange);
  const suggestedPlan = STUDENT_RANGE_TO_PLAN[studentRange];

  const states = getStatesForCountry(country);
  const lgas = stateLoc ? getLgasForState(country, stateLoc) : [];

  // Check if payer name reasonably overlaps with school name or proprietor name
  const payerMatchesHint = (() => {
    const cleanPayer = payerName.trim().toLowerCase();
    if (cleanPayer.length < 3) return true;
    const tokens = cleanPayer.split(/\s+/).filter((t) => t.length >= 3);
    const schoolLower = schoolName.trim().toLowerCase();
    const propLower = proprietorName.trim().toLowerCase();
    if (!schoolLower && !propLower) return true;
    return tokens.some((t) => schoolLower.includes(t) || propLower.includes(t));
  })();

  const handleSendOtp = async () => {
    setOtpMessage('');
    setFieldErrors((prev) => ({ ...prev, schoolEmail: '' }));
    if (!schoolEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(schoolEmail.trim())) {
      setFieldErrors((prev) => ({ ...prev, schoolEmail: 'Enter a valid email address first.' }));
      return;
    }
    setOtpSending(true);
    try {
      const res = await fetch('/api/verification/send-email-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: schoolEmail.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.otpToken) {
        setOtpToken(data.otpToken);
        setOtpSent(true);
        setVerifiedEmailToken('');
        setOtpCode('');
        setOtpMessage(
          data.devCode
            ? `Code sent! (Dev test code: ${data.devCode})`
            : 'A 6-digit verification code has been sent to your email.'
        );
      } else {
        setFieldErrors((prev) => ({ ...prev, schoolEmail: data.error || 'Failed to send code.' }));
      }
    } catch {
      setFieldErrors((prev) => ({ ...prev, schoolEmail: 'Network error sending verification code.' }));
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpMessage('');
    setFieldErrors((prev) => ({ ...prev, schoolEmail: '' }));
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setFieldErrors((prev) => ({ ...prev, schoolEmail: 'Enter the 6-digit code from your email.' }));
      return;
    }
    setOtpVerifying(true);
    try {
      const res = await fetch('/api/verification/verify-email-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: schoolEmail.trim(),
          code: otpCode.trim(),
          otpToken,
        }),
      });
      const data = await res.json();
      if (res.ok && data.verified && data.verifiedEmailToken) {
        setVerifiedEmailToken(data.verifiedEmailToken);
        setOtpMessage('');
      } else {
        setFieldErrors((prev) => ({ ...prev, schoolEmail: data.error || 'Invalid code.' }));
      }
    } catch {
      setFieldErrors((prev) => ({ ...prev, schoolEmail: 'Network error verifying code.' }));
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const nextErrors: Record<string, string> = {};

    if (!rangeMatchesPlan) {
      nextErrors.studentRange = `Selected student count requires the ${PLANS[suggestedPlan].name} package.`;
    }
    if (schoolName.trim().length < 3) nextErrors.schoolName = 'School name is required (at least 3 characters).';
    if (fullAddress.trim().length < 5) nextErrors.fullAddress = 'Full school address is required.';
    if (!stateLoc) nextErrors.state = 'Please select a State / Province.';
    if (!lga) nextErrors.lga = 'Please select an LGA / District.';

    const schoolPhoneCheck = validateAndNormalizePhone(schoolPhone);
    if (!schoolPhoneCheck.valid) nextErrors.schoolPhone = schoolPhoneCheck.error || 'Invalid school phone number.';

    if (!schoolEmail.trim()) {
      nextErrors.schoolEmail = 'School email is required.';
    } else if (!verifiedEmailToken) {
      nextErrors.schoolEmail = 'Please click "Send Code" and verify your school email before submitting.';
    }

    if (proprietorName.trim().length < 3) nextErrors.proprietorName = 'Full name of the proprietor is required.';

    const propPhoneCheck = validateAndNormalizePhone(proprietorPhone);
    if (!propPhoneCheck.valid) nextErrors.proprietorPhone = propPhoneCheck.error || 'Invalid proprietor phone number.';

    if (applicantRole === 'Other' && otherRoleExplanation.trim().length < 10) {
      nextErrors.otherRoleExplanation = "Please explain your role and provide the proprietor's contact details.";
    }

    if (!proofFile) {
      nextErrors.proofFile = 'Please upload a signboard/gate photo, school letterhead, or registration certificate.';
    } else if (proofFile.size > 4 * 1024 * 1024) {
      nextErrors.proofFile = 'File is too large. Maximum allowed size is 4 MB.';
    }

    if (payerName.trim().length < 3) nextErrors.payerName = "Expected payer's name is required.";

    if (!declOwnerOrRep) nextErrors.declOwnerOrRep = 'Required declaration.';
    if (!declPhoneCheck) nextErrors.declPhoneCheck = 'Required declaration.';
    if (!declTerms) nextErrors.declTerms = 'Required declaration.';

    if (!captchaAnswer.trim()) nextErrors.captchaAnswer = 'Please answer the security check.';

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setError('Please complete all required fields and resolve the highlighted items.');
      return;
    }

    setFieldErrors({});
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('planTier', selectedPlan);
      fd.append('billingCycle', isAnnual ? 'annual' : 'termly');
      fd.append('studentRange', studentRange);
      fd.append('schoolName', schoolName.trim());
      fd.append('schoolType', schoolType);
      fd.append('fullAddress', fullAddress.trim());
      fd.append('country', country);
      fd.append('state', stateLoc);
      fd.append('lga', lga);
      fd.append('schoolPhone', schoolPhone.trim());
      fd.append('schoolEmail', schoolEmail.trim());
      fd.append('websiteOrSocial', websiteOrSocial.trim());
      fd.append('cacOrRegNumber', cacOrRegNumber.trim());
      fd.append('proprietorName', proprietorName.trim());
      fd.append('proprietorPhone', proprietorPhone.trim());
      fd.append('applicantRole', applicantRole);
      fd.append('otherRoleExplanation', otherRoleExplanation.trim());
      fd.append('proofType', proofType);
      if (proofFile) fd.append('proofFile', proofFile);
      fd.append('payerName', payerName.trim());
      fd.append('declOwnerOrRep', String(declOwnerOrRep));
      fd.append('declPhoneCheck', String(declPhoneCheck));
      fd.append('declTerms', String(declTerms));
      fd.append('verifiedEmailToken', verifiedEmailToken);
      fd.append('captchaAnswer', captchaAnswer.trim());
      fd.append('captchaToken', captchaToken);
      fd.append('website_hp', honeypot);

      const res = await fetch('/api/verification/submit', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setSubmittedRef(data.referenceCode);
        setSubmittedMsg(
          data.message ||
            'Thank you. We will call you within 24 hours to confirm your school details. Your account will be activated after this check.'
        );
      } else {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setError(data.error || 'Submission failed. Please check the form and try again.');
        if (data.fieldErrors?.captchaAnswer) {
          loadCaptcha();
        }
      }
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-label="School Verification & Registration">
        {/* LEFT SIDEBAR: PACKAGE SUMMARY */}
        <div className={styles.summary}>
          <div className={styles.badge}>{p.name} Plan</div>
          <h3>Titbeat SchoolPro — School Verification</h3>
          <div className={styles.row}>
            <span>Capacity</span>
            <strong>{p.students}</strong>
          </div>
          <div className={styles.row}>
            <span>Billing Cycle</span>
            <strong>{isAnnual ? 'Annual (3 Terms)' : 'Termly'}</strong>
          </div>
          <div className={styles.total}>
            <span>Est. Plan Fee</span>
            <span style={{ fontSize: p.isCustom ? '0.88rem' : '1rem', textAlign: 'right' }}>{priceStr}</span>
          </div>

          <div className={styles.dueTodayBadge}>
            🛡️ <strong>₦0 due today.</strong> Payment is made only after our team verifies your school by phone.
          </div>

          <ul className={styles.stepsList}>
            <li><span className={styles.stepDot}>1</span> Package &amp; Student Count</li>
            <li><span className={styles.stepDot}>2</span> School Details &amp; Email Code</li>
            <li><span className={styles.stepDot}>3</span> Proprietor &amp; Proof Upload</li>
            <li><span className={styles.stepDot}>4</span> Payer Confirmation</li>
            <li><span className={styles.stepDot}>5</span> Declarations &amp; Submit</li>
          </ul>

          <p className={styles.note}>
            🔒 To protect schools and prevent misuse, every registration is saved as <strong>Pending verification</strong> and reviewed by our onboarding team within 24 hours.
          </p>
        </div>

        {/* RIGHT PANE: FORM OR CONFIRMATION */}
        <div className={styles.formPane}>
          <button type="button" aria-label="Close modal" className={styles.close} onClick={onClose}>
            ×
          </button>

          {submittedRef ? (
            <div className={styles.successWrap}>
              <div className={styles.successIcon}>✓</div>
              <span className={styles.statusBadge}>⏳ Status: Pending verification</span>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--white)' }}>
                Verification Request Submitted
              </h3>
              <p style={{ maxWidth: '460px', fontSize: '0.96rem', color: '#334155', lineHeight: 1.65 }}>
                {submittedMsg}
              </p>

              <div className={styles.refBox}>
                <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Order Ref:</span>
                <span className={styles.refCode}>{submittedRef}</span>
                <button
                  type="button"
                  className={`${styles.copyBtn} ${refCopied ? styles.copyBtnCopied : ''}`}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(submittedRef);
                      setRefCopied(true);
                      setTimeout(() => setRefCopied(false), 2000);
                    } catch {
                      /* ignore clipboard unavailability */
                    }
                  }}
                >
                  {refCopied ? '✓ Copied' : 'Copy'}
                </button>
              </div>

              <p style={{ fontSize: '0.82rem', color: 'var(--muted)', maxWidth: '420px' }}>
                No payment was taken today. Once our team calls to confirm your details, we will send your payment link and activate your school account.
              </p>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button type="button" className={styles.submit} style={{ width: 'auto', padding: '0.75rem 1.75rem' }} onClick={onClose}>
                  Done
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className={styles.formHeader}>
                <h3>School Verification &amp; Order Form</h3>
                <p>Complete all 5 sections below. No payment is collected until your school is verified.</p>
              </div>

              <p className={styles.requiredNote}>
                <span className={styles.requiredStar} aria-hidden="true">*</span>
                <span>Indicates mandatory fields</span>
              </p>

              <form onSubmit={handleSubmit} noValidate>
                {/* Hidden Honeypot (anti-bot) */}
                <div className={styles.honeypot} aria-hidden="true">
                  <label htmlFor="website_hp">Leave this field empty</label>
                  <input
                    id="website_hp"
                    name="website_hp"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                {/* ── SECTION 1: PACKAGE ────────────────────────────────── */}
                <div className={styles.sectionCard}>
                  <div className={styles.sectionTitle}>
                    <span className={styles.sectionNum}>1</span>
                    <span>Package</span>
                  </div>

                  <div className={styles.row2}>
                    <div className={styles.field}>
                      <label htmlFor="ver-package">Package Chosen<span className={styles.requiredStar}>*</span></label>
                      <select
                        id="ver-package"
                        value={selectedPlan}
                        onChange={(e) => {
                          const next = e.target.value as PlanTier;
                          setSelectedPlan(next);
                          setStudentRange(PLAN_TO_STUDENT_RANGE[next]);
                          setFieldErrors((prev) => ({ ...prev, studentRange: '' }));
                        }}
                        required
                      >
                        <option value="micro">Micro (0–200 students)</option>
                        <option value="starter">Starter (201–500 students)</option>
                        <option value="growth">Growth (501–1,000 students)</option>
                        <option value="enterprise">Enterprise (1,001+ students)</option>
                      </select>
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="ver-students">Number of Students<span className={styles.requiredStar}>*</span></label>
                      <select
                        id="ver-students"
                        className={!rangeMatchesPlan || fieldErrors.studentRange ? styles.inputError : ''}
                        value={studentRange}
                        onChange={(e) => {
                          setStudentRange(e.target.value as StudentRange);
                          setFieldErrors((prev) => ({ ...prev, studentRange: '' }));
                        }}
                        required
                      >
                        {STUDENT_RANGE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.studentRange && <span className={styles.fieldError}>{fieldErrors.studentRange}</span>}
                    </div>
                  </div>

                  {!rangeMatchesPlan && (
                    <div className={styles.warningBox}>
                      <span>
                        ⚠️ <strong>Package mismatch:</strong> The <strong>{p.name}</strong> package covers{' '}
                        <strong>{p.students}</strong>, but you selected{' '}
                        <strong>{STUDENT_RANGE_OPTIONS.find((o) => o.value === studentRange)?.label}</strong>.
                      </span>
                      <button
                        type="button"
                        className={styles.switchPlanBtn}
                        onClick={() => {
                          setSelectedPlan(suggestedPlan);
                          setFieldErrors((prev) => ({ ...prev, studentRange: '' }));
                        }}
                      >
                        Switch to {PLANS[suggestedPlan].name} Plan
                      </button>
                    </div>
                  )}
                </div>

                {/* ── SECTION 2: SCHOOL DETAILS ─────────────────────────── */}
                <div className={styles.sectionCard}>
                  <div className={styles.sectionTitle}>
                    <span className={styles.sectionNum}>2</span>
                    <span>School Details</span>
                  </div>

                  <div className={styles.row2}>
                    <div className={styles.field}>
                      <label htmlFor="ver-school-name">School Name<span className={styles.requiredStar}>*</span></label>
                      <input
                        id="ver-school-name"
                        className={fieldErrors.schoolName ? styles.inputError : ''}
                        value={schoolName}
                        onChange={(e) => setSchoolName(e.target.value)}
                        placeholder="e.g. Greenfield International Academy"
                        required
                      />
                      {fieldErrors.schoolName && <span className={styles.fieldError}>{fieldErrors.schoolName}</span>}
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="ver-school-type">Type of School<span className={styles.requiredStar}>*</span></label>
                      <select
                        id="ver-school-type"
                        value={schoolType}
                        onChange={(e) => setSchoolType(e.target.value as (typeof SCHOOL_TYPES)[number])}
                        required
                      >
                        {SCHOOL_TYPES.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="ver-address">Full School Address<span className={styles.requiredStar}>*</span></label>
                    <input
                      id="ver-address"
                      className={fieldErrors.fullAddress ? styles.inputError : ''}
                      value={fullAddress}
                      onChange={(e) => setFullAddress(e.target.value)}
                      placeholder="Plot 14, School Road, Off Allen Avenue"
                      required
                    />
                    {fieldErrors.fullAddress && <span className={styles.fieldError}>{fieldErrors.fullAddress}</span>}
                  </div>

                  <div className={styles.row2}>
                    <div className={styles.field}>
                      <label htmlFor="ver-country">Country<span className={styles.requiredStar}>*</span></label>
                      <select
                        id="ver-country"
                        value={country}
                        onChange={(e) => {
                          setCountry(e.target.value as SupportedCountry);
                          setStateLoc('');
                          setLga('');
                        }}
                        required
                      >
                        <option value="Nigeria">Nigeria (+234)</option>
                        <option value="Zimbabwe">Zimbabwe (+263)</option>
                      </select>
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="ver-state">{country === 'Zimbabwe' ? 'Province' : 'State'}<span className={styles.requiredStar}>*</span></label>
                      <select
                        id="ver-state"
                        className={fieldErrors.state ? styles.inputError : ''}
                        value={stateLoc}
                        onChange={(e) => {
                          setStateLoc(e.target.value);
                          setLga('');
                        }}
                        required
                      >
                        <option value="">Select {country === 'Zimbabwe' ? 'Province' : 'State'}</option>
                        {states.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      {fieldErrors.state && <span className={styles.fieldError}>{fieldErrors.state}</span>}
                    </div>
                  </div>

                  <div className={styles.row2}>
                    <div className={styles.field}>
                      <label htmlFor="ver-lga">{country === 'Zimbabwe' ? 'District' : 'LGA'}<span className={styles.requiredStar}>*</span></label>
                      <select
                        id="ver-lga"
                        className={fieldErrors.lga ? styles.inputError : ''}
                        value={lga}
                        onChange={(e) => setLga(e.target.value)}
                        disabled={!stateLoc}
                        required
                      >
                        <option value="">{stateLoc ? `Select ${country === 'Zimbabwe' ? 'District' : 'LGA'}` : 'Select State first'}</option>
                        {lgas.map((item) => (
                          <option key={item} value={item}>{item}</option>
                        ))}
                      </select>
                      {fieldErrors.lga && <span className={styles.fieldError}>{fieldErrors.lga}</span>}
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="ver-school-phone">School Phone Number<span className={styles.requiredStar}>*</span></label>
                      <input
                        id="ver-school-phone"
                        type="tel"
                        className={fieldErrors.schoolPhone ? styles.inputError : ''}
                        value={schoolPhone}
                        onChange={(e) => setSchoolPhone(e.target.value)}
                        placeholder={country === 'Zimbabwe' ? '+263 77 123 4567' : '0801 234 5678 or +2348012345678'}
                        required
                      />
                      <span className={styles.hint}>Nigerian format (070/080/081/090/091 or +234) or +263 for Zimbabwe.</span>
                      {fieldErrors.schoolPhone && <span className={styles.fieldError}>{fieldErrors.schoolPhone}</span>}
                    </div>
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="ver-school-email">School Email (Verified by Code)<span className={styles.requiredStar}>*</span></label>
                    <div className={styles.otpRow}>
                      <input
                        id="ver-school-email"
                        type="email"
                        className={fieldErrors.schoolEmail ? styles.inputError : ''}
                        value={schoolEmail}
                        onChange={(e) => {
                          setSchoolEmail(e.target.value);
                          setVerifiedEmailToken('');
                          setOtpSent(false);
                          setOtpCode('');
                        }}
                        placeholder="yourschool@gmail.com or admin@school.edu.ng"
                        required
                      />
                      <button
                        type="button"
                        className={styles.otpBtn}
                        onClick={handleSendOtp}
                        disabled={otpSending || !schoolEmail.trim()}
                      >
                        {otpSending ? 'Sending…' : otpSent ? 'Resend Code' : 'Send Code'}
                      </button>
                    </div>
                    <span className={styles.hint}>Gmail addresses are allowed. Click &quot;Send Code&quot; to receive a 6-digit verification code.</span>

                    {verifiedEmailToken ? (
                      <div className={styles.verifiedPill}>✓ Email Verified</div>
                    ) : otpSent ? (
                      <div className={styles.otpVerifyBox}>
                        {otpMessage && <span style={{ fontSize: '0.78rem', color: '#0369a1', fontWeight: 600 }}>{otpMessage}</span>}
                        <div className={styles.otpRow}>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="Enter 6-digit code"
                            style={{ letterSpacing: '0.2em', fontWeight: 700, fontFamily: 'monospace' }}
                          />
                          <button
                            type="button"
                            className={styles.otpBtn}
                            onClick={handleVerifyOtp}
                            disabled={otpVerifying || otpCode.length !== 6}
                          >
                            {otpVerifying ? 'Checking…' : 'Verify Code'}
                          </button>
                        </div>
                      </div>
                    ) : null}
                    {fieldErrors.schoolEmail && <span className={styles.fieldError}>{fieldErrors.schoolEmail}</span>}
                  </div>

                  <div className={styles.row2}>
                    <div className={styles.field}>
                      <label htmlFor="ver-website">School Website / Facebook / Instagram (Optional)</label>
                      <input
                        id="ver-website"
                        value={websiteOrSocial}
                        onChange={(e) => setWebsiteOrSocial(e.target.value)}
                        placeholder="https://facebook.com/yourschool or @yourschool"
                      />
                      <span className={styles.hint}>Not required, but speeds up approval.</span>
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="ver-cac">CAC or School Registration Number (Optional)</label>
                      <input
                        id="ver-cac"
                        value={cacOrRegNumber}
                        onChange={(e) => setCacOrRegNumber(e.target.value)}
                        placeholder="e.g. RC-1234567 or MOE/REG/..."
                      />
                    </div>
                  </div>
                </div>

                {/* ── SECTION 3: PROPRIETOR OR OWNER ────────────────────── */}
                <div className={styles.sectionCard}>
                  <div className={styles.sectionTitle}>
                    <span className={styles.sectionNum}>3</span>
                    <span>Proprietor or Owner</span>
                  </div>

                  <div className={styles.row2}>
                    <div className={styles.field}>
                      <label htmlFor="ver-proprietor-name">Full Name of Proprietor<span className={styles.requiredStar}>*</span></label>
                      <input
                        id="ver-proprietor-name"
                        className={fieldErrors.proprietorName ? styles.inputError : ''}
                        value={proprietorName}
                        onChange={(e) => setProprietorName(e.target.value)}
                        placeholder="e.g. Mrs. Adaeze Okonkwo"
                        required
                      />
                      {fieldErrors.proprietorName && <span className={styles.fieldError}>{fieldErrors.proprietorName}</span>}
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="ver-proprietor-phone">Proprietor&apos;s Phone / WhatsApp Number<span className={styles.requiredStar}>*</span></label>
                      <input
                        id="ver-proprietor-phone"
                        type="tel"
                        className={fieldErrors.proprietorPhone ? styles.inputError : ''}
                        value={proprietorPhone}
                        onChange={(e) => setProprietorPhone(e.target.value)}
                        placeholder={country === 'Zimbabwe' ? '+263 77 123 4567' : '0803 123 4567 or +2348031234567'}
                        required
                      />
                      {fieldErrors.proprietorPhone && <span className={styles.fieldError}>{fieldErrors.proprietorPhone}</span>}
                    </div>
                  </div>

                  <div className={styles.field}>
                    <label>Your Role<span className={styles.requiredStar}>*</span></label>
                    <div className={styles.pillGroup}>
                      {ROLES.map((r) => (
                        <button
                          type="button"
                          key={r}
                          className={`${styles.pillOption} ${applicantRole === r ? styles.pillOptionActive : ''}`}
                          onClick={() => setApplicantRole(r)}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  {applicantRole === 'Other' && (
                    <div className={styles.field}>
                      <label htmlFor="ver-other-role">
                        Please explain, and give the proprietor&apos;s contact.<span className={styles.requiredStar}>*</span>
                      </label>
                      <textarea
                        id="ver-other-role"
                        className={fieldErrors.otherRoleExplanation ? styles.inputError : ''}
                        value={otherRoleExplanation}
                        onChange={(e) => setOtherRoleExplanation(e.target.value)}
                        placeholder="Explain your relationship to the school and provide the proprietor's direct contact details."
                        required
                      />
                      {fieldErrors.otherRoleExplanation && (
                        <span className={styles.fieldError}>{fieldErrors.otherRoleExplanation}</span>
                      )}
                    </div>
                  )}

                  <div className={styles.field}>
                    <label htmlFor="ver-proof-type">Select Proof Document to Upload<span className={styles.requiredStar}>*</span></label>
                    <select
                      id="ver-proof-type"
                      value={proofType}
                      onChange={(e) => setProofType(e.target.value as (typeof PROOF_TYPES)[number]['value'])}
                      required
                    >
                      {PROOF_TYPES.map((item) => (
                        <option key={item.value} value={item.value}>{item.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="ver-proof-file">Upload School Proof Document<span className={styles.requiredStar}>*</span></label>
                    <label
                      htmlFor="ver-proof-file"
                      className={`${styles.uploadBox} ${fieldErrors.proofFile ? styles.inputError : ''}`}
                    >
                      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                      {proofFile ? (
                        <>
                          <span className={styles.uploadFileName}>📄 {proofFile.name}</span>
                          <span className={styles.hint}>
                            {(proofFile.size / 1024 / 1024).toFixed(2)} MB — Click to change file
                          </span>
                        </>
                      ) : (
                        <>
                          <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#1e293b' }}>
                            Click to upload signboard/gate photo, letterhead, or certificate
                          </span>
                          <span className={styles.hint}>Accepted formats: JPG, PNG, WebP, or PDF (Max 4 MB)</span>
                        </>
                      )}
                    </label>
                    <input
                      id="ver-proof-file"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        setProofFile(file);
                        setFieldErrors((prev) => ({ ...prev, proofFile: '' }));
                      }}
                    />
                    {fieldErrors.proofFile && <span className={styles.fieldError}>{fieldErrors.proofFile}</span>}
                  </div>
                </div>

                {/* ── SECTION 4: PAYMENT ────────────────────────────────── */}
                <div className={styles.sectionCard}>
                  <div className={styles.sectionTitle}>
                    <span className={styles.sectionNum}>4</span>
                    <span>Payment (After Approval Only)</span>
                  </div>

                  <div className={styles.paymentNotice}>
                    <strong>Payment is made after approval.</strong> No card or bank transfer is taken on this form. Once our team verifies your school by phone, we will send your payment link/details.
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="ver-payer-name">Expected Payer&apos;s Name<span className={styles.requiredStar}>*</span></label>
                    <input
                      id="ver-payer-name"
                      className={fieldErrors.payerName ? styles.inputError : ''}
                      value={payerName}
                      onChange={(e) => setPayerName(e.target.value)}
                      placeholder="School account name or Proprietor's full name"
                      required
                    />
                    <span className={styles.hint}>The payer&apos;s name must match the school or proprietor&apos;s name.</span>
                    {!payerMatchesHint && (
                      <div className={styles.warningBox}>
                        ⚠️ Payer&apos;s name does not appear to match the school name or proprietor&apos;s name entered above. Please confirm this matches before payment to avoid delays.
                      </div>
                    )}
                    {fieldErrors.payerName && <span className={styles.fieldError}>{fieldErrors.payerName}</span>}
                  </div>
                </div>

                {/* ── SECTION 5: DECLARATIONS & CAPTCHA ─────────────────── */}
                <div className={styles.sectionCard}>
                  <div className={styles.sectionTitle}>
                    <span className={styles.sectionNum}>5</span>
                    <span>Declarations &amp; Security Check</span>
                  </div>

                  <div className={styles.field}>
                    <label className={`${styles.checkboxLabel} ${fieldErrors.declOwnerOrRep ? styles.inputError : ''}`}>
                      <input
                        type="checkbox"
                        checked={declOwnerOrRep}
                        onChange={(e) => setDeclOwnerOrRep(e.target.checked)}
                        required
                      />
                      <span>
                        I confirm that I am the owner or an authorised representative of this school.<span className={styles.requiredStar}>*</span>
                      </span>
                    </label>
                  </div>

                  <div className={styles.field}>
                    <label className={`${styles.checkboxLabel} ${fieldErrors.declPhoneCheck ? styles.inputError : ''}`}>
                      <input
                        type="checkbox"
                        checked={declPhoneCheck}
                        onChange={(e) => setDeclPhoneCheck(e.target.checked)}
                        required
                      />
                      <span>
                        I understand that Titbeat will verify my details by phone before my account is activated.<span className={styles.requiredStar}>*</span>
                      </span>
                    </label>
                  </div>

                  <div className={styles.field}>
                    <label className={`${styles.checkboxLabel} ${fieldErrors.declTerms ? styles.inputError : ''}`}>
                      <input
                        type="checkbox"
                        checked={declTerms}
                        onChange={(e) => setDeclTerms(e.target.checked)}
                        required
                      />
                      <span>
                        I have read the <Link href="/terms" target="_blank">Terms of Use</Link>. Accounts that cannot be verified may be refused or suspended, and a refund will be made.<span className={styles.requiredStar}>*</span>
                      </span>
                    </label>
                  </div>

                  <div className={styles.field} style={{ marginTop: '0.85rem' }}>
                    <label htmlFor="ver-captcha">Human Security Check (Type the 5 characters shown)<span className={styles.requiredStar}>*</span></label>
                    <div className={styles.captchaBox}>
                      {captchaImage ? (
                        <img
                          src={captchaImage}
                          alt="Security verification code"
                          width={180}
                          height={54}
                          style={{ borderRadius: '8px', border: '1px solid #cbd5e1', display: 'block' }}
                        />
                      ) : (
                        <span className={styles.captchaQuestion}>Loading security image…</span>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <input
                          id="ver-captcha"
                          type="text"
                          maxLength={5}
                          autoComplete="off"
                          className={`${styles.captchaInput} ${fieldErrors.captchaAnswer ? styles.inputError : ''}`}
                          value={captchaAnswer}
                          onChange={(e) => setCaptchaAnswer(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5))}
                          placeholder="5 chars"
                          style={{ letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'monospace' }}
                          required
                        />
                        <button type="button" className={styles.refreshBtn} onClick={loadCaptcha} title="Get a new security image">
                          ↻ New
                        </button>
                      </div>
                    </div>
                    {fieldErrors.captchaAnswer && <span className={styles.fieldError}>{fieldErrors.captchaAnswer}</span>}
                  </div>
                </div>

                {error && <p className={styles.error}>{error}</p>}

                <button type="submit" className={styles.submit} disabled={loading}>
                  {loading ? 'Submitting for Verification…' : 'Submit School Verification Request'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
