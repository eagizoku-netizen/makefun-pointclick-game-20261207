[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/eagizoku-netizen/makefun-pointclick-game-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/eagizoku-netizen/makefun-pointclick-game-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# Lamplight at Gull's Rest

A complete point-and-click adventure game, played with mouse and keyboard in a desktop browser, offline, from static files. Dusk is falling on Gull's Rest, and the lighthouse lamp has gone dark. Help Mara Wren, the old keeper, relight it before the fog swallows the ships.

## The story

One room, one evening, one lamp. The brass lamp on the table is cold. The oil can is locked in the cupboard, the key is somewhere on the mantel, and the matches are in the desk drawer. Mara remembers everything you do — talk to her and her lines change as the evening unfolds. Pip the cat remembers nothing, and is very proud of it.

## How to play

- **Explore with the mouse**: hover over things to see what they are; the cursor changes over anything clickable.
- **Click to act**: talk to Mara, open the drawer, take the key, pet the cat, look out at the dark lighthouse.
- **Use items**: click an item in your pocket to pick it up, then click where to use it. The key opens the cupboard, the oil feeds the lamp, a match lights it.
- **Keyboard**: `1`–`3` select pocket items, `T` talk to Mara, `M` mute, `Esc` put an item away, `R` restart.
- **Win**: light the lamp and watch the beam sweep the fog. Click or press `R` to play again.

## How to run it

No build step, no network. Serve `game/` with any static server and open `game/index.html`, or:

```sh
node serve.ts
# open http://localhost:8080
```

## Screenshots

Four real renders of the game, in `screenshots/` (first by name is the cover):

1. `1-cover.jpg` — mid-puzzle: the lamp oiled, matches in hand, Mara mid-sentence, three items in the pocket.
2. `2-title.jpg` — the title screen over the cottage at dusk.
3. `3-win.jpg` — the lamp lit, the beam sweeping the fog.
4. `4-early.jpg` — early play: the brass key just found.

## Structure

- `game/index.html` — the page; a 1280×720 canvas, one module script.
- `game/src/config.js` — canvas size, layout bands, palette, keys.
- `game/src/world.js` — the cottage, its hotspots, and the puzzle state machine.
- `game/src/dialogue.js` — Mara's lines (she remembers) and the narrator's.
- `game/src/inventory.js` — the pocket strip and item icons.
- `game/src/render.js` — all the painted art, drawn in code: room, dusk, Mara, Pip, lamp.
- `game/src/input.js` — mouse and keyboard handling.
- `game/src/audio.js` — synthesised WebAudio effects, no audio files.
- `game/src/shots.js` — fixed states for the four screenshots.
- `game/src/main.js` — boot and game loop.
- `main.ts` — the make.fun hand-in program; copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored library.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `serve.ts` — a tiny static server for local play.

## Entry

Built for the make.fun bounty [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000). MIT licensed.
