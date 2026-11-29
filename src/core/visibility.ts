import type { Vec } from './types.ts'

export interface Visibility {
  radius: number
  flicker: number
  explored: Float32Array // 0..1 memory per cell
  width: number
  height: number
}

export const MIN_RADIUS = 1.5
export const MAX_RADIUS = 8
export const MEMORY_FLOOR = 0.15

export function createVisibility(width: number, height: number): Visibility {
  return { radius: 6, flicker: 0, explored: new Float32Array(width * height), width, height }
}

// Deterministic flicker: sum of incommensurate sines, bounded.
export function flickerAt(time: number): number {
  return Math.sin(time * 7.3) * 0.35 + Math.sin(time * 13.7 + 1.7) * 0.2 + Math.sin(time * 2.1 + 0.4) * 0.15
}

// Base radius from fuel (0..100), clamped to [MIN_RADIUS, MAX_RADIUS].
export function baseRadius(fuel: number): number {
  const f = Math.max(0, Math.min(1, fuel / 100))
  return 3 + 5 * f
}

export function updateVisibility(v: Visibility, player: Vec, fuel: number, time: number): void {
  const base = baseRadius(fuel)
  const flicker = flickerAt(time)
  v.flicker = flicker
  v.radius = Math.max(MIN_RADIUS, Math.min(MAX_RADIUS, base + flicker))
  const cx = Math.floor(player.x), cy = Math.floor(player.y)
  const r = Math.ceil(v.radius)
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const x = cx + dx, y = cy + dy
      if (x < 0 || y < 0 || x >= v.width || y >= v.height) continue
      const d = Math.hypot(dx, dy)
      if (d <= v.radius) {
        const i = y * v.width + x
        const target = 1 - d / (v.radius * 1.4)
        v.explored[i] = Math.max(v.explored[i], Math.min(1, target + 0.25))
      }
    }
  }
}

// Light intensity at a point: 1 at the lantern, falling off smoothly to 0 at radius.
export function falloffAt(v: Visibility, player: Vec, x: number, y: number): number {
  const d = Math.hypot(x - player.x, y - player.y)
  if (d >= v.radius) return 0
  const t = 1 - d / v.radius
  return t * t * (3 - 2 * t) // smoothstep falloff
}

// Combined light: current falloff plus explored memory (memory never fully forgets).
export function lightAt(v: Visibility, player: Vec, x: number, y: number): number {
  const cur = falloffAt(v, player, x, y)
  const mem = memoryAt(v, x, y)
  return Math.max(cur, mem * 0.45)
}

export function memoryAt(v: Visibility, x: number, y: number): number {
  const cx = Math.floor(x), cy = Math.floor(y)
  if (cx < 0 || cy < 0 || cx >= v.width || cy >= v.height) return 0
  return v.explored[cy * v.width + cx]
}

export function decayMemory(v: Visibility, dt: number): void {
  const decay = 0.02 * dt
  for (let i = 0; i < v.explored.length; i++) {
    if (v.explored[i] > 0) v.explored[i] = Math.max(MEMORY_FLOOR, v.explored[i] - decay)
  }
}
