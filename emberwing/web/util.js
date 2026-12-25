'use strict';
// Shared helpers, settings, save data, difficulty table and input.
const T = 32;            // tile size in world units
const VH = 400;          // the view is always 400 units tall
let VW = 800;            // and as wide as the screen allows
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const sgn = v => v < 0 ? -1 : 1;
const approach = (v, to, d) => v < to ? Math.min(to, v + d) : Math.max(to, v - d);
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function seeded(s) {
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = s => { let h = 7; for (const c of s) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h; };

// ---- Difficulty -------------------------------------------------------
// Everything here is read live, so switching mid-fight takes effect at once.
const DIFFS = {
  xhard:   { name: 'Extra Hard',    color: '#ff5a4a', hurt: 2, hearts: 0, ehp: 1.35, espd: 1.18, inv: 0.9, flame: 0.85, lose: 1,   regen: 0, hazard: 1,
             text: 'Every hit takes two hearts. Enemies are tougher and faster.' },
  normal:  { name: 'Normal',        color: '#ffb04a', hurt: 1, hearts: 0, ehp: 1,    espd: 1,    inv: 1.2, flame: 1,    lose: 1,   regen: 0, hazard: 1,
             text: 'The way the story was meant to be fought.' },
  lowkey:  { name: 'Lowkey Easy',   color: '#ffe07a', hurt: 1, hearts: 1, ehp: 0.85, espd: 0.92, inv: 1.5, flame: 1.2,  lose: 0.5, regen: 0, hazard: 1,
             text: 'One more heart, and enemies are a little weaker and slower.' },
  easy:    { name: 'Easy',          color: '#9fe88a', hurt: 1, hearts: 3, ehp: 0.62, espd: 0.82, inv: 1.9, flame: 1.5,  lose: 0,   regen: 0, hazard: 1,
             text: 'Three more hearts, weaker and slower enemies. You keep your glims when you fall.' },
  highkey: { name: 'Highkey Easy',  color: '#7fdcff', hurt: 1, hearts: 5, ehp: 0.4,  espd: 0.68, inv: 2.4, flame: 2,    lose: 0,   regen: 9, hazard: 0,
             text: 'Five more hearts that grow back, much weaker enemies, and spikes do no damage.' },
};
const DIFF_ORDER = ['xhard', 'normal', 'lowkey', 'easy', 'highkey'];
const D = () => DIFFS[S.diff] || DIFFS.normal;

// ---- Settings and save ------------------------------------------------
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } },
};
const Opt = Object.assign({ music: true, sound: true, shake: true, btn: 1 }, store.get('emberwing.opt'));
const saveOpt = () => store.set('emberwing.opt', Opt);
const newSave = diff => ({
  v: 1, diff, lamp: { room: 'g1', x: 4 }, hearts: 5, flameMax: 90, glims: 0, nail: 0,
  ab: { dash: false, wall: false, wings: false, blaze: false, step: false },
  flags: {}, sig: [], eq: [], slots: 2, lamps: [], seen: {}, trials: {}, time: 0, deaths: 0, ash: null, done: false,
});
let S = newSave('normal');
const saveGame = () => store.set('emberwing.save', S);
function loadGame() {
  const s = store.get('emberwing.save');
  if (!s || s.v !== 1) return null;
  const n = newSave(s.diff);
  return Object.assign(n, s, { ab: Object.assign(n.ab, s.ab) });
}
const flag = k => !!S.flags[k];
const setFlag = k => { S.flags[k] = 1; };

// ---- Input ------------------------------------------------------------
// In.x / In.up / In.down are held directions; hit(name) is true once per press.
const In = {
  held: {}, edge: {}, x: 0, up: false, down: false, touch: false, stick: null, ptr: {},
  press(n) { if (!this.held[n]) this.edge[n] = true; this.held[n] = true; },
  release(n) { this.held[n] = false; },
  hit(n) { const v = this.edge[n]; this.edge[n] = false; return !!v; },
  clear() { this.held = {}; this.edge = {}; this.stick = null; this.ptr = {}; this.x = 0; this.up = this.down = false; },
  // Called once per frame, before the fixed steps.
  poll() {
    let x = (this.held.right ? 1 : 0) - (this.held.left ? 1 : 0), u = !!this.held.up, d = !!this.held.down;
    if (this.stick) {
      const s = this.stick, m = Math.hypot(s.dx, s.dy);
      if (m > 11) {
        if (Math.abs(s.dx) > m * 0.38) x = sgn(s.dx);
        if (s.dy < -m * 0.62) u = true;
        if (s.dy > m * 0.62) d = true;
      }
    }
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) {
      if (!p || !p.connected) continue;
      const b = i => p.buttons[i] && p.buttons[i].pressed;
      if (Math.abs(p.axes[0]) > 0.35) x = sgn(p.axes[0]);
      if (b(14)) x = -1; if (b(15)) x = 1;
      if (p.axes[1] < -0.5 || b(12)) u = true;
      if (p.axes[1] > 0.5 || b(13)) d = true;
      const map = { jump: 0, atk: 2, cast: 3, heal: 1, dash: 7, pause: 9, map: 8 };
      this.pad = this.pad || {};
      for (const n in map) {
        const now = b(map[n]) || (n === 'dash' && b(5));
        if (now && !this.pad[n]) this.press(n);
        if (!now && this.pad[n]) this.release(n);
        this.pad[n] = now;
      }
    }
    this.x = x; this.up = u; this.down = d;
  },
};
const KEYS = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  Space: 'jump', KeyZ: 'jump', KeyK: 'jump', KeyX: 'atk', KeyJ: 'atk', KeyC: 'dash', ShiftLeft: 'dash', KeyL: 'dash',
  KeyV: 'cast', KeyU: 'cast', KeyF: 'heal', KeyI: 'heal', KeyE: 'use', Enter: 'use', Escape: 'pause', KeyP: 'pause', KeyM: 'map', Tab: 'map',
};
addEventListener('keydown', e => { const k = KEYS[e.code]; if (!k) return; if (e.code !== 'Enter' || !document.querySelector('.menu.on')) e.preventDefault(); if (!e.repeat) { In.touch = false; In.press(k); } });
addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) In.release(k); });
addEventListener('blur', () => In.clear());
