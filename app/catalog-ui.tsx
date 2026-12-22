import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react';
import type { CatalogProduct, ProductCategory } from './catalog';
import { bookCallHref, productQuoteHref, productWhatsAppHref } from './company';

export function CatalogHeader() {
  return (
    <header className="catalog-header">
      <Link href="/" className="catalog-logo" aria-label="IJENGE home">
        <Image
          src="/ijenge-logo.png"
          alt="IJENGE — Build Better Together"
          width={1656}
          height={605}
          priority
        />
      </Link>
      <nav aria-label="Catalog navigation">
        <Link href="/products">ALL PRODUCTS</Link>
        <Link href="/#about">ABOUT</Link>
        <Link className="catalog-contact" href="/#contact">
          REQUEST A QUOTE <ArrowUpRight aria-hidden="true" size={15} />
        </Link>
      </nav>
    </header>
  );
}

export function ProductCard({
  product,
  categoryName = 'MATERIALS',
  categorySlug,
  index = 0,
}: {
  product: CatalogProduct;
  categoryName?: string;
  categorySlug?: string;
  index?: number;
}) {
  return (
    <article className="catalog-product">
      <div className="catalog-product-image">
        <Image
          src={product.image}
          alt=""
          fill
          sizes="(max-width: 540px) 90vw, (max-width: 700px) 46vw, (max-width: 1050px) 45vw, 28vw"
        />
        <span className="catalog-product-index">{String(index + 1).padStart(2, '0')} / IJENGE</span>
      </div>
      <div className="catalog-product-copy">
        <div className="catalog-product-topline">
          {categorySlug ? (
            <Link href={`/products/${categorySlug}`}>{categoryName}</Link>
          ) : (
            <span>{categoryName}</span>
          )}
          <span>PRICE ON REQUEST</span>
        </div>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <span className="catalog-product-note">{product.note}</span>
        <ProductActions productName={product.name} />
      </div>
    </article>
  );
}

export function ProductActions({ productName, onQuote }: { productName: string; onQuote?: () => void }) {
  return (
    <div className="product-actions">
      <Link
        className="product-action-quote"
        href={onQuote ? '#contact' : productQuoteHref(productName)}
        onClick={onQuote}
        aria-label={`Request a quote for ${productName}`}
      >
        REQUEST A QUOTE <ArrowRight aria-hidden="true" size={14} />
      </Link>
      <a
        className="product-action-whatsapp"
        href={productWhatsAppHref(productName)}
        target="_blank"
        rel="noreferrer"
        aria-label={`WhatsApp enquiry about ${productName} (opens in a new tab)`}
      >
        WHATSAPP <MessageCircle aria-hidden="true" size={14} />
      </a>
      <Link
        className="product-action-call"
        href={bookCallHref(productName)}
        aria-label={`Book a call about ${productName}`}
      >
        BOOK A CALL <ArrowUpRight aria-hidden="true" size={14} />
      </Link>
    </div>
  );
}

export function CategoryCard({
  category,
  index,
  count,
}: {
  category: ProductCategory;
  index: number;
  count: number;
}) {
  return (
    <article className="catalog-category-card">
      <Link className="catalog-category-main" href={`/products/${category.slug}`}>
        <div className="catalog-category-image">
          <Image
            src={category.image}
            alt={category.name}
            fill
            sizes="(max-width: 700px) 45vw, (max-width: 1050px) 30vw, 24vw"
          />
          <span>
            {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
          <i>
            <ArrowUpRight aria-hidden="true" size={19} />
          </i>
        </div>
        <div className="catalog-category-copy">
          <h2>{category.name}</h2>
          <p>{category.description}</p>
          <span>
            EXPLORE CATEGORY <ArrowRight aria-hidden="true" size={14} />
          </span>
        </div>
      </Link>
      <ProductActions productName={category.name} />
    </article>
  );
}

export function CategoryGallery({ category }: { category: ProductCategory }) {
  if (!category.gallery?.length) return null;
  return (
    <section className="catalog-range-gallery" aria-label={`${category.name} product photos`}>
      <div className="catalog-range-gallery-heading">
        <span className="eyebrow">
          <i /> MORE FROM THIS RANGE
        </span>
        <h2>
          PRODUCT <span>PHOTOS.</span>
        </h2>
      </div>
      <div className="catalog-range-gallery-grid">
        {category.gallery.map((item) => (
          <figure key={item.image}>
            <div className="catalog-range-gallery-image">
              <Image
                src={item.image}
                alt={item.alt}
                fill
                sizes="(max-width: 700px) 80vw, (max-width: 1050px) 45vw, 30vw"
              />
            </div>
            <figcaption>{item.alt}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function CatalogFooter() {
  return (
    <footer className="catalog-footer">
      <Link href="/">
        IJENGE <span>BUILD BETTER TOGETHER.</span>
      </Link>
      <Link href="/#contact">
        REQUEST A QUOTE <ArrowUpRight aria-hidden="true" size={14} />
      </Link>
    </footer>
  );
}

export function BackLink() {
  return (
    <Link className="catalog-back" href="/products">
      <ArrowLeft aria-hidden="true" size={14} /> ALL PRODUCTS
    </Link>
  );
}
