// main.js — the entry point: boot, game loop, shot mode.
// One job: own the canvas, the animation frame, and the top-level wiring
// between input.js, world.js and render.js. All game rules live elsewhere.

import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { newGameState } from './world.js';
import { drawFrame } from './render.js';
import { stagePoint, cursorFor, handleClick, handleWinClick, handleHover, handleKey } from './input.js';
import { applyShotState, SHOT_NOW } from './shots.js';
import { maraLine } from './dialogue.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// Collect page errors so the screenshot driver can report them.
window.__errors = [];
window.addEventListener('error', (event) => {
  window.__errors.push(String(event.message || event.error));
});

let state = newGameState();
let shotMode = null; // shot name from ?shot=, or null in normal play
let shotReady = false;

// Read-only handle for automated play-testing (never used by the game).
Object.defineProperty(window, '__gameState', { get: () => state });

function restartGame(now) {
  state = newGameState();
  state.screen = 'play';
  state.startedAt = now;
  state.talkedToMara = true;
  state.dialogueLine = maraLine(state);
}

/** Read ?shot=<name> once at boot; shot mode freezes the clock and labels. */
function readShotParam() {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot');
  if (!name) return null;
  if (!applyShotState(state, name)) return null;
  return name;
}

shotMode = readShotParam();

/** One animation frame: draw the current state, then signal readiness. */
function frame(now) {
  const clock = shotMode ? SHOT_NOW : now;
  drawFrame(ctx, state, clock, shotMode !== null);
  if (shotMode && !shotReady) {
    shotReady = true;
    window.__shotReady = true;
  }
  if (!shotMode) requestAnimationFrame(frame);
}

canvas.addEventListener('mousemove', (event) => {
  const p = stagePoint(canvas, event);
  handleHover(state, p.x, p.y);
  canvas.style.cursor = cursorFor(state, p.x, p.y);
});

canvas.addEventListener('click', (event) => {
  if (shotMode) return; // screenshots are staged, not played
  const p = stagePoint(canvas, event);
  const now = performance.now();
  if (state.screen === 'win') {
    handleWinClick(state, now);
  } else {
    handleClick(state, p.x, p.y, now);
  }
});

window.addEventListener('keydown', (event) => {
  if (shotMode) return;
  handleKey(state, event.key, performance.now(), () => restartGame(performance.now()));
});

// Keep the stage crisp on high-density screens without changing its size.
function fitCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS_WIDTH, window.innerHeight / CANVAS_HEIGHT, 1.4);
  canvas.style.width = `${Math.floor(CANVAS_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_HEIGHT * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

if (shotMode) {
  frame(SHOT_NOW);
} else {
  requestAnimationFrame(frame);
}
