import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { formatGameTerm } from '../catalog/format'
import { idsSharingLevels } from '../catalog/levelGroup'
import type { CharacterSummary, GameRules } from '../catalog/types'
import LevelPicker from '../progress/LevelPicker'
import { ascensionChanged, levelChanged } from './onboardingSlice'
import { progressKey } from './validation'

interface ProgressStepProps {
  characters: CharacterSummary[]
  rules: GameRules
}

// Step 2: where each chosen character is now, and how far the user wants to take it (D20, D104)
function ProgressStep({ characters, rules }: ProgressStepProps) {
  const dispatch = useAppDispatch()
  const { selected, drafts, errors } = useAppSelector((state) => state.onboarding)
  // In the order of the catalog, like the roster that the server saves
  const chosen = characters.filter((character) => selected.includes(character.id))
  // One box for the characters that share their levels, like the Rovers (D147): the first one stands for them
  const boxes = chosen.filter(
    (character, index) =>
      character.levelGroup === null ||
      chosen.findIndex(({ levelGroup }) => levelGroup === character.levelGroup) === index,
  )

  return (
    <div>
      <p className="text-body-secondary">
        Per ogni personaggio, a che livello è adesso e fin dove vuoi arrivare (da 1 a {rules.maxLevel}).
      </p>
      {boxes.map((character) => {
        const draft = drafts[character.id]
        const ids = idsSharingLevels(characters, character)
        const together = chosen.filter(({ id }) => ids.includes(id))
        return (
          <fieldset key={character.id} className="border rounded p-3 mb-3">
            <legend className="float-none w-auto px-2 fs-5 mb-0">
              <span className="fw-semibold">{together.map(({ name }) => name).join(', ')}</span>{' '}
              {together.map(({ id, element }) => (
                <span key={id} className={`badge element-${element.toLowerCase()} me-1`}>
                  {formatGameTerm(element)}
                </span>
              ))}
              <span className="small text-body-secondary">{formatGameTerm(character.weaponType)}</span>
            </legend>
            {together.length > 1 && <p className="small">Nel gioco livello e ascensioni sono gli stessi per tutti.</p>}
            <div className="row g-3">
              <div className="col-md-6">
                <LevelPicker
                  id={`current-${character.id}`}
                  label="Livello attuale"
                  value={draft.current}
                  rules={rules}
                  ascensionLabel={(level) => `Ho già fatto l'ascensione al ${level}`}
                  error={errors[progressKey(character.id, 'current')]}
                  onLevel={(level) => dispatch(levelChanged({ ids, side: 'current', level }))}
                  onAscension={(ascended) =>
                    dispatch(ascensionChanged({ ids, side: 'current', ascended }))
                  }
                />
              </div>
              <div className="col-md-6">
                <LevelPicker
                  id={`target-${character.id}`}
                  label="Obiettivo"
                  value={draft.target}
                  rules={rules}
                  ascensionLabel={(level) => `Voglio fare l'ascensione al ${level}`}
                  error={errors[progressKey(character.id, 'target')]}
                  onLevel={(level) => dispatch(levelChanged({ ids, side: 'target', level }))}
                  onAscension={(ascended) =>
                    dispatch(ascensionChanged({ ids, side: 'target', ascended }))
                  }
                />
              </div>
            </div>
          </fieldset>
        )
      })}
    </div>
  )
}

export default ProgressStep
