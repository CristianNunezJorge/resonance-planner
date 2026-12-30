import { useRef, useState } from 'react'
import LazyDetails from '../../../components/LazyDetails'
import { sideLabel } from '../compare'
import type { SideKey } from '../sideChoice'
import type { EquippedSide } from '../sideGear'
import type { SideBuild } from '../useSideBuild'
import MoveShares from './MoveShares'
import PhaseFields from './PhaseFields'
import { hasMoves, isEmpty, MAX_PHASES, nextPhaseOf, summaryOf, type Phase, type Rotation } from './rotation'
import SecondsField from './SecondsField'

interface RotationPanelProps {
  sideKey: SideKey
  side: EquippedSide
  build: SideBuild
  rotation: Rotation
  onChange: (rotation: Rotation) => void
  // Null when the other side is another character, or has no rotation
  onCopy: (() => void) | null
  // The others of its team, that give it some effects. A team has a single duration, so there is no field for it here
  companions?: Companion[]
}

/** Another character of the same team. */
export interface Companion {
  id: string
  name: string
}

const EMPTY: Rotation = { phases: [{ moves: [], effects: [], bonuses: [] }], seconds: null }

// The rotation of a character (D156): the moves, the effects that are on while they are done, and what they are worth
function RotationPanel({ sideKey, side, build, rotation, onChange, onCopy, companions }: RotationPanelProps) {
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
            companions={companions}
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
        {!companions && (
          <SecondsField
            id={`${sideKey}-seconds`}
            value={seconds}
            onChange={(value) => onChange({ ...rotation, seconds: value })}
          />
        )}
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

export default RotationPanel
