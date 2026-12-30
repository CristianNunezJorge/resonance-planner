import { formatNumber, formatPercent } from './format'
import type { EchoStatRules, EchoSummary, StatCode, StatValue } from './types'

// The stats of the echoes (D156): their names, which stay in English like in the game (D71), and what an echo can have

const POINT_STATS: Record<StatCode, string> = { HP: 'HP', ATK: 'ATK', DEF: 'DEF' }

const PERCENT_STATS: Record<StatCode, string> = {
  HP_PERCENT: 'HP%',
  ATK_PERCENT: 'ATK%',
  DEF_PERCENT: 'DEF%',
  CRIT_RATE: 'Crit. Rate',
  CRIT_DMG: 'Crit. DMG',
  ENERGY_REGEN: 'Energy Regen',
  HEALING_BONUS: 'Healing Bonus',
  GLACIO_DMG: 'Glacio DMG Bonus',
  FUSION_DMG: 'Fusion DMG Bonus',
  ELECTRO_DMG: 'Electro DMG Bonus',
  AERO_DMG: 'Aero DMG Bonus',
  SPECTRO_DMG: 'Spectro DMG Bonus',
  HAVOC_DMG: 'Havoc DMG Bonus',
  BASIC_ATTACK_DMG: 'Basic Attack DMG Bonus',
  HEAVY_ATTACK_DMG: 'Heavy Attack DMG Bonus',
  RESONANCE_SKILL_DMG: 'Resonance Skill DMG Bonus',
  RESONANCE_LIBERATION_DMG: 'Resonance Liberation DMG Bonus',
  // Never on an echo: only from the effects that are always on
  ECHO_SKILL_DMG: 'Echo Skill DMG Bonus',
  COORDINATED_ATTACK_DMG: 'Coordinated Attack DMG Bonus',
  OUTRO_SKILL_DMG: 'Outro Skill DMG Bonus',
  ALL_ELEMENTS_DMG: 'All-Attribute DMG Bonus',
}

export function statName(stat: StatCode): string {
  return POINT_STATS[stat] ?? PERCENT_STATS[stat] ?? stat
}

export function isPointStat(stat: StatCode): boolean {
  return stat in POINT_STATS
}

/** 150 → "150" for the stats in points, 22 → "22,0%" for the others. */
export function formatStat({ stat, value }: StatValue): string {
  return isPointStat(stat) ? formatNumber(value) : formatPercent(value)
}

export function mainStatsOf(rules: EchoStatRules, cost: number): StatCode[] {
  return rules.costs.find((item) => item.cost === cost)?.mainStats ?? []
}

export function valuesOf(rules: EchoStatRules, stat: StatCode): number[] {
  return rules.substats.find((item) => item.stat === stat)?.values ?? []
}

/** How many substats an echo can have at a level: one every five levels, up to the maximum of its rarity. */
export function substatCount(rules: EchoStatRules, rarity: number, level: number): number {
  return Math.min(rules.maxSubstats[rarity] ?? 0, Math.floor(level / rules.levelsPerSubstat))
}

/** The rarities of an echo, from the highest. */
export function raritiesOf({ minRarity, maxRarity }: EchoSummary): number[] {
  return Array.from({ length: maxRarity - minRarity + 1 }, (_, index) => maxRarity - index)
}

/** The echoes to choose from, by cost: the list of the catalog starts from the highest one. */
export function echoGroups(echoes: EchoSummary[]) {
  const costs = [...new Set(echoes.map(({ cost }) => cost))]
  return costs.map((cost) => ({
    label: `Costo ${cost}`,
    options: echoes.filter((echo) => echo.cost === cost).map(({ id, name, icon }) => ({ value: id, label: name, icon })),
  }))
}
