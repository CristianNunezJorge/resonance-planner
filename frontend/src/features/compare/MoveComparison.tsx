import type { ReactNode } from 'react'
import { formatGameTerm, formatNumber } from '../catalog/format'
import type { MoveDamage, SkillType } from '../catalog/types'
import { sideLabel } from './compare'
import CompareTable, { CompareNumberRow, CompareRow, NoValue } from './CompareTable'
import { describeIncrease, describeMove, formatMultiplier, valueOf, type SideMoves } from './moves'

interface MoveComparisonProps {
  skill: SkillType
  left: SideMoves
  right: SideMoves
}

// The moves of a skill of the same character with two different builds, one row for each
function MoveComparison({ skill, left, right }: MoveComparisonProps) {
  const isLoading = left.areMovesLoading || right.areMovesLoading
  // When the echoes of a side cost too much, only the other one has its damage
  const rows = left.moves ?? right.moves ?? []
  const { element } = left.side.detail
  return (
    <CompareTable caption={`Danni: ${formatGameTerm(skill)}`} heads={[<Head {...left} />, <Head {...right} />]}>
      {rows.map((row) => {
        const pair = [left, right].map(({ moves }) => moves?.find(({ name }) => name === row.name))
        const label = (
          <>
            <span lang="en">{row.name}</span>
            <span className="compare-side">{describeMove(row, element)}</span>
          </>
        )
        return row.kind === 'NOT_COUNTED' ? (
          <CompareRow
            key={row.name}
            label={label}
            cells={[multiplierOf(pair[0], isLoading), multiplierOf(pair[1], isLoading)]}
          />
        ) : (
          <CompareNumberRow
            key={row.name}
            label={label}
            values={[valueOf(pair[0]), valueOf(pair[1])]}
            format={formatNumber}
            notes={[noteOf(pair[0]), noteOf(pair[1])]}
            isLoading={isLoading}
          />
        )
      })}
    </CompareTable>
  )
}

function Head({ side, moves, areMovesLoading }: SideMoves) {
  const level = moves?.[0]?.level ?? null
  return (
    <>
      {sideLabel(side)}
      {level !== null && <span className="compare-side">Livello {level}</span>}
      {!moves && !areMovesLoading && <span className="compare-side">Danni non disponibili</span>}
    </>
  )
}

function multiplierOf(move: MoveDamage | undefined, isLoading: boolean): ReactNode {
  if (isLoading) {
    return '…'
  }
  return move ? formatMultiplier(move.multiplier) : <NoValue />
}

// Under the average: without and with a critical hit, and what makes the multiplier bigger
function noteOf(move: MoveDamage | undefined): string | undefined {
  if (!move) {
    return undefined
  }
  const { amount, crit, increases } = move
  const hits = amount !== null && crit !== null ? [`${formatNumber(amount)}, critico ${formatNumber(crit)}`] : []
  return [...hits, ...increases.map(describeIncrease)].join(' · ') || undefined
}

export default MoveComparison
