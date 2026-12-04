// STAR CHART — input.js
// One job: turn clicks and keys into game actions. The hit areas mirror the
// layout render.js draws, so what you see is what you can touch.

import { LAYOUT, SCAN } from './render.js';
import { SYSTEMS } from './config.js';
import {
  systemById, plotRoute, burnRoute, takeContract, refuseContract,
  scanRumour, salvageLead,
} from './chart.js';

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function systemAt(state, x, y) {
  let best = null;
  let bestD = 1e9;
  for (const s of SYSTEMS) {
    const d = Math.hypot(s.x - x, s.y - y);
    if (d < s.r + 14 && d < bestD) {
      best = s;
      bestD = d;
    }
  }
  return best;
}

export function handleClick(state, x, y) {
  // The ledger closes on any click.
  if (state.screen === 'ledger') {
    state.screen = 'chart';
    return;
  }
  // The contract decision: two priced buttons.
  if (state.screen === 'contract') {
    const p = LAYOUT.contractPanel;
    const accept = { x: p.x + 40, y: p.y + p.h - 78, w: 250, h: 48 };
    const decline = { x: p.x + 310, y: p.y + p.h - 78, w: 250, h: 48 };
    if (inRect(x, y, accept)) takeContract(state, state.contractFocus);
    else if (inRect(x, y, decline)) refuseContract(state, state.contractFocus);
    else state.screen = 'chart';
    return;
  }
  // The scan button, left panel (its rect is set by the renderer each frame).
  if (inRect(x, y, SCAN)) {
    if (state.lead) salvageLead(state);
    else scanRumour(state);
    return;
  }
  // A contract card opens its decision.
  const rp = LAYOUT.right;
  let cy = rp.y + 72;
  for (const c of state.contracts) {
    if (inRect(x, y, { x: rp.x + 12, y: cy, w: rp.w - 24, h: 148 })) {
      if (c.status === 'open') {
        state.contractFocus = c.id;
        state.screen = 'contract';
      }
      return;
    }
    cy += 160;
  }
  // A system on the chart: plot the route, or burn if it is already plotted.
  const hit = systemAt(state, x, y);
  if (hit) {
    if (state.route.length === 2 && state.route[1] === hit.id) burnRoute(state);
    else plotRoute(state, hit.id);
  }
}

export function handleKey(state, key) {
  const k = key.toLowerCase();
  if (k === 'escape') {
    state.screen = 'chart';
    state.route = [];
    return;
  }
  if (state.screen === 'ledger') {
    if (k === 'l') state.screen = 'chart';
    return;
  }
  if (state.screen === 'contract') {
    if (k === 'enter' || k === 'y') takeContract(state, state.contractFocus);
    else if (k === 'n') refuseContract(state, state.contractFocus);
    return;
  }
  if (k === 'l') {
    state.screen = 'ledger';
    return;
  }
  if (k === 's') {
    if (state.lead) salvageLead(state);
    else scanRumour(state);
    return;
  }
  if (k === 'enter' || k === ' ') {
    if (state.route.length === 2) burnRoute(state);
    return;
  }
  // Arrow keys step the plot between neighbouring systems.
  const order = ['gate', 'kestrel', 'vesk', 'emberfall', 'halcyon', 'orpheus', 'saltvault', 'threnody', 'ninebells', 'lantern', 'palechoir', 'calder'];
  const at = order.indexOf(state.at);
  if (k === 'arrowright' || k === 'arrowdown') {
    plotRoute(state, order[(at + 1) % order.length]);
  } else if (k === 'arrowleft' || k === 'arrowup') {
    plotRoute(state, order[(at - 1 + order.length) % order.length]);
  }
}

export function statusText(state) {
  if (state.travelling) return `Burning to ${systemById(state.travelling.to).name}…`;
  if (state.route.length === 2) return `Route plotted to ${systemById(state.route[1]).name} — press Enter to burn`;
  return `${state.ship} holding at ${systemById(state.at).name} — click a system to plot a route`;
}
