import { useCallback, useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { fetchCharacters, fetchMaterials, fetchRules } from '../catalog/catalogSlice'
import type { CharacterSummary, GameRules } from '../catalog/types'
import { loadRoster } from './rosterSlice'

interface RosterPageData {
  characters: CharacterSummary[]
  // Null until everything the pages of the roster need has arrived
  rules: GameRules | null
  // The message of a first load that failed; then there is nothing to show
  failure: string | null
  retry: () => void
}

/** What the roster and the page of a character need before they can be drawn: characters, rules and roster (D115). */
export function useRosterData(): RosterPageData {
  const dispatch = useAppDispatch()
  const catalog = useAppSelector((state) => state.catalog)
  const rosterStatus = useAppSelector((state) => state.roster.status)
  const rosterError = useAppSelector((state) => state.roster.error)
  const [hadFailed] = useState(rosterStatus === 'failed')

  // The thunks of the catalog ask again only what failed: what arrived is kept
  const loadCatalog = useCallback(() => {
    void dispatch(fetchCharacters())
    void dispatch(fetchRules())
    // Not awaited: here they only give the icons of what is missing (D150), and the inventory tells if they fail
    void dispatch(fetchMaterials())
  }, [dispatch])

  useEffect(() => {
    loadCatalog()
  }, [loadCatalog])

  // At the first visit, and again whenever the data of the user are forgotten while the page is open (a login in
  // another tab restores the session and empties the slice)
  useEffect(() => {
    if (rosterStatus === 'idle') {
      void dispatch(loadRoster())
    }
  }, [rosterStatus, dispatch])

  // The catalog asks for the roster too (D154): if that failed, opening the page tries again
  useEffect(() => {
    if (hadFailed) {
      void dispatch(loadRoster())
    }
  }, [hadFailed, dispatch])

  const retry = () => {
    loadCatalog()
    void dispatch(loadRoster())
  }

  const errors = [
    catalog.charactersStatus === 'failed' ? catalog.charactersError : null,
    catalog.rulesStatus === 'failed' ? catalog.rulesError : null,
    rosterStatus === 'failed' ? rosterError : null,
  ]
  const isReady = catalog.charactersStatus === 'succeeded' && rosterStatus === 'succeeded'
  return {
    characters: catalog.characters,
    rules: isReady ? catalog.rules : null,
    failure: errors.find((error) => error !== null) ?? null,
    retry,
  }
}
