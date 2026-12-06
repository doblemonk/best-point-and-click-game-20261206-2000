// Input: mouse and keyboard. Clicking a hotspot makes Mira walk to it and
// then use it; hovering names it beside the cursor. One job: turn input
// into game actions, never draw anything.
import { HOTSPOTS } from './config.js';
import { addItem, hasItem, showDialog, startWalk } from './world.js';
import { LINES, catLine } from './dialogue.js';
import { blip, chime, thud } from './audio.js';

function hotspotAt(x, y) {
  return HOTSPOTS.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
}

function useHotspot(world, id, nowMs) {
  const w = world;
  if (w.startedAtMs === null) w.startedAtMs = nowMs;
  w.clicks += 1;
  if (id === 'rug') {
    if (!w.flags.rugLifted) {
      w.flags.rugLifted = true;
      showDialog(w, LINES.rugFirst.speaker, LINES.rugFirst.text, nowMs);
      chime();
    } else if (!w.flags.keyTaken) {
      w.flags.keyTaken = true;
      addItem(w, 'key');
      showDialog(w, LINES.keyTaken.speaker, LINES.keyTaken.text, nowMs);
      chime();
    } else {
      showDialog(w, LINES.rugAgain.speaker, LINES.rugAgain.text, nowMs);
      blip();
    }
    return;
  }
  if (id === 'cat') {
    w.flags.catMet = true;
    const line = catLine(w);
    showDialog(w, line.speaker, line.text, nowMs);
    blip();
    return;
  }
  if (id === 'oil') {
    if (!w.flags.oilTaken) {
      w.flags.oilTaken = true;
      addItem(w, 'oil');
      showDialog(w, LINES.oilTaken.speaker, LINES.oilTaken.text, nowMs);
      chime();
    } else {
      showDialog(w, LINES.oilAgain.speaker, LINES.oilAgain.text, nowMs);
      blip();
    }
    return;
  }
  if (id === 'lamp') {
    if (!hasItem(w, 'key')) {
      showDialog(w, LINES.lampLocked.speaker, LINES.lampLocked.text, nowMs);
      thud();
    } else if (!hasItem(w, 'oil')) {
      showDialog(w, LINES.lampDry.speaker, LINES.lampDry.text, nowMs);
      thud();
    } else {
      w.flags.lampLit = true;
      w.winAtMs = nowMs;
      w.screen = 'win';
      showDialog(w, LINES.win.speaker, LINES.win.text, nowMs);
      chime();
    }
    return;
  }
}

// A click in scene space. On the title screen any click begins; in play,
// a hotspot click walks Mira there first.
export function handleClick(world, x, y, nowMs) {
  if (world.screen === 'title') {
    world.screen = 'play';
    showDialog(world, LINES.intro.speaker, LINES.intro.text, nowMs);
    blip();
    return;
  }
  if (world.screen === 'win') return;
  const h = hotspotAt(x, y);
  if (!h) return;
  startWalk(world, h.walkX, () => useHotspot(world, h.id, nowMs));
}

export function handleMove(world, x, y) {
  world.mouse.x = x;
  world.mouse.y = y;
  if (world.screen !== 'play') {
    world.hover = null;
    return;
  }
  const h = hotspotAt(x, y);
  world.hover = h ? h.id : null;
}

export function handleKey(world, key, nowMs) {
  if (key === 'Enter' && world.screen === 'title') {
    world.screen = 'play';
    showDialog(world, LINES.intro.speaker, LINES.intro.text, nowMs);
    blip();
    return;
  }
  if ((key === 'r' || key === 'R') && world.screen !== 'title') {
    const keep = world;
    const fresh = {
      screen: 'play',
      timeMs: keep.timeMs,
      startedAtMs: null,
      clicks: 0,
      mira: { x: 640, y: 620, facing: -1, walking: false, walkTarget: null, pending: null },
      inventory: [],
      flags: { rugLifted: false, keyTaken: false, oilTaken: false, catMet: false, lampLit: false },
      dialog: null,
      hover: null,
      mouse: keep.mouse,
      winAtMs: null,
    };
    Object.assign(world, fresh);
    showDialog(world, LINES.intro.speaker, LINES.intro.text, nowMs);
    blip();
  }
}
