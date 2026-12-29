import type { GameRules } from '../catalog/types'
import { highestRankOf, isLowerThan, rankOf } from '../progress/levels'
import { CRYSTALS_KEY, WAVEPLATE_KEY, isWholeNumberUpTo, validateWaveplate } from '../waveplate/validation'
import type { DraftState, Step } from './types'

// The checks that the page does before each step, so the user sees what to fix without waiting for the server.
// They repeat the rules that the server applies (D104, D105): the server decides, and its messages come back to the
// same fields (failureMapping.ts). Every error is stored under a key that names a field of the page.

export type FieldErrors = Record<string, string>

export const CHARACTERS_KEY = 'characters'
// The keys of the Waveplate fields are shared with the calendar (validation of the waveplate feature)
export { CRYSTALS_KEY, WAVEPLATE_KEY }
export const PLAY_TIME_KEY = 'playTimeMinutes'
export const UNION_LEVEL_KEY = 'unionLevel'

export function progressKey(characterId: string, side: 'current' | 'target'): string {
  return `progress.${characterId}.${side}`
}

/** Step 1: at least one character. */
export function validateSelection(selected: string[]): FieldErrors {
  return selected.length === 0 ? { [CHARACTERS_KEY]: 'Scegli almeno un personaggio.' } : {}
}

/** Step 2: the goal of a chosen character cannot be lower than where it is now. */
export function validateProgress(
  selected: string[],
  drafts: DraftState['drafts'],
  rules: GameRules,
): FieldErrors {
  const errors: FieldErrors = {}
  for (const id of selected) {
    const draft = drafts[id]
    if (draft && isLowerThan(draft.target, draft.current, rules)) {
      errors[progressKey(id, 'target')] = "L'obiettivo non può essere più basso della situazione attuale."
    }
  }
  return errors
}

/** The Union Level typed by the user, or null when it is empty or does not exist in the game. */
export function unionLevelOf(text: string, rules: GameRules): number | null {
  const typed = text.trim()
  return isWholeNumberUpTo(typed, rules.maxUnionLevel) && Number(typed) >= 1 ? Number(typed) : null
}

/** The chosen characters that have on this side a rank that the Union Level does not allow (D145). */
export function idsOverUnionLevel(
  draft: Pick<DraftState, 'selected' | 'drafts'>,
  side: 'current' | 'target',
  unionLevel: number,
  rules: GameRules,
): string[] {
  const highestRank = highestRankOf(unionLevel, rules)
  return draft.selected.filter((id) => {
    const levels = draft.drafts[id]
    return levels !== undefined && rankOf(levels[side], rules) > highestRank
  })
}

// The Union Level is optional; a written one must exist and allow the levels chosen in the step before
function unionLevelProblem(draft: DraftState, rules: GameRules): string | null {
  if (draft.unionLevel.trim() === '') {
    return null
  }
  const unionLevel = unionLevelOf(draft.unionLevel, rules)
  if (unionLevel === null) {
    return `Inserisci un numero intero da 1 a ${rules.maxUnionLevel}, o lascia vuoto.`
  }
  if (idsOverUnionLevel(draft, 'current', unionLevel, rules).length > 0) {
    return `Con il livello Union ${unionLevel} un personaggio non può avere il livello attuale che hai scritto: controlla i due numeri.`
  }
  if (idsOverUnionLevel(draft, 'target', unionLevel, rules).length > 0) {
    const highestLevel = rules.ascensionLevels[highestRankOf(unionLevel, rules)]
    return `Con il livello Union ${unionLevel} i personaggi arrivano al massimo al livello ${highestLevel}: abbassa gli obiettivi o controlla il numero.`
  }
  return null
}

/** Step 3: the Waveplate (required), the Crystals (empty means zero), the play time and the Union Level (optional). */
export function validateStatus(draft: DraftState, rules: GameRules): FieldErrors {
  const errors: FieldErrors = validateWaveplate(draft, rules)
  if (draft.playTimeMinutes === null) {
    errors[PLAY_TIME_KEY] = 'Scegli quanto giochi al giorno.'
  }
  const unionLevelError = unionLevelProblem(draft, rules)
  if (unionLevelError !== null) {
    errors[UNION_LEVEL_KEY] = unionLevelError
  }
  return errors
}

export function validateStep(step: Step, draft: DraftState, rules: GameRules): FieldErrors {
  switch (step) {
    case 1:
      return validateSelection(draft.selected)
    case 2:
      return validateProgress(draft.selected, draft.drafts, rules)
    case 3:
      return validateStatus(draft, rules)
  }
}
