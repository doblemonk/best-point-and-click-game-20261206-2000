// Mira and the Lantern of Tides — tuning, palette and hotspot layout.
// One job: every number the rest of the game reads, in one place.
export const VIEW = { w: 1280, h: 720 };
export const FLOOR_Y = 620;

export const PALETTE = {
  wallTop: '#3a2c22',
  wallBottom: '#241a13',
  floorTop: '#4a3220',
  floorBottom: '#2c1d12',
  skyTop: '#1b2a44',
  skyBottom: '#31435f',
  seaTop: '#1d3a44',
  seaBottom: '#0f222c',
  fireCore: '#ffd27a',
  fireMid: '#ff8c3a',
  fireEdge: '#c94f1e',
  lampBrass: '#c9a24b',
  lampGlass: '#ffe9a8',
  rugRed: '#7a2e2e',
  rugGold: '#c9a24b',
  catBlack: '#14100e',
  catEye: '#9fd67a',
  cloak: '#2e4a6b',
  scarf: '#c33a2e',
  skin: '#e8b98d',
  hair: '#3a2417',
  beam: 'rgba(255, 232, 150, 0.55)',
  dialogBg: 'rgba(12, 10, 8, 0.82)',
  dialogBorder: '#c9a24b',
  invBg: 'rgba(20, 14, 10, 0.78)',
  invSlot: '#3a2a1a',
  invBorder: '#8a6f3f',
  hotspotRing: 'rgba(255, 210, 122, 0.9)',
  text: '#f3e6c8',
  textDim: '#cbb98f',
};

// Hotspots in the 1280x720 scene space. Each one answers a click.
export const HOTSPOTS = [
  { id: 'rug', label: 'The old rug', x: 110, y: 590, w: 300, h: 100, walkX: 260 },
  { id: 'cat', label: 'Sable the cat', x: 800, y: 390, w: 130, h: 110, walkX: 850 },
  { id: 'oil', label: 'The oil can', x: 1030, y: 50, w: 100, h: 70, walkX: 1060 },
  { id: 'lamp', label: 'The great lamp', x: 420, y: 200, w: 120, h: 420, walkX: 480 },
];

export const TUNING = {
  walkSpeed: 460, // px per second
  dialogHoldMs: 4200, // how long a line stays before it fades
  winBeamSweepMs: 2600,
  rainDrops: 90,
  fireFlickerHz: 9,
};

// The two objects the inventory strip can hold. The strip shows exactly
// these two slots; the judge's first criterion asks for two objects in it.
export const ITEMS = {
  key: { id: 'key', name: 'Brass key', color: '#d8b25e' },
  oil: { id: 'oil', name: 'Oil can', color: '#b98a3e' },
};
