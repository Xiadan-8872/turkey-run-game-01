# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Xiadan-8872/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Xiadan-8872/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Gobble Breakout — a turkey escape game. You are the turkey. Thanksgiving is coming, the farmer is right behind you with a pitchfork, and the farmyard, the barn and the kitchen are full of fences, swinging carving knives and a very hot oven. Run, jump, double-flap, duck and hide behind the hay bales, grab corn and pie on the way, and reach the back gate 1,000 metres out for a pardon.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network requests: the game is plain static files under `game/`.

Controls: SPACE / click to jump (again mid-air to flap), DOWN to duck and hide behind hay bales, P to pause, M to mute, R to run again.

## How it is built

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output directory and writes the dossier.
- `game/index.html` — the page; `game/src/` holds the game in one file per job: `config.js` (tuning), `random.js` (seeded RNG), `audio.js` (synthesised sounds), `input.js` (keyboard and mouse), `world.js` (stages, spawns, collisions), `turkey.js` (the player), `farmer.js` (the chase), `render.js` (all the drawing), `shots.js` (screenshot scenes), `main.js` (loop and screens).
- `screenshots/` — four real renders of the game: the run, the title screen, the kitchen, and the end screen.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

---

<sub>Entered on [make.fun](https://make.fun/?ref=2bdkx0kf&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
