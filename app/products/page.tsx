import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { published } from '../server/store';
import { CategoryMenu } from './catalog-controls';
import { CatalogRange } from './catalog-range';
import { ArrowUpRight } from 'lucide-react';
import styles from './products.module.css';

export const metadata: Metadata = {
  title: 'Materials Catalog | IJENGE',
  description:
    'Browse construction and finishing materials from IJENGE. Explore product categories and ask the team for current availability and a quote.',
};

type Props = { searchParams: Promise<{ range?: string; page?: string }> };

export default async function ProductCategoriesPage({ searchParams }: Props) {
  const params = await searchParams;
  const site = await published();
  const { company, categories } = site;
  return (
    <div className={styles.store}>
      <div className={styles.container}>
        <header className={styles.header}>
          <Link href="/" className={styles.logo} aria-label="IJENGE home">
            <Image src="/ijenge-logo.png" width={1656} height={605} alt="IJENGE" priority />
          </Link>
          <nav className={styles.navigation} aria-label="Catalog navigation">
            <CategoryMenu categories={categories} />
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
          <h1 className={styles.title}>Materials <span>catalog</span></h1>
          <CatalogRange site={site} range={params.range} page={Number(params.page)} />
        </main>
        <footer className={styles.footer}>
          <Link href="/">IJENGE</Link>
          <Link href="/#contact">Request a quote <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </footer>
      </div>
    </div>
  );
}
