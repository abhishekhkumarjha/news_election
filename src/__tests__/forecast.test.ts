import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { ForecastCalibration, Seat } from '../lib/data'
import { baseVote, pollSignal, prepare, runForecast, sentimentSignal } from '../lib/forecast'

const load = <T,>(name: string): T => JSON.parse(readFileSync(new URL(`../../public/data/${name}.json`, import.meta.url), 'utf8'))
const seats = load<Seat[]>('seats-2024')
const calib = load<ForecastCalibration>('forecast')
const prepared = prepare(seats)
const zero = { national: 0, state: 0, seat: 0, other: 0 }

describe('forecast model', () => {
  it('reproduces the 2024 result exactly with no swing and no uncertainty', () => {
    const r = runForecast(prepared, { leadSwing: 0, otherSwing: 0, sigma: zero, sims: 5 })
    expect(r.median).toEqual({ NDA: 293, INDIA: 234, Other: 16 })
    expect(r.pMajority.NDA).toBe(1)
  })

  it('moves seats in the direction of the swing', () => {
    const toIndia = runForecast(prepared, { leadSwing: -6, otherSwing: 0, sigma: zero, sims: 1 })
    const toNda = runForecast(prepared, { leadSwing: 6, otherSwing: 0, sigma: zero, sims: 1 })
    expect(toIndia.median.NDA).toBeLessThan(293)
    expect(toNda.median.NDA).toBeGreaterThan(293)
    expect(toIndia.median.NDA + toIndia.median.INDIA + toIndia.median.Other).toBe(543)
  })

  it('is deterministic for a seed and widens with measured uncertainty', () => {
    const sc = { leadSwing: 0, otherSwing: 0, sigma: calib.sigma, sims: 800, seed: 7 }
    const a = runForecast(prepared, sc)
    expect(runForecast(prepared, sc).median).toEqual(a.median)
    expect(a.high.NDA - a.low.NDA).toBeGreaterThan(20)
    const sum = a.seats.reduce((acc, s) => acc + s.p.NDA, 0)
    expect(Math.abs(sum - Object.values(a.states).reduce((acc, s) => acc + s.NDA, 0))).toBeLessThan(1e-6)
  })

  it('applies a state-specific swing only to that state', () => {
    const r = runForecast(prepared, { leadSwing: 0, otherSwing: 0, sigma: zero, sims: 1, stateSwing: { 'Uttar Pradesh': 10 } })
    expect(r.states['Uttar Pradesh'].NDA).toBeGreaterThan(36)
    expect(r.states['Kerala'].INDIA).toBe(19) // UDF 18 + CPI(M) 1, unchanged
  })

  it('derives signals arithmetically', () => {
    const base = baseVote(seats)
    expect(base.NDA + base.INDIA + base.Other).toBeCloseTo(100, 5)
    const p = pollSignal([{ NDA: 40, INDIA: 40, Other: 20, n: 1000 }], base)
    expect(p.leadSwing).toBeCloseTo(-(base.NDA - base.INDIA), 6)
    const s = sentimentSignal([...Array(150).fill({ net: { BJP: 0, INC: 0 } }), ...Array(30).fill({ net: { BJP: 4, INC: 1 } })])
    expect(s.change).toBeCloseTo(3, 6)
  })

  it('has calibration and back-test from three election pairs', () => {
    expect(calib.backtest).toHaveLength(3)
    for (const b of calib.backtest) expect(b.stateSwing).toBeGreaterThanOrEqual(b.persistence)
  })
})
