import { useEffect, useState } from 'react';
import { Download, Printer, RefreshCw } from 'lucide-react';
import type { MonthlyReport } from '../server/reports';
import { message, request } from './client';
import s from './admin.module.css';
import r from './reports.module.css';

const measures = {
  pages: 'Page views',
  previews: 'Product previews',
  quotes: 'Quote requests',
  calls: 'Call requests',
};
type Measure = keyof typeof measures;
const keys = Object.keys(measures) as Measure[];
const number = new Intl.NumberFormat('en-GB');
const monthName = (month: string) => new Date(month + '-01T00:00Z').toLocaleDateString('en-GB', {
  month: 'long', year: 'numeric', timeZone: 'UTC',
});
const currentMonth = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Africa/Nairobi' }).format(new Date()).slice(0, 7);
const range = (month: string, last: number) => {
  const name = new Date(month + '-01T00:00Z').toLocaleDateString('en-GB', {
    month: 'short', year: 'numeric', timeZone: 'UTC',
  });
  return (last === 1 ? '1' : '1–' + last) + ' ' + name;
};
const generated = (report: MonthlyReport) => new Date(report.generated).toLocaleString('en-GB', {
  timeZone: 'Africa/Nairobi', dateStyle: 'medium', timeStyle: 'short',
}) + ' EAT';
const scope = 'Views include repeat visits. Enquiries include direct submissions still in the inbox. WhatsApp messages and completed sales are excluded.';

function download(report: MonthlyReport) {
  const rows = [
    ['IJENGE monthly performance', monthName(report.month)],
    ['Generated', generated(report)],
    ['Reporting time zone', 'Africa/Nairobi'],
    ['Coverage', scope],
    [],
    ['Metric', range(report.month, report.daily.length), range(report.previous, report.priorDays)],
    ...keys.map(key => [measures[key], report.totals[key], report.prior[key]]),
    [],
    ['Current status of direct requests', 'Count'],
    ...Object.entries(report.statuses),
    [],
    ['Product', 'Product code', 'Previews'],
    ...report.products.map(product => [product.name, product.slug, product.views]),
    [],
    ['Date', ...Object.values(measures)],
    ...report.daily.map(day => [day.date, ...keys.map(key => day[key])]),
  ];
  const csv = rows.map(row => row.map(cell => {
    const value = String(cell);
    const safe = /^\s*[=+@-]/.test(value) ? "'" + value : value;
    return '"' + safe.replaceAll('"', '""') + '"';
  }).join(',')).join('\r\n');
  const link = document.createElement('a');
  link.download = 'IJENGE-performance-' + report.month + '.csv';
  link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

function Activity({ report }: { report: MonthlyReport }) {
  const [key, setKey] = useState<Measure>('pages');
  const { daily } = report;
  const peak = Math.max(...daily.map(day => day[key]));
  return (
    <section className={s.panel}>
      <div className={s.top}>
        <h2>Daily activity</h2>
        <select aria-label="Daily activity metric" value={key} onChange={event => setKey(event.target.value as Measure)}>
          {keys.map(item => <option key={item} value={item}>{measures[item]}</option>)}
        </select>
        <strong className={r.printMetric}>{measures[key]}</strong>
      </div>
      <div className={r.plot} aria-hidden="true">
        <div><span>{number.format(peak || 1)}</span><span>0</span></div>
        <div className={r.bars}>
          {daily.map((day, index) => (
            <div key={day.date} title={day.date + ' · ' + number.format(day[key])}>
              <i style={{ height: day[key] ? Math.max(1, day[key] / peak * 100) + '%' : 0 }} />
              {(index === 0 || index === daily.length - 1 || ((index + 1) % 5 === 0 && index < daily.length - 3)) &&
                <span>{index + 1}</span>}
            </div>
          ))}
        </div>
      </div>
      <details className={r.details}>
        <summary>View daily figures</summary>
        <table>
          <thead><tr><th>Day</th><th>Views</th><th>Previews</th><th>Quotes</th><th>Calls</th></tr></thead>
          <tbody>{daily.map((day, i) => (
            <tr key={day.date}>
              <th scope="row">{i + 1}</th>
              {keys.map(item => <td key={item}>{number.format(day[item])}</td>)}
            </tr>
          ))}</tbody>
        </table>
      </details>
    </section>
  );
}

function Results({ report }: { report: MonthlyReport }) {
  const { totals, prior, statuses, products } = report;
  const hasPrior = Object.values(prior).some(Boolean);
  const requests = totals.quotes + totals.calls;
  return (
    <article className={r.results} aria-label="Monthly performance">
      <div className={s.top}>
        <div>
          <span className={s.kicker}>IJENGE / Monthly performance</span>
          <h2>{monthName(report.month)}</h2>
        </div>
        <div className={r.actions}>
          <button onClick={() => download(report)}><Download size={16} /> Download CSV</button>
          <button onClick={() => window.print()}><Printer size={16} /> Print / Save PDF</button>
        </div>
      </div>
      <p>{range(report.month, report.daily.length)} · {hasPrior ? 'Compared with ' : 'No activity recorded for '}
        {range(report.previous, report.priorDays)}</p>
      {!Object.values(totals).some(Boolean) && <p role="status">No activity recorded for this month.</p>}
      <div className={s.stats + ' ' + r.metrics}>
        {keys.map(key => {
          const change = totals[key] - prior[key];
          const percent = prior[key] ? Math.round(change / prior[key] * 1000) / 10 : null;
          return (
            <div key={key}>
              <span>{measures[key]}</span>
              <strong>{number.format(totals[key])}</strong>
              {hasPrior && <small>{percent !== null && <b>{percent > 0 ? '+' : ''}{percent}% · </b>}
                Previous {number.format(prior[key])}</small>}
            </div>
          );
        })}
      </div>
      <Activity key={report.month} report={report} />
      <div className={s.columns + ' ' + r.breakdown}>
        <section className={s.panel}>
          <h2>Most previewed products</h2>
          <p>Top five by preview opens</p>
          {!products.length && <p>No product previews recorded.</p>}
          {products.slice(0, 5).map(product => (
            <div key={product.slug} className={s.row}>
              <div>{product.name}<meter aria-label={product.name + ' previews'} value={product.views} max={products[0].views} /></div>
              <b>{number.format(product.views)}</b>
            </div>
          ))}
        </section>
        <section className={s.panel}>
          <h2>Enquiries</h2>
          <p>Current status of the {number.format(requests)} direct {requests === 1 ? 'request' : 'requests'} received in {monthName(report.month)}</p>
          {Object.entries(statuses).map(([status, count]) => (
            <div className={s.row} key={status}>{status}<b>{number.format(count)}</b></div>
          ))}
        </section>
      </div>
      <footer>Generated {generated(report)} · {scope}</footer>
    </article>
  );
}

export function Reports() {
  const [month, setMonth] = useState(currentMonth);
  const [report, setReport] = useState<MonthlyReport>();
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [selection, setSelection] = useState({ month });
  useEffect(() => {
    let active = true;
    request('report', selection).then(result => {
      if (active) setReport(result.report);
    }).catch(e => {
      if (active) setError(message(e));
    }).finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [selection]);

  return (
    <div className={r.reports}>
      <form onSubmit={e => {
        e.preventDefault();
        setError('');
        setBusy(true);
        setSelection({ month });
      }}>
        <label>Report month
          <input type="month" required max={currentMonth()} value={month} disabled={busy}
            placeholder="YYYY-MM" onChange={e => { setMonth(e.target.value); setError(''); }} />
        </label>
        <button className={s.primary} disabled={busy}>
          <RefreshCw size={16} /> {busy ? 'Generating…' : 'Generate report'}
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      {!busy && !error && report && report.month === month && <Results report={report} />}
      {!busy && !error && report?.month !== month && <p>Select Generate report to load this month.</p>}
    </div>
  );
}
