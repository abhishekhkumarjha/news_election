/**
 * REAL DATA — Lok Sabha general election results.
 * Compiled from Election Commission of India (ECI) published results.
 * State names match the boundary file in ./india-states.json.
 * Verify against results.eci.gov.in before any on-air use.
 */

export const ECI_SOURCE = 'Election Commission of India · Lok Sabha results (compiled)'

export type PartyCode =
  | 'BJP' | 'INC' | 'SP' | 'AITC' | 'DMK' | 'TDP' | 'JD(U)' | 'SS(UBT)' | 'NCP(SP)' | 'SHS'
  | 'LJP(RV)' | 'RJD' | 'CPI(M)' | 'IUML' | 'AAP' | 'JMM' | 'CPI(ML)L' | 'CPI' | 'VCK' | 'NC'
  | 'YSRCP' | 'JD(S)' | 'RLD' | 'JSP' | 'NCP' | 'AJSU' | 'AGP' | 'UPPL' | 'AD(S)' | 'HAM'
  | 'SKM' | 'KC' | 'RSP' | 'MDMK' | 'BAP' | 'RLP' | 'AIMIM' | 'SAD' | 'VPP' | 'ZPM'
  | 'ASP(KR)' | 'IND'

export type Alliance = 'NDA' | 'INDIA' | 'Other'

export const ALLIANCE_2024: Record<PartyCode, Alliance> = {
  BJP: 'NDA', TDP: 'NDA', 'JD(U)': 'NDA', SHS: 'NDA', 'LJP(RV)': 'NDA', 'JD(S)': 'NDA', RLD: 'NDA',
  JSP: 'NDA', NCP: 'NDA', AJSU: 'NDA', AGP: 'NDA', UPPL: 'NDA', 'AD(S)': 'NDA', HAM: 'NDA', SKM: 'NDA',
  INC: 'INDIA', SP: 'INDIA', AITC: 'INDIA', DMK: 'INDIA', 'SS(UBT)': 'INDIA', 'NCP(SP)': 'INDIA',
  RJD: 'INDIA', 'CPI(M)': 'INDIA', IUML: 'INDIA', AAP: 'INDIA', JMM: 'INDIA', 'CPI(ML)L': 'INDIA',
  CPI: 'INDIA', VCK: 'INDIA', NC: 'INDIA', KC: 'INDIA', RSP: 'INDIA', MDMK: 'INDIA', BAP: 'INDIA', RLP: 'INDIA',
  YSRCP: 'Other', AIMIM: 'Other', SAD: 'Other', VPP: 'Other', ZPM: 'Other', 'ASP(KR)': 'Other', IND: 'Other',
}

export interface StateResult {
  name: string
  code: string
  region: 'North' | 'South' | 'East' | 'West' | 'Central' | 'North-East'
  seats: number
  /** 2024 seats won, by party */
  r2024: Partial<Record<PartyCode, number>>
}

export const STATES: StateResult[] = [
  { name: 'Uttar Pradesh', code: 'UP', region: 'North', seats: 80, r2024: { SP: 37, BJP: 33, INC: 6, RLD: 2, 'AD(S)': 1, 'ASP(KR)': 1 } },
  { name: 'Maharashtra', code: 'MH', region: 'West', seats: 48, r2024: { INC: 13, BJP: 9, 'SS(UBT)': 9, 'NCP(SP)': 8, SHS: 7, NCP: 1, IND: 1 } },
  { name: 'West Bengal', code: 'WB', region: 'East', seats: 42, r2024: { AITC: 29, BJP: 12, INC: 1 } },
  { name: 'Bihar', code: 'BR', region: 'East', seats: 40, r2024: { BJP: 12, 'JD(U)': 12, 'LJP(RV)': 5, RJD: 4, INC: 3, 'CPI(ML)L': 2, HAM: 1, IND: 1 } },
  { name: 'Tamil Nadu', code: 'TN', region: 'South', seats: 39, r2024: { DMK: 22, INC: 9, VCK: 2, CPI: 2, 'CPI(M)': 2, MDMK: 1, IUML: 1 } },
  { name: 'Madhya Pradesh', code: 'MP', region: 'Central', seats: 29, r2024: { BJP: 29 } },
  { name: 'Karnataka', code: 'KA', region: 'South', seats: 28, r2024: { BJP: 17, INC: 9, 'JD(S)': 2 } },
  { name: 'Gujarat', code: 'GJ', region: 'West', seats: 26, r2024: { BJP: 25, INC: 1 } },
  { name: 'Andhra Pradesh', code: 'AP', region: 'South', seats: 25, r2024: { TDP: 16, YSRCP: 4, BJP: 3, JSP: 2 } },
  { name: 'Rajasthan', code: 'RJ', region: 'North', seats: 25, r2024: { BJP: 14, INC: 8, 'CPI(M)': 1, RLP: 1, BAP: 1 } },
  { name: 'Odisha', code: 'OD', region: 'East', seats: 21, r2024: { BJP: 20, INC: 1 } },
  { name: 'Kerala', code: 'KL', region: 'South', seats: 20, r2024: { INC: 14, IUML: 2, 'CPI(M)': 1, BJP: 1, KC: 1, RSP: 1 } },
  { name: 'Telangana', code: 'TG', region: 'South', seats: 17, r2024: { BJP: 8, INC: 8, AIMIM: 1 } },
  { name: 'Assam', code: 'AS', region: 'North-East', seats: 14, r2024: { BJP: 9, INC: 3, UPPL: 1, AGP: 1 } },
  { name: 'Jharkhand', code: 'JH', region: 'East', seats: 14, r2024: { BJP: 8, JMM: 3, INC: 2, AJSU: 1 } },
  { name: 'Punjab', code: 'PB', region: 'North', seats: 13, r2024: { INC: 7, AAP: 3, SAD: 1, IND: 2 } },
  { name: 'Chhattisgarh', code: 'CG', region: 'Central', seats: 11, r2024: { BJP: 10, INC: 1 } },
  { name: 'Haryana', code: 'HR', region: 'North', seats: 10, r2024: { BJP: 5, INC: 5 } },
  { name: 'Delhi', code: 'DL', region: 'North', seats: 7, r2024: { BJP: 7 } },
  { name: 'Jammu and Kashmir', code: 'JK', region: 'North', seats: 5, r2024: { NC: 2, BJP: 2, IND: 1 } },
  { name: 'Uttarakhand', code: 'UK', region: 'North', seats: 5, r2024: { BJP: 5 } },
  { name: 'Himachal Pradesh', code: 'HP', region: 'North', seats: 4, r2024: { BJP: 4 } },
  { name: 'Arunachal Pradesh', code: 'AR', region: 'North-East', seats: 2, r2024: { BJP: 2 } },
  { name: 'Goa', code: 'GA', region: 'West', seats: 2, r2024: { BJP: 1, INC: 1 } },
  { name: 'Manipur', code: 'MN', region: 'North-East', seats: 2, r2024: { INC: 2 } },
  { name: 'Meghalaya', code: 'ML', region: 'North-East', seats: 2, r2024: { VPP: 1, INC: 1 } },
  { name: 'Tripura', code: 'TR', region: 'North-East', seats: 2, r2024: { BJP: 2 } },
  { name: 'Mizoram', code: 'MZ', region: 'North-East', seats: 1, r2024: { ZPM: 1 } },
  { name: 'Nagaland', code: 'NL', region: 'North-East', seats: 1, r2024: { INC: 1 } },
  { name: 'Sikkim', code: 'SK', region: 'North-East', seats: 1, r2024: { SKM: 1 } },
  { name: 'Andaman and Nicobar Islands', code: 'AN', region: 'East', seats: 1, r2024: { BJP: 1 } },
  { name: 'Chandigarh', code: 'CH', region: 'North', seats: 1, r2024: { INC: 1 } },
  { name: 'Dadra and Nagar Haveli and Daman and Diu', code: 'DD', region: 'West', seats: 2, r2024: { BJP: 1, IND: 1 } },
  { name: 'Ladakh', code: 'LA', region: 'North', seats: 1, r2024: { IND: 1 } },
  { name: 'Lakshadweep', code: 'LD', region: 'South', seats: 1, r2024: { INC: 1 } },
  { name: 'Puducherry', code: 'PY', region: 'South', seats: 1, r2024: { INC: 1 } },
]

export const STATE_BY_NAME = new Map(STATES.map((s) => [s.name, s]))
export const STATE_BY_CODE = new Map(STATES.map((s) => [s.code, s]))

/**
 * National-level history. Seats and vote share (%) of the two largest parties, plus turnout (%).
 * Seats and vote share match public/data/national.json (built from lok_sabha_dataset).
 * Turnout is the ECI-published national figure (electors are missing from the 2004/2014/2019/2024 source rows).
 */
export interface NationalYear {
  year: number
  turnout: number
  seats: { BJP: number; INC: number; Others: number }
  vote: { BJP: number; INC: number }
}

export const NATIONAL_HISTORY: NationalYear[] = [
  { year: 2004, turnout: 58.07, seats: { BJP: 138, INC: 145, Others: 260 }, vote: { BJP: 22.16, INC: 26.53 } },
  { year: 2009, turnout: 58.21, seats: { BJP: 116, INC: 206, Others: 221 }, vote: { BJP: 18.8, INC: 28.55 } },
  { year: 2014, turnout: 66.44, seats: { BJP: 282, INC: 44, Others: 217 }, vote: { BJP: 31.0, INC: 19.31 } }, // vote share computed from dataset; ECI-quoted 31.34 / 19.52
  { year: 2019, turnout: 67.4, seats: { BJP: 303, INC: 52, Others: 188 }, vote: { BJP: 37.36, INC: 19.49 } },
  { year: 2024, turnout: 65.79, seats: { BJP: 240, INC: 99, Others: 204 }, vote: { BJP: 36.56, INC: 21.19 } },
]

/** Largest parties by seats won, nationally. */
export const TOP_PARTIES_BY_YEAR: Record<number, { party: string; seats: number }[]> = {
  2014: [
    { party: 'BJP', seats: 282 }, { party: 'INC', seats: 44 }, { party: 'AIADMK', seats: 37 },
    { party: 'AITC', seats: 34 }, { party: 'BJD', seats: 20 }, { party: 'SHS', seats: 18 }, { party: 'TDP', seats: 16 },
  ],
  2019: [
    { party: 'BJP', seats: 303 }, { party: 'INC', seats: 52 }, { party: 'DMK', seats: 23 },
    { party: 'AITC', seats: 22 }, { party: 'YSRCP', seats: 22 }, { party: 'SHS', seats: 18 }, { party: 'JD(U)', seats: 16 },
  ],
  2024: [
    { party: 'BJP', seats: 240 }, { party: 'INC', seats: 99 }, { party: 'SP', seats: 37 },
    { party: 'AITC', seats: 29 }, { party: 'DMK', seats: 22 }, { party: 'TDP', seats: 16 }, { party: 'JD(U)', seats: 12 },
  ],
}

export const TOTAL_SEATS = 543
export const MAJORITY = 272

// ── Derived helpers ───────────────────────────────────────────

export function allianceSeats(s: StateResult) {
  const out: Record<Alliance, number> = { NDA: 0, INDIA: 0, Other: 0 }
  for (const [p, n] of Object.entries(s.r2024)) out[ALLIANCE_2024[p as PartyCode]] += n ?? 0
  return out
}

export function leadingParty(s: StateResult): { party: PartyCode; seats: number } {
  let best: { party: PartyCode; seats: number } = { party: 'IND', seats: -1 }
  for (const [p, n] of Object.entries(s.r2024)) if ((n ?? 0) > best.seats) best = { party: p as PartyCode, seats: n ?? 0 }
  return best
}

export function nationalTotals2024() {
  const parties: Partial<Record<PartyCode, number>> = {}
  const alliances: Record<Alliance, number> = { NDA: 0, INDIA: 0, Other: 0 }
  for (const s of STATES) {
    for (const [p, n] of Object.entries(s.r2024)) {
      parties[p as PartyCode] = (parties[p as PartyCode] ?? 0) + (n ?? 0)
      alliances[ALLIANCE_2024[p as PartyCode]] += n ?? 0
    }
  }
  return { parties, alliances }
}
