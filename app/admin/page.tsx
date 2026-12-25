import { current, members } from '../server/access';
import { invitations } from '../server/invitations';
import { configured, local } from '../server/backend';
import { inbox, metrics, revision } from '../server/store';
import { Admin, Login } from './dashboard';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Staff dashboard | IJENGE', robots: { index: false, follow: false } };

export default async function AdminPage() {
  const user = await current();
  if (!user) return <Login configured={configured} local={local} />;
  const [content, requests, counts, staff, pending] = await Promise.all([
    user.role === 'sales' ? null : revision(),
    user.role === 'editor' ? [] : inbox(),
    user.role === 'sales' ? [] : metrics(),
    user.role === 'owner' ? members() : [],
    user.role === 'owner' ? invitations() : [],
  ]);
  return <Admin initial={{ user, local, content, inbox: requests, metrics: counts, members: staff, invitations: pending }} />;
}
