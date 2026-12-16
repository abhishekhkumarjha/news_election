import { motion } from 'framer-motion'
import { ArrowRightLeft, Info, Search, Trophy } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DataGate } from '../../components/DataGate'
import { Page } from '../../components/Page'
import { cx, EmptyState, Panel } from '../../components/ui'
import { fmtInt, fmtPct, PARTY_FULL, type Person, useDataset } from '../../lib/data'
import { useFilters } from '../../lib/filters'
import { C, partyColor } from '../../lib/theme'
import { DATASET_NOTE } from './Constituencies'

const switched = (p: Person) => new Set(p.contests.map((c) => c.p)).size > 1
const wins = (p: Person) => p.contests.filter((c) => c.won).length

export default function Candidates() {
  const people = useDataset('people')
  return (
    <Page
      title="Candidate Intelligence"
      description="Electoral records of every winner and runner-up in the 2009, 2014, 2019 and 2024 Lok Sabha elections."
    >
      <div className="col-span-12">
        <DataGate state={people} label="candidate records" height={480}>
          {(list) => <Body people={list} />}
        </DataGate>
      </div>
    </Page>
  )
}

function Body({ people }: { people: Person[] }) {
  const { state } = useFilters()
  const [params] = useSearchParams()
  const linked = params.get('q') ?? ''
  const [q, setQ] = useState(linked)
  useEffect(() => setQ(linked), [linked])
  const pool = useMemo(() => people.filter((p) => !state || p.state === state), [people, state])
  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return pool.slice(0, 40)
    return pool.filter((p) => p.name.toLowerCase().includes(s) || p.contests.some((c) => c.pc.toLowerCase().includes(s))).slice(0, 60)
  }, [pool, q])
  const [pick, setPick] = useState<Person | null>(null)
  const person = pick && pool.includes(pick) ? pick : results[0] ?? null

  const switchers = useMemo(() => pool.filter((p) => switched(p) && wins(p) > 0).slice(0, 8), [pool])
  const unbeaten = useMemo(() => pool.filter((p) => p.contests.length >= 3 && p.contests.every((c) => c.won)).slice(0, 8), [pool])

  return (
    <div className="grid grid-cols-12 gap-3 lg:gap-4">
      <Panel className="col-span-12 lg:col-span-4" title="Find a candidate" subtitle={`${pool.length.toLocaleString('en-IN')} people${state ? ` in ${state}` : ''}`} source="real" sourceLabel="Dataset" bodyClassName="px-2">
        <label className="relative mx-2 mb-2 block">
          <Search size={14} className="absolute top-1/2 left-2.5 -translate-y-1/2 text-fg-subtle" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or constituency" aria-label="Search candidates"
            className="h-9 w-full rounded-sm border hairline bg-ink-900 pr-2 pl-8 text-[13px] placeholder:text-fg-subtle focus:border-signal/50 focus:outline-none" />
        </label>
        {!q && <p className="eyebrow mx-2.5 mb-1">Most contests since 2009</p>}
        {results.length === 0 ? (
          <div className="mx-2"><EmptyState icon={Search} title="No candidate found" body="Only winners and runners-up are included. Try a surname, or search by constituency." /></div>
        ) : (
          <ul role="listbox" aria-label="Candidates" className="max-h-[520px] space-y-px overflow-y-auto">
            {results.map((p) => {
              const last = p.contests[p.contests.length - 1]
              const active = person === p
              return (
                <li key={p.name + p.state}>
                  <button role="option" aria-selected={active} onClick={() => setPick(p)}
                    className={cx('relative flex w-full items-center gap-3 rounded-sm px-2.5 py-2 text-left transition-colors', active ? 'bg-ink-700' : 'hover:bg-ink-750')}>
                    {active && <motion.span layoutId="cand-active" className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-signal" />}
                    <span className="grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-ink-900" style={{ background: partyColor(last.p) }} aria-hidden>
                      {p.name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('')}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px]">{p.name}</span>
                      <span className="block truncate text-[11px] text-fg-subtle">{last.p} · {last.pc}, {p.state}</span>
                    </span>
                    <span className="num shrink-0 text-[11px] text-fg-muted" title="Wins / contests">{wins(p)}/{p.contests.length}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </Panel>

      <Panel className="col-span-12 lg:col-span-8" title="Electoral record" source="real" sourceLabel="Dataset" footnote={DATASET_NOTE}>
        {person ? <Profile p={person} /> : <p className="text-[13px] text-fg-muted">Select a candidate.</p>}
      </Panel>

      <Panel className="col-span-12 md:col-span-6" title="Changed party and won" subtitle="Winners or runners-up who contested for more than one party" source="real" sourceLabel="Dataset" bodyClassName="px-0">
        <PeopleList list={switchers} onPick={setPick} icon={<ArrowRightLeft size={13} className="text-fg-subtle" aria-hidden />}
          meta={(p) => [...new Set(p.contests.map((c) => c.p))].join(' → ')} empty="No party switchers in this selection." />
      </Panel>
      <Panel className="col-span-12 md:col-span-6" title="Unbeaten since 2009" subtitle="Won every contest, three or more elections" source="real" sourceLabel="Dataset" bodyClassName="px-0">
        <PeopleList list={unbeaten} onPick={setPick} icon={<Trophy size={13} className="text-fg-subtle" aria-hidden />}
          meta={(p) => `${p.contests.length} wins · ${p.contests[p.contests.length - 1].pc}`} empty="No unbeaten candidates in this selection." />
      </Panel>

      <Panel className="col-span-12" tone="paper" title="How candidates are matched">
        <p className="flex gap-2 text-[12.5px] leading-relaxed text-paper-muted">
          <Info size={14} className="mt-0.5 shrink-0 text-paper-ink" aria-hidden />
          Records are joined by exact name within a state, as reported in the source data. Two people with the same name in a state are combined, and one person whose name was spelt differently across elections appears more than once. Check a record against ECI candidate affidavits before reporting it as a career history.
        </p>
      </Panel>
    </div>
  )
}

function PeopleList({ list, onPick, meta, icon, empty }: { list: Person[]; onPick: (p: Person) => void; meta: (p: Person) => string; icon: React.ReactNode; empty: string }) {
  if (!list.length) return <p className="px-4 text-[13px] text-fg-muted">{empty}</p>
  return (
    <ul className="divide-y divide-white/5">
      {list.map((p) => (
        <li key={p.name + p.state}>
          <button onClick={() => { onPick(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-ink-750">
            {icon}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px]">{p.name} <span className="text-[11px] text-fg-subtle">{p.state}</span></span>
              <span className="block truncate text-[11.5px] text-fg-muted">{meta(p)}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

function Profile({ p }: { p: Person }) {
  const w = wins(p)
  const best = Math.max(...p.contests.map((c) => c.s ?? 0))
  const data = p.contests.map((c) => ({ y: String(c.y), share: c.s, party: c.p, pc: c.pc, won: c.won }))
  return (
    <motion.div key={p.name + p.state} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <div className="flex flex-wrap items-center gap-4 border-b hairline pb-4">
        <div className="min-w-0 flex-1">
          <p className="font-display text-[22px] font-bold tracking-tight">{p.name}</p>
          <p className="text-[12.5px] text-fg-muted">{p.state}{switched(p) ? ' · contested for more than one party' : ''}</p>
        </div>
        <dl className="flex gap-6">
          <div><dt className="text-[11px] text-fg-subtle">Record</dt><dd className="num text-[20px] font-bold">{w}–{p.contests.length - w}</dd></div>
          <div><dt className="text-[11px] text-fg-subtle">Best share</dt><dd className="num text-[20px] font-bold">{fmtPct(best)}</dd></div>
        </dl>
      </div>

      <div className="grid gap-6 pt-4 md:grid-cols-[1fr_1.1fr]">
        <ol className="relative space-y-3 border-l hairline pl-5">
          {p.contests.map((c) => (
            <li key={c.y + c.pc} className="relative">
              <span className={cx('absolute top-1.5 -left-[25px] size-2.5 rounded-full ring-4 ring-ink-800', !c.won && 'opacity-60')} style={{ background: partyColor(c.p) }} aria-hidden />
              <p className="num text-[11px] text-fg-subtle">{c.y}</p>
              <p className="text-[13px]">
                <span className={c.won ? 'font-semibold text-fg' : 'text-fg-muted'}>{c.won ? 'Won' : 'Runner-up'}</span>
                <span className="text-fg-muted"> · {c.pc}</span>
              </p>
              <p className="num text-[11.5px] text-fg-muted" title={PARTY_FULL[c.p] ?? c.p}>{c.p} · {fmtInt(c.v)} votes · {fmtPct(c.s)}</p>
            </li>
          ))}
        </ol>
        <div>
          <p className="mb-2 text-[12px] text-fg-muted">Vote share by election</p>
          {data.length > 1 ? (
            <div className="h-48">
              <ResponsiveContainer>
                <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke={C.line} vertical={false} />
                  <XAxis dataKey="y" tick={{ fill: C.subtle }} tickLine={false} axisLine={{ stroke: C.line }} />
                  <YAxis tick={{ fill: C.subtle }} tickLine={false} axisLine={false} unit="%" width={40} domain={[0, 80]} />
                  <Tooltip content={<ShareTip />} cursor={{ stroke: C.lineStrong }} />
                  <Line dataKey="share" stroke={C.signal} strokeWidth={2} animationDuration={600}
                    dot={(d: { cx?: number; cy?: number; index?: number; payload?: { party: string; won: boolean } }) => (
                      <circle key={d.index} cx={d.cx} cy={d.cy} r={5} fill={d.payload?.won ? partyColor(d.payload.party) : C.surface} stroke={partyColor(d.payload?.party ?? '')} strokeWidth={2} />
                    )} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="rounded-sm border border-dashed hairline p-4 text-[12.5px] text-fg-muted">One contest on record, so there’s no trend to show.</p>
          )}
          <p className="mt-2 text-[11px] text-fg-subtle">Filled dot: won. Hollow dot: runner-up. Colour: party.</p>
        </div>
      </div>
    </motion.div>
  )
}

function ShareTip({ active, payload }: { active?: boolean; payload?: { payload: { y: string; share: number; party: string; pc: string; won: boolean } }[] }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="rounded-sm border border-white/10 bg-ink-950/95 px-3 py-2 text-[12px] shadow-xl">
      <p className="font-mono text-[10.5px] text-fg-subtle">{d.y} · {d.pc}</p>
      <p className="mt-1">{d.party} · <span className="num">{fmtPct(d.share)}</span> · {d.won ? 'won' : 'runner-up'}</p>
    </div>
  )
}
