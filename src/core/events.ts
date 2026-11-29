import type { GameState } from './types.ts'

export function pushEvent(state: GameState, kind: string): void {
  state.events.push(kind)
  if (state.events.length > 200) state.events.splice(0, state.events.length - 200)
}

export function drainEvents(state: GameState): string[] {
  const out = state.events.slice()
  state.events.length = 0
  return out
}

export function tick(state: GameState, dt: number): void {
  state.stats.timeAlive += dt
  state.fuel = Math.max(0, state.fuel - 1.5 * dt)
  state.warmth = Math.max(0, state.warmth - 0.5 * dt)
}
