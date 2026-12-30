import { useCallback } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { getCharacter, getCharacterStats } from '../catalog/catalogApi'
import type { GameRules, StatValues } from '../catalog/types'
import { useCatalogDetail } from '../catalog/useCatalogDetail'
import { getBuild } from '../roster/rosterApi'
import { loadRoster } from '../roster/rosterSlice'
import type { RosterEntry } from '../roster/types'
import { parseSideId, resolveSide, type CompareSide, type LoadedSide } from './compare'
import type { SideChoice } from './sideChoice'

export type SideState =
  | { status: 'empty' | 'loading' | 'failed' }
  // The stats of a level just chosen arrive a moment later: until then the side has none
  | { status: 'ready'; side: CompareSide; statsStatus: 'ready' | 'loading' | 'failed' }

/** A side of the comparison: the character, with the build of the user if it is his, and the stats at its level. */
export function useCompareSide(choice: SideChoice, entries: RosterEntry[], rules: GameRules) {
  const dispatch = useAppDispatch()
  const token = useAppSelector((state) => state.auth.token)
  const loadSide = useCallback(
    async (sideId: string, signal: AbortSignal): Promise<LoadedSide | null> => {
      if (sideId === '') {
        return null
      }
      const { characterId, isOwn } = parseSideId(sideId)
      const [detail, own] = await Promise.all([
        getCharacter(characterId, signal),
        isOwn && token ? getBuild(token, characterId, signal) : null,
      ])
      return { detail, own }
    },
    [token],
  )
  const { state, retry: retryCharacter } = useCatalogDetail(choice.sideId, loadSide)
  const loaded = state.status === 'ready' ? state.detail : null
  const { characterId, isOwn } = parseSideId(choice.sideId)
  const entry = isOwn ? entries.find((item) => item.characterId === characterId) : undefined
  const side = loaded && resolveSide(loaded, entry, choice, rules)

  // The stats of the starting level are already here
  const known = side && [side.own?.stats, side.detail.stats?.maxLevel].find((stats) => isAtLevelOf(side, stats, rules))
  const statsKey = side && !known ? `${side.detail.id} ${side.level.level} ${side.rank}` : ''
  const { state: statsState, retry: retryStats } = useCatalogDetail(statsKey, loadStats)

  const retry = useCallback(() => {
    retryCharacter()
    retryStats()
    // A character removed from the roster on another device: the fresh roster takes it away from the choices
    if (isOwn) {
      void dispatch(loadRoster())
    }
  }, [retryCharacter, retryStats, isOwn, dispatch])

  return { state: sideStateOf(), retry }

  function sideStateOf(): SideState {
    if (choice.sideId === '') {
      return { status: 'empty' }
    }
    if (!side) {
      return { status: state.status === 'loading' ? 'loading' : 'failed' }
    }
    const asked = statsState.status === 'ready' ? statsState.detail : null
    const isPending = !known && (statsState.status === 'loading' || statsState.status === 'failed')
    return {
      status: 'ready',
      side: { ...side, stats: known ?? asked },
      statsStatus: isPending ? statsState.status : 'ready',
    }
  }
}

// The build has the stats of the level in the roster, the catalog those of the maximum. At the level of an ascension
// they are asked for: there are two values, before and after it
function isAtLevelOf(
  side: Omit<CompareSide, 'stats'>,
  stats: StatValues | null | undefined,
  rules: GameRules,
): boolean {
  return stats?.level === side.level.level && !rules.ascensionLevels.includes(side.level.level)
}

async function loadStats(key: string, signal: AbortSignal): Promise<StatValues | null> {
  if (key === '') {
    return null
  }
  const [characterId, level, rank] = key.split(' ')
  return getCharacterStats(characterId, Number(level), Number(rank), signal)
}
