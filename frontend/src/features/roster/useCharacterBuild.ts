import { useCallback, useEffect, useState } from 'react'
import { describeError } from '../../api/client'
import { useAppSelector } from '../../app/hooks'
import { getCharacter } from '../catalog/catalogApi'
import type { CharacterDetail } from '../catalog/types'
import { getBuild } from './rosterApi'
import type { CharacterBuild } from './types'

type Loaded = { detail: CharacterDetail; build: CharacterBuild } | { error: string }

interface CharacterBuildData {
  // Null while it loads
  loaded: Loaded | null
  retry: () => void
  // The build that the server answered to a save
  onSaved: (build: CharacterBuild) => void
}

/**
 * The skills and the chain of a character in the catalog and what the user saved about them. They belong to one page,
 * so they stay in it and not in the store: CharacterEditor has a key, and starts again for another character.
 */
export function useCharacterBuild(characterId: string): CharacterBuildData {
  const token = useAppSelector((state) => state.auth.token)
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!token) {
      return
    }
    const controller = new AbortController()
    Promise.all([getCharacter(characterId, controller.signal), getBuild(token, characterId, controller.signal)])
      .then(([detail, build]) => {
        if (!controller.signal.aborted) {
          setLoaded({ detail, build })
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setLoaded({ error: describeError(error).message })
        }
      })
    return () => controller.abort()
  }, [token, characterId, attempt])

  const retry = useCallback(() => {
    setLoaded(null)
    setAttempt((previous) => previous + 1)
  }, [])

  const onSaved = useCallback((build: CharacterBuild) => {
    setLoaded((previous) => (previous && 'detail' in previous ? { ...previous, build } : previous))
  }, [])

  return { loaded, retry, onSaved }
}
