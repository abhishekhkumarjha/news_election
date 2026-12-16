import { fmtInt, type Seat } from '../lib/data'
import { partyColor } from '../lib/theme'

/** Seats ranked by smallest winning margin; uncontested seats excluded. */
export function Closest({ seats, stateFilter, onSeat, limit = 8 }: { seats: Seat[]; stateFilter: string | null; onSeat: (id: string) => void; limit?: number }) {
  const list = seats
    .filter((s) => !s.uncontested && s.margin != null && (!stateFilter || s.state === stateFilter))
    .sort((a, b) => (a.margin ?? 0) - (b.margin ?? 0))
    .slice(0, limit)
  if (!list.length) return <p className="px-4 text-[13px] text-fg-muted">No contested seats in this selection.</p>
  return (
    <ol className="divide-y divide-white/5">
      {list.map((s, i) => (
        <li key={s.id}>
          <button onClick={() => onSeat(s.id)} className="grid w-full grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-ink-750">
            <span className="num text-[11px] text-fg-subtle">{i + 1}</span>
            <span className="min-w-0">
              <span className="block truncate text-[13px]">{s.name} <span className="text-[11px] text-fg-subtle">{s.state}</span></span>
              <span className="flex items-center gap-1.5 text-[11px] text-fg-muted">
                <span className="size-1.5 rounded-full" style={{ background: partyColor(s.party) }} aria-hidden />{s.party}
                <span className="text-fg-subtle">beat</span>
                <span className="size-1.5 rounded-full" style={{ background: partyColor(s.runnerParty ?? '') }} aria-hidden />{s.runnerParty}
              </span>
            </span>
            <span className="num text-right text-[12.5px]">
              {fmtInt(s.margin)}
              <span className="block text-[10.5px] text-fg-subtle">votes</span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  )
}
