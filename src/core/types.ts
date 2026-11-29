export interface Vec { x: number; y: number }
export interface Room { id: number; x: number; y: number; w: number; h: number }
export interface Corridor { x: number; y: number; w: number; h: number }
export interface Pillar { x: number; y: number; r: number }
export interface Shrine { id: number; x: number; y: number; lit: boolean }
export interface Hazard { id: number; x: number; y: number; r: number; kind: 'gloom' | 'spike' }
export interface Ruin {
  seed: string | number
  width: number
  height: number
  rooms: Room[]
  corridors: Corridor[]
  pillars: Pillar[]
  shrines: Shrine[]
  hazards: Hazard[]
}
export interface RunStats {
  distance: number
  shrinesLit: number
  lanternsSaved: number
  timeInDarkness: number
  timeAlive: number
}
export interface GameState {
  seed: string | number
  ruin: Ruin
  player: Vec
  fuel: number
  warmth: number
  stats: RunStats
  events: string[]
  status: 'title' | 'playing' | 'paused' | 'over'
}
