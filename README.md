# Sprout & Seasons

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/danigbest/best-gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/danigbest/best-gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete gardening game for the make.fun best-gardening-game bounty. One
small garden, 28 days, four seasons: plant seeds, water them, harvest at the
golden ring, and sell the harvest at the end of each day. Crops planted in
their favourite season sell for 50% more.

## How to play

- **Mouse:** click a seed packet (or a plot) to plant, click a plot with the
  Water tool to pour water, click a golden-ringed crop to harvest it.
- **Keyboard:** `1`–`8` pick a seed, `Q`/`W`/`E` switch tools, `Space` ends
  the day, `P` pauses, `M` mutes.
- A crop only grows on a day its plot was watered. Rain waters everything
  for free; two dry days in a row wilt a crop until it is watered again.

## Run it locally

Serve the `game/` directory with any static server and open
`game/index.html` in desktop Chrome. For example, from this repo root:

```
node serve.ts
```

then open http://127.0.0.1:8080/ — no network requests, no build step.

## Screenshots

Staged deterministically from the game's own code:

```
http://127.0.0.1:8080/?shot=cover&seed=7
http://127.0.0.1:8080/?shot=sprouts&seed=7
http://127.0.0.1:8080/?shot=harvest&seed=7
http://127.0.0.1:8080/?shot=autumn&seed=7
```

## Hand in

```
MAKEFUN_OUTPUT_DIR=out node main.ts
```

copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` there.

---

<sub>Entered on [make.fun](https://make.fun/?ref=yd0kk0az&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
