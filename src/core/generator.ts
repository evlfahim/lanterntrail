import { createRNG, range, int, pick } from './rng.ts'
import type { Ruin, Room, Corridor, Pillar, Shrine, Hazard } from './types.ts'

function roomsOverlap(a: Room, b: Room, pad: number): boolean {
  return a.x - pad < b.x + b.w && a.x + a.w + pad > b.x && a.y - pad < b.y + b.h && a.y + a.h + pad > b.y
}

export function generateRuin(seed: string | number, width = 64, height = 64): Ruin {
  const rng = createRNG(seed)
  const rooms: Room[] = []
  const corridors: Corridor[] = []
  const pillars: Pillar[] = []
  const shrines: Shrine[] = []
  const hazards: Hazard[] = []

  // Place non-overlapping rooms (with padding), retrying a bounded number of times.
  const roomCount = int(rng, 5, 8)
  let attempts = 0
  while (rooms.length < roomCount && attempts < 200) {
    attempts++
    const w = int(rng, 6, 12)
    const h = int(rng, 6, 12)
    const x = int(rng, 2, width - w - 2)
    const y = int(rng, 2, height - h - 2)
    const candidate: Room = { id: rooms.length, x, y, w, h }
    if (rooms.every(r => !roomsOverlap(r, candidate, 2))) rooms.push(candidate)
  }

  // L-shaped corridors connecting consecutive room centers.
  for (let i = 0; i < rooms.length - 1; i++) {
    const a = rooms[i], b = rooms[i + 1]
    const ax = a.x + Math.floor(a.w / 2), ay = a.y + Math.floor(a.h / 2)
    const bx = b.x + Math.floor(b.w / 2), by = b.y + Math.floor(b.h / 2)
    const horiz = Math.abs(bx - ax) > Math.abs(by - ay)
    if (horiz) {
      corridors.push({ x: Math.min(ax, bx), y: ay, w: Math.abs(bx - ax) + 1, h: 1 })
      corridors.push({ x: bx, y: Math.min(ay, by), w: 1, h: Math.abs(by - ay) + 1 })
    } else {
      corridors.push({ x: ax, y: Math.min(ay, by), w: 1, h: Math.abs(by - ay) + 1 })
      corridors.push({ x: Math.min(ax, bx), y: by, w: Math.abs(bx - ax) + 1, h: 1 })
    }
  }

  // Pillars inside rooms, kept clear of shrine/hazard spots.
  for (const r of rooms) {
    const n = int(rng, 1, 3)
    for (let i = 0; i < n; i++) {
      pillars.push({ x: range(rng, r.x + 1.5, r.x + r.w - 1.5), y: range(rng, r.y + 1.5, r.y + r.h - 1.5), r: 0.5 })
    }
  }

  // Shrines in rooms (one per room after the first), clear of pillars.
  for (let i = 1; i < rooms.length; i++) {
    const r = rooms[i]
    let sx = r.x + r.w / 2, sy = r.y + r.h / 2, tries = 0
    do {
      sx = range(rng, r.x + 1, r.x + r.w - 1)
      sy = range(rng, r.y + 1, r.y + r.h - 1)
      tries++
    } while (tries < 20 && pillars.some(p => Math.hypot(p.x - sx, p.y - sy) < 1.5))
    shrines.push({ id: i, x: sx, y: sy, lit: false })
  }

  // Hazards scattered in rooms, clear of shrines and pillars.
  const hazardCount = int(rng, 4, 8)
  for (let i = 0; i < hazardCount; i++) {
    const r = pick(rng, rooms)
    let hx = r.x + r.w / 2, hy = r.y + r.h / 2, tries = 0
    do {
      hx = range(rng, r.x + 0.5, r.x + r.w - 0.5)
      hy = range(rng, r.y + 0.5, r.y + r.h - 0.5)
      tries++
    } while (tries < 20 && (
      shrines.some(s => Math.hypot(s.x - hx, s.y - hy) < 1.5) ||
      pillars.some(p => Math.hypot(p.x - hx, p.y - hy) < 1.2)
    ))
    hazards.push({ id: i, x: hx, y: hy, r: 0.7, kind: rng() < 0.6 ? 'gloom' : 'spike' })
  }

  return { seed, width, height, rooms, corridors, pillars, shrines, hazards }
}

export function isWalkable(ruin: Ruin, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= ruin.width || y >= ruin.height) return false
  for (const r of ruin.rooms) if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return true
  for (const c of ruin.corridors) if (x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h) return true
  return false
}

// Connectivity check: every room reachable from room 0 via walkable cells.
export function isConnected(ruin: Ruin): boolean {
  const start = ruin.rooms[0]
  if (!start) return false
  const sx = Math.floor(start.x + start.w / 2), sy = Math.floor(start.y + start.h / 2)
  const seen = new Set<number>()
  const stack: Array<[number, number]> = [[sx, sy]]
  while (stack.length) {
    const [x, y] = stack.pop()!
    const key = y * ruin.width + x
    if (seen.has(key)) continue
    if (!isWalkable(ruin, x, y)) continue
    seen.add(key)
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx, ny = y + dy
      if (!seen.has(ny * ruin.width + nx) && isWalkable(ruin, nx, ny)) stack.push([nx, ny])
    }
  }
  for (const r of ruin.rooms) {
    const cx = Math.floor(r.x + r.w / 2), cy = Math.floor(r.y + r.h / 2)
    if (!seen.has(cy * ruin.width + cx)) return false
  }
  return true
}
