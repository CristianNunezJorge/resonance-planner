export const EXP_LINE = 'character-exp'

// The EXP lines are not materials: each has the icon of one of the materials that give it (D150)
const EXP_ICONS = new Map([
  [EXP_LINE, 'premium-resonance-potion'],
  ['weapon-exp', 'premium-energy-core'],
  ['echo-exp', 'premium-sealed-tube'],
])

/** The material of the catalog whose icon stands for this line of a need. */
export function iconMaterialOf(materialId: string): string {
  return EXP_ICONS.get(materialId) ?? materialId
}
