// A small purpose-built 2D rigid-circle world. Balls roll on a flat table
// (screen pixels, y down), bounce off line segments (the letters), the screen
// edges and each other, and can drop into one hole. A separate vertical axis
// (z) handles drops and hops.

const VMAX = 2600;
const GZ = 5200; // px/s^2, vertical gravity

export class World {
  constructor() {
    this.balls = [];
    this.segs = [];
    this.W = 100;
    this.H = 100;
    this.hole = null; // {x, y, r}
    this.gx = 0;
    this.gy = 0;
    this.sinking = null;
    this.onHit = () => {};
    this.onLand = () => {};
    this.onSink = () => {};
  }

  setPolys(polys) {
    this.polys = polys;
    this.segs = [];
    for (const poly of polys) {
      const n = poly.length;
      for (let i = 0; i < n; i++) {
        const a = poly[i], b = poly[(i + 1) % n];
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const len2 = dx * dx + dy * dy;
        if (len2 < 1e-6) continue;
        this.segs.push({
          ax: a[0], ay: a[1], dx, dy, len2,
          minx: Math.min(a[0], b[0]), maxx: Math.max(a[0], b[0]),
          miny: Math.min(a[1], b[1]), maxy: Math.max(a[1], b[1]),
        });
      }
    }
  }

  insidePoly(x, y) {
    if (!this.polys) return false;
    for (const poly of this.polys) {
      let inside = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) return true;
    }
    return false;
  }

  // Is this spot clear of letters, edges, the hole and other balls?
  isFree(x, y, r, self) {
    if (x < r || y < r || x > this.W - r || y > this.H - r) return false;
    if (this.insidePoly(x, y)) return false;
    for (const s of this.segs) {
      if (x < s.minx - r || x > s.maxx + r || y < s.miny - r || y > s.maxy + r) continue;
      let t = ((x - s.ax) * s.dx + (y - s.ay) * s.dy) / s.len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - (s.ax + s.dx * t), ey = y - (s.ay + s.dy * t);
      if (ex * ex + ey * ey < r * r) return false;
    }
    if (this.hole && Math.hypot(x - this.hole.x, y - this.hole.y) < this.hole.r + r * 1.1) return false;
    for (const o of this.balls) {
      if (o === self || o.state === 'sunk' || o.state === 'sinking' || o.state === 'hidden' || o.state === 'standby' || o.state === 'leaving' || o.state === 'incoming' || o.state === 'wait' || o.state === 'fadeIn' || o.state === 'fadeOut') continue;
      if (Math.hypot(x - o.x, y - o.y) < r + o.r + 2) return false;
    }
    return true;
  }

  // Nearest free spot to (x, y), searching outward in rings.
  findFree(x, y, r, self) {
    if (this.isFree(x, y, r, self)) return [x, y];
    const step = Math.max(10, r * 0.5);
    for (let ring = 1; ring < 80; ring++) {
      const rad = ring * step;
      const n = Math.max(8, Math.round((Math.PI * 2 * rad) / step));
      const off = ring * 0.7;
      for (let i = 0; i < n; i++) {
        const a = off + (i / n) * Math.PI * 2;
        const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
        if (this.isFree(px, py, r, self)) return [px, py];
      }
    }
    return [Math.min(Math.max(x, r), this.W - r), Math.min(Math.max(y, r), this.H - r)];
  }

  step(dt) {
    const balls = this.balls;
    for (const b of balls) {
      if (b.state === 'sinking' || b.state === 'sunk') continue;
      if (b.state === 'leaving') {
        // tipped off the table: it accelerates away and is let go of the edge
        b.vx += b.exitDir * 9000 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vy *= Math.exp(-1.2 * dt);
        b.z = 0; b.vz = 0; b.air = false;
        continue;
      }
      if (b.state === 'incoming') {
        // rolls in from the side on a critically damped spring onto its exact slot
        const ax = (b.slotX - b.x) * 100 - b.vx * 20;
        const ay = (b.slotY - b.y) * 100 - b.vy * 20;
        b.vx += ax * dt; b.vy += ay * dt;
        b.x += b.vx * dt; b.y += b.vy * dt;
        b.z = 0; b.vz = 0; b.air = false;
        continue;
      }
      if (b.immune > 0) b.immune -= dt;
      if (b.state === 'held') {
        let dvx = (b.tx - b.x) * 18, dvy = (b.ty - b.y) * 18;
        const sp = Math.hypot(dvx, dvy);
        if (sp > 3400) { dvx *= 3400 / sp; dvy *= 3400 / sp; }
        const k = Math.min(1, dt * 42);
        b.vx += (dvx - b.vx) * k;
        b.vy += (dvy - b.vy) * k;
      } else if (!b.air) {
        b.vx += this.gx * dt;
        b.vy += this.gy * dt;
        const sp = Math.hypot(b.vx, b.vy);
        if (sp > 0) {
          const dec = (b.roll + sp * b.drag) * dt;
          if (dec >= sp || sp < 3) { b.vx = 0; b.vy = 0; }
          else { const f = (sp - dec) / sp; b.vx *= f; b.vy *= f; }
        }
      }
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > VMAX) { b.vx *= VMAX / sp; b.vy *= VMAX / sp; }
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.z > 0 || b.vz !== 0) {
        b.vz -= GZ * dt;
        b.z += b.vz * dt;
        if (b.z <= 0) {
          const impact = -b.vz;
          b.z = 0;
          if (impact > 140) { b.vz = impact * b.ez; this.onLand(b, impact); }
          else b.vz = 0;
        }
      }
      b.air = b.z > b.r * 1.3;
    }

    for (let iter = 0; iter < 2; iter++) {
      // ball vs ball
      for (let i = 0; i < balls.length; i++) {
        const a = balls[i];
        if (a.air || a.state !== 'free' && a.state !== 'held') continue;
        for (let j = i + 1; j < balls.length; j++) {
          const b = balls[j];
          if (b.air || b.state !== 'free' && b.state !== 'held') continue;
          let dx = b.x - a.x, dy = b.y - a.y;
          const rr = a.r + b.r;
          const d2 = dx * dx + dy * dy;
          if (d2 >= rr * rr) continue;
          let d = Math.sqrt(d2);
          if (d < 1e-4) { dx = 1; dy = 0; d = 1; }
          const nx = dx / d, ny = dy / d;
          const ima = 1 / (a.state === 'held' ? a.m * 8 : a.m);
          const imb = 1 / (b.state === 'held' ? b.m * 8 : b.m);
          const pen = rr - d;
          const tot = ima + imb;
          a.x -= nx * pen * (ima / tot); a.y -= ny * pen * (ima / tot);
          b.x += nx * pen * (imb / tot); b.y += ny * pen * (imb / tot);
          const rvn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rvn < 0) {
            const e = Math.min(a.e, b.e) * 0.5 + (a.e + b.e) * 0.25;
            const jimp = (-(1 + e) * rvn) / tot;
            a.vx -= jimp * ima * nx; a.vy -= jimp * ima * ny;
            b.vx += jimp * imb * nx; b.vy += jimp * imb * ny;
            if (iter === 0) this.onHit(a, -rvn, -nx, -ny, a.x + nx * a.r, a.y + ny * a.r, b);
          }
        }
      }
      // ball vs letters and edges
      for (const b of balls) {
        if (b.air || (b.state !== 'free' && b.state !== 'held')) continue;
        const r = b.r;
        for (const s of this.segs) {
          if (b.x < s.minx - r || b.x > s.maxx + r || b.y < s.miny - r || b.y > s.maxy + r) continue;
          let t = ((b.x - s.ax) * s.dx + (b.y - s.ay) * s.dy) / s.len2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const cx = s.ax + s.dx * t, cy = s.ay + s.dy * t;
          let ex = b.x - cx, ey = b.y - cy;
          const d2 = ex * ex + ey * ey;
          if (d2 >= r * r) continue;
          let d = Math.sqrt(d2);
          if (d < 1e-4) { const l = Math.sqrt(s.len2); ex = s.dy / l; ey = -s.dx / l; d = 1; }
          const nx = ex / d, ny = ey / d;
          b.x = cx + nx * r; b.y = cy + ny * r;
          const vn = b.vx * nx + b.vy * ny;
          if (vn < 0) {
            b.vx -= (1 + b.e) * vn * nx; b.vy -= (1 + b.e) * vn * ny;
            b.vx *= 0.992; b.vy *= 0.992;
            if (iter === 0) this.onHit(b, -vn, nx, ny, cx, cy, null);
          }
        }
        if (b.x < r) { b.x = r; if (b.vx < 0) { this.onHit(b, -b.vx, 1, 0, 0, b.y, null); b.vx = -b.vx * b.e; } }
        else if (b.x > this.W - r) { b.x = this.W - r; if (b.vx > 0) { this.onHit(b, b.vx, -1, 0, this.W, b.y, null); b.vx = -b.vx * b.e; } }
        if (b.y < r) { b.y = r; if (b.vy < 0) { this.onHit(b, -b.vy, 0, 1, b.x, 0, null); b.vy = -b.vy * b.e; } }
        else if (b.y > this.H - r) { b.y = this.H - r; if (b.vy > 0) { this.onHit(b, b.vy, 0, -1, b.x, this.H, null); b.vy = -b.vy * b.e; } }
      }
    }

    // the hole (the full stop)
    const h = this.hole;
    if (h && !this.sinking) {
      for (const b of balls) {
        if (b.state !== 'free' || b.air || b.immune > 0) continue;
        const dx = h.x - b.x, dy = h.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d > h.r) continue;
        const sp = Math.hypot(b.vx, b.vy);
        if ((d < h.r * 0.55 && sp < 760) || d < h.r * 0.22) { this.capture(b); break; }
        if (d > 0.5) {
          const pull = 2600 * (1.1 - d / h.r);
          b.vx += (dx / d) * pull * dt; b.vy += (dy / d) * pull * dt;
        }
      }
    }
  }

  capture(b) {
    if (this.sinking) return false;
    b.state = 'sinking';
    b.sinkT = 0;
    b.sx = b.x; b.sy = b.y;
    this.sinking = b;
    this.onSink(b);
    return true;
  }
}
