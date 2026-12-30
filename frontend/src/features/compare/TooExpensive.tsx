import type { EquippedSide } from './sideGear'

// Why the stats of a character are missing: in the game its echoes cannot be used together
function TooExpensive({ side, maxCost }: { side: EquippedSide; maxCost: number }) {
  return (
    <p className="text-danger-emphasis">
      Gli eco di {side.detail.name} costano più di {maxCost}: le sue statistiche non si possono calcolare.
    </p>
  )
}

export default TooExpensive
