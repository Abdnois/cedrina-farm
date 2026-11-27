/** True for the GitHub Pages build, which is a static demonstration.
 *
 *  `npm run build:pages` builds with `--mode pages`; `npm run build` (the
 *  Cloudflare Worker) uses production mode. On Pages there is no server behind
 *  /api/*, so stock, promo codes, the newsletter and checkout are all reported
 *  as unavailable instead of being attempted. The Worker build keeps talking to
 *  the real routes and reports whatever they answer.
 */
export const staticDemo = import.meta.env.MODE === 'pages'
