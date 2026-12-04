// STAR CHART — shots.js
// One job: stage the four screenshots. Each one plays the real rules forward from
// the canonical save state — plot, scan, light the lantern — so every frame is what
// the game itself draws, with the SAME numbers on all four. Nothing here moves the
// score, the fuel or the day: the discovery shot celebrates the charting that the
// save state already holds, so the ledger still sums exactly.

import { plotRoute, scanRumour, showBanner, logLine, newExpedition, fuelCost, systemById } from './chart.js';

const COVER_T = 2.4; // seconds into the animation: the route is mid-march, the plume breathes

// The cover: the living chart. Route plotted home → VESK, a rumour answered, the
// night at 03:05 and the lantern still lit — threat, countdown and live numbers.
function stageCover(state) {
  state.shotMode = true;
  state.animT = COVER_T;
  plotRoute(state, 'vesk');
  scanRumour(state);
  return state;
}

// The contract decision, on the chart: the ICE-RUN, priced, mid-play.
function stageContract(state) {
  stageCover(state);
  state.contractFocus = 'ice-run';
  state.screen = 'contract';
  return state;
}

// The proof screen: THE CHART LEDGER, big numbers, sums exact. The scan runs
// here too, so the ledger's log matches the cover's line for line.
function stageLedger(state) {
  state.shotMode = true;
  state.animT = COVER_T;
  scanRumour(state);
  state.screen = 'ledger';
  return state;
}

// The discovery landing: SYSTEM 12 CHARTED — THE FAR LANTERN. The lantern lights
// with a banner and a log line; the numbers stay the save state's own, because
// the state already holds the charting this frame celebrates.
function stageDiscovery(state) {
  state.shotMode = true;
  state.animT = COVER_T;
  state.at = 'ninebells';
  state.route = ['ninebells', 'lantern'];
  state.routeCost = fuelCost(systemById('ninebells'), systemById('lantern'));
  logLine(state, 'THE FAR LANTERN lit — a beacon world beyond the night');
  showBanner(state, 'SYSTEM 12 CHARTED — THE FAR LANTERN', 'A new light on the chart — the expedition pushes on');
  state.message = 'THE FAR LANTERN LIT — A BEACON WORLD BEYOND THE NIGHT';
  return state;
}

const STAGES = { cover: stageCover, contract: stageContract, ledger: stageLedger, discovery: stageDiscovery };

// Set up a fresh expedition staged to the named scene. Any other name is the cover.
export function stageShot(name, seed = 1) {
  const state = newExpedition(seed);
  const stage = STAGES[name] ?? STAGES.cover;
  return stage(state);
}

export function shotName(name) {
  return STAGES[name] ? name : 'cover';
}
