# Cedrina Farm

The storefront for Cedrina Farm, a small Mediterranean family farm on a
hillside above the sea: stone-ground pestos, small-batch preserves and citrus
picked to order, grown on the same terraces since 1961.

The home page opens on a carousel of jars drifting over a maroon arch, with a
ring of curved serif type behind them and a palette of its own for every jar.
Below it: the farm's statement, bestsellers, the three shop shelves, the farm
story and the promises. The page closes on the flower-meadow footer, whose
blooms sway in the wind and lean away from the pointer.

## Screens

- `/`: hero carousel (click a jar, use arrow keys or swipe; it auto-advances and pauses on hover or focus)
- `/shop`: catalogue with shelf filters, search and sort (all in the URL), live stock badges
- `/shop/:slug`: product page with sizes, quantity, stock check, ingredients, pairings and related jars
- `/farm`: farm story with timeline, stats, harvest calendar and visits
- `/bag`: cart and checkout summary (delivery choice, promo code, delivery details, order placed through the Worker)
- `/order/:reference`: order confirmation, kept on this device
- `/styleguide`: tokens and every component in every state
- anything else: 404

The header carries the euro / dollar / taka switch, a full-screen menu and a
bag drawer. Bag, currency, delivery choice, promo code and past orders persist
in `localStorage`.

## Design

The look is defined once in `src/styles.css`:

- **Palette.** Warm cream and deep wine for the page and its dark bands, with
  the RAVOLA palette on the hero and header: porcelain, powder blue, butter
  yellow, farmhouse wine and tomato. Sections use semantic roles
  (`surface-hero`, `hero-arch`, `accent`, …) so a colour can be re-pointed in
  one place. Tomato is an accent only; `tomato-accessible` carries small text.
- **Type.** Playfair Display for display type and product names, DM Sans for
  interface and body. The Bengali stacks (Noto Sans Bengali, Noto Serif
  Bengali) sit in the font fallbacks so the ৳ taka sign renders at the right
  weight and height.
- **Hero themes.** `heroThemes` in `src/content.ts` holds one background and
  arch colour per product slug, so each jar arrives with its own palette;
  `heroThemeFallback` covers a product without an entry.

## Currencies and checkout

Every price in `src/content.ts` is stored in euro and converted for display
only, so the currency switch never rewrites a stored price. Currencies are EUR
(base), USD (1.09) and BDT (136.6); the currency switch is separate from the
delivery country.

`bag.countries` in `src/content.ts` lists the delivery countries, and the same
list drives both the checkout form and the Worker's validation. Delivery is a
flat choice between standard, express and collection at the farm; there are no
per-country rates or taxes. Free standard delivery applies over €60.

Bangladesh is selectable and orders with a Bangladeshi delivery address go
through the normal flow. International shipping to Bangladesh is not
configured in this demo, so the checkout shows a notice when Bangladesh is
selected: the displayed rates and delivery estimates are illustrative and do
not confirm delivery availability.

No payment is taken; the order is recorded and a reference is returned.

## Run it

```sh
npm install
npm run dev        # Vite + the Worker in workerd, http://127.0.0.1:5368
npm run build      # dist/client (assets) + dist/cedrina_farm/index.js (Worker)
npm run typecheck  # tsc --noEmit
npm run preview    # serve the built client
```

`package-lock.json` is the npm lockfile; `bun.lock` is kept for Bun users.

## Project structure

- `src/content.ts` holds every string, product, price, country, hero theme and
  the farm story. Start there.
- `src/styles.css` holds the design tokens: colours, radii, shadows, motion and
  the font stacks.
- `src/components/HeroCarousel.tsx` is the multi-jar hero;
  `src/components/Brand.tsx` the emblem, wordmark, hill and curved ring text.
- `src/components/ui.tsx` is the design system; `Chrome.tsx` the header, menu,
  bag drawer and toasts; `FarmFooter.tsx` the footer and its canvas meadow.
- `src/lib/pricing.ts` computes totals and holds the promo codes; the page and
  the Worker share it. `src/lib/store.tsx` is the persisted client state.
- `src/worker/index.ts` is the Cloudflare Worker: `GET /api/stock`,
  `POST /api/promo`, `POST /api/order` (validates, checks stock, returns a
  reference), `POST /api/subscribe`, `GET /api/health`. Connect `/api/order` to
  a payment provider and `/api/subscribe` to an email tool.

### Images

Every photo goes through `img()` in `src/content.ts`, which reads
`public/images/<name>.webp`. They are generated placeholders: replace each
file with real photography under the same name, or point `IMAGE_BASE` at a
CDN. Jar and crate shots are transparent cut-outs; product names are printed
on the jar labels in CSS (`Jar` in `src/components/Cards.tsx`, positioned by
each product's `label.y`), so a new product needs a wordless label photo and a
`label` entry.

The footer meadow draws its blooms from
`public/assets/footer/flowers-atlas.png`, a 3 × 2 sheet of transparent flower
heads.

See the [style guide](/styleguide) (linked from the footer) for every token and
component.

## Deploy

`npm run build` writes the assets to `dist/client` and the Worker to
`dist/cedrina_farm/index.js`. `scripts/postbuild.mjs` strips hidden files and
source maps from the output, and `deploy.json` names the Worker module, its
compatibility date and the assets directory, so the build can be uploaded as
is.

The Worker is named `cedrina-farm` in `wrangler.jsonc`, which is what
`wrangler deploy` uses.
