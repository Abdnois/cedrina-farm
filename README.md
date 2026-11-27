# Cedrina Farm

The storefront for Cedrina Farm, a small Mediterranean family farm on a
hillside above the sea: stone-ground pestos, small-batch preserves and citrus
picked to order, grown on the same terraces since 1961.

> **Cedrina Farm is a fictional concept brand.** It was invented as a
> portfolio showcase of front-end design and interaction work, not as a
> business. The hillside, the three generations since 1961, the brand
> identity, the products, their descriptions and prices, and every photograph
> are illustrative content made for the demo. There is no operating farm, no
> warehouse and no shop behind this repository. Checkout is a demonstration
> as well: it validates the form and returns a reference number, but no
> payment is taken, no order reaches a real shop and nothing ships. The static
> GitHub Pages build keeps the demo order in your own browser.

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
- `/bag`: cart and checkout summary (delivery choice, promo code, delivery details, order placed through the Worker or, on Pages, the local adapter)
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

Checkout is a demonstration: no payment is taken, no order reaches anyone, and
the confirmation reference is kept only in this browser's `localStorage`.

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
CDN. The paths carry the build's base, so they resolve at `/` and under
`/cedrina-farm/` alike. Jar and crate shots are transparent cut-outs; product names are printed
on the jar labels in CSS (`Jar` in `src/components/Cards.tsx`, positioned by
each product's `label.y`), so a new product needs a wordless label photo and a
`label` entry.

The footer meadow draws its blooms from
`public/assets/footer/flowers-atlas.png`, a 3 × 2 sheet of transparent flower
heads.

See the [style guide](/styleguide) (linked from the footer) for every token and
component.

## Deployment

The project has two deployment shapes: the static front end, which can be
published anywhere, and the Cloudflare Worker, which serves that same front end
together with the JSON API. They are separate: the Worker deployment is the
only one where the shop actually works.

### GitHub Pages — static showcase

Published from GitHub Actions to <https://abdnois.github.io/cedrina-farm/>.
Pages uses `build_type: "workflow"`, so it serves the artefact
`.github/workflows/pages.yml` uploads — `dist/client` — and never the repository
root.

The workflow runs on every push to `main` and on manual dispatch, with only
`contents: read`, `pages: write` and `id-token: write`, one run at a time
(`concurrency: pages`, and no cancellation of a run that is already publishing):

1. `actions/checkout@v7` and `actions/setup-node@v7` (Node 24, npm cache).
2. `npm ci` from the committed `package-lock.json`.
3. `npm run build:pages` — `vite build --mode pages` followed by
   `node scripts/postbuild.mjs pages`.
4. `actions/configure-pages@v6`, then `actions/upload-pages-artifact@v5` with
   `path: dist/client`.
5. `actions/deploy-pages@v5` in the `github-pages` environment.

The Worker bundle is built by that command but is not part of the upload, so
the published site has no API.

`--mode pages` is what sets `base: '/cedrina-farm/'` in `vite.config.ts`; plain
`npm run build` keeps `/` for the Worker. Everything that builds a URL follows
`import.meta.env.BASE_URL`, so one source serves both deployments:

- `img()` in `src/content.ts` (`IMAGE_BASE`) and the footer atlas in
  `src/components/FarmFooter.tsx`.
- `BrowserRouter` in `src/App.tsx`, whose `basename` is empty at the root and
  `/cedrina-farm` on Pages.
- The favicon link in `index.html`, written as `%BASE_URL%favicon.svg`.

Deep links are handled by `dist/client/404.html`, written by `postbuild.mjs` on
the Pages build only: a copy of the built `index.html`, which Pages serves for
any path it does not have. `/cedrina-farm/shop/smeraldo` therefore loads the app
and the router renders the product. The response keeps its 404 status, so a
missing asset still fails rather than returning the page.

### Static demo mode

`src/lib/runtime.ts` exports one flag, `staticDemo`, which is
`import.meta.env.MODE === 'pages'`. The Pages build sets that mode; the Worker
build (`npm run build`, `npm run dev`) does not. The storefront behaves the same
on both; only the layer behind it changes.

`src/lib/backend.ts` is that layer. It exposes `applyPromo`, `placeOrder` and
`subscribe` — the three calls the UI makes — and each one either posts to the
Worker or, in the static build, answers locally from the same rules the Worker
uses (`PROMOS`, `resolve`, `totals` and `SEED_STOCK` in `src/lib/pricing.ts`).
The pages never talk to `fetch` directly, so the Worker implementation stays
intact and nothing can answer twice.

On Pages:

- **Stock** comes from `SEED_STOCK`, the same table `GET /api/stock` serves: 40
  per product, `sanguinelle` 4, `gelsi-neri` 5, `caponata` 0. The larder shows
  "Sold out" and "Only N left" as usual, and the bag, the quantity steppers and
  the checkout all cap a line at what is available.
- **Promo codes** are checked against `PROMOS` (try `CEDRINA10` or
  `BENVENUTO`); an unknown code is rejected with "That code is not valid."
- **Checkout** validates the same fields the Worker validates and returns a
  `CF-XXXXX` reference. The order is saved in `localStorage`
  (`cedrina-orders`), the confirmation lives at `/order/:reference` and survives
  a refresh, and the bag is cleared.
- **The newsletter** validates the address and keeps it in
  `cedrina-subscriptions`; nothing is sent anywhere.

Those demo orders and subscriptions are local to the browser: no payment is
taken, no order reaches a shop and no email is delivered. The confirmation page
says so, and the demo build adds the same note to the checkout.

On the Worker build the flag is false and the same three calls go to
`/api/promo`, `/api/order` and `/api/subscribe`; the pages render whatever those
routes answer. A failed call is reported as a failure by `src/lib/api.ts`, never
as a success, and those routes still have no payment provider, email tool or
database behind them.

### Cloudflare Workers — full application

This is the deployment that runs the whole storefront: the built front end and
the JSON API in one Worker.

Configuration, from `wrangler.jsonc`:

- `name: "cedrina-farm"`, `main: "src/worker/index.ts"`,
  `compatibility_date: "2026-09-29"`.
- `assets.binding: "ASSETS"` with `not_found_handling:
  "single-page-application"` and `run_worker_first: true`, so every request
  reaches the Worker and `app.all('*')` hands anything that is not an API route
  to the asset binding.
- `observability.enabled: true`.

Build and deploy:

```sh
npm run build          # dist/client + dist/cedrina_farm/index.js
npx wrangler deploy    # uploads the built Worker with dist/client as its assets
```

`@cloudflare/vite-plugin` writes `dist/cedrina_farm/wrangler.json` beside the
bundle and Wrangler picks it up as a redirected configuration, so the deploy
uses the built entrypoint and `dist/client` rather than the TypeScript source.
`scripts/postbuild.mjs` strips hidden files, source maps and their now-dangling
`sourceMappingURL` comments from `dist/`; Wrangler rejects a bundle whose map
is missing.

`deploy.json` describes the same artefact for uploaders that take a manifest
instead of Wrangler: entrypoint `index.js`, module
`./dist/cedrina_farm/index.js`, assets `./dist/client`, `spa: true`,
compatibility date `2026-09-29`.

Locally, `npm run dev` runs Vite and the Worker together in workerd on port
5368; `npm run preview` serves the built client on its own.

API routes, from `src/worker/index.ts`:

| Route | Behaviour |
| --- | --- |
| `GET /api/health` | `{ "ok": true }` |
| `GET /api/stock` | Seeded stock per product: 40 for every product except `sanguinelle` 4, `gelsi-neri` 5 and `caponata` 0 |
| `POST /api/promo` | Checks the code against `PROMOS` in `src/lib/pricing.ts` |
| `POST /api/order` | Validates the contact and address fields, checks stock, recomputes the total with `src/lib/pricing.ts` and returns a `CF-XXXXX` reference |
| `POST /api/subscribe` | Validates the email address and returns `{ "ok": true }` |
| any other `/api/*` | `404 { "error": "Not found" }` |

**Nothing is integrated behind those routes.** `/api/order` takes no payment:
there is no payment provider, no charge and no stored order, only validation
and a reference the browser keeps in `localStorage`. `/api/subscribe` accepts
an address and sends it nowhere; there is no email tool behind it. Stock is a
constant in the Worker, not a database, and nothing is persisted server-side.
Real payment processing and real email subscription would have to be added
before this could take an order.
