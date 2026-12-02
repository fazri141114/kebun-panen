// state.js — the whole game state: day, season, coins, seeds, harvest and plots.
// A plot is one garden bed: what grows in it, how far along it is, whether it
// was watered today, and whether a weed is choking it.

import { CROPS, CROP_ORDER, GRID_COLS, GRID_ROWS, SEASON_LENGTH, SEASONS, START_COINS, START_SEEDS } from './config.js';

export function newGame() {
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) {
    plots.push({ crop: null, stage: 0, watered: false, weed: false, justWatered: 0 });
  }
  return {
    day: 1,
    coins: START_COINS,
    earned: 0,
    harvestedTotal: 0,
    seeds: { ...START_SEEDS },
    harvest: { lettuce: 0, strawberry: 0, tomato: 0, pumpkin: 0 },
    plots,
    tool: 'plant',
    seed: 'lettuce',
    raining: false,
    forecastRain: false,
    message: 'Selamat datang di Kebun Panen! Pilih benih, tanam di petak kosong.',
    messageAge: 0,
    over: false,
    won: false,
    floaters: [],
    waterFx: [],
    muted: false,
  };
}

/** Which season a day number falls in (days 1..40). */
export function seasonOf(day) {
  return SEASONS[Math.min(3, Math.floor((day - 1) / SEASON_LENGTH))];
}

/** Day number inside the current season, 1-based. */
export function dayInSeason(day) {
  return ((day - 1) % SEASON_LENGTH) + 1;
}

/** A crop's growth stages: 0 seed, 1 sprout, 2 growing, 3 almost ripe, 4 ready. */
export function maxStage(cropId) {
  return CROPS[cropId].days;
}

/** Sell price of one harvested crop, doubled in its favourite season. */
export function sellPriceOf(cropId, day) {
  const crop = CROPS[cropId];
  return seasonOf(day).id === crop.season ? crop.sellPrice * 2 : crop.sellPrice;
}

/** Whether a crop can grow at all on this day (tomatoes freeze in winter). */
export function canGrow(cropId, day) {
  const crop = CROPS[cropId];
  return crop.winterOk || seasonOf(day).id !== 'winter';
}

export function seedCount(state) {
  return CROP_ORDER.reduce((n, id) => n + state.seeds[id], 0);
}

export function harvestCount(state) {
  return CROP_ORDER.reduce((n, id) => n + state.harvest[id], 0);
}
