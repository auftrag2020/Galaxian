// Lucky Lodge: Idle Hotel — an original idle hotel tycoon game.
// Guests arrive, queue at reception, ride the elevator, stay in a room and pay when
// they leave. Housekeepers clean the room before the next guest can use it.
(() => {
'use strict';

// ---------------------------------------------------------------- data
const HOTELS = [
  { name: 'Pine Hollow Motel', city: 'Pine Hollow', floors: 5, mult: 1,
    wall: '#f3c98b', wall2: '#e2ad6c', trim: '#9b4b2a', roof: '#7a3626', lobby: '#fbe3bf', sky: ['#78c4ef', '#d6f1ff'], hill: '#7fbf6a' },
  { name: 'Harborview Inn', city: 'Gull Bay', floors: 6, mult: 40,
    wall: '#bfe0f0', wall2: '#93c4dc', trim: '#2c5e86', roof: '#1f3f5f', lobby: '#e6f4fb', sky: ['#6fb3e8', '#ffe9c9'], hill: '#5d9bb0' },
  { name: 'Maple Grand', city: 'Redwood Falls', floors: 7, mult: 1600,
    wall: '#e8b4a0', wall2: '#cf8f78', trim: '#7d2f2b', roof: '#4f1d1d', lobby: '#fbe5dc', sky: ['#f2a65a', '#ffe3b8'], hill: '#c0603a' },
  { name: 'Skyline Tower', city: 'Neon City', floors: 9, mult: 64000,
    wall: '#b9b7d8', wall2: '#9491bd', trim: '#3b3770', roof: '#26234d', lobby: '#ecebfa', sky: ['#3d3f8f', '#c58cd6'], hill: '#4d4a86' },
  { name: 'Coral Palace', city: 'Sunreef Isle', floors: 10, mult: 2.56e6,
    wall: '#ffd6d0', wall2: '#f5aaa0', trim: '#c0504d', roof: '#8c2f3c', lobby: '#fff0ec', sky: ['#4fc8e8', '#e6fbff'], hill: '#45b49a' },
  { name: 'Aurora Summit Resort', city: 'Frostpeak', floors: 12, mult: 1.024e8,
    wall: '#dff3ee', wall2: '#b4dcd3', trim: '#2f6f73', roof: '#1d4448', lobby: '#f1fbf8', sky: ['#14244a', '#3f8f9c'], hill: '#e8f3f7' },
];
const TIERS = ['Cozy', 'Classic', 'Deluxe', 'Premium', 'Executive', 'Grand', 'Royal', 'Imperial', 'Presidential', 'Celestial', 'Diamond', 'Starlight'];
const TIER_COLORS = ['#f7e3c4', '#d9ecd0', '#d4e4f7', '#ecd5f2', '#f6d6d6', '#f5edc4', '#d0f0ea', '#e7dcc9', '#f9d9b9', '#d6dcf9', '#e0f6ff', '#fff1d6'];
const BLANKETS = ['#e86f5c', '#5aa469', '#4c7fd1', '#9b59b6', '#d94f70', '#e0a526', '#2fa39a', '#8d6e63', '#ef8c3a', '#5c6bc0', '#29b6f6', '#ffca28'];
const AMENITIES = [
  { id: 'cafe', name: 'Café', icon: '☕', cost: 500, bonus: 0.05, desc: 'Guests grab coffee and pastries', kind: 'spend' },
  { id: 'park', name: 'Parking Lot', icon: '🅿', cost: 2000, bonus: 0.06, desc: 'More guests arrive', kind: 'arrive' },
  { id: 'rest', name: 'Restaurant', icon: '🍽', cost: 12000, bonus: 0.08, desc: 'Dinner adds to every bill', kind: 'spend' },
  { id: 'spa', name: 'Spa', icon: '💆', cost: 120000, bonus: 0.12, desc: 'Massages and saunas, pricey and popular', kind: 'spend' },
  { id: 'pool', name: 'Rooftop Pool', icon: '🏊', cost: 900000, bonus: 0.18, desc: 'The talk of the town', kind: 'spend' },
];
const AMEN_MAX = 25;
const MILESTONES = [10, 25, 50, 100, 150];
const ROOM_MAX = 200;
const STAY = 9;
const W = 360, LOBBY_H = 124, FLOOR_H = 88, SHAFT_X = 25;
const DESK_X = [176, 206, 236];
const QUEUE_X = 266, QUEUE_GAP = 13, QUEUE_MAX = 6;
const HK_HOME = 70;

// ---------------------------------------------------------------- state
let S;
function freshHotel(h, keep) {
  const H = HOTELS[h];
  const s = Object.assign({
    v: 1, gems: 10, bells: 0, nightMgr: 0, chain: 0, sound: 1, totalEarned: 0, gift: 0,
    tutorial: 0, best: 0,
  }, keep || {});
  s.hotel = h;
  s.cash = 100 * H.mult;
  s.floors = 1;
  s.rooms = [];
  for (let f = 0; f < H.floors; f++) s.rooms.push([0, 0, 0, 0].map(() => ({ o: 0, l: 1 })));
  s.rooms[0][0].o = 1;
  s.rec = 1; s.recL = 1; s.hk = 1; s.hkL = 1; s.lift = 1; s.mkt = 1;
  s.am = { cafe: 0, park: 0, rest: 0, spa: 0, pool: 0 };
  s.goals = [];
  s.hg = 0; s.hEarned = 0;
  s.boostEnd = 0;
  s.rate = 0;
  s.last = Date.now();
  return s;
}

function load() {
  try {
    const raw = localStorage.getItem('luckylodge-save');
    if (raw) { const s = JSON.parse(raw); if (s && s.v === 1 && s.rooms) return s; }
  } catch (e) { /* ignore */ }
  return null;
}
function saveNow() {
  if (!S) return;
  S.last = Date.now();
  S.rate = rateNow();
  try { localStorage.setItem('luckylodge-save', JSON.stringify(S)); } catch (e) { /* ignore */ }
}
window.saveNow = saveNow;

// ---------------------------------------------------------------- economy
const hot = () => HOTELS[S.hotel];
const HM = () => hot().mult;
const roomBase = f => 8 * Math.pow(3, f) * HM();            // f is 0-based
function lvlMult(l) { let m = l; for (const t of MILESTONES) if (l >= t) m *= 2; return m; }
const roomUpCost = (f, l) => 10 * Math.pow(3, f) * HM() * Math.pow(1.16, l - 1);
const floorCost = f => 250 * Math.pow(5, f) * HM();          // f 0-based floor index being built
function roomBuyCost(f, s) {
  if (f === 0) return [0, 60, 160, 380][s] * HM();
  return floorCost(f) * [0, 0.35, 0.55, 0.8][s];
}
const recHireCost = n => [0, 400, 6000][n] * HM();          // n = current count
const recUpCost = l => 30 * HM() * Math.pow(1.2, l - 1);
const hkHireCost = n => 100 * HM() * Math.pow(2.6, n - 1);
const hkUpCost = l => 25 * HM() * Math.pow(1.2, l - 1);
const liftUpCost = l => 40 * HM() * Math.pow(1.25, l - 1);
const mktUpCost = l => 35 * HM() * Math.pow(1.22, l - 1);
const amenCost = (a, l) => a.cost * HM() * (l === 0 ? 1 : 0.6 * Math.pow(1.32, l));
const REC_MAX = 60, HK_MAX = 8, HKL_MAX = 60, LIFT_MAX = 40, MKT_MAX = 60;

const checkinTime = () => 2.8 / (1 + 0.1 * (S.recL - 1));
const cleanTime = () => 5 / (1 + 0.1 * (S.hkL - 1));
const hkSpeed = () => 48 * Math.min(2, 1 + 0.02 * (S.hkL - 1));
const liftPerFloor = () => 0.5 / (1 + 0.12 * (S.lift - 1));
const liftTime = (a, b) => 0.5 + Math.abs(a - b) * liftPerFloor();
function stars() {
  let own = 0, lv = 0;
  for (let f = 0; f < S.floors; f++) for (const r of S.rooms[f]) if (r.o) { own++; lv += r.l; }
  const opened = AMENITIES.filter(a => S.am[a.id] > 0).length;
  const all = hot().floors * 4;
  let s = 1;
  if (own >= 4) s++;
  if (own >= 10 && opened >= 1) s++;
  if (S.floors >= hot().floors && opened >= 3) s++;
  if (own >= all && lv >= all * 40 && opened >= 5) s++;
  return Math.min(5, s);
}
function arrivalRate() {
  return 0.2 * (1 + 0.12 * (S.mkt - 1)) * (1 + 0.15 * (stars() - 1)) * (1 + 0.06 * S.am.park);
}
function spendMult() {
  let m = 1;
  for (const a of AMENITIES) if (a.kind === 'spend') m += a.bonus * S.am[a.id];
  m *= 1 + 0.1 * (stars() - 1);
  m *= Math.pow(1.5, S.bells) * (1 + 0.25 * S.chain);
  if (boosting()) m *= 2;
  return m;
}
const boosting = () => S.boostEnd > Date.now();
const roomPay = (f, l) => roomBase(f) * lvlMult(l);
function ownedRooms() { let n = 0; for (let f = 0; f < S.floors; f++) for (const r of S.rooms[f]) if (r.o) n++; return n; }
function maxRoomLvl() { let m = 0; for (let f = 0; f < S.floors; f++) for (const r of S.rooms[f]) if (r.o) m = Math.max(m, r.l); return m; }
const nextHotelCost = () => floorCost(hot().floors - 1) * 20;

// rolling income, one bucket per second for the last 60 s
const buckets = new Array(60).fill(0);
let bucketSec = Math.floor(Date.now() / 1000);
function rollBuckets() {
  const now = Math.floor(Date.now() / 1000);
  while (bucketSec < now) { bucketSec++; buckets[bucketSec % 60] = 0; }
}
function earn(v) {
  rollBuckets();
  buckets[bucketSec % 60] += v;
  S.cash += v; S.totalEarned += v; S.hEarned += v;
}
let runTime = 0;
function rateNow() {
  rollBuckets();
  let t = 0; for (const b of buckets) t += b;
  const span = Math.min(60, Math.max(10, runTime));
  const live = t / span;
  // early in a session the window is mostly empty; blend with the saved rate
  if (runTime < 60 && S.rate) return Math.max(live, S.rate * (1 - runTime / 60) + live * runTime / 60);
  return live;
}
function spend(c) { if (S.cash + 1e-9 < c) return false; S.cash -= c; return true; }

// ---------------------------------------------------------------- formatting
const SUF = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd', 'Td'];
function fmt(n) {
  if (!isFinite(n)) return '∞';
  if (n < 1000) return n < 10 && n % 1 ? n.toFixed(1) : Math.floor(n).toString();
  let i = 0; while (n >= 1000 && i < SUF.length - 1) { n /= 1000; i++; }
  return (n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2)) + SUF[i];
}
const money = n => '$' + fmt(n);
function dur(sec) {
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
  if (h) return h + 'h ' + m + 'm';
  if (m) return m + 'm ' + (s < 10 ? '0' : '') + s + 's';
  return s + 's';
}

// ---------------------------------------------------------------- sound
let actx = null;
function beep(freq, len, type, vol, slide) {
  if (!S || !S.sound) return;
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime;
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
    g.gain.setValueAtTime(vol || 0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(actx.destination);
    o.start(t); o.stop(t + len);
  } catch (e) { /* no audio */ }
}
let lastCoinSfx = 0;
const sfxCoin = () => { const n = performance.now(); if (n - lastCoinSfx < 90) return; lastCoinSfx = n; beep(1320, 0.12, 'triangle', 0.04, 1980); };
const sfxBuy = () => { beep(523, 0.08, 'square', 0.03); setTimeout(() => beep(784, 0.12, 'square', 0.03), 70); };
const sfxBell = () => beep(1760, 0.5, 'sine', 0.05);
const sfxNo = () => beep(180, 0.15, 'sawtooth', 0.03);

// ---------------------------------------------------------------- simulation
let rt;           // runtime room state
let ents = [];    // people
let queue = [];
let desks = [];
let floats = [];
let sparkles = [];
let cars = [];
let limo = null;
let spawnAcc = 0;
let missed = 0, missedShow = 0;
let limoTimer = 60;

function initRuntime() {
  rt = S.rooms.map(row => row.map(() => ({ st: 'free', hk: null, t: 0 })));
  ents = []; queue = []; floats = []; sparkles = [];
  desks = [0, 1, 2].map(() => ({ g: null }));
  for (let i = 0; i < S.hk; i++) addHousekeeper(i);
  spawnAcc = 0;
}
function addHousekeeper(i) {
  ents.push({ kind: 'hk', x: HK_HOME - 8 + (i % 4) * 5, f: 0, dir: 1, steps: [], mode: 'idle', home: HK_HOME - 8 + (i % 4) * 5, speed: hkSpeed(), ph: Math.random() * 6 });
}
const GUEST_COLORS = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22', '#34495e', '#ff6f91', '#7f8c8d', '#c0392b', '#16a085'];
const SKINS = ['#f5d0b0', '#e8b48a', '#c98d5e', '#9a6440', '#6e4428', '#ffe0c4'];
const HAIRS = ['#2b1d14', '#6b3e1f', '#d9a441', '#1a1a1a', '#a33b20', '#888888', '#f0e2b6'];
const pick = a => a[Math.floor(Math.random() * a.length)];

function freeRooms() {
  const out = [];
  for (let f = 0; f < S.floors; f++) for (let s = 0; s < 4; s++) if (S.rooms[f][s].o && rt[f][s].st === 'free') out.push([f, s]);
  return out;
}
const roomX = s => 50 + s * 77 + 37;
const floorY = f => f < 0 ? 0 : LOBBY_H + f * FLOOR_H;   // room floor f (0-based) sits above the lobby
// people use "level": 0 = lobby, 1.. = room floors (f+1)

function spawnGuest() {
  const vip = Math.random() < 0.06;
  const g = { kind: 'guest', x: 395, f: 0, dir: -1, steps: [], speed: 44 + Math.random() * 10, vip,
    color: vip ? '#d4a017' : pick(GUEST_COLORS), skin: pick(SKINS), hair: pick(HAIRS),
    bag: Math.random() < 0.6, hat: vip || Math.random() < 0.15, ph: Math.random() * 6, mode: 'steps' };
  const free = freeRooms();
  if (!free.length || queue.length >= QUEUE_MAX) {
    g.bubble = !free.length ? 'No rooms!' : 'Long line!';
    g.bubbleT = 2.5;
    g.steps = [{ t: 'walk', x: 300 }, { t: 'wait', d: 0.6 }, { t: 'walk', x: 400 }, { t: 'fn', fn: e => e.dead = true }];
    missed++; missedShow = 4;
    ents.push(g);
    return;
  }
  const [f, s] = pick(free);
  rt[f][s].st = 'res';
  g.room = [f, s];
  g.mode = 'queue';
  queue.push(g);
  ents.push(g);
}

function guestAfterDesk(g) {
  const [f, s] = g.room;
  g.steps = [
    { t: 'walk', x: SHAFT_X }, { t: 'lift', to: f + 1 }, { t: 'walk', x: roomX(s) + (Math.random() * 10 - 5) },
    { t: 'fn', fn: e => { e.hidden = true; rt[f][s].st = 'occ'; rt[f][s].t = 0; } },
    { t: 'wait', d: STAY },
    { t: 'fn', fn: e => checkout(e) },
    { t: 'walk', x: SHAFT_X }, { t: 'lift', to: 0 }, { t: 'walk', x: 400 },
    { t: 'fn', fn: e => e.dead = true },
  ];
}
function checkout(g) {
  const [f, s] = g.room;
  g.hidden = false;
  const r = S.rooms[f][s];
  const pay = roomPay(f, r.l) * spendMult() * (g.vip ? 3 : 1);
  earn(pay);
  rt[f][s].st = 'dirty';
  S.hg++;
  floats.push({ x: roomX(s), y: floorY(f) + 52, text: '+' + money(pay), t: 0, vip: g.vip });
  sfxCoin();
}

function updateReception(dt) {
  // queue targets
  for (let i = 0; i < queue.length; i++) {
    const g = queue[i];
    const tx = QUEUE_X + i * QUEUE_GAP;
    const d = tx - g.x;
    const mv = g.speed * dt;
    if (Math.abs(d) <= mv) { g.x = tx; g.walking = false; } else { g.x += Math.sign(d) * mv; g.dir = Math.sign(d); g.walking = true; }
  }
  for (let k = 0; k < S.rec; k++) {
    const d = desks[k];
    if (d.g || !queue.length) continue;
    const g = queue[0];
    if (g.x > QUEUE_X + 2) break;
    queue.shift();
    d.g = g;
    g.mode = 'steps';
    g.steps = [{ t: 'walk', x: DESK_X[k] }, { t: 'fn', fn: () => { d.t = 0; d.busy = true; } }, { t: 'wait', d: checkinTime() },
      { t: 'fn', fn: e => { d.g = null; d.busy = false; guestAfterDesk(e); if (Math.random() < 0.3) sfxBell(); } }];
  }
  for (const d of desks) if (d.busy) d.t += dt;
}

function updateHousekeeping() {
  for (let f = 0; f < S.floors; f++) for (let s = 0; s < 4; s++) {
    const r = rt[f][s];
    if (r.st !== 'dirty' || r.hk) continue;
    // nearest available housekeeper
    let best = null, bd = 1e9;
    for (const e of ents) {
      if (e.kind !== 'hk' || e.riding) continue;
      if (e.mode !== 'idle' && e.mode !== 'return') continue;
      const d = Math.abs(e.f - (f + 1)) * 100 + Math.abs(e.x - roomX(s));
      if (d < bd) { bd = d; best = e; }
    }
    if (!best) return;
    assignClean(best, f, s);
  }
}
function assignClean(e, f, s) {
  const r = rt[f][s];
  r.hk = e;
  e.mode = 'job';
  e.speed = hkSpeed();
  const steps = [];
  if (e.f !== f + 1) steps.push({ t: 'walk', x: SHAFT_X }, { t: 'lift', to: f + 1 });
  steps.push({ t: 'walk', x: roomX(s) - 14 + Math.random() * 28 },
    { t: 'fn', fn: () => { r.st = 'clean'; r.t = 0; } },
    { t: 'wait', d: cleanTime(), clean: [f, s] },
    { t: 'fn', fn: ee => { r.st = 'free'; r.hk = null; ee.mode = 'return'; ee.steps = homeSteps(ee); sparkle(roomX(s), floorY(f) + 40); } });
  e.steps = steps;
}
function homeSteps(e) {
  const st = [];
  if (e.f !== 0) st.push({ t: 'walk', x: SHAFT_X }, { t: 'lift', to: 0 });
  st.push({ t: 'walk', x: e.home }, { t: 'fn', fn: ee => { ee.mode = 'idle'; ee.dir = 1; } });
  return st;
}
function sparkle(x, y) {
  for (let i = 0; i < 6; i++) sparkles.push({ x: x + Math.random() * 40 - 20, y: y + Math.random() * 20, t: 0, vy: 10 + Math.random() * 15 });
}

function stepEnt(e, dt) {
  e.walking = false;
  let b = dt;
  let guard = 0;
  while (b > 0 && e.steps.length && guard++ < 20) {
    const s = e.steps[0];
    if (s.t === 'walk') {
      const d = s.x - e.x, ad = Math.abs(d), mv = e.speed * b;
      if (mv >= ad) { e.x = s.x; b -= ad / e.speed; e.steps.shift(); }
      else { e.x += Math.sign(d) * mv; e.dir = Math.sign(d); e.walking = true; b = 0; }
    } else if (s.t === 'lift') {
      if (s.el == null) { s.from = e.f; s.dur = liftTime(e.f, s.to); s.el = 0; }
      s.el += b;
      if (s.el >= s.dur) { b = s.el - s.dur; e.f = s.to; e.riding = false; e.steps.shift(); }
      else { e.riding = true; e.liftPos = s.from + (s.to - s.from) * easeIO(s.el / s.dur); b = 0; }
    } else if (s.t === 'wait') {
      s.el = (s.el || 0) + b;
      if (s.clean) rt[s.clean[0]][s.clean[1]].t = s.el / s.d;
      if (s.el >= s.d) { b = s.el - s.d; e.steps.shift(); } else b = 0;
    } else if (s.t === 'fn') {
      e.steps.shift(); s.fn(e);
    } else e.steps.shift();
  }
}
const easeIO = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

function update(dt) {
  runTime += dt;
  spawnAcc += dt * arrivalRate();
  let n = 0;
  while (spawnAcc >= 1 && n++ < 4) { spawnAcc -= 1; spawnGuest(); }
  if (spawnAcc > 2) spawnAcc = 2;
  updateReception(dt);
  for (const e of ents) {
    if (e.mode === 'queue') continue;
    stepEnt(e, dt);
    if (e.bubbleT) e.bubbleT -= dt;
    e.ph += dt * (e.walking ? 10 : 2);
  }
  for (const e of ents) if (e.mode === 'queue') e.ph += dt * (e.walking ? 10 : 2);
  ents = ents.filter(e => !e.dead);
  updateHousekeeping();
  for (let f = 0; f < S.floors; f++) for (let s = 0; s < 4; s++) if (rt[f][s].st === 'occ') rt[f][s].t += dt;
  for (const fl of floats) fl.t += dt;
  floats = floats.filter(f => f.t < 1.4);
  for (const sp of sparkles) { sp.t += dt; sp.y += sp.vy * dt; }
  sparkles = sparkles.filter(s => s.t < 0.8);
  if (missedShow > 0) missedShow -= dt;
  updateTraffic(dt);
  if (camVel && !drag) { camY += camVel * dt; camVel *= Math.pow(0.04, dt); if (Math.abs(camVel) < 5) camVel = 0; clampCam(); }
}

function updateTraffic(dt) {
  if (Math.random() < dt * 0.25 && cars.length < 3) {
    const dir = Math.random() < 0.5 ? 1 : -1;
    cars.push({ x: dir > 0 ? -60 : 420, dir, sp: 50 + Math.random() * 40, color: pick(['#e74c3c', '#3498db', '#f1c40f', '#ecf0f1', '#2ecc71', '#9b59b6', '#e67e22']), lane: dir > 0 ? -34 : -22, kind: Math.random() < 0.2 ? 'van' : 'car' });
  }
  for (const c of cars) c.x += c.dir * c.sp * dt;
  cars = cars.filter(c => c.x > -80 && c.x < 440);
  limoTimer -= dt;
  if (!limo && limoTimer <= 0) { limo = { x: -90, st: 'in', t: 0 }; limoTimer = 80 + Math.random() * 60; }
  if (limo) {
    limo.t += dt;
    if (limo.st === 'in') { limo.x += 90 * dt; if (limo.x >= 240) { limo.x = 240; limo.st = 'wait'; limo.t = 0; } }
    else if (limo.st === 'wait') { if (limo.t > 9) limo.st = 'out'; }
    else { limo.x += 120 * dt; if (limo.x > 440) limo = null; }
  }
}
function tapLimo() {
  if (!limo || limo.st !== 'wait') return;
  const cash = Math.max(150 * HM(), rateNow() * 60);
  earn(cash);
  let gem = Math.random() < 0.35 ? 1 : 0;
  if (gem) S.gems += gem;
  floats.push({ x: limo.x + 30, y: 10, text: '+' + money(cash) + (gem ? ' +1◆' : ''), t: 0, vip: true });
  toast('A celebrity tipped you ' + money(cash) + (gem ? ' and 1 gem!' : '!'));
  limo.st = 'out';
  sfxBuy();
}

// ---------------------------------------------------------------- rendering
const cv = document.getElementById('view');
const ctx = cv.getContext('2d');
let cw = 360, ch = 600, dpr = 1, sc = 1, vh = 600, camY = -50, camVel = 0;
function resize() {
  const r = cv.getBoundingClientRect();
  cw = Math.max(200, r.width); ch = Math.max(200, r.height);
  dpr = Math.min(3, window.devicePixelRatio || 1);
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  sc = cw / W; vh = ch / sc;
  clampCam();
}
function topY() { return floorY(S.floors) + (S.floors < hot().floors ? FLOOR_H : 0) + 70; }
function clampCam() {
  const min = -52, max = Math.max(min, topY() - vh);
  camY = Math.max(min, Math.min(max, camY));
}
const Y = y => vh - (y - camY);
function rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, Y(y + h), w, h); }
function rrect(x, y, w, h, r, c) {
  ctx.fillStyle = c; ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, Y(y + h), w, h, r); else ctx.rect(x, Y(y + h), w, h);
  ctx.fill();
}
function text(t, x, y, size, c, align, bold) {
  ctx.font = (bold === false ? '' : 'bold ') + size + 'px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillStyle = c; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(t, x, Y(y));
}
function circle(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, Y(y), r, 0, Math.PI * 2); ctx.fill(); }

let clock = 0;
function draw() {
  ctx.setTransform(dpr * sc, 0, 0, dpr * sc, 0, 0);
  const H = hot();
  // sky
  const g = ctx.createLinearGradient(0, 0, 0, vh);
  g.addColorStop(0, H.sky[0]); g.addColorStop(1, H.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, vh);
  // sun / moon, fixed on screen
  const night = S.hotel === 3 || S.hotel === 5;
  circle(300, camY + vh - 60, 22, night ? '#f4f1d0' : '#fff3b0');
  if (!night) { ctx.globalAlpha = 0.25; circle(300, camY + vh - 60, 32, '#fff3b0'); ctx.globalAlpha = 1; }
  else for (let i = 0; i < 30; i++) circle((i * 97) % 360, camY + vh - ((i * 53) % 260) - 10, 0.9, '#ffffffaa');
  // clouds drift (parallax)
  ctx.globalAlpha = night ? 0.25 : 0.85;
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 113 + clock * (4 + i)) % 480) - 60;
    const cy = camY * 0.6 + 160 + i * 140;
    circle(cx, cy, 12, '#fff'); circle(cx + 14, cy + 5, 15, '#fff'); circle(cx + 30, cy, 11, '#fff');
    rect(cx - 2, cy - 9, 34, 9, '#fff');
  }
  ctx.globalAlpha = 1;
  // hills / skyline behind
  ctx.fillStyle = H.hill;
  ctx.beginPath(); ctx.moveTo(0, Y(-5));
  for (let x = 0; x <= W; x += 20) ctx.lineTo(x, Y(70 + Math.sin(x * 0.03 + S.hotel) * 25 + Math.sin(x * 0.011) * 30 + camY * 0.3));
  ctx.lineTo(W, Y(-5)); ctx.fill();

  drawStreet();
  drawBuilding();
  drawPeople();
  drawCars();
  for (const sp of sparkles) { ctx.globalAlpha = 1 - sp.t / 0.8; text('✦', sp.x, sp.y, 8, '#fff7a8'); }
  ctx.globalAlpha = 1;
  for (const fl of floats) {
    ctx.globalAlpha = Math.min(1, 2 * (1.4 - fl.t));
    text(fl.text, fl.x, fl.y + fl.t * 26, fl.vip ? 12 : 10, fl.vip ? '#ffcf33' : '#2f9e44');
    ctx.globalAlpha = 1;
  }
  // scroll indicator
  if (camY < topY() - vh - 60) text('▲ scroll up', 6, camY + vh - 10, 9, '#ffffffcc', 'left');
}

function drawStreet() {
  rect(0, -60, W, 60, '#4a4f5a');
  for (let x = 0; x < W; x += 34) rect(x + ((-clock * 0) % 34), -29, 18, 2, '#e8e2c8');
  rect(0, -12, W, 12, '#b9b4a8');
  for (let x = 0; x < W; x += 24) rect(x, -12, 1, 12, '#a29d92');
  rect(0, -13, W, 2, '#8c877d');
}
function drawCars() {
  for (const c of cars) drawCar(c.x, c.lane, c.color, c.dir, c.kind === 'van' ? 64 : 48, c.kind === 'van' ? 22 : 16);
  if (limo) {
    drawCar(limo.x, -26, '#1d1d1d', 1, 92, 16, true);
    if (limo.st === 'wait') {
      const b = Math.sin(clock * 6) * 2;
      rrect(limo.x + 16, 16 + b, 64, 16, 6, '#ffd23f');
      text('⭐ VIP! Tap', limo.x + 48, 24 + b, 9, '#5b3a00');
    }
  }
}
function drawCar(x, y, col, dir, len, h, isLimo) {
  rrect(x, y + 5, len, h - 4, 5, col);
  rrect(x + len * 0.2, y + h - 1, len * 0.55, 9, 4, col);
  rect(x + len * 0.25, y + h, len * 0.2, 6, '#bfe6ff');
  rect(x + len * 0.5, y + h, len * 0.2, 6, '#bfe6ff');
  if (isLimo) { rect(x + 4, y + 10, len - 8, 2, '#d4a017'); }
  circle(x + len * 0.2, y + 5, 5, '#222'); circle(x + len * 0.8, y + 5, 5, '#222');
  circle(x + len * 0.2, y + 5, 2, '#999'); circle(x + len * 0.8, y + 5, 2, '#999');
  const fx = dir > 0 ? x + len - 2 : x;
  rect(fx, y + 10, 2, 3, '#fff6a0');
}

function drawBuilding() {
  const H = hot();
  // ground floor / lobby
  drawLobby();
  for (let f = 0; f < S.floors; f++) drawFloor(f);
  const top = floorY(S.floors);
  let roofY = top;
  if (S.floors < H.floors) { drawConstruction(top); roofY = top + FLOOR_H; }
  drawRoof(S.floors < H.floors ? top : roofY, S.floors < H.floors);
}

function drawLobby() {
  const H = hot();
  rect(0, 0, W, LOBBY_H, H.lobby);
  // wallpaper stripes
  for (let x = 4; x < W; x += 16) rect(x, 18, 6, LOBBY_H - 34, '#ffffff33');
  // floor tiles
  for (let x = 0; x < W; x += 12) rect(x, 0, 12, 8, ((x / 12) % 2) ? '#d8c9b0' : '#efe4d0');
  rect(0, LOBBY_H - 14, W, 14, H.wall2);
  rect(0, LOBBY_H - 16, W, 3, H.trim);
  // elevator shaft
  drawShaft(0, LOBBY_H);
  text('LOBBY', SHAFT_X, LOBBY_H - 8, 7, '#fff');
  // housekeeping door
  rrect(52, 8, 34, 60, 3, '#8a6a9e');
  rect(55, 11, 28, 54, '#a888bd');
  circle(80, 38, 1.8, '#ffd23f');
  text('STAFF', 69, 74, 7, '#5b3a8e');
  // cart
  rect(54, 8, 1, 1, '#0000');
  // café
  if (S.am.cafe > 0) {
    rrect(94, 8, 58, 34, 3, '#7b4a2b');
    rect(96, 40, 54, 4, '#a7744f');
    rrect(100, 44, 12, 16, 2, '#cfcfcf'); circle(106, 54, 2.5, '#5a3a20');
    text('☕', 128, 52, 11, '#fff');
    rrect(96, 66, 54, 14, 4, '#3b2a1a'); text('CAFÉ', 123, 73, 8, '#ffd9a0');
    for (let i = 0; i < 3; i++) rect(100 + i * 18, 0, 3, 8, '#7b4a2b');
  } else {
    ctx.globalAlpha = 0.45;
    rrect(94, 8, 58, 60, 4, '#c8b8a4');
    ctx.globalAlpha = 1;
    text('Café', 123, 44, 8, '#8a705c'); text('coming soon', 123, 33, 6, '#8a705c', 'center', false);
  }
  // reception clerks
  for (let k = 0; k < S.rec; k++) drawPerson(DESK_X[k], 26, { color: '#2c3e7a', skin: SKINS[(k * 2 + S.hotel) % SKINS.length], hair: HAIRS[k % 3], dir: 1, ph: clock * 2 + k, clerk: true });
  // desk
  rrect(160, 8, 92, 34, 4, H.trim);
  rect(162, 38, 88, 5, '#ffffff55');
  text('RECEPTION', 206, 22, 8, '#fff');
  circle(244, 45, 3, '#ffd23f'); rect(240, 43, 8, 1.5, '#b8860b');
  for (let k = 0; k < S.rec; k++) if (desks[k] && desks[k].busy) {
    const p = Math.min(1, desks[k].t / checkinTime());
    rect(DESK_X[k] - 10, 58, 20, 3, '#0004'); rect(DESK_X[k] - 10, 58, 20 * p, 3, '#3fc45a');
  }
  // signs for amenities
  let sx = 160;
  for (const a of AMENITIES) {
    if (a.id === 'cafe' || S.am[a.id] === 0) continue;
    rrect(sx, 64, 26, 16, 4, '#fff'); text(a.icon, sx + 13, 72, 9, '#000');
    sx += 32;
  }
  // entrance
  rect(300, 0, 58, 78, H.trim);
  rect(304, 0, 50, 72, '#a9dcf5');
  rect(328, 0, 2, 72, H.trim);
  ctx.globalAlpha = 0.35; rect(306, 40, 10, 30, '#fff'); ctx.globalAlpha = 1;
  rrect(296, 78, 66, 10, 3, '#c0392b');
  text('WELCOME', 329, 83, 7, '#fff');
  // plants
  drawPlant(292, 8); drawPlant(156, 8);
  // big sign over lobby
  rrect(105, LOBBY_H - 34, 150, 17, 6, H.roof);
  text(H.name, 180, LOBBY_H - 25.5, 10, '#ffe9a8');
  // missed guest hint
  if (missedShow > 0 && freeRooms().length === 0) {
    rrect(262, 100, 90, 13, 5, '#ff4d6dee'); text('Rooms are full!', 307, 106.5, 7.5, '#fff');
  }
  // outer walls
  rect(0, 0, 3, LOBBY_H, H.trim); rect(W - 3, 0, 3, LOBBY_H, H.trim);
}
function drawPlant(x, y) {
  rrect(x - 5, y, 10, 10, 2, '#b5651d');
  circle(x, y + 16, 6, '#3c9a46'); circle(x - 4, y + 12, 5, '#4fb35a'); circle(x + 4, y + 13, 5, '#2f8a3c');
}
function drawShaft(y, h) {
  rect(6, y, 38, h, '#5d5d6e');
  rect(8, y, 34, h, '#6c6c80');
  // doors
  rect(11, y + 8, 28, 46, '#b9bcc8'); rect(24.5, y + 8, 1, 46, '#80838f');
  rect(10, y + 54, 30, 3, '#4b4b5a');
}

function drawFloor(f) {
  const H = hot();
  const y = floorY(f);
  rect(0, y, W, FLOOR_H, H.wall);
  rect(0, y, W, 6, H.trim);                 // slab
  rect(0, y + FLOOR_H - 4, W, 4, H.wall2);
  drawShaft(y + 6, FLOOR_H - 10);
  rrect(13, y + 66, 24, 12, 3, '#2d2d3a');
  text(String(f + 1), SHAFT_X, y + 72, 9, '#ffd23f');
  for (let s = 0; s < 4; s++) drawRoom(f, s);
  // riders: cars in shaft are drawn in drawPeople
  rect(0, y, 3, FLOOR_H, H.trim); rect(W - 3, y, 3, FLOOR_H, H.trim);
}

function canAffordRoomUp(f, s) {
  const r = S.rooms[f][s];
  return r.o && r.l < ROOM_MAX && S.cash >= roomUpCost(f, r.l);
}
function drawRoom(f, s) {
  const x0 = 50 + s * 77, y = floorY(f) + 6, w = 75, h = FLOOR_H - 10;
  const r = S.rooms[f][s], st = rt[f][s];
  if (!r.o) {
    rect(x0, y, w, h, '#5b4b44');
    for (let i = 0; i < 4; i++) rect(x0 + 4, y + 10 + i * 17, w - 8, 9, '#6e5c53');
    const c = roomBuyCost(f, s);
    const ok = S.cash >= c;
    rrect(x0 + 8, y + 26, w - 16, 26, 6, ok ? '#3fc45a' : '#8d7b70');
    text(ok ? 'BUY ROOM' : '🔒 ROOM', x0 + w / 2, y + 44, 7.5, '#fff');
    text(money(c), x0 + w / 2, y + 33, 9, '#fff');
    return;
  }
  const occ = st.st === 'occ';
  rect(x0, y, w, h, TIER_COLORS[f % TIER_COLORS.length]);
  // wallpaper pattern
  for (let i = 0; i < 5; i++) rect(x0 + 6 + i * 15, y + 22, 1, h - 26, '#0000000d');
  // window
  rect(x0 + 40, y + 40, 26, 24, '#6d4c3a');
  rect(x0 + 42, y + 42, 22, 20, occ ? '#ffe9a8' : hot().sky[0]);
  rect(x0 + 52.5, y + 42, 1, 20, '#6d4c3a');
  // lamp
  rect(x0 + 10, y + 8, 2, 30, '#555');
  ctx.beginPath(); ctx.fillStyle = occ ? '#ffe066' : '#f0d9a8';
  ctx.moveTo(x0 + 4, Y(y + 36)); ctx.lineTo(x0 + 18, Y(y + 36)); ctx.lineTo(x0 + 14, Y(y + 46)); ctx.lineTo(x0 + 8, Y(y + 46)); ctx.fill();
  // bed
  const bc = BLANKETS[f % BLANKETS.length];
  rect(x0 + 20, y + 2, 4, 26, '#6d4c3a');            // headboard
  rect(x0 + 22, y + 10, 46, 9, '#f5f5f5');           // mattress
  rect(x0 + 24, y + 2, 2, 8, '#6d4c3a'); rect(x0 + 64, y + 2, 2, 8, '#6d4c3a');
  if (st.st === 'dirty' || st.st === 'clean') {
    ctx.fillStyle = '#b0a69a';
    ctx.beginPath(); ctx.moveTo(x0 + 30, Y(y + 18));
    for (let i = 0; i <= 8; i++) ctx.lineTo(x0 + 30 + i * 4.5, Y(y + 19 + (i % 2 ? 5 : 0)));
    ctx.lineTo(x0 + 66, Y(y + 13)); ctx.lineTo(x0 + 30, Y(y + 13)); ctx.fill();
    rrect(x0 + 24, y + 18, 9, 5, 2, '#ddd');
    if (st.st === 'dirty') { ctx.globalAlpha = 0.6 + 0.3 * Math.sin(clock * 4); text('~', x0 + 36, y + 32, 9, '#7a6a4a'); text('~', x0 + 50, y + 34, 9, '#7a6a4a'); ctx.globalAlpha = 1; }
  } else {
    rect(x0 + 32, y + 13, 36, 8, bc);
    rect(x0 + 32, y + 19, 36, 2, '#ffffff55');
    rrect(x0 + 23, y + 18, 9, 5, 2, '#fff');
  }
  if (occ) {
    ctx.globalAlpha = 0.18; rect(x0, y, w, h, '#ffcf33'); ctx.globalAlpha = 1;
    rrect(x0 + 34, y + 19, 7, 7, 3, '#f5d0b0');
    const zz = (st.t * 0.8) % 1;
    ctx.globalAlpha = 1 - zz; text('z', x0 + 44 + zz * 6, y + 30 + zz * 14, 7 + zz * 4, '#5b3a8e'); ctx.globalAlpha = 1;
    const p = Math.min(1, st.t / STAY);
    rect(x0 + 6, y + h - 6, w - 12, 3, '#0002'); rect(x0 + 6, y + h - 6, (w - 12) * p, 3, '#ffb238');
  }
  if (st.st === 'clean') {
    rect(x0 + 6, y + h - 6, w - 12, 3, '#0002'); rect(x0 + 6, y + h - 6, (w - 12) * Math.min(1, st.t), 3, '#4fc3f7');
  }
  // divider pillar
  rect(x0 + w, y, 2, h, hot().wall2);
  // level badge
  rrect(x0 + 2, y + h - 15, 30, 11, 4, '#0007');
  text('Lv ' + r.l, x0 + 17, y + h - 9.5, 7, '#fff');
  if (canAffordRoomUp(f, s)) {
    const b = Math.sin(clock * 5 + s) * 1.5;
    circle(x0 + w - 9, y + h - 10 + b, 6, '#3fc45a');
    text('▲', x0 + w - 9, y + h - 10 + b, 7, '#fff');
  }
}

function drawConstruction(y) {
  const H = hot();
  ctx.globalAlpha = 0.9;
  for (let x = 6; x < W; x += 30) { rect(x, y, 3, FLOOR_H, '#c98b2b'); }
  rect(0, y + 28, W, 3, '#c98b2b'); rect(0, y + 58, W, 3, '#c98b2b');
  ctx.globalAlpha = 1;
  const c = floorCost(S.floors);
  const ok = S.cash >= c;
  rrect(80, y + 22, 200, 46, 10, ok ? '#3fc45a' : '#ffffffdd');
  text('🏗 Build floor ' + (S.floors + 1), 180, y + 54, 11, ok ? '#fff' : '#5b3a2a');
  text(money(c), 180, y + 36, 12, ok ? '#fff' : '#a65e00');
  // stripes
  for (let x = 0; x < W; x += 20) { rect(x, y, 10, 5, '#f1c40f'); rect(x + 10, y, 10, 5, '#333'); }
}
function drawRoof(y, under) {
  const H = hot();
  if (!under) {
    rect(0, y, W, 10, H.roof);
    rect(-2, y + 10, W + 4, 4, H.trim);
  } else { y += FLOOR_H; }
  // pool
  if (S.am.pool > 0 && !under) {
    rrect(150, y + 12, 120, 14, 4, '#c8c8c8');
    rect(154, y + 14, 112, 10, '#4fc3f7');
    ctx.globalAlpha = 0.5; for (let i = 0; i < 6; i++) rect(158 + ((i * 20 + clock * 8) % 104), y + 20, 8, 1.5, '#fff'); ctx.globalAlpha = 1;
    rect(286, y + 14, 2, 26, '#888');
    ctx.fillStyle = '#ff6f61'; ctx.beginPath(); ctx.moveTo(270, Y(y + 38)); ctx.lineTo(304, Y(y + 38)); ctx.lineTo(287, Y(y + 48)); ctx.fill();
  }
  if (!under) {
    // neon sign on the roof
    rect(46, y + 14, 3, 22, '#555'); rect(126, y + 14, 3, 22, '#555');
    rrect(30, y + 30, 116, 26, 6, H.roof);
    const glow = 0.75 + 0.25 * Math.sin(clock * 3);
    ctx.globalAlpha = glow; text(HOTELS[S.hotel].name.split(' ')[0].toUpperCase(), 88, y + 46, 11, '#ffe066'); ctx.globalAlpha = 1;
    text('★'.repeat(stars()), 88, y + 36, 8, '#ffd23f');
  }
}

function drawPerson(x, y, o) {
  const dir = o.dir || 1;
  const sw = o.walking ? Math.sin(o.ph) * 3 : 0;
  // legs
  ctx.strokeStyle = o.legs || '#3b3b4f'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  if (!o.clerk) {
    ctx.beginPath(); ctx.moveTo(x - 1.5, Y(y + 8)); ctx.lineTo(x - 1.5 + sw, Y(y)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 1.5, Y(y + 8)); ctx.lineTo(x + 1.5 - sw, Y(y)); ctx.stroke();
  }
  // body
  rrect(x - 4.5, y + 7, 9, 10, 3, o.color);
  if (o.apron) rect(x - 3, y + 7, 6, 7, '#fff');
  if (o.clerk) rect(x - 1, y + 10, 2, 6, '#fff');
  // arm
  ctx.strokeStyle = o.color; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + dir * 2, Y(y + 15)); ctx.lineTo(x + dir * 3 - sw * 0.6, Y(y + 9)); ctx.stroke();
  // head
  circle(x, y + 20.5, 4.2, o.skin);
  ctx.fillStyle = o.hair; ctx.beginPath(); ctx.arc(x, Y(y + 21.5), 4.3, Math.PI, 0); ctx.fill();
  circle(x + dir * 1.8, y + 20.5, 0.7, '#222');
  if (o.hat) { rect(x - 4, y + 24, 8, 4, o.vip ? '#222' : '#c0392b'); rect(x - 6, y + 23.5, 12, 1.5, o.vip ? '#222' : '#c0392b'); }
  if (o.cap) { rect(x - 4, y + 24, 8, 2.5, '#a888bd'); }
  if (o.bag) { rrect(x - dir * 9 - 3, y + 2, 6, 7, 1.5, '#7b4a2b'); rect(x - dir * 9 - 1, y + 9, 2, 2, '#4b2a10'); }
  if (o.cart) { rect(x + dir * 7 - 5, y + 2, 10, 9, '#d9d9e8'); circle(x + dir * 7 - 3, y + 1.5, 1.5, '#444'); circle(x + dir * 7 + 3, y + 1.5, 1.5, '#444'); rect(x + dir * 7 - 4, y + 11, 8, 3, '#fff'); }
}

function drawPeople() {
  // elevator cars for anyone riding
  for (const e of ents) {
    if (!e.riding) continue;
    const lv = e.liftPos;
    const yy = lv <= 0 ? 8 : floorY(lv - 1) + 6 + (lv > 0 && lv < 1 ? 0 : 0);
    const y = lv < 1 ? 8 + (floorY(0) + 6 - 8) * lv : floorY(lv - 1) + 6;
    void yy;
    rrect(10, y + 2, 30, 46, 3, '#f4d35e');
    rect(12, y + 4, 26, 40, '#fff7d6');
    drawPerson(25, y + 6, personStyle(e));
  }
  for (const e of ents) {
    if (e.hidden || e.riding) continue;
    const y = e.f === 0 ? 8 : floorY(e.f - 1) + 6;
    drawPerson(e.x, y, personStyle(e));
    if (e.bubble && e.bubbleT > 0) {
      rrect(e.x - 22, y + 30, 44, 12, 5, '#fff');
      text(e.bubble, e.x, y + 36, 6.5, '#c0392b');
    }
    if (e.vip && e.kind === 'guest') text('★', e.x, y + 33, 7, '#ffd23f');
  }
}
function personStyle(e) {
  if (e.kind === 'hk') return { color: '#8e5bbf', skin: SKINS[(Math.floor(e.home) % SKINS.length)], hair: '#4b2a10', dir: e.dir, walking: e.walking, ph: e.ph, apron: true, cap: true, cart: e.mode === 'job' };
  return { color: e.color, skin: e.skin, hair: e.hair, dir: e.dir, walking: e.walking, ph: e.ph, bag: e.bag && !e.room ? false : e.bag, hat: e.hat, vip: e.vip };
}

// ---------------------------------------------------------------- input
let drag = null;
cv.addEventListener('pointerdown', e => {
  cv.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, sy: e.clientY, sx: e.clientX, cy: camY, moved: false, lastY: e.clientY, lastT: performance.now(), v: 0 };
  camVel = 0;
});
cv.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dy = e.clientY - drag.sy;
  if (Math.abs(dy) > 8 || Math.abs(e.clientX - drag.sx) > 8) drag.moved = true;
  if (drag.moved) {
    camY = drag.cy + dy / sc; clampCam();
    const now = performance.now(), dt = (now - drag.lastT) / 1000;
    if (dt > 0) drag.v = 0.7 * drag.v + 0.3 * ((e.clientY - drag.lastY) / sc / dt);
    drag.lastY = e.clientY; drag.lastT = now;
  }
});
cv.addEventListener('pointerup', e => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.moved) {
    const r = cv.getBoundingClientRect();
    tapWorld((e.clientX - r.left) / sc, camY + vh - (e.clientY - r.top) / sc);
  } else camVel = drag.v;
  drag = null;
});
cv.addEventListener('pointercancel', () => { drag = null; });
cv.addEventListener('wheel', e => { camY -= e.deltaY / sc * 0.6; clampCam(); }, { passive: true });

function tapWorld(x, y) {
  if (actx && actx.state === 'suspended') actx.resume();
  if (limo && limo.st === 'wait' && y < 40 && y > -40 && x > limo.x - 5 && x < limo.x + 95) { tapLimo(); return; }
  if (y < 0) return;
  if (y < LOBBY_H) {
    if (x < 47) openPanel('lift');
    else if (x < 90) openPanel('hk');
    else if (x < 155) openPanel('amenities');
    else if (x < 256) openPanel('rec');
    else openPanel('mkt');
    return;
  }
  const f = Math.floor((y - LOBBY_H) / FLOOR_H);
  if (f < S.floors) {
    if (x < 47) { openPanel('lift'); return; }
    const s = Math.floor((x - 50) / 77);
    if (s >= 0 && s < 4) {
      if (S.rooms[f][s].o) openPanel('room', { f, s }); else buyRoom(f, s);
    }
    return;
  }
  if (f === S.floors && S.floors < hot().floors) { openPanel('build'); return; }
  if (y < topY()) openPanel('amenities');
}

// ---------------------------------------------------------------- actions
function buyRoom(f, s) {
  const c = roomBuyCost(f, s);
  if (!spend(c)) { sfxNo(); toast('You need ' + money(c) + ' for this room'); return; }
  S.rooms[f][s].o = 1;
  sfxBuy(); sparkle(roomX(s), floorY(f) + 40);
  toast(TIERS[f % TIERS.length] + ' room opened!');
  afterChange();
}
function buildFloor() {
  if (S.floors >= hot().floors) return;
  const c = floorCost(S.floors);
  if (!spend(c)) { sfxNo(); return; }
  const f = S.floors;
  S.floors++;
  S.rooms[f][0].o = 1;
  sfxBuy();
  for (let s = 0; s < 4; s++) sparkle(roomX(s), floorY(f) + 40);
  toast('Floor ' + S.floors + ' is open: ' + TIERS[f % TIERS.length] + ' rooms');
  closeSheet();
  afterChange();
}
function bulkCount(level, max, costFn) {
  // how many levels to buy for the chosen bulk mode, and the total cost
  let n = 0, cost = 0, l = level;
  const want = bulk === 'max' ? 1e9 : bulk;
  while (n < want && l < max) {
    const c = costFn(l);
    if (bulk === 'max' && cost + c > S.cash) break;
    cost += c; l++; n++;
  }
  if (bulk === 'max' && n === 0 && level < max) { n = 1; cost = costFn(level); }
  return { n, cost };
}
let bulk = 1;
function afterChange() { lastHtml = ''; renderSheet(); updateHud(true); }

// ---------------------------------------------------------------- UI
const $ = id => document.getElementById(id);
const sheetWrap = $('sheetWrap'), sheetBody = $('sheetBody'), sheetTitle = $('sheetTitle');
let panel = null, panelArg = null, lastHtml = '', openedAt = 0;
function openPanel(p, arg) {
  panel = p; panelArg = arg || null; lastHtml = ''; openedAt = performance.now();
  sheetWrap.classList.add('show');
  renderSheet();
  sheetBody.scrollTop = 0;
  beep(660, 0.05, 'triangle', 0.02);
}
function closeSheet() { panel = null; sheetWrap.classList.remove('show'); }
$('sheetClose').onclick = closeSheet;
// Close on a backdrop tap only when the whole tap happened on the backdrop. The tap
// that opened the panel (on the canvas) is followed by a click on the new backdrop,
// which used to close the panel straight away.
let backdropDown = false;
sheetWrap.addEventListener('pointerdown', e => { backdropDown = e.target === sheetWrap && performance.now() - openedAt > 350; });
sheetWrap.addEventListener('click', e => { if (e.target === sheetWrap && backdropDown) closeSheet(); backdropDown = false; });
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => { if (panel === b.dataset.panel) closeSheet(); else openPanel(b.dataset.panel); });

function btn(act, label, cost, opts) {
  opts = opts || {};
  const dis = opts.disabled || (cost != null && S.cash < cost);
  return `<button class="btn ${opts.cls || ''}" data-act="${act}" ${dis ? 'disabled' : ''}>${label}${cost != null ? `<small>${money(cost)}</small>` : ''}${opts.sub ? `<small>${opts.sub}</small>` : ''}</button>`;
}
function card(icon, title, sub, button, cls) {
  return `<div class="card ${cls || ''}"><div class="ico">${icon}</div><div class="info"><b>${title}</b><small>${sub}</small></div>${button || ''}</div>`;
}
const bulkBar = () => `<div class="bulk">${[1, 10, 'max'].map(b => `<button data-bulk="${b}" class="${bulk === b ? 'sel' : ''}">${b === 'max' ? 'MAX' : 'x' + b}</button>`).join('')}</div>`;

function upCard(icon, title, sub, level, max, costFn, act) {
  if (level >= max) return card(icon, title, sub + '<br>Maxed out', '<button class="btn" disabled>MAX</button>');
  const { n, cost } = bulkCount(level, max, costFn);
  return card(icon, title + ` <span style="color:#8a705c;font-size:12px">Lv ${level}</span>`, sub, btn(act, 'Upgrade' + (n > 1 ? ' x' + n : ''), cost));
}

function renderSheet() {
  if (!panel) return;
  let title = '', h = '';
  const H = hot();
  if (panel === 'room') {
    const { f, s } = panelArg; const r = S.rooms[f][s];
    title = `${TIERS[f % TIERS.length]} Room ${f + 1}0${s + 1}`;
    const pay = roomPay(f, r.l) * spendMult();
    const { n, cost } = bulkCount(r.l, ROOM_MAX, l => roomUpCost(f, l));
    const nextPay = roomPay(f, Math.min(ROOM_MAX, r.l + n)) * spendMult();
    const nextMs = MILESTONES.find(m => m > r.l);
    const prevMs = [...MILESTONES].reverse().find(m => m <= r.l) || 0;
    h += `<div class="stat-grid"><div class="stat"><small>Level</small><b>${r.l}${r.l < ROOM_MAX ? ` <em>→ ${r.l + n}</em>` : ''}</b></div>
      <div class="stat"><small>Pay per guest</small><b>${money(pay)}${r.l < ROOM_MAX ? ` <em>→ ${money(nextPay)}</em>` : ''}</b></div></div>`;
    if (nextMs) h += `<div class="note">Level ${nextMs} doubles this room's price. <div class="bar"><span style="width:${(r.l - prevMs) / (nextMs - prevMs) * 100}%"></span></div></div>`;
    h += bulkBar();
    h += r.l >= ROOM_MAX ? '<button class="btn wide" disabled>Max level</button>' : btn('roomUp', 'Upgrade' + (n > 1 ? ' x' + n : ''), cost, { cls: 'wide' });
    h += `<div class="note">Guests stay about ${STAY} seconds and pay when they leave. Then a housekeeper has to clean the room before it can be booked again.</div>`;
  } else if (panel === 'rec') {
    title = 'Reception';
    h += staffStats();
    h += upCard('🛎', 'Check-in speed', `${checkinTime().toFixed(2)} s per guest`, S.recL, REC_MAX, recUpCost, 'recUp');
    if (S.rec < 3) h += card('🧑‍💼', 'Hire receptionist', `${S.rec} of 3 desks staffed. Each desk checks in guests at the same time.`, btn('recHire', 'Hire', recHireCost(S.rec)));
    else h += card('🧑‍💼', 'Receptionists', 'All 3 desks are staffed', '');
  } else if (panel === 'hk') {
    title = 'Housekeeping';
    h += staffStats();
    h += upCard('🧹', 'Cleaning skill', `${cleanTime().toFixed(2)} s per room, walks faster too`, S.hkL, HKL_MAX, hkUpCost, 'hkUp');
    if (S.hk < HK_MAX) h += card('🧺', 'Hire housekeeper', `${S.hk} of ${HK_MAX} hired. Dirty rooms can't take new guests.`, btn('hkHire', 'Hire', hkHireCost(S.hk)));
    else h += card('🧺', 'Housekeepers', 'Full team of 8', '');
  } else if (panel === 'lift') {
    title = 'Elevator';
    h += upCard('🛗', 'Elevator speed', `${liftPerFloor().toFixed(2)} s per floor`, S.lift, LIFT_MAX, liftUpCost, 'liftUp');
    h += '<div class="note">A faster elevator gets guests to their rooms (and housekeepers to the mess) sooner, so rooms turn over faster.</div>';
  } else if (panel === 'mkt') {
    title = 'Marketing';
    h += staffStats();
    h += upCard('📣', 'Advertising', `${(arrivalRate() * 60).toFixed(1)} guests arrive per minute`, S.mkt, MKT_MAX, mktUpCost, 'mktUp');
    h += '<div class="note">Stars and the Parking Lot also bring more guests. If all rooms are busy, new guests walk away.</div>';
  } else if (panel === 'staff') {
    title = 'Staff & operations';
    h += staffStats();
    h += bulkBar();
    h += upCard('🛎', 'Reception skill', `${checkinTime().toFixed(2)} s per check-in`, S.recL, REC_MAX, recUpCost, 'recUp');
    if (S.rec < 3) h += card('🧑‍💼', 'Hire receptionist', `${S.rec}/3 desks`, btn('recHire', 'Hire', recHireCost(S.rec)));
    h += upCard('🧹', 'Housekeeping skill', `${cleanTime().toFixed(2)} s per room`, S.hkL, HKL_MAX, hkUpCost, 'hkUp');
    if (S.hk < HK_MAX) h += card('🧺', 'Hire housekeeper', `${S.hk}/${HK_MAX} hired`, btn('hkHire', 'Hire', hkHireCost(S.hk)));
    h += upCard('🛗', 'Elevator', `${liftPerFloor().toFixed(2)} s per floor`, S.lift, LIFT_MAX, liftUpCost, 'liftUp');
    h += upCard('📣', 'Marketing', `${(arrivalRate() * 60).toFixed(1)} guests/min`, S.mkt, MKT_MAX, mktUpCost, 'mktUp');
  } else if (panel === 'amenities') {
    title = 'Amenities';
    h += `<div class="note">Spending amenities raise every guest's bill. Your guests now spend <b>x${spendMult().toFixed(2)}</b>.</div>`;
    for (const a of AMENITIES) {
      const l = S.am[a.id];
      const eff = a.kind === 'arrive' ? `+${Math.round(a.bonus * 100)}% guests per level` : `+${Math.round(a.bonus * 100)}% guest spending per level`;
      if (l === 0) h += card(a.icon, a.name, a.desc + '. ' + eff, btn('am:' + a.id, 'Open', amenCost(a, 0), { cls: 'purple' }));
      else if (l >= AMEN_MAX) h += card(a.icon, a.name + ' <span style="color:#8a705c;font-size:12px">Lv ' + l + '</span>', eff + '<br>Maxed out', '<button class="btn" disabled>MAX</button>');
      else h += card(a.icon, a.name + ` <span style="color:#8a705c;font-size:12px">Lv ${l}</span>`, eff + `. Now +${Math.round(a.bonus * l * 100)}%`, btn('am:' + a.id, 'Upgrade', amenCost(a, l)));
    }
  } else if (panel === 'build') {
    title = 'Build floor ' + (S.floors + 1);
    const f = S.floors;
    h += card('🏗', TIERS[f % TIERS.length] + ' floor', `Comes with one room that pays ${money(roomPay(f, 1) * spendMult())} per guest, and 3 more rooms to buy.`, btn('build', 'Build', floorCost(f)));
    h += `<div class="note">${H.name} can grow to ${H.floors} floors. Every floor up has pricier rooms.</div>`;
  } else if (panel === 'goals') {
    title = 'Goals';
    h += '<div class="note">Finish goals for gems and a cash bonus.</div>';
    let shown = 0;
    for (let i = 0; i < GOALS.length && shown < 6; i++) {
      if (S.goals.includes(i)) continue;
      const g = GOALS[i];
      const done = g[1]();
      h += card(done ? '✅' : '🎯', g[0], `Reward: ${g[2]} ◆ + ${money(goalCash())}`, done ? btn('goal:' + i, 'Claim', null, { cls: 'gem' }) : '', done ? 'done' : '');
      shown++;
    }
    if (!shown) h += card('🏆', 'All goals done!', 'Open your next hotel in the Hotels tab for a new set of goals.', '');
  } else if (panel === 'shop') {
    title = 'Gem shop';
    const now = Date.now();
    const giftReady = now >= S.gift;
    h += card('🎁', 'Free gift', giftReady ? '2 gems and 10 minutes of income. Comes back every 4 hours.' : 'Next gift in ' + dur((S.gift - now) / 1000), giftReady ? btn('gift', 'Open', null, { cls: 'gem' }) : '<button class="btn" disabled>Wait</button>');
    h += card('💰', 'Cash crate', `Get ${money(crateCash())} now (30 minutes of income)`, btn('crate', '10 ◆', null, { cls: 'gem', disabled: S.gems < 10 }));
    const bellCost = 30 * Math.pow(2, S.bells);
    h += card('🔔', 'Golden bell', `Permanent x1.5 income, kept in every hotel. Owned: ${S.bells}/5`, S.bells < 5 ? btn('bell', bellCost + ' ◆', null, { cls: 'gem', disabled: S.gems < bellCost }) : '<button class="btn" disabled>MAX</button>');
    const nmCost = 20 * (S.nightMgr + 1);
    h += card('🌙', 'Night manager', `Earn while you're away for up to ${2 + 2 * S.nightMgr} hours (+2 h each). Owned: ${S.nightMgr}/3`, S.nightMgr < 3 ? btn('night', nmCost + ' ◆', null, { cls: 'gem', disabled: S.gems < nmCost }) : '<button class="btn" disabled>MAX</button>');
    h += '<div class="note">Gems come from goals, free gifts and celebrity limos (tap the black limo when it stops outside).</div>';
  } else if (panel === 'hotels') {
    title = 'Hotel chain';
    h += `<div class="note">Get ${H.name} to 5 stars, then open the next hotel. You start the new hotel from scratch, but prices there are far higher, and every hotel you finish adds +25% income forever. Gems, golden bells and night managers come with you.</div>`;
    HOTELS.forEach((ho, i) => {
      let b = '';
      if (i < S.hotel) b = '<button class="btn" disabled>Done</button>';
      else if (i === S.hotel) b = '<button class="btn purple" disabled>Here</button>';
      else if (i === S.hotel + 1) b = btn('move', 'Open', nextHotelCost(), { disabled: stars() < 5, cls: 'purple' });
      const sub = i === S.hotel ? `${ho.city} · ${stars()}★ · ${S.floors}/${ho.floors} floors` : i === S.hotel + 1 ? `${ho.city} · ${ho.floors} floors${stars() < 5 ? ' · needs 5★ here' : ''}` : `${ho.city} · ${ho.floors} floors`;
      h += card(i < S.hotel ? '✅' : i === S.hotel ? '🏨' : '🔒', ho.name, sub, b, i > S.hotel + 1 ? 'locked' : '');
    });
    h += '<h3>How to get stars</h3>';
    const own = ownedRooms(), opened = AMENITIES.filter(a => S.am[a.id] > 0).length, all = H.floors * 4;
    let lv = 0; for (let f = 0; f < S.floors; f++) for (const r of S.rooms[f]) if (r.o) lv += r.l;
    const ck = b => b ? '✅' : '⬜';
    h += `<div class="note">${ck(own >= 4)} ★2: own 4 rooms (${own})<br>${ck(own >= 10 && opened >= 1)} ★3: own 10 rooms and open 1 amenity<br>${ck(S.floors >= H.floors && opened >= 3)} ★4: build all ${H.floors} floors and open 3 amenities<br>${ck(own >= all && lv >= all * 40 && opened >= 5)} ★5: own all ${all} rooms, average room level 40 (${Math.floor(lv / Math.max(1, own))}), open all 5 amenities</div>`;
  } else if (panel === 'settings') {
    title = 'More';
    h += `<div class="stat-grid"><div class="stat"><small>Guests served here</small><b>${fmt(S.hg)}</b></div><div class="stat"><small>Total earned</small><b>${money(S.totalEarned)}</b></div>
      <div class="stat"><small>Income bonus</small><b>x${(Math.pow(1.5, S.bells) * (1 + 0.25 * S.chain)).toFixed(2)}</b></div><div class="stat"><small>Guests turned away</small><b>${fmt(missed)}</b></div></div>`;
    h += `<div class="row2">${btn('sound', S.sound ? '🔊 Sound on' : '🔇 Sound off', null, { cls: 'purple' })}${btn('help', '❓ How to play', null, { cls: 'purple' })}</div>`;
    h += '<h3>Save code</h3><div class="note">Copy this code to back up your hotel, or paste a code and tap Load.</div>';
    h += `<textarea id="saveCode" spellcheck="false"></textarea><div class="row2">${btn('copy', 'Copy my code')}${btn('paste', 'Paste')}${btn('loadCode', 'Load', null, { cls: 'purple' })}</div>`;
    h += '<h3>Danger zone</h3>' + btn('reset', 'Reset everything', null, { cls: 'red wide' });
  }
  sheetTitle.textContent = title;
  if (h !== lastHtml) {
    const keepCode = panel === 'settings' && $('saveCode') ? $('saveCode').value : null;
    const st = sheetBody.scrollTop;
    sheetBody.innerHTML = h; lastHtml = h;
    sheetBody.scrollTop = st;
    if (panel === 'settings') $('saveCode').value = keepCode != null ? keepCode : '';
  }
}
function staffStats() {
  const own = ownedRooms();
  const arr = arrivalRate() * 60;
  const chk = S.rec * 60 / checkinTime();
  const cln = S.hk * 60 / (cleanTime() + 3 + liftPerFloor() * S.floors);
  const rms = own * 60 / (STAY + 4 + liftPerFloor() * S.floors);
  const minv = Math.min(arr, chk, cln, rms);
  const tag = v => v === minv ? ' <em style="color:#d13c3c">◀ slowest</em>' : '';
  return `<div class="stat-grid"><div class="stat"><small>Arrivals /min</small><b>${arr.toFixed(1)}${tag(arr)}</b></div><div class="stat"><small>Check-ins /min</small><b>${chk.toFixed(1)}${tag(chk)}</b></div>
    <div class="stat"><small>Cleanings /min</small><b>${cln.toFixed(1)}${tag(cln)}</b></div><div class="stat"><small>Room turnover /min</small><b>${rms.toFixed(1)}${tag(rms)}</b></div></div>`;
}
const goalCash = () => Math.max(100 * HM(), rateNow() * 120);
const crateCash = () => Math.max(500 * HM(), rateNow() * 1800);

sheetBody.addEventListener('click', e => {
  const bb = e.target.closest('[data-bulk]');
  if (bb) { bulk = bb.dataset.bulk === 'max' ? 'max' : +bb.dataset.bulk; afterChange(); return; }
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  doAct(b.dataset.act);
});

function doAct(act) {
  const lvlUp = (key, max, costFn) => {
    const { n, cost } = bulkCount(S[key], max, costFn);
    if (n && spend(cost)) { S[key] += n; sfxBuy(); return true; }
    sfxNo(); return false;
  };
  if (act === 'roomUp') {
    const { f, s } = panelArg; const r = S.rooms[f][s];
    const { n, cost } = bulkCount(r.l, ROOM_MAX, l => roomUpCost(f, l));
    const before = r.l;
    if (n && spend(cost)) {
      r.l += n; sfxBuy();
      const ms = MILESTONES.find(m => m > before && m <= r.l);
      if (ms) toast('Level ' + ms + '! Room price doubled');
      if (!S.tutorial) S.tutorial = 1;
    } else sfxNo();
  } else if (act === 'recUp') lvlUp('recL', REC_MAX, recUpCost);
  else if (act === 'hkUp') { lvlUp('hkL', HKL_MAX, hkUpCost); for (const e of ents) if (e.kind === 'hk') e.speed = hkSpeed(); }
  else if (act === 'liftUp') lvlUp('lift', LIFT_MAX, liftUpCost);
  else if (act === 'mktUp') lvlUp('mkt', MKT_MAX, mktUpCost);
  else if (act === 'recHire') { if (S.rec < 3 && spend(recHireCost(S.rec))) { S.rec++; sfxBuy(); toast('New receptionist hired'); } }
  else if (act === 'hkHire') { if (S.hk < HK_MAX && spend(hkHireCost(S.hk))) { addHousekeeper(S.hk); S.hk++; sfxBuy(); toast('New housekeeper hired'); } }
  else if (act.startsWith('am:')) {
    const a = AMENITIES.find(x => x.id === act.slice(3));
    const l = S.am[a.id];
    if (l < AMEN_MAX && spend(amenCost(a, l))) { S.am[a.id]++; sfxBuy(); if (l === 0) toast(a.name + ' is open!'); }
  } else if (act === 'build') buildFloor();
  else if (act.startsWith('goal:')) {
    const i = +act.slice(5);
    if (!S.goals.includes(i) && GOALS[i][1]()) { S.goals.push(i); S.gems += GOALS[i][2]; earn(goalCash()); sfxBuy(); toast('Goal done! +' + GOALS[i][2] + ' ◆'); }
  } else if (act === 'gift') {
    if (Date.now() >= S.gift) { S.gems += 2; earn(Math.max(200 * HM(), rateNow() * 600)); S.gift = Date.now() + 4 * 3600e3; sfxBuy(); toast('Gift opened: +2 ◆'); }
  } else if (act === 'crate') { if (S.gems >= 10) { S.gems -= 10; const c = crateCash(); earn(c); sfxBuy(); toast('+' + money(c)); } }
  else if (act === 'bell') { const c = 30 * Math.pow(2, S.bells); if (S.bells < 5 && S.gems >= c) { S.gems -= c; S.bells++; sfxBuy(); toast('Golden bell: income x1.5 forever'); } }
  else if (act === 'night') { const c = 20 * (S.nightMgr + 1); if (S.nightMgr < 3 && S.gems >= c) { S.gems -= c; S.nightMgr++; sfxBuy(); toast('Night manager hired'); } }
  else if (act === 'move') confirmMove();
  else if (act === 'sound') { S.sound = S.sound ? 0 : 1; }
  else if (act === 'help') showHelp();
  else if (act === 'copy') {
    const code = exportCode();
    $('saveCode').value = code;
    try { if (window.AndroidBridge) AndroidBridge.copyText(code); else navigator.clipboard.writeText(code); toast('Save code copied'); } catch (e) { toast('Select the code and copy it'); }
  } else if (act === 'paste') {
    const put = t => { $('saveCode').value = (t || '').trim(); };
    try { if (window.AndroidBridge) put(AndroidBridge.readClipboard()); else navigator.clipboard.readText().then(put, () => toast('Paste the code into the box')); } catch (e) { toast('Paste the code into the box'); }
  } else if (act === 'loadCode') importCode($('saveCode').value);
  else if (act === 'reset') confirmReset();
  saveNow();
  afterChange();
}

function exportCode() { saveNow(); return 'LL1:' + btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function importCode(code) {
  try {
    code = (code || '').trim();
    if (!code.startsWith('LL1:')) throw 0;
    const s = JSON.parse(decodeURIComponent(escape(atob(code.slice(4)))));
    if (!s || s.v !== 1 || !s.rooms) throw 0;
    S = s; S.last = Date.now();
    initRuntime(); saveNow(); closeSheet(); toast('Save loaded');
  } catch (e) { toast('That code did not work'); sfxNo(); }
}

// ---------------------------------------------------------------- goals
const GOALS = [
  ['Buy a second room', () => ownedRooms() >= 2, 3],
  ['Upgrade a room to level 5', () => maxRoomLvl() >= 5, 3],
  ['Raise Marketing to level 3', () => S.mkt >= 3, 3],
  ['Hire a second housekeeper', () => S.hk >= 2, 4],
  ['Build floor 2', () => S.floors >= 2, 4],
  ['Open the Café', () => S.am.cafe >= 1, 5],
  ['Check in 40 guests', () => S.hg >= 40, 4],
  ['Raise Reception skill to level 5', () => S.recL >= 5, 4],
  ['Own 6 rooms', () => ownedRooms() >= 6, 5],
  ['Upgrade a room to level 10', () => maxRoomLvl() >= 10, 5],
  ['Open the Parking Lot', () => S.am.park >= 1, 5],
  ['Build floor 3', () => S.floors >= 3, 5],
  ['Reach 3 stars', () => stars() >= 3, 6],
  ['Hire a second receptionist', () => S.rec >= 2, 6],
  ['Raise the Elevator to level 8', () => S.lift >= 8, 5],
  ['Open the Restaurant', () => S.am.rest >= 1, 6],
  ['Check in 250 guests', () => S.hg >= 250, 6],
  ['Build floor 4', () => S.floors >= 4, 6],
  ['Upgrade a room to level 25', () => maxRoomLvl() >= 25, 8],
  ['Hire 4 housekeepers', () => S.hk >= 4, 6],
  ['Reach 4 stars', () => stars() >= 4, 8],
  ['Open the Spa', () => S.am.spa >= 1, 8],
  ['Hire a third receptionist', () => S.rec >= 3, 6],
  ['Build every floor', () => S.floors >= hot().floors, 8],
  ['Upgrade a room to level 50', () => maxRoomLvl() >= 50, 10],
  ['Open the Rooftop Pool', () => S.am.pool >= 1, 10],
  ['Check in 1,000 guests', () => S.hg >= 1000, 8],
  ['Reach 5 stars', () => stars() >= 5, 15],
];

// ---------------------------------------------------------------- modals
const modalWrap = $('modalWrap'), modal = $('modal');
function showModal(html, onBtn) {
  modal.innerHTML = html;
  modalWrap.classList.add('show');
  modal.onclick = e => { const b = e.target.closest('[data-m]'); if (!b || b.disabled) return; const k = b.dataset.m; modalWrap.classList.remove('show'); if (onBtn) onBtn(k); };
}
function confirmMove() {
  const n = HOTELS[S.hotel + 1];
  if (!n) return;
  showModal(`<h2>Open ${n.name}?</h2><p>You sell ${hot().name} to fund a bigger hotel in ${n.city}. You start the new hotel from scratch, with +25% more income forever and much higher prices.</p><p>Costs <b>${money(nextHotelCost())}</b>.</p>
    <button class="btn purple wide" data-m="go">Open it!</button><button class="btn red wide" data-m="no">Not yet</button>`, k => {
    if (k !== 'go') return;
    if (stars() < 5 || !spend(nextHotelCost())) { toast('Not enough cash'); return; }
    const keep = { gems: S.gems, bells: S.bells, nightMgr: S.nightMgr, chain: S.chain + 1, sound: S.sound, totalEarned: S.totalEarned, gift: S.gift, tutorial: S.tutorial };
    S = freshHotel(S.hotel + 1, keep);
    buckets.fill(0); runTime = 0;
    initRuntime(); camY = -52; closeSheet(); saveNow();
    showModal(`<h2>Welcome to ${hot().name}!</h2><p>${hot().city} is a bigger market: rooms pay far more, and this hotel can grow to ${hot().floors} floors.</p><button class="btn wide" data-m="ok">Let's go</button>`);
    sfxBuy();
  });
}
function confirmReset() {
  showModal('<h2>Reset everything?</h2><p>This deletes your whole hotel chain, gems and bells. It cannot be undone.</p><button class="btn red wide" data-m="go">Reset</button><button class="btn wide" data-m="no">Keep playing</button>', k => {
    if (k !== 'go') return;
    S = freshHotel(0); initRuntime(); camY = -52; closeSheet(); saveNow(); showHelp();
  });
}
function showHelp() {
  showModal(`<h2>🏨 Lucky Lodge</h2><p style="text-align:left">Guests arrive, check in at <b>Reception</b>, ride the <b>elevator</b> to their room and pay when they leave. A <b>housekeeper</b> then cleans the room before the next guest can use it.</p>
    <p style="text-align:left">Tap anything to upgrade it: rooms, the desk, the staff door, the elevator or the entrance. Green ▲ arrows show what you can afford. Build floors for pricier rooms, open amenities, and grow to 5 stars to open your next hotel.</p>
    <p style="text-align:left">Drag up and down to see the whole building. Your hotel keeps earning while you're away.</p><button class="btn wide" data-m="ok">Open the doors!</button>`);
}
function offlineCheck(prevLast) {
  const away = (Date.now() - prevLast) / 1000;
  if (away < 60 || !S.rate) return;
  const cap = (2 + 2 * S.nightMgr) * 3600;
  const t = Math.min(away, cap);
  const amt = S.rate * t * 0.5;
  if (amt <= 0) return;
  showModal(`<h2>Welcome back!</h2><p>You were away for ${dur(away)}. Your staff kept the hotel running${away > cap ? ` (for up to ${dur(cap)})` : ''}.</p><div class="big">${money(amt)}</div>
    <button class="btn wide" data-m="one">Collect</button><button class="btn gem wide" data-m="two" ${S.gems < 5 ? 'disabled' : ''}>Collect x2 (5 ◆)</button>`, k => {
    if (k === 'two' && S.gems >= 5) { S.gems -= 5; earn(amt * 2); } else earn(amt);
    sfxBuy(); saveNow();
  });
}

// ---------------------------------------------------------------- HUD
const toastsEl = $('toasts');
function toast(msg) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg;
  toastsEl.appendChild(d); setTimeout(() => d.remove(), 2700);
  while (toastsEl.children.length > 3) toastsEl.firstChild.remove();
}
let hudT = 0;
function updateHud(force) {
  $('cash').textContent = money(S.cash).slice(1);
  if (!force && hudT > 0) return;
  hudT = 0.25;
  $('rate').textContent = money(rateNow() * 60) + '/min';
  $('gems').textContent = S.gems;
  $('hotelName').textContent = hot().name;
  const st = stars();
  $('stars').textContent = '★'.repeat(st) + '☆'.repeat(5 - st);
  const b = $('boostBtn');
  if (boosting()) { b.classList.add('on'); $('boostTime').textContent = dur((S.boostEnd - Date.now()) / 1000); }
  else { b.classList.remove('on'); $('boostTime').textContent = ''; }
  $('goalDot').classList.toggle('show', GOALS.some((g, i) => !S.goals.includes(i) && g[1]()));
}
$('boostBtn').onclick = () => {
  const now = Date.now();
  const left = Math.max(0, S.boostEnd - now);
  if (left > 56 * 60e3) { toast('Boost is full (60 min max)'); return; }
  S.boostEnd = now + Math.min(60 * 60e3, left + 4 * 60e3);
  toast('Promo campaign! x2 income for 4 more minutes');
  sfxBuy(); updateHud(true); saveNow();
};

window.mobileBack = () => {
  if (modalWrap.classList.contains('show')) { modalWrap.classList.remove('show'); return true; }
  if (panel) { closeSheet(); return true; }
  return false;
};

// ---------------------------------------------------------------- loop
let lastT = performance.now(), saveT = 0, uiT = 0, hiddenAt = 0;
function frame(t) {
  let dt = (t - lastT) / 1000; lastT = t;
  if (dt > 0.25) dt = 0.25;
  clock += dt;
  update(dt);
  draw();
  hudT -= dt; updateHud(false);
  uiT -= dt; if (uiT <= 0) { uiT = 0.4; renderSheet(); }
  saveT += dt; if (saveT > 5) { saveT = 0; saveNow(); }
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { saveNow(); hiddenAt = Date.now(); }
  else if (hiddenAt) { const prev = hiddenAt; hiddenAt = 0; lastT = performance.now(); offlineCheck(prev); }
});
window.addEventListener('resize', resize);
window.addEventListener('pagehide', saveNow);

// ---------------------------------------------------------------- start
const saved = load();
if (saved) {
  S = saved;
  if (!S.am) S.am = { cafe: 0, park: 0, rest: 0, spa: 0, pool: 0 };
} else S = freshHotel(0);
initRuntime();
resize();
camY = -52;
if (!saved) showHelp(); else offlineCheck(saved.last || Date.now());
updateHud(true);
// debug hook for tests
window.__LL = { get S() { return S; }, set S(v) { S = v; }, update, initRuntime, fmt, stars, rateNow,
  candidates() {
    // every purchase on offer right now, for automated balance tests
    const c = [];
    for (let f = 0; f < S.floors; f++) for (let s = 0; s < 4; s++) {
      const r = S.rooms[f][s];
      if (!r.o) c.push({ cost: roomBuyCost(f, s), go: () => buyRoom(f, s) });
      else if (r.l < ROOM_MAX) c.push({ cost: roomUpCost(f, r.l), go: () => { panel = 'room'; panelArg = { f, s }; doAct('roomUp'); } });
    }
    if (S.floors < hot().floors) c.push({ cost: floorCost(S.floors), go: buildFloor });
    if (S.rec < 3) c.push({ cost: recHireCost(S.rec), go: () => doAct('recHire') });
    if (S.hk < HK_MAX) c.push({ cost: hkHireCost(S.hk), go: () => doAct('hkHire') });
    if (S.recL < REC_MAX) c.push({ cost: recUpCost(S.recL), go: () => doAct('recUp') });
    if (S.hkL < HKL_MAX) c.push({ cost: hkUpCost(S.hkL), go: () => doAct('hkUp') });
    if (S.lift < LIFT_MAX) c.push({ cost: liftUpCost(S.lift), go: () => doAct('liftUp') });
    if (S.mkt < MKT_MAX) c.push({ cost: mktUpCost(S.mkt), go: () => doAct('mktUp') });
    for (const a of AMENITIES) if (S.am[a.id] < AMEN_MAX) c.push({ cost: amenCost(a, S.am[a.id]), go: () => doAct('am:' + a.id) });
    if (stars() >= 5 && S.hotel < HOTELS.length - 1) c.push({ cost: nextHotelCost(), go: () => { confirmMove(); modal.querySelector('[data-m="go"]').click(); modalWrap.classList.remove('show'); }, move: true });
    return c;
  } };
requestAnimationFrame(frame);
})();
