import ListFilter from '../../components/ListFilter'
import type { CharacterFilterValue } from './filter'
import { ELEMENTS, optionsOf, WEAPON_TYPES } from './options'
import type { GameElement, WeaponType } from './types'

interface CharacterFilterProps {
  // Prefix of the ids of the fields, unique in the page
  idPrefix: string
  value: CharacterFilterValue
  onChange: (value: CharacterFilterValue) => void
  // How many characters the filter leaves
  found: number
}

// Search by name, element and weapon for the lists of characters (D147)
function CharacterFilter({ idPrefix, value, onChange, found }: CharacterFilterProps) {
  return (
    <ListFilter
      idPrefix={idPrefix}
      text={value.text}
      onTextChange={(text) => onChange({ ...value, text })}
      selects={[
        {
          id: 'element',
          label: 'Elemento',
          value: value.element,
          onChange: (element) => onChange({ ...value, element: element as GameElement | '' }),
          options: optionsOf('Tutti', ELEMENTS),
        },
        {
          id: 'weapon',
          label: 'Arma',
          value: value.weaponType,
          onChange: (weaponType) => onChange({ ...value, weaponType: weaponType as WeaponType | '' }),
          options: optionsOf('Tutte', WEAPON_TYPES),
        },
      ]}
      result={found === 1 ? '1 personaggio trovato' : `${found} personaggi trovati`}
    />
  )
}

export default CharacterFilter
