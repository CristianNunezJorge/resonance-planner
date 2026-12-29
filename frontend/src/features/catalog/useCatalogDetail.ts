import { useCallback, useEffect, useState } from 'react'
import { describeError } from '../../api/client'

const NOT_FOUND = 404

export type DetailState<T> =
  | { status: 'loading' }
  | { status: 'missing' }
  | { status: 'failed'; message: string }
  | { status: 'ready'; detail: T }

/**
 * One item of the catalog, asked for when its page opens. The answer is kept with its id, so while another item loads
 * the page never shows the previous one.
 */
export function useCatalogDetail<T>(id: string, load: (id: string, signal: AbortSignal) => Promise<T>) {
  const [answer, setAnswer] = useState<{ id: string; state: DetailState<T> } | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const settle = (state: DetailState<T>) => {
      if (!controller.signal.aborted) {
        setAnswer({ id, state })
      }
    }
    load(id, controller.signal)
      .then((detail) => settle({ status: 'ready', detail }))
      .catch((error: unknown) => {
        const failure = describeError(error)
        settle(failure.status === NOT_FOUND ? { status: 'missing' } : { status: 'failed', message: failure.message })
      })
    return () => controller.abort()
  }, [id, load, attempt])

  const retry = useCallback(() => {
    setAnswer(null)
    setAttempt((previous) => previous + 1)
  }, [])

  const state: DetailState<T> = answer?.id === id ? answer.state : { status: 'loading' }
  return { state, retry }
}
