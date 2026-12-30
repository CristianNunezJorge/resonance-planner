import { idsSharingLevels } from '../../catalog/levelGroup'
import type { CharacterSummary } from '../../catalog/types'
import { parseSideId } from '../compare'
import type { MemberKey, TeamKey } from '../sideChoice'
import type { EquippedSide } from '../sideGear'
import type { SideBuild } from '../useSideBuild'

/** A character of a team, with its stats. */
export type TeamMember = SideBuild & { side: EquippedSide }

export const TEAM_TITLES: Record<TeamKey, string> = { a: 'Prima squadra', b: 'Seconda squadra' }

export function membersOf(team: TeamKey): [MemberKey, MemberKey, MemberKey] {
  return [`${team}1`, `${team}2`, `${team}3`]
}

/**
 * Who can take each place of a team: a character can be there only once, and the four Rovers are the same one. When the
 * address has it twice, the first place keeps it.
 */
export function candidatesOf(
  params: URLSearchParams,
  team: TeamKey,
  characters: CharacterSummary[],
): CharacterSummary[][] {
  const taken = membersOf(team).reduce<string[][]>((places, key) => {
    const chosen = characters.find(({ id }) => id === parseSideId(params.get(key) ?? '').characterId)
    const isFree = chosen && !places.flat().includes(chosen.id)
    return [...places, isFree ? idsSharingLevels(characters, chosen) : []]
  }, [])
  return taken.map((_, place) => {
    const takenByOthers = taken.filter((_ids, other) => other !== place).flat()
    return characters.filter(({ id }) => !takenByOthers.includes(id))
  })
}

/** The other team in the place of this one, with every choice. */
export function copyTeam(params: URLSearchParams, to: TeamKey): URLSearchParams {
  const from = to === 'a' ? 'b' : 'a'
  const all = [...params]
  const copied = all.filter(([name]) => isOf(from, name)).map(([name, value]) => [to + name.slice(1), value])
  return new URLSearchParams([...all.filter(([name]) => !isOf(to, name)), ...copied])
}

function isOf(team: TeamKey, name: string): boolean {
  return membersOf(team).some((key) => name === key || name.startsWith(`${key}-`))
}

// "Resonators" are always more than one, except in "Resonators with this Echo", that means who has it
const ABOUT_THE_TEAM =
  /\bteam|\bparty\b|\b(nearby|incoming|next|other) Resonator\b|\bResonators\b(?! with this Echo)|\bcharacters nearby\b|\bactive Resonator's\b/i

/** Whether a text of the game names the team, or someone else of it. */
export function isAboutTheTeam(text: string): boolean {
  return ABOUT_THE_TEAM.test(text)
}
