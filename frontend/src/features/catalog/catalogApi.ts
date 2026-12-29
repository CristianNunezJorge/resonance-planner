import { apiRequest } from '../../api/client'
import type { CharacterDetail, CharacterSummary, GameRules, MaterialSummary, WeaponSummary } from './types'

// Public catalog: no token needed (D49)
export function getCharacters(signal?: AbortSignal): Promise<CharacterSummary[]> {
  return apiRequest<CharacterSummary[]>('/api/game/characters', { signal })
}

export function getCharacter(characterId: string, signal?: AbortSignal): Promise<CharacterDetail> {
  return apiRequest<CharacterDetail>(`/api/game/characters/${encodeURIComponent(characterId)}`, { signal })
}

export function getMaterials(signal?: AbortSignal): Promise<MaterialSummary[]> {
  return apiRequest<MaterialSummary[]>('/api/game/materials', { signal })
}

/** From the rarest, then by name. */
export function getWeapons(signal?: AbortSignal): Promise<WeaponSummary[]> {
  return apiRequest<WeaponSummary[]>('/api/game/weapons', { signal })
}

export function getGameRules(signal?: AbortSignal): Promise<GameRules> {
  return apiRequest<GameRules>('/api/game/rules', { signal })
}
