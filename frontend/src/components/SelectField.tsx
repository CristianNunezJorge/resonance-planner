import ItemIcon from './ItemIcon'

export interface SelectOption {
  value: string
  label: string
  // The icon of a thing of the game, null when it has none (D157). Left out when the option is not one, like "Nessuno"
  icon?: string | null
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

// A labelled select with its hint and its error, like FormField is for the text inputs. The options can have an icon:
// it is still the select of the browser, and the ones that cannot draw icons write only the text (D157)
function SelectField({ id, label, value, onChange, options, hint, error }: SelectFieldProps) {
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined
  const everyOption = options.flatMap((item) => ('options' in item ? item.options : [item]))
  const hasIcons = everyOption.some(({ icon }) => icon !== undefined)
  const chosen = everyOption.find((option) => option.value === value)
  const className = ['form-select', hasIcons && 'select-icons', error && 'is-invalid'].filter(Boolean).join(' ')

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <select
        id={id}
        name={id}
        className={className}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      >
        {/* What the closed select shows. It is not a button of the page: nobody can press it or reach it */}
        {hasIcons && chosen && (
          <button type="button">
            <OptionContent {...chosen} />
          </button>
        )}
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

function renderOption(option: SelectOption) {
  return (
    <option key={option.value} value={option.value}>
      {option.icon === undefined ? option.label : <OptionContent {...option} />}
    </option>
  )
}

function OptionContent({ label, icon }: SelectOption) {
  return (
    <>
      {icon !== undefined && <ItemIcon icon={icon} size="sm" />}
      <span className="select-label">{label}</span>
    </>
  )
}

export default SelectField
