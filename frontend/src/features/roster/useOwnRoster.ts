import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { loadRoster } from './rosterSlice'

/**
 * The roster of the user for the public pages of the catalog (D154): asked for only when there is a user who has
 * finished the guided setup. Without one, or if it cannot be read, the page works all the same.
 */
export function useOwnRoster() {
  const dispatch = useAppDispatch()
  const canUse = useAppSelector((state) => state.auth.user?.onboardingCompleted === true)
  const { status, entries, weapons } = useAppSelector((state) => state.roster)

  useEffect(() => {
    if (canUse && status === 'idle') {
      void dispatch(loadRoster())
    }
  }, [canUse, status, dispatch])

  return { canUse, status, entries, weapons }
}
