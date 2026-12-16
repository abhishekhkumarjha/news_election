import { ArrowLeft } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Wordmark } from '../components/Brand'

export default function NotFound() {
  const { pathname } = useLocation()
  const inApp = pathname.startsWith('/app')
  return (
    <main className={inApp ? "grid min-h-[70vh] place-items-center px-6" : "grid-field grid min-h-screen place-items-center bg-ink-900 px-6"}>
      <div className="max-w-md">
        {!inApp && <Wordmark />}
        <p className={inApp ? "eyebrow" : "eyebrow mt-10"}>Error 404</p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-fg">This page doesn’t exist.</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-fg-muted">
          Nothing is published at <code className="num rounded-xs bg-ink-800 px-1.5 py-0.5 text-[12.5px] text-fg">{pathname}</code>. The link may be
          out of date, or the address may have a typo.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link to={inApp ? '/app' : '/'} className="inline-flex items-center gap-1.5 rounded-sm bg-signal px-3.5 py-2 text-[13px] font-medium text-ink-950 hover:brightness-110">
            <ArrowLeft size={14} aria-hidden /> {inApp ? 'Back to the dashboard' : 'Back to the home page'}
          </Link>
          {inApp && (
            <Link to="/app/constituencies" className="rounded-sm border hairline px-3.5 py-2 text-[13px] text-fg hover:bg-ink-800">
              Browse constituencies
            </Link>
          )}
        </div>
      </div>
    </main>
  )
}
