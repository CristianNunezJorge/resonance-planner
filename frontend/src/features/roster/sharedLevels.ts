import { idsSharingLevels } from '../catalog/levelGroup'
import type { CharacterSummary } from '../catalog/types'
import type { RosterEntry } from './types'

/** True when another character of the roster has the same levels, like the four Rovers (D147). */
export function changesOthers(entries: RosterEntry[], characters: CharacterSummary[], characterId: string): boolean {
  const character = characters.find((candidate) => candidate.id === characterId)
  const ids = character ? idsSharingLevels(characters, character) : []
  return entries.some((entry) => entry.characterId !== characterId && ids.includes(entry.characterId))
}
