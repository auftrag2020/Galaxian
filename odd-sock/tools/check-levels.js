'use strict';
// Plays every level with the real rules and reports whether the exit, each checkpoint and each golden spool can be
// reached. Decisions are held for 7 frames, about as fast as a thumb (HOLD=12 is a slow one). Run: node tools/check-levels.js [level numbers]
const path = require('path'), fs = require('fs'), web = path.join(__dirname, '..', 'web');
const Sim = require(path.join(web, 'sim.js')), { LEVELS } = require(path.join(web, 'levels.js'));
const HOLD = +process.env.HOLD || 7;

// How far every open tile is from the target, ignoring gravity. It only guides the search.
function field(L, tx, ty, keys) {
  const D = new Float32Array(L.w * L.h).fill(1e6), q = [[tx, ty]]; D[ty * L.w + tx] = 0;
  const open = (x, y) => x >= 0 && y >= 0 && x < L.w && y < L.h && !'#()hH^<>'.includes(L.g[y][x]) && !(L.g[y][x] === 'D' && Sim.solid(L, { keys }, x, y));
  for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (y + b) * L.w + x + a; if (open(x + a, y + b) && D[n] > D[y * L.w + x] + 1) { D[n] = D[y * L.w + x] + 1; q.push([x + a, y + b]); } } }
  return D;
}
class Heap { constructor() { this.a = []; } push(k, v) { const a = this.a; let i = a.length; a.push([k, v]); while (i) { const p = (i - 1) >> 1; if (a[p][0] <= k) break; a[i] = a[p]; i = p; a[i] = [k, v]; } } pop() { const a = this.a, r = a[0], l = a.pop(); if (a.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= a.length) break; if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++; if (a[c][0] >= l[0]) break; a[i] = a[c]; i = c; } a[i] = l; } return r && r[1]; } }

function moves(ab) {
  const m = []; for (const d of ['', 'l', 'r']) for (const j of [0, 1]) m.push({ [d || '_']: 1, jump: j });
  if (ab.dash) for (const [l, r, u, d] of [[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0], [0, 1, 1, 0], [1, 0, 1, 0]]) m.push({ l, r, u, d, dash: 1, jump: 0 });
  if (ab.swap) for (const d of ['_', 'l', 'r']) for (const j of [0, 1]) m.push({ [d]: 1, jump: j, swap: 1 });
  return m;
}
function search(L, from, target, limit) {
  const D = field(L, target.x, target.y, from.keys), acts = moves(L.ab), H = new Heap(), seen = new Set();
  const timed = L.plats.length || L.foes.length || L.arms.length || /[hHf]/.test(L.def.map) || L.vac || L.echo;
  const h = s => { const x = Math.floor(s.x + .33), y = Math.max(0, Math.min(L.h - 1, Math.floor(s.y + .6))), d = D[y * L.w + x]; return (d > 1e5 ? 60 : d) / 7.5; };
  const key = s => [Math.round(s.x * 2.5), Math.round(s.y * 2.5), Math.round(s.vx / 4), Math.round(s.vy / 4), s.dash, s.inv | 0, s.pj | 0, L.ab.puff ? Math.round(s.puff * 3) : 0, timed ? Math.round(s.t * 2.5) : 0, L.echo ? s.moved > 0 | 0 : 0].join();
  const done = target.done; let n = 0;
  H.push(0, { s: from, p: null, a: null });
  let best = 1e9;
  for (let node; (node = H.pop()) && n < limit;) {
    for (const a of acts) {
      if ((a.dash && node.s.dash < 1) || (a.jump === 0 && node.a === a && node.s.ground && a._)) if (!timed) continue;
      if ((a.dash && node.s.pd) || (a.swap && node.s.ps)) continue;
      const s = Sim.clone(node.s); let ok = true, got = false, len = 0;
      for (let i = 0; i < HOLD && ok; i++) { Sim.step(L, s, a); len++; if (s.dead) ok = false; else if (done(s)) { got = true; break; } }
      n++;
      if (got) { const inputs = []; for (let q = { s, p: node, a, len }; q.p; q = q.p) inputs.push([q.a, q.len || HOLD]); return { s, n, inputs: inputs.reverse() }; }
      if (!ok || s.won) continue;
      const k = key(s); if (seen.has(k)) continue; seen.add(k);
      const e = h(s); best = Math.min(best, e); H.push(s.t - from.t + e * 2.2, { s, p: node, a });
    }
  }
  return { fail: true, n, best: best * 7.5 };
}
const near = p => s => Math.abs(p.x + .5 - s.x - .33) < .8 && Math.abs(p.y + .5 - s.y - .55) < 1;

// HARD=1 checks the Extra Hard vacuum. FAIR=1 plays with weaker jumps and dashes, so whatever passes leaves room for mistakes.
const vspd = process.env.HARD ? 1.06 : 1;
function check(i, limit = +process.env.LIMIT || 1500000) {
  const L = Object.assign(Sim.parse(LEVELS[i]), { weak: !!process.env.FAIR }), out = [], inputs = []; let s = Sim.spawn(L, { vspd }), bad = 0;
  if (!L.start || !L.exit || L.spools.length !== 3) return { bad: 1, out: ['needs a start, an exit and 3 spools (has ' + L.spools.length + ')'] };
  const legs = [...L.checks.map((c, j) => ({ x: c.x, y: c.y, done: q => q.check >= j, n: 'checkpoint ' + (j + 1) })), { x: L.exit.x, y: L.exit.y, done: q => q.won, n: 'exit' }];
  const spools = L.spools.map((p, j) => ({ x: p.x, y: p.y, done: near(p), n: 'spool ' + (j + 1) }));
  const keys = L.keys.map((k, j) => ({ x: k.x, y: k.y, done: q => q.keys >> j & 1, n: 'key ' + (j + 1) }));
  let time = 0;
  legs.forEach((leg, j) => {
    const lo = j ? L.checks[j - 1].x : -1, hi = leg.x;
    for (const p of spools) if (p.x > lo && p.x <= hi) {
      let a = s; for (const k of keys) if (k.x > lo && k.x < Math.min(hi, p.x + 1) && !(a.keys >> keys.indexOf(k) & 1)) { const r = search(L, a, k, limit); if (!r.fail) a = r.s; }
      const r = search(L, a, p, limit); if (r.fail) { bad++; out.push(p.n + ' at ' + p.x + ',' + p.y + ' OUT OF REACH (closest ' + r.best.toFixed(1) + ')'); }
    }
    for (const k of [...keys].sort((a, b) => a.x - b.x)) if (k.x > lo && k.x < hi && !k.done(s)) { const r = search(L, s, k, limit); if (r.fail) { bad++; out.push(k.n + ' OUT OF REACH (closest ' + r.best.toFixed(1) + ')'); } else { s = r.s; inputs.push(...r.inputs); } }
    const r = search(L, s, leg, limit);
    if (r.fail) { bad++; out.push(leg.n + ' at ' + leg.x + ' OUT OF REACH (closest ' + r.best.toFixed(1) + ' tiles, ' + r.n + ' tries)'); s = Sim.spawn(L, { check: Math.min(j, L.checks.length - 1), keys: (1 << L.keys.length) - 1 }); }
    else {
      s = r.s; time = s.t; inputs.push(...r.inputs);
      // A respawn restarts the clock, so the next leg must also work from a fresh spawn.
      if (leg.n !== 'exit') { const f = Sim.spawn(L, { check: j, keys: s.keys }), n = legs[j + 1]; let a = f; for (const k of keys) if (k.x > leg.x && k.x < n.x && !(a.keys >> keys.indexOf(k) & 1)) { const q = search(L, a, k, limit); if (!q.fail) a = q.s; } const q = search(L, a, n, limit); if (q.fail) { bad++; out.push(n.n + ' OUT OF REACH after respawning at checkpoint ' + (j + 1)); } }
    }
  });
  return { bad, out, time, inputs, L };
}
module.exports = { check, HOLD };
if (require.main === module) {
  const only = process.argv.slice(2).map(Number), list = only.length ? only : LEVELS.map((d, i) => i + 1);
  if (list.length === 1) {
    const i = list[0] - 1, d = LEVELS[i], r = check(i);
    console.log(`${r.bad ? 'BAD' : 'ok '} ${i + 1} (${d.w + 1}-${i % 5 + 1}) ${d.name}: ${r.time ? r.time.toFixed(0) + 's run' : ''}${r.out.map(o => '\n      ' + o).join('')}`);
    process.exitCode = r.bad ? 1 : 0;
  } else {
    let next = 0;
    const work = () => { if (next < list.length) require('child_process').execFile(process.execPath, [__filename, list[next++]], (e, out, err) => { process.stdout.write(out || err); if (e) process.exitCode = 1; work(); }); };
    for (let k = 0; k < require('os').cpus().length; k++) work();
  }
}
