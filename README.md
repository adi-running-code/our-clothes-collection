# OUR CLOTHES COLLECTION

React + Next.js + Tailwind CSS + Framer Motion + React Three Fiber.

## Run
    npm install
    npm run dev            # http://localhost:3000
    npm run build          # Next.js production build (deploy to Vercel or any Node host)
    npm run build:single   # static version in dist/ (drag onto Netlify, or any static host)

## Before you launch
- src/store.config.js: add your Instagram URL, email and WhatsApp number.
- src/data/catalog.json: replace the sample product names, prices and descriptions with yours.
- public/products/<product-id>-<color>.webp: replace with your photos (same file names,
  4:5 ratio, transparent background looks best).
- Privacy, shipping, returns and size guide text (src/components/Overlays.jsx) is draft.
- Reviews: the two dashed cards are labelled samples (src/components/Reviews.jsx).

## Not included
- Online payment (checkout produces an order summary to send to you).
- A server or database: cart, wishlist and reviews stay in each visitor's browser.
- Stock tracking.

`npm run images` re-renders the product images (needs Python with numpy, scipy, Pillow).
