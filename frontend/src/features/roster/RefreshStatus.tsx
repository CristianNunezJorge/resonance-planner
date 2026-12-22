import { useAppDispatch, useAppSelector } from '../../app/hooks'
import ErrorState from '../../components/ErrorState'
import { loadRoster } from './rosterSlice'

// Says when the numbers of the roster are being computed again, or that the last time it did not work (D115)
function RefreshStatus() {
  const dispatch = useAppDispatch()
  const error = useAppSelector((state) => state.roster.error)
  const refreshing = useAppSelector((state) => state.roster.refreshing)

  return (
    <>
      {error && (
        <ErrorState message={`I calcoli non sono aggiornati. ${error}`} onRetry={() => void dispatch(loadRoster())} />
      )}
      <p role="status" className="small text-body-secondary">
        {refreshing ? 'Aggiornamento dei calcoli…' : ''}
      </p>
    </>
  )
}

export default RefreshStatus
