'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ArrowUpRight, ChevronDown, X } from 'lucide-react';
import { categories, type CatalogProduct, type ProductCategory } from '../catalog';
import { ProductActions } from '../catalog-ui';
import styles from './products.module.css';

export function CategoryMenu() {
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
  category?: ProductCategory;
  priority: boolean;
  onQuote?: (name: string) => void;
};

export function ProductPreview({ product, category, priority, onQuote }: PreviewProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const Heading = onQuote ? 'h3' : 'h2';
  const pack = product.note.match(/\d+ (?:kg|L)\b/)?.[0];
  const titleId = `details-${product.slug}`;

  return (
    <>
      <Heading className={styles.productTitle}>
        <button type="button" className={styles.preview} onClick={() => dialog.current?.showModal()}
          aria-haspopup="dialog">
          <span className={styles.photo}>
            <Image src={product.image} alt="" fill priority={priority}
              sizes="(max-width: 359px) 90vw, (max-width: 700px) 45vw, (max-width: 1400px) 29vw, 392px" />
            <span className={styles.badge}>{pack ?? category?.name}</span>
          </span>
          {product.name}
        </button>
      </Heading>
      <dialog ref={dialog} aria-labelledby={titleId} className={styles.dialog}
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div className={styles.details}>
          <button type="button" className={styles.close} aria-label="Close details" onClick={() => dialog.current?.close()}>
            <X size={20} aria-hidden="true" />
          </button>
          <Image src={product.image} alt="" width={360} height={300} />
          <div>
            {category && <Link href={`/products/${category.slug}`}>View {category.name} range <ArrowUpRight size={15} aria-hidden="true" /></Link>}
            <h2 id={titleId}>{product.name}</h2>
            <p>{product.description}</p>
            <p>{product.note}</p>
            <ProductActions productName={product.name} onQuote={onQuote && (() => {
              dialog.current?.close();
              onQuote(product.name);
            })} />
          </div>
        </div>
      </dialog>
    </>
  );
}
