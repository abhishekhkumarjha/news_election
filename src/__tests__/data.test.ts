import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { STATES } from '../data/elections'
import type { NationalElection, Person, Seat } from '../lib/data'

const load = <T,>(name: string): T => JSON.parse(readFileSync(new URL(`../../public/data/${name}.json`, import.meta.url), 'utf8'))
const seats = load<Seat[]>('seats-2024')
const people = load<Person[]>('people')
const national = load<NationalElection[]>('national')

describe('generated election data', () => {
  it('has 543 seats with unique ids and constituency numbers', () => {
    expect(seats).toHaveLength(543)
    expect(new Set(seats.map((s) => s.id)).size).toBe(543)
    expect(seats.every((s) => typeof s.no === 'number')).toBe(true)
    expect(new Set(seats.map((s) => `${s.state}|${s.no}`)).size).toBe(543)
  })

  it('agrees with the hand-entered 2024 state table, seat for seat', () => {
    for (const st of STATES) {
      const inState = seats.filter((s) => s.state === st.name)
      expect(inState.length, st.name).toBe(st.seats)
      const byParty: Record<string, number> = {}
      for (const s of inState) byParty[s.party] = (byParty[s.party] ?? 0) + 1
      for (const [p, n] of Object.entries(st.r2024)) expect(byParty[p] ?? 0, `${st.name} ${p}`).toBe(n)
    }
  })

  it('has internally consistent contests', () => {
    for (const s of seats) {
      if (s.uncontested) {
        expect(s.margin).toBeNull()
        continue
      }
      const [w, r] = s.candidates
      expect(w.v! - r.v!, s.name).toBe(s.margin)
      expect(s.margin!, s.name).toBeGreaterThan(0)
    }
    expect(seats.filter((s) => s.uncontested).map((s) => s.name)).toEqual(['Surat'])
  })

  it('covers every general election since 1951 with BJP at 240 in 2024', () => {
    expect(national).toHaveLength(18)
    const y24 = national.find((e) => e.year === 2024)!
    expect(y24.parties.find((p) => p.code === 'BJP')?.seats).toBe(240)
    expect(y24.parties.find((p) => p.code === 'INC')?.seats).toBe(99)
  })

  it('records people with chronologically ordered contests', () => {
    expect(people.length).toBeGreaterThan(3000)
    for (const p of people) {
      const ys = p.contests.map((c) => c.y)
      expect([...ys].sort((a, b) => a - b), p.name).toEqual(ys)
    }
  })
})
