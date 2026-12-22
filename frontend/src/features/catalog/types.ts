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
  // The illustration behind the card, for example "characters/banners/jinhsi.webp", and the point of it that stays
  // in view; both null when the character has no illustration (D142)
  banner: string | null
  bannerFocus: BannerFocus | null
}

// Percent of the width (x) and of the height (y) of the illustration, from 0 to 100
export interface BannerFocus {
  x: number
  y: number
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
}
