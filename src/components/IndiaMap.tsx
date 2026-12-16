import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { type ReactNode, useMemo, useRef, useState } from 'react'
import { MAP_H, MAP_W, SHAPES, SHAPE_BY_NAME } from '../lib/geo'
import { C } from '../lib/theme'
import { cx } from './ui'

export interface IndiaMapProps {
  fill: (name: string) => string
  selected?: string | null
  onSelect?: (name: string | null) => void
  tooltip?: (name: string) => ReactNode
  /** states that get a pulsing activity marker */
  pulses?: string[]
  /** arcs drawn between state centroids */
  arcs?: [string, string][]
  draw?: boolean
  interactive?: boolean
  className?: string
  ariaLabel?: string
}

export function IndiaMap({
  fill,
  selected,
  onSelect,
  tooltip,
  pulses = [],
  arcs = [],
  draw = false,
  interactive = true,
  className,
  ariaLabel = 'Map of India by state',
}: IndiaMapProps) {
  const reduce = useReducedMotion()
  const wrap = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<{ name: string; x: number; y: number } | null>(null)

  const arcPaths = useMemo(
    () =>
      arcs
        .map(([a, b]) => {
          const p = SHAPE_BY_NAME.get(a)
          const q = SHAPE_BY_NAME.get(b)
          if (!p || !q) return null
          const mx = (p.cx + q.cx) / 2
          const my = (p.cy + q.cy) / 2 - Math.hypot(q.cx - p.cx, q.cy - p.cy) * 0.28
          return { key: a + b, d: `M${p.cx},${p.cy} Q${mx},${my} ${q.cx},${q.cy}` }
        })
        .filter(Boolean) as { key: string; d: string }[],
    [arcs],
  )

  // Draw the selected state last so its outline sits on top.
  const ordered = useMemo(
    () => (selected ? [...SHAPES.filter((s) => s.name !== selected), ...SHAPES.filter((s) => s.name === selected)] : SHAPES),
    [selected],
  )

  const move = (name: string, e: React.MouseEvent) => {
    const r = wrap.current?.getBoundingClientRect()
    if (!r) return
    setHover({ name, x: e.clientX - r.left, y: e.clientY - r.top })
  }

  return (
    <div ref={wrap} className={cx('relative', className)} onMouseLeave={() => setHover(null)}>
      <svg
        viewBox={`-10 -10 ${MAP_W + 20} ${MAP_H + 20}`}
        className="h-full w-full"
        role="group"
        aria-label={ariaLabel}
        onClick={(e) => {
          if (e.target === e.currentTarget) onSelect?.(null)
        }}
      >
        <defs>
          <filter id="map-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {ordered.map((s, i) => {
          const isSel = selected === s.name
          const dim = selected && !isSel
          return (
            <motion.path
              key={s.name}
              d={s.d}
              fillRule="evenodd"
              initial={draw && !reduce ? { pathLength: 0, fillOpacity: 0 } : false}
              animate={{ pathLength: 1, fillOpacity: dim ? 0.45 : 1 }}
              transition={{
                pathLength: { duration: 1.6, delay: i * 0.025, ease: [0.25, 1, 0.5, 1] },
                fillOpacity: { duration: draw ? 0.8 : 0.25, delay: draw ? 0.9 + i * 0.02 : 0 },
              }}
              style={{ fill: fill(s.name), transition: 'fill 320ms cubic-bezier(.25,1,.5,1)' }}
              stroke={isSel ? C.signal : 'rgba(7,20,38,0.95)'}
              strokeWidth={isSel ? 2.2 : 0.9}
              strokeLinejoin="round"
              className={cx(interactive && 'cursor-pointer outline-none', interactive && 'hover:brightness-125 focus-visible:brightness-125')}
              tabIndex={interactive ? 0 : -1}
              role={interactive ? 'button' : undefined}
              aria-label={interactive ? s.name : undefined}
              aria-pressed={interactive ? isSel : undefined}
              onMouseMove={interactive ? (e) => move(s.name, e) : undefined}
              onFocus={() => {
                if (!interactive || !wrap.current) return
                const svg = wrap.current.querySelector('svg')!
                const r = svg.getBoundingClientRect()
                const k = r.width / (MAP_W + 20)
                setHover({ name: s.name, x: (s.cx + 10) * k, y: (s.cy + 10) * k })
              }}
              onBlur={() => setHover(null)}
              onClick={interactive ? () => onSelect?.(isSel ? null : s.name) : undefined}
              onKeyDown={(e) => {
                if (interactive && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault()
                  onSelect?.(isSel ? null : s.name)
                }
              }}
            />
          )
        })}

        {arcPaths.map((a, i) => (
          <g key={a.key} pointerEvents="none">
            <motion.path
              d={a.d}
              fill="none"
              stroke={C.signal}
              strokeOpacity={0.35}
              strokeWidth={1.2}
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, delay: 1.4 + i * 0.18, ease: [0.25, 1, 0.5, 1] }}
            />
            <path d={a.d} fill="none" stroke={C.signal} strokeWidth={1.4} className="dash-flow" strokeOpacity={0.8} />
          </g>
        ))}

        {pulses.map((n, i) => {
          const s = SHAPE_BY_NAME.get(n)
          if (!s) return null
          return (
            <g key={n} pointerEvents="none">
              <circle cx={s.cx} cy={s.cy} r={9} fill={C.signal} className="ping-soft" style={{ animationDelay: `${i * 0.35}s` }} />
              <circle cx={s.cx} cy={s.cy} r={4.5} fill={C.signal} stroke={C.bg} strokeWidth={1.5} />
            </g>
          )
        })}
      </svg>

      <AnimatePresence>
        {hover && tooltip && (
          <motion.div
            key="tip"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="pointer-events-none absolute z-20 w-max max-w-64 rounded-sm border border-white/10 bg-ink-950/95 px-3 py-2 shadow-xl shadow-black/50 backdrop-blur"
            style={{
              left: Math.min(hover.x + 14, (wrap.current?.clientWidth ?? 0) - 200),
              top: hover.y + 14,
            }}
          >
            {tooltip(hover.name)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
