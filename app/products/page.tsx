import type { Metadata } from 'next';
import { categories, getCategoryProducts } from '../catalog';
import { CatalogFooter, CatalogHeader, CategoryCard } from '../catalog-ui';

export const metadata: Metadata = {
  title: 'Product Categories | IJENGE',
  description: 'Browse IJENGE paint and finishing product categories. Request current availability and a quotation.',
};

export default function ProductCategoriesPage() {
  return <main className="catalog-page">
    <CatalogHeader/>
    <section className="catalog-intro"><span className="eyebrow"><i/> IJENGE / PRODUCT CATALOG</span><h1>FIND YOUR<br/><span>FINISH.</span></h1><p>Browse paints and finishing products by category. Contact our team for availability and a quote.</p><span className="catalog-intro-index">01 / {String(categories.length).padStart(2, '0')} CATEGORIES</span></section>
    <section className="catalog-category-grid" aria-label="Product categories">{categories.map((category, index)=><CategoryCard key={category.slug} category={category} index={index} count={getCategoryProducts(category).length}/>)}</section>
    <CatalogFooter/>
  </main>;
}
