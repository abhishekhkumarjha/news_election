import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { answer, type Kb } from '../lib/assistant'

const load = <T,>(name: string): T => JSON.parse(readFileSync(new URL(`../../public/data/${name}.json`, import.meta.url), 'utf8'))
const kb: Kb = { seats: load('seats-2024'), people: load('people'), national: load('national') }
const ask = (q: string) => answer(q, kb)

describe('assistant answers from the dataset', () => {
  it('answers a 2024 constituency', () => {
    const a = ask('Who won Amethi in 2024?')
    expect(a.text).toContain('Kishori Lal')
    expect(a.text).toContain('INC')
    expect(a.sources).toEqual(['Dataset'])
  })

  it('reports the exact Varanasi margin', () => {
    expect(ask('Varanasi result').text).toContain('1,52,513') // Indian digit grouping
  })

  it('lists the five closest contests, closest first', () => {
    const lines = ask('What were the closest contests?').text.split('\n').filter((l) => /^\d\./.test(l))
    expect(lines).toHaveLength(5)
    expect(lines[0]).toContain('Mumbai North West')
    expect(lines[0]).toContain('48 votes')
  })

  it('answers a pre-2004 election', () => {
    const a = ask('What happened in 1977?')
    expect(a.text).toMatch(/BLD[^,]* 295/)
  })

  it('answers a person record', () => {
    const a = ask('Show the record of Adhir Ranjan Chowdhury')
    expect(a.text).toContain('Adhir Ranjan Chowdhury')
    expect(a.text).toContain('2024')
  })

  it('answers a state from the ECI table', () => {
    const a = ask('How did Uttar Pradesh vote in 2024?')
    expect(a.text).toContain('80 Lok Sabha seats')
    expect(a.sources).toEqual(['ECI'])
  })

  it('answers the majority question', () => {
    expect(ask('Did NDA cross the majority mark?').text).toContain('NDA won 293')
  })

  it('labels demo-backed answers as demo', () => {
    expect(ask('What issues are emerging?').sources).toEqual(['Demo'])
  })

  it('falls back helpfully, and says when data is still loading', () => {
    expect(ask('asdfgh').text).toMatch(/Try naming a seat/)
    expect(answer('asdfgh', null).text).toMatch(/still loading/)
  })
})

describe('assistant and forecasts', () => {
  it('points to the forecast module instead of predicting', () => {
    expect(ask('Who will win the 2029 election?').text).toMatch(/Election Forecast module/)
  })
})
