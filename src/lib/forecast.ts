import { type Alliance, ALLIANCE_2024, MAJORITY, type PartyCode } from '../data/elections'
import type { Seat } from './data'

/**
 * Seat-level Monte Carlo forecast for the next Lok Sabha election.
 *
 * Start from each seat's 2024 result, candidate by candidate. Each simulation moves the
 * NDA-minus-INDIA lead by a scenario swing plus random national, state and seat errors whose
 * sizes were measured from how seats actually moved between 2009 and 2024. Other parties'
 * candidates move independently. The candidate with the highest share wins the seat for their
 * 2024 alliance. Alliances are held at their 2024 composition.
 */

export const BLOCS: Alliance[] = ['NDA', 'INDIA', 'Other']

export interface Scenario {
  /** Change in the NDA-minus-INDIA vote lead since 2024, percentage points (positive favours NDA). */
  leadSwing: number
  /** Change in the vote share of each non-aligned candidate, points. */
  otherSwing: number
  /** Extra lead swing for particular states, points. */
  stateSwing?: Record<string, number>
  sigma: { national: number; state: number; seat: number; other: number }
  sims?: number
  seed?: number
}

export interface SeatOutlook {
  id: string
  name: string
  state: string
  winner2024: Alliance
  /** Share of simulations won by each bloc, 0–1. */
  p: Record<Alliance, number>
}

export interface ForecastResult {
  sims: number
  /** dist[bloc][n] = simulations in which the bloc won exactly n seats. */
  dist: Record<Alliance, Uint32Array>
  median: Record<Alliance, number>
  /** 10th and 90th percentiles: the 80% interval. */
  low: Record<Alliance, number>
  high: Record<Alliance, number>
  pMajority: Record<Alliance, number>
  seats: SeatOutlook[]
  /** Expected seats by state and bloc. */
  states: Record<string, Record<Alliance, number>>
}

interface Cand { bloc: number; share: number }
interface Prepared { seat: Seat; cands: Cand[]; fixed: number | null; winner2024: number }

const blocOf = (party: string): number => BLOCS.indexOf(ALLIANCE_2024[party as PartyCode] ?? 'Other')

export function prepare(seats: Seat[]): Prepared[] {
  return seats.map((seat) => {
    const winner2024 = blocOf(seat.party)
    if (seat.uncontested || !seat.totalVotes) return { seat, cands: [], fixed: winner2024, winner2024 }
    const cands = seat.candidates.filter((c) => c.v != null).map((c) => ({ bloc: blocOf(c.p), share: (c.v! / seat.totalVotes) * 100 }))
    return { seat, cands, fixed: null, winner2024 }
  })
}

/** National vote shares of each bloc in 2024, from the seat results. */
export function baseVote(seats: Seat[]): Record<Alliance, number> {
  const v = [0, 0, 0]
  let total = 0
  for (const s of seats) {
    if (!s.totalVotes) continue
    total += s.totalVotes
    for (const c of s.candidates) v[blocOf(c.p)] += c.v ?? 0
    v[2] += s.otherVotes
  }
  return { NDA: (v[0] / total) * 100, INDIA: (v[1] / total) * 100, Other: (v[2] / total) * 100 }
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Standard normal draws by Box–Muller, using both values of each pair. */
function normals(r: () => number) {
  let spare: number | null = null
  return () => {
    if (spare != null) {
      const s = spare
      spare = null
      return s
    }
    let u = 0
    while (u === 0) u = r()
    const m = Math.sqrt(-2 * Math.log(u))
    const a = 2 * Math.PI * r()
    spare = m * Math.sin(a)
    return m * Math.cos(a)
  }
}

function percentile(dist: Uint32Array, sims: number, q: number) {
  let acc = 0
  for (let n = 0; n < dist.length; n++) {
    acc += dist[n]
    if (acc >= q * sims) return n
  }
  return dist.length - 1
}

export function runForecast(prepared: Prepared[], sc: Scenario): ForecastResult {
  const sims = sc.sims ?? 2000
  const gauss = normals(mulberry32(sc.seed ?? 2029))
  const { sigma } = sc
  const states = [...new Set(prepared.map((p) => p.seat.state))]
  const stateIdx = new Map(states.map((s, i) => [s, i]))
  const stBias = states.map((s) => sc.stateSwing?.[s] ?? 0)

  // Flatten candidates into typed arrays: the inner loop runs sims × candidates times.
  const N = prepared.length
  const start = new Int32Array(N + 1)
  prepared.forEach((p, i) => (start[i + 1] = start[i] + p.cands.length))
  const share = new Float64Array(start[N])
  const bloc = new Uint8Array(start[N])
  prepared.forEach((p, i) => p.cands.forEach((c, j) => ((share[start[i] + j] = c.share), (bloc[start[i] + j] = c.bloc))))
  const fixed = Int8Array.from(prepared, (p) => (p.fixed == null ? -1 : p.fixed))
  const stIx = Int32Array.from(prepared, (p) => stateIdx.get(p.seat.state)!)

  const dist = BLOCS.map(() => new Uint32Array(N + 1))
  const wins = new Uint32Array(N * 3)
  const stNoise = new Float64Array(states.length)
  const count = [0, 0, 0]

  for (let k = 0; k < sims; k++) {
    const nat = sc.leadSwing + gauss() * sigma.national
    for (let i = 0; i < states.length; i++) stNoise[i] = stBias[i] + gauss() * sigma.state
    count[0] = count[1] = count[2] = 0
    for (let i = 0; i < N; i++) {
      let win = fixed[i]
      if (win < 0) {
        const half = (nat + stNoise[stIx[i]] + gauss() * sigma.seat) / 2
        // One draw per seat for all non-aligned candidates: history measures their combined movement.
        const oth = sc.otherSwing + gauss() * sigma.other
        let best = -Infinity
        win = 2
        for (let c = start[i]; c < start[i + 1]; c++) {
          const b = bloc[c]
          const s = share[c] + (b === 0 ? half : b === 1 ? -half : oth)
          if (s > best) {
            best = s
            win = b
          }
        }
      }
      count[win]++
      wins[i * 3 + win]++
    }
    for (let b = 0; b < 3; b++) dist[b][count[b]]++
  }
  const seatWins = prepared.map((_, i) => [wins[i * 3], wins[i * 3 + 1], wins[i * 3 + 2]])

  const rec = <T,>(f: (b: number) => T) => ({ NDA: f(0), INDIA: f(1), Other: f(2) }) as Record<Alliance, T>
  const stateExp: Record<string, Record<Alliance, number>> = {}
  prepared.forEach((p, i) => {
    const e = (stateExp[p.seat.state] ??= { NDA: 0, INDIA: 0, Other: 0 })
    BLOCS.forEach((b, j) => (e[b] += seatWins[i][j] / sims))
  })

  return {
    sims,
    dist: rec((b) => dist[b]),
    median: rec((b) => percentile(dist[b], sims, 0.5)),
    low: rec((b) => percentile(dist[b], sims, 0.1)),
    high: rec((b) => percentile(dist[b], sims, 0.9)),
    pMajority: rec((b) => dist[b].reduce((acc, n, seats) => acc + (seats >= MAJORITY ? n : 0), 0) / sims),
    seats: prepared.map((p, i) => ({
      id: p.seat.id,
      name: p.seat.name,
      state: p.seat.state,
      winner2024: BLOCS[p.winner2024],
      p: rec((b) => seatWins[i][b] / sims),
    })),
    states: stateExp,
  }
}

// ── Signals: each turns an outside measurement into a lead swing ─────────────

export interface PollWave { NDA: number; INDIA: number; Other: number; n: number }

/** Recency-weighted poll average (each wave counts double the one before), as a swing from 2024. */
export function pollSignal(waves: PollWave[], base: Record<Alliance, number>) {
  let w = 0
  const avg = { NDA: 0, INDIA: 0, Other: 0 }
  waves.forEach((x, i) => {
    const wt = 2 ** i
    w += wt
    avg.NDA += x.NDA * wt
    avg.INDIA += x.INDIA * wt
    avg.Other += x.Other * wt
  })
  avg.NDA /= w
  avg.INDIA /= w
  avg.Other /= w
  return {
    average: avg,
    leadSwing: avg.NDA - avg.INDIA - (base.NDA - base.INDIA),
    otherSwing: avg.Other - base.Other,
  }
}

/**
 * Change in the BJP-minus-INC net-sentiment gap: the last 30 days against the 150 before.
 * Multiplied by a user-set weight to become a lead swing; there is no back-test for this signal.
 */
export function sentimentSignal(days: { net: Record<string, number> }[]) {
  const gap = (d: { net: Record<string, number> }) => (d.net.BJP ?? 0) - (d.net.INC ?? 0)
  const recent = days.slice(-30)
  const prior = days.slice(-180, -30)
  const mean = (xs: typeof days) => xs.reduce((a, d) => a + gap(d), 0) / Math.max(1, xs.length)
  return { recentGap: mean(recent), priorGap: mean(prior), change: mean(recent) - mean(prior) }
}
