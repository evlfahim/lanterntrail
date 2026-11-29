import { isWalkable } from './generator.ts'
import type { GameState } from './types.ts'

export const SPEED = 4 // cells per second
export const PLAYER_RADIUS = 0.3

function blocked(state: GameState, x: number, y: number): boolean {
  const r = PLAYER_RADIUS
  if (!isWalkable(state.ruin, Math.floor(x - r), Math.floor(y))) return true
  if (!isWalkable(state.ruin, Math.floor(x + r), Math.floor(y))) return true
  if (!isWalkable(state.ruin, Math.floor(x), Math.floor(y - r))) return true
  if (!isWalkable(state.ruin, Math.floor(x), Math.floor(y + r))) return true
  for (const p of state.ruin.pillars) {
    if (Math.hypot(p.x - x, p.y - y) < p.r + r) return true
  }
  return false
}

export function movePlayer(state: GameState, dx: number, dy: number, dt: number): void {
  const len = Math.hypot(dx, dy)
  if (len === 0) return
  const ox = state.player.x, oy = state.player.y
  const nx = ox + (dx / len) * SPEED * dt
  const ny = oy + (dy / len) * SPEED * dt
  if (!blocked(state, nx, oy)) state.player.x = nx
  if (!blocked(state, state.player.x, ny)) state.player.y = ny
  // Resolve pillar overlap by pushing out along the shortest axis.
  for (const p of state.ruin.pillars) {
    const d = Math.hypot(p.x - state.player.x, p.y - state.player.y)
    const min = p.r + PLAYER_RADIUS
    if (d > 0 && d < min) {
      const push = (min - d) / d
      const px = state.player.x + (state.player.x - p.x) * push
      const py = state.player.y + (state.player.y - p.y) * push
      if (!blocked(state, px, state.player.y)) state.player.x = px
      if (!blocked(state, state.player.x, py)) state.player.y = py
    }
  }
  state.stats.distance += Math.hypot(state.player.x - ox, state.player.y - oy)
}

export interface HazardResult { gloom: number; spikes: number }

// Apply hazard effects for dt seconds. Returns counts for event emission.
export function applyHazards(state: GameState, dt: number): HazardResult {
  const res: HazardResult = { gloom: 0, spikes: 0 }
  for (const h of state.ruin.hazards) {
    const d = Math.hypot(state.player.x - h.x, state.player.y - h.y)
    if (d < h.r + PLAYER_RADIUS) {
      if (h.kind === 'gloom') {
        state.fuel = Math.max(0, state.fuel - 8 * dt)
        res.gloom++
      } else {
        state.warmth = Math.max(0, state.warmth - 20 * dt)
        state.fuel = Math.max(0, state.fuel - 6 * dt)
        res.spikes++
      }
    }
  }
  return res
}

export function checkShrines(state: GameState): string[] {
  const lit: string[] = []
  for (const s of state.ruin.shrines) {
    if (!s.lit && Math.hypot(state.player.x - s.x, state.player.y - s.y) < 1.2) {
      s.lit = true
      state.stats.shrinesLit++
      state.events.push(`shrine-lit:${s.id}`)
      lit.push(`shrine-lit:${s.id}`)
    }
  }
  return lit
}
