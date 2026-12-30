import { formatStat, statName } from '../catalog/echoStats'
import { formatNumber, formatPercent } from '../catalog/format'
import type { BuildStats, EquippedStatValues, StatValues } from '../catalog/types'
import { CompareNumberRow } from './CompareTable'

type Pair<T> = [T, T]

// The names of the game (D71)
const EQUIPPED_STATS: { key: keyof EquippedStatValues; label: string; format: (value: number) => string }[] = [
  { key: 'hp', label: 'HP', format: formatNumber },
  { key: 'atk', label: 'ATK', format: formatNumber },
  { key: 'def', label: 'DEF', format: formatNumber },
  { key: 'critRate', label: 'Crit. Rate', format: formatPercent },
  { key: 'critDmg', label: 'Crit. DMG', format: formatPercent },
  { key: 'energyRegen', label: 'Energy Regen', format: formatPercent },
]

interface BuildStatRowsProps {
  // Null until they are known, or when they cannot be calculated
  builds: Pair<BuildStats | null>
  isLoading: boolean
  // The base stats, to write under HP, ATK and DEF
  base?: Pair<StatValues | null>
}

// The stats of two characters, or of one with two different things, one row for each stat
function BuildStatRows({ builds, isLoading, base }: BuildStatRowsProps) {
  const [first, second] = builds
  const bonuses = isLoading ? [] : [...(first?.bonuses ?? []), ...(second?.bonuses ?? [])]
  // A bonus that the character does not have is zero, not something unknown
  const bonusOf = (build: BuildStats | null, stat: string) =>
    build && (build.bonuses.find((bonus) => bonus.stat === stat)?.value ?? 0)
  const baseOf = (stats: StatValues | null | undefined, key: keyof EquippedStatValues) => {
    const value = key === 'hp' || key === 'atk' || key === 'def' ? stats?.[key] : undefined
    return value === undefined ? undefined : `di base ${formatNumber(value)}`
  }

  return (
    <>
      {EQUIPPED_STATS.map(({ key, label, format }) => (
        <CompareNumberRow
          key={key}
          label={<span lang="en">{label}</span>}
          values={[first?.stats[key] ?? null, second?.stats[key] ?? null]}
          format={format}
          notes={[baseOf(base?.[0], key), baseOf(base?.[1], key)]}
          isLoading={isLoading}
        />
      ))}
      {[...new Set(bonuses.map(({ stat }) => stat))].map((stat) => (
        <CompareNumberRow
          key={stat}
          label={<span lang="en">{statName(stat)}</span>}
          values={[bonusOf(first, stat), bonusOf(second, stat)]}
          format={(value) => formatStat({ stat, value })}
        />
      ))}
    </>
  )
}

export default BuildStatRows
