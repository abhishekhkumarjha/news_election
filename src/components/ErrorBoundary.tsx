import { Component, type ErrorInfo, type ReactNode } from 'react'
import { ErrorState } from './ui'

/** A failed lazy chunk after a redeploy reads as one of these; a reload fetches the new build. */
const isStaleChunk = (e: Error) => /dynamically imported module|Importing a module script failed|error loading dynamically/i.test(e.message)

interface Props {
  children: ReactNode
  /** Changing this clears the error, e.g. the route path, so navigating away recovers. */
  resetKey?: string
  fullPage?: boolean
}

export class ErrorBoundary extends Component<Props, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Render error', error, info.componentStack)
  }

  componentDidUpdate(prev: Props) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null })
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    const stale = isStaleChunk(error)
    const box = (
      <ErrorState
        title={stale ? 'A new version is available' : 'This view failed to load'}
        body={
          stale
            ? 'The app was updated while this tab was open. Reload to continue.'
            : `Something went wrong while rendering (${error.message}). The rest of the workspace still works; reload to try this view again.`
        }
        onRetry={() => (stale ? window.location.reload() : this.setState({ error: null }))}
      />
    )
    return this.props.fullPage ? <div className="grid min-h-screen place-items-center bg-ink-900 p-6"><div className="w-full max-w-lg">{box}</div></div> : <div className="p-4 sm:p-6">{box}</div>
  }
}
