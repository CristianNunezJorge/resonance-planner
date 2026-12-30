import type { ReactNode } from 'react'
import { formatNumber } from '../../catalog/format'
import { HighestValue, NoValue } from '../CompareTable'
import { ElementBadge, SideHead, WornEchoes, WornWeapon } from '../SideCells'
import { statRowsOf, type StatRow } from '../statRows'
import type { TeamMember } from './team'

interface TeamStatsProps {
  title: string
  members: TeamMember[]
  // The characters of both teams: the tables have the same rows, and one highest value for each
  everyone: TeamMember[]
  // Someone is still on the way
  isLoading: boolean
}

// The characters of a team next to each other: who they are, what they wear and their stats
function TeamStats({ title, members, everyone, isLoading }: TeamStatsProps) {
  const isGearKnown = members.every(({ side }) => side.gear)
  return (
    <table className="table compare-table team-table">
      <caption className="visually-hidden">{title}: i personaggi e le loro statistiche</caption>
      <thead>
        <tr>
          <td />
          {members.map(({ side }) => (
            <th key={side.detail.id} scope="col">
              <SideHead side={side} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <Row label="Elemento" members={members} cellOf={({ side }) => <ElementBadge side={side} />} />
        <Row label="Ruolo" members={members} cellOf={({ side }) => <span lang="en">{side.detail.role}</span>} />
        <Row label="Livello" members={members} cellOf={({ side }) => side.level.level} />
        <Row
          label="Catena"
          members={members}
          cellOf={({ side }) => `${side.chainNodes} di ${side.detail.resonanceChain.length}`}
        />
        {isGearKnown && (
          <>
            <Row label="Arma" members={members} cellOf={({ side }) => <WornWeapon side={side} />} />
            <Row label="Eco" members={members} cellOf={({ side }) => <WornEchoes side={side} />} />
            <Row label="Set attivi" members={members} cellOf={activeSets} />
          </>
        )}
        {statRowsOf(everyone.map(({ build }) => build)).map((row) => {
          const highest = isLoading ? null : highestOf(row, everyone)
          return (
            <Row
              key={row.id}
              label={<span lang="en">{row.label}</span>}
              members={members}
              cellOf={(member) => <StatCell row={row} member={member} highest={highest} />}
            />
          )
        })}
      </tbody>
    </table>
  )
}

interface RowProps {
  label: ReactNode
  members: TeamMember[]
  cellOf: (member: TeamMember) => ReactNode
}

function Row({ label, members, cellOf }: RowProps) {
  return (
    <tr>
      <th scope="row">{label}</th>
      {members.map((member) => (
        <td key={member.side.detail.id}>{cellOf(member)}</td>
      ))}
    </tr>
  )
}

function activeSets({ build, isLoading }: TeamMember): ReactNode {
  if (isLoading) {
    return '…'
  }
  const active = build?.sonatas?.filter(({ effects }) => effects.length > 0) ?? []
  if (!build || active.length === 0) {
    return build ? 'Nessuno' : <NoValue />
  }
  return active.map(({ id, name, pieces }) => (
    <span key={id} className="d-block">
      <span lang="en">{name}</span> ({formatNumber(pieces)})
    </span>
  ))
}

interface StatCellProps {
  row: StatRow
  member: TeamMember
  highest: number | null
}

function StatCell({ row, member: { build, isLoading }, highest }: StatCellProps) {
  if (!build) {
    return isLoading ? '…' : <NoValue />
  }
  const value = row.valueOf(build)
  return value === highest ? <HighestValue>{row.format(value)}</HighestValue> : row.format(value)
}

// Null when more than one has it
function highestOf(row: StatRow, everyone: TeamMember[]): number | null {
  const values = everyone.flatMap(({ build }) => (build ? [row.valueOf(build)] : []))
  const highest = Math.max(...values)
  const isShared = values.filter((value) => value === highest).length > 1
  return values.length < 2 || isShared ? null : highest
}

export default TeamStats
