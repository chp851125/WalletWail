import type { Rnd } from '../backdrops.ts'
import { CITIES } from './cities.ts'
import { COSMOS } from './cosmos.ts'
import { FRONTIER } from './frontier.ts'
import { Epic } from './kit.ts'
import { REALMS } from './realms.ts'

export const EPICS: Record<string, (e: Epic) => void> = { ...REALMS, ...COSMOS, ...CITIES, ...FRONTIER }

export function drawEpic(name: string, uid: string, rnd: Rnd): string {
  const epic = new Epic(uid, rnd)
  EPICS[name](epic)
  return epic.toString()
}
