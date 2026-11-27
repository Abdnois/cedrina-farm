import { post } from './api'
import type { CheckoutContact } from './orders'
import { isEmail, newReference, reviewOrder, validatePromo } from './orders'
import { localDemo } from './runtime'
import type { Line } from './pricing'

export type ApiResult<T = Record<string, unknown>> =
  | { ok: true; data: T }
  | { ok: false; error: string; fields?: Record<string, string> }

export type { CheckoutContact }

/** Promo code validation: /api/promo on the Worker, the shared rules when the
 *  build has no API origin. An empty field is answered without a request. */
export async function applyPromo(codeRaw: string): Promise<ApiResult<{ code: string; percent: number; label: string }>> {
  const check = validatePromo(codeRaw)
  if (!check.ok && check.reason === 'empty') return { ok: false, error: check.error }
  if (localDemo) {
    if (!check.ok) return { ok: false, error: check.error }
    const { code, percent, label } = check
    return { ok: true, data: { code, percent, label } }
  }
  return post('/api/promo', { code: codeRaw.trim().toUpperCase() })
}

/** Newsletter subscription: /api/subscribe on the Worker, a local list when the
 *  build has no API origin. Neither sends an email. */
export async function subscribe(emailRaw: string): Promise<ApiResult<{ ok: true }>> {
  const email = emailRaw.trim()
  if (!isEmail(email)) return { ok: false, error: 'Enter a valid email address.' }
  if (localDemo) {
    try {
      const key = 'cedrina-subscriptions'
      const raw = localStorage.getItem(key)
      const list: string[] = raw ? (JSON.parse(raw) as string[]) : []
      if (!list.includes(email)) list.push(email)
      localStorage.setItem(key, JSON.stringify(list))
    } catch {
      // Storage blocked: keep the interaction working for this visit.
    }
    return { ok: true, data: { ok: true } }
  }
  return post('/api/subscribe', { email })
}

/** Order placement: /api/order on the Worker. A build with no API origin
 *  answers from the same shared review the Worker runs, and keeps the result in
 *  the browser's order history. */
export async function placeOrder(payload: {
  items: Line[]
  shipping: string
  promo: string | null
  contact: CheckoutContact
}): Promise<ApiResult<{ reference: string; total: number }>> {
  if (!localDemo) {
    return post('/api/order', { items: payload.items, shipping: payload.shipping, promo: payload.promo, contact: payload.contact })
  }
  const review = reviewOrder(payload)
  if (!review.ok) return { ok: false, error: review.error, fields: review.fields }
  return { ok: true, data: { reference: newReference(), total: review.order.total } }
}
