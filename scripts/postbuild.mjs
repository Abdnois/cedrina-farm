// Strips files the deployment uploader refuses (hidden files and source maps)
// from the build output, so `deploy.json` can point straight at dist/. The
// sourceMappingURL comments go with them: Wrangler refuses a bundle that points
// at a map which is no longer there.
//
// On the GitHub Pages build (`npm run build:pages`) it also writes 404.html as
// a copy of the built index.html. GitHub Pages answers any path it does not have
// with that file, which is how a refresh on /cedrina-farm/shop/smeraldo reaches
// the app; the response keeps its 404 status, so a missing asset still fails.
// The Worker needs no such file: its SPA fallback is set in wrangler.jsonc.
import { copyFileSync, existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SOURCE_MAP = /\n?\/\/# sourceMappingURL=[^\n]*/g
const pages = process.argv[2] === 'pages'

function clean(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (name.startsWith('.') || name.endsWith('.map')) {
      rmSync(path, { recursive: true, force: true })
      continue
    }
    if (statSync(path).isDirectory()) {
      clean(path)
      continue
    }
    if (name.endsWith('.js')) {
      const code = readFileSync(path, 'utf8')
      const stripped = code.replace(SOURCE_MAP, '')
      if (stripped !== code) writeFileSync(path, stripped)
    }
  }
}

const dist = fileURLToPath(new URL('../dist', import.meta.url))
clean(dist)

const index = join(dist, 'client', 'index.html')
if (pages && existsSync(index)) copyFileSync(index, join(dist, 'client', '404.html'))
