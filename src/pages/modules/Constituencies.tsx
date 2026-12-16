import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DataGate } from '../../components/DataGate'
import { IndiaMap } from '../../components/IndiaMap'
import { Page } from '../../components/Page'
import { Closest } from '../../components/Closest'
import { SeatCard } from '../../components/SeatCard'
import { ChartTip, cx, EmptyState, LegendItem, Panel, Segmented } from '../../components/ui'
import { allianceSeats, NATIONAL_HISTORY, STATE_BY_NAME, STATES, type StateResult } from '../../data/elections'
import { fmtInt, fmtPct, type Seat, useDataset } from '../../lib/data'
import { useFilters } from '../../lib/filters'
import { C, PARTY_COLOR, PARTY_ORDER, partyColor, seqColor } from '../../lib/theme'
import { AllianceBar } from './Overview'

type Metric = 'NDA' | 'INDIA' | 'seats'

export const DATASET_NOTE = 'Lok Sabha dataset (ECI results via community digitisation) · not yet independently verified'
const fold = (p: string) => ((PARTY_ORDER as readonly string[]).includes(p) ? p : 'Others')

export default function Constituencies() {
  const { state, setState } = useFilters()
  const seatsState = useDataset('seats-2024')
  const [metric, setMetric] = useState<Metric>('NDA')
  const [params, setParams] = useSearchParams()
  const seatId = params.get('seat')
  const setSeatId = (id: string | null) =>
    setParams((p) => {
      const next = new URLSearchParams(p)
      if (id) next.set('seat', id)
      else next.delete('seat')
      return next
    }, { replace: true })
  const explorerRef = useRef<HTMLDivElement>(null)
  const maxSeats = Math.max(...STATES.map((s) => s.seats))
  const sel = state ? STATE_BY_NAME.get(state) ?? null : null

  const fill = (n: string) => {
    const s = STATE_BY_NAME.get(n)
    if (!s) return C.raised
    if (metric === 'seats') return seqColor(Math.sqrt(s.seats / maxSeats))
    return seqColor(allianceSeats(s)[metric] / s.seats)
  }

  // Arriving with ?seat= (search palette, assistant, shared link): bring the explorer into view.
  const arrivedWithSeat = useRef(seatId)
  useEffect(() => {
    if (arrivedWithSeat.current) explorerRef.current?.scrollIntoView({ block: 'start' })
  }, [])

  const openSeat = (id: string) => {
    setSeatId(id)
    explorerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <Page title="Constituency Analytics" description="Every 2024 Lok Sabha contest, seat by seat, with each seat's history since 2009. Select a state on the map or from the top bar to narrow the view.">
      <Panel
        className="col-span-12 xl:col-span-7"
        title="Geographic results map"
        subtitle={metric === 'seats' ? 'Lok Sabha seats per state' : `Share of state's seats won by ${metric}, 2024`}
        source="real"
        footnote={DATASET_NOTE}
        actions={
          <Segmented label="Map metric" size="xs" value={metric} onChange={setMetric}
            options={[{ value: 'NDA', label: 'NDA' }, { value: 'INDIA', label: 'INDIA' }, { value: 'seats', label: 'Seats' }]} />
        }
      >
        <div className="grid-field relative rounded-sm">
          <IndiaMap
            className="mx-auto aspect-[1000/1130] max-h-[560px]"
            fill={fill}
            selected={state}
            onSelect={(n) => { setState(n); setSeatId(null) }}
            tooltip={(n) => {
              const s = STATE_BY_NAME.get(n)
              if (!s) return n
              const a = allianceSeats(s)
              return (
                <div className="text-[12px]">
                  <p className="mb-1 font-medium">{n}</p>
                  <p className="num text-fg-muted">{s.seats} seats · NDA {a.NDA} · INDIA {a.INDIA}{a.Other ? ` · Oth ${a.Other}` : ''}</p>
                </div>
              )
            }}
          />
          <div className="absolute bottom-2 left-2 flex items-center gap-2 rounded-sm bg-ink-900/80 px-2 py-1.5 backdrop-blur">
            <span className="num text-[10px] text-fg-subtle">{metric === 'seats' ? '1' : '0%'}</span>
            <span className="flex h-1.5 w-24 overflow-hidden rounded-full">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => <span key={i} className="flex-1" style={{ background: seqColor(i / 6) }} />)}
            </span>
            <span className="num text-[10px] text-fg-subtle">{metric === 'seats' ? '80' : '100%'}</span>
          </div>
        </div>
      </Panel>

      <Panel className="col-span-12 xl:col-span-5" title={sel ? sel.name : 'All India'} subtitle={sel ? `${sel.region} region · ${sel.seats} seats` : '36 states & UTs · 543 seats'} source="real">
        {sel ? <StateDetail s={sel} /> : <NationalTable onPick={setState} />}
      </Panel>

      <div ref={explorerRef} className="col-span-12 scroll-mt-20">
        <Panel title="Constituency explorer" subtitle="Search any of the 543 seats. Results are from the 2024 general election." source="real" sourceLabel="Dataset" footnote={DATASET_NOTE}>
          <DataGate state={seatsState} label="constituency results" height={420}>
            {(seats) => <Explorer seats={seats} stateFilter={state} seatId={seatId} onSeat={setSeatId} />}
          </DataGate>
        </Panel>
      </div>

      <Panel
        className="col-span-12"
        title="Seat grid · 2024 winners"
        subtitle={sel ? `${sel.name}: one tile per constituency. Hover for the result, click to open it.` : 'One tile per constituency, grouped by state. Hover for the result, click to open it.'}
        source="real"
        sourceLabel="Dataset"
        actions={<div className="hidden flex-wrap gap-3 lg:flex">{PARTY_ORDER.map((p) => <LegendItem key={p} color={PARTY_COLOR[p]} label={p} />)}</div>}
        footnote="Tiles are ordered by constituency number within each state; they are not geographic positions."
      >
        <DataGate state={seatsState} label="seat results" height={260}>
          {(seats) => <SeatGrid seats={seats} sel={sel} onPick={setState} onSeat={openSeat} />}
        </DataGate>
        <div className="mt-3 flex flex-wrap gap-3 lg:hidden">{PARTY_ORDER.map((p) => <LegendItem key={p} color={PARTY_COLOR[p]} label={p} />)}</div>
      </Panel>

      <Panel className="col-span-12 lg:col-span-6" title="Closest contests" subtitle={`${sel ? sel.name : 'All India'} · smallest winning margins, 2024`} source="real" sourceLabel="Dataset" bodyClassName="px-0">
        <DataGate state={seatsState} label="seat results">
          {(seats) => <Closest seats={seats} stateFilter={state} onSeat={openSeat} />}
        </DataGate>
      </Panel>

      <Panel className="col-span-12 lg:col-span-6" title="How close were the races?" subtitle={`${sel ? sel.name : 'All India'} · seats by winning margin, % of valid votes`} source="real" sourceLabel="Dataset">
        <DataGate state={seatsState} label="seat results">
          {(seats) => <MarginHistogram seats={seats} stateFilter={state} />}
        </DataGate>
      </Panel>

      <Panel className="col-span-12 lg:col-span-7" title="Historical voting patterns" subtitle="National vote share of the two largest parties, Lok Sabha 2004–2024" source="real" sourceLabel="Dataset" footnote="Vote share computed from candidate-level results in the dataset. ECI-quoted 2014 figures are BJP 31.34%, INC 19.52%.">
        <div className="h-64">
          <ResponsiveContainer>
            <LineChart data={NATIONAL_HISTORY.map((y) => ({ year: y.year, BJP: y.vote.BJP, INC: y.vote.INC }))} margin={{ top: 16, right: 96, left: -12, bottom: 0 }}>
              <CartesianGrid stroke={C.line} vertical={false} />
              <XAxis dataKey="year" tick={{ fill: C.subtle }} tickLine={false} axisLine={{ stroke: C.line }} />
              <YAxis tick={{ fill: C.subtle }} tickLine={false} axisLine={false} unit="%" width={48} domain={[0, 45]} />
              <Tooltip content={<ChartTip fmt={(v) => `${v.toFixed(2)}%`} />} cursor={{ stroke: C.lineStrong }} />
              {(['BJP', 'INC'] as const).map((p) => (
                <Line key={p} dataKey={p} name={p} stroke={PARTY_COLOR[p]} strokeWidth={2} dot={{ r: 4, fill: PARTY_COLOR[p], stroke: C.surface, strokeWidth: 2 }} activeDot={{ r: 5 }} animationDuration={700}>
                  <LabelList dataKey={p} position="right" content={(props) => {
                    const { x, y, index, value } = props as { x: number; y: number; index: number; value: number }
                    return index === NATIONAL_HISTORY.length - 1 ? <text x={x + 8} y={y + 4} fill={C.muted} fontSize={11} fontFamily="Geist Mono Variable">{p} {value}%</text> : null
                  }} />
                </Line>
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <Panel className="col-span-12 lg:col-span-5" title="Turnout comparison" subtitle="National voter turnout, %" source="real" footnote="Election Commission of India, published national turnout">
        <div className="h-64">
          <ResponsiveContainer>
            <BarChart data={NATIONAL_HISTORY} margin={{ top: 20, right: 4, left: -12, bottom: 0 }} barCategoryGap="28%">
              <CartesianGrid stroke={C.line} vertical={false} />
              <XAxis dataKey="year" tick={{ fill: C.subtle }} tickLine={false} axisLine={{ stroke: C.line }} />
              <YAxis tick={{ fill: C.subtle }} tickLine={false} axisLine={false} domain={[50, 70]} unit="%" width={48} allowDataOverflow />
              <Tooltip content={<ChartTip fmt={(v) => `${v.toFixed(2)}%`} />} cursor={{ fill: 'rgba(155,170,189,0.06)' }} />
              <Bar dataKey="turnout" name="Turnout" fill={C.royal} radius={[4, 4, 0, 0]} animationDuration={700}>
                <LabelList dataKey="turnout" position="top" fill={C.muted} fontSize={10.5} fontFamily="Geist Mono Variable" formatter={(v: unknown) => `${Number(v).toFixed(1)}`} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-1 text-[11px] text-fg-subtle">Axis starts at 50% to show change between elections.</p>
      </Panel>

      <Panel className="col-span-12" title="Survey estimate vs result" subtitle={`${sel ? sel.name : 'Largest five states'}: pre-poll survey seat estimate (demo) against the actual 2024 NDA tally`} source="demo">
        <SurveyVsResult sel={sel} />
      </Panel>
    </Page>
  )
}

// ── Explorer ───────────────────────────────────────────────────
function Explorer({ seats, stateFilter, seatId, onSeat }: { seats: Seat[]; stateFilter: string | null; seatId: string | null; onSeat: (id: string) => void }) {
  const [q, setQ] = useState('')
  const [party, setParty] = useState<string>('All')
  const [sort, setSort] = useState<'no' | 'margin' | 'share'>('no')

  const parties = useMemo(() => {
    const c = new Map<string, number>()
    seats.filter((s) => !stateFilter || s.state === stateFilter).forEach((s) => c.set(s.party, (c.get(s.party) ?? 0) + 1))
    return [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([p]) => p)
  }, [seats, stateFilter])

  useEffect(() => setParty('All'), [stateFilter])

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    const out = seats
      .filter((x) => !stateFilter || x.state === stateFilter)
      .filter((x) => party === 'All' || x.party === party)
      .filter((x) => !s || x.name.toLowerCase().includes(s) || x.winner.toLowerCase().includes(s) || (x.runner ?? '').toLowerCase().includes(s))
    if (sort === 'margin') out.sort((a, b) => (a.marginPct ?? 999) - (b.marginPct ?? 999))
    else if (sort === 'share') out.sort((a, b) => (b.share ?? 0) - (a.share ?? 0))
    else out.sort((a, b) => a.state.localeCompare(b.state) || (a.no ?? 999) - (b.no ?? 999))
    return out
  }, [seats, stateFilter, party, q, sort])

  const active = seats.find((s) => s.id === seatId) ?? list[0] ?? null

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
      <div className="min-w-0">
        <label className="relative block">
          <Search size={14} className="absolute top-1/2 left-2.5 -translate-y-1/2 text-fg-subtle" aria-hidden />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Constituency or candidate name"
            aria-label="Search constituencies"
            className="h-9 w-full rounded-sm border hairline bg-ink-900 pr-2 pl-8 text-[13px] placeholder:text-fg-subtle focus:border-signal/50 focus:outline-none"
          />
        </label>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <div className="-mx-0.5 flex flex-wrap gap-1">
            {['All', ...parties].map((p) => (
              <button key={p} onClick={() => setParty(p)} aria-pressed={party === p}
                className={cx('inline-flex items-center gap-1 rounded-xs px-1.5 py-0.5 text-[11px] transition-colors', party === p ? 'bg-ink-600 text-fg' : 'text-fg-muted hover:text-fg')}>
                {p !== 'All' && <span className="size-1.5 rounded-full" style={{ background: partyColor(p) }} aria-hidden />}
                {p}
              </button>
            ))}
          </div>
          <Segmented label="Sort seats" size="xs" value={sort} onChange={setSort} options={[{ value: 'no', label: 'No.' }, { value: 'margin', label: 'Closest' }, { value: 'share', label: 'Share' }]} />
        </div>
        <p className="mt-2 text-[11px] text-fg-subtle">{list.length} {list.length === 1 ? 'seat' : 'seats'}{stateFilter ? ` in ${stateFilter}` : ''}</p>
        {list.length === 0 ? (
          <div className="mt-2">
            <EmptyState icon={Search} title="No constituency matches" body="Try another spelling, clear the party filter, or select All India in the top bar." />
          </div>
        ) : (
          <ul role="listbox" aria-label="Constituencies" className="mt-1.5 max-h-[460px] space-y-px overflow-y-auto pr-1">
            {list.map((s) => (
              <li key={s.id}>
                <button
                  role="option"
                  aria-selected={active?.id === s.id}
                  onClick={() => onSeat(s.id)}
                  className={cx('flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-left transition-colors', active?.id === s.id ? 'bg-ink-700' : 'hover:bg-ink-750')}
                >
                  <span className="h-7 w-1 shrink-0 rounded-full" style={{ background: partyColor(s.party) }} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] text-fg">{s.name}{s.reserved && <span className="ml-1.5 text-[10px] text-fg-subtle">{s.reserved}</span>}</span>
                    <span className="block truncate text-[11px] text-fg-subtle">{s.winner} · {s.party}</span>
                  </span>
                  <span className="num shrink-0 text-right text-[11px] text-fg-muted">
                    {s.uncontested ? 'unopposed' : sort === 'share' ? fmtPct(s.share) : fmtPct(s.marginPct)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="min-w-0 border-t hairline pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
        {active ? <SeatCard seat={active} /> : <p className="text-[13px] text-fg-muted">Select a constituency.</p>}
      </div>
    </div>
  )
}

const BINS: [number, number, string][] = [[0, 1, '<1'], [1, 2, '1–2'], [2, 5, '2–5'], [5, 10, '5–10'], [10, 20, '10–20'], [20, 30, '20–30'], [30, 101, '30+']]

function MarginHistogram({ seats, stateFilter }: { seats: Seat[]; stateFilter: string | null }) {
  const pool = seats.filter((s) => s.marginPct != null && (!stateFilter || s.state === stateFilter))
  const data = BINS.map(([lo, hi, label]) => ({ label, seats: pool.filter((s) => s.marginPct! >= lo && s.marginPct! < hi).length }))
  const under5 = pool.filter((s) => s.marginPct! < 5).length
  return (
    <div>
      <p className="mb-3 text-[12.5px] text-fg-muted">
        <span className="num font-semibold text-fg">{under5}</span> of {pool.length} contested seats were decided by less than 5% of the vote.
      </p>
      <div className="h-52">
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 16, right: 4, left: -20, bottom: 0 }} barCategoryGap="18%">
            <CartesianGrid stroke={C.line} vertical={false} />
            <XAxis dataKey="label" tick={{ fill: C.subtle }} tickLine={false} axisLine={{ stroke: C.line }} unit="%" />
            <YAxis tick={{ fill: C.subtle }} tickLine={false} axisLine={false} width={40} allowDecimals={false} />
            <Tooltip content={<ChartTip labelFmt={(l) => `Margin ${l}%`} />} cursor={{ fill: 'rgba(155,170,189,0.06)' }} />
            <Bar dataKey="seats" name="Seats" fill={C.signal} radius={[4, 4, 0, 0]} animationDuration={600}>
              <LabelList dataKey="seats" position="top" fill={C.muted} fontSize={10.5} fontFamily="Geist Mono Variable" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function StateDetail({ s }: { s: StateResult }) {
  const parties = Object.entries(s.r2024).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
  return (
    <motion.div key={s.code} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <AllianceBar s={s} />
      <table className="mt-4 w-full text-[12.5px]">
        <thead>
          <tr className="text-left text-[11px] text-fg-subtle">
            <th className="pb-2 font-normal">Party</th>
            <th className="pb-2 text-right font-normal">Seats</th>
            <th className="pb-2 pl-4 font-normal">Share of state</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {parties.map(([p, n]) => (
            <tr key={p}>
              <td className="py-1.5">
                <span className="inline-flex items-center gap-2">
                  <span className="size-2 rounded-[2px]" style={{ background: PARTY_COLOR[fold(p)] }} aria-hidden />
                  {p}
                </span>
              </td>
              <td className="num py-1.5 text-right">{n}</td>
              <td className="py-1.5 pl-4">
                <div className="h-1.5 overflow-hidden rounded-full bg-ink-700">
                  <motion.div className="h-full rounded-full" style={{ background: PARTY_COLOR[fold(p)] }} initial={{ width: 0 }} animate={{ width: `${((n ?? 0) / s.seats) * 100}%` }} transition={{ duration: 0.5 }} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </motion.div>
  )
}

function NationalTable({ onPick }: { onPick: (s: string) => void }) {
  const rows = [...STATES].sort((a, b) => b.seats - a.seats).slice(0, 12)
  return (
    <div>
      <table className="w-full text-[12.5px]">
        <thead>
          <tr className="text-left text-[11px] text-fg-subtle">
            <th className="pb-2 font-normal">State</th>
            <th className="pb-2 text-right font-normal">Seats</th>
            <th className="pb-2 text-right font-normal">NDA</th>
            <th className="pb-2 text-right font-normal">INDIA</th>
            <th className="pb-2 text-right font-normal">Oth</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {rows.map((s) => {
            const a = allianceSeats(s)
            return (
              <tr key={s.code} className="transition-colors hover:bg-ink-750">
                <td className="py-1.5"><button className="text-left hover:text-signal" onClick={() => onPick(s.name)}>{s.name}</button></td>
                <td className="num py-1.5 text-right text-fg-muted">{s.seats}</td>
                <td className={cx('num py-1.5 text-right', a.NDA > a.INDIA && 'font-semibold text-fg')}>{a.NDA}</td>
                <td className={cx('num py-1.5 text-right', a.INDIA > a.NDA && 'font-semibold text-fg')}>{a.INDIA}</td>
                <td className="num py-1.5 text-right text-fg-subtle">{a.Other}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="mt-3 text-[11px] text-fg-subtle">Largest 12 by seats. Bold marks the alliance that won more seats.</p>
    </div>
  )
}

function SeatGrid({ seats, sel, onPick, onSeat }: { seats: Seat[]; sel: StateResult | null; onPick: (s: string) => void; onSeat: (id: string) => void }) {
  const [hover, setHover] = useState<string | null>(null)
  const [tip, setTip] = useState<Seat | null>(null)
  const groups = useMemo(() => {
    const byState = new Map<string, Seat[]>()
    seats.forEach((s) => byState.set(s.state, [...(byState.get(s.state) ?? []), s]))
    const order = sel ? [sel] : [...STATES].sort((a, b) => b.seats - a.seats)
    return order.map((st) => ({ st, list: (byState.get(st.name) ?? []).sort((a, b) => (a.no ?? 999) - (b.no ?? 999)) }))
  }, [seats, sel])

  const size = sel ? 'size-7 sm:size-8' : 'size-2.5 sm:size-3'
  let k = 0
  return (
    <div>
      <div className={cx('flex flex-wrap', sel ? 'gap-6' : 'gap-x-5 gap-y-3')}>
        {groups.map(({ st, list }) => (
          <div key={st.code} className={cx(!sel && 'max-w-[150px]')}>
            {!sel && (
              <button onClick={() => onPick(st.name)} className="mb-1 block font-mono text-[10px] tracking-wider text-fg-subtle hover:text-signal" title={st.name}>
                {st.code} <span className="text-fg-subtle/60">{st.seats}</span>
              </button>
            )}
            <div className={cx('flex flex-wrap', sel ? 'max-w-[640px] gap-1' : 'gap-[2px]')}>
              {list.map((s) => {
                const f = fold(s.party)
                const idx = k++
                const dim = hover && hover !== f
                return (
                  <motion.button
                    key={s.id}
                    aria-label={`${s.name}: ${s.winner}, ${s.party}`}
                    onClick={() => onSeat(s.id)}
                    onMouseEnter={() => { setHover(f); setTip(s) }}
                    onMouseLeave={() => { setHover(null); setTip(null) }}
                    onFocus={() => setTip(s)}
                    onBlur={() => setTip(null)}
                    className={cx(size, 'block rounded-[2px] transition-transform hover:scale-125 focus-visible:scale-125')}
                    style={{ background: partyColor(s.party) }}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: dim ? 0.2 : 1, scale: 1 }}
                    transition={{ duration: 0.25, delay: Math.min(0.9, idx * 0.0018) }}
                  />
                )
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 min-h-9 border-t hairline pt-2.5 text-[12.5px]" aria-live="polite">
        {tip ? (
          <p>
            <span className="font-medium">{tip.name}</span> <span className="text-fg-subtle">{tip.state}</span>
            <span className="mx-2 text-fg-subtle">·</span>{tip.winner} <span className="text-fg-muted">({tip.party})</span>
            <span className="mx-2 text-fg-subtle">·</span>
            <span className="num text-fg-muted">{tip.uncontested ? 'elected unopposed' : `margin ${fmtInt(tip.margin)} (${fmtPct(tip.marginPct)})`}</span>
          </p>
        ) : (
          <p className="text-fg-subtle">Hover a tile to see the constituency.</p>
        )}
      </div>
    </div>
  )
}

const SURVEY_EST: Record<string, [number, number]> = {
  'Uttar Pradesh': [52, 64], Maharashtra: [26, 34], 'West Bengal': [16, 24], Bihar: [28, 34], 'Tamil Nadu': [0, 4],
}

function SurveyVsResult({ sel }: { sel: StateResult | null }) {
  const rows = (sel ? [sel] : STATES.slice(0, 5)).map((s) => {
    const est = SURVEY_EST[s.name] ?? [Math.round(allianceSeats(s).NDA * 0.8), Math.min(s.seats, Math.round(allianceSeats(s).NDA * 1.25) + 1)]
    return { s, lo: est[0], hi: est[1], actual: allianceSeats(s).NDA }
  })
  return (
    <div>
      <ul className="space-y-4">
        {rows.map(({ s, lo, hi, actual }, i) => {
          const pct = (v: number) => (v / s.seats) * 100
          const inside = actual >= lo && actual <= hi
          return (
            <li key={s.code} className="grid grid-cols-[96px_1fr_118px] items-center gap-3 sm:grid-cols-[150px_1fr_150px]">
              <span className="truncate text-[12.5px] text-fg-muted">{s.name}</span>
              <div className="relative h-6">
                <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
                <motion.div className="absolute top-1/2 h-2.5 -translate-y-1/2 rounded-full bg-royal/40 ring-1 ring-royal/60"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 + i * 0.06 }}
                  style={{ left: `${pct(lo)}%`, width: `${Math.max(1, pct(hi) - pct(lo))}%` }} title={`Survey range ${lo}–${hi}`} />
                <motion.span className="absolute top-1/2 h-4 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg"
                  initial={{ left: '0%' }} animate={{ left: `${pct(actual)}%` }}
                  transition={{ duration: 0.7, delay: 0.2 + i * 0.06, ease: [0.25, 1, 0.5, 1] }} title={`Actual ${actual}`} />
              </div>
              <span className="num text-right text-[12px]">
                {actual}<span className="text-fg-subtle"> / {lo}–{hi}</span>
                <span className={cx('ml-1.5 text-[10.5px] whitespace-nowrap', inside ? 'text-ok' : 'text-warn')}>{inside ? 'in range' : 'missed'}</span>
              </span>
            </li>
          )
        })}
      </ul>
      <div className="mt-4 flex flex-wrap gap-4 border-t hairline pt-3">
        <LegendItem color="rgba(65,105,225,0.6)" label="Survey seat range (demo)" />
        <LegendItem color={C.fg} label="Actual NDA seats 2024" shape="line" />
      </div>
    </div>
  )
}
