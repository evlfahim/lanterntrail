# LanternTrail

Guide a flickering lantern through procedurally generated ruins. Light, memory, and risk — not passive income — drive every run.

## Quick start

```bash
npm install
npm run dev      # start the dev server (Vite)
npm test         # run the Vitest suite
npm run build    # typecheck + production build into dist/
npm run preview  # preview the production build
```

Open the printed local URL in a browser. Controls: **WASD / arrow keys** to move, **Esc / P** to pause, **Enter** to begin.

## How it works

- **Seeded procedural ruins** — rooms, corridors, pillars, shrines, and hazards generated deterministically from a seed.
- **Dynamic lantern** — radius scales with fuel, flickers, and falls off into darkness; explored cells are remembered but fade.
- **Light-driven gameplay** — reveal shrines, avoid gloom/spikes, choose safe paths.
- **Run stats** — distance, shrines lit, lanterns saved, time in darkness, time alive.
- **Save/load & deterministic replay** — save/load via `saveGame`/`loadGame`; replay a run from its seed with `replay(seed, inputs)`.
- **Canvas renderer** — light mask, vignette, particles, atmospheric palette. No assets required.
- **WebAudio feedback** — synthesized blips behind a toggle.

## Project layout

```
src/core/   Pure, dependency-free TypeScript game logic (RNG, generator, visibility,
            movement, events, scoring, save/load, replay, state)
src/ui/     Browser adapter: Canvas renderer, HUD/menus, audio, app wiring
```

## Using the core as a plugin

The core is a pure ESM module with no DOM or browser dependencies. It is exported from the package root (`lanterntrail` / `lanterntrail/core`).

```ts
import { createGame, movePlayer, updateRun, replay, saveGame, loadGame } from 'lanterntrail'

const state = createGame('my-seed')
movePlayer(state, 1, 0, 1 / 60)
updateRun(state, 1 / 60)
const saved = saveGame(state)
const restored = loadGame(saved)
const replayed = replay('my-seed', [{ dx: 1, dy: 0, dt: 1 / 60 }])
```

### Packaging

```bash
npm pack          # builds a tarball containing src/core + README
```

The package ships TypeScript sources (`src/core/*.ts`) with `exports`/`types` pointing at `src/core/index.ts`. Consumers can import it directly with a bundler or a TS-aware runtime (e.g. `tsx`, `vite-node`, or `tsc`). To consume it in a plain Node project, install the tarball and import the core; a build step that compiles `src/core` to `.js` + `.d.ts` can be added by the consumer (or by extending this package with a `build` script).

Other hosts can import the same core with their own renderer and input — the browser app in `src/ui/` is just one adapter.

## Testing

`npm test` runs the Vitest suite (42 tests) covering RNG determinism, generator, visibility, movement, scoring, save/load, replay, and audio event mapping.
