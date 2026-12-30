import { useRef, type ReactNode } from 'react'
import ErrorState from '../../../components/ErrorState'
import type { Enemy } from '../../catalog/types'
import type { EquippedSide, GearSources } from '../sideGear'
import TooExpensive from '../TooExpensive'
import type { TeamKey } from '../sideChoice'
import { TEAM_TITLES, type TeamMember } from './team'
import TeamDamage from './TeamDamage'
import TeamEffects from './TeamEffects'
import TeamStats from './TeamStats'
import type { RotationChanges, TeamRotation } from './teamRotation'
import { useTeamBuilds } from './useTeam'

interface TeamResultProps {
  // The three places of each team, null when nobody is there
  first: (EquippedSide | null)[]
  second: (EquippedSide | null)[]
  // Null when weapons and echoes cannot be read
  sources: GearSources | null
  // Someone else is on the way
  isLoading: boolean
  enemy: Enemy
  onEnemyChange: (enemy: Enemy) => void
  rotations: Record<TeamKey, TeamRotation>
  onRotationsChange: (changes: RotationChanges) => void
  onSecondsChange: (team: TeamKey, seconds: number | null) => void
}

// Everything that the comparison says of the two teams
function TeamResult(props: TeamResultProps) {
  const { first, second, sources, isLoading, enemy, rotations } = props
  const statsRef = useRef<HTMLDivElement>(null)
  const teams = [
    { title: TEAM_TITLES.a, members: useTeamBuilds('a', first, sources, enemy, rotations.a) },
    { title: TEAM_TITLES.b, members: useTeamBuilds('b', second, sources, enemy, rotations.b) },
  ]
  const everyone = teams.flatMap(({ members }) => members)
  const failed = everyone.filter(({ hasFailed }) => hasFailed)

  // The "Riprova" button disappears with the error: the focus moves to the result (WCAG 2.4.3)
  const retry = () => {
    statsRef.current?.focus()
    failed.forEach((member) => member.retry())
  }

  const columnsOf = (contentOf: (team: { title: string; members: TeamMember[] }) => ReactNode) =>
    teams.map((team) => (
      <div key={team.title}>
        <h3 className="h5">{team.title}</h3>
        {team.members.length > 0 ? contentOf(team) : <p>Nessun personaggio.</p>}
      </div>
    ))

  return (
    <>
      <section className="mb-4" aria-labelledby="team-stats">
        <h2 id="team-stats" className="h4 terminal-section-title">
          Statistiche
        </h2>
        <div ref={statsRef} tabIndex={-1}>
          {failed.length > 0 && <ErrorState message="Impossibile calcolare le statistiche." onRetry={retry} />}
          {!sources && <p>Senza arma ed eco: in questo momento non si possono leggere.</p>}
          {everyone
            .filter(({ isTooExpensive }) => isTooExpensive)
            .map(({ side, maxCost }, index) => (
              <TooExpensive key={index} side={side} maxCost={maxCost} />
            ))}
          <div className="info-grid">
            {columnsOf(({ title, members }) => (
              <TeamStats
                title={title}
                members={members}
                everyone={everyone}
                // The highest value is marked only when everyone is known: it never moves a moment later
                isLoading={isLoading || everyone.some((member) => member.isLoading)}
              />
            ))}
          </div>
          <p className="small text-body-secondary">
            ▲ è il valore più alto tra tutti i personaggi delle due squadre. Qui ogni personaggio è da solo: gli aiuti
            degli altri si accendono più sotto, nelle rotazioni.
          </p>
        </div>
      </section>
      <TeamDamage
        teams={{
          a: { members: teams[0].members, seconds: rotations.a.seconds },
          b: { members: teams[1].members, seconds: rotations.b.seconds },
        }}
        isLoading={isLoading}
        enemy={enemy}
        onEnemyChange={props.onEnemyChange}
        onRotationsChange={props.onRotationsChange}
        onSecondsChange={props.onSecondsChange}
      />
      <section className="mb-4" aria-labelledby="team-effects">
        <h2 id="team-effects" className="h4 terminal-section-title">
          Effetti per la squadra
        </h2>
        <p>
          L'Outro Skill di ognuno, che aiuta chi entra dopo, e gli altri effetti sbloccati che nominano la squadra: abilità
          innate, nodi della catena, arma, eco principale e set.
        </p>
        <div className="info-grid">
          {columnsOf(({ members }) => (
            <TeamEffects members={members} />
          ))}
        </div>
      </section>
    </>
  )
}

export default TeamResult
