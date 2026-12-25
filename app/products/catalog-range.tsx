import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { priceLabel, type Catalog } from '../site';
import { productQuoteHref } from '../company';
import { ProductFilters, ProductPreview } from './catalog-controls';
import styles from './products.module.css';

const groups = [
  { id: 'all', label: 'All' },
  { id: 'paints', label: 'Paints & coatings', ranges: ['interior-emulsions', 'enamel-finishes', 'epoxy-coatings', 'automotive-paints', 'textured-exterior-finishes'] },
  { id: 'fillers', label: 'Wall fillers', ranges: ['wall-preparation', 'gyproc-filler'] },
];

const shortLabels: Record<string, string> = {
  'Hada Gypsum Boards': 'Gypsum boards',
  'Metal Studs & Channels': 'Studs & channels',
  'Roofing Sheets': 'Roofing sheets',
  'Water Pumps': 'Water pumps',
  'Paint Brushes': 'Paint brushes',
  'Turf Grass': 'Turf grass',
};
const pageSize = 6;

function catalogHref(filter: string, page = 1) {
  const query = new URLSearchParams();
  if (filter !== 'all') query.set('range', filter);
  if (page !== 1) query.set('page', String(page));
  return query.size ? `/products?${query}` : '/products';
}

type Props = {
  site: Catalog;
  range?: string;
  page?: number;
  onSelect?: (range: string, page: number) => void;
  onQuote?: (name: string) => void;
};

export function CatalogRange({ site, range, page: requestedPage, onSelect, onQuote }: Props) {
  const { categories, products } = site;
  const filters = [
    ...groups.filter(g => !g.ranges || categories.some(c => g.ranges?.includes(c.slug))),
    ...categories.filter(c => !groups.some(g => g.ranges?.includes(c.slug)))
      .map(c => ({ id: c.slug, label: Object.hasOwn(shortLabels, c.name) ? shortLabels[c.name] : c.name, ranges: [c.slug] })),
  ];
  const catalog = products.map(product => ({
    product,
    category: categories.find(item => item.productSlugs.includes(product.slug)),
  }));
  const active = filters.find(filter => filter.id === range) ?? filters[0];
  const ranges = active.ranges ?? [active.id];
  const matches = active.id === 'all' ? catalog : catalog.filter(({ category }) => category && ranges.includes(category.slug));
  const pages = Math.ceil(matches.length / pageSize);
  const page = Math.max(1, Math.min(pages, Math.floor(requestedPage ?? 1) || 1));
  const visible = matches.slice((page - 1) * pageSize, page * pageSize);

  return (
    <>
      <ProductFilters active={active.id}>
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
      </ProductFilters>
      <section className={styles.grid} id="catalog-range" tabIndex={-1}
        aria-label={`${active.label} products, page ${page} of ${pages}`}>
        {!visible.length && <p>No products in this range yet.</p>}
        {visible.map(({ product, category }, index) => (
          <article key={product.slug} className={styles.card}>
            <ProductPreview product={product} category={category} whatsapp={site.company.whatsapp} priority={!onSelect && index < 3}
              onQuote={onQuote} />
            <div className={styles.order}>
              <span>Price <strong>{priceLabel(product)}</strong></span>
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
