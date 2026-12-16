/**
 * DEMONSTRATION DATA.
 * Everything in this file is synthetic, generated from a fixed seed so it is stable
 * between reloads. It exists to show how the platform behaves once connected to live
 * feeds. Every panel that reads from here renders a visible "Demo data" label.
 * Outlet names, candidates and claims are fictional.
 */
import { STATES } from './elections'

// ── Seeded PRNG (mulberry32) ───────────────────────────────────
function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

const DAY = 86_400_000
const today = new Date()
today.setHours(0, 0, 0, 0)
export const DEMO_END = today.getTime()

export function dayLabel(ts: number) {
  return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

// ── Sentiment ──────────────────────────────────────────────────
export const SENTIMENT_PARTIES = ['BJP', 'INC', 'SP', 'AITC'] as const
export type SentimentParty = (typeof SENTIMENT_PARTIES)[number]

export interface SentimentDay {
  ts: number
  label: string
  positive: number
  neutral: number
  negative: number
  net: Record<SentimentParty, number>
}

export const SENTIMENT_DAYS: SentimentDay[] = (() => {
  const r = rng(11)
  const base: Record<SentimentParty, number> = { BJP: 8, INC: 2, SP: -3, AITC: 1 }
  const out: SentimentDay[] = []
  for (let i = 179; i >= 0; i--) {
    const ts = DEMO_END - i * DAY
    const wave = Math.sin(i / 11) * 6
    const net = {} as Record<SentimentParty, number>
    for (const p of SENTIMENT_PARTIES) {
      base[p] = clamp(base[p] + (r() - 0.5) * 3.2, -30, 30)
      net[p] = Math.round((base[p] + wave * (p === 'BJP' ? 1 : -0.6)) * 10) / 10
    }
    const vol = 22000 + Math.sin(i / 6) * 6000 + r() * 9000 + (i < 20 ? 8000 : 0)
    const pos = 0.31 + Math.sin(i / 17) * 0.05 + r() * 0.03
    const neg = 0.27 + Math.cos(i / 13) * 0.05 + r() * 0.03
    out.push({
      ts,
      label: dayLabel(ts),
      positive: Math.round(vol * pos),
      negative: Math.round(vol * neg),
      neutral: Math.round(vol * (1 - pos - neg)),
      net,
    })
  }
  return out
})()

export const LANGUAGES = [
  { lang: 'Hindi', share: 38.4, pos: 33, neg: 29 },
  { lang: 'English', share: 21.7, pos: 29, neg: 34 },
  { lang: 'Bengali', share: 7.9, pos: 31, neg: 30 },
  { lang: 'Tamil', share: 6.8, pos: 35, neg: 27 },
  { lang: 'Telugu', share: 6.1, pos: 34, neg: 28 },
  { lang: 'Marathi', share: 5.6, pos: 30, neg: 31 },
  { lang: 'Kannada', share: 4.2, pos: 32, neg: 29 },
  { lang: 'Malayalam', share: 3.9, pos: 28, neg: 33 },
  { lang: 'Other', share: 5.4, pos: 31, neg: 30 },
]

// ── Topics ─────────────────────────────────────────────────────
export interface Topic {
  id: string
  name: string
  cluster: 'Economy' | 'Governance' | 'Agriculture' | 'Social' | 'Infrastructure' | 'Security'
  volume: number
  change: number // % change vs previous period
  sentiment: number // −1…1
  emerging?: boolean
}

export const TOPICS: Topic[] = [
  { id: 'jobs', name: 'Youth employment', cluster: 'Economy', volume: 48210, change: 18.4, sentiment: -0.32 },
  { id: 'prices', name: 'Food price inflation', cluster: 'Economy', volume: 41880, change: 9.1, sentiment: -0.41 },
  { id: 'msp', name: 'Crop support prices', cluster: 'Agriculture', volume: 29340, change: 24.7, sentiment: -0.18 },
  { id: 'water', name: 'Urban water supply', cluster: 'Infrastructure', volume: 22760, change: 41.2, sentiment: -0.47, emerging: true },
  { id: 'rail', name: 'Rail & metro expansion', cluster: 'Infrastructure', volume: 21420, change: 4.3, sentiment: 0.28 },
  { id: 'delim', name: 'Delimitation debate', cluster: 'Governance', volume: 19980, change: 63.5, sentiment: -0.09, emerging: true },
  { id: 'health', name: 'Public health insurance', cluster: 'Social', volume: 17650, change: -3.2, sentiment: 0.21 },
  { id: 'edu', name: 'Exam integrity', cluster: 'Social', volume: 16900, change: 12.8, sentiment: -0.52 },
  { id: 'border', name: 'Border infrastructure', cluster: 'Security', volume: 12310, change: -8.6, sentiment: 0.12 },
  { id: 'monsoon', name: 'Monsoon & crop loss', cluster: 'Agriculture', volume: 11870, change: 35.1, sentiment: -0.36, emerging: true },
  { id: 'women', name: "Women's reservation", cluster: 'Governance', volume: 10240, change: 6.4, sentiment: 0.33 },
  { id: 'power', name: 'Electricity tariffs', cluster: 'Infrastructure', volume: 9120, change: 15.9, sentiment: -0.27 },
]

export const TOPIC_CLUSTER_COLOR: Record<Topic['cluster'], string> = {
  Economy: '#e76624',
  Governance: '#338ced',
  Agriculture: '#0aac23',
  Social: '#e24d8b',
  Infrastructure: '#9887ef',
  Security: '#d28e05',
}

/** Weekly volume for the five largest topics (stacked stream). */
export const TOPIC_WEEKS = (() => {
  const r = rng(23)
  const ids = ['jobs', 'prices', 'msp', 'water', 'delim'] as const
  const rows: Record<string, number | string>[] = []
  for (let w = 25; w >= 0; w--) {
    const ts = DEMO_END - w * 7 * DAY
    const row: Record<string, number | string> = { label: dayLabel(ts) }
    ids.forEach((id, k) => {
      const trend = id === 'delim' ? Math.max(0, 14 - w) * 520 : id === 'water' ? Math.max(0, 18 - w) * 260 : 0
      row[id] = Math.round(2400 + k * 300 + Math.sin((w + k * 3) / 3.2) * 900 + r() * 700 + trend)
    })
    rows.push(row)
  }
  return rows
})()

/** Topic × state attention matrix (share of state's political coverage, %). */
export const TOPIC_STATE_MATRIX = (() => {
  const r = rng(37)
  const states = ['UP', 'MH', 'WB', 'BR', 'TN', 'KA', 'GJ', 'RJ', 'KL', 'TG', 'PB', 'DL']
  const topics = TOPICS.slice(0, 8)
  const cells: [number, number, number][] = []
  topics.forEach((_, ti) =>
    states.forEach((_, si) => cells.push([si, ti, Math.round((4 + r() * 18 + (ti === 0 ? 6 : 0)) * 10) / 10])),
  )
  return { states, topics: topics.map((t) => t.name), cells }
})()

// ── Issue intelligence network ─────────────────────────────────
export interface NetNode { id: string; name: string; kind: 'party' | 'issue' | 'state' | 'person'; weight: number }
export interface NetLink { source: string; target: string; value: number }

export const NETWORK: { nodes: NetNode[]; links: NetLink[] } = (() => {
  const nodes: NetNode[] = [
    { id: 'p:BJP', name: 'BJP', kind: 'party', weight: 10 },
    { id: 'p:INC', name: 'INC', kind: 'party', weight: 8 },
    { id: 'p:SP', name: 'SP', kind: 'party', weight: 5 },
    { id: 'p:AITC', name: 'AITC', kind: 'party', weight: 5 },
    { id: 'p:DMK', name: 'DMK', kind: 'party', weight: 4 },
    ...TOPICS.slice(0, 9).map((t) => ({ id: `i:${t.id}`, name: t.name, kind: 'issue' as const, weight: t.volume / 6000 })),
    ...['UP', 'MH', 'WB', 'TN', 'BR', 'KA', 'PB'].map((c) => ({
      id: `s:${c}`,
      name: STATES.find((s) => s.code === c)!.name,
      kind: 'state' as const,
      weight: 4,
    })),
    { id: 'c:A', name: 'Candidate A. Verma', kind: 'person', weight: 3 },
    { id: 'c:B', name: 'Candidate R. Iyer', kind: 'person', weight: 3 },
    { id: 'c:C', name: 'Candidate S. Das', kind: 'person', weight: 3 },
  ]
  const L = (s: string, t: string, v: number): NetLink => ({ source: s, target: t, value: v })
  const links: NetLink[] = [
    L('p:BJP', 'i:rail', 8), L('p:BJP', 'i:border', 6), L('p:BJP', 'i:women', 5), L('p:BJP', 'i:jobs', 4),
    L('p:INC', 'i:jobs', 9), L('p:INC', 'i:prices', 8), L('p:INC', 'i:edu', 6), L('p:INC', 'i:msp', 5),
    L('p:SP', 'i:jobs', 6), L('p:SP', 'i:msp', 5), L('p:AITC', 'i:prices', 5), L('p:AITC', 'i:delim', 4),
    L('p:DMK', 'i:delim', 9), L('p:DMK', 'i:edu', 5),
    L('i:jobs', 's:UP', 7), L('i:jobs', 's:BR', 6), L('i:msp', 's:PB', 8), L('i:msp', 's:MH', 4),
    L('i:water', 's:KA', 8), L('i:water', 's:TN', 5), L('i:delim', 's:TN', 9), L('i:prices', 's:WB', 5),
    L('i:rail', 's:MH', 5), L('i:health', 's:KA', 3), L('i:edu', 's:BR', 4), L('i:prices', 's:UP', 4),
    L('c:A', 's:UP', 4), L('c:A', 'p:BJP', 5), L('c:B', 's:TN', 4), L('c:B', 'p:DMK', 5),
    L('c:C', 's:WB', 4), L('c:C', 'p:AITC', 5), L('c:A', 'i:jobs', 3), L('c:B', 'i:delim', 4),
  ]
  return { nodes, links }
})()

// ── State-level news activity (demo signal for the map) ─────────
export const STATE_ACTIVITY: Record<string, { mentions: number; change: number }> = (() => {
  const r = rng(51)
  const out: Record<string, { mentions: number; change: number }> = {}
  for (const s of STATES) {
    const base = Math.sqrt(s.seats) * 820 + r() * 1400
    out[s.name] = { mentions: Math.round(base), change: Math.round((r() - 0.35) * 600) / 10 }
  }
  return out
})()

// ── News ───────────────────────────────────────────────────────
export const OUTLETS = [
  { id: 'wire', name: 'Meridian Wire', mono: 'MW', tone: '#338ced' },
  { id: 'plains', name: 'Plains Daily', mono: 'PD', tone: '#e76624' },
  { id: 'coast', name: 'Coastal Ledger', mono: 'CL', tone: '#0aac23' },
  { id: 'capital', name: 'Capital Bureau', mono: 'CB', tone: '#9887ef' },
  { id: 'east', name: 'Eastern Courier', mono: 'EC', tone: '#d28e05' },
  { id: 'tv', name: 'Channel Nine Desk', mono: 'C9', tone: '#e24d8b' },
] as const

export interface NewsItem {
  id: string
  outlet: (typeof OUTLETS)[number]['id']
  minutesAgo: number
  category: 'Elections' | 'Policy' | 'Parliament' | 'Economy' | 'States' | 'Fact-check'
  headline: string
  summary: string
  state?: string
  sentiment: number
  reach: number
}

export const NEWS: NewsItem[] = [
  { id: 'n1', outlet: 'wire', minutesAgo: 4, category: 'Parliament', state: 'Delhi', sentiment: -0.1, reach: 182000,
    headline: 'Opposition seeks short-duration debate on crop insurance settlement delays',
    summary: 'Notice filed in the Lower House cites delayed claim settlements across four states. Coverage concentrated in Hindi-language outlets; tone mostly procedural.' },
  { id: 'n2', outlet: 'coast', minutesAgo: 17, category: 'States', state: 'Tamil Nadu', sentiment: -0.35, reach: 96000,
    headline: 'Southern states convene on seat-allocation formula ahead of census data release',
    summary: 'Ministers from three states agree a joint position paper. Topic volume on delimitation up 63% week-on-week, highest in Tamil and Malayalam media.' },
  { id: 'n3', outlet: 'plains', minutesAgo: 33, category: 'Economy', state: 'Uttar Pradesh', sentiment: -0.42, reach: 141000,
    headline: 'Vegetable prices push household budgets in tier-2 cities, traders say',
    summary: 'Ground reports from six district markets. Inflation remains the second-largest issue cluster; sentiment negative but stable over 14 days.' },
  { id: 'n4', outlet: 'capital', minutesAgo: 52, category: 'Policy', sentiment: 0.24, reach: 77000,
    headline: 'Cabinet clears expansion of urban metro corridors in five cities',
    summary: 'Announcement drove a short spike in positive infrastructure mentions. Regional outlets in Maharashtra and Karnataka carried most follow-ups.' },
  { id: 'n5', outlet: 'tv', minutesAgo: 68, category: 'Fact-check', sentiment: -0.6, reach: 233000,
    headline: 'Old polling-booth video recirculated with new captions, desk confirms',
    summary: 'Clip traced to an earlier election cycle. Flagged by the misinformation monitor after 3,400 shares in 40 minutes across two platforms.' },
  { id: 'n6', outlet: 'east', minutesAgo: 95, category: 'Elections', state: 'West Bengal', sentiment: 0.05, reach: 64000,
    headline: 'Municipal bypoll schedule announced; campaign window of 18 days',
    summary: 'Low national pickup so far. Local coverage focuses on candidate lists and booth-level security arrangements.' },
  { id: 'n7', outlet: 'wire', minutesAgo: 128, category: 'Economy', sentiment: 0.12, reach: 58000,
    headline: 'Quarterly employment survey shows marginal rise in urban hiring',
    summary: 'Mixed reception: business outlets lead with growth figures, regional outlets with youth unemployment rate. Useful framing contrast for prime-time.' },
  { id: 'n8', outlet: 'plains', minutesAgo: 171, category: 'States', state: 'Bihar', sentiment: -0.22, reach: 88000,
    headline: 'Flood relief disbursement: district officials report 70% coverage',
    summary: 'Coverage rising in Bhojpuri and Maithili social channels. Monsoon & crop loss is an emerging topic in the region.' },
]

export const EVENT_TIMELINE = (() => {
  const r = rng(71)
  const kinds = ['Parliament', 'Campaign', 'Policy', 'Court', 'Protest'] as const
  const titles: Record<(typeof kinds)[number], string[]> = {
    Parliament: ['Winter session opens', 'Question hour disruption', 'Bill referred to committee'],
    Campaign: ['Rally season begins', 'Manifesto release', 'Seat-sharing talks'],
    Policy: ['Fuel price revision', 'Scheme expansion', 'MSP announcement'],
    Court: ['Hearing on electoral bonds data', 'Order on hate-speech guidelines'],
    Protest: ['Farmer union march', 'Student protest on exam leak'],
  }
  return Array.from({ length: 16 }, (_, i) => {
    const k = kinds[Math.floor(r() * kinds.length)]
    const list = titles[k]
    const ts = DEMO_END - Math.round((89 - i * 5.6 - r() * 2) * DAY)
    return { id: `e${i}`, ts, label: dayLabel(ts), kind: k, title: list[Math.floor(r() * list.length)], volume: Math.round(800 + r() * 5200) }
  })
})()

export const SOURCE_COMPARISON = OUTLETS.map((o, i) => {
  const r = rng(90 + i)
  return {
    outlet: o.name,
    stories: Math.round(140 + r() * 260),
    tone: Math.round((r() - 0.5) * 60) / 100,
    exclusives: Math.round(r() * 18),
  }
})

// ── Surveys ────────────────────────────────────────────────────
export interface SurveyWave {
  wave: string
  fieldwork: string
  n: number
  NDA: number
  INDIA: number
  Other: number
  moe: number
}
export const SURVEY_WAVES: SurveyWave[] = [
  { wave: 'W1', fieldwork: 'Jan', n: 8420, NDA: 42.1, INDIA: 38.6, Other: 19.3, moe: 1.1 },
  { wave: 'W2', fieldwork: 'Mar', n: 9105, NDA: 41.4, INDIA: 39.2, Other: 19.4, moe: 1.0 },
  { wave: 'W3', fieldwork: 'May', n: 7880, NDA: 40.6, INDIA: 40.1, Other: 19.3, moe: 1.1 },
  { wave: 'W4', fieldwork: 'Jul', n: 10250, NDA: 41.9, INDIA: 39.4, Other: 18.7, moe: 1.0 },
  { wave: 'W5', fieldwork: 'Sep', n: 9640, NDA: 42.8, INDIA: 38.7, Other: 18.5, moe: 1.0 },
  { wave: 'W6', fieldwork: 'Nov', n: 11320, NDA: 41.2, INDIA: 40.3, Other: 18.5, moe: 0.9 },
]

export const SAMPLE_DISTRIBUTION = {
  age: [
    { band: '18–25', sample: 19.8, census: 21.4 },
    { band: '26–35', sample: 24.6, census: 23.9 },
    { band: '36–45', sample: 21.2, census: 20.1 },
    { band: '46–60', sample: 21.9, census: 21.3 },
    { band: '60+', sample: 12.5, census: 13.3 },
  ],
  gender: [
    { label: 'Women', value: 47.6 },
    { label: 'Men', value: 52.1 },
    { label: 'Other / declined', value: 0.3 },
  ],
  locality: [
    { label: 'Rural', value: 64.2 },
    { label: 'Urban', value: 35.8 },
  ],
  mode: [
    { label: 'Face-to-face', value: 58 },
    { label: 'CATI phone', value: 31 },
    { label: 'Online panel', value: 11 },
  ],
}

export const ISSUE_PRIORITY = [
  { issue: 'Jobs & unemployment', share: 27.4 },
  { issue: 'Prices & inflation', share: 22.1 },
  { issue: 'Farm income', share: 12.8 },
  { issue: 'Healthcare', share: 9.6 },
  { issue: 'Education', share: 8.3 },
  { issue: 'Corruption', share: 7.2 },
  { issue: 'Other', share: 12.6 },
]

// ── Misinformation ─────────────────────────────────────────────
export interface Claim {
  id: string
  claim: string
  verdict: 'False' | 'Misleading' | 'Unverified' | 'Accurate'
  platform: 'WhatsApp' | 'X' | 'YouTube' | 'Facebook' | 'Instagram'
  shares: number
  velocity: number // shares per hour
  firstSeenHrs: number
  lang: string
}
export const CLAIMS: Claim[] = [
  { id: 'c1', claim: 'Video shows ballot units being swapped at a counting centre', verdict: 'False', platform: 'WhatsApp', shares: 41200, velocity: 3400, firstSeenHrs: 6, lang: 'Hindi' },
  { id: 'c2', claim: 'New ration card rule removes 2 crore beneficiaries', verdict: 'Misleading', platform: 'Facebook', shares: 18600, velocity: 620, firstSeenHrs: 30, lang: 'Hindi' },
  { id: 'c3', claim: 'State to scrap free bus travel for women from next month', verdict: 'Unverified', platform: 'X', shares: 9400, velocity: 880, firstSeenHrs: 11, lang: 'Kannada' },
  { id: 'c4', claim: 'Chart claims unemployment fell to 2% last quarter', verdict: 'Misleading', platform: 'Instagram', shares: 7300, velocity: 210, firstSeenHrs: 52, lang: 'English' },
  { id: 'c5', claim: 'Photo of crowd at rally is from a 2019 event', verdict: 'Accurate', platform: 'X', shares: 5200, velocity: 140, firstSeenHrs: 44, lang: 'English' },
  { id: 'c6', claim: 'Audio clip of minister announcing exam cancellation', verdict: 'False', platform: 'YouTube', shares: 12800, velocity: 1150, firstSeenHrs: 9, lang: 'Bengali' },
]

export const MISINFO_HOURLY = (() => {
  const r = rng(77)
  return Array.from({ length: 48 }, (_, h) => ({
    h: `${String((h % 24)).padStart(2, '0')}:00`,
    flagged: Math.round(8 + Math.sin(h / 3.8) * 5 + r() * 9 + (h > 40 ? 14 : 0)),
    debunked: Math.round(4 + Math.sin(h / 4.4) * 3 + r() * 5),
  }))
})()

// ── Candidates (fictional profiles) ────────────────────────────
export interface Candidate {
  id: string
  name: string
  party: string
  constituency: string
  state: string
  mentions: number
  sentiment: number
  share: number // share-of-voice within constituency, %
  trend: number[]
  issues: string[]
}
export const CANDIDATES: Candidate[] = (() => {
  const r = rng(99)
  const base = [
    ['Anika Verma', 'BJP', 'Constituency 14', 'Uttar Pradesh', ['Youth employment', 'Rail & metro expansion']],
    ['Rohan Iyer', 'DMK', 'Constituency 7', 'Tamil Nadu', ['Delimitation debate', 'Exam integrity']],
    ['Sunita Das', 'AITC', 'Constituency 22', 'West Bengal', ['Food price inflation', 'Urban water supply']],
    ['Imran Qureshi', 'INC', 'Constituency 31', 'Maharashtra', ['Crop support prices', 'Youth employment']],
    ['Kavya Reddy', 'TDP', 'Constituency 3', 'Andhra Pradesh', ['Urban water supply', 'Public health insurance']],
    ['Harpreet Gill', 'INC', 'Constituency 9', 'Punjab', ['Crop support prices', 'Electricity tariffs']],
  ] as const
  return base.map(([name, party, constituency, state, issues], i) => ({
    id: `cand${i}`,
    name,
    party,
    constituency,
    state,
    issues: [...issues],
    mentions: Math.round(4000 + r() * 22000),
    sentiment: Math.round((r() - 0.4) * 80) / 100,
    share: Math.round(18 + r() * 34),
    trend: Array.from({ length: 30 }, (_, k) => Math.round(40 + Math.sin(k / 4 + i) * 12 + r() * 10 + k * (i % 2 ? 0.5 : -0.2))),
  }))
})()

// ── Notifications ──────────────────────────────────────────────
export const NOTIFICATIONS = [
  { id: 'a1', level: 'critical' as const, title: 'Viral claim velocity above threshold', body: 'Ballot-unit video: 3.4k shares/hr on WhatsApp', minutesAgo: 6 },
  { id: 'a2', level: 'warning' as const, title: 'Topic spike: Delimitation debate', body: '+63% week-on-week, concentrated in Tamil Nadu', minutesAgo: 41 },
  { id: 'a3', level: 'info' as const, title: 'Survey wave W6 processed', body: 'n = 11,320 · MoE ±0.9 pts', minutesAgo: 180 },
  { id: 'a4', level: 'info' as const, title: 'Weekly brief ready for review', body: 'Prime-time desk · 12 pages', minutesAgo: 420 },
]
