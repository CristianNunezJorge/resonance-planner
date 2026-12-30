import type { RefObject } from 'react'
import { useAppDispatch } from '../../app/hooks'
import { loadRoster } from '../roster/rosterSlice'
import { parseSideId } from './compare'
import { hasFailed } from './useCompareSide'
import type { useEquippedSide } from './useEquippedSide'

type Equipped = ReturnType<typeof useEquippedSide>

/** Asks again for the characters that did not arrive. */
export function useRetryFailed(resultRef: RefObject<HTMLElement | null>): (sides: Equipped[]) => void {
  const dispatch = useAppDispatch()
  return (sides) => {
    const failed = sides.filter(({ state }) => hasFailed(state))
    // The "Riprova" button disappears with the error: the focus moves to the result (WCAG 2.4.3)
    resultRef.current?.focus()
    failed.forEach(({ retry }) => retry())
    // A character removed from the roster on another device: the fresh roster takes it away from the choices
    if (failed.some(({ choice }) => parseSideId(choice.sideId).isOwn)) {
      void dispatch(loadRoster())
    }
  }
}
