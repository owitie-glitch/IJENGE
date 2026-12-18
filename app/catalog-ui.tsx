import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { CatalogProduct, ProductCategory } from './catalog';

export function CatalogHeader() {
  return <header className="catalog-header">
    <Link href="/" className="catalog-logo" aria-label="IJENGE home"><Image src="/ijenge-logo.png" alt="IJENGE — Build Better Together" width={1656} height={605} priority /></Link>
    <nav aria-label="Catalog navigation"><Link href="/products">ALL PRODUCTS</Link><Link href="/#about">ABOUT</Link><Link className="catalog-contact" href="/#contact">REQUEST A QUOTE <ArrowUpRight size={15}/></Link></nav>
  </header>;
}

export function ProductCard({ product }: { product: CatalogProduct }) {
  return <article className="catalog-product">
    <div className="catalog-product-image"><Image src={product.image} alt={`${product.name} product pack`} fill sizes="(max-width: 700px) 46vw, (max-width: 1050px) 30vw, 24vw"/><span className="catalog-product-index">IJENGE / {product.note}</span></div>
    <div className="catalog-product-copy"><div><h2>{product.name}</h2><p>{product.description}</p></div><span className="catalog-product-note">{product.note}</span><Link href="/#contact" aria-label={`Ask IJENGE about ${product.name}`} className="catalog-product-cta">ASK ABOUT THIS PRODUCT <ArrowRight size={15}/></Link></div>
  </article>;
}

export function CategoryCard({ category, index, count }: { category: ProductCategory; index: number; count: number }) {
  return <Link className="catalog-category-card" href={`/products/${category.slug}`}>
    <div className="catalog-category-image"><Image src={category.image} alt={category.name} fill sizes="(max-width: 700px) 45vw, (max-width: 1050px) 30vw, 24vw"/><span>{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span><i><ArrowUpRight size={19}/></i></div>
    <div className="catalog-category-copy"><h2>{category.name}</h2><p>{category.description}</p><span>EXPLORE CATEGORY <ArrowRight size={14}/></span></div>
  </Link>;
}

export function CatalogFooter() {
  return <footer className="catalog-footer"><Link href="/">IJENGE <span>BUILD BETTER TOGETHER.</span></Link><Link href="/#contact">REQUEST A QUOTE <ArrowUpRight size={14}/></Link></footer>;
}

export function BackLink() {
  return <Link className="catalog-back" href="/products"><ArrowLeft size={14}/> ALL PRODUCT CATEGORIES</Link>;
}
