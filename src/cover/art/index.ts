import { parseShapes, type Shape } from '../shapes.ts'
import { CREATURES } from './creatures.ts'
import { FOOD } from './food.ts'
import { HERITAGE } from './heritage.ts'
import { PLACES } from './places.ts'
import { THINGS } from './things.ts'

export const PROPS: Record<string, string> = { ...CREATURES, ...FOOD, ...THINGS, ...PLACES, ...HERITAGE }

const cache = new Map<string, Shape[]>()

export function propShapes(id: string): Shape[] {
  let shapes = cache.get(id)
  if (!shapes) {
    shapes = parseShapes(Object.hasOwn(PROPS, id) ? PROPS[id] : PROPS.box)
    cache.set(id, shapes)
  }
  return shapes
}
