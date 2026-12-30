import { useRef, useState } from 'react'
import LazyDetails from '../../../components/LazyDetails'
import NumberField from '../../../components/NumberField'
import type { ConditionalEffect } from '../../catalog/types'
import { sideLabel } from '../compare'
import type { SideKey } from '../sideChoice'
import type { EquippedSide } from '../sideGear'
import type { SideBuild } from '../useSideBuild'
import MoveShares from './MoveShares'
import PhaseFields from './PhaseFields'
import { hasMoves, isEmpty, MAX_PHASES, MAX_SECONDS, nextPhaseOf, type Phase, type Rotation } from './rotation'

interface RotationPanelProps {
  sideKey: SideKey
  side: EquippedSide
  build: SideBuild
  rotation: Rotation
  onChange: (rotation: Rotation) => void
  // Null when the other side is another character, or has no rotation
  onCopy: (() => void) | null
}

const EMPTY: Rotation = { phases: [{ moves: [], effects: [], bonuses: [] }], seconds: null }

// The rotation of a character (D156): the moves, the effects that are on while they are done, and what they are worth
function RotationPanel({ sideKey, side, build, rotation, onChange, onCopy }: RotationPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  // The phases have no name of their own, only a place: when one leaves, all of them start again, or the open lists and
  // the half-written fields of a phase would move to the next one
  const [removedCount, setRemovedCount] = useState(0)
  const { phases, seconds } = rotation
  const isBuilt = hasMoves(rotation)

  const changePhase = (index: number, phase: Phase) =>
    onChange({ ...rotation, phases: phases.map((other, place) => (place === index ? phase : other)) })
  // What is pressed disappears: the focus moves to the panel (WCAG 2.4.3)
  const removePhase = (index: number) => {
    panelRef.current?.focus()
    setRemovedCount(removedCount + 1)
    onChange({ ...rotation, phases: phases.filter((_, place) => place !== index) })
  }
  const addPhase = () => {
    // After the last one the button disappears too
    if (phases.length + 1 === MAX_PHASES) {
      panelRef.current?.focus()
    }
    onChange({ ...rotation, phases: [...phases, nextPhaseOf(rotation)] })
  }
  const clear = () => {
    panelRef.current?.focus()
    setRemovedCount(removedCount + 1)
    onChange(EMPTY)
  }

  return (
    <LazyDetails
      className="info-card"
      summary={
        <>
          Rotazione ed effetti: {side.detail.name}
          <span className="compare-side">
            {sideLabel(side)} · {summaryOf(rotation, build.known?.effects ?? null)}
          </span>
        </>
      }
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="group"
        aria-label={`Rotazione, ${side.detail.name}, ${sideLabel(side)}`}
        className="mt-3"
      >
        {onCopy && (
          <button type="button" className="btn btn-outline-light btn-sm mb-3" onClick={onCopy}>
            Copia la rotazione dell'altro
          </button>
        )}
        {phases.map((phase, index) => (
          <PhaseFields
            key={`${removedCount}-${index}`}
            id={`${sideKey}-phase-${index + 1}`}
            number={index + 1}
            phase={phase}
            element={side.detail.element}
            moves={build.known?.damage ?? null}
            effects={build.known?.effects ?? null}
            result={build.rotation?.phases[index] ?? null}
            isLoading={build.areMovesLoading}
            onChange={(next) => changePhase(index, next)}
            onRemove={phases.length > 1 ? () => removePhase(index) : null}
          />
        ))}
        {isBuilt && phases.length < MAX_PHASES && (
          <button type="button" className="btn btn-outline-light btn-sm mb-3" onClick={addPhase}>
            Aggiungi una fase
          </button>
        )}
        <NumberField
          id={`${sideKey}-seconds`}
          label="Durata in secondi (facoltativa)"
          value={seconds}
          min={1}
          max={MAX_SECONDS}
          isOptional
          onChange={(value) => onChange({ ...rotation, seconds: value })}
          hint="Serve per i danni al secondo."
        />
        <MoveShares moves={build.known?.damage ?? null} rotation={build.rotation} isLoading={build.areMovesLoading} />
        {!isEmpty(rotation) && (
          <button type="button" className="btn btn-outline-light btn-sm mt-3" onClick={clear}>
            Ricomincia da zero
          </button>
        )}
      </div>
    </LazyDetails>
  )
}

// The address can still have an effect of another weapon: once the ones of the character are known, it is left out
function summaryOf({ phases }: Rotation, available: ConditionalEffect[] | null): string {
  const count = phases.flatMap(({ moves }) => moves).reduce((total, { times }) => total + times, 0)
  const moves = count === 0 ? 'ogni mossa una volta' : count === 1 ? '1 mossa' : `${count} mosse`
  const active = new Set(phases.flatMap((phase) => phase.effects.map(({ effectId }) => effectId)))
  const effects = available ? available.filter(({ id }) => active.has(id)).length : active.size
  return [
    moves,
    phases.length > 1 && `${phases.length} fasi`,
    effects > 0 && (effects === 1 ? '1 effetto acceso' : `${effects} effetti accesi`),
  ]
    .filter(Boolean)
    .join(', ')
}

export default RotationPanel
