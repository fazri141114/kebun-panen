// audio.js — tiny synthesized sounds, no audio files: a blip for planting,
// a splash for watering, a pop for harvest and a coin chime for selling.

let audioCtx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function audioContext() {
  if (audioCtx) return audioCtx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AC();
  } catch {
    audioCtx = null;
  }
  return audioCtx;
}

function tone(freq, dur, type, vol, when) {
  if (muted) return;
  const ac = audioContext();
  if (!ac) return;
  const t0 = ac.currentTime + (when || 0);
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(vol || 0.12, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function playPlant() { tone(420, 0.12, 'triangle', 0.14); tone(640, 0.1, 'triangle', 0.1, 0.06); }
export function playWater() {
  tone(900, 0.08, 'sine', 0.08);
  tone(700, 0.08, 'sine', 0.08, 0.07);
  tone(520, 0.1, 'sine', 0.08, 0.14);
}
export function playHarvest() { tone(520, 0.1, 'triangle', 0.14); tone(780, 0.14, 'triangle', 0.14, 0.08); }
export function playCoin() { tone(1180, 0.09, 'square', 0.06); tone(1560, 0.16, 'square', 0.06, 0.08); }
export function playError() { tone(180, 0.16, 'sawtooth', 0.07); }
export function playDay() { tone(392, 0.12, 'sine', 0.1); tone(523, 0.12, 'sine', 0.1, 0.1); tone(659, 0.2, 'sine', 0.1, 0.2); }
