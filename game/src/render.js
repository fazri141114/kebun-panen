// render.js — draws the whole garden on one canvas: sky and season calendar,
// tool and seed sidebar, harvest basket, the beds with crops at every stage,
// the gardener holding the watering can, rain and floating coin text.

import {
  CANVAS_H, CANVAS_W, CROP_ORDER, CROPS, GOAL_COINS, GRID_COLS, GRID_ROWS,
  GRID_X, GRID_Y, PLOT_GAP_X, PLOT_GAP_Y, PLOT_H, PLOT_W, SEASON_LENGTH,
  SEASONS, TOOL_ORDER, TOOLS, TOTAL_DAYS,
} from './config.js';
import { dayInSeason, harvestCount, seasonOf, sellPriceOf } from './state.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'bold'} ${size}px Georgia, serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function plotRect(col, row) {
  return {
    x: GRID_X + col * (PLOT_W + PLOT_GAP_X),
    y: GRID_Y + row * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotAtPoint(mx, my) {
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const r = plotRect(col, row);
      if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) return { col, row, index: row * GRID_COLS + col, rect: r };
    }
  }
  return null;
}

// ---- plants: one recognisable shape per crop at each growth stage ----

function drawPlant(ctx, crop, stage, cx, baseY, t) {
  const sway = Math.sin(t / 500 + cx) * 2;
  ctx.save();
  ctx.translate(cx + sway, baseY);
  if (stage === 0) {
    ctx.fillStyle = '#3d2c1c';
    for (const dx of [-14, 0, 14]) { ctx.beginPath(); ctx.arc(dx, -4, 4, 0, Math.PI * 2); ctx.fill(); }
  } else if (stage === 1) {
    ctx.strokeStyle = '#4e9b3a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(3, -14, 0, -22); ctx.stroke();
    ctx.fillStyle = '#6fbf4a';
    ctx.beginPath(); ctx.ellipse(-9, -18, 10, 5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, -20, 10, 5, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 2) {
    ctx.strokeStyle = '#4e9b3a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -30); ctx.stroke();
    ctx.fillStyle = '#5cb85c';
    for (const [dx, dy, rot] of [[-14, -22, -0.6], [14, -24, 0.6], [0, -32, 0]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, 13, 6, rot, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 3) {
    ctx.fillStyle = '#4e9b3a';
    for (const [dx, dy, r] of [[-16, -14, 14], [16, -14, 14], [0, -26, 17], [-8, -30, 12], [8, -30, 12]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.color;
    for (const [dx, dy] of [[-12, -26], [10, -30], [0, -16]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 4, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // Ripe: the crop itself, big and unmistakable.
    if (crop.id === 'lettuce') {
      ctx.fillStyle = '#8ed081';
      for (const [dx, dy, r] of [[-16, -12, 15], [16, -12, 15], [0, -24, 18]]) {
        ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#c9f2bd';
      ctx.beginPath(); ctx.arc(0, -18, 10, 0, Math.PI * 2); ctx.fill();
    } else if (crop.id === 'pumpkin') {
      ctx.fillStyle = '#ff8c1a';
      ctx.beginPath(); ctx.ellipse(0, -18, 26, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d96f00'; ctx.lineWidth = 2;
      for (const dx of [-10, 0, 10]) { ctx.beginPath(); ctx.moveTo(dx, -36); ctx.quadraticCurveTo(dx + 3, -18, dx, 0); ctx.stroke(); }
      ctx.strokeStyle = '#4e9b3a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, -36); ctx.quadraticCurveTo(4, -46, 12, -44); ctx.stroke();
    } else {
      ctx.fillStyle = '#4e9b3a';
      for (const [dx, dy, r] of [[-16, -14, 14], [16, -14, 14], [0, -26, 17]]) {
        ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = crop.fruit;
      const spots = crop.id === 'tomato'
        ? [[-14, -18], [12, -22], [0, -10], [16, -8]]
        : [[-14, -18], [12, -22], [0, -10], [16, -8], [-4, -30]];
      for (const [dx, dy] of spots) { ctx.beginPath(); ctx.arc(dx, dy, 6.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#fff';
      for (const [dx, dy] of spots) { ctx.beginPath(); ctx.arc(dx - 2, dy - 2, 2, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  ctx.restore();
}

function drawWeed(ctx, cx, baseY, t) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.strokeStyle = '#2f7a2a'; ctx.lineWidth = 3;
  for (const dx of [-16, -6, 4, 14]) {
    ctx.beginPath(); ctx.moveTo(dx, 0);
    ctx.quadraticCurveTo(dx + Math.sin(t / 300 + dx) * 3, -18, dx + 6, -30 - (dx % 7));
    ctx.stroke();
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt || 0);
  ctx.fillStyle = '#3f7fbf';
  rr(ctx, -26, -14, 44, 26, 8); ctx.fill();
  ctx.fillStyle = '#356ea8';
  ctx.fillRect(-26, -14, 10, 26);
  ctx.strokeStyle = '#356ea8'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(18, -6); ctx.lineTo(38, -22); ctx.stroke();
  ctx.fillStyle = '#9ec7e8';
  ctx.beginPath(); ctx.arc(40, -24, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2c5f8f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-6, -16, 14, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

// ---- the frame ----

export function render(ctx, state, mouse, t) {
  const season = seasonOf(state.day);
  // Sky + grass.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 64, CANVAS_W, CANVAS_H - 64);
  if (season.id === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.fillRect(0, 64, CANVAS_W, CANVAS_H - 64);
  }
  // Fence along the top of the garden.
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(GRID_X - 8, 76, GRID_COLS * (PLOT_W + PLOT_GAP_X) + 8, 6);

  drawTopBar(ctx, state, season);
  drawSidebar(ctx, state, mouse);
  drawGarden(ctx, state, mouse, t);
  drawBottomBar(ctx, state, mouse);
  drawFloaters(ctx, state);
  drawRain(ctx, state, t);
  drawCursorTool(ctx, state, mouse);
}

function drawTopBar(ctx, state, season) {
  ctx.fillStyle = '#2f5233';
  ctx.fillRect(0, 0, CANVAS_W, 64);
  ctx.fillStyle = '#f7e9c8';
  text(ctx, '🌻 KEBUN PANEN', 20, 32, 26, '#f7e9c8', 'left');
  text(ctx, 'Tanam • Siram • Panen', 20, 52, 12, '#bcd6a8', 'left');

  // Season calendar: four season chips + day dots inside the current season.
  const calX = 400;
  SEASONS.forEach((s, i) => {
    const x = calX + i * 118;
    const cur = s.id === season.id;
    ctx.fillStyle = cur ? '#f7e9c8' : 'rgba(247,233,200,.18)';
    rr(ctx, x, 10, 108, 44, 9); ctx.fill();
    text(ctx, s.short, x + 54, 26, 15, cur ? '#2f5233' : '#e8dcc0', 'center');
    text(ctx, cur ? `Hari ${dayInSeason(state.day)}/${SEASON_LENGTH}` : s.name, x + 54, 43, 10, cur ? '#5a6b45' : '#cbbd97', 'center');
  });
  // Day dots for the current season.
  for (let d = 0; d < SEASON_LENGTH; d++) {
    const x = calX + (season.id === 'spring' ? 0 : season.id === 'summer' ? 118 : season.id === 'autumn' ? 236 : 354) + 14 + d * 9;
    ctx.fillStyle = d < dayInSeason(state.day) ? '#f2a007' : 'rgba(47,82,51,.25)';
    ctx.beginPath(); ctx.arc(x, 58, 3.5, 0, Math.PI * 2); ctx.fill();
  }

  // Coins, day and goal on the right.
  text(ctx, `🪙 ${state.coins} koin`, 968, 24, 20, '#ffd94d', 'left');
  text(ctx, `Hari ${state.day}/${TOTAL_DAYS}`, 968, 48, 14, '#e8dcc0', 'left');
  text(ctx, `Target: ${GOAL_COINS} koin`, 1240, 24, 13, '#bcd6a8', 'right');
  text(ctx, `Pendapatan: ${state.earned}`, 1240, 44, 13, '#bcd6a8', 'right');
  // Goal progress bar.
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  rr(ctx, 1130, 56, 110, 6, 3); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  rr(ctx, 1130, 56, Math.min(110, (110 * state.earned) / GOAL_COINS), 6, 3); ctx.fill();
}

function drawSidebar(ctx, state, mouse) {
  ctx.fillStyle = 'rgba(47,82,51,.92)';
  rr(ctx, 12, 76, 204, 560, 12); ctx.fill();

  text(ctx, 'ALAT  (1–4)', 24, 100, 14, '#f7e9c8', 'left');
  TOOL_ORDER.forEach((id, i) => {
    const tool = TOOLS[id];
    const y = 112 + i * 46;
    const sel = state.tool === id;
    ctx.fillStyle = sel ? '#ffd94d' : 'rgba(255,255,255,.12)';
    rr(ctx, 22, y, 184, 40, 8); ctx.fill();
    text(ctx, `${tool.icon} ${tool.name}`, 34, y + 21, 16, sel ? '#2f5233' : '#f7e9c8', 'left');
    text(ctx, tool.key, 194, y + 21, 13, sel ? '#2f5233' : '#bcd6a8', 'right');
  });

  text(ctx, 'BENIH  (Z X C V)', 24, 312, 14, '#f7e9c8', 'left');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const y = 324 + i * 52;
    const sel = state.seed === id;
    ctx.fillStyle = sel ? 'rgba(255,217,77,.25)' : 'rgba(255,255,255,.07)';
    rr(ctx, 22, y, 184, 46, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2; rr(ctx, 22, y, 184, 46, 8); ctx.stroke(); }
    text(ctx, `${crop.emoji} ${crop.name}`, 32, y + 15, 15, '#f7e9c8', 'left');
    text(ctx, `x${state.seeds[id]}  •  ${crop.seedPrice} koin`, 32, y + 34, 12, '#cfe3b8', 'left');
    text(ctx, 'BELI +', 196, y + 24, 12, '#ffd94d', 'right');
  });

  // Harvest basket.
  text(ctx, '🧺 PANEN', 24, 552, 14, '#f7e9c8', 'left');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const x = 30 + i * 48;
    text(ctx, crop.emoji, x + 12, 580, 20, '#fff', 'center');
    text(ctx, `${state.harvest[id]}`, x + 12, 602, 13, '#f7e9c8', 'center');
    const price = sellPriceOf(id, state.day);
    text(ctx, `${price}k`, x + 12, 618, 10, seasonOf(state.day).id === crop.season ? '#ffd94d' : '#bcd6a8', 'center');
  });
  text(ctx, seasonOf(state.day).id === 'spring' ? '★ Stroberi & Selada 2x harga!' : seasonOf(state.day).id === 'summer' ? '★ Tomat 2x harga!' : seasonOf(state.day).id === 'autumn' ? '★ Labu 2x harga!' : '★ Musim dingin: tomat mogok.', 24, 628, 11, '#ffd94d', 'left');
}

function drawGarden(ctx, state, mouse, t) {
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const index = row * GRID_COLS + col;
      const plot = state.plots[index];
      const r = plotRect(col, row);
      const hover = mouse && mouse.x >= r.x && mouse.x <= r.x + r.w && mouse.y >= r.y && mouse.y <= r.y + r.h;
      // Soil: darker and glossy when watered.
      ctx.fillStyle = plot.watered || state.raining ? '#4a2f1c' : '#6b4a2f';
      rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.fill();
      ctx.fillStyle = plot.watered || state.raining ? '#5a3d24' : '#7d5a3a';
      rr(ctx, r.x + 6, r.y + 6, r.w - 12, r.h - 12, 9); ctx.fill();
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2;
      for (const fy of [r.y + 34, r.y + 66, r.y + 98]) {
        ctx.beginPath(); ctx.moveTo(r.x + 10, fy); ctx.lineTo(r.x + r.w - 10, fy); ctx.stroke();
      }
      if (hover) {
        ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
        rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.stroke();
      }
      const cx = r.x + r.w / 2;
      const baseY = r.y + r.h - 16;
      if (plot.crop) {
        drawPlant(ctx, CROPS[plot.crop], plot.stage, cx, baseY, t);
        if (plot.stage >= CROPS[plot.crop].days) {
          // Ripe: sparkle + SIAP badge.
          const pulse = 0.6 + 0.4 * Math.sin(t / 250);
          ctx.fillStyle = `rgba(255,217,77,${pulse})`;
          ctx.beginPath(); ctx.arc(r.x + r.w - 18, r.y + 16, 12, 0, Math.PI * 2); ctx.fill();
          text(ctx, '✓', r.x + r.w - 18, r.y + 17, 14, '#2f5233', 'center');
          text(ctx, 'SIAP!', cx, r.y + 16, 12, '#ffd94d', 'center');
        } else if (!canGrow(plot.crop, state.day)) {
          text(ctx, '❄ beku', cx, r.y + 16, 11, '#cfe4f2', 'center');
        }
      }
      if (plot.weed) drawWeed(ctx, cx - 30, baseY, t);
      if (plot.watered || state.raining) {
        ctx.fillStyle = 'rgba(120,180,255,.85)';
        for (const [dx, dy] of [[-40, 10], [40, 22], [0, 6]]) {
          ctx.beginPath(); ctx.ellipse(cx + dx, r.y + r.h - dy, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (plot.justWatered > 0) {
        ctx.fillStyle = 'rgba(140,200,255,.9)';
        for (let i = 0; i < 5; i++) {
          const dx = -30 + i * 15 + Math.sin(t / 120 + i) * 3;
          const dy = 20 + ((t / 8 + i * 17) % 60);
          ctx.beginPath(); ctx.ellipse(cx + dx, r.y + 10 + dy, 3, 6, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  }

  // The gardener, standing in the strip below the beds with the watering can in hand.
  const gx = GRID_X + 8;
  const gy = GRID_Y + GRID_ROWS * (PLOT_H + PLOT_GAP_Y) + 2;
  ctx.fillStyle = '#3f7fbf';
  ctx.beginPath(); ctx.arc(gx + 14, gy + 7, 10, 0, Math.PI * 2); ctx.fill(); // hat
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(gx + 14, gy + 19, 9, 0, Math.PI * 2); ctx.fill(); // face
  ctx.fillStyle = '#e86a92';
  rr(ctx, gx + 4, gy + 29, 20, 18, 5); ctx.fill(); // apron
  drawWateringCan(ctx, gx + 40, gy + 34, 0.7, state.tool === 'water' ? -0.5 : 0);
  text(ctx, state.tool === 'water' ? '💧 Siram!' : '👩‍🌾 Tukang kebun', gx + 70, gy + 36, 13, '#fff', 'left');
}

function drawBottomBar(ctx, state, mouse) {
  ctx.fillStyle = '#2f5233';
  ctx.fillRect(0, 648, CANVAS_W, 72);
  // Message line.
  text(ctx, state.message, 24, 668, 15, '#f7e9c8', 'left');
  const sub = state.over
    ? 'Tekan R untuk mulai musim baru.'
    : state.raining
      ? '🌧️ Hujan hari ini — semua petak tersiram sendiri.'
      : state.forecastRain
        ? '⛅ Besok mungkin hujan. Tetap siram hari ini.'
        : '☀️ Cerah. Jangan lupa menyiram tanaman yang haus.';
  text(ctx, sub, 24, 694, 12, '#bcd6a8', 'left');

  // End Day button.
  ctx.fillStyle = '#f2a007';
  rr(ctx, 880, 660, 170, 46, 10); ctx.fill();
  text(ctx, '🌙 Akhiri Hari', 965, 684, 17, '#2f5233', 'center');
  // Sell All button.
  ctx.fillStyle = harvestCount(state) > 0 ? '#7dc383' : 'rgba(255,255,255,.2)';
  rr(ctx, 1064, 660, 150, 46, 10); ctx.fill();
  text(ctx, `💰 Jual (${harvestCount(state)})`, 1139, 684, 16, harvestCount(state) > 0 ? '#1d3a1f' : '#ddd', 'center');
  // Game-over overlay.
  if (state.over) {
    ctx.fillStyle = 'rgba(20,40,20,.72)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#f7e9c8';
    text(ctx, state.won ? '🎉 PANEN RAYA!' : '🌱 MUSIM SELESAI', CANVAS_W / 2, 300, 44, '#f7e9c8', 'center');
    text(ctx, `Pendapatan musim ini: ${state.earned} koin  •  Total panen: ${state.harvestedTotal} buah`, CANVAS_W / 2, 360, 20, '#ffd94d', 'center');
    text(ctx, 'Tekan R untuk bermain lagi', CANVAS_W / 2, 400, 16, '#bcd6a8', 'center');
  }
}

function drawFloaters(ctx, state) {
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, f.life);
    text(ctx, f.text, f.x, f.y - (1 - f.life) * 40, 18, f.color, 'center');
    ctx.globalAlpha = 1;
  }
}

function drawRain(ctx, state, t) {
  if (!state.raining) return;
  ctx.strokeStyle = 'rgba(160,200,255,.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = (i * 97 + t / 12) % CANVAS_W;
    const y = (i * 61 + t / 6) % CANVAS_H;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 12); ctx.stroke();
  }
}

function drawCursorTool(ctx, state, mouse) {
  if (!mouse || !mouse.inside) return;
  const inGarden = mouse.y >= GRID_Y && mouse.y < 648 && mouse.x >= GRID_X;
  if (!inGarden) return;
  if (state.tool === 'water') drawWateringCan(ctx, mouse.x + 18, mouse.y - 6, 0.9, -0.4);
  else if (state.tool === 'plant') { ctx.font = '28px serif'; ctx.fillText('🌱', mouse.x + 14, mouse.y - 4); }
  else if (state.tool === 'harvest') { ctx.font = '28px serif'; ctx.fillText('🧺', mouse.x + 14, mouse.y - 4); }
  else { ctx.font = '28px serif'; ctx.fillText('🌿', mouse.x + 14, mouse.y - 4); }
}
