import { Plus } from 'lucide-react'
import { Link } from 'react-router'

import { img, type Product } from '../content'
import { cx } from '../lib/cx'
import { useStore } from '../lib/store'
import type { StockState } from '../lib/stock'
import { Badge, IconButton } from './ui'

/**
 * A product cut-out. Jars get their name printed on the label in CSS, so the
 * imagery stays wordless and the owner can rename products freely. Size it
 * with a height (or width for crates) on `className`.
 */
export function Jar({ product, className, eager, alt, speak }: { product: Product; className?: string; eager?: boolean; alt?: string; speak?: boolean }) {
  const n = product.name.length
  const nameSize = n > 20 ? 'text-[6.6cqw]' : n > 14 ? 'text-[8cqw]' : n > 10 ? 'text-[10cqw]' : 'text-[13cqw]'
  return (
    <span className={cx('relative block [container-type:size]', className)} style={{ aspectRatio: product.aspect }}>
      <img src={img(product.image)} alt={alt ?? `${product.name}, ${product.kind}`} loading={eager ? 'eager' : 'lazy'} draggable={false} className="absolute inset-0 size-full object-contain" />
      {product.label && (
        <span
          aria-hidden={!speak}
          className="absolute inset-x-[7%] flex -translate-y-1/2 flex-col items-center text-center font-serif leading-[0.95] [text-shadow:0_1px_5px_rgb(0_0_0/0.18)]"
          style={{ top: `${product.label.y}%`, color: product.label.color }}
        >
          <span className={cx('font-semibold uppercase tracking-[0.02em]', nameSize)}>{product.name}</span>{' '}
          <span className="mt-[2cqw] text-[6.2cqw] italic">{product.kind}</span>
        </span>
      )}
    </span>
  )
}

/** A jar standing on its label-coloured tile. */
export function JarTile({ product, className, tilt = 0, eager }: { product: Product; className?: string; tilt?: number; eager?: boolean }) {
  const box = product.category === 'Citrus'
  return (
    <div className={cx('relative grid place-items-center overflow-hidden [container-type:size]', className)} style={{ background: product.tint }}>
      <span aria-hidden className="absolute inset-x-[8%] bottom-[-36%] aspect-square rounded-full bg-white/25" />
      <span className="jar relative transition-transform duration-700 ease-out drop-shadow-[0_26px_26px_rgb(32_41_29/0.22)]" style={{ rotate: `${tilt}deg` }}>
        <Jar product={product} eager={eager} className={box ? 'w-[80cqw]' : 'h-[74cqh]'} />
      </span>
    </div>
  )
}

export function stockFor(state: StockState | undefined, slug: string): number | null {
  return state?.status === 'ready' ? (state.stock[slug] ?? 0) : null
}

export function ProductCard({ product, stock }: { product: Product; stock?: StockState }) {
  const { add, format, toast } = useStore()
  const n = stockFor(stock, product.slug)
  const soldOut = n === 0
  const from = product.sizes[0]
  return (
    <article className="group relative flex flex-col">
      <div className="relative overflow-hidden bg-ivory-2">
        <JarTile product={product} className="aspect-[4/5] [&_.jar]:group-hover:-translate-y-2.5 [&_.jar]:group-hover:rotate-[-3deg]" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
          {soldOut ? <Badge tone="forest">Sold out</Badge> : n !== null && n < 6 ? <Badge tone="ivory">Only {n} left</Badge> : product.badges[0] ? <Badge tone="ivory">{product.badges[0]}</Badge> : null}
        </div>
        <IconButton
          label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to bag`}
          size="md"
          disabled={soldOut}
          className="!absolute bottom-4 right-4 z-10 !border-0 !bg-forest !text-on-dark shadow-pill hov:!bg-citrus hov:!text-forest-deep"
          onClick={() => {
            add(product, from.id)
            toast(`${product.name} added to your bag`, 'success')
          }}
        >
          <Plus className="size-5" aria-hidden />
        </IconButton>
      </div>
      <div className="mt-4 border-t border-line pt-4">
        <h3 className="font-serif text-[24px] leading-[1.05] text-forest">
          <Link
            to={`/shop/${product.slug}`}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none [&:focus-visible]:after:outline-2 [&:focus-visible]:after:outline-offset-4 [&:focus-visible]:after:outline-terracotta-text"
          >
            {product.name}
          </Link>
        </h3>
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="min-w-0 text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">{product.kind}</p>
          <p className="shrink-0 text-[12px] font-semibold tabular-nums text-forest">{format(from.price)}</p>
        </div>
      </div>
    </article>
  )
}