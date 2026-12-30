import { calculateBuildStats } from '../catalog/catalogApi'
import type { BuildStats, BuildStatsRequest } from '../catalog/types'
import { useCatalogDetail } from '../catalog/useCatalogDetail'

/** The stats of a side: null while they load, or when they cannot be calculated. */
export interface BuildAnswer {
  build: BuildStats | null
  isLoading: boolean
}

/** The stats of a character with what it wears, calculated by the server (D156); a null build asks for nothing. */
export function useBuildStats(characterId: string, build: BuildStatsRequest | null) {
  return useCatalogDetail(build ? JSON.stringify([characterId, build]) : '', loadBuildStats)
}

// The whole request is the key: the same choices ask the server only once
async function loadBuildStats(key: string, signal: AbortSignal): Promise<BuildStats | null> {
  if (key === '') {
    return null
  }
  const [characterId, build] = JSON.parse(key) as [string, BuildStatsRequest]
  return calculateBuildStats(characterId, build, signal)
}
