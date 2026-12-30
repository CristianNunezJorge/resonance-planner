import { useRef } from 'react'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import { getCharacterCost } from '../catalog/catalogApi'
import { formatNumber } from '../catalog/format'
import MaterialList from '../catalog/MaterialList'
import { iconMaterialOf } from '../catalog/needs'
import type { CharacterDetail, CostLine } from '../catalog/types'
import { useCatalogDetail } from '../catalog/useCatalogDetail'

// What the two need from level 1 to the maximum: first the materials they share, then the others. The totals come from
// the server (D3)
function CompareMaterials({ left, right }: { left: CharacterDetail; right: CharacterDetail }) {
  const leftCost = useCatalogDetail(left.id, getCharacterCost)
  const rightCost = useCatalogDetail(right.id, getCharacterCost)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const costs = [leftCost, rightCost]
  const failed = costs.filter(({ state }) => state.status === 'failed' || state.status === 'missing')

  // The "Riprova" button disappears with the error: the focus moves to the title (WCAG 2.4.3)
  const retryFailed = () => {
    headingRef.current?.focus()
    failed.forEach(({ retry }) => retry())
  }

  return (
    <section aria-labelledby="compare-materials">
      <h2 ref={headingRef} tabIndex={-1} id="compare-materials" className="h4 terminal-section-title">
        Materiali, dal livello 1 al massimo
      </h2>
      {failed.length > 0 && (
        <ErrorState message="I materiali non sono disponibili in questo momento." onRetry={retryFailed} />
      )}
      {failed.length === 0 && costs.some(({ state }) => state.status === 'loading') && <LoadingState size="section" />}
      {leftCost.state.status === 'ready' && rightCost.state.status === 'ready' && (
        <Differences
          left={{ name: left.name, lines: leftCost.state.detail.total }}
          right={{ name: right.name, lines: rightCost.state.detail.total }}
        />
      )}
    </section>
  )
}

interface Side {
  name: string
  lines: CostLine[]
}

const isIn = (lines: CostLine[], line: CostLine) =>
  lines.some(({ materialId, quantity }) => materialId === line.materialId && quantity === line.quantity)

function Differences({ left, right }: { left: Side; right: Side }) {
  return (
    <>
      <Group title="A tutti e due serve lo stesso" lines={left.lines.filter((line) => isIn(right.lines, line))} />
      <div className="info-grid">
        <Group title={`Solo ${left.name}`} lines={left.lines.filter((line) => !isIn(right.lines, line))} />
        <Group title={`Solo ${right.name}`} lines={right.lines.filter((line) => !isIn(left.lines, line))} />
      </div>
    </>
  )
}

function Group({ title, lines }: { title: string; lines: CostLine[] }) {
  if (lines.length === 0) {
    return null
  }
  return (
    <div className="info-card mb-3">
      <h3 className="h6">{title}</h3>
      <MaterialList
        lines={lines.map((line) => ({
          key: line.materialId,
          iconMaterialId: iconMaterialOf(line.materialId),
          text: `${formatNumber(line.quantity)} ${line.name}`,
        }))}
      />
    </div>
  )
}

export default CompareMaterials
