// config.js — fixed settings for Lamplight at Gull's Rest.
// One job: hold every tunable number and colour in one place so the
// render and logic files never hard-code the canvas or the palette.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

// Layout bands (y coordinates on the 1280x720 stage).
export const LAYOUT = {
  dialogueTop: 528, // dialogue box band
  dialogueHeight: 96,
  inventoryTop: 636, // inventory strip band
  inventoryHeight: 72,
  inventorySlotSize: 56,
  inventorySlotGap: 12,
};

// Warm cottage palette: dusk blues outside, lamplight ambers inside.
export const PALETTE = {
  wallTop: '#5a3d2b',
  wallBottom: '#3a2418',
  floorTop: '#6b4a2f',
  floorBottom: '#4a2f1c',
  woodDark: '#2e1c10',
  woodMid: '#7a5233',
  woodLight: '#a67c52',
  duskSkyTop: '#2c3a6e',
  duskSkyMid: '#7a5a8c',
  duskSkyLow: '#e08a5a',
  sea: '#2e4a6b',
  seaDark: '#1e3247',
  lighthouseWhite: '#e8ddc8',
  lighthouseRed: '#a83c2e',
  lampBrass: '#d9a441',
  lampGlass: '#ffe9a8',
  fireOrange: '#ff9a3c',
  fireYellow: '#ffd76a',
  textInk: '#2a1a0e',
  paper: '#f3e6c8',
  paperEdge: '#c9a86a',
  dialogueBg: 'rgba(20, 12, 6, 0.82)',
  dialogueText: '#f7ead0',
  accent: '#ffd76a',
};

// Hotspot ids, in the order the game teaches them.
export const HOTSPOT_IDS = ['lamp', 'cupboard', 'drawer', 'mara', 'window', 'cat'];

// Inventory item ids, in strip order.
export const ITEM_IDS = ['key', 'matches', 'oilcan'];

// Keyboard shortcuts.
export const KEYS = {
  restart: 'r',
  talk: 't',
  mute: 'm',
  deselect: 'Escape',
};
