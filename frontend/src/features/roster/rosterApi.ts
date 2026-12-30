import { apiRequest } from '../../api/client'
import type {
  CharacterBuild,
  CharacterRequirements,
  FarmingPlan,
  InventoryItem,
  NewWeapon,
  OwnedEcho,
  OwnedWeapon,
  Progress,
  RosterEntry,
  SavedBuild,
  WeaponProgress,
} from './types'

// The personal area of the roster page (D44): the user is always the one of the token. The identifiers go into the
// path encoded, so a value can never change the address (T17-T27 reminder).

export function getRoster(token: string): Promise<RosterEntry[]> {
  return apiRequest<RosterEntry[]>('/api/me/roster', { token })
}

export function addToRoster(token: string, entry: RosterEntry): Promise<RosterEntry> {
  return apiRequest<RosterEntry>('/api/me/roster', { method: 'POST', body: entry, token })
}

export function updateInRoster(token: string, characterId: string, progress: Progress): Promise<RosterEntry> {
  return apiRequest<RosterEntry>(`/api/me/roster/${encodeURIComponent(characterId)}`, {
    method: 'PUT',
    body: progress,
    token,
  })
}

export function removeFromRoster(token: string, characterId: string): Promise<void> {
  return apiRequest<void>(`/api/me/roster/${encodeURIComponent(characterId)}`, { method: 'DELETE', token })
}

export function getBuild(token: string, characterId: string, signal?: AbortSignal): Promise<SavedBuild> {
  return apiRequest<SavedBuild>(`/api/me/roster/${encodeURIComponent(characterId)}/build`, { token, signal })
}

/** Replaces skills, echoes and chain of the character: what is not in the build is forgotten (D145). */
export function putBuild(token: string, characterId: string, build: CharacterBuild): Promise<CharacterBuild> {
  return apiRequest<CharacterBuild>(`/api/me/roster/${encodeURIComponent(characterId)}/build`, {
    method: 'PUT',
    body: build,
    token,
  })
}

/** The echoes of all the characters of which the user wrote which echo they are (D156). */
export function getOwnedEchoes(token: string, signal?: AbortSignal): Promise<OwnedEcho[]> {
  return apiRequest<OwnedEcho[]>('/api/me/echoes', { token, signal })
}

export function getOwnedWeapons(token: string): Promise<OwnedWeapon[]> {
  return apiRequest<OwnedWeapon[]>('/api/me/weapons', { token })
}

export function postWeapon(token: string, weapon: NewWeapon): Promise<OwnedWeapon> {
  return apiRequest<OwnedWeapon>('/api/me/weapons', { method: 'POST', body: weapon, token })
}

export function putWeapon(token: string, id: number, progress: WeaponProgress): Promise<OwnedWeapon> {
  return apiRequest<OwnedWeapon>(`/api/me/weapons/${id}`, { method: 'PUT', body: progress, token })
}

export function deleteWeapon(token: string, id: number): Promise<void> {
  return apiRequest<void>(`/api/me/weapons/${id}`, { method: 'DELETE', token })
}

/** The requirements of every character of the roster, in one request (D147). */
export function getAllRequirements(token: string): Promise<CharacterRequirements[]> {
  return apiRequest<CharacterRequirements[]>('/api/me/roster/requirements', { token })
}

export function getFarmingPlan(token: string): Promise<FarmingPlan> {
  return apiRequest<FarmingPlan>('/api/me/farming-plan', { token })
}

export function getInventory(token: string): Promise<InventoryItem[]> {
  return apiRequest<InventoryItem[]>('/api/me/inventory', { token })
}

export function putInventoryQuantity(token: string, materialId: string, quantity: number): Promise<InventoryItem> {
  return apiRequest<InventoryItem>(`/api/me/inventory/${encodeURIComponent(materialId)}`, {
    method: 'PUT',
    body: { quantity },
    token,
  })
}
