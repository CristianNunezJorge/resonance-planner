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
  // What a stat bonus gives at levels 1 and 2, null for the others (D156); missing while the previous backend answers
  statByLevel?: StatValue[] | null
}

export interface MaterialCost {
  materialId: string
  materialName: string
  quantity: number
}

// The materials of an ascension, done when the level reaches atLevel
export interface Ascension {
  toRank: number
  atLevel: number
  costs: MaterialCost[]
}

export type SkillTrack = 'MAIN_SKILL' | 'INHERENT_SKILL' | 'STAT_BONUS'

// A step of the skill tree: the level it reaches (for INHERENT_SKILL, the number of the skill) and the rank it needs
export interface SkillStep {
  track: SkillTrack
  step: number
  minRank: number
  costs: MaterialCost[]
}

export interface ResonanceChainNode {
  position: number
  name: string
  description: string
}

export interface StatValues {
  level: number
  hp: number
  atk: number
  def: number
}

// GET /api/game/characters/{id} (D145)
export interface CharacterDetail extends Omit<CharacterSummary, 'levelGroup'> {
  // Without weapon and echoes (D154); missing while the previous backend answers
  stats?: { levelOne: StatValues; maxLevel: StatValues } | null
  ascensions: Ascension[]
  skillCosts: SkillStep[]
  // In the order of the game, the stat bonuses at the end
  skills: CharacterSkill[]
  resonanceChain: ResonanceChainNode[]
}

// A line of a cost: a material, or the EXP in points
export interface CostLine {
  materialId: string
  name: string
  category: MaterialCategory
  quantity: number
}

// GET /api/game/characters/{id}/cost (D154): from level 1 to the maximum, levels and skills, together and apart
export interface CharacterCost {
  total: CostLine[]
  levels: CostLine[]
  skills: CostLine[]
}

/** The stats of a weapon at a level (D156): the secondary one is in percent. */
export interface WeaponStatValues {
  level: number
  atk: number
  secondary: number
}

/** The stats of a character with a weapon, without echoes (D156): the last three are in percent. */
export interface EquippedStatValues {
  hp: number
  atk: number
  def: number
  critRate: number
  critDmg: number
  energyRegen: number
}

// GET /api/game/weapons/{id} (D145)
export interface WeaponDetail extends WeaponSummary {
  // Null only if the server does not have them; missing while the previous backend answers
  stats?: { levelOne: WeaponStatValues; maxLevel: WeaponStatValues } | null
  effectName: string
  refinements: { refinement: number; description: string }[]
  ascensions: Ascension[]
}

export type EchoClass = 'COMMON' | 'ELITE' | 'OVERLORD' | 'CALAMITY'

export interface SonataRef {
  id: string
  name: string
  icon: string | null
}

export interface EchoSummary {
  id: string
  name: string
  // 1, 3 or 4
  cost: number
  echoClass: EchoClass
  minRarity: number
  maxRarity: number
  icon: string | null
  sonatas: SonataRef[]
}

// The codes of the stats of an echo, like "CRIT_RATE" (D156)
export type StatCode = string

// Points for HP, ATK and DEF, otherwise percent
export interface StatValue {
  stat: StatCode
  value: number
}

// What the stats of an echo can be (GET /api/game/echo-stats): the same rules the server checks with
export interface EchoStatRules {
  maxTotalCost: number
  // A new substat every this many levels
  levelsPerSubstat: number
  // By rarity, for example { "5": 5 }
  maxSubstats: Record<string, number>
  costs: { cost: number; mainStats: StatCode[] }[]
  // The possible values from the lowest
  substats: { stat: StatCode; values: number[] }[]
}

// An echo with its stats, as the server wants it to calculate them
export interface EchoStatsRequest {
  echoId: string
  rarity: number
  level: number
  mainStat: StatCode | null
  substats: StatValue[]
}

export interface EchoStats {
  mainStat: StatValue | null
  secondStat: StatValue
  // How near each one is to its highest value, in percent
  substats: (StatValue & { quality: number })[]
  // The same for all of them together, out of five: the ones that are missing count as zero
  quality: number
}

// What a character wears and unlocked: what is missing does not count
export interface BuildStatsRequest {
  level: number
  rank: number
  // Without the refinement, the effect of the weapon does not count
  weapon: { weaponId: string; level: number; rank: number; refinement: number } | null
  // The one in slot 1 is the main one
  echoes: (EchoStatsRequest & { slot: number; sonataId: string | null })[]
  skills?: { skillId: string; level: number }[]
  chainNodes?: number
  // Only to know the damage too; the resistance is in percent
  enemy?: Enemy | null
  // Null, or without moves: every move that deals damage counts once
  rotation?: RotationRequest | null
  // The others of the team, to know what they give to this one. Empty for a team of one, null out of a team
  companions?: CompanionRequest[]
}

export type CompanionRequest = Omit<BuildStatsRequest, 'enemy' | 'rotation' | 'companions'> & {
  characterId: string
  // It leaves the field right before: only so it gives its effects for the next one
  entersBefore: boolean
}

/** The moves to add up, in phases: each one has its own effects on (D156). */
export interface RotationRequest {
  phases: {
    moves: { moveId: string; times: number }[]
    effects: { effectId: string; stacks: number }[]
    bonuses: { kind: ModifierKind; stat: StatCode | null; value: number }[]
  }[]
  seconds: number | null
}

export interface Enemy {
  level: number
  resistance: number
}

export interface BuildStats {
  stats: EquippedStatValues
  // Healing and damage bonuses, only the ones the character has
  bonuses: StatValue[]
  // The bonuses that are always on, already in the stats; missing, like the sets, while the previous backend answers
  counted?: CountedBonus[]
  sonatas?: WornSonata[]
  // Null without an enemy; missing while the previous backend answers
  damage?: MoveDamage[] | null
  rotation?: RotationDamage | null
  effects?: ConditionalEffect[] | null
}

/** The damage of a rotation, on average between normal and critical hits. */
export interface RotationDamage {
  total: number
  // Null when the rotation has no duration
  perSecond: number | null
  phases: PhaseDamage[]
  // Every move only once, with its part of the total in percent
  moves: { moveId: string; times: number; total: number; share: number }[]
}

/** A phase, with the stats of the character while its effects are on. */
export interface PhaseDamage {
  total: number
  stats: EquippedStatValues
  bonuses: StatValue[]
  // The average is of one time
  moves: { moveId: string; times: number; average: number; total: number }[]
}

/** An effect with a condition: in a rotation who plays switches it on. */
export interface ConditionalEffect {
  id: string
  source: BonusSource
  name: string | null
  number: number | null
  // The text of the game, which also says the condition
  text: string
  // For who has it, for the whole team, for everyone else, or only for who enters after
  target: 'SELF' | 'TEAM' | 'OTHERS' | 'NEXT'
  // The companion that gives it, null for the ones of the character; missing, like the next two, while the previous
  // backend answers
  giverId?: string | null
  // Who gives it has two modes that exclude each other, and this effect needs this one
  mode?: string | null
  // Only the strongest effect of the same group counts, null when it is the only one
  group?: string | null
  // How many times it can count together
  maxStacks: number
  // It has no condition: it already counts, and cannot be switched off
  isAlwaysOn: boolean
  modifiers: EffectModifier[]
}

export type ModifierKind =
  | 'STAT'
  | 'DAMAGE_BONUS'
  | 'AMPLIFICATION'
  | 'DEF_IGNORE'
  | 'RES_REDUCTION'
  | 'CRIT_RATE'
  | 'CRIT_DMG'
  | 'MULTIPLIER'
  | 'COUNTS_AS'

/** What an effect changes: the value is for one time. */
export interface EffectModifier {
  kind: ModifierKind
  // Only for STAT
  stat: StatCode | null
  // Only for these attacks, this element or some moves; for COUNTS_AS, the type that the move becomes
  attack: string | null
  element: GameElement | null
  isForSomeMoves: boolean
  // Null for COUNTS_AS
  value: number | null
  // The stat that makes the value grow up to its highest one, null when it is always the same
  growsWith: StatCode | null
  max: number | null
}

export type MoveKind = 'DAMAGE' | 'HEALING' | 'SHIELD' | 'NOT_COUNTED'

/** What a move of a character does (D156): the values are already with its stats and bonuses. */
export interface MoveDamage {
  // To put it in a rotation; missing while the previous backend answers
  id?: string
  // Null for the main echo
  skill: SkillType | null
  name: string
  // NOT_COUNTED: it depends on the fight, so there is only the multiplier
  kind: MoveKind
  // The type of attack, which decides the bonus; null, like the element, when it deals no damage
  attack: string | null
  coordinated: boolean
  element: GameElement | null
  stat: string | null
  // Null for the Outro Skills and the echoes, which have no levels here
  level: number | null
  // Written like in the game: "9.79%*4+39.15%"
  multiplier: string
  increases: MoveIncrease[]
  // Without a critical hit; the only value of healing and shields
  amount: number | null
  crit: number | null
  average: number | null
}

/** What makes a multiplier bigger: by a part of itself (percent) or by a sum (points). */
export interface MoveIncrease {
  source: BonusSource
  number: number
  percent: number | null
  points: number | null
}

export type BonusSource =
  | 'WEAPON'
  | 'SONATA'
  | 'MAIN_ECHO'
  | 'MAIN_SKILL'
  | 'INHERENT_SKILL'
  | 'STAT_BONUS'
  | 'CHAIN_NODE'

export interface CountedBonus {
  source: BonusSource
  // Null for the stat bonuses of the skill tree
  name: string | null
  // The pieces of a set, or the number of a node of the chain
  number: number | null
  bonuses: StatValue[]
}

// A set of the echoes that a character wears, only with the effects that they turn on
export interface WornSonata extends Sonata {
  pieces: number
}

// GET /api/game/echoes/{id} (D145): a rarity is missing when its text is not known yet
export interface EchoDetail extends EchoSummary {
  // At the highest rarity and level; missing while the previous backend answers
  stats?: { level: number; mainStats: StatValue[]; secondStat: StatValue }
  skills: { rarity: number; description: string }[]
}

// A set of echoes, with what it gives for each number of pieces
export interface Sonata {
  id: string
  name: string
  icon: string | null
  effects: { pieces: number; description: string }[]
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
