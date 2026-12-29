export const CATALOG_PATH = '/catalogo'
export const WEAPONS_PATH = `${CATALOG_PATH}/armi`
export const ECHOES_PATH = `${CATALOG_PATH}/eco`
export const SONATAS_PATH = `${CATALOG_PATH}/set`

/** The page of a character in the public catalog; the one of the roster is another (D149). */
export function catalogCharacterPath(characterId: string): string {
  return `${CATALOG_PATH}/personaggi/${encodeURIComponent(characterId)}`
}

export function weaponPath(weaponId: string): string {
  return `${WEAPONS_PATH}/${encodeURIComponent(weaponId)}`
}

export function echoPath(echoId: string): string {
  return `${ECHOES_PATH}/${encodeURIComponent(echoId)}`
}

export function sonataPath(sonataId: string): string {
  return `${SONATAS_PATH}/${encodeURIComponent(sonataId)}`
}
