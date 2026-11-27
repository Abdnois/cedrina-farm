import { Lock, Tag, Trash2, X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { Link, useNavigate, useParams } from 'react-router'

import { JarTile } from '../components/Cards'
import { Button, Container, Crumb, EmptyState, IconButton, Input, Notice, OptionCard, QtyStepper, Select, Textarea } from '../components/ui'
import { bag as copy, demo, order as orderCopy } from '../content'
import { post } from '../lib/api'
import { PROMOS } from '../lib/pricing'
import { staticDemo } from '../lib/runtime'
import { useStore } from '../lib/store'
import { useTitle } from '../lib/title'

type Contact = { name: string; email: string; address: string; city: string; postcode: string; country: string; note: string }
const blank: Contact = { name: '', email: '', address: '', city: '', postcode: '', country: 'Italy', note: '' }

export function Bag() {
  useTitle('Your bag')
  const store = useStore()
  const { summary, setQty, remove, format, shipping, setShipping, promo, setPromo, lines } = store
  const navigate = useNavigate()
  const [contact, setContact] = useState<Contact>(blank)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [sending, setSending] = useState(false)
  const [code, setCode] = useState('')
  const [promoState, setPromoState] = useState<{ s: 'idle' | 'loading' } | { s: 'error'; msg: string }>({ s: 'idle' })
  const errorRef = useRef<HTMLDivElement>(null)

  const field = (k: keyof Contact) => ({
    value: contact[k],
    error: errors[k],
    onChange: (e: { target: { value: string } }) => {
      setContact((c) => ({ ...c, [k]: e.target.value }))
      if (errors[k]) setErrors(({ [k]: _drop, ...rest }) => rest)
    },
  })

  const applyPromo = async () => {
    // The static demo has no /api/promo, so no code can be validated.
    if (staticDemo) return
    setPromoState({ s: 'loading' })
    const r = await post<{ code: string }>('/api/promo', { code })
    if (r.ok) {
      setPromo(r.data.code)
      setCode('')
      setPromoState({ s: 'idle' })
    } else setPromoState({ s: 'error', msg: r.error })
  }

  const placeOrder = async (e: FormEvent) => {
    e.preventDefault()
    // Static demo: nothing is submitted, so no reference is invented and no
    // personal details leave the page.
    if (staticDemo) return
    setSending(true)
    setFormError('')
    const r = await post<{ reference: string; total: number }>('/api/order', { items: lines, shipping, promo, contact })
    setSending(false)
    if (!r.ok) {
      flushSync(() => {
        setErrors(r.fields ?? {})
        setFormError(r.error)
      })
      const first = document.querySelector<HTMLElement>('main [aria-invalid="true"]')
      ;(first ?? errorRef.current)?.focus()
      return
    }
    store.addOrder({
      reference: r.data.reference,
      createdAt: new Date().toISOString(),
      name: contact.name,
      email: contact.email,
      address: shipping === 'pickup' ? 'Collect at the farm' : `${contact.address}, ${contact.postcode} ${contact.city}, ${contact.country}`,
      shipping: summary.option.label,
      total: summary.total,
      currency: store.currency,
      items: summary.items.map((i) => ({ name: i.product.name, size: i.sizeInfo.label, qty: i.qty })),
    })
    store.clear()
    setPromo(null)
    navigate(`/order/${r.data.reference}`)
  }

  if (summary.items.length === 0) {
    return (
      <Container className="pb-28 pt-12 md:pt-16">
        <h1 className="font-serif text-[52px] text-wine md:text-[68px]">{copy.title}</h1>
        <div className="mt-10">
          <EmptyState title={copy.empty.title} body={copy.empty.body} action={<Button to="/shop">{copy.empty.cta}</Button>} />
        </div>
        <OrderHistory />
      </Container>
    )
  }

  const pickup = shipping === 'pickup'
  const left = copy.freeOver - (summary.subtotal - summary.discount)

  return (
    <Container className="pb-28 pt-8">
      <Crumb to="/shop">Keep shopping</Crumb>
      <h1 className="mt-4 font-serif text-[52px] leading-none text-wine md:text-[68px]">{copy.title}</h1>
      <form onSubmit={placeOrder} noValidate className="mt-10 grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
        <div className="flex flex-col gap-12">
          <section aria-labelledby="lines-h">
            <h2 id="lines-h" className="sr-only">
              Items
            </h2>
            <ul className="divide-y divide-line border-y border-line">
              {summary.items.map((i) => (
                <li key={i.slug + i.size} className="flex gap-4 py-5 sm:gap-6">
                  <Link to={`/shop/${i.slug}`} className="shrink-0 rounded-field">
                    <JarTile product={i.product} className="size-24 rounded-field sm:size-28" />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <p className="font-serif text-[24px] leading-tight text-wine">{i.product.name}</p>
                      <p className="text-[14px] text-muted">
                        {i.product.kind} · {i.sizeInfo.label} · {format(i.sizeInfo.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <QtyStepper size="sm" label={`Quantity of ${i.product.name}`} value={i.qty} onChange={(n) => setQty(i.slug, i.size, n)} />
                      <p className="w-20 text-right font-semibold tabular-nums text-wine">{format(i.lineTotal)}</p>
                      <IconButton label={`Remove ${i.product.name}`} tone="cream" onClick={() => remove(i.slug, i.size)}>
                        <Trash2 className="size-4" aria-hidden />
                      </IconButton>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <fieldset>
            <legend className="font-serif text-[30px] text-wine">{copy.shipping}</legend>
            {/* Ahead of the choices: this is the warning that changes whether
                an order can be delivered at all. */}
            {contact.country === 'Bangladesh' && !pickup && (
              <div className="mt-4">
                <Notice tone="error">{copy.bangladeshNotice}</Notice>
              </div>
            )}
            <div className="mt-4 flex flex-col gap-2">
              {copy.shippingOptions.map((o) => (
                <OptionCard
                  key={o.id}
                  name="shipping"
                  value={o.id}
                  checked={shipping === o.id}
                  onChange={setShipping}
                  title={o.label}
                  detail={
                    <>
                      {o.id === 'standard' && summary.free ? copy.free : o.price === 0 ? copy.free : format(o.price)}
                      {staticDemo && o.price !== 0 && <span> (est.)</span>}
                    </>
                  }
                />
              ))}
            </div>
            {errors.shipping && <p className="mt-2 text-[13px] font-medium text-danger">{errors.shipping}</p>}
          </fieldset>

          <fieldset className="flex flex-col gap-4">
            <legend className="font-serif text-[30px] text-wine">{copy.detailsTitle}</legend>
            {staticDemo && (
              <div className="mt-4">
                <Notice tone="info">{demo.checkout.detailsLocked}</Notice>
              </div>
            )}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input label={copy.fields.name} autoComplete="name" disabled={staticDemo} {...field('name')} />
              <Input label={copy.fields.email} type="email" autoComplete="email" disabled={staticDemo} {...field('email')} />
            </div>
            {!pickup && (
              <>
                <Input label={copy.fields.address} autoComplete="street-address" disabled={staticDemo} {...field('address')} />
                <div className="grid gap-4 sm:grid-cols-3">
                  <Input label={copy.fields.city} autoComplete="address-level2" disabled={staticDemo} {...field('city')} />
                  <Input label={copy.fields.postcode} autoComplete="postal-code" disabled={staticDemo} {...field('postcode')} />
                  <Select label={copy.fields.country} autoComplete="country-name" {...field('country')}>
                    {copy.countries.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </Select>
                </div>
              </>
            )}
            {pickup && (
              <Select label={copy.fields.country} {...field('country')}>
                {copy.countries.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
            )}
            <Textarea label={copy.fields.note} maxLength={200} disabled={staticDemo} {...field('note')} />
          </fieldset>
        </div>

        <aside aria-labelledby="sum-h" className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-panel bg-wine p-6 text-on-dark on-dark md:p-8">
            <h2 id="sum-h" className="font-serif text-[30px]">
              {copy.summary}
            </h2>
            {staticDemo && <p className="mt-2 text-[13px] font-semibold text-butter-yellow">{demo.checkout.estimate}</p>}
            <p className="mt-4 text-[14px] text-on-dark-muted">{pickup ? 'Collect from the farm kitchen, Saturdays 9–12.' : left > 0 ? copy.freeNote(format(left)) : copy.freeDone}</p>
            <dl className="mt-6 flex flex-col gap-3 border-t border-on-dark/20 pt-6 text-[15px]">
              <div className="flex justify-between">
                <dt className="text-on-dark-muted">
                  {staticDemo ? copy.estimatedSubtotal : copy.subtotal} ({summary.count})
                </dt>
                <dd className="tabular-nums">{format(summary.subtotal)}</dd>
              </div>
              {summary.discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-on-dark-muted">
                    {copy.discount} ({promo})
                  </dt>
                  <dd className="tabular-nums">−{format(summary.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-on-dark-muted">{copy.shipping}</dt>
                <dd className="tabular-nums">{summary.shipping === 0 ? copy.free : format(summary.shipping)}</dd>
              </div>
              <div className="mt-2 flex items-baseline justify-between border-t border-on-dark/20 pt-4">
                <dt className="font-serif text-[22px]">{staticDemo ? copy.estimatedTotal : copy.total}</dt>
                <dd className="font-serif text-[34px] tabular-nums">{format(summary.total)}</dd>
              </div>
            </dl>

            <div className="mt-6">
              {staticDemo ? (
                <PromoOff />
              ) : promo ? (
                <div className="flex items-center justify-between rounded-control bg-maroon-deep/40 py-1 pl-4 pr-1">
                  <span className="flex items-center gap-2 text-[14px] font-semibold">
                    <Tag className="size-4 text-flame" aria-hidden /> {promo}: {PROMOS[promo]?.label}
                  </span>
                  <IconButton label="Remove promo code" tone="dark" onClick={() => setPromo(null)}>
                    <X className="size-4" aria-hidden />
                  </IconButton>
                </div>
              ) : (
                <PromoForm code={code} setCode={setCode} state={promoState} onApply={applyPromo} />
              )}
            </div>

            {staticDemo && (
              <div className="mt-6">
                <Notice tone="info">{demo.checkout.body}</Notice>
              </div>
            )}
            <div ref={errorRef} tabIndex={-1} className="mt-6 outline-none">
              {formError && <Notice tone="error">{formError}</Notice>}
            </div>
            <Button type="submit" size="lg" variant="cream" loading={sending} disabled={staticDemo} className="mt-4 w-full">
              {staticDemo ? (
                demo.checkout.label
              ) : (
                <>
                  <Lock className="size-4" aria-hidden /> {copy.place} · {format(summary.total)}
                </>
              )}
            </Button>
            <p className="mt-3 text-center text-[13px] text-on-dark-muted">{copy.demo}</p>
          </div>
        </aside>
      </form>
    </Container>
  )
}

// The static demo cannot reach /api/promo, so the field is shown disabled and
// explains why rather than accepting a code it could not validate.
function PromoOff() {
  return (
    <div>
      <label htmlFor="promo" className="text-[13px] font-semibold">
        {copy.promoLabel}
      </label>
      <div className="mt-1.5 flex gap-2">
        <input
          id="promo"
          disabled
          placeholder={copy.promoHint}
          aria-describedby="promo-off"
          className="h-11 min-w-0 flex-1 cursor-not-allowed rounded-control border-[1.5px] border-on-dark/20 bg-transparent px-4 text-[15px] uppercase text-on-dark-muted placeholder:text-on-dark-muted/70"
        />
        <Button variant="ghost" disabled>
          {copy.promoApply}
        </Button>
      </div>
      <p id="promo-off" className="mt-2 text-[13px] text-on-dark-muted">
        {demo.promo}
      </p>
    </div>
  )
}

// The promo field lives inside the checkout form, so it submits on its own
// button rather than nesting a form.
function PromoForm({ code, setCode, state, onApply }: { code: string; setCode: (v: string) => void; state: { s: string; msg?: string }; onApply: () => void }) {
  return (
    <div>
      <label htmlFor="promo" className="text-[13px] font-semibold">
        {copy.promoLabel}
      </label>
      <div className="mt-1.5 flex gap-2">
        <input
          id="promo"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              onApply()
            }
          }}
          placeholder={copy.promoHint}
          aria-invalid={state.s === 'error' || undefined}
          aria-describedby={state.s === 'error' ? 'promo-err' : undefined}
          className="h-11 min-w-0 flex-1 rounded-control border-[1.5px] border-on-dark/40 bg-transparent px-4 text-[15px] uppercase text-on-dark placeholder:normal-case placeholder:text-on-dark-muted focus-visible:border-on-dark"
        />
        <Button variant="ghost" loading={state.s === 'loading'} onClick={() => onApply()}>
          {copy.promoApply}
        </Button>
      </div>
      {state.s === 'error' && (
        <p id="promo-err" role="alert" className="mt-2 text-[13px] font-semibold text-[#ffc2ab]">
          {state.msg}
        </p>
      )}
    </div>
  )
}

function OrderHistory() {
  const { orders, format } = useStore()
  if (!orders.length) return null
  return (
    <section className="mt-16">
      <h2 className="font-serif text-[30px] text-wine">{orderCopy.history}</h2>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {orders.map((o) => (
          <li key={o.reference}>
            <Link to={`/order/${o.reference}`} className="flex min-h-14 flex-wrap items-center justify-between gap-2 py-3 hover:text-flame-text">
              <span className="font-semibold text-wine">{o.reference}</span>
              <span className="text-[14px] text-muted">
                {new Date(o.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · {o.items.reduce((n, i) => n + i.qty, 0)} items · {format(o.total)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function OrderConfirmed() {
  const { reference } = useParams()
  const { orders } = useStore()
  const o = orders.find((x) => x.reference === reference)
  useTitle(o ? `Order ${o.reference}` : 'Order not found')
  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
      {o ? (
        <>
          <p className="font-serif text-[96px] italic leading-none text-flame-text md:text-[140px]">{orderCopy.title}</p>
          <p className="mt-6 max-w-lg text-[17px] text-muted">{orderCopy.body}</p>
          <div className="mt-10 w-full max-w-md rounded-card bg-paper p-6 text-left shadow-card">
            <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-flame-text">{orderCopy.reference}</p>
            <p className="mt-1 font-serif text-[30px] text-wine">{o.reference}</p>
            <ul className="mt-4 divide-y divide-line border-y border-line text-[15px]">
              {o.items.map((i) => (
                <li key={i.name + i.size} className="flex justify-between py-2">
                  <span>
                    {i.qty} × {i.name}
                  </span>
                  <span className="text-muted">{i.size}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[14px] text-muted">
              {o.shipping} · {o.address}
            </p>
            <p className="mt-1 text-[14px] text-muted">Confirmation to {o.email}</p>
          </div>
        </>
      ) : (
        <h1 className="font-serif text-[40px] text-wine">{orderCopy.missing}</h1>
      )}
      {o && <h1 className="sr-only">Order {o.reference} confirmed</h1>}
      <div className="mt-10">
        <Button to="/shop">{orderCopy.again}</Button>
      </div>
    </Container>
  )
}
