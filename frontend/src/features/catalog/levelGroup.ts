import type { CharacterSummary } from './types'

/**
 * The ids of the characters that share level and goal with this one, itself included (D147): the four Rovers are one
 * character of the game. Only its own id for all the others.
 */
export function idsSharingLevels(characters: CharacterSummary[], character: CharacterSummary): string[] {
  return character.levelGroup === null
    ? [character.id]
    : characters.filter(({ levelGroup }) => levelGroup === character.levelGroup).map(({ id }) => id)
}
