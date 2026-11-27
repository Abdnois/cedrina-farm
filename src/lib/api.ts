import { api as copy } from '../content'
import { apiBase } from './runtime'

export type ApiResult<T = Record<string, unknown>> = { ok: true; data: T } | { ok: false; error: string; fields?: Record<string, string> }

/** Where the API lives.
 *
 *  With `VITE_API_BASE` set (the GitHub Pages build), every call goes to that
 *  Worker origin. Without it, calls stay relative to the site's own base path:
 *  '/api/…' when the Worker serves this front end, '/cedrina-farm/api/…' for a
 *  Pages build built without the variable. */
const BASE = apiBase || import.meta.env.BASE_URL.replace(/\/$/, '')
export const apiUrl = (path: string) => `${BASE}${path}`

/** POST JSON to a Worker route and normalise the answer.
 *
 *  A host with no server behind /api/* answers with HTML, not JSON. The
 *  content-type check turns that into an honest "unreachable" message rather
 *  than a fake success. */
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
