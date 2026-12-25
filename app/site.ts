import { products, categories, type CatalogProduct, type ProductCategory } from './catalog';
import { company } from './company';

const photos = {
  finishing: '/landing/finishing-materials.webp',
  worker: '/landing/photo-1503387762-592deb58ef4e.webp',
  site: '/landing/photo-1541888946425-d81bb19240f5.webp',
};

const benefits = [
  'Finishing materials in one place',
  'Help estimating material quantities',
  'Hada gypsum boards',
  'Studs and channels for framing',
  'PU and fibre cornices',
  'Paint, brushes, wall filler and turf',
];
const projects = [
  {
    no: '01',
    name: 'Residential',
    text: 'From a first foundation to an entire neighbourhood.',
    details:
      'For new builds and renovations, ask about paint, wall filler, Hada gypsum boards, framing, cornices, brushes and turf grass.',
    image: '/landing/photo-1600607687939-ce8a6c25118c.webp',
  },
  {
    no: '02',
    name: 'Commercial',
    text: 'Materials for places where business moves forward.',
    details:
      'For offices, shops and shared spaces, explore gypsum boards, studs and channels, cornices, paints and brushes. Share your quantities to get a tailored quote.',
    image: '/landing/photo-1486406146926-c627a92ad1ab.webp',
  },
  {
    no: '03',
    name: 'Infrastructure',
    text: 'The connections that keep communities moving.',
    details:
      'Tell us the project scope or send a bill of quantities. We can check relevant listed materials such as water pumps, roofing sheets and finishing supplies.',
    image: '/landing/photo-1519501025264-65ba15a82390.webp',
  },
  {
    no: '04',
    name: 'Industrial',
    text: 'Strength and scale for demanding environments.',
    details:
      'For industrial buildings, ask about roofing sheets, water pumps, paints and gypsum finishing. Our team can confirm current specifications and availability.',
    image: photos.site,
  },
];

export const initialSite = {
  products,
  categories,
  company: { ...company },
  home: {
    headline: 'Built\nfor\nreal\nwork',
    heading: 'Building &\nfinishing\nmaterials',
    summary: 'Paint, gypsum boards and steel framing for your next project.',
    portrait: '/landing/craftsman.webp',
    portraitAlt: 'Construction professional wearing an orange hard hat',
    about:
      'Get paint, ceilings, wall finishes and turf grass from one supplier. Share your room sizes or project list and we’ll help estimate the materials you need.',
    services:
      'From Hada boards and framing to paint, cornices and turf, order your finishing materials in one place. Share your room sizes or project list and we can help estimate quantities.',
    benefits,
    projects,
    photos,
  },
};

export type Site = typeof initialSite;
export type Catalog = Pick<Site, 'products' | 'categories' | 'company'>;
export type Role = 'owner' | 'editor' | 'sales';
export type Member = { id: string; email: string; role: Role };
export type Invitation = { id: string; email: string; expires_at: string };
export type Revision = { revision: number; live: Site; draft: Site | null };
export type Enquiry = {
  id: string;
  created_at: string;
  kind: 'quote' | 'call';
  fields: Record<string, string>;
  status: 'New' | 'In progress' | 'Closed';
};
export type Metric = { day: string; item: string; views: number };
export type Dashboard = {
  user: Member;
  local: boolean;
  content: Revision | null;
  inbox: Enquiry[];
  metrics: Metric[];
  members: Member[];
  invitations: Invitation[];
};

export function priceLabel(product: CatalogProduct) {
  return product.price == null ? 'on request' : 'KES ' + product.price.toLocaleString('en-KE');
}

export function productsFor(category: ProductCategory, items: CatalogProduct[]) {
  return category.productSlugs
    .map((slug) => items.find((item) => item.slug === slug))
    .filter((item): item is CatalogProduct => Boolean(item));
}
