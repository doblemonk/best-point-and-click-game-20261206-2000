// Boot and loop: size the canvas, run the clock, paint every frame.
// The ?shot= autopilot stages a fixed state for screenshots; otherwise the
// game starts on its title screen.
import { VIEW, TUNING } from './config.js';
import { freshWorld, updateWalk, updateDialog } from './world.js';
import { render } from './render.js';
import { handleClick, handleMove, handleKey } from './input.js';
import { applyShot } from './shots.js';
import { rainDrops } from './random.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '7');
const rain = rainDrops(seed, TUNING.rainDrops, 600, 390);

const world = freshWorld();
const staged = applyShot(world, params);

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = VIEW.w * dpr;
  canvas.height = VIEW.h * dpr;
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function toScene(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * VIEW.w,
    y: ((e.clientY - r.top) / r.height) * VIEW.h,
  };
}

function describe(world) {
  if (world.screen === 'title') return 'Mira and the Lantern of Tides. Title screen. Click or press Enter to begin.';
  if (world.screen === 'win') return 'The light is lit. The ship is safe. Press R to play again.';
  const items = world.inventory.length ? world.inventory.join(' and ') : 'nothing';
  return `Playing. Mira carries ${items}. ${world.dialog ? world.dialog.speaker + ' says: ' + world.dialog.text : 'Click a glowing outline.'}`;
}

let last = performance.now();
let shotPainted = false;
function frame(now) {
  const dt = Math.min(now - last, 100);
  last = now;
  world.timeMs += dt;
  updateWalk(world, dt);
  updateDialog(world, world.timeMs);
  render(ctx, world, rain);
  canvas.style.cursor = world.hover ? 'pointer' : 'default';
  status.textContent = describe(world);
  if (staged && !shotPainted) {
    shotPainted = true;
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

resize();
window.addEventListener('resize', resize);
canvas.addEventListener('click', (e) => {
  const p = toScene(e);
  handleClick(world, p.x, p.y, world.timeMs);
});
canvas.addEventListener('mousemove', (e) => {
  const p = toScene(e);
  handleMove(world, p.x, p.y);
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === 'r' || e.key === 'R') handleKey(world, e.key, world.timeMs);
});
requestAnimationFrame(frame);
