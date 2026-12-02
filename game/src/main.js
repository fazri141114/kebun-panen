// main.js — boots Kebun Panen: canvas, game loop, mouse + keyboard wiring,
// rain forecast for the first day, and the ?shot= staging hook for screenshots.

import { CANVAS_H, CANVAS_W } from './config.js';
import { newGame } from './state.js';
import { render } from './render.js';
import { handleClick, handleKey } from './input.js';
import { applyShot } from './shots.js';
import { setMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = newGame();
state.forecastRain = Math.random() < 0.25;
const shot = applyShot(state);

const mouse = { x: -100, y: -100, inside: false };

function toCanvas(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

canvas.addEventListener('mousemove', (e) => {
  const p = toCanvas(e);
  mouse.x = p.x;
  mouse.y = p.y;
  mouse.inside = true;
});
canvas.addEventListener('mouseleave', () => { mouse.inside = false; });
canvas.addEventListener('click', (e) => {
  const p = toCanvas(e);
  handleClick(state, p.x, p.y);
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') e.preventDefault();
  const result = handleKey(state, e.key);
  if (result === 'restart') {
    state = newGame();
    if (shot) applyShot(state);
  }
});

// Floaters age and fade; just-watered droplets settle after a while.
function tick(dt) {
  state.messageAge += dt;
  for (const f of state.floaters) f.life -= dt / 1400;
  state.floaters = state.floaters.filter((f) => f.life > 0);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  tick(dt);
  render(ctx, state, mouse, now);
  requestAnimationFrame(frame);
}

setMuted(false);
requestAnimationFrame(frame);
