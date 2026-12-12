import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { getClientIp, rateLimit } from '@/lib/rateLimit';
import { env } from '@/lib/env';
import { ADMIN_SESSION_COOKIE, extractAdminRole, verifyAdminSessionCookie } from '@/lib/adminSession';
import { ANNUAL_PLAN_CODES, initializeTransaction, PLAN_CODES } from '@/lib/paystack';
import { sendApprovalPaymentEmail } from '@/lib/email';

const PLAN_BASE_PRICES: Record<string, number> = {
  micro: 60000,
  starter: 150000,
  growth: 300000,
  enterprise: 300000,
};

async function checkAdminAuth(req: NextRequest): Promise<boolean> {
  // 1. HttpOnly signed admin session cookie (browser dashboard)
  const sessionCookie = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (verifyAdminSessionCookie(sessionCookie)) {
    return true;
  }

  // 2. Bearer token (ADMIN_API_KEY or Supabase Admin JWT)
  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  if (!token) return false;

  if (env.ADMIN_API_KEY && token === env.ADMIN_API_KEY) {
    return true;
  }

  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
  if (!error && user && extractAdminRole(user)) {
    return true;
  }

  return false;
}

const patchOrderSchema = z.object({
  id: z.string().uuid('Invalid order ID'),
  checklist: z.object({
    staff_answered: z.boolean(),
    proprietor_matches: z.boolean(),
    document_matches: z.boolean(),
    payer_matches: z.boolean(),
  }),
  status: z.enum(['pending_verification', 'approved', 'on_hold', 'rejected', 'refunded']),
  admin_notes: z.string().max(1000).optional().default(''),
});

/**
 * GET /api/admin/verification-orders
 * Lists school verification orders with signed URLs for proof documents.
 */
export async function GET(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const { allowed } = await rateLimit({ windowMs: 60 * 1000, max: 60, key: `admin-ver-list:${ip}` });
  if (!allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  if (!(await checkAdminAuth(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const statusFilter = req.nextUrl.searchParams.get('status');

  let query = supabaseAdmin
    .from('school_verification_orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (statusFilter && statusFilter !== 'all') {
    query = query.eq('status', statusFilter);
  }

  const { data: orders, error } = await query;
  if (error) {
    console.error('[admin/verification-orders] GET error:', error);
    return NextResponse.json({ error: 'Failed to load verification orders' }, { status: 500 });
  }

  const enriched = await Promise.all(
    (orders || []).map(async (order) => {
      let proofSignedUrl: string | null = null;
      if (order.proof_file_path) {
        const { data: signed } = await supabaseAdmin.storage
          .from('verification-documents')
          .createSignedUrl(order.proof_file_path, 900);
        proofSignedUrl = signed?.signedUrl || null;
      }
      return { ...order, proof_signed_url: proofSignedUrl };
    })
  );

  return NextResponse.json({ orders: enriched });
}

/**
 * PATCH /api/admin/verification-orders
 * Updates the internal 4-point checklist, notes, and approval status.
 * Enforces: status cannot be set to "approved" unless all 4 checklist items are true.
 * On approval: automatically generates a Paystack payment link (so the existing webhook
 * auto-provisions the school after payment) and emails BOTH the Paystack link and
 * the UBA Bank Transfer option to the school.
 */
export async function PATCH(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const { allowed } = await rateLimit({ windowMs: 60 * 1000, max: 60, key: `admin-ver-patch:${ip}` });
  if (!allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  if (!(await checkAdminAuth(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { id, checklist, status, admin_notes } = patchOrderSchema.parse(body);

    const allChecked =
      checklist.staff_answered &&
      checklist.proprietor_matches &&
      checklist.document_matches &&
      checklist.payer_matches;

    if (status === 'approved' && !allChecked) {
      return NextResponse.json(
        { error: 'All 4 verification checklist items must be confirmed before approving an order.' },
        { status: 400 }
      );
    }

    // Load current order so we have full school details for Paystack & email
    const { data: existingOrder, error: fetchErr } = await supabaseAdmin
      .from('school_verification_orders')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchErr || !existingOrder) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    let paymentUrl: string | null = existingOrder.payment_url || null;
    let paymentReference: string | null = existingOrder.payment_reference || null;
    let paymentEmailSent = false;
    let paystackWarning: string | null = null;

    if (status === 'approved') {
      const isAnnual = existingOrder.billing_cycle === 'annual';
      const tier = String(existingOrder.plan_tier || 'starter');
      const basePrice = PLAN_BASE_PRICES[tier] ?? 150000;
      const amountNaira = Math.round(isAnnual ? basePrice * 3 * 0.9 : basePrice);
      const amountKobo = amountNaira * 100;
      const planCode = isAnnual ? ANNUAL_PLAN_CODES[tier] : PLAN_CODES[tier];

      // Create Paystack checkout link if not already created (and planCode is configured)
      if (!paymentUrl && planCode) {
        try {
          const tx = await initializeTransaction({
            email: existingOrder.school_email,
            amount: amountKobo,
            planCode,
            callbackUrl: `${env.NEXT_PUBLIC_SITE_URL}/checkout-success`,
            metadata: {
              school_name: existingOrder.school_name,
              admin_name: existingOrder.proprietor_name,
              admin_email: existingOrder.school_email,
              plan_tier: tier,
              country: existingOrder.country || 'Nigeria',
              state: existingOrder.state || '',
              lga: existingOrder.lga || '',
              address: existingOrder.full_address || '',
              verification_reference: existingOrder.reference_code,
            },
          });
          paymentUrl = tx.authorization_url;
          paymentReference = tx.reference;
        } catch (payErr) {
          console.error('[admin/verification-orders] Paystack link generation failed:', payErr);
          paystackWarning = 'Paystack link could not be generated automatically; bank transfer details were still emailed.';
        }
      } else if (!planCode) {
        paystackWarning = `No Paystack plan code configured for ${tier} (${existingOrder.billing_cycle}); bank transfer details were emailed.`;
      }

      paymentEmailSent = await sendApprovalPaymentEmail({
        to: existingOrder.school_email,
        proprietorName: existingOrder.proprietor_name,
        schoolName: existingOrder.school_name,
        payerName: existingOrder.payer_name,
        planTier: tier,
        billingCycle: existingOrder.billing_cycle,
        amountNaira,
        referenceCode: existingOrder.reference_code,
        paystackUrl: paymentUrl,
      });
    }

    const nowIso = new Date().toISOString();
    const { data: updated, error } = await supabaseAdmin
      .from('school_verification_orders')
      .update({
        checklist,
        status,
        admin_notes,
        payment_url: paymentUrl,
        payment_reference: paymentReference,
        reviewed_at: status === 'pending_verification' ? null : nowIso,
        updated_at: nowIso,
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error || !updated) {
      console.error('[admin/verification-orders] PATCH error:', error);
      return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
    }

    return NextResponse.json({
      order: updated,
      paymentEmailSent,
      paystackWarning,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Invalid update payload' },
        { status: 400 }
      );
    }
    console.error('[admin/verification-orders] PATCH unexpected error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
