import { useAppSelector } from '../../app/hooks'
import ItemIcon from '../../components/ItemIcon'
import { formatNeed, iconMaterialOf } from './format'
import type { MaterialNeed } from './types'

interface MissingMaterialsProps {
  // Only the lines with something missing
  materials: MaterialNeed[]
}

// The materials still missing, each with its icon (D150). The icons come from the catalog: until it is loaded their
// place stays empty.
function MissingMaterials({ materials }: MissingMaterialsProps) {
  const catalog = useAppSelector((state) => state.catalog.materials)
  const icons = new Map(catalog.map((material) => [material.id, material.icon]))

  return (
    <ul className="missing-materials small">
      {materials.map((line) => (
        <li key={line.materialId}>
          <ItemIcon icon={icons.get(iconMaterialOf(line.materialId)) ?? null} size="sm" />
          {formatNeed(line)}
        </li>
      ))}
    </ul>
  )
}

export default MissingMaterials
