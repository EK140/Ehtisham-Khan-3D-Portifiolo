
import type { Metadata, Viewport } from 'next';
import {
  Space_Grotesk,
  Manrope,
  Cormorant_Garamond,
} from 'next/font/google';

import './globals.css';

const display = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

const body = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

const accent = Cormorant_Garamond({
  subsets: ['latin'],
  variable: '--font-accent',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
});

export const metadata: Metadata = {
  title: 'Ehtisham Khan | Full Stack Developer',
  description:
    'Interactive 3D portfolio of Ehtisham Khan, a full stack developer who builds digital experiences.',
  openGraph: {
    title: 'Ehtisham Khan | Full Stack Developer',
    description: 'I build digital experiences.',
    images: ['/images/ehtisham-hero.png'],
  },
};

export const viewport: Viewport = {
  themeColor: '#080808',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${accent.variable}`}
    >
      <body className="bg-ink font-body text-white antialiased">
        {children}
      </body>
    </html>
  );
}
