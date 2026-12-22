# IJENGE Construction Materials

Construction materials website and product catalog built with Next.js, React, TypeScript, Tailwind CSS, Framer Motion (available for future motion work), and Lucide icons.

## Run locally

```sh
npm install
npm run dev
```

## Interface checks

See [UI and accessibility audit](UI-AUDIT.md) for findings, test coverage and the local verification commands.

## Before launch

- Verify the phone, email, pickup information and WhatsApp number in `app/company.ts`.
- Quote and call requests prepare a WhatsApp draft. Visitors must open the draft and send it themselves. The site does not store submissions.
- Replace the sample Unsplash image URLs in `app/page.tsx` with the company's licensed image library if desired. The current assets are remote and need an internet connection.
- Product photos are copied to `public/products` from `materials`. To add products, copy each new image into `public/products` and add its name, image path, and display note to the `products` array in `app/catalog.ts` and reference its slug in the matching category.
- Publish a real privacy policy and update the footer link.

The attached reference image was unavailable in the project environment, so the implementation follows the written visual brief.
