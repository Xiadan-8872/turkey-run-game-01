// Gobble Breakout — tuning constants. One place for every number the game
// balances on, so a change here is a change everywhere it matters.
export const VIEW = {
  width: 960,
  height: 540,
  groundY: 470, // top of the ground strip the turkey runs on
};

// The turkey runs at a fixed x; the world scrolls past it.
export const TURKEY = {
  x: 220,
  width: 54,
  height: 62,
  duckHeight: 38,
  jumpVelocity: -640,
  doubleFlapVelocity: -560,
  gravity: 1750,
  maxFall: 900,
  invulnerableSeconds: 1.2,
  hideSeconds: 1.4,
};

export const RUN = {
  startSpeed: 260, // px per second of world scroll
  speedPerMetre: 0.55, // world gets faster as the run goes on
  maxSpeed: 540,
  pxPerMetre: 50, // 50 scrolled pixels = 1 metre of escape
  escapeMetres: 1000, // reach the gate and the turkey is free
  startHearts: 3,
};

export const FARMER = {
  startGap: 150, // px behind the turkey when the run begins
  maxGap: 210, // a good run can pull this far ahead
  catchGap: 0, // gap at or below this and the turkey is caught
  stumbleCost: 46, // px the farmer gains on every stumble
  splashCost: 18, // px the farmer gains when the turkey splashes a puddle
  hideBonus: 62, // px the turkey gains while the farmer searches a hay bale
  recoverPerSecond: 9, // px per second of clean running
  lungeSeconds: 0.45, // how long the farmer's lunge lasts after a stumble
  searchSeconds: 1.25, // how long the farmer sniffs around a bale
};

// Four legs of the escape, each with its own look, dangers and pace.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'The Farmyard',
    fromMetre: 0,
    skyTop: '#ffd98a',
    skyBottom: '#fff3cf',
    sun: '#ffdf6b',
    hills: '#a8c686',
    ground: '#c98f4e',
    groundDark: '#a96f35',
    fence: '#8a5a2b',
    obstacleGap: [300, 460],
    obstacles: { fence: 5, hay: 3, knife: 1, pumpkin: 1, puddle: 2, net: 0, oven: 0 },
    pickups: { corn: 6, pie: 1, feather: 1, pardon: 0 },
  },
  {
    id: 'barn',
    name: 'The Old Barn',
    fromMetre: 300,
    skyTop: '#f7a55c',
    skyBottom: '#ffe3b3',
    sun: '#ff9d45',
    hills: '#8f7d5a',
    ground: '#b57a3e',
    groundDark: '#8f5c2a',
    fence: '#6e4520',
    obstacleGap: [260, 400],
    obstacles: { fence: 4, hay: 3, knife: 3, pumpkin: 3, puddle: 1, net: 1, oven: 0 },
    pickups: { corn: 5, pie: 2, feather: 1, pardon: 0 },
  },
  {
    id: 'kitchen',
    name: 'The Kitchen',
    fromMetre: 600,
    skyTop: '#2c2a55',
    skyBottom: '#7a5a8f',
    sun: '#f4e3c2',
    hills: '#4a4468',
    ground: '#5d4a7a',
    groundDark: '#46355e',
    fence: '#3a2f52',
    obstacleGap: [230, 360],
    obstacles: { fence: 2, hay: 1, knife: 4, pumpkin: 2, puddle: 1, net: 2, oven: 4 },
    pickups: { corn: 4, pie: 2, feather: 2, pardon: 1 },
  },
  {
    id: 'gate',
    name: 'The Back Gate',
    fromMetre: 900,
    skyTop: '#ffe9a8',
    skyBottom: '#fff8e0',
    sun: '#ffe27a',
    hills: '#9dbb7e',
    ground: '#c98f4e',
    groundDark: '#a96f35',
    fence: '#8a5a2b',
    obstacleGap: [280, 420],
    obstacles: { fence: 3, hay: 2, knife: 2, pumpkin: 1, puddle: 1, net: 1, oven: 0 },
    pickups: { corn: 5, pie: 2, feather: 1, pardon: 1 },
  },
];

export const SCORE = {
  corn: 10,
  pie: 25,
  feather: 50,
  pardon: 100,
  metre: 1, // one point per metre survived
};

// Sizes and behaviours of everything the turkey can meet.
export const OBSTACLES = {
  fence: { width: 26, height: 54, kind: 'jump' },
  hay: { width: 64, height: 58, kind: 'jump-or-hide' },
  knife: { width: 18, height: 74, kind: 'timed' },
  oven: { width: 92, height: 78, kind: 'jump' },
  pumpkin: { width: 44, height: 44, kind: 'jump' },
  puddle: { width: 74, height: 12, kind: 'slow' },
  net: { width: 60, height: 60, kind: 'duck' },
};

export const PICKUPS = {
  corn: { width: 30, height: 34, bob: 6 },
  pie: { width: 32, height: 28, bob: 8 },
  feather: { width: 26, height: 34, bob: 10 },
  pardon: { width: 34, height: 44, bob: 8 },
};

export const KEYS = {
  jump: ['Space', 'ArrowUp', 'KeyW'],
  duck: ['ArrowDown', 'KeyS'],
  pause: ['KeyP', 'Escape'],
  mute: ['KeyM'],
  restart: ['KeyR', 'Enter'],
  start: ['Space', 'Enter'],
};
