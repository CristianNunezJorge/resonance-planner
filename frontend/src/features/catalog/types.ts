// Shapes of the public catalog API (/api/game/**)

// Not called Element, to avoid hiding the DOM type with the same name
export type GameElement = 'AERO' | 'ELECTRO' | 'FUSION' | 'GLACIO' | 'HAVOC' | 'SPECTRO'

export type WeaponType = 'BROADBLADE' | 'SWORD' | 'PISTOLS' | 'GAUNTLETS' | 'RECTIFIER'

export interface CharacterSummary {
  id: string
  name: string
  element: GameElement
  weaponType: WeaponType
  rarity: number
  role: string
  // The same for the characters that share level and goal, like the four Rovers; null for the others (D147)
  levelGroup: string | null
  // Path inside public/, for example "characters/jinhsi.webp" (D30)
  icon: string | null
}

export interface WeaponSummary {
  id: string
  name: string
  weaponType: WeaponType
  // Stars, from 1 to 5
  rarity: number
  secondaryStat: string | null
  icon: string | null
  // 70 for the weapons with 1 and 2 stars, 90 for the others; missing while the previous backend answers
  maxLevel?: number
}

export type SkillType =
  | 'NORMAL_ATTACK'
  | 'RESONANCE_SKILL'
  | 'FORTE_CIRCUIT'
  | 'RESONANCE_LIBERATION'
  | 'INTRO_SKILL'
  | 'OUTRO_SKILL'
  | 'TUNE_BREAK'
  | 'INHERENT_SKILL'
  | 'STAT_BONUS'

export interface CharacterSkill {
  id: string
  type: SkillType
  // The number among the skills of the same type, from 1
  position: number
  // Null for the stat bonuses, which have no name in the sources (D145)
  name: string | null
  description: string | null
  // Null for the skills without levels, like the Outro Skill
  maxLevel: number | null
}

export type SkillTrack = 'MAIN_SKILL' | 'INHERENT_SKILL' | 'STAT_BONUS'

// A step of the skill tree: the level it reaches (for INHERENT_SKILL, the number of the skill) and the rank it needs
export interface SkillStep {
  track: SkillTrack
  step: number
  minRank: number
}

export interface ResonanceChainNode {
  position: number
  name: string
  description: string
}

// The parts of GET /api/game/characters/{id} that the app uses (D145)
export interface CharacterDetail {
  id: string
  skillCosts: SkillStep[]
  // In the order of the game, the stat bonuses at the end
  skills: CharacterSkill[]
  resonanceChain: ResonanceChainNode[]
}

export type MaterialCategory =
  | 'CREDIT'
  | 'CHARACTER_EXP'
  | 'WEAPON_EXP'
  | 'ECHO_EXP'
  | 'ENEMY_DROP'
  | 'FORGERY_DROP'
  | 'BOSS_DROP'
  | 'WEEKLY_BOSS_DROP'
  | 'LOCAL_SPECIALTY'
  | 'TUNER'

export interface MaterialSummary {
  id: string
  name: string
  category: MaterialCategory
  // Only for the materials that give EXP: the points of one
  exp: number | null
  // The family and the grade (1-4) of the materials synthesized 3 to 1; both null for the others (D145)
  series: string | null
  tier: number | null
  icon: string | null
}

// Rules of the game that the frontend needs (GET /api/game/rules): the same numbers the backend checks with
export interface Regeneration {
  max: number
  regenMinutes: number
}

export interface GameRules {
  waveplate: Regeneration
  waveplateCrystals: Regeneration
  // The levels where an ascension is needed, for example [20, 40, 50] (D34)
  ascensionLevels: number[]
  maxLevel: number
  playTimeOptionsMinutes: number[]
  // The day from which the offset of a recurring event is counted (D29), as "2026-10-01"
  demoEventsAnchorDate: string
  maxUnionLevel: number
  // The lowest Union Level of each ascension rank, from rank 0, for example [1, 10, 20] (D145)
  minUnionLevelByRank: number[]
  // The highest level of an echo of each rarity, for example { "5": 25 }; missing while the previous backend answers
  echoMaxLevels?: Record<string, number>
}
