import { useCallback } from 'react'
import { useAppSelector } from '../../app/hooks'
import { useCatalogDetail } from '../catalog/useCatalogDetail'
import { getOwnedEchoes } from '../roster/rosterApi'
import type { OwnedEcho } from '../roster/types'

const NONE: OwnedEcho[] = []

/** The echoes of the user, asked for again every time the tab opens: the roster may have changed. None for a visitor. */
export function useOwnEchoes() {
  const token = useAppSelector((state) => (state.auth.user?.onboardingCompleted ? state.auth.token : null))
  const load = useCallback(
    async (_id: string, signal: AbortSignal) => (token ? getOwnedEchoes(token, signal) : NONE),
    [token],
  )
  return useCatalogDetail(token ? 'own' : '', load).state
}
