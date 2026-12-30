import { useRef } from 'react'
import SelectField, { type SelectGroup } from '../../components/SelectField'
import type { SideKey } from './sideChoice'
import { chosenWeapon, weaponSideId, type WeaponChoiceValues, type WeaponSide } from './weaponChoice'
import WeaponValueFields from './WeaponValueFields'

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
          <WeaponValueFields id={id} side={side} onChange={onChange} />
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
