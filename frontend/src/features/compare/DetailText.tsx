import { useRef, type RefObject } from 'react'
import LoadingState from '../../components/LoadingState'
import { getEcho, getWeapon } from '../catalog/catalogApi'
import GameText from '../catalog/GameText'
import type { EchoDetail, WeaponDetail } from '../catalog/types'
import { useCatalogDetail } from '../catalog/useCatalogDetail'
import type { EchoSide } from './echoChoice'
import type { WeaponSide } from './weaponChoice'

// About four lines of a column: the rest opens on request
const TEXT_LIMIT = 240

interface TextOptions {
  // Above the name, like "Arma"
  kind?: string
  // Only the texts that pass are shown: until one is known there is nothing on the page
  isWanted?: (text: string) => boolean
  // Where the focus goes with "Riprova", for a text that can leave the page
  containerRef?: RefObject<HTMLElement | null>
}

/** What a weapon does at its refinement. */
export function WeaponText({ worn, ...options }: TextOptions & { worn: WeaponSide }) {
  return (
    <DetailText<WeaponDetail>
      id={worn.weapon.id}
      name={worn.weapon.name}
      load={getWeapon}
      textOf={({ refinements }) => refinements.find(({ refinement }) => refinement === worn.refinement)?.description}
      {...options}
    />
  )
}

/** What an echo does at its rarity. */
export function EchoText({ worn, ...options }: TextOptions & { worn: EchoSide }) {
  return (
    <DetailText<EchoDetail>
      id={worn.echo.id}
      name={worn.echo.name}
      load={getEcho}
      textOf={({ skills }) => skills.find(({ rarity }) => rarity === worn.rarity)?.description}
      {...options}
    />
  )
}

interface DetailTextProps<T> extends TextOptions {
  id: string
  name: string
  load: (id: string, signal: AbortSignal) => Promise<T>
  textOf: (detail: T) => string | undefined
}

// The text of one thing of the catalog, asked for on its own: the comparison does not wait for it
function DetailText<T>({ id, name, load, textOf, kind, isWanted, containerRef }: DetailTextProps<T>) {
  const cardRef = useRef<HTMLDivElement>(null)
  const { state, retry } = useCatalogDetail(id, load)
  const text = state.status === 'ready' ? textOf(state.detail) : undefined
  const hasFailed = state.status === 'failed' || state.status === 'missing'

  // The button disappears with the error: the focus moves to what stays (WCAG 2.4.3)
  const retryText = () => {
    ;(containerRef ?? cardRef).current?.focus()
    retry()
  }

  if (isWanted && !hasFailed && !(text && isWanted(text))) {
    return null
  }
  return (
    <div ref={cardRef} tabIndex={-1} className="info-card">
      {kind && <p className="info-card-kind">{kind}</p>}
      <h4 className="h6" lang="en">
        {name}
      </h4>
      {hasFailed && (
        <p className="mb-0">
          Testo non disponibile.{' '}
          <button type="button" className="btn btn-link p-0 align-baseline" onClick={retryText}>
            Riprova
          </button>
        </p>
      )}
      {state.status === 'loading' && <LoadingState size="compact" />}
      {state.status === 'ready' &&
        (text ? (
          <GameText text={text} limit={TEXT_LIMIT} />
        ) : (
          <p className="mb-0">Il testo non è ancora disponibile.</p>
        ))}
    </div>
  )
}
