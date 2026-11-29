import { createGame, tick, movePlayer, updateVisibility, createVisibility, applyHazards, checkShrines, decayMemory } from '../core/index.ts'
import type { GameState, Visibility } from '../core/index.ts'
import { Renderer } from './renderer.ts'

export class App {
  state: GameState
  vis: Visibility
  renderer: Renderer
  private keys = new Set<string>()
  private raf = 0
  private last = 0

  constructor(canvas: HTMLCanvasElement, seed: string | number = 'lanterntrail') {
    this.state = createGame(seed)
    this.vis = createVisibility(this.state.ruin.width, this.state.ruin.height)
    this.renderer = new Renderer(canvas)
    window.addEventListener('keydown', e => this.keys.add(e.key.toLowerCase()))
    window.addEventListener('keyup', e => this.keys.delete(e.key.toLowerCase()))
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
    applyHazards(this.state, dt)
    checkShrines(this.state)
    tick(this.state, dt)
    updateVisibility(this.vis, this.state.player, this.state.fuel, this.state.stats.timeAlive)
    decayMemory(this.vis, dt)
    if (this.state.fuel <= 0) this.state.status = 'over'
  }

  start(): void {
    const loop = (t: number) => {
      const dt = Math.min(0.05, this.last ? (t - this.last) / 1000 : 0.016)
      this.last = t
      const { dx, dy } = this.input()
      this.step(dt, dx, dy)
      this.renderer.spawnEmbers(this.state, dt)
      this.renderer.render(this.state, this.vis)
      this.raf = requestAnimationFrame(loop)
    }
    this.raf = requestAnimationFrame(loop)
  }

  stop(): void { cancelAnimationFrame(this.raf) }
}
