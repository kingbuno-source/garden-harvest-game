// Garden Harvest — scenes.js
// Deterministic game states for the four screenshots: each one sets up real
// state (real beds, real inventory, real day) and the normal renderer draws
// it. One clear job: staged states for the cover, shop, harvest and season
// frames — no fake overlays, the game itself is what you see.

import { CROPS } from './config.js';

// Set one bed to a crop at a growth fraction, with moisture and flags.
function setBed(state, i, crop, growth, moisture, pest, weed) {
  const bed = state.beds[i];
  bed.crop = crop;
  bed.growth = growth;
  bed.moisture = moisture;
  bed.pest = !!pest;
  bed.weed = !!weed;
  bed.ripe = growth >= 1;
  bed.regrown = 0;
}

function baseState(state, day, coins, score, water) {
  state.day = day;
  state.coins = coins;
  state.score = score;
  state.water = water;
  state.showTitle = false;
  state.daySummary = null;
  state.gameOver = false;
}

// 1-cover: Day 6 Spring, every bed planted at four growth stages, watering
// can in hand, pests and weeds live, quests half done, season in progress.
export function sceneCover(state) {
  baseState(state, 6, 1240, 3480, 62);
  state.seeds = { lettuce: 4, carrot: 3, tomato: 2, corn: 2, strawberry: 1, pumpkin: 1 };
  state.harvest = { lettuce: 6, carrot: 4, tomato: 2 };
  state.harvestedTotal = 24;
  state.earnedTotal = 1180;
  state.tool = 'water';
  state.selectedSeed = 'tomato';
  const plan = [
    ['tomato', 1, 82, false, false],
    ['carrot', 0.55, 64, false, true],
    ['lettuce', 1, 71, false, false],
    ['pumpkin', 0.35, 58, true, false],
    ['corn', 0.8, 77, false, false],
    ['strawberry', 1, 69, false, false],
    ['tomato', 0.2, 44, false, false],
    ['carrot', 0.9, 81, true, false],
    ['lettuce', 0.5, 52, false, true],
    ['pumpkin', 1, 73, false, false],
    ['corn', 0.45, 38, false, false],
    ['strawberry', 0.7, 66, false, false],
  ];
  plan.forEach((p, i) => setBed(state, i, p[0], p[1], p[2], p[3], p[4]));
  state.quests[0].progress = 4;
  state.quests[1].progress = 96;
  state.quests[2].progress = 5;
  state.canAt = { x: 950, y: 552 };
  state.message = 'Day 6 — Spring! Water the dry beds, squash the aphids, harvest the ripe ones.';
  return state;
}

// 2-shop: Day 3 Spring, shop focus — sprouts everywhere, coins to spend,
// the season bonus called out on the tomato card.
export function sceneShop(state) {
  baseState(state, 3, 480, 920, 88);
  state.seeds = { lettuce: 2, carrot: 1, tomato: 0, corn: 0, strawberry: 0, pumpkin: 0 };
  state.harvest = { lettuce: 3 };
  state.harvestedTotal = 3;
  state.earnedTotal = 210;
  state.tool = 'plant';
  state.selectedSeed = 'tomato';
  const plan = [
    ['lettuce', 0.25, 60, false, false],
    ['carrot', 0.15, 55, false, false],
    ['tomato', 0.3, 62, false, false],
    ['lettuce', 0.2, 48, false, true],
    ['carrot', 0.35, 58, false, false],
    ['tomato', 0.1, 51, false, false],
    [null, 0, 55, false, false],
    [null, 0, 55, false, false],
    ['lettuce', 0.4, 63, false, false],
    [null, 0, 55, false, false],
    [null, 0, 55, false, false],
    [null, 0, 55, false, false],
  ];
  plan.forEach((p, i) => {
    if (p[0]) setBed(state, i, p[0], p[1], p[2], p[3], p[4]);
  });
  state.quests[0].progress = 1;
  state.quests[1].progress = 40;
  state.quests[2].progress = 2;
  state.message = 'Shop open — Tomato is the Spring bonus crop (×2 sell value)!';
  return state;
}

// 3-harvest: Day 9 Spring, half the beds ripe, coins flying, basket full.
export function sceneHarvest(state) {
  baseState(state, 9, 2130, 5940, 74);
  state.seeds = { lettuce: 5, carrot: 4, tomato: 3, corn: 2, strawberry: 2, pumpkin: 1 };
  state.harvest = { lettuce: 9, carrot: 7, tomato: 5, corn: 2 };
  state.harvestedTotal = 41;
  state.earnedTotal = 1960;
  state.tool = 'harvest';
  state.selectedSeed = 'strawberry';
  const plan = [
    ['tomato', 1, 70, false, false],
    ['carrot', 1, 66, false, false],
    ['lettuce', 1, 72, false, false],
    ['pumpkin', 0.85, 61, false, false],
    ['corn', 1, 68, false, false],
    ['strawberry', 1, 64, false, false],
    ['tomato', 1, 75, false, false],
    ['carrot', 0.6, 57, false, true],
    ['lettuce', 1, 69, false, false],
    ['pumpkin', 0.95, 63, false, false],
    ['corn', 0.5, 49, true, false],
    ['strawberry', 0.8, 67, false, false],
  ];
  plan.forEach((p, i) => setBed(state, i, p[0], p[1], p[2], p[3], p[4]));
  state.quests[0].done = true; state.quests[0].progress = 6;
  state.quests[1].progress = 148;
  state.quests[2].progress = 7;
  state.floaters = [
    { x: 330, y: 150, text: '+28 coins', life: 80 },
    { x: 730, y: 150, text: '+18 coins', life: 70 },
    { x: 530, y: 310, text: '+12 coins', life: 60 },
  ];
  state.message = 'Harvest day! 6 beds ripe — the basket is filling up fast.';
  return state;
}

// 4-season: Day 10 Spring ends — the day summary overlay with the season
// calendar, Summer preview and the run's totals so far.
export function sceneSeason(state) {
  sceneCover(state);
  baseState(state, 10, 1680, 4210, 90);
  state.daySummary = { day: 10, earned: 214, harvested: 9, watered: 8, grown: 11, ripe: 4 };
  state.message = 'Spring is over — Summer starts tomorrow (×2 Corn)!';
  return state;
}

export const SCENES = { cover: sceneCover, shop: sceneShop, harvest: sceneHarvest, season: sceneSeason };

export function applyScene(state, name) {
  const fn = SCENES[name];
  if (!fn) return false;
  fn(state);
  return true;
}
