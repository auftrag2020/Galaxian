'use strict';
// Searches every room with the real hero physics and reports which doors and items can be
// reached with a given set of abilities. Run: node tools/check-rooms.js [room...]
const fs = require('fs'), path = require('path');
const web = path.join(__dirname, '..', 'web');
const env = { addEventListener() {}, document: { createElement() { return {}; } }, navigator: {}, localStorage: { getItem() { return null; }, setItem() {} } };
// One plain function rather than a vm context: context globals are far slower to read.
const src = ['util.js', 'world.js', 'hero-physics.js', 'part2.js', 'trials.js'].map(f => { const t = fs.readFileSync(path.join(web, f), 'utf8').replace("'use strict';", ''); return f === 'part2.js' ? t.slice(t.indexOf('const F1'), t.indexOf('// ---- Story')) : f === 'trials.js' ? t.slice(0, t.indexOf('// ---- Running')).replace(/^Object.assign\(SIGILS.*$/m, '') : t; }).join('\n');
const only = process.argv.slice(2);
new Function('addEventListener', 'document', 'navigator', 'localStorage', 'only', "'use strict';" + src + `
const AB = [['none', {}], ['dash', { dash: 1 }], ['+wall', { dash: 1, wall: 1 }], ['+wings', { dash: 1, wall: 1, wings: 1 }], ['+blaze', { dash: 1, wall: 1, wings: 1, blaze: 1 }], ['+step', { dash: 1, wall: 1, wings: 1, blaze: 1, step: 1 }]];
function search(id, from, ab) {
  S.flags = {}; const r = World.load(id);
  for (const d of r.doors) if (d.k === 'crack' || ab.blaze) r.fill(d.x, d.y, d.w, d.h, 0);
  if (r.trial) for (const q of TRIAL[r.trial].rounds) for (const c of q.gone || []) r.fill(...c, 0); // the course at its emptiest
  const st = []; for (const m of r.movers) for (let i = 0; i <= 8; i++) { const q = i / 8; st.push({ x: lerp(m.ax, m.bx, q), y: lerp(m.ay, m.by, q), w: m.w, dx: 0, dy: 0 }); } r.movers = st;
  const goals = {}, items = r.things.filter(t => ['sigil', 'heart', 'vessel', 'glowling', 'lamp', 'gems', 'npc', 'echo', 'torch'].includes(t.k));
  const h0 = from ? newBody(from.side < 0 ? 40 : World.pw - 40, from.y * T) : newBody(4 * T, r.trial ? r.fy * T : 13 * T); h0.ground = true;
  let q = [h0]; const seen = new Set();
  const key = h => [h.x >> 4, h.y >> 4, Math.round(h.vx / 150), Math.round(h.vy / 150), h.ground | 0, h.airDash | 0, h.air | 0, h.wt > 0 | 0, h.lastRing | 0].join();
  const acts = []; for (const x of [-1, 0, 1]) for (const j of [0, 1, 2]) for (const d of ab.dash ? [0, 1] : [0]) if (!(j === 1 && d)) acts.push([x, j, d, 0]); acts.push([0, 1, 0, 1]);
  const want = r.exits.map(e => e.to).concat(items.map(it => it.k + ':' + (it.id || it.who || '')));
  let n = 0;
  while (q.length) { const nq = []; for (const h of q) for (const [x, j, d, dn] of acts) {
      if (j === 1 && !(h.ground || h.coy > 0 || (ab.wall && h.wt > 0) || (ab.step && r.rings.length) || (ab.wings && h.air))) continue; if (d && !(h.dcd <= 0 && (h.ground || h.airDash))) continue;
      const b = Object.assign({}, h); let dead = false;
      for (let s = 0; s < 10; s++) { heroPhysics(b, { x, down: !!dn, jp: j === 1 && s === 0, jh: j > 0, dp: d && s === 0, root: false }, 1 / 120, ab); if (World.hazard(b.x + 4, b.y + 4, 10, 22)) { dead = true; break; }
        const cx = b.x + 9; if (cx < 0 || cx > World.pw) { const ex = r.exits.find(e => (e.side < 0) === (cx < 0) && b.y + 30 <= e.y * T + 4 && b.y > (e.y - 5) * T); if (ex) goals[ex.to] = 1; dead = true; break; }
        for (const it of items) if (Math.abs(it.x - cx) < 22 && Math.abs(it.y - b.y - 30) < 26) goals[it.k + ':' + (it.id || it.who || '')] = 1; }
      if (dead) continue; const k = key(b); if (seen.has(k)) continue; seen.add(k); nq.push(b); n++;
    } q = nq; if (n > (+process.env.CAP || 150000) || want.every(w => goals[w] || (from && w === from.to))) break; }
  const miss = want.filter(w => !goals[w] && !(from && w === from.to)); miss.n = n; return miss;
}
const LV = { g1: 0, g2: 0, wick: 0, g3: 0, g4: 0, gB: 0, m1: 1, m2: 1, m3: 1, m5: 1, mB: 1, m4: 2, c1: 2, c2: 2, c3: 2, cB: 2, f1: 3, f2: 3, f3: 3, fB: 3, l1: 4, l2: 4, l3: 4, lB: 4, d1: 4, d2: 4, d3: 4, dB: 4, e1: 5, e2: 5, e3: 5, eB: 5, q1: 5, qB: 5, t1: 0, t2: 1, t3: 2, t4: 3, t5: 4, t6: 5 };
for (const id in ROOMS) { if (only.length && !only.includes(id)) continue;
  const ex = ROOMS[id]().exits;
  for (const from of (id === 'g1' || ROOMS[id]().trial ? [null] : []).concat(ex)) for (let l = +process.env.FROM || Math.max(0, LV[id] - 1); l < AB.length; l++) {
    const miss = search(id, from, AB[l][1]);
    if (l === LV[id] || miss.length) console.log(id.padEnd(5), ('from ' + (from ? from.to : 'start')).padEnd(11), AB[l][0].padEnd(7), l === LV[id] ? '*' : ' ', miss.length ? 'MISSING ' + miss.join(' ') : 'ok', miss.n);
    if (!miss.length && l >= LV[id]) break;
  } }
// every door needs a partner
for (const id in ROOMS) for (const e of ROOMS[id]().exits) if (!ROOMS[e.to] || !ROOMS[e.to]().exits.some(x => x.to === id && x.side === -e.side)) console.log('BAD LINK', id, e.to);
`)(env.addEventListener, env.document, env.navigator, env.localStorage, only);
