import { motion } from 'framer-motion'
import { Download, FileText, Plus, Share2 } from 'lucide-react'
import { useState } from 'react'
import { Wordmark } from '../../components/Brand'
import { Page } from '../../components/Page'
import { cx, Panel } from '../../components/ui'
import { NATIONAL_HISTORY, nationalTotals2024, STATES, allianceSeats } from '../../data/elections'
import { PARTY_COLOR } from '../../lib/theme'

const REPORTS = [
  { id: 'r1', title: 'Weekly political brief', desk: 'Prime-time Desk', pages: 12, status: 'Ready', when: 'Today, 07:30' },
  { id: 'r2', title: 'State focus: Uttar Pradesh', desk: 'Regional Bureaus', pages: 8, status: 'Ready', when: 'Yesterday' },
  { id: 'r3', title: 'Misinformation roundup', desk: 'Digital Politics', pages: 5, status: 'Draft', when: '2 days ago' },
  { id: 'r4', title: 'Survey wave W6 toplines', desk: 'Prime-time Desk', pages: 9, status: 'Ready', when: '4 days ago' },
  { id: 'r5', title: 'Turnout explainer, 2004–2024', desk: 'Digital Politics', pages: 4, status: 'Scheduled', when: 'Fri, 18:00' },
]

export default function Reports() {
  const [sel, setSel] = useState('r1')
  const t = nationalTotals2024()
  const y24 = NATIONAL_HISTORY[4]
  const y19 = NATIONAL_HISTORY[3]
  const up = STATES.find((s) => s.code === 'UP')!
  const upA = allianceSeats(up)

  return (
    <Page
      title="Reports"
      description="Briefs generated from the platform and ready for editorial review."
      scope={false}
      actions={
        <button className="inline-flex h-8.5 items-center gap-1.5 rounded-sm bg-signal px-3 text-[12.5px] font-medium text-ink-900 transition-opacity hover:opacity-90">
          <Plus size={14} /> New report
        </button>
      }
    >
      <Panel className="col-span-12 lg:col-span-4" title="Library" bodyClassName="px-2">
        <ul className="space-y-px">
          {REPORTS.map((r) => (
            <li key={r.id}>
              <button
                onClick={() => setSel(r.id)}
                aria-pressed={sel === r.id}
                className={cx('flex w-full items-start gap-3 rounded-sm px-2.5 py-2.5 text-left transition-colors', sel === r.id ? 'bg-ink-700' : 'hover:bg-ink-750')}
              >
                <FileText size={15} className="mt-0.5 shrink-0 text-fg-subtle" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">{r.title}</span>
                  <span className="block text-[11.5px] text-fg-subtle">{r.desk} · {r.pages} pp · {r.when}</span>
                </span>
                <span className={cx('shrink-0 rounded-xs px-1.5 py-px font-mono text-[10px] uppercase tracking-wider',
                  r.status === 'Ready' ? 'bg-ok/10 text-ok' : r.status === 'Draft' ? 'bg-white/5 text-fg-muted' : 'bg-royal/15 text-royal')}>
                  {r.status}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Panel>

      <motion.article
        key={sel}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="col-span-12 overflow-hidden rounded-md border border-paper-line bg-paper text-paper-ink lg:col-span-8"
      >
        <div className="flex items-center justify-between border-b border-paper-line px-6 py-3">
          <Wordmark tone="paper" />
          <div className="flex gap-1">
            <button className="inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-[12px] text-paper-muted hover:bg-paper-2"><Share2 size={13} /> Share</button>
            <button className="inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-[12px] text-paper-muted hover:bg-paper-2"><Download size={13} /> PDF</button>
          </div>
        </div>
        <div className="px-6 py-7 sm:px-10">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-paper-muted">Weekly political brief · Prime-time Desk</p>
          <h2 className="mt-2 max-w-xl font-display text-[28px] leading-[1.15] font-bold tracking-tight">A coalition arithmetic, not a single-party mandate</h2>
          <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-paper-muted">
            The 2024 result reshaped the House: BJP won 240 seats, 32 short of a majority by itself, while the NDA together holds {t.alliances.NDA}. The opposition INDIA bloc won {t.alliances.INDIA}. This brief sets out what that means for the coming session.
          </p>

          <div className="my-7 grid grid-cols-3 divide-x divide-paper-line border-y border-paper-line">
            {[
              ['NDA seats', String(t.alliances.NDA)],
              ['INDIA seats', String(t.alliances.INDIA)],
              ['Turnout', `${y24.turnout}%`],
            ].map(([k, v]) => (
              <div key={k} className="px-4 py-4 first:pl-0">
                <p className="text-[11.5px] text-paper-muted">{k}</p>
                <p className="num mt-1 text-[24px] font-semibold">{v}</p>
              </div>
            ))}
          </div>

          <h3 className="font-display text-[16px] font-bold">1. Where the change happened</h3>
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-paper-muted">
            Uttar Pradesh moved the most seats. INDIA won {upA.INDIA} of its 80 seats against NDA’s {upA.NDA}, with SP alone taking 37. Nationally, BJP’s vote share held near-flat ({y19.vote.BJP}% → {y24.vote.BJP}%), while its seat count fell by 63: a reminder that seat outcomes depend on how votes are distributed, not only their total.
          </p>

          <div className="mt-5 max-w-lg">
            <p className="mb-2 text-[11.5px] text-paper-muted">Seats, 2019 → 2024</p>
            {[['BJP', 303, 240], ['INC', 52, 99], ['SP', 5, 37]].map(([p, a, b]) => (
              <div key={p as string} className="mb-2 grid grid-cols-[40px_1fr_70px] items-center gap-3 text-[12px]">
                <span className="font-medium">{p}</span>
                <div className="relative h-2 rounded-full bg-paper-2">
                  <span className="absolute inset-y-0 left-0 rounded-full opacity-35" style={{ width: `${((a as number) / 310) * 100}%`, background: PARTY_COLOR[p as string] }} />
                  <motion.span className="absolute inset-y-0 left-0 rounded-full" style={{ background: PARTY_COLOR[p as string] }} initial={{ width: 0 }} animate={{ width: `${((b as number) / 310) * 100}%` }} transition={{ duration: 0.7 }} />
                </div>
                <span className="num text-right">{a} → <b>{b}</b></span>
              </div>
            ))}
          </div>

          <h3 className="mt-7 font-display text-[16px] font-bold">2. What to watch this week</h3>
          <ul className="mt-2 max-w-2xl list-disc space-y-1.5 pl-5 text-[13.5px] leading-relaxed text-paper-muted">
            <li>Delimitation is the fastest-rising topic in southern-state coverage (demo tracker).</li>
            <li>A recirculated polling-booth video is spreading quickly on messaging apps; fact-check is published.</li>
            <li>Survey wave W6 shows the alliances within the margin of error (demo tracker).</li>
          </ul>

          <p className="mt-8 border-t border-paper-line pt-3 text-[11px] text-paper-muted">
            Election figures: Election Commission of India. Topic, sentiment and survey figures in this preview are demonstration data.
          </p>
        </div>
      </motion.article>
    </Page>
  )
}
