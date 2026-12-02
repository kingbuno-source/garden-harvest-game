// Garden Harvest — state.js
// The game's state: beds, inventory, coins, day, season, quests, score.
// One clear job: create state and derive day/season facts from it.

import { BED_COUNT, START_COINS, START_SEEDS, DAYS_PER_SEASON, SEASONS, TOTAL_DAYS, DAILY_QUESTS } from './config.js';

export function newBed(id) {
  return {
    id,
    crop: null,        // crop key or null
    growth: 0,         // 0..1 progress through the crop's days
    moisture: 55,      // 0..100, watering raises it, days lower it
    pest: false,
    weed: false,
    ripe: false,
    regrown: 0,        // harvests taken from a regrowing crop
  };
}

export function newGameState(seed) {
  return {
    seed,
    day: 1,                    // 1..30
    coins: START_COINS,
    water: 100,                // watering can 0..100
    score: 0,
    harvestedTotal: 0,
    earnedTotal: 0,
    wateredToday: 0,
    harvestedToday: 0,
    earnedToday: 0,
    seeds: { ...START_SEEDS },
    harvest: {},               // crop key -> count in the basket
    beds: Array.from({ length: BED_COUNT }, (_, i) => newBed(i + 1)),
    quests: DAILY_QUESTS.map(q => ({ ...q, done: false, progress: 0 })),
    tool: 'water',
    selectedSeed: 'tomato',
    message: 'Welcome to Garden Harvest! Plant a seed, water it, harvest it.',
    messageTimer: 0,
    floaters: [],              // {x, y, text, life}
    dayOver: false,
    gameOver: false,
    daySummary: null,          // {earned, harvested, watered} of the last day
    weather: 'Sunny',
    streak: 0,                 // consecutive days every quest done
  };
}

export function seasonOf(day) {
  const idx = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return { ...SEASONS[idx], index: idx, dayInSeason: ((day - 1) % DAYS_PER_SEASON) + 1 };
}

export function seasonNameOf(day) {
  return seasonOf(day).name;
}

export function isGameOver(state) {
  return state.day > TOTAL_DAYS;
}

export function bedsPlanted(state) {
  return state.beds.filter(b => b.crop !== null).length;
}

export function bedsRipe(state) {
  return state.beds.filter(b => b.ripe).length;
}

export function bedsWithPests(state) {
  return state.beds.filter(b => b.pest).length;
}

export function bedsWithWeeds(state) {
  return state.beds.filter(b => b.weed).length;
}

export function harvestCount(state) {
  return Object.values(state.harvest).reduce((a, b) => a + b, 0);
}
