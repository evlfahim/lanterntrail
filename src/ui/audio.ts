// Optional WebAudio feedback. No assets; all blips are synthesized.
// Disabled via the sound setting; safe to call when audio is unavailable.

export type SoundKind =
  | 'shrine-lit'
  | 'lantern-saved'
  | 'hazard-gloom'
  | 'hazard-spike'
  | 'run-over'
  | 'start'
  | 'pause'

interface ToneSpec {
  freq: number
  freqEnd?: number
  duration: number
  type: OscillatorType
  gain: number
  delay?: number
}

const SOUND_MAP: Record<SoundKind, ToneSpec[]> = {
  'shrine-lit': [
    { freq: 523, duration: 0.18, type: 'sine', gain: 0.18 },
    { freq: 784, duration: 0.28, type: 'sine', gain: 0.14, delay: 0.09 },
  ],
  'lantern-saved': [
    { freq: 392, duration: 0.22, type: 'triangle', gain: 0.2 },
    { freq: 523, duration: 0.3, type: 'triangle', gain: 0.16, delay: 0.1 },
    { freq: 659, duration: 0.34, type: 'triangle', gain: 0.12, delay: 0.2 },
  ],
  'hazard-gloom': [
    { freq: 130, freqEnd: 70, duration: 0.25, type: 'sine', gain: 0.22 },
  ],
  'hazard-spike': [
    { freq: 220, freqEnd: 110, duration: 0.12, type: 'sawtooth', gain: 0.12 },
  ],
  'run-over': [
    { freq: 330, freqEnd: 82, duration: 0.9, type: 'sine', gain: 0.2 },
  ],
  'start': [
    { freq: 440, duration: 0.12, type: 'sine', gain: 0.14 },
    { freq: 660, duration: 0.16, type: 'sine', gain: 0.12, delay: 0.08 },
  ],
  'pause': [
    { freq: 330, duration: 0.1, type: 'sine', gain: 0.1 },
  ],
}

export function soundKindForEvent(event: string): SoundKind | null {
  if (event.startsWith('shrine-lit')) return 'shrine-lit'
  if (event === 'lantern-saved') return 'lantern-saved'
  if (event === 'hazard-gloom') return 'hazard-gloom'
  if (event === 'hazard-spike') return 'hazard-spike'
  if (event === 'run-over') return 'run-over'
  return null
}

export class SoundFX {
  enabled = true
  private ctx: AudioContext | null = null
  private lastPlay: Record<string, number> = {}

  private ensure(): AudioContext | null {
    if (this.ctx) return this.ctx
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return null
      this.ctx = new AC()
    } catch {
      return null
    }
    return this.ctx
  }

  // Resume after a user gesture; safe to call repeatedly.
  unlock(): void {
    const ctx = this.ensure()
    if (ctx && ctx.state === 'suspended') void ctx.resume()
  }

  play(kind: SoundKind): void {
    if (!this.enabled) return
    const ctx = this.ensure()
    if (!ctx || ctx.state !== 'running') return
    // Throttle identical sounds to avoid machine-gun blips.
    const now = performance.now()
    if (this.lastPlay[kind] && now - this.lastPlay[kind] < 120) return
    this.lastPlay[kind] = now

    for (const spec of SOUND_MAP[kind]) {
      const t0 = ctx.currentTime + (spec.delay ?? 0)
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = spec.type
      osc.frequency.setValueAtTime(spec.freq, t0)
      if (spec.freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(1, spec.freqEnd), t0 + spec.duration)
      gain.gain.setValueAtTime(0.0001, t0)
      gain.gain.exponentialRampToValueAtTime(spec.gain, t0 + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + spec.duration)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t0)
      osc.stop(t0 + spec.duration + 0.05)
    }
  }

  playEvent(event: string): void {
    const kind = soundKindForEvent(event)
    if (kind) this.play(kind)
  }
}
