import { ShoppingBag, Trash2, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState, type FormEvent } from 'react'
import { Link, NavLink } from 'react-router'

import { bag as bagCopy, brand, currencies, img, nav, newsletter } from '../content'
import { post } from '../lib/api'
import { cx } from '../lib/cx'
import { useFocusTrap } from '../lib/focus'
import { useStore } from '../lib/store'
import { Logo } from './Brand'
import { Button, IconButton, QtyStepper, Sprig } from './ui'

export function CurrencySwitch({ dark }: { dark?: boolean }) {
  const { currency, setCurrency } = useStore()
  return (
    <div role="group" aria-label="Currency" className="flex items-center gap-1">
      {currencies.map((c) => {
        const active = c.id === currency
        return (
          <button
            key={c.id}
            type="button"
            aria-pressed={active}
            aria-label={c.label}
            onClick={() => setCurrency(c.id)}
            className={cx(
              'grid size-9 place-items-center rounded-full text-[10px] font-semibold transition-colors duration-200',
              active
                ? dark
                  ? 'bg-citrus text-forest-deep'
                  : 'bg-forest text-on-dark'
                : dark
                  ? 'border border-on-dark/35 text-on-dark hover:border-on-dark'
                  : 'border border-line-strong text-forest hover:border-forest',
            )}
          >
            {c.symbol}
          </button>
        )
      })}
    </div>
  )
}

function BagButton({ dark }: { dark?: boolean }) {
  const { summary, setBagOpen } = useStore()
  return (
    <button
      type="button"
      onClick={() => setBagOpen(true)}
      aria-label={`Open bag, ${summary.count} ${summary.count === 1 ? 'item' : 'items'}`}
      className={cx(
        'relative grid size-10 place-items-center rounded-full border transition-colors duration-200',
        dark ? 'border-on-dark/40 text-on-dark hover:bg-on-dark hover:text-forest' : 'border-forest text-forest hover:bg-forest hover:text-on-dark',
      )}
    >
      <ShoppingBag className="size-4" aria-hidden />
      {summary.count > 0 && (
        <span className="absolute -right-1 -top-1 grid size-[18px] place-items-center rounded-full bg-citrus text-[9px] font-bold text-forest-deep">{summary.count}</span>
      )}
    </button>
  )
}

export function Header({ overlay }: { overlay?: boolean }) {
  const { setMenuOpen, menuOpen } = useStore()
  return (
    <header className={cx('z-30 w-full', overlay ? 'absolute inset-x-0 top-0' : 'relative border-b border-line bg-ivory')}>
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-5 py-4 md:px-12 md:py-5">
        <Link to="/" aria-label="SOLEA, home" className="rounded-field">
          <Logo dark={overlay} compact />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-9 lg:flex">
          {nav.slice(0, 3).map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                cx(
                  'group relative py-2 text-[10.5px] font-semibold uppercase tracking-[0.22em] transition-colors',
                  overlay ? 'text-on-dark hover:text-citrus' : 'text-forest hover:text-terracotta-text',
                  isActive && (overlay ? 'text-citrus' : 'text-terracotta-text'),
                )
              }
            >
              {n.label}
              <span aria-hidden className={cx('absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-current transition-transform duration-300 group-hover:scale-x-100')} />
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 md:gap-3">
          <div className="hidden sm:block">
            <CurrencySwitch dark={overlay} />
          </div>
          <BagButton dark={overlay} />
          <Button
            variant={overlay ? 'ghost' : 'outline'}
            size="sm"
            className="!tracking-[0.18em]"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            Menu
          </Button>
        </div>
      </div>
    </header>
  )
}

export function MenuOverlay() {
  const { menuOpen, setMenuOpen } = useStore()
  const ref = useFocusTrap<HTMLDivElement>(menuOpen, () => setMenuOpen(false))
  return (
    <AnimatePresence>
      {menuOpen && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="on-dark fixed inset-0 z-50 overflow-y-auto bg-forest-deep text-on-dark"
        >
          <div className="mx-auto flex min-h-full max-w-[1440px] flex-col px-5 py-5 md:px-12 md:py-8">
            <div className="flex items-center justify-between">
              <Logo dark compact />
              <IconButton label="Close menu" tone="dark" size="md" data-autofocus onClick={() => setMenuOpen(false)}>
                <X className="size-5" aria-hidden />
              </IconButton>
            </div>

            <div className="mt-12 grid flex-1 gap-12 md:mt-16 md:grid-cols-[1.1fr_0.9fr] md:items-start">
              <nav aria-label="Main" className="self-start">
                <ul className="flex flex-col">
                  {[{ to: '/', label: 'Home', note: 'The SOLEA table' }, ...nav].map((n, i) => (
                    <motion.li
                      key={n.to}
                      initial={{ opacity: 0, y: 22 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.16 + i * 0.06 }}
                      className="border-b border-on-dark/15"
                    >
                      <NavLink to={n.to} end onClick={() => setMenuOpen(false)} className="group grid grid-cols-[2rem_1fr] items-baseline gap-3 py-4 md:grid-cols-[3rem_1fr_auto] md:gap-6 md:py-6">
                        <span className="font-serif text-[13px] italic text-citrus">0{i + 1}</span>
                        <span className="label font-serif text-[38px] leading-none transition-colors group-hover:text-citrus md:text-[64px]">{n.label}</span>
                        <span className="col-start-2 hidden text-[10px] uppercase tracking-[0.18em] text-on-dark-muted md:col-start-auto md:block">{n.note}</span>
                      </NavLink>
                    </motion.li>
                  ))}
                </ul>
              </nav>

              <motion.figure
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.28, duration: 0.6 }}
                className="mt-2 block md:mt-0"
              >
                <img src={img('kitchen')} alt="Copper pans and freshly filled jars in the SOLEA atelier" className="h-40 w-full object-cover md:h-[440px]" />
                <figcaption className="mt-4 hidden items-center justify-between border-t border-on-dark/15 pt-3 text-[10px] uppercase tracking-[0.18em] text-on-dark-muted md:flex">
                  <span>The atelier</span>
                  <span>{brand.place}</span>
                </figcaption>
              </motion.figure>
            </div>

            <div className="mt-8 flex flex-col gap-4 border-t border-on-dark/15 pt-6 text-[12px] text-on-dark-muted md:mt-12 md:flex-row md:items-center md:justify-between">
              <a className="w-fit underline-offset-4 hover:text-on-dark hover:underline" href={`mailto:${brand.email}`}>
                {brand.email}
              </a>
              <span className="font-serif text-[17px] italic text-citrus">{brand.tagline}</span>
              <CurrencySwitch dark />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function BagDrawer() {
  const { bagOpen, setBagOpen, summary, setQty, remove, format } = useStore()
  const ref = useFocusTrap<HTMLDivElement>(bagOpen, () => setBagOpen(false))
  const left = bagCopy.freeOver - (summary.subtotal - summary.discount)
  return (
    <AnimatePresence>
      {bagOpen && (
        <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" aria-label="Close bag" tabIndex={-1} className="absolute inset-0 bg-forest-deep/60 backdrop-blur-[2px]" onClick={() => setBagOpen(false)} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="bag-title"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 34, stiffness: 320 }}
            className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-ivory shadow-drawer"
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <h2 id="bag-title" className="font-serif text-[32px] leading-none text-forest">
                {bagCopy.title}
              </h2>
              <IconButton label="Close bag" tone="outline" size="md" data-autofocus onClick={() => setBagOpen(false)}>
                <X className="size-5" aria-hidden />
              </IconButton>
            </div>
            {summary.items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <Sprig className="h-12 text-olive" />
                <p className="font-serif text-[28px] text-forest">{bagCopy.empty.title}</p>
                <p className="text-[15px] text-muted">{bagCopy.empty.body}</p>
                <Button to="/shop" onClick={() => setBagOpen(false)}>
                  {bagCopy.empty.cta}
                </Button>
              </div>
            ) : (
              <>
                <div className="border-b border-line px-6 py-4">
                  <p className="text-[12px] font-medium text-forest">{left > 0 ? bagCopy.freeNote(format(left)) : bagCopy.freeDone}</p>
                  <div className="mt-2.5 h-px bg-line">
                    <div className="h-px bg-forest transition-[width] duration-500" style={{ width: `${Math.min(100, ((summary.subtotal - summary.discount) / bagCopy.freeOver) * 100)}%` }} />
                  </div>
                </div>
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
                  {summary.items.map((i) => (
                    <li key={i.slug + i.size} className="flex gap-4 py-5">
                      <Link to={`/shop/${i.slug}`} onClick={() => setBagOpen(false)} className="grid size-20 shrink-0 place-items-center rounded-field" style={{ background: i.product.tint }}>
                        <img src={img(i.product.image)} alt="" className="h-16 w-auto object-contain" />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-serif text-[20px] leading-tight text-forest">{i.product.name}</p>
                            <p className="text-[12px] text-muted">
                              {i.product.kind}, {i.sizeInfo.label}
                            </p>
                          </div>
                          <p className="text-[14px] font-semibold tabular-nums text-forest">{format(i.lineTotal)}</p>
                        </div>
                        <div className="flex items-center justify-between">
                          <QtyStepper size="sm" label={`Quantity of ${i.product.name}`} value={i.qty} onChange={(n) => setQty(i.slug, i.size, n)} />
                          <IconButton label={`Remove ${i.product.name}`} tone="ivory" onClick={() => remove(i.slug, i.size)}>
                            <Trash2 className="size-4" aria-hidden />
                          </IconButton>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-line px-6 py-5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[12px] uppercase tracking-[0.16em] text-muted">{bagCopy.subtotal}</span>
                    <span className="font-serif text-[28px] tabular-nums text-forest">{format(summary.subtotal)}</span>
                  </div>
                  <Button to="/bag" size="lg" className="mt-4 w-full" onClick={() => setBagOpen(false)}>
                    Review and check out
                  </Button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Toaster() {
  const { toasts, dismiss } = useStore()
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className={cx('pointer-events-auto flex items-center gap-3 rounded-control py-2 pl-5 pr-2 text-[13px] font-medium shadow-card', t.tone === 'error' ? 'bg-danger text-white' : 'bg-forest text-on-dark')}
          >
            <span>{t.message}</span>
            <button type="button" aria-label="Dismiss" onClick={() => dismiss(t.id)} className="grid size-9 place-items-center rounded-full hover:bg-white/10">
              <X className="size-4" aria-hidden />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export function Newsletter() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<{ s: 'idle' | 'loading' | 'done' } | { s: 'error'; msg: string }>({ s: 'idle' })
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setState({ s: 'loading' })
    const r = await post('/api/subscribe', { email })
    setState(r.ok ? { s: 'done' } : { s: 'error', msg: r.error })
  }
  if (state.s === 'done')
    return (
      <p role="status" className="max-w-md border-l border-citrus pl-5 font-serif text-[24px] italic text-on-dark">
        {newsletter.done}
      </p>
    )
  return (
    <form onSubmit={submit} noValidate className="w-full max-w-md">
      <label htmlFor="nl-email" className="sr-only">
        {newsletter.placeholder}
      </label>
      <div className="flex items-end gap-3">
        <input
          id="nl-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={newsletter.placeholder}
          aria-invalid={state.s === 'error' || undefined}
          aria-describedby={state.s === 'error' ? 'nl-err' : undefined}
          className={cx(
            'h-12 min-w-0 flex-1 border-b bg-transparent text-[15px] text-on-dark placeholder:text-on-dark-muted focus-visible:border-citrus',
            state.s === 'error' ? 'border-citrus' : 'border-on-dark/40',
          )}
        />
        <Button type="submit" variant="light" loading={state.s === 'loading'}>
          {newsletter.cta}
        </Button>
      </div>
      {state.s === 'error' && (
        <p id="nl-err" role="alert" className="mt-3 text-[13px] font-medium text-[#f0bfa8]">
          {state.msg}
        </p>
      )}
    </form>
  )
}
