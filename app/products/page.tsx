import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { categories, products } from '../catalog';
import { CatalogFooter, CatalogHeader, ProductCard } from '../catalog-ui';

export const metadata: Metadata = {
  title: 'Materials Catalog | IJENGE',
  description:
    'Browse construction and finishing materials from IJENGE. Explore product categories and ask the team for current availability and a quote.',
};

export default function ProductCategoriesPage() {
  return (
    <div className="catalog-page">
      <CatalogHeader />
      <main id="main-content" tabIndex={-1}>
        <section className="catalog-poster-hero">
          <div className="catalog-poster-photo">
            <Image
              src="/landing/a72421dc246f260ed0aee78e3a35f0dd.jpg"
              alt="A building materials and hardware supply warehouse"
              fill
              priority
              sizes="(max-width: 700px) 100vw, 62vw"
            />
          </div>
          <div className="catalog-poster-copy">
            <span className="eyebrow">
              <i /> IJENGE / MATERIALS MARKET
            </span>
            <h1>
              MATERIALS
              <br />
              <span>CATALOG.</span>
            </h1>
            <p>
              Materials for the work ahead. Browse our paints, ceilings, roofing and finishing range, then ask
              our team about the right options for your project.
            </p>
            <Link className="catalog-poster-cta" href="/#contact">
              REQUEST A QUOTE <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          </div>
          <div className="catalog-poster-edition">
            <span>ONE TRUSTED SOURCE</span>
            <span>SUPPLY / FINISH / BUILD</span>
          </div>
          <div className="catalog-poster-price-note">
            CURRENT PRICES
            <br />
            <b>ON REQUEST</b>
          </div>
        </section>
        <nav className="catalog-category-index" aria-label="Browse products by category">
          <details>
            <summary className="catalog-category-index-heading">
              <span className="eyebrow">
                <i /> BROWSE BY CATEGORY
              </span>
              <span>{String(categories.length).padStart(2, '0')} RANGES</span>
            </summary>
            <div className="catalog-category-index-grid">
              {categories.map((category, index) => (
                <Link key={category.slug} href={`/products/${category.slug}`}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  {category.name}
                  <ArrowRight aria-hidden="true" size={13} />
                </Link>
              ))}
            </div>
          </details>
        </nav>
        <section className="catalog-all-products" id="catalog-range">
          <div className="catalog-all-products-heading">
            <div>
              <span className="eyebrow">
                <i /> PRODUCT SELECTION
              </span>
              <h2>
                THE FULL
                <br />
                <span>RANGE.</span>
              </h2>
            </div>
            <p>Select a product to request a quote, ask about stock on WhatsApp or arrange a call.</p>
            <span className="catalog-total-count">
              {String(products.length).padStart(2, '0')} PRODUCTS
              <br />
              PRICE ON REQUEST
            </span>
          </div>
          <div className="catalog-product-grid">
            {products.map((product, index) => {
              const category = categories.find((item) => item.productSlugs.includes(product.slug));
              return (
                <ProductCard
                  key={product.slug}
                  product={product}
                  categoryName={category?.name}
                  categorySlug={category?.slug}
                  index={index}
                />
              );
            })}
          </div>
        </section>
      </main>
      <CatalogFooter />
    </div>
  );
}
