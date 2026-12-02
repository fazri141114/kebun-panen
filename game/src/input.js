// input.js — mouse and keyboard: pick a tool, pick a seed, buy seeds, click a
// plot to use the tool, end the day, sell the harvest, restart the season.

import { CROP_ORDER, CROPS, TOOL_ORDER } from './config.js';
import { buySeed, endDay, harvestAt, plantAt, sellAll, waterAt, weedAt, addFloater, say } from './world.js';
import { playCoin, playDay, playError, playHarvest, playPlant, playWater, setMuted } from './audio.js';
import { plotAtPoint } from './render.js';

function toolRowAt(y) {
  if (y < 112 || y >= 112 + TOOL_ORDER.length * 46) return -1;
  return Math.floor((y - 112) / 46);
}

function seedRowAt(y) {
  if (y < 324 || y >= 324 + CROP_ORDER.length * 52) return -1;
  return Math.floor((y - 324) / 52);
}

export function handleClick(state, x, y) {
  // Sidebar: tools.
  if (x >= 22 && x <= 206) {
    const toolRow = toolRowAt(y);
    if (toolRow >= 0) {
      state.tool = TOOL_ORDER[toolRow];
      say(state, `Alat: ${state.tool === 'plant' ? 'Cangkul — klik petak kosong untuk menanam' : state.tool === 'water' ? 'Ember siram — klik tanaman yang haus' : state.tool === 'harvest' ? 'Keranjang — klik tanaman matang untuk panen' : 'Cabut gulma — klik gulma di petak'}.`);
      return;
    }
    const seedRow = seedRowAt(y);
    if (seedRow >= 0) {
      const cropId = CROP_ORDER[seedRow];
      if (x >= 150) {
        if (buySeed(state, cropId)) playCoin(); else playError();
      } else {
        state.seed = cropId;
        state.tool = 'plant';
        say(state, `Benih ${CROPS[cropId].name} dipilih — ${CROPS[cropId].blurb}`);
      }
      return;
    }
  }
  // Bottom bar buttons.
  if (y >= 660 && y <= 706) {
    if (x >= 880 && x <= 1050) { endDay(state); playDay(); return; }
    if (x >= 1064 && x <= 1214) { if (sellAll(state) > 0) playCoin(); return; }
  }
  // Garden plots.
  const hit = plotAtPoint(x, y);
  if (!hit) return;
  const plot = state.plots[hit.index];
  const cx = hit.rect.x + hit.rect.w / 2;
  const cy = hit.rect.y + 30;
  if (state.tool === 'plant') {
    if (plantAt(state, hit.index)) playPlant(); else playError();
  } else if (state.tool === 'water') {
    if (waterAt(state, hit.index)) { playWater(); addFloater(state, cx, cy, '💧', '#9ec7e8'); }
    else playError();
  } else if (state.tool === 'harvest') {
    const got = harvestAt(state, hit.index);
    if (got) { playHarvest(); addFloater(state, cx, cy, `+1 ${CROPS[got].emoji}`, '#ffd94d'); }
    else playError();
  } else if (state.tool === 'weed') {
    if (weedAt(state, hit.index)) playPlant(); else playError();
  }
  if (plot) plot.justWatered = plot.watered ? 1 : plot.justWatered;
}

export function handleKey(state, key) {
  const k = key.toLowerCase();
  if (k === '1') state.tool = 'plant';
  else if (k === '2') state.tool = 'water';
  else if (k === '3') state.tool = 'harvest';
  else if (k === '4') state.tool = 'weed';
  else if (k === 'z') { state.seed = 'lettuce'; state.tool = 'plant'; }
  else if (k === 'x') { state.seed = 'strawberry'; state.tool = 'plant'; }
  else if (k === 'c') { state.seed = 'tomato'; state.tool = 'plant'; }
  else if (k === 'v') { state.seed = 'pumpkin'; state.tool = 'plant'; }
  else if (k === ' ') { endDay(state); playDay(); }
  else if (k === 's') { if (sellAll(state) > 0) playCoin(); }
  else if (k === 'm') { setMuted(!state.muted); state.muted = !state.muted; say(state, state.muted ? 'Suara dimatikan.' : 'Suara dinyalakan.'); }
  else if (k === 'r' && state.over) { return 'restart'; }
  return null;
}
