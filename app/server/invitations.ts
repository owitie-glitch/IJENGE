import 'server-only';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { Invitation } from '../site';
import { check, local, Problem, readLocal, supabase, writeLocal } from './backend';
import { addMember, members } from './access';

type Stored = Invitation & { digest: string };
const table = 'ijenge_editor_invites';
const hash = (code: string) => createHash('sha256').update(code).digest('hex');
const active = () => readLocal<Stored[]>('invitations', []).filter(i => Date.parse(i.expires_at) > Date.now());

export async function invitations(): Promise<Invitation[]> {
  if (local) return active().map(({ id, email, expires_at }) => ({ id, email, expires_at }));
  const { data, error } = await supabase().from(table).select('id,email,expires_at')
    .gt('expires_at', new Date().toISOString()).order('expires_at');
  check(error);
  return data ?? [];
}

export async function inviteEditor(email: string) {
  if ((await members()).some(m => m.email.toLowerCase() === email)) {
    throw new Problem('This email already has staff access.');
  }
  const code = randomBytes(16).toString('hex');
  const invite = {
    id: randomUUID(), email, digest: hash(code),
    expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  };
  if (local) {
    writeLocal('invitations', [...active().filter(i => i.email !== email), invite]);
  } else {
    const db = supabase();
    check((await db.from(table).delete().lte('expires_at', new Date().toISOString())).error);
    check((await db.from(table).upsert(invite, { onConflict: 'email' })).error);
  }
  return code;
}

export async function cancelInvitation(id: string) {
  if (local) return writeLocal('invitations', active().filter(i => i.id !== id));
  check((await supabase().from(table).delete().eq('id', id)).error);
}

export async function registerEditor(email: string, password: string, code: string) {
  const digest = hash(code);
  const invalid = new Problem('Check the invited email and code, or ask the owner for a new invitation.');
  if (local) {
    const pending = active();
    const match = pending.find(i => i.email === email && i.digest === digest);
    if (!match) throw invalid;
    writeLocal('invitations', pending.filter(i => i.id !== match.id));
  } else {
    // Claim a matching, unexpired code in one statement, even on simultaneous submissions.
    const { data, error } = await supabase().from(table).delete().eq('email', email)
      .eq('digest', digest).gt('expires_at', new Date().toISOString()).select('id');
    check(error);
    if (!data?.length) throw invalid;
  }
  await addMember(email, password, 'editor');
}
