/** Build-time configuration for the two deployments of this front end.
 *
 *  `VITE_API_BASE` is the deployed Cloudflare Worker's origin. The GitHub Pages
 *  workflow sets it from the repository variable of the same name, so the
 *  published site calls the real API. It is empty for the Worker deployment
 *  (which serves the API itself) and for local development.
 */
export const apiBase = ((import.meta.env.VITE_API_BASE ?? '') as string).trim().replace(/\/+$/, '')

/** True for the GitHub Pages build: `npm run build:pages` / `--mode pages`.
 *  The Worker build uses production mode, and `npm run dev` development mode. */
export const staticDemo = import.meta.env.MODE === 'pages'

/** A static build that was given no Worker origin. Only such a build answers
 *  API calls itself, through the local adapter in `src/lib/backend.ts`: the
 *  Pages workflow refuses to publish without `VITE_API_BASE`, so the deployed
 *  site always talks to the real Worker. */
export const localDemo = staticDemo && !apiBase
