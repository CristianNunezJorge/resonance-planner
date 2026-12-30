import { formatNumber } from '../catalog/format'
import type { BuildStats, StatValues } from '../catalog/types'
import { CompareNumberRow } from './CompareTable'
import { statRowsOf } from './statRows'

type Pair<T> = [T, T]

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
  return statRowsOf(isLoading ? [] : builds).map(({ id, label, valueOf, format }) => (
    <CompareNumberRow
      key={id}
      label={<span lang="en">{label}</span>}
      values={[first && valueOf(first), second && valueOf(second)]}
      format={format}
      notes={[baseNote(base?.[0], id), baseNote(base?.[1], id)]}
      isLoading={isLoading}
    />
  ))
}

function baseNote(stats: StatValues | null | undefined, id: string): string | undefined {
  return stats && (id === 'hp' || id === 'atk' || id === 'def') ? `di base ${formatNumber(stats[id])}` : undefined
}

export default BuildStatRows
