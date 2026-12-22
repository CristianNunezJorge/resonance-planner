import type { CharacterSummary, GameElement, WeaponType } from './types'

// The search and the two filters over the characters of the catalog (D147); an empty text means "all"
export interface CharacterFilterValue {
  text: string
  element: GameElement | ''
  weaponType: WeaponType | ''
}

export const NO_FILTER: CharacterFilterValue = { text: '', element: '', weaponType: '' }

// "Yangyang: Xuanling" is found with "yangyang xuan" too: only letters and digits count
function searchable(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, '')
}

export function filterCharacters(characters: CharacterSummary[], filter: CharacterFilterValue): CharacterSummary[] {
  const text = searchable(filter.text)
  return characters.filter(
    (character) =>
      searchable(character.name).includes(text) &&
      (filter.element === '' || character.element === filter.element) &&
      (filter.weaponType === '' || character.weaponType === filter.weaponType),
  )
}
