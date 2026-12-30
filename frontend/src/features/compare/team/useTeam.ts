import type { MemberKey, TeamKey } from '../sideChoice'
import type { EquippedSide, GearSources } from '../sideGear'
import { useEquippedSide } from '../useEquippedSide'
import type { SideSources } from '../useEquippedSide'
import { useSideBuild, type Fight } from '../useSideBuild'
import { candidatesOf, membersOf, type TeamMember } from './team'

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

/** The stats of a team: one request for each character, and none for an empty place. */
export function useTeamBuilds(
  [first, second, third]: (EquippedSide | null)[],
  sources: GearSources | null,
  fight: Fight,
): TeamMember[] {
  const places = [
    { side: first, ...useSideBuild(first, sources, fight) },
    { side: second, ...useSideBuild(second, sources, fight) },
    { side: third, ...useSideBuild(third, sources, fight) },
  ]
  return places.flatMap(({ side, ...build }) => (side ? [{ side, ...build }] : []))
}
