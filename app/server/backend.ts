import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
export const local = process.env.IJENGE_LOCAL === '1' && !process.env.VERCEL && !url && !key;
export const configured = local || Boolean(url && key);
export const directory = (local && process.env.IJENGE_TEST_DIR) || path.join(process.cwd(), '.ijenge');

export function supabase() {
  if (!url || !key) throw new Error('Missing Supabase configuration');
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export class Problem extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

export function check(error: unknown) {
  if (error) throw new Error('Data service error', { cause: error });
}

// The development store is opt-in and never runs in Vercel functions.
export function readLocal<T>(name: string, fallback: T): T {
  if (!local) throw new Error('Local storage disabled');
  try {
    return JSON.parse(readFileSync(path.join(directory, name + '.json'), 'utf8'));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return fallback;
    throw e;
  }
}

export function writeLocal(name: string, value: unknown) {
  if (!local) throw new Error('Local storage disabled');
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const tmp = path.join(directory, randomUUID());
  writeFileSync(tmp, JSON.stringify(value), { mode: 0o600 });
  renameSync(tmp, path.join(directory, name + '.json'));
}
