import type { ReactNode } from 'react'
import { ErrorState, Skeleton } from './ui'

/** Renders loading skeleton, a retryable error, or the content once data is available. */
export function DataGate<T>({
  state,
  children,
  height = 220,
  label = 'election data',
}: {
  state: { data: T | null; error: Error | null; retry: () => void }
  children: (data: T) => ReactNode
  height?: number
  label?: string
}) {
  if (state.error)
    return (
      <ErrorState
        title={`Couldn’t load ${label}`}
        body={`${state.error.message}. Check your connection and try again. If this keeps happening, the data files may be missing from the deployment.`}
        onRetry={state.retry}
      />
    )
  if (!state.data)
    return (
      <div role="status" aria-label={`Loading ${label}`} className="space-y-2.5" style={{ minHeight: height }}>
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-3 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="mt-4 h-24 w-full" />
      </div>
    )
  return <>{children(state.data)}</>
}
