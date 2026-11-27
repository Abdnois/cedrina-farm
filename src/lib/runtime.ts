/** True for the GitHub Pages build, which has no server behind /api/*.
 *
 *  `npm run build:pages` builds with `--mode pages`; `npm run build` (the
 *  Cloudflare Worker) uses production mode. The flag selects the backend
 *  adapter in `src/lib/backend.ts`: on Pages, stock, promo codes, orders and
 *  the newsletter are answered locally from the same rules the Worker uses; on
 *  the Worker the same calls go to the real API routes.
 */
export const staticDemo = import.meta.env.MODE === 'pages'
