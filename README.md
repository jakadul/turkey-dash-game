# Turkey Dash

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/jakadul/turkey-dash-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/jakadul/turkey-dash-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Turkey Dash — an original turkey escape game. The turkey flees the farmyard as a pitchfork-wielding farmer chases it, dodging glowing ovens and flying carving knives across three stages (Farmyard → Barn Row → Kitchen) while grabbing corn for score and breathing room. Score, distance and lives HUD; title, in-play and caught/escaped screens with restart; WebAudio sound and a chase loop. All art drawn on canvas, no network, no build step — plain static files under `game/`.

## Run it

```sh
node serve.ts
# open http://localhost:8080 — SPACE or ↑ jumps, click taps too
```

Hand it in (writes dossier.json to $MAKEFUN_OUTPUT_DIR):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>