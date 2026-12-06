// shots.js — fixed states for the four screenshots.
// One job: given a shot name from the URL (?shot=cover etc.), put the
// game into one exact, repeatable state, so each screenshot is a real
// render of a known moment. The game itself is unchanged by this file.

import { maraLine, narratorLine } from './dialogue.js';

/** The fixed clock each shot renders at, so flames and beams never move. */
export const SHOT_NOW = 12000;

/** Apply a named shot state to a fresh game state. Returns true if known. */
export function applyShotState(state, name) {
  if (name === 'cover') {
    // Mid-puzzle, the richest frame: oil in the lamp, matches in hand,
    // Mara mid-sentence, two items in the pocket.
    state.screen = 'play';
    state.hasKey = true;
    state.drawerOpen = true;
    state.hasMatches = true;
    state.cupboardUnlocked = true;
    state.hasOil = true;
    state.lampOiled = true;
    state.talkedToMara = true;
    state.selectedItem = 'matches';
    state.dialogueLine = {
      speaker: 'Mara',
      text: 'The lamp is full of oil now. Strike a match, love \u2014 one spark and the light comes home.',
    };
    return true;
  }
  if (name === 'title') {
    state.screen = 'title';
    return true;
  }
  if (name === 'win') {
    // The lamp is lit, the beam sweeps, Mara's closing line shows.
    state.screen = 'win';
    state.hasKey = true;
    state.drawerOpen = true;
    state.hasMatches = true;
    state.cupboardUnlocked = true;
    state.hasOil = true;
    state.lampOiled = true;
    state.lampLit = true;
    state.talkedToMara = true;
    return true;
  }
  if (name === 'early') {
    // Early play: the key just found, Mara remembering it.
    state.screen = 'play';
    state.hasKey = true;
    state.talkedToMara = true;
    state.dialogueLine = maraLine(state);
    return true;
  }
  return false;
}

/** The four shots, in the order they are listed in shots.json. */
export const SHOT_NAMES = ['cover', 'title', 'win', 'early'];

export { narratorLine };
