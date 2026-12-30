import { lowestLevelOf, skillLevelLabel, trackOf } from '../roster/build'
import type { SavedBuild } from '../roster/types'
import type { CharacterDetail, CharacterSkill, StatValues } from './types'

/** One of the two characters to compare (D154): as the user has it, or as in the catalog, with everything at the top. */
export interface CompareSide {
  detail: CharacterDetail
  // Null for a character of the catalog
  own: SavedBuild | null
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

export function sideLabel(side: CompareSide): string {
  return side.own ? 'Dal tuo roster' : 'Catalogo, al massimo'
}

export function isSameCharacter({ left, right }: ComparePair): boolean {
  return left.detail.id === right.detail.id
}

export function statsOf(side: CompareSide): StatValues | null {
  return (side.own ? side.own.stats : side.detail.stats?.maxLevel) ?? null
}

export function activeNodesOf(side: CompareSide): number {
  return side.own?.chainNodes ?? side.detail.resonanceChain.length
}

/** The level of a skill on this side; null for the skills without levels. */
export function skillLevelOf(side: CompareSide, skill: CharacterSkill): number | null {
  if (trackOf(skill) === null) {
    return null
  }
  if (!side.own) {
    return skill.maxLevel
  }
  return side.own.skills.find(({ skillId }) => skillId === skill.id)?.currentLevel ?? lowestLevelOf(skill)
}

/** "Livello 6 di 10", "Sbloccata", "1 di 2". */
export function describeSkillLevel(skill: CharacterSkill, level: number): string {
  const label = skillLevelLabel(skill, level)
  return trackOf(skill) === 'MAIN_SKILL' ? `Livello ${label} di ${skill.maxLevel}` : label
}
