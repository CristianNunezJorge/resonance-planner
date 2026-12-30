import NumberField from '../../../components/NumberField'
import { formatNumber } from '../../catalog/format'
import type { MoveDamage, PhaseDamage } from '../../catalog/types'
import { MAX_TIMES, type RepeatedMove } from './rotation'

interface PhaseMovesProps {
  id: string
  chosen: RepeatedMove[]
  // The ones of the character, null until they are known
  moves: MoveDamage[] | null
  result: PhaseDamage | null
  isLoading: boolean
  onChange: (moves: RepeatedMove[]) => void
}

// The moves of a phase in the order they are done, each with how many times and its damage with the effects that are on
function PhaseMoves({ id, chosen, moves, result, isLoading, onChange }: PhaseMovesProps) {
  if (chosen.length === 0) {
    return <p className="small text-body-secondary">Nessuna mossa scelta.</p>
  }
  // A move can be there twice, and nothing else tells the two apart: the index is the key
  return (
    <ol className="rotation-moves">
      {chosen.map(({ moveId, times }, index) => {
        const name = moves?.find((move) => move.id === moveId)?.name
        const done = result?.moves.find((move) => move.moveId === moveId)
        return (
          <li key={index}>
            <span className="rotation-move-name">
              {name ? <span lang="en">{name}</span> : moves ? 'Mossa di un altro eco' : '…'}
              <span className="compare-side">{noteOf(done, moves !== null && !name)}</span>
            </span>
            <NumberField
              id={`${id}-times-${index}`}
              label={`Quante volte, ${name ?? 'mossa'}`}
              isLabelHidden
              value={times}
              min={1}
              max={MAX_TIMES}
              onChange={(value) =>
                onChange(chosen.map((move, place) => (place === index ? withTimes(move, value) : move)))
              }
            />
            <button
              type="button"
              className="btn btn-outline-light btn-sm"
              onClick={() => onChange(chosen.filter((_, place) => place !== index))}
            >
              Togli<span className="visually-hidden"> {name ?? 'la mossa'}</span>
            </button>
          </li>
        )
      })}
    </ol>
  )

  function noteOf(done: PhaseDamage['moves'][number] | undefined, isGone: boolean): string {
    if (isGone) {
      return 'non conta'
    }
    return isLoading || !done ? '…' : `${formatNumber(done.average)} ogni volta`
  }
}

function withTimes(move: RepeatedMove, times: number | null): RepeatedMove {
  return times === null ? move : { ...move, times }
}

export default PhaseMoves
