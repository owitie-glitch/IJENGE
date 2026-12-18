import type { Metadata } from 'next';
import './globals.css';
import './responsive.css';

export const metadata: Metadata = {
  title: 'IJENGE — Build Better Together',
  description: 'Reliable construction materials engineered to support projects of every scale. From foundation to finishing, quality you can build on.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
