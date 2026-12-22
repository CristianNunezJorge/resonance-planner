import { useEffect, useRef, type FormEvent, type ReactNode } from 'react'

interface BuildFormProps {
  // The title of the form for screen readers
  label: string
  isDirty: boolean
  isSaving: boolean
  error: string | null
  onSubmit: () => void
  children: ReactNode
}

// The form of a tab of the character page: its error at the top, the button at the bottom with a word that says when
// there is something to save
function BuildForm({ label, isDirty, isSaving, error, onSubmit, children }: BuildFormProps) {
  const alertRef = useRef<HTMLDivElement>(null)

  // A save that failed brings the focus to its message (WCAG 3.3.1)
  useEffect(() => {
    if (error !== null) {
      alertRef.current?.focus()
    }
  }, [error])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!isSaving) {
      onSubmit()
    }
  }

  return (
    <form aria-label={label} onSubmit={handleSubmit} noValidate>
      {error !== null && (
        <div ref={alertRef} role="alert" tabIndex={-1} className="alert alert-danger">
          {error}
        </div>
      )}
      {children}
      <div className="d-flex flex-wrap justify-content-end align-items-center gap-3">
        <p role="status" className="small text-body-secondary mb-0">
          {isDirty && !isSaving ? 'Modifiche non salvate' : ''}
        </p>
        {/* Not disabled while it saves: the focus must stay on it (WCAG 2.4.3) */}
        <button type="submit" className="btn btn-primary" aria-disabled={isSaving}>
          {isSaving ? 'Salvataggio in corso…' : 'Salva'}
        </button>
      </div>
    </form>
  )
}

export default BuildForm
