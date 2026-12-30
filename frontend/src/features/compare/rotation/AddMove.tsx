import { useState } from 'react'
import SelectField from '../../../components/SelectField'
import type { GameElement, MoveDamage } from '../../catalog/types'
import { describeMove, skillsOf, skillTitle } from '../moves'

interface AddMoveProps {
  id: string
  moves: MoveDamage[] | null
  element: GameElement
  isLoading: boolean
  isFull: boolean
  onAdd: (moveId: string) => void
}

// The button adds, not the choice: with the keyboard the list changes at every arrow (WCAG 3.2.2)
function AddMove({ id, moves, element, isLoading, isFull, onAdd }: AddMoveProps) {
  const [chosen, setChosen] = useState('')
  const withDamage = moves?.filter(({ kind }) => kind === 'DAMAGE') ?? []
  const isKnown = withDamage.some((move) => move.id === chosen)
  return (
    <div className="rotation-add">
      <SelectField
        id={id}
        label="Mossa da aggiungere"
        value={isKnown ? chosen : ''}
        onChange={setChosen}
        options={[
          { value: '', label: moves ? 'Scegli una mossa' : isLoading ? 'Mosse in arrivo…' : 'Mosse non disponibili' },
          ...skillsOf(withDamage).map((skill) => ({
            label: skillTitle(skill),
            options: withDamage
              .filter((move) => move.skill === skill)
              .map((move) => ({ value: move.id ?? '', label: `${move.name} · ${describeMove(move, element)}` })),
          })),
        ]}
      />
      <button
        type="button"
        className="btn btn-outline-light mb-3"
        disabled={!isKnown || isFull}
        onClick={() => onAdd(chosen)}
      >
        Aggiungi
      </button>
    </div>
  )
}

export default AddMove
