import type { Enemy } from '../../catalog/types'
import EnemyFields from '../EnemyFields'
import type { TeamKey } from '../sideChoice'
import { TEAM_TITLES, type Team } from './team'
import type { RotationChanges } from './teamRotation'
import TeamRotations from './TeamRotations'
import TeamTotals from './TeamTotals'

interface TeamDamageProps {
  teams: Record<TeamKey, Team>
  // Someone else is on the way
  isLoading: boolean
  enemy: Enemy
  onEnemyChange: (enemy: Enemy) => void
  onRotationsChange: (changes: RotationChanges) => void
  onSecondsChange: (team: TeamKey, seconds: number | null) => void
}

// How much damage the two teams do (D156): the total of each one, who it comes from, and then the rotations
function TeamDamage(props: TeamDamageProps) {
  const { teams, isLoading, enemy, onEnemyChange, onRotationsChange, onSecondsChange } = props

  const rotationsOf = (team: TeamKey, other: TeamKey) => (
    <div>
      <h4 className="h6">{TEAM_TITLES[team]}</h4>
      {teams[team].members.length > 0 ? (
        <TeamRotations
          team={team}
          members={teams[team].members}
          others={teams[other].members}
          seconds={teams[team].seconds}
          onChange={onRotationsChange}
          onSecondsChange={(seconds) => onSecondsChange(team, seconds)}
        />
      ) : (
        <p>Nessun personaggio.</p>
      )}
    </div>
  )

  return (
    <section className="mb-4" aria-labelledby="team-damage">
      <h2 id="team-damage" className="h4 terminal-section-title">
        Danni
      </h2>
      <EnemyFields enemy={enemy} onChange={onEnemyChange} />
      <TeamTotals teams={teams} isLoading={isLoading} />
      <h3 className="h5">Le rotazioni</h3>
      <p>
        Ognuno ha la sua: le mosse che fa quando è in campo, quante volte, e gli effetti accesi in quel momento, anche
        quelli che gli danno gli altri. Il pulsante accende in ogni fase gli effetti per la squadra, quante più volte
        possibile: poi spegni quelli che nella tua non succedono. Gli effetti per chi entra dopo li riceve chi è nel
        posto seguente; dopo l'ultimo viene il primo.
      </p>
      <div className="info-grid">
        {rotationsOf('a', 'b')}
        {rotationsOf('b', 'a')}
      </div>
    </section>
  )
}

export default TeamDamage
