import { useEffect, useState } from 'react'

// After this delay the free backend is probably waking up (D82)
const SLOW_NOTICE_DELAY_MS = 5000

// How much room the loading state takes (layout shift, CLS):
// - section: a part of a page;
// - page: the whole page waits for its data, so the footer stays hidden and appears once, where the page puts it;
// - compact: inside a panel that keeps the room of its values, slow notice included.
type LoadingSize = 'section' | 'page' | 'compact'

const SIZE_CLASSES: Record<LoadingSize, string> = {
  section: 'text-center py-4',
  page: 'text-center py-4 loading-full-page',
  compact: 'text-center py-2',
}

interface LoadingStateProps {
  slowNoticeDelayMs?: number
  size?: LoadingSize
}

// Loading state of every page (D69); role="status" lets screen readers announce it (D70)
function LoadingState({ slowNoticeDelayMs = SLOW_NOTICE_DELAY_MS, size = 'section' }: LoadingStateProps) {
  const [isSlow, setIsSlow] = useState(false)

  useEffect(() => {
    const timerId = setTimeout(() => setIsSlow(true), slowNoticeDelayMs)
    return () => clearTimeout(timerId)
  }, [slowNoticeDelayMs])

  return (
    <div className={SIZE_CLASSES[size]} role="status">
      <div className="spinner-border text-primary" aria-hidden="true" />
      <p className="mt-2 mb-0">Caricamento…</p>
      {isSlow && (
        <p className="small text-body-secondary mt-1 mb-0">
          Il server si sta avviando: può volerci fino a tre minuti.
        </p>
      )}
    </div>
  )
}

export default LoadingState
