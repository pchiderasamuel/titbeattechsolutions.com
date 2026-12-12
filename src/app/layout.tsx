import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import AnnouncementBar from '@/components/AnnouncementBar';
import SeasonalEffect from '@/components/SeasonalEffect';
import { Analytics } from '@vercel/analytics/react';
import CanonicalTag from '@/components/CanonicalTag';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://titbeattech.com'),
  title: {
    default: 'Titbeat SchoolPro — Run Your School Smarter',
    template: '%s | Titbeat SchoolPro',
  },
  description:
    'Cloud-based school management SaaS for Nigerian K-12 schools. Manage students, fees, timetables and staff from one dashboard. Get started today.',
  keywords: ['school management Nigeria', 'K-12 software', 'school management system', 'TitbeatTech', 'edtech Nigeria', 'school portal', 'Titbeat SchoolPro'],
  authors: [{ name: 'TitbeatTech Solutions' }],
  creator: 'TitbeatTech Solutions',
  openGraph: {
    type: 'website',
    locale: 'en_NG',
    url: 'https://titbeattech.com',
    title: 'Titbeat SchoolPro — Run Your School Smarter',
    description:
      'Cloud-based school management SaaS for Nigerian K-12 schools. Manage fees, students, and staff effortlessly.',
    siteName: 'Titbeat SchoolPro',
    images: ['/tbt-logo.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Titbeat SchoolPro — Run Your School Smarter',
    description:
      'Cloud-based school management SaaS for Nigerian K-12 schools. Manage fees, students, and staff effortlessly.',
    images: ['/tbt-logo.png'],
  },
  verification: {
    google: 'GGDTFibJWJIzt8yn_m8hPFPR2zO4cjcxsL_uCC7t6F4',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Titbeat SchoolPro",
    "operatingSystem": "Web, Windows, macOS, iOS, Android",
    "applicationCategory": "EducationalApplication",
    "url": "https://titbeattech.com",
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.9",
      "ratingCount": "24"
    },
    "offers": {
      "@type": "Offer",
      "price": "60000",
      "priceCurrency": "NGN"
    }
  };

  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <CanonicalTag />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body suppressHydrationWarning>
        <AnnouncementBar />
        <SeasonalEffect />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
