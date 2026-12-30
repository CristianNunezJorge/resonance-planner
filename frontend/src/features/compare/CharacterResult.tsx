import { useRef } from 'react'
import ErrorState from '../../components/ErrorState'
import { isSameCharacter, sideLabel } from './compare'
import CompareBonuses from './CompareBonuses'
import CompareChain from './CompareChain'
import CompareEffects from './CompareEffects'
import CompareMaterials from './CompareMaterials'
import CompareSkills from './CompareSkills'
import CompareStats from './CompareStats'
import { buildRequestOf, totalCostOf, type EquippedSide, type GearSources } from './sideGear'
import { useBuildStats } from './useBuildStats'

interface CharacterResultProps {
  left: EquippedSide
  right: EquippedSide
  // Null when weapons and echoes cannot be read
  sources: GearSources | null
  // The base stats of a level just chosen are on their way
  areBaseStatsLoading: boolean
}

// Everything that the comparison says of the two characters
function CharacterResult({ left, right, sources, areBaseStatsLoading }: CharacterResultProps) {
  const statsRef = useRef<HTMLDivElement>(null)
  const maxCost = sources?.echoes.catalog.rules.maxTotalCost ?? Infinity
  const isTooExpensive = ({ gear }: EquippedSide) => gear !== null && totalCostOf(gear) > maxCost
  // The server refuses echoes that cost too much
  const requestOf = (side: EquippedSide) => (isTooExpensive(side) ? null : buildRequestOf(side, sources))
  const answers = [
    useBuildStats(left.detail.id, requestOf(left)),
    useBuildStats(right.detail.id, requestOf(right)),
  ]
  const failed = answers.filter(({ state }) => state.status === 'failed' || state.status === 'missing')
  const [first, second] = answers.map(({ state }) => ({
    build: state.status === 'ready' ? state.detail : null,
    isLoading: state.status === 'loading',
  }))

  // The "Riprova" button disappears with the error: the focus moves to the result (WCAG 2.4.3)
  const retry = () => {
    statsRef.current?.focus()
    failed.forEach((answer) => answer.retry())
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
        {[left, right].filter(isTooExpensive).map((side, index) => (
          <p key={index} className="text-danger-emphasis">
            Gli eco di {side.detail.name} costano più di {maxCost}: le sue statistiche non si possono calcolare.
          </p>
        ))}
      </div>
      <CompareBonuses left={{ side: left, ...first }} right={{ side: right, ...second }} />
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
