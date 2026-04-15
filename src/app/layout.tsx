import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Skill Scorecard',
  description: 'Rate the maturity of your AI feature in 3 minutes.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ backgroundColor: '#0f0f1a', minHeight: '100vh' }}>
        {children}
      </body>
    </html>
  );
}
