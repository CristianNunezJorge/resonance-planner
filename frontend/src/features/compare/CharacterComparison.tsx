import { useRef } from 'react'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import { groupsOf } from './characterChoices'
import CharacterResult from './CharacterResult'
import { readEnemy, writeEnemy } from './enemy'
import { readRotation, writeRotation } from './rotation/rotation'
import SideFields from './SideFields'
import { hasFailed } from './useCompareSide'
import { useEquippedSide } from './useEquippedSide'
import { useFieldsContext, type ComparisonProps } from './useFieldsContext'
import { useRetryFailed } from './useRetryFailed'

type Equipped = ReturnType<typeof useEquippedSide>

// Two characters side by side, with everything they wear: the first tab of the comparisons (D156)
function CharacterComparison(props: ComparisonProps) {
  const { characters, entries, rules } = props
  const resultRef = useRef<HTMLDivElement>(null)
  const { params, context } = useFieldsContext(props, resultRef)
  const retryFailed = useRetryFailed(resultRef)
  const { gearState } = context
  const sources = { characters, entries, rules, gearState }
  const left = useEquippedSide('a', params, sources)
  const right = useEquippedSide('b', params, sources)
  const states = [left.state, right.state]
  const isLoading =
    states.every(({ status }) => status === 'loading' || status === 'ready') &&
    [...states, gearState].some(({ status }) => status === 'loading')
  const groups = groupsOf(characters, entries)

  const panelOf = (equipped: Equipped, other: Equipped, title: string) => (
    <section
      className={equipped.choice.sideId === '' ? 'info-card' : 'info-card compare-panel'}
      aria-labelledby={`${equipped.key}-title`}
    >
      <h2 id={`${equipped.key}-title`} className="h5">
        {title}
      </h2>
      <SideFields equipped={equipped} title={title} characters={groups} other={other.side} context={context} />
    </section>
  )

  return (
    <>
      <div className="info-grid mb-4">
        {panelOf(left, right, 'Primo personaggio')}
        {panelOf(right, left, 'Secondo personaggio')}
      </div>
      <div ref={resultRef} tabIndex={-1}>
        {states.some(hasFailed) && (
          <ErrorState message="Impossibile caricare il confronto." onRetry={() => retryFailed([left, right])} />
        )}
        {/* Nothing appears before its place is known: the footer waits, and so do the results until the gear is here */}
        {isLoading && <LoadingState size="page" />}
        {states.some(({ status }) => status === 'empty') && (
          <p className="text-body-secondary">Scegli i due personaggi. Può essere anche lo stesso, a livelli diversi.</p>
        )}
        {left.side && right.side && gearState.status !== 'loading' && (
          <CharacterResult
            left={left.side}
            right={right.side}
            sources={gearState.status === 'ready' ? gearState.sources : null}
            areBaseStatsLoading={states.some((state) => state.status === 'ready' && state.statsStatus === 'loading')}
            enemy={readEnemy(params)}
            onEnemyChange={(enemy) => context.onUpdate((previous) => writeEnemy(previous, enemy))}
            rotations={{ a: readRotation(params, 'a'), b: readRotation(params, 'b') }}
            onRotationChange={(key, rotation) => context.onUpdate((previous) => writeRotation(previous, key, rotation))}
          />
        )}
      </div>
    </>
  )
}

export default CharacterComparison
