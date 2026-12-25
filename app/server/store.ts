import 'server-only';
import { cache } from 'react';
import { createHmac, randomUUID } from 'node:crypto';
import { initialSite, type Enquiry, type Metric, type Revision, type Site } from '../site';
import { check, configured, local, Problem, readLocal, supabase, writeLocal } from './backend';

const initial: Revision = { live: initialSite, draft: null, revision: 0 };
export async function revision(): Promise<Revision> {
  if (local) return readLocal('site', initial);
  const { data, error } = await supabase().from('ijenge_site').select('live,draft,revision').eq('id', 1).single();
  check(error);
  return { ...data!, live: data!.live ?? initialSite };
}

export const published = cache(async (): Promise<Site> => {
  if (!configured) return initialSite;
  if (local) return (await revision()).live;
  const { data, error } = await supabase().from('ijenge_site').select('live').eq('id', 1).single();
  check(error);
  return data!.live ?? initialSite;
});

export async function save(site: Revision) {
  const { revision: previous, draft, live } = site;
  const next = { revision: previous + 1, draft, live };
  if (local) {
    if (readLocal('site', initial).revision === previous) {
      writeLocal('site', next);
      return next;
    }
  } else {
    const { data, error } = await supabase()
      .from('ijenge_site')
      .update(next)
      .eq('id', 1)
      .eq('revision', previous)
      .select('revision');
    check(error);
    if (data?.length) return next;
  }
  throw new Problem('Someone else saved a change. Reload before editing again.', 409);
}

export async function inbox(): Promise<Enquiry[]> {
  if (local) return readLocal('inbox', []);
  const { data, error } = await supabase()
    .from('ijenge_enquiries')
    .select('*')
    .order('created_at', { ascending: false });
  check(error);
  return data ?? [];
}

export async function submit(kind: Enquiry['kind'], fields: Enquiry['fields']) {
  const record: Enquiry = { kind, fields, id: randomUUID(), created_at: new Date().toISOString(), status: 'New' };
  if (local) return writeLocal('inbox', [record, ...readLocal<Enquiry[]>('inbox', [])]);
  check((await supabase().from('ijenge_enquiries').insert(record)).error);
}

export async function updateEnquiry(id: string, status: Enquiry['status'] | 'delete') {
  if (local) {
    const items = readLocal<Enquiry[]>('inbox', []);
    return writeLocal(
      'inbox',
      status === 'delete'
        ? items.filter((item) => item.id !== id)
        : items.map((item) => (item.id === id ? { ...item, status } : item)),
    );
  }
  const table = supabase().from('ijenge_enquiries');
  check((await (status === 'delete' ? table.delete() : table.update({ status })).eq('id', id)).error);
}

const kenya = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Africa/Nairobi' });
export const dayInKenya = (date: Date) => kenya.format(date);
export async function increment(item: string): Promise<number> {
  if (local) {
    const day = dayInKenya(new Date());
    const rows = readLocal<Metric[]>('counts', []).filter(
      (row) => row.day === day || !row.item.startsWith('limit:'),
    );
    let row = rows.find((r) => r.day === day && r.item === item);
    if (!row) {
      row = { day, item, views: 0 };
      rows.push(row);
    }
    row.views++;
    writeLocal('counts', rows);
    return row.views;
  }
  const { data, error } = await supabase().rpc('ijenge_count', { metric: item });
  check(error);
  return data;
}

export async function metrics(): Promise<Metric[]> {
  const start = dayInKenya(new Date(Date.now() - 29 * 86400000));
  if (local)
    return readLocal<Metric[]>('counts', []).filter((row) => row.day >= start && !row.item.startsWith('limit:'));
  const { data, error } = await supabase()
    .from('ijenge_counts')
    .select('*')
    .gte('day', start)
    .not('item', 'like', 'limit:%');
  check(error);
  return data ?? [];
}

export async function limit(req: Request, action: string, maximum: number) {
  const ip = req.headers.get('x-vercel-forwarded-for') ?? req.headers.get('x-forwarded-for') ?? 'local';
  const bucket = Math.floor(Date.now() / 600000);
  const key = createHmac(
    'sha256',
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || 'local',
  )
    .update(action + ':' + ip + ':' + bucket)
    .digest('hex');
  if ((await increment('limit:' + key)) > maximum) throw new Problem('Please try again in ten minutes.', 429);
}
