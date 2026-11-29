import { isWalkable } from './generator.ts'
import type { GameState } from './types.ts'

const SPEED = 4 // cells per second

export function movePlayer(state: GameState, dx: number, dy: number, dt: number): void {
  const len = Math.hypot(dx, dy)
  if (len === 0) return
  const ox = state.player.x, oy = state.player.y
  const nx = ox + (dx / len) * SPEED * dt
  const ny = oy + (dy / len) * SPEED * dt
  const r = 0.3
  const ok = (x: number, y: number) =>
    isWalkable(state.ruin, Math.floor(x - r), Math.floor(y)) &&
    isWalkable(state.ruin, Math.floor(x + r), Math.floor(y)) &&
    isWalkable(state.ruin, Math.floor(x), Math.floor(y - r)) &&
    isWalkable(state.ruin, Math.floor(x), Math.floor(y + r))
  if (ok(nx, oy)) state.player.x = nx
  if (ok(state.player.x, ny)) state.player.y = ny
  state.stats.distance += Math.hypot(state.player.x - ox, state.player.y - oy)
}

export function applyHazards(state: GameState, dt: number): void {
  for (const h of state.ruin.hazards) {
    const d = Math.hypot(state.player.x - h.x, state.player.y - h.y)
    if (d < h.r + 0.3) {
      state.fuel = Math.max(0, state.fuel - (h.kind === 'gloom' ? 8 : 20) * dt)
    }
  }
}

export function checkShrines(state: GameState): void {
  for (const s of state.ruin.shrines) {
    if (!s.lit && Math.hypot(state.player.x - s.x, state.player.y - s.y) < 1.2) {
      s.lit = true
      state.stats.shrinesLit++
      state.events.push(`shrine-lit:${s.id}`)
    }
  }
}
