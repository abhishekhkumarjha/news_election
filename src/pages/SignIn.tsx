import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, KeyRound, Loader2 } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Wordmark } from '../components/Brand'
import { Hemicycle } from '../components/Hemicycle'
import { MAJORITY, nationalTotals2024, TOTAL_SEATS } from '../data/elections'
import { ALLIANCE_COLOR } from '../lib/theme'

const totals = nationalTotals2024()

export default function SignIn() {
  const nav = useNavigate()
  const [loading, setLoading] = useState(false)
  const go = (e?: FormEvent) => {
    e?.preventDefault()
    setLoading(true)
    setTimeout(() => nav('/app'), 650)
  }

  return (
    <div className="grid min-h-screen bg-ink-900 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col px-6 py-6 sm:px-12">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="Home"><Wordmark /></Link>
          <Link to="/" className="inline-flex items-center gap-1.5 text-[12.5px] text-fg-muted hover:text-fg"><ArrowLeft size={14} /> Back</Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto my-auto w-full max-w-sm py-12"
        >
          <h1 className="font-display text-[28px] font-extrabold tracking-tight">Sign in to PolitIQ</h1>
          <p className="mt-2 text-[14px] text-fg-muted">Use your newsroom account to open your workspace.</p>

          <button
            onClick={() => go()}
            className="mt-8 flex h-11 w-full items-center justify-center gap-2 rounded-sm border border-white/15 text-[14px] font-medium transition-colors hover:border-white/30 hover:bg-white/5"
          >
            <KeyRound size={15} /> Continue with SSO
          </button>

          <div className="my-6 flex items-center gap-3 text-[11.5px] text-fg-subtle">
            <span className="h-px flex-1 bg-white/10" /> or with email <span className="h-px flex-1 bg-white/10" />
          </div>

          <form onSubmit={go} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-[12.5px] text-fg-muted">Work email</span>
              <input type="email" autoComplete="username" defaultValue="editor@newsroom.example"
                className="h-11 w-full rounded-sm border hairline bg-ink-850 px-3 text-[14px] focus:border-signal/60 focus:outline-none" />
            </label>
            <label className="block">
              <span className="mb-1.5 flex justify-between text-[12.5px] text-fg-muted">Password <a href="#" className="text-signal hover:underline">Forgot?</a></span>
              <input type="password" autoComplete="current-password" defaultValue="demo-password"
                className="h-11 w-full rounded-sm border hairline bg-ink-850 px-3 text-[14px] focus:border-signal/60 focus:outline-none" />
            </label>
            <button type="submit" disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-sm bg-signal text-[14px] font-semibold text-ink-900 transition-[filter] hover:brightness-110 disabled:opacity-70">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <>Enter workspace <ArrowRight size={15} /></>}
            </button>
          </form>

          <p className="mt-6 rounded-sm border border-dashed border-white/15 px-3 py-2.5 text-[12px] leading-relaxed text-fg-subtle">
            Demo environment. Credentials are not checked, sent or stored. Any input opens the demo workspace.
          </p>
        </motion.div>
      </div>

      <aside className="relative hidden overflow-hidden border-l hairline bg-paper text-paper-ink lg:flex lg:flex-col lg:justify-between lg:p-14">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-paper-muted">Today in the workspace</p>
        <div>
          <p className="font-display text-[34px] leading-[1.1] font-extrabold tracking-[-0.025em] text-balance">
            The 18th Lok Sabha, seat by seat.
          </p>
          <div className="mt-8 max-w-md rounded-md bg-ink-900 p-5 text-fg">
            <Hemicycle height={150} total={TOTAL_SEATS} majority={MAJORITY} groups={[
              { key: 'NDA', label: 'NDA', seats: totals.alliances.NDA, color: ALLIANCE_COLOR.NDA },
              { key: 'Other', label: 'Others', seats: totals.alliances.Other, color: ALLIANCE_COLOR.Other },
              { key: 'INDIA', label: 'INDIA', seats: totals.alliances.INDIA, color: ALLIANCE_COLOR.INDIA },
            ]} />
          </div>
        </div>
        <p className="text-[11.5px] text-paper-muted">Source: Election Commission of India, 2024 general election results.</p>
      </aside>
    </div>
  )
}
