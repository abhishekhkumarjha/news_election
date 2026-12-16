import { animate, motion, useInView, useReducedMotion } from 'framer-motion'
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Database, FlaskConical, Inbox, RotateCw } from 'lucide-react'
import { type ReactNode, useEffect, useId, useRef, useState } from 'react'

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

// ── Provenance tags ────────────────────────────────────────────
/** Every visual declares where its numbers come from. */
export function SourceTag({ kind, label }: { kind: 'demo' | 'real'; label?: string }) {
  if (kind === 'demo')
    return (
      <span
        title="Synthetic demonstration data — not a real measurement"
        className="inline-flex items-center gap-1 rounded-xs border border-dashed border-fg-subtle/50 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-fg-muted"
      >
        <FlaskConical size={10} strokeWidth={2} aria-hidden /> Demo data
      </span>
    )
  return (
    <span
      title={label ?? 'Election Commission of India'}
      className="inline-flex items-center gap-1 rounded-xs border border-signal/30 bg-signal/5 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-signal"
    >
      <Database size={10} strokeWidth={2} aria-hidden /> {label ?? 'ECI'}
    </span>
  )
}

// ── Panel ──────────────────────────────────────────────────────
export function Panel({
  title,
  subtitle,
  source,
  sourceLabel,
  actions,
  children,
  className,
  bodyClassName,
  footnote,
  tone = 'dark',
}: {
  title?: ReactNode
  subtitle?: ReactNode
  source?: 'demo' | 'real'
  sourceLabel?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
  footnote?: ReactNode
  tone?: 'dark' | 'paper'
}) {
  const paper = tone === 'paper'
  return (
    <motion.section
      variants={panelVariants}
      className={cx(
        'group/panel relative flex min-w-0 flex-col rounded-md border',
        paper ? 'border-paper-line bg-paper text-paper-ink' : 'hairline bg-ink-800',
        className,
      )}
    >
      {(title || actions || source) && (
        <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2 px-4 pt-3.5 pb-2">
          <div className="min-w-[min(100%,14rem)] flex-1">
            {title && (
              <h3 className={cx('text-[13px] font-semibold tracking-tight', paper ? 'text-paper-ink' : 'text-fg')}>{title}</h3>
            )}
            {subtitle && (
              <p className={cx('mt-0.5 text-[12px] leading-snug', paper ? 'text-paper-muted' : 'text-fg-muted')}>{subtitle}</p>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {actions}
            {source && <SourceTag kind={source} label={sourceLabel} />}
          </div>
        </header>
      )}
      <div className={cx('min-w-0 flex-1 px-4 pb-4', bodyClassName)}>{children}</div>
      {footnote && (
        <footer
          className={cx(
            'border-t px-4 py-2 text-[11px]',
            paper ? 'border-paper-line text-paper-muted' : 'hairline text-fg-subtle',
          )}
        >
          {footnote}
        </footer>
      )}
    </motion.section>
  )
}

export const panelVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.16, 1, 0.3, 1] as const } },
}

export const staggerParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.04 } },
}

// ── Animated number ────────────────────────────────────────────
export function Counter({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  className,
  duration = 0.9,
}: {
  value: number
  decimals?: number
  prefix?: string
  suffix?: string
  className?: string
  duration?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20px' })
  const reduce = useReducedMotion()
  const prev = useRef(0)
  const fmt = (v: number) =>
    prefix + v.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix

  useEffect(() => {
    if (!ref.current || !inView) return
    if (reduce) {
      ref.current.textContent = fmt(value)
      prev.current = value
      return
    }
    const ctrl = animate(prev.current, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = fmt(v)
      },
    })
    prev.current = value
    return () => ctrl.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, inView, reduce])

  return (
    <span ref={ref} className={cx('num', className)}>
      {fmt(reduce ? value : 0)}
    </span>
  )
}

export function Delta({ value, suffix = '%', invert = false }: { value: number; suffix?: string; invert?: boolean }) {
  const up = value >= 0
  const good = invert ? !up : up
  const Icon = up ? ArrowUpRight : ArrowDownRight
  return (
    <span className={cx('num inline-flex items-center gap-0.5 text-[11.5px]', good ? 'text-ok' : 'text-bad')}>
      <Icon size={12} strokeWidth={2.2} aria-hidden />
      {up ? '+' : ''}
      {value.toFixed(1)}
      {suffix}
      <span className="sr-only">{up ? 'increase' : 'decrease'}</span>
    </span>
  )
}

// ── Loading / empty / error ────────────────────────────────────
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cx('scan-shimmer rounded-xs', className)} />
}

export function ChartSkeleton({ height = 220 }: { height?: number }) {
  return (
    <div role="status" aria-label="Loading chart" className="flex flex-col justify-end gap-2" style={{ height }}>
      <div className="flex h-full items-end gap-1.5">
        {Array.from({ length: 18 }, (_, i) => (
          <div key={i} className="flex-1" style={{ height: `${30 + ((i * 37) % 60)}%` }}>
            <Skeleton className="h-full w-full" />
          </div>
        ))}
      </div>
      <Skeleton className="h-2 w-full" />
    </div>
  )
}

export function EmptyState({
  title,
  body,
  action,
  icon: Icon = Inbox,
}: {
  title: string
  body: string
  action?: ReactNode
  icon?: typeof Inbox
}) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-sm border border-dashed hairline px-5 py-6">
      <Icon size={18} className="text-fg-subtle" aria-hidden />
      <p className="text-[13px] font-medium text-fg">{title}</p>
      <p className="max-w-sm text-[12.5px] leading-relaxed text-fg-muted">{body}</p>
      {action}
    </div>
  )
}

export function ErrorState({ title, body, onRetry }: { title: string; body: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-sm border border-bad/30 bg-bad/5 px-4 py-3.5">
      <AlertTriangle size={16} className="mt-0.5 shrink-0 text-bad" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-fg">{title}</p>
        <p className="mt-0.5 text-[12.5px] leading-relaxed text-fg-muted">{body}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border hairline px-2.5 py-1 text-[12px] text-fg transition-colors hover:bg-ink-700"
        >
          <RotateCw size={12} aria-hidden /> Retry
        </button>
      )}
    </div>
  )
}

/** Simulates a network fetch so skeletons are exercised whenever filters change. */
export function useSimulatedLoad(deps: unknown[], ms = 520) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    setLoading(true)
    const t = setTimeout(() => setLoading(false), ms)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return loading
}

// ── Controls ───────────────────────────────────────────────────
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  size = 'sm',
  label,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: ReactNode }[]
  size?: 'sm' | 'xs'
  label: string
}) {
  const id = useId()
  return (
    <div role="radiogroup" aria-label={label} className="relative inline-flex rounded-sm border hairline bg-ink-900/60 p-0.5">
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cx(
              'relative z-10 rounded-xs font-medium transition-colors',
              size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-[12px]',
              active ? 'text-fg' : 'text-fg-muted hover:text-fg',
            )}
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 -z-10 rounded-xs bg-ink-600"
                transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              />
            )}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export function LegendItem({ color, label, shape = 'square' }: { color: string; label: ReactNode; shape?: 'square' | 'line' }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11.5px] text-fg-muted">
      {shape === 'line' ? (
        <span aria-hidden className="h-0.5 w-3 rounded-full" style={{ background: color }} />
      ) : (
        <span aria-hidden className="size-2 rounded-[2px]" style={{ background: color }} />
      )}
      {label}
    </span>
  )
}

/** Recharts tooltip with consistent styling. */
export function ChartTip({
  active,
  payload,
  label,
  fmt = (v: number) => v.toLocaleString('en-IN'),
  labelFmt,
}: {
  active?: boolean
  payload?: { name?: string; value?: number; color?: string; dataKey?: string; payload?: Record<string, unknown> }[]
  label?: string | number
  fmt?: (v: number, key?: string) => string
  labelFmt?: (l: string | number) => string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="pointer-events-none min-w-36 rounded-sm border border-white/10 bg-ink-950/95 px-3 py-2 shadow-xl shadow-black/40 backdrop-blur">
      {label !== undefined && (
        <p className="mb-1.5 font-mono text-[10.5px] uppercase tracking-wider text-fg-subtle">{labelFmt ? labelFmt(label) : label}</p>
      )}
      <ul className="space-y-1">
        {payload.map((p) => (
          <li key={String(p.dataKey ?? p.name)} className="flex items-center justify-between gap-4 text-[12px]">
            <span className="inline-flex items-center gap-1.5 text-fg-muted">
              <span className="size-2 rounded-[2px]" style={{ background: p.color }} aria-hidden />
              {p.name}
            </span>
            <span className="num text-fg">{fmt(Number(p.value), String(p.dataKey))}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded-xs border hairline bg-ink-800 px-1 py-px font-mono text-[10px] text-fg-subtle">{children}</kbd>
  )
}

export function compact(n: number) {
  if (n >= 1e7) return (n / 1e7).toFixed(1) + ' cr'
  if (n >= 1e5) return (n / 1e5).toFixed(1) + ' L'
  if (n >= 1e3) return (n / 1e3).toFixed(1) + 'k'
  return String(n)
}

export function ago(min: number) {
  if (min < 60) return `${min}m ago`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}
