import { useCallback, useEffect, useMemo } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { fetchWeapons } from '../catalog/catalogSlice'
import type { GameRules } from '../catalog/types'
import { useEchoCatalog } from '../catalog/useEchoCatalog'
import type { OwnedWeapon } from '../roster/types'
import type { GearSources } from './sideGear'
import { useOwnEchoes } from './useOwnEchoes'

export type GearState = { status: 'loading' | 'failed' } | { status: 'ready'; sources: GearSources }

/** The weapons and the echoes to choose from, of the catalog and of the user. Without them the rest works all the same. */
export function useGearSources(ownWeapons: OwnedWeapon[], rules: GameRules) {
  const dispatch = useAppDispatch()
  const { weapons, weaponsStatus } = useAppSelector((state) => state.catalog)
  const { state: catalog, retry: retryCatalog } = useEchoCatalog()
  const { state: owned, retry: retryOwned } = useOwnEchoes()

  useEffect(() => {
    void dispatch(fetchWeapons())
  }, [dispatch])

  const isCatalogFailed = catalog.status === 'failed' || catalog.status === 'missing'
  const isOwnedFailed = owned.status === 'failed' || owned.status === 'missing'
  const retry = useCallback(() => {
    void dispatch(fetchWeapons())
    if (isCatalogFailed) {
      retryCatalog()
    }
    if (isOwnedFailed) {
      retryOwned()
    }
  }, [dispatch, isCatalogFailed, isOwnedFailed, retryCatalog, retryOwned])

  const state = useMemo((): GearState => {
    if (weaponsStatus === 'failed' || isCatalogFailed || isOwnedFailed) {
      return { status: 'failed' }
    }
    if (weaponsStatus !== 'succeeded' || catalog.status !== 'ready' || owned.status !== 'ready') {
      return { status: 'loading' }
    }
    const echoes = { catalog: catalog.detail, owned: owned.detail, rules }
    return { status: 'ready', sources: { weapons, ownWeapons, echoes } }
  }, [weapons, weaponsStatus, ownWeapons, rules, catalog, owned, isCatalogFailed, isOwnedFailed])

  return { state, retry }
}
