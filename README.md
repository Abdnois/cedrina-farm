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
> payment is taken, no order is stored and nothing ships.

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
CDN. Jar and crate shots are transparent cut-outs; product names are printed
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

**Enabled, and currently serving the repository source rather than a build.**
GitHub Pages is switched on for this repository in legacy mode
(`build_type: "legacy"`), publishing the root of `main`
(`source: { branch: "main", path: "/" }`) on every push. The site is live at
<https://abdnois.github.io/cedrina-farm/>, and the `github-pages` environment
records a successful deployment for every push to `main`, among them `cef11b1`
from the previous project and `df671e7`, `d4046fd` and `bc678f1` from this one.
No GitHub Actions workflow is involved —
`.github/` does not exist; legacy mode copies the committed files and publishes
them unchanged.

That is why the site does not render. `index.html` is published exactly as
committed, so the browser is asked for `/src/main.tsx`, an unbundled TypeScript
module whose root-absolute path leaves the project prefix and resolves to
`https://abdnois.github.io/src/main.tsx` — a 404. `/favicon.svg` fails the same
way. The source is downloadable (`/cedrina-farm/src/main.tsx` returns 200), and
`dist/` is gitignored, so `/cedrina-farm/dist/client/index.html` does not exist
on the site: the production build is never what Pages publishes.

A working Pages deployment of this project needs all of the following:

- **Build.** `npm run build`, which runs `vite build` and then
  `node scripts/postbuild.mjs`.
- **Publish directory.** `dist/client`: `index.html` plus `assets/*.js` and
  `assets/*.css`. The Worker bundle in `dist/cedrina_farm/` is not part of a
  Pages deployment and must not be published.
- **Base path.** A project Pages site is served from
  `https://abdnois.github.io/cedrina-farm/`, so a Pages build needs
  `base: '/cedrina-farm/'` in `vite.config.ts`. The config sets no `base`
  today, so the current build targets the site root.
- **What that base path would break.** `IMAGE_BASE` in `src/content.ts` is the
  root-absolute `/images`, and the `BrowserRouter` in `src/App.tsx` sets no
  `basename`. Both would have to follow `import.meta.env.BASE_URL` before a
  subpath deployment showed its images and produced working links.
- **Deep links.** The app is a single-page application (`/shop/:slug`, `/farm`,
  `/bag`, …). Pages serves static files only, so direct requests for those
  paths need a `404.html` copy of `index.html` to fall back on.
- **API.** Pages serves static assets and nothing else. `GET /api/stock`,
  `POST /api/promo`, `POST /api/order` and `POST /api/subscribe` do not exist
  there, so stock badges, promo codes, the newsletter form and checkout all
  fail on a Pages build. The pages render; the shop does not work. A Pages site
  is a visual showcase of the design, not an operating storefront.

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
