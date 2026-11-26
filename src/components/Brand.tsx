import { cx } from '../lib/cx'

/** The SOLEA signet: a six-petal botanical mark, shared with the footer. */
export function Emblem({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={className} fill="none">
      <g stroke="currentColor" strokeWidth="1.1">
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <ellipse key={angle} cx="24" cy="13.4" rx="4.1" ry="9.6" transform={`rotate(${angle} 24 24)`} />
        ))}
      </g>
      <circle cx="24" cy="24" r="2.1" className="text-citrus" fill="currentColor" />
    </svg>
  )
}

export function Wordmark({ className, dark, compact }: { className?: string; dark?: boolean; compact?: boolean }) {
  return (
    <span className={cx('flex flex-col', className)}>
      <span
        className={cx(
          'font-serif uppercase leading-none',
          compact ? 'text-[21px] tracking-[0.3em]' : 'text-[24px] tracking-[0.32em] md:text-[28px]',
          dark ? 'text-on-dark' : 'text-forest',
        )}
      >
        SOLEA
      </span>
      <span className={cx('mt-1.5 hidden whitespace-nowrap text-[7px] font-semibold uppercase tracking-[0.34em] min-[360px]:block md:text-[7.5px]', dark ? 'text-on-dark-muted' : 'text-muted')}>
        Mediterranean pantry
      </span>
    </span>
  )
}

export function Logo({ className, dark, compact }: { className?: string; dark?: boolean; compact?: boolean }) {
  return (
    <span className={cx('flex items-center gap-2.5', className)}>
      <Emblem className={cx(compact ? 'h-8 w-8' : 'h-10 w-10 md:h-11 md:w-11', dark ? 'text-on-dark' : 'text-forest')} />
      <Wordmark dark={dark} compact={compact} />
    </span>
  )
}
