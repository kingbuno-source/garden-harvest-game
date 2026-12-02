// Garden Harvest — main.js
// The game loop: boot the state, wire input, tick the canvas, run the
// autoplay demo and the screenshot scenes. One clear job: run the game.

import { newGameState } from './state.js';
import { render } from './render.js';
import { handleClick, handleKey } from './input.js';
import { playSound, ensureAudio } from './audio.js';
import { mulberry32 } from './random.js';
import { applyScene } from './scenes.js';
import { endDay, plantSeed, waterBed, harvestBed } from './crops.js';
import { CROPS, CROP_KEYS } from './config.js';

const params = new URLSearchParams(window.location.search);
const seed = parseInt(params.get('seed') || '20261202', 10);
const rng = mulberry32(seed);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = newGameState(seed);
state.showTitle = true;
const mouse = { x: 640, y: 360 };

// Screenshot scenes: ?scene=cover|shop|harvest|season sets up a real state.
const sceneName = params.get('scene');
if (sceneName) applyScene(state, sceneName);

// Autoplay demo (?autoplay=1): the game plays itself so a headless run can
// prove planting, watering and harvesting work with no console errors.
let autoplay = params.get('autoplay') === '1';
let autoStep = 0;
let autoDismiss = 0;

function autoplayTick() {
  if (!autoplay || state.gameOver) return;
  if (state.daySummary) {
    // Dismiss the day summary by itself so the demo keeps playing.
    autoDismiss += 1;
    if (autoDismiss > 90) {
      state.daySummary = null;
      autoDismiss = 0;
    }
    return;
  }
  autoStep += 1;
  if (autoStep % 30 !== 0) return;
  const empty = state.beds.filter(b => !b.crop);
  const ripe = state.beds.filter(b => b.ripe);
  const thirsty = state.beds.filter(b => b.crop && b.moisture < 45);
  if (ripe.length > 0) {
    const bed = ripe[0];
    harvestBed(state, bed, 300, 200);
    playSound('coin');
  } else if (thirsty.length > 0 && state.water >= 25) {
    waterBed(state, thirsty[0]);
    playSound('water');
  } else if (empty.length > 0) {
    const crop = CROP_KEYS[autoStep % CROP_KEYS.length];
    if ((state.seeds[crop] || 0) <= 0) state.seeds[crop] = 2;
    plantSeed(state, empty[0], crop);
    playSound('plant');
  } else if (autoStep % 300 === 0) {
    endDay(state, rng);
    playSound('day');
  }
}

canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
  mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
});

canvas.addEventListener('click', (e) => {
  ensureAudio();
  const r = canvas.getBoundingClientRect();
  const px = (e.clientX - r.left) * (canvas.width / r.width);
  const py = (e.clientY - r.top) * (canvas.height / r.height);
  handleClick(state, rng, px, py, playSound);
});

window.addEventListener('keydown', (e) => {
  ensureAudio();
  const action = handleKey(state, rng, e.key, playSound);
  if (action === 'restart') {
    const fresh = newGameState(seed);
    Object.assign(state, fresh);
    state.showTitle = false;
  }
  if (e.key === ' ') e.preventDefault();
});

// Expose the live state for the playtest driver and the debug console.
window.__garden = { state, rng };

function loop() {
  for (const f of state.floaters) {
    f.y -= 0.6;
    f.life -= 1;
  }
  state.floaters = state.floaters.filter(f => f.life > 0);
  if (state.messageTimer > 0) state.messageTimer -= 1;
  autoplayTick();
  render(ctx, state, mouse);
  requestAnimationFrame(loop);
}

loop();
