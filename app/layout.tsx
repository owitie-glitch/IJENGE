import { Traffic } from './traffic';
import { configured } from './server/backend';
import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-800.css';
import '@fontsource/dm-mono/latin-500.css';
import './globals.css';
import './catalog.css';
import './responsive.css';

export const metadata: Metadata = {
  title: 'IJENGE — Building & Finishing Materials',
  description:
    'Shop paint, Hada gypsum boards, studs and channels, PU and fibre cornices, wall filler, paint brushes and turf grass. Contact IJENGE for a quote.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        {configured && <Traffic />}
        {children}
      </body>
    </html>
  );
}
