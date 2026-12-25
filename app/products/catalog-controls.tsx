'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, ChevronDown, X } from 'lucide-react';
import type { CatalogProduct, ProductCategory } from '../catalog';
import { track } from '../traffic';
import { priceLabel } from '../site';
import { ProductActions } from '../catalog-ui';
import styles from './products.module.css';

export function ProductFilters({ active, children }: { active: string; children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (expanded) return;
    const row = list.current;
    const selected = row?.querySelector<HTMLElement>('[aria-current], [aria-pressed="true"]');
    if (row && selected && row.scrollWidth > row.clientWidth) {
      // Keep the active range visible without scrolling the page on initial load.
      row.scrollLeft = selected.offsetLeft - (row.clientWidth - selected.offsetWidth) / 2;
    }
  }, [active, expanded]);

  return (
    <nav className={styles.filterBar} aria-label="Filter products">
      <div ref={list} id="product-filters" className={styles.filters} onClick={() => setExpanded(false)}>
        {children}
      </div>
      <button type="button" className={styles.expand} aria-controls="product-filters"
        aria-expanded={expanded} aria-label={expanded ? 'Collapse product filters' : 'Show all product filters'}
        onClick={() => setExpanded(!expanded)}>
        <ChevronDown aria-hidden="true" size={18} />
      </button>
    </nav>
  );
}

export function CategoryMenu({ categories }: { categories: ProductCategory[] }) {
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function closeOutside(event: Event) {
      if (menu.current?.open && !menu.current.contains(event.target as Node)) menu.current.open = false;
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, []);

  return (
    <details className={styles.menu} ref={menu} onKeyDown={event => {
      if (event.key === 'Escape') {
        event.currentTarget.open = false;
        event.currentTarget.querySelector('summary')?.focus();
      }
    }}>
      <summary>All products <ChevronDown aria-hidden="true" size={14} /></summary>
      <div className={styles.dropdown}>
        <Link href="/products" onClick={() => { if (menu.current) menu.current.open = false; }}>All products</Link>
        <div className="catalog-category-index">
          {categories.map(category => (
            <Link key={category.slug} href={`/products/${category.slug}`}>{category.name}</Link>
          ))}
        </div>
      </div>
    </details>
  );
}

type PreviewProps = {
  product: CatalogProduct;
  whatsapp: string;
  category?: ProductCategory;
  priority: boolean;
  onQuote?: (name: string) => void;
};

export function ProductPreview({ product, category, whatsapp, priority, onQuote }: PreviewProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const Heading = onQuote ? 'h3' : 'h2';
  const pack = product.note.match(/\d+ (?:kg|L)\b/)?.[0];
  const titleId = `details-${product.slug}`;

  return (
    <>
      <Heading className={styles.productTitle}>
        <button type="button" className={styles.preview} onClick={() => { dialog.current?.showModal(); track(product.slug); }}
          aria-haspopup="dialog">
          <span className={styles.photo}>
            <Image src={product.image} unoptimized={product.image.startsWith('/media/')} alt="" fill priority={priority}
              sizes="(max-width: 359px) 90vw, (max-width: 700px) 45vw, (max-width: 1400px) 29vw, 392px" />
            <span className={styles.badge}>{product.availability ?? pack ?? category?.name}</span>
          </span>
          {product.name}
        </button>
      </Heading>
      <dialog ref={dialog} aria-labelledby={titleId} className={styles.dialog}
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <button type="button" className={styles.close} aria-label="Close details" onClick={() => dialog.current?.close()}>
          <X size={20} aria-hidden="true" />
        </button>
        <div className={styles.details}>
          <Image src={product.image} unoptimized={product.image.startsWith('/media/')} alt="" width={360} height={300} />
          <div>
            {category && <Link href={`/products/${category.slug}`}>View {category.name} range <ArrowUpRight size={15} aria-hidden="true" /></Link>}
            <h2 id={titleId}>{product.name}</h2>
            <p>{product.description}</p>
            <p>{product.note}</p>
            <p>Price {priceLabel(product)} {product.availability && ` · ${product.availability}`}</p>
            <ProductActions whatsapp={whatsapp} productName={product.name} onQuote={onQuote && (() => {
              dialog.current?.close();
              onQuote(product.name);
            })} />
          </div>
        </div>
      </dialog>
    </>
  );
}
