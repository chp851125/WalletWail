import type { MotifFn } from '../types.ts'
import { car } from './car.ts'
import { castle } from './castle.ts'
import { city } from './city.ts'
import { dragon } from './dragon.ts'
import { farm } from './farm.ts'
import { forest } from './forest.ts'
import { ocean } from './ocean.ts'
import { robot } from './robot.ts'
import { skull } from './skull.ts'
import { spaceship } from './spaceship.ts'

export const MOTIFS: Record<string, MotifFn> = {
  castle, spaceship, forest, city, ocean, robot, dragon, car, farm, skull,
}
