import { describe, it, expect } from 'vitest'
import { createGame, generateRuin, createVisibility, updateVisibility, movePlayer, saveGame, loadGame } from './index.ts'

describe('core', () => {
  it('generates deterministic ruins', () => {
    const a = generateRuin('seed-1'), b = generateRuin('seed-1')
    expect(JSON.stringify(a)).toBe(JSON.stringify(b))
  })
  it('creates a game state', () => {
    const s = createGame('x')
    expect(s.status).toBe('playing')
    expect(s.ruin.rooms.length).toBeGreaterThan(0)
  })
  it('visibility updates explored memory', () => {
    const v = createVisibility(10, 10)
    updateVisibility(v, { x: 5, y: 5 }, 100, 0)
    expect(v.explored[5 * 10 + 5]).toBeGreaterThan(0)
  })
  it('save/load round-trips', () => {
    const s = createGame('y')
    const back = loadGame(saveGame(s))
    expect(back.seed).toBe('y')
  })
  it('movement is bounded', () => {
    const s = createGame('z')
    const before = s.player.x
    movePlayer(s, 1, 0, 0.1)
    expect(Math.abs(s.player.x - before)).toBeLessThanOrEqual(0.5)
  })
})
