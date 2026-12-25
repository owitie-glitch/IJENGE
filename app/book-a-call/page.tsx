import { configured } from '../server/backend';
import { published } from '../server/store';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { CatalogFooter, CatalogHeader } from '../catalog-ui';
import { CallBookingForm } from './booking-form';

export const metadata: Metadata = {
  title: 'Book a Call | IJENGE',
  description: 'Choose a preferred day for an IJENGE call about construction and finishing materials.',
};

type PageProps = { searchParams: Promise<{ product?: string | string[] }> };

export default async function BookACallPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const product = Array.isArray(params.product) ? params.product[0] : params.product;

  return (
    <div className="catalog-page">
      <CatalogHeader />
      <main id="main-content" tabIndex={-1}>
        <section className="catalog-intro booking-intro">
          <span className="eyebrow">
            <i /> IJENGE / CALL BACK
          </span>
          <h1>
            BOOK A{' '}<br />
            <span>CALL.</span>
          </h1>
          <p>
            Choose a preferred day and tell us what you’d like to discuss. We’ll confirm a suitable call time
            with you.
          </p>
          <span className="catalog-intro-index">CONFIRMATION BY WHATSAPP</span>
        </section>
        <section className="call-booking-section" aria-label="Book a call form">
          <div className="call-booking-heading">
            <span className="eyebrow">
              <i /> REQUEST A CALL
            </span>
            <h2>
              WHEN WORKS
              <br />
              <span>FOR YOU?</span>
            </h2>
            <p>Your date is a preference. IJENGE will confirm the call time with you on WhatsApp.</p>
            <a href="/products">
              BACK TO PRODUCTS <ArrowRight aria-hidden="true" size={15} />
            </a>
          </div>
          <CallBookingForm online={configured} whatsapp={(await published()).company.whatsapp} product={product ?? ''} />
        </section>
      </main>
      <CatalogFooter />
    </div>
  );
}
