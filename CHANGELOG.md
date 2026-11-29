# Changelog

All notable changes to this project are documented here. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.1.0] - 2026-11-30

First playable release.

### Added
- Seeded procedural ruins: rooms, corridors, pillars, shrines, and hazards (gloom/spikes), generated deterministically from a seed
- Dynamic lantern: radius scales with fuel, flicker, darkness falloff, and explored-memory map that fades but never fully forgets
- Light-driven gameplay: reveal shrines, avoid hazards, choose safe paths
- Run stats: distance, shrines lit, lanterns saved, time in darkness, time alive
- Save/load (`saveGame`/`loadGame`) and deterministic replay from seed (`replay`)
- Canvas renderer: light mask, vignette, particles, atmospheric palette — no assets required
- HUD and menus: title, pause, settings (sound + particles toggles, persisted), run summary
- Optional WebAudio blips behind a toggle (synthesized, no assets)
- Keyboard/touch controls with pause, settings, and run summary
- Pure TypeScript core (`src/core`) with a browser UI adapter (`src/ui`); core exported as an ESM module for plugin reuse
- Vitest suite (42 tests) covering RNG, generator, visibility, movement, scoring, save/load, replay, and audio event mapping
