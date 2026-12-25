import 'server-only';
import { z } from 'zod';
import type { Enquiry, Metric } from '../site';
import { local, readLocal, supabase, check, Problem } from './backend';
import { published, dayInKenya } from './store';

type RequestRecord = Pick<Enquiry, 'kind' | 'created_at' | 'status'>;
const empty = () => ({ pages: 0, previews: 0, quotes: 0, calls: 0 });
const pad = (n: number) => String(n).padStart(2, '0');

function period(month: string, through?: number) {
  const [year, number] = month.split('-').map(Number);
  const length = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const end = Math.min(length, through ?? length);
  return Array.from({ length: end }, (_, index) => ({ date: month + '-' + pad(index + 1), ...empty() }));
}

// Fetch only the columns used by the report. Supabase caps the size of a single response.
async function batches<T>(load: (start: number, end: number) => PromiseLike<{ data: T[] | null; error: unknown }>) {
  const rows: T[] = [];
  const size = 500;
  for (;;) {
    const { data, error } = await load(rows.length, rows.length + size - 1);
    check(error);
    if (!data?.length) break;
    rows.push(...data);
    if (data.length < size) break;
  }
  return rows;
}

async function records(start: string, end: string): Promise<[Metric[], RequestRecord[]]> {
  if (local) return [readLocal('counts', []), readLocal('inbox', [])];
  const db = supabase();
  return Promise.all([
    batches<Metric>((offset, last) => db.from('ijenge_counts').select('day,item,views')
      .gte('day', start).lt('day', end).not('item', 'like', 'limit:%')
      .order('day').order('item').range(offset, last)),
    batches<RequestRecord>((offset, last) => db.from('ijenge_enquiries').select('created_at,kind,status')
      .gte('created_at', start + 'T00:00:00+03:00').lt('created_at', end + 'T00:00:00+03:00')
      .order('created_at').order('id').range(offset, last)),
  ]);
}

export async function monthlyReport(input: unknown) {
  const now = new Date();
  const today = dayInKenya(now);
  const current = today.slice(0, 7);
  const month = z.string().regex(/^[1-9]\d{3}-(0[1-9]|1[0-2])$/, 'Choose a valid month.').parse(input);
  if (month > current) throw new Problem('Choose this month or an earlier one.');
  const [year, number] = month.split('-').map(Number);
  const previous = new Date(Date.UTC(year, number - 2, 1)).toISOString().slice(0, 7);
  const through = month === current ? Number(today.slice(-2)) : undefined;
  const daily = period(month, through);
  const prior = period(previous, through);
  const end = new Date(Date.UTC(year, number - 1, daily.length + 1)).toISOString().slice(0, 10);
  const [[counts, requests], site] = await Promise.all([records(prior[0].date, end), published()]);
  const days = new Map([...daily, ...prior].map(day => [day.date, day]));
  const ranking = new Map<string, number>();
  const statuses = { New: 0, 'In progress': 0, Closed: 0 };
  for (const { day, item, views } of counts) {
    const entry = days.get(day);
    if (!entry) continue;
    if (item === 'pages') entry.pages += views;
    if (item.startsWith('product:')) {
      entry.previews += views;
      if (day.startsWith(month)) {
        const slug = item.slice(8);
        ranking.set(slug, (ranking.get(slug) ?? 0) + views);
      }
    }
  }
  for (const request of requests) {
    const date = dayInKenya(new Date(request.created_at));
    const entry = days.get(date);
    if (!entry) continue;
    entry[request.kind === 'quote' ? 'quotes' : 'calls']++;
    if (date.startsWith(month)) statuses[request.status]++;
  }
  const names = new Map(site.products.map(product => [product.slug, product.name]));
  const products = Array.from(ranking, ([slug, views]) => ({
    slug, name: names.get(slug) ?? slug + ' (unlisted)', views,
  })).sort((a, b) => b.views - a.views || a.name.localeCompare(b.name));
  const totals = (rows: typeof daily) => rows.reduce((sum, day) => ({
    pages: sum.pages + day.pages, previews: sum.previews + day.previews,
    quotes: sum.quotes + day.quotes, calls: sum.calls + day.calls,
  }), empty());
  return {
    month, previous, generated: now.toISOString(), daily, products, statuses,
    totals: totals(daily), prior: totals(prior), priorDays: prior.length,
  };
}

export type MonthlyReport = Awaited<ReturnType<typeof monthlyReport>>;
