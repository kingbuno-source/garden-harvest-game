// Garden Harvest — input.js
// Mouse and keyboard: pick tools and seeds, click beds, the shop, the well
// and End Day. One clear job: turn player actions into game calls.

import { CROPS, CROP_KEYS, TOOLS } from './config.js';
import { plantSeed, waterBed, harvestBed, clearPest, pullWeed, buySeed, refillCan, endDay } from './crops.js';

// Hit zones, shared with the playtest driver: [x, y, w, h] per bed.
export function bedRect(i) {
  const col = i % 4, row = Math.floor(i / 4);
  return { x: 208 + col * 200, y: 72 + row * 158, w: 190, h: 148 };
}

export function seedCardRect(i) {
  return { x: 218 + i * 130, y: 664, w: 122, h: 44 };
}

export function inRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function bedAt(px, py) {
  for (let i = 0; i < 12; i++) {
    if (inRect(px, py, bedRect(i))) return i;
  }
  return -1;
}

export function seedCardAt(px, py) {
  for (let i = 0; i < CROP_KEYS.length; i++) {
    if (inRect(px, py, seedCardRect(i))) return CROP_KEYS[i];
  }
  return null;
}

export function handleClick(state, rng, px, py, playSound) {
  if (state.showTitle) {
    state.showTitle = false;
    state.message = 'Pick a seed (1-6), then click a bed to plant it.';
    return;
  }
  if (state.daySummary) {
    state.daySummary = null;
    return;
  }
  if (state.gameOver) return;

  // Well + End Day buttons.
  if (inRect(px, py, { x: 1008, y: 648, w: 110, h: 56 })) {
    refillCan(state);
    playSound('water');
    return;
  }
  if (inRect(px, py, { x: 1126, y: 648, w: 146, h: 56 })) {
    endDay(state, rng);
    playSound('day');
    return;
  }
  // Shop cards.
  const card = seedCardAt(px, py);
  if (card) {
    const err = buySeed(state, card);
    state.message = err || state.message;
    if (!err) playSound('coin');
    return;
  }
  // Beds.
  const bi = bedAt(px, py);
  if (bi >= 0) {
    const bed = state.beds[bi];
    const cx = bedRect(bi).x + 95, cy = bedRect(bi).y + 70;
    let err = null;
    if (bed.pest && state.tool === 'net') err = clearPest(state, bed);
    else if (bed.weed && state.tool === 'plant') err = pullWeed(state, bed);
    else if (state.tool === 'plant') err = plantSeed(state, bed, state.selectedSeed);
    else if (state.tool === 'water') err = waterBed(state, bed);
    else if (state.tool === 'harvest') err = harvestBed(state, bed, cx, cy);
    else if (state.tool === 'net') err = clearPest(state, bed);
    if (err) state.message = err;
    else playSound(state.tool === 'harvest' ? 'coin' : state.tool === 'water' ? 'water' : 'plant');
  }
}

export function handleKey(state, rng, key, playSound) {
  const k = key.toLowerCase();
  if (state.showTitle) {
    state.showTitle = false;
    return;
  }
  if (state.daySummary) {
    state.daySummary = null;
    return;
  }
  if (state.gameOver) {
    if (k === 'r') return 'restart';
    return null;
  }
  const seedIndex = ['1', '2', '3', '4', '5', '6'].indexOf(k);
  if (seedIndex >= 0) {
    state.selectedSeed = CROP_KEYS[seedIndex];
    state.tool = 'plant';
    state.message = 'Picked ' + CROPS[state.selectedSeed].name + ' seeds — click a bed to plant.';
    return null;
  }
  for (const [tool, t] of Object.entries(TOOLS)) {
    if (t.key.toLowerCase() === k) {
      state.tool = tool;
      state.message = t.name + ' selected — ' + t.hint + '.';
      return null;
    }
  }
  if (key === ' ') {
    endDay(state, rng);
    playSound('day');
  }
  return null;
}
