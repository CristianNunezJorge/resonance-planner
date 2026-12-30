import { useRef, type ReactNode } from 'react'
import ErrorState from '../../components/ErrorState'
import { formatStat, statName } from '../catalog/echoStats'
import { formatNumber, formatPercent } from '../catalog/format'
import type { BuildStats, EquippedStatValues } from '../catalog/types'
import type { DetailState } from '../catalog/useCatalogDetail'
import CompareTable, { CompareNumberRow } from './CompareTable'

// The names of the game (D71)
const EQUIPPED_STATS: { key: keyof EquippedStatValues; label: string; format: (value: number) => string }[] = [
  { key: 'hp', label: 'HP', format: formatNumber },
  { key: 'atk', label: 'ATK', format: formatNumber },
  { key: 'def', label: 'DEF', format: formatNumber },
  { key: 'critRate', label: 'Crit. Rate', format: formatPercent },
  { key: 'critDmg', label: 'Crit. DMG', format: formatPercent },
  { key: 'energyRegen', label: 'Energy Regen', format: formatPercent },
]

interface Answer {
  state: DetailState<BuildStats>
  retry: () => void
}

interface WearerStatsProps {
  caption: string
  heads: [ReactNode, ReactNode]
  answers: [Answer, Answer]
}

// The stats of a character with one thing or the other: the server does the calculation
function WearerStats({ caption, heads, answers }: WearerStatsProps) {
  const resultRef = useRef<HTMLDivElement>(null)
  const failed = answers.filter(({ state }) => state.status === 'failed' || state.status === 'missing')
  const isLoading = answers.some(({ state }) => state.status === 'loading')
  const [first, second] = answers.map(({ state }) => (state.status === 'ready' ? state.detail : null))
  const bonuses = isLoading ? [] : [...(first?.bonuses ?? []), ...(second?.bonuses ?? [])]
  // A bonus that the character does not have is zero, not something unknown
  const bonusOf = (build: BuildStats | null, stat: string) =>
    build && (build.bonuses.find((bonus) => bonus.stat === stat)?.value ?? 0)

  // The "Riprova" button disappears with the error: the focus moves to the result (WCAG 2.4.3)
  const retry = () => {
    resultRef.current?.focus()
    failed.forEach((answer) => answer.retry())
  }

  return (
    <div ref={resultRef} tabIndex={-1}>
      {failed.length > 0 ? (
        <ErrorState message="Impossibile calcolare le statistiche." onRetry={retry} />
      ) : (
        <CompareTable caption={caption} heads={heads}>
          {EQUIPPED_STATS.map(({ key, label, format }) => (
            <CompareNumberRow
              key={key}
              label={<span lang="en">{label}</span>}
              values={[first?.stats[key] ?? null, second?.stats[key] ?? null]}
              format={format}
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
        </CompareTable>
      )}
    </div>
  )
}

export default WearerStats
