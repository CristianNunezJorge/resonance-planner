import CharacterShowcase from '../../components/CharacterShowcase'
import { formatGameTerm } from '../catalog/format'
import type { CharacterSummary } from '../catalog/types'

interface CharacterChoiceProps {
  character: CharacterSummary
  checked: boolean
  onToggle: () => void
  // The group has an error (no character chosen): every choice is marked and linked to the message (D70)
  invalid: boolean
  describedBy?: string
}

// A character of step 1: the whole card is the label of a real checkbox, so the mouse, the keyboard and the screen
// reader work as with any checkbox, and the state is the tick, not only a colour. The card is the one of D142
function CharacterChoice({ character, checked, onToggle, invalid, describedBy }: CharacterChoiceProps) {
  const inputId = `character-${character.id}`

  const checkbox = (
    <input
      id={inputId}
      type="checkbox"
      className="form-check-input character-choice-check"
      checked={checked}
      onChange={onToggle}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
    />
  )

  return (
    <label htmlFor={inputId} className="character-choice">
      <CharacterShowcase character={character} corner={checkbox} isInline>
        <span className="d-block fw-semibold mb-2">{character.name}</span>
        <span className={`badge element-${character.element.toLowerCase()}`}>{formatGameTerm(character.element)}</span>{' '}
        <span className="small text-body-secondary">{formatGameTerm(character.weaponType)}</span>
      </CharacterShowcase>
    </label>
  )
}

export default CharacterChoice
