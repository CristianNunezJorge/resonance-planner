import { useRef, type ReactNode } from 'react'
import ErrorState from '../../components/ErrorState'
import type { BuildStats } from '../catalog/types'
import type { DetailState } from '../catalog/useCatalogDetail'
import BuildStatRows from './BuildStatRows'
import CompareTable from './CompareTable'

interface Answer {
  state: DetailState<BuildStats | null>
  retry: () => void
}

interface WearerStatsProps {
  caption: string
  heads: [ReactNode, ReactNode]
  answers: [Answer, Answer]
}

// The stats of a character with one thing or the other: the server does the calculation
function WearerStats({ caption, heads, answers }: WearerStatsProps) {
  const resultRef = useRef<HTMLDivElement>(null)
  const failed = answers.filter(({ state }) => state.status === 'failed' || state.status === 'missing')
  const [first, second] = answers.map(({ state }) => (state.status === 'ready' ? state.detail : null))

  // The "Riprova" button disappears with the error: the focus moves to the result (WCAG 2.4.3)
  const retry = () => {
    resultRef.current?.focus()
    failed.forEach((answer) => answer.retry())
  }

  return (
    <div ref={resultRef} tabIndex={-1}>
      {failed.length > 0 ? (
        <ErrorState message="Impossibile calcolare le statistiche." onRetry={retry} />
      ) : (
        <CompareTable caption={caption} heads={heads}>
          <BuildStatRows
            builds={[first, second]}
            isLoading={answers.some(({ state }) => state.status === 'loading')}
          />
        </CompareTable>
      )}
    </div>
  )
}

export default WearerStats
