import type { KeyboardEvent } from 'react'
import ItemIcon from './ItemIcon'

export interface IconOption {
  value: string
  name: string
  detail: string
  icon: string | null
}

interface IconRadioGroupProps {
  // The name of the radios, unique in the page
  id: string
  legend: string
  value: string
  onChange: (value: string) => void
  options: IconOption[]
  hint?: string
  error?: string
}

// A choice among things of the game shown with their icon and a detail (D150), all in sight: a select has them in a list
// that opens (D157). The names are the English ones of the game.
function IconRadioGroup({ id, legend, value, onChange, options, hint, error }: IconRadioGroupProps) {
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  // With nothing to choose from there is no wrong radio to go to: the error itself is announced and takes the focus
  const alertProps = options.length === 0 ? { role: 'alert', tabIndex: -1 } : {}

  // Enter on a radio only means "this one": it must not send a form whose other fields were not seen yet
  const keepForm = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
    }
  }

  return (
    <fieldset className="mb-3" aria-describedby={hint ? hintId : undefined}>
      <legend className="form-label fs-6">{legend}</legend>
      <div className="icon-options">
        {options.map((option) => (
          <label key={option.value} className="icon-option">
            <input
              type="radio"
              name={id}
              className="form-check-input flex-shrink-0 mt-0"
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              onKeyDown={keepForm}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
            />
            <ItemIcon icon={option.icon} />
            <span>
              <span lang="en">{option.name}</span>
              <span className="d-block small text-body-secondary">{option.detail}</span>
            </span>
          </label>
        ))}
      </div>
      {hint && (
        <p id={hintId} className="form-text mb-0">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} {...alertProps} className="text-danger-emphasis small mt-1 mb-0">
          {error}
        </p>
      )}
    </fieldset>
  )
}

export default IconRadioGroup
