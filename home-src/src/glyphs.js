// Custom lettering for the word BALL.
// One source of truth: the build injects these outlines into index.html as SVG
// (so the page reads correctly with no JS / no WebGL), and at runtime the same
// outlines become the extruded enamel letters and their physics colliders.
//
// Units: cap height = 100, y points down. A point may carry a third value,
// the fillet radius for that corner.

const D2R = Math.PI / 180;

function arc(cx, cy, r, a0, a1, n = 16) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const a = (a0 + ((a1 - a0) * i) / n) * D2R;
    out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return out;
}

// Right-hand intersection of two circles.
function circleX(c1, r1, c2, r2) {
  const dx = c2[0] - c1[0];
  const dy = c2[1] - c1[1];
  const d = Math.hypot(dx, dy);
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const mx = c1[0] + (a * dx) / d;
  const my = c1[1] + (a * dy) / d;
  const p1 = [mx + (h * dy) / d, my - (h * dx) / d];
  const p2 = [mx - (h * dy) / d, my + (h * dx) / d];
  return p1[0] > p2[0] ? p1 : p2;
}

function fillet(pts) {
  const n = pts.length;
  const out = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const r = p[2] || 0;
    if (!r) {
      out.push([p[0], p[1]]);
      continue;
    }
    const a = pts[(i - 1 + n) % n];
    const b = pts[(i + 1) % n];
    let v1x = a[0] - p[0], v1y = a[1] - p[1];
    let v2x = b[0] - p[0], v2y = b[1] - p[1];
    const l1 = Math.hypot(v1x, v1y), l2 = Math.hypot(v2x, v2y);
    v1x /= l1; v1y /= l1; v2x /= l2; v2y /= l2;
    const ang = Math.acos(Math.max(-1, Math.min(1, v1x * v2x + v1y * v2y)));
    let t = r / Math.tan(ang / 2);
    t = Math.min(t, l1 * 0.45, l2 * 0.45);
    const ax = p[0] + v1x * t, ay = p[1] + v1y * t;
    const bx = p[0] + v2x * t, by = p[1] + v2y * t;
    const S = 5;
    for (let k = 0; k <= S; k++) {
      const u = k / S, w = 1 - u;
      out.push([
        w * w * ax + 2 * w * u * p[0] + u * u * bx,
        w * w * ay + 2 * w * u * p[1] + u * u * by,
      ]);
    }
  }
  return out;
}

function makeB() {
  const c1 = [46, 25], r1 = 25;
  const c2 = [49, 73], r2 = 27;
  const X = circleX(c1, r1, c2, r2);
  const a1 = Math.atan2(X[1] - c1[1], X[0] - c1[0]) / D2R;
  const a2 = Math.atan2(X[1] - c2[1], X[0] - c2[0]) / D2R;
  const outer = [
    [0, 0, 3],
    ...arc(c1[0], c1[1], r1, -90, a1, 14).slice(0, -1),
    [X[0], X[1], 2.5],
    ...arc(c2[0], c2[1], r2, a2, 90, 16).slice(1),
    [0, 100, 3],
  ];
  const top = [[31, 16, 2], ...arc(46, 26, 10, -90, 90, 10), [31, 36, 2]];
  const bot = [[31, 58, 2], ...arc(48, 70, 12, -90, 90, 10), [31, 82, 2]];
  return { w: 76, outer, holes: [top, bot] };
}

const RAW = {
  B: makeB(),
  A: {
    w: 96,
    outer: [
      [0, 100, 2.5], [32, 0, 3], [64, 0, 3], [96, 100, 2.5],
      [69, 100, 2.5], [63.2, 82, 1.5], [32.8, 82, 1.5], [27, 100, 2.5],
    ],
    holes: [[[38.5, 64, 1.5], [48, 34.4, 1.5], [57.5, 64, 1.5]]],
  },
  L: {
    w: 68,
    outer: [[0, 0, 3], [31, 0, 3], [31, 71, 2.5], [68, 71, 3], [68, 100, 3], [0, 100, 3]],
    holes: [],
  },
};

export const GLYPHS = {};
for (const k of Object.keys(RAW)) {
  GLYPHS[k] = {
    w: RAW[k].w,
    outer: fillet(RAW[k].outer),
    holes: RAW[k].holes.map(fillet),
  };
}

// Centre of the A's counter: a marble lives there.
export const A_COUNTER = [48, 54.5];

const f = (n) => Math.round(n * 100) / 100;
const ring = (pts) => 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L') + 'Z';

export function glyphPath(ch) {
  const g = GLYPHS[ch];
  return [ring(g.outer), ...g.holes.map(ring)].join('');
}

export function glyphSVG(ch) {
  const g = GLYPHS[ch];
  return (
    `<svg class="glyph" data-g="${ch}" viewBox="0 0 ${g.w} 100" style="aspect-ratio:${g.w}/100" focusable="false">` +
    `<path fill-rule="evenodd" d="${glyphPath(ch)}"/></svg>`
  );
}
