import { describe, it, expect } from 'vitest'
import { createGame, movePlayer, applyHazards, checkShrines, isWalkable } from './index.ts'

describe('movement', () => {
  it('moves the player and accumulates distance', () => {
    const s = createGame('move-1')
    const before = s.stats.distance
    movePlayer(s, 1, 0, 0.5)
    expect(s.stats.distance).toBeGreaterThan(before)
  })
  it('does not move into unwalkable walls', () => {
    const s = createGame('move-2')
    // Walk far left repeatedly; player must stay inside walkable area
    for (let i = 0; i < 200; i++) movePlayer(s, -1, 0, 0.1)
    expect(isWalkable(s.ruin, Math.floor(s.player.x), Math.floor(s.player.y))).toBe(true)
  })
  it('zero input is a no-op', () => {
    const s = createGame('move-3')
    const x = s.player.x, y = s.player.y
    movePlayer(s, 0, 0, 0.5)
    expect(s.player.x).toBe(x); expect(s.player.y).toBe(y)
  })
  it('pillars block movement', () => {
    const s = createGame('move-4')
    const p = s.ruin.pillars[0]
    if (!p) return
    s.player.x = p.x + p.r + 0.31
    s.player.y = p.y
    movePlayer(s, -1, 0, 0.5)
    expect(Math.hypot(s.player.x - p.x, s.player.y - p.y)).toBeGreaterThanOrEqual(p.r + 0.29)
  })
})

describe('hazards', () => {
  it('gloom drains fuel', () => {
    const s = createGame('haz-1')
    const h = s.ruin.hazards.find(h => h.kind === 'gloom')
    if (!h) return
    s.player.x = h.x; s.player.y = h.y
    const before = s.fuel
    const res = applyHazards(s, 1)
    expect(s.fuel).toBeLessThan(before)
    expect(res.gloom).toBeGreaterThan(0)
  })
  it('spike drains warmth and fuel', () => {
    const s = createGame('haz-2')
    const h = s.ruin.hazards.find(h => h.kind === 'spike')
    if (!h) return
    s.player.x = h.x; s.player.y = h.y
    const w0 = s.warmth, f0 = s.fuel
    const res = applyHazards(s, 1)
    expect(s.warmth).toBeLessThan(w0)
    expect(s.fuel).toBeLessThan(f0)
    expect(res.spikes).toBeGreaterThan(0)
  })
  it('far from hazards does nothing', () => {
    const s = createGame('haz-3')
    s.player.x = 0.5; s.player.y = 0.5
    const f = s.fuel, w = s.warmth
    const res = applyHazards(s, 1)
    expect(s.fuel).toBe(f); expect(s.warmth).toBe(w)
    expect(res.gloom + res.spikes).toBe(0)
  })
})

describe('shrines', () => {
  it('lights a nearby shrine and records event', () => {
    const s = createGame('sh-1')
    const sh = s.ruin.shrines[0]
    s.player.x = sh.x; s.player.y = sh.y
    const lit = checkShrines(s)
    expect(lit.length).toBe(1)
    expect(s.stats.shrinesLit).toBe(1)
    expect(sh.lit).toBe(true)
  })
  it('does not re-light a lit shrine', () => {
    const s = createGame('sh-2')
    const sh = s.ruin.shrines[0]
    s.player.x = sh.x; s.player.y = sh.y
    checkShrines(s); checkShrines(s)
    expect(s.stats.shrinesLit).toBe(1)
  })
})
