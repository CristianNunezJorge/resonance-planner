import { calculateBuildStats } from '../catalog/catalogApi'
import type { BuildStats, BuildStatsRequest } from '../catalog/types'
import { useCatalogDetail } from '../catalog/useCatalogDetail'

/** The stats of a character with what it wears, calculated by the server (D156). */
export function useBuildStats(characterId: string, build: BuildStatsRequest) {
  return useCatalogDetail(JSON.stringify([characterId, build]), loadBuildStats)
}

// The whole request is the key: the same choices ask the server only once
function loadBuildStats(key: string, signal: AbortSignal): Promise<BuildStats> {
  const [characterId, build] = JSON.parse(key) as [string, BuildStatsRequest]
  return calculateBuildStats(characterId, build, signal)
}
