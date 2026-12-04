// STAR CHART — main.js
// One job: boot the game and run the loop. It reads ?shot=cover|contract|ledger|
// discovery (and ?seed=) to stage a screenshot scene, or plays live: click a
// system to plot, Enter to burn, S to scan, L for the ledger.

import { VIEW } from './config.js';
import { newExpedition, tick } from './chart.js';
import { drawFrame, ensureSky } from './render.js';
import { handleClick, handleKey, statusText } from './input.js';
import { stageShot, shotName } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;

canvas.width = VIEW.width;
canvas.height = VIEW.height;

const state = shot ? stageShot(shotName(shot), seed) : newExpedition(seed);
ensureSky(VIEW.width, VIEW.height, seed);

function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW.width / rect.width),
    y: (event.clientY - rect.top) * (VIEW.height / rect.height),
  };
}

canvas.addEventListener('pointerdown', (event) => {
  const p = toCanvas(event);
  handleClick(state, p.x, p.y);
  status.textContent = statusText(state);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') return;
  handleKey(state, event.key);
  status.textContent = statusText(state);
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
    event.preventDefault();
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  tick(state, dt);
  drawFrame(ctx, state, VIEW.width, VIEW.height);
  requestAnimationFrame(frame);
}

status.textContent = statusText(state);
document.title = `STAR CHART — ${state.ship} · Day ${state.day}`;
requestAnimationFrame(frame);
