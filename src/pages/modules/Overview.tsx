import { motion } from 'framer-motion'
import { ArrowRight, Radio } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Closest } from '../../components/Closest'
import { DataGate } from '../../components/DataGate'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Hemicycle } from '../../components/Hemicycle'
import { IndiaMap } from '../../components/IndiaMap'
import { Page } from '../../components/Page'
import {
  ChartSkeleton, ChartTip, compact, Counter, cx, Delta, LegendItem, Panel, panelVariants, Segmented, SourceTag, useSimulatedLoad, ago,
} from '../../components/ui'
import { EVENT_TIMELINE, NEWS, OUTLETS, SENTIMENT_DAYS, STATE_ACTIVITY, TOPICS } from '../../data/demo'
import { allianceSeats, ECI_SOURCE, MAJORITY, nationalTotals2024, STATE_BY_NAME, STATES, TOTAL_SEATS } from '../../data/elections'
import { useDataset } from '../../lib/data'
import { RANGE_DAYS, useFilters } from '../../lib/filters'
import { ALLIANCE_COLOR, C, seqColor, SENTIMENT } from '../../lib/theme'

const totals = nationalTotals2024()

export default function Overview() {
  const { state, setState, range, tick } = useFilters()
  const seats = useDataset('seats-2024')
  const nav = useNavigate()
  const loading = useSimulatedLoad([range, state, tick])
  const [metric, setMetric] = useState<'nda' | 'activity'>('nda')

  const days = useMemo(() => SENTIMENT_DAYS.slice(-RANGE_DAYS[range]), [range])
  const maxAct = Math.max(...Object.values(STATE_ACTIVITY).map((a) => a.mentions))
  const fill = (n: string) => {
    const s = STATE_BY_NAME.get(n)
    if (!s) return C.raised
    if (metric === 'nda') return seqColor(allianceSeats(s).NDA / s.seats)
    return seqColor(STATE_ACTIVITY[n].mentions / maxAct)
  }
  const pulses = useMemo(
    () => Object.entries(STATE_ACTIVITY).sort((a, b) => b[1].change - a[1].change).slice(0, 4).map(([n]) => n),
    [],
  )
  const ranked = useMemo(
    () => [...STATES].sort((a, b) => STATE_ACTIVITY[b.name].mentions - STATE_ACTIVITY[a.name].mentions).slice(0, 6),
    [],
  )
  const sel = state ? STATE_BY_NAME.get(state) : null
  const totalMentions = days.reduce((a, d) => a + d.positive + d.neutral + d.negative, 0)
  const net = days.reduce((a, d) => a + (d.positive - d.negative) / (d.positive + d.neutral + d.negative), 0) / days.length

  return (
    <Page
      title="Overview"
      description="The national picture: the current Lok Sabha, where political attention is concentrated, and what the newsroom should watch next."
    >
      {/* ── Status band ─────────────────────────────── */}
      <Panel className="col-span-12" bodyClassName="p-0">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(280px,1.1fr)_2fr]">
          <div className="border-b hairline px-5 pt-4 pb-3 md:border-r md:border-b-0">
            <div className="flex items-center justify-between">
              <p className="eyebrow">18th Lok Sabha · 2024</p>
              <SourceTag kind="real" />
            </div>
            <Hemicycle
              height={150}
              total={TOTAL_SEATS}
              majority={MAJORITY}
              groups={[
                { key: 'NDA', label: 'NDA', seats: totals.alliances.NDA, color: ALLIANCE_COLOR.NDA },
                { key: 'Other', label: 'Others', seats: totals.alliances.Other, color: ALLIANCE_COLOR.Other },
                { key: 'INDIA', label: 'INDIA', seats: totals.alliances.INDIA, color: ALLIANCE_COLOR.INDIA },
              ]}
            />
          </div>
          <dl className="grid grid-cols-2 lg:grid-cols-4">
            <Figure label="NDA majority margin" source="real" value={<Counter value={totals.alliances.NDA - MAJORITY} prefix="+" />} note={`${totals.alliances.NDA} of ${TOTAL_SEATS} seats`} />
            <Figure label="Voter turnout 2024" source="real" value={<Counter value={65.79} decimals={2} suffix="%" />} note={<Delta value={65.79 - 67.4} suffix=" pts vs 2019" />} />
            <Figure label="Mentions tracked" source="demo" value={<Counter value={totalMentions} />} note={`${days.length} days · 9 languages`} />
            <Figure
              label="Net sentiment"
              source="demo"
              value={<Counter value={net * 100} decimals={1} prefix={net >= 0 ? '+' : ''} />}
              note="positive − negative, % of volume"
              last
            />
          </dl>
        </div>
      </Panel>

      {/* ── Political activity map ─────────────────── */}
      <Panel
        className="col-span-12 xl:col-span-8"
        title="Political activity map"
        subtitle={metric === 'nda' ? 'Share of each state’s Lok Sabha seats won by NDA, 2024' : 'Political news mentions per state, selected period'}
        source={metric === 'nda' ? 'real' : 'demo'}
        actions={
          <Segmented
            label="Map metric"
            size="xs"
            value={metric}
            onChange={setMetric}
            options={[
              { value: 'nda', label: 'NDA seat share' },
              { value: 'activity', label: 'News activity' },
            ]}
          />
        }
        footnote={metric === 'nda' ? ECI_SOURCE : 'Pulsing markers: four fastest-rising states by mention volume (demo).'}
      >
        <div className="grid gap-4 md:grid-cols-[1fr_240px]">
          <div className="relative grid-field rounded-sm">
            <IndiaMap
              className="mx-auto aspect-[1000/1130] max-h-[520px]"
              fill={fill}
              selected={state}
              onSelect={setState}
              pulses={metric === 'activity' ? pulses : []}
              tooltip={(n) => <StateTip name={n} metric={metric} />}
            />
            <div className="absolute bottom-2 left-2 flex items-center gap-2 rounded-sm bg-ink-900/80 px-2 py-1.5 backdrop-blur">
              <span className="num text-[10px] text-fg-subtle">{metric === 'nda' ? '0%' : 'Low'}</span>
              <span className="flex h-1.5 w-24 overflow-hidden rounded-full">
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <span key={i} className="flex-1" style={{ background: seqColor(i / 6) }} />
                ))}
              </span>
              <span className="num text-[10px] text-fg-subtle">{metric === 'nda' ? '100%' : 'High'}</span>
            </div>
          </div>

          <div className="min-w-0">
            {sel ? (
              <motion.div key={sel.code} initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }}>
                <p className="eyebrow">Selected</p>
                <p className="mt-1 font-display text-[18px] font-bold">{sel.name}</p>
                <p className="num mt-0.5 text-[12px] text-fg-muted">{sel.seats} Lok Sabha seats</p>
                <AllianceBar s={sel} />
                <ul className="mt-3 space-y-1.5">
                  {Object.entries(sel.r2024)
                    .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
                    .map(([p, n]) => (
                      <li key={p} className="flex justify-between text-[12.5px]">
                        <span className="text-fg-muted">{p}</span>
                        <span className="num">{n}</span>
                      </li>
                    ))}
                </ul>
                <Link to="/app/constituencies" className="mt-4 inline-flex items-center gap-1 text-[12px] text-signal hover:underline">
                  Constituency analytics <ArrowRight size={12} />
                </Link>
              </motion.div>
            ) : (
              <div>
                <p className="eyebrow mb-2">Most discussed states</p>
                <ol className="space-y-px">
                  {ranked.map((s, i) => (
                    <li key={s.code}>
                      <button
                        onClick={() => setState(s.name)}
                        className="group flex w-full items-center gap-2.5 rounded-sm px-2 py-1.5 text-left transition-colors hover:bg-ink-700"
                      >
                        <span className="num w-4 text-[11px] text-fg-subtle">{i + 1}</span>
                        <span className="min-w-0 flex-1 truncate text-[12.5px]">{s.name}</span>
                        <span className="num text-[11.5px] text-fg-muted">{compact(STATE_ACTIVITY[s.name].mentions)}</span>
                        <Delta value={STATE_ACTIVITY[s.name].change} />
                      </button>
                    </li>
                  ))}
                </ol>
                <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-fg-subtle">
                  <SourceTag kind="demo" /> Click any state to drill in.
                </p>
              </div>
            )}
          </div>
        </div>
      </Panel>

      {/* ── News intelligence feed ─────────────────── */}
      <Panel
        className="col-span-12 md:col-span-6 xl:col-span-4"
        title="News intelligence"
        subtitle="Latest political stories with AI summaries"
        source="demo"
        actions={
          <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-ok">
            <Radio size={11} className="animate-pulse" aria-hidden /> Live
          </span>
        }
        bodyClassName="px-0 pb-0"
        footnote={
          <Link to="/app/news" className="inline-flex items-center gap-1 text-signal hover:underline">
            Open news monitoring <ArrowRight size={12} />
          </Link>
        }
      >
        <ul className="divide-y divide-white/5">
          {NEWS.slice(0, 5).map((n) => {
            const o = OUTLETS.find((x) => x.id === n.outlet)!
            return (
              <li key={n.id} className="group px-4 py-3 transition-colors hover:bg-ink-750">
                <div className="mb-1 flex items-center gap-2 text-[11px] text-fg-subtle">
                  <span className="grid size-4.5 place-items-center rounded-xs font-mono text-[8.5px] font-bold text-ink-900" style={{ background: o.tone }} aria-hidden>
                    {o.mono}
                  </span>
                  <span className="text-fg-muted">{o.name}</span>
                  <span aria-hidden>·</span>
                  <span className="num">{ago(n.minutesAgo)}</span>
                  <span className="ml-auto rounded-xs border hairline px-1.5 py-px text-[10px] uppercase tracking-wider">{n.category}</span>
                </div>
                <p className="text-[13px] leading-snug font-medium text-fg group-hover:text-white">{n.headline}</p>
              </li>
            )
          })}
        </ul>
      </Panel>

      {/* ── Sentiment trend ─────────────────────────── */}
      <Panel
        className="col-span-12 md:col-span-6 xl:col-span-8"
        title="Sentiment volume"
        subtitle="Daily political mentions by tone"
        source="demo"
        actions={
          <div className="hidden gap-3 sm:flex">
            <LegendItem color={SENTIMENT.positive} label="Positive" />
            <LegendItem color={SENTIMENT.neutral} label="Neutral" />
            <LegendItem color={SENTIMENT.negative} label="Negative" />
          </div>
        }
      >
        {loading ? (
          <ChartSkeleton height={240} />
        ) : (
          <div className="h-60">
            <ResponsiveContainer>
              <AreaChart data={days} margin={{ top: 8, right: 4, left: -12, bottom: 0 }}>
                <CartesianGrid stroke={C.line} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: C.subtle }} tickLine={false} axisLine={{ stroke: C.line }} minTickGap={36} />
                <YAxis tick={{ fill: C.subtle }} tickLine={false} axisLine={false} tickFormatter={(v) => compact(v)} width={48} />
                <Tooltip content={<ChartTip />} cursor={{ stroke: C.lineStrong }} />
                <Area type="monotone" dataKey="negative" name="Negative" stackId="1" stroke={SENTIMENT.negative} strokeWidth={1.5} fill={SENTIMENT.negative} fillOpacity={0.28} animationDuration={700} />
                <Area type="monotone" dataKey="neutral" name="Neutral" stackId="1" stroke="#56667c" strokeWidth={1.5} fill={SENTIMENT.neutral} fillOpacity={0.45} animationDuration={700} />
                <Area type="monotone" dataKey="positive" name="Positive" stackId="1" stroke={SENTIMENT.positive} strokeWidth={1.5} fill={SENTIMENT.positive} fillOpacity={0.28} animationDuration={700} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Panel>

      {/* ── Issue distribution ─────────────────────── */}
      <Panel className="col-span-12 xl:col-span-4" title="Issue distribution" subtitle="Share of political conversation" source="demo">
        <IssueBars />
      </Panel>

      {/* ── Political trend timeline ───────────────── */}
      <Panel
        className="col-span-12 xl:col-span-8"
        title="Political trend timeline"
        subtitle="Major events in the last 90 days, sized by coverage volume"
        source="demo"
      >
        <Timeline />
      </Panel>

      {/* ── Closest contests (real) ───────────────── */}
      <Panel
        className="col-span-12 xl:col-span-4"
        bodyClassName="px-0 pb-2"
        title="Closest contests, 2024"
        subtitle={state ? `Narrowest winning margins in ${state}` : 'Narrowest winning margins nationally'}
        source="real"
        sourceLabel="Lok Sabha dataset"
        actions={
          <Link to="/app/constituencies" className="inline-flex items-center gap-1 text-[12px] text-signal hover:underline">
            All seats <ArrowRight size={12} aria-hidden />
          </Link>
        }
      >
        <DataGate state={seats} label="constituency results" height={240}>
          {(data) => <Closest seats={data} stateFilter={state} limit={6} onSeat={(id) => nav(`/app/constituencies?seat=${encodeURIComponent(id)}`)} />}
        </DataGate>
      </Panel>
    </Page>
  )
}

function Figure({ label, value, note, source, last }: { label: string; value: React.ReactNode; note: React.ReactNode; source: 'demo' | 'real'; last?: boolean }) {
  return (
    <motion.div
      variants={panelVariants}
      className={cx('flex flex-col justify-between gap-3 hairline px-5 py-4 odd:border-r [&:nth-child(-n+2)]:border-b lg:[&:nth-child(-n+2)]:border-b-0', !last && 'lg:border-r')}
    >
      <dt className="flex items-center justify-between gap-2 text-[12px] text-fg-muted">
        {label}
        <span className={cx('size-1.5 rounded-full', source === 'real' ? 'bg-signal' : 'border border-dashed border-fg-subtle')} title={source === 'real' ? 'ECI data' : 'Demo data'} />
      </dt>
      <dd>
        <div className="font-display text-[28px] leading-none font-bold tracking-tight">{value}</div>
        <div className="mt-1.5 text-[11.5px] text-fg-subtle">{note}</div>
      </dd>
    </motion.div>
  )
}

function StateTip({ name, metric }: { name: string; metric: 'nda' | 'activity' }) {
  const s = STATE_BY_NAME.get(name)
  if (!s) return <p className="text-[12px]">{name}</p>
  const a = allianceSeats(s)
  const act = STATE_ACTIVITY[name]
  return (
    <div className="text-[12px]">
      <p className="mb-1 font-medium text-fg">{name}</p>
      {metric === 'nda' ? (
        <div className="space-y-0.5 text-fg-muted">
          <p className="flex justify-between gap-6">NDA <span className="num text-fg">{a.NDA}/{s.seats}</span></p>
          <p className="flex justify-between gap-6">INDIA <span className="num text-fg">{a.INDIA}/{s.seats}</span></p>
          {a.Other > 0 && <p className="flex justify-between gap-6">Others <span className="num text-fg">{a.Other}</span></p>}
        </div>
      ) : (
        <div className="space-y-0.5 text-fg-muted">
          <p className="flex justify-between gap-6">Mentions <span className="num text-fg">{act.mentions.toLocaleString('en-IN')}</span></p>
          <p className="flex justify-between gap-6">Change <Delta value={act.change} /></p>
        </div>
      )}
    </div>
  )
}

export function AllianceBar({ s }: { s: (typeof STATES)[number] }) {
  const a = allianceSeats(s)
  const parts = [
    { k: 'NDA', v: a.NDA },
    { k: 'INDIA', v: a.INDIA },
    { k: 'Other', v: a.Other },
  ].filter((p) => p.v > 0)
  return (
    <div className="mt-3">
      <div className="flex h-2 gap-[2px] overflow-hidden rounded-full">
        {parts.map((p) => (
          <motion.span
            key={p.k}
            initial={{ flexGrow: 0 }}
            animate={{ flexGrow: p.v }}
            transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
            style={{ background: ALLIANCE_COLOR[p.k], flexBasis: 0 }}
          />
        ))}
      </div>
      <div className="mt-1.5 flex gap-3">
        {parts.map((p) => (
          <LegendItem key={p.k} color={ALLIANCE_COLOR[p.k]} label={<>{p.k === 'Other' ? 'Others' : p.k} <span className="num text-fg">{p.v}</span></>} />
        ))}
      </div>
    </div>
  )
}

function IssueBars() {
  const total = TOPICS.reduce((a, t) => a + t.volume, 0)
  const top = TOPICS.slice(0, 7)
  return (
    <ul className="space-y-2.5 pt-1">
      {top.map((t, i) => {
        const pct = (t.volume / total) * 100
        return (
          <li key={t.id} className="group">
            <div className="mb-1 flex items-baseline justify-between gap-2 text-[12.5px]">
              <span className="truncate text-fg-muted group-hover:text-fg">{t.name}</span>
              <span className="num shrink-0 text-fg">{pct.toFixed(1)}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-ink-700">
              <motion.div
                className="h-full rounded-full bg-signal"
                initial={{ width: 0 }}
                animate={{ width: `${(pct / ((top[0].volume / total) * 100)) * 100}%` }}
                transition={{ duration: 0.7, delay: 0.1 + i * 0.05, ease: [0.25, 1, 0.5, 1] }}
                style={{ opacity: 1 - i * 0.08 }}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}

const KIND_COLOR: Record<string, string> = {
  Parliament: '#338ced',
  Campaign: '#e76624',
  Policy: '#0aac23',
  Court: '#9887ef',
  Protest: '#e24d8b',
}

export function Timeline() {
  const [hover, setHover] = useState<string | null>(null)
  const [kind, setKind] = useState<string | null>(null)
  const ev = EVENT_TIMELINE
  const t0 = ev[0].ts
  const t1 = ev[ev.length - 1].ts
  const maxV = Math.max(...ev.map((e) => e.volume))
  const h = ev.find((e) => e.id === hover)
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {Object.entries(KIND_COLOR).map(([k, c]) => (
          <button
            key={k}
            onClick={() => setKind(kind === k ? null : k)}
            aria-pressed={kind === k}
            className={cx(
              'inline-flex items-center gap-1.5 rounded-xs border px-2 py-0.5 text-[11.5px] transition-colors',
              kind === k ? 'border-white/25 bg-ink-700 text-fg' : 'hairline text-fg-muted hover:text-fg',
            )}
          >
            <span className="size-2 rounded-full" style={{ background: c }} aria-hidden />
            {k}
          </button>
        ))}
      </div>
      <div className="relative h-40 overflow-x-auto">
        <div className="relative h-full min-w-[640px]">
          <div className="absolute inset-x-0 bottom-6 h-px bg-white/10" />
          {ev.map((e) => {
            const x = ((e.ts - t0) / (t1 - t0)) * 96 + 2
            const hgt = 18 + (e.volume / maxV) * 78
            const off = kind && e.kind !== kind
            return (
              <button
                key={e.id}
                onMouseEnter={() => setHover(e.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(e.id)}
                onBlur={() => setHover(null)}
                aria-label={`${e.label}: ${e.title}, ${e.kind}`}
                className="absolute bottom-6 flex w-5 -translate-x-1/2 flex-col items-center justify-end transition-opacity duration-200"
                style={{ left: `${x}%`, height: hgt + 8, opacity: off ? 0.18 : 1 }}
              >
                <motion.span
                  className="block w-px origin-bottom"
                  style={{ background: KIND_COLOR[e.kind], height: hgt }}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.5, delay: 0.2 + Number(e.id.slice(1)) * 0.03, ease: [0.25, 1, 0.5, 1] }}
                />
                <span
                  className={cx('absolute top-0 size-2.5 rounded-full ring-2 ring-ink-800 transition-transform', hover === e.id && 'scale-150')}
                  style={{ background: KIND_COLOR[e.kind] }}
                />
              </button>
            )
          })}
          {[0, 0.25, 0.5, 0.75, 1].map((f) => (
            <span key={f} className={cx('num absolute bottom-0 text-[10.5px] whitespace-nowrap text-fg-subtle', f === 0 ? '' : f === 1 ? '-translate-x-full' : '-translate-x-1/2')} style={{ left: `${f * 96 + 2}%` }}>
              {new Date(t0 + (t1 - t0) * f).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-2 min-h-10 border-t hairline pt-2.5 text-[12.5px]">
        {h ? (
          <p>
            <span className="num text-fg-subtle">{h.label}</span>
            <span className="mx-2 text-fg-subtle">·</span>
            <span className="font-medium text-fg">{h.title}</span>
            <span className="mx-2 text-fg-subtle">·</span>
            <span className="num text-fg-muted">{h.volume.toLocaleString('en-IN')} stories</span>
          </p>
        ) : (
          <p className="text-fg-subtle">Hover an event for details. Filter by type above.</p>
        )}
      </div>
    </div>
  )
}
