import type { ReactNode } from 'react'
import { formatNumber } from '../../catalog/format'
import type { Enemy } from '../../catalog/types'
import { CompareRow, NoValue } from '../CompareTable'
import DamageTotals from '../DamageTotals'
import EnemyFields from '../EnemyFields'
import { TEAM_TITLES, type TeamMember } from './team'

interface TeamDamageProps {
  first: TeamMember[]
  second: TeamMember[]
  // Someone else is on the way
  isLoading: boolean
  enemy: Enemy
  onEnemyChange: (enemy: Enemy) => void
}

// How much damage the two teams do: the total of each one, and then who it comes from (D156)
function TeamDamage({ first, second, isLoading, enemy, onEnemyChange }: TeamDamageProps) {
  const isWaiting = isLoading || [...first, ...second].some(({ areMovesLoading }) => areMovesLoading)
  const rows = Array.from({ length: Math.max(first.length, second.length) }, (_, index) => index)
  return (
    <section className="mb-4" aria-labelledby="team-damage">
      <h2 id="team-damage" className="h4 terminal-section-title">
        Danni
      </h2>
      <EnemyFields enemy={enemy} onChange={onEnemyChange} />
      <DamageTotals
        caption="Danno totale delle due squadre"
        heads={[TEAM_TITLES.a, TEAM_TITLES.b]}
        label="Totale della squadra"
        totals={[totalOf(first), totalOf(second)]}
        isLoading={isWaiting}
      >
        {rows.map((index) => (
          <CompareRow
            key={index}
            label={`Personaggio ${index + 1}`}
            cells={[<Member key="a" member={first[index]} />, <Member key="b" member={second[index]} />]}
          />
        ))}
      </DamageTotals>
      <p className="small text-body-secondary">
        Ogni personaggio fa una volta sola tutte le sue mosse di danno, in media tra critici e no. È un'indicazione: non
        ci sono gli aiuti che i tre si danno tra loro, e chi ha più mosse ha un totale più alto. Per contare le mosse
        che fai davvero, costruisci la rotazione di un personaggio nella linguetta Personaggi.
      </p>
    </section>
  )
}

function Member({ member }: { member: TeamMember | undefined }): ReactNode {
  if (!member) {
    return 'Nessuno'
  }
  const { side, rotation, areMovesLoading } = member
  return (
    <>
      {side.detail.name}
      <span className="d-block game-value">
        {areMovesLoading ? '…' : rotation ? formatNumber(rotation.total) : <NoValue />}
      </span>
    </>
  )
}

// Null when someone is missing: a part of the team would look like all of it
function totalOf(members: TeamMember[]): number | null {
  return members.length === 0
    ? null
    : members.reduce<number | null>(
        (total, { rotation }) => (total === null || !rotation ? null : total + rotation.total),
        0,
      )
}

export default TeamDamage
