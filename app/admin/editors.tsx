import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ImagePlus, X } from 'lucide-react';
import type { CatalogProduct, ProductCategory } from '../catalog';
import type { Site } from '../site';
import { message, request } from './client';
import s from './admin.module.css';

export type Edit = { type: 'product' | 'category' | 'company' | 'homepage'; slug?: string };

type ModalProps = {
  title: string;
  children: ReactNode;
  close: () => void;
  onSave: (form: FormData) => Promise<void>;
  submit: string;
};

export function Modal({ title, children, close, onSave, submit }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSave(new FormData(event.currentTarget));
      close();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      className={s.modal}
      ref={ref}
      aria-labelledby="editor-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <form onSubmit={save}>
        <header>
          <h2 id="editor-title">{title}</h2>
          <button type="button" aria-label="Close" onClick={close} disabled={busy}>
            <X size={21} />
          </button>
        </header>
        <div className={s.fields}>{children}</div>
        <footer>
          {error && <p role="alert">{error}</p>}
          <button type="button" disabled={busy} onClick={close}>
            Cancel
          </button>
          <button className={s.primary} disabled={busy}>
            {busy ? 'Saving…' : submit}
          </button>
        </footer>
      </form>
    </dialog>
  );
}

function Picture({ name, value, label }: { name: string; value?: string; label: string }) {
  const [src, setSrc] = useState(value);
  useEffect(
    () => () => {
      if (src?.startsWith('blob:')) URL.revokeObjectURL(src);
    },
    [src],
  );
  return (
    <label className={s.picture}>
      {src ? <img src={src} alt="" /> : <ImagePlus size={36} />}
      <span>
        {label}
        <small>JPEG, PNG or WebP · Up to 4 MB</small>
        <input
          type="file"
          name={name}
          required={!value}
          accept="image/jpeg,image/webp,image/png"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.currentTarget.setCustomValidity(file && file.size > 4000000 ? 'Choose an image below 4 MB.' : '');
            setSrc(file ? URL.createObjectURL(file) : value);
          }}
        />
      </span>
    </label>
  );
}

async function photo(data: FormData, name: string, current = '') {
  const file = data.get(name);
  return file instanceof File && file.size ? (await request('upload', {}, file)).image : current;
}

const value = (data: FormData, key: string) => String(data.get(key) ?? '').trim();
function newSlug(name: string, items: { slug: string }[]) {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 76)
      .replace(/^-|-$/g, '') || 'item';
  let slug = base;
  let suffix = 1;
  while (['all', 'paints', 'fillers'].includes(slug) || items.some((item) => item.slug === slug))
    slug = base + '-' + ++suffix;
  return slug;
}

export function Editor({
  edit,
  site,
  save,
  close,
}: {
  edit: Edit;
  site: Site;
  save: (site: Site) => Promise<void>;
  close: () => void;
}) {
  const { home, company, categories, products } = site;
  const item = edit.type === 'product';
  const product = products.find((p) => p.slug === edit.slug);
  const original = item ? product : categories.find((c) => c.slug === edit.slug);
  const group = categories.find((c) => product && c.productSlugs.includes(product.slug));
  const title =
    edit.type === 'company'
      ? 'Company information'
      : edit.type === 'homepage'
        ? 'Edit homepage'
        : (original ? 'Edit ' : 'Add ') + edit.type;

  async function onSave(data: FormData) {
    const next = structuredClone(site);
    const read = (field: string) => value(data, field);
    if (edit.type === 'company') {
      for (const key of Object.keys(company) as (keyof Site['company'])[]) next.company[key] = read(key);
    } else if (edit.type === 'homepage') {
      for (const key of ['headline', 'heading', 'summary', 'about', 'services', 'portraitAlt'] as const)
        next.home[key] = read(key);
      next.home.benefits = read('benefits')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      next.home.portrait = await photo(data, 'portrait', home.portrait);
      for (const key of ['worker', 'site', 'finishing'] as const)
        next.home.photos[key] = await photo(data, key, home.photos[key]);
      for (const p of next.home.projects) {
        p.name = read(p.no + 'name');
        p.text = read(p.no + 'text');
        p.details = read(p.no + 'details');
        p.image = await photo(data, p.no, p.image);
      }
    } else {
      const name = read('name');
      const slug = original?.slug ?? newSlug(name, item ? products : categories);
      const common = {
        slug,
        name,
        description: read('description'),
        image: await photo(data, 'image', original?.image),
      };
      if (item) {
        const updated: CatalogProduct = {
          ...common,
          note: read('note'),
          price: read('price') ? Number(read('price')) : undefined,
          availability: (read('availability') || undefined) as CatalogProduct['availability'],
        };
        next.products = original ? products.map((p) => (p.slug === slug ? updated : p)) : [updated, ...products];
        for (const c of next.categories) {
          if (c.slug !== read('category')) c.productSlugs = c.productSlugs.filter((id) => id !== slug);
          else if (!c.productSlugs.includes(slug)) c.productSlugs.unshift(slug);
        }
      } else if (original) {
        next.categories = categories.map((c) => (c.slug === slug ? { ...c, ...common } : c));
      } else {
        const created: ProductCategory = { ...common, productSlugs: [] };
        next.categories.push(created);
      }
    }
    await save(next);
  }

  return (
    <Modal title={title} close={close} onSave={onSave} submit="Save draft">
      {edit.type === 'company' ? (
        <>
          <label>
            Company name
            <input name="name" required defaultValue={company.name} />
          </label>
          <label>
            Company description
            <textarea name="description" required defaultValue={company.description} />
          </label>
          <label>
            Phone number
            <input name="phone" required defaultValue={company.phone} />
          </label>
          <label>
            WhatsApp number with country code
            <input name="whatsapp" pattern="[0-9]{7,15}" required defaultValue={company.whatsapp} />
          </label>
          <label>
            Email address
            <input name="email" type="email" required defaultValue={company.email} />
          </label>
          <label>
            Pickup information
            <input name="locationNote" required defaultValue={company.locationNote} />
          </label>
        </>
      ) : edit.type === 'homepage' ? (
        <>
          <label>
            Main headline · one line per row
            <textarea rows={4} name="headline" required maxLength={55} defaultValue={home.headline} />
          </label>
          <Picture label="Hero portrait" value={home.portrait} name="portrait" />
          <label>
            Portrait description
            <input name="portraitAlt" required defaultValue={home.portraitAlt} />
          </label>
          <label>
            Materials heading
            <textarea name="heading" required defaultValue={home.heading} />
          </label>
          <label>
            Materials introduction
            <textarea name="summary" required defaultValue={home.summary} />
          </label>
          <label>
            About IJENGE
            <textarea name="about" required defaultValue={home.about} />
          </label>
          <Picture label="About image" value={home.photos.worker} name="worker" />
          <label>
            Services
            <textarea name="services" required defaultValue={home.services} />
          </label>
          <label>
            Benefits · one per line
            <textarea name="benefits" rows={6} required defaultValue={home.benefits.join('\n')} />
          </label>
          <Picture label="Services image" value={home.photos.site} name="site" />
          <Picture label="Quote background" value={home.photos.finishing} name="finishing" />
          {home.projects.map((p) => (
            <fieldset key={p.no}>
              <legend>Industry {p.no}</legend>
              <label>
                Name
                <input name={p.no + 'name'} defaultValue={p.name} required />
              </label>
              <label>
                Summary
                <input name={p.no + 'text'} defaultValue={p.text} required />
              </label>
              <label>
                Details
                <textarea name={p.no + 'details'} defaultValue={p.details} required />
              </label>
              <Picture label="Industry image" name={p.no} value={p.image} />
            </fieldset>
          ))}
        </>
      ) : (
        <>
          <label>
            Name
            <input name="name" maxLength={100} required defaultValue={original?.name} />
          </label>
          <Picture label={item ? 'Product photo' : 'Category cover'} value={original?.image} name="image" />
          {item && (
            <>
              <label>
                Category
                <select name="category" required defaultValue={group?.slug ?? ''}>
                  <option value="">Select a category</option>
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Pack size or note
                <input name="note" maxLength={160} defaultValue={product?.note} />
              </label>
              <div className={s.pair}>
                <label>
                  Price in KES
                  <input
                    name="price"
                    type="number"
                    min="0"
                    step=".01"
                    placeholder="On request"
                    defaultValue={product?.price}
                  />
                </label>
                <label>
                  Availability
                  <select name="availability" defaultValue={product?.availability ?? ''}>
                    <option value="">Unspecified</option>
                    <option>In stock</option>
                    <option>On order</option>
                    <option>Out of stock</option>
                  </select>
                </label>
              </div>
            </>
          )}
          <label>
            Description
            <textarea name="description" rows={4} required maxLength={2400} defaultValue={original?.description} />
          </label>
        </>
      )}
    </Modal>
  );
}
