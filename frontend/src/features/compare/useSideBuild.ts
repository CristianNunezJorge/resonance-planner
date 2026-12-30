import type { BuildStats } from '../catalog/types'
import { buildRequestOf, totalCostOf, type EquippedSide, type GearSources } from './sideGear'
import { useBuildStats } from './useBuildStats'

/** The stats of a side with all it wears, and what stops them from being calculated. */
export interface SideBuild {
  // Null while it loads, or when it cannot be calculated
  build: BuildStats | null
  isLoading: boolean
  hasFailed: boolean
  // The server refuses echoes that cost too much: nobody asks it
  isTooExpensive: boolean
  maxCost: number
  retry: () => void
}

/** The sources are null when weapons and echoes cannot be read; without a side there is nothing to calculate. */
export function useSideBuild(side: EquippedSide | null, sources: GearSources | null): SideBuild {
  const maxCost = sources?.echoes.catalog.rules.maxTotalCost ?? Infinity
  const isTooExpensive = side?.gear ? totalCostOf(side.gear) > maxCost : false
  const request = side && !isTooExpensive ? buildRequestOf(side, sources) : null
  const { state, retry } = useBuildStats(side?.detail.id ?? '', request)
  return {
    build: state.status === 'ready' ? state.detail : null,
    isLoading: state.status === 'loading',
    hasFailed: state.status === 'failed' || state.status === 'missing',
    isTooExpensive,
    maxCost,
    retry,
  }
}
