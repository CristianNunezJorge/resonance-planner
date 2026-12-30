import { Link } from 'react-router'
import ItemIcon from '../../components/ItemIcon'
import SelectField from '../../components/SelectField'
import type { EchoCatalog } from '../catalog/useEchoCatalog'
import { compareOwnEchoPath } from '../compare/paths'
import { canHaveRarity, echoOf, rangeOf, withCurrent, withoutDetails, withRarity } from './build'
import EchoIdentityFields from './EchoIdentityFields'
import LevelRow from './LevelRow'
import type { EchoProgress } from './types'

interface EchoSlotProps {
  characterId: string
  slot: number
  echo: EchoProgress | undefined
  // The same echo as it is saved, if there is one
  saved: EchoProgress | undefined
  // The highest level of each rarity
  maxLevels: Record<string, number>
  // Null until it arrives: rarity and levels do not need it
  catalog: EchoCatalog | null
  onChange: (echo: EchoProgress | null) => void
}

const EMPTY_SLOT = ''

const levelOptions = (first: number, last: number) =>
  rangeOf(first, last).map((level) => ({ value: String(level), label: `+${level}` }))

// One of the five echoes of a character: rarity and levels, then which echo it is with its stats (D145, D156)
function EchoSlot({ characterId, slot, echo, saved, maxLevels, catalog, onChange }: EchoSlotProps) {
  const rarities = Object.keys(maxLevels).sort((first, second) => Number(second) - Number(first))
  const known = echo && catalog ? echoOf(echo, catalog) : null

  const chooseRarity = (value: string) => {
    if (value === EMPTY_SLOT) {
      onChange(null)
      return
    }
    const next = withRarity(slot, echo, Number(value), maxLevels[value])
    onChange(known && !canHaveRarity(known, next.rarity) ? withoutDetails(next) : next)
  }

  return (
    <fieldset className="border-top pt-3">
      <legend className="fs-6 fw-semibold mb-2">
        Eco {slot}
        {known && (
          <span className="echo-slot-name">
            <ItemIcon icon={known.icon} size="sm" />
            <span lang="en">{known.name}</span>
          </span>
        )}
      </legend>
      <div className="row gx-3">
        <div className="col-12 col-md-4">
          <SelectField
            id={`echo-${slot}-rarity`}
            label="Rarità"
            value={echo ? String(echo.rarity) : EMPTY_SLOT}
            onChange={chooseRarity}
            options={[
              { value: EMPTY_SLOT, label: 'Nessun eco' },
              ...rarities.map((rarity) => ({ value: rarity, label: `${rarity} stelle` })),
            ]}
          />
        </div>
        {echo && (
          <div className="col-12 col-md-8">
            <EchoLevels slot={slot} echo={echo} maxLevel={maxLevels[echo.rarity]} onChange={onChange} />
          </div>
        )}
      </div>
      {echo && catalog && <EchoIdentityFields echo={echo} catalog={catalog} onChange={onChange} />}
      {saved?.echoId && (
        <p>
          <Link to={compareOwnEchoPath(characterId, saved.slot, saved.echoId)}>Confronta l'eco {slot} salvato</Link>
        </p>
      )}
    </fieldset>
  )
}

interface EchoLevelsProps {
  slot: number
  echo: EchoProgress
  maxLevel: number | undefined
  onChange: (echo: EchoProgress) => void
}

function EchoLevels({ slot, echo, maxLevel = echo.targetLevel, onChange }: EchoLevelsProps) {
  const levels = { current: echo.currentLevel, target: echo.targetLevel }
  return (
    <LevelRow
      id={`echo-${slot}`}
      levels={levels}
      currentOptions={levelOptions(0, maxLevel)}
      targetOptions={levelOptions(echo.currentLevel, maxLevel)}
      onCurrent={(level) => {
        const { current, target } = withCurrent(levels, level)
        onChange({ ...echo, currentLevel: current, targetLevel: target })
      }}
      onTarget={(targetLevel) => onChange({ ...echo, targetLevel })}
    />
  )
}

export default EchoSlot
