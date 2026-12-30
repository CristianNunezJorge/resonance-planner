import LoadingState from '../../components/LoadingState'
import type { Enemy, SkillType } from '../catalog/types'
import { isSameCharacter } from './compare'
import DamageTotals from './DamageTotals'
import EnemyFields from './EnemyFields'
import MoveComparison from './MoveComparison'
import { skillsOf, skillTitle, type SideMoves } from './moves'
import MoveTable from './MoveTable'
import { hasMoves, isEmpty, type Rotation } from './rotation/rotation'
import RotationPanel from './rotation/RotationPanel'
import { SideHead } from './SideCells'
import type { EquippedSide } from './sideGear'
import type { SideBuild } from './useSideBuild'

/** The two sides of this tab, as the address names them. */
export type PairKey = 'a' | 'b'

// The chosen rotation is what the user built; the one of the build is its damage
type Side = SideBuild & { side: EquippedSide; chosen: Rotation }

interface CompareDamageProps {
  left: Side
  right: Side
  enemy: Enemy
  onEnemyChange: (enemy: Enemy) => void
  onRotationChange: (key: PairKey, rotation: Rotation) => void
}

// What the two do to an enemy (D156): first the totals, then the rotation, then every move. The calculation is of the
// server
function CompareDamage({ left, right, enemy, onEnemyChange, onRotationChange }: CompareDamageProps) {
  const sides = [left, right]
  const moves = sides.flatMap((side) => side.moves ?? [])
  const isLoading = sides.some(({ areMovesLoading }) => areMovesLoading)
  const areSame = isSameCharacter({ left: left.side, right: right.side })
  const built = sides.filter(({ chosen }) => hasMoves(chosen)).length

  const panelOf = (key: PairKey, side: Side, other: Side) => (
    <RotationPanel
      // Another character starts closed: the open lists are of the one before
      key={`${key}-${side.side.detail.id}`}
      sideKey={key}
      side={side.side}
      build={side}
      rotation={side.chosen}
      onChange={(rotation) => onRotationChange(key, rotation)}
      onCopy={areSame && !isEmpty(other.chosen) ? () => onRotationChange(key, other.chosen) : null}
    />
  )

  return (
    <section className="mb-4" aria-labelledby="compare-damage">
      <h2 id="compare-damage" className="h4 terminal-section-title">
        Danni
      </h2>
      <p>
        Quanto fanno contro un nemico, con le statistiche di sopra e al livello scelto per le abilità. È la media, che
        conta quante volte esce il critico.
      </p>
      <EnemyFields enemy={enemy} onChange={onEnemyChange} />
      <DamageTotals
        caption="Danno totale"
        heads={[<SideHead key="left" side={left.side} />, <SideHead key="right" side={right.side} />]}
        totals={[left.rotation?.total ?? null, right.rotation?.total ?? null]}
        notes={[countOf(left.chosen), countOf(right.chosen)]}
        perSecond={[left.rotation?.perSecond ?? null, right.rotation?.perSecond ?? null]}
        isLoading={isLoading}
        isFair={built !== 1}
      />
      <TotalsNote built={built} areSame={areSame} />
      <h3 className="h5">La tua rotazione</h3>
      <p>
        Scegli le mosse che fai, quante volte e quali effetti sono accesi in quel momento. Se gli effetti cambiano,
        aggiungi una fase.
      </p>
      <div className="info-grid mb-4">
        {panelOf('a', left, right)}
        {panelOf('b', right, left)}
      </div>
      <h3 className="h5">Ogni mossa da sola</h3>
      <p>
        Una volta, senza effetti accesi. Mancano, qui e nei totali, gli attacchi in più che alcuni nodi della catena
        aggiungono e i danni degli stati negativi, come <span lang="en">Aero Erosion</span>.
      </p>
      {moves.length === 0 && (isLoading ? <LoadingState /> : <p className="mb-0">Danni non disponibili.</p>)}
      {skillsOf(moves).map((skill) => (
        <SkillMoves key={skill ?? 'echo'} skill={skill} left={left} right={right} />
      ))}
    </section>
  )
}

// What the totals are worth, by how many of the two have a rotation
function TotalsNote({ built, areSame }: { built: number; areSame: boolean }) {
  if (built === 0) {
    return (
      <p className="small text-body-secondary">
        Finché non costruisci una rotazione, il totale conta ogni mossa di danno una volta sola. Va bene per confrontare
        due versioni dello stesso personaggio; tra personaggi diversi è solo un'indicazione, perché non hanno lo stesso
        numero di mosse.
      </p>
    )
  }
  if (built === 1) {
    return (
      <p>
        I due totali non si possono ancora confrontare: uno conta la tua rotazione, l'altro ogni mossa una volta.
        {areSame
          ? ' Apri la rotazione dell\'altro qui sotto e copia quella già fatta.'
          : ' Costruisci anche l\'altra rotazione, qui sotto.'}
      </p>
    )
  }
  return null
}

function countOf(rotation: Rotation): string {
  if (!hasMoves(rotation)) {
    return 'ogni mossa una volta'
  }
  const count = rotation.phases.flatMap(({ moves }) => moves).reduce((total, { times }) => total + times, 0)
  return count === 1 ? 'la tua rotazione, 1 mossa' : `la tua rotazione, ${count} mosse`
}

interface SkillMovesProps {
  // Null for the main echo
  skill: SkillType | null
  left: Side
  right: Side
}

// The moves of a skill: the same character has the same ones, so each is a row; otherwise two lists side by side. Also
// the same character can have another main echo, with other moves
function SkillMoves({ skill, left, right }: SkillMovesProps) {
  const ofSkill = ({ side, moves, areMovesLoading }: Side): SideMoves => ({
    side,
    moves: moves?.filter((move) => move.skill === skill) ?? null,
    areMovesLoading,
  })
  const pair = { left: ofSkill(left), right: ofSkill(right) }
  const areSame = isSameCharacter({ left: left.side, right: right.side })
  return (
    <div className="compare-row">
      <h4 className="info-card-kind">{skill ? <span lang="en">{skillTitle(skill)}</span> : skillTitle(skill)}</h4>
      {areSame && skill ? (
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
