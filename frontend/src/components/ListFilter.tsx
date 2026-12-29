import type { KeyboardEvent } from 'react'
import SelectField, { type SelectOption } from './SelectField'

interface ListFilterProps {
  // Prefix of the ids of the fields, unique in the page
  idPrefix: string
  text: string
  onTextChange: (text: string) => void
  selects?: { id: string; label: string; value: string; onChange: (value: string) => void; options: SelectOption[] }[]
  // What the filter leaves, for example "3 armi trovate", read by screen readers when it changes (WCAG 4.1.3)
  result: string
}

// The search by name and the selects over a list of the catalog (D147, D149)
function ListFilter({ idPrefix, text, onTextChange, selects = [], result }: ListFilterProps) {
  // The fields can be inside a form: Enter here must not send it
  const keepForm = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
    }
  }

  return (
    <div className="row g-2 align-items-end">
      <div className="col-12 col-md-6 mb-3">
        <label htmlFor={`${idPrefix}-search`} className="form-label">
          Cerca per nome
        </label>
        <input
          id={`${idPrefix}-search`}
          type="search"
          className="form-control"
          value={text}
          onChange={(event) => onTextChange(event.target.value)}
          onKeyDown={keepForm}
          autoComplete="off"
        />
      </div>
      {selects.map((select) => (
        <div className="col-6 col-md-3" key={select.id}>
          <SelectField {...select} id={`${idPrefix}-${select.id}`} />
        </div>
      ))}
      <p className="col-12 small text-body-secondary mt-0 mb-3" role="status">
        {result}
      </p>
    </div>
  )
}

export default ListFilter
