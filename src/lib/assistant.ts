import { TOPICS } from '../data/demo'
import { allianceSeats, MAJORITY, NATIONAL_HISTORY, nationalTotals2024, STATES, TOP_PARTIES_BY_YEAR } from '../data/elections'
import { fmtInt, fmtPct, type NationalElection, PARTY_FULL, type Person, type Seat } from './data'

/**
 * Deterministic question answering over the bundled datasets. No language model is called:
 * a question is matched to a seat, person, state or election and answered with exact figures.
 */
export interface Msg {
  id: number
  role: 'user' | 'assistant'
  text: string
  sources?: ('ECI' | 'Demo' | 'Dataset')[]
}

export const SUGGESTIONS = [
  'Who won Amethi in 2024?',
  'What were the closest contests of 2024?',
  'Show the record of Adhir Ranjan Chowdhury',
  'How did Uttar Pradesh vote in 2024?',
  'Who won the 1977 election?',
  'How far was NDA above the majority mark?',
]

export interface Kb { seats: Seat[]; people: Person[]; national: NationalElection[] }

export const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()

function seatAnswer(seat: Seat): Omit<Msg, 'id' | 'role'> {
  if (seat.uncontested)
    return { text: `${seat.name} (${seat.state}): ${seat.winner} of the ${PARTY_FULL[seat.party] ?? seat.party} was declared elected unopposed in 2024, so no poll was held.`, sources: ['Dataset'] }
  const hist = seat.history.map((h) => `${h.y} ${h.p}`).join(', ')
  const flip = seat.history.length && seat.history[seat.history.length - 1].p !== seat.party ? ` The seat changed hands from ${seat.history[seat.history.length - 1].p}.` : ''
  return {
    text: `${seat.name} (${seat.state}${seat.reserved ? `, reserved ${seat.reserved}` : ''}), 2024: ${seat.winner} (${seat.party}) won with ${fmtInt(seat.candidates[0]?.v)} votes, ${fmtPct(seat.share)} of the total. ${seat.runner} (${seat.runnerParty}) was second; the margin was ${fmtInt(seat.margin)} votes (${fmtPct(seat.marginPct, 2)}).${flip}\n\nEarlier winners: ${hist || 'not matched'}.`,
    sources: ['Dataset'],
  }
}

function personAnswer(p: Person): Omit<Msg, 'id' | 'role'> {
  const lines = p.contests.map((c) => `${c.y} · ${c.pc} · ${c.p} · ${fmtInt(c.v)} votes (${fmtPct(c.s)}) · ${c.won ? 'won' : 'runner-up'}`)
  const w = p.contests.filter((c) => c.won).length
  return {
    text: `${p.name} (${p.state}): ${w} win${w === 1 ? '' : 's'} in ${p.contests.length} contest${p.contests.length === 1 ? '' : 's'} on record since 2009.\n\n${lines.join('\n')}\n\nRecords are matched by name, so check against candidate affidavits before citing this as a career history.`,
    sources: ['Dataset'],
  }
}

/** Deterministic answer engine over the bundled datasets. No LLM is called. */
export function answer(q: string, kb: Kb | null): Omit<Msg, 'id' | 'role'> {
  const s = q.toLowerCase()
  const ns = norm(q)
  if (kb) {
    if (/predict|forecast|projection|will win|who wins|next election|2029|upcoming/.test(s)) {
      return {
        text: 'I don’t make predictions in chat. The Election Forecast module runs a seat-by-seat simulation from the 2024 results, with uncertainty measured from 2009–2024 swings, and lets you switch polls and social sentiment on as signals. On this workspace those two feeds are demonstration data, so treat any scenario built on them as illustrative.',
        sources: ['Dataset'],
      }
    }
    if (/closest|narrow|tightest|smallest margin/.test(s)) {
      const list = kb.seats.filter((x) => x.margin != null && !x.uncontested).sort((a, b) => a.margin! - b.margin!).slice(0, 5)
      return {
        text: `Closest contests of 2024:\n${list.map((x, i) => `${i + 1}. ${x.name} (${x.state}): ${x.winner}, ${x.party}, beat ${x.runnerParty} by ${fmtInt(x.margin)} votes`).join('\n')}`,
        sources: ['Dataset'],
      }
    }
    if (/biggest|largest margin|landslide/.test(s)) {
      const list = kb.seats.filter((x) => x.margin != null).sort((a, b) => b.margin! - a.margin!).slice(0, 5)
      return { text: `Largest winning margins of 2024:\n${list.map((x, i) => `${i + 1}. ${x.name} (${x.state}): ${x.winner}, ${x.party}, by ${fmtInt(x.margin)} votes`).join('\n')}`, sources: ['Dataset'] }
    }
    const yearHit = kb.national.find((e) => new RegExp(`\\b${e.label.slice(0, 4)}\\b`).test(s) && e.year < 2004)
    if (yearHit && !STATES.some((x) => s.includes(x.name.toLowerCase()))) {
      const top = yearHit.parties.slice(0, 5).map((p) => `${p.code}${PARTY_FULL[p.code] ? ` (${PARTY_FULL[p.code]})` : ''} ${p.seats}`).join(', ')
      return { text: `${yearHit.label} general election: ${top}. Seats with results in the dataset: ${yearHit.seatsInData}.${yearHit.year < 1960 ? ' Coverage for this election is incomplete in the source.' : ''}`, sources: ['Dataset'] }
    }
    const person = kb.people.find((p) => norm(p.name).length > 6 && ns.includes(norm(p.name)))
    if (person && /record|career|contest|history|who is|show/.test(s)) return personAnswer(person)
    const seat = [...kb.seats].sort((a, b) => b.name.length - a.name.length).find((x) => new RegExp(`\\b${norm(x.name)}\\b`).test(ns))
    if (seat) return seatAnswer(seat)
    if (person) return personAnswer(person)
  }
  const st = [...STATES].sort((a, b) => b.name.length - a.name.length).find((x) => s.includes(x.name.toLowerCase()) || new RegExp(`\\b${x.code.toLowerCase()}\\b`).test(s))
  if (st) {
    const a = allianceSeats(st)
    const parties = Object.entries(st.r2024).sort((x, y) => (y[1] ?? 0) - (x[1] ?? 0)).map(([p, n]) => `${p} ${n}`).join(', ')
    const lead = a.NDA === a.INDIA ? 'The two alliances split the state evenly.' : `${a.NDA > a.INDIA ? 'NDA' : 'INDIA'} won the larger share.`
    if (kb && /closest|margin/.test(s)) {
      const list = kb.seats.filter((x) => x.state === st.name && x.margin != null).sort((a, b) => a.margin! - b.margin!).slice(0, 3)
      return { text: `Closest seats in ${st.name}, 2024: ${list.map((x) => `${x.name} (${x.party} by ${fmtInt(x.margin)})`).join('; ')}.`, sources: ['Dataset'] }
    }
    return {
      text: `${st.name} has ${st.seats} Lok Sabha seats. In 2024: NDA ${a.NDA}, INDIA ${a.INDIA}${a.Other ? `, others ${a.Other}` : ''}. ${lead}\n\nBy party: ${parties}.`,
      sources: ['ECI'],
    }
  }
  if (/turnout/.test(s)) {
    const rows = NATIONAL_HISTORY.map((n) => `${n.year}: ${n.turnout.toFixed(2)}%`).join(' · ')
    return { text: `National turnout, Lok Sabha: ${rows}.\n\n2024 turnout was ${(67.4 - 65.79).toFixed(2)} points below the 2019 record.`, sources: ['ECI'] }
  }
  if (/vote share|share of vote|compare/.test(s)) {
    const rows = NATIONAL_HISTORY.map((n) => `${n.year} — BJP ${n.vote.BJP}%, INC ${n.vote.INC}%`).join('\n')
    return { text: `National vote share:\n${rows}\n\nBJP overtook INC in 2014 and has held a lead of roughly 15–18 points since. INC gained about 1.7 points between 2019 and 2024.`, sources: ['ECI'] }
  }
  if (/majority|nda|india bloc|alliance|272/.test(s)) {
    const t = nationalTotals2024().alliances
    return { text: `In 2024 NDA won ${t.NDA} of 543 seats, ${t.NDA - MAJORITY} above the majority mark of ${MAJORITY}. INDIA won ${t.INDIA}; other parties and independents won ${t.Other}. BJP alone won 240, 32 short of a majority on its own.`, sources: ['ECI'] }
  }
  if (/largest|biggest|top part|2014|2019/.test(s)) {
    const y = /2014/.test(s) ? 2014 : /2019/.test(s) ? 2019 : 2024
    return { text: `Largest parties in ${y}: ${TOP_PARTIES_BY_YEAR[y].map((p) => `${p.party} ${p.seats}`).join(', ')}.`, sources: ['ECI'] }
  }
  if (/issue|topic|emerg|trend/.test(s)) {
    const e = TOPICS.filter((t) => t.emerging).map((t) => `${t.name} (+${t.change.toFixed(0)}%)`).join(', ')
    return { text: `Emerging issues this period: ${e}. Delimitation is rising fastest, concentrated in southern-state coverage.\n\nNote: topic tracking on this workspace runs on demonstration data.`, sources: ['Demo'] }
  }
  return {
    text: kb
      ? 'I can answer from the Lok Sabha dataset: any 2024 constituency (“Who won Wayanad?”), the record of any 2009–2024 winner or runner-up, the closest contests, a state’s result, or any general election since 1951. Try naming a seat, a person, a state or a year.'
      : 'The election dataset is still loading. Try again in a moment, or ask about a state, turnout or the majority mark.',
  }
}
