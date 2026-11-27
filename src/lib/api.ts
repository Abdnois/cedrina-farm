import { api as copy } from '../content'

export type ApiResult<T = Record<string, unknown>> = { ok: true; data: T } | { ok: false; error: string; fields?: Record<string, string> }

/** The API sits at the site's base path: '/api/…' on the Worker, and
 *  '/cedrina-farm/api/…' on the Pages build, where nothing answers it. Keeping
 *  it base-relative stops a subpath deployment from calling the domain root. */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')
export const apiUrl = (path: string) => `${BASE}${path}`

/** POST JSON to a Worker route and normalise the answer.
 *
 *  A static host has no server behind /api/*: GitHub Pages answers with the
 *  SPA's HTML and a 404. The content-type check is what turns that into an
 *  honest "not available here" message rather than a fake success. */
export async function post<T = Record<string, unknown>>(path: string, body: unknown): Promise<ApiResult<T>> {
  try {
    const res = await fetch(apiUrl(path), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    const type = res.headers.get('content-type') ?? ''
    if (!type.includes('application/json')) return { ok: false, error: copy.unavailable }
    const data = (await res.json().catch(() => ({}))) as T & { error?: string; fields?: Record<string, string> }
    if (res.ok) return { ok: true, data }
    return { ok: false, error: data.error ?? 'Something went wrong. Try again.', fields: data.fields }
  } catch {
    return { ok: false, error: 'You appear to be offline. Check your connection and try again.' }
  }
}
