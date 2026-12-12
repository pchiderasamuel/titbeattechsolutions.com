import Link from 'next/link';

export default function AnnouncementBar() {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 1000,
      background: 'linear-gradient(135deg, #4472C4, #2563EB)',
      color: '#fff',
      textAlign: 'center',
      padding: '0.5rem 1rem',
      fontSize: '0.82rem',
      fontWeight: 600,
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    }}>
      <Link href="/#pricing" style={{ color: '#fff', textDecoration: 'none' }}>
        🎉 Promo: ₦300/student per term locked for your first year (3 terms) — first 150 schools →
      </Link>
    </div>
  );
}
