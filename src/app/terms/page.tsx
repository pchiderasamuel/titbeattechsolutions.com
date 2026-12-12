import Navbar from '@/components/Navbar';
import ClientHtmlRenderer from '@/components/ClientHtmlRenderer';
import { Metadata } from 'next';
import fs from 'fs';
import path from 'path';

export const metadata: Metadata = {
  title: 'Terms of Service | TitbeatTech Solutions',
  description: 'Terms of Service for TitbeatTech Solutions (titbeattech.com)',
};

export default function TermsOfService() {
  const filePath = path.join(process.cwd(), 'src', 'app', 'terms', 'termsContent.txt');
  let termsHtml = '';
  try {
    termsHtml = fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    console.error('Failed to load terms content:', error);
    termsHtml = '<p>Error loading terms of service. Please try again later.</p>';
  }

  return (
    <>
      <Navbar />
      <main style={{ minHeight: '100vh', padding: '120px 1rem 4rem', backgroundColor: 'var(--bg)', color: 'var(--text)' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto', padding: 'clamp(1.25rem, 3.5vw, 2.75rem)', backgroundColor: '#ffffff', borderRadius: '18px', border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }}>
          <ClientHtmlRenderer html={termsHtml} />
        </div>
      </main>
    </>
  );
}
