'use strict';
// The Trials: six rooms where waves of ordinary creatures pour in while the hero climbs and leaps to light braziers.
// A round ends when every creature is beaten and every marked brazier is lit.
const TRIAL = {
  t1: { name: 'The Ash Run', text: 'Leap between islands over a field of thorns.', gift: 'Sigil: Springheel', give() { giveSigil('spring'); },
    rounds: [{ cap: 4, foes: { mite: 3, gnat: 4 }, torches: [3, 4] }, { cap: 5, foes: { gnat: 6, hopper: 3 }, torches: [0, 1, 2] }, { cap: 5, foes: { gnat: 7, hopper: 3, mite: 3 }, torches: [0, 2, 4], gone: [[18, 11, 8, 3]] }, { cap: 6, foes: { gnat: 9, hopper: 4 }, torches: [0, 1, 2, 3, 4] }] },
  t2: { name: 'The Spore Rush', need: 'dash', text: 'Bounce caps above burning water.', gift: 'A bigger lantern: 45 more flame', give() { S.flameMax += 45; },
    rounds: [{ cap: 5, foes: { jelly: 5, gnat: 3 }, torches: [0, 3] }, { cap: 5, foes: { jelly: 4, mantis: 2, snapper: 2, gnat: 3 }, torches: [1, 2, 5] }, { cap: 6, foes: { jelly: 6, gnat: 6, snapper: 3 }, torches: [0, 1, 4], gone: [[19, 10, 3, 1], [26, 10, 3, 1]] }, { cap: 7, foes: { mantis: 4, jelly: 6, gnat: 6 }, torches: [0, 1, 2, 3, 4] }] },
  t3: { name: 'The Grinder', need: 'wall', text: 'Climb past steam and saws in the old works.', gift: 'One more heart', give() { S.hearts++; },
    rounds: [{ cap: 5, foes: { drone: 4, rivet: 3 }, torches: [3, 4] }, { cap: 6, foes: { drone: 5, bomber: 2, gnat: 4 }, torches: [0, 1] }, { cap: 6, foes: { drone: 6, rivet: 3, bomber: 3 }, torches: [2, 3, 4] }, { cap: 7, foes: { drone: 8, bomber: 3, gnat: 6 }, torches: [0, 1, 2, 3, 4] }] },
  t4: { name: 'The White Squall', need: 'wings', text: 'Ice underfoot, falling icicles and a wind that pushes back.', gift: 'Sigil: Reaper\'s Due', give() { giveSigil('reaper'); },
    rounds: [{ cap: 5, foes: { wisp: 3, guard: 2, gnat: 4 }, torches: [3, 4] }, { cap: 5, foes: { wisp: 5, guard: 3 }, torches: [0, 2] }, { cap: 6, foes: { wisp: 5, gnat: 8 }, torches: [0, 1, 3], gone: [[20, 11, 6, 3]] }, { cap: 7, foes: { wisp: 6, guard: 4, gnat: 6 }, torches: [0, 1, 2, 3, 4] }] },
  t5: { name: 'The Burning Count', need: 'blaze', text: 'Steps that come and go, and light that burns.', gift: 'One more heart', give() { S.hearts++; },
    rounds: [{ cap: 5, foes: { acolyte: 3, gnat: 6 }, torches: [3, 4] }, { cap: 5, foes: { sentinel: 2, acolyte: 3, wisp: 3 }, torches: [0, 1] }, { cap: 6, foes: { drone: 6, acolyte: 4, gnat: 6 }, torches: [1, 2, 3, 4], gone: [[19, 13, 6, 3]] }, { cap: 7, foes: { sentinel: 3, acolyte: 4, wisp: 5, gnat: 5 }, torches: [0, 1, 2, 3, 4] }] },
  t6: { name: 'The Thousand Wings', need: 'step', text: 'Hanging lights, no floor, and everything with wings.', gift: 'The Crown of Embers and 600 glims', give() { setFlag('crown'); S.glims += 600; },
    rounds: [{ cap: 6, foes: { gloom: 7, toll: 2 }, torches: [0, 1] }, { cap: 6, foes: { chorister: 5, gloom: 6 }, torches: [2, 3] }, { cap: 7, foes: { gloom: 7, lurker: 2, wisp: 5 }, torches: [0, 3, 4] }, { cap: 7, foes: { chorister: 5, gloom: 8, toll: 3 }, torches: [0, 1, 2], gone: [[21, 16, 6, 4]] }, { cap: 9, foes: { sentinel: 2, gloom: 10, chorister: 4, wisp: 4 }, torches: [0, 1, 2, 3, 4] }] },
};
const NEEDS = { dash: 'Cinder Dash', wall: 'Mantis Grip', wings: 'Ember Wings', blaze: 'Blazing Dash', step: 'Lightstep' };
Object.assign(SIGILS, { spring: { name: 'Springheel', text: 'Downward hits do half as much damage again and bounce you higher.' }, reaper: { name: "Reaper's Due", text: 'Every 8th creature you beat gives back a heart.' } });
function giveSigil(id) { S.sig.push(id); if (S.eq.length < S.slots) S.eq.push(id); }

// ---- Rooms ------------------------------------------------------------
// air and ground list the places creatures may appear; braziers are numbered in the order they are placed.
const trialRoom = (id, i, reg, w, h, f) => { room(id, reg, TRIAL[id].name, w, h, [3 + i % 3 * 20, i < 3 ? 1 : 10, 16, 5], b => { f(b); b.trial = id; }); ROOMS[id].part = 3; };
const torches = (b, ...a) => { for (let i = 0; i < a.length; i += 2) b.t('torch', a[i], a[i + 1], { id: 'torch' + i / 2 }); };
trialRoom('t1', 0, 'grove', 44, 16, b => { b.floor(12).c(7, 12, 30, 3).k(7, 14, 30)
  .s(10, 12, 5, 2).s(18, 11, 8, 3).s(29, 12, 5, 2).p(13, 9, 4).p(20, 8, 4).p(27, 9, 4).p(34, 8, 4).p(5, 6, 3).p(20, 5, 4).p(36, 5, 3).mv([10, 6], [16, 6], 3, 5).mv([25, 6], [31, 6], 3, 5);
  torches(b, 6, 6, 21, 5, 37, 5, 11, 12, 32, 12); b.ground = [[13, 12], [21, 11], [24, 11], [31, 12], [40, 12]]; b.air = [[9, 4], [17, 4], [27, 4], [33, 4], [22, 7], [39, 8], [4, 8]]; });
trialRoom('t2', 1, 'gardens', 46, 18, b => { b.floor(14).c(7, 14, 32, 3).water(7, 15, 32, 2)
  .s(11, 13, 5, 4).s(21, 14, 4, 3).s(30, 13, 5, 4).boing(13, 13).boing(22, 14).boing(32, 13).p(7, 7, 5).p(16, 6, 5).p(25, 6, 5).p(34, 7, 5).p(19, 10, 3).p(26, 10, 3);
  torches(b, 9, 7, 18, 6, 27, 6, 36, 7, 42, 14, 20, 10); b.ground = [[8, 7], [17, 6], [26, 6], [35, 7], [41, 14]]; b.air = [[12, 5], [23, 4], [32, 4], [40, 9], [28, 11], [17, 11], [5, 9]]; });
trialRoom('t3', 2, 'brass', 40, 26, b => { b.floor(22).c(8, 22, 24, 3).k(8, 24, 24)
  .s(11, 21, 5, 2).s(24, 21, 5, 2).s(13, 11, 2, 7).s(25, 11, 2, 7).mv([18, 20], [18, 12], 4, 5).p(17, 8, 6).p(9, 10, 3).p(4, 8, 4).p(28, 10, 3).p(32, 8, 4).p(4, 14, 4).p(32, 14, 4).p(8, 17, 3).p(29, 17, 3)
  .t('jet', 11, 21, { ph: 0 }).t('jet', 28, 21, { ph: 1.3 }).t('saw', 17, 8, { bx: 22, per: 4 });
  torches(b, 5, 8, 34, 8, 20, 8, 5, 14, 34, 14); b.ground = [[13, 21], [26, 21], [35, 22], [6, 14], [33, 14], [7, 8], [32, 8]]; b.air = [[10, 5], [20, 4], [30, 5], [10, 13], [30, 13], [20, 16], [36, 18]]; });
trialRoom('t4', 3, 'frost', 46, 16, b => { b.floor(12).c(7, 12, 32, 3).k(7, 14, 32)
  .s(12, 12, 3, 2).s(20, 11, 6, 3).s(31, 12, 3, 2).p(16, 8, 3).p(27, 8, 3).p(20, 5, 6).p(8, 5, 3).p(35, 5, 3).p(8, 9, 2).p(36, 9, 2).wind(7, 1, 32, 12, -300, 0, 1).t('icicle', 10, 1).t('icicle', 18, 1).t('icicle', 28, 1).t('icicle', 35, 1);
  torches(b, 9, 5, 23, 5, 36, 5, 17, 8, 32, 12); b.ground = [[13, 12], [22, 11], [32, 12], [41, 12], [22, 5]]; b.air = [[12, 4], [17, 4], [30, 4], [40, 6], [23, 8], [5, 6]]; });
trialRoom('t5', 4, 'lamp', 44, 18, b => { b.floor(14).c(7, 14, 30, 3).k(7, 16, 30)
  .s(19, 13, 6, 3).beat(9, 13, 3, 0).beat(14, 12, 3, 0.5).beat(27, 12, 3, 0).beat(32, 13, 3, 0.5).p(10, 9, 4).p(30, 9, 4).p(15, 6, 3).p(20, 6, 4).p(26, 6, 3).p(3, 8, 3).p(38, 8, 3).t('ray', 23, 13, { ph: 0 }).t('ray', 13, 9, { ph: 0.9 }).t('ray', 30, 9, { ph: 1.8 });
  torches(b, 4, 8, 39, 8, 21, 6, 11, 9, 32, 9); b.ground = [[21, 13], [40, 14], [4, 14], [22, 6]]; b.air = [[7, 5], [17, 9], [27, 9], [36, 5], [22, 10], [12, 4], [31, 4]]; });
trialRoom('t6', 5, 'root', 48, 22, b => { b.floor(18).c(6, 18, 36, 3).k(6, 20, 36)
  .s(21, 16, 6, 4).ring(9, 15, 14, 13, 18, 8, 29, 8, 33, 13, 38, 15).beat(11, 11, 3, 0).beat(34, 11, 3, 0.5).p(4, 9, 4).p(40, 9, 4).p(21, 11, 6).p(21, 5, 6);
  torches(b, 5, 9, 42, 9, 24, 5, 24, 11, 44, 18); b.ground = [[22, 16], [25, 16], [44, 18], [3, 18], [23, 11]]; b.air = [[9, 6], [15, 5], [32, 5], [39, 6], [16, 16], [31, 16], [24, 8]]; });

// ---- Running a trial --------------------------------------------------
const fmtTime = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function newTrial(r) { G.notes = []; const d = TRIAL[r.trial]; note(d.name, true); G.notes[0].sub = 'Beat every creature. Light every marked brazier.'; return { id: r.trial, d, n: -1, st: 'rest', t: 2.6, time: 0, queue: [], gates: [], gap: 0, kills: 0, diff: S.diff }; }
function startTrial(id) { Menu.closeAll(); if (G.trans) return; G.trans = { t: 0, f: () => { G.hero = null; const r = ROOMS[id](); loadRoom(id, null, { x: 4 * T, y: r.fy * T }); G.hero.flame = Math.min(S.flameMax, 45); } }; }
function leaveTrial() { Menu.closeAll(); if (G.trans) return; G.trans = { t: 0, f: () => { G.hero = null; loadRoom('wick', null, { x: 6 * T, y: 18 * T }); saveGame(); } }; }
const trialTorches = on => World.room.things.filter(t => t.k === 'torch' && t.want && (!on || !t.lit));
const trialLeft = () => G.trial.queue.length + G.trial.gates.length + G.foes.length;
function nextRound(q) {
  const R = q.d.rounds[++q.n]; q.st = 'fight'; q.gap = 0.2; q.queue = [];
  const pool = Object.assign({}, R.foes); // shuffled, so each round mixes its creatures
  while (true) { const k = Object.keys(pool).filter(k => pool[k] > 0); if (!k.length) break; const t = pick(k); pool[t]--; q.queue.push(t); }
  World.room.things.filter(t => t.k === 'torch').forEach((t, i) => { t.want = R.torches.includes(i); t.lit = false; });
  Snd.play('roar'); if (q.n === 0) Snd.music('boss'); note(`Round ${q.n + 1} of ${q.d.rounds.length}`, true); G.notes[G.notes.length - 1].life = 1.8;
}
function crumble(q) { // part of the course falls away before a round
  const R = q.d.rounds[q.n + 1]; if (!R || !R.gone) return; const r = World.room, h = G.hero;
  for (const [x, y, w, hh] of R.gone) { r.fill(x, y, w, hh, 0); for (let i = 0; i < 24; i++) part((x + rnd(w)) * T, (y + rnd(hh)) * T, { vx: rnd(-90, 90), vy: rnd(-120, 30), g: 600, c: REG[r.reg].rim, r: rnd(2, 6), life: rnd(0.5, 1) }); }
  h.safe = { x: 4 * T - 9, y: r.fy * T - 30 }; h.safeT = 0; strips = paintTerrain(r, Math.min(SC, 2)); shake(12); Snd.play('boom');
}
function spawnGate(q, h) {
  const type = q.queue[0], d = FOES[type], r = World.room;
  const spots = (d.fly ? r.air : r.ground).map(([x, y]) => ({ x: x * T + 16, y: y * T })).filter(s => (d.fly || World.at(Math.floor(s.x / T), s.y / T) === 1 || World.at(Math.floor(s.x / T), s.y / T) === 2)
    && Math.hypot(s.x - h.cx, s.y - h.cy) > 130 && !q.gates.some(g => g.x === s.x && g.y === s.y) && !(d.still && G.foes.some(e => e.d.still && Math.abs(e.cx - s.x) < 40 && Math.abs(e.y + e.h - s.y) < 40)));
  if (!spots.length) return false;
  const s = pick(spots); q.queue.shift(); q.gates.push({ type, x: s.x, y: s.y, h: d.fly ? 0 : d.h / 2, t: 0 }); return true;
}
function stepTrial(dt, h) {
  const q = G.trial; if (h.dead || q.st === 'over') return;
  if (DIFF_ORDER.indexOf(S.diff) > DIFF_ORDER.indexOf(q.diff)) q.diff = S.diff; // a time counts for the easiest setting used
  if (q.st === 'rest') { q.t -= dt; if (q.crack && q.t < 0.9) { q.crack = false; crumble(q); } if (q.t <= 0) nextRound(q); return; }
  q.time += dt; q.gap -= dt;
  const cap = q.d.rounds[q.n].cap + ({ xhard: 2, easy: -1, highkey: -1 }[S.diff] || 0);
  if (q.gap <= 0 && q.queue.length && G.foes.length + q.gates.length < cap) q.gap = spawnGate(q, h) ? 0.45 : 0.2;
  for (const g of q.gates) { g.t += dt; if (g.t > 0.8) { const f = new Foe(g.type, g.x, g.y); f.awake = true; G.foes.push(f); burst(g.x, g.y - g.h, 12, [f.d.c, '#fff'], 170); } }
  q.gates = q.gates.filter(g => g.t <= 0.8);
  for (const t of trialTorches(true)) { const b = { x: t.x - 18, y: t.y - 46, w: 36, h: 46 }; if (overlap(b, h) || (h.atkT > 0.03 && overlap(b, h.slashBox()))) { t.lit = true; Snd.play('lamp'); ring(t.x, t.y - 34, 80, '#ffb45a', 0.5); burst(t.x, t.y - 34, 22, ['#ffb45a', '#fff0b0'], 190); h.flame = Math.min(S.flameMax, h.flame + 12); } }
  if (trialLeft() || trialTorches(true).length) return;
  if (q.n < q.d.rounds.length - 1) {
    q.st = 'rest'; q.t = 2.4; G.shots = []; Snd.play('get'); dropHeart(h.cx - 14, h.y - 20); dropHeart(h.cx + 14, h.y - 20);
    q.crack = !!q.d.rounds[q.n + 1].gone; note(q.crack ? 'Round clear. The ground is giving way!' : 'Round clear.');
  } else winTrial(q);
}
function winTrial(q) {
  q.st = 'over'; G.shots = []; G.zones = []; G.slow = 1; G.flash = 0.5; G.hero.inv = 9; Snd.play('boom'); Snd.music(World.room.reg); shake(12); for (let i = 0; i < 3; i++) ring(G.hero.cx, G.hero.cy, 90 + i * 70, '#ffb45a', 0.5 + i * 0.2);
  const first = !flag('trial.' + q.id), old = S.trials[q.id], best = !old || q.time < old.time; if (best) S.trials[q.id] = { time: q.time, diff: q.diff };
  if (first) { setFlag('trial.' + q.id); q.d.give(); } else S.glims += 60; saveGame();
  G.after = { t: 1.3, f: () => { Snd.play('get'); Menu.open({ title: 'Trial complete', sub: q.d.name, back: false, items: () => [{ p: `Time ${fmtTime(q.time)} on ${DIFFS[q.diff].name}.` + (old ? best ? ' A new best!' : ` Your best is ${fmtTime(old.time)}.` : '') }, { p: first ? `Reward: ${q.d.gift}.` : 'Reward: 60 glims.' }, { t: 'Back to Wickhaven', f: leaveTrial }, { t: 'Run it again', f: () => startTrial(q.id) }] }); } };
}
function failTrial() {
  const q = G.trial; if (G.trans) return; q.st = 'over'; // steps stop while the menu is up, so this opens it once
  Menu.open({ title: 'The trial is lost', sub: `${q.d.name}, round ${Math.max(1, q.n + 1)} of ${q.d.rounds.length}. You keep all your glims.`, back: false, items: () => [{ t: 'Try again', f: () => startTrial(q.id) }, { t: 'Difficulty', s: D().name, dot: D().color, f: () => Menu.open(M.diff()) }, { t: 'Back to Wickhaven', f: leaveTrial }] });
}
const trialMenu = () => ({ title: 'The Trials', sub: 'Many creatures, very little floor. Falling here costs you nothing.', two: true, items: () => Object.keys(TRIAL).map(id => {
  const d = TRIAL[id], open = !d.need || S.ab[d.need], b = S.trials[id];
  return { t: d.name, s: open ? (b ? `Best on ${DIFFS[b.diff].name}` : `${d.text} Reward: ${d.gift}`) : `Opens once you have ${NEEDS[d.need]}`, r: b ? fmtTime(b.time) : open ? '' : 'Locked', dot: REG[ROOMS[id].reg].glow, off: !open, f: () => startTrial(id) };
}).concat([{ t: 'Back', f: () => Menu.back() }]) });

// ---- Drawing ----------------------------------------------------------
function drawTrialArch(g, t) { g.fillStyle = '#3a2434'; g.fillRect(-34, -84, 14, 86); g.fillRect(20, -84, 14, 86); g.beginPath(); g.moveTo(-42, -82); g.quadraticCurveTo(0, -128, 42, -82); g.fill(); g.fillStyle = '#6a4a5a'; g.fillRect(-38, -4, 22, 6); g.fillRect(16, -4, 22, 6); glow(g, 0, -40, 62 + Math.sin(t * 2) * 5, '#ff8a4a', 0.75); g.fillStyle = '#ffb45a'; for (let i = 0; i < 6; i++) { const on = flag('trial.t' + (i + 1)), a = Math.PI * (1.12 + i * 0.152), x = Math.cos(a) * 33, y = -84 + Math.sin(a) * 15; if (on) flame(g, x, y + 4, 5, t + i); else { g.fillStyle = '#1a1020'; circ(g, x, y, 2.6); } } }
function drawTorch(g, t, T0) {
  if (t.want && !t.lit) { g.globalAlpha = 0.3 + 0.12 * Math.sin(T0 * 5); g.fillStyle = '#7fdcff'; g.fillRect(-9, -210, 18, 180); g.globalAlpha = 1; glow(g, 0, -34, 60, '#7fdcff', 0.9); }
  g.strokeStyle = '#4a3040'; line(g, 5, 0, 0, 0, -20); line(g, 4, -10, 1, 0, -8, 10, 1); g.fillStyle = t.want ? '#b88a5a' : '#5a4450'; g.beginPath(); g.moveTo(-15, -32); g.quadraticCurveTo(0, -10, 15, -32); g.fill(); g.fillRect(-17, -34, 34, 4);
  if (t.lit) { glow(g, 0, -42, 60, '#ffb45a', 0.8); flame(g, 0, -32, 15, T0); } else if (t.want) flame(g, 0, -33, 6 + Math.sin(T0 * 6) * 1.5, T0, '#4a9aff', '#e8f8ff');
}
function drawGates(g) { for (const q of G.trial.gates) { const k = q.t / 0.8, y = q.y - q.h; glow(g, q.x, y, 30 + k * 26, FOES[q.type].c, 0.9); g.strokeStyle = '#fff4d8'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, y, 28 * (1 - k) + 5, G.t * 6, G.t * 6 + 4.6); g.stroke(); } }
function drawTrialHud(g) {
  const q = G.trial; if (q.n < 0) return; const x = (240 + VW - 155) / 2, all = trialTorches().length, left = trialTorches(true).length;
  txt(g, `Round ${q.n + 1} of ${q.d.rounds.length}`, x, 24, 16, '#ffe9c8', 'center', 'Title', 500); txt(g, q.st === 'fight' ? `${trialLeft()} left   ${all - left}/${all} lit   ${fmtTime(q.time)}` : fmtTime(q.time), x, 44, 14, '#ffd9a0', 'center');
  if (q.st !== 'fight') return;
  const mark = (wx, wy, c) => { const sx = wx - G.cam.x, sy = wy - G.cam.y; if (sx > 0 && sx < VW && sy > 0 && sy < VH) return; const px = clamp(sx, 22, VW - 22), py = clamp(sy, 78, VH - 30), a = Math.atan2(sy - py, sx - px); g.save(); g.translate(px, py); g.rotate(a); g.fillStyle = '#140c1acc'; circ(g, 0, 0, 12); g.fillStyle = c; poly(g, -4, -6, 8, 0, -4, 6); g.restore(); };
  for (const t of trialTorches(true)) mark(t.x, t.y - 30, '#7fdcff'); if (trialLeft() <= 4) for (const e of G.foes) mark(e.cx, e.cy, '#ff7a5a');
}
function drawCrown(g, x, y, t) { for (let i = -1; i < 2; i++) flame(g, x + i * 7, y + Math.abs(i) * 2, i ? 4.5 : 7, t + i); }
