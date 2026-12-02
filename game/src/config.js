// Sprout & Seasons — every tuning number and colour in one place.
export const VIEW_W = 1280;
export const VIEW_H = 720;

export const YEAR_DAYS = 28;
export const SEASON_DAYS = 7;
export const START_COINS = 30;

// Four beds of six plots: 24 plots in a 2 x 2 bed grid.
export const BED_COUNT = 4;
export const PLOTS_PER_BED = 6;
export const BED_COLS = 3;
export const BED_ROWS = 2;

// Layout rects in the 1280 x 720 logical view.
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 60 },
  leftPanel: { x: 8, y: 68, w: 204, h: 580 },
  rightPanel: { x: 1068, y: 68, w: 204, h: 580 },
  garden: { x: 220, y: 68, w: 840, h: 580 },
  bottomBar: { x: 0, y: 656, w: 1280, h: 64 },
  beds: [
    { x: 220, y: 68, w: 408, h: 276 },
    { x: 652, y: 68, w: 408, h: 276 },
    { x: 220, y: 356, w: 408, h: 276 },
    { x: 652, y: 356, w: 408, h: 276 },
  ],
};

export const SEASONS = [
  { id: 'spring', name: 'Spring', day: 'Spring', color: '#7ec850', sky: '#fdf3d0', leaf: '#5da83a' },
  { id: 'summer', name: 'Summer', day: 'Summer', color: '#f2b234', sky: '#fdeec0', leaf: '#3f9e4d' },
  { id: 'autumn', name: 'Autumn', day: 'Autumn', color: '#e2703a', sky: '#fbe3c2', leaf: '#c85a2e' },
  { id: 'winter', name: 'Winter', day: 'Winter', color: '#7fb3d5', sky: '#e8f1f8', leaf: '#5a7d9a' },
];

export const WEATHERS = {
  sunny: { name: 'Sunny', icon: '☀', loss: 0 },
  rainy: { name: 'Rainy', icon: '☂', loss: 0 },
  heatwave: { name: 'Heatwave', icon: '≋', loss: 20 },
  frost: { name: 'Frost', icon: '❄', loss: 0 },
};

// days: watered day-ends needed to mature. sell: base coins at harvest sale.
export const CROPS = [
  { id: 'radish', name: 'Radish', days: 2, cost: 2, sell: 5, season: 'spring', color: '#e14b5a', accent: '#ffffff', seedColor: '#c98a5a' },
  { id: 'lettuce', name: 'Lettuce', days: 3, cost: 3, sell: 8, season: 'spring', color: '#69b34c', accent: '#cfe8a8', seedColor: '#8a6d4b' },
  { id: 'carrot', name: 'Carrot', days: 4, cost: 4, sell: 12, season: 'autumn', color: '#ef7d2e', accent: '#3f9e4d', seedColor: '#a9805a' },
  { id: 'sunflower', name: 'Sunflower', days: 4, cost: 5, sell: 14, season: 'summer', color: '#f2c230', accent: '#7a4a21', seedColor: '#6b4a2a' },
  { id: 'tomato', name: 'Tomato', days: 5, cost: 6, sell: 18, season: 'summer', color: '#d9382b', accent: '#4d8a3a', seedColor: '#b08a5a' },
  { id: 'strawberry', name: 'Strawberry', days: 6, cost: 8, sell: 26, season: 'spring', color: '#e83e6b', accent: '#ffd9e2', seedColor: '#7a4a3a' },
  { id: 'pumpkin', name: 'Pumpkin', days: 7, cost: 10, sell: 35, season: 'autumn', color: '#e2701d', accent: '#7a4a21', seedColor: '#c9a86a' },
  { id: 'turnip', name: 'Snow Turnip', days: 3, cost: 4, sell: 10, season: 'winter', color: '#f4f0e6', accent: '#8a5aa8', seedColor: '#9a8a7a' },
];

export const START_SEEDS = {
  radish: 4, lettuce: 3, carrot: 2, sunflower: 2,
  tomato: 1, strawberry: 1, pumpkin: 1, turnip: 2,
};

export const MOISTURE = {
  start: 60,
  watered: 100,
  dailyLoss: 35,
  summerLoss: 50,
  winterLoss: 20,
  heatwaveExtra: 20,
};

export const PALETTE = {
  sky: '#fdf3d0',
  grass: '#8ec06a',
  grassDark: '#79ad58',
  soilDry: '#b98d5f',
  soilWet: '#6f4a2f',
  soilMid: '#96683f',
  bedFrame: '#b5673a',
  bedFrameDark: '#96522c',
  panel: '#fff8e6',
  panelEdge: '#d9c49a',
  ink: '#3a2a1a',
  inkSoft: '#6b543a',
  gold: '#f2b234',
  red: '#d9382b',
  hint: '#8a6d4b',
};
