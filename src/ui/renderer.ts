import type { GameState, Visibility } from '../core/index.ts'
import { lightAt } from '../core/index.ts'

export interface Particle { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; size: number; hue: number }

const CELL = 26

export class Renderer {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private particles: Particle[] = []

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D not supported')
    this.ctx = ctx
  }

  resize(): void {
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight
    if (this.canvas.width !== Math.floor(w * dpr) || this.canvas.height !== Math.floor(h * dpr)) {
      this.canvas.width = Math.floor(w * dpr)
      this.canvas.height = Math.floor(h * dpr)
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  spawnEmbers(state: GameState, dt: number): void {
    if (Math.random() < dt * 12) {
      this.particles.push({
        x: state.player.x + (Math.random() - 0.5) * 0.4,
        y: state.player.y - 0.2,
        vx: (Math.random() - 0.5) * 0.6,
        vy: -0.8 - Math.random() * 0.8,
        life: 0, maxLife: 0.9 + Math.random() * 0.7,
        size: 0.06 + Math.random() * 0.08,
        hue: 38 + Math.random() * 14,
      })
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]
      p.life += dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      if (p.life >= p.maxLife) this.particles.splice(i, 1)
    }
    if (this.particles.length > 120) this.particles.splice(0, this.particles.length - 120)
  }

  render(state: GameState, vis: Visibility): void {
    this.resize()
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight
    const ctx = this.ctx
    const ruin = state.ruin

    // Camera: center on player, clamped to ruin bounds.
    const camX = Math.max(0, Math.min(ruin.width * CELL - w, state.player.x * CELL - w / 2))
    const camY = Math.max(0, Math.min(ruin.height * CELL - h, state.player.y * CELL - h / 2))

    // Background
    ctx.fillStyle = '#0b0a12'
    ctx.fillRect(0, 0, w, h)

    ctx.save()
    ctx.translate(-camX, -camY)

    // Floor: walkable cells
    for (let y = 0; y < ruin.height; y++) {
      for (let x = 0; x < ruin.width; x++) {
        const walk = this.isWalkableCell(ruin, x, y)
        if (!walk) continue
        const mem = vis.explored[y * ruin.width + x]
        const light = lightAt(vis, state.player, x + 0.5, y + 0.5)
        const base = 0.06 + mem * 0.10 + light * 0.30
        ctx.fillStyle = `rgb(${Math.floor(26 + base * 90)},${Math.floor(22 + base * 70)},${Math.floor(34 + base * 60)})`
        ctx.fillRect(x * CELL, y * CELL, CELL, CELL)
      }
    }

    // Corridors edge glow
    ctx.strokeStyle = 'rgba(255, 190, 90, 0.05)'
    ctx.lineWidth = 1
    for (const c of ruin.corridors) {
      ctx.strokeRect(c.x * CELL + 0.5, c.y * CELL + 0.5, c.w * CELL - 1, c.h * CELL - 1)
    }

    // Hazards
    for (const hz of ruin.hazards) {
      const px = hz.x * CELL, py = hz.y * CELL
      const light = lightAt(vis, state.player, hz.x, hz.y)
      const a = Math.min(1, 0.25 + light)
      if (hz.kind === 'gloom') {
        const g = ctx.createRadialGradient(px, py, 0, px, py, hz.r * CELL)
        g.addColorStop(0, `rgba(40, 30, 70, ${0.85 * a})`)
        g.addColorStop(1, 'rgba(40, 30, 70, 0)')
        ctx.fillStyle = g
        ctx.beginPath(); ctx.arc(px, py, hz.r * CELL, 0, Math.PI * 2); ctx.fill()
      } else {
        ctx.fillStyle = `rgba(200, 90, 70, ${0.8 * a})`
        ctx.beginPath()
        ctx.moveTo(px, py - hz.r * CELL * 0.7)
        ctx.lineTo(px + hz.r * CELL * 0.6, py + hz.r * CELL * 0.5)
        ctx.lineTo(px - hz.r * CELL * 0.6, py + hz.r * CELL * 0.5)
        ctx.closePath(); ctx.fill()
      }
    }

    // Pillars
    for (const p of ruin.pillars) {
      const px = p.x * CELL, py = p.y * CELL
      const light = lightAt(vis, state.player, p.x, p.y)
      const a = Math.min(1, 0.3 + light)
      ctx.fillStyle = `rgba(70, 62, 88, ${a})`
      ctx.beginPath(); ctx.arc(px, py, p.r * CELL, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = `rgba(120, 108, 140, ${a * 0.6})`
      ctx.beginPath(); ctx.arc(px - p.r * CELL * 0.25, py - p.r * CELL * 0.25, p.r * CELL * 0.45, 0, Math.PI * 2); ctx.fill()
    }

    // Shrines
    for (const s of ruin.shrines) {
      const px = s.x * CELL, py = s.y * CELL
      const light = lightAt(vis, state.player, s.x, s.y)
      const a = Math.min(1, 0.35 + light)
      ctx.fillStyle = `rgba(90, 78, 60, ${a})`
      ctx.fillRect(px - 0.35 * CELL, py - 0.35 * CELL, 0.7 * CELL, 0.7 * CELL)
      if (s.lit) {
        const g = ctx.createRadialGradient(px, py, 0, px, py, 1.6 * CELL)
        g.addColorStop(0, 'rgba(255, 210, 120, 0.9)')
        g.addColorStop(1, 'rgba(255, 210, 120, 0)')
        ctx.fillStyle = g
        ctx.beginPath(); ctx.arc(px, py, 1.6 * CELL, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = '#ffd98a'
        ctx.beginPath(); ctx.arc(px, py, 0.18 * CELL, 0, Math.PI * 2); ctx.fill()
      } else {
        ctx.fillStyle = `rgba(150, 140, 120, ${a * 0.7})`
        ctx.beginPath(); ctx.arc(px, py, 0.14 * CELL, 0, Math.PI * 2); ctx.fill()
      }
    }

    // Particles (embers)
    for (const p of this.particles) {
      const t = 1 - p.life / p.maxLife
      ctx.fillStyle = `hsla(${p.hue}, 90%, 65%, ${t * 0.8})`
      ctx.beginPath(); ctx.arc(p.x * CELL, p.y * CELL, p.size * CELL * t + 0.5, 0, Math.PI * 2); ctx.fill()
    }

    // Player lantern
    const px = state.player.x * CELL, py = state.player.y * CELL
    const flicker = vis.flicker
    const glowR = (vis.radius * 0.55 + flicker * 0.3) * CELL
    const glow = ctx.createRadialGradient(px, py, 0, px, py, glowR)
    glow.addColorStop(0, 'rgba(255, 220, 140, 0.95)')
    glow.addColorStop(0.4, 'rgba(255, 180, 90, 0.45)')
    glow.addColorStop(1, 'rgba(255, 160, 60, 0)')
    ctx.fillStyle = glow
    ctx.beginPath(); ctx.arc(px, py, glowR, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#ffe9b0'
    ctx.beginPath(); ctx.arc(px, py, 0.22 * CELL, 0, Math.PI * 2); ctx.fill()

    ctx.restore()

    // Light mask: darken everything outside lantern radius
    const screenPx = state.player.x * CELL - camX, screenPy = state.player.y * CELL - camY
    const maskR = vis.radius * CELL
    const mask = ctx.createRadialGradient(screenPx, screenPy, maskR * 0.25, screenPx, screenPy, maskR)
    mask.addColorStop(0, 'rgba(5, 4, 10, 0)')
    mask.addColorStop(0.75, 'rgba(5, 4, 10, 0.35)')
    mask.addColorStop(1, 'rgba(5, 4, 10, 0.92)')
    ctx.fillStyle = mask
    ctx.fillRect(0, 0, w, h)

    // Vignette
    const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75)
    vg.addColorStop(0, 'rgba(0,0,0,0)')
    vg.addColorStop(1, 'rgba(0,0,0,0.55)')
    ctx.fillStyle = vg
    ctx.fillRect(0, 0, w, h)
  }

  private isWalkableCell(ruin: GameState['ruin'], x: number, y: number): boolean {
    for (const r of ruin.rooms) if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return true
    for (const c of ruin.corridors) if (x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h) return true
    return false
  }
}
