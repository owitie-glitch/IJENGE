import type { MonthlyReport } from '../server/reports';
import type { Invitation, Member, Revision } from '../site';

type Result = { report: MonthlyReport; content: Revision; members: Member[]; image: string; invitations: Invitation[]; code: string };

const sessionChange = 'ijenge-session-change';

export function watchSession() {
  function changed(event: StorageEvent) {
    if (event.key === sessionChange) location.reload();
  }
  function restored(event: PageTransitionEvent) {
    if (event.persisted) location.reload();
  }
  window.addEventListener('storage', changed);
  window.addEventListener('pageshow', restored);
  return () => {
    window.removeEventListener('storage', changed);
    window.removeEventListener('pageshow', restored);
  };
}

export async function request(action: string, data: Record<string, unknown> = {}, file?: File): Promise<Result> {
  const response = await fetch(file ? '/api/admin/upload' : '/api/admin', {
    method: 'POST',
    body: file ?? JSON.stringify({ action, ...data }),
    headers: { 'Content-Type': file?.type || 'application/json' },
  });
  const result = await response.json().catch(() => null);
  if (action === 'report' && (response.status === 401 || response.status === 403)) {
    // Re-render with the current server-verified identity if this tab has gone stale.
    location.replace('/owner');
    throw new Error('Updating dashboard…');
  }
  if (!response.ok || !result) throw new Error(result?.error || 'Could not save. Please try again.');
  if (action === 'login' || action === 'ownerLogin' || action === 'signup' || action === 'logout') {
    // Only signal a change. Credentials stay in the HTTP-only cookie.
    try { localStorage.setItem(sessionChange, String(Date.now())); } catch { /* Storage may be disabled. */ }
  }
  return result;
}

export function message(error: unknown) {
  return error instanceof Error ? error.message : 'Please try again.';
}
