import { useRef, type ReactNode } from 'react'
import ErrorState from '../../../components/ErrorState'
import type { Enemy } from '../../catalog/types'
import type { EquippedSide, GearSources } from '../sideGear'
import TooExpensive from '../TooExpensive'
import { TEAM_TITLES, type TeamMember } from './team'
import TeamDamage from './TeamDamage'
import TeamEffects from './TeamEffects'
import TeamStats from './TeamStats'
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
}

// Everything that the comparison says of the two teams
function TeamResult({ first, second, sources, isLoading, enemy, onEnemyChange }: TeamResultProps) {
  const statsRef = useRef<HTMLDivElement>(null)
  const fight = { enemy, rotation: null }
  const teams = [
    { title: TEAM_TITLES.a, members: useTeamBuilds(first, sources, fight) },
    { title: TEAM_TITLES.b, members: useTeamBuilds(second, sources, fight) },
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
            ▲ è il valore più alto tra tutti i personaggi delle due squadre. Ogni personaggio è da solo: gli effetti che
            riceve dagli altri si leggono qui sotto e non sono nei numeri.
          </p>
        </div>
      </section>
      <TeamDamage
        first={teams[0].members}
        second={teams[1].members}
        isLoading={isLoading}
        enemy={enemy}
        onEnemyChange={onEnemyChange}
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
