import { AnimatePresence, motion } from 'framer-motion'
import { type ReactNode, useEffect, useRef } from 'react'
import { cx } from './ui'

export function Mark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <rect width="32" height="32" rx="6" fill="#0D1B2A" stroke="rgba(155,170,189,0.22)" />
      <path d="M9 23V9h7.5a4.5 4.5 0 0 1 0 9H13" fill="none" stroke="#00C2FF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="21.5" cy="22" r="2" fill="#4169E1" />
    </svg>
  )
}

export function Wordmark({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'paper' }) {
  return (
    <span className={cx('inline-flex items-center gap-2.5', className)}>
      <Mark />
      <span className="flex items-baseline gap-1.5 font-display leading-none">
        <span className={cx('text-[17px] font-bold tracking-tight', tone === 'paper' ? 'text-paper-ink' : 'text-fg')}>
          Polit<span className="text-signal">IQ</span>
        </span>
        <span className={cx('text-[11px] font-semibold uppercase tracking-[0.18em]', tone === 'paper' ? 'text-paper-muted' : 'text-fg-subtle')}>
          Media
        </span>
      </span>
    </span>
  )
}

/** Anchored popover: closes on outside click and Escape. */
export function Popover({
  open,
  onClose,
  children,
  align = 'right',
  className,
}: {
  open: boolean
  onClose: () => void
  children: ReactNode
  align?: 'left' | 'right'
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const down = (e: MouseEvent) => {
      const parent = ref.current?.parentElement
      if (parent && !parent.contains(e.target as Node)) onClose()
    }
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('mousedown', down)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('mousedown', down)
      document.removeEventListener('keydown', key)
    }
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: -4, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.98 }}
          transition={{ duration: 0.16, ease: [0.25, 1, 0.5, 1] }}
          className={cx(
            'absolute top-full z-50 mt-2 origin-top rounded-md border border-white/10 bg-ink-850 shadow-2xl shadow-black/50',
            align === 'right' ? 'right-0' : 'left-0',
            className,
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
