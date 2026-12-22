'use client';

import type { Site } from '../site';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CatalogRange } from './catalog-range';
import styles from './products.module.css';

export function HomeProducts({ onQuote, site }: { site: Site; onQuote: (name: string) => void }) {
  const [selection, setSelection] = useState({ range: 'all', page: 1 });

  return (
    <section id="products" aria-labelledby="products-title" className={`${styles.store} ${styles.embedded}`}>
      <div className={styles.container}>
        <div className={styles.sectionTop}>
          <span>02 / Products</span>
          <Link href="/products">View full catalog <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <h2 className={styles.title} id="products-title">Materials <span>catalog</span></h2>
        <CatalogRange site={site} {...selection} onSelect={(range, page) => setSelection({ range, page })} onQuote={onQuote} />
      </div>
    </section>
  );
}
