'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Menu, MoveUpRight, X } from 'lucide-react';
import { categories } from './catalog';

const company = {
  name: 'IJENGE',
  phone: '+254 700 000 000',
  email: 'hello@strata.example',
  address: 'Nairobi, Kenya',
  whatsapp: '254700000000',
};

const photos = {
  hero: '/landing/a72421dc246f260ed0aee78e3a35f0dd.jpg',
  worker: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1100&q=85',
  cement: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80',
  steel: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1000&q=80',
  aggregate: 'https://images.unsplash.com/photo-1516937941344-00b4e0337589?auto=format&fit=crop&w=1000&q=80',
  roof: 'https://images.unsplash.com/photo-1635424710928-7f3c10d0d4dc?auto=format&fit=crop&w=1000&q=80',
  hardware: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1000&q=80',
  site: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1800&q=85',
};


const benefits = ['Quality materials, carefully sourced', 'Wholesale and retail pricing', 'Reliable supply, project after project', 'Flexible support for bulk orders', 'Dependable delivery to your site', 'A team that understands the build'];
const homepageProducts = [
  { id: '01', name: 'Skimful Wall Skim Filler', note: 'WALL PREP · 25 KG', image: '/products/skimful-wall-skim-filler.png', shape: 'cat-a', category: 'wall-preparation' },
  { id: '02', name: 'Brilliant White Enamel', note: 'SUPER GLOSS · 4 L', image: '/products/brilliant-white-enamel.png', shape: 'cat-b', category: 'enamel-finishes' },
  { id: '03', name: 'Covermaxx Emulsion', note: 'TRADE EMULSION · 4 L', image: '/products/covermaxx-emulsion.png', shape: 'cat-c', category: 'interior-emulsions' },
  { id: '04', name: 'Economy Plus Emulsion', note: 'ECONOMY EMULSION · 4 L', image: '/products/economy-plus-emulsion.png', shape: 'cat-d', category: 'interior-emulsions' },
  { id: '05', name: 'Epoxy & Hardener', note: '2 PACK EPOXY · 1 L', image: '/products/epoxy-hardener.png', shape: 'cat-e', category: 'epoxy-coatings' },
  { id: '06', name: 'Fast Dry Autopaint', note: 'AUTOMOTIVE FINISH · 4 L', image: '/products/fast-dry-autopaint.png', shape: 'cat-f', category: 'automotive-paints' },
  { id: '07', name: 'Ruf N Rock', note: 'TEXTURED EXTERIOR · 30 KG', image: '/products/ruf-n-rock-textured-exterior.png', shape: 'cat-g', category: 'textured-exterior-finishes' },
  { id: '08', name: 'Vinyl Silk', note: 'WASHABLE WALL FINISH · 20 L', image: '/products/vinyl-silk-20l.png', shape: 'cat-h', category: 'interior-emulsions' },
];
const projects = [
  { no: '01', name: 'Residential', text: 'From a first foundation to an entire neighbourhood.', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1300&q=85' },
  { no: '02', name: 'Commercial', text: 'Materials for places where business moves forward.', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1300&q=85' },
  { no: '03', name: 'Infrastructure', text: 'The connections that keep communities moving.', image: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1300&q=85' },
  { no: '04', name: 'Industrial', text: 'Strength and scale for demanding environments.', image: photos.site },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  function submitQuote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    window.setTimeout(() => {
      setSending(false);
      setMessage('Your details are ready, but this site is not connected to a quote service yet. Please call or email us to request a quote.');
    }, 550);
  }

  return <main>
    <aside className="rail" aria-label="Primary navigation">
      <a href="#home" className="brand-mark" aria-label="IJENGE home"><img className="rail-logo" src="/ijenge-mark.png" alt="IJENGE house mark" /></a>
      <nav>{[['home','Home'],['about','About us'],['products','Products'],['industries','Industries'],['contact','Contact']].map(([href,label], i) => <a key={href} href={`#${href}`}><span>0{i+1}</span>{label}</a>)}</nav>
      <a href="#contact" className="rail-quote">Request a quote <ArrowUpRight size={15}/></a>
      <span className="rail-index">EST. FOR THE BUILD&nbsp; / &nbsp;01—06</span>
    </aside>

    <header className="mobile-header"><a href="#home" className="logo-link mobile-logo" aria-label="IJENGE home"><img src="/ijenge-logo.png" alt="IJENGE — Build Better Together" /></a><button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>{menuOpen ? <X/> : <Menu/>}</button>
      <nav className={menuOpen ? 'mobile-nav open' : 'mobile-nav'}>{[['home','Home'],['about','About us'],['products','Products'],['industries','Industries'],['contact','Contact']].map(([href,label]) => <a key={href} onClick={() => setMenuOpen(false)} href={`#${href}`}>{label}<ArrowUpRight size={16}/></a>)}</nav>
    </header>

    <div className="page-content">
      <section className="hero" id="home">
        <div className="hero-photo" style={{ backgroundImage: `url(${photos.hero})` }} role="img" aria-label="IJENGE warehouse with construction materials, tools, paint and plumbing supplies" />
        <div className="hero-shade" />
        <div className="hero-top"><a href="#home" className="logo-link header-logo" aria-label="IJENGE home"><img src="/ijenge-logo.png" alt="IJENGE — Build Better Together" /></a><span className="top-note">BUILD BETTER TOGETHER</span><a href="#contact" className="top-contact">LET’S TALK <MoveUpRight size={15}/></a></div>
        <div className="hero-copy"><p className="eyebrow"><i/> MATERIALS. MOVING PROJECTS.</p><h1>BUILDING<br/>STRONGER<br/><span>FOUNDATIONS</span><br/><em>FOR TOMORROW.</em></h1><div className="hero-bottom"><p>Reliable construction materials engineered to support projects of every scale. From foundation to finishing, quality you can build on.</p><div className="hero-actions"><a className="button button-orange" href="#products">EXPLORE PRODUCTS <ArrowUpRight size={16}/></a><a className="button button-text" href="#contact">REQUEST A QUOTE <ArrowRight size={16}/></a></div></div></div>
        <div className="hero-index"><span>01</span><b> / </b>06</div><div className="hero-vertical">BUILT ON BETTER SUPPLY</div>
        <div className="hero-corner"><span>SUPPLYING AMBITION<br/>ONE PROJECT AT A TIME</span><ArrowDownRight size={19}/></div>
      </section>

      <section className="about section-light" id="about">
        <div className="about-kicker"><span>01 / WHO WE ARE</span><span>DEPENDABLE BY DESIGN</span></div>
        <div className="about-copy"><h2>MORE THAN<br/>JUST <span>BUILDING</span><br/><span>MATERIALS.</span></h2><p>We bring the essentials of a great build within reach. With a considered range, reliable sourcing and service that keeps pace with your project, we help you build with confidence.</p><a className="button button-dark" href="#contact">GET TO KNOW US <ArrowUpRight size={16}/></a></div>
        <div className="about-image"><img src={photos.worker} alt="Construction professional overseeing a project"/><span className="image-caption">THE PEOPLE BEHIND THE PROGRESS&nbsp; / &nbsp;NAIROBI</span><span className="image-cross">+</span></div>
        <div className="about-panel"><span className="panel-label">WHAT YOU CAN EXPECT</span><h3>GOOD SUPPLY<br/>BUILDS TRUST.</h3><div className="expect-list">{['Quality materials','Reliable supply','Competitive pricing','Timely delivery'].map((item,i)=><div key={item}><span>0{i+1}</span>{item}<ArrowUpRight size={15}/></div>)}</div><span className="panel-foot">YOUR PROJECT. OUR COMMITMENT.</span></div>
        <div className="about-number">S<span>/</span>01</div>
      </section>

      <section className="products section-dark" id="products">
        <div className="section-head"><div><span className="eyebrow"><i/> 02 / PAINTS & FINISHES</span><h2>A BETTER FINISH<br/><span>STARTS HERE.</span></h2></div><div className="section-intro"><p>Explore our Lush Coat range, from wall preparation and everyday emulsion to specialist protective finishes.</p><a className="text-link" href="#contact">ASK ABOUT AVAILABILITY <ArrowRight size={17}/></a></div></div>
        <div className="category-grid">{homepageProducts.map((item)=><a className={`category ${item.shape}`} href={`/products/${item.category}`} key={item.id} aria-label={`Browse ${item.name}`}><div className="category-image"><Image src={item.image} alt={`${item.name} by Lush Coat`} fill sizes="(max-width: 700px) 46vw, (max-width: 1050px) 28vw, 20vw"/><span className="category-no">{item.id} / 08</span><span className="circle-arrow"><ArrowUpRight size={20}/></span></div><div className="category-copy"><h3>{item.name}</h3><span>{item.note}</span></div></a>)}</div>
        <div className="products-foot"><span>LUSH COAT PAINTS & FINISHES.</span><span>WALL PREP TO FINAL COAT.</span></div>
      </section>

      <section className="strength section-light">
        <div className="strength-head"><span className="eyebrow dark-eyebrow"><i/> 03 / THE IJENGE STANDARD</span><h2>STRENGTH IN<br/><span>EVERY SUPPLY.</span></h2><p>A great build deserves a supply partner who shows up. We keep the essentials dependable, so your team can keep the work moving.</p></div>
        <div className="strength-photo"><img src={photos.site} alt="Concrete construction site with structural formwork" loading="lazy"/><span>SUPPLY THAT KEEPS PACE&nbsp; / &nbsp;02—06</span></div>
        <div className="benefit-list">{benefits.map((benefit,i)=><div key={benefit}><span>0{i+1}</span><p>{benefit}</p><ArrowUpRight size={17}/></div>)}</div>
        <div className="strength-stamp">BUILT<br/><span>ON</span><br/>TRUST<span className="stamp-dot">.</span></div>
      </section>

      <section className="industries section-dark" id="industries">
        <div className="industry-head"><span className="eyebrow"><i/> 04 / WHERE WE WORK</span><h2>FROM THE<br/><span>GROUND UP.</span></h2><p>Every project starts somewhere. Wherever you’re building, we’re ready to help move it forward.</p></div>
        <div className="project-grid">{projects.map(project=><a className="project" href="#contact" key={project.no}><img src={project.image} alt={`${project.name} construction and built environment`} loading="lazy"/><div className="project-overlay"/><span className="project-no">{project.no} / APPLICATION</span><div className="project-copy"><h3>{project.name}</h3><p>{project.text}</p></div><span className="project-arrow"><ArrowUpRight size={20}/></span></a>)}</div>
        <div className="industry-footer"><span>ONE TRUSTED SOURCE.</span><span>SPACE TO BUILD WHAT’S NEXT.</span></div>
      </section>

      <section className="quote-section" id="contact"><div className="quote-image" style={{backgroundImage:`url(${photos.hero})`}}/><div className="quote-orange"/><div className="quote-heading"><span className="eyebrow"><i/> 05 / START A CONVERSATION</span><h2>LET’S BUILD<br/>SOMETHING<br/><span>STRONGER.</span></h2><p>Tell us what you’re building. We’ll help you find the right materials to get there.</p><div className="direct-contact"><span>READY TO TALK?</span><a href={`tel:${company.phone.replaceAll(' ','')}`}>{company.phone}</a><a href={`mailto:${company.email}`}>{company.email}</a></div></div>
        <form className="quote-form" onSubmit={submitQuote}>
          <div className="form-heading"><span>QUOTE REQUEST</span><span>ALL FIELDS MARKED * ARE REQUIRED</span></div>
          <div className="form-grid"><label>FULL NAME *<input name="name" placeholder="Your name" required autoComplete="name"/></label><label>PHONE NUMBER *<input name="phone" placeholder="+254" required type="tel" autoComplete="tel"/></label><label>EMAIL ADDRESS *<input name="email" placeholder="you@company.com" required type="email" autoComplete="email"/></label><label>COMPANY NAME<input name="company" placeholder="Company (optional)" autoComplete="organization"/></label><label className="wide">MATERIALS REQUIRED *<input name="materials" placeholder="e.g. cement, reinforcement steel" required/></label><label>ESTIMATED QUANTITY<input name="quantity" placeholder="Quantity / unit"/></label><label>DELIVERY LOCATION *<input name="location" placeholder="Town or project site" required autoComplete="address-level2"/></label><label className="wide">ADDITIONAL REQUIREMENTS<textarea name="requirements" placeholder="Tell us a little more about your project" rows={3}/></label></div>
          <div className="form-submit"><button type="submit" className="button button-orange" disabled={sending}>{sending ? 'PREPARING…' : 'REQUEST MY QUOTE'} <ArrowUpRight size={16}/></button><a className="whatsapp-link" href={`https://wa.me/${company.whatsapp}`} target="_blank" rel="noreferrer">CHAT ON WHATSAPP <ArrowUpRight size={15}/></a></div>
          {message && <p className="form-feedback" role="status">{message}</p>}
        </form><div className="quote-mark">I<span>.</span></div>
      </section>

      <footer className="footer"><div className="footer-main"><div className="footer-brand"><a href="#home" className="logo-link footer-logo" aria-label="IJENGE home"><img src="/ijenge-logo.png" alt="IJENGE — Build Better Together" /></a><p>Materials for what comes next.<br/>Build better together.</p><a className="footer-address" href="https://maps.google.com/?q=Nairobi+Kenya" target="_blank" rel="noreferrer">{company.address}<ArrowUpRight size={13}/></a></div><div className="footer-column"><span>EXPLORE</span><a href="#about">About us</a><a href="#products">Products</a><a href="#industries">Industries</a><a href="#contact">Request a quote</a></div><div className="footer-column"><span>PRODUCTS</span>{categories.map((category)=><a href={`/products/${category.slug}`} key={category.slug}>{category.name}</a>)}</div><div className="footer-column"><span>GET IN TOUCH</span><a href={`tel:${company.phone.replaceAll(' ','')}`}>{company.phone}</a><a href={`mailto:${company.email}`}>{company.email}</a><a href={`https://wa.me/${company.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight size={12}/></a></div><a href="#home" className="back-top">BACK TO TOP <ArrowUpRight size={15}/></a></div><div className="footer-bottom"><span>© {new Date().getFullYear()} {company.name} MATERIALS. ALL RIGHTS RESERVED.</span><a href={`mailto:${company.email}?subject=Privacy%20policy%20request`}>PRIVACY POLICY</a><span>BUILT FOR WHAT’S NEXT<span className="orange">.</span></span></div></footer>
    </div>
  </main>;
}
