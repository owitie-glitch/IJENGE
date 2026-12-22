import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { published } from '../../server/store';
import { productsFor } from '../../site';
import { BackLink, CatalogFooter, CatalogHeader, CategoryGallery, ProductCard } from '../../catalog-ui';

type PageProps = { params: Promise<{ slug: string }> };

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = (await published()).categories.find((item) => item.slug === slug);
  if (!category) return { title: 'Category not found | IJENGE' };
  return { title: `${category.name} | IJENGE`, description: category.description };
}

export default async function ProductCategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const { categories, products, company } = await published();
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();
  const categoryProducts = productsFor(category, products);

  return (
    <div className="catalog-page">
      <CatalogHeader />
      <main id="main-content" tabIndex={-1}>
        <section className="category-detail-hero">
          <div className="category-detail-copy">
            <BackLink />
            <span className="eyebrow">
              <i /> CATEGORY / {String(categories.indexOf(category) + 1).padStart(2, '0')}
            </span>
            <h1>{category.name}</h1>
            <p>{category.description}</p>
            <span className="category-detail-count">
              {String(categoryProducts.length).padStart(2, '0')}{' '}
              {categoryProducts.length === 1 ? 'PRODUCT' : 'PRODUCTS'} LISTED
            </span>
          </div>
          <div className="category-detail-image">
            <Image
              src={category.image}
              unoptimized={category.image.startsWith('/media/')}
              alt={category.name}
              fill
              sizes="(max-width: 700px) 90vw, 44vw"
              priority
            />
          </div>
        </section>
        <section className="category-products">
          <div className="category-products-heading">
            <span className="eyebrow">
              <i /> AVAILABLE RANGE
            </span>
            <h2>
              PRODUCTS IN
              <br />
              <span>THIS CATEGORY.</span>
            </h2>
            <a href="/#contact">
              ASK US ABOUT AVAILABILITY <ArrowRight aria-hidden="true" size={15} />
            </a>
          </div>
          <div className="catalog-product-grid">
            {categoryProducts.map((product, index) => (
              <ProductCard
                key={product.slug}
                product={product}
              whatsapp={company.whatsapp}
                categoryName={category.name}
                categorySlug={category.slug}
                index={index}
              />
            ))}
          </div>
        </section>
        <CategoryGallery category={category} />
      </main>
      <CatalogFooter />
    </div>
  );
}
