import type { GameState } from '../core/index.ts'
import { computeScore } from '../core/index.ts'

export type HudPhase = 'title' | 'playing' | 'paused' | 'over'

export interface HudSettings {
  sound: boolean
  particles: boolean
}

const SETTINGS_KEY = 'lanterntrail-settings'

export function loadSettings(): HudSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (raw) {
      const p = JSON.parse(raw)
      return { sound: p.sound !== false, particles: p.particles !== false }
    }
  } catch { /* ignore */ }
  return { sound: true, particles: true }
}

export function saveSettings(s: HudSettings): void {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)) } catch { /* ignore */ }
}

export class Hud {
  private root: HTMLElement
  private hudBar: HTMLElement
  private title: HTMLElement
  private pause: HTMLElement
  private settings: HTMLElement
  private summary: HTMLElement
  private fuelFill: HTMLElement
  private warmthFill: HTMLElement
  private shrineCount: HTMLElement
  private scoreVal: HTMLElement
  private summaryBody: HTMLElement

  constructor(root: HTMLElement) {
    this.root = root
    this.root.innerHTML = `
      <div class="hud-bar">
        <div class="meter"><span class="meter-label">Fuel</span><div class="meter-track"><div class="meter-fill fuel"></div></div></div>
        <div class="meter"><span class="meter-label">Warmth</span><div class="meter-track"><div class="meter-fill warmth"></div></div></div>
        <div class="hud-stat">Shrines <b class="shrine-count">0/0</b></div>
        <div class="hud-stat">Score <b class="score-val">0</b></div>
      </div>
      <div class="overlay title-screen">
        <div class="panel">
          <h1>LanternTrail</h1>
          <p class="tagline">Guide the lantern. Light is the mechanic.</p>
          <p class="hint">WASD / Arrows to move · Esc to pause</p>
          <button class="btn primary" data-action="start">Begin the Trail</button>
          <button class="btn" data-action="settings">Settings</button>
        </div>
      </div>
      <div class="overlay pause-screen" hidden>
        <div class="panel">
          <h2>Paused</h2>
          <button class="btn primary" data-action="resume">Resume</button>
          <button class="btn" data-action="settings">Settings</button>
          <button class="btn" data-action="restart">Restart Run</button>
        </div>
      </div>
      <div class="overlay settings-screen" hidden>
        <div class="panel">
          <h2>Settings</h2>
          <label class="toggle"><input type="checkbox" data-setting="sound"> Sound</label>
          <label class="toggle"><input type="checkbox" data-setting="particles"> Particles</label>
          <button class="btn primary" data-action="back">Back</button>
        </div>
      </div>
      <div class="overlay summary-screen" hidden>
        <div class="panel">
          <h2>The Lantern Fades</h2>
          <div class="summary-body"></div>
          <button class="btn primary" data-action="restart">New Run</button>
          <button class="btn" data-action="title">Title</button>
        </div>
      </div>`
    const q = <T extends HTMLElement>(sel: string) => {
      const el = this.root.querySelector<T>(sel)
      if (!el) throw new Error(`HUD element missing: ${sel}`)
      return el
    }
    this.hudBar = q('.hud-bar')
    this.title = q('.title-screen')
    this.pause = q('.pause-screen')
    this.settings = q('.settings-screen')
    this.summary = q('.summary-screen')
    this.fuelFill = q('.meter-fill.fuel')
    this.warmthFill = q('.meter-fill.warmth')
    this.shrineCount = q('.shrine-count')
    this.scoreVal = q('.score-val')
    this.summaryBody = q('.summary-body')
  }

  setPhase(phase: HudPhase): void {
    this.title.hidden = phase !== 'title'
    this.pause.hidden = phase !== 'paused'
    this.summary.hidden = phase !== 'over'
    this.hudBar.classList.toggle('hidden', phase === 'title')
  }

  showSettings(show: boolean): void {
    this.settings.hidden = !show
  }

  setSettings(s: HudSettings): void {
    const sound = this.settings.querySelector<HTMLInputElement>('[data-setting="sound"]')
    const particles = this.settings.querySelector<HTMLInputElement>('[data-setting="particles"]')
    if (sound) sound.checked = s.sound
    if (particles) particles.checked = s.particles
  }

  update(state: GameState): void {
    this.fuelFill.style.width = `${Math.max(0, Math.min(100, state.fuel))}%`
    this.warmthFill.style.width = `${Math.max(0, Math.min(100, state.warmth))}%`
    const total = state.ruin.shrines.length
    this.shrineCount.textContent = `${state.stats.shrinesLit}/${total}`
    this.scoreVal.textContent = String(computeScore(state))
  }

  showSummary(state: GameState): void {
    const s = state.stats
    const score = computeScore(state)
    const mins = Math.floor(s.timeAlive / 60)
    const secs = Math.floor(s.timeAlive % 60)
    this.summaryBody.innerHTML = `
      <div class="score-big">${score}</div>
      <div class="summary-grid">
        <span>Distance</span><b>${s.distance.toFixed(1)}</b>
        <span>Shrines lit</span><b>${s.shrinesLit}</b>
        <span>Lanterns saved</span><b>${s.lanternsSaved}</b>
        <span>Time in darkness</span><b>${s.timeInDarkness.toFixed(1)}s</b>
        <span>Time alive</span><b>${mins}:${String(secs).padStart(2, '0')}</b>
      </div>`
  }

  onAction(cb: (action: string) => void): void {
    this.root.addEventListener('click', e => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-action]')
      if (btn) cb(btn.dataset.action!)
    })
  }

  onSetting(cb: (key: keyof HudSettings, value: boolean) => void): void {
    this.settings.addEventListener('change', e => {
      const input = e.target as HTMLInputElement
      const key = input.dataset.setting as keyof HudSettings | undefined
      if (key) cb(key, input.checked)
    })
  }
}
