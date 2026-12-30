import type { CharacterDetail, CharacterSkill, GameRules, StatValues } from '../catalog/types'
import { draftOf, rankOf } from '../progress/levels'
import type { LevelDraft } from '../progress/types'
import { highestLevelOf, lowestLevelOf, skillLevelLabel, trackOf } from '../roster/build'
import type { RosterEntry, SavedBuild } from '../roster/types'
import type { SideChoice } from './sideChoice'

/** Who is on a side, as it comes from the server: the character, and the build when it is the one of the roster. */
export interface LoadedSide {
  detail: CharacterDetail
  own: SavedBuild | null
}

/**
 * One of the two characters to compare (D156): the one of the user, or the one of the catalog with everything at the
 * maximum, and then with what the user changes here. The roster stays as it is.
 */
export interface CompareSide extends LoadedSide {
  // Something is not as in the roster or in the catalog
  isCustom: boolean
  level: LevelDraft
  rank: number
  chainNodes: number
  // The level of every skill that has levels, by id
  skillLevels: Record<string, number>
  // Null until they are known
  stats: StatValues | null
}

export interface ComparePair {
  left: CompareSide
  right: CompareSide
}

const OWN_PREFIX = 'mio-'

/** "changli" is the one of the catalog, "mio-changli" the one of the user: this is also how the address names them. */
export function sideIdOf(characterId: string, isOwn: boolean): string {
  return isOwn ? OWN_PREFIX + characterId : characterId
}

export function parseSideId(sideId: string): { characterId: string; isOwn: boolean } {
  const isOwn = sideId.startsWith(OWN_PREFIX)
  return { characterId: isOwn ? sideId.slice(OWN_PREFIX.length) : sideId, isOwn }
}

export function leveledSkillsOf(detail: CharacterDetail): CharacterSkill[] {
  return detail.skills.filter((skill) => trackOf(skill) !== null)
}

/** The side with the choices of the user on top of the starting values. Its stats are added later (useCompareSide). */
export function resolveSide(
  { detail, own }: LoadedSide,
  entry: RosterEntry | undefined,
  choice: SideChoice,
  rules: GameRules,
): Omit<CompareSide, 'stats'> {
  const start =
    own && entry
      ? draftOf(entry.currentLevel, entry.currentRank, rules)
      : { level: rules.maxLevel, ascended: false }
  const level = choice.level ?? start
  const rank = rankOf(level, rules)
  const startNodes = own?.chainNodes ?? detail.resonanceChain.length
  const chainNodes = Math.min(choice.chainNodes ?? startNodes, detail.resonanceChain.length)
  const skills = leveledSkillsOf(detail)
  // A list that does not fit the character, written by hand in the address, does not count
  const chosenLevels = choice.skillLevels?.length === skills.length ? choice.skillLevels : null
  const skillLevels = Object.fromEntries(
    skills.map((skill, index) => {
      const wanted = chosenLevels?.[index] ?? startLevelOf(skill, own)
      // The ascension decides how far a skill can go: at a lower level the skills go down too, like in the game
      return [skill.id, Math.max(lowestLevelOf(skill), Math.min(wanted, highestLevelOf(skill, rank, detail)))]
    }),
  )
  const isCustom =
    level.level !== start.level ||
    level.ascended !== start.ascended ||
    chainNodes !== startNodes ||
    skills.some((skill) => skillLevels[skill.id] !== startLevelOf(skill, own))
  return { detail, own, isCustom, level, rank, chainNodes, skillLevels }
}

function startLevelOf(skill: CharacterSkill, own: SavedBuild | null): number {
  if (!own) {
    return skill.maxLevel ?? lowestLevelOf(skill)
  }
  return own.skills.find(({ skillId }) => skillId === skill.id)?.currentLevel ?? lowestLevelOf(skill)
}

export function sideLabel({ own, isCustom }: CompareSide): string {
  if (isCustom) {
    return own ? 'Dal tuo roster, modificato' : 'Dal catalogo, modificato'
  }
  return own ? 'Dal tuo roster' : 'Dal catalogo, al massimo'
}

export function isSameCharacter({ left, right }: ComparePair): boolean {
  return left.detail.id === right.detail.id
}

/** "Livello 6 di 10", "Sbloccata", "1 di 2". */
export function describeSkillLevel(skill: CharacterSkill, level: number): string {
  const label = skillLevelLabel(skill, level)
  return trackOf(skill) === 'MAIN_SKILL' ? `Livello ${label} di ${skill.maxLevel}` : label
}
