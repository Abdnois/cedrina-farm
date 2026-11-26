import { Check, Leaf, Truck } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'

import { JarTile, ProductCard, stockFor } from '../components/Cards'
import { Badge, Button, Container, Crumb, OptionCard, QtyStepper, Skeleton } from '../components/ui'
import { productPage as copy, products } from '../content'
import { productBySlug } from '../lib/pricing'
import { useStock } from '../lib/stock'
import { useStore } from '../lib/store'
import { useTitle } from '../lib/title'
import { NotFound } from './NotFound'

export function ProductPage() {
  const { slug = '' } = useParams()
  const product = productBySlug(slug)
  useTitle(product?.name ?? 'Not found')
  if (!product) return <NotFound message={copy.notFound} />
  return <ProductView key={product.slug} slug={product.slug} />
}

function ProductView({ slug }: { slug: string }) {
  const product = productBySlug(slug)!
  const { add, format, toast, setBagOpen } = useStore()
  const stock = useStock()
  const [size, setSize] = useState(product.sizes[0].id)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const n = stockFor(stock, product.slug)
  const soldOut = n === 0
  const price = product.sizes.find((s) => s.id === size)!.price
  const related = products.filter((p) => p.category === product.category && p.slug !== product.slug).slice(0, 4)

  const onAdd = () => {
    add(product, size, qty)
    setAdded(true)
    toast(`${qty} × ${product.name} added to your bag`, 'success')
    window.setTimeout(() => setAdded(false), 2200)
  }

  return (
    <>
      <Container className="pt-8">
        <Crumb to="/shop">The collection</Crumb>
      </Container>
      <Container className="grid gap-10 pb-24 pt-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        <div className="lg:sticky lg:top-6 lg:self-start">
          <JarTile product={product} eager tilt={-3} className="aspect-[4/5]" />
          <div className="mt-3 flex items-center justify-between gap-4 text-[9px] uppercase tracking-[0.18em] text-muted">
            <span>{product.season}</span>
            <span>Small batch · Hand packed</span>
          </div>
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap gap-1.5">
            {product.badges.map((b) => (
              <Badge key={b}>{b}</Badge>
            ))}
          </div>
          <h1 className="mt-6 text-balance font-serif text-[50px] leading-[0.96] text-forest md:text-[74px]">{product.name}</h1>
          <p className="mt-3 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-terracotta-text">{product.kind}</p>
          <p className="mt-7 font-serif text-[32px] tabular-nums text-forest">{format(price)}</p>
          <p className="mt-6 max-w-xl text-[16px] leading-[1.75] text-muted">{product.description}</p>

          <fieldset className="mt-9">
            <legend className="text-[10px] font-semibold uppercase tracking-[0.2em] text-forest">{copy.sizes}</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {product.sizes.map((s) => (
                <OptionCard key={s.id} name="size" value={s.id} checked={size === s.id} onChange={setSize} title={s.label} detail={format(s.price)} />
              ))}
            </div>
          </fieldset>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <QtyStepper label={copy.quantity} value={qty} onChange={setQty} max={n !== null && n > 0 ? Math.min(12, n) : 12} />
            <Button size="lg" className="min-w-56 flex-1" disabled={soldOut} onClick={onAdd}>
              {soldOut ? (
                copy.soldOut
              ) : added ? (
                <>
                  <Check className="size-4" aria-hidden /> {copy.added}
                </>
              ) : (
                `${copy.add} · ${format(price * qty)}`
              )}
            </Button>
          </div>
          {added && (
            <button type="button" onClick={() => setBagOpen(true)} className="mt-3 inline-flex min-h-10 items-center self-start border-b border-terracotta-text text-[10px] font-semibold uppercase tracking-[0.18em] text-terracotta-text">
              View your bag
            </button>
          )}

          <p className="mt-5 flex min-h-6 items-center gap-2 text-[13px] font-medium" aria-live="polite">
            {stock.status === 'loading' ? (
              <>
                <Skeleton className="h-4 w-44 !rounded-full" />
                <span className="sr-only">{copy.checking}</span>
              </>
            ) : stock.status === 'error' ? (
              <span className="text-muted">{copy.inStock}</span>
            ) : soldOut ? (
              <span className="text-danger">{copy.soldOut}. The next batch is in the pan.</span>
            ) : n !== null && n < 6 ? (
              <span className="text-terracotta-text">{copy.lowStock(n)}</span>
            ) : (
              <span className="flex items-center gap-2 text-success">
                <Truck className="size-4" aria-hidden /> {copy.inStock}
              </span>
            )}
          </p>

          <dl className="mt-10 divide-y divide-line border-y border-line">
            <div className="grid gap-2 py-5 sm:grid-cols-[170px_1fr]">
              <dt className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-forest">{copy.ingredients}</dt>
              <dd className="text-[15px] leading-relaxed text-muted">{product.ingredients}</dd>
            </div>
            <div className="grid gap-2 py-5 sm:grid-cols-[170px_1fr]">
              <dt className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-forest">{copy.pairings}</dt>
              <dd className="flex flex-wrap gap-1.5">
                {product.pairings.map((p) => (
                  <Badge key={p} tone="olive">
                    {p}
                  </Badge>
                ))}
              </dd>
            </div>
            <div className="grid gap-2 py-5 sm:grid-cols-[170px_1fr]">
              <dt className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-forest">Season</dt>
              <dd className="flex items-center gap-2 text-[15px] text-muted">
                <Leaf className="size-4 text-olive" aria-hidden /> {product.season}
              </dd>
            </div>
          </dl>
        </div>
      </Container>

      <section className="py-20 md:py-24">
        <Container>
          <h2 className="font-serif text-[38px] leading-none text-forest md:text-[46px]">{copy.related}</h2>
          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} stock={stock} />
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}
