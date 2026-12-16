// Sound and speech.
//
// Speech: the game uses the speech voices of the device (Web Speech API).
// A language pack can also give recorded audio files. If a recorded file
// exists for a key (for example "letter:A" or "word:katt"), the game plays
// the file and does not use the speech voice.
//
// Sound effects: the game makes the sound effects with the Web Audio API,
// so it does not need sound files.

import { lang } from './i18n.js';

let ctx = null;
let enabled = true;
let voice = null;
let voiceChecked = false;
let currentAudio = null;

export function setSoundEnabled(on) {
  enabled = on;
  if (!on) stopSpeech();
}

export function soundEnabled() {
  return enabled;
}

/** Start the audio system. Call this from a tap, because browsers block sound before the first tap. */
export function unlockAudio() {
  if (!ctx && typeof AudioContext !== 'undefined') ctx = new AudioContext();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

// ---------------------------------------------------------------------------
// Speech
// ---------------------------------------------------------------------------

function findVoice() {
  if (typeof speechSynthesis === 'undefined') return null;
  const voices = speechSynthesis.getVoices();
  for (const wanted of lang().speechLangs) {
    const w = wanted.toLowerCase();
    const match = voices.find((v) => v.lang.replace('_', '-').toLowerCase() === w) ||
      voices.find((v) => v.lang.replace('_', '-').toLowerCase().startsWith(w + '-'));
    if (match) return match;
  }
  return null;
}

/** Find the voice again (for example after a change of language). */
export function refreshVoice() {
  voice = findVoice();
  voiceChecked = typeof speechSynthesis !== 'undefined' && speechSynthesis.getVoices().length > 0;
}

if (typeof speechSynthesis !== 'undefined') {
  speechSynthesis.addEventListener?.('voiceschanged', refreshVoice);
}

/** True if the device has a voice for the current language (or if we do not know yet). */
export function hasVoice() {
  if (typeof speechSynthesis === 'undefined') return false;
  if (!voiceChecked) refreshVoice();
  return Boolean(voice) || !voiceChecked;
}

export function stopSpeech() {
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
}

/**
 * Say a text. The key is optional. If the language pack has a recorded file
 * for the key, the game plays the file.
 * Gives a promise that resolves when the speech ends (or after a time limit).
 */
export function speak(text, key) {
  if (!enabled) return Promise.resolve();
  stopSpeech();
  const file = key && lang().audio && lang().audio[key];
  if (file) {
    return new Promise((resolve) => {
      currentAudio = new Audio(file);
      currentAudio.onended = resolve;
      currentAudio.onerror = resolve;
      currentAudio.play().catch(resolve);
    });
  }
  if (!hasVoice()) return Promise.resolve();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = voice ? voice.lang : lang().speechLangs[0];
    if (voice) u.voice = voice;
    u.rate = 0.85; // A little slower for children.
    u.pitch = 1.1;
    const timer = setTimeout(resolve, 4000 + text.length * 120);
    u.onend = () => { clearTimeout(timer); resolve(); };
    u.onerror = () => { clearTimeout(timer); resolve(); };
    speechSynthesis.speak(u);
  });
}

// ---------------------------------------------------------------------------
// Sound effects
// ---------------------------------------------------------------------------

function tone(freq, start, dur, type = 'sine', gain = 0.2, endFreq) {
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(start, dur, gain = 0.25) {
  const t0 = ctx.currentTime + start;
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource();
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = 800;
  g.gain.value = gain;
  src.buffer = buf;
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t0);
}

const EFFECTS = {
  tap: () => tone(660, 0, 0.08, 'triangle', 0.12),
  pop: () => { noise(0, 0.12, 0.35); tone(900, 0, 0.12, 'sine', 0.2, 200); },
  good: () => { tone(523, 0, 0.15, 'triangle'); tone(659, 0.1, 0.15, 'triangle'); tone(784, 0.2, 0.3, 'triangle'); },
  oops: () => { tone(330, 0, 0.15, 'sine', 0.15, 300); tone(262, 0.14, 0.25, 'sine', 0.15, 220); },
  star: () => { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, i * 0.07, 0.25, 'sine', 0.12)); },
  fanfare: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.22, 'square', 0.07));
    tone(1047, 0.5, 0.6, 'triangle', 0.15);
  },
  draw: () => tone(500 + Math.random() * 300, 0, 0.04, 'sine', 0.03),
};

/** Play a sound effect: tap, pop, good, oops, star, fanfare or draw. */
export function sfx(name) {
  if (!enabled) return;
  unlockAudio();
  if (!ctx || !EFFECTS[name]) return;
  try { EFFECTS[name](); } catch { /* Sound is not necessary for the game. */ }
}
