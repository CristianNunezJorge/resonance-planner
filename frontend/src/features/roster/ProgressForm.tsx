import { useRef, useState, type FormEvent } from 'react'
import type { RequestFailure } from '../../api/client'
import SelectField from '../../components/SelectField'
import { useFocusOnFailure } from '../../components/useFocusOnFailure'
import { useFocusOnOpen } from '../../components/useFocusOnOpen'
import CharacterFilter from '../catalog/CharacterFilter'
import { filterCharacters, NO_FILTER } from '../catalog/filter'
import type { CharacterSummary, GameRules } from '../catalog/types'
import LevelPicker from '../progress/LevelPicker'
import { isLowerThan, rankOf } from '../progress/levels'
import type { LevelDraft } from '../progress/types'
import type { RosterEntry } from './types'

interface ProgressFormProps {
  // Prefix of the ids of the controls, unique in the page
  idPrefix: string
  rules: GameRules
  // Only when a character is added: the characters that are not in the roster yet
  choices?: CharacterSummary[]
  // The one the form starts with; empty when it is still to choose
  characterId: string
  // The levels already in the roster for a character that shares them with another one (D147), or null
  sharedLevelsOf?: (characterId: string) => { current: LevelDraft; target: LevelDraft } | null
  // For a character already in the roster: its new levels are written on others too (D147)
  changesOthers?: boolean
  current: LevelDraft
  target: LevelDraft
  submitLabel: string
  // Answers null when the server saved, or the failure to show
  onSubmit: (entry: RosterEntry) => Promise<RequestFailure | null>
  // Only for a form that opens and closes: without it there is no "Annulla"
  onCancel?: () => void
}

interface FormErrors {
  characterId?: string
  current?: string
  target?: string
}

const SHARED_LEVELS =
  'Nel gioco questo personaggio condivide il livello con altri: livello e obiettivo cambiano per tutti quelli nel roster.'
const CHOOSE_CHARACTER = 'Scegli un personaggio.'
const LOWER_GOAL = "L'obiettivo non può essere più basso della situazione attuale."

// The fields of the API that belong to each picker of the form (D104)
function errorsOf(failure: RequestFailure): FormErrors {
  const fields = failure.fields ?? {}
  return {
    characterId: fields.characterId,
    current: fields.currentLevel ?? fields.currentRank,
    target: fields.targetLevel ?? fields.targetRank,
  }
}

// Level now and goal of a character, to add it to the roster or to change it (D104, D111): the same pickers of the
// guided setup. The page checks the goal first; the server checks everything again.
function ProgressForm({
  idPrefix,
  rules,
  choices,
  characterId: initialCharacterId,
  sharedLevelsOf,
  changesOthers,
  current: initialCurrent,
  target: initialTarget,
  submitLabel,
  onSubmit,
  onCancel,
}: ProgressFormProps) {
  const [characterId, setCharacterId] = useState(initialCharacterId)
  const [current, setCurrent] = useState(() => sharedLevelsOf?.(initialCharacterId)?.current ?? initialCurrent)
  const [target, setTarget] = useState(() => sharedLevelsOf?.(initialCharacterId)?.target ?? initialTarget)
  const [errors, setErrors] = useState<FormErrors>({})
  const [generalError, setGeneralError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [failedAttempts, setFailedAttempts] = useState(0)
  const [filter, setFilter] = useState(NO_FILTER)
  const formRef = useRef<HTMLFormElement>(null)

  useFocusOnFailure(formRef, failedAttempts)
  useFocusOnOpen(formRef, onCancel !== undefined)

  const fail = (nextErrors: FormErrors, message: string | null) => {
    setErrors(nextErrors)
    setGeneralError(message)
    setFailedAttempts((attempts) => attempts + 1)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) {
      return
    }
    const found: FormErrors = {}
    if (choices && characterId === '') {
      found.characterId = CHOOSE_CHARACTER
    }
    if (isLowerThan(target, current, rules)) {
      found.target = LOWER_GOAL
    }
    if (found.characterId || found.target) {
      fail(found, null)
      return
    }
    setIsSubmitting(true)
    setErrors({})
    setGeneralError(null)
    const failure = await onSubmit({
      characterId,
      currentLevel: current.level,
      currentRank: rankOf(current, rules),
      targetLevel: target.level,
      targetRank: rankOf(target, rules),
    })
    // Also after a save that worked: on the page of a character the form stays open
    setIsSubmitting(false)
    if (failure) {
      const fieldErrors = errorsOf(failure)
      const aboutAField = Boolean(fieldErrors.characterId || fieldErrors.current || fieldErrors.target)
      fail(fieldErrors, aboutAField ? null : failure.message)
    }
  }

  const found = filterCharacters(choices ?? [], filter)
  const sharesLevels = characterId !== '' && Boolean(sharedLevelsOf?.(characterId))

  // The chosen character stays in the list even when the filter leaves it out
  const characterOptions = [
    { value: '', label: 'Scegli un personaggio' },
    ...(choices ?? [])
      .filter((character) => character.id === characterId || found.includes(character))
      .map((character) => ({ value: character.id, label: character.name })),
  ]

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="border rounded p-3 mb-3">
      {generalError && (
        <div role="alert" tabIndex={-1} className="alert alert-danger">
          {generalError}
        </div>
      )}
      {choices && <CharacterFilter idPrefix={idPrefix} value={filter} onChange={setFilter} found={found.length} />}
      {choices && (
        <SelectField
          id={`${idPrefix}-character`}
          label="Personaggio"
          value={characterId}
          onChange={(value) => {
            setCharacterId(value)
            const shared = sharedLevelsOf?.(value)
            if (shared) {
              setCurrent(shared.current)
              setTarget(shared.target)
            } else if (sharesLevels) {
              // The levels copied from the roster belong to the character left, not to the new one
              setCurrent(initialCurrent)
              setTarget(initialTarget)
            }
            setErrors((previous) => ({ ...previous, characterId: undefined }))
          }}
          options={characterOptions}
          hint={sharesLevels ? SHARED_LEVELS : undefined}
          error={errors.characterId}
        />
      )}
      {changesOthers && <p className="small">{SHARED_LEVELS}</p>}
      <div className="row g-3">
        <div className="col-md-6">
          <LevelPicker
            id={`${idPrefix}-current`}
            label="Livello attuale"
            value={current}
            rules={rules}
            ascensionLabel={(level) => `Ho già fatto l'ascensione al ${level}`}
            error={errors.current}
            // A new level starts with the ascension not done, as in the guided setup (D111)
            onLevel={(level) => {
              setCurrent({ level, ascended: false })
              setErrors((previous) => ({ ...previous, current: undefined }))
            }}
            onAscension={(ascended) => setCurrent((previous) => ({ ...previous, ascended }))}
          />
        </div>
        <div className="col-md-6">
          <LevelPicker
            id={`${idPrefix}-target`}
            label="Obiettivo"
            value={target}
            rules={rules}
            ascensionLabel={(level) => `Voglio fare l'ascensione al ${level}`}
            error={errors.target}
            onLevel={(level) => {
              setTarget({ level, ascended: false })
              setErrors((previous) => ({ ...previous, target: undefined }))
            }}
            onAscension={(ascended) => {
              setTarget((previous) => ({ ...previous, ascended }))
              setErrors((previous) => ({ ...previous, target: undefined }))
            }}
          />
        </div>
      </div>
      <div className="d-flex justify-content-end gap-2">
        {onCancel && (
          <button type="button" className="btn btn-outline-light" onClick={onCancel} disabled={isSubmitting}>
            Annulla
          </button>
        )}
        <button type="submit" className="btn btn-primary" aria-disabled={isSubmitting}>
          {isSubmitting ? 'Salvataggio in corso…' : submitLabel}
        </button>
      </div>
    </form>
  )
}

export default ProgressForm
