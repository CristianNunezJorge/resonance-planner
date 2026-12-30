import { apiRequest } from '../../api/client'
import type {
  CharacterCost,
  CharacterDetail,
  CharacterSummary,
  EchoDetail,
  EchoSummary,
  GameRules,
  MaterialSummary,
  Sonata,
  WeaponDetail,
  WeaponSummary,
} from './types'

// Public catalog: no token needed (D49)
export function getCharacters(signal?: AbortSignal): Promise<CharacterSummary[]> {
  return apiRequest<CharacterSummary[]>('/api/game/characters', { signal })
}

export function getCharacter(characterId: string, signal?: AbortSignal): Promise<CharacterDetail> {
  return apiRequest<CharacterDetail>(`/api/game/characters/${encodeURIComponent(characterId)}`, { signal })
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
