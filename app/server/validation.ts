import { z } from 'zod';
import { initialSite } from '../site';

const text = (length: number) => z.string().trim().min(1).max(length);
export const slug = z
  .string()
  .max(90)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const filename = z.string().regex(/^[a-f0-9-]{36}\.webp$/);
const image = z
  .string()
  .max(250)
  .regex(/^\/(?:media|products|template-products|images|landing)\/(?:[\w.-]|%20)+\.(?:png|webp|jpe?g)$/i);
const item = z.object({ name: text(100), slug, description: text(2400), image });
const category = item.extend({
  productSlugs: z.array(slug).max(1000),
  gallery: z
    .array(z.object({ image, alt: text(160) }))
    .max(40)
    .optional(),
});
const product = item.extend({
  note: z.string().trim().max(160),
  price: z.number().min(0).max(999999999).optional(),
  availability: z.enum(['In stock', 'On order', 'Out of stock']).optional(),
});
const company = z.object({
  name: text(60),
  description: text(500),
  locationNote: text(160),
  phone: text(30).regex(/^\+?[0-9 ()-]{7,29}$/),
  email: z.email().max(254),
  whatsapp: z.string().regex(/^\d{7,15}$/),
});
const project = z.object({ no: text(5), name: text(48), text: text(300), details: text(1500), image });
export const siteSchema = z
  .object({
    company,
    home: z.object({
      headline: text(55),
      heading: text(80),
      summary: text(200),
      portrait: image,
      portraitAlt: text(180),
      about: text(1200),
      services: text(1200),
      photos: z.object({ worker: image, site: image, finishing: image }),
      benefits: z.array(text(150)).min(1).max(20),
      projects: z.array(project).length(initialSite.home.projects.length),
    }),
    categories: z.array(category).max(200),
    products: z.array(product).max(1000),
  })
  .refine((site) => {
    const ids = new Set(site.products.map((p) => p.slug));
    const assigned = site.categories.flatMap((c) => c.productSlugs);
    return (
      ids.size === site.products.length &&
      assigned.length === ids.size &&
      new Set(assigned).size === ids.size &&
      assigned.every((id) => ids.has(id)) &&
      new Set(site.categories.map((c) => c.slug)).size === site.categories.length
    );
  }, 'Each product must belong to one category and have a unique code.');

export const login = z.object({ email: z.email().max(254).toLowerCase(), password: z.string().min(1).max(128) });
export const staff = login.extend({ password: z.string().min(12).max(128), role: z.enum(['editor', 'sales']) });
export const signup = staff.omit({ role: true }).extend({
  action: z.literal('signup'),
  code: z.string().trim().toLowerCase().regex(/^[0-9a-f]{32}$/, 'Enter the 32-character invitation code.'),
}).strict();
const details = { name: text(120), phone: text(40) };
const optional = z.string().trim().max(1000).optional();
export const enquiry = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('quote'),
    fields: z.object({
      ...details,
      email: z.email().max(254),
      company: optional,
      materials: text(1500),
      location: text(300),
      quantity: optional,
      requirements: optional,
    }),
  }),
  z.object({
    kind: z.literal('call'),
    fields: z.object({
      ...details,
      product: text(250),
      date: z.iso.date(),
      notes: optional,
    }),
  }),
]);
