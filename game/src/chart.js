// STAR CHART — chart.js
// One job: the expedition itself. The state, the rules, and every action a player
// (or a staged screenshot) can take: plot a route, burn along it, take or refuse a
// contract, scan for a rumour, chart a system, and the LONG NIGHT advancing.

import {
  SYSTEMS, LANES, CONTRACTS, LOG_SEED, RUMOURS, NIGHT_ORDER, SAVE,
  FUEL_PER_PX, SCORE_CHART, SCORE_CONTRACT, SCORE_SALVAGE,
} from './config.js';
import { hashString } from './random.js';

export function systemById(id) {
  return SYSTEMS.find((s) => s.id === id);
}

export function laneBetween(a, b) {
  return LANES.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
}

export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function fuelCost(a, b) {
  return Math.max(2, Math.ceil(distance(a, b) * FUEL_PER_PX));
}

// A fresh expedition at the canonical save state. The live game and every staged
// screenshot start here, so the numbers never drift between frames.
export function newExpedition(seed = 1) {
  return {
    seed,
    ship: SAVE.ship,
    day: SAVE.day,
    fuel: SAVE.fuel,
    fuelMax: SAVE.fuelMax,
    crew: SAVE.crew,
    contractsDone: SAVE.contractsDone,
    contractsTotal: SAVE.contractsTotal,
    charted: SAVE.charted,
    waypoints: SAVE.waypoints,
    discoveries: SAVE.discoveries,
    lanes: SAVE.lanes,
    score: SAVE.score,
    best: SAVE.best,
    countdownSec: 185, // 03:05 — the next system goes dark
    nightIndex: 0, // how many systems the LONG NIGHT has swallowed
    dark: new Set(), // system ids gone dark
    at: 'gate', // where SS MERIDIAN sits
    route: [], // plotted legs: system ids, first is `at`
    travelling: null, // { from, to, progress } while a burn runs
    activeContract: null, // contract id accepted and awaiting its system
    contracts: CONTRACTS.map((c) => ({ ...c, status: 'open' })),
    log: LOG_SEED.map((e) => ({ ...e })),
    rumour: null, // the lead a scan answered with
    lead: null, // system id the rumour marks
    banner: null, // { title, sub } shown when a discovery lands
    bannerUntil: 0,
    screen: 'chart', // chart | ledger | contract
    contractFocus: 'ice-run', // which contract the decision panel shows
    scanned: 0,
    animT: 0, // visual clock: dashes, twinkle, plume. Never drives the rules.
    shotMode: false,
    message: null, // one-line note under the chart
  };
}

export function logLine(state, text) {
  state.log.unshift({ day: state.day, text });
  if (state.log.length > 6) state.log.length = 6;
}

export function isDark(state, id) {
  return state.dark.has(id);
}

export function systemLit(state, id) {
  return !isDark(state, id);
}

// Plot a route through neighbouring systems. Each leg costs fuel and a day;
// the chart shows the price before you burn, so the route IS the decision.
export function plotRoute(state, targetId) {
  const target = systemById(targetId);
  if (!target || targetId === state.at || isDark(state, targetId)) return null;
  const from = systemById(state.at);
  const cost = fuelCost(from, target);
  const leg = { from: state.at, to: targetId, cost, days: 1 };
  state.route = [state.at, targetId];
  state.routeCost = cost;
  state.message = `ROUTE PLOTTED — ${from.name} → ${target.name} · ${cost} FUEL · 1 DAY`;
  return leg;
}

// Burn along the plotted route: fuel leaves, a day passes, the ship moves.
// Arriving somewhere new charts it; arriving on a contract's system completes it.
export function burnRoute(state) {
  if (state.route.length < 2 || state.travelling) return false;
  const from = systemById(state.route[0]);
  const to = systemById(state.route[1]);
  const cost = fuelCost(from, to);
  if (state.fuel < cost) {
    state.message = 'NOT ENOUGH FUEL — plot a shorter leg or take a contract';
    return false;
  }
  state.fuel -= cost;
  state.travelling = { from: from.id, to: to.id, progress: 0 };
  state.route = [];
  return true;
}

export function finishTravel(state) {
  const leg = state.travelling;
  if (!leg) return;
  state.travelling = null;
  state.at = leg.to;
  state.day += 1;
  const arrived = systemById(leg.to);
  const contract = state.contracts.find((c) => c.id === state.activeContract);
  if (contract && contract.target === leg.to) {
    contract.status = 'done';
    state.activeContract = null;
    state.contractsDone += 1;
    state.fuel = Math.min(state.fuelMax, state.fuel + contract.pay);
    state.score += SCORE_CONTRACT;
    logLine(state, `${arrived.name} — ${contract.name} complete, +${contract.pay} fuel`);
    showBanner(state, `CONTRACT COMPLETE — ${contract.name}`, `${arrived.name} · +${contract.pay} FUEL · SCORE ${state.score.toLocaleString('en-US')}`);
  } else if (!isDark(state, leg.to)) {
    state.score += 200;
    logLine(state, `${arrived.name} — waypoint logged, route held`);
  }
}

// Take a contract: its pay lands when you reach its system, its days cost now.
// Refusing one lets its system go dark with the night — the choice is priced.
export function takeContract(state, id) {
  const contract = state.contracts.find((c) => c.id === id);
  if (!contract || contract.status !== 'open') return false;
  contract.status = 'active';
  state.activeContract = id;
  state.day += contract.days;
  state.crew = Math.max(40, state.crew - 2);
  logLine(state, `${contract.name} taken — ${contract.keeps.toLowerCase()}`);
  state.message = `${contract.name} ACCEPTED — ${contract.reward} on arrival · ${contract.cost}`;
  state.screen = 'chart';
  return true;
}

export function refuseContract(state, id) {
  const contract = state.contracts.find((c) => c.id === id);
  if (!contract || contract.status !== 'open') return false;
  contract.status = 'refused';
  logLine(state, `${contract.name} refused — the ${systemById(contract.target).name} pass goes dark`);
  state.message = `${contract.name} LET GO — ${systemById(contract.target).name} will go dark with the night`;
  state.screen = 'chart';
  return true;
}

// A scan answers: a rumour names a lead, the chart marks it, salvage waits there.
export function scanRumour(state) {
  const rumour = RUMOURS[state.scanned % RUMOURS.length];
  state.scanned += 1;
  state.rumour = rumour;
  state.lead = rumour.target;
  state.message = rumour.text;
  logLine(state, `SCAN — ${rumour.text.replace('RUMOUR: ', '')}`);
  return rumour;
}

// Chart a system: it lights on the chart, the log takes a line, a banner lands.
export function chartSystem(state, id) {
  const system = systemById(id);
  if (!system) return false;
  const wasDark = isDark(state, id);
  state.dark.delete(id);
  if (state.charted < 12) state.charted += 1;
  state.discoveries += 1;
  state.score += SCORE_CHART;
  logLine(state, `${system.name} — charted, ${system.blurb.toLowerCase()}`);
  showBanner(
    state,
    `SYSTEM ${SYSTEMS.indexOf(system) + 1} CHARTED — ${system.name}`,
    wasDark ? 'Lit again beyond the night — the chart holds' : 'A new light on the chart — the expedition pushes on',
  );
  return true;
}

// Salvage at a rumour's lead: fuel and score, and the lead is spent.
export function salvageLead(state) {
  if (!state.lead) return false;
  const rumour = state.rumour;
  state.fuel = Math.min(state.fuelMax, state.fuel + 12);
  state.score += SCORE_SALVAGE;
  logLine(state, `${systemById(state.lead).name} — derelict salvaged, +12 fuel`);
  state.lead = null;
  state.rumour = null;
  state.message = `SALVAGE +12 FUEL · +${SCORE_SALVAGE} SCORE`;
  return rumour;
}

export function showBanner(state, title, sub) {
  state.banner = { title, sub };
  state.bannerUntil = state.animT + 6;
}

// One live tick: the countdown runs, the night swallows its next system, the
// ship drifts along a burn. Shot mode freezes the rules and only the visuals move.
export function tick(state, dt) {
  state.animT += dt;
  if (state.shotMode) return;
  if (state.travelling) {
    state.travelling.progress += dt / 1.6;
    if (state.travelling.progress >= 1) finishTravel(state);
    return;
  }
  state.countdownSec -= dt;
  if (state.countdownSec <= 0) {
    const next = NIGHT_ORDER[state.nightIndex];
    if (next) {
      state.dark.add(next);
      state.nightIndex += 1;
      if (state.charted > 0) state.charted -= 1;
      logLine(state, `${systemById(next).name} — gone dark, the LONG NIGHT advances`);
      state.message = `THE LONG NIGHT TOOK ${systemById(next).name}`;
    }
    state.countdownSec = 300; // five minutes to the next darkening
  }
  if (state.banner && state.animT > state.bannerUntil) state.banner = null;
}

export function countdownText(state) {
  const total = Math.max(0, Math.ceil(state.countdownSec));
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function shipPosition(state) {
  if (state.travelling) {
    const from = systemById(state.travelling.from);
    const to = systemById(state.travelling.to);
    const p = state.travelling.progress;
    const eased = p * p * (3 - 2 * p);
    return {
      x: from.x + (to.x - from.x) * eased,
      y: from.y + (to.y - from.y) * eased - Math.sin(p * Math.PI) * 26,
      angle: Math.atan2(to.y - from.y, to.x - from.x),
      moving: true,
    };
  }
  const at = systemById(state.at);
  return { x: at.x, y: at.y - at.r - 16, angle: -Math.PI / 2 + 0.35, moving: false };
}

export function seedFor(text) {
  return hashString(text);
}
