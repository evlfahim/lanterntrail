import type { GameState } from './types.ts'

export const SAVE_VERSION = 1

export function saveGame(state: GameState): string {
  return JSON.stringify({ v: SAVE_VERSION, state })
}

export function loadGame(json: string): GameState {
  const parsed = JSON.parse(json)
  if (!parsed || parsed.v !== SAVE_VERSION || !parsed.state) throw new Error('Invalid save')
  const s = parsed.state as GameState
  if (!s.ruin || !Array.isArray(s.ruin.rooms) || !s.player || typeof s.fuel !== 'number') {
    throw new Error('Invalid save: malformed state')
  }
  return s
}

export function serializeRun(state: GameState): string {
  return JSON.stringify({
    seed: state.seed,
    stats: state.stats,
    shrinesLit: state.ruin.shrines.filter(s => s.lit).map(s => s.id),
    status: state.status,
  })
}

export function deserializeRun(json: string): { seed: string | number; stats: GameState['stats']; shrinesLit: number[]; status: GameState['status'] } {
  const parsed = JSON.parse(json)
  if (!parsed || parsed.seed === undefined || !parsed.stats) throw new Error('Invalid run')
  return parsed
}
