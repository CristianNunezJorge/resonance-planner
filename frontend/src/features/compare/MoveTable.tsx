import { formatNumber } from '../catalog/format'
import { NoValue } from './CompareTable'
import { describeIncrease, describeMove, formatMultiplier, type SideMoves } from './moves'

// The moves of a skill of a character, each with its damage without and with a critical hit
function MoveTable({ side, moves, areMovesLoading }: SideMoves) {
  const { name, element } = side.detail
  if (!moves) {
    return <Note>{`${name}: danni ${areMovesLoading ? 'in arrivo…' : 'non disponibili.'}`}</Note>
  }
  if (moves.length === 0) {
    return <Note>{`${name}: nessuna mossa con un danno.`}</Note>
  }
  const [{ level }] = moves
  return (
    <table className="table move-table">
      <caption>
        {name}
        {level !== null && ` · Livello ${level}`}
      </caption>
      <thead>
        <tr>
          <th scope="col">Mossa</th>
          <th scope="col">Senza critico</th>
          <th scope="col">Con critico</th>
          <th scope="col">Media</th>
        </tr>
      </thead>
      <tbody>
        {moves.map((move) => (
          <tr key={move.name}>
            <th scope="row">
              <span lang="en">{move.name}</span>
              <span className="compare-side">
                {describeMove(move, element)} · {formatMultiplier(move.multiplier)}
                {move.increases.map((increase) => ` · ${describeIncrease(increase)}`)}
              </span>
            </th>
            <ValueCell value={move.amount} isLoading={areMovesLoading} />
            <ValueCell value={move.crit} isLoading={areMovesLoading} />
            <ValueCell value={move.average} isLoading={areMovesLoading} isMain />
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Note({ children }: { children: string }) {
  return <p className="info-card mb-0 text-body-secondary">{children}</p>
}

function ValueCell({ value, isLoading, isMain }: { value: number | null; isLoading: boolean; isMain?: boolean }) {
  if (isLoading) {
    return <td>…</td>
  }
  return <td className={isMain ? 'game-value' : undefined}>{value === null ? <NoValue /> : formatNumber(value)}</td>
}

export default MoveTable
