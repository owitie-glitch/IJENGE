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

  return <main className="catalog-page">
    <CatalogHeader />
    <section className="catalog-intro booking-intro">
      <span className="eyebrow"><i/> IJENGE / CALL BACK</span>
      <h1>LET’S TALK<br/><span>YOUR BUILD.</span></h1>
      <p>Choose a preferred day and tell us what you’d like to discuss. We’ll confirm a suitable call time with you.</p>
      <span className="catalog-intro-index">PREFERRED DAY / CONFIRMATION BY WHATSAPP</span>
    </section>
    <section className="call-booking-section" aria-label="Book a call form">
      <div className="call-booking-heading"><span className="eyebrow"><i/> REQUEST A CALL</span><h2>WHEN WORKS<br/><span>FOR YOU?</span></h2><p>Your date is a preference. IJENGE will confirm the call time with you on WhatsApp.</p><a href="/products">BACK TO PRODUCTS <ArrowRight size={15}/></a></div>
      <CallBookingForm product={product ?? ''}/>
    </section>
    <CatalogFooter />
  </main>;
}
