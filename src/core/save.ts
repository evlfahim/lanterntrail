import type { GameState } from './types.ts'

export function saveGame(state: GameState): string {
  return JSON.stringify({ v: 1, state })
}

export function loadGame(json: string): GameState {
  const parsed = JSON.parse(json)
  if (!parsed || parsed.v !== 1 || !parsed.state) throw new Error('Invalid save')
  return parsed.state as GameState
}

export function serializeRun(state: GameState): string {
  return JSON.stringify({ seed: state.seed, stats: state.stats, shrinesLit: state.ruin.shrines.filter(s => s.lit).map(s => s.id) })
}
