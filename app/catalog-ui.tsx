import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react';
import type { CatalogProduct, ProductCategory } from './catalog';
import { priceLabel } from './site';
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
  whatsapp,
  categoryName = 'MATERIALS',
  categorySlug,
  index = 0,
}: {
  product: CatalogProduct;
  whatsapp: string;
  categoryName?: string;
  categorySlug?: string;
  index?: number;
}) {
  return (
    <article className="catalog-product">
      <div className="catalog-product-image">
        <Image
          src={product.image}
          unoptimized={product.image.startsWith('/media/')}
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
          <span>Price {priceLabel(product)}</span>
        </div>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <span className="catalog-product-note">{[product.note, product.availability].filter(Boolean).join(' · ')}</span>
        <ProductActions whatsapp={whatsapp} productName={product.name} />
      </div>
    </article>
  );
}

export function ProductActions({ productName, whatsapp, onQuote }: { productName: string; whatsapp: string; onQuote?: () => void }) {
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
        href={productWhatsAppHref(productName, whatsapp)}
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
