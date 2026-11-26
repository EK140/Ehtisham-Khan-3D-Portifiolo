
import type { Metadata, Viewport } from 'next';

import './globals.css';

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
      style={{
        fontFamily: 'Arial, sans-serif',
        ['--font-display' as string]: 'Arial, sans-serif',
        ['--font-body' as string]: 'Arial, sans-serif',
        ['--font-accent' as string]: 'Georgia, serif',
      }}
    >
      <body className="bg-ink font-body text-white antialiased">
        {children}
      </body>
    </html>
  );
}
