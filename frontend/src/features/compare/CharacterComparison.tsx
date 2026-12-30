import { useRef } from 'react'
import { useSearchParams } from 'react-router'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import type { CharacterSummary, GameRules } from '../catalog/types'
import type { RosterEntry } from '../roster/types'
import { availableSideId, groupsOf } from './characterChoices'
import { isSameCharacter, type ComparePair } from './compare'
import CompareChain from './CompareChain'
import CompareMaterials from './CompareMaterials'
import CompareSkills from './CompareSkills'
import CompareStats from './CompareStats'
import { readSide, writeSide, type SideChoice, type SideKey } from './sideChoice'
import SidePanel from './SidePanel'
import { useCompareSide, type SideState } from './useCompareSide'

interface CharacterComparisonProps {
  characters: CharacterSummary[]
  // The roster of the user, empty for a visitor
  entries: RosterEntry[]
  rules: GameRules
}

// Two characters side by side: the first tab of the comparisons (D156)
function CharacterComparison({ characters, entries, rules }: CharacterComparisonProps) {
  const [params, setParams] = useSearchParams()
  const resultRef = useRef<HTMLDivElement>(null)
  const choiceOf = (key: SideKey): SideChoice => {
    const choice = readSide(params, key, rules)
    return { ...choice, sideId: availableSideId(choice.sideId, characters, entries) }
  }
  const choices = { a: choiceOf('a'), b: choiceOf('b') }
  const left = useCompareSide(choices.a, entries, rules)
  const right = useCompareSide(choices.b, entries, rules)
  const states = [left.state, right.state]
  const groups = groupsOf(characters, entries)

  const change = (key: SideKey, choice: SideChoice) =>
    setParams((previous) => writeSide(previous, key, choice), { replace: true, preventScrollReset: true })

  // The "Riprova" button disappears with the error: the focus moves to the result (WCAG 2.4.3)
  const retryFailed = () => {
    resultRef.current?.focus()
    ;[left, right].filter(({ state }) => hasFailed(state)).forEach(({ retry }) => retry())
  }

  return (
    <>
      <div className="info-grid mb-4">
        <SidePanel
          sideKey="a"
          title="Primo personaggio"
          characters={groups}
          choice={choices.a}
          state={left.state}
          rules={rules}
          onChange={(choice) => change('a', choice)}
        />
        <SidePanel
          sideKey="b"
          title="Secondo personaggio"
          characters={groups}
          choice={choices.b}
          state={right.state}
          rules={rules}
          onChange={(choice) => change('b', choice)}
        />
      </div>
      <div ref={resultRef} tabIndex={-1}>
        {states.some(hasFailed) && (
          <ErrorState message="Impossibile caricare il confronto." onRetry={retryFailed} />
        )}
        {states.every(({ status }) => status !== 'failed') && states.some(({ status }) => status === 'loading') && (
          <LoadingState size="section" />
        )}
        {states.some(({ status }) => status === 'empty') && (
          <p className="text-body-secondary">Scegli i due personaggi. Può essere anche lo stesso, a livelli diversi.</p>
        )}
        {left.state.status === 'ready' && right.state.status === 'ready' && (
          <Result
            left={left.state.side}
            right={right.state.side}
            areStatsLoading={left.state.statsStatus === 'loading' || right.state.statsStatus === 'loading'}
          />
        )}
      </div>
    </>
  )
}

function Result({ left, right, areStatsLoading }: ComparePair & { areStatsLoading: boolean }) {
  return (
    <>
      <CompareStats left={left} right={right} areStatsLoading={areStatsLoading} />
      <CompareChain left={left} right={right} />
      <CompareSkills left={left} right={right} />
      {/* The same character needs the same materials */}
      {!isSameCharacter({ left, right }) && <CompareMaterials left={left.detail} right={right.detail} />}
    </>
  )
}

// The character did not arrive, or only its stats at the chosen level
function hasFailed(state: SideState): boolean {
  return state.status === 'failed' || (state.status === 'ready' && state.statsStatus === 'failed')
}

export default CharacterComparison
