import { sideIdOf } from './compare'

export const COMPARE_PATH = '/confronti'
// The open tab is in the address, like in the pages of the catalog: "?scheda=armi"
export const TAB_PARAM = 'scheda'
export const WEAPONS_TAB = 'armi'

/** The comparison with this character already on the first side. */
export function comparePath(characterId: string, isOwn: boolean): string {
  return `${COMPARE_PATH}?${new URLSearchParams({ a: sideIdOf(characterId, isOwn) })}`
}

/** The comparison with this weapon already on the first side. */
export function compareWeaponPath(weaponId: string): string {
  return `${COMPARE_PATH}?${new URLSearchParams({ [TAB_PARAM]: WEAPONS_TAB, 'arma-a': weaponId })}`
}
