import { sideIdOf } from './compare'

export const COMPARE_PATH = '/confronti'
// The open tab is in the address, like in the pages of the catalog: "?scheda=armi"
export const TAB_PARAM = 'scheda'
export const WEAPONS_TAB = 'armi'
export const ECHOES_TAB = 'eco'
export const TEAMS_TAB = 'squadre'

/** The comparison with this character already on the first side. */
export function comparePath(characterId: string, isOwn: boolean): string {
  return `${COMPARE_PATH}?${new URLSearchParams({ a: sideIdOf(characterId, isOwn) })}`
}

/** The comparison with this weapon already on the first side. */
export function compareWeaponPath(weaponId: string): string {
  return `${COMPARE_PATH}?${new URLSearchParams({ [TAB_PARAM]: WEAPONS_TAB, 'arma-a': weaponId })}`
}

/** The comparison with this echo of the catalog already on the first side. */
export function compareEchoPath(echoId: string): string {
  return `${COMPARE_PATH}?${new URLSearchParams({ [TAB_PARAM]: ECHOES_TAB, 'eco-a': echoId })}`
}

/** The same with an echo of the user. */
export function compareOwnEchoPath(characterId: string, slot: number, echoId: string): string {
  return compareEchoPath(ownEchoId({ characterId, slot, echoId }))
}

/**
 * How the address names an echo of the user: "mio-jinhsi-1-jue". The name of the echo is there for who does not have it,
 * and sees the one of the catalog.
 */
export function ownEchoId({ characterId, slot, echoId }: { characterId: string; slot: number; echoId: string }): string {
  return `mio-${characterId}-${slot}-${echoId}`
}
