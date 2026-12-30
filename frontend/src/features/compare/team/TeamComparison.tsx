import { useRef, useState } from 'react'
import ErrorState from '../../../components/ErrorState'
import LoadingState from '../../../components/LoadingState'
import { groupsOf } from '../characterChoices'
import { readEnemy, writeEnemy } from '../enemy'
import type { TeamKey } from '../sideChoice'
import SideFields from '../SideFields'
import { hasFailed } from '../useCompareSide'
import { useFieldsContext, type ComparisonProps } from '../useFieldsContext'
import { useRetryFailed } from '../useRetryFailed'
import { copyTeam, TEAM_TITLES } from './team'
import { readTeamRotation, writeRotations, writeSeconds } from './teamRotation'
import TeamResult from './TeamResult'
import { useTeam } from './useTeam'

// Two teams of up to three characters, made by the user (D156): the tab "Squadre"
function TeamComparison(props: ComparisonProps) {
  const { characters, entries, rules } = props
  const resultRef = useRef<HTMLDivElement>(null)
  const { params, context } = useFieldsContext(props, resultRef)
  const retryFailed = useRetryFailed(resultRef)
  const { gearState } = context
  const sources = { characters, entries, rules, gearState }
  const teams = { a: useTeam('a', params, sources), b: useTeam('b', params, sources) }
  const places = [...teams.a, ...teams.b]
  const isAnyoneThere = places.some(({ side }) => side)

  // The first time everything appears together. Then who is just added arrives next to the others, that stay there
  const isLoading = [gearState, ...places.map(({ state }) => state)].some(({ status }) => status === 'loading')
  const [hasLoaded, setHasLoaded] = useState(false)
  if (!isLoading && !hasLoaded) {
    setHasLoaded(true)
  }

  const panelOf = (team: TeamKey, other: TeamKey) => (
    <section className="info-card" aria-labelledby={`team-${team}-title`}>
      <h2 id={`team-${team}-title`} className="h5">
        {TEAM_TITLES[team]}
      </h2>
      {teams[team].map((place, index) => (
        <SideFields
          key={place.key}
          equipped={place}
          title={`${TEAM_TITLES[team]}, personaggio ${index + 1}`}
          characterLabel={`Personaggio ${index + 1}`}
          characters={groupsOf(place.characters, entries)}
          isCompact
          context={context}
        />
      ))}
      {teams[other].some(({ choice }) => choice.sideId !== '') && (
        <button
          type="button"
          className="btn btn-outline-light btn-sm"
          onClick={() => context.onUpdate((previous) => copyTeam(previous, team))}
        >
          Copia qui l'altra squadra
        </button>
      )}
    </section>
  )

  return (
    <>
      <div className="info-grid mb-4">
        {panelOf('a', 'b')}
        {panelOf('b', 'a')}
      </div>
      <div ref={resultRef} tabIndex={-1}>
        {places.some(({ state }) => hasFailed(state)) && (
          <ErrorState message="Impossibile caricare tutti i personaggi." onRetry={() => retryFailed(places)} />
        )}
        {!hasLoaded && <LoadingState size="page" />}
        {hasLoaded && !isAnyoneThere && isLoading && <LoadingState size="section" />}
        {hasLoaded && !isAnyoneThere && !isLoading && (
          <p className="text-body-secondary">
            Componi le due squadre, da uno a tre personaggi per parte: dal catalogo o dal tuo roster, ognuno con il suo
            livello, la sua arma e i suoi eco.
          </p>
        )}
        {hasLoaded && isAnyoneThere && (
          <TeamResult
            first={teams.a.map(({ side }) => side)}
            second={teams.b.map(({ side }) => side)}
            sources={gearState.status === 'ready' ? gearState.sources : null}
            isLoading={isLoading}
            enemy={readEnemy(params)}
            onEnemyChange={(enemy) => context.onUpdate((previous) => writeEnemy(previous, enemy))}
            rotations={{ a: readTeamRotation(params, 'a'), b: readTeamRotation(params, 'b') }}
            onRotationsChange={(changes) => context.onUpdate((previous) => writeRotations(previous, changes))}
            onSecondsChange={(team, seconds) => context.onUpdate((previous) => writeSeconds(previous, team, seconds))}
          />
        )}
      </div>
    </>
  )
}

export default TeamComparison
