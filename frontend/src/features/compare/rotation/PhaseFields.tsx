import { useRef } from 'react'
import { formatNumber } from '../../catalog/format'
import type { ConditionalEffect, GameElement, MoveDamage, PhaseDamage } from '../../catalog/types'
import { statRowsOf } from '../statRows'
import AddMove from './AddMove'
import PhaseBonuses from './PhaseBonuses'
import PhaseEffects from './PhaseEffects'
import PhaseMoves from './PhaseMoves'
import { MAX_MOVES, MAX_TIMES, type Phase } from './rotation'
import type { Companion } from './RotationPanel'

interface PhaseFieldsProps {
  id: string
  number: number
  phase: Phase
  // The one of the character
  element: GameElement
  // What the character can do and have on, null until it is known
  moves: MoveDamage[] | null
  effects: ConditionalEffect[] | null
  companions?: Companion[]
  result: PhaseDamage | null
  isLoading: boolean
  onChange: (phase: Phase) => void
  // Null for the only phase
  onRemove: (() => void) | null
}

// A phase of a rotation: its moves, and what is on while they are done
function PhaseFields(props: PhaseFieldsProps) {
  const { id, number, phase, element, moves, effects, companions, result, isLoading, onChange, onRemove } = props
  const listRef = useRef<HTMLDivElement>(null)

  // The same move again is one more time, not another line
  const addMove = (moveId: string) => {
    const last = phase.moves.at(-1)
    const isAgain = last?.moveId === moveId && last.times < MAX_TIMES
    // With the last move that fits, the button stops working: the focus moves to the list (WCAG 2.4.3)
    if (!isAgain && phase.moves.length + 1 === MAX_MOVES) {
      listRef.current?.focus()
    }
    onChange({
      ...phase,
      moves: isAgain
        ? [...phase.moves.slice(0, -1), { moveId, times: last.times + 1 }]
        : [...phase.moves, { moveId, times: 1 }],
    })
  }

  return (
    <div className="rotation-phase" role="group" aria-labelledby={`${id}-title`}>
      <div className="rotation-phase-header">
        <h4 id={`${id}-title`} className="h6 mb-0">
          Fase {number}
        </h4>
        <span className="game-value">{isLoading ? '…' : result && formatNumber(result.total)}</span>
        {onRemove && (
          <button type="button" className="btn btn-outline-light btn-sm" onClick={onRemove}>
            Togli<span className="visually-hidden"> la fase {number}</span>
          </button>
        )}
      </div>
      <div ref={listRef} tabIndex={-1}>
        <PhaseMoves
          id={id}
          chosen={phase.moves}
          moves={moves}
          result={result}
          isLoading={isLoading}
          onChange={(next) => {
            // What is pressed disappears with its line: the focus moves to the list (WCAG 2.4.3)
            if (next.length < phase.moves.length) {
              listRef.current?.focus()
            }
            onChange({ ...phase, moves: next })
          }}
        />
      </div>
      <AddMove
        id={`${id}-add`}
        moves={moves}
        element={element}
        isLoading={isLoading}
        isFull={phase.moves.length >= MAX_MOVES}
        onAdd={addMove}
      />
      <PhaseEffects
        id={id}
        effects={effects}
        companions={companions}
        isLoading={isLoading}
        chosen={phase.effects}
        onChange={(next) => onChange({ ...phase, effects: next })}
      />
      <PhaseBonuses id={id} bonuses={phase.bonuses} onChange={(next) => onChange({ ...phase, bonuses: next })} />
      {result && (
        <p className="small text-body-secondary mb-0">
          In questa fase:{' '}
          {isLoading
            ? '…'
            : statRowsOf([result])
                .map(({ label, valueOf, format }) => `${label} ${format(valueOf(result))}`)
                .join(' · ')}
        </p>
      )}
    </div>
  )
}

export default PhaseFields
