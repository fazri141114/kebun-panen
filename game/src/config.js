// config.js — tuning, crops, seasons and prices for Kebun Panen.
// Everything the game balances on lives here so a tweak never touches logic.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const GRID_X = 232;
export const GRID_Y = 88;
export const PLOT_W = 164;
export const PLOT_H = 118;
export const PLOT_GAP_X = 10;
export const PLOT_GAP_Y = 10;

// One season lasts this many days; the year is four seasons long.
export const SEASON_LENGTH = 10;
export const SEASONS = [
  { id: 'spring', name: 'Musim Semi', short: 'SEMI', sky: '#bfe3a8', grass: '#7cb85a', soil: '#6b4a2f', accent: '#e86a92' },
  { id: 'summer', name: 'Musim Panas', short: 'PANAS', sky: '#ffe9a3', grass: '#5da244', soil: '#7a5233', accent: '#f2a007' },
  { id: 'autumn', name: 'Musim Gugur', short: 'GUGUR', sky: '#f6c98f', grass: '#a8893f', soil: '#6e4a2c', accent: '#d95f1e' },
  { id: 'winter', name: 'Musim Dingin', short: 'DINGIN', sky: '#cfe4f2', grass: '#8fae9b', soil: '#5d4632', accent: '#4f8fc4' },
];

// Crops: days to mature, seed price, sell price, favourite season (x2 sell, faster growth),
// and whether it refuses to grow in winter.
export const CROPS = {
  lettuce: {
    id: 'lettuce', name: 'Selada', emoji: '🥬', days: 2, seedPrice: 5, sellPrice: 12,
    season: 'spring', winterOk: true,
    color: '#7dc383', fruit: '#a8e6a1',
    blurb: 'Cepat panen, murah meriah.',
  },
  strawberry: {
    id: 'strawberry', name: 'Stroberi', emoji: '🍓', days: 3, seedPrice: 10, sellPrice: 26,
    season: 'spring', winterOk: true,
    color: '#e85d75', fruit: '#ff5a6e',
    blurb: 'Manis — panen paling laku di Semi.',
  },
  tomato: {
    id: 'tomato', name: 'Tomat', emoji: '🍅', days: 4, seedPrice: 12, sellPrice: 30,
    season: 'summer', winterOk: false,
    color: '#e2574c', fruit: '#ff4d3d',
    blurb: 'Raja musim panas, mati kedinginan.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Labu', emoji: '🎃', days: 6, seedPrice: 20, sellPrice: 55,
    season: 'autumn', winterOk: true,
    color: '#f08a1d', fruit: '#ff8c1a',
    blurb: 'Lama tumbuh, sekali panen kaya.',
  },
};

export const CROP_ORDER = ['lettuce', 'strawberry', 'tomato', 'pumpkin'];

// Tools: plant with the trowel, water with the can, harvest with the basket,
// pull weeds with the glove.
export const TOOLS = {
  plant: { id: 'plant', name: 'Cangkul', key: '1', icon: '⛏️' },
  water: { id: 'water', name: 'Ember Siram', key: '2', icon: '🚿' },
  harvest: { id: 'harvest', name: 'Keranjang', key: '3', icon: '🧺' },
  weed: { id: 'weed', name: 'Cabut Gulma', key: '4', icon: '🌿' },
};
export const TOOL_ORDER = ['plant', 'water', 'harvest', 'weed'];

export const START_COINS = 60;
export const START_SEEDS = { lettuce: 4, strawberry: 2, tomato: 2, pumpkin: 1 };
export const WEED_CHANCE_PER_DAY = 0.14;
export const RAIN_CHANCE_PER_DAY = 0.25;
export const GOAL_COINS = 500;
export const TOTAL_DAYS = 40;
