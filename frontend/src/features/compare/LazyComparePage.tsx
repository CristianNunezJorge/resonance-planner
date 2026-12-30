import { lazy, Suspense } from 'react'
import LoadingState from '../../components/LoadingState'
import { usePageTitle } from '../../components/usePageTitle'

// Downloaded only when it opens, like the calendar (D137): the first page of the app stays light
const ComparePage = lazy(() => import('./ComparePage'))

function LazyComparePage() {
  usePageTitle('Confronti')

  return (
    <Suspense fallback={<LoadingState size="page" />}>
      <ComparePage />
    </Suspense>
  )
}

export default LazyComparePage
