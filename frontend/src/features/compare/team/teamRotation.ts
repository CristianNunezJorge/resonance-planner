import type { ConditionalEffect } from '../../catalog/types'
import { readRotation, secondsOf, writeRotation, type Phase, type Rotation } from '../rotation/rotation'
import { withValues, type MemberKey, type TeamKey } from '../sideChoice'
import { membersOf, secondsParamOf, type TeamMember } from './team'

// The rotation of a team (D156): one for each character, written in the address like the one of a side alone, and a
// single duration: "a1-mosse-1=5*2&a2-effetti-1=verina.inherent.2.1&squadra-a-durata=20"

export interface TeamRotation {
  // One for each place, also for the empty ones
  rotations: Rotation[]
  seconds: number | null
}

/** The new rotations of some characters. */
export type RotationChanges = [MemberKey, Rotation][]

export function readTeamRotation(params: URLSearchParams, team: TeamKey): TeamRotation {
  return {
    rotations: membersOf(team).map((key) => ({ ...readRotation(params, key), seconds: null })),
    seconds: secondsOf(params.get(secondsParamOf(team))),
  }
}

export function writeRotations(params: URLSearchParams, changes: RotationChanges): URLSearchParams {
  return changes.reduce((next, [key, rotation]) => writeRotation(next, key, rotation), params)
}

export function writeSeconds(params: URLSearchParams, team: TeamKey, seconds: number | null): URLSearchParams {
  return withValues(params, { [secondsParamOf(team)]: seconds?.toString() })
}

/** The effects for the team that a character can have on together. */
export interface SharedEffects {
  member: TeamMember
  effects: ConditionalEffect[]
}

/**
 * What the characters of a team give to each other and to the whole team. The effects of a mode are left out: its
 * character has another one that excludes it, and only the user knows which one is used.
 */
export function sharedEffectsOf(members: TeamMember[]): SharedEffects[] {
  return members.map((member) => ({
    member,
    effects: (member.known?.effects ?? []).filter(
      ({ isAlwaysOn, target, mode }) => !isAlwaysOn && target !== 'SELF' && !mode,
    ),
  }))
}

/**
 * Two teams are far apart also when only one has its effects on: true for a team that could have some and has none.
 */
export function isWithoutHelp(members: TeamMember[]): boolean {
  return !hasEffectsOn(members) && sharedEffectsOf(members).some(({ effects }) => effects.length > 0)
}

/** Whether someone has at least one effect on, among the ones that it really has. */
export function hasEffectsOn(members: TeamMember[]): boolean {
  return members.some(({ chosen, known }) =>
    chosen.phases.some((phase) => known?.effects?.some(({ id }) => isOn(phase, id))),
  )
}

/** Every one is on in every phase. */
export function areAllOn(shared: SharedEffects[]): boolean {
  return shared.every(({ member, effects }) =>
    member.chosen.phases.every((phase) => effects.every(({ id }) => isOn(phase, id))),
  )
}

/** Switches them on in every phase, all of them as many times as they can count. */
export function switchOn(shared: SharedEffects[]): RotationChanges {
  return changePhases(shared, (phase, effects, known) => [
    // The ones that nobody gives anymore, after a change of weapon, companion or place, would take a place
    ...phase.effects.filter(({ effectId }) => has(known, effectId) && !has(effects, effectId)),
    ...effects.map(({ id, maxStacks }) => ({ effectId: id, stacks: maxStacks })),
  ])
}

export function switchOff(shared: SharedEffects[]): RotationChanges {
  return changePhases(shared, (phase, effects) =>
    phase.effects.filter(({ effectId }) => !has(effects, effectId)),
  )
}

function changePhases(
  shared: SharedEffects[],
  effectsOf: (phase: Phase, effects: ConditionalEffect[], known: ConditionalEffect[]) => Phase['effects'],
): RotationChanges {
  return shared
    .filter(({ effects }) => effects.length > 0)
    .map(({ member: { place, chosen, known }, effects }) => [
      place,
      {
        ...chosen,
        phases: chosen.phases.map((phase) => ({ ...phase, effects: effectsOf(phase, effects, known?.effects ?? []) })),
      },
    ])
}

function has(effects: ConditionalEffect[], effectId: string): boolean {
  return effects.some(({ id }) => id === effectId)
}

function isOn(phase: Phase, id: string): boolean {
  return phase.effects.some(({ effectId }) => effectId === id)
}

/** The names of who has two modes that exclude each other, with something for the team in at least one of them. */
export function namesWithModes(members: TeamMember[]): string[] {
  const ids = new Set(
    members.flatMap(({ side, known }) =>
      (known?.effects ?? []).filter(({ mode }) => mode).map(({ giverId }) => giverId ?? side.detail.id),
    ),
  )
  return members.filter(({ side }) => ids.has(side.detail.id)).map(({ side }) => side.detail.name)
}
