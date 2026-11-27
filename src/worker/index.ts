import { Hono } from 'hono'

import { isEmail, newReference, reviewOrder, validatePromo } from '../lib/orders'
import { SEED_STOCK } from '../lib/pricing'

// The Worker in front of the shop. Stock, promo codes, orders and the
// newsletter answer JSON here. Nothing is stored: wire /api/order to your
// payment provider and /api/subscribe to your email tool.
//
// The rules themselves live in src/lib/orders.ts, shared with the static
// build's adapter. This file owns the transport: parsing, status codes and
// answers. Every submitted order is reviewed here from scratch, whatever the
// browser already checked.
type Env = { ASSETS: Fetcher }

const app = new Hono<{ Bindings: Env }>()

// Browsers on these origins may call the API: the GitHub Pages storefront and
// a local dev server. The Worker's own pages are always allowed, because a
// same-origin POST still carries an Origin header. Anything else is refused.
const ALLOWED_ORIGINS = ['https://abdnois.github.io', 'http://localhost:5306']

app.use('/api/*', async (c, next) => {
  const origin = c.req.header('origin')
  if (!origin) {
    if (c.req.method === 'OPTIONS') return c.body(null, 204)
    await next()
    return
  }

  const self = new URL(c.req.url).origin
  const allowed = origin === self || ALLOWED_ORIGINS.includes(origin.toLowerCase())
  if (!allowed) return c.json({ error: 'Origin not allowed.' }, 403)

  c.header('Access-Control-Allow-Origin', origin)
  c.header('Vary', 'Origin')
  c.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  c.header('Access-Control-Allow-Headers', 'Content-Type')
  c.header('Access-Control-Max-Age', '600')
  if (c.req.method === 'OPTIONS') return c.body(null, 204)
  await next()
})

type Body = Record<string, unknown>
const read = async (req: Request): Promise<Body> => {
  try {
    const v: unknown = await req.json()
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Body) : {}
  } catch {
    return {}
  }
}
const str = (b: Body, key: string, max = 200) => (typeof b[key] === 'string' ? (b[key] as string).trim().slice(0, max) : '')

// Seed stock levels per product. 0 = sold out, below 6 = "only N left".
const STOCK = SEED_STOCK

app.get('/api/health', (c) => c.json({ ok: true }))

app.get('/api/stock', (c) => c.json({ stock: STOCK }))

app.post('/api/promo', async (c) => {
  const check = validatePromo(str(await read(c.req.raw), 'code', 40))
  if (!check.ok) return c.json({ error: check.error }, 400)
  const { code, percent, label } = check
  return c.json({ code, percent, label })
})

app.post('/api/order', async (c) => {
  const b = await read(c.req.raw)
  const review = reviewOrder({ items: b.items, shipping: b.shipping, promo: b.promo, contact: b.contact })
  if (!review.ok) {
    const status = review.reason === 'stock' ? 409 : 400
    return c.json({ error: review.error, fields: review.fields }, status)
  }
  return c.json({ reference: newReference(), total: review.order.total })
})

app.post('/api/subscribe', async (c) => {
  const email = str(await read(c.req.raw), 'email')
  if (!isEmail(email)) return c.json({ error: 'Enter a valid email address.' }, 400)
  return c.json({ ok: true })
})

app.all('/api/*', (c) => c.json({ error: 'Not found' }, 404))

app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
