import type { MotifFn } from '../types.ts'
import { car } from './car.ts'
import { cards } from './cards.ts'
import { castle } from './castle.ts'
import { cat } from './cat.ts'
import { city } from './city.ts'
import { dragon } from './dragon.ts'
import { farm } from './farm.ts'
import { food } from './food.ts'
import { forest } from './forest.ts'
import { ghost } from './ghost.ts'
import { heart } from './heart.ts'
import { mountain } from './mountain.ts'
import { ocean } from './ocean.ts'
import { party } from './party.ts'
import { planet } from './planet.ts'
import { robot } from './robot.ts'
import { skull } from './skull.ts'
import { spaceship } from './spaceship.ts'
import { sword } from './sword.ts'

export const MOTIFS: Record<string, MotifFn> = {
  castle, spaceship, forest, city, ocean, robot, dragon, car, farm, skull,
  cards, sword, planet, mountain, cat, food, party, ghost, heart,
}

// 已改為 8 場景新框架的構圖（其餘仍為舊的 3 variant 構圖）
export const V2_MOTIFS = new Set(['castle', 'spaceship', 'forest', 'city', 'ocean', 'robot', 'dragon', 'car', 'farm', 'skull'])
