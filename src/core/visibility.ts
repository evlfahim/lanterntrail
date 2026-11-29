import type { Vec } from './types.ts'

export interface Visibility {
  radius: number
  flicker: number
  explored: Float32Array // 0..1 memory per cell
  width: number
  height: number
}

export function createVisibility(width: number, height: number): Visibility {
  return { radius: 6, flicker: 0, explored: new Float32Array(width * height), width, height }
}

export function updateVisibility(v: Visibility, player: Vec, fuel: number, time: number): void {
  const base = 3 + 5 * Math.max(0, Math.min(1, fuel / 100))
  const flicker = Math.sin(time * 7.3) * 0.35 + Math.sin(time * 13.7) * 0.2
  v.flicker = flicker
  v.radius = Math.max(1.5, base + flicker)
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

export function memoryAt(v: Visibility, x: number, y: number): number {
  const cx = Math.floor(x), cy = Math.floor(y)
  if (cx < 0 || cy < 0 || cx >= v.width || cy >= v.height) return 0
  return v.explored[cy * v.width + cx]
}

export function decayMemory(v: Visibility, dt: number): void {
  const decay = 0.02 * dt
  for (let i = 0; i < v.explored.length; i++) {
    if (v.explored[i] > 0) v.explored[i] = Math.max(0.15, v.explored[i] - decay)
  }
}
