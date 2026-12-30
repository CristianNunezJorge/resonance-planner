import type { ReactNode } from 'react'
import { formatNumber } from '../../catalog/format'
import { CompareRow, NoValue } from '../CompareTable'
import DamageTotals from '../DamageTotals'
import { hasMoves, summaryOf } from '../rotation/rotation'
import type { TeamKey } from '../sideChoice'
import { TEAM_TITLES, type Team, type TeamMember } from './team'
import { hasEffectsOn, isWithoutHelp } from './teamRotation'

interface TeamTotalsProps {
  teams: Record<TeamKey, Team>
  // Someone else is on the way
  isLoading: boolean
}

// The total of each team and of who is in it (D156), with what the numbers do not say
function TeamTotals({ teams, isLoading }: TeamTotalsProps) {
  const { a, b } = teams
  const isWaiting = isLoading || [...a.members, ...b.members].some(({ areMovesLoading }) => areMovesLoading)
  const rows = Array.from({ length: Math.max(a.members.length, b.members.length) }, (_, index) => index)
  const haveSameRotations = areRotationsAlike(a, b)
  const haveSameHelp = areEffectsAlike(a, b)
  return (
    <>
      <DamageTotals
        caption="Danno totale delle due squadre"
        heads={[TEAM_TITLES.a, TEAM_TITLES.b]}
        label="Totale della squadra"
        totals={[totalOf(a.members), totalOf(b.members)]}
        perSecond={[perSecondOf(a), perSecondOf(b)]}
        isLoading={isWaiting}
        isFair={haveSameRotations && haveSameHelp}
      >
        {rows.map((index) => (
          <CompareRow
            key={index}
            label={`Personaggio ${index + 1}`}
            cells={[<Member key="a" member={a.members[index]} />, <Member key="b" member={b.members[index]} />]}
          />
        ))}
      </DamageTotals>
      {missingIn(a) === a.members.length && missingIn(b) === b.members.length && (
        <p className="small text-body-secondary">
          Finché non costruisci le rotazioni, ogni personaggio fa una volta sola tutte le sue mosse di danno. È
          un'indicazione: chi ha più mosse ha un totale più alto.
        </p>
      )}
      {!haveSameRotations && (
        <p>
          I due totali non si possono ancora confrontare: chi non ha una rotazione fa ogni mossa una volta, e nelle due
          squadre non sono lo stesso numero.
        </p>
      )}
      {!haveSameHelp && (
        <p>
          {haveSameRotations
            ? 'I due totali non si possono ancora confrontare: gli effetti sono accesi solo in una delle due squadre.'
            : 'Anche gli effetti sono accesi solo in una delle due squadre.'}
        </p>
      )}
      <p className="small text-body-secondary">
        Il danno è in media tra critici e no. Mancano gli attacchi in più che alcuni nodi della catena aggiungono e i
        danni degli stati negativi, come <span lang="en">Aero Erosion</span>.
      </p>
    </>
  )
}

function Member({ member }: { member: TeamMember | undefined }): ReactNode {
  if (!member) {
    return 'Nessuno'
  }
  const { side, rotation, areMovesLoading, chosen, known } = member
  return (
    <>
      {side.detail.name}
      <span className="d-block game-value">
        {areMovesLoading ? '…' : rotation ? formatNumber(rotation.total) : <NoValue />}
      </span>
      <span className="compare-side">{summaryOf(chosen, known?.effects ?? null)}</span>
    </>
  )
}

// With one team alone there is nothing to compare, so nothing is unfair
function areBothThere(a: Team, b: Team): boolean {
  return a.members.length > 0 && b.members.length > 0
}

/** Whether nobody has a rotation, or it is missing to the same number of characters. */
function areRotationsAlike(a: Team, b: Team): boolean {
  const areNoneBuilt = missingIn(a) === a.members.length && missingIn(b) === b.members.length
  const areSomeBuiltInBoth = missingIn(a) < a.members.length && missingIn(b) < b.members.length
  return !areBothThere(a, b) || areNoneBuilt || (areSomeBuiltInBoth && missingIn(a) === missingIn(b))
}

/** Whether both have some effects on, or both have none. */
function areEffectsAlike(a: Team, b: Team): boolean {
  const isOnlyWith = (one: Team, other: Team) => hasEffectsOn(one.members) && isWithoutHelp(other.members)
  return !areBothThere(a, b) || !(isOnlyWith(a, b) || isOnlyWith(b, a))
}

/** How many characters of a team do every move once, because they have no rotation. */
function missingIn({ members }: Team): number {
  return members.filter(({ chosen }) => !hasMoves(chosen)).length
}

function perSecondOf({ members, seconds }: Team): number | null {
  const total = totalOf(members)
  return total === null || seconds === null ? null : Math.floor(total / seconds)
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

export default TeamTotals
