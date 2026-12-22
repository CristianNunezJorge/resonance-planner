export const ROSTER_PATH = '/roster'

/** The page of a character of the roster (D149). */
export function characterPath(characterId: string): string {
  return `${ROSTER_PATH}/${encodeURIComponent(characterId)}`
}
