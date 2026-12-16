import { motion } from 'framer-motion'
import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Hemicycle } from '../../components/Hemicycle'
import { Page } from '../../components/Page'
import { DataGate } from '../../components/DataGate'
import { ChartTip, cx, LegendItem, Panel, Segmented } from '../../components/ui'
import { type NationalElection, PARTY_FULL, useDataset } from '../../lib/data'
import { ECI_SOURCE, MAJORITY, NATIONAL_HISTORY, TOP_PARTIES_BY_YEAR, TOTAL_SEATS } from '../../data/elections'
import { C, PARTY_COLOR } from '../../lib/theme'

const SEATS_2019: Record<string, number> = { BJP: 303, INC: 52, SP: 5, AITC: 22, DMK: 23, TDP: 3, 'JD(U)': 16 }
const SEATS_2024: Record<string, number> = { BJP: 240, INC: 99, SP: 37, AITC: 29, DMK: 22, TDP: 16, 'JD(U)': 12 }

export default function History() {
  const national = useDataset('national')
  const [year, setYear] = useState<'2014' | '2019' | '2024'>('2024')
  const y = NATIONAL_HISTORY.find((n) => String(n.year) === year)!
  const top = TOP_PARTIES_BY_YEAR[Number(year)]

  return (
    <Page title="Election History" description="Two decades of Lok Sabha results: how seats, vote share and turnout have moved." scope={false}>
      <Panel
        className="col-span-12 lg:col-span-7"
        title={`Lok Sabha ${year}`}
        subtitle="Seats won, one dot per seat"
        source="real"
        footnote={ECI_SOURCE}
        actions={<Segmented label="Election year" size="xs" value={year} onChange={setYear} options={[{ value: '2014', label: '2014' }, { value: '2019', label: '2019' }, { value: '2024', label: '2024' }]} />}
      >
        <motion.div key={year} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
          <Hemicycle
            height={230}
            total={TOTAL_SEATS}
            majority={MAJORITY}
            groups={[
              { key: 'BJP', label: 'BJP', seats: y.seats.BJP, color: PARTY_COLOR.BJP },
              { key: 'Others', label: 'All others', seats: y.seats.Others, color: PARTY_COLOR.Others },
              { key: 'INC', label: 'INC', seats: y.seats.INC, color: PARTY_COLOR.INC },
            ]}
          />
        </motion.div>
        <div className="mt-4 grid grid-cols-3 border-t hairline pt-3 text-center">
          <div>
            <p className="text-[11px] text-fg-subtle">Turnout</p>
            <p className="num text-[18px] font-semibold">{y.turnout.toFixed(2)}%</p>
          </div>
          <div className="border-x hairline">
            <p className="text-[11px] text-fg-subtle">BJP vote share</p>
            <p className="num text-[18px] font-semibold">{y.vote.BJP.toFixed(2)}%</p>
          </div>
          <div>
            <p className="text-[11px] text-fg-subtle">INC vote share</p>
            <p className="num text-[18px] font-semibold">{y.vote.INC.toFixed(2)}%</p>
          </div>
        </div>
      </Panel>

      <Panel className="col-span-12 lg:col-span-5" title="Largest parties" subtitle={`Seats won, ${year}`} source="real">
        <ul className="space-y-2.5">
          {top.map((p, i) => (
            <li key={p.party}>
              <div className="mb-1 flex justify-between text-[12.5px]">
                <span className="text-fg-muted">{p.party}</span>
                <span className="num">{p.seats}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-ink-700">
                <motion.div
                  key={year + p.party}
                  className="h-full rounded-full"
                  style={{ background: PARTY_COLOR[p.party] ?? PARTY_COLOR.Others }}
                  initial={{ width: 0 }}
                  animate={{ width: `${(p.seats / 303) * 100}%` }}
                  transition={{ duration: 0.6, delay: i * 0.04, ease: [0.25, 1, 0.5, 1] }}
                />
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[11px] text-fg-subtle">Scale is shared across years (max 303 seats, BJP 2019).</p>
      </Panel>

      <Panel className="col-span-12 xl:col-span-7" title="Seats over time" subtitle="BJP, INC and all other parties, 2004–2024" source="real"
        actions={<div className="hidden gap-3 sm:flex"><LegendItem color={PARTY_COLOR.BJP} label="BJP" /><LegendItem color={PARTY_COLOR.INC} label="INC" /><LegendItem color={PARTY_COLOR.Others} label="Others" /></div>}>
        <div className="h-72">
          <ResponsiveContainer>
            <BarChart data={NATIONAL_HISTORY.map((n) => ({ year: n.year, ...n.seats }))} margin={{ top: 10, right: 4, left: -12, bottom: 0 }} barGap={2} barCategoryGap="22%">
              <CartesianGrid stroke={C.line} vertical={false} />
              <XAxis dataKey="year" tick={{ fill: C.subtle }} tickLine={false} axisLine={{ stroke: C.line }} />
              <YAxis tick={{ fill: C.subtle }} tickLine={false} axisLine={false} width={44} />
              <ReferenceLine y={MAJORITY} stroke={C.lineStrong} label={{ value: '272 majority', fill: C.muted, fontSize: 10.5, position: 'insideTopRight', fontFamily: 'Geist Mono Variable' }} />
              <Tooltip content={<ChartTip />} cursor={{ fill: 'rgba(155,170,189,0.06)' }} />
              <Bar dataKey="BJP" name="BJP" fill={PARTY_COLOR.BJP} radius={[4, 4, 0, 0]} animationDuration={700} />
              <Bar dataKey="INC" name="INC" fill={PARTY_COLOR.INC} radius={[4, 4, 0, 0]} animationDuration={700} />
              <Bar dataKey="Others" name="Others" fill={PARTY_COLOR.Others} radius={[4, 4, 0, 0]} animationDuration={700} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <Panel className="col-span-12 xl:col-span-5" title="Votes into seats" subtitle="Vote share vs share of the 543 seats. The gap shows how efficiently votes converted." source="real">
        <VoteSeat />
      </Panel>

      <Panel className="col-span-12" title="Seventy years of the Lok Sabha" subtitle="Seats won by INC, BJP and its predecessor Bharatiya Jana Sangh, and all others, in all 18 general elections" source="real" sourceLabel="Dataset"
        footnote="Computed from candidate-level results in the Lok Sabha dataset. INC(I) in 1980 is counted as INC. BJS (to 1971) and BJP (from 1980) are shown separately, not merged.">
        <DataGate state={national} label="national results" height={320}>
          {(n) => <LongRun data={n} />}
        </DataGate>
      </Panel>

      <Panel className="col-span-12" title="2019 → 2024 swing" subtitle="Seats won by the seven largest parties of 2024" source="real" footnote={ECI_SOURCE}>
        <Slope />
      </Panel>
    </Page>
  )
}

function VoteSeat() {
  const [party, setParty] = useState<'BJP' | 'INC'>('BJP')
  return (
    <div>
      <div className="mb-3"><Segmented label="Party" size="xs" value={party} onChange={setParty} options={[{ value: 'BJP', label: 'BJP' }, { value: 'INC', label: 'INC' }]} /></div>
      <ul className="space-y-3.5">
        {NATIONAL_HISTORY.map((n, i) => {
          const vote = n.vote[party]
          const seat = (n.seats[party] / TOTAL_SEATS) * 100
          const lo = Math.min(vote, seat)
          const hi = Math.max(vote, seat)
          return (
            <li key={n.year} className="grid grid-cols-[38px_1fr_72px] items-center gap-3">
              <span className="num text-[12px] text-fg-muted">{n.year}</span>
              <div className="relative h-5">
                <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
                <motion.div
                  key={party + n.year}
                  className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full"
                  style={{ background: PARTY_COLOR[party], opacity: 0.4, left: `${(lo / 60) * 100}%` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${((hi - lo) / 60) * 100}%` }}
                  transition={{ duration: 0.5, delay: i * 0.05 }}
                />
                <span className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-ink-800" style={{ left: `${(vote / 60) * 100}%`, borderColor: PARTY_COLOR[party] }} title={`Vote share ${vote}%`} />
                <motion.span
                  key={party + n.year + 's'}
                  className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-ink-800"
                  style={{ background: PARTY_COLOR[party] }}
                  initial={{ left: `${(vote / 60) * 100}%` }}
                  animate={{ left: `${(seat / 60) * 100}%` }}
                  transition={{ duration: 0.5, delay: i * 0.05 }}
                  title={`Seat share ${seat.toFixed(1)}%`}
                />
              </div>
              <span className={cx('num text-right text-[11.5px]', seat >= vote ? 'text-fg' : 'text-fg-muted')}>
                {seat - vote > 0 ? '+' : ''}{(seat - vote).toFixed(1)} pts
              </span>
            </li>
          )
        })}
      </ul>
      <div className="mt-2 ml-[50px] flex justify-between pr-[84px]">
        {[0, 20, 40, 60].map((t) => <span key={t} className="num text-[10px] text-fg-subtle">{t}%</span>)}
      </div>
      <div className="mt-3 flex gap-4 border-t hairline pt-3">
        <LegendItem color="transparent" label={<span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full border-2 border-fg-muted" />Vote share</span>} />
        <LegendItem color="transparent" label={<span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-fg-muted" />Seat share</span>} />
      </div>
    </div>
  )
}

/** Spread labels vertically so none are closer than `gap` px, keeping order. */
function spread(ys: number[], gap: number, min: number, max: number) {
  const idx = ys.map((y, i) => [y, i] as const).sort((a, b) => a[0] - b[0])
  const out = new Array<number>(ys.length)
  let prev = -Infinity
  for (const [y, i] of idx) {
    const v = Math.max(y, prev + gap)
    out[i] = v
    prev = v
  }
  // if we overflowed the bottom, push everything back up
  const over = Math.max(...out) - max
  if (over > 0) for (let i = 0; i < out.length; i++) out[i] = Math.max(min, out[i] - over)
  return out
}

function Slope() {
  const [hover, setHover] = useState<string | null>(null)
  const parties = Object.keys(SEATS_2024)
  const max = 310
  const H = 300
  const y = (v: number) => H - 30 - (v / max) * (H - 50)
  const left = spread(parties.map((p) => y(SEATS_2019[p])), 15, 12, H - 22)
  const right = spread(parties.map((p) => y(SEATS_2024[p])), 15, 12, H - 22)
  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 720 ${H}`} className="mx-auto block w-full max-w-[820px] min-w-[560px]" role="img" aria-label="Slope chart of seats 2019 to 2024">
        <line x1={200} x2={200} y1={8} y2={H - 26} stroke={C.line} />
        <line x1={520} x2={520} y1={8} y2={H - 26} stroke={C.line} />
        <text x={200} y={H - 6} textAnchor="middle" fill={C.subtle} fontSize={11} fontFamily="Geist Mono Variable">2019</text>
        <text x={520} y={H - 6} textAnchor="middle" fill={C.subtle} fontSize={11} fontFamily="Geist Mono Variable">2024</text>
        {parties.map((p, i) => {
          const a = SEATS_2019[p]
          const b = SEATS_2024[p]
          const col = PARTY_COLOR[p] ?? '#7d8ba0'
          const dim = hover && hover !== p
          return (
            <g key={p} onMouseEnter={() => setHover(p)} onMouseLeave={() => setHover(null)} style={{ opacity: dim ? 0.15 : 1, transition: 'opacity 200ms' }} className="cursor-default">
              <motion.line
                x1={200} x2={520} y1={y(a)} y2={y(b)} stroke={col} strokeWidth={hover === p ? 3 : 2}
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay: 0.1 + i * 0.06 }}
              />
              <circle cx={200} cy={y(a)} r={4} fill={col} stroke={C.surface} strokeWidth={2} />
              <circle cx={520} cy={y(b)} r={4} fill={col} stroke={C.surface} strokeWidth={2} />
              <line x1={150} x2={192} y1={left[i]} y2={y(a)} stroke={col} strokeOpacity={Math.abs(left[i] - y(a)) > 2 ? 0.35 : 0} />
              <line x1={528} x2={560} y1={y(b)} y2={right[i]} stroke={col} strokeOpacity={Math.abs(right[i] - y(b)) > 2 ? 0.35 : 0} />
              <text x={146} y={left[i] + 4} textAnchor="end" fill={C.muted} fontSize={11.5} fontFamily="Geist Mono Variable">{p} {a}</text>
              <text x={566} y={right[i] + 4} fill={C.fg} fontSize={11.5} fontFamily="Geist Mono Variable">
                {p} {b} <tspan fill={b >= a ? C.ok : C.bad}>{b - a >= 0 ? '+' : ''}{b - a}</tspan>
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

const LONG_COLORS = { INC: PARTY_COLOR.INC, BJP: PARTY_COLOR.BJP, BJS: '#f2a463', Others: PARTY_COLOR.Others }

function LongRun({ data }: { data: NationalElection[] }) {
  const [hover, setHover] = useState<NationalElection | null>(null)
  const rows = data.map((e) => {
    const seat = (c: string) => e.parties.find((p) => p.code === c)?.seats ?? 0
    const inc = seat('INC')
    const bjp = seat('BJP')
    const bjs = seat('BJS') + seat('JS')
    return { label: e.label, INC: inc, BJP: bjp, BJS: bjs, Others: e.seatsInData - inc - bjp - bjs, total: e.seatsInData, e }
  })
  const incomplete = data.filter((e) => e.seatsInData < 489 && e.year < 1960)
  const shown = hover ?? data[data.length - 1]
  return (
    <div>
      <div className="h-72">
        <ResponsiveContainer>
          <BarChart data={rows} margin={{ top: 10, right: 4, left: -12, bottom: 0 }} barCategoryGap="14%"
            onMouseMove={(s) => { const i = Number(s?.activeTooltipIndex); if (!Number.isNaN(i) && rows[i]) setHover(rows[i].e) }}
            onMouseLeave={() => setHover(null)}>
            <CartesianGrid stroke={C.line} vertical={false} />
            <XAxis dataKey="label" tick={{ fill: C.subtle }} tickLine={false} axisLine={{ stroke: C.line }} interval="preserveStartEnd" minTickGap={18} />
            <YAxis tick={{ fill: C.subtle }} tickLine={false} axisLine={false} width={44} domain={[0, 550]} />
            <ReferenceLine y={272} stroke={C.lineStrong} label={{ value: '272', fill: C.muted, fontSize: 10.5, position: 'insideTopLeft', fontFamily: 'Geist Mono Variable' }} />
            <Tooltip content={<ChartTip />} cursor={{ fill: 'rgba(155,170,189,0.06)' }} />
            <Bar dataKey="INC" name="INC" stackId="s" fill={LONG_COLORS.INC} animationDuration={700} />
            <Bar dataKey="BJS" name="BJS" stackId="s" fill={LONG_COLORS.BJS} animationDuration={700} />
            <Bar dataKey="BJP" name="BJP" stackId="s" fill={LONG_COLORS.BJP} animationDuration={700} />
            <Bar dataKey="Others" name="Others" stackId="s" fill={LONG_COLORS.Others} radius={[3, 3, 0, 0]} animationDuration={700} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        {Object.entries(LONG_COLORS).map(([k, c]) => <LegendItem key={k} color={c} label={k === 'BJS' ? 'BJS (Jana Sangh)' : k} />)}
      </div>
      <div className="mt-4 grid gap-4 border-t hairline pt-4 md:grid-cols-[1fr_1.4fr]">
        <div>
          <p className="eyebrow">{ordinal(shown.ls)} Lok Sabha · {shown.label}</p>
          <ul className="mt-2 space-y-1">
            {shown.parties.slice(0, 5).map((p) => (
              <li key={p.code} className="flex justify-between gap-4 text-[12.5px]">
                <span className="truncate text-fg-muted" title={PARTY_FULL[p.code] ?? p.code}>{p.code} <span className="text-fg-subtle">{PARTY_FULL[p.code] ? `· ${PARTY_FULL[p.code]}` : ''}</span></span>
                <span className="num shrink-0">{p.seats} <span className="text-fg-subtle">· {p.vote?.toFixed(1)}%</span></span>
              </li>
            ))}
          </ul>
        </div>
        {incomplete.length > 0 && (
          <p className="rounded-sm border border-warn/30 bg-warn/5 px-3 py-2.5 text-[12px] leading-relaxed text-fg-muted">
            <span className="font-medium text-warn">Incomplete early coverage.</span>{' '}
            The source has {incomplete.map((e) => `${e.seatsInData} winners for ${e.label}`).join(' and ')}, against roughly 489 and 494 seats filled. Uncontested and multi-member seats from those elections are missing, so treat their totals as partial.
          </p>
        )}
      </div>
    </div>
  )
}

function ordinal(n: number) {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}
