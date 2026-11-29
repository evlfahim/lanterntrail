import { generateRuin } from './generator.ts'
import type { GameState } from './types.ts'

export function createGame(seed: string | number): GameState {
  const ruin = generateRuin(seed)
  const first = ruin.rooms[0]
  return {
    seed,
    ruin,
    player: { x: first.x + first.w / 2, y: first.y + first.h / 2 },
    fuel: 100,
    warmth: 100,
    stats: { distance: 0, shrinesLit: 0, lanternsSaved: 0, timeInDarkness: 0, timeAlive: 0 },
    events: [],
    status: 'playing',
  }
}
