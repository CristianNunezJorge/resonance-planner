export const ROSTER_PATH = '/roster'

/** The page of a character of the roster (D149). */
export function characterPath(characterId: string): string {
  return `${ROSTER_PATH}/${encodeURIComponent(characterId)}`
}

/** The parameter of the address with the character to add. */
export const ADD_PARAM = 'aggiungi'

/** The roster with the form to add this character already open (D154). */
export function addCharacterPath(characterId: string): string {
  return `${ROSTER_PATH}?${new URLSearchParams({ [ADD_PARAM]: characterId })}`
}
