import { useEffect, useRef } from 'react'
import { useMediaQuery } from './useMediaQuery'

// A mouse that can hover, and no request to reduce motion: on a phone or with "reduce motion" the card stays still and
// keeps only its depth (D142, point 7)
const CAN_TILT = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
// About 8 degrees at the edge of the card (D142, point 8): enough to see the depth, not so much that it is hard to read
const MAX_TILT_DEGREES = 8
const TILT_PROPERTIES = ['--tilt-x', '--tilt-y', '--glare-x', '--glare-y'] as const

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1)

/**
 * Tilts a card after the mouse (D142): the returned ref goes on the element with the perspective, and the hook writes
 * on it --tilt-x and --tilt-y (the rotation) and --glare-x and --glare-y (the light), once per frame with
 * requestAnimationFrame, plus data-tilting while the mouse is on it. The CSS does the rest (_showcase.scss).
 * Only CSS variables change, through the CSSOM, so the Content-Security-Policy needs no inline style.
 */
export function useTilt<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const canTilt = useMediaQuery(CAN_TILT)

  useEffect(() => {
    const element = ref.current
    if (!canTilt || element === null) {
      return undefined
    }
    let frame = 0
    let pointerX = 0
    let pointerY = 0

    // The box is read in the frame, not at every event: a page that scrolled under the mouse is still right
    const draw = () => {
      frame = 0
      const box = element.getBoundingClientRect()
      if (box.width === 0 || box.height === 0) {
        return
      }
      const x = clamp01((pointerX - box.left) / box.width)
      const y = clamp01((pointerY - box.top) / box.height)
      element.style.setProperty('--tilt-x', `${((0.5 - y) * 2 * MAX_TILT_DEGREES).toFixed(2)}deg`)
      element.style.setProperty('--tilt-y', `${((x - 0.5) * 2 * MAX_TILT_DEGREES).toFixed(2)}deg`)
      element.style.setProperty('--glare-x', `${(x * 100).toFixed(1)}%`)
      element.style.setProperty('--glare-y', `${(y * 100).toFixed(1)}%`)
    }

    // Only the mouse: on a laptop with a touch screen a tap also sends pointer events, and the card would stay tilted
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') {
        return
      }
      pointerX = event.clientX
      pointerY = event.clientY
      if (frame === 0) {
        frame = requestAnimationFrame(draw)
      }
    }

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') {
        return
      }
      element.dataset.tilting = ''
      onMove(event)
    }

    // Back to flat: without the variables the CSS uses 0deg, and its transition brings the card back slowly
    const reset = () => {
      cancelAnimationFrame(frame)
      frame = 0
      delete element.dataset.tilting
      TILT_PROPERTIES.forEach((property) => element.style.removeProperty(property))
    }

    element.addEventListener('pointerenter', onEnter)
    element.addEventListener('pointermove', onMove)
    element.addEventListener('pointerleave', reset)
    element.addEventListener('pointercancel', reset)
    return () => {
      element.removeEventListener('pointerenter', onEnter)
      element.removeEventListener('pointermove', onMove)
      element.removeEventListener('pointerleave', reset)
      element.removeEventListener('pointercancel', reset)
      reset()
    }
  }, [canTilt])

  return ref
}
