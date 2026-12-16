// The drawing pad for the tracing game and the drawing game.
//
// The pad has two layers:
//  - an SVG layer at the bottom for the guide (the letter to trace)
//  - a canvas layer at the top for the ink of the child
// The pad gives the strokes in letter-box coordinates (0..1), so the
// recognizer can use them directly.

import { strokesFor } from './letters/strokes.js';
import { strokePath } from './ui.js';
import { sfx } from './audio.js';

const BOX = 0.68; // The part of the pad that the letter box uses.
const VB = 100 / BOX;
const VB_OFF = -(VB - 100) / 2;

export function createPad({ onStrokeStart, onStrokeEnd } = {}) {
  const el = document.createElement('div');
  el.className = 'pad';
  el.innerHTML = `<svg class="pad-guide" viewBox="${VB_OFF} ${VB_OFF} ${VB} ${VB}" aria-hidden="true">
      <line class="pad-line" x1="${VB_OFF}" x2="${VB_OFF + VB}" y1="0" y2="0"/>
      <line class="pad-line mid" x1="${VB_OFF}" x2="${VB_OFF + VB}" y1="50" y2="50"/>
      <line class="pad-line base" x1="${VB_OFF}" x2="${VB_OFF + VB}" y1="100" y2="100"/>
      <g class="guide"></g><g class="hint"></g></svg><canvas></canvas>`;
  const canvas = el.querySelector('canvas');
  const g = canvas.getContext('2d');
  const guide = el.querySelector('.guide');
  const hintLayer = el.querySelector('.hint');
  let strokes = [];
  let current = null;
  let hue = Math.random() * 360;
  let size = 0;
  let enabled = true;
  let hintTimer = null;

  function resize() {
    const r = el.getBoundingClientRect();
    size = r.width;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  }

  // Change a screen position to letter-box coordinates.
  function toBox(e) {
    const r = canvas.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const off = (1 - BOX) / 2;
    return [(px - off) / BOX, (py - off) / BOX];
  }

  function toPx([x, y]) {
    const off = (1 - BOX) / 2;
    return [(x * BOX + off) * size, (y * BOX + off) * size];
  }

  function drawSegment(a, b, h) {
    g.strokeStyle = `hsl(${h} 85% 55%)`;
    g.lineWidth = size * 0.055;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(...toPx(a));
    g.lineTo(...toPx(b));
    g.stroke();
  }

  function redraw() {
    g.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of strokes) {
      for (let i = 1; i < s.points.length; i++) drawSegment(s.points[i - 1], s.points[i], s.hues[i]);
      if (s.points.length === 1) drawSegment(s.points[0], s.points[0], s.hues[0]);
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (!enabled || (current && e.pointerId !== current.id)) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    const p = toBox(e);
    current = { id: e.pointerId, points: [p], hues: [hue] };
    strokes.push(current);
    drawSegment(p, p, hue);
    onStrokeStart?.();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!current || e.pointerId !== current.id) return;
    e.preventDefault();
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of events.length ? events : [e]) {
      const p = toBox(ev);
      const last = current.points[current.points.length - 1];
      if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.006) continue;
      hue = (hue + 2) % 360;
      current.points.push(p);
      current.hues.push(hue);
      drawSegment(last, p, hue);
    }
    if (Math.random() < 0.15) sfx('draw');
  });

  const end = (e) => {
    if (!current || e.pointerId !== current.id) return;
    current = null;
    onStrokeEnd?.(api.strokes());
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  const ro = new ResizeObserver(resize);
  ro.observe(el);

  const api = {
    el,
    /** Give the strokes as lists of [x, y] points. */
    strokes: () => strokes.map((s) => s.points),
    clear() {
      strokes = [];
      current = null;
      redraw();
    },
    setEnabled(on) { enabled = on; },
    /** Show the letter as a guide with numbered start points and arrows. */
    showGuide(letter, { faint = false } = {}) {
      const tmpl = strokesFor(letter) || [];
      guide.innerHTML = tmpl.map((s, i) => {
        const d = strokePath(s);
        const [x, y] = s[0].map((v) => v * 100);
        const k = Math.min(3, s.length - 1);
        const dx = s[k][0] - s[0][0];
        const dy = s[k][1] - s[0][1];
        const ang = Math.atan2(dy, dx) * 180 / Math.PI;
        return `<path class="g-body${faint ? ' faint' : ''}" d="${d}"/>` +
          (faint ? '' : `<path class="g-dash" d="${d}"/>` +
          `<g transform="translate(${x} ${y}) rotate(${ang})"><path class="g-arrow" d="M9 -5 L17 0 L9 5"/></g>` +
          `<circle class="g-start" cx="${x}" cy="${y}" r="6.5"/><text class="g-num" x="${x}" y="${y + 3.6}">${i + 1}</text>`);
      }).join('');
    },
    hideGuide() { guide.innerHTML = ''; },
    /** Move a dot along each stroke, in order, to show how to write the letter. */
    playHint(letter) {
      clearTimeout(hintTimer);
      const tmpl = strokesFor(letter) || [];
      hintLayer.innerHTML = '<circle class="hint-dot" r="7"/>';
      const dot = hintLayer.firstChild;
      let si = 0;
      let pi = 0;
      const step = () => {
        if (si >= tmpl.length) { hintLayer.innerHTML = ''; return; }
        const [x, y] = tmpl[si][pi];
        dot.setAttribute('cx', x * 100);
        dot.setAttribute('cy', y * 100);
        pi++;
        if (pi >= tmpl[si].length) { si++; pi = 0; hintTimer = setTimeout(step, 350); return; }
        hintTimer = setTimeout(step, 28);
      };
      step();
    },
    destroy() {
      clearTimeout(hintTimer);
      ro.disconnect();
    },
  };
  return api;
}
