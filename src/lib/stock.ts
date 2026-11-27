import { useEffect, useState } from 'react'

import { apiUrl } from './api'
import { SEED_STOCK } from './pricing'
import { localDemo } from './runtime'

// Stock from the Worker (GET /api/stock), or from the seed levels a build with
// no Worker origin configured shares with it. Loading, error and ready are the
// states the pages render; nothing is guessed in place of a failed check.
export type StockState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; stock: Record<string, number> }

/** Units available for a product, or null while the check is unresolved. */
export const stockFor = (state: StockState | undefined, slug: string): number | null =>
  state?.status === 'ready' ? (state.stock[slug] ?? 0) : null

let cache: Promise<Record<string, number>> | null = null
function load() {
  cache ??= fetch(apiUrl('/api/stock'))
    .then((r) => (r.ok ? (r.json() as Promise<{ stock: Record<string, number> }>) : Promise.reject(new Error(String(r.status)))))
    .then((d) => d.stock)
    .catch((e) => {
      cache = null
      throw e
    })
  return cache
}

export function useStock(): StockState {
  const [state, setState] = useState<StockState>(localDemo ? { status: 'ready', stock: SEED_STOCK } : { status: 'loading' })
  useEffect(() => {
    if (localDemo) return
    let live = true
    load().then(
      (stock) => live && setState({ status: 'ready', stock }),
      () => live && setState({ status: 'error' }),
    )
    return () => {
      live = false
    }
  }, [])
  return state
}
