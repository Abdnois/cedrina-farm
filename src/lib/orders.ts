import { bag } from '../content'
import { PROMOS, resolve, SEED_STOCK, totals, type Line } from './pricing'

/** The shop's business rules, in one place.
 *
 *  Both the Cloudflare Worker (`src/worker/index.ts`) and the static build's
 *  adapter (`src/lib/backend.ts`) call these functions, so a rule can only be
 *  changed once. What differs is the surroundings: the Worker parses requests,
 *  answers with status codes and is the authority; the adapter keeps a
 *  demonstration order in the browser. Neither re-implements a rule. */

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
/** Postcodes, not addresses: letters, digits, spaces and hyphens. */
export const POSTCODE = /^[A-Za-z0-9 -]{3,10}$/

export type CheckoutContact = {
  name: string
  email: string
  address: string
  city: string
  postcode: string
  country: string
  note: string
}

export type ResolvedItem = ReturnType<typeof resolve>[number]

export type OrderSummary = {
  items: ResolvedItem[]
  subtotal: number
  discount: number
  shipping: number
  total: number
  count: number
  shippingId: string
  promo: string | null
}

export type OrderInput = {
  items: unknown
  shipping: unknown
  promo: unknown
  contact: unknown
}

export type OrderReview =
  | { ok: true; order: OrderSummary; contact: CheckoutContact }
  | { ok: false; reason: 'empty' | 'stock' | 'fields'; error: string; fields?: Record<string, string> }

export const isEmail = (value: string) => EMAIL.test(value)

/** The delivery option for an id, or undefined when it is not on offer. */
export const deliveryOption = (id: string) => bag.shippingOptions.find((o) => o.id === id)

/** Units the shop can still send for a product. */
export const stockOf = (slug: string) => SEED_STOCK[slug] ?? 0

/** Promo codes: an empty field, an unknown code, or the code and its rate. */
export function validatePromo(codeRaw: unknown): { ok: true; code: string; percent: number; label: string } | { ok: false; reason: 'empty' | 'unknown'; error: string } {
  const code = typeof codeRaw === 'string' ? codeRaw.trim().toUpperCase().slice(0, 40) : ''
  if (!code) return { ok: false, reason: 'empty', error: 'Enter a code.' }
  const promo = PROMOS[code]
  if (!promo) return { ok: false, reason: 'unknown', error: 'That code is not valid.' }
  return { ok: true, code, ...promo }
}

/** Every submitted contact field, as plain trimmed strings. */
export function normalizeContact(raw: unknown): CheckoutContact {
  const source = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const text = (key: string, max = 200) => (typeof source[key] === 'string' ? (source[key] as string).trim().slice(0, max) : '')
  return {
    name: text('name'),
    email: text('email'),
    address: text('address'),
    city: text('city'),
    postcode: text('postcode'),
    country: text('country'),
    note: text('note', 1000),
  }
}

/** Customer and delivery fields, keyed by field name for the checkout form.
 *  A pickup order needs no street address, town or postcode. */
export function validateContact(contact: CheckoutContact, shipping: string): Record<string, string> {
  const fields: Record<string, string> = {}
  const pickup = shipping === 'pickup'
  if (contact.name.length < 2) fields.name = 'Tell us your name.'
  if (!isEmail(contact.email)) fields.email = 'Enter a valid email address.'
  if (!pickup && contact.address.length < 4) fields.address = 'Enter a street address.'
  if (!pickup && contact.city.length < 2) fields.city = 'Enter a town or city.'
  if (!pickup && !POSTCODE.test(contact.postcode)) fields.postcode = 'Enter a valid postcode.'
  if (!bag.countries.includes(contact.country)) fields.country = 'Choose a country we ship to.'
  if (!deliveryOption(shipping)) fields.shipping = 'Choose a delivery option.'
  return fields
}

/** Submitted lines, filtered to shapes the shop understands and capped. */
export function parseLines(raw: unknown): Line[] {
  const list = Array.isArray(raw) ? raw : []
  return list
    .filter((l): l is Line => !!l && typeof l === 'object' && typeof (l as Line).slug === 'string' && typeof (l as Line).size === 'string' && typeof (l as Line).qty === 'number')
    .slice(0, 40)
}

/** The first line the shop cannot fill, as a sentence, or null. */
export function stockShortfall(items: ResolvedItem[]): string | null {
  const short = items.find((i) => stockOf(i.slug) < i.qty)
  if (!short) return null
  const left = stockOf(short.slug)
  return `Sorry, ${short.product.name} is ${left ? `down to ${left}` : 'sold out'}.`
}

/** One review of a whole order: lines, stock, contact, promo and totals.
 *
 *  The Worker runs it on every submitted order and never trusts the browser's
 *  own preview; the adapter runs the same function to answer locally. */
export function reviewOrder(input: OrderInput): OrderReview {
  const shipping = typeof input.shipping === 'string' ? input.shipping : ''
  const contact = normalizeContact(input.contact)
  const fields = validateContact(contact, shipping)
  const lines = parseLines(input.items)
  const items = resolve(lines)
  if (!items.length) return { ok: false, reason: 'empty', error: 'Your bag is empty.' }
  const short = stockShortfall(items)
  if (short) return { ok: false, reason: 'stock', error: short }
  if (Object.keys(fields).length) return { ok: false, reason: 'fields', error: 'Check the highlighted fields.', fields }

  const promoCheck = validatePromo(input.promo)
  const promo = promoCheck.ok ? promoCheck.code : null
  const t = totals(lines, shipping, promo)
  return {
    ok: true,
    contact,
    order: {
      items: t.items,
      subtotal: t.subtotal,
      discount: t.discount,
      shipping: t.shipping,
      total: t.total,
      count: t.count,
      shippingId: t.option.id,
      promo,
    },
  }
}

/** An order reference: `CF-` and five characters. */
export const newReference = () => `CF-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
