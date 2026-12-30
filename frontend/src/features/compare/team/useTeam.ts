import type { Enemy } from '../../catalog/types'
import { rotationRequestOf } from '../rotation/rotation'
import type { MemberKey, TeamKey } from '../sideChoice'
import { buildRequestOf, type EquippedSide, type GearSources } from '../sideGear'
import { useEquippedSide } from '../useEquippedSide'
import type { SideSources } from '../useEquippedSide'
import { costsTooMuch, useSideBuild } from '../useSideBuild'
import { candidatesOf, membersOf, type TeamMember } from './team'
import type { TeamRotation } from './teamRotation'

/** The three places of a team as the address describes them, with who can take each one. */
export function useTeam(team: TeamKey, params: URLSearchParams, sources: SideSources) {
  const candidates = candidatesOf(params, team, sources.characters)
  const [first, second, third] = membersOf(team)
  return [usePlace(first, 0), usePlace(second, 1), usePlace(third, 2)]

  function usePlace(key: MemberKey, index: number) {
    const characters = candidates[index]
    return { characters, ...useEquippedSide(key, params, { ...sources, characters }) }
  }
}

/** The stats and the damage of a team: one request for each character, and none for an empty place. */
export function useTeamBuilds(
  team: TeamKey,
  sides: (EquippedSide | null)[],
  sources: GearSources | null,
  enemy: Enemy,
  { rotations }: TeamRotation,
): TeamMember[] {
  // Who wears echoes that cost too much cannot be calculated: the server would refuse the others too
  const helpers = sides.flatMap((side) =>
    side && !costsTooMuch(side, sources) ? [{ characterId: side.detail.id, ...buildRequestOf(side, sources) }] : [],
  )
  // Who enters the field after who is in the order of the places; after the last one comes the first
  const order = sides.flatMap((side) => (side ? [side.detail.id] : []))
  const places = [useMember(0), useMember(1), useMember(2)]
  return places.flatMap(({ side, ...member }) => (side ? [{ side, ...member }] : []))

  function useMember(index: number) {
    const side = sides[index]
    const chosen = rotations[index]
    const id = side?.detail.id
    const previousId = id && order.at(order.indexOf(id) - 1)
    const companions = helpers
      .filter(({ characterId }) => characterId !== id)
      .map((helper) => ({ ...helper, entersBefore: helper.characterId === previousId }))
    const build = useSideBuild(side, sources, { enemy, rotation: rotationRequestOf(chosen), companions })
    return { place: membersOf(team)[index], side, chosen, ...build }
  }
}
