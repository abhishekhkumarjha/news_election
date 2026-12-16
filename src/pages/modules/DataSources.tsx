import { motion } from 'framer-motion'
import { BadgeCheck, Ban, CircleDashed, ExternalLink, ShieldAlert, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { DataGate } from '../../components/DataGate'
import { Page } from '../../components/Page'
import { cx, Panel } from '../../components/ui'
import { fmtInt, type Provenance, useDataset } from '../../lib/data'

const STATUS = {
  verified: { label: 'Verified', icon: BadgeCheck, color: '#22C55E' },
  unverified: { label: 'Not yet verified', icon: CircleDashed, color: '#56667c' },
  needs_review: { label: 'Needs review', icon: TriangleAlert, color: '#F59E0B' },
  disputed: { label: 'Disputed', icon: TriangleAlert, color: '#EF4444' },
} as const

export default function DataSources() {
  const prov = useDataset('provenance')
  return (
    <Page title="Data & Sources" description="Where every election figure in PolitIQ comes from, how far it has been checked, and what it may be used for." scope={false}>
      <div className="col-span-12">
        <DataGate state={prov} label="provenance data" height={400}>
          {(p) => <Body p={p} />}
        </DataGate>
      </div>
    </Page>
  )
}

function Body({ p }: { p: Provenance }) {
  const commercialBlocked = p.sources.filter((s) => !s.commercial_use_allowed).length
  return (
    <div className="grid grid-cols-12 gap-3 lg:gap-4">
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
        className="col-span-12 flex flex-col gap-3 rounded-md border border-warn/30 bg-warn/[0.06] px-4 py-3.5 sm:flex-row sm:items-start" role="note">
        <ShieldAlert size={18} className="mt-0.5 shrink-0 text-warn" aria-hidden />
        <div className="text-[13px] leading-relaxed">
          <p className="font-medium">Cleared for demonstration, not yet for broadcast.</p>
          <p className="mt-0.5 text-fg-muted">
            {commercialBlocked} of {p.sources.length} sources are flagged as not cleared for commercial use until results are checked against the official ECI statistical reports.
            Only {fmtInt(p.status.verified ?? 0)} of {fmtInt(p.rows)} result rows have been individually verified so far. Aggregate totals reconcile with official seat tallies.
          </p>
        </div>
      </motion.div>

      <Panel className="col-span-12 lg:col-span-5" title="Verification status" subtitle={`${fmtInt(p.rows)} candidate-level result rows`}>
        <StatusBar status={p.status} total={p.rows} />
      </Panel>

      <Panel className="col-span-12 lg:col-span-7" title="Checks run on every build" subtitle={`Last data build: ${p.built}`}>
        <ul className="space-y-2 text-[12.5px]">
          {[
            '2024 seat tally reproduces BJP 240, INC 99, SP 37, AITC 29, DMK 22, TDP 16, JD(U) 12, SS(UBT) 9, NCP(SP) 8',
            '2009, 2014 and 2019 tallies reproduce the published BJP and INC totals',
            '543 constituencies in 2024, with exactly one uncontested seat (Surat)',
            '2024 BJP vote share computes to 36.56%, the published figure',
            'Every state in the app’s built-in 2024 table matches the database seat for seat',
            'Seat history matching leaves fewer than 25 unmatched seats per election',
          ].map((t) => (
            <li key={t} className="flex gap-2"><BadgeCheck size={14} className="mt-0.5 shrink-0 text-ok" aria-hidden />{t}</li>
          ))}
        </ul>
        <p className="mt-3 text-[11px] text-fg-subtle">The data build fails, and nothing is published, if any check fails.</p>
      </Panel>

      <Panel className="col-span-12" title="Sources" subtitle="Every upstream batch, with its licence and commercial-use status" bodyClassName="px-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-[12.5px]">
            <thead>
              <tr className="border-b hairline text-left text-[11px] text-fg-subtle">
                <th className="px-4 pb-2 font-normal">Source</th>
                <th className="px-3 pb-2 font-normal">Role</th>
                <th className="px-3 pb-2 text-right font-normal">Rows</th>
                <th className="px-4 pb-2 font-normal">Commercial use</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {p.sources.map((s) => {
                const rows = p.bySource.filter((b) => b.source_id === s.source_id).reduce((a, b) => a + b.n, 0)
                return (
                  <tr key={s.source_id} className="align-top">
                    <td className="px-4 py-3">
                      <p className="text-fg">{s.source_name}</p>
                      <p className="mt-0.5 flex items-center gap-1 break-all text-[11px] text-fg-subtle">
                        <ExternalLink size={10} className="shrink-0" aria-hidden />{s.dataset_reference}
                      </p>
                      {s.license_note && <p className="mt-1 max-w-xl text-[11.5px] text-fg-muted">{s.license_note}</p>}
                    </td>
                    <td className="px-3 py-3">
                      <span className={cx('rounded-xs border px-1.5 py-0.5 text-[10.5px] whitespace-nowrap', s.source_type === 'primary' ? 'border-signal/30 text-signal' : 'hairline text-fg-muted')}>
                        {s.source_type === 'primary' ? 'Primary' : 'Validation only'}
                      </span>
                    </td>
                    <td className="num px-3 py-3 text-right">{rows ? fmtInt(rows) : <span className="text-fg-subtle">none loaded</span>}</td>
                    <td className="px-4 py-3">
                      <span className={cx('inline-flex items-center gap-1 text-[12px]', s.commercial_use_allowed ? 'text-ok' : 'text-warn')}>
                        {s.commercial_use_allowed ? <BadgeCheck size={13} /> : <Ban size={13} />}
                        {s.commercial_use_allowed ? 'Allowed' : 'Not cleared'}
                      </span>
                      {s.commercial_use_note && <p className="mt-1 max-w-xs text-[11px] text-fg-subtle">{s.commercial_use_note}</p>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel className="col-span-12 lg:col-span-6" title="Coverage by election" subtitle="Winners present in the source, against seats filled">
        <Coverage coverage={p.coverage} />
      </Panel>

      <Panel className="col-span-12 lg:col-span-6" title="Individually verified results" subtitle="Cross-checked against independent sources" bodyClassName="px-0">
        <ul className="divide-y divide-white/5">
          {p.verifiedSamples.map((v) => (
            <li key={v.year + v.candidate} className="flex items-center gap-3 px-4 py-2.5 text-[12.5px]">
              <BadgeCheck size={14} className="shrink-0 text-ok" aria-hidden />
              <span className="num w-10 text-fg-subtle">{v.year}</span>
              <span className="min-w-0 flex-1 truncate">{v.candidate} <span className="text-fg-subtle">· {v.pc}</span></span>
              <span className="num text-fg-muted">{fmtInt(v.votes)}</span>
            </li>
          ))}
        </ul>
        <p className="px-4 pt-3 text-[11px] text-fg-subtle">Bulk verification against ECI statistical reports is the remaining step before broadcast use.</p>
      </Panel>

      <Panel className="col-span-12" title="Seat-name matching" subtitle="How 2024 constituencies were linked to their 2009–2019 results">
        <FuzzyMatches p={p} />
      </Panel>
    </div>
  )
}

function StatusBar({ status, total }: { status: Record<string, number>; total: number }) {
  const keys = (Object.keys(STATUS) as (keyof typeof STATUS)[]).filter((k) => status[k])
  return (
    <div>
      <div className="flex h-3 gap-[2px] overflow-hidden rounded-xs">
        {keys.map((k) => (
          <motion.span key={k} title={`${STATUS[k].label}: ${status[k]}`} style={{ background: STATUS[k].color, flexBasis: 0 }}
            initial={{ flexGrow: 0 }} animate={{ flexGrow: Math.max(status[k], total * 0.004) }} transition={{ duration: 0.6 }} />
        ))}
      </div>
      <ul className="mt-4 space-y-2">
        {keys.map((k) => {
          const Icon = STATUS[k].icon
          return (
            <li key={k} className="flex items-center justify-between text-[12.5px]">
              <span className="inline-flex items-center gap-2 text-fg-muted"><Icon size={14} style={{ color: STATUS[k].color }} aria-hidden />{STATUS[k].label}</span>
              <span className="num">{fmtInt(status[k])} <span className="text-fg-subtle">· {((status[k] / total) * 100).toFixed(2)}%</span></span>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-[11px] text-fg-subtle">Rows needing review are mostly same-name candidates in one contest, which the source can’t tell apart.</p>
    </div>
  )
}

const EXPECTED: Record<string, number> = { '1951-52': 489, '1957': 494, '1962': 494, '1967': 520, '1971': 518, '1977': 542, '1980': 529, '1984-85': 542, '1989': 529, '1991-92': 534 }

function Coverage({ coverage }: { coverage: Provenance['coverage'] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-1.5 sm:grid-cols-3">
      {coverage.map((c) => {
        const exp = EXPECTED[c.label] ?? 543
        const full = c.seatsInData >= exp - 1
        return (
          <li key={c.label} className="flex items-center justify-between text-[12px]">
            <span className="num text-fg-muted">{c.label}</span>
            <span className={cx('num', full ? 'text-fg' : 'text-warn')} title={`${c.seatsInData} of about ${exp}`}>
              {c.seatsInData}{!full && <span className="text-fg-subtle">/{exp}</span>}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

function FuzzyMatches({ p }: { p: Provenance }) {
  const [open, setOpen] = useState(false)
  const list = p.matching.fuzzyMatches
  const unmatched = Object.entries(p.matching.unmatched2024Seats)
  return (
    <div className="text-[12.5px]">
      <p className="text-fg-muted">
        Seats are matched by name within a state, because constituency IDs aren’t shared across the source files. {list.length} matches relied on spelling similarity
        (for example Gauhati → Guwahati, Hardwar → Haridwar); each was reviewed. Unmatched 2024 seats: {unmatched.map(([y, n]) => `${n} in ${y}`).join(', ')}, mostly renamed seats after the AP–Telangana split.
      </p>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="mt-2 text-[12px] text-signal hover:underline">
        {open ? 'Hide' : 'Show'} all {list.length} similarity matches
      </button>
      <div className="grid transition-[grid-template-rows] duration-300" style={{ gridTemplateRows: open ? '1fr' : '0fr' }}>
        <div className="overflow-hidden">
          <ul className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((m) => (
              <li key={m.seat + m.year} className="flex justify-between gap-3 text-[11.5px]">
                <span className="truncate text-fg-muted">{m.seat} <span className="text-fg-subtle">({m.state})</span></span>
                <span className="num shrink-0 text-fg-subtle">{m.year} “{m.matched}”</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
