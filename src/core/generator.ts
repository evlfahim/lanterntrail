import { createRNG, range, int, pick } from './rng.ts'
import type { Ruin, Room, Corridor, Pillar, Shrine, Hazard } from './types.ts'

export function generateRuin(seed: string | number, width = 64, height = 64): Ruin {
  const rng = createRNG(seed)
  const rooms: Room[] = []
  const corridors: Corridor[] = []
  const pillars: Pillar[] = []
  const shrines: Shrine[] = []
  const hazards: Hazard[] = []

  const roomCount = int(rng, 5, 8)
  for (let i = 0; i < roomCount; i++) {
    const w = int(rng, 6, 12)
    const h = int(rng, 6, 12)
    const x = int(rng, 2, width - w - 2)
    const y = int(rng, 2, height - h - 2)
    rooms.push({ id: i, x, y, w, h })
  }
  // corridors connecting consecutive rooms (L-shaped)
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
  // pillars inside rooms
  for (const r of rooms) {
    const n = int(rng, 1, 3)
    for (let i = 0; i < n; i++) {
      pillars.push({ x: range(rng, r.x + 1.5, r.x + r.w - 1.5), y: range(rng, r.y + 1.5, r.y + r.h - 1.5), r: 0.5 })
    }
  }
  // shrines in rooms (one per room, not in first)
  for (let i = 1; i < rooms.length; i++) {
    const r = rooms[i]
    shrines.push({ id: i, x: range(rng, r.x + 1, r.x + r.w - 1), y: range(rng, r.y + 1, r.y + r.h - 1), lit: false })
  }
  // hazards scattered in corridors/rooms
  const hazardCount = int(rng, 4, 8)
  for (let i = 0; i < hazardCount; i++) {
    const r = pick(rng, rooms)
    hazards.push({ id: i, x: range(rng, r.x, r.x + r.w), y: range(rng, r.y, r.y + r.h), r: 0.7, kind: rng() < 0.6 ? 'gloom' : 'spike' })
  }
  return { seed, width, height, rooms, corridors, pillars, shrines, hazards }
}

export function isWalkable(ruin: Ruin, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= ruin.width || y >= ruin.height) return false
  for (const r of ruin.rooms) if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return true
  for (const c of ruin.corridors) if (x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h) return true
  return false
}
