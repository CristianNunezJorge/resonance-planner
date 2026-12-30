import { useRef } from 'react'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import type { CharacterSummary, GameRules } from '../catalog/types'
import { useEchoCatalog } from '../catalog/useEchoCatalog'
import type { OwnedWeapon, RosterEntry } from '../roster/types'
import EchoComparison from './EchoComparison'
import { useOwnEchoes } from './useOwnEchoes'

interface EchoTabProps {
  // The weapons and the characters of the user, empty for a visitor
  weapons: OwnedWeapon[]
  characters: CharacterSummary[]
  entries: RosterEntry[]
  rules: GameRules
}

// The tab of the echoes asks for its data by itself: if they do not arrive, the other tabs work all the same (D156)
function EchoTab({ weapons, characters, entries, rules }: EchoTabProps) {
  const { state, retry } = useEchoCatalog()
  const { state: own } = useOwnEchoes()
  const contentRef = useRef<HTMLDivElement>(null)
  const hasFailed = state.status === 'failed' || state.status === 'missing'
  const areOwnFailed = own.status === 'failed' || own.status === 'missing'

  // The "Riprova" button disappears with the error: the focus moves to the tab (WCAG 2.4.3)
  const retryCatalog = () => {
    contentRef.current?.focus()
    retry()
  }

  return (
    <div ref={contentRef} tabIndex={-1}>
      {hasFailed && <ErrorState message="Impossibile caricare gli eco." onRetry={retryCatalog} />}
      {!hasFailed && (state.status === 'loading' || own.status === 'loading') && <LoadingState size="section" />}
      {state.status === 'ready' && own.status !== 'loading' && (
        <>
          {areOwnFailed && <p>I tuoi eco non si possono leggere in questo momento: qui c'è solo il catalogo.</p>}
          <EchoComparison
            sources={{ catalog: state.detail, owned: own.status === 'ready' ? own.detail : [], rules }}
            weapons={weapons}
            characters={characters}
            entries={entries}
          />
        </>
      )}
    </div>
  )
}

export default EchoTab
