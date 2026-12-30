import { formatStat, statName } from '../catalog/echoStats'
import { formatNumber, formatPercent } from '../catalog/format'
import type { BuildStats, EquippedStatValues } from '../catalog/types'

/** The stats of a character, also while the effects of a rotation are on. */
type Equipped = Pick<BuildStats, 'stats' | 'bonuses'>

/** A stat of a character with what it wears, one row of a table. */
export interface StatRow {
  id: string
  // The name of the game (D71)
  label: string
  valueOf: (build: Equipped) => number
  format: (value: number) => string
}

const EQUIPPED_ROWS = [
  equippedRow('hp', 'HP', formatNumber),
  equippedRow('atk', 'ATK', formatNumber),
  equippedRow('def', 'DEF', formatNumber),
  equippedRow('critRate', 'Crit. Rate', formatPercent),
  equippedRow('critDmg', 'Crit. DMG', formatPercent),
  equippedRow('energyRegen', 'Energy Regen', formatPercent),
]

/** The rows for these characters: the stats that everyone has, and the bonuses that at least one has. */
export function statRowsOf(builds: (Equipped | null)[]): StatRow[] {
  const stats = new Set(builds.flatMap((build) => build?.bonuses.map(({ stat }) => stat) ?? []))
  return [...EQUIPPED_ROWS, ...[...stats].map(bonusRow)]
}

function equippedRow(id: keyof EquippedStatValues, label: string, format: StatRow['format']): StatRow {
  return { id, label, valueOf: ({ stats }) => stats[id], format }
}

function bonusRow(stat: string): StatRow {
  return {
    id: stat,
    label: statName(stat),
    // A bonus that a character does not have is zero, not something unknown
    valueOf: ({ bonuses }) => bonuses.find((bonus) => bonus.stat === stat)?.value ?? 0,
    format: (value) => formatStat({ stat, value }),
  }
}
