import LazyDetails from '../../../components/LazyDetails'
import { formatNumber, formatPercent } from '../../catalog/format'
import type { MoveDamage, RotationDamage } from '../../catalog/types'

interface MoveSharesProps {
  moves: MoveDamage[] | null
  rotation: RotationDamage | null
  isLoading: boolean
}

// Which moves the total comes from, the biggest ones first
function MoveShares({ moves, rotation, isLoading }: MoveSharesProps) {
  if (!moves || !rotation || rotation.moves.length === 0) {
    return null
  }
  const nameOf = (id: string) => moves.find((move) => move.id === id)?.name
  return (
    <LazyDetails summary="Quanto pesa ogni mossa sul totale">
      <table className="table move-table mt-2">
        <caption className="visually-hidden">Quanto pesa ogni mossa sul totale</caption>
        <thead>
          <tr>
            <th scope="col">Mossa</th>
            <th scope="col">Volte</th>
            <th scope="col">Danni</th>
            <th scope="col">Parte</th>
          </tr>
        </thead>
        <tbody>
          {rotation.moves
            .toSorted((first, second) => second.total - first.total)
            .map(({ moveId, times, total, share }) => (
              <tr key={moveId}>
                <th scope="row" lang="en">
                  {nameOf(moveId)}
                </th>
                <td>{times}</td>
                <td>{isLoading ? '…' : formatNumber(total)}</td>
                <td className="game-value">{isLoading ? '…' : formatPercent(share)}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </LazyDetails>
  )
}

export default MoveShares
