import { describe, it, expect } from 'vitest'
import {
  createVisibility, updateVisibility, falloffAt, lightAt, memoryAt, decayMemory,
  baseRadius, flickerAt, MIN_RADIUS, MAX_RADIUS, MEMORY_FLOOR,
} from './index.ts'

describe('visibility', () => {
  it('radius scales with fuel and clamps', () => {
    expect(baseRadius(0)).toBe(3)
    expect(baseRadius(100)).toBe(8)
    expect(baseRadius(-50)).toBe(3)
    expect(baseRadius(250)).toBe(8)
    const v = createVisibility(20, 20)
    updateVisibility(v, { x: 10, y: 10 }, 0, 0)
    expect(v.radius).toBeGreaterThanOrEqual(MIN_RADIUS)
    updateVisibility(v, { x: 10, y: 10 }, 100, 0)
    expect(v.radius).toBeLessThanOrEqual(MAX_RADIUS)
  })

  it('flicker is deterministic and bounded', () => {
    expect(flickerAt(1.23)).toBe(flickerAt(1.23))
    for (let t = 0; t < 100; t += 0.37) {
      expect(Math.abs(flickerAt(t))).toBeLessThanOrEqual(0.7)
    }
  })

  it('falloff is 1 at lantern and 0 beyond radius', () => {
    const v = createVisibility(20, 20)
    updateVisibility(v, { x: 10, y: 10 }, 100, 0)
    expect(falloffAt(v, { x: 10, y: 10 }, 10, 10)).toBeCloseTo(1, 5)
    expect(falloffAt(v, { x: 10, y: 10 }, 10 + v.radius + 1, 10)).toBe(0)
  })

  it('explored memory grows and never fully forgets', () => {
    const v = createVisibility(20, 20)
    updateVisibility(v, { x: 10, y: 10 }, 100, 0)
    const before = memoryAt(v, 10, 10)
    expect(before).toBeGreaterThan(0)
    for (let i = 0; i < 1000; i++) decayMemory(v, 0.1)
    expect(memoryAt(v, 10, 10)).toBeGreaterThanOrEqual(MEMORY_FLOOR)
  })

  it('lightAt combines current falloff and memory', () => {
    const v = createVisibility(20, 20)
    updateVisibility(v, { x: 10, y: 10 }, 100, 0)
    const near = lightAt(v, { x: 10, y: 10 }, 10, 10)
    const far = lightAt(v, { x: 10, y: 10 }, 0, 0)
    expect(near).toBeGreaterThan(far)
  })

  it('memory is bounded to grid', () => {
    const v = createVisibility(5, 5)
    updateVisibility(v, { x: 0, y: 0 }, 100, 0)
    expect(memoryAt(v, -1, -1)).toBe(0)
    expect(memoryAt(v, 4.9, 4.9)).toBeGreaterThan(0)
  })
})
