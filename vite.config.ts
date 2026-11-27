import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss(), cloudflare()],
  // allowedHosts lets a public tunnel (e.g. trycloudflare.com) reach the dev server
  server: { port: 5368, strictPort: false, allowedHosts: true },
})
