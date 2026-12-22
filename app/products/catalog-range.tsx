import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { categories, products } from '../catalog';
import { productQuoteHref } from '../company';
import { ProductPreview } from './catalog-controls';
import styles from './products.module.css';

const filters = [
  { id: 'all', label: 'All' },
  { id: 'paints', label: 'Paints & coatings', ranges: ['interior-emulsions', 'enamel-finishes', 'epoxy-coatings', 'automotive-paints', 'textured-exterior-finishes'] },
  { id: 'fillers', label: 'Wall fillers', ranges: ['wall-preparation', 'gyproc-filler'] },
  { id: 'gypsum-boards', label: 'Gypsum boards' },
  { id: 'metal-studs-channels', label: 'Studs & channels' },
  { id: 'cornices', label: 'Cornices' },
  { id: 'roofing-sheets', label: 'Roofing sheets' },
  { id: 'water-pumps', label: 'Water pumps' },
  { id: 'paint-brushes', label: 'Paint brushes' },
  { id: 'artificial-turf', label: 'Turf grass' },
];

const pageSize = 6;
const catalog = products.map(product => ({
  product,
  category: categories.find(item => item.productSlugs.includes(product.slug)),
}));

function catalogHref(filter: string, page = 1) {
  const query = new URLSearchParams();
  if (filter !== 'all') query.set('range', filter);
  if (page !== 1) query.set('page', String(page));
  return query.size ? `/products?${query}` : '/products';
}

type Props = {
  range?: string;
  page?: number;
  onSelect?: (range: string, page: number) => void;
  onQuote?: (name: string) => void;
};

export function CatalogRange({ range, page: requestedPage, onSelect, onQuote }: Props) {
  const active = filters.find(filter => filter.id === range) ?? filters[0];
  const ranges = active.ranges ?? [active.id];
  const matches = active.id === 'all' ? catalog : catalog.filter(({ category }) => category && ranges.includes(category.slug));
  const pages = Math.ceil(matches.length / pageSize);
  const page = Math.max(1, Math.min(pages, Math.floor(requestedPage ?? 1) || 1));
  const visible = matches.slice((page - 1) * pageSize, page * pageSize);

  return (
    <>
      <nav className={styles.filters} aria-label="Filter products">
        {filters.map(filter => onSelect ? (
          <button key={filter.id} type="button" onClick={() => onSelect(filter.id, 1)}
            aria-pressed={filter.id === active.id}>
            {filter.label}
          </button>
        ) : (
          <Link key={filter.id} href={catalogHref(filter.id)} scroll={false}
            aria-current={filter.id === active.id ? 'true' : undefined}>
            {filter.label}
          </Link>
        ))}
      </nav>
      <section className={styles.grid} id="catalog-range" tabIndex={-1}
        aria-label={`${active.label} products, page ${page} of ${pages}`}>
        {visible.map(({ product, category }, index) => (
          <article key={product.slug} className={styles.card}>
            <ProductPreview product={product} category={category} priority={!onSelect && index < 3}
              onQuote={onQuote} />
            <div className={styles.order}>
              <span>Price <strong>on request</strong></span>
              <Link href={onQuote ? '#contact' : productQuoteHref(product.name)} className={styles.quote}
                onClick={onQuote && (() => onQuote(product.name))}
                aria-label={`Get quote for ${product.name}`}>
                Get quote <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </section>
      {pages > 1 && (
        <nav className={styles.pagination} aria-label="Product pages">
          {Array.from({ length: pages }, (_, i) => onSelect ? (
            <button key={i} type="button" onClick={() => {
              onSelect(active.id, i + 1);
              const grid = document.getElementById('catalog-range');
              grid?.focus({ preventScroll: true });
              grid?.scrollIntoView();
            }} aria-current={i + 1 === page ? 'page' : undefined} aria-label={`Page ${i + 1}`}>
              {i + 1}
            </button>
          ) : (
            <Link key={i} href={`${catalogHref(active.id, i + 1)}#catalog-range`}
              aria-current={i + 1 === page ? 'page' : undefined} aria-label={`Page ${i + 1}`}>
              {i + 1}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
