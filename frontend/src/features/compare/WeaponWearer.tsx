import { useRef } from 'react'
import { useSearchParams } from 'react-router'
import ErrorState from '../../components/ErrorState'
import SelectField from '../../components/SelectField'
import { getEquippedStats, type LeveledItem } from '../catalog/catalogApi'
import { formatGameTerm, formatNumber, formatPercent } from '../catalog/format'
import type { CharacterSummary, EquippedStatValues, GameRules } from '../catalog/types'
import { useCatalogDetail } from '../catalog/useCatalogDetail'
import LevelPicker from '../progress/LevelPicker'
import { draftOf, rankOf } from '../progress/levels'
import type { LevelDraft } from '../progress/types'
import type { RosterEntry } from '../roster/types'
import { availableSideId, groupsOf } from './characterChoices'
import { parseSideId } from './compare'
import CompareTable, { CompareNumberRow } from './CompareTable'
import { levelOf, levelText, withValues } from './sideChoice'
import type { WeaponSide } from './weaponChoice'

const CHARACTER_PARAM = 'pg'
const LEVEL_PARAM = 'pg-livello'

// The names of the game (D71)
const EQUIPPED_STATS: { key: keyof EquippedStatValues; label: string; format: (value: number) => string }[] = [
  { key: 'hp', label: 'HP', format: formatNumber },
  { key: 'atk', label: 'ATK', format: formatNumber },
  { key: 'def', label: 'DEF', format: formatNumber },
  { key: 'critRate', label: 'Crit. Rate', format: formatPercent },
  { key: 'critDmg', label: 'Crit. DMG', format: formatPercent },
  { key: 'energyRegen', label: 'Energy Regen', format: formatPercent },
]

interface WeaponWearerProps {
  left: WeaponSide
  right: WeaponSide
  characters: CharacterSummary[]
  entries: RosterEntry[]
  rules: GameRules
}

// How the stats of a character change with one weapon or the other (D156). The server does the calculation
function WeaponWearer({ left, right, characters, entries, rules }: WeaponWearerProps) {
  const [params, setParams] = useSearchParams()
  const weaponType = left.weapon.weaponType
  const canShare = right.weapon.weaponType === weaponType
  const wearers = canShare ? characters.filter((character) => character.weaponType === weaponType) : []
  const sideId = availableSideId(params.get(CHARACTER_PARAM) ?? '', wearers, entries)
  const { characterId, isOwn } = parseSideId(sideId)
  const entry = isOwn ? entries.find((item) => item.characterId === characterId) : undefined
  const level =
    levelOf(params.get(LEVEL_PARAM), rules) ??
    (entry ? draftOf(entry.currentLevel, entry.currentRank, rules) : { level: rules.maxLevel, ascended: false })

  const change = (chosenId: string, chosenLevel: LevelDraft | null) =>
    setParams(
      (previous) =>
        withValues(previous, {
          [CHARACTER_PARAM]: chosenId,
          [LEVEL_PARAM]: chosenLevel && levelText(chosenLevel),
        }),
      { replace: true, preventScrollReset: true },
    )

  return (
    <section className="mb-4" aria-labelledby="wearer-title">
      <h2 id="wearer-title" className="h4 terminal-section-title">
        Su un personaggio
      </h2>
      {!canShare && (
        <p>
          Le due armi sono di tipo diverso ({formatGameTerm(weaponType)} e {formatGameTerm(right.weapon.weaponType)}):
          nessun personaggio può usarle entrambe.
        </p>
      )}
      {canShare && (
        <>
          <div className="compare-values">
            <SelectField
              id="wearer"
              label="Personaggio"
              value={sideId}
              onChange={(chosenId) => change(chosenId, null)}
              options={[{ value: '', label: 'Scegli un personaggio' }, ...groupsOf(wearers, entries)]}
            />
            {sideId && (
              <LevelPicker
                id="wearer"
                label="Livello del personaggio"
                value={level}
                rules={rules}
                ascensionLabel={(cap) => `Ascensione del livello ${cap} fatta`}
                onLevel={(chosen) => change(sideId, { level: chosen, ascended: false })}
                onAscension={(ascended) => change(sideId, { ...level, ascended })}
              />
            )}
          </div>
          {characterId && (
            <WearerStats
              character={{ id: characterId, level: level.level, rank: rankOf(level, rules) }}
              left={left}
              right={right}
            />
          )}
        </>
      )}
    </section>
  )
}

function WearerStats({ character, left, right }: { character: LeveledItem; left: WeaponSide; right: WeaponSide }) {
  const resultRef = useRef<HTMLDivElement>(null)
  const keyOf = ({ weapon, level, rank }: WeaponSide) =>
    [character.id, character.level, character.rank, weapon.id, level.level, rank].join(' ')
  const answers = [useCatalogDetail(keyOf(left), loadEquippedStats), useCatalogDetail(keyOf(right), loadEquippedStats)]
  const failed = answers.filter(({ state }) => state.status === 'failed' || state.status === 'missing')
  const [first, second] = answers.map(({ state }) => (state.status === 'ready' ? state.detail : null))

  // The "Riprova" button disappears with the error: the focus moves to the result (WCAG 2.4.3)
  const retry = () => {
    resultRef.current?.focus()
    failed.forEach((answer) => answer.retry())
  }

  return (
    <div ref={resultRef} tabIndex={-1}>
      {failed.length > 0 ? (
        <ErrorState message="Impossibile calcolare le statistiche." onRetry={retry} />
      ) : (
        <CompareTable
          caption="Le statistiche del personaggio con le due armi"
          heads={[<span lang="en">{left.weapon.name}</span>, <span lang="en">{right.weapon.name}</span>]}
        >
          {EQUIPPED_STATS.map(({ key, label, format }) => (
            <CompareNumberRow
              key={key}
              label={<span lang="en">{label}</span>}
              values={[first?.[key] ?? null, second?.[key] ?? null]}
              format={format}
              isLoading={answers.some(({ state }) => state.status === 'loading')}
            />
          ))}
        </CompareTable>
      )}
      <p className="small text-body-secondary">
        Personaggio e arma da soli: qui non ci sono gli eco, i bonus delle abilità e l'effetto dell'arma, che spesso vale
        solo in certe condizioni.
      </p>
    </div>
  )
}

async function loadEquippedStats(key: string, signal: AbortSignal): Promise<EquippedStatValues> {
  const [characterId, level, rank, weaponId, weaponLevel, weaponRank] = key.split(' ')
  return getEquippedStats(
    { id: characterId, level: Number(level), rank: Number(rank) },
    { id: weaponId, level: Number(weaponLevel), rank: Number(weaponRank) },
    signal,
  )
}

export default WeaponWearer
