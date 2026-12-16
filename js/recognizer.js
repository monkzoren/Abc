// Letter shape recognition.
//
// This file has two checks:
//
// 1. scoreTrace() - for the tracing game. The child draws on top of a guide.
//    The check measures how much of the guide the ink covers (coverage) and
//    how much of the ink stays near the guide (precision).
//
// 2. PointCloudRecognizer - for free drawing. The child draws with no guide.
//    This is the "$P point-cloud recognizer" (Vatavu, Anthony and Wobbrock,
//    2012). It does not use stroke order or stroke direction, so it is
//    tolerant of the different ways that children write.
//
// A stroke is a list of points. A point is [x, y]. A drawing is a list of strokes.
// This file has no browser code, so the tests can run it in Node.

const CLOUD_SIZE = 48; // Number of points after resampling.

// ---------------------------------------------------------------------------
// Small geometry helpers
// ---------------------------------------------------------------------------

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function pathLength(points) {
  let d = 0;
  for (let i = 1; i < points.length; i++) {
    if (points[i].id === points[i - 1].id) d += dist(points[i - 1], points[i]);
  }
  return d;
}

/** Make a flat point list with a stroke id on each point. */
function flatten(strokes) {
  const out = [];
  strokes.forEach((stroke, id) => {
    for (const [x, y] of stroke) out.push({ x, y, id });
  });
  return out;
}

/** Resample the points so that they have n points at equal distances. */
function resample(points, n) {
  const total = pathLength(points);
  const out = [{ ...points[0] }];
  if (total === 0) {
    while (out.length < n) out.push({ ...points[0] });
    return out;
  }
  const interval = total / (n - 1);
  let acc = 0;
  const pts = points.map((p) => ({ ...p }));
  for (let i = 1; i < pts.length; i++) {
    if (pts[i].id !== pts[i - 1].id) continue;
    const d = dist(pts[i - 1], pts[i]);
    if (acc + d >= interval && d > 0) {
      const t = (interval - acc) / d;
      const q = {
        x: pts[i - 1].x + t * (pts[i].x - pts[i - 1].x),
        y: pts[i - 1].y + t * (pts[i].y - pts[i - 1].y),
        id: pts[i].id,
      };
      out.push(q);
      pts.splice(i, 0, q); // The new point is the start of the next segment.
      acc = 0;
    } else {
      acc += d;
    }
  }
  // Rounding errors can make the list one point too short.
  while (out.length < n) out.push({ ...pts[pts.length - 1] });
  return out.slice(0, n);
}

/** Scale the cloud to a unit box. Keep the aspect ratio. */
function scale(points) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of points) {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
  }
  const size = Math.max(maxX - minX, maxY - minY) || 1;
  return points.map((p) => ({ x: (p.x - minX) / size, y: (p.y - minY) / size, id: p.id }));
}

/** Move the centroid of the cloud to (0, 0). */
function translateToOrigin(points) {
  let cx = 0, cy = 0;
  for (const p of points) { cx += p.x; cy += p.y; }
  cx /= points.length; cy /= points.length;
  return points.map((p) => ({ x: p.x - cx, y: p.y - cy, id: p.id }));
}

/** Change a drawing into a normalized point cloud. */
export function normalize(strokes, n = CLOUD_SIZE) {
  const usable = strokes.filter((s) => s.length > 0);
  if (usable.length === 0) return null;
  return translateToOrigin(scale(resample(flatten(usable), n)));
}

function cloudDistance(points, template, start) {
  const n = points.length;
  const matched = new Array(n).fill(false);
  let sum = 0;
  let i = start;
  do {
    let index = -1;
    let min = Infinity;
    for (let j = 0; j < n; j++) {
      if (matched[j]) continue;
      const d = dist(points[i], template[j]);
      if (d < min) { min = d; index = j; }
    }
    matched[index] = true;
    const weight = 1 - ((i - start + n) % n) / n;
    sum += weight * min;
    i = (i + 1) % n;
  } while (i !== start);
  return sum;
}

function greedyCloudMatch(points, template) {
  const n = points.length;
  const step = Math.floor(Math.pow(n, 0.5));
  let min = Infinity;
  for (let i = 0; i < n; i += step) {
    const d1 = cloudDistance(points, template, i);
    const d2 = cloudDistance(template, points, i);
    min = Math.min(min, d1, d2);
  }
  return min;
}

/**
 * The $P recognizer. Add templates with addTemplate(). Then call
 * recognize() with a drawing. The result is a list of candidates, with
 * the best match first. A low distance is a good match.
 */
export class PointCloudRecognizer {
  constructor() {
    this.templates = [];
  }

  addTemplate(name, strokes) {
    const cloud = normalize(strokes);
    if (cloud) this.templates.push({ name, cloud });
  }

  recognize(strokes) {
    const cloud = normalize(strokes);
    if (!cloud) return [];
    const best = new Map();
    for (const t of this.templates) {
      const d = greedyCloudMatch(cloud, t.cloud);
      if (!best.has(t.name) || d < best.get(t.name)) best.set(t.name, d);
    }
    return [...best.entries()]
      .map(([name, distance]) => ({ name, distance }))
      .sort((a, b) => a.distance - b.distance);
  }
}

/**
 * Make a recognizer for a set of letters.
 * strokesFor(letter) must give the template strokes for each letter.
 */
export function makeLetterRecognizer(letters, strokesFor) {
  const r = new PointCloudRecognizer();
  for (const letter of letters) {
    const strokes = strokesFor(letter);
    if (strokes) r.addTemplate(letter, strokes);
  }
  return r;
}

/**
 * Decide if a free drawing is the target letter.
 * We accept the target if it is the best match. We also accept it if it is
 * very near the best match, because the drawings of children are not exact.
 */
export function judgeDrawing(recognizer, strokes, target, closeRatio = 1.12) {
  const results = recognizer.recognize(strokes);
  if (results.length === 0) return { ok: false, best: null, results };
  const best = results[0];
  const own = results.find((r) => r.name === target);
  const ok = best.name === target || (own && own.distance <= best.distance * closeRatio);
  return { ok: Boolean(ok), best: best.name, results };
}

// ---------------------------------------------------------------------------
// Tracing check
// ---------------------------------------------------------------------------

function segmentDistance(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function distanceToStrokes(p, strokes) {
  let min = Infinity;
  for (const s of strokes) {
    if (s.length === 1) min = Math.min(min, Math.hypot(p[0] - s[0][0], p[1] - s[0][1]));
    for (let i = 1; i < s.length; i++) min = Math.min(min, segmentDistance(p, s[i - 1], s[i]));
  }
  return min;
}

/** Give points at equal distances along each stroke of the template. */
export function samplePoints(strokes, spacing = 0.03) {
  const out = [];
  for (const s of strokes) {
    out.push(s[0]);
    let carry = 0;
    for (let i = 1; i < s.length; i++) {
      const [x1, y1] = s[i - 1];
      const [x2, y2] = s[i];
      const seg = Math.hypot(x2 - x1, y2 - y1);
      let d = spacing - carry;
      while (d <= seg) {
        const t = d / seg;
        out.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
        d += spacing;
      }
      carry = seg - (d - spacing);
    }
  }
  return out;
}

/**
 * Score a traced drawing against the template of a letter.
 * All coordinates are in the 0..1 letter box.
 * The result has:
 *   coverage  - part of the guide that has ink near it (0..1)
 *   precision - part of the ink that is near the guide (0..1)
 *   ok        - true when the trace is good
 */
export function scoreTrace(template, strokes, opts = {}) {
  const tolerance = opts.tolerance ?? 0.13;
  const minCoverage = opts.minCoverage ?? 0.85;
  const minPrecision = opts.minPrecision ?? 0.75;
  const ink = samplePoints(strokes.filter((s) => s.length > 0), 0.02);
  if (ink.length === 0) return { coverage: 0, precision: 0, ok: false };
  const guide = samplePoints(template);
  const covered = guide.filter((g) => distanceToStrokes(g, strokes) <= tolerance).length;
  const near = ink.filter((p) => distanceToStrokes(p, template) <= tolerance * 1.4).length;
  const coverage = covered / guide.length;
  const precision = near / ink.length;
  return { coverage, precision, ok: coverage >= minCoverage && precision >= minPrecision };
}
