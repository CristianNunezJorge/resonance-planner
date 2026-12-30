import { useRef } from 'react'
import ErrorState from '../../components/ErrorState'
import type { Enemy } from '../catalog/types'
import { isSameCharacter, sideLabel } from './compare'
import CompareBonuses from './CompareBonuses'
import CompareChain from './CompareChain'
import CompareDamage, { type PairKey } from './CompareDamage'
import CompareEffects from './CompareEffects'
import CompareMaterials from './CompareMaterials'
import CompareSkills from './CompareSkills'
import CompareStats from './CompareStats'
import { rotationRequestOf, type Rotation } from './rotation/rotation'
import type { EquippedSide, GearSources } from './sideGear'
import TooExpensive from './TooExpensive'
import { useSideBuild } from './useSideBuild'

interface CharacterResultProps {
  left: EquippedSide
  right: EquippedSide
  // Null when weapons and echoes cannot be read
  sources: GearSources | null
  // The base stats of a level just chosen are on their way
  areBaseStatsLoading: boolean
  enemy: Enemy
  onEnemyChange: (enemy: Enemy) => void
  rotations: Record<PairKey, Rotation>
  onRotationChange: (key: PairKey, rotation: Rotation) => void
}

// Everything that the comparison says of the two characters
function CharacterResult(props: CharacterResultProps) {
  const { left, right, sources, areBaseStatsLoading, enemy, onEnemyChange, rotations, onRotationChange } = props
  const statsRef = useRef<HTMLDivElement>(null)
  const first = useSideBuild(left, sources, { enemy, rotation: rotationRequestOf(rotations.a) })
  const second = useSideBuild(right, sources, { enemy, rotation: rotationRequestOf(rotations.b) })
  const failed = [first, second].filter(({ hasFailed }) => hasFailed)

  // The "Riprova" button disappears with the error: the focus moves to the result (WCAG 2.4.3)
  const retry = () => {
    statsRef.current?.focus()
    failed.forEach((build) => build.retry())
  }

  return (
    <>
      <div ref={statsRef} tabIndex={-1}>
        {failed.length > 0 && <ErrorState message="Impossibile calcolare le statistiche." onRetry={retry} />}
        <CompareStats
          left={left}
          right={right}
          builds={[first.build, second.build]}
          isLoading={areBaseStatsLoading || first.isLoading || second.isLoading}
        />
        <BareNote left={left} right={right} />
        {!sources && <p>Senza arma ed eco: in questo momento non si possono leggere.</p>}
        {first.isTooExpensive && <TooExpensive side={left} maxCost={first.maxCost} />}
        {second.isTooExpensive && <TooExpensive side={right} maxCost={second.maxCost} />}
      </div>
      <CompareBonuses left={{ side: left, ...first }} right={{ side: right, ...second }} />
      <CompareDamage
        left={{ side: left, chosen: rotations.a, ...first }}
        right={{ side: right, chosen: rotations.b, ...second }}
        enemy={enemy}
        onEnemyChange={onEnemyChange}
        onRotationChange={onRotationChange}
      />
      <CompareEffects left={{ side: left, ...first }} right={{ side: right, ...second }} />
      <CompareChain left={left} right={right} />
      <CompareSkills left={left} right={right} />
      {/* The same character needs the same materials */}
      {!isSameCharacter({ left, right }) && <CompareMaterials left={left.detail} right={right.detail} />}
    </>
  )
}

// A character without weapon and echoes loses every comparison: better to say it
function BareNote({ left, right }: { left: EquippedSide; right: EquippedSide }) {
  const bare = [left, right].filter(({ gear }) => gear !== null && !gear.weapon && gear.echoes.length === 0)
  if (bare.length === 0) {
    return null
  }
  return (
    <p className="small text-body-secondary">
      {bare.length === 2
        ? 'Tutti e due sono'
        : `${bare[0].detail.name} (${sideLabel(bare[0]).toLowerCase()}) è`}{' '}
      senza arma ed eco: si scelgono in alto, alla voce "Arma ed eco".
    </p>
  )
}

export default CharacterResult
