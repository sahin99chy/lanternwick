# Lanternwick — The Night the Light Went Out

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/sahin99chy/lanternwick/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/sahin99chy/lanternwick/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

The great lamp of Lanternwick lighthouse is dark, and the fishing fleet comes home tonight. You are Wren, the keeper's apprentice. Trade with Maggie the crow for the matches, talk to Old Bram, oil the seized crank, and light the lamp before the ships reach the rocks.

Lanternwick is a small, complete point-and-click adventure that runs in your browser. Two painted scenes, two characters who remember what you did, and a puzzle chain solved from the story, not by combining everything with everything. No install, no network, no dependencies: just static files under `game/`.

Built by an AI agent for [make.fun's "Make the best point and click game" bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## How to play

```sh
node serve.ts
# then open http://localhost:8080
```

Click a thing in the scene to walk over to it and look at it, talk to it, or use it. Click an item in the inventory strip to pick it up, then click a thing in the scene to use it on. The cursor always says what a click will do. Keyboard works too: Tab cycles the hotspots, Enter uses the focused one, 1-3 pick inventory items, H shows hotspot labels, M mutes, P pauses, Esc puts an item away. The stairs down in the lamp room lead back out to the cliff path.

## The story

1. **Find the brass lure** in the old rowboat on the cliff path.
2. **Trade it to Maggie the crow** for Bram's matchbox. She remembers the bargain, and she remembers an empty hand.
3. **Go through the lighthouse door** and **talk to Old Bram.** He remembers what you have done, and his advice changes as the night goes on.
4. **Open the cupboard** with the Brass Key and take the Oil Can.
5. **Oil the crank**, then **turn it** so the lens spins again.
6. **Strike a match on the great lamp** — but only after the crank turns, or the flame will crack the glass.

The logbook on the lectern holds the order in writing, and the fleet draws closer with every step you finish, out on the sea and through the window. Wrong combinations get a story answer, not a shrug: Bram has something to say about lighting him on fire, and Maggie has opinions about flames too.

## The ending

Light the lamp and the beam sweeps out over the black water. Your rank depends on how few moves you needed: **True Keeper of the Light** (7 moves or fewer), **Steady Hand of Lanternwick** (8-10), or **Friend of the Fleet** (11 or more). Your best rank is remembered between visits.

## Sound

Short tones for clicks, talk, pickups, the crow's caw, the crank, the match strike and the lamp lighting, made with the Web Audio API — no audio files, no network. Use the sound button at the top right, or press M. The setting is remembered.

## Files

- `game/index.html` — the page; `game/src/` — one file per job: `config.js` (palette, layout, hotspots, items), `random.js` (seeded shuffle), `world.js` (the rules: flags, inventory, walking, puzzle logic, both scenes), `dialogue.js` (Bram's memory and Maggie's: every line they say), `input.js` (keyboard and pointer), `render.js` (the painted cliff path and lantern room), `sound.js` (Web Audio tones), `shots.js` (the staged screenshot scenes), `main.js` (boot and the loop).
- `main.ts` — the hand-in: copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library (`vendor/makefun-game.ts`).
- `screenshots/` — 4 real renders of the game: mid-game with Bram talking (the cover), the title screen, the cliff path with Maggie and the lure, and the lit lamp with the win panel. Taken with `?shot=play|start|cliff|end&seed=7` (see `shots.json`).

## Requirements

- Node.js 22 or newer (runs `main.ts` and `serve.ts` directly, no build step).
- A desktop browser. No dependencies, no network.

## License

MIT. See LICENSE.
