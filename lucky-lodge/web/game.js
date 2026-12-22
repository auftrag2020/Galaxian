// Lucky Lodge: Idle Hotel — an original idle hotel tycoon game.
// Guests arrive, queue at reception, ride the elevator, stay in a room and pay when
// they leave. Housekeepers clean the room before the next guest can use it.
// You grow a chain of six hotels. Each has its own look, rooms, amenities and twist,
// and you can switch between every hotel you own.
(() => {
'use strict';

// ---------------------------------------------------------------- hotel data
const A = (name, icon, cost, bonus, desc, arrive) => ({ name, icon, cost, bonus, desc, arrive: !!arrive });
const HOTELS = [
  { id: 'forest', name: 'Pine Hollow Motel', city: 'Pine Hollow', floors: 5, mult: 1, stay: 9, pay: 1,
    wall: '#b9783f', wall2: '#8e5528', trim: '#5a3418', roof: '#6b2f1e', lobby: '#f1d7ad', floor: ['#a8784a', '#b98a58'],
    sky: ['#78c4ef', '#d6f1ff'], night: false,
    rooms: ['#d9a86a', '#cf9d62', '#c79157', '#d6a46d', '#c48a4f'],
    blankets: ['#c0392b', '#2e7d32', '#1565c0', '#8e5bbf', '#e67e22'],
    tiers: ['Bunk', 'Cabin', 'Log', 'Lakeview', 'Ranger Suite'],
    amen: [A('Camp Café', '☕', 500, 0.05, 'Pancakes and strong coffee'), A('RV Park', '🚐', 2000, 0.06, 'Room for campers to park', 1),
      A('Lakeside Diner', '🍳', 12000, 0.08, 'Trout and fries'), A('Wood Sauna', '🧖', 120000, 0.12, 'Hot steam after a long hike'), A('Canoe Dock', '🛶', 900000, 0.18, 'Paddle out at sunrise')],
    feature: 'campfire', twist: '🔥 Campfire: tap the campfire by the elevator to light it. While it burns, guests spend 30% more.',
    guests: 'hikers' },
  { id: 'harbor', name: 'Harborview Inn', city: 'Gull Bay', floors: 6, mult: 40, stay: 9, pay: 1,
    wall: '#e9f1f5', wall2: '#9fc3d6', trim: '#1f4e79', roof: '#16365a', lobby: '#e3f1f8', floor: ['#c9a77c', '#b8936a'],
    sky: ['#6fb3e8', '#ffe9c9'], night: false,
    rooms: ['#eaf4fa', '#dff0f7', '#f3f7ea', '#e8f1fb', '#f5efe4', '#e3eef5'],
    blankets: ['#1f4e79', '#c0392b', '#2a9d8f', '#e9c46a', '#264653', '#e76f51'],
    tiers: ['Deckhand', 'Porthole', 'Sailor', 'Harbor', 'Captain', 'Lighthouse Suite'],
    amen: [A('Chowder Café', '🥣', 500, 0.05, 'Clam chowder in bread bowls'), A('Ferry Pier', '⛴', 2000, 0.06, 'Bigger ferries, more often', 1),
      A('Seafood Grill', '🦞', 12000, 0.08, 'Lobster night every night'), A('Lighthouse Tours', '🗼', 120000, 0.12, 'Climb to the top at sunset'), A('Yacht Club', '⛵', 900000, 0.18, 'Members only, prices to match')],
    feature: 'ferry', twist: '⛴ Ferry: guests don\'t trickle in, they arrive in big groups each time the ferry docks. Fast check-in keeps the line from overflowing.',
    guests: 'sailors' },
  { id: 'maple', name: 'Maple Grand', city: 'Redwood Falls', floors: 7, mult: 1600, stay: 9, pay: 1,
    wall: '#a8442f', wall2: '#7d2f22', trim: '#3d1b14', roof: '#2e2a33', lobby: '#f6e3cf', floor: ['#3d1b14', '#e8d3b0'],
    sky: ['#f2a65a', '#ffe3b8'], night: false,
    rooms: ['#6b1f2a', '#1f4d3a', '#2c3e6b', '#5b2a5e', '#6b4a1f', '#1f5b5b', '#6b2f1f'],
    blankets: ['#f2e3c6', '#e8c77a', '#f5f0e6', '#d9b48f', '#f0d9a8', '#efe6d2', '#e6c9a8'],
    tiers: ['Garden', 'Heritage', 'Classic', 'Deluxe', 'Grand', 'Royal', 'Maple Suite'],
    amen: [A('Tea Room', '🫖', 500, 0.05, 'Scones at four o\'clock'), A('Carriage House', '🐎', 2000, 0.06, 'Horse carriages from the station', 1),
      A('Grand Ballroom', '💃', 12000, 0.08, 'Weddings every weekend'), A('Library Lounge', '📚', 120000, 0.12, 'Leather chairs and old books'), A('Hedge Garden', '🌳', 900000, 0.18, 'A maze on the roof terrace')],
    feature: 'service', twist: '🔔 Room service: guests ring for service while they stay. Tap a room with a bell for a tip, or hire butlers to answer the bells for you.',
    guests: 'gentry' },
  { id: 'city', name: 'Skyline Tower', city: 'Neon City', floors: 9, mult: 64000, stay: 6, pay: 0.75,
    wall: '#2b3548', wall2: '#1c2333', trim: '#0e1320', roof: '#111827', lobby: '#dfe6ef', floor: ['#c9d1dc', '#eef2f7'],
    sky: ['#0b1030', '#3a2a6b'], night: true,
    rooms: ['#d9dee6', '#e4e1ea', '#d6e2e2', '#e6dfd6', '#dcdde8', '#e8e3dc', '#d8e4ea', '#e2d9e6', '#ebe6dc'],
    blankets: ['#333a48', '#f5f5f5', '#5c6bc0', '#e0e0e0', '#26a69a', '#bdbdbd', '#7e57c2', '#424242', '#ffca28'],
    tiers: ['Pod', 'Studio', 'Business', 'Corner', 'Executive', 'Club', 'Loft', 'Sky Suite', 'Penthouse'],
    amen: [A('Espresso Bar', '☕', 500, 0.05, 'Double shots, no waiting'), A('Metro Station', '🚇', 2000, 0.06, 'A subway stop next door', 1),
      A('Sky Lounge', '🍸', 12000, 0.08, 'Cocktails above the clouds'), A('Casino', '🎰', 120000, 0.12, 'The house always wins'), A('Infinity Pool', '🏙', 900000, 0.18, 'A pool at the edge of the sky')],
    feature: 'heli', twist: '🚁 Business travelers stay short and pay a bit less, so rooms turn over fast. Once the tower is finished, a VIP helicopter lands on the roof now and then: tap it for a big tip.',
    guests: 'business' },
  { id: 'tropic', name: 'Coral Palace', city: 'Sunreef Isle', floors: 10, mult: 2.56e6, stay: 13, pay: 1.8,
    wall: '#ffd8cc', wall2: '#f2a99a', trim: '#c0504d', roof: '#e9c46a', lobby: '#fff3e6', floor: ['#f4e1c1', '#7fd1d1'],
    sky: ['#4fc8e8', '#e6fbff'], night: false,
    rooms: ['#fff5e6', '#e9fbf7', '#fff0f0', '#f0fbff', '#fffbe6', '#f6efff', '#effff2', '#fff3ea', '#eaf7ff', '#fff8f0'],
    blankets: ['#2ec4b6', '#ff9f1c', '#e71d36', '#7bd389', '#f15bb5', '#00bbf9', '#fee440', '#9b5de5', '#00f5d4', '#fb5607'],
    tiers: ['Garden', 'Lagoon', 'Reef', 'Ocean', 'Sunset', 'Coral', 'Island', 'Villa', 'Palace', 'Paradise Suite'],
    amen: [A('Juice Bar', '🥥', 500, 0.05, 'Fresh coconuts and mango'), A('Seaplane Dock', '🛩', 2000, 0.06, 'Flights from the mainland', 1),
      A('Beach Grill', '🍤', 12000, 0.08, 'Barbecue on the sand'), A('Dive Shop', '🤿', 120000, 0.12, 'Snorkel the coral reef'), A('Water Slide', '🌊', 900000, 0.18, 'A slide from the roof into the lagoon')],
    feature: 'weather', twist: '🌴 Island guests stay longer and pay much more. The weather changes: sunny beach days raise spending, tropical storms keep guests away.',
    guests: 'beach' },
  { id: 'snow', name: 'Aurora Summit Resort', city: 'Frostpeak', floors: 12, mult: 1.024e8, stay: 10, pay: 1.2,
    wall: '#7a5638', wall2: '#5c3f27', trim: '#3a2616', roof: '#f4f8fb', lobby: '#f6ead9', floor: ['#8a5a36', '#a06b43'],
    sky: ['#0d1b3d', '#2f6f8a'], night: true,
    rooms: ['#f3e6d3', '#efe1cc', '#f5ead9', '#ecdcc4', '#f2e4cf', '#efe3d2', '#f4e8d6', '#ede0cb', '#f1e5d1', '#f6ecdc', '#eee2ce', '#f3e7d4'],
    blankets: ['#b71c1c', '#1b5e20', '#0d47a1', '#e65100', '#4a148c', '#006064', '#bf360c', '#33691e', '#1a237e', '#880e4f', '#3e2723', '#827717'],
    tiers: ['Bunk', 'Alpine', 'Chalet', 'Fireside', 'Pine', 'Glacier', 'Summit', 'Polar', 'Crystal', 'Northern', 'Aurora', 'Peak Royal'],
    amen: [A('Cocoa Bar', '🍫', 500, 0.05, 'Hot cocoa with marshmallows'), A('Gondola', '🚡', 2000, 0.06, 'A cable car up from the valley', 1),
      A('Fondue Lodge', '🫕', 12000, 0.08, 'Melted cheese by the fire'), A('Hot Springs', '♨', 120000, 0.12, 'Steaming pools in the snow'), A('Ski School', '⛷', 900000, 0.18, 'Lessons on the summit slopes')],
    feature: 'aurora', twist: '🌌 Northern lights: now and then the aurora fills the sky. Guests flock in and spend more, and tapping the lights gives a gem.',
    guests: 'skiers' },
];
const AMEN_MAX = 25;
const MILESTONES = [10, 25, 50, 100, 150];
const ROOM_MAX = 200;
const W = 360, LOBBY_H = 124, FLOOR_H = 88, SHAFT_X = 25;
const DESK_X = [176, 206, 236];
const QUEUE_X = 266, QUEUE_GAP = 11;
const HK_HOME = 70;
const BUTLER_MAX = 5;

// ---------------------------------------------------------------- state
// G is the whole save. S is the hotel you are visiting (G.hotels[G.cur]).
let G, S;
function freshHotel(h) {
  const H = HOTELS[h];
  const s = { cash: 100 * H.mult, floors: 1, rooms: [], rec: 1, recL: 1, hk: 1, hkL: 1, lift: 1, mkt: 1,
    am: [0, 0, 0, 0, 0], butler: 0, goals: [], hg: 0, hEarned: 0, rate: 0, last: Date.now() };
  for (let f = 0; f < H.floors; f++) s.rooms.push([0, 0, 0, 0].map(() => ({ o: 0, l: 1 })));
  s.rooms[0][0].o = 1;
  return s;
}
// A finished hotel, used when an old save had already sold earlier hotels.
function finishedHotel(h) {
  const s = freshHotel(h), H = HOTELS[h];
  s.floors = H.floors;
  for (const row of s.rooms) for (const r of row) { r.o = 1; r.l = 40; }
  s.rec = 3; s.recL = 20; s.hk = 8; s.hkL = 20; s.lift = 15; s.mkt = 25; s.am = [5, 5, 5, 5, 5];
  s.cash = 0; s.goals = []; s.rate = 0;
  return s;
}
function freshGame() {
  return { v: 2, gems: 10, bells: 0, nightMgr: 0, sound: 1, totalEarned: 0, gift: 0, tutorial: 0, boostEnd: 0, cur: 0, hotels: [freshHotel(0)] };
}
function migrate(s) {
  if (s && s.v === 2 && s.hotels) return s;
  if (!s || s.v !== 1 || !s.rooms) return null;
  // version 1 kept one hotel and sold the earlier ones; give those back as finished hotels
  const g = { v: 2, gems: s.gems || 0, bells: s.bells || 0, nightMgr: s.nightMgr || 0, sound: s.sound == null ? 1 : s.sound,
    totalEarned: s.totalEarned || 0, gift: s.gift || 0, tutorial: s.tutorial || 0, boostEnd: s.boostEnd || 0, cur: s.hotel || 0, hotels: [] };
  for (let i = 0; i < g.cur; i++) g.hotels.push(finishedHotel(i));
  const am = s.am || {};
  g.hotels.push({ cash: s.cash, floors: s.floors, rooms: s.rooms, rec: s.rec, recL: s.recL, hk: s.hk, hkL: s.hkL, lift: s.lift, mkt: s.mkt,
    am: [am.cafe || 0, am.park || 0, am.rest || 0, am.spa || 0, am.pool || 0], butler: 0, goals: [], hg: s.hg || 0, hEarned: s.hEarned || 0,
    rate: s.rate || 0, last: s.last || Date.now() });
  return g;
}
function load() {
  try { const raw = localStorage.getItem('luckylodge-save'); if (raw) return migrate(JSON.parse(raw)); } catch (e) { /* ignore */ }
  return null;
}
function saveNow() {
  if (!G) return;
  S.last = Date.now();
  S.rate = rateNow();
  try { localStorage.setItem('luckylodge-save', JSON.stringify(G)); } catch (e) { /* ignore */ }
}
window.saveNow = saveNow;

// ---------------------------------------------------------------- economy
const hot = () => HOTELS[G.cur];
const HM = () => hot().mult;
const STAY = () => hot().stay;
const roomBase = f => 8 * Math.pow(3, f) * HM() * hot().pay;
function lvlMult(l) { let m = l; for (const t of MILESTONES) if (l >= t) m *= 2; return m; }
const roomUpCost = (f, l) => 10 * Math.pow(3, f) * HM() * Math.pow(1.16, l - 1);
const floorCost = f => 250 * Math.pow(5, f) * HM();
function roomBuyCost(f, s) {
  if (f === 0) return [0, 60, 160, 380][s] * HM();
  return floorCost(f) * [0, 0.35, 0.55, 0.8][s];
}
const recHireCost = n => [0, 400, 6000][n] * HM();
const recUpCost = l => 30 * HM() * Math.pow(1.2, l - 1);
const hkHireCost = n => 100 * HM() * Math.pow(2.6, n - 1);
const hkUpCost = l => 25 * HM() * Math.pow(1.2, l - 1);
const liftUpCost = l => 40 * HM() * Math.pow(1.25, l - 1);
const mktUpCost = l => 35 * HM() * Math.pow(1.22, l - 1);
const butlerCost = n => 1500 * HM() * Math.pow(4, n);
const amenCost = (a, l) => a.cost * HM() * (l === 0 ? 1 : 0.6 * Math.pow(1.32, l));
const REC_MAX = 60, HK_MAX = 8, HKL_MAX = 60, LIFT_MAX = 40, MKT_MAX = 60;

const checkinTime = () => 2.8 / (1 + 0.1 * (S.recL - 1));
const cleanTime = () => 5 / (1 + 0.1 * (S.hkL - 1));
const hkSpeed = () => 48 * Math.min(2, 1 + 0.02 * (S.hkL - 1));
const liftPerFloor = () => 0.5 / (1 + 0.12 * (S.lift - 1));
const liftTime = (a, b) => 0.5 + Math.abs(a - b) * liftPerFloor();
const queueMax = () => hot().feature === 'ferry' ? 9 : 6;
function stars(s) {
  s = s || S;
  const H = HOTELS[G.hotels.indexOf(s)] || hot();
  let own = 0, lv = 0;
  for (let f = 0; f < s.floors; f++) for (const r of s.rooms[f]) if (r.o) { own++; lv += r.l; }
  const opened = s.am.filter(x => x > 0).length;
  const all = H.floors * 4;
  let n = 1;
  if (own >= 4) n++;
  if (own >= 10 && opened >= 1) n++;
  if (s.floors >= H.floors && opened >= 3) n++;
  if (own >= all && lv >= all * 40 && opened >= 5) n++;
  return Math.min(5, n);
}
function arrivalRate() {
  let r = 0.2 * (1 + 0.12 * (S.mkt - 1)) * (1 + 0.15 * (stars() - 1)) * (1 + 0.06 * S.am[1]);
  if (ev.weather === 'storm') r *= 0.5;
  if (ev.aurora > 0) r *= 2;
  return r;
}
const chainBonus = () => 1 + 0.25 * (G.hotels.length - 1);
function spendMult() {
  let m = 1;
  hot().amen.forEach((a, i) => { if (!a.arrive) m += a.bonus * S.am[i]; });
  m *= 1 + 0.1 * (stars() - 1);
  m *= Math.pow(1.5, G.bells) * chainBonus();
  if (boosting()) m *= 2;
  if (ev.fire > 0) m *= 1.3;
  if (ev.weather === 'sun') m *= 1.5;
  if (ev.aurora > 0) m *= 1.5;
  return m;
}
const boosting = () => G.boostEnd > Date.now();
const roomPay = (f, l) => roomBase(f) * lvlMult(l);
function ownedRooms() { let n = 0; for (let f = 0; f < S.floors; f++) for (const r of S.rooms[f]) if (r.o) n++; return n; }
function maxRoomLvl() { let m = 0; for (let f = 0; f < S.floors; f++) for (const r of S.rooms[f]) if (r.o) m = Math.max(m, r.l); return m; }
const nextHotelCost = () => floorCost(hot().floors - 1) * 20;
const tierName = f => hot().tiers[f % hot().tiers.length];

// rolling income, one bucket per second for the last 60 s
const buckets = new Array(60).fill(0);
let bucketSec = Math.floor(Date.now() / 1000);
function rollBuckets() {
  const now = Math.floor(Date.now() / 1000);
  if (now - bucketSec > 60) { buckets.fill(0); bucketSec = now; }
  while (bucketSec < now) { bucketSec++; buckets[bucketSec % 60] = 0; }
}
function earn(v) {
  rollBuckets();
  buckets[bucketSec % 60] += v;
  S.cash += v; G.totalEarned += v; S.hEarned += v;
}
let runTime = 0;
function rateNow() {
  rollBuckets();
  let t = 0; for (const b of buckets) t += b;
  const span = Math.min(60, Math.max(10, runTime));
  const live = t / span;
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
  if (!G || !G.sound) return;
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
const sfxHorn = () => { beep(196, 0.35, 'sawtooth', 0.03); setTimeout(() => beep(165, 0.5, 'sawtooth', 0.03), 380); };

// ---------------------------------------------------------------- simulation
let rt, ents = [], queue = [], desks = [], floats = [], sparkles = [], cars = [], parts = [];
let vipCar = null, vipTimer = 50, spawnAcc = 0, missed = 0, missedShow = 0;
// per-hotel events: campfire time left, ferry, weather, aurora, helicopter
let ev = {};

function initRuntime() {
  rt = S.rooms.map(row => row.map(() => ({ st: 'free', hk: null, t: 0, ring: 0, rang: false })));
  ents = []; queue = []; floats = []; sparkles = []; cars = []; parts = [];
  desks = [0, 1, 2].map(() => ({ g: null }));
  for (let i = 0; i < S.hk; i++) addHousekeeper(i);
  spawnAcc = 0; vipCar = null; vipTimer = 40;
  ev = { fire: 0, ferry: null, ferryT: 12, pax: 0, weather: 'normal', weatherT: 40, aurora: 0, auroraT: 60, auroraTapped: false, heli: null, heliT: 35, butlerT: 0 };
  buckets.fill(0); runTime = 0;
}
function addHousekeeper(i) {
  const home = HK_HOME - 8 + (i % 4) * 5;
  ents.push({ kind: 'hk', x: home, f: 0, dir: 1, steps: [], mode: 'idle', home, speed: hkSpeed(), ph: Math.random() * 6, skin: SKINS[i % SKINS.length] });
}
const SKINS = ['#f5d0b0', '#e8b48a', '#c98d5e', '#9a6440', '#6e4428', '#ffe0c4'];
const HAIRS = ['#2b1d14', '#6b3e1f', '#d9a441', '#1a1a1a', '#a33b20', '#888888', '#f0e2b6'];
const OUTFITS = {
  hikers: ['#c0392b', '#2e7d32', '#e67e22', '#1565c0', '#6d4c41', '#f9a825'],
  sailors: ['#1f4e79', '#ffffff', '#c0392b', '#2a9d8f', '#e9c46a'],
  gentry: ['#3d1b14', '#5b2a5e', '#1f4d3a', '#6b1f2a', '#2c3e6b', '#8d6e63'],
  business: ['#2b2f3a', '#3b4252', '#1c1f26', '#4c566a', '#2e3440'],
  beach: ['#ff6f91', '#ffc75f', '#00c9a7', '#f9f871', '#845ec2', '#ff9671'],
  skiers: ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#8e24aa', '#fb8c00'],
};
const pick = a => a[Math.floor(Math.random() * a.length)];

function freeRooms() {
  const out = [];
  for (let f = 0; f < S.floors; f++) for (let s = 0; s < 4; s++) if (S.rooms[f][s].o && rt[f][s].st === 'free') out.push([f, s]);
  return out;
}
const roomX = s => 50 + s * 77 + 37;
const floorY = f => LOBBY_H + f * FLOOR_H;

function spawnGuest(fromX) {
  const H = hot();
  const vip = Math.random() < 0.06;
  const g = { kind: 'guest', x: fromX == null ? 395 : fromX, f: 0, dir: -1, steps: [], speed: 44 + Math.random() * 10, vip,
    color: vip ? '#d4a017' : pick(OUTFITS[H.guests]), skin: pick(SKINS), hair: pick(HAIRS), style: H.guests,
    bag: Math.random() < 0.6, ph: Math.random() * 6, mode: 'steps', alt: Math.random() };
  const free = freeRooms();
  if (!free.length || queue.length >= queueMax()) {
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
    { t: 'fn', fn: e => { e.hidden = true; const r = rt[f][s]; r.st = 'occ'; r.t = 0; r.rang = false;
      r.ring = hot().feature === 'service' && Math.random() < 0.55 ? 1 + Math.random() * (STAY() - 3) : 0; } },
    { t: 'wait', d: STAY() },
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
  rt[f][s].st = 'dirty'; rt[f][s].ring = 0; rt[f][s].rang = false;
  S.hg++;
  floats.push({ x: roomX(s), y: floorY(f) + 52, text: '+' + money(pay), t: 0, vip: g.vip });
  sfxCoin();
}
// room service bell (Maple Grand)
const ringing = st => st.st === 'occ' && st.ring > 0 && st.t >= st.ring && !st.rang;
function serveRoom(f, s, byButler) {
  const st = rt[f][s];
  if (!ringing(st)) return false;
  st.rang = true;
  const tip = roomPay(f, S.rooms[f][s].l) * spendMult() * 0.6;
  earn(tip);
  floats.push({ x: roomX(s), y: floorY(f) + 62, text: (byButler ? '🤵 +' : '🔔 +') + money(tip), t: 0, vip: true });
  if (!byButler) sfxBell(); else sfxCoin();
  return true;
}

function updateReception(dt) {
  for (let i = 0; i < queue.length; i++) {
    const g = queue[i];
    const tx = QUEUE_X + i * QUEUE_GAP;
    const d = tx - g.x, mv = g.speed * dt;
    if (Math.abs(d) <= mv) { g.x = tx; g.walking = false; } else { g.x += Math.sign(d) * mv; g.dir = Math.sign(d); g.walking = true; }
  }
  for (let k = 0; k < S.rec; k++) {
    const d = desks[k];
    if (d.g || !queue.length) continue;
    const g = queue[0];
    if (Math.abs(g.x - QUEUE_X) > 2) break;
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
  r.hk = e; e.mode = 'job'; e.speed = hkSpeed();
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
  let b = dt, guard = 0;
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
    } else if (s.t === 'fn') { e.steps.shift(); s.fn(e); }
    else e.steps.shift();
  }
}
const easeIO = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

function update(dt) {
  runTime += dt;
  updateEvents(dt);
  if (hot().feature === 'ferry') {
    ev.pax = Math.min(12, ev.pax + dt * arrivalRate());
  } else {
    spawnAcc += dt * arrivalRate();
    let n = 0;
    while (spawnAcc >= 1 && n++ < 4) { spawnAcc -= 1; spawnGuest(); }
    if (spawnAcc > 2) spawnAcc = 2;
  }
  updateReception(dt);
  for (const e of ents) {
    if (e.mode !== 'queue') { stepEnt(e, dt); if (e.bubbleT) e.bubbleT -= dt; }
    e.ph += dt * (e.walking ? 10 : 2);
  }
  ents = ents.filter(e => !e.dead);
  updateHousekeeping();
  for (let f = 0; f < S.floors; f++) for (let s = 0; s < 4; s++) if (rt[f][s].st === 'occ') rt[f][s].t += dt;
  for (const fl of floats) fl.t += dt;
  floats = floats.filter(f => f.t < 1.4);
  for (const sp of sparkles) { sp.t += dt; sp.y += sp.vy * dt; }
  sparkles = sparkles.filter(s => s.t < 0.8);
  if (missedShow > 0) missedShow -= dt;
  updateTraffic(dt);
  updateParticles(dt);
  if (camVel && !drag) { camY += camVel * dt; camVel *= Math.pow(0.04, dt); if (Math.abs(camVel) < 5) camVel = 0; clampCam(); }
}

function updateEvents(dt) {
  const F = hot().feature;
  if (ev.fire > 0) ev.fire = Math.max(0, ev.fire - dt);
  if (F === 'ferry') {
    ev.ferryT -= dt;
    if (!ev.ferry && ev.ferryT <= 0) { ev.ferry = { x: -150, st: 'in', t: 0 }; }
    const fe = ev.ferry;
    if (fe) {
      fe.t += dt;
      if (fe.st === 'in') { fe.x += 70 * dt; if (fe.x >= 110) { fe.x = 110; fe.st = 'dock'; fe.t = 0; sfxHorn(); } }
      else if (fe.st === 'dock') {
        if (fe.t > 0.4 && ev.pax >= 1) { fe.t = 0.05; ev.pax -= 1; spawnGuest(205 + Math.random() * 20); }
        if (fe.t > 3) fe.st = 'out';
      } else { fe.x += 80 * dt; if (fe.x > 440) { ev.ferry = null; ev.ferryT = 14 / (1 + 0.04 * S.am[1]); } }
    }
  } else if (F === 'service') {
    if (S.butler > 0) {
      ev.butlerT -= dt;
      if (ev.butlerT <= 0) {
        ev.butlerT = 3 / S.butler;
        outer: for (let f = 0; f < S.floors; f++) for (let s = 0; s < 4; s++) {
          const st = rt[f][s];
          if (ringing(st) && st.t - st.ring > 1.5) { serveRoom(f, s, true); break outer; }
        }
      }
    }
  } else if (F === 'weather') {
    ev.weatherT -= dt;
    if (ev.weatherT <= 0) {
      const next = ev.weather === 'normal' ? (Math.random() < 0.6 ? 'sun' : 'storm') : 'normal';
      ev.weather = next;
      ev.weatherT = next === 'normal' ? 35 + Math.random() * 25 : 25 + Math.random() * 15;
      if (next === 'sun') toast('☀ Beach day! Guests spend 50% more');
      if (next === 'storm') toast('⛈ Tropical storm: fewer guests for a while');
    }
  } else if (F === 'aurora') {
    if (ev.aurora > 0) { ev.aurora -= dt; if (ev.aurora <= 0) ev.auroraT = 90 + Math.random() * 60; }
    else { ev.auroraT -= dt; if (ev.auroraT <= 0) { ev.aurora = 30; ev.auroraTapped = false; toast('🌌 Northern lights! Tap the sky for a gem'); } }
  } else if (F === 'heli' && S.floors >= hot().floors) {
    ev.heliT -= dt;
    if (!ev.heli && ev.heliT <= 0) ev.heli = { st: 'in', t: 0, y: 140 };
    const h = ev.heli;
    if (h) {
      h.t += dt;
      if (h.st === 'in') { h.y -= 60 * dt; if (h.y <= 0) { h.y = 0; h.st = 'wait'; h.t = 0; } }
      else if (h.st === 'wait') { if (h.t > 10) h.st = 'out'; }
      else { h.y += 70 * dt; if (h.y > 200) { ev.heli = null; ev.heliT = 45 + Math.random() * 30; } }
    }
  }
}

function updateTraffic(dt) {
  const T = hot().id;
  if (Math.random() < dt * 0.25 && cars.length < 3) {
    const dir = Math.random() < 0.5 ? 1 : -1;
    const kinds = { forest: ['car', 'pickup', 'car'], harbor: ['boat', 'boat', 'sail'], maple: ['vintage', 'vintage', 'car'],
      city: ['taxi', 'taxi', 'bus', 'car'], tropic: ['jetski', 'boat', 'sail'], snow: ['snowmobile', 'car', 'snowmobile'] }[T];
    const water = T === 'harbor' || T === 'tropic';
    cars.push({ x: dir > 0 ? -70 : 430, dir, sp: 45 + Math.random() * 40, kind: pick(kinds),
      color: pick(['#e74c3c', '#3498db', '#f1c40f', '#ecf0f1', '#2ecc71', '#9b59b6', '#e67e22']), lane: water ? (dir > 0 ? -66 : -56) : (dir > 0 ? -38 : -24) });
  }
  for (const c of cars) c.x += c.dir * c.sp * dt;
  cars = cars.filter(c => c.x > -90 && c.x < 450);
  if (T === 'city') return;   // the helicopter takes the VIP role there
  vipTimer -= dt;
  if (!vipCar && vipTimer <= 0) { vipCar = { x: -110, st: 'in', t: 0 }; vipTimer = 80 + Math.random() * 60; }
  if (vipCar) {
    vipCar.t += dt;
    if (vipCar.st === 'in') { vipCar.x += 90 * dt; if (vipCar.x >= 230) { vipCar.x = 230; vipCar.st = 'wait'; vipCar.t = 0; } }
    else if (vipCar.st === 'wait') { if (vipCar.t > 9) vipCar.st = 'out'; }
    else { vipCar.x += 120 * dt; if (vipCar.x > 450) vipCar = null; }
  }
}
function vipReward(x, y, who) {
  const cash = Math.max(150 * HM(), rateNow() * 60);
  earn(cash);
  const gem = Math.random() < 0.35 ? 1 : 0;
  G.gems += gem;
  floats.push({ x, y, text: '+' + money(cash) + (gem ? ' +1◆' : ''), t: 0, vip: true });
  toast(who + ' tipped you ' + money(cash) + (gem ? ' and 1 gem!' : '!'));
  sfxBuy();
}

function updateParticles(dt) {
  const T = hot().id;
  const spawn = (rate, mk) => { if (Math.random() < dt * rate && parts.length < 70) parts.push(mk()); };
  const top = camY + vh + 10;
  if (T === 'maple') spawn(4, () => ({ k: 'leaf', x: Math.random() * W, y: top, vx: 8 + Math.random() * 10, vy: -18 - Math.random() * 10, r: Math.random() * 6, c: pick(['#e67e22', '#c0392b', '#f1c40f', '#d35400']) }));
  if (T === 'snow') spawn(14, () => ({ k: 'snow', x: Math.random() * (W + 40) - 20, y: top, vx: -6 + Math.random() * 4, vy: -14 - Math.random() * 12, r: Math.random() * 6 }));
  if (T === 'tropic' && ev.weather === 'storm') spawn(40, () => ({ k: 'rain', x: Math.random() * (W + 60), y: top, vx: -40, vy: -220, r: 0 }));
  if (T === 'harbor') spawn(0.12, () => ({ k: 'gull', x: -20, y: camY + vh * (0.55 + Math.random() * 0.35), vx: 22 + Math.random() * 10, vy: 0, r: Math.random() * 6 }));
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 3; }
  parts = parts.filter(p => p.y > camY - 70 && p.x > -40 && p.x < W + 40);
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
const ROOF_EXTRA = 100;
function topY() { return floorY(S.floors) + (S.floors < hot().floors ? FLOOR_H : 0) + ROOF_EXTRA; }
function clampCam() {
  const min = -70, max = Math.max(min, topY() - vh);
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
function poly(pts, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(pts[0], Y(pts[1])); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], Y(pts[i + 1])); ctx.closePath(); ctx.fill(); }
function line(x1, y1, x2, y2, c, w) { ctx.strokeStyle = c; ctx.lineWidth = w || 1; ctx.beginPath(); ctx.moveTo(x1, Y(y1)); ctx.lineTo(x2, Y(y2)); ctx.stroke(); }
function arcFill(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, Y(y), r, Math.PI, 0); ctx.fill(); }
// a cheap repeatable pseudo-random number, so scenery doesn't flicker
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pick2 = (a, i) => a[i % a.length];

let clock = 0;
function draw() {
  ctx.setTransform(dpr * sc, 0, 0, dpr * sc, 0, 0);
  drawSky();
  drawBackdrop();
  drawGround();
  drawBuilding();
  drawPeople();
  drawVehicles();
  drawParticles();
  for (const sp of sparkles) { ctx.globalAlpha = 1 - sp.t / 0.8; text('✦', sp.x, sp.y, 8, '#fff7a8'); }
  ctx.globalAlpha = 1;
  for (const fl of floats) {
    ctx.globalAlpha = Math.min(1, 2 * (1.4 - fl.t));
    text(fl.text, fl.x, fl.y + fl.t * 26, fl.vip ? 12 : 10, fl.vip ? '#ffcf33' : '#2f9e44');
    ctx.globalAlpha = 1;
  }
  drawEventBanner();
  if (camY < topY() - vh - 60) text('▲ scroll up', 6, camY + vh - 10, 9, '#ffffffcc', 'left');
}

function drawSky() {
  const H = hot();
  const storm = H.feature === 'weather' && ev.weather === 'storm';
  let c0 = H.sky[0], c1 = H.sky[1];
  if (storm) { c0 = '#3c4a5c'; c1 = '#8a99a8'; }
  if (H.feature === 'weather' && ev.weather === 'sun') { c0 = '#2fb8f0'; c1 = '#fff4c2'; }
  const g = ctx.createLinearGradient(0, 0, 0, vh);
  g.addColorStop(0, c0); g.addColorStop(1, c1);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, vh);
  const sy = camY + vh - 60;
  if (H.night) {
    for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(clock * 0.8 + i)); circle(hash(i) * W, camY + vh - hash(i + 50) * 300 - 6, 0.9, '#fff'); }
    ctx.globalAlpha = 1;
    circle(300, sy, 16, '#f4f1d0'); circle(306, sy + 4, 14, c0);
  } else if (!storm) {
    ctx.globalAlpha = 0.25; circle(300, sy, 34, '#fff3b0'); ctx.globalAlpha = 1;
    circle(300, sy, 22, H.id === 'maple' ? '#ffd27a' : '#fff3b0');
  }
  if (H.feature === 'aurora') drawAurora(ev.aurora > 0 ? Math.min(1, ev.aurora / 3, (30 - ev.aurora) / 3 + 0.2) : 0.18);
  ctx.globalAlpha = H.night ? 0.18 : storm ? 0.95 : 0.85;
  const cc = storm ? '#6b7785' : '#fff';
  for (let i = 0; i < (storm ? 8 : 5); i++) {
    const cx = ((i * 113 + clock * (4 + i) * (storm ? 3 : 1)) % 480) - 60;
    const cy = camY * 0.6 + 170 + i * (storm ? 70 : 140);
    circle(cx, cy, 12, cc); circle(cx + 14, cy + 5, 15, cc); circle(cx + 30, cy, 11, cc); rect(cx - 2, cy - 9, 34, 9, cc);
  }
  ctx.globalAlpha = 1;
  if (storm && Math.sin(clock * 1.3) > 0.995) { ctx.globalAlpha = 0.5; rect(0, camY, W, vh, '#fff'); ctx.globalAlpha = 1; }
}
function drawAurora(a) {
  if (a <= 0) return;
  const base = camY + vh - 90;
  const cols = ['#3dffb0', '#7cf7ff', '#b67cff'];
  for (let k = 0; k < 3; k++) {
    ctx.globalAlpha = a * (0.45 - k * 0.1);
    ctx.fillStyle = cols[k];
    ctx.beginPath();
    for (let x = -10; x <= W + 10; x += 10) {
      const y = base - k * 14 + Math.sin(x * 0.025 + clock * 0.7 + k) * 16 + Math.sin(x * 0.06 - clock * 0.4) * 6;
      if (x === -10) ctx.moveTo(x, Y(y)); else ctx.lineTo(x, Y(y));
    }
    for (let x = W + 10; x >= -10; x -= 10) ctx.lineTo(x, Y(base - k * 14 - 40 + Math.sin(x * 0.03 + clock * 0.5 + k) * 12));
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (ev.aurora > 0 && !ev.auroraTapped) text('✨ Tap the lights!', W / 2, base - 20, 10, '#eafff6');
}

// parallax scenery behind the building (seen above the roof and while the hotel is small)
function drawBackdrop() {
  const T = hot().id, p = camY * 0.35;
  if (T === 'forest') {
    hills('#8fca78', 60, 22, 0.02, p); hills('#6fb35d', 30, 16, 0.035, p * 0.8);
    for (let i = 0; i < 16; i++) pine(i * 24 + hash(i) * 10, 18 + hash(i + 9) * 30 + p * 0.6, 26 + hash(i + 3) * 18, i % 2 ? '#2f6b3a' : '#3d7f45', false);
  } else if (T === 'harbor') {
    rect(0, -60, W, 120 + p * 0.5, '#3f8fc0');
    for (let i = 0; i < 12; i++) rect(((i * 47 + clock * 6) % (W + 40)) - 20, 30 + (i % 4) * 18 + p * 0.5, 14, 1.5, '#ffffff66');
    const lx = 40, ly = 50 + p * 0.5;
    poly([lx - 22, ly - 20, lx + 22, ly - 20, lx + 12, ly, lx - 12, ly], '#6d6d6d');
    poly([lx - 8, ly, lx + 8, ly, lx + 5, ly + 70, lx - 5, ly + 70], '#fff');
    for (let k = 0; k < 3; k++) poly([lx - 8 + k, ly + 10 + k * 20, lx + 8 - k, ly + 10 + k * 20, lx + 7.5 - k, ly + 20 + k * 20, lx - 7.5 + k, ly + 20 + k * 20], '#d62828');
    rect(lx - 6, ly + 70, 12, 8, '#ffe066'); poly([lx - 8, ly + 78, lx + 8, ly + 78, lx, ly + 88], '#d62828');
    ctx.globalAlpha = 0.25 + 0.2 * Math.sin(clock * 2); poly([lx, ly + 74, lx + 160, ly + 94, lx + 160, ly + 54], '#fff7b0'); ctx.globalAlpha = 1;
  } else if (T === 'maple') {
    hills('#d9853b', 70, 26, 0.018, p); hills('#b85a2a', 36, 18, 0.03, p * 0.8);
    for (let i = 0; i < 14; i++) {
      const x = i * 27 + hash(i) * 12, y = 20 + hash(i + 4) * 30 + p * 0.6;
      rect(x - 1.5, y, 3, 14, '#5b3a1e');
      circle(x, y + 20, 10 + hash(i + 7) * 5, pick2(['#e67e22', '#c0392b', '#f1c40f', '#d35400'], i));
    }
  } else if (T === 'city') {
    for (let i = 0; i < 14; i++) {
      const w = 22 + hash(i) * 26, h = 60 + hash(i + 3) * 200, x = i * 27 - 10, y0 = -10 + p * 0.7;
      rect(x, y0, w, h, i % 2 ? '#1a2142' : '#232b52');
      for (let wy = 10; wy < h - 6; wy += 10) for (let wx = 4; wx < w - 4; wx += 7)
        if (hash(i * 100 + wy + wx) > 0.55) rect(x + wx, y0 + wy, 3, 4, hash(wx + wy * 3 + i) > 0.5 ? '#ffe08a' : '#8ad8ff');
      if (i % 4 === 1) { rect(x + w / 2 - 1, y0 + h, 2, 18, '#444'); circle(x + w / 2, y0 + h + 18, 1.8, Math.sin(clock * 3 + i) > 0 ? '#ff3b3b' : '#550000'); }
    }
  } else if (T === 'tropic') {
    rect(0, -60, W, 110 + p * 0.5, '#21b6c9');
    rect(0, 40 + p * 0.5, W, 10, '#7fe3ea');
    for (let i = 0; i < 10; i++) rect(((i * 53 + clock * 8) % (W + 40)) - 20, 10 + (i % 4) * 9 + p * 0.5, 16, 1.5, '#ffffff88');
    poly([150, 48 + p * 0.5, 190, 64 + p * 0.5, 230, 48 + p * 0.5], '#2e9c6a');
    palm(26, 30 + p * 0.5, 1.1); palm(340, 24 + p * 0.5, 0.9);
  } else if (T === 'snow') {
    const mp = p * 0.6;
    mountain(-20, 120, 140, mp); mountain(90, 150, 180, mp * 0.9); mountain(230, 160, 150, mp);
    for (let i = 0; i < 16; i++) pine(i * 24 + hash(i) * 10, 16 + hash(i + 9) * 26 + p * 0.6, 22 + hash(i + 3) * 18, '#1f4d3a', true);
    line(-10, 230 + mp, W + 10, 140 + mp, '#222', 1);
    for (let k = 0; k < 3; k++) {
      const t = ((clock * 0.04 + k / 3) % 1), x = -10 + t * (W + 20), y = 230 + mp - t * 90;
      line(x, y, x, y - 8, '#222', 1); rrect(x - 7, y - 20, 14, 12, 3, '#d62828'); rect(x - 5, y - 14, 10, 4, '#bfe6ff');
    }
  }
}
function hills(c, base, amp, fr, p) {
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, Y(-5));
  for (let x = 0; x <= W; x += 15) ctx.lineTo(x, Y(base + Math.sin(x * fr + G.cur) * amp + Math.sin(x * fr * 2.7) * amp * 0.4 + p));
  ctx.lineTo(W, Y(-5)); ctx.fill();
}
function pine(x, y, h, c, snow) {
  rect(x - 1.5, y, 3, 6, '#5b3a1e');
  for (let k = 0; k < 3; k++) {
    const w = h * (0.45 - k * 0.1), yy = y + 4 + k * h * 0.25;
    poly([x - w, yy, x + w, yy, x, yy + h * 0.45], c);
    if (snow) poly([x - w * 0.45, yy + h * 0.25, x + w * 0.45, yy + h * 0.25, x, yy + h * 0.45], '#f4f8fb');
  }
}
function palm(x, y, s) {
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(x, Y(y)); ctx.quadraticCurveTo(x + 10 * s, Y(y + 40 * s), x + 4 * s, Y(y + 80 * s)); ctx.stroke();
  const tx = x + 4 * s, ty = y + 80 * s;
  for (let k = 0; k < 6; k++) {
    const a = k / 6 * Math.PI * 2 + Math.sin(clock + k) * 0.08;
    ctx.strokeStyle = '#2e9c4a'; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(tx, Y(ty));
    ctx.quadraticCurveTo(tx + Math.cos(a) * 18 * s, Y(ty + 8 * s), tx + Math.cos(a) * 30 * s, Y(ty - 8 * s + Math.sin(a) * 6)); ctx.stroke();
  }
  circle(tx - 3, ty - 3, 3 * s, '#6b4a1f'); circle(tx + 3, ty - 4, 3 * s, '#6b4a1f');
}
function mountain(x, h, w, p) {
  poly([x, p - 10, x + w, p - 10, x + w / 2, p + h], '#5a6f8f');
  poly([x + w * 0.33, p + h * 0.66, x + w * 0.67, p + h * 0.66, x + w / 2, p + h], '#f4f8fb');
}

function drawGround() {
  const T = hot().id;
  if (T === 'harbor') {
    rect(0, -80, W, 68, '#2f7fb0');
    for (let i = 0; i < 14; i++) rect((((i * 37 - clock * 10) % (W + 40)) + W + 40) % (W + 40) - 20, -70 + (i % 4) * 12, 12, 1.5, '#ffffff55');
    rect(0, -14, W, 14, '#9b7653'); for (let x = 0; x < W; x += 10) rect(x, -14, 1, 14, '#7d5c3e');
    for (let x = 6; x < W; x += 60) rect(x, -26, 5, 14, '#6b4a2f');
    rect(185, -34, 50, 22, '#9b7653'); for (let x = 185; x < 235; x += 8) rect(x, -34, 1, 22, '#7d5c3e');
  } else if (T === 'tropic') {
    rect(0, -80, W, 44, '#21b6c9');
    for (let i = 0; i < 10; i++) rect((((i * 41 - clock * 12) % (W + 40)) + W + 40) % (W + 40) - 20, -74 + (i % 3) * 9, 12, 1.5, '#ffffff77');
    rect(0, -36, W, 36, '#f4dca5');
    for (let i = 0; i < 30; i++) circle(hash(i) * W, -32 + hash(i + 7) * 28, 0.8, '#d9bc80');
    poly([0, -36, W, -36, W, -33, 0, -31], '#ffffffaa');
    text('⛱', 300, -20, 16, '#000'); text('🐚', 120, -28, 8, '#000');
  } else if (T === 'snow') {
    rect(0, -80, W, 80, '#e6eef5');
    rect(0, -46, W, 26, '#c7d3de');
    for (let x = 0; x < W; x += 30) rect(x, -34, 14, 2, '#a9b7c4');
    rect(0, -14, W, 14, '#f4f8fb');
    for (let i = 0; i < 8; i++) { const x = hash(i + 3) * W; arcFill(x, -14, 6 + hash(i) * 6, '#ffffff'); }
  } else {
    const road = T === 'maple' ? '#6b5d55' : '#4a4f5a';
    rect(0, -80, W, 80, road);
    if (T === 'maple') { for (let y = -78; y < -14; y += 8) for (let x = (Math.abs(y / 8) % 2) ? 0 : 6; x < W; x += 12) rrect(x, y, 10, 6, 2, '#7d6e65'); }
    else for (let x = 0; x < W; x += 34) rect(x, -32, 18, 2, '#e8e2c8');
    rect(0, -14, W, 14, T === 'forest' ? '#7fb85f' : T === 'maple' ? '#c9b8a6' : '#b9b4a8');
    if (T === 'forest') for (let x = 2; x < W; x += 7) poly([x, -1, x + 2, -1, x + 1, 4], '#5c9a42');
    else for (let x = 0; x < W; x += 24) rect(x, -14, 1, 14, '#a29d92');
    if (T === 'city') { for (let x = 30; x < W; x += 110) { rect(x, -14, 2, 40, '#555'); circle(x + 1, 26, 3, '#fff3b0'); } }
    if (T === 'maple') for (let x = 40; x < W; x += 140) { rect(x, -14, 2, 34, '#222'); rrect(x - 3, 18, 8, 8, 2, '#f2d48a'); }
  }
  if (hot().feature === 'campfire') {
    const x = 25;
    rect(x - 10, -10, 20, 3, '#5b3a1e'); rect(x - 8, -12, 16, 3, '#6d4c2a');
    for (let k = 0; k < 6; k++) circle(x - 12 + k * 5, -12, 2, '#8d8d8d');
    if (ev.fire > 0) {
      const f = Math.sin(clock * 14) * 1.5;
      poly([x - 7, -8, x + 7, -8, x + f, 10], '#ff8c1a'); poly([x - 4, -8, x + 4, -8, x - f, 4], '#ffe066');
      text(Math.ceil(ev.fire) + 's', x, 16, 7, '#fff');
    } else { rrect(x - 22, 2, 44, 12, 5, '#fff'); text('🔥 Tap!', x, 8, 7, '#c0392b'); }
  }
}

function drawVehicles() {
  for (const c of cars) drawVehicle(c.kind, c.x, c.lane, c.dir, c.color);
  if (ev.ferry) drawFerry(ev.ferry.x);
  if (vipCar) {
    const T = hot().id;
    const k = { forest: 'glamper', harbor: 'yacht', maple: 'carriage', tropic: 'seaplane', snow: 'snowcat' }[T];
    const vy = T === 'harbor' ? -60 : T === 'tropic' ? -70 : -30;
    drawVehicle(k, vipCar.x, vy, 1, '#222');
    if (vipCar.st === 'wait') {
      const b = Math.sin(clock * 6) * 2;
      rrect(vipCar.x + 12, 18 + b, 70, 16, 6, '#ffd23f');
      text('⭐ VIP! Tap', vipCar.x + 47, 26 + b, 9, '#5b3a00');
    }
  }
}
function wheels(x, y, len) { for (const k of [0.2, 0.8]) { circle(x + len * k, y + 5, 5, '#222'); circle(x + len * k, y + 5, 2, '#999'); } }
function drawVehicle(kind, x, y, dir, col) {
  const front = len => dir > 0 ? x + len - 2 : x;
  if (kind === 'car' || kind === 'taxi' || kind === 'vintage' || kind === 'pickup') {
    const len = 48, c = kind === 'taxi' ? '#f6c90e' : col;
    rrect(x, y + 5, len, 12, 5, c);
    if (kind === 'pickup') { rrect(dir > 0 ? x + 26 : x + 4, y + 16, 18, 9, 3, c); rect(dir > 0 ? x + 29 : x + 7, y + 18, 12, 5, '#bfe6ff'); }
    else { rrect(x + 10, y + 16, 28, 9, 4, c); rect(x + 13, y + 18, 9, 5, '#bfe6ff'); rect(x + 25, y + 18, 9, 5, '#bfe6ff'); }
    if (kind === 'taxi') rect(x + 20, y + 25, 8, 3, '#222');
    if (kind === 'vintage') rect(x + 2, y + 9, len - 4, 1.5, '#d4a017');
    wheels(x, y, len); rect(front(len), y + 10, 2, 3, '#fff6a0');
  } else if (kind === 'bus') {
    const len = 74; rrect(x, y + 5, len, 22, 4, '#e63946');
    for (let i = 0; i < 5; i++) rect(x + 5 + i * 13, y + 16, 9, 7, '#bfe6ff');
    wheels(x, y, len);
  } else if (kind === 'snowmobile') {
    rrect(x, y + 4, 30, 8, 3, col); rect(x + 4, y + 2, 26, 2, '#333');
    drawPerson(x + 15, y + 6, { color: col, skin: '#f5d0b0', hair: '#222', dir, style: 'skiers', seated: true });
  } else if (kind === 'boat' || kind === 'jetski') {
    const len = kind === 'jetski' ? 26 : 40;
    poly([x, y + 10, x + len, y + 10, x + len - 6, y + 2, x + 6, y + 2], col);
    if (kind === 'boat') rect(x + 12, y + 10, 14, 8, '#fff');
    else drawPerson(x + 13, y + 6, { color: '#ff6f91', skin: '#e8b48a', hair: '#222', dir, style: 'beach', seated: true });
  } else if (kind === 'sail') {
    poly([x, y + 8, x + 40, y + 8, x + 34, y + 1, x + 6, y + 1], '#fff');
    rect(x + 19, y + 8, 1.5, 38, '#555');
    poly([x + 21, y + 12, x + 21, y + 44, x + 38, y + 12], col);
  } else if (kind === 'glamper') {
    const len = 70; rrect(x, y + 5, len, 22, 6, '#f2e2c4'); rect(x, y + 12, len, 4, '#2e7d32');
    rect(x + 8, y + 17, 14, 7, '#bfe6ff'); rect(x + 50, y + 17, 12, 7, '#bfe6ff'); rect(x + 30, y + 27, 22, 4, '#6d4c2a');
    wheels(x, y, len);
  } else if (kind === 'yacht') {
    poly([x, y + 14, x + 92, y + 14, x + 80, y, x + 8, y], '#fafafa');
    rrect(x + 20, y + 14, 52, 10, 3, '#fff'); rect(x + 24, y + 17, 44, 4, '#1f4e79'); rrect(x + 34, y + 24, 26, 7, 3, '#fff');
    rect(x, y + 4, 92, 2, '#d4a017');
  } else if (kind === 'carriage') {
    rrect(x + 66, y + 10, 22, 10, 4, '#6d4c2a'); rect(x + 84, y + 16, 6, 12, '#6d4c2a'); rrect(x + 86, y + 24, 8, 6, 2, '#6d4c2a');
    for (const k of [68, 74, 80, 86]) rect(x + k, y + 2, 2, 9, '#5b3a1e');
    line(x + 56, y + 14, x + 68, y + 16, '#3d2a1a', 1.2);
    rrect(x + 4, y + 8, 52, 24, 8, '#3d1b14'); rect(x + 14, y + 18, 14, 9, '#f2d48a'); rect(x + 32, y + 18, 14, 9, '#f2d48a');
    rect(x + 4, y + 30, 52, 2, '#d4a017');
    for (const k of [12, 48]) { circle(x + k, y + 6, 6, '#d4a017'); circle(x + k, y + 6, 4, '#3d1b14'); }
  } else if (kind === 'seaplane') {
    rrect(x, y + 14, 80, 12, 6, '#fff'); rect(x + 6, y + 19, 70, 2, '#e63946');
    rect(x + 30, y + 26, 34, 3, '#e9ecef'); poly([x, y + 26, x + 8, y + 26, x + 4, y + 36], '#e63946');
    rect(x + 10, y + 6, 60, 3, '#adb5bd'); line(x + 24, y + 9, x + 24, y + 14, '#888'); line(x + 56, y + 9, x + 56, y + 14, '#888');
    rect(x + 80, y + 12, 2, 16, '#555');
    ctx.globalAlpha = 0.6; rect(x + 79, y + 12 + Math.abs(Math.sin(clock * 30)) * 10, 3, 6, '#999'); ctx.globalAlpha = 1;
  } else if (kind === 'snowcat') {
    rrect(x, y, 84, 10, 5, '#333'); for (let i = 0; i < 7; i++) circle(x + 8 + i * 11, y + 5, 3, '#666');
    rrect(x + 6, y + 10, 72, 14, 4, '#e53935'); rrect(x + 40, y + 24, 30, 12, 3, '#e53935'); rect(x + 44, y + 27, 22, 7, '#bfe6ff');
    rect(x + 78, y + 8, 8, 18, '#bbb');
  }
}
function drawFerry(x) {
  const y = -62;
  poly([x, y + 16, x + 130, y + 16, x + 118, y, x + 10, y], '#f1f1f1');
  rect(x, y + 6, 130, 3, '#1f4e79');
  rrect(x + 16, y + 16, 96, 16, 3, '#fff'); for (let i = 0; i < 8; i++) rect(x + 20 + i * 11.5, y + 21, 7, 6, '#bfe6ff');
  rrect(x + 36, y + 32, 52, 12, 3, '#fff'); rect(x + 70, y + 44, 8, 12, '#d62828'); rect(x + 70, y + 52, 8, 3, '#222');
  text('GULL BAY FERRY', x + 64, y + 11.5, 5.5, '#1f4e79');
  if (ev.pax >= 1) text(`👥 ${Math.floor(ev.pax)}`, x + 64, y + 62, 8, '#fff');
}
function drawParticles() {
  for (const p of parts) {
    if (p.k === 'leaf') { ctx.save(); ctx.translate(p.x, Y(p.y)); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(0, 0, 3.5, 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    else if (p.k === 'snow') { ctx.globalAlpha = 0.9; circle(p.x + Math.sin(p.r) * 3, p.y, 1.3, '#fff'); ctx.globalAlpha = 1; }
    else if (p.k === 'rain') line(p.x, p.y, p.x - 2, p.y + 9, '#cfe3ff99', 1);
    else if (p.k === 'gull') { const w = Math.sin(clock * 8 + p.r) * 3; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(p.x - 6, Y(p.y + w)); ctx.lineTo(p.x, Y(p.y)); ctx.lineTo(p.x + 6, Y(p.y + w)); ctx.stroke(); }
  }
}
function drawEventBanner() {
  const H = hot();
  let msg = null, col = '#2a1f3dcc';
  if (H.feature === 'weather') {
    if (ev.weather === 'sun') { msg = '☀ Beach day: +50% spending'; col = '#e08a00dd'; }
    else if (ev.weather === 'storm') { msg = '⛈ Storm: half as many guests'; col = '#34495edd'; }
  }
  if (H.feature === 'aurora' && ev.aurora > 0) { msg = '🌌 Northern lights: x2 guests, +50% spending'; col = '#1b7a5add'; }
  if (H.feature === 'campfire' && ev.fire > 0) { msg = '🔥 Campfire lit: +30% spending'; col = '#b5440fdd'; }
  if (H.feature === 'ferry' && !ev.ferry) msg = '⛴ Next ferry in ' + Math.ceil(Math.max(0, ev.ferryT)) + 's · 👥 ' + Math.floor(ev.pax) + ' waiting';
  if (!msg) return;
  ctx.font = 'bold 9px "Trebuchet MS", system-ui, sans-serif';
  const w = ctx.measureText(msg).width + 16;
  rrect(W - w - 6, camY + vh - 22, w, 16, 7, col);
  text(msg, W - w / 2 - 6, camY + vh - 14, 9, '#fff');
}

function drawBuilding() {
  drawLobby();
  for (let f = 0; f < S.floors; f++) drawFloor(f);
  const top = floorY(S.floors);
  if (S.floors < hot().floors) drawConstruction(top);
  else drawRoof(top);
}

// facade texture on the strips between floors
function facadeBand(y, h) {
  const H = hot(), T = H.id;
  rect(0, y, W, h, H.wall);
  if (T === 'forest') for (let k = 1; k < h; k += 3) rect(0, y + k, W, 1, H.wall2);
  else if (T === 'harbor') for (let k = 0; k < h; k += 3) rect(0, y + k, W, 1, '#c7d9e3');
  else if (T === 'maple') for (let k = 0; k < h; k += 3) for (let x = (k / 3) % 2 ? 0 : 4; x < W; x += 8) rect(x, y + k, 7, 2, H.wall2);
  else if (T === 'city') for (let x = 0; x < W; x += 12) rect(x, y, 1, h, '#4a5878');
  else if (T === 'tropic') { for (let x = 6; x < W; x += 14) circle(x, y + h / 2, 1.2, H.wall2); }
  else if (T === 'snow') for (let x = 0; x < W; x += 16) { line(x, y, x + 16, y + h, H.trim, 1); line(x + 16, y, x, y + h, H.trim, 1); }
}

function drawLobby() {
  const H = hot(), T = H.id;
  rect(0, 0, W, LOBBY_H, H.lobby);
  if (T === 'forest') for (let y = 18; y < LOBBY_H - 16; y += 8) rect(0, y, W, 1, '#d9b98a');
  else if (T === 'harbor') { rect(0, 8, W, 30, '#1f4e79'); for (let x = 0; x < W; x += 8) rect(x, 8, 1, 30, '#2c5f8f'); }
  else if (T === 'maple') { rect(0, 8, W, 26, '#3d1b14'); for (let x = 6; x < W; x += 14) for (let y = 44; y < LOBBY_H - 20; y += 14) circle(x, y, 1.3, '#d4a01788'); }
  else if (T === 'city') { for (let x = 0; x < W; x += 30) rect(x, 8, 1, LOBBY_H - 24, '#b8c3d1'); }
  else if (T === 'tropic') { for (let x = 4; x < W; x += 22) { rect(x, 8, 3, LOBBY_H - 24, '#c9a45c'); for (let y = 20; y < LOBBY_H - 16; y += 14) rect(x - 1, y, 5, 1.5, '#a5833f'); } }
  else if (T === 'snow') { for (let x = 0; x < W; x += 40) rect(x, 8, 4, LOBBY_H - 24, H.wall2); rect(0, 70, W, 4, H.wall2); }
  for (let x = 0; x < W; x += 12) rect(x, 0, 12, 8, ((x / 12) % 2) ? H.floor[0] : H.floor[1]);
  facadeBand(LOBBY_H - 14, 14);
  rect(0, LOBBY_H - 16, W, 3, H.trim);
  drawShaft(0, LOBBY_H);
  text('LOBBY', SHAFT_X, LOBBY_H - 8, 7, '#fff');
  rrect(52, 8, 34, 60, 3, '#8a6a9e'); rect(55, 11, 28, 54, '#a888bd'); circle(80, 38, 1.8, '#ffd23f');
  text('STAFF', 69, 74, 7, T === 'harbor' || T === 'maple' ? '#fff' : '#5b3a8e');
  const a0 = H.amen[0];
  if (S.am[0] > 0) {
    rrect(94, 8, 58, 34, 3, H.trim);
    rect(96, 40, 54, 4, '#ffffff55');
    rrect(100, 44, 12, 16, 2, '#cfcfcf'); circle(106, 54, 2.5, '#5a3a20');
    text(a0.icon, 128, 52, 11, '#fff');
    rrect(96, 66, 54, 14, 4, '#2a1f1a'); text(a0.name.toUpperCase(), 123, 73, a0.name.length > 10 ? 5.5 : 7, '#ffd9a0');
    for (let i = 0; i < 3; i++) rect(100 + i * 18, 0, 3, 8, H.trim);
  } else {
    ctx.globalAlpha = 0.45; rrect(94, 8, 58, 60, 4, '#c8b8a4'); ctx.globalAlpha = 1;
    text(a0.name, 123, 44, a0.name.length > 10 ? 6 : 7.5, '#6c5545'); text('coming soon', 123, 33, 6, '#6c5545', 'center', false);
  }
  for (let k = 0; k < S.rec; k++) drawPerson(DESK_X[k], 26, { color: H.trim, skin: SKINS[(k * 2 + G.cur) % SKINS.length], hair: HAIRS[k % 3], dir: 1, ph: clock * 2 + k, clerk: true });
  rrect(160, 8, 92, 34, 4, H.trim);
  rect(162, 38, 88, 5, '#ffffff55');
  text('RECEPTION', 206, 22, 8, '#fff');
  circle(244, 45, 3, '#ffd23f'); rect(240, 43, 8, 1.5, '#b8860b');
  for (let k = 0; k < S.rec; k++) if (desks[k] && desks[k].busy) {
    const p = Math.min(1, desks[k].t / checkinTime());
    rect(DESK_X[k] - 10, 58, 20, 3, '#0004'); rect(DESK_X[k] - 10, 58, 20 * p, 3, '#3fc45a');
  }
  let sx = 160;
  H.amen.forEach((a, i) => { if (i === 0 || S.am[i] === 0) return; rrect(sx, 64, 26, 16, 4, '#fff'); text(a.icon, sx + 13, 72, 9, '#000'); sx += 30; });
  drawEntrance();
  drawLobbyDecor(292, 8); drawLobbyDecor(156, 8);
  rrect(105, LOBBY_H - 34, 150, 17, 6, T === 'snow' ? H.trim : H.roof);
  text(H.name, 180, LOBBY_H - 25.5, 10, '#ffe9a8');
  if (missedShow > 0 && freeRooms().length === 0) { rrect(262, 100, 90, 13, 5, '#ff4d6dee'); text('Rooms are full!', 307, 106.5, 7.5, '#fff'); }
  rect(0, 0, 3, LOBBY_H, H.trim); rect(W - 3, 0, 3, LOBBY_H, H.trim);
}
function drawEntrance() {
  const H = hot(), T = H.id;
  if (T === 'forest') {
    rect(300, 0, 58, 80, H.trim); rect(306, 0, 46, 70, '#8a5a2b'); for (let y = 6; y < 70; y += 8) rect(306, y, 46, 1, '#6d4520');
    circle(344, 34, 2, '#ffd23f'); poly([294, 80, 362, 80, 328, 98], '#6b2f1e');
  } else if (T === 'harbor') {
    rect(300, 0, 58, 78, H.trim); rect(304, 0, 50, 72, '#a9dcf5'); rect(328, 0, 2, 72, H.trim);
    circle(329, 92, 9, '#fff'); circle(329, 92, 6, H.lobby); text('⚓', 329, 92, 9, H.trim);
  } else if (T === 'maple') {
    rect(298, 0, 62, 84, '#d4a017'); rect(302, 0, 54, 76, '#3d1b14');
    arcFill(329, 76, 27, '#d4a017'); arcFill(329, 76, 23, '#3d1b14');
    const r = (clock * 0.6) % 1;
    for (let k = 0; k < 2; k++) { const w = Math.abs(Math.cos((r + k * 0.5) * Math.PI)) * 24; rect(329 - w, 0, w * 2, 70, k ? '#bfe6ff88' : '#bfe6ff55'); }
  } else if (T === 'city') {
    rect(296, 0, 64, 84, '#1c2333'); rect(300, 0, 56, 78, '#9fd6f5');
    const o = 6 + Math.sin(clock * 1.2) * 6; rect(300 + 28 - o - 14, 0, 14, 78, '#7fc2ea'); rect(300 + 28 + o, 0, 14, 78, '#7fc2ea');
    rrect(296, 84, 64, 10, 3, '#00e5ff'); text('ENTRANCE', 328, 89, 6.5, '#0b1030');
  } else if (T === 'tropic') {
    ctx.fillStyle = '#c0504d'; ctx.beginPath(); ctx.moveTo(298, Y(0)); ctx.lineTo(298, Y(60)); ctx.arc(329, Y(60), 31, Math.PI, 0); ctx.lineTo(360, Y(0)); ctx.fill();
    ctx.fillStyle = '#7fd1d1'; ctx.beginPath(); ctx.moveTo(304, Y(0)); ctx.lineTo(304, Y(60)); ctx.arc(329, Y(60), 25, Math.PI, 0); ctx.lineTo(354, Y(0)); ctx.fill();
    for (const tx of [293, 357]) { rect(tx - 1.5, 0, 3, 40, '#8a5a2b'); const f = Math.sin(clock * 12 + tx) * 1.5; poly([tx - 4, 40, tx + 4, 40, tx + f, 50], '#ff8c1a'); }
  } else if (T === 'snow') {
    rect(300, 0, 58, 80, H.trim); rect(306, 0, 46, 70, '#8a5a2b'); for (let x = 306; x < 352; x += 6) rect(x, 0, 1, 70, '#6d4520');
    poly([292, 80, 366, 80, 329, 104], H.trim); poly([296, 82, 362, 82, 329, 102], '#f4f8fb');
  }
  text('WELCOME', 329, T === 'city' ? 70 : 62, 6, '#ffffffcc');
}
function drawLobbyDecor(x, y) {
  const T = hot().id;
  if (T === 'forest') { rect(x - 5, y, 10, 4, '#5b3a1e'); text('🐻', x, y + 12, 12, '#000'); }
  else if (T === 'harbor') { circle(x, y + 12, 8, '#e63946'); circle(x, y + 12, 4, hot().lobby); rect(x - 8, y + 11, 16, 2, '#fff'); }
  else if (T === 'maple') { rect(x - 1.5, y, 3, 22, '#d4a017'); circle(x, y + 26, 6, '#fff3b0'); }
  else if (T === 'city') { rrect(x - 5, y, 10, 22, 3, '#2b3548'); circle(x, y + 26, 5, '#00e5ff'); }
  else if (T === 'tropic') { rrect(x - 5, y, 10, 8, 2, '#c0504d'); text('🌴', x, y + 16, 14, '#000'); }
  else if (T === 'snow') { text('⛄', x, y + 10, 14, '#000'); }
}
function drawShaft(y, h) {
  const city = hot().id === 'city';
  rect(6, y, 38, h, city ? '#11151f' : '#5d5d6e');
  rect(8, y, 34, h, city ? '#1f2636' : '#6c6c80');
  rect(11, y + 8, 28, 46, city ? '#8fa3bf' : '#b9bcc8'); rect(24.5, y + 8, 1, 46, '#80838f');
  rect(10, y + 54, 30, 3, '#4b4b5a');
}

function drawFloor(f) {
  const H = hot();
  const y = floorY(f);
  facadeBand(y, FLOOR_H);
  rect(0, y, W, 6, H.trim);
  rect(0, y + FLOOR_H - 4, W, 4, H.wall2);
  drawShaft(y + 6, FLOOR_H - 10);
  rrect(13, y + 66, 24, 12, 3, '#2d2d3a');
  text(String(f + 1), SHAFT_X, y + 72, 9, '#ffd23f');
  for (let s = 0; s < 4; s++) drawRoom(f, s);
  rect(0, y, 3, FLOOR_H, H.trim); rect(W - 3, y, 3, FLOOR_H, H.trim);
}

function canAffordRoomUp(f, s) { const r = S.rooms[f][s]; return r.o && r.l < ROOM_MAX && S.cash >= roomUpCost(f, r.l); }
function drawRoom(f, s) {
  const H = hot(), T = H.id;
  const x0 = 50 + s * 77, y = floorY(f) + 6, w = 75, h = FLOOR_H - 10;
  const r = S.rooms[f][s], st = rt[f][s];
  if (!r.o) {
    rect(x0, y, w, h, '#5b4b44');
    for (let i = 0; i < 4; i++) rect(x0 + 4, y + 10 + i * 17, w - 8, 9, '#6e5c53');
    const c = roomBuyCost(f, s), ok = S.cash >= c;
    rrect(x0 + 8, y + 26, w - 16, 26, 6, ok ? '#3fc45a' : '#8d7b70');
    text(ok ? 'BUY ROOM' : '🔒 ROOM', x0 + w / 2, y + 44, 7.5, '#fff');
    text(money(c), x0 + w / 2, y + 33, 9, '#fff');
    return;
  }
  const occ = st.st === 'occ';
  rect(x0, y, w, h, H.rooms[f % H.rooms.length]);
  if (T === 'forest') for (let k = 4; k < h; k += 9) { rect(x0, y + k, w, 1.5, '#00000022'); circle(x0 + 10 + (k * 7) % 55, y + k + 4, 1, '#00000022'); }
  else if (T === 'harbor') { for (let k = 6; k < w; k += 8) rect(x0 + k, y + 14, 1, h - 14, '#1f4e7922'); rect(x0, y, w, 14, '#1f4e79'); }
  else if (T === 'maple') { for (let k = 6; k < w; k += 12) for (let j = 24; j < h; j += 12) circle(x0 + k, y + j, 1.2, '#d4a01766'); rect(x0, y, w, 12, '#3d1b14'); rect(x0, y + 12, w, 1.5, '#d4a017'); }
  else if (T === 'tropic') { rect(x0 + 1, y, 3, h, '#c9a45c'); rect(x0 + w - 4, y, 3, h, '#c9a45c'); rect(x0, y + h - 8, w, 2, '#2ec4b6'); }
  else if (T === 'snow') { rect(x0 + 2, y, 4, h, '#7a5638'); rect(x0 + w - 6, y, 4, h, '#7a5638'); rect(x0, y + h - 10, w, 4, '#7a5638'); }
  drawRoomWindow(x0, y, occ, f);
  drawRoomDecor(x0, y, occ);
  const bc = H.blankets[f % H.blankets.length];
  const frame = T === 'city' ? '#222831' : T === 'maple' ? '#d4a017' : T === 'tropic' ? '#c9a45c' : '#6d4c3a';
  rect(x0 + 20, y + 2, 4, T === 'maple' ? 40 : 26, frame);
  if (T === 'maple') { rect(x0 + 66, y + 2, 2, 40, frame); rect(x0 + 20, y + 40, 48, 3, frame); }
  if (T === 'forest') circle(x0 + 22, y + 28, 3, frame);
  rect(x0 + 22, y + 10, 46, 9, '#f5f5f5');
  rect(x0 + 24, y + 2, 2, 8, frame); rect(x0 + 64, y + 2, 2, 8, frame);
  if (st.st === 'dirty' || st.st === 'clean') {
    ctx.fillStyle = '#b0a69a'; ctx.beginPath(); ctx.moveTo(x0 + 30, Y(y + 18));
    for (let i = 0; i <= 8; i++) ctx.lineTo(x0 + 30 + i * 4.5, Y(y + 19 + (i % 2 ? 5 : 0)));
    ctx.lineTo(x0 + 66, Y(y + 13)); ctx.lineTo(x0 + 30, Y(y + 13)); ctx.fill();
    rrect(x0 + 24, y + 18, 9, 5, 2, '#ddd');
    if (st.st === 'dirty') { ctx.globalAlpha = 0.6 + 0.3 * Math.sin(clock * 4); text('~', x0 + 36, y + 32, 9, '#7a6a4a'); text('~', x0 + 50, y + 34, 9, '#7a6a4a'); ctx.globalAlpha = 1; }
  } else {
    rect(x0 + 32, y + 13, 36, 8, bc);
    if (T === 'forest') for (let k = 0; k < 36; k += 6) rect(x0 + 32 + k, y + 13, 2, 8, '#00000022');
    if (T === 'tropic') for (let k = 0; k < 36; k += 9) circle(x0 + 36 + k, y + 17, 1.6, '#ffffff99');
    rect(x0 + 32, y + 19, 36, 2, '#ffffff55');
    rrect(x0 + 23, y + 18, 9, 5, 2, '#fff');
  }
  if (occ) {
    ctx.globalAlpha = 0.16; rect(x0, y, w, h, '#ffcf33'); ctx.globalAlpha = 1;
    rrect(x0 + 34, y + 19, 7, 7, 3, '#f5d0b0');
    const zz = (st.t * 0.8) % 1;
    ctx.globalAlpha = 1 - zz; text('z', x0 + 44 + zz * 6, y + 30 + zz * 14, 7 + zz * 4, '#5b3a8e'); ctx.globalAlpha = 1;
    const p = Math.min(1, st.t / STAY());
    rect(x0 + 6, y + h - 6, w - 12, 3, '#0002'); rect(x0 + 6, y + h - 6, (w - 12) * p, 3, '#ffb238');
  }
  if (st.st === 'clean') { rect(x0 + 6, y + h - 6, w - 12, 3, '#0002'); rect(x0 + 6, y + h - 6, (w - 12) * Math.min(1, st.t), 3, '#4fc3f7'); }
  rect(x0 + w, y, 2, h, H.wall2);
  rrect(x0 + 2, y + h - 15, 30, 11, 4, '#0007');
  text('Lv ' + r.l, x0 + 17, y + h - 9.5, 7, '#fff');
  if (ringing(st)) {
    const b = Math.sin(clock * 10) * 0.25;
    ctx.save(); ctx.translate(x0 + w / 2 + 12, Y(y + 54)); ctx.rotate(b);
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🛎', 0, 1); ctx.restore();
  }
  if (canAffordRoomUp(f, s)) {
    const b = Math.sin(clock * 5 + s) * 1.5;
    circle(x0 + w - 9, y + h - 10 + b, 6, '#3fc45a'); text('▲', x0 + w - 9, y + h - 10 + b, 7, '#fff');
  }
}
function drawRoomWindow(x0, y, occ, f) {
  const H = hot(), T = H.id;
  const view = occ ? '#ffe9a8' : H.night ? '#1a2142' : H.sky[0];
  if (T === 'harbor') {
    circle(x0 + 54, y + 48, 11, '#b8860b'); circle(x0 + 54, y + 48, 8.5, view);
    if (!occ) rect(x0 + 46, y + 42, 16, 3, '#3f8fc0');
  } else if (T === 'maple') {
    rect(x0 + 42, y + 30, 22, 22, '#d4a017'); arcFill(x0 + 53, y + 52, 11, '#d4a017');
    rect(x0 + 44, y + 32, 18, 20, view); arcFill(x0 + 53, y + 52, 9, view);
    if (!occ) circle(x0 + 50, y + 40, 4, '#e67e22');
    rect(x0 + 39, y + 26, 5, 34, '#6b1f2a'); rect(x0 + 62, y + 26, 5, 34, '#6b1f2a');
  } else if (T === 'city') {
    rect(x0 + 30, y + 24, 44, 48, '#222831'); rect(x0 + 32, y + 26, 40, 44, occ ? '#ffe9a8' : '#151b3a');
    if (!occ) for (let k = 0; k < 5; k++) { const bh = 10 + hash(f * 9 + k) * 22; rect(x0 + 33 + k * 8, y + 26, 6, bh, '#2b3560'); if (hash(k + f) > 0.4) rect(x0 + 35 + k * 8, y + 26 + bh - 6, 2, 2, '#ffe08a'); }
    rect(x0 + 52, y + 26, 1, 44, '#222831');
  } else if (T === 'tropic') {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x0 + 40, Y(y + 28)); ctx.lineTo(x0 + 40, Y(y + 50)); ctx.arc(x0 + 53, Y(y + 50), 13, Math.PI, 0); ctx.lineTo(x0 + 66, Y(y + 28)); ctx.fill();
    rect(x0 + 42, y + 30, 22, 20, occ ? '#ffe9a8' : '#4fc8e8'); if (!occ) rect(x0 + 42, y + 30, 22, 7, '#21b6c9');
    rect(x0 + 36, y + 30, 5, 28, '#2ec4b6'); rect(x0 + 65, y + 30, 5, 28, '#2ec4b6');
  } else if (T === 'snow') {
    rect(x0 + 42, y + 40, 24, 22, '#5c3f27'); rect(x0 + 44, y + 42, 20, 18, occ ? '#ffe9a8' : '#2f6f8a');
    if (!occ) poly([x0 + 44, y + 42, x0 + 64, y + 42, x0 + 54, y + 54], '#e6eef5');
    rrect(x0 + 41, y + 38, 26, 4, 2, '#fff'); rect(x0 + 53.5, y + 42, 1, 18, '#5c3f27');
  } else {
    rect(x0 + 40, y + 40, 26, 24, '#6d4c3a'); rect(x0 + 42, y + 42, 22, 20, view);
    if (!occ) poly([x0 + 42, y + 42, x0 + 64, y + 42, x0 + 64, y + 48, x0 + 53, y + 54, x0 + 42, y + 47], '#3d7f45');
    rect(x0 + 52.5, y + 42, 1, 20, '#6d4c3a');
    rect(x0 + 38, y + 44, 5, 20, '#c0392b'); rect(x0 + 63, y + 44, 5, 20, '#c0392b');
  }
}
function drawRoomDecor(x0, y, occ) {
  const T = hot().id;
  if (T === 'snow') {
    rect(x0 + 4, y + 2, 16, 20, '#8d8d8d'); rect(x0 + 7, y + 2, 10, 12, '#2a2a2a'); rect(x0 + 3, y + 22, 18, 3, '#5c3f27');
    const f = Math.sin(clock * 12 + x0) * 1.2;
    poly([x0 + 8, y + 3, x0 + 16, y + 3, x0 + 12 + f, y + 12], '#ff8c1a'); poly([x0 + 10, y + 3, x0 + 14, y + 3, x0 + 12 - f, y + 8], '#ffe066');
    return;
  }
  if (T === 'city') { rect(x0 + 4, y + 36, 22, 14, '#111'); rect(x0 + 5, y + 37, 20, 12, occ ? '#4fc3f7' : '#263238'); rect(x0 + 6, y + 2, 14, 8, '#37474f'); return; }
  rect(x0 + 10, y + 8, 2, 30, '#555');
  ctx.beginPath(); ctx.fillStyle = occ ? '#ffe066' : '#f0d9a8';
  ctx.moveTo(x0 + 4, Y(y + 36)); ctx.lineTo(x0 + 18, Y(y + 36)); ctx.lineTo(x0 + 14, Y(y + 46)); ctx.lineTo(x0 + 8, Y(y + 46)); ctx.fill();
  if (T === 'forest') {
    ctx.strokeStyle = '#efe3c8'; ctx.lineWidth = 1.5; ctx.beginPath();
    ctx.moveTo(x0 + 30, Y(y + 58)); ctx.lineTo(x0 + 26, Y(y + 66)); ctx.moveTo(x0 + 30, Y(y + 58)); ctx.lineTo(x0 + 34, Y(y + 66));
    ctx.moveTo(x0 + 28, Y(y + 62)); ctx.lineTo(x0 + 24, Y(y + 63)); ctx.moveTo(x0 + 32, Y(y + 62)); ctx.lineTo(x0 + 36, Y(y + 63)); ctx.stroke();
    rrect(x0 + 27, y + 54, 6, 5, 2, '#6d4c3a');
  } else if (T === 'harbor') { circle(x0 + 30, y + 46, 6, '#e63946'); circle(x0 + 30, y + 46, 3, '#eaf4fa'); rect(x0 + 24, y + 45, 12, 2, '#fff'); }
  else if (T === 'maple') { rect(x0 + 24, y + 44, 14, 12, '#d4a017'); rect(x0 + 26, y + 46, 10, 8, '#4a6b3a'); circle(x0 + 31, y + 50, 2, '#f2d48a'); }
  else if (T === 'tropic') { rrect(x0 + 28, y + 2, 8, 8, 2, '#c0504d'); text('🌿', x0 + 32, y + 16, 10, '#000'); }
}

function drawConstruction(y) {
  ctx.globalAlpha = 0.9;
  for (let x = 6; x < W; x += 30) rect(x, y, 3, FLOOR_H, '#c98b2b');
  rect(0, y + 28, W, 3, '#c98b2b'); rect(0, y + 58, W, 3, '#c98b2b');
  ctx.globalAlpha = 1;
  const c = floorCost(S.floors), ok = S.cash >= c;
  rrect(80, y + 22, 200, 46, 10, ok ? '#3fc45a' : '#ffffffdd');
  text('🏗 Build floor ' + (S.floors + 1), 180, y + 54, 11, ok ? '#fff' : '#5b3a2a');
  text(money(c), 180, y + 36, 12, ok ? '#fff' : '#a65e00');
  for (let x = 0; x < W; x += 20) { rect(x, y, 10, 5, '#f1c40f'); rect(x + 10, y, 10, 5, '#333'); }
}
// a roof for each hotel, drawn once every floor is built
function drawRoof(y) {
  const H = hot(), T = H.id, top = S.am[4] > 0;
  let starY = y + 60;
  if (T === 'forest') {
    poly([-6, y, W + 6, y, W / 2 + 60, y + 46, W / 2 - 60, y + 46], H.roof);
    for (let k = 6; k < 46; k += 6) rect(-6 + k * 2.4, y + k, W + 12 - k * 4.8, 1, '#00000033');
    rect(260, y + 30, 16, 34, '#7a4a3a'); ctx.globalAlpha = 0.4; circle(268 + Math.sin(clock) * 3, y + 72 + (clock * 8) % 20, 5, '#ddd'); ctx.globalAlpha = 1;
    rrect(110, y + 48, 140, 24, 6, '#5a3418'); text('PINE HOLLOW', 180, y + 60, 11, '#ffe066');
    if (top) text('🛶', 70, y + 34, 18, '#000');
    starY = y + 80;
  } else if (T === 'harbor') {
    rect(0, y, W, 10, H.roof); rect(-2, y + 10, W + 4, 3, '#fff');
    rect(290, y + 13, 24, 46, '#fff'); rect(290, y + 26, 24, 8, '#d62828'); rect(288, y + 59, 28, 10, '#ffe066'); poly([286, y + 69, 318, y + 69, 302, y + 82], '#d62828');
    ctx.globalAlpha = 0.25 + 0.2 * Math.sin(clock * 2); poly([302, y + 64, 120, y + 80, 120, y + 48], '#fff7b0'); ctx.globalAlpha = 1;
    rrect(30, y + 20, 150, 26, 6, H.roof); text('HARBORVIEW', 105, y + 33, 12, '#ffe066');
    if (top) { rect(220, y + 13, 2, 50, '#555'); poly([222, y + 60, 222, y + 40, 250, y + 52], '#e63946'); }
    starY = y + 54;
  } else if (T === 'maple') {
    poly([-4, y, W + 4, y, W - 14, y + 30, 14, y + 30], H.roof);
    for (let x = 30; x < W - 30; x += 75) { rect(x, y + 6, 22, 30, H.roof); rect(x + 4, y + 10, 14, 16, '#ffe9a8'); poly([x - 2, y + 36, x + 24, y + 36, x + 11, y + 46], H.roof); }
    if (top) for (let x = 20; x < W - 20; x += 24) rrect(x, y + 30, 18, 10, 5, '#2f7d32');
    rect(178, y + 30, 2, 60, '#888'); poly([180, y + 90, 180, y + 76, 202 + Math.sin(clock * 3) * 2, y + 83], '#c0392b');
    rrect(110, y + 46, 140, 22, 6, '#3d1b14'); text('MAPLE GRAND', 180, y + 57, 11, '#d4a017');
    starY = y + 74;
  } else if (T === 'city') {
    rect(0, y, W, 8, H.roof); rect(-2, y + 8, W + 4, 3, '#00e5ff');
    rect(30, y + 11, 110, 6, '#3b4252'); circle(85, y + 34, 22, '#3b4252'); circle(85, y + 34, 18, '#5a6378'); text('H', 85, y + 34, 22, '#ffd23f');
    rect(320, y + 11, 3, 70, '#666'); circle(321.5, y + 82, 2.5, Math.sin(clock * 4) > 0 ? '#ff3b3b' : '#550000');
    rrect(170, y + 22, 120, 24, 4, '#0b1030'); ctx.globalAlpha = 0.75 + 0.25 * Math.sin(clock * 3);
    text('SKYLINE', 230, y + 34, 13, '#ff4fd8'); ctx.globalAlpha = 1;
    if (top) { rect(170, y + 11, 120, 8, '#9e9e9e'); rect(172, y + 13, 116, 5, '#4fc3f7'); }
    if (ev.heli) drawHeli(85, y + 24 + ev.heli.y);
    starY = y + 54;
  } else if (T === 'tropic') {
    rect(0, y, W, 8, H.trim);
    ctx.fillStyle = H.roof; ctx.beginPath(); ctx.ellipse(180, Y(y + 8), 70, 40, 0, Math.PI, 0); ctx.fill();
    for (let k = -60; k <= 60; k += 15) line(180 + k, y + 8, 180 + k * 0.3, y + 46, '#c9a45c', 1);
    circle(180, y + 50, 5, '#c0504d');
    rrect(14, y + 14, 90, 22, 6, '#c0504d'); text('CORAL', 59, y + 25, 12, '#fff3b0');
    if (top) { ctx.strokeStyle = '#ff9f1c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(300, Y(y + 60)); ctx.bezierCurveTo(340, Y(y + 50), 270, Y(y + 30), 320, Y(y + 8)); ctx.stroke(); rect(296, y + 8, 3, 54, '#ccc'); }
    starY = y + 64;
  } else if (T === 'snow') {
    poly([-6, y, W + 6, y, W / 2, y + 70], H.trim); poly([4, y + 4, W - 4, y + 4, W / 2, y + 66], '#f4f8fb');
    rect(W / 2 - 26, y + 8, 52, 30, '#5c3f27'); rect(W / 2 - 20, y + 12, 40, 22, '#ffe08a');
    for (let k = 0; k < 6; k++) { const x = 20 + k * 64; poly([x - 4, y, x + 4, y, x, y - 10], '#dff3ff'); }
    rrect(105, y + 72, 150, 20, 6, '#1d4448'); text('AURORA SUMMIT', 180, y + 82, 10, '#b5fff0');
    if (top) { text('⛷', 40, y + 24, 16, '#000'); }
    starY = y + 96;
  }
  text('★'.repeat(stars()), T === 'city' ? 230 : T === 'harbor' ? 105 : T === 'tropic' ? 59 : 180, starY, 9, '#ffd23f');
}
function drawHeli(x, y) {
  rrect(x - 22, y, 44, 16, 8, '#1c1c1c'); rect(x - 14, y + 6, 14, 7, '#bfe6ff'); rect(x + 18, y + 6, 26, 4, '#1c1c1c'); rect(x + 42, y + 4, 3, 10, '#1c1c1c');
  rect(x - 16, y - 4, 32, 2, '#555'); rect(x - 4, y - 2, 2, 3, '#555'); rect(x + 4, y - 2, 2, 3, '#555');
  const s = Math.abs(Math.sin(clock * 30)) * 36; rect(x - s, y + 18, s * 2, 1.5, '#333'); rect(x - 2, y + 16, 4, 3, '#333');
  if (ev.heli.st === 'wait') { const b = Math.sin(clock * 6) * 2; rrect(x - 34, y + 26 + b, 68, 15, 6, '#ffd23f'); text('⭐ VIP! Tap', x, y + 33.5 + b, 9, '#5b3a00'); }
}

function drawPerson(x, y, o) {
  const dir = o.dir || 1;
  const sw = o.walking ? Math.sin(o.ph) * 3 : 0;
  ctx.strokeStyle = o.legs || (o.style === 'beach' ? o.skin : '#3b3b4f'); ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  if (!o.clerk && !o.seated) {
    ctx.beginPath(); ctx.moveTo(x - 1.5, Y(y + 8)); ctx.lineTo(x - 1.5 + sw, Y(y)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 1.5, Y(y + 8)); ctx.lineTo(x + 1.5 - sw, Y(y)); ctx.stroke();
  }
  const puffy = o.style === 'skiers';
  rrect(x - (puffy ? 5.5 : 4.5), y + 7, puffy ? 11 : 9, 10, 3, o.color);
  if (o.apron) rect(x - 3, y + 7, 6, 7, '#fff');
  if (o.clerk || o.style === 'business') { rect(x - 1, y + 10, 2, 6, '#fff'); rect(x - 0.5, y + 10, 1, 5, '#c0392b'); }
  if (o.style === 'sailors' && !o.vip) for (let k = 0; k < 3; k++) rect(x - 4.5, y + 9 + k * 3, 9, 1, o.color === '#1f4e79' ? '#fff' : '#1f4e79');
  if (o.style === 'hikers' && !o.vip) { rect(x - 4.5, y + 11, 9, 1, '#00000033'); rect(x - 1, y + 7, 1, 10, '#00000033'); }
  if (o.style === 'beach' && !o.vip) { circle(x - 2, y + 13, 1, '#fff'); circle(x + 2, y + 10, 1, '#fff'); }
  ctx.strokeStyle = o.color; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + dir * 2, Y(y + 15)); ctx.lineTo(x + dir * 3 - sw * 0.6, Y(y + 9)); ctx.stroke();
  circle(x, y + 20.5, 4.2, o.skin);
  ctx.fillStyle = o.hair; ctx.beginPath(); ctx.arc(x, Y(y + 21.5), 4.3, Math.PI, 0); ctx.fill();
  circle(x + dir * 1.8, y + 20.5, 0.7, '#222');
  if (o.vip) { rect(x - 4, y + 24, 8, 4, '#222'); rect(x - 6, y + 23.5, 12, 1.5, '#222'); }
  else if (o.style === 'sailors') { rect(x - 4.5, y + 24, 9, 2.5, '#fff'); rect(x - 4.5, y + 23.5, 9, 1, '#1f4e79'); }
  else if (o.style === 'gentry') { rect(x - 3.5, y + 24, 7, 5, '#222'); rect(x - 5.5, y + 23.5, 11, 1.2, '#222'); }
  else if (o.style === 'beach') { ctx.fillStyle = '#f2d48a'; ctx.beginPath(); ctx.ellipse(x, Y(y + 24.5), 7, 1.8, 0, 0, Math.PI * 2); ctx.fill(); rect(x - 3, y + 24.5, 6, 2.5, '#f2d48a'); }
  else if (o.style === 'skiers') { arcFill(x, y + 22.5, 4.6, o.color); circle(x, y + 27.5, 1.6, '#fff'); }
  else if (o.style === 'hikers' && o.alt > 0.5) { rect(x - 4, y + 24, 8, 2.5, '#2e7d32'); rect(dir > 0 ? x + 2 : x - 7, y + 24, 5, 1.2, '#2e7d32'); }
  if (o.cap) rect(x - 4, y + 24, 8, 2.5, '#a888bd');
  if (o.bag) {
    if (o.style === 'hikers') rrect(x - dir * 6 - 3, y + 7, 6, 10, 2, '#6d4c2a');
    else if (o.style === 'business') rrect(x + dir * 5 - 3, y + 3, 7, 5, 1, '#3d2a1a');
    else if (o.style === 'skiers') { rect(x - dir * 5, y + 2, 1.5, 26, '#e53935'); rect(x - dir * 6.5, y + 2, 1.5, 26, '#1e88e5'); }
    else if (o.style === 'beach') { rect(x - dir * 7, y + 4, 1.2, 22, '#ddd'); arcFill(x - dir * 7, y + 26, 7, '#ff6f91'); }
    else { rrect(x - dir * 9 - 3, y + 2, 6, 7, 1.5, '#7b4a2b'); rect(x - dir * 9 - 1, y + 9, 2, 2, '#4b2a10'); }
  }
  if (o.cart) { rect(x + dir * 7 - 5, y + 2, 10, 9, '#d9d9e8'); circle(x + dir * 7 - 3, y + 1.5, 1.5, '#444'); circle(x + dir * 7 + 3, y + 1.5, 1.5, '#444'); rect(x + dir * 7 - 4, y + 11, 8, 3, '#fff'); }
}

function drawPeople() {
  for (const e of ents) {
    if (!e.riding) continue;
    const lv = e.liftPos;
    const y = lv < 1 ? 8 + (floorY(0) + 6 - 8) * lv : floorY(lv - 1) + 6;
    rrect(10, y + 2, 30, 46, 3, '#f4d35e'); rect(12, y + 4, 26, 40, '#fff7d6');
    drawPerson(25, y + 6, personStyle(e));
  }
  for (const e of ents) {
    if (e.hidden || e.riding) continue;
    const y = e.f === 0 ? 8 : floorY(e.f - 1) + 6;
    drawPerson(e.x, y, personStyle(e));
    if (e.bubble && e.bubbleT > 0) { rrect(e.x - 22, y + 30, 44, 12, 5, '#fff'); text(e.bubble, e.x, y + 36, 6.5, '#c0392b'); }
    if (e.vip && e.kind === 'guest') text('★', e.x, y + 33, 7, '#ffd23f');
  }
  // butlers wait in the lobby (Maple Grand)
  if (hot().feature === 'service') for (let i = 0; i < S.butler; i++) drawPerson(258 + i * 7, 8, { color: '#111', skin: SKINS[(i + 2) % SKINS.length], hair: '#222', dir: -1, ph: clock + i, style: 'butler', clerk: true });
}
function personStyle(e) {
  if (e.kind === 'hk') return { color: '#8e5bbf', skin: e.skin, hair: '#4b2a10', dir: e.dir, walking: e.walking, ph: e.ph, apron: true, cap: true, cart: e.mode === 'job' };
  return { color: e.color, skin: e.skin, hair: e.hair, dir: e.dir, walking: e.walking, ph: e.ph, bag: e.bag, vip: e.vip, style: e.style, alt: e.alt };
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
  if (!drag.moved) { const r = cv.getBoundingClientRect(); tapWorld((e.clientX - r.left) / sc, camY + vh - (e.clientY - r.top) / sc); }
  else camVel = drag.v;
  drag = null;
});
cv.addEventListener('pointercancel', () => { drag = null; });
cv.addEventListener('wheel', e => { camY -= e.deltaY / sc * 0.6; clampCam(); }, { passive: true });

function tapWorld(x, y) {
  if (actx && actx.state === 'suspended') actx.resume();
  const H = hot(), F = H.feature;
  if (vipCar && vipCar.st === 'wait' && y < 45 && y > -80 && x > vipCar.x - 5 && x < vipCar.x + 100) { vipCar.st = 'out'; vipReward(vipCar.x + 40, 20, 'A VIP guest'); return; }
  if (F === 'campfire' && y < 18 && y > -16 && x < 50 && (y < 0 || ev.fire <= 0)) {
    if (ev.fire <= 0) { ev.fire = 90; toast('🔥 Campfire lit: guests spend 30% more'); sfxBuy(); }
    return;
  }
  if (F === 'heli' && ev.heli && ev.heli.st === 'wait') {
    const hy = floorY(S.floors) + 24;
    if (Math.abs(x - 85) < 45 && y > hy - 20 && y < hy + 50) { ev.heli.st = 'out'; vipReward(85, hy + 40, 'The helicopter VIP'); return; }
  }
  if (F === 'aurora' && ev.aurora > 0 && !ev.auroraTapped && y > camY + vh - 170 && y > topY() - ROOF_EXTRA) {
    ev.auroraTapped = true; G.gems += 1; toast('✨ The aurora gave you 1 gem'); sfxBuy(); floats.push({ x, y: y - 10, text: '+1◆', t: 0, vip: true }); return;
  }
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
      if (!S.rooms[f][s].o) buyRoom(f, s);
      else if (!serveRoom(f, s, false)) openPanel('room', { f, s });
    }
    return;
  }
  if (f === S.floors && S.floors < H.floors) { openPanel('build'); return; }
  if (S.floors >= H.floors && y < floorY(S.floors) + 70) openPanel('amenities');
}

// ---------------------------------------------------------------- actions
function buyRoom(f, s) {
  const c = roomBuyCost(f, s);
  if (!spend(c)) { sfxNo(); toast('You need ' + money(c) + ' for this room'); return; }
  S.rooms[f][s].o = 1;
  sfxBuy(); sparkle(roomX(s), floorY(f) + 40);
  toast(tierName(f) + ' room opened!');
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
  toast('Floor ' + S.floors + ' is open: ' + tierName(f) + ' rooms');
  closeSheet();
  afterChange();
}
let bulk = 1;
function bulkCount(level, max, costFn) {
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
function afterChange() { lastHtml = ''; renderSheet(); updateHud(true); }

// What a hotel earned since you last looked at it: half its rate, up to the night-manager cap.
function awayEarnings(s, now) {
  const away = (now - (s.last || now)) / 1000;
  const cap = (2 + 2 * G.nightMgr) * 3600;
  return { away, cap, amt: away < 30 || !s.rate ? 0 : s.rate * Math.min(away, cap) * 0.5 };
}
function visitHotel(i) {
  if (i === G.cur || !G.hotels[i]) return;
  saveNow();
  G.cur = i; S = G.hotels[i];
  const { amt, away } = awayEarnings(S, Date.now());
  initRuntime(); camY = -70; closeSheet(); applyTheme();
  if (amt > 0) { earn(amt); toast(`${hot().name} earned ${money(amt)} in the last ${dur(away)}`); }
  else toast('Welcome to ' + hot().name);
  S.last = Date.now();
  saveNow(); sfxBuy(); updateHud(true);
}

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
// that opened the panel (on the canvas) is followed by a click on the new backdrop.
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
const lvTag = l => ` <span style="color:#8a705c;font-size:12px">Lv ${l}</span>`;
function upCard(icon, title, sub, level, max, costFn, act) {
  if (level >= max) return card(icon, title, sub + '<br>Maxed out', '<button class="btn" disabled>MAX</button>');
  const { n, cost } = bulkCount(level, max, costFn);
  return card(icon, title + lvTag(level), sub, btn(act, 'Upgrade' + (n > 1 ? ' x' + n : ''), cost));
}
function butlerCard() {
  if (hot().feature !== 'service') return '';
  if (S.butler >= BUTLER_MAX) return card('🤵', 'Butlers', `${S.butler} butlers answer the bells`, '');
  return card('🤵', 'Hire butler', `${S.butler}/${BUTLER_MAX}. Butlers answer room service bells for you.`, btn('butler', 'Hire', butlerCost(S.butler)));
}

function renderSheet() {
  if (!panel) return;
  let title = '', h = '';
  const H = hot();
  if (panel === 'room') {
    const { f, s } = panelArg; const r = S.rooms[f][s];
    title = `${tierName(f)} Room ${f + 1}0${s + 1}`;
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
    h += `<div class="note">Guests here stay about ${STAY()} seconds and pay when they leave. Then a housekeeper cleans the room before it can be booked again.</div>`;
  } else if (panel === 'rec') {
    title = 'Reception';
    h += staffStats();
    h += upCard('🛎', 'Check-in speed', `${checkinTime().toFixed(2)} s per guest`, S.recL, REC_MAX, recUpCost, 'recUp');
    h += S.rec < 3 ? card('🧑‍💼', 'Hire receptionist', `${S.rec} of 3 desks staffed. Each desk checks in guests at the same time.`, btn('recHire', 'Hire', recHireCost(S.rec))) : card('🧑‍💼', 'Receptionists', 'All 3 desks are staffed', '');
  } else if (panel === 'hk') {
    title = 'Housekeeping';
    h += staffStats();
    h += upCard('🧹', 'Cleaning skill', `${cleanTime().toFixed(2)} s per room, walks faster too`, S.hkL, HKL_MAX, hkUpCost, 'hkUp');
    h += S.hk < HK_MAX ? card('🧺', 'Hire housekeeper', `${S.hk} of ${HK_MAX} hired. Dirty rooms can't take new guests.`, btn('hkHire', 'Hire', hkHireCost(S.hk))) : card('🧺', 'Housekeepers', 'Full team of 8', '');
    h += butlerCard();
  } else if (panel === 'lift') {
    title = 'Elevator';
    h += upCard('🛗', 'Elevator speed', `${liftPerFloor().toFixed(2)} s per floor`, S.lift, LIFT_MAX, liftUpCost, 'liftUp');
    h += '<div class="note">A faster elevator gets guests to their rooms (and housekeepers to the mess) sooner, so rooms turn over faster.</div>';
  } else if (panel === 'mkt') {
    title = 'Marketing';
    h += staffStats();
    h += upCard('📣', 'Advertising', `${(arrivalRate() * 60).toFixed(1)} guests arrive per minute`, S.mkt, MKT_MAX, mktUpCost, 'mktUp');
    h += `<div class="note">Stars and the ${H.amen[1].name} also bring more guests. If all rooms are busy, new guests walk away.</div>`;
  } else if (panel === 'staff') {
    title = 'Staff & operations';
    h += staffStats();
    h += bulkBar();
    h += upCard('🛎', 'Reception skill', `${checkinTime().toFixed(2)} s per check-in`, S.recL, REC_MAX, recUpCost, 'recUp');
    if (S.rec < 3) h += card('🧑‍💼', 'Hire receptionist', `${S.rec}/3 desks`, btn('recHire', 'Hire', recHireCost(S.rec)));
    h += upCard('🧹', 'Housekeeping skill', `${cleanTime().toFixed(2)} s per room`, S.hkL, HKL_MAX, hkUpCost, 'hkUp');
    if (S.hk < HK_MAX) h += card('🧺', 'Hire housekeeper', `${S.hk}/${HK_MAX} hired`, btn('hkHire', 'Hire', hkHireCost(S.hk)));
    h += butlerCard();
    h += upCard('🛗', 'Elevator', `${liftPerFloor().toFixed(2)} s per floor`, S.lift, LIFT_MAX, liftUpCost, 'liftUp');
    h += upCard('📣', 'Marketing', `${(arrivalRate() * 60).toFixed(1)} guests/min`, S.mkt, MKT_MAX, mktUpCost, 'mktUp');
  } else if (panel === 'amenities') {
    title = 'Amenities';
    h += `<div class="note">${H.name}'s own amenities. Spending amenities raise every guest's bill: guests here now spend <b>x${spendMult().toFixed(2)}</b>.</div>`;
    H.amen.forEach((a, i) => {
      const l = S.am[i];
      const eff = a.arrive ? `+${Math.round(a.bonus * 100)}% guests per level` : `+${Math.round(a.bonus * 100)}% guest spending per level`;
      if (l === 0) h += card(a.icon, a.name, a.desc + '. ' + eff, btn('am:' + i, 'Open', amenCost(a, 0), { cls: 'purple' }));
      else if (l >= AMEN_MAX) h += card(a.icon, a.name + lvTag(l), eff + '<br>Maxed out', '<button class="btn" disabled>MAX</button>');
      else h += card(a.icon, a.name + lvTag(l), eff + `. Now +${Math.round(a.bonus * l * 100)}%`, btn('am:' + i, 'Upgrade', amenCost(a, l)));
    });
  } else if (panel === 'build') {
    title = 'Build floor ' + (S.floors + 1);
    const f = S.floors;
    h += card('🏗', tierName(f) + ' floor', `Comes with one room that pays ${money(roomPay(f, 1) * spendMult())} per guest, and 3 more rooms to buy.`, btn('build', 'Build', floorCost(f)));
    h += `<div class="note">${H.name} can grow to ${H.floors} floors. Every floor up has pricier rooms.</div>`;
  } else if (panel === 'goals') {
    title = 'Goals';
    h += `<div class="note">${H.name} has its own goals. Finish them for gems and a cash bonus.</div>`;
    let shown = 0;
    const goals = goalList();
    for (let i = 0; i < goals.length && shown < 6; i++) {
      if (S.goals.includes(i)) continue;
      const g = goals[i], done = g[1]();
      h += card(done ? '✅' : '🎯', g[0], `Reward: ${g[2]} ◆ + ${money(goalCash())}`, done ? btn('goal:' + i, 'Claim', null, { cls: 'gem' }) : '', done ? 'done' : '');
      shown++;
    }
    if (!shown) h += card('🏆', 'All goals done here!', 'Open or visit another hotel in the Hotels tab.', '');
  } else if (panel === 'shop') {
    title = 'Gem shop';
    const now = Date.now(), giftReady = now >= G.gift;
    h += card('🎁', 'Free gift', giftReady ? '2 gems and 10 minutes of income. Comes back every 4 hours.' : 'Next gift in ' + dur((G.gift - now) / 1000), giftReady ? btn('gift', 'Open', null, { cls: 'gem' }) : '<button class="btn" disabled>Wait</button>');
    h += card('💰', 'Cash crate', `Get ${money(crateCash())} now (30 minutes of income here)`, btn('crate', '10 ◆', null, { cls: 'gem', disabled: G.gems < 10 }));
    const bellCost = 30 * Math.pow(2, G.bells);
    h += card('🔔', 'Golden bell', `Permanent x1.5 income in every hotel. Owned: ${G.bells}/5`, G.bells < 5 ? btn('bell', bellCost + ' ◆', null, { cls: 'gem', disabled: G.gems < bellCost }) : '<button class="btn" disabled>MAX</button>');
    const nmCost = 20 * (G.nightMgr + 1);
    h += card('🌙', 'Night manager', `Hotels keep earning while you're away or visiting another hotel, for up to ${2 + 2 * G.nightMgr} hours (+2 h each). Owned: ${G.nightMgr}/3`, G.nightMgr < 3 ? btn('night', nmCost + ' ◆', null, { cls: 'gem', disabled: G.gems < nmCost }) : '<button class="btn" disabled>MAX</button>');
    h += '<div class="note">Gems come from goals, free gifts, VIP visitors (tap them when they stop outside, or land on the roof) and the northern lights.</div>';
  } else if (panel === 'hotels') {
    title = 'Your hotel chain';
    h += `<div class="note">Every hotel you own stays open. Tap <b>Visit</b> to switch: the hotel collects what it earned while you were elsewhere. Each hotel keeps its own cash. Every hotel you own adds +25% income everywhere (now x${chainBonus().toFixed(2)}).</div>`;
    const now = Date.now(), newest = G.hotels.length - 1;
    HOTELS.forEach((ho, i) => {
      const s = G.hotels[i];
      let b = '', sub, icon = '🔒', cls = '';
      if (s) {
        icon = i === G.cur ? '🏨' : '🏢';
        const st = stars(s);
        if (i === G.cur) { b = '<button class="btn purple" disabled>Here</button>'; sub = `${ho.city} · ${st}★ · ${s.floors}/${ho.floors} floors · ${money(rateNow() * 60)}/min`; }
        else {
          const { amt } = awayEarnings(s, now);
          b = btn('visit:' + i, 'Visit', null, { cls: 'purple', sub: amt > 0 ? '+' + money(amt) : '' });
          sub = `${ho.city} · ${st}★ · ${s.floors}/${ho.floors} floors · ${money(s.rate * 60)}/min`;
        }
      } else if (i === newest + 1) {
        const ready = G.cur === newest && stars() >= 5;
        sub = `${ho.city} · ${ho.floors} floors · ${G.cur !== newest ? `get ${HOTELS[newest].name} to 5★ and open it from there` : stars() < 5 ? `needs 5★ at ${HOTELS[newest].name}` : 'ready to open!'}`;
        b = G.cur === newest ? btn('move', 'Open', nextHotelCost(), { disabled: !ready, cls: 'purple' }) : '';
      } else { sub = `${ho.city} · ${ho.floors} floors`; cls = 'locked'; }
      h += card(icon, ho.name, sub + `<br><i>${ho.twist}</i>`, b, cls);
    });
    h += '<h3>How to get stars</h3>';
    const own = ownedRooms(), opened = S.am.filter(x => x > 0).length, all = H.floors * 4;
    let lv = 0; for (let f = 0; f < S.floors; f++) for (const r of S.rooms[f]) if (r.o) lv += r.l;
    const ck = b => b ? '✅' : '⬜';
    h += `<div class="note">${ck(own >= 4)} ★2: own 4 rooms (${own})<br>${ck(own >= 10 && opened >= 1)} ★3: own 10 rooms and open 1 amenity<br>${ck(S.floors >= H.floors && opened >= 3)} ★4: build all ${H.floors} floors and open 3 amenities<br>${ck(own >= all && lv >= all * 40 && opened >= 5)} ★5: own all ${all} rooms, average room level 40 (${Math.floor(lv / Math.max(1, own))}), open all 5 amenities</div>`;
  } else if (panel === 'settings') {
    title = 'More';
    h += `<div class="stat-grid"><div class="stat"><small>Guests served here</small><b>${fmt(S.hg)}</b></div><div class="stat"><small>Total earned</small><b>${money(G.totalEarned)}</b></div>
      <div class="stat"><small>Income bonus</small><b>x${(Math.pow(1.5, G.bells) * chainBonus()).toFixed(2)}</b></div><div class="stat"><small>Guests turned away</small><b>${fmt(missed)}</b></div></div>`;
    h += `<div class="note"><b>${H.name}:</b> ${H.twist}</div>`;
    h += `<div class="row2">${btn('sound', G.sound ? '🔊 Sound on' : '🔇 Sound off', null, { cls: 'purple' })}${btn('help', '❓ How to play', null, { cls: 'purple' })}</div>`;
    h += '<h3>Save code</h3><div class="note">Copy this code to back up your hotels, or paste a code and tap Load.</div>';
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
  const rms = own * 60 / (STAY() + 4 + liftPerFloor() * S.floors);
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
      if (!G.tutorial) G.tutorial = 1;
    } else sfxNo();
  } else if (act === 'recUp') lvlUp('recL', REC_MAX, recUpCost);
  else if (act === 'hkUp') { lvlUp('hkL', HKL_MAX, hkUpCost); for (const e of ents) if (e.kind === 'hk') e.speed = hkSpeed(); }
  else if (act === 'liftUp') lvlUp('lift', LIFT_MAX, liftUpCost);
  else if (act === 'mktUp') lvlUp('mkt', MKT_MAX, mktUpCost);
  else if (act === 'recHire') { if (S.rec < 3 && spend(recHireCost(S.rec))) { S.rec++; sfxBuy(); toast('New receptionist hired'); } }
  else if (act === 'hkHire') { if (S.hk < HK_MAX && spend(hkHireCost(S.hk))) { addHousekeeper(S.hk); S.hk++; sfxBuy(); toast('New housekeeper hired'); } }
  else if (act === 'butler') { if (S.butler < BUTLER_MAX && spend(butlerCost(S.butler))) { S.butler++; sfxBuy(); toast('A butler joined the staff'); } }
  else if (act.startsWith('am:')) {
    const i = +act.slice(3), a = hot().amen[i], l = S.am[i];
    if (l < AMEN_MAX && spend(amenCost(a, l))) { S.am[i]++; sfxBuy(); if (l === 0) toast(a.name + ' is open!'); }
  } else if (act === 'build') buildFloor();
  else if (act.startsWith('goal:')) {
    const i = +act.slice(5), g = goalList()[i];
    if (!S.goals.includes(i) && g[1]()) { S.goals.push(i); G.gems += g[2]; earn(goalCash()); sfxBuy(); toast('Goal done! +' + g[2] + ' ◆'); }
  } else if (act.startsWith('visit:')) { visitHotel(+act.slice(6)); return; }
  else if (act === 'gift') {
    if (Date.now() >= G.gift) { G.gems += 2; earn(Math.max(200 * HM(), rateNow() * 600)); G.gift = Date.now() + 4 * 3600e3; sfxBuy(); toast('Gift opened: +2 ◆'); }
  } else if (act === 'crate') { if (G.gems >= 10) { G.gems -= 10; const c = crateCash(); earn(c); sfxBuy(); toast('+' + money(c)); } }
  else if (act === 'bell') { const c = 30 * Math.pow(2, G.bells); if (G.bells < 5 && G.gems >= c) { G.gems -= c; G.bells++; sfxBuy(); toast('Golden bell: income x1.5 forever'); } }
  else if (act === 'night') { const c = 20 * (G.nightMgr + 1); if (G.nightMgr < 3 && G.gems >= c) { G.gems -= c; G.nightMgr++; sfxBuy(); toast('Night manager hired'); } }
  else if (act === 'move') confirmMove();
  else if (act === 'sound') { G.sound = G.sound ? 0 : 1; }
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

function exportCode() { saveNow(); return 'LL1:' + btoa(unescape(encodeURIComponent(JSON.stringify(G)))); }
function importCode(code) {
  try {
    code = (code || '').trim();
    if (!code.startsWith('LL1:')) throw 0;
    const g = migrate(JSON.parse(decodeURIComponent(escape(atob(code.slice(4))))));
    if (!g) throw 0;
    G = g; S = G.hotels[G.cur]; S.last = Date.now();
    initRuntime(); saveNow(); closeSheet(); applyTheme(); toast('Save loaded');
  } catch (e) { toast('That code did not work'); sfxNo(); }
}

// ---------------------------------------------------------------- goals (each hotel has its own)
function goalList() {
  const am = hot().amen, F = hot().floors;
  return [
    ['Buy a second room', () => ownedRooms() >= 2, 3],
    ['Upgrade a room to level 5', () => maxRoomLvl() >= 5, 3],
    ['Raise Marketing to level 3', () => S.mkt >= 3, 3],
    ['Hire a second housekeeper', () => S.hk >= 2, 4],
    ['Build floor 2', () => S.floors >= 2, 4],
    ['Open the ' + am[0].name, () => S.am[0] >= 1, 5],
    ['Check in 40 guests', () => S.hg >= 40, 4],
    ['Raise Reception skill to level 5', () => S.recL >= 5, 4],
    ['Own 6 rooms', () => ownedRooms() >= 6, 5],
    ['Upgrade a room to level 10', () => maxRoomLvl() >= 10, 5],
    ['Open the ' + am[1].name, () => S.am[1] >= 1, 5],
    ['Build floor 3', () => S.floors >= 3, 5],
    ['Reach 3 stars', () => stars() >= 3, 6],
    ['Hire a second receptionist', () => S.rec >= 2, 6],
    ['Raise the Elevator to level 8', () => S.lift >= 8, 5],
    ['Open the ' + am[2].name, () => S.am[2] >= 1, 6],
    ['Check in 250 guests', () => S.hg >= 250, 6],
    ['Build floor 4', () => S.floors >= 4, 6],
    ['Upgrade a room to level 25', () => maxRoomLvl() >= 25, 8],
    ['Hire 4 housekeepers', () => S.hk >= 4, 6],
    ['Reach 4 stars', () => stars() >= 4, 8],
    ['Open the ' + am[3].name, () => S.am[3] >= 1, 8],
    ['Hire a third receptionist', () => S.rec >= 3, 6],
    [`Build all ${F} floors`, () => S.floors >= F, 8],
    ['Upgrade a room to level 50', () => maxRoomLvl() >= 50, 10],
    ['Open the ' + am[4].name, () => S.am[4] >= 1, 10],
    ['Check in 1,000 guests', () => S.hg >= 1000, 8],
    ['Reach 5 stars', () => stars() >= 5, 15],
    hot().feature === 'service' ? ['Hire a butler', () => S.butler >= 1, 6] : ['Check in 2,000 guests', () => S.hg >= 2000, 8],
  ];
}

// ---------------------------------------------------------------- modals
const modalWrap = $('modalWrap'), modal = $('modal');
function showModal(html, onBtn) {
  modal.innerHTML = html;
  modalWrap.classList.add('show');
  modal.onclick = e => { const b = e.target.closest('[data-m]'); if (!b || b.disabled) return; const k = b.dataset.m; modalWrap.classList.remove('show'); if (onBtn) onBtn(k); };
}
function confirmMove() {
  const i = G.hotels.length, n = HOTELS[i];
  if (!n) return;
  showModal(`<h2>Open ${n.name}?</h2><p>A new hotel in ${n.city}, with up to ${n.floors} floors. ${hot().name} stays yours: visit it any time from the Hotels tab.</p><p style="font-size:13px"><i>${n.twist}</i></p><p>Costs <b>${money(nextHotelCost())}</b> from ${hot().name}'s cash.</p>
    <button class="btn purple wide" data-m="go">Open it!</button><button class="btn red wide" data-m="no">Not yet</button>`, k => {
    if (k !== 'go') return;
    if (stars() < 5 || !spend(nextHotelCost())) { toast('Not enough cash'); return; }
    saveNow();
    G.hotels.push(freshHotel(i));
    G.cur = i; S = G.hotels[i];
    initRuntime(); camY = -70; closeSheet(); applyTheme(); saveNow();
    showModal(`<h2>Welcome to ${n.name}!</h2><p>${n.city} is a bigger market: rooms pay far more, and this hotel can grow to ${n.floors} floors.</p><p><i>${n.twist}</i></p><button class="btn wide" data-m="ok">Let's go</button>`);
    sfxBuy();
  });
}
function confirmReset() {
  showModal('<h2>Reset everything?</h2><p>This deletes your whole hotel chain, gems and bells. It cannot be undone.</p><button class="btn red wide" data-m="go">Reset</button><button class="btn wide" data-m="no">Keep playing</button>', k => {
    if (k !== 'go') return;
    G = freshGame(); S = G.hotels[0]; initRuntime(); camY = -70; closeSheet(); applyTheme(); saveNow(); showHelp();
  });
}
function showHelp() {
  showModal(`<h2>🏨 Lucky Lodge</h2><p style="text-align:left">Guests arrive, check in at <b>Reception</b>, ride the <b>elevator</b> to their room and pay when they leave. A <b>housekeeper</b> then cleans the room before the next guest can use it.</p>
    <p style="text-align:left">Tap anything to upgrade it: rooms, the desk, the staff door, the elevator or the entrance. Green ▲ arrows show what you can afford. Build floors, open amenities, and reach 5 stars to open your next hotel. Each of the six hotels looks different and has its own twist, and you can visit any hotel you own.</p>
    <p style="text-align:left"><b>Here:</b> ${hot().twist}</p><button class="btn wide" data-m="ok">Open the doors!</button>`);
}
function offlineCheck(prevLast) {
  const { away, cap, amt } = awayEarnings({ last: prevLast, rate: S.rate }, Date.now());
  if (away < 60 || amt <= 0) return;
  showModal(`<h2>Welcome back!</h2><p>You were away for ${dur(away)}. The staff at ${hot().name} kept it running${away > cap ? ` (for up to ${dur(cap)})` : ''}. Your other hotels collect theirs when you visit them.</p><div class="big">${money(amt)}</div>
    <button class="btn wide" data-m="one">Collect</button><button class="btn gem wide" data-m="two" ${G.gems < 5 ? 'disabled' : ''}>Collect x2 (5 ◆)</button>`, k => {
    if (k === 'two' && G.gems >= 5) { G.gems -= 5; earn(amt * 2); } else earn(amt);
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
function applyTheme() {
  const H = hot();
  $('hud').style.background = `linear-gradient(${H.id === 'snow' ? '#1d4448' : H.trim}, #2a1f3d)`;
}
let hudT = 0;
function updateHud(force) {
  $('cash').textContent = money(S.cash).slice(1);
  if (!force && hudT > 0) return;
  hudT = 0.25;
  $('rate').textContent = money(rateNow() * 60) + '/min';
  $('gems').textContent = G.gems;
  $('hotelName').textContent = hot().name;
  const st = stars();
  $('stars').textContent = '★'.repeat(st) + '☆'.repeat(5 - st);
  const b = $('boostBtn');
  if (boosting()) { b.classList.add('on'); $('boostTime').textContent = dur((G.boostEnd - Date.now()) / 1000); }
  else { b.classList.remove('on'); $('boostTime').textContent = ''; }
  $('goalDot').classList.toggle('show', goalList().some((g, i) => !S.goals.includes(i) && g[1]()));
}
$('boostBtn').onclick = () => {
  const now = Date.now();
  const left = Math.max(0, G.boostEnd - now);
  if (left > 56 * 60e3) { toast('Boost is full (60 min max)'); return; }
  G.boostEnd = now + Math.min(60 * 60e3, left + 4 * 60e3);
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
G = saved || freshGame();
S = G.hotels[G.cur];
const prevLast = S.last || Date.now();
initRuntime();
resize();
camY = -70;
applyTheme();
if (!saved) showHelp(); else offlineCheck(prevLast);
updateHud(true);
// hooks for automated tests
window.__LL = { get S() { return S; }, get G() { return G; }, update, initRuntime, fmt, stars, rateNow, visitHotel, ev: () => ev,
  setHotel(i) { while (G.hotels.length <= i) G.hotels.push(freshHotel(G.hotels.length)); G.cur = i; S = G.hotels[i]; initRuntime(); applyTheme(); },
  candidates() {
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
    if (hot().feature === 'service' && S.butler < BUTLER_MAX) c.push({ cost: butlerCost(S.butler), go: () => doAct('butler') });
    hot().amen.forEach((a, i) => { if (S.am[i] < AMEN_MAX) c.push({ cost: amenCost(a, S.am[i]), go: () => doAct('am:' + i) }); });
    if (stars() >= 5 && G.cur === G.hotels.length - 1 && G.hotels.length < HOTELS.length) c.push({ cost: nextHotelCost(), go: () => { confirmMove(); modal.querySelector('[data-m="go"]').click(); modalWrap.classList.remove('show'); }, move: true });
    return c;
  } };
requestAnimationFrame(frame);
})();
