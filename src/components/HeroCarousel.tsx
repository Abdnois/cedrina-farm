import { ArrowLeft, ArrowRight } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { Link } from 'react-router'

import { heroOrder, home, img, products, type Product } from '../content'
import { useStore } from '../lib/store'
import { Jar } from './Cards'
import { Button } from './ui'

// The hero: a sunlit Mediterranean grove, editorial type, and a small
// product panel that cycles through the pantry. Arrows, dots, swipe and
// auto-advance all move the same selection.

const jars = heroOrder.map((s) => products.find((p) => p.slug === s)).filter((p): p is Product => !!p)

export function HeroCarousel({ onScroll }: { onScroll: () => void }) {
  const [active, setActive] = useState(0)
  const [direction, setDirection] = useState(1)
  const [paused, setPaused] = useState(false)
  const reduce = useReducedMotion()
  const { format } = useStore()
  const n = jars.length
  const touch = useRef<number | null>(null)
  const drag = useRef<{ x: number; y: number; id: number; moved: boolean; captured: boolean } | null>(null)
  const swallowClick = useRef(false)

  const go = useCallback(
    (delta: number) => {
      setDirection(delta >= 0 ? 1 : -1)
      setActive((a) => (a + delta + n) % n)
    },
    [n],
  )

  const select = (index: number) => {
    setDirection(index >= active ? 1 : -1)
    setActive(index)
  }

  const onDragStart = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    drag.current = { x: event.clientX, y: event.clientY, id: event.pointerId, moved: false, captured: false }
    setPaused(true)
  }

  const onDragMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = drag.current
    if (!current || current.id !== event.pointerId) return
    if (Math.abs(event.clientX - current.x) > 10 || Math.abs(event.clientY - current.y) > 10) {
      current.moved = true
      if (!current.captured) {
        // Capture only once a real drag begins, so ordinary clicks on the card
        // and its arrow buttons are not retargeted away from their handlers.
        try {
          event.currentTarget.setPointerCapture(event.pointerId)
          current.captured = true
        } catch {
          // Synthetic pointers and a few older browsers cannot be captured.
        }
      }
    }
  }

  const onDragEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = drag.current
    if (!current || current.id !== event.pointerId) return
    const dx = event.clientX - current.x
    const dy = event.clientY - current.y
    if (current.captured) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId)
      } catch {
        // The browser may have already released it.
      }
    }
    drag.current = null
    if (current.moved && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      swallowClick.current = true
      go(dx < 0 ? 1 : -1)
      window.setTimeout(() => {
        swallowClick.current = false
      }, 400)
    }
  }

  const onPanelKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      go(event.key === 'ArrowRight' ? 1 : -1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      select(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      select(n - 1)
    }
  }

  useEffect(() => {
    if (paused || reduce) return
    const t = window.setInterval(() => go(1), 7000)
    return () => window.clearInterval(t)
  }, [paused, reduce, go])

  const featured = jars[active]

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured pantry"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-forest-deep text-on-dark lg:max-h-[920px] lg:min-h-[780px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return
        const dx = e.changedTouches[0].clientX - touch.current
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
        touch.current = null
      }}
    >
      <img
        src={img('farm-hill')}
        alt="Citrus trees and a stone farmhouse on a hillside above the sea at sunset"
        className="absolute inset-0 size-full object-cover object-[58%_50%]"
        fetchPriority="high"
      />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgb(22_29_20/0.9)_0%,rgb(22_29_20/0.62)_42%,rgb(22_29_20/0.12)_75%,rgb(22_29_20/0.38)_100%)]" />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,rgb(18_24_16/0.82)_0%,transparent_46%)]" />

      <div className="relative mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end px-5 pb-12 pt-28 md:px-12 md:pb-16 md:pt-32">
        <div className="grid gap-10 lg:grid-cols-[1fr_320px] lg:items-end lg:gap-16">
          <div className="max-w-[780px]">
            <motion.p initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-[10px] font-semibold uppercase tracking-[0.26em] text-citrus">
              {home.hero.eyebrow}
            </motion.p>
            <motion.h1
              initial={reduce ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 text-balance font-serif text-[44px] leading-[0.96] tracking-[-0.02em] min-[360px]:text-[50px] sm:text-[64px] md:text-[76px] lg:text-[92px]"
            >
              {home.hero.title} <em className="text-citrus-light">{home.hero.titleAccent}</em>
            </motion.h1>
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.18 }}
              className="mt-6 max-w-[34rem] text-[16px] leading-[1.7] text-on-dark/80 md:text-[17px]"
            >
              {home.hero.body}
            </motion.p>
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.26 }}
              className="mt-9 flex flex-wrap gap-3"
            >
              <Button to="/shop" variant="light">
                {home.hero.primary}
              </Button>
              <Button to="/farm" variant="ghost">
                {home.hero.secondary}
              </Button>
            </motion.div>
          </div>

          <motion.div initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }} className="w-full max-w-[420px] lg:w-[320px]">
            <div
              role="group"
              aria-label="Featured product carousel. Use the left and right arrow keys to browse."
              tabIndex={0}
              onKeyDown={onPanelKeyDown}
              onPointerDown={onDragStart}
              onPointerMove={onDragMove}
              onPointerUp={onDragEnd}
              onPointerCancel={() => (drag.current = null)}
              onClickCapture={(event) => {
                if (swallowClick.current) {
                  event.preventDefault()
                  event.stopPropagation()
                  swallowClick.current = false
                }
              }}
              style={{ touchAction: 'pan-y', userSelect: 'none' }}
              className="border border-on-dark/20 bg-ivory text-forest shadow-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-citrus"
            >
              <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
                <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-terracotta-text">{home.hero.featured}</span>
                <span className="text-[10px] tabular-nums text-muted">
                  {String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
                </span>
              </div>
              <motion.div
                key={featured.slug}
                initial={reduce ? false : { opacity: 0, x: direction * 18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link to={`/shop/${featured.slug}`} className="group flex min-h-[132px] items-center gap-4 p-3">
                  <span className="grid size-[92px] shrink-0 place-items-center overflow-hidden" style={{ background: featured.tint }}>
                    <Jar product={featured} eager alt="" className="h-[84%]" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-serif text-[23px] leading-none text-forest">{featured.name}</span>
                    <span className="mt-1.5 block text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">{featured.kind}</span>
                    <span className="mt-2 line-clamp-2 block text-[11.5px] leading-snug text-muted">{featured.short}</span>
                    <span className="mt-2 block text-[12px] font-semibold text-forest">{format(featured.sizes[0].price)}</span>
                  </span>
                </Link>
              </motion.div>
              <div className="flex border-t border-line">
                <button type="button" onClick={() => go(-1)} aria-label="Previous product" className="grid h-11 w-1/2 place-items-center border-r border-line transition-colors hover:bg-ivory-2">
                  <ArrowLeft className="size-4" aria-hidden />
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Next product" className="grid h-11 w-1/2 place-items-center transition-colors hover:bg-ivory-2">
                  <ArrowRight className="size-4" aria-hidden />
                </button>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-[9px] uppercase tracking-[0.18em] text-on-dark/65">{home.hero.note}</p>
              <div className="-mr-1.5 flex items-center gap-0.5">
                {jars.map((p, i) => (
                  <button
                    key={p.slug}
                    type="button"
                    aria-label={`Show ${p.name}`}
                    aria-current={active === i || undefined}
                    onClick={() => select(i)}
                    className="group grid h-7 w-4 place-items-center"
                  >
                    <span
                      aria-hidden
                      className={`h-1 transition-all duration-300 ${active === i ? 'w-4 bg-citrus' : 'w-1.5 bg-on-dark/35 group-hover:bg-on-dark/60'}`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        <p className="sr-only" aria-live="polite">
          Showing {featured.name}, {featured.kind}. {active + 1} of {n}.
        </p>

        <button
          type="button"
          onClick={onScroll}
          className="mt-10 inline-flex w-fit items-center gap-3 text-[9.5px] font-semibold uppercase tracking-[0.24em] text-on-dark/70 transition-colors hover:text-citrus"
        >
          <span aria-hidden className="h-px w-8 bg-current" />
          {home.hero.scroll}
        </button>
      </div>
    </section>
  )
}
