import { current, members } from '../server/access';
import { invitations } from '../server/invitations';
import { configured, local } from '../server/backend';
import { inbox, metrics, revision } from '../server/store';
import { Admin, Login } from './dashboard';

export async function Workspace({ ownerOnly, reports }: { ownerOnly: boolean; reports: boolean }) {
  const user = await current();
  if (!user || (ownerOnly && user.role !== 'owner')) {
    return <Login configured={configured} local={local} reports={reports} ownerOnly={ownerOnly}
      switchFrom={user && { id: user.id, role: user.role }} />;
  }
  const [content, requests, counts, staff, pending] = await Promise.all([
    user.role === 'sales' ? null : revision(),
    user.role === 'editor' ? [] : inbox(),
    user.role === 'sales' ? [] : metrics(),
    user.role === 'owner' ? members() : [],
    user.role === 'owner' ? invitations() : [],
  ]);
  return <Admin reports={reports && user.role === 'owner'}
    initial={{ user, local, content, inbox: requests, metrics: counts, members: staff, invitations: pending }} />;
}
