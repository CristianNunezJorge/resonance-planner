import type {
  BuildStats,
  BuildStatsRequest,
  Enemy,
  MoveDamage,
  RotationDamage,
  RotationRequest,
} from '../catalog/types'
import { buildRequestOf, totalCostOf, type EquippedSide, type GearSources } from './sideGear'
import { useBuildStats } from './useBuildStats'

/** The stats of a side with all it wears, and what stops them from being calculated. */
export interface SideBuild {
  // Null while it loads, or when it cannot be calculated
  build: BuildStats | null
  isLoading: boolean
  // What its moves do, null until it is known. While other values are calculated the previous ones are still here
  moves: MoveDamage[] | null
  // The damage of its rotation, null like the moves
  rotation: RotationDamage | null
  areMovesLoading: boolean
  // The last answer for this character: which moves and effects it has, also when it changed something a moment ago
  known: BuildStats | null
  hasFailed: boolean
  // The server refuses echoes that cost too much: nobody asks it
  isTooExpensive: boolean
  maxCost: number
  retry: () => void
}

/** Who gets the damage, and with which moves: null when nobody chose them. */
export interface Fight {
  enemy: Enemy
  rotation: RotationRequest | null
}

/**
 * The sources are null when weapons and echoes cannot be read; without a side there is nothing to calculate, and
 * without a fight there is no damage.
 */
export function useSideBuild(
  side: EquippedSide | null,
  sources: GearSources | null,
  fight: Fight | null = null,
): SideBuild {
  const maxCost = sources?.echoes.catalog.rules.maxTotalCost ?? Infinity
  const isTooExpensive = side?.gear ? totalCostOf(side.gear) > maxCost : false
  const request = side && !isTooExpensive ? { ...buildRequestOf(side, sources), ...fight } : null
  const { state, latest, retry } = useBuildStats(side?.detail.id ?? '', request)
  const isLoading = state.status === 'loading'
  const previous = request && latest?.characterId === side?.detail.id ? latest : null
  // Another enemy or rotation does not change the stats: they stay on the page while the damage arrives
  const isSameBuild = previous !== null && request !== null && withoutFight(previous.build) === withoutFight(request)
  const shown = state.status === 'ready' || isLoading ? previous?.stats : null
  return {
    build: state.status === 'ready' ? state.detail : isLoading && isSameBuild ? previous.stats : null,
    isLoading: isLoading && !isSameBuild,
    moves: shown?.damage ?? null,
    rotation: shown?.rotation ?? null,
    areMovesLoading: isLoading && request !== null,
    known: previous?.stats ?? null,
    hasFailed: state.status === 'failed' || state.status === 'missing',
    isTooExpensive,
    maxCost,
    retry,
  }
}

function withoutFight(build: BuildStatsRequest): string {
  return JSON.stringify({ ...build, enemy: null, rotation: null })
}
