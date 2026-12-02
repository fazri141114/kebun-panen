# 🌻 Kebun Panen — Make the best gardening game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/fazri141114/kebun-panen/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/fazri141114/kebun-panen/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

**Kebun Panen** is an original 2D gardening game that runs in a desktop browser
from static files — no network, no build step. Open `game/index.html` and play.

## How to play

You run a 40-day garden across four seasons. Plant seeds in the beds, water
them so they grow, pull the weeds that choke them, harvest when ripe, and sell
the harvest to buy more seeds.

- **4 crops on different schedules** — Selada (2 days), Stroberi (3), Tomat (4),
  Labu (6). Each has a favourite season that doubles its sell price and growth.
- **Water and soil carry between days** — a watered bed grows overnight; rain
  waters everything for free; a dry bed stalls.
- **Real seasonal choices** — tomatoes freeze in winter, pumpkins pay double
  in autumn, strawberries rule spring. Plant now or wait for the season?
- **Tools** — Cangkul (plant), Ember Siram (water), Keranjang (harvest),
  Cabut Gulma (weed). Keys `1–4`, seeds `Z X C V`, `Space` ends the day,
  `S` sells the whole harvest, `M` mutes.
- **Goal** — earn 500 coins in 40 days.

## Screenshots

1. `1-cover.jpg` — midsummer garden, every growth stage, watering can in hand
2. `2-plant.jpg` — spring planting, seed shop stocked
3. `3-harvest.jpg` — autumn harvest, basket full, pumpkins at double price
4. `4-season.jpg` — winter garden, season calendar, frozen tomato rule

## Layout

- `game/` — the playable game (static files): `index.html` + `src/` modules
  (`config`, `state`, `world`, `render`, `input`, `audio`, `shots`)
- `screenshots/` — 4 real renders of the game's own code
- `main.ts` — copies `game/` + `screenshots/` to `/output`, writes the dossier
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Run it

```sh
# play in a browser (any static server)
npx serve game
# or: python3 -m http.server --directory game

# build the dossier locally
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
