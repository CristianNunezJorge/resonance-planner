import { useEffect, type ReactNode } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import { fetchWeapons } from '../catalog/catalogSlice'
import type { WeaponSummary } from '../catalog/types'

interface WeaponsLoaderProps {
  children: (weapons: WeaponSummary[]) => ReactNode
}

// The weapons of the catalog, loaded once for every page that needs them: a failure is told only in their panel
function WeaponsLoader({ children }: WeaponsLoaderProps) {
  const dispatch = useAppDispatch()
  const { weapons, weaponsStatus, weaponsError } = useAppSelector((state) => state.catalog)

  useEffect(() => {
    void dispatch(fetchWeapons())
  }, [dispatch])

  if (weaponsStatus === 'failed') {
    return <ErrorState message={weaponsError ?? ''} onRetry={() => void dispatch(fetchWeapons())} />
  }
  return weaponsStatus === 'succeeded' ? children(weapons) : <LoadingState />
}

export default WeaponsLoader
