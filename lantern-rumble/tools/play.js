'use strict';
// Plays whole matches with rivals only and no drawing: node tools/play.js [matches per arena] [arena]
// Checks that every arena is connected and that matches end, then prints how often each fighter wins.
const { Match } = require('../web/sim.js'); const N = +process.argv[2] || 40; let bad = 0; const win = {}, use = {}, t0 = Date.now();
for (const map of MAPS.filter(m => !process.argv[3] || m.id === process.argv[3])) {
  const w = map.rows[0].length, g = readMap(map); if (map.rows.some(r => r.length !== w)) { console.log('ROW LENGTH', map.id, map.rows.map(r => r.length).join()); bad++; }
  const spots = map.mode === 'last' ? g.solo : [...g.starts[0], ...g.starts[1]], want = map.mode === 'last' ? 8 : 6; if (spots.length !== want) { console.log('STARTS', map.id, spots.length); bad++; }
  const shut = (x, z) => x < 0 || z < 0 || x >= g.W || z >= g.H || '#xwb'.includes(g.t[z * g.W + x]), seen = new Set([spots[0].join()]), q = [spots[0]]; while (q.length) { const [x, z] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = [x + a, z + b]; if (!shut(...k) && !seen.has(k.join())) { seen.add(k.join()); q.push(k); } } }
  let open = 0; for (let z = 0; z < g.H; z++) for (let x = 0; x < g.W; x++) if (!shut(x, z)) { open++; if (!seen.has([x, z].join())) { console.log('CUT OFF', map.id, x, z); bad++; } }
  if (map.path) map.path.forEach((p, i) => { const n = map.path[(i + 1) % map.path.length], d = Math.max(Math.abs(n[0] - p[0]), Math.abs(n[1] - p[1])); for (let k = 0; k <= d; k++) if (shut(p[0] + (n[0] - p[0]) * k / d, p[1] + (n[1] - p[1]) * k / d)) { console.log('CART BLOCKED', map.id, p, n); bad++; } });
  let time = 0, res = [0, 0, 0], ot = 0, stuck = 0;
  for (let i = 0; i < N; i++) {
    const seed = i * 7919 + 13, pick = FIGHTERS.map(f => f.id).map((id, k) => [Math.sin(seed * (k + 1) * 12.9898) * 43758.5453 % 1, id]).sort((a, b) => a[0] - b[0]).map(a => a[1]), n = map.mode === 'last' ? 8 : 6;
    const m = new Match({ mode: map.mode, map: map.id, seed, skill: 0.6, dmgScale: map.mode === 'last' ? 0.8 : 0.9, roster: pick.slice(0, n).map((f, k) => ({ f, team: map.mode === 'last' ? k : (k + i) % 2, name: f })) });
    let s = 0; while (!m.over && s < 60 * 260) { m.step(1 / 60); m.ev.length = 0; s++; for (const f of m.fighters) if (!(Math.abs(f.x) < 99 && f.hp <= f.maxHp + 1)) throw Error('bad fighter ' + f.def.id); if (s % 60 === 0) for (const f of m.fighters) if (m.live(f) && !f.air && !f.roll && m.shut(f.x, f.z)) stuck++; }
    if (!m.over) { console.log('NEVER ENDS', map.id, seed); bad++; } time += m.time; if (m.overtime) ot++; if (map.mode !== 'last') res[m.result < 0 ? 2 : m.result]++;
    for (const f of m.fighters) { const k = (map.mode === 'last' ? 'solo ' : 'crew ') + f.def.id; use[k] = (use[k] || 0) + 1; win[k] = (win[k] || 0) + (map.mode === 'last' ? (f.place <= 4) : m.result === f.team); }
  }
  console.log(map.id.padEnd(8), 'open', open, 'avg', (time / N).toFixed(0) + 's', map.mode === 'last' ? '' : `left ${res[0]} right ${res[1]} draw ${res[2]} overtime ${ot}`, 'in walls', stuck); bad += stuck;
}
for (const k of Object.keys(use).sort()) console.log(k.padEnd(14), (100 * win[k] / use[k]).toFixed(0) + '%', 'of', use[k]); console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', bad ? bad + ' PROBLEMS' : 'all good'); process.exit(bad ? 1 : 0);
