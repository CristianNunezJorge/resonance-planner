import { sideIdOf } from './compare'

export const COMPARE_PATH = '/confronti'

/** The comparison with this character already on the first side. */
export function comparePath(characterId: string, isOwn: boolean): string {
  return `${COMPARE_PATH}?${new URLSearchParams({ a: sideIdOf(characterId, isOwn) })}`
}
