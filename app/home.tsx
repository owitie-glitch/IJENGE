'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, X } from 'lucide-react';
import type { Site } from './site';
import { HomeProducts } from './products/home-products';
import { RequestDraft } from './request-draft';
import { FormField, validateRequest } from './form-field';
import { LandingHeader, LandingHero } from './landing-hero';

export default function Home({ site, online = false }: { site: Site; online?: boolean }) {
  const { categories, company, home } = site;
  const { photos, projects, benefits } = home;
  const projectTrigger = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  const [quoteLink, setQuoteLink] = useState('');
  const [materials, setMaterials] = useState('');
  const [activeProject, setActiveProject] = useState<string | null>(null);

  useEffect(() => {
    const selectedProduct = new URLSearchParams(window.location.search).get('material');
    if (selectedProduct) setMaterials(selectedProduct);
    setReady(true);
  }, []);

  const selectedProject = projects.find((project) => project.no === activeProject);
  const projectDetails = useRef<HTMLElement>(null);

  useEffect(() => {
    if (activeProject) {
      projectDetails.current?.focus({ preventScroll: true });
      projectDetails.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeProject]);

  function closeProject() {
    setActiveProject(null);
    projectTrigger.current?.focus();
  }

  function prepareQuote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateRequest(event.currentTarget)) return;
    const data = new FormData(event.currentTarget);
    const fields = [
      ['name', 'Name'],
      ['phone', 'Phone'],
      ['email', 'Email'],
      ['company', 'Company'],
      ['materials', 'Materials'],
      ['quantity', 'Quantity'],
      ['location', 'Delivery location'],
      ['requirements', 'Additional requirements'],
    ];
    const lines = ['Hello IJENGE, I’d like to request a quote.'];
    for (const [field, label] of fields) {
      const value = String(data.get(field) ?? '').trim();
      if (value) lines.push(`${label}: ${value}`);
    }
    setQuoteLink(`https://wa.me/${company.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`);
  }

  return (
    <div id="home">
      <LandingHeader ready={ready} site={site} />
      <div className="page-content">
        <main id="main-content" tabIndex={-1}>
          <LandingHero site={site} />

          <section className="about section-light" id="about">
            <div className="about-kicker">
              <span>01 / WHO WE ARE</span>
              <span>DEPENDABLE BY DESIGN</span>
            </div>
            <div className="about-copy">
              <h2>
                MORE THAN
                <br />
                JUST <span>BUILDING</span>
                <br />
                <span>MATERIALS.</span>
              </h2>
              <p>
                {home.about}
              </p>
              <a className="button button-dark" href="#contact">
                TALK TO OUR TEAM <ArrowUpRight aria-hidden="true" size={16} />
              </a>
            </div>
            <div className="about-image">
              <img src={photos.worker} alt="A builder checking dimensions on a floor plan" />
              <span className="image-caption">FROM PLAN TO FINISH</span>
              <span className="image-cross">+</span>
            </div>
            <div className="about-panel">
              <span className="panel-label">WHAT YOU CAN EXPECT</span>
              <h3>
                GOOD SUPPLY
                <br />
                BUILDS TRUST.
              </h3>
              <div className="expect-list">
                {[
                  'Materials in one place',
                  'Quantity guidance',
                  'Brands builders know',
                  'WhatsApp ordering',
                ].map((item, i) => (
                  <div key={item}>
                    <span>0{i + 1}</span>
                    {item}
                  </div>
                ))}
              </div>
              <span className="panel-foot">YOUR PROJECT. OUR COMMITMENT.</span>
            </div>
          </section>

          <HomeProducts site={site} onQuote={productName => {
            setMaterials(productName);
            setQuoteLink('');
          }} />

          <section className="strength section-light">
            <div className="strength-head">
              <span className="eyebrow dark-eyebrow">
                <i /> 03 / THE IJENGE STANDARD
              </span>
              <h2>
                STRENGTH IN
                <br />
                <span>EVERY SUPPLY.</span>
              </h2>
              <p>
                {home.services}
              </p>
            </div>
            <div className="strength-photo">
              <img
                src={photos.site}
                alt="Concrete construction site with structural formwork"
                loading="lazy"
              />
              <span>SUPPLY THAT KEEPS PACE</span>
            </div>
            <div className="benefit-list">
              {benefits.map((benefit, i) => (
                <div key={benefit}>
                  <span>0{i + 1}</span>
                  <p>{benefit}</p>
                </div>
              ))}
            </div>
          </section>

          <section
            className="industries section-dark"
            id="industries"
            onKeyDown={(event) => {
              if (activeProject && event.key === 'Escape') closeProject();
            }}
          >
            <div className="industry-head">
              <span className="eyebrow">
                <i /> 04 / WHERE WE WORK
              </span>
              <h2>
                FROM THE
                <br />
                <span>GROUND UP.</span>
              </h2>
              <p>
                Every project starts somewhere. Wherever you’re building, we’re ready to help move it forward.
              </p>
            </div>
            <div className="project-grid">
              {projects.map((project) => (
                <article
                  className={`project${activeProject === project.no ? ' is-active' : ''}`}
                  key={project.no}
                >
                  <img src={project.image} alt="" loading="lazy" />
                  <div className="project-overlay" />
                  <button
                    type="button"
                    className="project-trigger"
                    disabled={!ready}
                    aria-expanded={activeProject === project.no}
                    aria-controls={activeProject === project.no ? 'application-detail-panel' : undefined}
                    onClick={(event) => {
                      projectTrigger.current = event.currentTarget;
                      setActiveProject(activeProject === project.no ? null : project.no);
                    }}
                  >
                    <span aria-hidden="true" className="project-no">
                      {project.no} / APPLICATION
                    </span>
                    <span className="project-copy">
                      <span className="project-title">{project.name}</span>
                      <span className="project-summary">{project.text}</span>
                    </span>
                    <span className="project-arrow">
                      <ArrowUpRight aria-hidden="true" size={20} />
                    </span>
                  </button>
                </article>
              ))}
            </div>
            {selectedProject && (
              <section
                ref={projectDetails}
                className="application-detail-panel"
                id="application-detail-panel"
                tabIndex={-1}
                aria-labelledby="project-heading"
                aria-describedby="project-details"
              >
                <div>
                  <span className="eyebrow">
                    <i /> APPLICATION / {activeProject}
                  </span>
                  <h3 id="project-heading">{selectedProject.name} MATERIALS</h3>
                </div>
                <p id="project-details">{selectedProject.details}</p>
                <a href="#contact" onClick={() => setActiveProject(null)}>
                  DISCUSS YOUR PROJECT <ArrowRight aria-hidden="true" size={15} />
                </a>
                <button type="button" aria-label="Close application details" onClick={closeProject}>
                  <X aria-hidden="true" size={17} />
                </button>
              </section>
            )}
            <div className="industry-footer">
              <span>ONE TRUSTED SOURCE.</span>
              <span>SPACE TO BUILD WHAT’S NEXT.</span>
            </div>
          </section>

          <section className="quote-section" id="contact" tabIndex={-1}>
            <div className="quote-image" style={{ backgroundImage: `url(${photos.finishing})` }} />
            <div className="quote-orange" />
            <div className="quote-heading">
              <span className="eyebrow">
                <i /> 05 / START A CONVERSATION
              </span>
              <h2>
                LET’S BUILD
                <br />
                SOMETHING
                <br />
                <span>STRONGER.</span>
              </h2>
              <p>
                Send your materials list or describe the job. We’ll check stock, help with quantities and
                reply with a quote.
              </p>
              <div className="direct-contact">
                <span>READY TO TALK?</span>
                <a href={`tel:${company.phone.replaceAll(' ', '')}`}>{company.phone}</a>
                <a href={`mailto:${company.email}`}>{company.email}</a>
              </div>
            </div>
            <form
              noValidate
              className="quote-form"
              aria-label="Request a quote"
              inert={!ready}
              onSubmit={prepareQuote}
              onChange={() => setQuoteLink('')}
            >
              <div className="form-heading">
                <span>QUOTE REQUEST</span>
                <span>* Required fields</span>
              </div>
              <div className="form-grid">
                <FormField
                  name="name"
                  label="Full name"
                  placeholder="Your name"
                  required
                  autoComplete="name"
                />
                <FormField
                  name="phone"
                  label="Phone number"
                  placeholder="+254 7xx xxx xxx"
                  required
                  type="tel"
                  autoComplete="tel"
                />
                <FormField
                  name="email"
                  label="Email address"
                  placeholder="you@company.com"
                  required
                  type="email"
                  autoComplete="email"
                />
                <FormField
                  name="company"
                  label="Company name"
                  placeholder="Company (optional)"
                  autoComplete="organization"
                />
                <FormField
                  name="materials"
                  label="Materials required"
                  wide
                  value={materials}
                  onChange={(event) => setMaterials(event.target.value)}
                  placeholder="e.g. Hada boards, paint brushes"
                  required
                />
                <FormField name="quantity" label="Estimated quantity" placeholder="Quantity / unit" />
                <FormField
                  name="location"
                  label="Delivery location"
                  placeholder="Town or project site"
                  required
                  autoComplete="address-level2"
                />
                <label className="wide">
                  Additional requirements
                  <textarea name="requirements" placeholder="Tell us more about your project" rows={3} />
                </label>
              </div>
              {quoteLink ? (
                <RequestDraft online={online} kind="quote" href={quoteLink} />
              ) : (
                <div className="form-submit">
                  <button type="submit" disabled={!ready} className="button button-orange">
                    PREPARE QUOTE REQUEST <ArrowRight aria-hidden="true" size={16} />
                  </button>
                  <a
                    className="whatsapp-link"
                    href={`https://wa.me/${company.whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    CHAT ON WHATSAPP <ArrowUpRight aria-hidden="true" size={15} />
                  </a>
                </div>
              )}
            </form>
          </section>
        </main>
        <footer className="footer">
          <div className="footer-main">
            <div className="footer-brand">
              <a href="#home" className="logo-link footer-logo" aria-label="IJENGE home">
                <img src="/ijenge-logo.png" alt="IJENGE — Build Better Together" />
              </a>
              <p>
                {company.description}
                <br />
                Build better together.
              </p>
              <span className="footer-address">{company.locationNote}</span>
            </div>
            <div className="footer-column">
              <span>EXPLORE</span>
              <a href="#about">About us</a>
              <a href="/products">Products</a>
              <a href="#industries">Industries</a>
              <a href="#contact">Request a quote</a>
            </div>
            <div className="footer-column">
              <span>PRODUCTS</span>
              {categories.map((category) => (
                <a href={`/products/${category.slug}`} key={category.slug}>
                  {category.name}
                </a>
              ))}
            </div>
            <div className="footer-column">
              <span>GET IN TOUCH</span>
              <a href={`tel:${company.phone.replaceAll(' ', '')}`}>{company.phone}</a>
              <a href={`mailto:${company.email}`}>{company.email}</a>
              <a href={`https://wa.me/${company.whatsapp}`} target="_blank" rel="noreferrer">
                WhatsApp <ArrowUpRight aria-hidden="true" size={12} />
              </a>
            </div>
            <a href="#home" className="back-top">
              BACK TO TOP <ArrowUpRight aria-hidden="true" size={15} />
            </a>
          </div>
          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} {company.name} MATERIALS. ALL RIGHTS RESERVED.
            </span>
            <a href={`mailto:${company.email}?subject=Privacy%20policy%20request`}>REQUEST PRIVACY POLICY</a>
            <span>
              BUILT FOR WHAT’S NEXT<span className="orange">.</span>
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
