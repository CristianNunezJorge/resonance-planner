import { useState, type KeyboardEvent } from 'react'
import IconRadioGroup from '../../components/IconRadioGroup'
import SelectField from '../../components/SelectField'
import { formatGameTerm } from '../catalog/format'
import type { WeaponSummary, WeaponType } from '../catalog/types'
import { filterWeapons, formatStars } from './weapons'

const WEAPON_TYPES: WeaponType[] = ['BROADBLADE', 'GAUNTLETS', 'PISTOLS', 'RECTIFIER', 'SWORD']

interface WeaponChoiceProps {
  idPrefix: string
  weapons: WeaponSummary[]
  // When the type is already decided the filter is not shown
  weaponType?: WeaponType
  value: string
  onChange: (weaponId: string) => void
  error?: string
}

// The weapon of the catalog to add: there are more than a hundred, so the list has a search and a filter
function WeaponChoice({ idPrefix, weapons, weaponType, value, onChange, error }: WeaponChoiceProps) {
  const [text, setText] = useState('')
  const [chosenType, setChosenType] = useState<WeaponType | ''>('')
  const found = filterWeapons(weapons, text, weaponType ?? chosenType)

  // The field is inside a form: Enter here must not send it
  const keepForm = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
    }
  }

  // The chosen weapon stays in the list even when the filter leaves it out
  const options = weapons
    .filter((weapon) => weapon.id === value || found.includes(weapon))
    .map((weapon) => ({ value: weapon.id, name: weapon.name, detail: formatStars(weapon.rarity), icon: weapon.icon }))

  return (
    <>
      <div className="row g-2 align-items-end">
        <div className="col-12 col-md-8 mb-3">
          <label htmlFor={`${idPrefix}-search`} className="form-label">
            Cerca per nome
          </label>
          <input
            id={`${idPrefix}-search`}
            type="search"
            className="form-control"
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={keepForm}
            autoComplete="off"
          />
        </div>
        {!weaponType && (
          <div className="col-12 col-md-4">
            <SelectField
              id={`${idPrefix}-type`}
              label="Tipo"
              value={chosenType}
              onChange={(type) => setChosenType(type as WeaponType | '')}
              options={[
                { value: '', label: 'Tutti' },
                ...WEAPON_TYPES.map((type) => ({ value: type, label: formatGameTerm(type) })),
              ]}
            />
          </div>
        )}
        <p className="col-12 small text-body-secondary mt-0 mb-3" role="status">
          {found.length === 1 ? '1 arma trovata' : `${found.length} armi trovate`}
        </p>
      </div>
      <IconRadioGroup
        id={`${idPrefix}-weapon`}
        legend="Arma"
        value={value}
        onChange={onChange}
        options={options}
        error={error}
      />
    </>
  )
}

export default WeaponChoice
