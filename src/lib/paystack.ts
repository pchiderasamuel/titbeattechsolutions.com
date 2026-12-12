import crypto from 'crypto';

// ── Env validation (deferred to runtime) ──────
const getSecretKey = () => {
  if (!process.env.PAYSTACK_SECRET_KEY) {
    throw new Error('Missing PAYSTACK_SECRET_KEY environment variable');
  }
  return process.env.PAYSTACK_SECRET_KEY;
};

const PAYSTACK_BASE = 'https://api.paystack.co';

/** Plan codes pre-created in your Paystack dashboard. */
export const PLAN_CODES: Record<string, string> = {
  micro:      process.env.PAYSTACK_PLAN_MICRO      || '',
  starter:    process.env.PAYSTACK_PLAN_STARTER    || '',
  growth:     process.env.PAYSTACK_PLAN_GROWTH     || '',
  enterprise: process.env.PAYSTACK_PLAN_ENTERPRISE || '',
};

export const ANNUAL_PLAN_CODES: Record<string, string> = {
  micro:      process.env.PAYSTACK_PLAN_MICRO_ANNUAL      || '',
  starter:    process.env.PAYSTACK_PLAN_STARTER_ANNUAL    || '',
  growth:     process.env.PAYSTACK_PLAN_GROWTH_ANNUAL     || '',
  enterprise: process.env.PAYSTACK_PLAN_ENTERPRISE_ANNUAL || '',
};

/** Map Paystack plan codes back to tier names — used in subscription.create webhook. */
export const PLAN_CODE_TO_TIER: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(PLAN_CODES)
      .filter(([, code]) => Boolean(code))
      .map(([tier, code]) => [code, tier])
  ),
  ...Object.fromEntries(
    Object.entries(ANNUAL_PLAN_CODES)
      .filter(([, code]) => Boolean(code))
      .map(([tier, code]) => [code, tier])
  ),
};

function paystackHeaders() {
  return {
    Authorization: `Bearer ${getSecretKey()}`,
    'Content-Type': 'application/json',
  };
}

/** ─────────────────────────────────────────────────────────────────
 *  initializeTransaction
 *  Creates a Paystack payment session and returns the authorization URL.
 *  Metadata travels with the session so the webhook can provision the
 *  account after payment, without a second round-trip to our DB.
 * ───────────────────────────────────────────────────────────────── */
export async function initializeTransaction(params: {
  email: string;
  amount: number;
  planCode: string;
  metadata: Record<string, string>;
  callbackUrl: string;
}): Promise<{ authorization_url: string; reference: string }> {
  const body = {
    email: params.email,
    amount: params.amount.toString(),
    plan: params.planCode,
    callback_url: params.callbackUrl,
    metadata: {
      cancel_action: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://titbeattech.com'}/`,
      ...params.metadata,
    },
  };

  const res = await fetch(`${PAYSTACK_BASE}/transaction/initialize`, {
    method: 'POST',
    headers: paystackHeaders(),
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(`Paystack initializeTransaction failed: ${JSON.stringify(err)}`);
  }

  const data = await res.json();
  return {
    authorization_url: data.data.authorization_url,
    reference: data.data.reference,
  };
}

/** ─────────────────────────────────────────────────────────────────
 *  verifyWebhookSignature
 *  Paystack signs every webhook with HMAC-SHA512 using your secret key.
 *  REJECT any request whose signature does not match.
 *  rawBody must be the raw bytes — NOT parsed JSON.
 * ───────────────────────────────────────────────────────────────── */
export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const hash = crypto
    .createHmac('sha512', getSecretKey())
    .update(rawBody)
    .digest('hex');
  const hashBuf = Buffer.from(hash, 'utf8');
  const sigBuf = Buffer.from(signature, 'utf8');
  if (hashBuf.length !== sigBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(hashBuf, sigBuf);
}

/** ─────────────────────────────────────────────────────────────────
 *  disableSubscription
 *  Called when an admin cancels — sets status to 'canceled' via API.
 * ───────────────────────────────────────────────────────────────── */
export async function disableSubscription(subscriptionCode: string, emailToken: string): Promise<void> {
  const res = await fetch(`${PAYSTACK_BASE}/subscription/disable`, {
    method: 'POST',
    headers: paystackHeaders(),
    body: JSON.stringify({ code: subscriptionCode, token: emailToken }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(`Paystack disableSubscription failed: ${JSON.stringify(err)}`);
  }
}

/** ─────────────────────────────────────────────────────────────────
 *  getSubscription
 *  Fetch a subscription by its Paystack subscription code.
 * ───────────────────────────────────────────────────────────────── */
export async function getSubscription(subscriptionCode: string): Promise<Record<string, unknown>> {
  const res = await fetch(`${PAYSTACK_BASE}/subscription/${subscriptionCode}`, {
    headers: paystackHeaders(),
  });
  if (!res.ok) throw new Error(`Paystack getSubscription failed for ${subscriptionCode}`);
  const data = await res.json();
  return data.data;
}
