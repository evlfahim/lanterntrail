import { createGame } from './state.ts'
import { movePlayer } from './movement.ts'
import { updateRun } from './scoring.ts'
import type { GameState } from './types.ts'

export interface ReplayInput { dx: number; dy: number; dt: number }

// Deterministic replay: rebuild the run from the seed and re-apply inputs.
export function replay(seed: string | number, inputs: ReplayInput[]): GameState {
  const state = createGame(seed)
  for (const inp of inputs) {
    if (state.status !== 'playing') break
    movePlayer(state, inp.dx, inp.dy, inp.dt)
    updateRun(state, inp.dt)
  }
  return state
}

// Stable fingerprint of a run's outcome for comparison.
export function runFingerprint(state: GameState): string {
  return JSON.stringify({
    seed: state.seed,
    player: { x: state.player.x, y: state.player.y },
    fuel: state.fuel,
    warmth: state.warmth,
    stats: state.stats,
    shrinesLit: state.ruin.shrines.filter(s => s.lit).map(s => s.id),
    status: state.status,
  })
}
