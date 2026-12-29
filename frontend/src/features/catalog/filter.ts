import type { CharacterSummary, GameElement, WeaponType } from './types'

// The search and the two filters over the characters of the catalog (D147); an empty text means "all"
export interface CharacterFilterValue {
  text: string
  element: GameElement | ''
  weaponType: WeaponType | ''
}

export const NO_FILTER: CharacterFilterValue = { text: '', element: '', weaponType: '' }

// "Yangyang: Xuanling" is found with "yangyang xuan" too, and "Jué" with "jue": only letters without accents and digits
// count
function searchable(text: string): string {
  return text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

/** True when the name contains the text that the user typed; an empty text finds every name. */
export function matchesName(name: string, typed: string): boolean {
  return searchable(name).includes(searchable(typed))
}

export function filterCharacters(characters: CharacterSummary[], filter: CharacterFilterValue): CharacterSummary[] {
  return characters.filter(
    (character) =>
      matchesName(character.name, filter.text) &&
      (filter.element === '' || character.element === filter.element) &&
      (filter.weaponType === '' || character.weaponType === filter.weaponType),
  )
}
