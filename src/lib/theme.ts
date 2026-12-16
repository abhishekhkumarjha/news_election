/**
 * Chart colour roles. Party hues follow Indian broadcast convention where possible
 * and were validated as an ordered categorical set on the #0D1B2A surface
 * (adjacent CVD ΔE ≥ 10, normal-vision ΔE ≥ 20). Order matters for stacks — keep it.
 */
export const C = {
  bg: '#071426',
  surface: '#0D1B2A',
  raised: '#102236',
  line: 'rgba(155,170,189,0.12)',
  lineStrong: 'rgba(155,170,189,0.22)',
  fg: '#F5F7FA',
  muted: '#9BAABD',
  subtle: '#6B7D93',
  signal: '#00C2FF',
  royal: '#4169E1',
  ok: '#22C55E',
  warn: '#F59E0B',
  bad: '#EF4444',
}

export const PARTY_ORDER = ['BJP', 'INC', 'SP', 'AITC', 'DMK', 'TDP', 'Others'] as const

export const PARTY_COLOR: Record<string, string> = {
  BJP: '#e76624',
  INC: '#338ced',
  SP: '#e24d8b',
  AITC: '#0aac23',
  DMK: '#9887ef',
  TDP: '#d28e05',
  Others: '#56667c',
}

export const ALLIANCE_COLOR: Record<string, string> = {
  NDA: '#e76624',
  INDIA: '#338ced',
  Other: '#56667c',
}

export function partyColor(p: string) {
  return PARTY_COLOR[p] ?? PARTY_COLOR.Others
}

/** Diverging sentiment: blue (positive) ↔ grey ↔ red (negative). Not status colours. */
export const SENTIMENT = {
  positive: '#338ced',
  neutral: '#3a4b61',
  negative: '#eb6263',
}

/** Sequential single-hue ramp (navy → cyan) for choropleths and heat cells. */
export const SEQ = ['#0f2740', '#0c3a5c', '#0a4f7a', '#066799', '#0281b8', '#00a0d8', '#00c2ff']

export function seqColor(t: number) {
  const v = Math.max(0, Math.min(1, t))
  const i = Math.min(SEQ.length - 1, Math.floor(v * SEQ.length))
  return SEQ[i]
}
