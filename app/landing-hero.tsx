import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Layers, Menu, Phone, Search, X } from 'lucide-react';
import { productsFor, type Site } from './site';
import { LandingClock } from './landing-clock';
import styles from './landing-hero.module.css';

function MaterialSearch({ site }: { site: Site }) {
  const ranges = site.categories.map(category => ({
    ...category,
    keywords: [
      category.name,
      category.description,
      ...productsFor(category, site.products).map(product => product.name + ' ' + product.note),
    ].join(' ').toLowerCase(),
  }));
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = ranges.filter(range => terms.every(term => range.keywords.includes(term)));

  return (
    <>
      <button type="button" className={styles.search} aria-label="Search materials" aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}>
        <span>Search</span> <Search aria-hidden="true" size={16} />
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-label="Search materials"
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        onClose={() => setQuery('')}>
        <div className={styles.searchField}>
          <Search aria-hidden="true" size={18} />
          <input type="search" aria-label="Material or product name" placeholder="Search materials"
            value={query} onChange={event => setQuery(event.target.value)} />
          <button type="button" aria-label="Close search" onClick={() => dialog.current?.close()}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className={styles.results}>
          <p role="status">{matches.length ? `${matches.length} matching product range${matches.length === 1 ? '' : 's'}` : 'No matches. Try paint, gypsum or roofing.'}</p>
          {matches.map(range => (
            <a href={`/products/${range.slug}`} key={range.slug}>
              {range.name} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          ))}
        </div>
      </dialog>
    </>
  );
}

const sections = [
  ['home', 'Home'],
  ['about', 'About us'],
  ['products', 'Products'],
  ['industries', 'Industries'],
  ['contact', 'Contact'],
];

export function LandingHeader({ ready, site }: { ready: boolean; site: Site }) {
  const menu = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    function closeOutside(event: Event) {
      if (!menu.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [menuOpen]);

  return (
    <header className={styles.header}>
      <a href="#home" aria-label="IJENGE home" className={styles.brand}>
        <img src="/ijenge-logo.png" alt="IJENGE" />
      </a>
      <nav aria-label="Primary" className={styles.nav}>
        <a href="#products">Products</a>
        <a href="#industries">Industries</a>
        <a href="#about">About us</a>
        <a href="#contact">Contact</a>
      </nav>
      <div className={`hero-top ${styles.tools}`}>
        <MaterialSearch site={site} />
        <LandingClock />
      </div>
      <div className="mobile-header" ref={menu} onKeyDown={event => {
        if (event.key === 'Escape' && menuOpen) {
          setMenuOpen(false);
          menu.current?.querySelector('button')?.focus();
        }
      }}>
        <button
          className="menu-toggle"
          disabled={!ready}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <nav
          aria-label="Primary"
          id="mobile-nav"
          inert={!menuOpen}
          className={menuOpen ? 'mobile-nav open' : 'mobile-nav'}
        >
          {sections.map(([href, label]) => (
            <a key={href} onClick={() => setMenuOpen(false)} href={`#${href}`}>
              {label}
              <ArrowUpRight aria-hidden="true" size={16} />
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function LandingHero({ site }: { site: Site }) {
  const { home } = site;
  const range = (slug: string) => site.categories.some(item => item.slug === slug) ? '/products/' + slug : '/products';
  return (
    <section className={styles.hero}>
      <div className={styles.stage}>
        <img className={styles.portrait} src={home.portrait} fetchPriority="high"
          alt={home.portraitAlt} />
        <img className={styles.stone} src="/landing/basalt.webp" alt="" />
        <a href="#about" className={styles.about}>
          <Layers size={30} strokeWidth={2.2} aria-hidden="true" />
          Build better<br />together
          <span>About IJENGE</span>
        </a>
        <div className={styles.intro}>
          <h1>{home.headline}</h1>
          <div className={styles.actions}>
            <a className={styles.catalog} href="/products">
              Open catalog <ArrowUpRight size={17} aria-hidden="true" />
            </a>
            <a className={styles.bookCall} href="/book-a-call">
              Book a call <Phone size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className={styles.callout}>
          <h2>{home.heading}</h2>
          <p>{home.summary}</p>
          <a href="#contact">Request a quote <ArrowDownRight size={15} aria-hidden="true" /></a>
        </div>

        <a className={styles.brush} href={range('paint-brushes')}>
          <img src="/landing/paint-brush.webp" alt="" />
          <span>Paint<br />brushes</span>
          <ArrowUpRight aria-hidden="true" size={26} />
        </a>
        <a className={styles.steel} href={range('metal-studs-channels')} aria-label="Metal studs and channels">
          <img src="/landing/steel.webp" alt="" />
          <span>Metal<br />studs</span>
          <ArrowUpRight aria-hidden="true" size={26} />
        </a>
        <a className={styles.finish} href={range('textured-exterior-finishes')}>
          <span>Textured<br /><span className={styles.exterior}>exterior<br /></span>finishes</span>
          <span><span className={styles.rangeLabel}>View range</span> <ArrowUpRight size={30} strokeWidth={1.5} aria-hidden="true" /></span>
          <img src="/landing/plaster-texture.webp" alt="" />
        </a>
      </div>
    </section>
  );
}
