import type { RefObject } from 'react'
import { useSearchParams } from 'react-router'
import type { CharacterSummary, GameRules } from '../catalog/types'
import type { OwnedWeapon, RosterEntry } from '../roster/types'
import type { FieldsContext } from './SideFields'
import { useGearSources } from './useGearSources'

/** What the tabs that compare characters receive from the page. */
export interface ComparisonProps {
  characters: CharacterSummary[]
  // The roster of the user, empty for a visitor
  entries: RosterEntry[]
  ownWeapons: OwnedWeapon[]
  rules: GameRules
}

/** What the fields of the sides need, and the address where their choices are. */
export function useFieldsContext(
  { characters, ownWeapons, rules }: ComparisonProps,
  resultRef: RefObject<HTMLElement | null>,
): { params: URLSearchParams; context: FieldsContext } {
  const [params, setParams] = useSearchParams()
  const { state: gearState, retry } = useGearSources(ownWeapons, rules)
  const context: FieldsContext = {
    rules,
    gearState,
    characterNames: new Map(characters.map(({ id, name }) => [id, name])),
    onUpdate: (change) => setParams(change, { replace: true, preventScrollReset: true }),
    // The "Riprova" button disappears with the error: the focus moves to the result (WCAG 2.4.3)
    onRetryGear: () => {
      resultRef.current?.focus()
      retry()
    },
  }
  return { params, context }
}
