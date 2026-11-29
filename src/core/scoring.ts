import type { GameState } from './types.ts'
import { pushEvent } from './events.ts'

export const DARKNESS_FUEL = 25
export const SHRINE_FUEL_RESTORE = 35
export const SHRINE_WARMTH_RESTORE = 25

// Score a run from its stats. Deterministic and pure.
export function computeScore(state: GameState): number {
  const s = state.stats
  const raw = s.shrinesLit * 100 + s.distance * 2 + s.lanternsSaved * 150 - s.timeInDarkness * 5
  return Math.max(0, Math.round(raw))
}

// Advance the run: fuel/warmth drain, darkness tracking, hazards, shrines, run-over.
// Returns newly emitted events.
export function updateRun(state: GameState, dt: number): string[] {
  if (state.status !== 'playing') return []
  const before = state.events.length
  state.stats.timeAlive += dt
  state.fuel = Math.max(0, state.fuel - 1.5 * dt)
  state.warmth = Math.max(0, state.warmth - 0.5 * dt)

  // Time in darkness: low fuel means the lantern barely glows.
  if (state.fuel < DARKNESS_FUEL) state.stats.timeInDarkness += dt

  // Hazards
  for (const h of state.ruin.hazards) {
    const d = Math.hypot(state.player.x - h.x, state.player.y - h.y)
    if (d < h.r + 0.3) {
      if (h.kind === 'gloom') {
        state.fuel = Math.max(0, state.fuel - 8 * dt)
        pushEvent(state, 'hazard-gloom')
      } else {
        state.warmth = Math.max(0, state.warmth - 20 * dt)
        state.fuel = Math.max(0, state.fuel - 6 * dt)
        pushEvent(state, 'hazard-spike')
      }
    }
  }

  // Shrines: lighting restores fuel/warmth; saving a dying lantern counts.
  for (const s of state.ruin.shrines) {
    if (!s.lit && Math.hypot(state.player.x - s.x, state.player.y - s.y) < 1.2) {
      s.lit = true
      state.stats.shrinesLit++
      const dying = state.fuel < 20
      state.fuel = Math.min(100, state.fuel + SHRINE_FUEL_RESTORE)
      state.warmth = Math.min(100, state.warmth + SHRINE_WARMTH_RESTORE)
      pushEvent(state, `shrine-lit:${s.id}`)
      if (dying) {
        state.stats.lanternsSaved++
        pushEvent(state, 'lantern-saved')
      }
    }
  }

  // Run over when the lantern dies.
  if (state.fuel <= 0 && state.status === 'playing') {
    state.status = 'over'
    pushEvent(state, 'run-over')
  }

  return state.events.slice(before)
}
