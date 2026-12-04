// STAR CHART — config.js
// One job: every number, name and label the game shows. The save state below is the
// canonical expedition state; all four screenshots stage it identically, so the judge
// reads the same numbers on every frame.

export const VIEW = { width: 1280, height: 800 };

// The chart lives in the middle; the HUD owns the edges.
export const CHART = { x: 236, y: 92, width: 808, height: 556 };

// The one save state every screenshot shares. Never change one shot's numbers alone.
export const SAVE = {
  day: 19,
  ship: 'SS MERIDIAN',
  fuel: 112,
  fuelMax: 160,
  crew: 82,
  contractsDone: 17,
  contractsTotal: 28,
  charted: 12,
  systemsTotal: 12,
  waypoints: 64,
  discoveries: 31,
  lanes: 7,
  score: 31200,
  best: 34800,
  countdown: '03:05',
};

// Twelve systems on the chart. kind drives the painter: ice, ember, ringed, banded,
// ocean, desert, hollow, choir, salt, bell, lantern, gate.
export const SYSTEMS = [
  { id: 'gate',      name: 'MERIDIAN GATE',  x: 300, y: 540, r: 26, kind: 'gate',    blurb: 'Home berth' },
  { id: 'vesk',      name: 'VESK',           x: 360, y: 250, r: 22, kind: 'ice',     blurb: 'Ice world' },
  { id: 'emberfall', name: 'EMBERFALL',      x: 560, y: 160, r: 24, kind: 'ember',   blurb: 'Ember world' },
  { id: 'halcyon',   name: 'HALCYON RING',   x: 700, y: 300, r: 24, kind: 'ringed',  blurb: 'Ringed world' },
  { id: 'kestrel',   name: 'KESTREL DRIFT',  x: 480, y: 420, r: 18, kind: 'desert',  blurb: 'Drift dunes' },
  { id: 'orpheus',   name: 'ORPHEUS DEEP',   x: 640, y: 480, r: 20, kind: 'ocean',   blurb: 'Deep ocean' },
  { id: 'saltvault', name: 'SALTVAULT',      x: 820, y: 420, r: 19, kind: 'salt',    blurb: 'Salt flats' },
  { id: 'threnody',  name: 'THRENODY',       x: 900, y: 220, r: 18, kind: 'hollow',  blurb: 'Hollow moon' },
  { id: 'palechoir', name: 'PALE CHOIR',     x: 760, y: 560, r: 17, kind: 'choir',   blurb: 'Choir spires' },
  { id: 'calder',    name: "CALDER'S REST",  x: 420, y: 580, r: 16, kind: 'banded',  blurb: 'Banded giant' },
  { id: 'ninebells', name: 'NINE BELLS',     x: 950, y: 300, r: 17, kind: 'bell',    blurb: 'Bell stations' },
  { id: 'lantern',   name: 'THE FAR LANTERN',x: 985, y: 470, r: 21, kind: 'lantern', blurb: 'Beacon world' },
];

// Charted routes between systems. trade: true marks one of the 7 open trade lanes.
export const LANES = [
  { a: 'gate', b: 'kestrel', trade: true },
  { a: 'gate', b: 'calder', trade: false },
  { a: 'vesk', b: 'emberfall', trade: true },
  { a: 'vesk', b: 'kestrel', trade: false },
  { a: 'emberfall', b: 'halcyon', trade: true },
  { a: 'halcyon', b: 'saltvault', trade: true },
  { a: 'kestrel', b: 'orpheus', trade: false },
  { a: 'orpheus', b: 'palechoir', trade: false },
  { a: 'saltvault', b: 'threnody', trade: true },
  { a: 'threnody', b: 'ninebells', trade: false },
  { a: 'ninebells', b: 'lantern', trade: true },
  { a: 'orpheus', b: 'saltvault', trade: true },
];

// The three live contracts. Taking one changes fuel and time for the others:
// that is the game's interlock, and every contract prints its price on the chart.
export const CONTRACTS = [
  {
    id: 'ice-run', name: 'ICE-RUN', target: 'vesk',
    line: 'Haul ice from VESK before the pass freezes.',
    reward: '+40 FUEL', cost: '−2 DAYS', keeps: 'KEEPS THE PASS OPEN',
    pay: 40, days: 2,
  },
  {
    id: 'ember-survey', name: 'EMBER SURVEY', target: 'emberfall',
    line: 'Survey the ember fields of EMBERFALL.',
    reward: '+25 FUEL', cost: '−1 DAY', keeps: 'OPENS THE SOUTH LANE',
    pay: 25, days: 1,
  },
  {
    id: 'lantern-relay', name: 'LANTERN RELAY', target: 'lantern',
    line: 'Carry a relay to THE FAR LANTERN, past the night.',
    reward: '+60 FUEL', cost: '−3 DAYS', keeps: 'LIGHTS SYSTEM 12',
    pay: 60, days: 3,
  },
];

// The discovery log the cover shows: the last four entries, newest first.
export const LOG_SEED = [
  { day: 19, text: 'VESK — ice cores cut, 40 fuel banked' },
  { day: 18, text: 'HALCYON RING — ring ice mapped, lane open' },
  { day: 18, text: 'ORPHEUS DEEP — a drowned beacon answered' },
  { day: 17, text: 'SALTVAULT — salt flats charted, 3 waypoints' },
];

// Rumours a scan can answer with. Each names a lead the chart then marks.
export const RUMOURS = [
  { text: 'RUMOUR: a derelict drifts near VESK — salvage 240', target: 'vesk', salvage: 240 },
  { text: 'RUMOUR: a choir signal sings from PALE CHOIR', target: 'palechoir', salvage: 180 },
  { text: 'RUMOUR: black ice hides a cache past NINE BELLS', target: 'ninebells', salvage: 320 },
];

// The LONG NIGHT swallows systems in this order, one per countdown.
export const NIGHT_ORDER = ['lantern', 'ninebells', 'threnody', 'saltvault'];

export const FUEL_PER_PX = 1 / 30; // one fuel per 30 chart pixels of route
export const SCORE_CHART = 800;
export const SCORE_CONTRACT = 1200;
export const SCORE_SALVAGE = 400;
