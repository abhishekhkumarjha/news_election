import { motion } from 'framer-motion'
import { BadgeCheck, CircleDashed, TriangleAlert } from 'lucide-react'
import { fmtInt, fmtPct, PARTY_FULL, type Seat } from '../lib/data'
import { partyColor } from '../lib/theme'
import { cx } from './ui'

export function VerifyBadge({ status }: { status: Seat['verified'] }) {
  const map = {
    verified: { icon: BadgeCheck, text: 'Verified against ECI', cls: 'text-ok border-ok/30 bg-ok/10' },
    unverified: { icon: CircleDashed, text: 'Not yet verified', cls: 'text-fg-muted border-white/15 bg-white/5' },
    needs_review: { icon: TriangleAlert, text: 'Needs review', cls: 'text-warn border-warn/30 bg-warn/10' },
    disputed: { icon: TriangleAlert, text: 'Disputed', cls: 'text-bad border-bad/30 bg-bad/10' },
  }[status]
  const Icon = map.icon
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-xs border px-1.5 py-0.5 text-[10.5px] font-medium', map.cls)}
      title="Verification status of the winning row in the source database">
      <Icon size={11} aria-hidden /> {map.text}
    </span>
  )
}

export function SeatCard({ seat }: { seat: Seat }) {
  const maxShare = Math.max(...seat.candidates.map((c) => c.s ?? 0), 1)
  const otherShare = seat.totalVotes ? (seat.otherVotes / seat.totalVotes) * 100 : 0
  return (
    <motion.div key={seat.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="eyebrow">{seat.state} · PC {seat.no ?? '–'}{seat.reserved ? ` · ${seat.reserved}` : ''}</p>
          <p className="mt-1 font-display text-[20px] font-bold tracking-tight">{seat.name}</p>
        </div>
        <VerifyBadge status={seat.verified} />
      </div>

      {seat.uncontested ? (
        <div className="mt-4 rounded-sm border hairline p-3 text-[13px]">
          <p><span className="font-medium">{seat.winner}</span> <span className="text-fg-muted">({seat.party})</span> was declared elected unopposed.</p>
          <p className="mt-1 text-[12px] text-fg-subtle">No poll was held, so there are no vote counts for this seat.</p>
        </div>
      ) : (
        <>
          <dl className="mt-4 grid grid-cols-3 border-y hairline">
            <div className="py-3 pr-3">
              <dt className="text-[11px] text-fg-subtle">Margin</dt>
              <dd className="num mt-0.5 text-[16px] font-semibold">{fmtInt(seat.margin)}</dd>
              <dd className="num text-[11px] text-fg-muted">{fmtPct(seat.marginPct, 2)} of votes</dd>
            </div>
            <div className="border-x hairline px-3 py-3">
              <dt className="text-[11px] text-fg-subtle">Winner’s share</dt>
              <dd className="num mt-0.5 text-[16px] font-semibold">{fmtPct(seat.share, 2)}</dd>
            </div>
            <div className="py-3 pl-3">
              <dt className="text-[11px] text-fg-subtle">Valid votes</dt>
              <dd className="num mt-0.5 text-[16px] font-semibold">{fmtInt(seat.totalVotes)}</dd>
              <dd className="text-[11px] text-fg-muted">{seat.nCandidates} candidates</dd>
            </div>
          </dl>

          <ul className="mt-4 space-y-2.5" aria-label="Candidates by votes">
            {seat.candidates.map((c, i) => (
              <li key={c.n + c.p}>
                <div className="mb-1 flex items-baseline justify-between gap-3 text-[12.5px]">
                  <span className="min-w-0 truncate">
                    <span className={i === 0 ? 'font-semibold text-fg' : 'text-fg-muted'}>{c.n}</span>
                    <span className="ml-1.5 text-[11px] text-fg-subtle" title={PARTY_FULL[c.p] ?? c.p}>{c.p}</span>
                  </span>
                  <span className="num shrink-0 text-[12px]">
                    {fmtInt(c.v)} <span className="text-fg-subtle">· {fmtPct(c.s)}</span>
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-ink-700">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: partyColor(c.p) }}
                    initial={{ width: 0 }}
                    animate={{ width: `${((c.s ?? 0) / maxShare) * 100}%` }}
                    transition={{ duration: 0.5, delay: i * 0.04, ease: [0.25, 1, 0.5, 1] }}
                  />
                </div>
              </li>
            ))}
            {seat.otherVotes > 0 && (
              <li className="flex justify-between text-[12px] text-fg-subtle">
                <span>{seat.nCandidates - seat.candidates.length} other candidates</span>
                <span className="num">{fmtInt(seat.otherVotes)} · {fmtPct(otherShare)}</span>
              </li>
            )}
          </ul>
        </>
      )}

      <div className="mt-5">
        <p className="mb-2 text-[11.5px] text-fg-muted">Seat history</p>
        <ol className="grid grid-cols-4 gap-1.5">
          {[...seat.history, { y: 2024, p: seat.party, w: seat.winner, s: seat.share, mp: seat.marginPct }].map((h) => (
            <li key={h.y} className="min-w-0 rounded-sm border hairline px-2 py-1.5" title={`${h.y}: ${h.w} (${PARTY_FULL[h.p] ?? h.p})`}>
              <p className="num text-[10.5px] text-fg-subtle">{h.y}</p>
              <p className="flex items-center gap-1.5 text-[12px] font-medium">
                <span className="size-2 shrink-0 rounded-full" style={{ background: partyColor(h.p) }} aria-hidden />
                <span className="truncate">{h.p}</span>
              </p>
              <p className="truncate text-[10.5px] text-fg-subtle">{h.w}</p>
            </li>
          ))}
          {seat.history.length < 3 && (
            <li className="col-span-4 text-[11px] text-fg-subtle">Earlier results couldn’t be matched to this seat by name.</li>
          )}
          {seat.redelimited && (
            <li className="col-span-4 text-[11px] text-warn">
              Boundaries were redrawn before 2024, so earlier results cover a different area.
            </li>
          )}
        </ol>
      </div>
    </motion.div>
  )
}
