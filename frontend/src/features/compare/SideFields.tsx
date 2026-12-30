import { useRef } from 'react'
import LazyDetails from '../../components/LazyDetails'
import SelectField, { type SelectGroup } from '../../components/SelectField'
import type { GameRules } from '../catalog/types'
import GearFields, { type AddressChange } from './GearFields'
import { chooseSide, writeSide } from './sideChoice'
import type { EquippedSide } from './sideGear'
import SideValues from './SideValues'
import type { useEquippedSide } from './useEquippedSide'
import type { GearState } from './useGearSources'

/** What the fields of every side need. */
export interface FieldsContext {
  rules: GameRules
  gearState: GearState
  // By id, for the echoes of the user
  characterNames: Map<string, string>
  onUpdate: (change: AddressChange) => void
  onRetryGear: () => void
}

interface SideFieldsProps {
  equipped: ReturnType<typeof useEquippedSide>
  // The name of the group, and of the field of the character when there is more than one in a panel
  title: string
  characterLabel?: string
  characters: SelectGroup[]
  // The other character, to copy what it wears
  other?: EquippedSide | null
  // Everything but the character is closed, where there are many sides
  isCompact?: boolean
  context: FieldsContext
}

// The choices of a side: who it is, and then every value that can be changed (D156)
function SideFields(props: SideFieldsProps) {
  const { equipped, title, characterLabel = 'Personaggio', characters, other = null, isCompact = false } = props
  const { rules, gearState, characterNames, onUpdate, onRetryGear } = props.context
  const { key, choice, state, side } = equipped
  const groupRef = useRef<HTMLDivElement>(null)
  const choose = (sideId: string) => onUpdate((params) => chooseSide(params, key, sideId))

  // The button disappears when it is pressed: the focus moves to its group (WCAG 2.4.3)
  const reset = () => {
    groupRef.current?.focus()
    choose(choice.sideId)
  }

  const values = state.status === 'ready' && side && (
    <>
      <SideValues
        sideKey={key}
        side={state.side}
        choice={choice}
        rules={rules}
        onChange={(value) => onUpdate((params) => writeSide(params, key, value))}
      />
      {side.gear && gearState.status === 'ready' ? (
        <GearFields
          sideKey={key}
          side={side}
          gear={side.gear}
          other={other}
          sources={gearState.sources}
          characterNames={characterNames}
          onUpdate={onUpdate}
        />
      ) : (
        <MissingGear hasFailed={gearState.status === 'failed'} onRetry={onRetryGear} />
      )}
      {side.isCustom && (
        <button type="button" className="btn btn-outline-light btn-sm mt-3" onClick={reset}>
          {side.own ? 'Torna ai valori del roster' : 'Torna ai valori di partenza'}
        </button>
      )}
    </>
  )

  return (
    <div ref={groupRef} tabIndex={-1} role="group" aria-label={title}>
      <SelectField
        id={`${key}-character`}
        label={characterLabel}
        value={choice.sideId}
        onChange={choose}
        options={[{ value: '', label: isCompact ? 'Nessuno' : 'Scegli un personaggio' }, ...characters]}
      />
      {/* The closed line is there before the character: nothing moves when it arrives */}
      {isCompact && choice.sideId !== '' && state.status !== 'failed' && (
        <LazyDetails summary="Livello, abilità, arma ed eco" className="mb-3">
          <div className="mt-2">{values || <p className="mb-0">Il personaggio è in arrivo…</p>}</div>
        </LazyDetails>
      )}
      {!isCompact && values}
    </div>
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

export default SideFields
