# SOLEA — Mediterranean pantry

An editorial storefront for SOLEA, a small Mediterranean pantry selling
slow-made preserves, pestos and citrus. The home page opens on a sunlit citrus
grove with the season's featured jar, then moves through the philosophy, the
collection, the pantry table, the grove story and a seasonal letter.

Screens:

- `/`: photographic hero with a rotating featured jar, philosophy, collection, bestsellers, story, promises and newsletter
- `/shop`: catalogue with shelf filters, search and sort (all in the URL), live stock badges
- `/shop/:slug`: product page with sizes, quantity, stock check, ingredients, pairings and related jars
- `/farm`: the SOLEA story with timeline, stats, harvest calendar and visits
- `/bag`: cart and checkout summary (delivery choice, promo code, delivery details, order placed through the Worker)
- `/order/:reference`: order confirmation, kept on this device
- `/styleguide`: tokens and every component in every state
- anything else: 404

The header has a euro / dollar switch, a full-screen menu and a bag drawer.
Bag, currency, delivery choice, promo code and past orders persist in
localStorage.

## Brand

- **Colour:** warm ivory `#F7F4EB`, olive `#586344`, deep forest `#303D2E`, muted citrus `#D8B75A`, terracotta `#B87555`.
- **Type:** Cormorant Garamond for display and names (shared with the Framer footer), DM Sans for interface and body.
- **Marks:** the six-petal SOLEA signet, the spaced wordmark and wordless jar cut-outs with the product name printed on the label in CSS.

## Run it

```sh
bun install
bun run dev        # Vite + the Worker in workerd
bun run build      # dist/client (assets) + dist/farm_produce/index.js (Worker)
```

## Edit it

- `src/content.ts` holds every string, product, price and the grove story. Start there.
- Images: every photo goes through `img()` in `src/content.ts`, which reads
  `public/images/<name>.webp`. Jar and crate shots are transparent cut-outs;
  product names are printed on the jar labels in CSS (`Jar` in
  `src/components/Cards.tsx`, positioned by each product's `label.y`), so a new
  product needs a wordless label photo and a `label` entry.
- `src/styles.css` holds the design tokens (colours, radii, shadows, motion).
  Corners are intentionally near-square; `radius-control` and `radius-card`
  are 2px.
- `src/components/ui.tsx` is the design system; `Chrome.tsx` the header,
  menu, bag drawer and newsletter; `HeroCarousel.tsx` the hero; `Brand.tsx`
  the signet and wordmark; `SoleaFooter.tsx` + `src/framer/footer.css` the
  exported Framer footer (scoped under `.solea-footer`).
- `src/lib/pricing.ts` computes totals and holds the promo codes (`SOLEA10`,
  `BENVENUTO`); the page and the Worker share it.
- `src/worker/index.ts` is the Cloudflare Worker: `GET /api/stock`,
  `POST /api/promo`, `POST /api/order` (validates, checks stock, returns a
  reference; no payment is taken), `POST /api/subscribe`, `GET /api/health`.
  Connect `/api/order` to your payment provider and `/api/subscribe` to your
  email tool.

See the [style guide](/styleguide) for every token and component.

## Deploy with Freebuff Sites

`deploy.json` already points at the build output. After `bun run build`,
deploy it with the `sites_deploy` tool (or the Sites API) from this directory.
