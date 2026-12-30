import { Link } from 'react-router'
import LazyDetails from '../../components/LazyDetails'
import SelectField from '../../components/SelectField'
import { namedOptions } from '../catalog/options'
import { ECHO_SLOTS } from '../roster/build'
import { echoSideGroups, echoSideId } from './echoChoice'
import EchoValueFields from './EchoValueFields'
import type { SideKey } from './sideChoice'
import {
  changeGearEcho,
  changeGearSonata,
  changeGearWeapon,
  chooseGearEcho,
  copyGear,
  gearToCopy,
  gearWeaponGroups,
  totalCostOf,
  type EquippedSide,
  type GearSources,
  type SideGear,
  type SlotEcho,
} from './sideGear'
import { chosenWeapon, weaponSideId } from './weaponChoice'
import WeaponValueFields from './WeaponValueFields'

/** A change to the address, from the one of that moment. */
export type AddressChange = (params: URLSearchParams) => URLSearchParams

interface GearFieldsProps {
  sideKey: SideKey
  side: EquippedSide
  gear: SideGear
  // The other character, to copy here what it wears
  other: EquippedSide | null
  sources: GearSources
  characterNames: Map<string, string>
  onUpdate: (change: AddressChange) => void
}

// The weapon and the five echoes of a character in the comparison (D156)
function GearFields({ sideKey, side, gear, other, sources, characterNames, onUpdate }: GearFieldsProps) {
  const { weapon, echoes } = gear
  const id = `${sideKey}-gear`
  const echoGroups = [{ value: '', label: 'Nessuno' }, ...echoSideGroups(sources.echoes, characterNames)]
  const copied = gearToCopy(side, other)
  const copiedThings = [copied.weapon && 'arma', copied.echoes.length > 0 && 'eco'].filter(Boolean).join(' ed ')

  return (
    <LazyDetails summary="Arma ed eco">
      <div className="mt-2">
        <div role="group" aria-label="Arma">
          <SelectField
            id={`${id}-weapon`}
            label="Arma"
            value={weapon ? weaponSideId(weapon) : ''}
            onChange={(sideId) => onUpdate((params) => changeGearWeapon(params, sideKey, chosenWeapon(sideId)))}
            options={[{ value: '', label: 'Nessuna' }, ...gearWeaponGroups(side.detail, sources)]}
          />
          {weapon && (
            <WeaponValueFields
              id={`${id}-weapon`}
              side={weapon}
              onChange={(choice) => onUpdate((params) => changeGearWeapon(params, sideKey, choice))}
            />
          )}
        </div>
        {ECHO_SLOTS.map((slot) => (
          <SlotFields
            key={slot}
            id={`${id}-echo-${slot}`}
            sideKey={sideKey}
            slot={slot}
            worn={echoes.find((item) => item.slot === slot)}
            options={echoGroups}
            sources={sources}
            onUpdate={onUpdate}
          />
        ))}
        <TotalCost gear={gear} sources={sources} />
        <UnknownEchoes side={side} />
        {copiedThings && (
          <button
            type="button"
            className="btn btn-outline-light btn-sm"
            onClick={() => onUpdate((params) => copyGear(params, sideKey, copied))}
          >
            Copia {copiedThings} dall'altro personaggio
          </button>
        )}
      </div>
    </LazyDetails>
  )
}

interface SlotFieldsProps {
  id: string
  sideKey: SideKey
  slot: number
  worn: SlotEcho | undefined
  options: Parameters<typeof SelectField>[0]['options']
  sources: GearSources
  onUpdate: (change: AddressChange) => void
}

function SlotFields({ id, sideKey, slot, worn, options, sources, onUpdate }: SlotFieldsProps) {
  return (
    <LazyDetails
      summary={
        <>
          Eco {slot}
          {slot === 1 && ', principale'}: {worn ? <span lang="en">{worn.echo.name}</span> : 'nessuno'}
        </>
      }
    >
      <div className="mt-2" role="group" aria-label={`Eco ${slot}`}>
        <SelectField
          id={id}
          label={`Eco ${slot}`}
          value={worn ? echoSideId(worn) : ''}
          onChange={(sideId) => onUpdate((params) => chooseGearEcho(params, sideKey, slot, sideId))}
          options={options}
        />
        {worn && (
          <>
            <SelectField
              id={`${id}-sonata`}
              label="Set"
              value={worn.sonataId ?? ''}
              onChange={(sonataId) => onUpdate((params) => changeGearSonata(params, sideKey, slot, sonataId))}
              options={[
                { value: '', label: 'Non indicato' },
                ...namedOptions(worn.echo.sonatas),
              ]}
            />
            <EchoValueFields
              id={id}
              side={worn}
              statRules={sources.echoes.catalog.rules}
              rules={sources.echoes.rules}
              onChange={(values) => onUpdate((params) => changeGearEcho(params, sideKey, slot, values))}
            />
          </>
        )}
      </div>
    </LazyDetails>
  )
}

function TotalCost({ gear, sources }: { gear: SideGear; sources: GearSources }) {
  const { maxTotalCost } = sources.echoes.catalog.rules
  const total = totalCostOf(gear)
  const isTooHigh = total > maxTotalCost
  return (
    <p role="status" className={`mt-2 ${isTooHigh ? 'text-danger-emphasis' : 'text-body-secondary'}`}>
      {gear.echoes.length > 0 && `Costo totale degli eco: ${total} di ${maxTotalCost}`}
      {isTooHigh && '. È troppo: nel gioco non si possono usare insieme'}
      {gear.echoes.length > 0 && '.'}
    </p>
  )
}

// An echo of the roster can have only its level: without its name it gives no stats
function UnknownEchoes({ side: { detail, own } }: { side: EquippedSide }) {
  const count = own?.echoes.filter(({ echoId }) => !echoId).length ?? 0
  if (count === 0) {
    return null
  }
  return (
    <p className="small">
      {count === 1 ? 'Un eco del tuo roster non conta' : `${count} eco del tuo roster non contano`}: scrivi quali sono
      nella <Link to={`/roster/${detail.id}`}>pagina del personaggio</Link>.
    </p>
  )
}

export default GearFields
