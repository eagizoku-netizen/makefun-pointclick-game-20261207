// input.js — mouse and keyboard handling.
// One job: turn clicks, hovers and keys into game actions, using the
// puzzle rules in world.js and the lines in dialogue.js. It never draws.

import { hotspotAt, inventoryItems, clickHotspot, setMessage } from './world.js';
import { itemAt } from './inventory.js';
import { maraLine, narratorLine } from './dialogue.js';
import { KEYS } from './config.js';
import {
  playClick,
  playHover,
  playPickup,
  playUnlock,
  playPour,
  playStrike,
  playWinChord,
  playDenied,
  toggleMute,
} from './audio.js';

/** Convert a pointer event to stage coordinates (the canvas is 1280x720). */
export function stagePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

/** What the cursor should look like over a stage point. */
export function cursorFor(state, x, y) {
  if (state.screen !== 'play') return 'pointer';
  if (itemAt(state, x, y)) return 'pointer';
  if (hotspotAt(x, y)) return 'pointer';
  return 'default';
}

/** Pick the dialogue or narrator line for a click event, and say it. */
function sayForEvent(state, event, usedItem) {
  if (event === 'talk') state.dialogueLine = maraLine(state);
  else if (event === 'pet') state.dialogueLine = narratorLine('pet-cat');
  else if (event === 'look') state.dialogueLine = narratorLine('look-window');
  else if (event === 'pickup') {
    if (state.hasMatches && !state.hasOil) state.dialogueLine = narratorLine('pickup-matches');
    else state.dialogueLine = narratorLine('pickup-key');
  } else if (event === 'unlock') state.dialogueLine = narratorLine('unlock');
  else if (event === 'pour') state.dialogueLine = narratorLine('pour');
  else if (event === 'strike') state.dialogueLine = narratorLine('strike');
  else if (event === 'open') {
    state.dialogueLine = state.drawerOpen && !state.cupboardUnlocked
      ? narratorLine('open-drawer')
      : narratorLine('open-cupboard');
  } else if (event === 'denied') {
    state.dialogueLine = usedItem === 'matches'
      ? narratorLine('denied-matches')
      : narratorLine('denied-cupboard');
  }
}

/** Play the sound that fits a click event. */
function soundForEvent(event) {
  if (event === 'pickup') playPickup();
  else if (event === 'unlock') playUnlock();
  else if (event === 'pour') playPour();
  else if (event === 'strike') {
    playStrike();
    playWinChord();
  } else if (event === 'denied') playDenied();
  else if (event === 'talk' || event === 'pet' || event === 'look' || event === 'open') playClick();
}

/**
 * Handle one click on the stage. `now` is the clock in ms. Returns true
 * when the click did something the game should react to.
 */
export function handleClick(state, x, y, now) {
  if (state.screen === 'title') {
    state.screen = 'play';
    state.startedAt = now;
    state.dialogueLine = maraLine(state);
    playClick();
    return true;
  }
  if (state.screen === 'win') {
    return false; // the main loop restarts on click; see handleWinClick.
  }

  // Inventory first: clicking a carried item selects or deselects it.
  const itemId = itemAt(state, x, y);
  if (itemId) {
    state.selectedItem = state.selectedItem === itemId ? null : itemId;
    playClick();
    return true;
  }

  const hotspot = hotspotAt(x, y);
  if (!hotspot) {
    state.selectedItem = null;
    return false;
  }

  const usedItem = state.selectedItem; // clickHotspot clears the selection
  const event = clickHotspot(state, hotspot.id, now);
  if (event === 'none') return false;
  if (event === 'look' && hotspot.id === 'lamp') {
    state.dialogueLine = narratorLine('look-lamp');
  } else if (event === 'look' && hotspot.id === 'mantel') {
    state.dialogueLine = narratorLine('look-mantel');
  } else {
    sayForEvent(state, event, usedItem);
  }
  if (event === 'denied' && hotspot.id === 'cupboard' && usedItem) {
    setMessage(state, 'That doesn\u2019t fit the cupboard lock.', now);
  }
  soundForEvent(event);
  return true;
}

/** A click on the win screen restarts the game. */
export function handleWinClick(state, now) {
  const fresh = {
    screen: 'play',
    startedAt: now,
    dialogueLine: maraLine({ ...state, lampLit: false, lampOiled: false, hasOil: false, cupboardUnlocked: false, hasKey: false, hasMatches: false, talkedToMara: true }),
  };
  Object.assign(state, fresh, {
    hasKey: false,
    drawerOpen: false,
    hasMatches: false,
    cupboardUnlocked: false,
    hasOil: false,
    lampOiled: false,
    lampLit: false,
    talkedToMara: true,
    pettedCat: false,
    selectedItem: null,
    hoveredHotspot: null,
    message: null,
    messageUntil: 0,
    winAt: 0,
  });
  playClick();
}

/** Hover: remember which hotspot is under the mouse, for the highlight. */
export function handleHover(state, x, y) {
  const hotspot = hotspotAt(x, y);
  const id = hotspot ? hotspot.id : null;
  if (id !== state.hoveredHotspot) {
    state.hoveredHotspot = id;
    if (id) playHover();
  }
  return id;
}

/**
 * Handle one key press. `restart` is a callback the main loop supplies
 * (it rebuilds the state); `talkNow` opens Mara's current line.
 */
export function handleKey(state, key, now, restart) {
  if (key === KEYS.restart) {
    restart();
    return true;
  }
  if (state.screen !== 'play') return false;
  if (key === KEYS.mute) {
    toggleMute();
    setMessage(state, 'Sound off', now, 2);
    return true;
  }
  if (key === KEYS.deselect) {
    state.selectedItem = null;
    return true;
  }
  if (key === KEYS.talk) {
    state.talkedToMara = true;
    state.dialogueLine = maraLine(state);
    playClick();
    return true;
  }
  // Number keys 1-3 select inventory slots.
  const slot = Number.parseInt(key, 10);
  if (slot >= 1 && slot <= 3) {
    const items = inventoryItems(state);
    const item = items[slot - 1];
    if (item) {
      state.selectedItem = state.selectedItem === item.id ? null : item.id;
      playClick();
      return true;
    }
  }
  return false;
}
