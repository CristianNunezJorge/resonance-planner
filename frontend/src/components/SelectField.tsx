export interface SelectOption {
  value: string
  label: string
}

// Options under a title, like "I miei personaggi"
export interface SelectGroup {
  label: string
  options: SelectOption[]
}

interface SelectFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  options: (SelectOption | SelectGroup)[]
  // Short help under the field, read by screen readers together with the label
  hint?: string
  // The message for this field, from the page or from the server (D46): shown under the select and linked to it (D70)
  error?: string
}

// A labelled select with its hint and its error, like FormField is for the text inputs
function SelectField({ id, label, value, onChange, options, hint, error }: SelectFieldProps) {
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <select
        id={id}
        name={id}
        className={error ? 'form-select is-invalid' : 'form-select'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      >
        {options.map((item) =>
          'options' in item ? (
            <optgroup key={item.label} label={item.label}>
              {item.options.map(renderOption)}
            </optgroup>
          ) : (
            renderOption(item)
          ),
        )}
      </select>
      {hint && (
        <div id={hintId} className="form-text">
          {hint}
        </div>
      )}
      {error && (
        <div id={errorId} className="invalid-feedback">
          {error}
        </div>
      )}
    </div>
  )
}

function renderOption({ value, label }: SelectOption) {
  return (
    <option key={value} value={value}>
      {label}
    </option>
  )
}

export default SelectField
