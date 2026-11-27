// Strips files the deployment uploader refuses (hidden files and source maps)
// from the build output, so `deploy.json` can point straight at dist/. The
// sourceMappingURL comments go with them: Wrangler refuses a bundle that points
// at a map which is no longer there.
import { readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SOURCE_MAP = /\n?\/\/# sourceMappingURL=[^\n]*/g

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

clean(fileURLToPath(new URL('../dist', import.meta.url)))
