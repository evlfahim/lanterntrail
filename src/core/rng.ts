// Seeded RNG (mulberry32) — pure, dependency-free.
export type RNG = () => number

export function hashSeed(seed: string | number): number {
  let h = 2166136261 >>> 0
  const s = String(seed)
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619) >>> 0
  }
  return h >>> 0
}

export function createRNG(seed: string | number): RNG {
  let a = hashSeed(seed)
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function range(rng: RNG, min: number, max: number): number {
  return min + rng() * (max - min)
}
export function int(rng: RNG, min: number, max: number): number {
  return Math.floor(range(rng, min, max + 1))
}
export function pick<T>(rng: RNG, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)]
}
