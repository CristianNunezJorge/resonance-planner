import type { KeyboardEvent } from 'react'
import SelectField from '../../components/SelectField'
import type { CharacterFilterValue } from './filter'
import { formatGameTerm } from './format'
import type { GameElement, WeaponType } from './types'

const ELEMENTS: GameElement[] = ['AERO', 'ELECTRO', 'FUSION', 'GLACIO', 'HAVOC', 'SPECTRO']
const WEAPON_TYPES: WeaponType[] = ['BROADBLADE', 'GAUNTLETS', 'PISTOLS', 'RECTIFIER', 'SWORD']

function optionsOf(allLabel: string, codes: string[]) {
  return [{ value: '', label: allLabel }, ...codes.map((code) => ({ value: code, label: formatGameTerm(code) }))]
}

interface CharacterFilterProps {
  // Prefix of the ids of the fields, unique in the page
  idPrefix: string
  value: CharacterFilterValue
  onChange: (value: CharacterFilterValue) => void
  // How many characters the filter leaves, read by screen readers when it changes (WCAG 4.1.3)
  found: number
}

// Search by name, element and weapon for the lists of characters (D147)
function CharacterFilter({ idPrefix, value, onChange, found }: CharacterFilterProps) {
  // The fields are inside a form: Enter here must not send it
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
          value={value.text}
          onChange={(event) => onChange({ ...value, text: event.target.value })}
          onKeyDown={keepForm}
          autoComplete="off"
        />
      </div>
      <div className="col-6 col-md-3">
        <SelectField
          id={`${idPrefix}-element`}
          label="Elemento"
          value={value.element}
          onChange={(element) => onChange({ ...value, element: element as GameElement | '' })}
          options={optionsOf('Tutti', ELEMENTS)}
        />
      </div>
      <div className="col-6 col-md-3">
        <SelectField
          id={`${idPrefix}-weapon`}
          label="Arma"
          value={value.weaponType}
          onChange={(weaponType) => onChange({ ...value, weaponType: weaponType as WeaponType | '' })}
          options={optionsOf('Tutte', WEAPON_TYPES)}
        />
      </div>
      <p className="col-12 small text-body-secondary mt-0 mb-3" role="status">
        {found === 1 ? '1 personaggio trovato' : `${found} personaggi trovati`}
      </p>
    </div>
  )
}

export default CharacterFilter
