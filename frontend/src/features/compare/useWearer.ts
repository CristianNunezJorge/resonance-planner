import { useSearchParams } from 'react-router'
import type { CharacterSummary, GameRules } from '../catalog/types'
import { draftOf, rankOf } from '../progress/levels'
import type { LevelDraft } from '../progress/types'
import type { RosterEntry } from '../roster/types'
import { availableSideId } from './characterChoices'
import { parseSideId } from './compare'
import { levelOf, levelText, withValues } from './sideChoice'

const CHARACTER_PARAM = 'pg'
const LEVEL_PARAM = 'pg-livello'

/** The character that wears the things to compare, chosen in the address (D156). */
export interface Wearer {
  // As the address names it, empty when nobody is chosen
  sideId: string
  characterId: string
  // The one of the user, with its level of the roster
  isOwn: boolean
  level: LevelDraft
  rank: number
  // Null = the starting level
  change: (sideId: string, level: LevelDraft | null) => void
}

export function useWearer(characters: CharacterSummary[], entries: RosterEntry[], rules: GameRules): Wearer {
  const [params, setParams] = useSearchParams()
  const sideId = availableSideId(params.get(CHARACTER_PARAM) ?? '', characters, entries)
  const { characterId, isOwn } = parseSideId(sideId)
  const entry = isOwn ? entries.find((item) => item.characterId === characterId) : undefined
  const level =
    levelOf(params.get(LEVEL_PARAM), rules) ??
    (entry ? draftOf(entry.currentLevel, entry.currentRank, rules) : { level: rules.maxLevel, ascended: false })

  const change = (chosenId: string, chosenLevel: LevelDraft | null) =>
    setParams(
      (previous) =>
        withValues(previous, {
          [CHARACTER_PARAM]: chosenId,
          [LEVEL_PARAM]: chosenLevel && levelText(chosenLevel),
        }),
      { replace: true, preventScrollReset: true },
    )

  return { sideId, characterId, isOwn, level, rank: rankOf(level, rules), change }
}
