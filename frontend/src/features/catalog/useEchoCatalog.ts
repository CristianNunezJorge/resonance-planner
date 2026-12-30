import { getEchoes, getEchoStatRules } from './catalogApi'
import type { EchoStatRules, EchoSummary } from './types'
import { useCatalogDetail } from './useCatalogDetail'

export interface EchoCatalog {
  echoes: EchoSummary[]
  rules: EchoStatRules
}

/** Every echo with the rules of their stats: what is needed to write one (D156). */
export function useEchoCatalog() {
  return useCatalogDetail('echoes', loadEchoCatalog)
}

async function loadEchoCatalog(_id: string, signal: AbortSignal): Promise<EchoCatalog> {
  const [echoes, rules] = await Promise.all([getEchoes(signal), getEchoStatRules(signal)])
  return { echoes, rules }
}
