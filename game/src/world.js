// world.js — the cottage, its hotspots, and the puzzle state.
// One job: know where everything is, what the player has done, and what
// each click should do. Rendering lives in render.js; dialogue in dialogue.js.

import { CANVAS_WIDTH } from './config.js';

// Every clickable thing in the room: a rectangle, a label, and a hint
// shown while hovering. Coordinates are on the 1280x720 stage.
export const HOTSPOTS = [
  {
    id: 'lamp',
    label: 'The brass lamp',
    hint: 'The keeper\u2019s lamp \u2014 cold and dark.',
    rect: { x: 585, y: 300, w: 110, h: 150 },
  },
  {
    id: 'cupboard',
    label: 'The locked cupboard',
    hint: 'A cupboard, locked tight. Something rattles inside.',
    rect: { x: 1065, y: 170, w: 150, h: 300 },
  },
  {
    id: 'drawer',
    label: 'The desk drawer',
    hint: 'The desk drawer \u2014 Mara keeps her matches here.',
    rect: { x: 60, y: 400, w: 150, h: 110 },
  },
  {
    id: 'mara',
    label: 'Mara, the keeper',
    hint: 'Mara Wren, keeper of Gull\u2019s Rest light.',
    rect: { x: 300, y: 180, w: 130, h: 330 },
  },
  {
    id: 'window',
    label: 'The dark lighthouse',
    hint: 'Through the glass: the lighthouse, dark against the dusk.',
    rect: { x: 700, y: 60, w: 330, h: 260 },
  },
  {
    id: 'cat',
    label: 'Pip the cat',
    hint: 'Pip, asleep by the hearth. He knows things.',
    rect: { x: 150, y: 470, w: 130, h: 60 },
  },
  {
    id: 'mantel',
    label: 'The mantelpiece',
    hint: 'Something small and brass glints on the mantel.',
    rect: { x: 60, y: 250, w: 190, h: 60 },
  },
];

// The three items the player can carry. `foundIn` says where each comes from.
export const ITEMS = {
  key: {
    id: 'key',
    name: 'Brass key',
    blurb: 'A small brass key, warm from the mantel.',
  },
  matches: {
    id: 'matches',
    name: 'Matches',
    blurb: 'A box of matches, nearly full.',
  },
  oilcan: {
    id: 'oilcan',
    name: 'Oil can',
    blurb: 'A tin oil can, sloshing full.',
  },
};

/** Fresh puzzle state: nothing found, nothing solved. */
export function newGameState() {
  return {
    screen: 'title', // 'title' | 'play' | 'win'
    hasKey: false,
    drawerOpen: false,
    hasMatches: false,
    cupboardUnlocked: false,
    hasOil: false,
    lampOiled: false,
    lampLit: false,
    talkedToMara: false,
    pettedCat: false,
    selectedItem: null, // item id or null
    hoveredHotspot: null, // hotspot id or null
    dialogueLine: null, // { speaker, text } or null
    message: null, // short toast line shown above the inventory
    messageUntil: 0,
    startedAt: 0,
    winAt: 0,
  };
}

/** The items currently in the player's inventory, in strip order. */
export function inventoryItems(state) {
  const held = [];
  if (state.hasKey) held.push(ITEMS.key);
  if (state.hasMatches) held.push(ITEMS.matches);
  if (state.hasOil) held.push(ITEMS.oilcan);
  return held;
}

/** Find the hotspot under a stage point, or null. Later entries sit on top. */
export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const h = HOTSPOTS[i];
    if (x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) {
      return h;
    }
  }
  return null;
}

/** Where the inventory strip starts, so input and render agree. */
export function inventoryOrigin(state) {
  const items = inventoryItems(state);
  const slot = 56;
  const gap = 12;
  const total = items.length * slot + Math.max(0, items.length - 1) * gap;
  return { x: (CANVAS_WIDTH - total) / 2, slot, gap };
}

/**
 * Apply one click on a hotspot. Returns an event name the caller uses for
 * sound and dialogue: 'talk' | 'pickup' | 'unlock' | 'pour' | 'strike' |
 * 'open' | 'pet' | 'look' | 'denied' | 'none'. The story puzzles live here:
 * key opens the cupboard, oil feeds the lamp, a match lights it.
 */
export function clickHotspot(state, hotspotId, now) {
  const selected = state.selectedItem;
  state.selectedItem = null;

  if (hotspotId === 'mara') {
    state.talkedToMara = true;
    return 'talk';
  }
  if (hotspotId === 'cat') {
    state.pettedCat = true;
    return 'pet';
  }
  if (hotspotId === 'window') return 'look';

  if (hotspotId === 'mantel') {
    if (!state.hasKey) {
      state.hasKey = true;
      return 'pickup';
    }
    return 'look';
  }

  if (hotspotId === 'drawer') {
    if (!state.drawerOpen) {
      state.drawerOpen = true;
      if (!state.hasMatches) {
        state.hasMatches = true;
        return 'pickup';
      }
      return 'open';
    }
    return 'open';
  }

  if (hotspotId === 'cupboard') {
    if (!state.cupboardUnlocked) {
      if (selected === 'key') {
        state.cupboardUnlocked = true;
        state.hasOil = true;
        return 'unlock';
      }
      return 'denied';
    }
    return 'open';
  }

  if (hotspotId === 'lamp') {
    if (state.lampLit) return 'look';
    if (selected === 'oilcan' && !state.lampOiled) {
      state.lampOiled = true;
      return 'pour';
    }
    if (selected === 'matches' && state.lampOiled) {
      state.lampLit = true;
      state.screen = 'win';
      state.winAt = now;
      return 'strike';
    }
    if (selected === 'matches' && !state.lampOiled) return 'denied';
    return 'look';
  }

  return 'none';
}

/** Pick up the brass key from the mantelpiece. */
export function takeKey(state) {
  if (state.hasKey) return false;
  state.hasKey = true;
  return true;
}

/** Short toast line above the inventory, shown for a few seconds. */
export function setMessage(state, text, now, seconds = 4) {
  state.message = text;
  state.messageUntil = now + seconds * 1000;
}
