import { useCallback } from 'react'
import { getWeapon, getWeaponStats } from '../catalog/catalogApi'
import type { WeaponDetail, WeaponStatValues } from '../catalog/types'
import { useCatalogDetail } from '../catalog/useCatalogDetail'
import type { WeaponSide } from './weaponChoice'

export interface WeaponData {
  detail: WeaponDetail | null
  isDetailFailed: boolean
  stats: WeaponStatValues | null
  areStatsLoading: boolean
  hasFailed: boolean
  retry: () => void
}

/** What the server knows of a weapon: the texts of its effect, and the stats at the chosen level. */
export function useWeaponData(side: WeaponSide | null): WeaponData {
  const { state: detail, retry: retryDetail } = useCatalogDetail(side?.weapon.id ?? '', loadWeapon)
  const statsKey = side ? `${side.weapon.id} ${side.level.level} ${side.rank}` : ''
  const { state: stats, retry: retryStats } = useCatalogDetail(statsKey, loadStats)
  const isDetailFailed = detail.status === 'failed' || detail.status === 'missing'
  const areStatsFailed = stats.status === 'failed' || stats.status === 'missing'

  const retry = useCallback(() => {
    if (isDetailFailed) {
      retryDetail()
    }
    if (areStatsFailed) {
      retryStats()
    }
  }, [isDetailFailed, areStatsFailed, retryDetail, retryStats])

  return {
    detail: detail.status === 'ready' ? detail.detail : null,
    isDetailFailed,
    stats: stats.status === 'ready' ? stats.detail : null,
    areStatsLoading: stats.status === 'loading',
    hasFailed: isDetailFailed || areStatsFailed,
    retry,
  }
}

async function loadWeapon(id: string, signal: AbortSignal): Promise<WeaponDetail | null> {
  return id === '' ? null : getWeapon(id, signal)
}

async function loadStats(key: string, signal: AbortSignal): Promise<WeaponStatValues | null> {
  if (key === '') {
    return null
  }
  const [weaponId, level, rank] = key.split(' ')
  return getWeaponStats(weaponId, Number(level), Number(rank), signal)
}
