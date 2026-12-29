import { useEffect, type RefObject } from 'react'

/**
 * A form that takes the place of the button that opened it gets the focus on its first control: otherwise the focus
 * would be lost with the button (WCAG 2.4.3). A form that is always on the page must not take it.
 */
export function useFocusOnOpen(formRef: RefObject<HTMLFormElement | null>, takesFocus: boolean) {
  useEffect(() => {
    if (takesFocus) {
      formRef.current?.querySelector<HTMLElement>('input, select')?.focus()
    }
    // Only when the form appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
