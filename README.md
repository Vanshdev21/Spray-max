# Spraymax redesign demo

A one-page redesign of the Spraymax Sea Salt Spray product page. Next.js 16, React 19, Tailwind 4. No database.

```
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Where to change things

| What | File |
| --- | --- |
| Prices, packs, Shopify variant ids, ingredients, delivery answers | `lib/site.ts` |
| Bag and checkout link | `lib/store.ts` |
| Loading screen and hero | `components/Hero.tsx` |
| Shake, spray, scrunch tool | `components/Spray.tsx` |
| Colours and type | `app/globals.css` |

"Go to checkout" opens the real shop at spraymax.in with the chosen packs in the cart.

## Pictures and film

The mountains, sea, bottle and hair were modelled and rendered for this page with Blender's Python module (`pip install bpy`). The scripts are in `render/`. The label art was redrawn from product photos.

- `public/film` loading film, looping sea, still pictures, and the sky masks the headline sits behind
- `public/hair` 37 frames of the hair tress, from flat to textured
- `public/spin` 48 frames of the bottle turning
- `public/reels` six videos from the current spraymax.in

## Before it goes live

- Remove `robots: { index: false }` in `app/layout.tsx`.
- Confirm the facts in `lib/site.ts`. They were copied from spraymax.in, the bottle label and the published lab pages in December 2026.
# Spray-max
