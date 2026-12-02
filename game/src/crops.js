// Garden Harvest — crops.js
// The farming rules: planting, watering, growing, pests, weeds, harvesting
// and the end-of-day advance. One clear job: game logic, no drawing.

import {
  CROPS, CROP_KEYS, CAN_MAX, WATER_COST, WATER_GAIN, MOISTURE_DECAY,
  PEST_CHANCE, WEED_CHANCE, PEST_DAMAGE, WEED_SLOW, TOTAL_DAYS,
} from './config.js';
import { seasonOf, bedsRipe } from './state.js';
import { chance, pickFrom } from './random.js';

// Growth stage of a bed: 0 seed, 1 sprout, 2 growing, 3 mature, 4 ripe.
export function growthStage(bed) {
  if (!bed.crop) return -1;
  if (bed.ripe) return 4;
  if (bed.growth >= 0.75) return 3;
  if (bed.growth >= 0.4) return 2;
  if (bed.growth > 0) return 1;
  return 0;
}

export function stageName(stage) {
  return ['EMPTY', 'SEED', 'SPROUT', 'GROWING', 'MATURE', 'RIPE'][stage + 1] || 'EMPTY';
}

export function daysLeft(bed) {
  if (!bed.crop) return 0;
  const crop = CROPS[bed.crop];
  return Math.max(0, Math.ceil((1 - bed.growth) * crop.days));
}

export function seasonBonus(state, cropKey) {
  const crop = CROPS[cropKey];
  return crop.season === seasonOf(state.day).name ? 2 : 1;
}

export function sellValue(state, cropKey) {
  return CROPS[cropKey].sell * seasonBonus(state, cropKey);
}

export function plantSeed(state, bed, cropKey) {
  if (bed.crop) return 'Bed is already planted.';
  if ((state.seeds[cropKey] || 0) <= 0) return 'No ' + CROPS[cropKey].name + ' seeds — buy some in the shop.';
  state.seeds[cropKey] -= 1;
  bed.crop = cropKey;
  bed.growth = 0;
  bed.ripe = false;
  bed.regrown = 0;
  state.message = 'Planted ' + CROPS[cropKey].name + ' in bed ' + bed.id + '. Water it!';
  return null;
}

export function waterBed(state, bed) {
  if (state.water < WATER_COST) return 'Can is empty — refill at the well.';
  if (!bed.crop) return 'Nothing planted here to water.';
  if (bed.moisture >= 100) return 'This bed is soaked already.';
  state.water = Math.max(0, state.water - WATER_COST);
  bed.moisture = Math.min(100, bed.moisture + WATER_GAIN);
  state.wateredToday += 1;
  state.message = 'Watered bed ' + bed.id + ' (+' + WATER_GAIN + ' moisture).';
  return null;
}

export function harvestBed(state, bed, x, y) {
  if (!bed.ripe) return 'Not ripe yet — ' + daysLeft(bed) + ' day(s) left.';
  const cropKey = bed.crop;
  const value = sellValue(state, cropKey);
  state.coins += value;
  state.score += value * 10;
  state.earnedTotal += value;
  state.earnedToday += value;
  state.harvestedTotal += 1;
  state.harvestedToday += 1;
  state.harvest[cropKey] = (state.harvest[cropKey] || 0) + 1;
  state.floaters.push({ x, y, text: '+' + value + ' coins', life: 90 });
  const crop = CROPS[cropKey];
  if (crop.regrow && bed.regrown < 2) {
    bed.regrown += 1;
    bed.growth = 0.45;
    bed.ripe = false;
    state.message = crop.name + ' harvested (+' + value + ') — it regrows! ' + (2 - bed.regrown) + ' picks left.';
  } else {
    bed.crop = null;
    bed.growth = 0;
    bed.ripe = false;
    bed.regrown = 0;
    state.message = 'Harvested ' + crop.name + ' (+' + value + ' coins).';
  }
  return null;
}

export function clearPest(state, bed) {
  if (!bed.pest) return 'No pest on this bed.';
  bed.pest = false;
  state.score += 5;
  state.message = 'Squashed the aphid on bed ' + bed.id + ' (+5).';
  return null;
}

export function pullWeed(state, bed) {
  if (!bed.weed) return 'No weed on this bed.';
  bed.weed = false;
  state.score += 5;
  state.message = 'Pulled the weed on bed ' + bed.id + ' (+5).';
  return null;
}

export function buySeed(state, cropKey) {
  const crop = CROPS[cropKey];
  if (state.coins < crop.seed) return 'Not enough coins for ' + crop.name + ' seeds.';
  state.coins -= crop.seed;
  state.seeds[cropKey] = (state.seeds[cropKey] || 0) + 1;
  state.selectedSeed = cropKey;
  state.message = 'Bought 1 ' + crop.name + ' seed (-' + crop.seed + ' coins).';
  return null;
}

export function refillCan(state) {
  state.water = CAN_MAX;
  state.message = 'Can refilled at the well (100/100).';
}

// One full day passes: crops grow by moisture, pests and weeds spread,
// quests are scored, the season may turn, and the summary is recorded.
export function endDay(state, rng) {
  let grown = 0;
  for (const bed of state.beds) {
    bed.moisture = Math.max(0, bed.moisture - MOISTURE_DECAY);
    if (!bed.crop) {
      if (chance(rng, WEED_CHANCE)) bed.weed = true;
      continue;
    }
    if (bed.pest) {
      bed.growth = Math.max(0, bed.growth - PEST_DAMAGE / CROPS[bed.crop].days);
    }
    const speed = bed.weed ? WEED_SLOW : 1;
    if (bed.moisture > 0 && !bed.ripe) {
      bed.growth = Math.min(1, bed.growth + speed / CROPS[bed.crop].days);
      grown += 1;
      if (bed.growth >= 1) bed.ripe = true;
    }
    if (!bed.pest && chance(rng, PEST_CHANCE)) bed.pest = true;
    if (!bed.weed && chance(rng, WEED_CHANCE)) bed.weed = true;
  }
  state.daySummary = {
    day: state.day,
    earned: state.earnedToday,
    harvested: state.harvestedToday,
    watered: state.wateredToday,
    grown,
    ripe: bedsRipe(state),
  };
  // Score the daily quests.
  for (const q of state.quests) {
    if (q.done) continue;
    if (q.id === 'harvest6') q.progress = state.harvestedToday;
    if (q.id === 'earn150') q.progress = state.earnedToday;
    if (q.id === 'water8') q.progress = state.wateredToday;
    if (q.progress >= q.target) {
      q.done = true;
      state.coins += q.reward;
      state.score += q.reward * 5;
      state.message = 'Quest done: ' + q.text + ' (+' + q.reward + ' coins)!';
    }
  }
  state.day += 1;
  state.wateredToday = 0;
  state.harvestedToday = 0;
  state.earnedToday = 0;
  state.water = CAN_MAX;
  state.weather = pickFrom(rng, ['Sunny', 'Sunny', 'Cloudy', 'Rainy', 'Windy']);
  state.quests = state.quests.map(q => ({ ...q, done: false, progress: 0 }));
  if (state.day > TOTAL_DAYS) {
    state.gameOver = true;
    state.message = 'Season run complete! Final score: ' + state.score;
  } else {
    state.message = 'Day ' + state.day + ' — ' + seasonOf(state.day).name + ', ' + state.weather + '. ' + grown + ' crops grew overnight.';
  }
  return state.daySummary;
}
