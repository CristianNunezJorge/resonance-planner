import type { ReactNode } from 'react'
import { formatNumber, formatPercent } from '../catalog/format'
import CompareTable, { CompareNumberRow, CompareRow, NoValue } from './CompareTable'

type Pair<T> = [T, T]

interface DamageTotalsProps {
  caption: string
  heads: Pair<ReactNode>
  // Null when they cannot be calculated
  totals: Pair<number | null>
  // What each total counts
  notes?: Pair<string>
  perSecond?: Pair<number | null>
  isLoading: boolean
  // False when the two count different things: nobody is higher
  isFair?: boolean
  label?: string
  children?: ReactNode
}

// The two totals next to each other, before any detail (D156): for who does not want to read every move
function DamageTotals(props: DamageTotalsProps) {
  const { caption, heads, totals, notes, perSecond, isLoading, isFair = true, label = 'Danno totale', children } = props
  const cells = isLoading ? (['…', '…'] as Pair<ReactNode>) : differenceOf(totals)
  const rowOf = { format: formatNumber, isLoading, hasHighest: isFair }
  return (
    <CompareTable caption={caption} heads={heads}>
      <CompareNumberRow label={label} values={totals} notes={notes} {...rowOf} />
      {isFair && <CompareRow label="Differenza" cells={cells} />}
      {perSecond?.some((value) => value !== null) && (
        <CompareNumberRow label="Danni al secondo" values={perSecond} {...rowOf} />
      )}
      {children}
    </CompareTable>
  )
}

// How much more the higher one is: "+12,3%" on its side
function differenceOf([first, second]: Pair<number | null>): Pair<ReactNode> {
  if (first === null || second === null || Math.min(first, second) === 0) {
    return [<NoValue key="first" />, <NoValue key="second" />]
  }
  const more = formatPercent((Math.max(first, second) / Math.min(first, second) - 1) * 100)
  if (first === second) {
    return ['Uguale', 'Uguale']
  }
  return first > second ? [`+${more}`, ''] : ['', `+${more}`]
}

export default DamageTotals
