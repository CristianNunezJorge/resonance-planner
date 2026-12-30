import { useEffect, useRef } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import { fetchWeapons } from '../catalog/catalogSlice'
import WeaponComparison, { type WeaponComparisonProps } from './WeaponComparison'

// The tab of the weapons asks for their list by itself: if it does not arrive, the other tab works all the same
function WeaponTab(props: Omit<WeaponComparisonProps, 'weapons'>) {
  const dispatch = useAppDispatch()
  const { weapons, weaponsStatus, weaponsError } = useAppSelector((state) => state.catalog)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    void dispatch(fetchWeapons())
  }, [dispatch])

  // The "Riprova" button disappears with the error: the focus moves to the tab (WCAG 2.4.3)
  const retry = () => {
    contentRef.current?.focus()
    void dispatch(fetchWeapons())
  }

  return (
    <div ref={contentRef} tabIndex={-1}>
      {weaponsStatus === 'failed' && (
        <ErrorState message={weaponsError ?? 'Impossibile caricare le armi.'} onRetry={retry} />
      )}
      {(weaponsStatus === 'idle' || weaponsStatus === 'loading') && <LoadingState size="section" />}
      {weaponsStatus === 'succeeded' && <WeaponComparison weapons={weapons} {...props} />}
    </div>
  )
}

export default WeaponTab
