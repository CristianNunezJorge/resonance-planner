import { useRef } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import FormField from '../../components/FormField'
import type { GameRules } from '../catalog/types'
import { formatPlayTime, usualGoalOf } from '../progress/levels'
import { crystalsTyped, goalsLowered, playTimeChosen, unionLevelTyped, waveplateTyped } from './onboardingSlice'
import {
  CRYSTALS_KEY,
  PLAY_TIME_KEY,
  UNION_LEVEL_KEY,
  WAVEPLATE_KEY,
  idsOverUnionLevel,
  unionLevelOf,
} from './validation'

const PLAY_TIME_ERROR_ID = 'play-time-error'

interface StatusStepProps {
  rules: GameRules
}

// Step 3: the Waveplate and the Crystals the user has now, and how long they play every day (D20); then, if they
// want, the Union Level of the game (D149)
function StatusStep({ rules }: StatusStepProps) {
  const dispatch = useAppDispatch()
  const draft = useAppSelector((state) => state.onboarding)
  const { waveplate, crystals, playTimeMinutes, unionLevel, errors } = draft
  const playTimeError = errors[PLAY_TIME_KEY]
  const unionLevelRef = useRef<HTMLInputElement>(null)

  // With a low Union Level the usual goal, the maximum, cannot be reached: one button lowers every goal that is too
  // high, instead of sending the user back to change them one by one
  const typedLevel = unionLevelOf(unionLevel, rules)
  const highestGoal = usualGoalOf(typedLevel, rules)
  const tooHigh =
    typedLevel === null || idsOverUnionLevel(draft, 'current', typedLevel, rules).length > 0
      ? []
      : idsOverUnionLevel(draft, 'target', typedLevel, rules)

  const lowerGoals = () => {
    if (typedLevel === null) {
      return
    }
    // Also the characters unchosen meanwhile: the ones that share their levels must keep the same draft (D147)
    const everyDraft = { selected: Object.keys(draft.drafts), drafts: draft.drafts }
    const ids = idsOverUnionLevel(everyDraft, 'target', typedLevel, rules)
    dispatch(goalsLowered({ ids, target: highestGoal }))
    // The button is gone: the focus goes back to the number (WCAG 2.4.3)
    unionLevelRef.current?.focus()
  }

  return (
    <div>
      <FormField
        id="waveplate"
        label="Waveplate attuali"
        required
        inputMode="numeric"
        autoComplete="off"
        hint={`Il valore che vedi nel gioco, da 0 a ${rules.waveplate.max}.`}
        value={waveplate}
        onChange={(text) => dispatch(waveplateTyped(text))}
        error={errors[WAVEPLATE_KEY]}
      />
      <FormField
        id="crystals"
        label="Waveplate Crystals attuali"
        inputMode="numeric"
        autoComplete="off"
        hint={`Da 0 a ${rules.waveplateCrystals.max}. Se non ne hai, lascia 0.`}
        value={crystals}
        onChange={(text) => dispatch(crystalsTyped(text))}
        error={errors[CRYSTALS_KEY]}
      />
      <fieldset className="mb-3">
        <legend className="form-label fs-6">Quanto giochi al giorno?</legend>
        {rules.playTimeOptionsMinutes.map((minutes) => {
          const inputId = `play-time-${minutes}`
          return (
            <div className="form-check" key={minutes}>
              <input
                id={inputId}
                type="radio"
                name="play-time"
                className="form-check-input"
                value={minutes}
                checked={playTimeMinutes === minutes}
                onChange={() => dispatch(playTimeChosen(minutes))}
                aria-invalid={playTimeError ? true : undefined}
                aria-describedby={playTimeError ? PLAY_TIME_ERROR_ID : undefined}
              />
              <label htmlFor={inputId} className="form-check-label">
                {formatPlayTime(minutes)}
              </label>
            </div>
          )
        })}
        {playTimeError && (
          // Same colour as the error of the other fields (invalid-feedback): readable on the dark background (D70)
          <p id={PLAY_TIME_ERROR_ID} className="text-danger-emphasis small mt-1 mb-0">
            {playTimeError}
          </p>
        )}
      </fieldset>
      <FormField
        id="union-level"
        label="Livello Union (facoltativo)"
        inputMode="numeric"
        autoComplete="off"
        hint={`Il livello del tuo account nel gioco, da 1 a ${rules.maxUnionLevel}: decide le ricompense e fin dove possono salire i personaggi. Puoi scriverlo anche dopo, nel profilo.`}
        value={unionLevel}
        onChange={(text) => dispatch(unionLevelTyped(text))}
        error={errors[UNION_LEVEL_KEY]}
        inputRef={unionLevelRef}
      />
      {tooHigh.length > 0 && (
        <button type="button" className="btn btn-outline-light btn-sm mb-3" onClick={lowerGoals}>
          Porta gli obiettivi troppo alti al livello {highestGoal.level}
        </button>
      )}
    </div>
  )
}

export default StatusStep
