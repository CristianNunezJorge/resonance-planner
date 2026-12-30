import SelectField from '../../components/SelectField'
import EchoStatFields from '../catalog/EchoStatFields'
import { echoGroups, substatCount } from '../catalog/echoStats'
import type { EchoCatalog } from '../catalog/useEchoCatalog'
import { canHaveRarity, echoOf, withoutDetails } from './build'
import type { EchoProgress } from './types'

interface EchoIdentityFieldsProps {
  echo: EchoProgress
  catalog: EchoCatalog
  onChange: (echo: EchoProgress) => void
}

const NONE = ''

// Which echo is in a slot, its set and its stats: all optional, only for the comparisons (D156)
function EchoIdentityFields({ echo, catalog, onChange }: EchoIdentityFieldsProps) {
  const known = echoOf(echo, catalog)
  const id = `echo-${echo.slot}`
  const possible = catalog.echoes.filter((item) => canHaveRarity(item, echo.rarity))

  const chooseEcho = (echoId: string) => {
    const chosen = catalog.echoes.find((item) => item.id === echoId)
    if (!chosen) {
      onChange(withoutDetails(echo))
      return
    }
    onChange({
      ...echo,
      echoId,
      // Often there is only one: nothing to choose
      sonataId: chosen.sonatas.length === 1 ? chosen.sonatas[0].id : null,
      // The main stats depend on the cost
      mainStat: known?.cost === chosen.cost ? echo.mainStat : null,
    })
  }

  return (
    <>
      <SelectField
        id={`${id}-which`}
        label="Quale eco è (facoltativo)"
        value={known?.id ?? NONE}
        onChange={chooseEcho}
        options={[{ value: NONE, label: 'Non indicato' }, ...echoGroups(possible)]}
      />
      {known && (
        <details className="mb-3">
          <summary>Set e statistiche ({describeSubstats(echo, catalog)})</summary>
          <div className="pt-3">
            <SelectField
              id={`${id}-sonata`}
              label="Set"
              value={echo.sonataId ?? NONE}
              onChange={(sonataId) => onChange({ ...echo, sonataId: sonataId === NONE ? null : sonataId })}
              options={[
                { value: NONE, label: 'Non indicato' },
                ...known.sonatas.map((sonata) => ({ value: sonata.id, label: sonata.name })),
              ]}
            />
            <EchoStatFields
              id={id}
              cost={known.cost}
              rarity={echo.rarity}
              level={echo.currentLevel}
              rules={catalog.rules}
              value={{ mainStat: echo.mainStat ?? null, substats: echo.substats ?? [] }}
              onChange={(stats) => onChange({ ...echo, ...stats })}
            />
          </div>
        </details>
      )}
    </>
  )
}

/** "3 secondarie su 5": what is still to write can be seen without opening. */
function describeSubstats(echo: EchoProgress, catalog: EchoCatalog): string {
  const count = substatCount(catalog.rules, echo.rarity, echo.currentLevel)
  return `${Math.min(echo.substats?.length ?? 0, count)} secondarie su ${count}`
}

export default EchoIdentityFields
