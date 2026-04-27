import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Disha — Markets with Direction',
  description:
    'A decision-support platform for investors. Global markets, India, mutual funds, gold, crypto and real estate — with a transparent rule-based direction engine.',
  applicationName: 'Disha',
  authors: [{ name: 'Chetan Singh' }],
  keywords: [
    'Disha',
    'investing',
    'India markets',
    'mutual funds',
    'gold',
    'crypto',
    'portfolio',
    'asset allocation',
  ],
  openGraph: {
    title: 'Disha — Markets with Direction',
    description:
      'Global markets, India, mutual funds, gold, crypto and real estate in one decision-support platform.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#070914',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="font-sans antialiased">
        <div className="relative min-h-screen">
          {/* Background grid */}
          <div className="pointer-events-none fixed inset-0 grid-bg opacity-50" aria-hidden />

          <div className="relative flex min-h-screen">
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col">
              <Navbar />
              <main className="flex-1">
                <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 md:py-8">
                  {children}
                </div>
              </main>
              <Footer />
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
