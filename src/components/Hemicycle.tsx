import { motion, useReducedMotion } from 'framer-motion'
import { useMemo, useState } from 'react'

interface Group {
  key: string
  label: string
  seats: number
  color: string
}

/**
 * Parliament hemicycle: one dot per seat, ordered by angle so each group
 * occupies a contiguous wedge. Pure SVG; groups are hoverable.
 */
export function Hemicycle({ groups, total, majority, height = 200 }: { groups: Group[]; total: number; majority?: number; height?: number }) {
  const reduce = useReducedMotion()
  const [hover, setHover] = useState<string | null>(null)

  const dots = useMemo(() => {
    const rows = Math.max(6, Math.round(Math.sqrt(total / 3.2)))
    const R = 100
    const r0 = 38
    const radii = Array.from({ length: rows }, (_, i) => r0 + ((R - r0) * i) / (rows - 1))
    const sumR = radii.reduce((a, b) => a + b, 0)
    const counts = radii.map((r) => Math.round((total * r) / sumR))
    let diff = total - counts.reduce((a, b) => a + b, 0)
    for (let i = rows - 1; diff !== 0; i = (i - 1 + rows) % rows) {
      counts[i] += Math.sign(diff)
      diff -= Math.sign(diff)
    }
    const pts: { x: number; y: number; a: number }[] = []
    radii.forEach((r, i) => {
      const n = counts[i]
      for (let k = 0; k < n; k++) {
        const a = Math.PI - (Math.PI * (k + 0.5)) / n
        pts.push({ x: 110 + r * Math.cos(a), y: 106 - r * Math.sin(a), a })
      }
    })
    pts.sort((p, q) => q.a - p.a)
    const out: { x: number; y: number; g: Group; i: number }[] = []
    let gi = 0
    let left = groups[0]?.seats ?? 0
    pts.forEach((p, i) => {
      while (left <= 0 && gi < groups.length - 1) left = groups[++gi].seats
      out.push({ ...p, g: groups[gi], i })
      left--
    })

    return { out, dotR: Math.min(3.1, 260 / total + 1.6) }
  }, [groups, total])

  return (
    <div>
      <svg viewBox="0 -12 220 124" style={{ height }} className="mx-auto block w-full" role="img"
        aria-label={groups.map((g) => `${g.label} ${g.seats}`).join(', ') + ` of ${total} seats`}>
        {dots.out.map((d) => (
          <motion.circle
            key={d.i}
            cx={d.x}
            cy={d.y}
            r={dots.dotR}
            fill={d.g.color}
            initial={reduce ? false : { opacity: 0, scale: 0.2 }}
            animate={{ opacity: hover && hover !== d.g.key ? 0.22 : 1, scale: 1 }}
            transition={{
              opacity: { duration: 0.2 },
              scale: { duration: 0.35, delay: reduce ? 0 : 0.2 + d.i * 0.0016 },
              default: { duration: 0.35, delay: reduce ? 0 : 0.2 + d.i * 0.0016 },
            }}
            style={{ transformOrigin: `${d.x}px ${d.y}px` }}
            onMouseEnter={() => setHover(d.g.key)}
            onMouseLeave={() => setHover(null)}
          />
        ))}
        {majority && (
          <g>
            <line x1="110" y1="-6" x2="110" y2="66" stroke="rgba(245,247,250,0.4)" strokeWidth="0.6" />
            <text x="113" y="-6" fill="#9BAABD" fontSize="5.5" fontFamily="Geist Mono Variable">
              {majority} majority
            </text>
          </g>
        )}
      </svg>
      <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1.5">
        {groups.map((g) => (
          <li key={g.key}>
            <button
              onMouseEnter={() => setHover(g.key)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(g.key)}
              onBlur={() => setHover(null)}
              className="inline-flex items-center gap-1.5 text-[12px] text-fg-muted transition-colors hover:text-fg"
            >
              <span className="size-2 rounded-full" style={{ background: g.color }} aria-hidden />
              {g.label}
              <span className="num text-fg">{g.seats}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
