import ItemIcon from '../../components/ItemIcon'
import CatalogLink from './CatalogLink'
import { formatGameTerm } from './format'
import { weaponPath } from './paths'
import Stars from './Stars'
import type { WeaponSummary } from './types'

// The weapons with their icon (D150), stars, type and secondary stat
function WeaponGrid({ weapons }: { weapons: WeaponSummary[] }) {
  return (
    <ul className="catalog-grid">
      {weapons.map((weapon) => (
        <li key={weapon.id}>
          <CatalogLink to={weaponPath(weapon.id)} className="catalog-item">
            <ItemIcon icon={weapon.icon} />
            <span>
              <span lang="en" className="catalog-item-name">
                {weapon.name}
              </span>
              <span className="d-block small">
                <Stars rarity={weapon.rarity} />{' '}
                <span className="text-body-secondary">
                  {formatGameTerm(weapon.weaponType)}
                  {weapon.secondaryStat && ` · ${weapon.secondaryStat}`}
                </span>
              </span>
            </span>
          </CatalogLink>
        </li>
      ))}
    </ul>
  )
}

export default WeaponGrid
