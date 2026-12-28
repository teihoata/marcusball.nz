// Optional sound. Off by default; everything is synthesised with WebAudio.
const VOICES = {
  clay:    { f: 92,   type: 'sine',     dur: 0.11, drop: 0.55, gain: 0.9 },
  phone:   { f: 1350, type: 'triangle', dur: 0.045, drop: 0.9, gain: 0.5 },
  ledger:  { f: 430,  type: 'triangle', dur: 0.06, drop: 0.7, gain: 0.55 },
  yuzu:    { f: 205,  type: 'sine',     dur: 0.08, drop: 0.7, gain: 0.7 },
  mirror:  { f: 2850, type: 'sine',     dur: 0.3,  drop: 1.0, gain: 0.3, partial: 1.53 },
  pearl:   { f: 980,  type: 'sine',     dur: 0.07, drop: 0.95, gain: 0.4 },
  platter: { f: 1900, type: 'sine',     dur: 0.14, drop: 1.0, gain: 0.35, partial: 2.41 },
  sable:   { f: 720,  type: 'triangle', dur: 0.09, drop: 0.86, gain: 0.42 },
  fuelstride: { f: 610, type: 'triangle', dur: 0.075, drop: 0.82, gain: 0.46, partial: 1.5 },
  hanasu:  { f: 246, type: 'triangle', dur: 0.095, drop: 0.72, gain: 0.5,  partial: 1.72 },
  popfold: { f: 760, type: 'triangle', dur: 0.085, drop: 0.9,  gain: 0.42, partial: 2.15 },
  skylore: { f: 1760, type: 'sine',    dur: 0.22,  drop: 1.0,  gain: 0.32, partial: 2.756 },
  hummlings: { f: 315, type: 'sine',   dur: 0.105, drop: 0.62, gain: 0.58, partial: 1.42 },
  groundwork: { f: 520, type: 'triangle', dur: 0.115, drop: 0.72, gain: 0.5, partial: 2.92 },
};

export function makeAudio() {
  let ctx = null, master = null, on = false, last = 0;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.22;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  function blip(f, type, dur, drop, gain, when = 0) {
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (drop !== 1) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * drop), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  return {
    get on() { return on; },
    set(v) { on = v && ensure(); return on; },
    hit(kind, strength) {
      if (!on || !ctx) return;
      const now = performance.now();
      if (now - last < 28) return;
      last = now;
      const v = VOICES[kind] || VOICES.ledger;
      const s = Math.min(1, strength);
      blip(v.f * (0.94 + Math.random() * 0.12), v.type, v.dur, v.drop, v.gain * s);
      if (v.partial) blip(v.f * v.partial, 'sine', v.dur * 0.7, 1, v.gain * s * 0.5);
    },
    ring() {
      if (!on || !ctx) return;
      for (const w of [0, 0.36]) { blip(400, 'sine', 0.26, 1, 0.16, w); blip(450, 'sine', 0.26, 1, 0.16, w); }
    },
    plop() { if (on && ctx) blip(520, 'sine', 0.28, 0.2, 0.7); },
    stamp() { if (on && ctx) blip(150, 'square', 0.05, 0.6, 0.25); },
  };
}
