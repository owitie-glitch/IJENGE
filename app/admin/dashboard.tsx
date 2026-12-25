'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Box,
  ChartColumn,
  Check,
  ChevronRight,
  CircleUserRound,
  Copy,
  Eye,
  FolderOpen,
  Globe,
  Inbox,
  LayoutDashboard,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { priceLabel, type Dashboard, type Enquiry, type Site } from '../site';
import { Editor, Modal, type Edit } from './editors';
import { Reports } from './reports';
import { message, request, watchSession } from './client';
import s from './admin.module.css';

const brand = (
  <a className={s.logo} href="/" aria-label="IJENGE home">
    <img src="/ijenge-logo.png" alt="IJENGE" />
  </a>
);

type LoginProps = {
  configured: boolean;
  local: boolean;
  reports: boolean;
  ownerOnly: boolean;
  switchFrom: Pick<Dashboard['user'], 'id' | 'role'> | null;
};

export function Login({ configured, local, reports, ownerOnly, switchFrom }: LoginProps) {
  const [ready, setReady] = useState(false);
  const [signup, setSignup] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => setReady(true), []);
  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    if (signup && fields.get('password') !== fields.get('confirm')) {
      setError('The passwords do not match.');
      return;
    }
    fields.delete('confirm');
    setError('');
    setBusy(true);
    try {
      if (ownerOnly) {
        await request('ownerLogin', { ...Object.fromEntries(fields), switchFrom: switchFrom?.id });
        location.replace(reports ? '/owner?tab=reports' : '/owner');
      } else {
        await request(signup ? 'signup' : 'login', Object.fromEntries(fields));
        location.replace('/admin');
      }
    } catch (e) {
      setError(message(e));
      setBusy(false);
    }
  }
  return (
    <main id="main-content" className={s.login}>
      <div className={s.art}>
        {brand}
        <span>
          Build better
          <br />
          together<span>.</span>
        </span>
      </div>
      <div className={s.loginSide}>
        <form className={s.panel} method="post" onSubmit={login} key={signup ? 'signup' : 'login'}>
          <span className={s.kicker}>IJENGE / {local ? 'Local workspace' : ownerOnly ? 'Owner dashboard' : 'Staff access'}</span>
          <h1>{ownerOnly ? 'Owner sign in' : signup ? 'Create account' : 'Sign in'}</h1>
          {configured ? (
            <>
              {switchFrom && (
                <p>You’re signed in as {switchFrom.role === 'editor' ? 'an editor' : 'sales staff'}.
                  Save any edits first. Signing in as the owner switches all IJENGE tabs in this browser profile.</p>
              )}
              {signup && <p>For IJENGE editors. Ask the site owner for an invitation code and use the email address they invited.</p>}
              <label>
                {ownerOnly ? 'Owner login ID or email' : 'Email address'}
                <input name="email" type="email" autoComplete="username" required />
              </label>
              {signup && (
                <label>
                  Invitation code
                  <input name="code" required autoCapitalize="none" autoComplete="one-time-code" spellCheck={false} />
                </label>
              )}
              <label>
                {signup ? 'Password · at least 12 characters' : 'Password'}
                <input name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'}
                  minLength={signup ? 12 : undefined} maxLength={128} required />
              </label>
              {signup && (
                <label>
                  Confirm password
                  <input name="confirm" type="password" autoComplete="new-password" required maxLength={128} />
                </label>
              )}
              {error && <p role="alert">{error}</p>}
              <button className={s.primary} disabled={!ready || busy}>
                {signup ? (busy ? 'Creating account…' : 'Create account') :
                  (busy ? 'Signing in…' : switchFrom ? 'Switch to owner' : 'Open dashboard')}
                <ArrowUpRight size={18} />
              </button>
              {ownerOnly ? <a href="/admin">{switchFrom ? 'Back to staff dashboard' : 'Staff sign in'}</a> :
              <button type="button" disabled={!ready || busy} onClick={() => {
                setError('');
                setSignup(!signup);
              }}>
                {signup ? 'Back to sign in' : 'Create account'}
              </button>}
              {!ownerOnly && !signup && <a href="/owner">Owner sign in</a>}
            </>
          ) : (
            <p>Staff sign-in is not configured on this deployment.</p>
          )}
          <a href="/">Return to website</a>
        </form>
      </div>
    </main>
  );
}

const pages = {
  Overview: LayoutDashboard,
  Products: Box,
  Categories: FolderOpen,
  Website: Globe,
  Enquiries: Inbox,
  Reports: ChartColumn,
  Staff: Users,
};
type Tab = keyof typeof pages;

function Overview({ data, go }: { data: Dashboard; go: (tab: Tab) => void }) {
  const { content, metrics, inbox, user } = data;
  const site = content?.live;
  const hits = (key: string) => metrics.filter((m) => m.item === key).reduce((sum, m) => sum + m.views, 0);
  const popular = site?.products
    .map((p) => ({ ...p, views: hits('product:' + p.slug) }))
    .filter((p) => p.views)
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);
  return (
    <>
      <div className={s.stats}>
        {site && (
          <>
            <div>
              <span>Published products</span>
              <strong>{site.products.length}</strong>
            </div>
            <div>
              <span>Categories</span>
              <strong>{site.categories.length}</strong>
            </div>
            <div>
              <span>Page views · 30 days</span>
              <strong>{hits('pages')}</strong>
            </div>
          </>
        )}
        {user.role !== 'editor' && (
          <div>
            <span>New enquiries</span>
            <strong>{inbox.filter((q) => q.status === 'New').length}</strong>
          </div>
        )}
      </div>
      <div className={s.columns}>
        {site && (
          <section className={s.panel}>
            <h2>Most viewed products</h2>
            <p>Product previews over the last 30 days</p>
            {!popular?.length ? (
              <p className={s.empty}>Views will appear when visitors open product previews.</p>
            ) : (
              popular.map((p) => (
                <div key={p.slug} className={s.row}>
                  <img src={p.image} alt="" />
                  <div>
                    <strong>{p.name}</strong>
                    <meter min={0} max={popular[0].views} value={p.views} aria-label={p.name} />
                  </div>
                  <b>{p.views}</b>
                </div>
              ))
            )}
            <button onClick={() => go('Products')}>
              Manage products <ChevronRight size={16} />
            </button>
          </section>
        )}
        {user.role !== 'editor' && (
          <section className={s.panel}>
            <h2>Recent enquiries</h2>
            <p>Requests submitted through the website</p>
            {!inbox.length && <p className={s.empty}>No requests yet.</p>}
            {inbox.slice(0, 5).map((q) => (
              <div key={q.id} className={s.row}>
                <div>
                  <strong>{q.fields.name}</strong>
                  <small>
                    {q.kind === 'quote' ? 'Quote' : 'Call'} · {q.fields.materials || q.fields.product}
                  </small>
                </div>
                <b>{q.status}</b>
              </div>
            ))}
            <button onClick={() => go('Enquiries')}>
              View enquiries <ChevronRight size={16} />
            </button>
          </section>
        )}
      </div>
    </>
  );
}

export function Admin({ initial, reports }: { initial: Dashboard; reports: boolean }) {
  useEffect(watchSession, []);
  const [data, setData] = useState(initial);
  const [tab, setTab] = useState<Tab>(reports ? 'Reports' : 'Overview');
  const [edit, setEdit] = useState<Edit | 'staff' | 'password' | 'invite' | null>(null);
  const [issued, setIssued] = useState<{ email: string; code: string } | null>(null);
  const [query, setQuery] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { user, content, members } = data;
  const site = content?.draft ?? content?.live;
  const owner = user.role === 'owner';
  const canEdit = user.role !== 'sales';
  function go(page: Tab) {
    if (page === 'Reports' || tab === 'Reports') {
      history.replaceState(null, '', page === 'Reports' ? '/owner?tab=reports' : '/owner');
    }
    setIssued(null);
    setTab(page);
    setQuery('');
    setNote('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  async function run(job: () => Promise<void>) {
    if (busy) return;
    setError('');
    setNote('');
    setBusy(true);
    try {
      await job();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  async function change(action: 'draft' | 'publish' | 'discard', updated?: Site) {
    const result = await request(action, { site: updated, revision: content?.revision });
    setData({ ...data, content: result.content });
    setError('');
    setNote(
      action === 'draft'
        ? 'Draft saved. Preview your changes before publishing.'
        : action === 'publish'
          ? 'Published to the website.'
          : 'Draft discarded.',
    );
  }
  async function save(updated: Site) {
    await change('draft', updated);
  }
  function remove(type: 'product' | 'category', slug: string) {
    if (!site) return;
    const group = site.categories.find((c) => c.slug === slug);
    if (type === 'category' && group?.productSlugs.length) {
      setError('Move or remove the products in this category first.');
      return;
    }
    const name = type === 'category' ? group?.name : site.products.find((p) => p.slug === slug)?.name;
    if (!confirm('Remove ' + name + ' from the draft?')) return;
    const next = structuredClone(site);
    if (type === 'category') next.categories = next.categories.filter((c) => c.slug !== slug);
    else {
      next.products = next.products.filter((p) => p.slug !== slug);
      next.categories.forEach((c) => {
        c.productSlugs = c.productSlugs.filter((id) => id !== slug);
      });
    }
    void run(() => save(next));
  }
  function update(id: string, status: Enquiry['status'] | 'delete') {
    if (status === 'delete' && !confirm('Permanently delete this enquiry?')) return;
    void run(async () => {
      await request('enquiry', { id, status });
      const inbox =
        status === 'delete'
          ? data.inbox.filter((q) => q.id !== id)
          : data.inbox.map((q) => (q.id === id ? { ...q, status } : q));
      setData({ ...data, inbox });
    });
  }
  const match = (text: string) => text.toLowerCase().includes(query.trim().toLowerCase());
  const type = tab === 'Categories' ? 'category' : 'product';
  const list =
    site && (tab === 'Products' || tab === 'Categories')
      ? (tab === 'Products' ? site.products : site.categories).filter((p) => match(p.name + ' ' + p.description))
      : [];
  const enquiries = data.inbox.filter((q) => match([q.status, q.kind, ...Object.values(q.fields)].join(' ')));
  return (
    <div className={s.shell}>
      <aside>
        {brand}
        <nav aria-label="Administration">
          {(Object.keys(pages) as Tab[])
            .filter((key) =>
              key === 'Staff' || key === 'Reports'
                ? owner
                : key === 'Enquiries'
                  ? user.role !== 'editor'
                  : key === 'Overview' || canEdit,
            )
            .map((key) => {
              const Icon = pages[key];
              return (
                <button key={key} aria-current={tab === key ? 'page' : undefined} onClick={() => go(key)}>
                  <Icon size={18} />
                  {key}
                </button>
              );
            })}
        </nav>
        <div className={s.profile}>
          <small>{user.email}</small>
          {!owner && <a href="/owner">Owner sign in <ArrowUpRight size={16} /></a>}
          <button onClick={() => setEdit('password')}>
            <CircleUserRound size={17} />
            Change password
          </button>
          <button
            onClick={() =>
              run(async () => {
                await request('logout');
                location.replace(owner ? '/owner' : '/admin');
              })
            }
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>
      <main id="main-content" tabIndex={-1}>
        <div className={s.top}>
          <span className={s.kicker}>
            {data.local ? 'Local workspace' : 'IJENGE'} / {user.role}
          </span>
          <a href="/" target="_blank" rel="noreferrer">
            View site <ArrowUpRight size={16} />
          </a>
        </div>
        <div className={s.title}>
          <h1>{tab}</h1>
          {canEdit && ['Overview', 'Products', 'Categories'].includes(tab) && (
            <button className={s.primary} disabled={busy} onClick={() => setEdit({ type })}>
              <Plus size={18} />
              Add {type}
            </button>
          )}
          {tab === 'Staff' && (
            <button className={s.primary} onClick={() => setEdit('staff')}>
              <Plus size={18} />
              Add staff
            </button>
          )}
        </div>
        {content?.draft && tab !== 'Reports' && (
          <div className={s.publish}>
            <strong>Unpublished draft</strong>
            <a href="/admin/preview" target="_blank" rel="noreferrer">
              <Eye size={16} /> Preview
            </a>
            <button
              disabled={busy}
              onClick={() => {
                if (confirm('Discard all unpublished changes?')) void run(() => change('discard'));
              }}
            >
              Discard
            </button>
            <button
              disabled={busy}
              className={s.primary}
              onClick={() => {
                if (confirm('Publish the entire saved draft to the website?')) void run(() => change('publish'));
              }}
            >
              <Check size={16} /> Publish
            </button>
          </div>
        )}
        {note && <p role="status">{note}</p>}
        {error && <p role="alert">{error}</p>}
        {tab === 'Reports' && owner && <Reports />}
        {tab === 'Overview' && <Overview data={data} go={go} />}
        {['Products', 'Categories', 'Enquiries'].includes(tab) && (
          <label className={s.search}>
            <Search size={18} />
            <input
              type="search"
              aria-label={'Search ' + tab}
              placeholder={'Search ' + tab.toLowerCase()}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        )}
        {site && (tab === 'Products' || tab === 'Categories') && (
          <section className={s.panel}>
            {!list.length && <p>No matching items.</p>}
            {list.map((item) => (
              <div key={item.slug} className={s.row}>
                <img src={item.image} alt="" />
                <div>
                  <strong>{item.name}</strong>
                  <small>
                    {'productSlugs' in item
                      ? item.productSlugs.length + ' products'
                      : [
                          site.categories.find((c) => c.productSlugs.includes(item.slug))?.name,
                          item.availability,
                          priceLabel(item),
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                  </small>
                </div>
                <button
                  disabled={busy}
                  aria-label={'Edit ' + item.name}
                  onClick={() => setEdit({ type, slug: item.slug })}
                >
                  <Pencil size={16} />
                </button>
                <button disabled={busy} aria-label={'Remove ' + item.name} onClick={() => remove(type, item.slug)}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </section>
        )}
        {tab === 'Website' && site && (
          <div className={s.columns}>
            <section className={s.panel}>
              <img className={s.cover} src={site.home.portrait} alt="" />
              <h2>Homepage</h2>
              <p>Hero, photography, services and industries</p>
              <button onClick={() => setEdit({ type: 'homepage' })}>
                Edit homepage <Pencil size={16} />
              </button>
            </section>
            {owner && (
              <section className={s.panel}>
                <h2>Company information</h2>
                <p>{site.company.description}</p>
                <p>
                  {site.company.email}
                  <br />
                  {site.company.phone}
                  <br />
                  {site.company.locationNote}
                </p>
                <button onClick={() => setEdit({ type: 'company' })}>
                  Edit company <Pencil size={16} />
                </button>
              </section>
            )}
          </div>
        )}
        {tab === 'Enquiries' && (
          <>
            <p>Direct submissions only. WhatsApp conversations stay in WhatsApp.</p>
            {enquiries.length === 0 && <p className={s.empty}>No matching requests.</p>}
            {enquiries.map((q) => (
              <section key={q.id} className={s.panel}>
                <div className={s.top}>
                  <h2>{q.fields.name}</h2>
                  <select
                    aria-label={'Status for ' + q.fields.name}
                    disabled={busy}
                    value={q.status}
                    onChange={(e) => update(q.id, e.target.value as Enquiry['status'])}
                  >
                    <option>New</option>
                    <option>In progress</option>
                    <option>Closed</option>
                  </select>
                </div>
                <p>
                  {q.kind === 'call' ? 'Call request' : 'Quote request'} ·{' '}
                  {new Date(q.created_at).toLocaleString('en-GB', { timeZone: 'Africa/Nairobi' })} EAT
                </p>
                <dl>
                  {Object.entries(q.fields)
                    .filter(([, v]) => v)
                    .map(([key, v]) => (
                      <div key={key}>
                        <dt>{key}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                </dl>
                {owner && (
                  <button disabled={busy} onClick={() => update(q.id, 'delete')}>
                    Delete enquiry
                  </button>
                )}
              </section>
            ))}
          </>
        )}
        {tab === 'Staff' && (
          <section className={s.panel}>
            <h2>Editor invitations</h2>
            <p>Invite a company editor to create their own account. Codes are valid for 24 hours.</p>
            <button className={s.primary} disabled={busy} onClick={() => setEdit('invite')}>
              <Plus size={18} /> Invite editor
            </button>
            {issued && (
              <div className={s.invitation}>
                <p>Share this one-time code privately with <strong>{issued.email}</strong>. They can select Create account at /admin. The code is only shown here once.</p>
                <code>{issued.code}</code>
                <button onClick={() => run(async () => {
                  await navigator.clipboard.writeText(issued.code);
                  setNote('Invitation code copied.');
                })}><Copy size={16} /> Copy code</button>
                <button onClick={() => setIssued(null)}>Hide code</button>
              </div>
            )}
            {data.invitations.map(i => (
              <div key={i.id} className={s.row}>
                <div>
                  {i.email}
                  <small>Expires {new Date(i.expires_at).toLocaleString('en-GB', { timeZone: 'Africa/Nairobi' })} EAT</small>
                </div>
                <button aria-label={'Cancel invitation for ' + i.email} disabled={busy} onClick={() => run(async () => {
                  const result = await request('cancelInvite', { id: i.id });
                  if (issued?.email === i.email) setIssued(null);
                  setData({ ...data, invitations: result.invitations });
                  setNote('Invitation cancelled.');
                })}><Trash2 size={16} /></button>
              </div>
            ))}
          </section>
        )}
        {tab === 'Staff' && (
          <section className={s.panel}>
            <h2>Team access</h2>
            <p>Editors manage and publish content. Sales staff can view and update enquiries.</p>
            {members.map((m) => (
              <div className={s.row} key={m.id}>
                <div>{m.email}</div>
                {m.role === 'owner' ? (
                  <b>Owner</b>
                ) : (
                  <select
                    aria-label={'Role for ' + m.email}
                    disabled={busy}
                    value={m.role}
                    onChange={(e) => {
                      const role = e.target.value;
                      if (role === 'revoked' && !confirm('Remove dashboard access for ' + m.email + '?')) return;
                      void run(async () => {
                        const result = await request('role', { id: m.id, role });
                        setData({ ...data, members: result.members });
                      });
                    }}
                  >
                    <option value="editor">Editor</option>
                    <option value="sales">Sales</option>
                    <option value="revoked">Revoke access</option>
                  </select>
                )}
              </div>
            ))}
          </section>
        )}
        {edit && typeof edit === 'object' && site && (
          <Editor site={site} edit={edit} close={() => setEdit(null)} save={save} />
        )}
        {edit === 'invite' && (
          <Modal title="Invite editor" submit="Generate code" close={() => setEdit(null)} onSave={async form => {
            const email = String(form.get('email')).trim().toLowerCase();
            const result = await request('invite', { email });
            setIssued({ email, code: result.code });
            setData({ ...data, invitations: result.invitations });
            setNote('');
            setError('');
          }}>
            <label>
              Editor email
              <input name="email" type="email" autoComplete="off" required />
            </label>
            <p>Generating a code replaces any previous invitation for this email. Share the code privately with the editor.</p>
          </Modal>
        )}
        {(edit === 'staff' || edit === 'password') && (
          <Modal
            title={edit === 'staff' ? 'Add staff' : 'Change password'}
            close={() => setEdit(null)}
            submit={edit === 'staff' ? 'Create account' : 'Change password'}
            onSave={async (form) => {
              const result = await request(edit, Object.fromEntries(form));
              if (edit === 'staff') setData({ ...data, members: result.members });
              setNote(
                edit === 'staff'
                  ? 'Account created. Share the password privately with this staff member.'
                  : 'Password changed.',
              );
            }}
          >
            {edit === 'staff' && (
              <>
                <label>
                  Email
                  <input type="email" autoComplete="off" name="email" required />
                </label>
                <label>
                  Role
                  <select name="role">
                    <option value="editor">Editor</option>
                    <option value="sales">Sales</option>
                  </select>
                </label>
              </>
            )}
            <label>
              New password · minimum 12 characters
              <input
                type="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={128}
                name="password"
                required
              />
            </label>
          </Modal>
        )}
      </main>
    </div>
  );
}
