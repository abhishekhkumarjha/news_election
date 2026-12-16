import { createContext, type ReactNode, useContext, useMemo, useState } from 'react'

export type RangeKey = '7d' | '30d' | '90d' | '180d'
export const RANGE_DAYS: Record<RangeKey, number> = { '7d': 7, '30d': 30, '90d': 90, '180d': 180 }
export const RANGE_LABEL: Record<RangeKey, string> = {
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
  '180d': 'Last 6 months',
}

export const WORKSPACES = [
  { id: 'prime', name: 'Prime-time Desk', plan: 'Newsroom' },
  { id: 'digital', name: 'Digital Politics', plan: 'Newsroom' },
  { id: 'regional', name: 'Regional Bureaus', plan: 'Enterprise' },
]

interface Filters {
  state: string | null
  setState: (s: string | null) => void
  range: RangeKey
  setRange: (r: RangeKey) => void
  workspace: (typeof WORKSPACES)[number]
  setWorkspace: (id: string) => void
  tick: number
  refresh: () => void
  lastSync: number
}

const Ctx = createContext<Filters | null>(null)

export function FiltersProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<string | null>(null)
  const [range, setRange] = useState<RangeKey>('90d')
  const [wsId, setWsId] = useState('prime')
  const [tick, setTick] = useState(0)
  const [lastSync, setLastSync] = useState(() => Date.now())
  const value = useMemo<Filters>(
    () => ({
      state,
      setState,
      range,
      setRange,
      workspace: WORKSPACES.find((w) => w.id === wsId) ?? WORKSPACES[0],
      setWorkspace: setWsId,
      tick,
      refresh: () => {
        setTick((t) => t + 1)
        setLastSync(Date.now())
      },
      lastSync,
    }),
    [state, range, wsId, tick, lastSync],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useFilters() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useFilters outside provider')
  return v
}
