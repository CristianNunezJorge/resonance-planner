import { useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import CharacterFilter from '../catalog/CharacterFilter'
import { filterCharacters, NO_FILTER } from '../catalog/filter'
import { idsSharingLevels } from '../catalog/levelGroup'
import type { CharacterSummary } from '../catalog/types'
import CharacterChoice from './CharacterChoice'
import { characterToggled } from './onboardingSlice'
import { CHARACTERS_KEY } from './validation'

const ERROR_ID = 'characters-error'

interface CharacterStepProps {
  characters: CharacterSummary[]
  // The goal that a newly chosen character starts with
  maxLevel: number
}

// Step 1: the characters the user wants to grow (D20). At least one is needed.
function CharacterStep({ characters, maxLevel }: CharacterStepProps) {
  const dispatch = useAppDispatch()
  const selected = useAppSelector((state) => state.onboarding.selected)
  const error = useAppSelector((state) => state.onboarding.errors[CHARACTERS_KEY])

  const [filter, setFilter] = useState(NO_FILTER)
  const found = filterCharacters(characters, filter)
  // The filter can hide a chosen character: the names of all of them stay on the page
  const chosenNames = characters.filter(({ id }) => selected.includes(id)).map(({ name }) => name)

  // The characters that share their levels with this one start from the levels already written (D147)
  const toggle = (character: CharacterSummary) =>
    dispatch(characterToggled(character.id, idsSharingLevels(characters, character), maxLevel))

  return (
    <fieldset>
      <legend className="visually-hidden">Personaggi del gioco</legend>
      <p className="text-body-secondary">Scegli i personaggi che vuoi far crescere: ne serve almeno uno.</p>
      <CharacterFilter idPrefix="choice" value={filter} onChange={setFilter} found={found.length} />
      <p className="small">
        <span className="fw-semibold">Scelti ({chosenNames.length}):</span>{' '}
        {chosenNames.length === 0 ? 'nessuno' : chosenNames.join(', ')}
      </p>
      {/* Six columns on a wide screen, as on the presentation page: the 256 px portraits are never shown larger */}
      <div className="row row-cols-2 row-cols-md-3 row-cols-xl-6 g-3">
        {found.map((character) => (
          <div className="col" key={character.id}>
            <CharacterChoice
              character={character}
              checked={selected.includes(character.id)}
              onToggle={() => toggle(character)}
              invalid={error !== undefined}
              describedBy={error ? ERROR_ID : undefined}
            />
          </div>
        ))}
      </div>
      {error && (
        // text-danger is 4.07:1 on the dark background; the emphasis colour, like invalid-feedback, is 7.30:1 (D70)
        <p id={ERROR_ID} role="alert" tabIndex={-1} className="text-danger-emphasis mt-2 mb-0">
          {error}
        </p>
      )}
    </fieldset>
  )
}

export default CharacterStep
