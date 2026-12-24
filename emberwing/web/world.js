'use strict';
// Every room, built from a few shapes on a tile grid.
// Grid values: 0 air, 1 ground, 2 one-way platform, 3 spikes up, 4 spikes down, 5 burning water, 6 door/veil/cracked wall
const ROOMS = {};
class Builder {
  constructor(id, reg, name, w, h, map) {
    Object.assign(this, { id, reg, name, w, h, map, grid: new Uint8Array(w * h), exits: [], things: [], foes: [], movers: [], rings: [], bouncers: [], winds: [], hints: [], doors: [], ice: reg === 'frost' });
    this.s(0, 0, w, 1); this.s(0, 0, 1, h); this.s(w - 1, 0, 1, h);
  }
  fill(x, y, w, h, v) { for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) this.grid[j * this.w + i] = v; return this; }
  floor(y) { this.fy = y; return this.s(0, y, this.w, this.h - y); }
  s(x, y, w, h) { return this.fill(x, y, w, h, 1); }
  c(x, y, w, h) { return this.fill(x, y, w, h, 0); }
  p(x, y, w) { return this.fill(x, y, w, 1, 2); }
  k(x, y, w) { return this.fill(x, y, w, 1, 3); }
  kd(x, y, w) { return this.fill(x, y, w, 1, 4); }
  water(x, y, w, h) { this.things.push({ k: 'water', x: x * T, y: y * T, w: w * T, h: h * T }); return this.fill(x, y, w, h, 5); }
  exit(side, y, to) { this.c(side < 0 ? 0 : this.w - 1, y - 4, 1, 4); this.exits.push({ side, y, to }); return this; }
  L(y, to) { return this.exit(-1, y, to); }
  R(y, to) { return this.exit(1, y, to); }
  // Placed things use tile columns and the floor row they stand on.
  t(k, x, y, o) { this.things.push(Object.assign({ k, x: x * T + 16, y: y * T }, o)); return this; }
  lamp(x, y) { this.lampAt = { x: x * T + 16, y: y * T }; return this.t('lamp', x, y); }
  e(type, x, y) { this.foes.push({ type, x: x * T + 16, y: y * T }); return this; }
  mv(a, b, w, per = 4, ph = 0) { this.movers.push({ ax: a[0] * T, ay: a[1] * T, bx: b[0] * T, by: b[1] * T, w: w * T, per, ph }); return this; }
  // A platform that is only there on its half of the bell's beat.
  beat(x, y, w, ph) { this.movers.push({ ax: x * T, ay: y * T, bx: x * T, by: y * T, w: w * T, per: 4, ph: 0, beat: ph + 1 }); return this; }
  ring(...a) { for (let i = 0; i < a.length; i += 2) this.rings.push({ x: a[i] * T + 16, y: a[i + 1] * T, t: 9 }); return this; }
  boing(x, y, v = 850) { this.bouncers.push({ x: x * T + 16, y: y * T, v, t: 9 }); return this; }
  wind(x, y, w, h, fx, fy, gust) { this.winds.push({ x: x * T, y: y * T, w: w * T, h: h * T, fx, fy, gust }); return this; }
  hint(x, touch, keys) { this.hints.push({ x: x * T, touch, keys }); return this; }
  crack(x, y, w, h, id) { this.doors.push({ k: 'crack', x, y, w, h, id }); return this; }
  veil(x, y, w, h, id) { this.doors.push({ k: 'veil', x, y, w, h, id }); return this; }
  gems(...a) { for (let i = 0; i < a.length; i += 2) this.t('gems', a[i], a[i + 1], { id: `${this.id}.g${i}` }); return this; }
}
const room = (id, reg, name, w, h, map, f) => { ROOMS[id] = () => { const b = new Builder(id, reg, name, w, h, map); f(b); return b; }; ROOMS[id].map = map; ROOMS[id].reg = reg; ROOMS[id].title = name; };

// ---- Ashfall Grove ----
room('g1', 'grove', 'Where Ash Falls', 46, 16, [0, 10, 4, 2], b => { b.floor(13)
  .s(12, 12, 5, 1).s(20, 11, 4, 2).c(27, 13, 4, 2).k(27, 14, 4).p(33, 10, 4).s(38, 11, 3, 2).R(13, 'g2')
  .t('deadlamp', 3, 13).gems(34, 10, 39, 11).e('mite', 36, 13)
  .hint(2, 'Drag on the left side to walk. The big right button jumps.', 'Arrow keys walk. Space jumps.')
  .hint(24, 'Hold the jump button longer to jump higher.', 'Hold Space longer to jump higher.')
  .hint(31, 'The sword button attacks. Drag up or down while attacking to aim.', 'X attacks. Hold up or down to aim.'); });
room('g2', 'grove', 'Cinderroot Path', 56, 18, [4, 10, 5, 2], b => { b.floor(15)
  .s(10, 13, 4, 2).s(16, 11, 4, 4).p(12, 8, 3).p(4, 6, 6).p(22, 9, 4).s(28, 12, 6, 3).c(36, 15, 5, 2).k(36, 16, 5).L(15, 'g1').R(15, 'wick')
  .t('sigil', 5, 6, { id: 'magpie' }).e('mite', 23, 15).e('gnat', 31, 8).e('mite', 44, 15).e('gnat', 49, 11).gems(23, 9, 38, 11)
  .hint(27, 'Hits fill your flame. Tap the flame button to heal 2 hearts.', 'Hits fill your flame. Press F to heal 2 hearts.')
  .hint(35, 'Jump, drag down and attack to bounce off spikes and enemies.', 'In the air, hold Down and press X to bounce off spikes and enemies.'); });
room('g3', 'grove', 'Bramble Run', 60, 18, [14, 10, 6, 2], b => { b.floor(14)
  .c(12, 14, 4, 3).k(12, 16, 4).s(20, 12, 3, 2).c(26, 14, 8, 3).k(26, 16, 8).p(28, 12, 2).p(31, 10, 2).s(37, 12, 2, 2)
  .s(46, 11, 3, 3).p(48, 8, 3).s(51, 1, 8, 3).s(51, 8, 8, 1).crack(51, 4, 1, 4, 'g3wall').L(14, 'wick').R(14, 'g4')
  .t('glowling', 56, 8, { id: 'glow1' }).e('hopper', 23, 12).e('gnat', 30, 7).e('hopper', 41, 14).e('mite', 54, 14).gems(32, 10, 47, 11); });
room('g4', 'grove', 'The Hollow Stump', 34, 34, [20, 10, 3, 6], b => { b.floor(31)
  .s(1, 8, 8, 2).s(25, 8, 8, 2).s(15, 8, 4, 1).p(10, 10, 4).p(13, 13, 3).p(4, 13, 4).p(11, 16, 5).p(4, 19, 5).p(11, 22, 5).p(4, 25, 5).p(11, 28, 5).s(22, 28, 3, 3)
  .L(8, 'g3').R(31, 'gB').R(8, 'm1').lamp(7, 31).t('sign', 6, 8, { text: 'Gardens to the east, across the gap. Only the quick may pass.' })
  .e('gnat', 18, 12).e('hopper', 13, 21).e('gnat', 20, 25).e('mite', 14, 31).gems(12, 16, 5, 19, 23, 28, 28, 31); });
room('gB', 'grove', "Bramblejaw's Den", 30, 14, [23, 14, 4, 2], b => { b.floor(11).L(11, 'g4'); b.boss = { type: 'bramble', x: 22, gift: 'dash' }; });
// ---- Wickhaven ----
room('wick', 'wick', 'Wickhaven', 50, 22, [9, 9, 5, 3], b => { b.floor(18)
  .s(41, 8, 9, 1).p(33, 14, 5).L(18, 'g2').R(18, 'g3').R(8, 'f1').lamp(22, 18)
  .t('npc', 15, 18, { who: 'sconce' }).t('npc', 32, 18, { who: 'tallow' }).t('trials', 4, 18).t('house', 9, 18, { v: 0 }).t('house', 39, 18, { v: 1 }).t('house', 26, 18, { v: 2 }).t('well', 45, 18)
  .hint(2, 'The arch at the west end of town leads to the Trials: many creatures, little floor, good rewards.', 'The arch at the west end of town leads to the Trials: many creatures, little floor, good rewards.')
  .hint(18, 'Rest at a lamp to heal, save, and travel between lamps.', 'Press E at a lamp to rest, save, and travel between lamps.'); b.safe = true; });
// ---- Gloamwater Gardens ----
room('m1', 'gardens', 'Sporelight Gate', 40, 18, [23, 10, 4, 2], b => { b.floor(14)
  .s(22, 7, 3, 7).boing(18, 14).boing(29, 14).p(30, 4, 4).p(8, 5, 6).L(14, 'g4').R(14, 'm2').lamp(7, 14)
  .t('sigil', 32, 4, { id: 'quick' }).e('jelly', 13, 11).e('snapper', 34, 14).gems(23, 7, 10, 5)
  .hint(13, 'Bounce caps throw you high. Just land on one.', 'Bounce caps throw you high. Just land on one.'); });
room('m2', 'gardens', 'The Tall Caps', 44, 30, [27, 8, 4, 5], b => { b.floor(26)
  .boing(9, 26).p(12, 19, 7).boing(18, 19).p(21, 12, 6).s(30, 10, 14, 2).s(30, 18, 3, 8).p(5, 16, 5).boing(26, 26)
  .L(26, 'm1').R(10, 'm3').R(26, 'm5').e('jelly', 14, 23).e('jelly', 24, 9).e('snapper', 14, 19).e('snapper', 37, 26).e('gnat', 37, 6).gems(6, 16, 31, 18, 24, 12); });
room('m3', 'gardens', 'Gloamwater', 58, 18, [31, 8, 6, 2], b => { b.floor(14)
  .c(8, 14, 7, 3).water(8, 15, 7, 2).p(11, 13, 2).c(20, 14, 17, 3).water(20, 15, 17, 2).mv([20, 13], [25, 13], 3, 5).mv([34, 12], [29, 12], 3, 5)
  .s(41, 11, 4, 3).L(14, 'm2').R(14, 'mB').lamp(53, 14).e('jelly', 28, 9).e('mantis', 38, 14).e('mantis', 48, 14).e('snapper', 43, 11).gems(12, 13, 43, 11); });
room('m5', 'gardens', 'The Drowned Bower', 36, 18, [31, 11, 4, 2], b => { b.floor(14)
  .c(8, 14, 10, 3).water(8, 15, 10, 2).s(26, 1, 9, 5).L(14, 'm2').t('heart', 31, 14, { id: 'heart1' }).e('mantis', 25, 14).e('jelly', 14, 9).gems(28, 14); });
room('mB', 'gardens', "Venna's Stage", 30, 14, [37, 8, 3, 2], b => { b.floor(11).L(11, 'm3').R(11, 'm4'); b.boss = { type: 'venna', x: 21, gift: 'wall' }; });
room('m4', 'gardens', 'The Throat', 30, 34, [40, 4, 3, 6], b => { b.floor(30)
  .s(10, 6, 2, 21).s(17, 10, 2, 20).p(20, 8, 3).s(24, 6, 6, 1).p(4, 9, 4).kd(12, 1, 5).L(30, 'mB').R(6, 'c1')
  .t('glowling', 5, 9, { id: 'glow2' }).e('jelly', 14, 20).e('gnat', 22, 14).e('mantis', 23, 30).gems(14, 30, 23, 30)
  .hint(3, 'Hold toward a wall to cling, then jump to leap off it.', 'Hold toward a wall to cling, then jump to leap off it.'); });
// ---- The Brasshive ----
room('c1', 'brass', 'Intake', 46, 18, [43, 4, 4, 2], b => { b.floor(14)
  .c(14, 14, 18, 3).k(14, 16, 18).mv([14, 13], [20, 11], 3, 4.4).mv([29, 13], [23, 10], 3, 4.4).s(36, 11, 4, 3).L(14, 'm4').R(14, 'c2').lamp(7, 14)
  .p(20, 5, 5).mv([26, 9], [26, 5], 2, 5).t('sigil', 22, 5, { id: 'kindler' }).e('drone', 23, 7).e('rivet', 34, 14).e('rivet', 43, 14).gems(38, 11); });
room('c2', 'brass', 'Steamworks', 62, 18, [47, 4, 6, 2], b => { b.floor(14)
  .s(8, 1, 16, 6).t('jet', 11, 14, { ph: 0 }).t('jet', 15, 14, { ph: 0.8 }).t('jet', 19, 14, { ph: 1.6 }).p(28, 10, 6).t('saw', 26, 14, { bx: 36, per: 5 })
  .s(42, 9, 3, 5).s(47, 6, 9, 1).p(45, 9, 2).L(14, 'c1').R(14, 'c3').t('heart', 53, 6, { id: 'heart2' })
  .e('rivet', 23, 14).e('drone', 31, 7).e('bomber', 40, 14).e('bomber', 50, 14).e('rivet', 56, 14).gems(31, 10, 43, 9); });
room('c3', 'brass', 'The Counting Shaft', 34, 32, [53, 1, 3, 5], b => { b.floor(28)
  .mv([4, 26], [4, 19], 3, 5).s(9, 19, 12, 1).t('press', 11, 19, { ph: 0, drop: 4 }).t('press', 15, 19, { ph: 1.2, drop: 4 }).mv([22, 18], [22, 11], 3, 5).p(15, 10, 6).s(24, 6, 10, 2)
  .s(1, 10, 6, 1).p(25, 23, 4).p(20, 25, 3).L(28, 'c2').R(6, 'cB').lamp(29, 6).t('vessel', 3, 10, { id: 'vessel1' })
  .e('drone', 13, 24).e('rivet', 16, 28).e('bomber', 26, 23).e('drone', 17, 7).gems(27, 23, 17, 10); });
room('cB', 'brass', 'The Quota Floor', 30, 14, [56, 1, 3, 2], b => { b.floor(11).L(11, 'c3'); b.boss = { type: 'foreman', x: 21, gift: 'wings' }; });
// ---- Palewind Reach ----
room('f1', 'frost', 'The High Door', 52, 20, [14, 6, 5, 3], b => { b.floor(16)
  .s(14, 12, 4, 4).s(22, 8, 3, 8).k(25, 15, 13).p(30, 9, 3).s(38, 8, 14, 12).p(17, 4, 4).L(16, 'wick').R(8, 'f2').lamp(6, 16)
  .t('icicle', 12, 1).t('icicle', 28, 1).t('icicle', 34, 1).t('sigil', 18, 4, { id: 'phoenix' }).e('gnat', 28, 5).e('guard', 44, 8).gems(31, 9, 23, 8); });
room('f2', 'frost', 'Whitewind Pass', 62, 18, [19, 6, 6, 2], b => { b.floor(14)
  .c(18, 14, 6, 3).k(18, 16, 6).c(32, 14, 11, 3).k(32, 16, 11).p(36, 12, 3).s(48, 11, 3, 3).wind(14, 1, 32, 16, -330, 0, 1)
  .t('icicle', 10, 1).t('icicle', 28, 1).t('icicle', 46, 1).t('icicle', 55, 1).L(14, 'f1').R(14, 'f3').e('guard', 28, 14).e('wisp', 40, 8).e('guard', 54, 14).gems(37, 12, 49, 11); });
room('f3', 'frost', 'The Updraft', 34, 34, [25, 1, 3, 6], b => { b.floor(30)
  .wind(13, 9, 6, 21, 0, -2350).p(20, 9, 3).s(24, 6, 10, 2).s(1, 12, 6, 1).kd(8, 1, 14).s(9, 21, 3, 1).k(9, 20, 3).s(20, 18, 3, 1).k(20, 17, 3).p(24, 22, 5)
  .L(30, 'f2').R(6, 'fB').lamp(29, 6).t('glowling', 3, 12, { id: 'glow3' }).e('wisp', 8, 16).e('wisp', 25, 14).e('guard', 23, 30).gems(26, 22); });
room('fB', 'frost', 'Where Flint Fell', 30, 14, [28, 1, 3, 2], b => { b.floor(11).L(11, 'f3').R(11, 'l1'); b.boss = { type: 'flint', x: 21, gift: 'blaze' }; });
// ---- The Great Lamp ----
room('l1', 'lamp', 'Hall of Wings', 42, 18, [31, 1, 4, 2], b => { b.floor(14)
  .s(18, 1, 2, 9).veil(18, 10, 2, 4, 'veil1').s(30, 1, 2, 9).veil(30, 10, 2, 4, 'veil2').L(14, 'fB').R(14, 'l2').lamp(8, 14).t('echo', 24, 14).e('acolyte', 37, 14)
  .hint(12, 'Your dash burns now. Dash through the dark veil.', 'Your dash burns now. Dash (C) through the dark veil.'); });
room('l2', 'lamp', 'The Burning Gallery', 62, 20, [35, 1, 6, 2], b => { b.floor(16)
  .t('ray', 12, 16, { ph: 0 }).t('ray', 16, 16, { ph: 0.7 }).t('ray', 20, 16, { ph: 1.4 }).c(26, 16, 12, 3).k(26, 18, 12).mv([26, 15], [35, 13], 3, 6).s(43, 12, 4, 4).p(41, 5, 5).p(49, 8, 4)
  .L(16, 'l1').R(16, 'l3').t('glowling', 43, 5, { id: 'glow4' }).t('ray', 51, 16, { ph: 0.4 }).t('ray', 55, 16, { ph: 1.3 }).e('sentinel', 23, 16).e('acolyte', 32, 9).e('sentinel', 49, 16).gems(45, 12, 50, 8); });
room('l3', 'lamp', 'The Last Stair', 34, 36, [41, -4, 3, 7], b => { b.floor(32)
  .p(6, 29, 5).s(12, 24, 2, 8).p(15, 26, 3).s(20, 18, 2, 14).p(15, 21, 3).mv([23, 24], [29, 18], 3, 5).p(22, 15, 4).s(1, 14, 8, 1).p(13, 13, 5).s(24, 6, 10, 2).p(18, 9, 3).t('ray', 16, 32, { ph: 0, top: 1 }).veil(8, 10, 1, 4, 'veil3').s(8, 8, 1, 2).s(1, 8, 7, 1)
  .L(32, 'l2').R(6, 'lB').lamp(28, 6).t('glowling', 4, 14, { id: 'glow5' }).e('sentinel', 25, 32).e('acolyte', 24, 12).e('acolyte', 16, 17).gems(26, 32); });
room('lB', 'lamp', 'The Heart of the Lamp', 32, 14, [44, -4, 4, 2], b => { b.floor(12).p(5, 9, 4).p(23, 9, 4).L(12, 'l3'); b.boss = { type: 'light', x: 16 }; });

// ---- The room being played -------------------------------------------
const World = {
  room: null, t: 0,
  load(id) {
    const r = ROOMS[id](); this.room = r; this.t = 0; this.pw = r.w * T; this.ph = r.h * T; this.ice = r.ice;
    for (const d of r.doors) { d.open = flag(d.id); if (!d.open) r.fill(d.x, d.y, d.w, d.h, 6); }
    this.moveMovers();
    return r;
  },
  // Edge columns repeat outwards, so an open doorway stays walkable off the edge.
  at(tx, ty) { const r = this.room; if (ty < 0) return 1; if (ty >= r.h) return 1; tx = tx < 0 ? 0 : tx >= r.w ? r.w - 1 : tx; return r.grid[ty * r.w + tx]; },
  solid(tx, ty) { const v = this.at(tx, ty); return v === 1 || v === 6; },
  boxSolid(x, y, w, h) { for (let j = Math.floor(y / T); j <= Math.floor((y + h - 0.01) / T); j++) for (let i = Math.floor(x / T); i <= Math.floor((x + w - 0.01) / T); i++) if (this.solid(i, j)) return true; return false; },
  hazard(x, y, w, h) { for (let j = Math.floor(y / T); j <= Math.floor((y + h) / T); j++) for (let i = Math.floor(x / T); i <= Math.floor((x + w) / T); i++) { const v = this.at(i, j); if (v === 5 && y + h > j * T + 10) return true; if (v === 3 && y + h > j * T + 13) return true; if (v === 4 && y < j * T + 18) return true; } return false; },
  moverPos(m, t) { const q = (1 - Math.cos((t / m.per + m.ph) * TAU)) / 2; return [lerp(m.ax, m.bx, q), lerp(m.ay, m.by, q)]; },
  moveMovers() { for (const m of this.room.movers) { const [x, y] = this.moverPos(m, this.t); m.dx = m.x === undefined ? 0 : x - m.x; m.dy = m.y === undefined ? 0 : y - m.y; m.x = x; m.y = y; if (m.beat) { m.q = (this.t / 3.2 + (m.beat - 1)) % 1; m.off = m.q > 0.58; } } },
  // Moves a box; sets hitX / hitY / ground. Boxes use top-left x,y.
  move(e, dx, dy, opt) {
    e.hitX = 0; e.hitY = 0;
    if (dx) {
      e.x += dx; const j0 = Math.floor(e.y / T), j1 = Math.floor((e.y + e.h - 0.01) / T), i = Math.floor((dx > 0 ? e.x + e.w - 0.01 : e.x) / T);
      for (let j = j0; j <= j1; j++) if (this.solid(i, j)) { e.x = dx > 0 ? i * T - e.w : (i + 1) * T; e.hitX = sgn(dx); break; }
    }
    const foot = e.y + e.h; e.y += dy; e.ground = false; e.ride = null;
    const i0 = Math.floor(e.x / T), i1 = Math.floor((e.x + e.w - 0.01) / T);
    if (dy < 0) { const j = Math.floor(e.y / T); for (let i = i0; i <= i1; i++) if (this.solid(i, j)) { e.y = (j + 1) * T; e.hitY = -1; break; } }
    else {
      const j = Math.floor((e.y + e.h) / T);
      for (let i = i0; i <= i1; i++) { const v = this.at(i, j); if (v === 1 || v === 6 || (v === 2 && !(opt && opt.drop) && foot <= j * T + 0.5)) { e.y = j * T - e.h; e.hitY = 1; e.ground = true; break; } }
      if (!e.ground && opt && opt.ride && !opt.drop) for (const m of this.room.movers) if (!m.off && e.x + e.w > m.x && e.x < m.x + m.w && foot <= m.y - m.dy + 3 && e.y + e.h >= m.y - 0.5) { e.y = m.y - e.h; e.ground = true; e.hitY = 1; e.ride = m; break; }
    }
  },
  windAt(x, y) { let fx = 0, fy = 0; for (const w of this.room.winds) if (x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h) { const g = w.gust ? this.gust() : 1; fx += w.fx * g; fy += w.fy * g; } return [fx, fy]; },
  gust() { const q = this.t % 6; return q < 2.4 ? 0 : q < 3 ? (q - 2.4) / 0.6 : q < 5.4 ? 1 : (6 - q) / 0.6; },
};
