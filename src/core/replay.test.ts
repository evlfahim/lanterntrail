import { describe, it, expect } from 'vitest'
import { createGame, saveGame, loadGame, serializeRun, deserializeRun, replay, runFingerprint } from './index.ts'

describe('save/load', () => {
  it('round-trips a full game state', () => {
    const s = createGame('save-seed')
    const back = loadGame(saveGame(s))
    expect(back.seed).toBe('save-seed')
    expect(back.ruin.rooms.length).toBe(s.ruin.rooms.length)
    expect(back.player).toEqual(s.player)
  })
  it('rejects invalid saves', () => {
    expect(() => loadGame('not json')).toThrow()
    expect(() => loadGame('{"v":2}')).toThrow()
    expect(() => loadGame('{"v":1,"state":{"seed":"x"}}')).toThrow()
  })
  it('serializes and deserializes a run summary', () => {
    const s = createGame('run-seed')
    const json = serializeRun(s)
    const back = deserializeRun(json)
    expect(back.seed).toBe('run-seed')
    expect(back.stats.shrinesLit).toBe(0)
  })
})

describe('deterministic replay', () => {
  it('replays identically from the same seed and inputs', () => {
    const inputs = [
      { dx: 1, dy: 0, dt: 0.1 },
      { dx: 0, dy: 1, dt: 0.1 },
      { dx: -1, dy: 0, dt: 0.1 },
      { dx: 0, dy: -1, dt: 0.1 },
    ]
    const a = replay('replay-seed', inputs)
    const b = replay('replay-seed', inputs)
    expect(runFingerprint(a)).toBe(runFingerprint(b))
  })
  it('different seeds produce different runs', () => {
    const inputs = [{ dx: 1, dy: 0, dt: 0.1 }]
    const a = replay('seed-a', inputs)
    const b = replay('seed-b', inputs)
    expect(runFingerprint(a)).not.toBe(runFingerprint(b))
  })
  it('stops replaying when the run is over', () => {
    const inputs = Array.from({ length: 200 }, () => ({ dx: 1, dy: 0, dt: 0.5 }))
    const s = replay('over-seed', inputs)
    expect(s.status).toBe('over')
  })
})
