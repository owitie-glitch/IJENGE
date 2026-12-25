import { Workspace } from '../admin/workspace';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Owner dashboard | IJENGE', robots: { index: false, follow: false } };

export default async function OwnerPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  return <Workspace ownerOnly reports={(await searchParams).tab === 'reports'} />;
}
