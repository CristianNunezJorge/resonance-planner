import { useRef } from 'react'
import SelectField, { type SelectGroup } from '../../components/SelectField'
import LevelPicker from '../progress/LevelPicker'
import { REFINEMENTS } from '../roster/weapons'
import type { SideKey } from './sideChoice'
import { chosenWeapon, weaponSideId, type WeaponChoiceValues, type WeaponSide } from './weaponChoice'

interface WeaponPanelProps {
  sideKey: SideKey
  title: string
  weapons: SelectGroup[]
  side: WeaponSide | null
  onChange: (choice: WeaponChoiceValues) => void
}

// The choices of a weapon to compare: which one, level and refinement (D156)
function WeaponPanel({ sideKey, title, weapons, side, onChange }: WeaponPanelProps) {
  const panelRef = useRef<HTMLElement>(null)
  const id = `weapon-${sideKey}`
  const sideId = side ? weaponSideId(side) : ''

  // The button disappears when it is pressed: the focus moves to its panel (WCAG 2.4.3)
  const reset = () => {
    panelRef.current?.focus()
    onChange(chosenWeapon(sideId))
  }

  return (
    <section ref={panelRef} tabIndex={-1} className="info-card" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="h5">
        {title}
      </h2>
      <SelectField
        id={id}
        label="Arma"
        value={sideId}
        onChange={(chosen) => onChange(chosenWeapon(chosen))}
        options={[{ value: '', label: "Scegli un'arma" }, ...weapons]}
      />
      {side && (
        <>
          <div className="compare-values">
            <LevelPicker
              id={id}
              label="Livello"
              value={side.level}
              rules={side.rules}
              ascensionLabel={(cap) => `Ascensione del livello ${cap} fatta`}
              onLevel={(level) =>
                onChange({ sideId, level: { level, ascended: false }, refinement: side.refinement })
              }
              onAscension={(ascended) =>
                onChange({ sideId, level: { ...side.level, ascended }, refinement: side.refinement })
              }
            />
            <SelectField
              id={`${id}-refinement`}
              label="Affinamento"
              value={String(side.refinement)}
              onChange={(value) => onChange({ sideId, level: side.level, refinement: Number(value) })}
              options={REFINEMENTS.map((value) => ({ value: String(value), label: String(value) }))}
            />
          </div>
          {side.isCustom && (
            <button type="button" className="btn btn-outline-light btn-sm mt-3" onClick={reset}>
              {side.own ? 'Torna ai valori del roster' : 'Torna ai valori di partenza'}
            </button>
          )}
        </>
      )}
    </section>
  )
}

export default WeaponPanel
