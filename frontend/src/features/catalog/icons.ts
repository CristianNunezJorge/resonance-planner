import type { CharacterSkill, WeaponType } from './types'

// Only "folder/name.webp" or "folder/folder/name.webp", with lowercase letters, digits and hyphens: the icons
// are files of public/ (D30)
const IMAGE_PATH = /^(?:[a-z0-9-]+\/)+[a-z0-9-]+\.webp$/

/**
 * The address of an icon of the catalog on this site, or null when the path from the API does not
 * look like a file of public/. A path such as "/evil.example/x.webp" would otherwise become "//evil.example/x.webp",
 * another site.
 */
export function imageUrl(path: string | null): string | null {
  return path !== null && IMAGE_PATH.test(path) ? `/${path}` : null
}

/**
 * The icon of a skill: public/skills/ has a file with the id of each one (D155). The Normal Attack has the icon of the
 * type of weapon, like in the game.
 */
export function skillIcon(skill: Pick<CharacterSkill, 'id' | 'type'>, weaponType: WeaponType): string {
  return skill.type === 'NORMAL_ATTACK' ? weaponTypeIcon(weaponType) : `skills/${skill.id}.webp`
}

export function weaponTypeIcon(type: WeaponType): string {
  return `skills/weapon-${type.toLowerCase()}.webp`
}

export function chainIcon(characterId: string, position: number): string {
  return `chain/${characterId}-${position}.webp`
}
