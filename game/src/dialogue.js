// Dialogue: every line the game can say, chosen by what Mira has done.
// The cat remembers: its lines change with the key, the oil and the lamp.
export const LINES = {
  intro: {
    speaker: 'Mira',
    text: 'The storm is here, and the great lamp is dark. A ship is out there — I have to light it before it finds the rocks.',
  },
  rugFirst: {
    speaker: 'Mira',
    text: 'Under the rug — a brass key! Grandfather hid it where the draught could not reach it.',
  },
  rugAgain: {
    speaker: 'Mira',
    text: 'Just a rug now. The key is already in my pocket.',
  },
  keyTaken: {
    speaker: 'Mira',
    text: 'Brass key. It fits the lamp’s hatch — I can feel the notches.',
  },
  oilTaken: {
    speaker: 'Mira',
    text: 'Oil can, full. The lamp will drink well tonight.',
  },
  oilAgain: {
    speaker: 'Mira',
    text: 'The shelf holds only dust and the blue jar now.',
  },
  lampLocked: {
    speaker: 'Mira',
    text: 'The lamp’s hatch is locked. It needs a key.',
  },
  lampDry: {
    speaker: 'Mira',
    text: 'The lamp is dry as bone. It needs oil before it can burn.',
  },
  win: {
    speaker: 'Mira',
    text: 'The light is lit! The beam is out over the water — the ship will see it. Grandfather would be proud.',
  },
  catFirst: {
    speaker: 'Sable',
    text: 'Mrrp. The lamp is thirsty — it drinks oil, not rain. And its hatch is locked, if you were wondering.',
  },
  catHasKey: {
    speaker: 'Sable',
    text: 'You found the key! The oil can sits on the shelf, behind the blue jar. I watched Grandfather put it there.',
  },
  catHasOil: {
    speaker: 'Sable',
    text: 'Light it, Mira. The ship is close — I can hear its bell through the storm.',
  },
  catAfterWin: {
    speaker: 'Sable',
    text: 'Mrrp. See? I always said you were a keeper.',
  },
};

// Pick the cat's line from what Mira has already done.
export function catLine(world) {
  if (world.flags.lampLit) return LINES.catAfterWin;
  if (world.inventory.includes('oil')) return LINES.catHasOil;
  if (world.inventory.includes('key')) return LINES.catHasKey;
  return LINES.catFirst;
}
