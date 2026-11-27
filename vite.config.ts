import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The same front end is published twice: at the root of a Cloudflare Worker
// (`npm run build`) and under /cedrina-farm/ on GitHub Pages
// (`npm run build:pages`). The base path reaches the app as
// import.meta.env.BASE_URL, which is what src/content.ts, the router, the
// favicon link and the footer atlas read.
export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? '/cedrina-farm/' : '/',
  plugins: [react(), tailwindcss(), cloudflare()],
  // allowedHosts lets a public tunnel (e.g. trycloudflare.com) reach the dev server
  server: { port: 5368, strictPort: false, allowedHosts: true },
}))
