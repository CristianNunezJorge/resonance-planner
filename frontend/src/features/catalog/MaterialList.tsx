import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import ItemIcon from '../../components/ItemIcon'
import { fetchMaterials } from './catalogSlice'

interface MaterialListProps {
  // The material whose icon to show, and the text next to it ("3 Elegy Tacet Core")
  lines: { key: string; iconMaterialId: string; text: string }[]
}

// Materials with their icon (D150). The icons come from the catalog: until it is loaded, or if it cannot be, their place
// stays empty and the text is there all the same.
function MaterialList({ lines }: MaterialListProps) {
  const dispatch = useAppDispatch()
  const materials = useAppSelector((state) => state.catalog.materials)
  const icons = new Map(materials.map((material) => [material.id, material.icon]))

  useEffect(() => {
    void dispatch(fetchMaterials())
  }, [dispatch])

  return (
    <ul className="material-list small">
      {lines.map((line) => (
        <li key={line.key}>
          <ItemIcon icon={icons.get(line.iconMaterialId) ?? null} size="sm" />
          {line.text}
        </li>
      ))}
    </ul>
  )
}

export default MaterialList
