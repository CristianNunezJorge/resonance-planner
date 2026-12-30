import { useRef, type ReactNode } from 'react'
import { formatGameTerm } from '../../catalog/format'
import GameText from '../../catalog/GameText'
import { EchoText, WeaponText } from '../DetailText'
import { mainEchoOf, type EquippedSide } from '../sideGear'
import { isAboutTheTeam, type TeamMember } from './team'

// About four lines of a column: the rest opens on request
const TEXT_LIMIT = 240

// What each one gives to the others: the texts of the game that name the team
function TeamEffects({ members }: { members: TeamMember[] }) {
  return members.map((member) => <MemberEffects key={member.side.detail.id} {...member} />)
}

function MemberEffects({ side, build, isLoading }: TeamMember) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { name } = side.detail
  const mainEcho = mainEchoOf(side)
  const sets = build?.sonatas?.flatMap(({ id, name: set, effects }) =>
    effects
      .filter(({ description }) => isAboutTheTeam(description))
      .map(({ pieces, description }) => ({ id: `${id}-${pieces}`, kind: `Set, ${pieces} eco`, name: set, description })),
  )
  return (
    <div ref={containerRef} tabIndex={-1} className="team-effects">
      {[...skillEffects(side), ...chainEffects(side), ...(sets ?? [])].map((effect) => (
        <div key={effect.id} className="info-card">
          <p className="info-card-kind">
            {name} · {effect.kind}
          </p>
          <h4 className="h6" lang="en">
            {effect.name}
          </h4>
          <GameText text={effect.description} limit={TEXT_LIMIT} />
        </div>
      ))}
      {side.gear?.weapon && (
        <WeaponText
          worn={side.gear.weapon}
          kind={`${name} · Arma`}
          isWanted={isAboutTheTeam}
          containerRef={containerRef}
        />
      )}
      {mainEcho && (
        <EchoText
          worn={mainEcho}
          kind={`${name} · Eco principale`}
          isWanted={isAboutTheTeam}
          containerRef={containerRef}
        />
      )}
      {/* The server says which sets are active, together with the stats */}
      {!build && !isLoading && side.gear && side.gear.echoes.length > 0 && (
        <p className="mb-0 text-body-secondary">
          Gli effetti dei set di {name} mancano: si leggono insieme alle statistiche.
        </p>
      )}
    </div>
  )
}

interface Effect {
  id: string
  kind: ReactNode
  name: string | null
  description: string
}

// The Outro Skill is always there: it is made for who enters after. The inherent skills only when they are unlocked
function skillEffects({ detail, skillLevels }: EquippedSide): Effect[] {
  return detail.skills
    .filter(
      ({ id, type, description }) =>
        type === 'OUTRO_SKILL' ||
        (type === 'INHERENT_SKILL' && skillLevels[id] > 0 && isAboutTheTeam(description ?? '')),
    )
    .map(({ id, type, name, description }) => ({
      id,
      kind: <span lang="en">{formatGameTerm(type)}</span>,
      name,
      description: description ?? '',
    }))
}

function chainEffects({ detail, chainNodes }: EquippedSide): Effect[] {
  return detail.resonanceChain
    .filter(({ position, description }) => position <= chainNodes && isAboutTheTeam(description))
    .map(({ position, name, description }) => ({
      id: `chain-${position}`,
      kind: `Nodo ${position} della catena`,
      name,
      description,
    }))
}

export default TeamEffects
