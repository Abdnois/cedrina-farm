import { describe, expect, it } from 'vitest'

import { newReference, reviewOrder, stockShortfall, validatePromo, type CheckoutContact, type OrderInput } from './orders'
import { resolve, SEED_STOCK } from './pricing'

const contact: CheckoutContact = {
  name: 'Amina Rossi',
  email: 'amina.rossi@example.com',
  address: 'Via dei Limoni 12',
  city: 'Sorrento',
  postcode: '80067',
  country: 'Italy',
  note: '',
}

const order = (over: Partial<OrderInput> = {}): OrderInput => ({
  items: [{ slug: 'smeraldo', size: '190', qty: 1 }],
  shipping: 'standard',
  promo: null,
  contact,
  ...over,
})

describe('a valid order', () => {
  it('prices the lines, the delivery and the promo together', () => {
    const review = reviewOrder(
      order({ items: [{ slug: 'smeraldo', size: '190', qty: 2 }], shipping: 'express', promo: 'CEDRINA10' }),
    )
    expect(review.ok).toBe(true)
    if (!review.ok) return
    expect(review.order.subtotal).toBe(25)
    expect(review.order.discount).toBe(2.5)
    expect(review.order.shipping).toBe(12.9)
    expect(review.order.total).toBe(35.4)
    expect(review.order.count).toBe(2)
    expect(review.order.promo).toBe('CEDRINA10')
    expect(review.order.shippingId).toBe('express')
  })

  it('returns the customer fields it validated, trimmed', () => {
    const review = reviewOrder(order({ contact: { ...contact, name: '  Amina Rossi  ', email: ' amina.rossi@example.com ' } }))
    expect(review.ok).toBe(true)
    if (!review.ok) return
    expect(review.contact.name).toBe('Amina Rossi')
    expect(review.contact.email).toBe('amina.rossi@example.com')
  })

  it('issues a CF- reference, a different one each time', () => {
    const a = newReference()
    const b = newReference()
    expect(a).toMatch(/^CF-[A-Z0-9]{5}$/)
    expect(b).toMatch(/^CF-[A-Z0-9]{5}$/)
    expect(a).not.toBe(b)
  })

  it('clamps a line to the shop maximum', () => {
    const review = reviewOrder(order({ items: [{ slug: 'smeraldo', size: '190', qty: 99 }] }))
    expect(review.ok).toBe(true)
    if (!review.ok) return
    expect(review.order.items[0]?.qty).toBe(12)
  })
})

describe('an invalid email', () => {
  it('is reported on the field, not as a stock or bag problem', () => {
    const review = reviewOrder(order({ contact: { ...contact, email: 'nope' } }))
    expect(review.ok).toBe(false)
    if (review.ok) return
    expect(review.reason).toBe('fields')
    expect(review.error).toBe('Check the highlighted fields.')
    expect(review.fields).toEqual({ email: 'Enter a valid email address.' })
  })
})

describe('a contact for an address delivery', () => {
  it('needs a street, a town and a valid postcode', () => {
    const review = reviewOrder(order({ contact: { ...contact, address: '', city: '', postcode: 'x' } }))
    expect(review.ok).toBe(false)
    if (review.ok) return
    expect(review.fields).toEqual({
      address: 'Enter a street address.',
      city: 'Enter a town or city.',
      postcode: 'Enter a valid postcode.',
    })
  })

  it('needs a country the shop ships to', () => {
    const review = reviewOrder(order({ contact: { ...contact, country: 'Atlantis' } }))
    expect(review.ok).toBe(false)
    if (review.ok) return
    expect(review.fields).toEqual({ country: 'Choose a country we ship to.' })
  })
})

describe('invalid products', () => {
  it('leaves the bag empty when the slug is unknown', () => {
    const review = reviewOrder(order({ items: [{ slug: 'nope', size: '190', qty: 1 }] }))
    expect(review.ok).toBe(false)
    if (review.ok) return
    expect(review.reason).toBe('empty')
    expect(review.error).toBe('Your bag is empty.')
  })

  it('leaves the bag empty when the size is not sold for that product', () => {
    const review = reviewOrder(order({ items: [{ slug: 'limone', size: '190', qty: 1 }] }))
    expect(review.ok).toBe(false)
    if (review.ok) return
    expect(review.reason).toBe('empty')
  })

  it('ignores lines that are not lines at all', () => {
    const review = reviewOrder(order({ items: [{ slug: 'smeraldo', size: '190', qty: '2' }, 'x', null] }))
    expect(review.ok).toBe(false)
    if (review.ok) return
    expect(review.reason).toBe('empty')
  })

  it('spots an out-of-stock line even next to a valid one', () => {
    const review = reviewOrder(
      order({
        items: [
          { slug: 'smeraldo', size: '190', qty: 1 },
          { slug: 'sanguinelle', size: '3kg', qty: 10 },
        ],
      }),
    )
    expect(review.ok).toBe(false)
    if (review.ok) return
    expect(review.reason).toBe('stock')
    expect(review.error).toBe('Sorry, Sanguinelle is down to 4.')
  })
})

describe('out-of-stock quantities', () => {
  it('refuses more than the batch left', () => {
    const review = reviewOrder(order({ items: [{ slug: 'gelsi-neri', size: '240', qty: 6 }] }))
    expect(review.ok).toBe(false)
    if (review.ok) return
    expect(review.error).toBe('Sorry, Gelsi Neri is down to 5.')
  })

  it('refuses a sold-out product', () => {
    const review = reviewOrder(order({ items: [{ slug: 'caponata', size: '280', qty: 1 }] }))
    expect(review.ok).toBe(false)
    if (review.ok) return
    expect(review.error).toBe('Sorry, Caponata is sold out.')
  })

  it('allows exactly the quantity left', () => {
    const review = reviewOrder(order({ items: [{ slug: 'sanguinelle', size: '5kg', qty: 4 }] }))
    expect(review.ok).toBe(true)
  })

  it('reads the seeded table the stock route serves', () => {
    expect(SEED_STOCK['sanguinelle']).toBe(4)
    expect(stockShortfall(resolve([{ slug: 'sanguinelle', size: '3kg', qty: 5 }]))).toBe('Sorry, Sanguinelle is down to 4.')
    expect(stockShortfall(resolve([{ slug: 'sanguinelle', size: '3kg', qty: 4 }]))).toBeNull()
  })
})

describe('invalid promo codes', () => {
  it('are rejected with a reason', () => {
    expect(validatePromo('NOPE')).toEqual({ ok: false, reason: 'unknown', error: 'That code is not valid.' })
    expect(validatePromo('   ')).toEqual({ ok: false, reason: 'empty', error: 'Enter a code.' })
  })

  it('accepts a known code whatever its case and spacing', () => {
    expect(validatePromo('  cedrina10 ')).toEqual({ ok: true, code: 'CEDRINA10', percent: 10, label: '10% off your order' })
  })

  it('leave an order undiscounted instead of failing it', () => {
    const review = reviewOrder(order({ items: [{ slug: 'smeraldo', size: '190', qty: 2 }], promo: 'NOPE' }))
    expect(review.ok).toBe(true)
    if (!review.ok) return
    expect(review.order.promo).toBeNull()
    expect(review.order.discount).toBe(0)
    expect(review.order.total).toBe(31.9)
  })
})

describe('delivery calculations', () => {
  const five = [{ slug: 'smeraldo', size: '190', qty: 5 }] // 62.50

  it('charges standard delivery under the free threshold', () => {
    const review = reviewOrder(order({ items: [{ slug: 'smeraldo', size: '190', qty: 1 }] }))
    expect(review.ok).toBe(true)
    if (!review.ok) return
    expect(review.order.shipping).toBe(6.9)
    expect(review.order.total).toBe(19.4)
  })

  it('makes standard delivery free at the threshold', () => {
    const review = reviewOrder(order({ items: five }))
    expect(review.ok).toBe(true)
    if (!review.ok) return
    expect(review.order.shipping).toBe(0)
    expect(review.order.total).toBe(62.5)
  })

  it('measures the threshold after the discount', () => {
    const review = reviewOrder(order({ items: five, promo: 'CEDRINA10' }))
    expect(review.ok).toBe(true)
    if (!review.ok) return
    expect(review.order.discount).toBe(6.25)
    expect(review.order.shipping).toBe(6.9)
    expect(review.order.total).toBe(63.15)
  })

  it('always charges express', () => {
    const review = reviewOrder(order({ items: five, shipping: 'express' }))
    expect(review.ok).toBe(true)
    if (!review.ok) return
    expect(review.order.shipping).toBe(12.9)
    expect(review.order.total).toBe(75.4)
  })

  it('charges nothing for collection, and needs no address', () => {
    const review = reviewOrder(
      order({ shipping: 'pickup', contact: { ...contact, address: '', city: '', postcode: '' } }),
    )
    expect(review.ok).toBe(true)
    if (!review.ok) return
    expect(review.order.shipping).toBe(0)
    expect(review.order.total).toBe(12.5)
  })

  it('rejects a delivery option the shop does not offer', () => {
    const review = reviewOrder(order({ shipping: 'teleport' }))
    expect(review.ok).toBe(false)
    if (review.ok) return
    expect(review.fields).toEqual({ shipping: 'Choose a delivery option.' })
  })
})
