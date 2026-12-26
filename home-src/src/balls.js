// Every ball has its own material. Every texture is painted procedurally on a
// canvas at boot, so nothing is fetched and there are no image assets.
import * as THREE from 'three';

/* ---------- tiny seeded noise ---------- */
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const PERM = new Uint8Array(512);
{
  const r = rng(7);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
}
const h3 = (x, y, z) => PERM[PERM[PERM[x & 255] + (y & 255)] + (z & 255)] / 255;
const sm = (t) => t * t * (3 - 2 * t);
function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = sm(x - xi), yf = sm(y - yi), zf = sm(z - zi);
  const l = (a, b, t) => a + (b - a) * t;
  return l(
    l(l(h3(xi, yi, zi), h3(xi + 1, yi, zi), xf), l(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), xf), yf),
    l(l(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), xf), l(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), xf), yf),
    zf,
  );
}
function fbm(x, y, z, oct = 4) {
  let a = 0.5, s = 0, n = 0;
  for (let i = 0; i < oct; i++) { s += a * noise3(x, y, z); n += a; x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5; }
  return s / n;
}

/* ---------- sphere <-> canvas mapping (matches THREE.SphereGeometry) ---------- */
const TAU = Math.PI * 2;
function uvToDir(u, v) { // v: 0 top .. 1 bottom
  const st = Math.sin(v * Math.PI);
  return [-Math.cos(u * TAU) * st, Math.cos(v * Math.PI), Math.sin(u * TAU) * st];
}
function dirToUV(x, y, z) {
  let phi = Math.atan2(z, -x);
  if (phi < 0) phi += TAU;
  return [phi / TAU, Math.acos(Math.max(-1, Math.min(1, y))) / Math.PI];
}
// A point on the camera-facing side: degrees right / up from the front centre.
function front(axDeg, ayDeg, W, H) {
  const ax = (axDeg * Math.PI) / 180, ay = (ayDeg * Math.PI) / 180;
  const rho = Math.hypot(ax, ay);
  const t = Math.atan2(ay, ax);
  const s = Math.sin(rho);
  const [u, v] = dirToUV(Math.cos(t) * s, Math.sin(t) * s, Math.cos(rho));
  return [u * W, v * H];
}
function capPath(ctx, cx, cy, rho, W, H, n = 40) {
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU;
    const [x, y] = front(cx + Math.cos(a) * rho, cy + Math.sin(a) * rho, W, H);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}
function frontLine(ctx, pts, W, H) {
  ctx.beginPath();
  pts.forEach((p, i) => {
    const [x, y] = front(p[0], p[1], W, H);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}
function tex(c, color = true, aniso = 4) {
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  t.wrapS = THREE.RepeatWrapping;
  return t;
}
const hex = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function perPixel(W, H, fn) {
  const [c, ctx] = canvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const v = (y + 0.5) / H;
    for (let x = 0; x < W; x++) {
      const p = uvToDir((x + 0.5) / W, v);
      const col = fn(p[0], p[1], p[2], v);
      const i = (y * W + x) * 4;
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return [c, ctx];
}

/* ---------- 1. plasticine (Squiggle3D) ---------- */
function clayTextures() {
  const W = 768, H = 384;
  const teal = hex(0x1c7f8a), light = hex(0x49b3ad), cream = hex(0xf3e2bd), navy = hex(0x10384f), pink = hex(0xf0a0a0);
  const [c, ctx] = perPixel(W, H, (x, y, z) => {
    const w = fbm(x * 1.5 + 3, y * 1.5, z * 1.5, 3);
    const m = Math.sin((y * 1.9 + x * 0.6 + w * 4.2) * 3.1);
    const t = (m + 1) / 2;
    let col = mix(teal, light, sstep(0.25, 0.75, t));
    col = mix(col, cream, sstep(0.86, 0.93, t));
    col = mix(col, navy, 1 - sstep(0.05, 0.13, t));
    const p = Math.sin((x * 2.1 - z * 1.3 + w * 3.0) * 2.3);
    col = mix(col, pink, sstep(0.95, 0.985, p) * 0.9);
    return col;
  });
  // the doodle, pressed into the clay
  const sq = [];
  for (let i = 0; i <= 60; i++) {
    const s = i / 60;
    sq.push([-34 + 68 * s + 7 * Math.sin(s * 9.5 * Math.PI), 15 * Math.sin(s * 5 * Math.PI) * (0.6 + 0.4 * Math.sin(s * Math.PI))]);
  }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  frontLine(ctx, sq, W, H); ctx.strokeStyle = 'rgba(8,36,50,.85)'; ctx.lineWidth = 9; ctx.stroke();
  frontLine(ctx, sq.map((p) => [p[0] + 0.8, p[1] - 1.2]), W, H); ctx.strokeStyle = 'rgba(150,225,215,.55)'; ctx.lineWidth = 2; ctx.stroke();

  const [b, bctx] = perPixel(W, H, (x, y, z) => {
    const n = fbm(x * 9, y * 9, z * 9, 3);
    const ridge = Math.abs(Math.sin((fbm(x * 2.2, y * 2.2, z * 2.2, 2) * 26))); // thumbprint whorls
    const g = 120 + n * 70 + ridge * 26;
    return [g, g, g];
  });
  bctx.lineCap = 'round'; bctx.lineJoin = 'round';
  frontLine(bctx, sq, W, H); bctx.strokeStyle = 'rgb(20,20,20)'; bctx.lineWidth = 9; bctx.stroke();
  return { map: tex(c), bump: tex(b, false) };
}

/* ---------- 2. bakelite telephone (Transom) ---------- */
function phoneTexture() {
  const W = 1024, H = 512;
  const [c, ctx] = canvas(W, H);
  ctx.fillStyle = '#15100e'; ctx.fillRect(0, 0, W, H);
  const r = rng(21);
  for (let i = 0; i < 26; i++) { // bakelite mottle
    const x = r() * W, y = r() * H, rad = 40 + r() * 120;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, 'rgba(92,44,24,.34)'); g.addColorStop(1, 'rgba(92,44,24,0)');
    ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  const ivory = '#f2e6cb';
  capPath(ctx, 0, 0, 45, W, H); ctx.fillStyle = '#1d1512'; ctx.fill();
  ctx.strokeStyle = ivory; ctx.lineWidth = 3; ctx.stroke();
  capPath(ctx, 0, 0, 41, W, H); ctx.strokeStyle = 'rgba(242,230,203,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  for (let i = 0; i < 10; i++) { // finger holes
    const a = ((-55 - i * 29) * Math.PI) / 180;
    const cx = Math.cos(a) * 29, cy = Math.sin(a) * 29;
    capPath(ctx, cx, cy, 6.6, W, H, 24); ctx.fillStyle = ivory; ctx.fill();
    capPath(ctx, cx - 0.9, cy + 0.9, 6.6, W, H, 24); ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 2.5; ctx.stroke();
  }
  frontLine(ctx, [[27 * Math.cos(-0.42), 27 * Math.sin(-0.42)], [40 * Math.cos(-0.42), 40 * Math.sin(-0.42)]], W, H);
  ctx.strokeStyle = ivory; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke(); // finger stop
  capPath(ctx, 0, 0, 15, W, H); ctx.fillStyle = ivory; ctx.fill();
  capPath(ctx, 0, 0, 11, W, H); ctx.strokeStyle = '#b63a1d'; ctx.lineWidth = 4; ctx.stroke();
  capPath(ctx, 0, 0, 3, W, H, 16); ctx.fillStyle = '#b63a1d'; ctx.fill();
  // earpiece perforations on the far side
  ctx.fillStyle = '#000';
  for (let ring = 1; ring <= 3; ring++) {
    const n = ring * 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + ring;
      const [x, y] = front(Math.cos(a) * ring * 8, Math.sin(a) * ring * 8, W, H);
      ctx.beginPath(); ctx.arc((x + W / 2) % W, y, 5, 0, TAU); ctx.fill();
    }
  }
  return tex(c, true, 8);
}

/* ---------- 3. ledger paper (DropAgent) ---------- */
function ledgerTexture() {
  const W = 1024, H = 512;
  const [c, ctx] = canvas(W, H);
  ctx.fillStyle = '#e6edd6'; ctx.fillRect(0, 0, W, H);
  const r = rng(5);
  for (let i = 0; i < 2600; i++) { ctx.fillStyle = `rgba(90,110,70,${r() * 0.07})`; ctx.fillRect(r() * W, r() * H, 2 + r() * 3, 1.5); }
  const rows = 22;
  for (let i = 1; i < rows; i++) {
    const y = (i / rows) * H;
    ctx.fillStyle = i % 4 === 0 ? 'rgba(38,112,82,.95)' : 'rgba(64,138,104,.6)';
    ctx.fillRect(0, y - (i % 4 === 0 ? 1.5 : 0.8), W, i % 4 === 0 ? 3 : 1.6);
  }
  for (let i = 0; i < 16; i++) { ctx.fillStyle = 'rgba(64,138,104,.4)'; ctx.fillRect((i / 16) * W, H * 0.12, 1.5, H * 0.76); }
  for (const u of [0.105, 0.605]) { ctx.fillStyle = '#c2452d'; ctx.fillRect(u * W, H * 0.1, 2.5, H * 0.8); ctx.fillRect(u * W + 7, H * 0.1, 2.5, H * 0.8); }
  ctx.fillStyle = 'rgba(34,48,42,.78)'; // entries
  for (let row = 3; row < rows - 3; row++) {
    for (let col = 0; col < 16; col++) {
      if (r() < 0.45) continue;
      const w = 12 + r() * 30;
      ctx.fillRect(((col + 1) / 16) * W - w - 6, (row / rows) * H + 7, w, 5);
    }
  }
  // the stamp
  ctx.save();
  capPath(ctx, 0, 0, 27, W, H); ctx.fillStyle = 'rgba(232,240,220,.92)'; ctx.fill();
  ctx.strokeStyle = '#1d7a4c'; ctx.lineWidth = 9; ctx.stroke();
  capPath(ctx, 0, 0, 22, W, H); ctx.lineWidth = 2; ctx.stroke();
  frontLine(ctx, [[-12, 0], [-4, -10], [13, 12]], W, H);
  ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
  return tex(c, true, 8);
}

/* ---------- 4. yuzu (Capybara Sensei) ---------- */
function yuzuTextures() {
  const W = 768, H = 384;
  const y1 = hex(0xf0b90c), y2 = hex(0xfbd84a), og = hex(0xe89a12), gr = hex(0x5b7f2c), gd = hex(0x38531b);
  const [c, ctx] = perPixel(W, H, (x, y, z, v) => {
    const n = fbm(x * 2.4, y * 2.4, z * 2.4, 3);
    let col = mix(y1, y2, sstep(0.3, 0.7, n));
    col = mix(col, og, sstep(0.62, 0.8, fbm(x * 1.3 + 9, y * 1.3, z * 1.3, 2)) * 0.5);
    const th = v * Math.PI; // angle from the stem
    const lon = Math.atan2(z, x);
    const star = 0.2 + 0.075 * Math.cos(5 * lon);
    col = mix(col, hex(0xc2bf3a), (1 - sstep(star, star + 0.5, th)) * 0.55);
    col = mix(col, gr, 1 - sstep(star - 0.02, star + 0.02, th));
    col = mix(col, gd, 1 - sstep(0.05, 0.1, th));
    if (th > Math.PI - 0.07) col = mix(col, hex(0x8a6a1a), 0.8);
    return col;
  });
  const [b, bctx] = canvas(W, H);
  bctx.fillStyle = 'rgb(150,150,150)'; bctx.fillRect(0, 0, W, H);
  const r = rng(11);
  for (let i = 0; i < 1500; i++) {
    const zz = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - zz * zz);
    const [u, v] = dirToUV(Math.cos(a) * s, zz, Math.sin(a) * s);
    const stretch = 1 / Math.max(0.25, Math.sin(v * Math.PI));
    const rad = 1.6 + r() * 1.8;
    bctx.fillStyle = 'rgba(30,30,30,.8)';
    bctx.beginPath(); bctx.ellipse(u * W, v * H, rad * stretch, rad, 0, 0, TAU); bctx.fill();
    ctx.fillStyle = 'rgba(196,128,0,.35)';
    ctx.beginPath(); ctx.ellipse(u * W, v * H, rad * stretch, rad, 0, 0, TAU); ctx.fill();
  }
  return { map: tex(c), bump: tex(b, false) };
}

/* ---------- 5. mirror tiles (Photomosaic) ---------- */
export const MIRROR_SEG = [26, 15];
function mirrorTexture() {
  const [sx, sy] = MIRROR_SEG, cell = 20;
  const [c, ctx] = canvas(sx * cell, sy * cell);
  const r = rng(3);
  ctx.fillStyle = '#2a2622'; ctx.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < sy; y++) for (let x = 0; x < sx; x++) {
    const g = 205 + r() * 50;
    ctx.fillStyle = `rgb(${g},${g},${g + 2})`;
    ctx.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
  }
  const t = tex(c, true, 8);
  return t;
}
export function mirrorFacets() {
  const [sx, sy] = MIRROR_SEG;
  const out = [];
  for (let iy = 0; iy < sy; iy++) for (let ix = 0; ix < sx; ix++) {
    out.push(new THREE.Vector3(...uvToDir((ix + 0.5) / sx, (iy + 0.5) / sy)));
  }
  return out;
}

/* ---------- 6. drive platter (SynoGet) ---------- */
function platterTextures() {
  const W = 512, H = 512;
  const [c, ctx] = canvas(W, H);
  const [rc, rctx] = canvas(W, H);
  const r = rng(17);
  for (let y = 0; y < H; y++) {
    const v = y / H;
    const th = v * 180;
    let g = 196 + Math.sin(th * 2.4) * 16 + (r() - 0.5) * 30; // data tracks
    let rough = 70 + (r() - 0.5) * 50;
    if (Math.round(th) % 14 === 0) { g -= 60; rough = 150; }
    let col = [g, g + 2, g + 6];
    if (th < 33 || th > 147) { col = [38, 40, 44]; rough = 120; }           // spindle hub
    if ((th > 33 && th < 36.5) || (th > 143.5 && th < 147)) { col = [210, 170, 92]; rough = 60; } // brass clamp ring
    if (th < 9 || th > 171) { col = [205, 208, 212]; rough = 40; }
    ctx.fillStyle = `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`; ctx.fillRect(0, y, W, 1);
    rctx.fillStyle = `rgb(0,${Math.max(20, Math.min(255, rough)) | 0},0)`; rctx.fillRect(0, y, W, 1);
  }
  // clamp screws on the hub
  for (let i = 0; i < 6; i++) {
    for (const v of [0.125, 0.875]) {
      ctx.fillStyle = '#c9ccd0';
      ctx.beginPath(); ctx.ellipse(((i + 0.5) / 6) * W, v * H, 16, 6, 0, 0, TAU); ctx.fill();
    }
  }
  const [e, ectx] = canvas(W, H);
  ectx.fillStyle = '#000'; ectx.fillRect(0, 0, W, H);
  ectx.fillStyle = '#39ff8a';
  ectx.beginPath(); ectx.ellipse(W * 0.25, H * 0.155, 12, 5, 0, 0, TAU); ectx.fill();
  return { map: tex(c), rough: tex(rc, false), emissive: tex(e) };
}

/* ---------- 7. black lacquer with a pink stripe (Sable) ---------- */
function sableTexture() {
  const W = 1024, H = 512;
  const [c, ctx] = perPixel(W, H, (x, y, z) => {
    const n = fbm(x * 3, y * 3, z * 3, 3);
    const base = 12 + n * 14;
    return [base * 1.1, base * 0.95, base];
  });
  // A hot-pink equator band, wrapping all the way round.
  ctx.fillStyle = '#ff3e8a';
  ctx.fillRect(0, H * 0.46, W, H * 0.08);
  ctx.fillStyle = 'rgba(255,255,255,.22)';
  ctx.fillRect(0, H * 0.475, W, H * 0.018);
  // The Sable mark on the front: white square, black rule, pink stripe, black s.
  const s = 148;
  ctx.save();
  ctx.translate(W * 0.25 - s / 2, H * 0.5 - s / 2);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = '#111'; ctx.lineWidth = 9; ctx.strokeRect(4.5, 4.5, s - 9, s - 9);
  ctx.fillStyle = '#ff3e8a'; ctx.fillRect(18, 88, s - 36, 34);
  ctx.fillStyle = '#111';
  ctx.font = '900 118px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('s', s / 2, s / 2 - 2);
  ctx.restore();
  return tex(c, true, 8);
}

/* ---------- 8. ink-black with a scallop badge (Fuelstride) ---------- */
function fuelstrideTexture() {
  const W = 1024, H = 512;
  const [c, ctx] = perPixel(W, H, (x, y, z) => {
    const n = fbm(x * 2.6 + 4, y * 2.6, z * 2.6, 3);
    let col = mix(hex(0x070b09), hex(0x101a16), sstep(0.25, 0.75, n));
    // a faint Dusk-violet glow on the far side, as if the badge were lighting the ink
    const sheen = sstep(0.55, 0.85, fbm(x * 1.4 + 11, y * 1.4, z * 1.4, 2));
    col = mix(col, hex(0x1a1430), sheen * 0.35);
    return col;
  });
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // energy arcs around the badge: Fuel orange and Dusk violet
  const arc = (a0, a1, rho, color, width) => {
    const pts = [];
    for (let i = 0; i <= 32; i++) {
      const a = ((a0 + ((a1 - a0) * i) / 32) * Math.PI) / 180;
      pts.push([Math.cos(a) * rho, Math.sin(a) * rho]);
    }
    frontLine(ctx, pts, W, H);
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  };
  arc(22, 120, 50, '#FF6B2C', 7);
  arc(202, 300, 50, '#6C4DF4', 6);
  // The scalloped badge: 12 lobes, the same shape as the app's ScallopShape.
  const scallop = (cy, R, fill, stroke) => {
    ctx.beginPath();
    const steps = 12 * 24;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const rr = R * (1 - 0.24 * (1 - Math.cos(12 * a)) / 2);
      const [x, y] = front(Math.cos(a) * rr, cy + Math.sin(a) * rr, W, H);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.stroke(); }
  };
  scallop(-2.2, 41, 'rgba(0,0,0,.5)');
  scallop(0, 41, '#00C48C', 'rgba(255,255,255,.2)');
  // the double-chevron mark, in chalk white
  const chev = (x0, x1) => {
    ctx.beginPath();
    frontLine(ctx, [[x0, 15], [x1, 0], [x0, -15]], W, H);
    ctx.strokeStyle = '#f7fbf9'; ctx.lineWidth = 10; ctx.stroke();
  };
  chev(-16, -2);
  chev(0, 14);
  return tex(c, true, 8);
}

/* ---------- 9. indigo noren cloth with a vermilion band (Hanasu) ---------- */
function hanasuTextures() {
  const W = 768, H = 384;
  const indigo = hex(0x1f3763), deep = hex(0x162848), mid = hex(0x2b4a82), thread = hex(0x6f86b4);
  const [c, ctx] = perPixel(W, H, (x, y, z) => {
    const n = fbm(x * 3.2 + 2, y * 3.2, z * 3.2, 2);
    let col = mix(deep, indigo, sstep(0.25, 0.75, n));
    // woven cloth: fine warp and weft threads catching the light
    const warp = Math.sin((x * 31 + y * 4 + z * 8) * TAU);
    const weft = Math.sin((y * 47 - x * 3 + z * 5) * TAU);
    const weave = (warp * 0.55 + weft * 0.45) * 0.5 + 0.5;
    col = mix(col, mid, sstep(0.62, 0.88, weave) * 0.35);
    col = mix(col, deep, sstep(0.72, 0.94, n * 0.6 + weave * 0.4) * 0.22);
    col = mix(col, thread, sstep(0.9, 0.99, noise3(x * 11, y * 11, z * 11)) * 0.25);
    return col;
  });
  // The noren from the app icon, painted on the front: three white curtain panels
  // hanging from a vermilion rod.
  const s = 138, x0 = W * 0.25 - s / 2, y0 = H * 0.5 - s / 2;
  ctx.save();
  ctx.translate(x0, y0);
  const k = s / 512;
  ctx.scale(k, k);
  ctx.fillStyle = 'rgba(8, 14, 30, .35)'; // shadow under the cloth
  ctx.beginPath();
  ctx.roundRect(96, 158, 100, 214, 12);
  ctx.roundRect(314, 158, 104, 214, 12);
  ctx.roundRect(206, 158, 100, 140, 12);
  ctx.fill();
  ctx.fillStyle = '#f7f5ee';
  ctx.beginPath(); ctx.roundRect(92, 154, 104, 218, [0, 0, 12, 12]); ctx.fill();
  ctx.beginPath(); ctx.roundRect(316, 154, 100, 218, [0, 0, 12, 12]); ctx.fill();
  ctx.beginPath(); // the middle panel is cut up in a split at the bottom
  ctx.moveTo(206, 154); ctx.lineTo(306, 154); ctx.lineTo(306, 286);
  ctx.quadraticCurveTo(306, 298, 294, 298); ctx.lineTo(274, 298);
  ctx.lineTo(256, 318); ctx.lineTo(244, 336); ctx.lineTo(240, 298);
  ctx.lineTo(218, 298); ctx.quadraticCurveTo(206, 298, 206, 286);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(108, 118, 138, .25)'; ctx.lineWidth = 3; // soft folds
  for (const fx of [128, 160, 238, 272, 348, 382]) {
    ctx.beginPath(); ctx.moveTo(fx, 172); ctx.lineTo(fx, 340); ctx.stroke();
  }
  ctx.fillStyle = '#c5371b';
  ctx.beginPath(); ctx.roundRect(72, 112, 368, 26, 13); ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, .18)';
  ctx.beginPath(); ctx.roundRect(92, 116, 328, 5, 2.5); ctx.fill();
  ctx.restore();

  const [b, bctx] = perPixel(W, H, (x, y, z) => {
    const weave = (Math.sin(x * 380) * Math.sin(y * 300) + 1) * 0.5;
    const g = 128 + (weave - 0.5) * 70 + (noise3(x * 14, y * 14, z * 14) - 0.5) * 40;
    return [g, g, g];
  });
  return { map: tex(c, true, 8), bump: tex(b, false, 8) };
}

/* ---------- 10. paper-white folded card with a red seal on a green mat (Popfold) ---------- */
function popfoldTextures() {
  const W = 768, H = 384;
  const paper = hex(0xfaf7f0), paperShade = hex(0xebe5d6), paperLight = hex(0xfffdf8);
  const green = hex(0x2f6b55), deep = hex(0x285c49);
  const [c, ctx] = perPixel(W, H, (x, y, z, v) => {
    const grain = fbm(x * 7 + 3, y * 7, z * 7, 2);
    const fibre = noise3(x * 23, y * 23, z * 23);
    let col = mix(paperShade, paperLight, sstep(0.25, 0.8, grain * 0.7 + fibre * 0.3));
    col = mix(col, paper, 0.55);
    if (v > 0.665) { // a cutting-mat green band under the card, with a faint grid
      const mat = mix(deep, green, sstep(0.2, 0.8, grain));
      col = mix(col, mat, sstep(0.665, 0.68, v));
    }
    return col;
  });
  // cutting-mat grid on the green band
  ctx.save();
  ctx.beginPath(); ctx.rect(0, H * 0.67, W, H * 0.33); ctx.clip();
  ctx.strokeStyle = 'rgba(250, 247, 240, .22)'; ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 48) { ctx.beginPath(); ctx.moveTo(x, H * 0.665); ctx.lineTo(x, H); ctx.stroke(); }
  for (let ry = H * 0.665 + 28; ry < H; ry += 44) { ctx.beginPath(); ctx.moveTo(0, ry); ctx.lineTo(W, ry); ctx.stroke(); }
  ctx.restore();
  // edge shadow where the paper meets the mat, and the indigo fold down the front
  ctx.fillStyle = 'rgba(26, 54, 44, .35)'; ctx.fillRect(0, H * 0.665, W, 4);
  ctx.strokeStyle = '#24406e'; ctx.lineCap = 'round';
  frontLine(ctx, [[0, -46], [0, 46]], W, H);
  ctx.lineWidth = 9; ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, .5)'; ctx.lineWidth = 2;
  frontLine(ctx, [[2.2, -46], [2.2, 46]], W, H); ctx.stroke();
  // the red seal from the site's icon, stuck over the fold
  const s = 104, x0 = W * 0.25 - s / 2, y0 = H * 0.44 - s / 2;
  ctx.save();
  ctx.translate(x0, y0);
  ctx.scale(s / 32, s / 32);
  ctx.fillStyle = 'rgba(70, 20, 10, .18)'; ctx.beginPath(); ctx.arc(16, 16.6, 15.5, 0, TAU); ctx.fill();
  ctx.fillStyle = '#d9381e'; ctx.beginPath(); ctx.arc(16, 16, 15, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fffefb';
  ctx.beginPath(); ctx.moveTo(9, 8.5); ctx.lineTo(23, 7); ctx.lineTo(23, 15.2); ctx.lineTo(9, 15.2); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(9, 16.8); ctx.lineTo(23, 16.8); ctx.lineTo(20.5, 25); ctx.lineTo(9, 23.5); ctx.closePath(); ctx.fill();
  ctx.restore();
  // paper grain, mat grain and the crease in the bump map
  const [b, bctx] = perPixel(W, H, (x, y, z, v) => {
    const g = 128 + (fbm(x * 12, y * 12, z * 12, 2) - 0.5) * 90 + (noise3(x * 40, y * 40, z * 40) - 0.5) * 28;
    const k = v > 0.665 ? 0.8 : 1;
    return [g * k, g * k, g * k];
  });
  bctx.strokeStyle = 'rgba(30,30,30,.75)'; bctx.lineCap = 'round';
  frontLine(bctx, [[0, -46], [0, 46]], W, H); bctx.lineWidth = 7; bctx.stroke();
  return { map: tex(c, true, 8), bump: tex(b, false, 8) };
}

/* ---------- the marble stuck in the A ---------- */
function marbleTexture() {
  const [c, ctx] = perPixel(256, 128, (x, y, z) => {
    const w = fbm(x * 2, y * 2, z * 2, 2);
    const s = Math.sin((x * 3 + y * 1.5 + w * 3) * 2.2);
    return mix(hex(0xc0c0c0), hex(0x008080), sstep(0.2, 0.5, s));
  });
  return tex(c);
}

/* ---------- build ---------- */
function yuzuGeometry() {
  const ws = 48, hs = 32;
  const g = new THREE.SphereGeometry(1, ws, hs);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const lon = Math.atan2(z, x);
    const k = 1 + 0.05 * (fbm(x * 1.7 + 4, y * 1.7, z * 1.7, 2) - 0.5) * 2 + 0.018 * Math.cos(lon * 9) * (1 - y * y);
    const dimple = 1 - 0.1 * Math.exp(-((1 - y) * (1 - y)) / 0.012) - 0.05 * Math.exp(-((1 + y) * (1 + y)) / 0.01);
    pos.setXYZ(i, x * k, y * k * 0.9 * dimple, z * k);
  }
  g.computeVertexNormals();
  const nor = g.attributes.normal;
  for (let iy = 0; iy <= hs; iy++) { // weld the normals along the seam
    const a = iy * (ws + 1), b = a + ws;
    const nx = nor.getX(a) + nor.getX(b), ny = nor.getY(a) + nor.getY(b), nz = nor.getZ(a) + nor.getZ(b);
    const l = Math.hypot(nx, ny, nz) || 1;
    nor.setXYZ(a, nx / l, ny / l, nz / l); nor.setXYZ(b, nx / l, ny / l, nz / l);
  }
  return g;
}

const euler = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));

export function buildBall(kind) {
  const sphere = () => new THREE.SphereGeometry(1, 56, 36);
  let geo, mat, q0 = new THREE.Quaternion(), extra = null;
  if (kind === 'clay') {
    const t = clayTextures();
    geo = sphere();
    mat = new THREE.MeshStandardMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 2.2, roughness: 0.8, envMapIntensity: 0.55 });
    q0 = euler(-0.25, 0.3, -0.2);
  } else if (kind === 'phone') {
    geo = sphere();
    mat = new THREE.MeshPhysicalMaterial({ map: phoneTexture(), roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.25 });
    q0 = euler(-0.42, -0.38, 0.1);
  } else if (kind === 'ledger') {
    geo = sphere();
    mat = new THREE.MeshStandardMaterial({ map: ledgerTexture(), roughness: 0.74, envMapIntensity: 0.5 });
    q0 = euler(-0.3, 0.42, 0.14);
  } else if (kind === 'yuzu') {
    const t = yuzuTextures();
    geo = yuzuGeometry();
    mat = new THREE.MeshStandardMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 1.6, roughness: 0.5, envMapIntensity: 0.7 });
    q0 = euler(0.95, 0, -0.5);
    extra = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.1, 8), new THREE.MeshStandardMaterial({ color: 0x4a3a1c, roughness: 0.9 }));
    extra.position.y = 0.84;
  } else if (kind === 'mirror') {
    geo = new THREE.SphereGeometry(1, MIRROR_SEG[0], MIRROR_SEG[1]);
    mat = new THREE.MeshStandardMaterial({ map: mirrorTexture(), metalness: 1, roughness: 0.06, flatShading: true, envMapIntensity: 2.3 });
    q0 = euler(0.5, 0.2, 0.3);
  } else if (kind === 'platter') {
    const t = platterTextures();
    geo = sphere();
    mat = new THREE.MeshStandardMaterial({
      map: t.map, roughnessMap: t.rough, roughness: 1, metalness: 0.95, envMapIntensity: 1.35,
      emissive: 0xffffff, emissiveMap: t.emissive, emissiveIntensity: 1.4,
    });
    q0 = euler(1.02, 0, 0.42);
  } else if (kind === 'sable') {
    geo = sphere();
    mat = new THREE.MeshPhysicalMaterial({
      map: sableTexture(), roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.3,
    });
    q0 = euler(0.12, 0.1, 0.06);
  } else if (kind === 'fuelstride') {
    geo = sphere();
    mat = new THREE.MeshPhysicalMaterial({
      map: fuelstrideTexture(), roughness: 0.24, clearcoat: 0.85, clearcoatRoughness: 0.12, envMapIntensity: 1.15,
    });
    q0 = euler(0.1, 0.12, 0.04);
  } else if (kind === 'hanasu') {
    const t = hanasuTextures();
    geo = sphere();
    mat = new THREE.MeshPhysicalMaterial({
      map: t.map, bumpMap: t.bump, bumpScale: 1.1, roughness: 0.86,
      sheen: 0.55, sheenColor: new THREE.Color(0x8ea2cf), sheenRoughness: 0.6, envMapIntensity: 0.55,
    });
    q0 = euler(0.12, 0.16, 0.05);
  } else if (kind === 'popfold') {
    const t = popfoldTextures();
    geo = sphere();
    mat = new THREE.MeshPhysicalMaterial({
      map: t.map, bumpMap: t.bump, bumpScale: 0.9, roughness: 0.72,
      sheen: 0.25, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.6, envMapIntensity: 0.6,
    });
    q0 = euler(0.1, 0.12, 0.04);
  } else if (kind === 'pearl') {
    geo = sphere();
    mat = new THREE.MeshPhysicalMaterial({
      color: 0xf6efe4, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.18, envMapIntensity: 1.15,
      iridescence: 0.75, iridescenceIOR: 1.5, iridescenceThicknessRange: [180, 420],
      sheen: 0.6, sheenColor: new THREE.Color(0xffd9d2), sheenRoughness: 0.4,
    });
    q0 = euler(0.5, 0.15, 0.45);
    // a thin gold band round its middle
    extra = new THREE.Mesh(new THREE.TorusGeometry(0.985, 0.05, 12, 64), new THREE.MeshStandardMaterial({ color: 0xd9a938, metalness: 1, roughness: 0.22, envMapIntensity: 1.5 }));
    extra.rotation.x = Math.PI / 2;
    extra.castShadow = true;
  } else { // marble
    geo = new THREE.SphereGeometry(1, 32, 20);
    mat = new THREE.MeshPhysicalMaterial({ map: marbleTexture(), roughness: 0.12, clearcoat: 1, envMapIntensity: 1.3 });
    q0 = euler(0.4, 0.5, 0);
  }
  const core = new THREE.Mesh(geo, mat);
  core.castShadow = true;
  core.receiveShadow = true;
  if (extra) core.add(extra);
  core.quaternion.copy(q0);
  const squash = new THREE.Group();
  squash.add(core);
  const group = new THREE.Group();
  group.add(squash);
  return { group, squash, core, mat };
}

/* ---------- small shared sprites ---------- */
export function blobTexture() {
  const [c, ctx] = canvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(0.45, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  return tex(c, false, 1);
}
export function spotTexture() {
  const [c, ctx] = canvas(32, 32);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 32, 32);
  ctx.filter = 'blur(2.5px)';
  ctx.fillStyle = '#fff'; ctx.fillRect(7, 7, 18, 18);
  return tex(c, true, 1);
}
export function tickTexture() {
  const [c, ctx] = canvas(128, 128);
  const r = rng(2);
  ctx.strokeStyle = '#fbf1dc'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let k = 0; k < 5; k++) { // chalky: a few rough passes
    ctx.globalAlpha = 0.35; ctx.lineWidth = 9 + r() * 5;
    ctx.beginPath();
    ctx.moveTo(26 + r() * 4, 66 + r() * 4); ctx.lineTo(50 + r() * 4, 94 + r() * 4); ctx.lineTo(102 + r() * 4, 30 + r() * 4);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 500; i++) { ctx.globalAlpha = r() * 0.6; ctx.fillRect(r() * 128, r() * 128, 2, 2); }
  return tex(c, true, 2);
}
