import { motion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { Page } from '../../components/Page'
import { cx, ErrorState, Panel, Skeleton } from '../../components/ui'
import { useFilters } from '../../lib/filters'

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cx('relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200', on ? 'bg-signal' : 'bg-ink-600')}
    >
      <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 38 }} className={cx('absolute top-0.5 size-4 rounded-full bg-fg shadow', on ? 'right-0.5' : 'left-0.5')} />
    </button>
  )
}

export default function Settings() {
  const { workspace } = useFilters()
  const [prefs, setPrefs] = useState({ critical: true, spikes: true, digest: false, survey: true })
  const [conn, setConn] = useState<'error' | 'retrying' | 'ok'>('error')

  const retry = () => {
    setConn('retrying')
    setTimeout(() => setConn('ok'), 1200)
  }

  return (
    <Page title="Settings" description={`Preferences for you and the ${workspace.name} workspace.`} scope={false}>
      <Panel className="col-span-12 lg:col-span-6" title="Alerts">
        <ul className="divide-y divide-white/5">
          {([
            ['critical', 'Critical misinformation', 'Claims rated False with velocity above 1,000 shares/hr'],
            ['spikes', 'Topic spikes', 'Any tracked topic up more than 40% week-on-week'],
            ['survey', 'Survey releases', 'When a new wave finishes processing'],
            ['digest', 'Daily email digest', 'A summary at 07:00 IST'],
          ] as const).map(([k, t, d]) => (
            <li key={k} className="flex items-center justify-between gap-4 py-3">
              <div>
                <p className="text-[13px]">{t}</p>
                <p className="text-[12px] text-fg-subtle">{d}</p>
              </div>
              <Toggle label={t} on={prefs[k]} onChange={(v) => setPrefs((p) => ({ ...p, [k]: v }))} />
            </li>
          ))}
        </ul>
      </Panel>

      <Panel className="col-span-12 lg:col-span-6" title="Data connectors">
        <ul className="space-y-3">
          <li className="flex items-center gap-3 rounded-sm border hairline px-3 py-2.5">
            <CheckCircle2 size={15} className="text-ok" aria-hidden />
            <div className="flex-1">
              <p className="text-[13px]">ECI results archive</p>
              <p className="text-[11.5px] text-fg-subtle">Lok Sabha 2004–2024 · bundled</p>
            </div>
            <span className="text-[11.5px] text-ok">Connected</span>
          </li>
          <li>
            {conn === 'error' && (
              <ErrorState
                title="Social listening feed is not responding"
                body="The last sync failed with a timeout after 30 seconds. Sentiment and topic panels are showing cached demo data until the connection is restored."
                onRetry={retry}
              />
            )}
            {conn === 'retrying' && (
              <div className="space-y-2 rounded-sm border hairline px-4 py-3.5" role="status" aria-label="Reconnecting">
                <Skeleton className="h-3 w-48" />
                <Skeleton className="h-3 w-72 max-w-full" />
              </div>
            )}
            {conn === 'ok' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3 rounded-sm border hairline px-3 py-2.5">
                <CheckCircle2 size={15} className="text-ok" aria-hidden />
                <div className="flex-1">
                  <p className="text-[13px]">Social listening feed</p>
                  <p className="text-[11.5px] text-fg-subtle">Demo connector · synced just now</p>
                </div>
                <span className="text-[11.5px] text-ok">Connected</span>
              </motion.div>
            )}
          </li>
        </ul>
      </Panel>

      <Panel className="col-span-12 lg:col-span-6" title="Display">
        <dl className="space-y-3 text-[12.5px]">
          <div className="flex justify-between gap-4"><dt className="text-fg-muted">Number format</dt><dd>Indian (lakh, crore)</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-fg-muted">Time zone</dt><dd>Asia/Kolkata (IST)</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-fg-muted">Motion</dt><dd>Follows your system’s reduced-motion setting</dd></div>
        </dl>
      </Panel>

      <Panel className="col-span-12 lg:col-span-6" title="Workspace members">
        <ul className="divide-y divide-white/5 text-[12.5px]">
          {[['Editor (you)', 'Admin'], ['Data desk lead', 'Analyst'], ['Regional bureau chief', 'Viewer']].map(([n, r]) => (
            <li key={n} className="flex items-center justify-between py-2.5">
              <span>{n}</span>
              <span className="rounded-xs border hairline px-1.5 py-px text-[11px] text-fg-muted">{r}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </Page>
  )
}
