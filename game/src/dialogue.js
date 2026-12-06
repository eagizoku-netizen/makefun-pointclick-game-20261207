// dialogue.js — every spoken line in the game.
// One job: choose what Mara (and the narrator) says, from what the player
// has already done. Mara remembers: her lines change after the key, the
// oil, the lighting, and after the lamp is lit.

/** Mara's greeting and progress lines, picked by game state. */
export function maraLine(state) {
  if (state.lampLit) {
    return {
      speaker: 'Mara',
      text: 'There she burns! The light is lit \u2014 thank you, traveller. Gull\u2019s Rest shines again.',
    };
  }
  if (state.lampOiled) {
    return {
      speaker: 'Mara',
      text: 'The lamp is full of oil now. Strike a match, love \u2014 one spark and the light comes home.',
    };
  }
  if (state.hasOil) {
    return {
      speaker: 'Mara',
      text: 'Oil! Pour it into the lamp, careful \u2014 she\u2019s been thirsty all evening.',
    };
  }
  if (state.cupboardUnlocked) {
    return {
      speaker: 'Mara',
      text: 'The cupboard\u2019s open at last. Take the oil can \u2014 the lamp is waiting.',
    };
  }
  if (state.hasKey) {
    return {
      speaker: 'Mara',
      text: 'You found my brass key! The cupboard\u2019s been locked since spring \u2014 the oil is inside.',
    };
  }
  if (state.hasMatches) {
    return {
      speaker: 'Mara',
      text: 'Matches, good. But a dry lamp won\u2019t burn \u2014 we need oil from the locked cupboard first.',
    };
  }
  if (state.talkedToMara) {
    return {
      speaker: 'Mara',
      text: 'The oil can is locked in the cupboard, and the key is somewhere on the mantel. Start there.',
    };
  }
  return {
    speaker: 'Mara',
    text: 'The lamp\u2019s gone dark, and the ships are out there in the fog. Will you help an old keeper?',
  };
}

/** Narrator lines for looking, petting, and locked doors. */
export function narratorLine(kind) {
  if (kind === 'look-lamp') {
    return { speaker: '', text: 'A fine brass lamp, cold and dark. It needs oil \u2014 and then a flame.' };
  }
  if (kind === 'look-window') {
    return { speaker: '', text: 'Through the glass: the lighthouse stands dark, and the fog is rolling in off the sea.' };
  }
  if (kind === 'look-mantel') {
    return { speaker: '', text: 'The mantel holds a clock, a shell, and \u2014 nothing else now. The key is gone.' };
  }
  if (kind === 'pet-cat') {
    return { speaker: '', text: 'Pip purrs, stretches, and goes straight back to sleep. Some help he is.' };
  }
  if (kind === 'denied-cupboard') {
    return { speaker: '', text: 'Locked. The keyhole is brass, small, and shaped like a gull.' };
  }
  if (kind === 'denied-matches') {
    return { speaker: '', text: 'A match won\u2019t light a dry lamp. It needs oil first.' };
  }
  if (kind === 'denied-wrong-item') {
    return { speaker: '', text: 'That won\u2019t work here.' };
  }
  if (kind === 'pickup-key') {
    return { speaker: '', text: 'You take the small brass key from the mantel. It is warm, as if it was waiting.' };
  }
  if (kind === 'pickup-matches') {
    return { speaker: '', text: 'You open the drawer and take the box of matches.' };
  }
  if (kind === 'unlock') {
    return { speaker: '', text: 'The key turns with a soft click. Inside: a tin oil can, sloshing full.' };
  }
  if (kind === 'pour') {
    return { speaker: '', text: 'You pour the oil into the lamp. It glugs, settles, and waits for a spark.' };
  }
  if (kind === 'strike') {
    return { speaker: '', text: 'The match flares \u2014 and the lamp catches! Light spills across the room.' };
  }
  if (kind === 'open-drawer') {
    return { speaker: '', text: 'The drawer is open. The matches are already in your pocket.' };
  }
  if (kind === 'open-cupboard') {
    return { speaker: '', text: 'The cupboard stands open. The oil can is already in your hands.' };
  }
  return { speaker: '', text: '' };
}

/** The title screen's one-line story hook. */
export const TITLE_HOOK = 'Dusk is falling on Gull\u2019s Rest, and the lighthouse lamp has gone dark.';

/** The win screen's closing line. */
export const WIN_LINE = 'The beam sweeps the fog, the ships turn for home, and Mara pours two cups of tea.';
