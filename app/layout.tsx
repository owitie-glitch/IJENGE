import type { Metadata } from 'next';
import './globals.css';
import './responsive.css';

export const metadata: Metadata = {
  title: 'IJENGE — Building & Finishing Materials',
  description: 'Shop paint, Hada gypsum boards, studs and channels, PU and fibre cornices, wall filler, paint brushes and turf grass. Contact IJENGE for a quote.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
