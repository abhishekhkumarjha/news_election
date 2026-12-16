import { motion } from 'framer-motion'
import { AlertOctagon, CheckCircle2, CircleHelp, ShieldAlert, TriangleAlert } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Page } from '../../components/Page'
import { ChartTip, compact, cx, LegendItem, Panel } from '../../components/ui'
import { type Claim, CLAIMS, MISINFO_HOURLY } from '../../data/demo'
import { C } from '../../lib/theme'

const VERDICT: Record<Claim['verdict'], { icon: typeof ShieldAlert; cls: string; color: string }> = {
  False: { icon: AlertOctagon, cls: 'text-bad border-bad/35 bg-bad/10', color: C.bad },
  Misleading: { icon: TriangleAlert, cls: 'text-warn border-warn/35 bg-warn/10', color: C.warn },
  Unverified: { icon: CircleHelp, cls: 'text-fg-muted border-white/15 bg-white/5', color: '#7d8ba0' },
  Accurate: { icon: CheckCircle2, cls: 'text-ok border-ok/35 bg-ok/10', color: C.ok },
}

export function VerdictBadge({ v }: { v: Claim['verdict'] }) {
  const s = VERDICT[v]
  const Icon = s.icon
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-xs border px-1.5 py-0.5 text-[11px] font-medium', s.cls)}>
      <Icon size={11} aria-hidden /> {v}
    </span>
  )
}

export default function Misinformation() {
  const [sel, setSel] = useState(CLAIMS[0].id)
  const claim = CLAIMS.find((c) => c.id === sel)!
  const spread = useMemo(() => {
    const k = claim.velocity / 1000
    return Array.from({ length: 24 }, (_, h) => ({
      h: `+${h}h`,
      shares: Math.round(claim.shares / (1 + Math.exp(-(h - 8 / Math.max(0.6, k)) / (2.2 / Math.max(0.5, k))))),
    }))
  }, [claim])
  const platforms = useMemo(() => {
    const m = new Map<string, number>()
    CLAIMS.forEach((c) => m.set(c.platform, (m.get(c.platform) ?? 0) + c.shares))
    return [...m.entries()].sort((a, b) => b[1] - a[1])
  }, [])
  const maxP = platforms[0][1]

  return (
    <Page title="Misinformation Analysis" description="Viral political claims detected across platforms, their verification status and how fast they spread." scope={false}>
      <motion.div
        className="col-span-12 flex flex-col gap-3 rounded-md border border-bad/30 bg-bad/[0.06] px-4 py-3 sm:flex-row sm:items-center"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        role="alert"
      >
        <span className="relative grid size-8 shrink-0 place-items-center rounded-sm bg-bad/15 text-bad">
          <ShieldAlert size={16} aria-hidden />
          <span className="absolute -top-0.5 -right-0.5 size-2 animate-ping rounded-full bg-bad" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium">Critical: high-velocity false claim in circulation</p>
          <p className="text-[12.5px] text-fg-muted">“{CLAIMS[0].claim}” — {compact(CLAIMS[0].velocity)} shares/hr on {CLAIMS[0].platform}. Desk notified 6 minutes ago.</p>
        </div>
        <span className="shrink-0 rounded-xs border border-dashed border-fg-subtle/50 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-fg-muted">Demo data</span>
      </motion.div>

      <Panel className="col-span-12 lg:col-span-4" title="Verdict mix" subtitle="Claims reviewed in the last 48 hours" source="demo">
        <VerdictMix />
      </Panel>

      <Panel className="col-span-12 lg:col-span-8" title="Flagged vs debunked" subtitle="Claims per hour, last 48 hours" source="demo"
        actions={<div className="hidden gap-3 sm:flex"><LegendItem color={C.signal} label="Flagged" shape="line" /><LegendItem color="#9887ef" label="Debunked" shape="line" /></div>}>
        <div className="h-52">
          <ResponsiveContainer>
            <LineChart data={MISINFO_HOURLY} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid stroke={C.line} vertical={false} />
              <XAxis dataKey="h" tick={{ fill: C.subtle }} tickLine={false} axisLine={{ stroke: C.line }} minTickGap={50} />
              <YAxis tick={{ fill: C.subtle }} tickLine={false} axisLine={false} width={36} />
              <Tooltip content={<ChartTip />} cursor={{ stroke: C.lineStrong }} />
              <Line dataKey="flagged" name="Flagged" stroke={C.signal} strokeWidth={2} dot={false} animationDuration={600} />
              <Line dataKey="debunked" name="Debunked" stroke="#9887ef" strokeWidth={2} dot={false} animationDuration={600} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <Panel className="col-span-12 xl:col-span-8" title="Claim monitor" subtitle="Select a claim to see its spread curve" source="demo" bodyClassName="px-0 pb-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-[12.5px]">
            <thead>
              <tr className="border-b hairline text-left text-[11px] text-fg-subtle">
                <th className="px-4 pb-2 font-normal">Claim</th>
                <th className="px-2 pb-2 font-normal">Verdict</th>
                <th className="px-2 pb-2 font-normal">Platform</th>
                <th className="px-2 pb-2 text-right font-normal">Shares</th>
                <th className="px-4 pb-2 text-right font-normal">Velocity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {CLAIMS.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => setSel(c.id)}
                  tabIndex={0}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSel(c.id)}
                  aria-selected={sel === c.id}
                  className={cx('cursor-pointer transition-colors outline-none focus-visible:bg-ink-700', sel === c.id ? 'bg-ink-700' : 'hover:bg-ink-750')}
                >
                  <td className="max-w-[320px] px-4 py-2.5">
                    <p className="truncate text-fg">{c.claim}</p>
                    <p className="text-[11px] text-fg-subtle">{c.lang} · first seen {c.firstSeenHrs}h ago</p>
                  </td>
                  <td className="px-2 py-2.5"><VerdictBadge v={c.verdict} /></td>
                  <td className="px-2 py-2.5 text-fg-muted">{c.platform}</td>
                  <td className="num px-2 py-2.5 text-right">{compact(c.shares)}</td>
                  <td className="num px-4 py-2.5 text-right">
                    <span className={c.velocity > 1000 ? 'text-bad' : 'text-fg-muted'}>{compact(c.velocity)}/h</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="col-span-12 grid content-start gap-3 md:grid-cols-2 lg:gap-4 xl:col-span-4 xl:grid-cols-1">
        <Panel title="Spread curve" subtitle="Cumulative shares since first detection" source="demo">
          <motion.div key={sel} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="mb-2 line-clamp-2 text-[12.5px] text-fg-muted">{claim.claim}</p>
            <div className="h-36">
              <ResponsiveContainer>
                <AreaChart data={spread} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke={C.line} vertical={false} />
                  <XAxis dataKey="h" tick={{ fill: C.subtle }} tickLine={false} axisLine={{ stroke: C.line }} minTickGap={30} />
                  <YAxis tick={{ fill: C.subtle }} tickLine={false} axisLine={false} tickFormatter={compact} width={40} />
                  <Tooltip content={<ChartTip />} cursor={{ stroke: C.lineStrong }} />
                  <Area dataKey="shares" name="Shares" stroke={VERDICT[claim.verdict].color} strokeWidth={2} fill={VERDICT[claim.verdict].color} fillOpacity={0.15} animationDuration={600} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </Panel>
        <Panel title="By platform" subtitle="Shares of reviewed claims" source="demo">
          <ul className="space-y-2">
            {platforms.map(([p, v], i) => (
              <li key={p} className="grid grid-cols-[76px_1fr_44px] items-center gap-2 text-[12px]">
                <span className="text-fg-muted">{p}</span>
                <div className="h-1.5 overflow-hidden rounded-full bg-ink-700">
                  <motion.div className="h-full rounded-full bg-royal" initial={{ width: 0 }} animate={{ width: `${(v / maxP) * 100}%` }} transition={{ duration: 0.6, delay: i * 0.05 }} />
                </div>
                <span className="num text-right">{compact(v)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </Page>
  )
}

function VerdictMix() {
  const counts = { False: 14, Misleading: 22, Unverified: 9, Accurate: 6 }
  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  return (
    <div>
      <p className="font-display text-[32px] leading-none font-bold">{total}<span className="ml-1.5 text-[13px] font-normal text-fg-muted">claims reviewed</span></p>
      <div className="mt-4 flex h-3 gap-[2px] overflow-hidden rounded-xs">
        {(Object.keys(counts) as Claim['verdict'][]).map((k) => (
          <motion.span key={k} title={`${k}: ${counts[k]}`} style={{ background: VERDICT[k].color, flexBasis: 0 }} initial={{ flexGrow: 0 }} animate={{ flexGrow: counts[k] }} transition={{ duration: 0.6 }} />
        ))}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-2">
        {(Object.keys(counts) as Claim['verdict'][]).map((k) => (
          <li key={k} className="flex items-center justify-between rounded-sm border hairline px-2.5 py-2">
            <VerdictBadge v={k} />
            <span className="num text-[13px]">{counts[k]}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
