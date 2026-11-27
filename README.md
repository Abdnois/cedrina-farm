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
> payment is taken, no order reaches a real shop and nothing ships. The order
> reference is returned by the Worker but not stored, so the confirmation is
> kept in your own browser.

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
- `/bag`: cart and checkout summary (delivery choice, promo code, delivery details, order placed through the Worker API)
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
npm run build      # dist/client (assets) + dist/cedrina_farm_api/index.js (Worker)
npm run typecheck  # tsc --noEmit
npm test           # vitest: the shared order rules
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

The project has two deployment shapes: the Cloudflare Worker, which serves the
front end together with the JSON API, and the static front end on GitHub Pages,
which calls that same Worker across origins. The Worker is deployed to
<https://cedrina-farm-api.abdnois.workers.dev>; Pages is published to
<https://abdnois.github.io/cedrina-farm/> and reads the Worker origin from the
repository variable `VITE_API_BASE`.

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
3. **Check the API URL** — fails the run when the repository variable
   `VITE_API_BASE` is empty, so a Pages deployment can never be published
   without a Worker to talk to. The value is the deployed Worker origin, with
   no trailing slash: `https://cedrina-farm-api.abdnois.workers.dev`. It is a
   repository variable, not a secret: it is baked into the public bundle.
4. `npm run build:pages` — `vite build --mode pages` followed by
   `node scripts/postbuild.mjs pages`, with `VITE_API_BASE` in the environment.
5. `actions/configure-pages@v6`, then `actions/upload-pages-artifact@v5` with
   `path: dist/client`.
6. `actions/deploy-pages@v5` in the `github-pages` environment.

The Worker bundle is built by that command but is not part of the upload. The
published site reaches the API over CORS instead; no Cloudflare credential is
involved, and none is stored in the repository.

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

### The API client and the build-time API origin

`src/lib/runtime.ts` reads the origin once, from the build environment:

- `apiBase` is `VITE_API_BASE` without a trailing slash. The Pages workflow
  sets it to the deployed Worker; it is empty for the Worker deployment, which
  serves the API itself, and for `npm run dev`.
- `staticDemo` is `import.meta.env.MODE === 'pages'` — the Pages build, which
  keeps the demo wording on the confirmation page.
- `localDemo` is `staticDemo && !apiBase`: only a static build that was given
  no Worker origin answers API calls itself. The workflow refuses to publish
  such a build, so this is a local fallback, not a deployment mode.

`src/lib/api.ts` prepends `apiBase` to every API path, and falls back to
`import.meta.env.BASE_URL` when it is empty. That keeps one client for both
shapes: `/api/…` on the Worker, `/cedrina-farm/api/…` for a Pages build without
the variable, and `https://cedrina-farm-api.abdnois.workers.dev/api/…` for the
published Pages site.

`src/lib/backend.ts` exposes the three calls the UI makes — `applyPromo`,
`placeOrder`, `subscribe` — and each one posts to the Worker unless `localDemo`
is set. The pages never call `fetch` directly, so the Worker implementation
stays intact and nothing can answer twice.

The rules behind those calls are not written twice. `src/lib/orders.ts` holds
`reviewOrder`, `validateContact`, `parseLines`, `stockShortfall`,
`validatePromo` and `newReference`, on top of `src/lib/pricing.ts`; the Worker
imports them for every submitted order and the adapter imports the same
functions. `src/lib/backend.ts` adds only the browser side of the local
fallback — the `localStorage` order history and subscription list — and the
Worker adds only request parsing and status codes. `npm test` runs
`src/lib/orders.test.ts`, which covers valid orders, invalid emails, unknown
products, out-of-stock quantities, invalid promo codes and the delivery
calculation.

With the Worker configured, stock comes from `GET /api/stock`, promo codes and
orders from `POST /api/promo` and `POST /api/order`, and the newsletter from
`POST /api/subscribe`; the pages render whatever those routes answer, and a
failed call is reported as a failure by `src/lib/api.ts`, never as a success.
The order itself — the reference and its lines — is kept in `localStorage`
(`cedrina-orders`) by the browser, which is what makes `/order/:reference`
survive a refresh; the Worker stores nothing.

The `localDemo` fallback, used only by a static build with no API origin, runs
the same `reviewOrder` and keeps `cedrina-orders` and `cedrina-subscriptions`
locally. It is a demonstration path, not a trust boundary: the Worker reviews
every order it receives on its own, whatever the browser sent.

### Cloudflare Workers — full application

Deployed at <https://cedrina-farm-api.abdnois.workers.dev>. It runs the whole
storefront — the built front end and the JSON API — in one Worker.

Configuration, from `wrangler.jsonc`:

- `name: "cedrina-farm-api"`, `main: "src/worker/index.ts"`,
  `compatibility_date: "2026-09-29"`.
- `assets.binding: "ASSETS"` with `not_found_handling:
  "single-page-application"` and `run_worker_first: true`, so every request
  reaches the Worker and `app.all('*')` hands anything that is not an API route
  to the asset binding.
- `observability.enabled: true`.

Build and deploy:

```sh
npm run build          # dist/client + dist/cedrina_farm_api/index.js
npx wrangler deploy    # uploads the built Worker with dist/client as its assets
```

`@cloudflare/vite-plugin` writes `dist/cedrina_farm_api/wrangler.json` beside the
bundle and Wrangler picks it up as a redirected configuration, so the deploy
uses the built entrypoint and `dist/client` rather than the TypeScript source.
`scripts/postbuild.mjs` strips hidden files, source maps and their now-dangling
`sourceMappingURL` comments from `dist/`; Wrangler rejects a bundle whose map
is missing.

`deploy.json` describes the same artefact for uploaders that take a manifest
instead of Wrangler: entrypoint `index.js`, module
`./dist/cedrina_farm_api/index.js`, assets `./dist/client`, `spa: true`,
compatibility date `2026-09-29`.

Locally, `npm run dev` runs Vite and the Worker together in workerd on port
5368; `npm run preview` serves the built client on its own.

API routes, from `src/worker/index.ts`:

| Route | Behaviour |
| --- | --- |
| `GET /api/health` | `{ "ok": true }` |
| `GET /api/stock` | Seeded stock per product: 40 for every product except `sanguinelle` 4, `gelsi-neri` 5 and `caponata` 0 |
| `POST /api/promo` | Checks the code against `PROMOS` in `src/lib/pricing.ts` |
| `POST /api/order` | Runs `reviewOrder` from `src/lib/orders.ts` — contact fields, lines, stock, promo and totals — and returns a `CF-XXXXX` reference; `409` when a line is beyond the stock left |
| `POST /api/subscribe` | Validates the email address and returns `{ "ok": true }` |
| any other `/api/*` | `404 { "error": "Not found" }` |

Every `/api/*` route accepts browser calls from two origins —
`https://abdnois.github.io` and `http://localhost:5306` — and from the Worker's
own pages, whose same-origin POSTs still carry an `Origin` header. The rest of
the web is refused with `403 { "error": "Origin not allowed." }`. A middleware
in front of the routes answers preflights (`OPTIONS`, `204`) and sets
`Access-Control-Allow-Origin` (echoed), `Vary: Origin`,
`Access-Control-Allow-Methods: GET, POST, OPTIONS`,
`Access-Control-Allow-Headers: Content-Type` and a 600 s max-age. Only `/api/*`
is affected; the assets and the SPA routes keep serving normally.

**Nothing is stored behind those routes.** `/api/order` takes no payment:
there is no payment provider, no charge and no stored order, only validation
and a reference the browser keeps in `localStorage`. `/api/subscribe` accepts
an address and sends it nowhere; there is no email tool behind it. Stock is a
constant in the Worker, not a database, and nothing is persisted server-side.
Real payment processing and real email subscription would have to be added
before this could take an order.
