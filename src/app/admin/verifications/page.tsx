'use client';
import { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import styles from './page.module.css';

interface Checklist {
  staff_answered: boolean;
  proprietor_matches: boolean;
  document_matches: boolean;
  payer_matches: boolean;
}

interface VerificationOrder {
  id: string;
  reference_code: string;
  plan_tier: string;
  billing_cycle: string;
  student_range: string;
  school_name: string;
  school_type: string;
  full_address: string;
  country: string;
  state: string;
  lga: string;
  school_phone: string;
  school_phone_normalized: string;
  school_email: string;
  school_email_verified: boolean;
  website_or_social: string | null;
  cac_or_reg_number: string | null;
  proprietor_name: string;
  proprietor_phone: string;
  applicant_role: string;
  other_role_explanation: string | null;
  proof_type: string;
  proof_file_name: string;
  proof_signed_url: string | null;
  payer_name: string;
  payment_url?: string | null;
  payment_reference?: string | null;
  status: 'pending_verification' | 'approved' | 'on_hold' | 'rejected' | 'refunded';
  is_duplicate_flagged: boolean;
  duplicate_reason: string | null;
  checklist: Checklist;
  admin_notes: string | null;
  created_at: string;
}

const STATUS_LABELS: Record<VerificationOrder['status'], string> = {
  pending_verification: 'Pending verification',
  approved: 'Approved',
  on_hold: 'On hold',
  rejected: 'Rejected',
  refunded: 'Refunded',
};

export default function AdminVerificationsPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminUser, setAdminUser] = useState<{ email: string; role: string } | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [orders, setOrders] = useState<VerificationOrder[]>([]);
  const [filter, setFilter] = useState<string>('pending_verification');
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const fetchOrders = useCallback(async (statusFilter: string) => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/verification-orders?status=${encodeURIComponent(statusFilter)}`, {
        credentials: 'same-origin',
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unauthorized or failed to fetch orders.');
        if (res.status === 401) setAdminUser(null);
        return;
      }
      setOrders(data.orders || []);
    } catch {
      setError('Network error loading verification orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/admin/auth/session', { credentials: 'same-origin' })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.authenticated && data.user) {
          setAdminUser(data.user);
          fetch('/api/admin/verification-orders?status=pending_verification', {
            credentials: 'same-origin',
          })
            .then((r) => r.json())
            .then((orderData) => {
              if (!cancelled && Array.isArray(orderData.orders)) {
                setOrders(orderData.orders);
              }
            })
            .catch(() => {
              /* handled on manual refresh */
            });
        }
      })
      .catch(() => {
        /* show login form */
      })
      .finally(() => {
        if (!cancelled) setCheckingSession(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok || !data.authenticated) {
        setError(data.error || 'Invalid email or password.');
        setLoading(false);
        return;
      }
      setAdminUser(data.user);
      setPassword('');
      await fetchOrders(filter);
    } catch {
      setError('Network error signing in.');
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth/logout', { method: 'POST', credentials: 'same-origin' });
    setAdminUser(null);
    setOrders([]);
    setNotice('');
    setError('');
  };

  const updateOrder = async (
    order: VerificationOrder,
    nextStatus: VerificationOrder['status'],
    nextChecklist: Checklist,
    nextNotes: string
  ) => {
    setSavingId(order.id);
    setError('');
    setNotice('');
    try {
      const res = await fetch('/api/admin/verification-orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          id: order.id,
          checklist: nextChecklist,
          status: nextStatus,
          admin_notes: nextNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) setAdminUser(null);
        setError(data.error || 'Failed to update order.');
        return;
      }
      setOrders((prev) =>
        prev.map((item) => (item.id === order.id ? { ...item, ...data.order } : item))
      );
      if (nextStatus === 'approved') {
        const parts = [`Approved ${order.reference_code}.`];
        if (data.paymentEmailSent) parts.push('Payment email (Paystack link + Bank Transfer details) sent to the school.');
        if (data.paystackWarning) parts.push(`Note: ${data.paystackWarning}`);
        setNotice(parts.join(' '));
      } else {
        setNotice(`Updated ${order.reference_code} to "${STATUS_LABELS[nextStatus]}".`);
      }
    } catch {
      setError('Network error updating order.');
    } finally {
      setSavingId(null);
    }
  };

  if (checkingSession) {
    return (
      <div className={styles.wrap}>
        <div className={styles.authCard} style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--muted)' }}>Checking admin session…</p>
        </div>
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className={styles.wrap}>
        <div className={styles.authCard}>
          <h2>Internal School Verification Desk</h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
            Sign in with your Titbeat admin email and password to review pending school orders and complete the 4-point phone verification checklist.
          </p>
          {error && <p className={styles.error}>{error}</p>}
          <form
            onSubmit={handleLogin}
            style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Admin Email Address"
              autoComplete="username"
              required
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              autoComplete="current-password"
              required
            />
            <button type="submit" className={styles.primaryBtn} disabled={loading || !email.trim() || !password}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
          <Link href="/" style={{ fontSize: '0.82rem', color: '#2563eb' }}>← Back to website</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1>School Verification Checklist</h1>
            <p>
              Signed in as <strong>{adminUser.email}</strong> ({adminUser.role}) · Review pending orders, verify by phone within 24 hours, and approve only when all 4 checks pass.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button type="button" className={styles.secondaryBtn} onClick={() => fetchOrders(filter)} disabled={loading}>
              {loading ? 'Refreshing…' : '↻ Refresh'}
            </button>
            <Link href="/" className={styles.secondaryBtn}>Home</Link>
            <button type="button" className={styles.secondaryBtn} onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        </div>

        <div className={styles.filters}>
          {(['pending_verification', 'on_hold', 'approved', 'rejected', 'refunded', 'all'] as const).map((s) => (
            <button
              key={s}
              type="button"
              className={`${styles.filterBtn} ${filter === s ? styles.filterBtnActive : ''}`}
              onClick={() => {
                setFilter(s);
                fetchOrders(s);
              }}
            >
              {s === 'all' ? 'All Orders' : STATUS_LABELS[s]}
            </button>
          ))}
        </div>

        {error && <p className={styles.error}>{error}</p>}
        {notice && (
          <p style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', borderRadius: '8px', padding: '0.65rem 0.9rem', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem' }}>
            ✓ {notice}
          </p>
        )}

        {orders.length === 0 ? (
          <div className={styles.orderCard} style={{ textAlign: 'center', color: 'var(--muted)' }}>
            No orders found under this filter.
          </div>
        ) : (
          <div className={styles.orderList}>
            {orders.map((order) => (
              <OrderReviewCard
                key={order.id}
                order={order}
                saving={savingId === order.id}
                onAction={(nextStatus, checklist, notes) => updateOrder(order, nextStatus, checklist, notes)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function OrderReviewCard({
  order,
  saving,
  onAction,
}: {
  order: VerificationOrder;
  saving: boolean;
  onAction: (status: VerificationOrder['status'], checklist: Checklist, notes: string) => void;
}) {
  const [checklist, setChecklist] = useState<Checklist>(
    order.checklist || {
      staff_answered: false,
      proprietor_matches: false,
      document_matches: false,
      payer_matches: false,
    }
  );
  const [notes, setNotes] = useState(order.admin_notes || '');

  const allYes =
    checklist.staff_answered &&
    checklist.proprietor_matches &&
    checklist.document_matches &&
    checklist.payer_matches;

  const badgeClass =
    order.status === 'approved'
      ? styles.badgeApproved
      : order.status === 'on_hold'
      ? styles.badgeHold
      : order.status === 'rejected' || order.status === 'refunded'
      ? styles.badgeRejected
      : styles.badgePending;

  return (
    <div className={styles.orderCard}>
      <div className={styles.orderTop}>
        <div>
          <div className={styles.orderTitle}>{order.school_name}</div>
          <div className={styles.metaRow}>
            <code style={{ fontWeight: 700, color: '#1d4ed8', fontSize: '0.82rem' }}>{order.reference_code}</code>
            <span className={`${styles.badge} ${badgeClass}`}>{STATUS_LABELS[order.status]}</span>
            <span className={styles.badge} style={{ background: '#eff6ff', color: '#1d4ed8' }}>
              {order.plan_tier.toUpperCase()} ({order.student_range}) · {order.billing_cycle}
            </span>
            {order.is_duplicate_flagged && (
              <span className={`${styles.badge} ${styles.badgeDup}`}>
                ⚠️ DUPLICATE: {order.duplicate_reason}
              </span>
            )}
          </div>
        </div>
        <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
          Submitted: {new Date(order.created_at).toLocaleString()}
        </div>
      </div>

      <div className={styles.grid}>
        <div className={styles.detailsGrid}>
          <div className={styles.detailItem}>
            <span>School Type &amp; Location</span>
            <strong>{order.school_type} · {order.lga}, {order.state} ({order.country})</strong>
          </div>
          <div className={styles.detailItem}>
            <span>Address</span>
            <strong>{order.full_address}</strong>
          </div>
          <div className={styles.detailItem}>
            <span>School Phone</span>
            <strong><a href={`tel:${order.school_phone_normalized}`}>{order.school_phone_normalized}</a></strong>
          </div>
          <div className={styles.detailItem}>
            <span>School Email</span>
            <strong>{order.school_email} {order.school_email_verified ? '✓' : ''}</strong>
          </div>
          <div className={styles.detailItem}>
            <span>Proprietor Name &amp; Phone</span>
            <strong>{order.proprietor_name} · {order.proprietor_phone}</strong>
          </div>
          <div className={styles.detailItem}>
            <span>Applicant Role</span>
            <strong>
              {order.applicant_role}
              {order.other_role_explanation ? ` — ${order.other_role_explanation}` : ''}
            </strong>
          </div>
          <div className={styles.detailItem}>
            <span>Expected Payer&apos;s Name</span>
            <strong>{order.payer_name}</strong>
          </div>
          <div className={styles.detailItem}>
            <span>Website / CAC (Optional)</span>
            <strong>{order.website_or_social || '—'} {order.cac_or_reg_number ? `| CAC: ${order.cac_or_reg_number}` : ''}</strong>
          </div>
          <div className={styles.detailItem} style={{ gridColumn: '1 / -1' }}>
            <span>Uploaded Proof ({order.proof_type.replace(/_/g, ' ')})</span>
            {order.proof_signed_url ? (
              <a href={order.proof_signed_url} target="_blank" rel="noopener noreferrer" className={styles.docLink}>
                📎 View {order.proof_file_name} ↗
              </a>
            ) : (
              <strong>{order.proof_file_name} (Signed URL unavailable)</strong>
            )}
          </div>
          {order.payment_url && (
            <div className={styles.detailItem} style={{ gridColumn: '1 / -1' }}>
              <span>Generated Paystack Payment Link</span>
              <a href={order.payment_url} target="_blank" rel="noopener noreferrer" className={styles.docLink}>
                💳 {order.payment_url} ↗
              </a>
            </div>
          )}
        </div>

        {/* INTERNAL 4-POINT CHECKLIST */}
        <div className={styles.checklistBox}>
          <h4>Internal Verification Checklist</h4>
          <label className={styles.checkRow}>
            <input
              type="checkbox"
              checked={checklist.staff_answered}
              onChange={(e) => setChecklist((c) => ({ ...c, staff_answered: e.target.checked }))}
            />
            <span>1. Call the school number. Does a staff member answer?</span>
          </label>
          <label className={styles.checkRow}>
            <input
              type="checkbox"
              checked={checklist.proprietor_matches}
              onChange={(e) => setChecklist((c) => ({ ...c, proprietor_matches: e.target.checked }))}
            />
            <span>2. Does the proprietor&apos;s name match the form?</span>
          </label>
          <label className={styles.checkRow}>
            <input
              type="checkbox"
              checked={checklist.document_matches}
              onChange={(e) => setChecklist((c) => ({ ...c, document_matches: e.target.checked }))}
            />
            <span>3. Does the signboard or letterhead match the school name?</span>
          </label>
          <label className={styles.checkRow}>
            <input
              type="checkbox"
              checked={checklist.payer_matches}
              onChange={(e) => setChecklist((c) => ({ ...c, payer_matches: e.target.checked }))}
            />
            <span>4. Does the payer&apos;s name match?</span>
          </label>

          <textarea
            className={styles.notesInput}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Internal verification notes (call outcome, proof requested, etc.)"
          />

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.approveBtn}
              disabled={saving || !allYes}
              title={allYes ? 'Approve and email Paystack link + Bank Transfer details' : 'All 4 checklist items must be checked first'}
              onClick={() => onAction('approved', checklist, notes)}
            >
              {saving ? 'Saving…' : '✓ All Yes — Approve & Send Payment Link'}
            </button>
            <button
              type="button"
              className={styles.holdBtn}
              disabled={saving}
              onClick={() => onAction('on_hold', checklist, notes)}
            >
              Hold &amp; Ask Proof
            </button>
            <button
              type="button"
              className={styles.rejectBtn}
              disabled={saving}
              onClick={() => onAction('rejected', checklist, notes)}
            >
              Reject
            </button>
            <button
              type="button"
              className={styles.secondaryBtn}
              disabled={saving}
              onClick={() => onAction('refunded', checklist, notes)}
            >
              Mark Refunded
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
