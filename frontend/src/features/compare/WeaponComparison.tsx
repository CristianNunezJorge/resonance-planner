import { useRef } from 'react'
import { useSearchParams } from 'react-router'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import GameText from '../catalog/GameText'
import type { CharacterSummary, GameRules, WeaponSummary } from '../catalog/types'
import type { OwnedWeapon, RosterEntry } from '../roster/types'
import CompareWeapons from './CompareWeapons'
import type { SideKey } from './sideChoice'
import { useWeaponData, type WeaponData } from './useWeaponData'
import { readWeapon, weaponGroups, writeWeapon, type WeaponChoiceValues, type WeaponSide } from './weaponChoice'
import WeaponPanel from './WeaponPanel'
import WeaponWearer from './WeaponWearer'

export interface WeaponComparisonProps {
  weapons: WeaponSummary[]
  // The weapons and the characters of the user, empty for a visitor
  owned: OwnedWeapon[]
  characters: CharacterSummary[]
  entries: RosterEntry[]
  rules: GameRules
}

// Two weapons side by side: the second tab of the comparisons (D156)
function WeaponComparison({ weapons, owned, characters, entries, rules }: WeaponComparisonProps) {
  const [params, setParams] = useSearchParams()
  const resultRef = useRef<HTMLDivElement>(null)
  const left = readWeapon(params, 'arma-a', weapons, owned, rules)
  const right = readWeapon(params, 'arma-b', weapons, owned, rules)
  const leftData = useWeaponData(left)
  const rightData = useWeaponData(right)
  const data = [leftData, rightData]
  const groups = weaponGroups(weapons, owned)

  const change = (key: SideKey, choice: WeaponChoiceValues) =>
    setParams((previous) => writeWeapon(previous, `arma-${key}`, choice), { replace: true, preventScrollReset: true })

  // The "Riprova" button disappears with the error: the focus moves to the result (WCAG 2.4.3)
  const retry = () => {
    resultRef.current?.focus()
    data.filter(({ hasFailed }) => hasFailed).forEach((item) => item.retry())
  }

  return (
    <>
      <div className="info-grid mb-4">
        <WeaponPanel
          sideKey="a"
          title="Prima arma"
          weapons={groups}
          side={left}
          onChange={(choice) => change('a', choice)}
        />
        <WeaponPanel
          sideKey="b"
          title="Seconda arma"
          weapons={groups}
          side={right}
          onChange={(choice) => change('b', choice)}
        />
      </div>
      <div ref={resultRef} tabIndex={-1}>
        {data.some(({ hasFailed }) => hasFailed) && (
          <ErrorState message="Impossibile caricare il confronto." onRetry={retry} />
        )}
        {left && right ? (
          <>
            <CompareWeapons
              left={left}
              right={right}
              stats={[leftData.stats, rightData.stats]}
              areStatsLoading={leftData.areStatsLoading || rightData.areStatsLoading}
            />
            <WeaponWearer left={left} right={right} characters={characters} entries={entries} rules={rules} />
            <Effects left={left} right={right} leftData={leftData} rightData={rightData} />
          </>
        ) : (
          <p className="text-body-secondary">
            Scegli le due armi. Può essere anche la stessa, con livelli o affinamenti diversi.
          </p>
        )}
      </div>
    </>
  )
}

interface EffectsProps {
  left: WeaponSide
  right: WeaponSide
  leftData: WeaponData
  rightData: WeaponData
}

function Effects({ left, right, leftData, rightData }: EffectsProps) {
  return (
    <section className="mb-4" aria-labelledby="weapon-effects">
      <h2 id="weapon-effects" className="h4 terminal-section-title">
        Effetti
      </h2>
      <div className="info-grid">
        <Effect side={left} data={leftData} />
        <Effect side={right} data={rightData} />
      </div>
    </section>
  )
}

function Effect({ side, data: { detail, isDetailFailed } }: { side: WeaponSide; data: WeaponData }) {
  const text = detail?.refinements.find(({ refinement }) => refinement === side.refinement)?.description
  return (
    <div className="info-card">
      <p className="info-card-kind">
        <span lang="en">{side.weapon.name}</span> · affinamento {side.refinement}
      </p>
      {isDetailFailed && <p className="mb-0">Effetto non disponibile.</p>}
      {!isDetailFailed && !detail && <LoadingState size="compact" />}
      {detail && (
        <>
          <h3 className="h6" lang="en">
            {detail.effectName}
          </h3>
          <GameText text={text ?? ''} />
        </>
      )}
    </div>
  )
}

export default WeaponComparison
