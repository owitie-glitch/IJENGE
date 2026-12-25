import { redirect } from 'next/navigation';
import { Workspace } from './workspace';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Staff dashboard | IJENGE', robots: { index: false, follow: false } };

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  if ((await searchParams).tab === 'reports') redirect('/owner?tab=reports');
  return <Workspace ownerOnly={false} reports={false} />;
}
