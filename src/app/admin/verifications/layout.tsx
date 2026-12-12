import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'School Verification Desk',
  robots: { index: false, follow: false },
};

export default function AdminVerificationsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
