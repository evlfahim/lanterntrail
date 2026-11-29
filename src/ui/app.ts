import { createGame, movePlayer, updateVisibility, createVisibility, decayMemory, updateRun } from '../core/index.ts'
import type { GameState, Visibility } from '../core/index.ts'
import { Renderer } from './renderer.ts'
import { Hud, loadSettings, saveSettings } from './hud.ts'
import { SoundFX } from './audio.ts'
import type { HudSettings } from './hud.ts'

export class App {
  state: GameState
  vis: Visibility
  renderer: Renderer
  hud: Hud
  settings: HudSettings
  private keys = new Set<string>()
  private raf = 0
  private last = 0
  private settingsOpen = false
  private seed: string | number
  private sfx = new SoundFX()

  constructor(canvas: HTMLCanvasElement, seed: string | number = 'lanterntrail') {
    this.seed = seed
    this.state = createGame(seed)
    this.state.status = 'title'
    this.vis = createVisibility(this.state.ruin.width, this.state.ruin.height)
    this.renderer = new Renderer(canvas)
    this.settings = loadSettings()
    this.sfx.enabled = this.settings.sound
    this.hud = new Hud(document.getElementById('hud')!)
    this.hud.setSettings(this.settings)
    this.hud.setPhase('title')
    this.hud.onAction(a => this.handleAction(a))
    this.hud.onSetting((k, v) => { this.settings[k] = v; this.sfx.enabled = this.settings.sound; saveSettings(this.settings) })
    window.addEventListener('keydown', e => this.onKey(e, true))
    window.addEventListener('keyup', e => this.onKey(e, false))
  }

  private onKey(e: KeyboardEvent, down: boolean): void {
    const k = e.key.toLowerCase()
    if (down) { this.keys.add(k); this.sfx.unlock() } else this.keys.delete(k)
    if (down && (k === 'escape' || k === 'p')) this.togglePause()
    if (down && k === 'enter' && this.state.status === 'title') this.startRun()
  }

  private handleAction(action: string): void {
    switch (action) {
      case 'start': this.startRun(); break
      case 'resume': this.togglePause(); break
      case 'settings': this.settingsOpen = true; this.hud.showSettings(true); break
      case 'back': this.settingsOpen = false; this.hud.showSettings(false); break
      case 'restart': this.restart(); break
      case 'title': this.toTitle(); break
    }
  }

  private startRun(): void {
    this.sfx.unlock()
    this.sfx.play('start')
    this.state.status = 'playing'
    this.hud.setPhase('playing')
    this.hud.showSettings(false)
    this.settingsOpen = false
  }

  private togglePause(): void {
    if (this.settingsOpen) { this.settingsOpen = false; this.hud.showSettings(false); return }
    if (this.state.status === 'playing') { this.state.status = 'paused'; this.hud.setPhase('paused'); this.sfx.play('pause') }
    else if (this.state.status === 'paused') { this.state.status = 'playing'; this.hud.setPhase('playing'); this.sfx.unlock() }
  }

  private restart(): void {
    this.state = createGame(this.seed)
    this.vis = createVisibility(this.state.ruin.width, this.state.ruin.height)
    this.state.status = 'playing'
    this.hud.setPhase('playing')
    this.hud.showSettings(false)
    this.settingsOpen = false
  }

  private toTitle(): void {
    this.state = createGame(this.seed)
    this.vis = createVisibility(this.state.ruin.width, this.state.ruin.height)
    this.state.status = 'title'
    this.hud.setPhase('title')
    this.hud.showSettings(false)
    this.settingsOpen = false
  }

  private input(): { dx: number; dy: number } {
    let dx = 0, dy = 0
    if (this.keys.has('arrowleft') || this.keys.has('a')) dx -= 1
    if (this.keys.has('arrowright') || this.keys.has('d')) dx += 1
    if (this.keys.has('arrowup') || this.keys.has('w')) dy -= 1
    if (this.keys.has('arrowdown') || this.keys.has('s')) dy += 1
    return { dx, dy }
  }

  step(dt: number, dx: number, dy: number): void {
    if (this.state.status !== 'playing') return
    movePlayer(this.state, dx, dy, dt)
    const events = updateRun(this.state, dt)
    for (const ev of events) this.sfx.playEvent(ev)
    updateVisibility(this.vis, this.state.player, this.state.fuel, this.state.stats.timeAlive)
    decayMemory(this.vis, dt)
    if (this.state.fuel <= 0 && this.state.status === 'playing') {
      this.state.status = 'over'
      this.hud.showSummary(this.state)
      this.hud.setPhase('over')
    }
  }

  start(): void {
    const loop = (t: number) => {
      const dt = Math.min(0.05, this.last ? (t - this.last) / 1000 : 0.016)
      this.last = t
      const { dx, dy } = this.input()
      this.step(dt, dx, dy)
      if (this.settings.particles) this.renderer.spawnEmbers(this.state, dt)
      this.renderer.render(this.state, this.vis)
      this.hud.update(this.state)
      this.raf = requestAnimationFrame(loop)
    }
    this.raf = requestAnimationFrame(loop)
  }

  stop(): void { cancelAnimationFrame(this.raf) }
}
