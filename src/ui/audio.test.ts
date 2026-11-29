import { describe, it, expect } from 'vitest'
import { soundKindForEvent } from './audio.ts'

describe('soundKindForEvent', () => {
  it('maps events to sound kinds', () => {
    expect(soundKindForEvent('shrine-lit:3')).toBe('shrine-lit')
    expect(soundKindForEvent('lantern-saved')).toBe('lantern-saved')
    expect(soundKindForEvent('hazard-gloom')).toBe('hazard-gloom')
    expect(soundKindForEvent('hazard-spike')).toBe('hazard-spike')
    expect(soundKindForEvent('run-over')).toBe('run-over')
    expect(soundKindForEvent('unknown')).toBeNull()
  })
})
