# LanternTrail

Guide a flickering lantern through procedurally generated ruins — light, memory, and risk, not passive income, drive every run.

![LanternTrail desktop](docs/screenshots/desktop.png)

![LanternTrail mobile](docs/screenshots/mobile.png)

## Why it's different

| | Generic idle games | Plain procedural-dungeon demos | Single-file web toys | Paid-service demos | **LanternTrail** |
|---|---|---|---|---|---|
| Progress comes from | Timer ticks | Exploration | Exploration | Whatever the demo shows | **Exploration decisions** |
| Visibility | Cosmetic | Cosmetic fog | Cosmetic | Cosmetic | **Core mechanic** |
| Core logic | Buried in UI | Buried in UI | One file | Opaque | **Pure, reusable TypeScript module** |
| Runs locally | Often online | Usually | Yes | Often needs an account | **Fully local, no accounts or network** |

## Features

- Seeded procedural ruins — rooms, corridors, pillars, shrines, and hazards, generated deterministically from a seed
- Dynamic lantern — radius scales with fuel, flickers, and falls off into darkness; explored cells are remembered but fade
- Light-driven gameplay — reveal shrines, avoid gloom and spikes, choose safe paths
- Run stats — distance, shrines lit, lanterns saved, time in darkness, time alive
- Save/load and deterministic replay from seed
- Canvas renderer — light mask, vignette, particles, atmospheric palette (no assets)
- Keyboard/touch controls with pause, settings, and run summary
- Optional WebAudio blips behind a toggle (synthesized, no assets)
- Pure TypeScript core with a UI adapter for plugin reuse

## Install and run

```bash
npm install
npm run dev      # start the dev server (Vite)
```

Open the printed local URL in a browser.

Controls: **WASD / arrow keys** to move, **Esc / P** to pause, **Enter** to begin. Touch controls are supported on mobile.

Other scripts:

```bash
npm test         # run the Vitest suite
npm run build    # typecheck + production build into dist/
npm run preview  # preview the production build
```

## Tests

`npm test` runs the Vitest suite (42 tests) covering RNG determinism, the ruin generator, visibility/memory, movement/collision/hazards, scoring, save/load, deterministic replay, and audio event mapping.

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

Other hosts can import the same core with their own renderer and input — the browser app in `src/ui/` is just one adapter.

### Packaging

```bash
npm pack          # builds a tarball containing src/core + README
```

The package ships TypeScript sources (`src/core/*.ts`) with `exports`/`types` pointing at `src/core/index.ts`. Consumers can import it directly with a bundler or a TS-aware runtime (e.g. `tsx`, `vite-node`, or `tsc`). To consume it in a plain Node project, install the tarball and import the core; a build step that compiles `src/core` to `.js` + `.d.ts` can be added by the consumer (or by extending this package with a `build` script).

## License

No license file is included yet; all rights reserved by the project owner.
