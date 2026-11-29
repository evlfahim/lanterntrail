import { describe, it, expect } from 'vitest'
import { createGame, updateRun, computeScore, drainEvents } from './index.ts'

describe('scoring', () => {
  it('scores shrines, distance, saved lanterns, minus darkness', () => {
    const s = createGame('score-1')
    s.stats.shrinesLit = 2
    s.stats.distance = 10
    s.stats.lanternsSaved = 1
    s.stats.timeInDarkness = 4
    expect(computeScore(s)).toBe(2 * 100 + 10 * 2 + 150 - 4 * 5)
  })
  it('score never goes negative', () => {
    const s = createGame('score-2')
    s.stats.timeInDarkness = 1000
    expect(computeScore(s)).toBe(0)
  })
  it('updateRun drains fuel and warmth', () => {
    const s = createGame('score-3')
    const f0 = s.fuel, w0 = s.warmth
    updateRun(s, 1)
    expect(s.fuel).toBeLessThan(f0)
    expect(s.warmth).toBeLessThan(w0)
  })
  it('lighting a shrine restores fuel and counts it', () => {
    const s = createGame('score-4')
    const sh = s.ruin.shrines[0]
    s.player.x = sh.x; s.player.y = sh.y
    s.fuel = 30
    updateRun(s, 0.1)
    expect(sh.lit).toBe(true)
    expect(s.stats.shrinesLit).toBe(1)
    expect(s.fuel).toBeGreaterThan(30)
  })
  it('lantern saved when shrine lit while dying', () => {
    const s = createGame('score-5')
    const sh = s.ruin.shrines[0]
    s.player.x = sh.x; s.player.y = sh.y
    s.fuel = 10
    updateRun(s, 0.1)
    expect(s.stats.lanternsSaved).toBe(1)
  })
  it('run ends when fuel hits zero', () => {
    const s = createGame('score-6')
    s.fuel = 0.01
    updateRun(s, 1)
    expect(s.status).toBe('over')
    expect(drainEvents(s)).toContain('run-over')
  })
  it('darkness time accumulates when fuel is low', () => {
    const s = createGame('score-7')
    s.fuel = 10
    const before = s.stats.timeInDarkness
    updateRun(s, 1)
    expect(s.stats.timeInDarkness).toBeGreaterThan(before)
  })
})
