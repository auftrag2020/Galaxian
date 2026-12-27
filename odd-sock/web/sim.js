'use strict';
// The rules of the game with no drawing, sound or browser in them. Everything that moves is a function of the time
// since the last respawn, so the same inputs always give the same run and tools/check-levels.js can search it.
const Sim = (() => {
  const DT = 1 / 60, PW = .66, PH = 1.1;
  const ACC = 75, AIR = 52, GUP = 32, GDN = 44, FALL = 17;
  const SPRING = 21, DASHT = .16, PUFFT = 1.15, SLIDE = 3.2;
  const HOB = 2.4, HOBON = 1.05, HOBWARN = .45, FOAMT = .5, FOAMBACK = 2.6, BALLBACK = 2;
  const ECHO = 66; // frames the lint double lags behind

  function parse(def) {
    const chunks = def.map.replace(/^\n|\n$/g, '').split(/\n\s*\n/).map(c => c.split('\n').map(r => r.trimEnd()).filter(r => r.length));
    // A first line such as +6 lifts a piece by six rows and fills in the ground beneath it.
    for (const c of chunks) if (c[0][0] === '+') { const n = +c.shift().slice(1), low = c[c.length - 1].replace(/[^#]/g, '.'); for (let i = 0; i < n; i++) c.push(low); }
    const h = Math.max(14, ...chunks.map(c => c.length + 4));
    const rows = Array.from({ length: h }, () => '');
    for (const c of chunks) {
      const w = Math.max(...c.map(r => r.length));
      for (let y = 0; y < h; y++) rows[y] += (c[y - (h - c.length)] || '').padEnd(w, '.');
    }
    const w = rows[0].length, g = rows.map(r => r.split(''));
    const L = { def, w, h, g, ab: def.ab || {}, start: null, exit: null, checks: [], plats: [], foes: [], arms: [], buttons: [], spools: [], keys: [], signs: [], vac: def.vac || 0, echo: !!def.echo };
    const at = (x, y) => (g[y] || [])[x];
    const run = (x, y, dx, dy, ch) => { let n = 0; while (at(x + dx * (n + 1), y + dy * (n + 1)) === ch) { n++; g[y + dy * n][x + dx * n] = '.'; } return n; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = g[y][x]; let clear = true;
      if (c === 'S') L.start = { x, y };
      else if (c === 'E') L.exit = { x, y };
      else if (c === 'C') L.checks.push({ x, y });
      else if (c === 'o') L.buttons.push({ x, y });
      else if (c === '*') L.spools.push({ x, y });
      else if (c === 'k') L.keys.push({ x, y });
      else if (c === '?') L.signs.push({ x, y, text: (def.signs || [])[L.signs.length] || '' });
      else if (c === 'A') { const n = run(x, y, 1, 0, 'a'); L.plats.push({ x, y, w: 3, dx: Math.max(0, n - 2), dy: 0, T: Math.max(2.4, (n - 2) * .62) }); }
      else if (c === 'Y') { const n = run(x, y, 0, 1, 'y'); L.plats.push({ x, y, w: 3, dx: 0, dy: n, T: Math.max(2.4, n * .62) }); }
      else if (c === 'M') { const n = run(x, y, 1, 0, 'n'); L.foes.push({ k: 'moth', x, y, dx: n, dy: 0, T: Math.max(1.6, n * .6) }); }
      else if (c === 'W') { const n = run(x, y, 0, 1, 'n'); L.foes.push({ k: 'moth', x, y, dx: 0, dy: n, T: Math.max(1.6, n * .6) }); }
      else if (c === 'X') L.arms.push({ x: x + .5, y: y + .5, r: 2.5, w: (L.arms.length % 2 ? -1 : 1) * 2.3 });
      else if (c === 'w') L.foes.push({ k: 'peg', x, y, dx: 0, dy: 0, T: 0 });
      else clear = false;
      if (clear) g[y][x] = '.';
    }
    for (const f of L.foes) if (f.k === 'peg') {
      let fy = f.y; while (at(f.x, fy + 1) === '.') fy++; if (fy + 1 < h) f.y = fy;
      if (!'#()'.includes(at(f.x, f.y + 1))) for (const d of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5]) if (at(f.x + d, f.y) === '.' && '#()'.includes(at(f.x + d, f.y + 1))) { f.x += d; break; }
      const ok = x => at(x, f.y) === '.' && '#()'.includes(at(x, f.y + 1));
      let a = f.x, b = f.x; while (ok(a - 1) && f.x - a < 6) a--; while (ok(b + 1) && b - f.x < 6) b++;
      f.ph = f.x - a; f.x = a; f.dx = b - a; f.T = Math.max(.01, f.dx / 1.7 * 2);
    }
    // Flags and signs stand on whatever is below where they were drawn.
    const below = q => { let y = q.y; while (at(q.x, y + 1) === '.') y++; return y + 1 < h ? y : -1; };
    for (const q of [...L.checks, ...L.signs, L.exit, L.start]) if (q) { while (q.x > 0 && below(q) < 0) q.x--; q.y = Math.max(q.y, below(q)); }
    L.checks.sort((a, b) => a.x - b.x || b.y - a.y);
    L.g = g.map(r => r.join(''));
    return L;
  }

  const wave = (t, T) => (1 - Math.cos(t / T * Math.PI * 2)) / 2;
  const platAt = (p, t) => ({ x: p.x + p.dx * wave(t, p.T), y: p.y + p.dy * wave(t, p.T) });
  function foeAt(f, t) {
    if (f.k === 'moth') return { x: f.x + f.dx * wave(t, f.T), y: f.y + f.dy * wave(t, f.T) + Math.sin(t * 5) * .08 };
    if (!f.dx) return { x: f.x, y: f.y, d: 1 };
    const q = ((t + f.ph / 1.7) % f.T) / f.T; return { x: f.x + f.dx * (q < .5 ? q * 2 : 2 - q * 2), y: f.y, d: q < .5 ? 1 : -1 };
  }
  // 0 = off, 1 = about to light, 2 = burning. Upper-case hobs burn while lower-case ones rest.
  function hob(c, t) { const p = (t + (c === 'H' ? HOB / 2 : 0)) % HOB; return p > HOB - HOBON ? 2 : p > HOB - HOBON - HOBWARN ? 1 : 0; }
  const armAt = (a, t) => a.w * t;

  function spawn(L, o = {}) {
    const p = o.check >= 0 ? L.checks[o.check] : L.start;
    return {
      t: 0, x: p.x + .5 - PW / 2, y: p.y + 1 - PH, vx: 0, vy: 0, face: 1, ground: true, coy: 0, buf: 0, pj: false, pd: false, ps: false,
      wall: 0, lock: 0, wcoy: 0, dash: 1, dt: 0, ddx: 0, ddy: 0, puff: PUFFT, float: false, inv: false, plat: -1, cut: false,
      dead: '', won: false, check: o.check ?? -1, keys: o.keys || 0, hp: o.hp || 1, hurt: 0, vspd: o.vspd || 1,
      crumb: {}, gone: {}, balls: {}, vac: p.x - 11, echo: null, moved: 0, ev: null,
    };
  }
  const clone = s => { const n = Object.assign({}, s); if (s.echo) n.echo = s.echo.slice(); return n; };

  function solidCh(L, s, c, x, y) {
    if (c === '#' || c === '(' || c === ')' || c === 'h' || c === 'H') return true;
    if (c === 'f') { const t = s.crumb[y * L.w + x]; return t === undefined || s.t - t < FOAMT || s.t - t > FOAMBACK; }
    if (c === 'r') return !s.inv;
    if (c === 'b') return s.inv;
    if (c === 'D') return L.keys.some((k, i) => k.x < x && !(s.keys >> i & 1));
    return false;
  }
  const bits = n => { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; };
  function solid(L, s, x, y) {
    if (x < 0 || x >= L.w) return true;
    if (y < 0 || y >= L.h) return false;
    return solidCh(L, s, L.g[y][x], x, y);
  }
  function hits(L, s, x, y) {
    const x1 = Math.floor(x + PW - 1e-6), y1 = Math.floor(y + PH - 1e-6);
    for (let j = Math.floor(y); j <= y1; j++) for (let i = Math.floor(x); i <= x1; i++) if (solid(L, s, i, j)) return true;
    return false;
  }
  const say = (s, k, x, y) => { (s.ev || (s.ev = [])).push({ k, x, y }); };

  // L.weak is only set by tools/check-levels.js: a clumsy player who runs and dashes a tenth short, gets a slightly
  // lower jump, no grace after leaving a ledge, and is hurt by any part of a pin.
  function step(L, s, inp) {
    const RUN = L.weak ? 6.75 : 7.5, DASH = L.weak ? 14.8 : 16.5, JUMP = L.weak ? 14.1 : 14.6;
    s.ev = null;
    if (s.dead || s.won) return s;
    const ab = L.ab, g = L.g;
    s.t += DT;
    const dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0), dirY = (inp.d ? 1 : 0) - (inp.u ? 1 : 0);
    if (dir || inp.jump || inp.dash) s.moved = s.moved || s.t;
    if (dir && s.lock <= 0 && s.dt <= 0) s.face = dir;
    s.buf = inp.jump && !s.pj ? .12 : s.buf - DT;
    const wantDash = inp.dash && !s.pd, wantSwap = inp.swap && !s.ps;
    s.coy -= DT; s.lock -= DT; s.wcoy -= DT; s.hurt -= DT;

    // Ride the platform you stand on
    if (s.plat >= 0) {
      const p = L.plats[s.plat], a = platAt(p, s.t - DT), b = platAt(p, s.t);
      if (!hits(L, s, s.x + b.x - a.x, s.y)) s.x += b.x - a.x;
      if (!hits(L, s, s.x, b.y - PH)) s.y = b.y - PH;
    }

    if (wantSwap && ab.swap) {
      s.inv = !s.inv;
      if (hits(L, s, s.x, s.y)) { s.inv = !s.inv; say(s, 'noswap', s.x, s.y); } else say(s, 'swap', s.x, s.y);
    }
    if (wantDash && ab.dash && s.dash > 0 && s.dt <= 0) {
      let dx = dir, dy = dirY; if (!dx && !dy) dx = s.face;
      const m = Math.hypot(dx, dy); s.ddx = dx / m; s.ddy = dy / m; s.dt = DASHT; s.dash = 0; s.float = false; s.plat = -1; s.cut = true; say(s, 'dash', s.x, s.y);
    }

    // Walls
    s.wall = 0;
    if (ab.wall && !s.ground) {
      if (hits(L, s, s.x + .09, s.y)) s.wall = 1; else if (hits(L, s, s.x - .09, s.y)) s.wall = -1;
      if (s.wall) { s.wcoy = .1; s.wside = s.wall; }
    }

    if (s.dt > 0) {
      s.dt -= DT; s.vx = s.ddx * DASH; s.vy = s.ddy * DASH;
      if (s.dt <= 0) { s.vx = s.ddx * RUN * 1.1; s.vy = s.ddy < 0 ? s.ddy * 9 : s.ddy * 10; }
    } else {
      const belt = s.ground && s.plat < 0 ? beltAt(L, s) : 0;
      const max = RUN, acc = s.ground ? ACC : AIR, want = dir * max + belt * 4;
      if (s.lock <= 0) s.vx = Math.abs(want - s.vx) < acc * DT ? want : s.vx + Math.sign(want - s.vx) * acc * DT;
      s.vy += (s.vy < 0 ? GUP : GDN) * DT;
      if (s.vy < -5 && !inp.jump && !s.cut) { s.vy *= .5; s.cut = true; }
      const air = airAt(L, s);
      const wasFloat = s.float; s.float = false;
      if (ab.puff && inp.jump && !s.ground && (s.vy > 0 || air) && (s.puff > 0 || air) && !(s.wall && dir === s.wall)) {
        s.float = true; if (!wasFloat) say(s, 'puff', s.x, s.y);
        if (air) { s.vy = Math.max(-8.5, s.vy - (GDN + 38) * DT); s.puff = PUFFT; s.cut = true; } else { s.vy = Math.min(s.vy, 2.1); s.puff -= DT; }
      }
      if (s.wall && dir === s.wall && s.vy > SLIDE) s.vy = SLIDE;
      s.vy = Math.min(s.vy, FALL);
    }

    if (s.buf > 0) {
      if (s.ground || s.coy > 0) { s.vy = -JUMP; s.buf = 0; s.coy = 0; s.ground = false; s.plat = -1; s.cut = false; s.dt = 0; say(s, 'jump', s.x, s.y); }
      else if (s.wcoy > 0) { s.vy = -13.6; s.vx = -s.wside * 8.2; s.face = -s.wside; s.lock = .15; s.buf = 0; s.wcoy = 0; s.cut = false; s.dt = 0; say(s, 'wall', s.x, s.y); }
    }

    // Move sideways, then up or down
    let nx = s.x + s.vx * DT;
    if (hits(L, s, nx, s.y)) {
      let fixed = false;
      if (s.dt > 0 && s.ddy === 0) for (const k of [.12, .25, .4]) if (!hits(L, s, nx, s.y - k)) { s.y -= k; fixed = true; break; }
      if (!fixed) {
        nx = s.vx > 0 ? Math.floor(nx + PW) - PW - 1e-4 : Math.floor(nx) + 1 + 1e-4;
        if (hits(L, s, nx, s.y)) nx = s.x;
        s.vx = 0;
      }
    }
    s.x = nx;
    const oy = s.y; let ny = s.y + s.vy * DT; const was = s.ground, land = s.vy;
    s.ground = false; const oplat = s.plat; s.plat = -1;
    if (s.vy >= 0) {
      const foot = ny + PH, row = Math.floor(foot), x0 = Math.floor(s.x), x1 = Math.floor(s.x + PW - 1e-6);
      let floor = null;
      if (hits(L, s, s.x, ny)) floor = Math.floor(foot - 1e-6);
      else if (oy + PH <= row + .02 && foot >= row && !inp.d) for (let i = x0; i <= x1; i++) if ((g[row] || '')[i] === '=') floor = row;
      if (floor !== null) { ny = floor - PH; if (hits(L, s, s.x, ny)) ny = oy; s.ground = true; }
      if (!s.ground) L.plats.forEach((p, i) => {
        const a = platAt(p, s.t - DT), b = platAt(p, s.t);
        if (s.x + PW > b.x && s.x < b.x + p.w && ny + PH >= b.y - .001 && oy + PH <= Math.max(a.y, b.y) + .12 && !(inp.d && oplat !== i)) { s.ground = true; s.plat = i; ny = b.y - PH; }
      });
      if (s.ground) { s.vy = 0; if (!was && land > 3) say(s, 'land', s.x, ny); }
    } else if (hits(L, s, s.x, ny)) {
      let nudge = 0;
      for (const k of [.1, -.1, .22, -.22, .34, -.34]) if (!hits(L, s, s.x + k, ny)) { nudge = k; break; }
      if (nudge) s.x += nudge; else { ny = Math.floor(ny) + 1; if (hits(L, s, s.x, ny)) ny = oy; s.vy = 0; s.dt = 0; }
    }
    s.y = ny;
    if (s.ground) {
      s.coy = L.weak ? .02 : .1; s.puff = PUFFT; if (s.dt <= 0) s.dash = 1;
      const row = Math.floor(s.y + PH + .05);
      for (let i = Math.floor(s.x); i <= Math.floor(s.x + PW - 1e-6); i++) if ((g[row] || '')[i] === 'f') {
        const id = row * L.w + i, t = s.crumb[id];
        if (t === undefined || s.t - t > FOAMBACK) { s.crumb = Object.assign({}, s.crumb, { [id]: s.t }); say(s, 'foam', i, row); }
      }
    }

    touch(L, s, inp);

    if (L.vac && !s.dead) {
      if (s.moved) { const gap = s.x - s.vac, v = L.vac * s.vspd; s.vac += (v + Math.max(0, gap - 11) * .9) * DT; }
      if (s.x + .2 < s.vac) die(s, 'vac');
    }
    if (L.echo) {
      if (!s.echo) s.echo = new Float32Array(ECHO * 2);
      if (s.moved) {
        const n = Math.round((s.t - s.moved) * 60), i = n % ECHO;
        if (n >= ECHO) { const ex = s.echo[i * 2], ey = s.echo[i * 2 + 1]; if (Math.abs(ex - s.x) < .45 && Math.abs(ey - s.y) < .75 && s.hurt <= 0) harm(s, 'lint'); }
        s.echo[i * 2] = s.x; s.echo[i * 2 + 1] = s.y; s.en = n;
      }
    }
    if (s.y > L.h + 1) die(s, 'pit');
    s.pj = !!inp.jump; s.pd = !!inp.dash; s.ps = !!inp.swap;
    return s;
  }
  function echoAt(s) { if (!s.echo || !(s.en >= ECHO)) return null; const i = (s.en + 1) % ECHO; return { x: s.echo[i * 2], y: s.echo[i * 2 + 1] }; }
  function beltAt(L, s) {
    const row = Math.floor(s.y + PH + .05), c = (L.g[row] || '')[Math.floor(s.x + PW / 2)];
    return c === ')' ? 1 : c === '(' ? -1 : 0;
  }
  function airAt(L, s) { return (L.g[Math.floor(s.y + PH / 2)] || '')[Math.floor(s.x + PW / 2)] === '|'; }
  function die(s, why) { if (!s.dead) { s.dead = why; say(s, 'die', s.x, s.y); } }
  function harm(s, why) {
    if (s.hurt > 0 || s.dead) return;
    if (s.hp > 1) { s.hp--; s.hurt = 1.4; s.vy = -11; s.cut = true; s.dt = 0; s.ground = false; s.plat = -1; s.dash = 1; s.puff = PUFFT; say(s, 'hurt', s.x, s.y); } else die(s, why);
  }
  function boing(s, v) { s.vy = -v; s.cut = true; s.ground = false; s.plat = -1; s.coy = 0; s.dash = 1; s.puff = PUFFT; s.dt = 0; }

  function touch(L, s, inp) {
    const x0 = s.x, x1 = s.x + PW, y0 = s.y, y1 = s.y + PH, m = L.weak ? 0 : .15, cx = x0 + PW / 2, cy = y0 + PH / 2;
    for (let j = Math.floor(y0 - .1); j <= Math.floor(y1 + .1); j++) for (let i = Math.floor(x0 - .1); i <= Math.floor(x1 + .1); i++) {
      const c = (L.g[j] || '')[i];
      if (!c || c === '.' || c === '#') continue;
      if (c === '^') { if (x1 > i + m && x0 < i + 1 - m && y1 > j + .5 && s.vy >= 0) harm(s, 'pin'); }
      else if (c === 'v') { if (x1 > i + m && x0 < i + 1 - m && y0 < j + .5 && y1 > j) harm(s, 'pin'); }
      else if (c === '<') { if (x1 > i + .5 && x0 < i + 1 && y1 > j + m && y0 < j + 1 - m) harm(s, 'pin'); }
      else if (c === '>') { if (x0 < i + .5 && x1 > i && y1 > j + m && y0 < j + 1 - m) harm(s, 'pin'); }
      else if (c === 's') { if (x1 > i + .1 && x0 < i + .9 && y1 > j + .5 && y0 < j + 1 && s.vy >= 0 && s.dt <= 0) { s.y = j + .5 - PH; boing(s, SPRING); say(s, 'spring', i, j); } }
      else if (c === 'h' || c === 'H') { if (hob(c, s.t) === 2 && x1 > i + .12 && x0 < i + .88 && y1 > j - .45 && y0 < j) harm(s, 'hob'); }
      else if (c === 'z') { const id = j * L.w + i, t = s.balls[id]; if (s.dash < 1 && s.dt <= 0 && (t === undefined || s.t - t > BALLBACK)) { s.dash = 1; s.puff = PUFFT; s.balls = Object.assign({}, s.balls, { [id]: s.t }); say(s, 'ball', i, j); } }
    }
    for (let i = 0; i < L.foes.length; i++) {
      if (s.gone[i]) continue;
      const f = L.foes[i], p = foeAt(f, s.t);
      if (x1 < p.x + .14 || x0 > p.x + .86 || y1 < p.y + .2 || y0 > p.y + .95) continue;
      if (s.dt > 0) { s.gone = Object.assign({}, s.gone, { [i]: 1 }); s.dash = 1; say(s, 'zap', p.x, p.y); }
      else if (s.vy > 0 && y1 < p.y + .75) { s.gone = Object.assign({}, s.gone, { [i]: 1 }); boing(s, inp.jump ? 15.5 : 11); say(s, 'stomp', p.x, p.y); }
      else harm(s, f.k);
    }
    for (const a of L.arms) {
      if (Math.abs(a.x - cx) > 4 || Math.abs(a.y - cy) > 4) continue;
      const q = armAt(a, s.t), ux = Math.cos(q), uy = Math.sin(q);
      for (let r = .3; r <= a.r; r += .3) { const px = a.x + ux * r, py = a.y + uy * r, q = r > a.r - .5 ? .22 : .06; if (px > x0 - q && px < x1 + q && py > y0 - q && py < y1 + q) { harm(s, 'shears'); break; } }
    }
    for (let i = 0; i < L.keys.length; i++) if (!(s.keys >> i & 1)) { const k = L.keys[i]; if (Math.abs(k.x + .5 - cx) < .85 && Math.abs(k.y + .5 - cy) < 1) { s.keys |= 1 << i; say(s, 'key', k.x, k.y); } }
    for (let i = 0; i < L.checks.length; i++) if (i > s.check) { const c = L.checks[i]; if (Math.abs(c.x + .5 - cx) < .9 && y1 > c.y - 1 && y1 < c.y + 1.2) { s.check = i; say(s, 'check', c.x, c.y); } }
    const e = L.exit; if (!s.dead && Math.abs(e.x + .5 - cx) < .8 && y1 > e.y - .3 && y0 < e.y + 1) { s.won = true; say(s, 'win', e.x, e.y); }
  }

  return { DT, PW, PH, PUFFT, FOAMT, FOAMBACK, BALLBACK, parse, spawn, step, clone, solid, hits, platAt, foeAt, armAt, hob, echoAt, bits };
})();
if (typeof module !== 'undefined') module.exports = Sim;
