import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { EChart } from '../../components/EChart'
import { Page } from '../../components/Page'
import { ChartSkeleton, ChartTip, cx, LegendItem, Panel, useSimulatedLoad } from '../../components/ui'
import { LANGUAGES, SENTIMENT_DAYS, SENTIMENT_PARTIES, type SentimentParty } from '../../data/demo'
import { RANGE_DAYS, useFilters } from '../../lib/filters'
import { C, PARTY_COLOR, SENTIMENT } from '../../lib/theme'

export default function Sentiment() {
  const { range, tick, state } = useFilters()
  const loading = useSimulatedLoad([range, tick, state])
  const [active, setActive] = useState<SentimentParty[]>([...SENTIMENT_PARTIES])
  const days = useMemo(() => SENTIMENT_DAYS.slice(-RANGE_DAYS[range]), [range])
  const lineData = useMemo(() => days.map((d) => ({ label: d.label, ...d.net })), [days])

  const toggle = (p: SentimentParty) =>
    setActive((a) => (a.includes(p) ? (a.length > 1 ? a.filter((x) => x !== p) : a) : [...a, p]))

  return (
    <Page title="Political Sentiment" description="How audiences talk about parties across platforms and languages. Net score = positive minus negative mentions, as % of volume.">
      <Panel
        className="col-span-12 xl:col-span-8"
        title="Net sentiment by party"
        subtitle="Daily, 7-day smoothing off. Click a party to show or hide it."
        source="demo"
        actions={
          <div className="flex flex-wrap gap-1">
            {SENTIMENT_PARTIES.map((p) => (
              <button
                key={p}
                onClick={() => toggle(p)}
                aria-pressed={active.includes(p)}
                className={cx(
                  'inline-flex items-center gap-1.5 rounded-xs border px-2 py-0.5 text-[11.5px] transition-all',
                  active.includes(p) ? 'border-white/15 text-fg' : 'hairline text-fg-subtle line-through',
                )}
              >
                <span className="h-0.5 w-3 rounded-full" style={{ background: PARTY_COLOR[p] }} aria-hidden />
                {p}
              </button>
            ))}
          </div>
        }
      >
        {loading ? (
          <ChartSkeleton height={300} />
        ) : (
          <div className="h-75">
            <ResponsiveContainer>
              <LineChart data={lineData} margin={{ top: 10, right: 30, left: -16, bottom: 0 }}>
                <CartesianGrid stroke={C.line} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: C.subtle }} tickLine={false} axisLine={{ stroke: C.line }} minTickGap={40} />
                <YAxis tick={{ fill: C.subtle }} tickLine={false} axisLine={false} width={44} tickFormatter={(v) => (v > 0 ? `+${v}` : v)} />
                <ReferenceLine y={0} stroke={C.lineStrong} />
                <Tooltip content={<ChartTip fmt={(v) => (v > 0 ? '+' : '') + v.toFixed(1)} />} cursor={{ stroke: C.lineStrong }} />
                {SENTIMENT_PARTIES.filter((p) => active.includes(p)).map((p) => (
                  <Line
                    key={p}
                    type="monotone"
                    dataKey={p}
                    name={p}
                    stroke={PARTY_COLOR[p]}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 2, stroke: C.surface }}
                    animationDuration={600}
                    label={(props: { index?: number; x?: number | string; y?: number | string }) =>
                      props.index === lineData.length - 1 ? (
                        <text key={p} x={Number(props.x ?? 0) + 6} y={Number(props.y ?? 0) + 3} fill={C.muted} fontSize={10.5} fontFamily="Geist Mono Variable">
                          {p}
                        </text>
                      ) : (
                        <g key={`${p}-${props.index}`} />
                      )
                    }
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Panel>

      <Panel className="col-span-12 md:col-span-6 xl:col-span-4" title="Party comparison" subtitle="Net sentiment, start vs end of period" source="demo">
        <Dumbbell days={days} />
      </Panel>

      <Panel className="col-span-12 md:col-span-6 xl:col-span-5" title="Sentiment distribution" subtitle="Tone mix of mentions per party" source="demo"
        actions={<div className="hidden gap-2.5 sm:flex"><LegendItem color={SENTIMENT.negative} label="Neg" /><LegendItem color={SENTIMENT.neutral} label="Neu" /><LegendItem color={SENTIMENT.positive} label="Pos" /></div>}>
        <Distribution />
      </Panel>

      <Panel className="col-span-12 xl:col-span-7" title="Language distribution" subtitle="Share of volume and tone, by language of the post or article" source="demo">
        <Languages />
      </Panel>

      <Panel
        className="col-span-12"
        title="Historical sentiment calendar"
        subtitle="Net sentiment across all parties, by day — last six months"
        source="demo"
        actions={
          <div className="hidden items-center gap-2 sm:flex">
            <span className="num text-[10.5px] text-fg-subtle">−15</span>
            <span className="flex h-1.5 w-28 overflow-hidden rounded-full" style={{ background: `linear-gradient(90deg, ${SENTIMENT.negative}, ${SENTIMENT.neutral}, ${SENTIMENT.positive})` }} />
            <span className="num text-[10.5px] text-fg-subtle">+15</span>
          </div>
        }
      >
        <Calendar />
      </Panel>
    </Page>
  )
}

function Dumbbell({ days }: { days: typeof SENTIMENT_DAYS }) {
  const first = days[0].net
  const last = days[days.length - 1].net
  const lo = -30
  const hi = 30
  const x = (v: number) => ((v - lo) / (hi - lo)) * 100
  return (
    <div className="pt-2">
      <div className="relative mb-2 ml-14 h-4">
        {[-20, 0, 20].map((t) => (
          <span key={t} className="num absolute -translate-x-1/2 text-[10px] text-fg-subtle" style={{ left: `${x(t)}%` }}>
            {t > 0 ? `+${t}` : t}
          </span>
        ))}
      </div>
      <ul className="space-y-4">
        {SENTIMENT_PARTIES.map((p, i) => {
          const a = first[p]
          const b = last[p]
          return (
            <li key={p} className="flex items-center gap-3">
              <span className="w-11 text-[12px] font-medium text-fg-muted">{p}</span>
              <div className="relative h-6 flex-1">
                <span className="absolute inset-y-0 w-px bg-white/15" style={{ left: `${x(0)}%` }} />
                <span className="absolute top-1/2 h-px w-full -translate-y-1/2 bg-white/5" />
                <motion.span
                  className="absolute top-1/2 h-0.5 -translate-y-1/2 rounded-full"
                  style={{ background: PARTY_COLOR[p], opacity: 0.5, left: `${x(Math.min(a, b))}%` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.abs(x(b) - x(a))}%` }}
                  transition={{ duration: 0.6, delay: 0.15 + i * 0.07 }}
                />
                <span className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-ink-800" style={{ left: `${x(a)}%`, borderColor: PARTY_COLOR[p] }} title={`Start ${a.toFixed(1)}`} />
                <motion.span
                  className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-ink-800"
                  style={{ background: PARTY_COLOR[p] }}
                  initial={{ left: `${x(a)}%` }}
                  animate={{ left: `${x(b)}%` }}
                  transition={{ duration: 0.6, delay: 0.15 + i * 0.07 }}
                  title={`End ${b.toFixed(1)}`}
                />
              </div>
              <span className="num w-12 text-right text-[12px]">{b > 0 ? '+' : ''}{b.toFixed(1)}</span>
            </li>
          )
        })}
      </ul>
      <div className="mt-5 flex gap-4 border-t hairline pt-3">
        <LegendItem color="transparent" label={<span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full border-2 border-fg-muted" />Period start</span>} />
        <LegendItem color="transparent" label={<span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-fg-muted" />Period end</span>} />
      </div>
    </div>
  )
}

const DIST = [
  { p: 'BJP', pos: 36, neu: 33, neg: 31 },
  { p: 'INC', pos: 31, neu: 37, neg: 32 },
  { p: 'SP', pos: 28, neu: 39, neg: 33 },
  { p: 'AITC', pos: 30, neu: 38, neg: 32 },
  { p: 'DMK', pos: 34, neu: 36, neg: 30 },
]

function Distribution() {
  return (
    <ul className="space-y-3.5 pt-2">
      {DIST.map((d, i) => (
        <li key={d.p}>
          <div className="mb-1 flex justify-between text-[12px]">
            <span className="font-medium text-fg-muted">{d.p}</span>
            <span className="num text-fg-subtle">
              <span className="text-fg">{d.pos}%</span> pos · <span className="text-fg">{d.neg}%</span> neg
            </span>
          </div>
          <div className="flex h-2.5 gap-[2px] overflow-hidden rounded-xs">
            {[
              { v: d.neg, c: SENTIMENT.negative, k: 'Negative' },
              { v: d.neu, c: SENTIMENT.neutral, k: 'Neutral' },
              { v: d.pos, c: SENTIMENT.positive, k: 'Positive' },
            ].map((s) => (
              <motion.span
                key={s.k}
                title={`${s.k} ${s.v}%`}
                style={{ background: s.c, flexBasis: 0 }}
                initial={{ flexGrow: 0 }}
                animate={{ flexGrow: s.v }}
                transition={{ duration: 0.6, delay: 0.1 + i * 0.05 }}
                className="transition-opacity hover:opacity-80"
              />
            ))}
          </div>
        </li>
      ))}
    </ul>
  )
}

function Languages() {
  const max = Math.max(...LANGUAGES.map((l) => l.share))
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-[12.5px]">
        <thead>
          <tr className="text-left text-[11px] text-fg-subtle">
            <th className="pb-2 font-normal">Language</th>
            <th className="pb-2 font-normal">Share of volume</th>
            <th className="pb-2 text-right font-normal">Pos</th>
            <th className="pb-2 text-right font-normal">Neg</th>
            <th className="pb-2 pl-4 font-normal">Net</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {LANGUAGES.map((l, i) => {
            const net = l.pos - l.neg
            return (
              <tr key={l.lang} className="group transition-colors hover:bg-ink-750">
                <td className="py-2 pr-3 text-fg">{l.lang}</td>
                <td className="py-2 pr-4">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-700">
                      <motion.div
                        className="h-full rounded-full bg-royal"
                        initial={{ width: 0 }}
                        animate={{ width: `${(l.share / max) * 100}%` }}
                        transition={{ duration: 0.6, delay: i * 0.04 }}
                      />
                    </div>
                    <span className="num w-11 text-right">{l.share.toFixed(1)}%</span>
                  </div>
                </td>
                <td className="num py-2 text-right text-fg-muted">{l.pos}%</td>
                <td className="num py-2 text-right text-fg-muted">{l.neg}%</td>
                <td className="py-2 pl-4">
                  <div className="relative h-3 w-24">
                    <span className="absolute inset-y-0 left-1/2 w-px bg-white/15" />
                    <span
                      className="absolute top-0.5 h-2 rounded-[2px]"
                      style={{
                        background: net >= 0 ? SENTIMENT.positive : SENTIMENT.negative,
                        left: net >= 0 ? '50%' : `${50 - Math.abs(net) * 6}%`,
                        width: `${Math.abs(net) * 6}%`,
                      }}
                    />
                    <span className="sr-only">{net > 0 ? '+' : ''}{net}</span>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function Calendar() {
  const data = SENTIMENT_DAYS.map((d) => {
    const v = (d.net.BJP + d.net.INC + d.net.SP + d.net.AITC) / 4
    return [new Date(d.ts).toISOString().slice(0, 10), Math.round(v * 10) / 10]
  })
  const start = data[0][0] as string
  const end = data[data.length - 1][0] as string
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[760px]">
        <EChart
          ariaLabel="Calendar heatmap of daily net sentiment"
          height={170}
          option={{
            tooltip: {
              formatter: (p: unknown) => {
                const v = (p as { value: [string, number] }).value
                return `<span style="color:#6B7D93;font-family:Geist Mono Variable;font-size:11px">${new Date(v[0]).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span><br/>Net sentiment <b style="font-family:Geist Mono Variable">${v[1] > 0 ? '+' : ''}${v[1]}</b>`
              },
            },
            visualMap: {
              show: false,
              min: -15,
              max: 15,
              inRange: { color: [SENTIMENT.negative, '#7a4a58', SENTIMENT.neutral, '#2f5f95', SENTIMENT.positive] },
            },
            calendar: {
              range: [start, end],
              top: 22,
              left: 34,
              right: 8,
              cellSize: ['auto', 16],
              splitLine: { show: false },
              itemStyle: { borderWidth: 2, borderColor: C.surface, color: C.raised },
              yearLabel: { show: false },
              dayLabel: { color: C.subtle, fontSize: 10, nameMap: ['S', 'M', 'T', 'W', 'T', 'F', 'S'] },
              monthLabel: { color: C.muted, fontSize: 10.5, fontFamily: 'Geist Mono Variable' },
            },
            series: [{ type: 'heatmap', coordinateSystem: 'calendar', data, emphasis: { itemStyle: { borderColor: C.fg, borderWidth: 1 } } }],
          }}
        />
      </div>
    </div>
  )
}
