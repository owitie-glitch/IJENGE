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
};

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
];

export function getCategoryProducts(category: ProductCategory) {
  return category.productSlugs
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is CatalogProduct => Boolean(product));
}
