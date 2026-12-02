// Garden Harvest — config.js
// Every number the game balances on: crops, seasons, prices, tools, pests.
// One clear job: constants only, no logic.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// 12 beds: 4 columns x 3 rows.
export const BED_COLS = 4;
export const BED_ROWS = 3;
export const BED_COUNT = BED_COLS * BED_ROWS;

// A season is 10 days; the run is Spring + Summer + Autumn = 30 days.
export const DAYS_PER_SEASON = 10;
export const SEASONS = [
  { name: 'Spring', color: '#7ec850', bonus: 'tomato', days: 10 },
  { name: 'Summer', color: '#f2b705', bonus: 'corn', days: 10 },
  { name: 'Autumn', color: '#e07b39', bonus: 'pumpkin', days: 10 },
];
export const TOTAL_DAYS = SEASONS.length * DAYS_PER_SEASON;

// Crops: growth days, seed price, sell price, favourite season, regrow flag.
export const CROPS = {
  lettuce:    { name: 'Lettuce',    icon: '🥬', color: '#58b368', days: 1, seed: 3,  sell: 6,  season: 'Spring', regrow: false },
  carrot:     { name: 'Carrot',     icon: '🥕', color: '#ef8f2e', days: 2, seed: 5,  sell: 9,  season: 'Spring', regrow: false },
  tomato:     { name: 'Tomato',     icon: '🍅', color: '#e0393e', days: 3, seed: 8,  sell: 14, season: 'Spring', regrow: true  },
  corn:       { name: 'Corn',       icon: '🌽', color: '#f2c230', days: 4, seed: 12, sell: 20, season: 'Summer', regrow: false },
  strawberry: { name: 'Strawberry', icon: '🍓', color: '#ef4d7a', days: 4, seed: 15, sell: 24, season: 'Summer', regrow: true  },
  pumpkin:    { name: 'Pumpkin',    icon: '🎃', color: '#e07b1f', days: 5, seed: 18, sell: 30, season: 'Autumn', regrow: false },
};
export const CROP_KEYS = Object.keys(CROPS);

// Tools the player picks with keys 1-6 (seeds) and Q/W/E/R (tools).
export const TOOLS = {
  plant: { name: 'Trowel', key: 'Q', hint: 'Plant seed' },
  water: { name: 'Watering Can', key: 'W', hint: 'Water bed' },
  harvest: { name: 'Basket', key: 'E', hint: 'Harvest ripe' },
  net: { name: 'Bug Net', key: 'R', hint: 'Squash pests' },
};

// Water: the can holds 100; one watering costs 25 and adds 45 moisture.
export const CAN_MAX = 100;
export const WATER_COST = 25;
export const WATER_GAIN = 45;
export const MOISTURE_DECAY = 18;

// Pests and weeds.
export const PEST_CHANCE = 0.16;   // per bed per day
export const WEED_CHANCE = 0.20;   // per bed per day
export const PEST_DAMAGE = 1;      // growth days lost per day while infested
export const WEED_SLOW = 0.5;      // growth multiplier while weedy

// Objectives: three daily quests, each with a coin reward.
export const DAILY_QUESTS = [
  { id: 'harvest6', text: 'Harvest 6 crops', target: 6, reward: 40 },
  { id: 'earn150', text: 'Earn 150 coins', target: 150, reward: 30 },
  { id: 'water8', text: 'Water 8 beds', target: 8, reward: 25 },
];

export const START_COINS = 60;
export const START_SEEDS = { lettuce: 3, carrot: 2, tomato: 2, corn: 1, strawberry: 1, pumpkin: 0 };
