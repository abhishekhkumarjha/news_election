import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import {
  ArrowRight, ArrowUpRight, Bot, Check, Database, MapPinned, Menu, Radio, ScanSearch, TrendingUp, X,
} from 'lucide-react'
import { type FormEvent, type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Wordmark } from '../components/Brand'
import { Hemicycle } from '../components/Hemicycle'
import { IndiaMap } from '../components/IndiaMap'
import { Counter, cx, SourceTag } from '../components/ui'
import { NEWS, OUTLETS, SENTIMENT_DAYS, STATE_ACTIVITY } from '../data/demo'
import { allianceSeats, MAJORITY, nationalTotals2024, STATE_BY_NAME, TOTAL_SEATS } from '../data/elections'
import { ALLIANCE_COLOR, C, PARTY_COLOR, seqColor } from '../lib/theme'

const totals = nationalTotals2024()

export function Landing() {
  const [menu, setMenu] = useState(false)
  return (
    <div className="min-h-screen overflow-x-clip bg-ink-900 text-fg">
      {/* ── Navigation ─────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b hairline bg-ink-900/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-8 px-5 lg:px-8">
          <Link to="/" aria-label="PolitIQ Media home"><Wordmark /></Link>
          <nav aria-label="Main" className="hidden gap-7 text-[13px] text-fg-muted md:flex">
            <a href="#platform" className="transition-colors hover:text-fg">Platform</a>
            <a href="#record" className="transition-colors hover:text-fg">Data</a>
            <a href="#integrity" className="transition-colors hover:text-fg">Methodology</a>
            <a href="#demo" className="transition-colors hover:text-fg">Newsrooms</a>
          </nav>
          <div className="ml-auto hidden items-center gap-2 md:flex">
            <Link to="/signin" className="rounded-sm px-3 py-2 text-[13px] text-fg-muted transition-colors hover:text-fg">Sign in</Link>
            <a href="#demo" className="rounded-sm border border-white/15 px-3.5 py-2 text-[13px] font-medium transition-colors hover:border-white/30 hover:bg-white/5">Request a demo</a>
          </div>
          <button className="ml-auto rounded-sm p-2 text-fg-muted md:hidden" onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>
            {menu ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
        <AnimatePresence>
          {menu && (
            <motion.nav initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="border-t hairline px-5 py-3 md:hidden">
              {[['#platform', 'Platform'], ['#record', 'Data'], ['#integrity', 'Methodology'], ['#demo', 'Request a demo']].map(([h, l]) => (
                <a key={h} href={h} onClick={() => setMenu(false)} className="block py-2 text-[14px] text-fg-muted">{l}</a>
              ))}
              <Link to="/signin" className="block py-2 text-[14px] text-signal">Sign in</Link>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <Hero />
      <Ticker />
      <Record />
      <Platform />
      <Integrity />
      <Demo />

      <footer className="border-t hairline">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-4 px-5 py-10 text-[12px] text-fg-subtle md:flex-row md:items-center md:justify-between lg:px-8">
          <Wordmark />
          <p>Election results: Election Commission of India. Items marked “Demo data” are synthetic.</p>
          <p>© {new Date().getFullYear()} PolitIQ Media</p>
        </div>
      </footer>
    </div>
  )
}

// ── Hero ───────────────────────────────────────────────────────
function Hero() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const lift = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -60])

  return (
    <section ref={ref} className="relative">
      <div className="grid-field pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_80%_70%_at_70%_40%,black,transparent)]" aria-hidden />
      <div className="relative mx-auto grid max-w-[1320px] gap-12 px-5 pt-14 pb-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10 lg:px-8 lg:pt-20 lg:pb-24">
        <div className="flex flex-col justify-center">
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
            className="eyebrow mb-5 inline-flex items-center gap-2 text-signal">
            <span className="size-1.5 rounded-full bg-signal" aria-hidden /> Political intelligence platform
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-[clamp(2.5rem,5.4vw,4.4rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance"
          >
            Understand politics beyond the headlines.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-[32rem] text-[17px] leading-relaxed text-fg-muted"
          >
            AI-powered political intelligence, election analytics and public opinion insights for modern newsrooms.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.25 }}
            className="mt-9 flex flex-wrap gap-3">
            <Link to="/signin" className="group inline-flex h-11 items-center gap-2 rounded-sm bg-signal px-5 text-[14px] font-semibold text-ink-900 transition-[filter] hover:brightness-110">
              Explore Platform <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a href="#demo" className="inline-flex h-11 items-center gap-2 rounded-sm border border-white/15 px-5 text-[14px] font-medium transition-colors hover:border-white/30 hover:bg-white/5">
              Request a Demo
            </a>
          </motion.div>
          <motion.dl initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}
            className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t hairline pt-5">
            {[['543', 'constituencies'], ['36', 'states & UTs'], ['20 yrs', 'of results']].map(([v, l]) => (
              <div key={l}>
                <dt className="sr-only">{l}</dt>
                <dd className="num text-[20px] font-semibold text-fg">{v}</dd>
                <dd className="mt-0.5 text-[12px] text-fg-subtle">{l}</dd>
              </div>
            ))}
          </motion.dl>
        </div>

        <motion.div style={{ y: lift }} className="relative">
          <HeroConsole />
        </motion.div>
      </div>
    </section>
  )
}

const ARCS: [string, string][] = [
  ['Delhi', 'Uttar Pradesh'],
  ['Delhi', 'Maharashtra'],
  ['Delhi', 'West Bengal'],
  ['Delhi', 'Tamil Nadu'],
  ['Maharashtra', 'Karnataka'],
]

function HeroConsole() {
  const [hoverState, setHoverState] = useState<string | null>('Uttar Pradesh')
  const max = Math.max(...Object.values(STATE_ACTIVITY).map((a) => a.mentions))
  const sel = hoverState ? STATE_BY_NAME.get(hoverState) : null
  const trend = SENTIMENT_DAYS.slice(-40)
  const path = useMemo(() => {
    const vals = trend.map((d) => d.net.BJP - d.net.INC)
    const lo = Math.min(...vals)
    const hi = Math.max(...vals)
    return vals.map((v, i) => `${i ? 'L' : 'M'}${(i / (vals.length - 1)) * 200},${54 - ((v - lo) / (hi - lo || 1)) * 46}`).join('')
  }, [trend])

  return (
    <div className="relative">
      {/* Console frame */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden rounded-md border border-white/10 bg-ink-850 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.8)]"
      >
        <div className="flex items-center gap-3 border-b hairline px-4 py-2.5">
          <span className="flex gap-1.5" aria-hidden>
            <span className="size-2 rounded-full bg-white/10" /><span className="size-2 rounded-full bg-white/10" /><span className="size-2 rounded-full bg-white/10" />
          </span>
          <span className="font-mono text-[10.5px] tracking-wider text-fg-subtle">politiq / overview / activity-map</span>
          <span className="ml-auto inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-ok">
            <Radio size={11} className="animate-pulse" aria-hidden /> Live
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_190px]">
          <div className="relative p-3 sm:p-4">
            <IndiaMap
              className="mx-auto aspect-[1000/1130] max-h-[470px]"
              draw
              fill={(n) => seqColor((STATE_ACTIVITY[n]?.mentions ?? 0) / max)}
              selected={hoverState}
              onSelect={(n) => n && setHoverState(n)}
              arcs={ARCS}
              pulses={['Uttar Pradesh', 'Tamil Nadu', 'West Bengal', 'Maharashtra']}
              tooltip={(n) => <span className="text-[12px]">{n} <span className="num text-fg-muted">· {STATE_ACTIVITY[n]?.mentions.toLocaleString('en-IN')} mentions</span></span>}
              ariaLabel="Animated political activity map of India"
            />
            <span className="absolute top-3 left-3 sm:top-4 sm:left-4"><SourceTag kind="demo" /></span>
          </div>
          <aside className="border-t hairline p-4 sm:border-t-0 sm:border-l">
            <p className="eyebrow">State · 2024</p>
            <AnimatePresence mode="wait">
              {sel && (
                <motion.div key={sel.code} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }}>
                  <p className="mt-1 font-display text-[16px] font-bold leading-tight">{sel.name}</p>
                  <p className="num text-[11px] text-fg-subtle">{sel.seats} seats</p>
                  <div className="mt-3 flex flex-wrap gap-[2px]">
                    {Object.entries(sel.r2024).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0)).flatMap(([p, n]) =>
                      Array.from({ length: n ?? 0 }, (_, i) => (
                        <span key={p + i} className="size-2 rounded-[1.5px]" style={{ background: PARTY_COLOR[p] ?? PARTY_COLOR.Others }} title={p} />
                      )),
                    )}
                  </div>
                  <ul className="mt-3 space-y-1">
                    {(['NDA', 'INDIA', 'Other'] as const).map((k) => (
                      <li key={k} className="flex justify-between text-[11.5px]">
                        <span className="inline-flex items-center gap-1.5 text-fg-muted"><span className="size-1.5 rounded-full" style={{ background: ALLIANCE_COLOR[k] }} />{k === 'Other' ? 'Others' : k}</span>
                        <span className="num">{allianceSeats(sel)[k]}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
            <p className="mt-3 flex items-center gap-1 text-[10.5px] text-fg-subtle"><Database size={10} /> ECI results</p>
          </aside>
        </div>
      </motion.div>

      {/* Anchored widgets — sit on the console's edges, drift very slightly */}
      <Floating className="absolute -right-5 -bottom-10 hidden w-56 xl:block" delay={0.9}>
        <p className="mb-1 flex items-center justify-between text-[11px] text-fg-muted">18th Lok Sabha <span className="num text-fg">{totals.alliances.NDA} / {TOTAL_SEATS}</span></p>
        <Hemicycle height={74} total={TOTAL_SEATS} majority={MAJORITY} groups={[
          { key: 'NDA', label: 'NDA', seats: totals.alliances.NDA, color: ALLIANCE_COLOR.NDA },
          { key: 'O', label: 'Oth', seats: totals.alliances.Other, color: ALLIANCE_COLOR.Other },
          { key: 'INDIA', label: 'INDIA', seats: totals.alliances.INDIA, color: ALLIANCE_COLOR.INDIA },
        ]} />
      </Floating>

      <Floating className="absolute -bottom-10 left-[24%] hidden w-60 sm:block" delay={1.1} drift={-4}>
        <div className="flex items-center justify-between">
          <p className="text-[11px] text-fg-muted">Net sentiment gap · BJP − INC</p>
          <TrendingUp size={12} className="text-signal" aria-hidden />
        </div>
        <svg viewBox="0 0 200 58" className="mt-2 h-12 w-full" aria-hidden>
          <motion.path d={path} fill="none" stroke={C.signal} strokeWidth={1.6} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, delay: 1.3 }} />
        </svg>
        <p className="mt-1 text-[10px] text-fg-subtle">40 days · demo data</p>
      </Floating>

      <Floating className="absolute top-[50%] -left-10 hidden w-56 lg:block" delay={1.3} drift={3}>
        <NewsRotator />
      </Floating>
    </div>
  )
}

function Floating({ children, className, delay = 0, drift = 5 }: { children: ReactNode; className?: string; delay?: number; drift?: number }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={reduce ? { opacity: 1, y: 0 } : { opacity: 1, y: [0, -drift, 0] }}
      transition={reduce ? { duration: 0.3 } : { opacity: { duration: 0.5, delay }, y: { duration: 7, repeat: Infinity, ease: 'easeInOut', delay } }}
      className={cx('z-10 rounded-md border border-white/10 bg-ink-800/95 p-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)] backdrop-blur', className)}
    >
      {children}
    </motion.div>
  )
}

function NewsRotator() {
  const [i, setI] = useState(0)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce) return
    const t = setInterval(() => setI((x) => (x + 1) % 4), 4200)
    return () => clearInterval(t)
  }, [reduce])
  const n = NEWS[i]
  const o = OUTLETS.find((x) => x.id === n.outlet)!
  return (
    <div className="min-h-[92px]">
      <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-ok">
        <span className="size-1.5 animate-pulse rounded-full bg-ok" aria-hidden /> News intelligence
      </p>
      <AnimatePresence mode="wait">
        <motion.div key={n.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}>
          <p className="text-[12px] leading-snug text-fg">{n.headline}</p>
          <p className="mt-1.5 text-[10.5px] text-fg-subtle">{o.name} · {n.category}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

// ── Ticker ─────────────────────────────────────────────────────
function Ticker() {
  const items = [...NEWS, ...NEWS]
  return (
    <div className="relative border-y hairline bg-ink-950/50">
      <div className="mx-auto flex max-w-[1320px] items-center">
        <span className="z-10 flex shrink-0 items-center gap-2 border-r hairline bg-ink-950 px-5 py-3 font-mono text-[10.5px] uppercase tracking-wider text-fg-muted lg:px-8">
          <span className="size-1.5 animate-pulse rounded-full bg-bad" aria-hidden /> Wire · demo
        </span>
        <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]">
          <div className="ticker-track flex w-max gap-10 py-3 pl-6">
            {items.map((n, i) => (
              <span key={i} className="flex shrink-0 items-center gap-2.5 text-[12.5px] text-fg-muted">
                <span className="font-mono text-[10px] uppercase tracking-wider text-fg-subtle">{n.category}</span>
                {n.headline}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Record (light editorial band, real data) ───────────────────
function Record() {
  return (
    <section id="record" className="bg-paper text-paper-ink">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:px-8 lg:py-28">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-paper-muted">Built on the record</p>
          <h2 className="mt-3 font-display text-[clamp(1.8rem,3vw,2.5rem)] leading-[1.1] font-extrabold tracking-[-0.025em] text-balance">
            Every seat, every state, every election since 2004.
          </h2>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-paper-muted">
            Results come from the Election Commission of India, normalised to today’s state boundaries and ready to compare the moment you open a story.
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-10 self-end md:grid-cols-4">
          {[
            { v: <Counter value={543} />, l: 'Lok Sabha constituencies tracked' },
            { v: <Counter value={65.79} decimals={2} suffix="%" />, l: 'Turnout, 2024 general election' },
            { v: <Counter value={totals.alliances.NDA} />, l: `NDA seats in 2024, ${totals.alliances.NDA - MAJORITY} above majority` },
            { v: <Counter value={99} />, l: 'INC seats in 2024, up from 52 in 2019' },
          ].map((f, i) => (
            <div key={i} className="border-t-2 border-paper-ink pt-4">
              <dd className="font-display text-[clamp(2rem,3.6vw,3rem)] leading-none font-extrabold tracking-tight">{f.v}</dd>
              <dt className="mt-3 text-[13px] leading-snug text-paper-muted">{f.l}</dt>
            </div>
          ))}
          <p className="col-span-2 text-[11.5px] text-paper-muted md:col-span-4">Source: Election Commission of India, Lok Sabha results.</p>
        </dl>
      </div>
    </section>
  )
}

// ── Platform showcase ──────────────────────────────────────────
const CAPS = [
  {
    id: 'map', icon: MapPinned, name: 'Constituency analytics',
    body: 'Seat-level results, alliance arithmetic and turnout for all 543 constituencies, with history back to 2004.',
  },
  {
    id: 'sent', icon: TrendingUp, name: 'Sentiment & topics',
    body: 'Track how parties and issues are discussed across nine languages, and catch emerging topics before they trend.',
  },
  {
    id: 'mis', icon: ScanSearch, name: 'Misinformation analysis',
    body: 'Detect viral claims, follow their spread across platforms, and route them to your fact-check desk in minutes.',
  },
  {
    id: 'ai', icon: Bot, name: 'Research assistant',
    body: 'Ask questions in plain language and get exact figures with their source attached, ready for a script or a graphic.',
  },
] as const

function Platform() {
  const [cap, setCap] = useState<(typeof CAPS)[number]['id']>('map')
  return (
    <section id="platform" className="mx-auto max-w-[1320px] px-5 py-20 lg:px-8 lg:py-28">
      <div className="max-w-2xl">
        <p className="eyebrow text-signal">The platform</p>
        <h2 className="mt-3 font-display text-[clamp(1.8rem,3vw,2.5rem)] leading-[1.1] font-extrabold tracking-[-0.025em]">
          One workspace for the political desk.
        </h2>
        <p className="mt-4 text-[15px] leading-relaxed text-fg-muted">
          Twelve modules share one map, one timeline and one set of filters, so a producer, a data journalist and an anchor see the same picture.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <ul className="divide-y divide-white/5 border-y hairline" role="tablist" aria-label="Capabilities">
          {CAPS.map((c, i) => {
            const active = cap === c.id
            const Icon = c.icon
            return (
              <li key={c.id}>
                <button role="tab" aria-selected={active} onClick={() => setCap(c.id)} onMouseEnter={() => setCap(c.id)}
                  className="group relative flex w-full gap-4 py-5 text-left">
                  {active && <motion.span layoutId="cap-line" className="absolute top-0 left-0 h-px w-full bg-signal" transition={{ duration: 0.3 }} />}
                  <span className="num pt-0.5 text-[11px] text-fg-subtle">0{i + 1}</span>
                  <span className="flex-1">
                    <span className={cx('flex items-center gap-2 text-[16px] font-semibold transition-colors', active ? 'text-fg' : 'text-fg-muted group-hover:text-fg')}>
                      <Icon size={16} className={active ? 'text-signal' : ''} aria-hidden /> {c.name}
                    </span>
                    <span className="grid transition-[grid-template-rows] duration-300 ease-out" style={{ gridTemplateRows: active ? '1fr' : '0fr' }}>
                      <span className="overflow-hidden">
                        <span className="block pt-2 text-[13.5px] leading-relaxed text-fg-muted">{c.body}</span>
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight size={16} className={cx('mt-1 shrink-0 transition-all', active ? 'text-signal' : 'text-fg-subtle opacity-0 group-hover:opacity-100')} aria-hidden />
                </button>
              </li>
            )
          })}
        </ul>

        <div className="relative min-h-[380px] overflow-hidden rounded-md border hairline bg-ink-850 p-5" role="tabpanel">
          <AnimatePresence mode="wait">
            <motion.div key={cap} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="h-full">
              {cap === 'map' && <CapMap />}
              {cap === 'sent' && <CapSentiment />}
              {cap === 'mis' && <CapMis />}
              {cap === 'ai' && <CapAI />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

function CapMap() {
  const [s, setS] = useState<string | null>('Maharashtra')
  return (
    <div className="grid h-full gap-4 sm:grid-cols-[1fr_200px]">
      <IndiaMap className="mx-auto aspect-[1000/1130] max-h-[340px]" fill={(n) => { const st = STATE_BY_NAME.get(n); return st ? seqColor(allianceSeats(st).INDIA / st.seats) : C.raised }}
        selected={s} onSelect={setS} tooltip={(n) => <span className="text-[12px]">{n}</span>} ariaLabel="Map of INDIA bloc seat share by state, 2024" />
      <div>
        <SourceTag kind="real" />
        <p className="mt-3 text-[12px] text-fg-muted">INDIA bloc seat share by state, 2024. Click a state.</p>
        {s && STATE_BY_NAME.get(s) && (() => { const st = STATE_BY_NAME.get(s)!; const a = allianceSeats(st); return (
          <div className="mt-4">
            <p className="font-display text-[18px] font-bold">{st.name}</p>
            <p className="num mt-1 text-[12.5px] text-fg-muted">INDIA {a.INDIA} · NDA {a.NDA}{a.Other ? ` · Oth ${a.Other}` : ''}</p>
          </div>) })()}
      </div>
    </div>
  )
}

function CapSentiment() {
  const d = SENTIMENT_DAYS.slice(-60)
  const parties = ['BJP', 'INC', 'SP', 'AITC'] as const
  const all = d.flatMap((x) => parties.map((p) => x.net[p]))
  const lo = Math.min(...all), hi = Math.max(...all)
  return (
    <div>
      <div className="flex items-center justify-between"><p className="text-[13px] font-medium">Net sentiment, 60 days</p><SourceTag kind="demo" /></div>
      <svg viewBox="0 0 400 220" className="mt-4 w-full" role="img" aria-label="Net sentiment lines for four parties">
        {[0, 1, 2, 3].map((i) => <line key={i} x1="0" x2="400" y1={20 + i * 60} y2={20 + i * 60} stroke={C.line} />)}
        {parties.map((p, k) => (
          <motion.path key={p} fill="none" stroke={PARTY_COLOR[p]} strokeWidth={2}
            d={d.map((x, i) => `${i ? 'L' : 'M'}${(i / (d.length - 1)) * 360},${200 - ((x.net[p] - lo) / (hi - lo)) * 180}`).join('')}
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, delay: k * 0.12 }} />
        ))}
        {parties.map((p) => <text key={p} x={366} y={204 - ((d[d.length - 1].net[p] - lo) / (hi - lo)) * 180} fill={C.muted} fontSize={11} fontFamily="Geist Mono Variable">{p}</text>)}
      </svg>
    </div>
  )
}

function CapMis() {
  return (
    <div>
      <div className="flex items-center justify-between"><p className="text-[13px] font-medium">Claims in circulation</p><SourceTag kind="demo" /></div>
      <ul className="mt-4 divide-y divide-white/5">
        {[['Ballot units swapped at counting centre', 'False', '3.4k/h'], ['Ration card rule removes 2 crore beneficiaries', 'Misleading', '620/h'], ['Free bus travel to be scrapped', 'Unverified', '880/h'], ['Rally photo is from 2019', 'Accurate', '140/h']].map(([c, v, s], i) => (
          <motion.li key={c} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} className="flex items-center gap-3 py-3">
            <span className={cx('w-20 shrink-0 text-[11px] font-medium', v === 'False' ? 'text-bad' : v === 'Misleading' ? 'text-warn' : v === 'Accurate' ? 'text-ok' : 'text-fg-muted')}>{v}</span>
            <span className="flex-1 text-[13px]">{c}</span>
            <span className="num text-[12px] text-fg-muted">{s}</span>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

function CapAI() {
  return (
    <div className="space-y-4">
      <div className="ml-auto w-fit max-w-[80%] rounded-md bg-ink-600 px-3.5 py-2 text-[13px]">How did Uttar Pradesh vote in 2024?</div>
      <div className="flex gap-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-sm border border-signal/30 bg-signal/10 text-signal"><Bot size={14} /></span>
        <div className="text-[13px] leading-relaxed">
          Uttar Pradesh has 80 seats. In 2024 INDIA won 43 and NDA 36, with one seat to another party. SP alone won 37, its best Lok Sabha result.
          <div className="mt-2.5"><SourceTag kind="real" label="ECI results" /></div>
        </div>
      </div>
    </div>
  )
}

// ── Integrity ──────────────────────────────────────────────────
function Integrity() {
  return (
    <section id="integrity" className="border-y hairline bg-ink-950/40">
      <div className="mx-auto max-w-[1320px] px-5 py-20 lg:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <div>
            <p className="eyebrow text-signal">Editorial integrity</p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,2.6vw,2.2rem)] leading-[1.15] font-extrabold tracking-[-0.02em]">
              Every chart says where its numbers come from.
            </h2>
          </div>
          <ol className="grid gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-white/5">
            {[
              { t: 'Labelled provenance', b: 'Each panel carries a source tag. Official results and synthetic or modelled data are never shown without one.', ex: <div className="flex flex-wrap gap-1.5"><SourceTag kind="real" /><SourceTag kind="demo" /></div> },
              { t: 'Uncertainty shown', b: 'Survey estimates are drawn with confidence intervals, and leads inside the margin of error are called ties.', ex: <span className="num text-[12px] text-fg-muted">41.2% <span className="text-fg-subtle">± 1.8</span></span> },
              { t: 'Answers with citations', b: 'The research assistant answers from connected datasets only, and every answer shows its source.', ex: <span className="inline-flex items-center gap-1.5 text-[12px] text-fg-muted"><Database size={12} className="text-signal" /> ECI · Lok Sabha 2024</span> },
            ].map((p, i) => (
              <li key={p.t} className="md:px-7 md:first:pl-0">
                <span className="num text-[11px] text-fg-subtle">0{i + 1}</span>
                <p className="mt-2 text-[15px] font-semibold">{p.t}</p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-fg-muted">{p.b}</p>
                <div className="mt-4">{p.ex}</div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

// ── Demo request ───────────────────────────────────────────────
function Demo() {
  const [sent, setSent] = useState(false)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSent(true)
  }
  return (
    <section id="demo" className="mx-auto grid max-w-[1320px] gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
      <div>
        <p className="eyebrow text-signal">For newsrooms</p>
        <h2 className="mt-3 font-display text-[clamp(1.8rem,3vw,2.5rem)] leading-[1.1] font-extrabold tracking-[-0.025em]">
          See it with your own desk’s questions.
        </h2>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-fg-muted">
          A 30-minute walkthrough set up around the states and stories your team covers.
        </p>
        <ul className="mt-8 space-y-3 text-[14px] text-fg-muted">
          {['Configured for your regional bureaus and languages', 'Results, surveys and monitoring in one workspace', 'Exports for on-air graphics and web'].map((x) => (
            <li key={x} className="flex gap-2.5"><Check size={16} className="mt-0.5 text-signal" aria-hidden />{x}</li>
          ))}
        </ul>
        <Link to="/signin" className="mt-10 inline-flex items-center gap-1.5 text-[14px] text-signal hover:underline">
          Or explore the demo workspace now <ArrowRight size={14} />
        </Link>
      </div>
      <div className="rounded-md border hairline bg-ink-850 p-6 sm:p-8">
        <AnimatePresence mode="wait">
          {sent ? (
            <motion.div key="ok" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex h-full min-h-[320px] flex-col justify-center" role="status">
              <span className="grid size-10 place-items-center rounded-full bg-ok/15 text-ok"><Check size={18} /></span>
              <p className="mt-4 font-display text-[20px] font-bold">Request received</p>
              <p className="mt-2 max-w-sm text-[14px] leading-relaxed text-fg-muted">
                This is a preview build, so the form isn’t connected to a CRM yet and nothing was sent. In production, your account team would reply within one working day.
              </p>
              <button onClick={() => setSent(false)} className="mt-6 w-fit text-[13px] text-signal hover:underline">Back to the form</button>
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" name="name" autoComplete="name" />
              <Field label="Newsroom" name="org" autoComplete="organization" />
              <Field label="Work email" name="email" type="email" autoComplete="email" className="sm:col-span-2" />
              <label className="sm:col-span-2">
                <span className="mb-1.5 block text-[12.5px] text-fg-muted">Role</span>
                <select required defaultValue="" className="h-10 w-full rounded-sm border hairline bg-ink-900 px-3 text-[14px] focus:border-signal/60 focus:outline-none">
                  <option value="" disabled>Select a role</option>
                  <option>Editor / Executive producer</option>
                  <option>Data journalist</option>
                  <option>Political correspondent</option>
                  <option>Digital / product</option>
                </select>
              </label>
              <label className="sm:col-span-2">
                <span className="mb-1.5 block text-[12.5px] text-fg-muted">What would you like to see? <span className="text-fg-subtle">(optional)</span></span>
                <textarea rows={3} className="w-full resize-none rounded-sm border hairline bg-ink-900 px-3 py-2 text-[14px] focus:border-signal/60 focus:outline-none" />
              </label>
              <button type="submit" className="h-11 rounded-sm bg-signal text-[14px] font-semibold text-ink-900 transition-[filter] hover:brightness-110 sm:col-span-2">
                Request a demo
              </button>
              <p className="text-[11.5px] text-fg-subtle sm:col-span-2">Preview build: submissions are not stored or sent.</p>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}

function Field({ label, name, type = 'text', autoComplete, className }: { label: string; name: string; type?: string; autoComplete?: string; className?: string }) {
  return (
    <label className={className}>
      <span className="mb-1.5 block text-[12.5px] text-fg-muted">{label}</span>
      <input required name={name} type={type} autoComplete={autoComplete}
        className="h-10 w-full rounded-sm border hairline bg-ink-900 px-3 text-[14px] transition-colors focus:border-signal/60 focus:outline-none" />
    </label>
  )
}
