import type { RequestFailure } from '../../api/client'
import { useAppDispatch } from '../../app/hooks'
import { toastShown } from '../../app/toastSlice'
import { addWeapon, removeWeapon, updateWeapon } from './rosterSlice'
import type { NewWeapon, WeaponProgress } from './types'

const SAVE_FAILED: RequestFailure = { code: 'INTERNAL_ERROR', message: 'Non è stato possibile salvare.', status: 0 }

/** The changes of the weapons, with their toast: each one answers null when it worked, or the failure to show. */
export function useWeaponChanges() {
  const dispatch = useAppDispatch()

  const add = async (weapon: NewWeapon, message: string) => {
    const result = await dispatch(addWeapon(weapon))
    if (addWeapon.rejected.match(result)) {
      return result.payload ?? SAVE_FAILED
    }
    dispatch(toastShown(message))
    return null
  }

  const update = async (id: number, progress: WeaponProgress, message: string) => {
    const { characterId, refinement, currentLevel, currentRank, targetLevel, targetRank } = progress
    const values = { characterId, refinement, currentLevel, currentRank, targetLevel, targetRank }
    const result = await dispatch(updateWeapon({ id, progress: values }))
    if (updateWeapon.rejected.match(result)) {
      return result.payload ?? SAVE_FAILED
    }
    dispatch(toastShown(message))
    return null
  }

  const remove = async (id: number, message: string) => {
    const result = await dispatch(removeWeapon(id))
    if (removeWeapon.rejected.match(result)) {
      return result.payload ?? SAVE_FAILED
    }
    dispatch(toastShown(message))
    return null
  }

  return { add, update, remove }
}
