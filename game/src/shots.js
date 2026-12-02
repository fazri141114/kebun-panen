// shots.js — screenshot staging: ?shot=cover|plant|harvest|season presets a whole
// garden state so each screenshot shows a different, complete moment of play.
// The game itself never reads these except through the URL parameter.

import { CROPS, CROP_ORDER } from './config.js';
import { seasonOf } from './state.js';

function setPlot(state, index, cropId, stage, watered, weed) {
  const plot = state.plots[index];
  plot.crop = cropId;
  plot.stage = stage;
  plot.watered = !!watered;
  plot.weed = !!weed;
  plot.justWatered = watered ? 1 : 0;
}

function clearGarden(state) {
  for (const plot of state.plots) {
    plot.crop = null; plot.stage = 0; plot.watered = false; plot.weed = false; plot.justWatered = 0;
  }
}

const PRESETS = {
  // Cover: mid-summer, every growth stage visible, watering can in hand.
  cover(state) {
    state.day = 14;
    state.coins = 148;
    state.earned = 210;
    state.seeds = { lettuce: 3, strawberry: 2, tomato: 4, pumpkin: 1 };
    state.harvest = { lettuce: 2, strawberry: 1, tomato: 3, pumpkin: 0 };
    state.tool = 'water';
    state.seed = 'tomato';
    clearGarden(state);
    const stages = [0, 1, 2, 3, 4, 2, 4, 1, 3, 0, 4, 2, 1, 4, 3, 2, 0, 3, 4, 1, 2, 4, 0, 3];
    const crops = ['lettuce', 'strawberry', 'tomato', 'pumpkin'];
    for (let i = 0; i < 24; i++) {
      const crop = crops[i % 4];
      setPlot(state, i, crop, Math.min(stages[i], CROPS[crop].days), i % 3 === 0, i === 10);
    }
    state.message = 'Musim panas! Tomat tumbuh dua kali lipat — siram yang masih haus.';
  },
  // Early spring: fresh beds, seeds and sprouts, seed shop full.
  plant(state) {
    state.day = 2;
    state.coins = 52;
    state.earned = 0;
    state.seeds = { lettuce: 6, strawberry: 4, tomato: 3, pumpkin: 2 };
    state.harvest = { lettuce: 0, strawberry: 0, tomato: 0, pumpkin: 0 };
    state.tool = 'plant';
    state.seed = 'lettuce';
    clearGarden(state);
    setPlot(state, 0, 'lettuce', 1, true, false);
    setPlot(state, 1, 'lettuce', 0, true, false);
    setPlot(state, 2, 'strawberry', 1, false, false);
    setPlot(state, 6, 'lettuce', 1, true, false);
    setPlot(state, 7, 'tomato', 0, false, false);
    setPlot(state, 8, 'strawberry', 0, true, false);
    setPlot(state, 13, 'lettuce', 1, false, true);
    state.message = 'Hari ke-2 musim semi — tanam selada dan stroberi selagi murah.';
  },
  // Autumn harvest: ripe pumpkins and tomatoes everywhere, basket full.
  harvest(state) {
    state.day = 26;
    state.coins = 320;
    state.earned = 430;
    state.seeds = { lettuce: 1, strawberry: 0, tomato: 2, pumpkin: 3 };
    state.harvest = { lettuce: 4, strawberry: 5, tomato: 6, pumpkin: 2 };
    state.tool = 'harvest';
    state.seed = 'pumpkin';
    clearGarden(state);
    const ripe = [4, 4, 4, 3, 4, 2, 4, 4, 3, 4, 2, 4, 4, 3, 4, 4, 1, 4, 4, 3, 4, 2, 4, 4];
    const crops = ['pumpkin', 'tomato', 'pumpkin', 'lettuce'];
    for (let i = 0; i < 24; i++) {
      const crop = crops[i % 4];
      setPlot(state, i, crop, Math.min(ripe[i], CROPS[crop].days), false, i === 17);
    }
    state.message = 'Panen raya musim gugur! Labu 2x harga — jual semuanya sekarang.';
  },
  // Winter: snow-tinted garden, calendar on the last season, hardy crops only.
  season(state) {
    state.day = 33;
    state.coins = 410;
    state.earned = 486;
    state.seeds = { lettuce: 2, strawberry: 1, tomato: 0, pumpkin: 1 };
    state.harvest = { lettuce: 3, strawberry: 2, tomato: 0, pumpkin: 4 };
    state.tool = 'water';
    state.seed = 'lettuce';
    state.raining = false;
    clearGarden(state);
    setPlot(state, 0, 'lettuce', 2, true, false);
    setPlot(state, 1, 'pumpkin', 4, false, false);
    setPlot(state, 2, 'lettuce', 1, true, false);
    setPlot(state, 3, 'strawberry', 3, false, false);
    setPlot(state, 6, 'tomato', 2, false, false); // frozen: shows the winter rule
    setPlot(state, 7, 'pumpkin', 3, true, false);
    setPlot(state, 8, 'lettuce', 2, false, true);
    setPlot(state, 12, 'strawberry', 2, true, false);
    setPlot(state, 13, 'pumpkin', 2, false, false);
    setPlot(state, 14, 'lettuce', 2, true, false);
    state.message = 'Musim dingin, hari ke-3: tomat beku, tapi labu dan selada tetap tumbuh.';
  },
};

/** Apply a ?shot= preset to a fresh state. Returns the preset name or null. */
export function applyShot(state) {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot');
  if (!name || !PRESETS[name]) return null;
  PRESETS[name](state);
  return name;
}

export function shotNames() {
  return Object.keys(PRESETS);
}
