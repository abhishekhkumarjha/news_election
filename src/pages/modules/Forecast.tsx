import { ChevronDown, Info, RotateCcw } from 'lucide-react'
import { type ReactNode, useDeferredValue, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DataGate } from '../../components/DataGate'
import { IndiaMap } from '../../components/IndiaMap'
import { Page } from '../../components/Page'
import { cx, LegendItem, Panel, SourceTag } from '../../components/ui'
import { SENTIMENT_DAYS, SURVEY_WAVES } from '../../data/demo'
import { type Alliance, allianceSeats, MAJORITY, STATE_BY_NAME, STATES, type StateResult, TOTAL_SEATS } from '../../data/elections'
import { type ForecastCalibration, type Seat, useDataset } from '../../lib/data'
import { BLOCS, baseVote, type ForecastResult, pollSignal, prepare, runForecast, type Scenario, sentimentSignal } from '../../lib/forecast'
import { ALLIANCE_COLOR, C, SENTIMENT } from '../../lib/theme'

/** Assumed error of a national poll average on the NDA–INDIA lead, points. Not measured: no poll history in the dataset. */
const POLL_ERROR = 4
const SIMS = 1500
type Region = StateResult['region']
const REGIONS: Region[] = ['North', 'Central', 'East', 'West', 'South', 'North-East']
const BLOC_LABEL: Record<Alliance, string> = { NDA: 'NDA', INDIA: 'INDIA', Other: 'Others' }

export default function Forecast() {
  const seats = useDataset('seats-2024')
  const calib = useDataset('forecast')
  return (
    <Page
      title="Election Forecast"
      description="A scenario model for the next Lok Sabha election, due by 2029. It starts from every 2024 seat result, applies the swing implied by the signals you switch on, and simulates the uncertainty measured from how seats actually moved between 2009 and 2024."
    >
      <div className="col-span-12">
        <DataGate state={seats} label="2024 seat results" height={420}>
          {(s) => (
            <DataGate state={calib} label="forecast calibration" height={420}>
              {(c) => <Body seats={s} calib={c} />}
            </DataGate>
          )}
        </DataGate>
      </div>
    </Page>
  )
}

interface Controls {
  manual: number
  other: number
  polls: boolean
  social: boolean
  socialWeight: number
  region: Record<Region, number>
}
const DEFAULTS: Controls = {
  manual: 0,
  other: 0,
  polls: false,
  social: false,
  socialWeight: 0.05,
  region: { North: 0, Central: 0, East: 0, West: 0, South: 0, 'North-East': 0 },
}

function Body({ seats, calib }: { seats: Seat[]; calib: ForecastCalibration }) {
  const [ctl, setCtl] = useState<Controls>(DEFAULTS)
  const set = <K extends keyof Controls>(k: K, v: Controls[K]) => setCtl((c) => ({ ...c, [k]: v }))

  const prepared = useMemo(() => prepare(seats), [seats])
  const base = useMemo(() => baseVote(seats), [seats])
  const poll = useMemo(() => pollSignal(SURVEY_WAVES, base), [base])
  const sent = useMemo(() => sentimentSignal(SENTIMENT_DAYS), [])

  const parts = {
    polls: ctl.polls ? poll.leadSwing : 0,
    social: ctl.social ? sent.change * ctl.socialWeight : 0,
    manual: ctl.manual,
  }
  const scenario: Scenario = useMemo(() => {
    const stateSwing: Record<string, number> = {}
    for (const s of STATES) if (ctl.region[s.region]) stateSwing[s.name] = ctl.region[s.region]
    return {
      leadSwing: parts.polls + parts.social + parts.manual,
      otherSwing: ctl.other + (ctl.polls ? poll.otherSwing : 0),
      stateSwing,
      sigma: { ...calib.sigma, national: ctl.polls ? POLL_ERROR : calib.sigma.national },
      sims: SIMS,
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctl, poll, sent, calib])
  const deferred = useDeferredValue(scenario)
  const result = useMemo(() => runForecast(prepared, deferred), [prepared, deferred])
  const stale = deferred !== scenario
  const isBaseline = JSON.stringify(ctl) === JSON.stringify(DEFAULTS)

  return (
    <div className={cx('grid grid-cols-12 gap-3 transition-opacity lg:gap-4', stale && 'opacity-70')} aria-busy={stale}>
      <Headline result={result} scenario={scenario} isBaseline={isBaseline} />

      <Panel className="col-span-12 xl:col-span-4" title="Inputs" subtitle="Each signal adds to the swing from the 2024 result">
        <div className="space-y-3">
          <Signal title="Past results" tag={<SourceTag kind="real" label="Dataset" />} on>
            Every 2024 seat, candidate by candidate. Simulated error sizes are measured from 2009–2024 swings: national
            ±{calib.sigma.national.toFixed(1)}, state ±{calib.sigma.state.toFixed(1)}, seat ±{calib.sigma.seat.toFixed(1)} points on the lead.
          </Signal>

          <Signal title="Opinion polls" tag={<SourceTag kind="demo" />} on={ctl.polls} onToggle={(v) => set('polls', v)}>
            Recency-weighted average of {SURVEY_WAVES.length} tracker waves: NDA {poll.average.NDA.toFixed(1)}%, INDIA {poll.average.INDIA.toFixed(1)}%
            against {base.NDA.toFixed(1)}% and {base.INDIA.toFixed(1)}% in 2024. Implies a lead swing of{' '}
            <b className="num font-medium text-fg">{fmtSwing(poll.leadSwing)}</b> and narrows national error to an assumed ±{POLL_ERROR} points.
          </Signal>

          <Signal title="Social sentiment" tag={<SourceTag kind="demo" />} on={ctl.social} onToggle={(v) => set('social', v)}>
            The BJP–INC net-sentiment gap moved {sent.change >= 0 ? '+' : ''}{sent.change.toFixed(1)} over the last 30 days. Weighted at
            ×{ctl.socialWeight.toFixed(2)} that is <b className="num font-medium text-fg">{fmtSwing(sent.change * ctl.socialWeight)}</b>.
            No back-test exists for this signal, so keep the weight low.
            {ctl.social && (
              <Slider label="Weight" value={ctl.socialWeight} min={0} max={0.3} step={0.01} onChange={(v) => set('socialWeight', v)} fmt={(v) => `×${v.toFixed(2)}`} />
            )}
          </Signal>

          <Signal title="Your scenario" tag={<span className="text-[10.5px] text-fg-subtle">manual</span>} on>
            <Slider label="Lead swing, NDA vs INDIA" value={ctl.manual} min={-15} max={15} step={0.5} onChange={(v) => set('manual', v)} fmt={fmtSwing} />
            <Slider label="Other parties’ vote share" value={ctl.other} min={-10} max={10} step={0.5} onChange={(v) => set('other', v)} fmt={(v) => `${v > 0 ? '+' : ''}${v.toFixed(1)} pts`} />
            <details className="group mt-2">
              <summary className="flex cursor-pointer list-none items-center gap-1 text-[12px] text-fg-muted hover:text-fg">
                <ChevronDown size={13} className="transition-transform group-open:rotate-180" aria-hidden /> Regional swing
              </summary>
              {REGIONS.map((r) => (
                <Slider key={r} label={r} value={ctl.region[r]} min={-15} max={15} step={0.5} onChange={(v) => set('region', { ...ctl.region, [r]: v })} fmt={fmtSwing} />
              ))}
            </details>
          </Signal>

          <div className="flex items-center justify-between gap-3 border-t hairline pt-3">
            <p className="text-[12px] text-fg-muted">
              Applied lead swing <b className="num ml-1 font-medium text-fg">{fmtSwing(scenario.leadSwing)}</b>
            </p>
            <button
              onClick={() => setCtl(DEFAULTS)}
              disabled={isBaseline}
              className="inline-flex items-center gap-1.5 rounded-sm border hairline px-2.5 py-1 text-[12px] text-fg transition-colors hover:bg-ink-700 disabled:opacity-40"
            >
              <RotateCcw size={12} aria-hidden /> Reset
            </button>
          </div>
        </div>
      </Panel>

      <Panel
        className="col-span-12 xl:col-span-8"
        title="How many seats, how likely"
        subtitle={`Share of ${SIMS.toLocaleString('en-IN')} simulations ending with each seat count`}
        source="real"
        sourceLabel="Model"
        actions={
          <div className="flex gap-3">
            <LegendItem color={ALLIANCE_COLOR.NDA} label="NDA" />
            <LegendItem color={ALLIANCE_COLOR.INDIA} label="INDIA" />
          </div>
        }
        footnote="Seat counts are grouped in tens. The dashed line is the majority mark."
      >
        <Distribution result={result} />
      </Panel>

      <Panel className="col-span-12 xl:col-span-7" title="Expected seats by state" subtitle="Colour shows which alliance is expected to win more of the state’s seats" source="real" sourceLabel="Model">
        <ForecastMap result={result} />
      </Panel>

      <Panel className="col-span-12 xl:col-span-5" bodyClassName="px-0 pb-1" title="State outlook" subtitle="Expected seats, and change from 2024" source="real" sourceLabel="Model">
        <StateTable result={result} />
      </Panel>

      <Panel className="col-span-12 xl:col-span-6" bodyClassName="px-0 pb-2" title="Seats to watch" subtitle="Closest to a coin flip under this scenario" source="real" sourceLabel="Model">
        <Watch result={result} />
      </Panel>

      <Panel className="col-span-12 xl:col-span-6" title="How well this approach called past elections" subtitle="Back-test on matched seats, using each previous election as the starting point" source="real" sourceLabel="Dataset">
        <Backtest calib={calib} />
      </Panel>

      <Panel className="col-span-12" tone="paper" title="What this forecast is, and isn’t">
        <ul className="grid gap-x-8 gap-y-2 text-[13px] leading-relaxed text-paper-ink md:grid-cols-2">
          <Note>It is a scenario model, not a prediction of the 2029 result. With no new signals it shows the 2024 map plus historical volatility.</Note>
          <Note>Alliances and candidates are held at their 2024 line-up. Realignments (a party switching sides) must be entered as a regional or manual swing.</Note>
          <Note>Error sizes use the BJP-minus-INC lead, the only pairing contested widely enough in every election to measure. Alliance-level swings may be smaller.</Note>
          <Note>The polls and social-sentiment feeds on this workspace are demonstration data. Connect a real poll aggregator and social-listening feed before using either signal.</Note>
          <Note>Uncertainty cuts both ways, so the baseline sits a little off the 2024 count. Others gain most because many NDA seats in Andhra Pradesh and Odisha were won over YSRCP and BJD runners-up.</Note>
          <Note>Source results are not cleared for commercial use without verification against ECI reports. See Data & Sources.</Note>
        </ul>
      </Panel>
    </div>
  )
}

const fmtSwing = (v: number) => (Math.abs(v) < 0.05 ? 'none' : `${Math.abs(v).toFixed(1)} pts to ${v > 0 ? 'NDA' : 'INDIA'}`)
const pct = (p: number) => (p > 0.99 ? '>99%' : p < 0.01 ? '<1%' : `${Math.round(p * 100)}%`)

function Note({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-2">
      <Info size={14} className="mt-1 shrink-0 text-paper-muted" aria-hidden />
      <span>{children}</span>
    </li>
  )
}

function Signal({ title, tag, on, onToggle, children }: { title: string; tag: ReactNode; on: boolean; onToggle?: (v: boolean) => void; children: ReactNode }) {
  return (
    <div className={cx('rounded-sm border hairline p-3 transition-colors', on ? 'bg-ink-800' : 'bg-transparent')}>
      <div className="mb-1.5 flex items-center gap-2">
        {onToggle ? (
          <button
            role="switch"
            aria-checked={on}
            aria-label={`Include ${title.toLowerCase()}`}
            onClick={() => onToggle(!on)}
            className={cx('relative h-4 w-7 shrink-0 rounded-full transition-colors', on ? 'bg-signal' : 'bg-ink-600')}
          >
            <span className={cx('absolute top-0.5 size-3 rounded-full bg-fg transition-all', on ? 'left-3.5' : 'left-0.5')} />
          </button>
        ) : (
          <span className="size-1.5 shrink-0 rounded-full bg-signal" aria-hidden />
        )}
        <p className="flex-1 text-[13px] font-medium text-fg">{title}</p>
        {tag}
      </div>
      <div className={cx('text-[12px] leading-relaxed', on ? 'text-fg-muted' : 'text-fg-subtle')}>{children}</div>
    </div>
  )
}

function Slider({ label, value, min, max, step, onChange, fmt }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; fmt: (v: number) => string }) {
  return (
    <label className="mt-2 block">
      <span className="flex items-baseline justify-between gap-2 text-[11.5px]">
        <span className="text-fg-muted">{label}</span>
        <output className="num text-fg">{fmt(value)}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 h-4 w-full cursor-pointer accent-signal"
      />
    </label>
  )
}

function Headline({ result, scenario, isBaseline }: { result: ForecastResult; scenario: Scenario; isBaseline: boolean }) {
  const lead: Alliance = result.median.NDA >= result.median.INDIA ? 'NDA' : 'INDIA'
  return (
    <Panel
      className="col-span-12"
      title={isBaseline ? 'Baseline: 2024 result plus historical volatility' : 'Your scenario'}
      subtitle={
        isBaseline
          ? 'No polling or sentiment applied. Switch on signals or set a swing to build a scenario.'
          : `Lead swing ${fmtSwing(scenario.leadSwing)} · national error ±${scenario.sigma.national.toFixed(1)} pts`
      }
      source="real"
      sourceLabel="Model"
    >
      <div className="grid gap-px overflow-hidden rounded-sm border hairline bg-white/5 sm:grid-cols-2 lg:grid-cols-4">
        <Fig label="NDA wins a majority" value={pct(result.pMajority.NDA)} note={`INDIA majority ${pct(result.pMajority.INDIA)} · hung ${pct(Math.max(0, 1 - result.pMajority.NDA - result.pMajority.INDIA))}`} />
        {BLOCS.map((b) => (
          <Fig
            key={b}
            label={`${BLOC_LABEL[b]} seats`}
            dot={ALLIANCE_COLOR[b]}
            value={String(result.median[b])}
            note={`80% range ${result.low[b]}–${result.high[b]}`}
          />
        ))}
      </div>
      <RangeStrip result={result} />
      <p className="mt-2 text-[12px] text-fg-muted">
        Most likely outcome: <span className="text-fg">{BLOC_LABEL[lead]}</span> largest, with {result.median[lead]} seats (median of{' '}
        {result.sims.toLocaleString('en-IN')} simulations). Majority is {MAJORITY} of {TOTAL_SEATS}.
      </p>
    </Panel>
  )
}

function Fig({ label, value, note, dot }: { label: string; value: string; note: string; dot?: string }) {
  return (
    <div className="bg-ink-850 px-4 py-3">
      <p className="flex items-center gap-1.5 text-[12px] text-fg-muted">
        {dot && <span className="size-2 rounded-[2px]" style={{ background: dot }} aria-hidden />}
        {label}
      </p>
      <p className="num mt-1 text-[26px] font-semibold leading-none tracking-tight text-fg">{value}</p>
      <p className="num mt-1.5 text-[11.5px] text-fg-subtle">{note}</p>
    </div>
  )
}

/** Each bloc's 80% seat range on one 0–543 axis, with the median marked. */
function RangeStrip({ result }: { result: ForecastResult }) {
  const x = (n: number) => `${(n / TOTAL_SEATS) * 100}%`
  return (
    <div className="relative mt-4 pb-5" role="img" aria-label={BLOCS.map((b) => `${BLOC_LABEL[b]} ${result.low[b]} to ${result.high[b]} seats, median ${result.median[b]}`).join('; ')}>
      <div className="space-y-2">
        {BLOCS.map((b) => (
          <div key={b} className="grid grid-cols-[56px_1fr] items-center gap-3">
            <span className="text-[11.5px] text-fg-muted">{BLOC_LABEL[b]}</span>
            <div className="relative h-3 rounded-full bg-ink-800">
              <div
                className="absolute inset-y-0 rounded-full opacity-45"
                style={{ left: x(result.low[b]), width: `calc(${x(result.high[b] - result.low[b])} + 2px)`, background: ALLIANCE_COLOR[b] }}
              />
              <div className="absolute -inset-y-0.5 w-0.5 rounded-full" style={{ left: x(result.median[b]), background: ALLIANCE_COLOR[b] }} />
            </div>
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 right-0 left-[68px]">
        <div className="absolute -top-1 bottom-4 border-l border-dashed border-fg-subtle/70" style={{ left: x(MAJORITY) }} />
        <span className="num absolute bottom-0 -translate-x-1/2 text-[10.5px] text-fg-subtle" style={{ left: x(MAJORITY) }}>
          {MAJORITY}
        </span>
        <span className="num absolute bottom-0 left-0 text-[10.5px] text-fg-subtle">0</span>
        <span className="num absolute right-0 bottom-0 text-[10.5px] text-fg-subtle">{TOTAL_SEATS}</span>
      </div>
    </div>
  )
}

function Distribution({ result }: { result: ForecastResult }) {
  const data = useMemo(() => {
    const W = 10
    let lo = TOTAL_SEATS
    let hi = 0
    for (const b of ['NDA', 'INDIA'] as const)
      result.dist[b].forEach((n, s) => {
        if (n) {
          lo = Math.min(lo, s)
          hi = Math.max(hi, s)
        }
      })
    lo = Math.max(0, Math.floor(Math.min(lo, MAJORITY - 30) / W) * W)
    hi = Math.min(TOTAL_SEATS, Math.ceil(Math.max(hi, MAJORITY + 30) / W) * W)
    const rows = []
    for (let s = lo; s <= hi; s += W) {
      let nda = 0
      let india = 0
      for (let k = s; k < s + W && k <= TOTAL_SEATS; k++) {
        nda += result.dist.NDA[k]
        india += result.dist.INDIA[k]
      }
      rows.push({ seats: s, NDA: (nda / result.sims) * 100, INDIA: (india / result.sims) * 100 })
    }
    return rows
  }, [result])
  return (
    <div className="h-72 xl:h-[560px]">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 16, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={C.line} />
          <XAxis dataKey="seats" type="number" domain={['dataMin', 'dataMax']} tick={{ fill: C.subtle, fontSize: 11 }} tickLine={false} axisLine={{ stroke: C.line }} />
          <YAxis tick={{ fill: C.subtle, fontSize: 11 }} tickLine={false} axisLine={false} width={40} unit="%" />
          <Tooltip
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <div className="rounded-sm border border-white/10 bg-ink-950/95 px-3 py-2 text-[12px] shadow-xl">
                  <p className="mb-1 font-mono text-[10.5px] uppercase tracking-wider text-fg-subtle">
                    {label}–{Number(label) + 9} seats
                  </p>
                  {payload.map((p) => (
                    <p key={String(p.dataKey)} className="flex justify-between gap-6 text-fg-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="size-2 rounded-[2px]" style={{ background: p.color }} aria-hidden />
                        {p.name}
                      </span>
                      <span className="num text-fg">{Number(p.value).toFixed(1)}%</span>
                    </p>
                  ))}
                </div>
              ) : null
            }
          />
          <ReferenceLine x={MAJORITY} stroke={C.muted} strokeDasharray="4 4" label={{ value: `Majority ${MAJORITY}`, position: 'top', fill: C.muted, fontSize: 11 }} />
          {(['INDIA', 'NDA'] as const).map((b) => (
            <Area key={b} type="stepAfter" dataKey={b} name={b} stroke={ALLIANCE_COLOR[b]} strokeWidth={2} fill={ALLIANCE_COLOR[b]} fillOpacity={0.18} isAnimationActive={false} />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

function mix(a: string, b: string, t: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const [x, y] = [p(a), p(b)]
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`
}
/** Diverging: INDIA blue ← neutral → NDA orange. */
const lean = (v: number) => (v >= 0 ? mix(SENTIMENT.neutral, ALLIANCE_COLOR.NDA, Math.min(1, v)) : mix(SENTIMENT.neutral, ALLIANCE_COLOR.INDIA, Math.min(1, -v)))

function ForecastMap({ result }: { result: ForecastResult }) {
  const [sel, setSel] = useState<string | null>(null)
  const fill = (n: string) => {
    const e = result.states[n]
    const s = STATE_BY_NAME.get(n)
    if (!e || !s) return C.raised
    return lean(((e.NDA - e.INDIA) / s.seats) * 1.4)
  }
  return (
    <div>
      <IndiaMap
        fill={fill}
        selected={sel}
        onSelect={(n) => setSel(n === sel ? null : n)}
        ariaLabel="Map of expected seats by state"
        tooltip={(n) => {
          const e = result.states[n]
          const s = STATE_BY_NAME.get(n)
          if (!e || !s) return <p className="text-[12px]">{n}</p>
          const a = allianceSeats(s)
          return (
            <div className="text-[12px]">
              <p className="mb-1 font-medium text-fg">
                {n} <span className="text-fg-subtle">· {s.seats} seats</span>
              </p>
              {BLOCS.map((b) => (
                <p key={b} className="flex justify-between gap-6 text-fg-muted">
                  {BLOC_LABEL[b]}
                  <span className="num text-fg">
                    {e[b].toFixed(1)} <span className="text-fg-subtle">({a[b]} in 2024)</span>
                  </span>
                </p>
              ))}
            </div>
          )
        }}
      />
      <div className="mt-2 flex items-center gap-2 text-[11px] text-fg-subtle">
        <span>INDIA ahead</span>
        <span className="h-1.5 w-32 rounded-full" style={{ background: `linear-gradient(90deg, ${ALLIANCE_COLOR.INDIA}, ${SENTIMENT.neutral}, ${ALLIANCE_COLOR.NDA})` }} aria-hidden />
        <span>NDA ahead</span>
      </div>
    </div>
  )
}

function StateTable({ result }: { result: ForecastResult }) {
  const rows = [...STATES].sort((a, b) => b.seats - a.seats)
  return (
    <div className="max-h-[440px] overflow-y-auto">
      <table className="w-full text-[12.5px]">
        <thead className="sticky top-0 bg-ink-850 text-[11px] text-fg-subtle">
          <tr>
            <th className="px-4 py-1.5 text-left font-normal">State</th>
            <th className="px-2 py-1.5 text-right font-normal">Seats</th>
            <th className="px-2 py-1.5 text-right font-normal">NDA</th>
            <th className="px-2 py-1.5 text-right font-normal">INDIA</th>
            <th className="px-4 py-1.5 text-right font-normal">Oth</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => {
            const e = result.states[s.name]
            const a = allianceSeats(s)
            if (!e) return null
            return (
              <tr key={s.name} className="border-t border-white/5">
                <td className="px-4 py-1.5">{s.name}</td>
                <td className="num px-2 py-1.5 text-right text-fg-subtle">{s.seats}</td>
                {BLOCS.map((b, i) => (
                  <td key={b} className={cx('num whitespace-nowrap py-1.5 text-right', i === 2 ? 'px-4' : 'px-2')}>
                    {Math.round(e[b])}
                    <Change v={e[b] - a[b]} />
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function Change({ v }: { v: number }) {
  const r = Math.round(v)
  if (!r) return <span className="ml-1 inline-block w-7 text-left text-[10.5px] text-fg-subtle">·</span>
  return <span className="ml-1 inline-block w-7 text-left text-[10.5px] text-fg-subtle">{r > 0 ? `+${r}` : r}</span>
}

function Watch({ result }: { result: ForecastResult }) {
  const nav = useNavigate()
  const list = useMemo(
    () =>
      result.seats
        .map((s) => ({ s, top: Math.max(s.p.NDA, s.p.INDIA, s.p.Other) }))
        .filter((x) => x.top < 0.999)
        .sort((a, b) => a.top - b.top)
        .slice(0, 10)
        .map((x) => x.s),
    [result],
  )
  if (!list.length) return <p className="px-4 text-[13px] text-fg-muted">No seat is in doubt under this scenario.</p>
  return (
    <ol className="divide-y divide-white/5">
      {list.map((s) => (
        <li key={s.id}>
          <button
            onClick={() => nav(`/app/constituencies?seat=${encodeURIComponent(s.id)}`)}
            className="grid w-full grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-center gap-4 px-4 py-2.5 text-left transition-colors hover:bg-ink-750"
          >
            <span className="min-w-0">
              <span className="block truncate text-[13px]">
                {s.name} <span className="text-[11px] text-fg-subtle">{s.state}</span>
              </span>
              <span className="text-[11px] text-fg-subtle">Held by {BLOC_LABEL[s.winner2024]} in 2024</span>
            </span>
            <span>
              <span className="flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden>
                {BLOCS.map((b) => (s.p[b] > 0 ? <span key={b} style={{ width: `${s.p[b] * 100}%`, background: ALLIANCE_COLOR[b] }} /> : null))}
              </span>
              <span className="num mt-1 flex justify-between text-[11px] text-fg-muted">
                {BLOCS.filter((b) => s.p[b] >= 0.005).map((b) => (
                  <span key={b}>
                    {BLOC_LABEL[b]} {pct(s.p[b])}
                  </span>
                ))}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  )
}

function Backtest({ calib }: { calib: ForecastCalibration }) {
  return (
    <div>
      <table className="w-full text-[12.5px]">
        <thead className="text-[11px] text-fg-subtle">
          <tr>
            <th className="py-1.5 text-left font-normal">Predicting</th>
            <th className="py-1.5 text-right font-normal">Last winner holds</th>
            <th className="py-1.5 text-right font-normal">National swing</th>
            <th className="py-1.5 text-right font-normal">State swing</th>
          </tr>
        </thead>
        <tbody>
          {calib.backtest.map((b) => (
            <tr key={b.to} className="border-t border-white/5">
              <td className="py-2">
                {b.to} <span className="text-[11px] text-fg-subtle">from {b.from}</span>
              </td>
              <td className="num py-2 text-right">{b.persistence.toFixed(0)}%</td>
              <td className="num py-2 text-right">{b.nationalSwing.toFixed(0)}%</td>
              <td className="num py-2 text-right font-medium text-fg">{b.stateSwing.toFixed(0)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-[12.5px] leading-relaxed text-fg-muted">
        Share of seats whose winning party was called correctly. The swing columns are given the <i>actual</i> swing, so they show the best this
        method can do with perfect signals. With none, it falls to the first column. The gap between the two is what polls and other signals
        have to earn.
      </p>
      <p className="mt-2 text-[12px] text-fg-subtle">
        BJP seats, 2024: actual {calib.backtest.at(-1)?.bjpActual}, state-swing model {calib.backtest.at(-1)?.bjpStateSwing}, last-winner-holds{' '}
        {calib.backtest.at(-1)?.bjpPersistence} (matched seats only).
      </p>
    </div>
  )
}
