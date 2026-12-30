import { apiRequest } from '../../api/client'
import type {
  CharacterCost,
  CharacterDetail,
  CharacterSummary,
  EchoDetail,
  EchoSummary,
  EquippedStatValues,
  GameRules,
  MaterialSummary,
  Sonata,
  StatValues,
  WeaponDetail,
  WeaponStatValues,
  WeaponSummary,
} from './types'

// Public catalog: no token needed (D49)
export function getCharacters(signal?: AbortSignal): Promise<CharacterSummary[]> {
  return apiRequest<CharacterSummary[]>('/api/game/characters', { signal })
}

export function getCharacter(characterId: string, signal?: AbortSignal): Promise<CharacterDetail> {
  return apiRequest<CharacterDetail>(`/api/game/characters/${encodeURIComponent(characterId)}`, { signal })
}

/** The base stats at a level, with its ascension rank (D156). */
export function getCharacterStats(
  characterId: string,
  level: number,
  rank: number,
  signal?: AbortSignal,
): Promise<StatValues> {
  const query = new URLSearchParams({ level: String(level), rank: String(rank) })
  return apiRequest<StatValues>(`/api/game/characters/${encodeURIComponent(characterId)}/stats?${query}`, { signal })
}

/** Everything a character needs from level 1 to the maximum (D154). */
export function getCharacterCost(characterId: string, signal?: AbortSignal): Promise<CharacterCost> {
  return apiRequest<CharacterCost>(`/api/game/characters/${encodeURIComponent(characterId)}/cost`, { signal })
}

export function getMaterials(signal?: AbortSignal): Promise<MaterialSummary[]> {
  return apiRequest<MaterialSummary[]>('/api/game/materials', { signal })
}

/** From the rarest, then by name. */
export function getWeapons(signal?: AbortSignal): Promise<WeaponSummary[]> {
  return apiRequest<WeaponSummary[]>('/api/game/weapons', { signal })
}

export function getWeapon(weaponId: string, signal?: AbortSignal): Promise<WeaponDetail> {
  return apiRequest<WeaponDetail>(`/api/game/weapons/${encodeURIComponent(weaponId)}`, { signal })
}

/** ATK and secondary stat at a level, with its ascension rank (D156). */
export function getWeaponStats(
  weaponId: string,
  level: number,
  rank: number,
  signal?: AbortSignal,
): Promise<WeaponStatValues> {
  const query = new URLSearchParams({ level: String(level), rank: String(rank) })
  return apiRequest<WeaponStatValues>(`/api/game/weapons/${encodeURIComponent(weaponId)}/stats?${query}`, { signal })
}

export interface LeveledItem {
  id: string
  level: number
  rank: number
}

/** The stats of a character with a weapon, each at its level (D156). */
export function getEquippedStats(
  character: LeveledItem,
  weapon: LeveledItem,
  signal?: AbortSignal,
): Promise<EquippedStatValues> {
  const query = new URLSearchParams({
    level: String(character.level),
    rank: String(character.rank),
    weaponId: weapon.id,
    weaponLevel: String(weapon.level),
    weaponRank: String(weapon.rank),
  })
  return apiRequest<EquippedStatValues>(
    `/api/game/characters/${encodeURIComponent(character.id)}/equipped-stats?${query}`,
    { signal },
  )
}

export function getEchoes(signal?: AbortSignal): Promise<EchoSummary[]> {
  return apiRequest<EchoSummary[]>('/api/game/echoes', { signal })
}

export function getEcho(echoId: string, signal?: AbortSignal): Promise<EchoDetail> {
  return apiRequest<EchoDetail>(`/api/game/echoes/${encodeURIComponent(echoId)}`, { signal })
}

export function getSonatas(signal?: AbortSignal): Promise<Sonata[]> {
  return apiRequest<Sonata[]>('/api/game/sonatas', { signal })
}

export function getGameRules(signal?: AbortSignal): Promise<GameRules> {
  return apiRequest<GameRules>('/api/game/rules', { signal })
}
