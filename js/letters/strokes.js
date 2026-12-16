// Stroke templates for upper-case letters.
//
// Each letter is a list of strokes. Each stroke is a list of [x, y] points.
// The letter box is 0..1 on both axes. X goes to the right. Y goes down.
// The stroke order and the stroke direction show how a child must write
// the letter. The tracing game uses this data to draw the guide and the
// arrows. The recognizer uses the same data as its templates.
//
// To add a letter for a new language, add an entry to LETTER_STROKES.

const STEP = 0.04; // Distance between points on a generated line.

/** Make the points of a straight line from (x1, y1) to (x2, y2). */
export function line(x1, y1, x2, y2) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.max(2, Math.ceil(len / STEP) + 1);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
  }
  return pts;
}

/**
 * Make the points of an elliptic arc.
 * Angles are in degrees. 0 is to the right, 90 is down (because Y goes down).
 * The arc goes from startDeg to endDeg in a straight sequence, so
 * 180 -> 0 goes through 90 (the bottom).
 */
export function arc(cx, cy, rx, ry, startDeg, endDeg) {
  const span = Math.abs(endDeg - startDeg) * Math.PI / 180;
  const len = span * (rx + ry) / 2;
  const n = Math.max(3, Math.ceil(len / STEP) + 1);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (startDeg + (endDeg - startDeg) * (i / (n - 1))) * Math.PI / 180;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return pts;
}

/** Join path parts into one stroke. Remove a point that repeats at a joint. */
export function path(...parts) {
  const out = [];
  for (const part of parts) {
    for (const p of part) {
      const last = out[out.length - 1];
      if (last && Math.hypot(last[0] - p[0], last[1] - p[1]) < 1e-6) continue;
      out.push(p);
    }
  }
  return out;
}

/** Make a stroke through a list of corner points. */
function poly(...corners) {
  const parts = [];
  for (let i = 0; i < corners.length - 1; i++) {
    parts.push(line(corners[i][0], corners[i][1], corners[i + 1][0], corners[i + 1][1]));
  }
  return path(...parts);
}

// The ring of O. It starts at the top and goes counter-clockwise.
const ringO = () => arc(0.5, 0.5, 0.4, 0.5, -90, -450);

export const LETTER_STROKES = {
  A: [poly([0.5, 0], [0.1, 1]), poly([0.5, 0], [0.9, 1]), poly([0.26, 0.62], [0.74, 0.62])],
  B: [
    poly([0.2, 0], [0.2, 1]),
    path(line(0.2, 0, 0.58, 0), arc(0.58, 0.25, 0.24, 0.25, -90, 90), line(0.58, 0.5, 0.2, 0.5)),
    path(line(0.2, 0.5, 0.62, 0.5), arc(0.62, 0.75, 0.26, 0.25, -90, 90), line(0.62, 1, 0.2, 1)),
  ],
  C: [arc(0.55, 0.5, 0.42, 0.5, -40, -320)],
  D: [
    poly([0.2, 0], [0.2, 1]),
    path(line(0.2, 0, 0.42, 0), arc(0.42, 0.5, 0.42, 0.5, -90, 90), line(0.42, 1, 0.2, 1)),
  ],
  E: [poly([0.22, 0], [0.22, 1]), poly([0.22, 0], [0.8, 0]), poly([0.22, 0.5], [0.7, 0.5]), poly([0.22, 1], [0.8, 1])],
  F: [poly([0.25, 0], [0.25, 1]), poly([0.25, 0], [0.82, 0]), poly([0.25, 0.48], [0.72, 0.48])],
  G: [path(arc(0.55, 0.5, 0.42, 0.5, -40, -345), line(0.956, 0.63, 0.6, 0.63))],
  H: [poly([0.2, 0], [0.2, 1]), poly([0.8, 0], [0.8, 1]), poly([0.2, 0.5], [0.8, 0.5])],
  I: [poly([0.5, 0], [0.5, 1])],
  J: [path(line(0.7, 0, 0.7, 0.7), arc(0.45, 0.7, 0.25, 0.3, 0, 180))],
  K: [poly([0.22, 0], [0.22, 1]), poly([0.82, 0], [0.22, 0.58]), poly([0.42, 0.4], [0.85, 1])],
  L: [poly([0.25, 0], [0.25, 1], [0.8, 1])],
  M: [poly([0.1, 1], [0.1, 0], [0.5, 0.62], [0.9, 0], [0.9, 1])],
  N: [poly([0.18, 1], [0.18, 0], [0.82, 1], [0.82, 0])],
  O: [ringO()],
  P: [
    poly([0.22, 0], [0.22, 1]),
    path(line(0.22, 0, 0.6, 0), arc(0.6, 0.27, 0.26, 0.27, -90, 90), line(0.6, 0.54, 0.22, 0.54)),
  ],
  Q: [ringO(), poly([0.58, 0.68], [0.95, 1])],
  R: [
    poly([0.22, 0], [0.22, 1]),
    path(line(0.22, 0, 0.6, 0), arc(0.6, 0.27, 0.26, 0.27, -90, 90), line(0.6, 0.54, 0.22, 0.54)),
    poly([0.48, 0.54], [0.86, 1]),
  ],
  S: [path(arc(0.5, 0.25, 0.32, 0.25, -25, -270), arc(0.5, 0.75, 0.34, 0.25, -90, 155))],
  T: [poly([0.1, 0], [0.9, 0]), poly([0.5, 0], [0.5, 1])],
  U: [path(line(0.15, 0, 0.15, 0.6), arc(0.5, 0.6, 0.35, 0.4, 180, 0), line(0.85, 0.6, 0.85, 0))],
  V: [poly([0.1, 0], [0.5, 1], [0.9, 0])],
  W: [poly([0.04, 0], [0.27, 1], [0.5, 0.35], [0.73, 1], [0.96, 0])],
  X: [poly([0.15, 0], [0.85, 1]), poly([0.85, 0], [0.15, 1])],
  Y: [poly([0.12, 0], [0.5, 0.5], [0.5, 1]), poly([0.88, 0], [0.5, 0.5])],
  Z: [poly([0.15, 0], [0.85, 0], [0.15, 1], [0.85, 1])],
  // Nordic letters.
  Æ: [
    poly([0.5, 0], [0.05, 1]),
    poly([0.5, 0], [0.5, 1], [0.95, 1]),
    poly([0.5, 0], [0.95, 0]),
    poly([0.28, 0.55], [0.85, 0.55]),
  ],
  Ø: [ringO(), poly([0.88, 0.02], [0.12, 0.98])],
  Å: [
    arc(0.5, 0.12, 0.12, 0.12, -90, -450),
    poly([0.5, 0.3], [0.12, 1]),
    poly([0.5, 0.3], [0.88, 1]),
    poly([0.29, 0.73], [0.71, 0.73]),
  ],
};

/** Give the strokes of a letter, or null if the letter has no template. */
export function strokesFor(letter) {
  return LETTER_STROKES[letter] || null;
}
