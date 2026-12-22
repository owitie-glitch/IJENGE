import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { categories, products } from '../catalog';
import { company, productQuoteHref } from '../company';
import { CategoryMenu, ProductPreview } from './catalog-controls';
import styles from './products.module.css';

export const metadata: Metadata = {
  title: 'Materials Catalog | IJENGE',
  description:
    'Browse construction and finishing materials from IJENGE. Explore product categories and ask the team for current availability and a quote.',
};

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

type Props = { searchParams: Promise<{ range?: string; page?: string }> };

export default async function ProductCategoriesPage({ searchParams }: Props) {
  const params = await searchParams;
  const active = filters.find(filter => filter.id === params.range) ?? filters[0];
  const ranges = active.ranges ?? [active.id];
  const matches = active.id === 'all' ? catalog : catalog.filter(({ category }) => category && ranges.includes(category.slug));
  const pages = Math.ceil(matches.length / pageSize);
  const page = Math.max(1, Math.min(pages, Math.floor(Number(params.page)) || 1));
  const visible = matches.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className={styles.store}>
      <div className={styles.container}>
        <header className={styles.header}>
          <Link href="/" className={styles.logo} aria-label="IJENGE home">
            <Image src="/ijenge-logo.png" width={1656} height={605} alt="IJENGE" priority />
          </Link>
          <nav className={styles.navigation} aria-label="Catalog navigation">
            <CategoryMenu />
            <Link href="/#about">About us</Link>
            <Link href="/#industries">Industries</Link>
            <Link href="/#contact">Contact</Link>
          </nav>
          <a className={styles.phone} href={`tel:${company.phone.replace(/\s/g, '')}`}>{company.phone}</a>
        </header>
        <main id="main-content" tabIndex={-1}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span>
            <span aria-current="page">Products</span>
          </nav>
          <h1 className={styles.title}>Materials catalog</h1>
          <nav className={styles.filters} aria-label="Filter products">
            {filters.map(filter => (
              <Link key={filter.id} href={catalogHref(filter.id)} scroll={false}
                aria-current={filter.id === active.id ? 'true' : undefined}>
                {filter.label}
              </Link>
            ))}
          </nav>
          <section className={styles.grid} id="catalog-range" aria-label={`${active.label} products, page ${page} of ${pages}`}>
            {visible.map(({ product, category }, index) => (
              <article key={product.slug} className={styles.card}>
                <ProductPreview product={product} category={category} priority={index < 3} />
                <div className={styles.order}>
                  <span>Price <strong>on request</strong></span>
                  <Link href={productQuoteHref(product.name)} className={styles.quote}
                    aria-label={`Get quote for ${product.name}`}>
                    Get quote <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </section>
          {pages > 1 && (
            <nav className={styles.pagination} aria-label="Product pages">
              {Array.from({ length: pages }, (_, i) => (
                <Link key={i} href={`${catalogHref(active.id, i + 1)}#catalog-range`}
                  aria-current={i + 1 === page ? 'page' : undefined} aria-label={`Page ${i + 1}`}>
                  {i + 1}
                </Link>
              ))}
            </nav>
          )}
        </main>
        <footer className={styles.footer}>
          <Link href="/">IJENGE</Link>
          <Link href="/#contact">Request a quote <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </footer>
      </div>
    </div>
  );
}
