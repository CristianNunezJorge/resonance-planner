import { useAppSelector } from '../../../app/hooks'
import ListFilter from '../../../components/ListFilter'
import CatalogListPage from '../CatalogListPage'
import { fetchWeapons } from '../catalogSlice'
import { matchesName } from '../filter'
import { formatStars } from '../format'
import { knownOr, WEAPON_TYPES, weaponTypeOptions } from '../options'
import { useUrlFilter } from '../useUrlFilter'
import WeaponGrid from '../WeaponGrid'

const FILTER_KEYS = ['nome', 'tipo', 'stelle'] as const
const RARITIES = ['5', '4', '3', '2', '1']
const RARITY_OPTIONS = [
  { value: '', label: 'Tutte' },
  ...RARITIES.map((value) => ({ value, label: formatStars(Number(value)) })),
]

function WeaponsCatalogPage() {
  const { weapons, weaponsStatus, weaponsError } = useAppSelector((state) => state.catalog)
  const { values, change } = useUrlFilter(FILTER_KEYS)
  const weaponType = knownOr(values.tipo, WEAPON_TYPES)
  const rarity = knownOr(values.stelle, RARITIES)
  const shown = weapons.filter(
    (weapon) =>
      matchesName(weapon.name, values.nome) &&
      (weaponType === '' || weapon.weaponType === weaponType) &&
      (rarity === '' || String(weapon.rarity) === rarity),
  )

  return (
    <CatalogListPage
      title="Armi"
      intro="Tutte le armi, dalle più rare, con il loro effetto e i materiali delle ascensioni."
      load={fetchWeapons}
      status={weaponsStatus}
      error={weaponsError}
    >
      <ListFilter
        idPrefix="catalog"
        text={values.nome}
        onTextChange={(nome) => change({ nome })}
        selects={[
          {
            id: 'type',
            label: 'Tipo',
            value: weaponType,
            onChange: (tipo) => change({ tipo }),
            options: weaponTypeOptions('Tutti'),
          },
          {
            id: 'rarity',
            label: 'Stelle',
            value: rarity,
            onChange: (stelle) => change({ stelle }),
            options: RARITY_OPTIONS,
          },
        ]}
        result={shown.length === 1 ? '1 arma trovata' : `${shown.length} armi trovate`}
      />
      <WeaponGrid weapons={shown} />
    </CatalogListPage>
  )
}

export default WeaponsCatalogPage
