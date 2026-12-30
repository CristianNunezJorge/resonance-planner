import { formatStat, statName, substatCount } from '../catalog/echoStats'
import type { CharacterDetail, CharacterSkill, EchoSummary, SkillTrack } from '../catalog/types'
import type { EchoCatalog } from '../catalog/useEchoCatalog'
import { formatGameTerm } from '../catalog/format'
import type { EchoProgress, SkillProgress } from './types'

// Skills and echoes of a character while the user edits them (D145). The server checks everything again: here the
// choices are only the levels that exist, so a wrong one cannot be written

/** Now and goal, as the two selects of a row show them. */
export interface LevelPair {
  current: number
  target: number
}

export const ECHO_SLOTS = [1, 2, 3, 4, 5]

/** The track of the costs of a skill, or null for the skills without levels. */
export function trackOf(skill: CharacterSkill): SkillTrack | null {
  switch (skill.type) {
    case 'OUTRO_SKILL':
    case 'TUNE_BREAK':
      return null
    case 'INHERENT_SKILL':
    case 'STAT_BONUS':
      return skill.type
    default:
      return 'MAIN_SKILL'
  }
}

/** The five main skills start from level 1; the others are locked, level 0, until the first upgrade. */
export function lowestLevelOf(skill: CharacterSkill): number {
  return trackOf(skill) === 'MAIN_SKILL' ? 1 : 0
}

/** The highest level a rank allows: the steps are in order, each with the rank it needs. */
export function highestLevelOf(skill: CharacterSkill, rank: number, detail: CharacterDetail): number {
  const track = trackOf(skill)
  const steps = detail.skillCosts.filter((step) => step.track === track && step.minRank <= rank)
  if (track === 'INHERENT_SKILL') {
    // Each inherent skill has one step, with its own number
    return steps.some((step) => step.step === skill.position) ? 1 : 0
  }
  return Math.max(lowestLevelOf(skill), ...steps.map((step) => step.step))
}

/** "Slash of Breaking Dawn"; a stat bonus has no name, only its number and its stat. */
export function skillNameOf(skill: CharacterSkill): string {
  const stat = skill.statByLevel?.[0].stat
  return skill.name ?? `Bonus alle statistiche ${skill.position}${stat ? ` (${statName(stat)})` : ''}`
}

/** The kind of the skill next to its name: game terms stay in English (D71). */
export function skillKindOf(skill: CharacterSkill): string | null {
  return skill.name === null ? null : formatGameTerm(skill.type)
}

/** How a level is written in the select of a skill. */
export function skillLevelLabel(skill: CharacterSkill, level: number): string {
  switch (trackOf(skill)) {
    case 'INHERENT_SKILL':
      return level === 0 ? 'Da sbloccare' : 'Sbloccata'
    case 'STAT_BONUS': {
      const gain = skill.statByLevel?.[level - 1]
      return `${level} di ${skill.maxLevel}${gain ? ` (+${formatStat(gain)})` : ''}`
    }
    default:
      return String(level)
  }
}

/** The levels of every skill that has levels: the saved ones, or the first level. */
export function skillDraftOf(skills: CharacterSkill[], saved: SkillProgress[]): Record<string, LevelPair> {
  return Object.fromEntries(
    skills.map((skill) => {
      const found = saved.find((item) => item.skillId === skill.id)
      const lowest = lowestLevelOf(skill)
      return [skill.id, { current: found?.currentLevel ?? lowest, target: found?.targetLevel ?? lowest }]
    }),
  )
}

/** The skills to save: one that is at its first level and has no goal is not followed. */
export function skillsToSave(skills: CharacterSkill[], draft: Record<string, LevelPair>): SkillProgress[] {
  return skills
    .map((skill) => ({ skill, levels: draft[skill.id] }))
    .filter(({ skill, levels }) => levels.target > lowestLevelOf(skill))
    .map(({ skill, levels }) => ({ skillId: skill.id, currentLevel: levels.current, targetLevel: levels.target }))
}

/** A new level now brings the goal with it when the goal would be lower. */
export function withCurrent(levels: LevelPair, current: number): LevelPair {
  return { current, target: Math.max(current, levels.target) }
}

/** Whole numbers from the first to the last, both included. */
export function rangeOf(first: number, last: number): number[] {
  return Array.from({ length: Math.max(0, last - first + 1) }, (_, index) => first + index)
}

/** Which echo it is in the catalog, or null if the user did not write it. */
export function echoOf(echo: EchoProgress, catalog: EchoCatalog): EchoSummary | null {
  return catalog.echoes.find(({ id }) => id === echo.echoId) ?? null
}

export function canHaveRarity({ minRarity, maxRarity }: EchoSummary, rarity: number): boolean {
  return rarity >= minRarity && rarity <= maxRarity
}

/** An echo without what it is: only rarity and levels. */
export function withoutDetails(echo: EchoProgress): EchoProgress {
  return { ...echo, echoId: null, sonataId: null, mainStat: null, substats: [] }
}

/**
 * The echo with everything written, always in the same order, so two of them can be compared. The substats that its
 * level does not allow are left out: on the page they come back if the level goes up again before saving.
 */
export function echoToSave(echo: EchoProgress, catalog: EchoCatalog | null): EchoProgress {
  const substats = (echo.substats ?? []).map(({ stat, value }) => ({ stat, value }))
  return {
    slot: echo.slot,
    rarity: echo.rarity,
    currentLevel: echo.currentLevel,
    targetLevel: echo.targetLevel,
    echoId: echo.echoId ?? null,
    sonataId: echo.sonataId ?? null,
    mainStat: echo.mainStat ?? null,
    substats: catalog
      ? substats.slice(0, substatCount(catalog.rules, echo.rarity, echo.currentLevel))
      : substats,
  }
}

/** The echo of a slot with another rarity: a new echo aims at its maximum, one already there stays within it. */
export function withRarity(
  slot: number,
  echo: EchoProgress | undefined,
  rarity: number,
  maxLevel: number,
): EchoProgress {
  return {
    ...echo,
    slot,
    rarity,
    currentLevel: Math.min(echo?.currentLevel ?? 0, maxLevel),
    targetLevel: Math.min(echo?.targetLevel ?? maxLevel, maxLevel),
  }
}
