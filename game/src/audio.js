// audio.js — tiny synthesised sound effects, WebAudio only, no files.
// One job: turn game events into short tones so the game has sound
// without shipping any audio asset. Everything is generated here.

let audioContext = null;
let muted = false;

function ensureContext() {
  if (audioContext) return audioContext;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audioContext = new Ctor();
  return audioContext;
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

/** Play one short tone: frequency in Hz, length in seconds, kind of wave. */
function tone(freq, seconds, type, gainValue, delaySeconds = 0) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume();
  const start = ctx.currentTime + delaySeconds;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

export function playClick() {
  tone(620, 0.07, 'triangle', 0.08);
}

export function playHover() {
  tone(880, 0.04, 'sine', 0.03);
}

export function playPickup() {
  tone(523, 0.09, 'triangle', 0.1);
  tone(784, 0.12, 'triangle', 0.1, 0.08);
}

export function playUnlock() {
  tone(392, 0.1, 'square', 0.06);
  tone(587, 0.14, 'square', 0.06, 0.09);
}

export function playPour() {
  tone(220, 0.35, 'sine', 0.07);
  tone(180, 0.3, 'sine', 0.05, 0.12);
}

export function playStrike() {
  tone(1400, 0.05, 'sawtooth', 0.05);
  tone(900, 0.08, 'sawtooth', 0.04, 0.05);
}

export function playWinChord() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((freq, i) => tone(freq, 0.5, 'triangle', 0.09, i * 0.12));
}

export function playDenied() {
  tone(160, 0.15, 'square', 0.05);
}
