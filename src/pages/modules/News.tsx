import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Search, Sparkles, TrendingUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Bar, BarChart, Brush, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Page } from '../../components/Page'
import { ago, ChartTip, compact, cx, EmptyState, Panel, Skeleton, useSimulatedLoad } from '../../components/ui'
import { NEWS, type NewsItem, OUTLETS, SOURCE_COMPARISON } from '../../data/demo'
import { useFilters } from '../../lib/filters'
import { C, SENTIMENT } from '../../lib/theme'
import { Timeline } from './Overview'

const CATS = ['All', 'Elections', 'Policy', 'Parliament', 'Economy', 'States', 'Fact-check'] as const

const HOURLY = Array.from({ length: 72 }, (_, i) => {
  const hr = i % 24
  const day = hr > 6 && hr < 23 ? 1 : 0.25
  return {
    t: `${['D-2', 'D-1', 'Today'][Math.floor(i / 24)]} ${String(hr).padStart(2, '0')}:00`,
    stories: Math.round((40 + Math.sin(i / 2.7) * 14 + ((i * 37) % 23)) * day + (i > 64 ? 30 : 0)),
  }
})

export default function News() {
  const { state, tick } = useFilters()
  const loading = useSimulatedLoad([tick, state], 650)
  const [cat, setCat] = useState<(typeof CATS)[number]>('All')
  const [q, setQ] = useState('')
  const [outlet, setOutlet] = useState<string | null>(null)

  const items = useMemo(
    () =>
      NEWS.filter((n) => cat === 'All' || n.category === cat)
        .filter((n) => !outlet || n.outlet === outlet)
        .filter((n) => !state || n.state === state || !n.state)
        .filter((n) => !q || (n.headline + n.summary).toLowerCase().includes(q.toLowerCase())),
    [cat, q, outlet, state],
  )

  return (
    <Page title="News Monitoring" description="Every political story from tracked outlets, summarised and classified as it lands.">
      <Panel className="col-span-12 xl:col-span-8" title="News feed" subtitle={`${items.length} stories · outlets are fictional`} source="demo" bodyClassName="px-0 pb-0">
        <div className="flex flex-col gap-2 border-b hairline px-4 pb-3 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <Search size={14} className="absolute top-1/2 left-2.5 -translate-y-1/2 text-fg-subtle" aria-hidden />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter stories"
              aria-label="Filter stories"
              className="h-8 w-full rounded-sm border hairline bg-ink-900 pr-2 pl-8 text-[12.5px] placeholder:text-fg-subtle focus:border-signal/50 focus:outline-none"
            />
          </label>
          <div className="-mx-1 flex gap-1 overflow-x-auto px-1">
            {CATS.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                aria-pressed={cat === c}
                className={cx(
                  'shrink-0 rounded-xs px-2 py-1 text-[11.5px] transition-colors',
                  cat === c ? 'bg-ink-600 text-fg' : 'text-fg-muted hover:bg-ink-750 hover:text-fg',
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        {loading ? (
          <div className="space-y-4 p-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-3 w-40" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-3 w-3/5" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={Search}
              title="No stories match these filters"
              body="Try a broader category, clear the outlet filter, or search for a different term. New stories appear here as they are ingested."
              action={
                <button onClick={() => { setQ(''); setCat('All'); setOutlet(null) }} className="mt-1 text-[12px] text-signal hover:underline">
                  Reset filters
                </button>
              }
            />
          </div>
        ) : (
          <ul className="divide-y divide-white/5">
            <AnimatePresence initial={false}>
              {items.map((n) => (
                <Story key={n.id} n={n} />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </Panel>

      <div className="col-span-12 grid content-start gap-3 md:grid-cols-2 lg:gap-4 xl:col-span-4 xl:grid-cols-1">
        <Panel title="Trending stories" subtitle="By estimated reach, last 3 hours" source="demo" bodyClassName="px-0">
          <ol>
            {[...NEWS].sort((a, b) => b.reach - a.reach).slice(0, 5).map((n, i) => (
              <li key={n.id} className="flex gap-3 px-4 py-2 transition-colors hover:bg-ink-750">
                <span className="num pt-px text-[18px] leading-none font-semibold text-fg-subtle/70">{i + 1}</span>
                <div className="min-w-0">
                  <p className="line-clamp-2 text-[12.5px] leading-snug text-fg">{n.headline}</p>
                  <p className="num mt-0.5 flex items-center gap-1 text-[11px] text-fg-subtle">
                    <TrendingUp size={11} aria-hidden /> {compact(n.reach)} reach
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel title="Source comparison" subtitle="Political stories this period, and average tone" source="demo">
          <ul className="space-y-2">
            {SOURCE_COMPARISON.map((s) => {
              const o = OUTLETS.find((x) => x.name === s.outlet)!
              const max = Math.max(...SOURCE_COMPARISON.map((x) => x.stories))
              const active = outlet === o.id
              return (
                <li key={s.outlet}>
                  <button
                    onClick={() => setOutlet(active ? null : o.id)}
                    aria-pressed={active}
                    className={cx('w-full rounded-sm px-2 py-1.5 text-left transition-colors', active ? 'bg-ink-700' : 'hover:bg-ink-750')}
                  >
                    <div className="mb-1 flex items-center gap-2 text-[12px]">
                      <span className="grid size-4.5 place-items-center rounded-xs font-mono text-[8.5px] font-bold text-ink-900" style={{ background: o.tone }} aria-hidden>{o.mono}</span>
                      <span className="flex-1 truncate text-fg-muted">{s.outlet}</span>
                      <span className="num text-fg">{s.stories}</span>
                      <span className="num w-10 text-right" style={{ color: s.tone >= 0 ? SENTIMENT.positive : SENTIMENT.negative }}>
                        {s.tone > 0 ? '+' : ''}{s.tone.toFixed(2)}
                      </span>
                    </div>
                    <div className="h-1 overflow-hidden rounded-full bg-ink-700">
                      <motion.div className="h-full rounded-full bg-royal" initial={{ width: 0 }} animate={{ width: `${(s.stories / max) * 100}%` }} transition={{ duration: 0.6 }} />
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="mt-2 text-[11px] text-fg-subtle">Click an outlet to filter the feed.</p>
        </Panel>
      </div>

      <Panel className="col-span-12" title="News activity" subtitle="Political stories ingested per hour, last 72 hours. Drag the handles below the chart to zoom." source="demo">
        <div className="h-60">
          <ResponsiveContainer>
            <BarChart data={HOURLY} margin={{ top: 8, right: 4, left: -16, bottom: 0 }} barCategoryGap={1}>
              <CartesianGrid stroke={C.line} vertical={false} />
              <XAxis dataKey="t" tick={{ fill: C.subtle }} tickLine={false} axisLine={{ stroke: C.line }} minTickGap={60} />
              <YAxis tick={{ fill: C.subtle }} tickLine={false} axisLine={false} width={40} />
              <Tooltip content={<ChartTip />} cursor={{ fill: 'rgba(155,170,189,0.08)' }} />
              <Bar dataKey="stories" name="Stories" fill={C.signal} fillOpacity={0.8} radius={[2, 2, 0, 0]} animationDuration={600} />
              <Brush dataKey="t" height={22} stroke="#0a8fbd" fill={C.bg} travellerWidth={8} startIndex={24} tickFormatter={() => ''} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <Panel className="col-span-12" title="Political event timeline" subtitle="Events that shaped coverage, sized by story volume" source="demo">
        <Timeline />
      </Panel>
    </Page>
  )
}

function Story({ n }: { n: NewsItem }) {
  const [open, setOpen] = useState(false)
  const o = OUTLETS.find((x) => x.id === n.outlet)!
  return (
    <motion.li layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
      <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="group w-full px-4 py-3.5 text-left transition-colors hover:bg-ink-750">
        <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-fg-subtle">
          <span className="grid size-5 place-items-center rounded-xs font-mono text-[9px] font-bold text-ink-900" style={{ background: o.tone }} aria-hidden>{o.mono}</span>
          <span className="font-medium text-fg-muted">{o.name}</span>
          <span aria-hidden>·</span>
          <time className="num">{ago(n.minutesAgo)}</time>
          {n.state && (<><span aria-hidden>·</span><span>{n.state}</span></>)}
          <span className={cx('ml-auto rounded-xs border px-1.5 py-px text-[10px] uppercase tracking-wider', n.category === 'Fact-check' ? 'border-warn/40 text-warn' : 'hairline')}>
            {n.category}
          </span>
        </div>
        <div className="flex items-start gap-3">
          <p className="flex-1 text-[14px] leading-snug font-medium text-fg">{n.headline}</p>
          <ChevronDown size={15} className={cx('mt-0.5 shrink-0 text-fg-subtle transition-transform duration-200', open && 'rotate-180')} aria-hidden />
        </div>
        <div className="grid transition-[grid-template-rows] duration-300 ease-out" style={{ gridTemplateRows: open ? '1fr' : '0fr' }}>
          <div className="overflow-hidden">
            <div className="mt-2.5 rounded-sm border border-signal/15 bg-signal/[0.04] p-3">
              <p className="mb-1 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-signal">
                <Sparkles size={10} aria-hidden /> AI summary
              </p>
              <p className="text-[12.5px] leading-relaxed text-fg-muted">{n.summary}</p>
              <div className="num mt-2 flex gap-4 text-[11px] text-fg-subtle">
                <span>Reach {compact(n.reach)}</span>
                <span>Tone {n.sentiment > 0 ? '+' : ''}{n.sentiment.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </button>
    </motion.li>
  )
}
