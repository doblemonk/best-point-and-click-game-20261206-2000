// Screenshot autopilot: ?shot=start|cover|play|end&seed=N drives the game
// into a fixed state and raises window.__shotReady once it is painted.
// These are real renders of the game's own code, staged the way a player
// would reach them.
import { LINES } from './dialogue.js';
import { addItem, showDialog } from './world.js';

export function applyShot(world, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  const now = world.timeMs;
  if (shot === 'start') {
    world.screen = 'title';
  } else if (shot === 'cover') {
    // The fullest frame: both objects in the pocket, the cat talking,
    // Mira at the lamp, hotspots on.
    world.screen = 'play';
    world.flags.rugLifted = true;
    world.flags.keyTaken = true;
    world.flags.oilTaken = true;
    addItem(world, 'key');
    addItem(world, 'oil');
    world.mira.x = 480;
    world.mira.facing = 1;
    world.startedAtMs = 0;
    world.clicks = 3;
    showDialog(world, LINES.catHasOil.speaker, LINES.catHasOil.text, now);
  } else if (shot === 'play') {
    // Mid-puzzle: the key is found, the cat points at the shelf.
    world.screen = 'play';
    world.flags.rugLifted = true;
    world.flags.keyTaken = true;
    addItem(world, 'key');
    world.mira.x = 300;
    world.mira.facing = 1;
    world.startedAtMs = 0;
    world.clicks = 2;
    showDialog(world, LINES.catHasKey.speaker, LINES.catHasKey.text, now);
  } else if (shot === 'end') {
    // The win: lamp lit, beam out, ship turning away.
    world.screen = 'win';
    world.flags.rugLifted = true;
    world.flags.keyTaken = true;
    world.flags.oilTaken = true;
    world.flags.lampLit = true;
    addItem(world, 'key');
    addItem(world, 'oil');
    world.mira.x = 480;
    world.mira.facing = 1;
    world.startedAtMs = 0;
    world.winAtMs = 74000;
    world.timeMs = 74000;
    world.clicks = 4;
    showDialog(world, LINES.win.speaker, LINES.win.text, now);
  } else {
    return false;
  }
  return true;
}
