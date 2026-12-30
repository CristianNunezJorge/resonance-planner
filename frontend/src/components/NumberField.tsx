import { useState } from 'react'

interface NumberFieldProps {
  id: string
  label: string
  // Null when nothing is written, only for a field that can stay empty
  value: number | null
  min: number
  max: number
  onChange: (value: number | null) => void
  isOptional?: boolean
  // The label is only for screen readers, where the page already says what the number is
  isLabelHidden?: boolean
  hint?: string
}

const DIGITS = /^\d+$/

// A whole number. While someone writes, the field can also have a text that is not one, like an empty one: it stays
// there until the focus leaves, and only the numbers between the limits go to the page
function NumberField(props: NumberFieldProps) {
  const { id, label, value, min, max, onChange, isOptional = false, isLabelHidden = false, hint } = props
  const [draft, setDraft] = useState<string | null>(null)
  const isWrong = draft !== null && !isValid(draft)
  const errorId = `${id}-error`
  const hintId = `${id}-hint`

  function isValid(text: string): boolean {
    return text === '' ? isOptional : DIGITS.test(text) && Number(text) >= min && Number(text) <= max
  }

  const write = (text: string) => {
    setDraft(text)
    if (isValid(text)) {
      onChange(text === '' ? null : Number(text))
    }
  }

  return (
    <div className="number-field">
      <label htmlFor={id} className={isLabelHidden ? 'visually-hidden' : 'form-label'}>
        {label}
      </label>
      <input
        id={id}
        name={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        className={isWrong ? 'form-control is-invalid' : 'form-control'}
        value={draft ?? value ?? ''}
        onChange={(event) => write(event.target.value.trim())}
        onBlur={() => setDraft(null)}
        aria-invalid={isWrong || undefined}
        aria-describedby={[hint && hintId, isWrong && errorId].filter(Boolean).join(' ') || undefined}
      />
      {hint && (
        <div id={hintId} className="form-text">
          {hint}
        </div>
      )}
      {isWrong && (
        <div id={errorId} className="invalid-feedback">
          Da {min} a {max}.
        </div>
      )}
    </div>
  )
}

export default NumberField
