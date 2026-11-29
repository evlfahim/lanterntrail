import { createGame, tick, movePlayer, updateVisibility, createVisibility, applyHazards, checkShrines, decayMemory } from '../core/index.ts'
import type { GameState } from '../core/index.ts'

export class App {
  state: GameState
  private vis = createVisibility(64, 64)
  constructor(seed: string | number = 'lanterntrail') {
    this.state = createGame(seed)
    this.vis = createVisibility(this.state.ruin.width, this.state.ruin.height)
  }
  step(dt: number, dx: number, dy: number): void {
    if (this.state.status !== 'playing') return
    movePlayer(this.state, dx, dy, dt)
    applyHazards(this.state, dt)
    checkShrines(this.state)
    tick(this.state, dt)
    updateVisibility(this.vis, this.state.player, this.state.fuel, this.state.stats.timeAlive)
    decayMemory(this.vis, dt)
  }
}
