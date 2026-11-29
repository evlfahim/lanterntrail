import { describe, it, expect } from 'vitest'
import { generateRuin, isConnected, isWalkable } from './generator.ts'
import { createRNG, hashSeed } from './rng.ts'

describe('seeded RNG', () => {
  it('is deterministic for the same seed', () => {
    const a = createRNG('abc'), b = createRNG('abc')
    for (let i = 0; i < 100; i++) expect(a()).toBe(b())
  })
  it('differs across seeds', () => {
    const a = createRNG('a'), b = createRNG('b')
    const seqA = Array.from({ length: 10 }, () => a())
    const seqB = Array.from({ length: 10 }, () => b())
    expect(seqA).not.toEqual(seqB)
  })
  it('hashSeed is stable and 32-bit', () => {
    expect(hashSeed('x')).toBe(hashSeed('x'))
    expect(hashSeed('x')).toBeGreaterThanOrEqual(0)
    expect(hashSeed('x')).toBeLessThan(2 ** 32)
  })
})

describe('ruin generator', () => {
  it('produces identical ruins for identical seeds', () => {
    expect(JSON.stringify(generateRuin('seed-1'))).toBe(JSON.stringify(generateRuin('seed-1')))
  })
  it('produces different ruins for different seeds', () => {
    expect(JSON.stringify(generateRuin('seed-1'))).not.toBe(JSON.stringify(generateRuin('seed-2')))
  })
  it('generates connected ruins across many seeds', () => {
    for (let i = 0; i < 25; i++) {
      const ruin = generateRuin(`seed-${i}`)
      expect(isConnected(ruin)).toBe(true)
      expect(ruin.rooms.length).toBeGreaterThanOrEqual(4)
    }
  })
  it('rooms do not overlap', () => {
    const ruin = generateRuin('overlap-check')
    for (let i = 0; i < ruin.rooms.length; i++) {
      for (let j = i + 1; j < ruin.rooms.length; j++) {
        const a = ruin.rooms[i], b = ruin.rooms[j]
        const overlap = a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
        expect(overlap).toBe(false)
      }
    }
  })
  it('shrines and hazards are inside rooms and walkable', () => {
    const ruin = generateRuin('spots')
    for (const s of ruin.shrines) expect(isWalkable(ruin, Math.floor(s.x), Math.floor(s.y))).toBe(true)
    for (const h of ruin.hazards) expect(isWalkable(ruin, Math.floor(h.x), Math.floor(h.y))).toBe(true)
  })
})
