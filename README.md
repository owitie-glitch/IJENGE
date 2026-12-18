# IJENGE Construction Materials

Single-page construction materials company site built with Next.js, React, TypeScript, Tailwind CSS, Framer Motion (available for future motion work), and Lucide icons.

## Run locally

```sh
npm install
npm run dev
```

## Before launch

- Update `company` in `app/page.tsx` with IJENGE's real phone, email, address, and WhatsApp number (digits only for WhatsApp).
- Connect the quote form `submitQuote` handler to a real API or form service. Until configured, it clearly tells visitors the request was not submitted.
- Replace the sample Unsplash image URLs in `app/page.tsx` with the company's licensed image library if desired. The current assets are remote and need an internet connection.
- Product photos are copied to `public/products` from `materials`. To add products, copy each new image into `public/products` and add its name, image path, and display note to the `categories` array in `app/page.tsx`.
- Publish a real privacy policy and update the footer link.

The attached reference image was unavailable in the project environment, so the implementation follows the written visual brief.
