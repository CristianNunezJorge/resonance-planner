import type { MaterialCategory, StatCode, StatValue, StatValues } from '../catalog/types'

// Shapes of the roster, inventory and farming APIs (docs/05-api.md, D104, D108, D112)

export interface Progress {
  currentLevel: number
  currentRank: number
  targetLevel: number
  targetRank: number
}

export interface RosterEntry extends Progress {
  characterId: string
}

// A material that is needed; the EXP is the line "character-exp", in points (D112)
export interface MaterialNeed {
  materialId: string
  name: string
  category: MaterialCategory
  required: number
  owned: number
  missing: number
}

export interface SourceRuns {
  farmingSourceId: string
  name: string
  runs: number
  waveplates: number
  minutes: number
}

export interface FarmingTotals {
  waveplates: number
  minutes: number
  // null when the user has not chosen a daily play time yet
  estimatedDays: number | null
}

export interface FarmingPlan {
  materials: MaterialNeed[]
  sources: SourceRuns[]
  totals: FarmingTotals
  containsEstimates: boolean
}

// The same calculation for one character, as if the whole inventory were for it (D112, point 7)
export interface CharacterRequirements extends FarmingPlan {
  characterId: string
  completionPercent: number
}

export interface InventoryItem {
  materialId: string
  quantity: number
}

// Skills, echoes and chain of a character of the roster, read and saved together (D145). A skill that is not in the
// list is at its first level and is not followed
export interface SkillProgress {
  skillId: string
  currentLevel: number
  targetLevel: number
}

export interface EchoProgress {
  // From 1 to 5
  slot: number
  rarity: number
  currentLevel: number
  targetLevel: number
  // Which echo it is, its set and its stats, all optional (D156); missing also while the previous backend answers
  echoId?: string | null
  sonataId?: string | null
  mainStat?: StatCode | null
  substats?: StatValue[]
}

// An echo of any character of the user, to choose it in a comparison (D156)
export interface OwnedEcho {
  characterId: string
  slot: number
  echoId: string
  sonataId: string | null
  rarity: number
  // The level of now
  level: number
  mainStat: StatCode | null
  substats: StatValue[]
}

export interface CharacterBuild {
  chainNodes: number
  skills: SkillProgress[]
  echoes: EchoProgress[]
}

// What the server answers: also the base stats at the level of now (D154); missing while the previous backend answers
export interface SavedBuild extends CharacterBuild {
  stats?: StatValues | null
}

// What the user chooses about a weapon: who uses it (null = nobody), refinement, level and goal (D145)
export interface WeaponProgress extends Progress {
  characterId: string | null
  // From 1 to 5
  refinement: number
}

export interface NewWeapon extends WeaponProgress {
  // The weapon of the catalog
  weaponId: string
}

export interface OwnedWeapon extends NewWeapon {
  // The copy of the user: the same weapon can be owned more than once
  id: number
}
