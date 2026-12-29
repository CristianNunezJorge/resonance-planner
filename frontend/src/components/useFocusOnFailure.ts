import { useEffect, type RefObject } from 'react'

/**
 * After a failed attempt the focus goes to the first wrong field of the form, or to its alert when no field is to blame
 * (WCAG 3.3.1). The attempts are counted, so the same mistake made twice moves the focus twice.
 */
export function useFocusOnFailure(formRef: RefObject<HTMLFormElement | null>, failedAttempts: number) {
  useEffect(() => {
    if (failedAttempts === 0) {
      return
    }
    const form = formRef.current
    const problem =
      form?.querySelector<HTMLElement>('[aria-invalid="true"]') ?? form?.querySelector<HTMLElement>('[role="alert"]')
    problem?.focus()
  }, [formRef, failedAttempts])
}
