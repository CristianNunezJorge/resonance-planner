import MaterialList from '../catalog/MaterialList'
import { iconMaterialOf } from '../catalog/needs'
import { formatNeed } from './format'
import type { MaterialNeed } from './types'

interface MissingMaterialsProps {
  // Only the lines with something missing
  materials: MaterialNeed[]
}

// The materials still missing, each with its icon (D150)
function MissingMaterials({ materials }: MissingMaterialsProps) {
  return (
    <MaterialList
      lines={materials.map((line) => ({
        key: line.materialId,
        iconMaterialId: iconMaterialOf(line.materialId),
        text: formatNeed(line),
      }))}
    />
  )
}

export default MissingMaterials
