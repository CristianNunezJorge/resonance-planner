import type { CharacterDetail, CharacterSkill, SkillTrack } from '../catalog/types'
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

/** "Slash of Breaking Dawn"; a stat bonus has only its number. */
export function skillNameOf(skill: CharacterSkill): string {
  return skill.name ?? `Bonus alle statistiche ${skill.position}`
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
    case 'STAT_BONUS':
      return `${level} di ${skill.maxLevel}`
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

/** The echo of a slot with another rarity: a new echo aims at its maximum, one already there stays within it. */
export function withRarity(
  slot: number,
  echo: EchoProgress | undefined,
  rarity: number,
  maxLevel: number,
): EchoProgress {
  return {
    slot,
    rarity,
    currentLevel: Math.min(echo?.currentLevel ?? 0, maxLevel),
    targetLevel: Math.min(echo?.targetLevel ?? maxLevel, maxLevel),
  }
}
