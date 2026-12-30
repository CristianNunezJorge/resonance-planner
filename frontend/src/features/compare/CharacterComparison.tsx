import { useRef } from 'react'
import { useSearchParams } from 'react-router'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import type { CharacterSummary, GameRules } from '../catalog/types'
import type { OwnedWeapon, RosterEntry } from '../roster/types'
import { groupsOf } from './characterChoices'
import CharacterResult from './CharacterResult'
import GearFields, { type AddressChange } from './GearFields'
import { chooseSide, writeSide } from './sideChoice'
import SidePanel from './SidePanel'
import type { SideState } from './useCompareSide'
import { useEquippedSide } from './useEquippedSide'
import { useGearSources } from './useGearSources'

type Equipped = ReturnType<typeof useEquippedSide>

interface CharacterComparisonProps {
  characters: CharacterSummary[]
  // The roster of the user, empty for a visitor
  entries: RosterEntry[]
  ownWeapons: OwnedWeapon[]
  rules: GameRules
}

// Two characters side by side, with everything they wear: the first tab of the comparisons (D156)
function CharacterComparison({ characters, entries, ownWeapons, rules }: CharacterComparisonProps) {
  const [params, setParams] = useSearchParams()
  const resultRef = useRef<HTMLDivElement>(null)
  const { state: gearState, retry: askGearAgain } = useGearSources(ownWeapons, rules)
  const sources = { characters, entries, rules, gearState }
  const left = useEquippedSide('a', params, sources)
  const right = useEquippedSide('b', params, sources)
  const states = [left.state, right.state]
  const isLoading =
    states.every(({ status }) => status === 'loading' || status === 'ready') &&
    [...states, gearState].some(({ status }) => status === 'loading')
  const groups = groupsOf(characters, entries)
  const names = new Map(characters.map(({ id, name }) => [id, name]))

  const update = (change: AddressChange) => setParams(change, { replace: true, preventScrollReset: true })

  // The "Riprova" buttons disappear with their error: the focus moves to the result (WCAG 2.4.3)
  const retryFailed = () => {
    resultRef.current?.focus()
    ;[left, right].filter(({ state }) => hasFailed(state)).forEach(({ retry }) => retry())
  }

  const retryGear = () => {
    resultRef.current?.focus()
    askGearAgain()
  }

  const panelOf = ({ key, choice, state, side }: Equipped, other: Equipped, title: string) => (
    <SidePanel
      sideKey={key}
      title={title}
      characters={groups}
      choice={choice}
      state={state}
      rules={rules}
      isGearCustom={side?.gear?.isCustom ?? false}
      gear={
        side?.gear && gearState.status === 'ready' ? (
          <GearFields
            sideKey={key}
            side={side}
            gear={side.gear}
            other={other.side}
            sources={gearState.sources}
            characterNames={names}
            onUpdate={update}
          />
        ) : (
          <MissingGear hasFailed={gearState.status === 'failed'} onRetry={retryGear} />
        )
      }
      onChoose={(sideId) => update((previous) => chooseSide(previous, key, sideId))}
      onChange={(value) => update((previous) => writeSide(previous, key, value))}
    />
  )

  return (
    <>
      <div className="info-grid mb-4">
        {panelOf(left, right, 'Primo personaggio')}
        {panelOf(right, left, 'Secondo personaggio')}
      </div>
      <div ref={resultRef} tabIndex={-1}>
        {states.some(hasFailed) && (
          <ErrorState message="Impossibile caricare il confronto." onRetry={retryFailed} />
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
          />
        )}
      </div>
    </>
  )
}

// In place of the fields of weapon and echoes: they are on their way, or they did not arrive
function MissingGear({ hasFailed, onRetry }: { hasFailed: boolean; onRetry: () => void }) {
  if (!hasFailed) {
    return <p className="small text-body-secondary mb-0">Arma ed eco in arrivo…</p>
  }
  return (
    <p className="mb-0">
      Arma ed eco non si possono scegliere in questo momento.{' '}
      <button type="button" className="btn btn-link p-0 align-baseline" onClick={onRetry}>
        Riprova
      </button>
    </p>
  )
}

// The character did not arrive, or only its stats at the chosen level
function hasFailed(state: SideState): boolean {
  return state.status === 'failed' || (state.status === 'ready' && state.statsStatus === 'failed')
}

export default CharacterComparison
