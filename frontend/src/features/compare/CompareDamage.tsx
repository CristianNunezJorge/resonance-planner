import LoadingState from '../../components/LoadingState'
import SelectField from '../../components/SelectField'
import { formatGameTerm } from '../catalog/format'
import type { Enemy, SkillType } from '../catalog/types'
import { isSameCharacter } from './compare'
import { ENEMY_LEVEL_OPTIONS, RESISTANCE_OPTIONS } from './enemy'
import MoveComparison from './MoveComparison'
import { skillsOf, type SideMoves } from './moves'
import MoveTable from './MoveTable'
import type { EquippedSide } from './sideGear'
import type { SideBuild } from './useSideBuild'

type Side = SideBuild & { side: EquippedSide }

interface CompareDamageProps {
  left: Side
  right: Side
  enemy: Enemy
  onEnemyChange: (enemy: Enemy) => void
}

// What every move does to an enemy (D156): the calculation is of the server
function CompareDamage({ left, right, enemy, onEnemyChange }: CompareDamageProps) {
  const sides = [left, right]
  const moves = sides.flatMap((side) => side.moves ?? [])
  const isLoading = sides.some(({ areMovesLoading }) => areMovesLoading)
  return (
    <section className="mb-4" aria-labelledby="compare-damage">
      <h2 id="compare-damage" className="h4 terminal-section-title">
        Danni
      </h2>
      <p>
        Quanto fa ogni mossa contro un nemico, con le statistiche di sopra e al livello scelto per le abilità. La media
        conta quante volte esce il critico. Non ci sono gli effetti con una condizione, le amplificazioni del danno e i
        danni degli eco.
      </p>
      <div className="compare-values">
        <SelectField
          id="enemy-level"
          label="Livello del nemico"
          value={`${enemy.level}`}
          onChange={(level) => onEnemyChange({ ...enemy, level: Number(level) })}
          options={ENEMY_LEVEL_OPTIONS}
        />
        <SelectField
          id="enemy-resistance"
          label="Resistenza del nemico"
          value={`${enemy.resistance}`}
          onChange={(resistance) => onEnemyChange({ ...enemy, resistance: Number(resistance) })}
          options={RESISTANCE_OPTIONS}
          hint="Di solito 10%; 40% se il nemico è dello stesso elemento."
        />
      </div>
      {moves.length === 0 && (isLoading ? <LoadingState /> : <p className="mb-0">Danni non disponibili.</p>)}
      {skillsOf(moves).map((skill) => (
        <SkillMoves key={skill} skill={skill} left={left} right={right} />
      ))}
    </section>
  )
}

// The moves of a skill: the same character has the same ones, so each is a row; otherwise two lists side by side
function SkillMoves({ skill, left, right }: { skill: SkillType; left: Side; right: Side }) {
  const ofSkill = ({ side, moves, areMovesLoading }: Side): SideMoves => ({
    side,
    moves: moves?.filter((move) => move.skill === skill) ?? null,
    areMovesLoading,
  })
  const pair = { left: ofSkill(left), right: ofSkill(right) }
  return (
    <div className="compare-row">
      <h3 className="info-card-kind">
        <span lang="en">{formatGameTerm(skill)}</span>
      </h3>
      {isSameCharacter({ left: left.side, right: right.side }) ? (
        <MoveComparison skill={skill} {...pair} />
      ) : (
        <div className="info-grid">
          <MoveTable {...pair.left} />
          <MoveTable {...pair.right} />
        </div>
      )}
    </div>
  )
}

export default CompareDamage
