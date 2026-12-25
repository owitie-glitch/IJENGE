import 'server-only';
import { cookies } from 'next/headers';
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { type User } from '@supabase/supabase-js';
import { check, configured, local, Problem, readLocal, supabase, writeLocal } from './backend';
import type { Member } from '../site';

const cookie = 'ijenge_staff';
type LocalAccount = Member & { salt: string; hash: string; session?: string; expires?: number };
const accounts = () => readLocal<LocalAccount[]>('staff', []);
const profile = ({ id, role, email }: Member): Member => ({ id, role, email });

function fromUser(user?: User | null): Member | null {
  const role = user?.app_metadata.ijenge_role;
  return user?.email && ['owner', 'editor', 'sales'].includes(role) && !user.banned_until
    ? { id: user.id, email: user.email, role }
    : null;
}

export async function current(): Promise<Member | null> {
  const token = (await cookies()).get(cookie)?.value;
  if (!configured || !token) return null;
  if (local) {
    const user = accounts().find((a) => a.session === token && (a.expires ?? 0) > Date.now());
    return user ? profile(user) : null;
  }
  const { data, error } = await supabase().auth.getUser(token);
  return error ? null : fromUser(data.user);
}

export async function signIn(email: string, password: string, ownerOnly = false) {
  let token: string | undefined;
  let maxAge = 3600;
  if (local) {
    const users = accounts();
    const user = users.find((u) => u.email === email);
    const hash = scryptSync(password, user?.salt ?? 'missing', 64);
    if (user && timingSafeEqual(Buffer.from(user.hash, 'hex'), hash) && (!ownerOnly || user.role === 'owner')) {
      user.session = token = randomBytes(32).toString('hex');
      user.expires = Date.now() + maxAge * 1000;
      writeLocal('staff', users);
    }
  } else {
    const { data } = await supabase().auth.signInWithPassword({ email, password });
    const member = fromUser(data.user);
    if (data.session && member && (!ownerOnly || member.role === 'owner')) {
      token = data.session.access_token;
      maxAge = data.session.expires_in;
    } else if (data.session) {
      await supabase().auth.admin.signOut(data.session.access_token, 'local');
    }
  }
  if (!token && ownerOnly) throw new Problem('Use your owner login ID and password. Editor accounts cannot open this page.', 401);
  if (!token) throw new Problem('Check your email, password and staff access.', 401);
  // Preserve the staff session until the replacement account has been verified.
  if (ownerOnly) await logout();
  (await cookies()).set(cookie, token, { path: '/', httpOnly: true, sameSite: 'lax', secure: !local, maxAge });
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(cookie)?.value;
  jar.delete(cookie);
  if (!token) return;
  if (local) {
    const users = accounts();
    for (const user of users) if (user.session === token) delete user.session;
    writeLocal('staff', users);
  } else await supabase().auth.admin.signOut(token, 'local');
}

export async function members(): Promise<Member[]> {
  if (local) return accounts().map(profile);
  const { data, error } = await supabase().auth.admin.listUsers({ perPage: 1000 });
  check(error);
  return data.users.map(fromUser).filter((user): user is Member => Boolean(user));
}

export async function addMember(email: string, password: string, role: 'editor' | 'sales') {
  if (local) {
    const users = accounts();
    if (users.some((u) => u.email === email)) throw new Problem('Email already in use.');
    const salt = randomBytes(16).toString('hex');
    writeLocal('staff', [
      ...users,
      { id: randomUUID(), email, salt, hash: scryptSync(password, salt, 64).toString('hex'), role },
    ]);
  } else {
    const { error } = await supabase().auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { ijenge_role: role },
    });
    if (error) throw new Problem('Could not add staff. Check whether the email is already registered.');
  }
}

export async function changeRole(id: string, role: 'editor' | 'sales' | 'revoked') {
  const member = (await members()).find((m) => m.id === id);
  if (!member || member.role === 'owner') throw new Problem('Choose an active staff account.');
  if (local) {
    const users = accounts();
    writeLocal(
      'staff',
      users.flatMap((u) => (u.id !== id ? [u] : role === 'revoked' ? [] : [{ ...u, role }])),
    );
  } else {
    check((await supabase().auth.admin.updateUserById(id, { app_metadata: { ijenge_role: role } })).error);
  }
}

export async function changePassword(user: Member, password: string) {
  if (local) {
    const users = accounts();
    const record = users.find((account) => account.id === user.id)!;
    record.salt = randomBytes(16).toString('hex');
    record.hash = scryptSync(password, record.salt, 64).toString('hex');
    writeLocal('staff', users);
  } else {
    check((await supabase().auth.admin.updateUserById(user.id, { password })).error);
  }
}
