import { formatNumber } from './format'
import MaterialList from './MaterialList'
import type { MaterialCost } from './types'

interface CostStepsProps {
  steps: { label: string; costs: MaterialCost[] }[]
}

// The materials of each step of a growth, such as the six ascensions, one step per line
function CostSteps({ steps }: CostStepsProps) {
  return (
    <dl className="cost-steps">
      {steps.map((step) => (
        <div key={step.label} className="cost-step">
          <dt>{step.label}</dt>
          <dd>
            <MaterialList
              lines={step.costs.map((cost) => ({
                key: cost.materialId,
                iconMaterialId: cost.materialId,
                text: `${formatNumber(cost.quantity)} ${cost.materialName}`,
              }))}
            />
          </dd>
        </div>
      ))}
    </dl>
  )
}

export default CostSteps
