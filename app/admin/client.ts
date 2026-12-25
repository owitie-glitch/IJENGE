import type { MonthlyReport } from '../server/reports';
import type { Invitation, Member, Revision } from '../site';

type Result = { report: MonthlyReport; content: Revision; members: Member[]; image: string; invitations: Invitation[]; code: string };

export async function request(action: string, data: Record<string, unknown> = {}, file?: File): Promise<Result> {
  const response = await fetch(file ? '/api/admin/upload' : '/api/admin', {
    method: 'POST',
    body: file ?? JSON.stringify({ action, ...data }),
    headers: { 'Content-Type': file?.type || 'application/json' },
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) throw new Error(result?.error || 'Could not save. Please try again.');
  return result;
}

export function message(error: unknown) {
  return error instanceof Error ? error.message : 'Please try again.';
}
