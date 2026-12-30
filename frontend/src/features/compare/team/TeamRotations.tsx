import { isEmpty, type Rotation } from '../rotation/rotation'
import RotationPanel from '../rotation/RotationPanel'
import SecondsField from '../rotation/SecondsField'
import type { MemberKey, TeamKey } from '../sideChoice'
import type { TeamMember } from './team'
import { areAllOn, namesWithModes, sharedEffectsOf, switchOff, switchOn, type RotationChanges } from './teamRotation'

interface TeamRotationsProps {
  team: TeamKey
  members: TeamMember[]
  // The ones of the other team: the same character can take their rotation
  others: TeamMember[]
  seconds: number | null
  onChange: (changes: RotationChanges) => void
  onSecondsChange: (seconds: number | null) => void
}

// The rotations of a team, one for each character, and what they give to each other (D156)
function TeamRotations({ team, members, others, seconds, onChange, onSecondsChange }: TeamRotationsProps) {
  const copyOf = (place: MemberKey, characterId: string) => {
    const same = others.find(({ side }) => side.detail.id === characterId)
    return same && !isEmpty(same.chosen) ? () => onChange([[place, same.chosen]]) : null
  }
  return (
    <>
      <SharedSwitch members={members} onChange={onChange} />
      <div className="vstack gap-3 mb-3">
        {members.map((member) => {
          const { place, side, chosen } = member
          return (
            <RotationPanel
              // Another character starts closed: the open lists are of the one before
              key={`${place}-${side.detail.id}`}
              sideKey={place}
              side={side}
              build={member}
              rotation={chosen}
              onChange={(rotation: Rotation) => onChange([[place, rotation]])}
              onCopy={copyOf(place, side.detail.id)}
              companions={members
                .filter((other) => other !== member)
                .map((other) => ({ id: other.side.detail.id, name: other.side.detail.name }))}
            />
          )
        })}
      </div>
      <SecondsField id={`team-${team}-seconds`} value={seconds} onChange={onSecondsChange} />
    </>
  )
}

// Everything that helps the team with a single button: for who does not want to read every effect
function SharedSwitch({ members, onChange }: Pick<TeamRotationsProps, 'members' | 'onChange'>) {
  const shared = sharedEffectsOf(members)
  const withModes = namesWithModes(members)
  const areThere = shared.some(({ effects }) => effects.length > 0)
  const isOn = areThere && areAllOn(shared)
  return (
    <>
      {areThere && (
        <button
          type="button"
          className="btn btn-outline-light btn-sm mb-2"
          onClick={() => onChange(isOn ? switchOff(shared) : switchOn(shared))}
        >
          {isOn ? 'Spegni' : 'Accendi'} gli effetti per la squadra
        </button>
      )}
      {withModes.length > 0 && (
        <p className="small text-body-secondary">
          {withModes.join(' e ')} {withModes.length === 1 ? 'ha' : 'hanno'} due modi che si escludono: gli effetti che
          dipendono dal modo si accendono a mano, qui sotto.
        </p>
      )}
    </>
  )
}

export default TeamRotations
