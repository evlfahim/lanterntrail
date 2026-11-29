# LanternTrail

> Guide a flickering lantern through procedurally generated ruins where light, memory, and risk—not passive income—drive every run.

Task: LanternTrail: browser atmospheric exploration game where you guide a lantern through procedurally generated ruins; better than generic idle games by making light/visibility the mechanic #game #web _(idea from Jarvis)_

## Why it is better than what exists
- Generic idle games: progress comes from exploration decisions, not timer ticks
- Plain procedural-dungeon demos: visibility is the core mechanic, not a cosmetic fog effect
- Single-file web toys: core logic is separated and reusable as a plugin
- Paid-service demos: runs fully locally with no accounts or network

## Features
- Seeded procedural ruins with rooms, corridors, pillars, shrines, and hazards
- Dynamic lantern radius with flicker, fuel/warmth, and darkness falloff
- Explored-memory map that fades but never fully forgets
- Light-driven gameplay: reveal shrines, avoid gloom, choose safe paths
- Run stats: distance, shrines lit, lanterns saved, time in darkness
- Save/load and deterministic replay from seed
- Canvas renderer with vignette, particles, and atmospheric palette
- Keyboard/touch controls with pause, settings, and run summary
- WebAudio blips behind a toggle, no assets required
- Pure TypeScript core with UI adapter for plugin reuse

## Stack
TypeScript + Vite + Vitest, plain Canvas 2D, no paid services; core in src/core, UI in src/ui

## Becoming a plugin
Keep src/core pure and dependency-free (seeded RNG, generator, visibility, movement, events, save/load). Export it as an ESM module/npm package; the browser app is one adapter, and other hosts can import the same core with their own renderer/input.

## Steps
- [x] 1. Scaffold Vite+TypeScript app and add Vitest: npm create vite@latest . -- --template vanilla-ts && npm i -D vitest && npm pkg set scripts.test='vitest run'
- [x] 2. Create src/core and src/ui split; move state, RNG, generator, visibility, movement, events, and save/load into src/core
- [x] 3. Implement seeded RNG and ruin generator; verify determinism with a unit test
- [x] 4. Implement lantern visibility model: radius, flicker, falloff, explored memory; verify with tests
- [x] 5. Implement lantern movement, collision, and hazards; verify with tests
- [x] 6. Implement shrines/events and run scoring; verify with tests
- [ ] 7. Implement save/load and deterministic replay from seed; verify with tests
- [ ] 8. Build Canvas renderer with light mask, vignette, particles, and ruin layers
- [ ] 9. Add HUD/menus: title, pause, settings, run summary
- [ ] 10. Add optional WebAudio feedback behind a toggle
- [ ] 11. Run full test suite and fix failures: npm test
- [ ] 12. Write README with how to run locally and how to package/import the core as a plugin
