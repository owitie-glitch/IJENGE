'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Menu, MoveUpRight, X } from 'lucide-react';
import { categories } from './catalog';
import { ProductActions } from './catalog-ui';
import { company } from './company';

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


const benefits = ['Finishing materials in one place', 'Help estimating material quantities', 'Hada gypsum boards', 'Studs and channels for framing', 'PU and fibre cornices', 'Paint, brushes, wall filler and turf'];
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
  { no: '01', name: 'Residential', text: 'From a first foundation to an entire neighbourhood.', details: 'For new builds and renovations, ask about paint, wall filler, Hada gypsum boards, framing, cornices, brushes and turf grass.', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1300&q=85' },
  { no: '02', name: 'Commercial', text: 'Materials for places where business moves forward.', details: 'For offices, shops and shared spaces, explore gypsum boards, studs and channels, cornices, paints and brushes. Share your quantities to get a tailored quote.', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1300&q=85' },
  { no: '03', name: 'Infrastructure', text: 'The connections that keep communities moving.', details: 'Tell us the project scope or send a bill of quantities. We can check relevant listed materials such as water pumps, roofing sheets and finishing supplies.', image: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1300&q=85' },
  { no: '04', name: 'Industrial', text: 'Strength and scale for demanding environments.', details: 'For industrial buildings, ask about roofing sheets, water pumps, paints and gypsum finishing. Our team can confirm current specifications and availability.', image: photos.site },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [materials, setMaterials] = useState('');
  const [activeProject, setActiveProject] = useState<string | null>(null);

  useEffect(() => {
    const selectedProduct = new URLSearchParams(window.location.search).get('material');
    if (selectedProduct) setMaterials(selectedProduct);
  }, []);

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
        <div className="hero-copy"><p className="eyebrow"><i/> MATERIALS. MOVING PROJECTS.</p><h1>BUILDING<br/>STRONGER<br/><span>FOUNDATIONS</span><br/><em>FOR TOMORROW.</em></h1><div className="hero-bottom"><p>Building and finishing materials for ceilings, walls, paint and outdoor turf. Bring us your list and we’ll help you plan the quantities.</p><div className="hero-actions"><a className="button button-orange" href="/products">EXPLORE PRODUCTS <ArrowUpRight size={16}/></a><a className="button button-text" href="#contact">REQUEST A QUOTE <ArrowRight size={16}/></a></div></div></div>
        <div className="hero-index"><span>01</span><b> / </b>06</div><div className="hero-vertical">BUILT ON BETTER SUPPLY</div>
        <div className="hero-corner"><span>SUPPLYING AMBITION<br/>ONE PROJECT AT A TIME</span><ArrowDownRight size={19}/></div>
      </section>

      <section className="about section-light" id="about">
        <div className="about-kicker"><span>01 / WHO WE ARE</span><span>DEPENDABLE BY DESIGN</span></div>
        <div className="about-copy"><h2>MORE THAN<br/>JUST <span>BUILDING</span><br/><span>MATERIALS.</span></h2><p>Get paint, ceilings, wall finishes and turf grass from one supplier. Share your room sizes or project list and we’ll help estimate the materials you need.</p><a className="button button-dark" href="#contact">GET TO KNOW US <ArrowUpRight size={16}/></a></div>
        <div className="about-image"><img src={photos.worker} alt="Construction professional overseeing a project"/><span className="image-caption">THE PEOPLE BEHIND THE PROGRESS&nbsp; / &nbsp;NAIROBI</span><span className="image-cross">+</span></div>
        <div className="about-panel"><span className="panel-label">WHAT YOU CAN EXPECT</span><h3>GOOD SUPPLY<br/>BUILDS TRUST.</h3><div className="expect-list">{['Materials in one place','Quantity guidance','Brands builders know','WhatsApp ordering'].map((item,i)=><div key={item}><span>0{i+1}</span>{item}<ArrowUpRight size={15}/></div>)}</div><span className="panel-foot">YOUR PROJECT. OUR COMMITMENT.</span></div>
        <div className="about-number">S<span>/</span>01</div>
      </section>

      <section className="products section-dark" id="products">
        <div className="section-head"><div><span className="eyebrow"><i/> 02 / PAINTS & FINISHES</span><h2>A BETTER FINISH<br/><span>STARTS HERE.</span></h2></div><div className="section-intro"><p>Explore our Lush Coat range, from wall preparation and everyday emulsion to specialist protective finishes.</p><a className="text-link" href="/products">VIEW ALL PRODUCT CATEGORIES <ArrowRight size={17}/></a></div></div>
        <div className="category-grid">{homepageProducts.map((item)=><article className={`category ${item.shape}`} key={item.id}><a className="category-main" href={`/products/${item.category}`} aria-label={`Browse ${item.name}`}><div className="category-image"><Image src={item.image} alt={`${item.name} by Lush Coat`} fill sizes="(max-width: 700px) 46vw, (max-width: 1050px) 28vw, 20vw"/><span className="category-no">{item.id} / 08</span><span className="circle-arrow"><ArrowUpRight size={20}/></span></div><div className="category-copy"><h3>{item.name}</h3><span>{item.note}</span></div></a><ProductActions productName={item.name}/></article>)}</div>
        <div className="products-foot"><span>LUSH COAT PAINTS & FINISHES.</span><span>WALL PREP TO FINAL COAT.</span></div>
      </section>

      <section className="strength section-light">
        <div className="strength-head"><span className="eyebrow dark-eyebrow"><i/> 03 / THE IJENGE STANDARD</span><h2>STRENGTH IN<br/><span>EVERY SUPPLY.</span></h2><p>From Hada boards and framing to paint, cornices and turf, order your finishing materials in one place. Share your room sizes and we can help estimate quantities.</p></div>
        <div className="strength-photo"><img src={photos.site} alt="Concrete construction site with structural formwork" loading="lazy"/><span>SUPPLY THAT KEEPS PACE&nbsp; / &nbsp;02—06</span></div>
        <div className="benefit-list">{benefits.map((benefit,i)=><div key={benefit}><span>0{i+1}</span><p>{benefit}</p><ArrowUpRight size={17}/></div>)}</div>
        <div className="strength-stamp">BUILT<br/><span>ON</span><br/>TRUST<span className="stamp-dot">.</span></div>
      </section>

      <section className="industries section-dark" id="industries">
        <div className="industry-head"><span className="eyebrow"><i/> 04 / WHERE WE WORK</span><h2>FROM THE<br/><span>GROUND UP.</span></h2><p>Every project starts somewhere. Wherever you’re building, we’re ready to help move it forward.</p></div>
        <div className="project-grid">{projects.map(project=><article className={`project${activeProject===project.no?' is-active':''}`} key={project.no}><img src={project.image} alt={`${project.name} construction and built environment`} loading="lazy"/><div className="project-overlay"/><button type="button" className="project-trigger" aria-expanded={activeProject===project.no} aria-controls={activeProject===project.no?'application-detail-panel':undefined} aria-label={`${activeProject===project.no?'Hide':'Show'} ${project.name} materials details`} onClick={()=>setActiveProject(activeProject===project.no?null:project.no)}><span className="project-no">{project.no} / APPLICATION</span><span className="project-copy"><span className="project-title">{project.name}</span><span className="project-summary">{project.text}</span></span><span className="project-arrow"><ArrowUpRight size={20}/></span></button></article>)}</div>
        {activeProject && <section className="application-detail-panel" id="application-detail-panel" aria-live="polite"><div><span className="eyebrow"><i/> APPLICATION / {activeProject}</span><h3>{projects.find(project=>project.no===activeProject)?.name} MATERIALS</h3></div><p>{projects.find(project=>project.no===activeProject)?.details}</p><a href="#contact" onClick={()=>setActiveProject(null)}>DISCUSS YOUR PROJECT <ArrowRight size={15}/></a><button type="button" aria-label="Close application details" onClick={()=>setActiveProject(null)}><X size={17}/></button></section>}
        <div className="industry-footer"><span>ONE TRUSTED SOURCE.</span><span>SPACE TO BUILD WHAT’S NEXT.</span></div>
      </section>

      <section className="quote-section" id="contact"><div className="quote-image" style={{backgroundImage:`url(${photos.hero})`}}/><div className="quote-orange"/><div className="quote-heading"><span className="eyebrow"><i/> 05 / START A CONVERSATION</span><h2>LET’S BUILD<br/>SOMETHING<br/><span>STRONGER.</span></h2><p>Send your materials list or describe the job. We’ll check stock, help with quantities and reply with a quote.</p><div className="direct-contact"><span>READY TO TALK?</span><a href={`tel:${company.phone.replaceAll(' ','')}`}>{company.phone}</a><a href={`mailto:${company.email}`}>{company.email}</a></div></div>
        <form className="quote-form" onSubmit={submitQuote}>
          <div className="form-heading"><span>QUOTE REQUEST</span><span>ALL FIELDS MARKED * ARE REQUIRED</span></div>
          <div className="form-grid"><label>FULL NAME *<input name="name" placeholder="Your name" required autoComplete="name"/></label><label>PHONE NUMBER *<input name="phone" placeholder="+254" required type="tel" autoComplete="tel"/></label><label>EMAIL ADDRESS *<input name="email" placeholder="you@company.com" required type="email" autoComplete="email"/></label><label>COMPANY NAME<input name="company" placeholder="Company (optional)" autoComplete="organization"/></label><label className="wide">MATERIALS REQUIRED *<input name="materials" value={materials} onChange={(event) => setMaterials(event.target.value)} placeholder="e.g. Hada boards, paint brushes" required/></label><label>ESTIMATED QUANTITY<input name="quantity" placeholder="Quantity / unit"/></label><label>DELIVERY LOCATION *<input name="location" placeholder="Town or project site" required autoComplete="address-level2"/></label><label className="wide">ADDITIONAL REQUIREMENTS<textarea name="requirements" placeholder="Tell us a little more about your project" rows={3}/></label></div>
          <div className="form-submit"><button type="submit" className="button button-orange" disabled={sending}>{sending ? 'PREPARING…' : 'REQUEST MY QUOTE'} <ArrowUpRight size={16}/></button><a className="whatsapp-link" href={`https://wa.me/${company.whatsapp}`} target="_blank" rel="noreferrer">CHAT ON WHATSAPP <ArrowUpRight size={15}/></a></div>
          {message && <p className="form-feedback" role="status">{message}</p>}
        </form><div className="quote-mark">I<span>.</span></div>
      </section>

      <footer className="footer"><div className="footer-main"><div className="footer-brand"><a href="#home" className="logo-link footer-logo" aria-label="IJENGE home"><img src="/ijenge-logo.png" alt="IJENGE — Build Better Together" /></a><p>{company.description}<br/>Build better together.</p><span className="footer-address">{company.locationNote}</span></div><div className="footer-column"><span>EXPLORE</span><a href="#about">About us</a><a href="/products">Products</a><a href="#industries">Industries</a><a href="#contact">Request a quote</a></div><div className="footer-column"><span>PRODUCTS</span>{categories.map((category)=><a href={`/products/${category.slug}`} key={category.slug}>{category.name}</a>)}</div><div className="footer-column"><span>GET IN TOUCH</span><a href={`tel:${company.phone.replaceAll(' ','')}`}>{company.phone}</a><a href={`mailto:${company.email}`}>{company.email}</a><a href={`https://wa.me/${company.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight size={12}/></a></div><a href="#home" className="back-top">BACK TO TOP <ArrowUpRight size={15}/></a></div><div className="footer-bottom"><span>© {new Date().getFullYear()} {company.name} MATERIALS. ALL RIGHTS RESERVED.</span><a href={`mailto:${company.email}?subject=Privacy%20policy%20request`}>PRIVACY POLICY</a><span>BUILT FOR WHAT’S NEXT<span className="orange">.</span></span></div></footer>
    </div>
  </main>;
}
