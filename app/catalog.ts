export type CatalogProduct = {
  slug: string;
  name: string;
  note: string;
  image: string;
  description: string;
};

export type ProductCategory = {
  slug: string;
  name: string;
  description: string;
  image: string;
  productSlugs: string[];
  gallery?: { image: string; alt: string }[];
};

const repronImage = (number: number) => `/images/Repron%20Services%20${String(number).padStart(2, '0')}.jpg`;

export const products: CatalogProduct[] = [
  {
    slug: 'skimful-wall-skim-filler',
    name: 'Skimful Wall Skim Filler',
    note: 'Wall skim filler · 25 kg',
    image: '/products/skimful-wall-skim-filler.png',
    description: 'Cement-based wall skim filler. The product bag lists interior and exterior use, easy sanding and a smooth finish.',
  },
  {
    slug: 'brilliant-white-enamel',
    name: 'Brilliant White Enamel',
    note: 'Super gloss enamel · 4 L',
    image: '/products/brilliant-white-enamel.png',
    description: 'Lush Coat Super Gloss Enamel in Brilliant White, shown in a 4 litre can for interior and exterior use.',
  },
  {
    slug: 'covermaxx-emulsion',
    name: 'Covermaxx Emulsion',
    note: 'Trade emulsion · 4 L',
    image: '/products/covermaxx-emulsion.png',
    description: 'Covermaxx multipurpose trade emulsion. The product label describes high opacity and use on walls and ceilings.',
  },
  {
    slug: 'economy-plus-emulsion',
    name: 'Economy Plus Emulsion',
    note: 'Emulsion · 4 L',
    image: '/products/economy-plus-emulsion.png',
    description: 'Lush Coat Economy Plus Emulsion in a 4 litre container.',
  },
  {
    slug: 'vinyl-silk',
    name: 'Vinyl Silk',
    note: 'Washable sheen finish · 20 L',
    image: '/products/vinyl-silk-20l.png',
    description: 'Lush Coat Vinyl Silk, shown in a 20 litre container. The label describes a washable sheen finish for interior walls and ceilings.',
  },
  {
    slug: 'epoxy-hardener',
    name: 'Epoxy & Hardener',
    note: '2 pack epoxy · 1 L net',
    image: '/products/epoxy-hardener.png',
    description: 'Lush Coat two-pack epoxy with hardener, shown as a studio set.',
  },
  {
    slug: 'fast-dry-autopaint',
    name: 'Fast Dry Autopaint',
    note: 'Automotive finish · 4 L',
    image: '/products/fast-dry-autopaint.png',
    description: 'Lush Coat Fast Dry Autopaint in a 4 litre can.',
  },
  {
    slug: 'ruf-n-rock',
    name: 'Ruf N Rock',
    note: 'Textured exterior · 30 kg',
    image: '/products/ruf-n-rock-textured-exterior.png',
    description: 'Lush Coat Ruf N Rock textured exterior finish, shown in a 30 kilogram container.',
  },
  {
    slug: 'surface-water-pump',
    name: 'Surface Water Pump',
    note: 'Water pump · confirm model',
    image: repronImage(1),
    description: 'Electric surface water pump shown in the supplied product photos. Contact us to confirm model, specifications and availability.',
  },
  {
    slug: 'roofing-sheets',
    name: 'Roofing Sheets',
    note: 'Roofing · profiles and colours vary',
    image: repronImage(13),
    description: 'Roofing sheets pictured in several profiles and finishes. Ask us to confirm the available profile, colour, length and current price.',
  },
  {
    slug: 'gypsum-boards',
    name: 'Hada Gypsum Boards',
    note: 'Hada gypsum board · confirm thickness',
    image: repronImage(53),
    description: 'Hada gypsum boards for ceiling and partition work. Contact us to confirm board specifications and availability.',
  },
  {
    slug: 'metal-studs-channels',
    name: 'Metal Studs & Channels',
    note: 'Ceiling and partition framing',
    image: repronImage(51),
    description: 'Metal framing studs and channels for ceiling and partition work, as pictured in the supplied product photos.',
  },
  {
    slug: 'gyproc-filler',
    name: 'Gyproc Filler',
    note: 'Gyproc filler · confirm pack details',
    image: repronImage(44),
    description: 'Gyproc filler shown in the supplied product photos. Contact us to confirm pack details, availability and current price.',
  },
  {
    slug: 'gypsum-cornices',
    name: 'Gypsum Cornices',
    note: 'Decorative cornices · profiles vary',
    image: repronImage(50),
    description: 'Decorative gypsum cornice profiles pictured in the supplied range. Ask us about available designs and quantities.',
  },
  {
    slug: 'pu-cornices',
    name: 'PU Cornices',
    note: 'Polyurethane cornices · confirm designs',
    image: '/template-products/pu-cornices.jpg',
    description: 'Lightweight decorative PU cornices for a clean, finished join between wall and ceiling. Ask us about designs and availability.',
  },
  {
    slug: 'fibre-cornices',
    name: 'Fibre Cornices',
    note: 'Fibre cornices · confirm designs',
    image: '/template-products/fibre-cornices.jpg',
    description: 'Fibre cornices for a classic decorative finish between wall and ceiling. Ask us about designs and availability.',
  },
  {
    slug: 'paint-brushes',
    name: 'Paint Brushes',
    note: 'Brushes · widths vary',
    image: '/template-products/paint-brushes.jpg',
    description: 'Paint brushes for cutting in and broad coats. Contact us to confirm available widths and quantities.',
  },
  {
    slug: 'artificial-turf',
    name: 'Turf Grass',
    note: 'Artificial turf · confirm availability',
    image: repronImage(26),
    description: 'Artificial turf shown in an installation setting. Contact us to discuss requirements and current availability.',
  },
];

export const categories: ProductCategory[] = [
  {
    slug: 'wall-preparation',
    name: 'Wall Preparation & Fillers',
    description: 'Surface preparation for a smooth wall finish.',
    image: '/products/skimful-wall-skim-filler.png',
    productSlugs: ['skimful-wall-skim-filler'],
  },
  {
    slug: 'interior-emulsions',
    name: 'Interior Emulsions',
    description: 'Emulsion paints for interior walls and ceilings.',
    image: '/products/vinyl-silk-20l.png',
    productSlugs: ['covermaxx-emulsion', 'economy-plus-emulsion', 'vinyl-silk'],
  },
  {
    slug: 'enamel-finishes',
    name: 'Enamel Finishes',
    description: 'Gloss enamel for interior and exterior surfaces.',
    image: '/products/brilliant-white-enamel.png',
    productSlugs: ['brilliant-white-enamel'],
  },
  {
    slug: 'epoxy-coatings',
    name: 'Epoxy Coatings',
    description: 'Two-pack epoxy coating with hardener.',
    image: '/products/epoxy-hardener.png',
    productSlugs: ['epoxy-hardener'],
  },
  {
    slug: 'automotive-paints',
    name: 'Automotive Paints',
    description: 'Fast-drying automotive paint finish.',
    image: '/products/fast-dry-autopaint.png',
    productSlugs: ['fast-dry-autopaint'],
  },
  {
    slug: 'textured-exterior-finishes',
    name: 'Textured Exterior Finishes',
    description: 'Textured finish for exterior surfaces.',
    image: '/products/ruf-n-rock-textured-exterior.png',
    productSlugs: ['ruf-n-rock'],
  },
  {
    slug: 'water-pumps',
    name: 'Water Pumps',
    description: 'Electric surface water pumps for building and site requirements.',
    image: repronImage(1),
    productSlugs: ['surface-water-pump'],
    gallery: [2, 3, 4, 5, 6, 7].map((n) => ({ image: repronImage(n), alt: `Surface water pump, view ${n - 1}` })),
  },
  {
    slug: 'roofing-sheets',
    name: 'Roofing Sheets',
    description: 'Roofing sheets pictured in a variety of profiles and finishes.',
    image: repronImage(13),
    productSlugs: ['roofing-sheets'],
    gallery: [8, 9, 10, 11, 12, 14, 15, 17, 18, 19, 20, 21, 23, 24].map((n) => ({ image: repronImage(n), alt: `Roofing sheet profile and finish, image ${n}` })),
  },
  {
    slug: 'gypsum-boards',
    name: 'Hada Gypsum Boards',
    description: 'Hada boards for ceiling and partition work; confirm board details with us.',
    image: repronImage(53),
    productSlugs: ['gypsum-boards'],
    gallery: [{ image: repronImage(48), alt: 'Gypsum board packs in warehouse stock' }],
  },
  {
    slug: 'metal-studs-channels',
    name: 'Metal Studs & Channels',
    description: 'Metal framing components for ceiling and partition systems.',
    image: repronImage(51),
    productSlugs: ['metal-studs-channels'],
    gallery: [27, 43, 54].map((n) => ({ image: repronImage(n), alt: `Metal studs and channels, product view ${n}` })),
  },
  {
    slug: 'gyproc-filler',
    name: 'Gyproc Filler',
    description: 'Gyproc filler shown in the supplied product photos.',
    image: repronImage(44),
    productSlugs: ['gyproc-filler'],
    gallery: [45].map((n) => ({ image: repronImage(n), alt: 'Gyproc filler product bags' })),
  },
  {
    slug: 'cornices',
    name: 'Cornices',
    description: 'PU, fibre and gypsum cornices for decorative wall and ceiling finishes.',
    image: '/template-products/pu-cornices.jpg',
    productSlugs: ['pu-cornices', 'fibre-cornices', 'gypsum-cornices'],
    gallery: [{ image: '/template-products/fibre-cornices.jpg', alt: 'Fibre cornices' }, { image: repronImage(50), alt: 'Gypsum cornice profiles' }],
  },
  {
    slug: 'paint-brushes',
    name: 'Paint Brushes',
    description: 'Brushes for cutting in and broad paint coats; ask us about available widths.',
    image: '/template-products/paint-brushes.jpg',
    productSlugs: ['paint-brushes'],
  },
  {
    slug: 'artificial-turf',
    name: 'Turf Grass',
    description: 'Artificial turf for lawns, balconies and play areas.',
    image: repronImage(26),
    productSlugs: ['artificial-turf'],
  },
];

export function getCategoryProducts(category: ProductCategory) {
  return category.productSlugs
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is CatalogProduct => Boolean(product));
}
