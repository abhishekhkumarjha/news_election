import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { useFilters, RANGE_LABEL } from '../lib/filters'
import { staggerParent } from './ui'

export function Page({
  title,
  description,
  actions,
  children,
  scope = true,
}: {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
  scope?: boolean
}) {
  const { state, range, setState } = useFilters()
  return (
    <div className="mx-auto w-full max-w-[1480px] px-3 pt-5 pb-16 sm:px-5 lg:px-7 lg:pt-7">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          {scope && (
            <p className="eyebrow mb-1.5 flex flex-wrap items-center gap-x-2">
              <span>{state ?? 'All India'}</span>
              <span aria-hidden>·</span>
              <span>{RANGE_LABEL[range]}</span>
              {state && (
                <button onClick={() => setState(null)} className="normal-case tracking-normal text-signal hover:underline">
                  Clear state
                </button>
              )}
            </p>
          )}
          <h1 className="font-display text-[22px] font-bold tracking-tight text-fg sm:text-[24px]">{title}</h1>
          {description && <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-fg-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      <motion.div variants={staggerParent} initial="hidden" animate="show" className="grid grid-cols-12 gap-3 lg:gap-4">
        {children}
      </motion.div>
    </div>
  )
}
