import { useState, type ReactNode } from 'react'

interface LazyDetailsProps {
  summary: ReactNode
  className?: string
  children: ReactNode
}

// Something that opens on request, and is not on the page until then: the comparisons have dozens of closed lists with
// all the echoes of the game (D157)
function LazyDetails({ summary, className, children }: LazyDetailsProps) {
  const [hasOpened, setHasOpened] = useState(false)
  return (
    <details className={className} onToggle={() => setHasOpened(true)}>
      <summary>{summary}</summary>
      {hasOpened && children}
    </details>
  )
}

export default LazyDetails
