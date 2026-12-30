import SelectField from '../../components/SelectField'
import LevelPicker from '../progress/LevelPicker'
import { REFINEMENTS } from '../roster/weapons'
import { weaponSideId, type WeaponChoiceValues, type WeaponSide } from './weaponChoice'

interface WeaponValueFieldsProps {
  // Prefix of the ids of the fields, unique in the page
  id: string
  side: WeaponSide
  onChange: (choice: WeaponChoiceValues) => void
}

// Level and refinement of a weapon in a comparison
function WeaponValueFields({ id, side, onChange }: WeaponValueFieldsProps) {
  const { level, refinement } = side
  const sideId = weaponSideId(side)

  return (
    <div className="compare-values">
      <LevelPicker
        id={id}
        label="Livello"
        value={level}
        rules={side.rules}
        ascensionLabel={(cap) => `Ascensione del livello ${cap} fatta`}
        onLevel={(chosen) => onChange({ sideId, level: { level: chosen, ascended: false }, refinement })}
        onAscension={(ascended) => onChange({ sideId, level: { ...level, ascended }, refinement })}
      />
      <SelectField
        id={`${id}-refinement`}
        label="Affinamento"
        value={String(refinement)}
        onChange={(value) => onChange({ sideId, level, refinement: Number(value) })}
        options={REFINEMENTS.map((value) => ({ value: String(value), label: String(value) }))}
      />
    </div>
  )
}

export default WeaponValueFields
