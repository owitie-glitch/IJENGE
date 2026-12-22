import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { randomBytes, randomUUID, scryptSync } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';

const local = process.argv.includes('--local');
const email = z
  .email()
  .parse(process.argv.slice(2).find((s) => !s.startsWith('--')) || (local ? 'owner@ijenge.local' : ''))
  .toLowerCase();
const password = randomBytes(21).toString('base64url');
mkdirSync('.ijenge', { recursive: true, mode: 0o700 });
const output = '.ijenge/' + (local ? 'local' : 'production') + '-owner.txt';
if (existsSync(output)) throw new Error('An owner credential file already exists.');
if (local) {
  const salt = randomBytes(16).toString('hex');
  const owner = {
    id: randomUUID(),
    email,
    role: 'owner',
    salt,
    hash: scryptSync(password, salt, 64).toString('hex'),
  };
  writeFileSync('.ijenge/staff.json', JSON.stringify([owner]), { flag: 'wx', mode: 0o600 });
} else {
  const db = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } },
  );
  const { data, error } = await db.auth.admin.listUsers({ perPage: 1000 });
  if (error) throw error;
  if (data.users.some((user) => user.app_metadata.ijenge_role === 'owner'))
    throw new Error('An owner already exists.');
  const created = await db.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { ijenge_role: 'owner' },
  });
  if (created.error) throw created.error;
}
writeFileSync(output, email + '\n' + password + '\n', { mode: 0o600, flag: 'wx' });
console.log('Owner created. Read ' + output + ' privately, sign in at /admin and change your password.');
