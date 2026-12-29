import { useState } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router'

// Marks the addresses written by the filter itself
const TYPED_HERE = { typedHere: true }

/**
 * The filter of a list, kept in the address too ("?nome=jin&elemento=SPECTRO"): the Back button from a detail page and a
 * shared link find it again. The fields read from the state and not from the address, which changes a moment later: the
 * cursor would jump to the end of the search box.
 */
export function useUrlFilter<K extends string>(keys: readonly K[]) {
  const [params, setParams] = useSearchParams()
  const { search, state } = useLocation()
  const navigationType = useNavigationType()
  const read = () => Object.fromEntries(keys.map((key) => [key, params.get(key) ?? ''])) as Record<K, string>
  const [values, setValues] = useState(read)
  const [seenSearch, setSeenSearch] = useState(search)

  // The address changed from outside, with the link of the section already open or with Back and Forward: the fields
  // follow it. An entry of the history keeps its state, so Back is recognised by its type
  if (search !== seenSearch) {
    setSeenSearch(search)
    if (navigationType === 'POP' || (state as typeof TYPED_HERE | null)?.typedHere !== true) {
      setValues(read())
    }
  }

  const change = (changed: Partial<Record<K, string>>) => {
    const next = { ...values, ...changed }
    setValues(next)
    const written = keys.filter((key) => next[key] !== '').map((key) => [key, next[key]])
    // One entry in the history for the whole list, and the page stays where it is
    setParams(new URLSearchParams(written), { replace: true, preventScrollReset: true, state: TYPED_HERE })
  }

  return { values, change }
}
