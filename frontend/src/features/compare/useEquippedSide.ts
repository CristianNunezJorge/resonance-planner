import type { CharacterSummary, GameRules } from '../catalog/types'
import type { RosterEntry } from '../roster/types'
import { availableSideId } from './characterChoices'
import { readSide, type SideKey } from './sideChoice'
import { readGear, type EquippedSide } from './sideGear'
import { useCompareSide } from './useCompareSide'
import type { GearState } from './useGearSources'

/** What is needed to read a side from the address. */
export interface SideSources {
  characters: CharacterSummary[]
  // The roster of the user, empty for a visitor
  entries: RosterEntry[]
  rules: GameRules
  gearState: GearState
}

/** A side of the comparison as the address describes it: who it is and, once they are known, its weapon and echoes. */
export function useEquippedSide(key: SideKey, params: URLSearchParams, sources: SideSources) {
  const { characters, entries, rules, gearState } = sources
  const written = readSide(params, key, rules)
  const choice = { ...written, sideId: availableSideId(written.sideId, characters, entries) }
  const { state, retry } = useCompareSide(choice, entries, rules)
  return { key, choice, state, side: state.status === 'ready' ? equip(state.side) : null, retry }

  function equip(side: Omit<EquippedSide, 'gear'>): EquippedSide {
    const gear = gearState.status === 'ready' ? readGear(params, key, side, gearState.sources) : null
    return { ...side, isCustom: side.isCustom || (gear?.isCustom ?? false), gear }
  }
}
