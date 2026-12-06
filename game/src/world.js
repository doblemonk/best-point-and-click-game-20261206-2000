// The game's state: which screen we are on, what Mira carries, what the
// cat remembers, where Mira is walking, and the clock. One job: state only.
export function freshWorld() {
  return {
    screen: 'title', // 'title' | 'play' | 'win'
    timeMs: 0, // scene clock, advances while playing
    startedAtMs: null, // set on the first action after the title
    clicks: 0,
    mira: { x: 640, y: 620, facing: -1, walking: false, walkTarget: null, pending: null },
    inventory: [], // item ids, in pickup order: 'key', 'oil'
    flags: {
      rugLifted: false, // the key under the rug has been revealed
      keyTaken: false,
      oilTaken: false,
      catMet: false, // the cat has spoken at least once
      lampLit: false,
    },
    dialog: null, // { speaker, text, untilMs } or null
    hover: null, // hotspot id under the mouse, or null
    mouse: { x: 0, y: 0 },
    winAtMs: null,
  };
}

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function addItem(world, id) {
  if (!hasItem(world, id)) world.inventory.push(id);
}

// Mira starts walking toward x; when she arrives, `action` runs.
export function startWalk(world, x, action) {
  world.mira.walkTarget = x;
  world.mira.pending = action;
  world.mira.walking = true;
  world.mira.facing = x < world.mira.x ? -1 : 1;
}

export function updateWalk(world, dtMs) {
  const m = world.mira;
  if (!m.walking || m.walkTarget === null) return;
  const step = (460 * dtMs) / 1000;
  const dx = m.walkTarget - m.x;
  if (Math.abs(dx) <= step) {
    m.x = m.walkTarget;
    m.walking = false;
    m.walkTarget = null;
    const action = m.pending;
    m.pending = null;
    if (action) action();
  } else {
    m.x += Math.sign(dx) * step;
  }
}

export function showDialog(world, speaker, text, nowMs) {
  world.dialog = { speaker, text, untilMs: nowMs + 4200 };
}

export function updateDialog(world, nowMs) {
  if (world.dialog && nowMs > world.dialog.untilMs) world.dialog = null;
}
