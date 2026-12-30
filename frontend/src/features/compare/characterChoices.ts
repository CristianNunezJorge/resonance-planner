import type { SelectGroup } from '../../components/SelectField'
import type { CharacterSummary } from '../catalog/types'
import type { RosterEntry } from '../roster/types'
import { parseSideId, sideIdOf } from './compare'

/**
 * The side to show for the one in the address: the character of the catalog when it is not in the roster, nobody when it
 * does not exist.
 */
export function availableSideId(sideId: string, characters: CharacterSummary[], entries: RosterEntry[]): string {
  const { characterId, isOwn } = parseSideId(sideId)
  if (!characters.some(({ id }) => id === characterId)) {
    return ''
  }
  return sideIdOf(characterId, isOwn && entries.some((entry) => entry.characterId === characterId))
}

/** The characters to choose from: first the ones of the user, then the whole catalog. */
export function groupsOf(characters: CharacterSummary[], entries: RosterEntry[]): SelectGroup[] {
  const levels = new Map(entries.map(({ characterId, currentLevel }) => [characterId, currentLevel]))
  const mine = characters.filter(({ id }) => levels.has(id))
  const catalog = {
    label: 'Dal catalogo',
    options: characters.map(({ id, name, icon }) => ({ value: sideIdOf(id, false), label: name, icon })),
  }
  if (mine.length === 0) {
    return [catalog]
  }
  const own = {
    label: 'I miei personaggi',
    options: mine.map(({ id, name, icon }) => ({
      value: sideIdOf(id, true),
      label: `${name} (dal tuo roster, livello ${levels.get(id)})`,
      icon,
    })),
  }
  return [own, catalog]
}
