import { useRef, useState, type FormEvent } from 'react'
import type { RequestFailure } from '../../api/client'
import SelectField from '../../components/SelectField'
import { useFocusOnFailure } from '../../components/useFocusOnFailure'
import { useFocusOnOpen } from '../../components/useFocusOnOpen'
import type { CharacterSummary, GameRules, WeaponSummary, WeaponType } from '../catalog/types'
import LevelPicker from '../progress/LevelPicker'
import { draftOf, isLowerThan, rankOf } from '../progress/levels'
import type { LevelDraft } from '../progress/types'
import type { NewWeapon, OwnedWeapon } from './types'
import WeaponChoice from './WeaponChoice'
import { REFINEMENTS, rulesForWeapon } from './weapons'

interface WeaponFormProps {
  // Prefix of the ids of the controls, unique in the page
  idPrefix: string
  rules: GameRules
  weapons: WeaponSummary[]
  // The copy to change, or undefined to add one: only then the weapon is chosen
  owned?: OwnedWeapon
  // Only the weapons of this type can be chosen: the one of the character of the page
  weaponType?: WeaponType
  // Who uses the weapon, already decided; otherwise the form asks it among usersOf
  characterId?: string
  usersOf?: (weapon: WeaponSummary | undefined) => CharacterSummary[]
  submitLabel: string
  // Another change of the same weapon is being saved: this form waits, or one would overwrite the other
  isBlocked?: boolean
  // Answers null when the server saved, or the failure to show
  onSubmit: (weapon: NewWeapon) => Promise<RequestFailure | null>
  onCancel?: () => void
}

interface FormErrors {
  weaponId?: string
  characterId?: string
  refinement?: string
  current?: string
  target?: string
}

const NOBODY = ''
const NO_USERS: CharacterSummary[] = []
const FIRST_LEVEL: LevelDraft = { level: 1, ascended: false }

// The fields of the API that belong to each control of the form
function errorsOf({ fields = {} }: RequestFailure): FormErrors {
  return {
    weaponId: fields.weaponId,
    characterId: fields.characterId,
    refinement: fields.refinement,
    current: fields.currentLevel ?? fields.currentRank,
    target: fields.targetLevel ?? fields.targetRank,
  }
}

function lowered(draft: LevelDraft, maxLevel: number): LevelDraft {
  return draft.level > maxLevel ? { level: maxLevel, ascended: false } : draft
}

// A weapon to add or to change (D145, D149): which one, who uses it, refinement, level now and goal. The page checks
// what it can before; the server checks everything again.
function WeaponForm({
  idPrefix,
  rules,
  weapons,
  owned,
  weaponType,
  characterId: fixedCharacterId,
  usersOf,
  submitLabel,
  isBlocked = false,
  onSubmit,
  onCancel,
}: WeaponFormProps) {
  const [weaponId, setWeaponId] = useState(owned?.weaponId ?? '')
  const weapon = weapons.find((item) => item.id === weaponId)
  const weaponRules = rulesForWeapon(rules, weapon)
  const [chosenUserId, setChosenUserId] = useState(owned?.characterId ?? NOBODY)
  const [refinement, setRefinement] = useState(owned?.refinement ?? 1)
  const [current, setCurrent] = useState(() =>
    owned ? draftOf(owned.currentLevel, owned.currentRank, weaponRules) : FIRST_LEVEL,
  )
  const [target, setTarget] = useState<LevelDraft>(() =>
    owned ? draftOf(owned.targetLevel, owned.targetRank, weaponRules) : { level: rules.maxLevel, ascended: false },
  )
  const [errors, setErrors] = useState<FormErrors>({})
  const [generalError, setGeneralError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [failedAttempts, setFailedAttempts] = useState(0)
  const formRef = useRef<HTMLFormElement>(null)
  useFocusOnFailure(formRef, failedAttempts)
  useFocusOnOpen(formRef, onCancel !== undefined)

  const users = usersOf?.(weapon) ?? NO_USERS
  // Who got another weapon meanwhile, or cannot use the one chosen now, is not in the list anymore
  const characterId = users.some((user) => user.id === chosenUserId) ? chosenUserId : NOBODY
  const clearError = (name: keyof FormErrors) => setErrors((previous) => ({ ...previous, [name]: undefined }))

  const fail = (nextErrors: FormErrors, message: string | null) => {
    setErrors(nextErrors)
    setGeneralError(message)
    setFailedAttempts((attempts) => attempts + 1)
  }

  // Another weapon can have another maximum and another type: the levels follow it
  const chooseWeapon = (id: string) => {
    const chosen = weapons.find((item) => item.id === id)
    const { maxLevel } = rulesForWeapon(rules, chosen)
    setWeaponId(id)
    setCurrent(lowered(current, maxLevel))
    setTarget(target.level === weaponRules.maxLevel ? { level: maxLevel, ascended: false } : lowered(target, maxLevel))
    clearError('weaponId')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting || isBlocked) {
      return
    }
    const found: FormErrors = {}
    if (weaponId === '') {
      found.weaponId = "Scegli un'arma."
    }
    if (isLowerThan(target, current, weaponRules)) {
      found.target = "L'obiettivo non può essere più basso della situazione attuale."
    }
    if (found.weaponId || found.target) {
      fail(found, null)
      return
    }
    setIsSubmitting(true)
    setErrors({})
    setGeneralError(null)
    const failure = await onSubmit({
      weaponId,
      characterId: fixedCharacterId ?? (characterId === NOBODY ? null : characterId),
      refinement,
      currentLevel: current.level,
      currentRank: rankOf(current, weaponRules),
      targetLevel: target.level,
      targetRank: rankOf(target, weaponRules),
    })
    setIsSubmitting(false)
    if (failure) {
      const fieldErrors = errorsOf(failure)
      // The character of the page has no field here: its problem goes in the alert
      const hidden = fixedCharacterId === undefined ? undefined : fieldErrors.characterId
      const isAboutAField = Object.values(fieldErrors).some((message) => message !== undefined && message !== hidden)
      fail(fieldErrors, hidden ?? (isAboutAField ? null : failure.message))
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="border rounded p-3 mb-3">
      {generalError && (
        <div role="alert" tabIndex={-1} className="alert alert-danger">
          {generalError}
        </div>
      )}
      {!owned && (
        <WeaponChoice
          idPrefix={idPrefix}
          weapons={weapons}
          weaponType={weaponType}
          value={weaponId}
          onChange={chooseWeapon}
          error={errors.weaponId}
        />
      )}
      <div className="row gx-3">
        {usersOf && (
          <div className="col-md-8">
            <SelectField
              id={`${idPrefix}-user`}
              label="Chi la usa"
              value={characterId}
              onChange={(value) => {
                setChosenUserId(value)
                clearError('characterId')
              }}
              options={[
                { value: NOBODY, label: 'Nessuno' },
                ...users.map((user) => ({ value: user.id, label: user.name })),
              ]}
              hint="I personaggi del tuo roster con questo tipo di arma e senza un'altra."
              error={errors.characterId}
            />
          </div>
        )}
        <div className="col-md-4">
          <SelectField
            id={`${idPrefix}-refinement`}
            label="Affinamento"
            value={String(refinement)}
            onChange={(value) => setRefinement(Number(value))}
            options={REFINEMENTS.map((value) => ({ value: String(value), label: String(value) }))}
            error={errors.refinement}
          />
        </div>
      </div>
      <div className="row g-3">
        <div className="col-md-6">
          <LevelPicker
            id={`${idPrefix}-current`}
            label="Livello attuale"
            value={current}
            rules={weaponRules}
            ascensionLabel={(level) => `Ho già fatto l'ascensione al ${level}`}
            error={errors.current}
            onLevel={(level) => {
              setCurrent({ level, ascended: false })
              clearError('current')
            }}
            onAscension={(ascended) => setCurrent({ ...current, ascended })}
          />
        </div>
        <div className="col-md-6">
          <LevelPicker
            id={`${idPrefix}-target`}
            label="Obiettivo"
            value={target}
            rules={weaponRules}
            ascensionLabel={(level) => `Voglio fare l'ascensione al ${level}`}
            error={errors.target}
            onLevel={(level) => {
              setTarget({ level, ascended: false })
              clearError('target')
            }}
            onAscension={(ascended) => {
              setTarget({ ...target, ascended })
              clearError('target')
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
        {/* Not disabled while it saves: the focus must stay on it (WCAG 2.4.3) */}
        <button type="submit" className="btn btn-primary" aria-disabled={isSubmitting || isBlocked}>
          {isSubmitting ? 'Salvataggio in corso…' : submitLabel}
        </button>
      </div>
    </form>
  )
}

export default WeaponForm
