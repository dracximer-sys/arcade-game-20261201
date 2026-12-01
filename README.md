# NEON VOID — Arcade Space Shooter

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/dracximer-sys/arcade-game-20261201/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/dracximer-sys/arcade-game-20261201/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![license MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![offline](https://img.shields.io/badge/offline-static%20files-blue)](game/index.html)

A complete, original neon arcade space shooter in a desktop browser —
no network, no build step, every pixel drawn in code, every sound
synthesized with WebAudio. Fly the last interceptor through endless
waves of the Void swarm: chain kills to raise your combo multiplier,
grab power-ups, and take down the Void Cruiser boss that arrives
every 5th wave. How high can your score go?

## How to play

Serve it locally and open it in a desktop browser:

```sh
node serve.ts   # then open http://localhost:8080
```

| Key | Action |
| --- | --- |
| **WASD / Arrow keys** | Fly (mouse click-hold also fires) |
| **Space / Z** | Fire |
| **Enter** | Start · **R** — restart · **P** — pause · **M** — sound on/off |

- **Waves**: drones drift down in sine patterns, weavers zigzag and
  shoot, tanks soak damage and fire aimed shots. Clear a wave for a
  bonus; every 5th wave brings the **Void Cruiser** boss with a
  5-way bullet fan and a big HP bar.
- **Combo**: kills within 3 seconds of each other build the combo —
  every 4th kill raises the score multiplier, up to **x8**. Getting
  hit resets it.
- **Power-ups** (22% drop chance per kill): **SPREAD** (up to 3-way
  fire), **RAPID** (10 s fast fire), **SHIELD** (8 s bullet-proof),
  **1UP** (extra life, max 5), **★ +500** points.
- **Lives**: 3 to start. A hit costs one life, resets your weapon
  to level 1, and grants 2 seconds of invulnerability.

## How it works

`game/src/` is one job per file: `config.js` (tuning, enemy table,
wave composition, scripted shot states), `rng.js` (seeded mulberry32),
`game.js` (the engine: movement, waves, enemies, bullets, power-ups,
combo, boss — pure logic, no DOM), `render.js` (canvas art: neon
starfield, ships, particles), `audio.js` (WebAudio synth),
`hud.js` (score / lives / wave / combo, boss bar, menu and game-over
screens), `main.js` (fixed-step 60 Hz loop, input, `?shot=` demo
modes, `?bench=1` throughput probe).

Determinism: the loop is fixed-step, the RNG is seeded (default seed
7), and nothing in the simulation reads the clock, `Math.random`, or
the network — so the same seed always plays the same game. Verified
with the headless smoke test (see BUILD-LOG.md): a scripted
playthrough shoots, kills, takes a hit, collects a power-up and
reaches the boss, and two identical runs produce identical output
bytes.

## Screenshots

See [SHOTS.md](SHOTS.md). Four real renders of the game running in
headless Chrome at 1280×720, each from a seeded `?shot=` URL.
