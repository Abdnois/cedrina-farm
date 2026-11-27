import { useEffect, useState } from 'react'

import { apiUrl } from './api'
import { staticDemo } from './runtime'

// Live stock from the Worker (GET /api/stock). Loading, error, unavailable and
// ready are all real states the pages render. "unavailable" is the static
// Pages build, which has no server at all — nothing is guessed in its place.
export type StockState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'unavailable' }
  | { status: 'ready'; stock: Record<string, number> }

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
  const [state, setState] = useState<StockState>(staticDemo ? { status: 'unavailable' } : { status: 'loading' })
  useEffect(() => {
    if (staticDemo) return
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
