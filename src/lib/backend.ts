import { bag } from '../content'
import { PROMOS, resolve, SEED_STOCK, totals, type Line } from './pricing'
import { post } from './api'
import { staticDemo } from './runtime'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export type ApiResult<T = Record<string, unknown>> =
  | { ok: true; data: T }
  | { ok: false; error: string; fields?: Record<string, string> }

export type CheckoutContact = {
  name: string
  email: string
  address: string
  city: string
  postcode: string
  country: string
  note: string
}

/** Promo code validation: local in demo mode, /api/promo on the Worker. */
export async function applyPromo(codeRaw: string): Promise<ApiResult<{ code: string; percent: number; label: string }>> {
  const code = codeRaw.trim().toUpperCase()
  if (!code) return { ok: false, error: 'Enter a code.' }
  if (staticDemo) {
    const promo = PROMOS[code]
    if (!promo) return { ok: false, error: 'That code is not valid.' }
    return { ok: true, data: { code, ...promo } }
  }
  return post('/api/promo', { code })
}

/** Newsletter subscription: persisted locally in demo mode, /api/subscribe on the Worker. */
export async function subscribe(emailRaw: string): Promise<ApiResult<{ ok: true }>> {
  const email = emailRaw.trim()
  if (!EMAIL.test(email)) return { ok: false, error: 'Enter a valid email address.' }
  if (staticDemo) {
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

/** Order placement: validated locally in demo mode, /api/order on the Worker. */
export async function placeOrder(payload: {
  items: Line[]
  shipping: string
  promo: string | null
  contact: CheckoutContact
}): Promise<ApiResult<{ reference: string; total: number }>> {
  if (!staticDemo) {
    return post('/api/order', { items: payload.items, shipping: payload.shipping, promo: payload.promo, contact: payload.contact })
  }

  const { items: rawItems, shipping, promo, contact } = payload
  const fields: Record<string, string> = {}
  const name = (contact?.name ?? '').trim()
  const email = (contact?.email ?? '').trim()
  const address = (contact?.address ?? '').trim()
  const city = (contact?.city ?? '').trim()
  const postcode = (contact?.postcode ?? '').trim()
  const country = (contact?.country ?? '').trim()

  if (name.length < 2) fields.name = 'Tell us your name.'
  if (!EMAIL.test(email)) fields.email = 'Enter a valid email address.'
  const pickup = shipping === 'pickup'
  if (!pickup && address.length < 4) fields.address = 'Enter a street address.'
  if (!pickup && city.length < 2) fields.city = 'Enter a town or city.'
  if (!pickup && !/^[A-Za-z0-9 -]{3,10}$/.test(postcode)) fields.postcode = 'Enter a valid postcode.'
  if (!bag.countries.includes(country)) fields.country = 'Choose a country we ship to.'
  if (!bag.shippingOptions.some((o) => o.id === shipping)) fields.shipping = 'Choose a delivery option.'

  const lines: Line[] = (Array.isArray(rawItems) ? rawItems : [])
    .filter((l): l is Line => !!l && typeof l === 'object' && typeof l.slug === 'string' && typeof l.size === 'string' && typeof l.qty === 'number')
    .slice(0, 40)
  const resolved = resolve(lines)
  if (!resolved.length) return { ok: false, error: 'Your bag is empty.' }
  const soldOut = resolved.find((i) => (SEED_STOCK[i.slug] ?? 0) < i.qty)
  if (soldOut) {
    return {
      ok: false,
      error: `Sorry, ${soldOut.product.name} is ${SEED_STOCK[soldOut.slug] ? `down to ${SEED_STOCK[soldOut.slug]}` : 'sold out'}.`,
    }
  }
  if (Object.keys(fields).length) return { ok: false, error: 'Check the highlighted fields.', fields }

  const promoUpper = typeof promo === 'string' && promo ? promo.trim().toUpperCase() : null
  const validPromo = promoUpper && PROMOS[promoUpper] ? promoUpper : null
  const t = totals(lines, shipping, validPromo)
  const reference = `CF-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
  return { ok: true, data: { reference, total: t.total } }
}