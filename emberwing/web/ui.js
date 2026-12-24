'use strict';
// Menus and text boxes (HTML), plus the on-screen display and touch buttons (canvas).
const $ = id => document.getElementById(id);
let W2T = 1; // screen pixels to world units

// ---- Menus ------------------------------------------------------------
const Menu = {
  stack: [], cur: 0,
  get on() { return this.stack.length > 0; },
  // def: {title, sub, items(), wide, two, cls, back} ; items: {t, s, r, dot, sel, off, f} or {el} or {p}
  open(def) { this.stack.push(def); this.cur = 0; In.clear(); this.draw(true); Snd.play('ui'); },
  replace(def) { this.stack.pop(); this.open(def); },
  close() { const d = this.stack.pop(); In.clear(); if (d && d.onClose) d.onClose(); if (this.on) this.draw(true); else $('menu').className = 'menu'; },
  closeAll() { this.stack.length = 0; $('menu').className = 'menu'; In.clear(); },
  back() { const d = this.stack[this.stack.length - 1]; if (!d) return false; if (d.back === false) return true; this.close(); return true; },
  draw(top) {
    const d = this.stack[this.stack.length - 1]; if (!d) return;
    $('menu').className = 'menu on ' + (d.cls || '') + (d.wide ? ' wide' : ''); $('mTitle').textContent = typeof d.title === 'function' ? d.title() : d.title; $('mSub').textContent = (typeof d.sub === 'function' ? d.sub() : d.sub) || '';
    const b = $('mBody'), sc = b.scrollTop; b.className = d.two ? 'two' : ''; b.textContent = ''; this.btns = [];
    for (const it of d.items()) {
      if (!it) continue;
      if (it.el) { b.appendChild(it.el); continue; }
      if (it.p) { const p = document.createElement('p'); p.className = 'txt'; p.textContent = it.p; b.appendChild(p); continue; }
      const e = document.createElement('button'); if (it.sel) e.className = 'sel'; e.disabled = !!it.off;
      if (it.dot) { const i = document.createElement('i'); i.className = 'dot'; i.style.background = it.dot; e.appendChild(i); }
      const sp = document.createElement('span'); sp.textContent = it.t; if (it.s) { const sm = document.createElement('small'); sm.textContent = it.s; sp.appendChild(sm); } e.appendChild(sp);
      if (it.r !== undefined) { const r = document.createElement('b'); r.textContent = it.r; e.appendChild(r); }
      e.addEventListener('click', ev => { ev.stopPropagation(); if (performance.now() - this.at < 160) return; Snd.kick(); Snd.play('ui'); it.f(); });
      b.appendChild(e); this.btns.push(e);
    }
    if (top) { this.at = performance.now(); b.scrollTop = 0; } else b.scrollTop = sc;
    this.mark();
  },
  mark() { this.btns.forEach((e, i) => e.classList.toggle('cur', !In.touch && i === this.cur)); if (!In.touch && this.btns[this.cur]) this.btns[this.cur].scrollIntoView({ block: 'nearest' }); },
  keys() {
    const n = this.btns.length; if (!n) return; const two = this.stack[this.stack.length - 1].two ? 2 : 1; let c = this.cur;
    if (In.hit('down')) c += two; if (In.hit('up')) c -= two; if (two > 1) { if (In.hit('right')) c++; if (In.hit('left')) c--; }
    if (c !== this.cur) { this.cur = (c + n) % n; this.mark(); Snd.play('ui'); }
    if (In.hit('jump') || In.hit('use') || In.hit('atk')) { const e = this.btns[this.cur]; if (e && !e.disabled) e.click(); }
    if (In.hit('pause') || In.hit('dash')) this.back();
  },
};
$('menu').addEventListener('pointerdown', () => { Snd.kick(); });

const diffItems = after => DIFF_ORDER.map(k => ({ t: DIFFS[k].name, s: DIFFS[k].text, dot: DIFFS[k].color, sel: S.diff === k, r: S.diff === k ? 'Now' : undefined, f: () => { setDiff(k); after(); } }));
function setDiff(k) {
  const old = maxHearts(); S.diff = k; const h = G.hero;
  if (h) { h.hp = clamp(h.hp + Math.max(0, maxHearts() - old), 1, maxHearts()); h.regen = 0; }
  if (G.mode !== 'title') { saveGame(); note('Difficulty: ' + DIFFS[k].name); }
}
const M = {
  title() {
    const s = loadGame();
    return { title: 'Emberwing', sub: 'The last light in Lumenreach', cls: 'title', back: false, items: () => [
      s && { t: 'Continue', s: `${ROOMS[s.lamp.room].title}, ${DIFFS[s.diff].name}`, f: () => { S = s; startGame(false); } },
      { t: 'New game', f: () => s ? Menu.open(M.sure()) : Menu.open(M.newGame()) },
      { t: 'Settings', f: () => Menu.open(M.settings()) }, { t: 'How to play', f: () => Menu.open(M.help()) }] };
  },
  sure: () => ({ title: 'Start over?', sub: 'This replaces your saved game.', items: () => [{ t: 'Keep my game', f: () => Menu.back() }, { t: 'Start over', f: () => Menu.replace(M.newGame()) }] }),
  newGame: () => ({ title: 'Choose a difficulty', sub: 'You can change it at any time, even in the middle of a boss fight.', items: () => DIFF_ORDER.map(k => ({ t: DIFFS[k].name, s: DIFFS[k].text, dot: DIFFS[k].color, f: () => { S = newSave(k); startGame(true); } })) }),
  diff: () => ({ title: 'Difficulty', sub: 'Changes take effect straight away.', items: () => diffItems(() => { Menu.back(); }) }),
  pause: () => ({ title: 'Paused', sub: () => World.room.name === REG[World.room.reg].name ? World.room.name : `${World.room.name}, ${REG[World.room.reg].name}`, two: true, items: () => [
    { t: 'Resume', f: () => Menu.closeAll() }, { t: 'Difficulty', s: D().name, dot: D().color, f: () => Menu.open(M.diff()) },
    { t: 'Map', f: () => Menu.open(M.map()) }, { t: 'Sigils', s: `${S.eq.length} of ${S.slots} worn`, f: () => Menu.open(M.sigils()) },
    { t: 'Settings', f: () => Menu.open(M.settings()) }, { t: 'How to play', f: () => Menu.open(M.help()) },
    G.trial && { t: 'Start the trial again', f: () => startTrial(G.trial.id) }, G.trial ? { t: 'Leave the trial', f: leaveTrial } : { t: 'Return to last lamp', s: 'If you get stuck', f: () => { Menu.closeAll(); respawn(); } }, { t: 'Save and quit', f: () => { saveGame(); toTitle(); } }] }),
  settings: () => ({ title: 'Settings', items: () => [['music', 'Music'], ['sound', 'Sound effects'], ['shake', 'Screen shake']].map(([k, n]) => ({ t: n, r: Opt[k] ? 'On' : 'Off', sel: Opt[k], f: () => { Opt[k] = !Opt[k]; saveOpt(); Snd.mute(); Menu.draw(); } })).concat([{ t: 'Touch button size', r: ['Small', 'Medium', 'Large'][Opt.btn], f: () => { Opt.btn = (Opt.btn + 1) % 3; saveOpt(); Menu.draw(); } }, { t: 'Back', f: () => Menu.back() }]) }),
  help: () => ({ title: 'How to play', wide: true, items: () => [
    { p: 'On a phone: drag anywhere on the left side to move and aim. The buttons on the right jump, attack, dash, throw a spark and heal. Dash appears once you find it.' },
    { p: 'On a keyboard: arrows move, Space jumps, X attacks, C dashes, V throws a spark, F heals, E talks and rests, M opens the map, Esc pauses. Game controllers work too.' },
    { p: 'Hits fill your flame. Healing uses 45 flame and gives back 2 hearts. A spark uses 25 flame and flies through enemies.' },
    { p: 'Attack downward in the air to bounce off enemies, shots and spikes.' },
    { p: 'If you fall, your glims wait where you fell. Get back there to pick them up.' },
    { p: 'Difficulty: tap the coloured badge at the top right whenever you like.' }, { t: 'Back', f: () => Menu.back() }] }),
  sigils: () => ({ title: 'Sigils', sub: () => S.sig.length ? `Wear up to ${S.slots}.` : 'You have not found any yet. Look in out-of-the-way places, or ask Tallow.', two: S.sig.length > 1, items: () => S.sig.map(id => { const on = S.eq.includes(id); return { t: SIGILS[id].name, s: SIGILS[id].text, sel: on, r: on ? 'Worn' : '', off: !on && S.eq.length >= S.slots, f: () => { if (on) S.eq = S.eq.filter(q => q !== id); else S.eq.push(id); saveGame(); Menu.draw(); } }; }).concat([{ t: 'Back', f: () => Menu.back() }]) }),
  map: () => ({ title: () => ['Lumenreach', '', 'Below the Well', 'The Trials'][ROOMS[World.room.id].part || 0], sub: () => `Glowlings ${glowCount()} of 5`, wide: true, items: () => [{ el: drawMap() }, { t: 'Back', f: () => Menu.back() }] }),
  lamp: () => ({ title: World.room.name, sub: 'You rest. The game is saved.', items: () => [
    { t: 'Continue', f: () => Menu.closeAll() }, S.lamps.length > 1 && { t: 'Travel', s: 'Go to any lamp you have lit', f: () => Menu.open(M.travel()) },
    { t: 'Sigils', s: `${S.eq.length} of ${S.slots} worn`, f: () => Menu.open(M.sigils()) }, { t: 'Difficulty', s: D().name, dot: D().color, f: () => Menu.open(M.diff()) }] }),
  travel: () => ({ title: 'Travel', two: true, items: () => S.lamps.map(id => ({ t: ROOMS[id].title, s: REG[ROOMS[id].reg].name, off: id === World.room.id, dot: REG[ROOMS[id].reg].glow, f: () => { Menu.closeAll(); travel(id); } })) }),
  shop: () => ({ title: "Tallow's luggage", sub: () => `You have ${S.glims} glims.`, two: true, items: () => SHOP.filter(i => !flag('buy.' + i.id) && (!i.need || i.need())).map(i => ({ t: i.name, s: i.text, r: i.cost, off: S.glims < i.cost, f: () => { S.glims -= i.cost; setFlag('buy.' + i.id); i.buy(); G.hero.hp = maxHearts(); saveGame(); Snd.play('get'); Menu.draw(); } })).concat([{ t: 'Leave', f: () => Menu.back() }]) }),
  trials: trialMenu,
  ending: () => ({ title: 'The Lamp is empty', sub: 'It needs a flame. You are holding one.', back: false, items: () => [
    { t: 'Become the Lamp', s: 'One light, forever, for everyone.', f: () => { Menu.closeAll(); finish('endOld'); } }, { t: 'Break the flame and share it', s: 'A small light for every door.', f: () => { Menu.closeAll(); finish('endNew'); } }] }),
};
function drawMap() {
  const k = 13, c = mkCanvas(66 * k, 25 * k), g = c.getContext('2d'); g.translate(1.5 * k, 6.4 * k); g.lineJoin = 'round';
  const xy = id => ROOMS[id].map, part = ROOMS[World.room.id].part; g.lineCap = 'round';
  for (const id in ROOMS) if (S.seen[id] && ROOMS[id].part === part) for (const e of ROOMS[id]().exits) { const [x, y, w, h] = xy(id), r = ROOMS[id](), py = (y + e.y / r.h * h - 0.35) * k, px = (e.side < 0 ? x : x + w) * k; g.fillStyle = S.seen[e.to] ? '#ffe9c8' : '#ffb45a'; circ(g, px, py, S.seen[e.to] ? 2.5 : 4); }
  for (const id in ROOMS) {
    const [x, y, w, h] = xy(id), R = REG[ROOMS[id].reg]; if (!S.seen[id] || ROOMS[id].part !== part) continue; const here = World.room.id === id;
    g.fillStyle = R.mid; g.strokeStyle = here ? '#ffe9c8' : R.glow; g.lineWidth = here ? 3 : 1.5; g.beginPath(); g.rect(x * k + 2, y * k + 2, w * k - 4, h * k - 4); g.fill(); g.stroke();
    const cx = (x + w / 2) * k, cy = (y + h / 2) * k; if (S.lamps.includes(id)) { flame(g, cx - (here ? 9 : 0), cy + 5, 7, 0); } if (S.ash && S.ash.room === id) { g.fillStyle = '#7fdcff'; circ(g, cx + 12, cy, 4); }
    if (here) { const h2 = G.hero; g.fillStyle = '#ffe9c8'; circ(g, (x + clamp(h2.cx / World.pw, 0.05, 0.95) * w) * k, (y + clamp(h2.cy / World.ph, 0.1, 0.9) * h) * k, 5); }
  }
  g.font = `500 ${1.5 * k}px Title`; g.textAlign = 'center'; const seen = {}; for (const id in ROOMS) if (S.seen[id] && ROOMS[id].part === part) { const q = seen[ROOMS[id].reg] = seen[ROOMS[id].reg] || [99, 99, -99, -99], m = xy(id); q[0] = Math.min(q[0], m[0]); q[1] = Math.min(q[1], m[1]); q[2] = Math.max(q[2], m[0] + m[2]); q[3] = Math.max(q[3], m[1] + m[3]); }
  for (const r in seen) { const q = seen[r], below = r !== 'frost' && r !== 'lamp'; g.fillStyle = REG[r].glow; g.fillText(REG[r].name, (q[0] + q[2]) / 2 * k, below ? (r === 'wick' ? q[3] + 1.5 : q[3] + 1.4) * k : (q[1] - 0.5) * k); }
  return c;
}

// ---- Talk box and cutscenes ------------------------------------------
const Talk = {
  on: false, i: 0, n: 0, lines: [], done: null,
  start(lines, done) { this.lines = lines; this.done = done; this.i = 0; this.on = true; $('talk').className = 'on'; this.show(); In.clear(); },
  show() { this.n = 0; this.who = this.lines[this.i][0]; $('talkWho').textContent = this.who; $('talkText').textContent = ''; this.at = G.t; },
  step(dt) {
    const s = this.lines[this.i][1], a = Math.floor(this.n); this.n = Math.min(s.length, this.n + dt * 46); if (Math.floor(this.n) !== a) { $('talkText').textContent = s.slice(0, Math.floor(this.n)); if (Math.floor(this.n) % 3 === 0) Snd.play('text'); }
    const c = $('face'), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 200, 200); if (FACES[this.who]) FACES[this.who](g);
    if (In.hit('jump') || In.hit('atk') || In.hit('use')) this.next(); In.hit('dash'); In.hit('pause');
  },
  next() { if (this.n < this.lines[this.i][1].length) { this.n = this.lines[this.i][1].length; $('talkText').textContent = this.lines[this.i][1]; return; } if (++this.i < this.lines.length) this.show(); else { this.on = false; $('talk').className = ''; In.clear(); const d = this.done; this.done = null; if (d) d(); } },
};
const Cine = {
  on: false, list: [], s: 0, l: 0, t: 0, lt: 0, fade: 0,
  play(id, done) { this.list = CINES[id]; this.done = done; this.s = 0; this.l = 0; this.t = 0; this.lt = 0; this.fade = 1; this.on = true; $('cap').className = 'on'; $('skip').className = 'on'; this.text(); In.clear(); },
  text() { this.lt = 0; $('capText').textContent = this.list[this.s][this.l + 1]; $('capText').style.opacity = 0; },
  step(dt) {
    this.t += dt; this.lt += dt; this.fade = Math.max(0, this.fade - dt * 1.6); $('capText').style.opacity = clamp((this.lt - 0.15) * 2.2, 0, 1);
    if (this.lt > 2.4 + this.list[this.s][this.l + 1].length * 0.062 && !(this.s === this.list.length - 1 && this.l === this.list[this.s].length - 2)) this.next();
    if (In.hit('jump') || In.hit('atk') || In.hit('use')) { if (this.lt > 0.3) this.next(); } if (In.hit('pause')) this.end(); In.hit('dash');
  },
  next() { const sh = this.list[this.s]; if (this.l < sh.length - 2) { this.l++; this.text(); } else if (this.s < this.list.length - 1) { this.s++; this.l = 0; this.t = 0; this.fade = 1; this.text(); } else this.end(); },
  end() { if (!this.on) return; this.on = false; $('cap').className = ''; $('skip').className = ''; In.clear(); const d = this.done; this.done = null; if (d) d(); },
  draw(g) {
    const z = 1.03 + Math.min(this.t, 12) * 0.006; g.save(); g.translate(VW / 2, VH * 0.46); g.scale(z, z); g.translate(-VW / 2, -VH * 0.5); this.list[this.s][0](g, this.t, VW); g.restore();
    g.fillStyle = '#0c0712'; g.fillRect(0, 0, VW, 26); g.fillRect(0, VH - 84, VW, 84); if (this.fade > 0) { g.globalAlpha = this.fade; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; }
  },
};
$('skip').addEventListener('click', e => { e.stopPropagation(); Snd.kick(); Cine.end(); });

// ---- Short messages ---------------------------------------------------
function note(text, big) { G.notes = G.notes.filter(n => !!n.big !== !!big); G.notes.push({ text, big, t: 0, life: big ? 3.4 : 2.6 + text.length * 0.03 }); }

// ---- Touch buttons ----------------------------------------------------
const Pads = {
  list() {
    const k = [0.86, 1, 1.18][Opt.btn], R = VW - 16, B = VH - 14, b = (n, x, y, r) => ({ n, x: R - x * k, y: B - y * k, r: r * k });
    const a = [b('jump', 40, 42, 37), b('atk', 122, 40, 35), b('cast', 196, 32, 24), b('heal', 186, 92, 24)]; if (S.ab.dash) a.push(b('dash', 48, 122, 29)); if (G.near) a.push(b('use', 124, 122, 30)); return a;
  },
  top() { return [{ n: 'pause', x: VW - 34, y: 28, r: 19 }, { n: 'diff', x: VW - 84, y: 28, r: 19 }, { n: 'map', x: VW - 134, y: 28, r: 19 }]; },
  down(e) {
    Snd.kick(); const x = e.clientX * W2T, y = e.clientY * W2T; if (e.pointerType !== 'mouse') In.touch = true;
    if (Cine.on) { if (Cine.lt > 0.25) Cine.next(); return; } if (Talk.on) { Talk.next(); return; } if (Menu.on || G.mode !== 'play') return;
    for (const b of this.top()) if (Math.hypot(b.x - x, b.y - y) < 25) { if (b.n === 'pause') Menu.open(M.pause()); else if (b.n === 'diff') Menu.open(M.diff()); else Menu.open(M.map()); return; }
    if (!In.touch) return;
    let best = null, bd = 1e9; for (const b of this.list()) { const d = Math.hypot(b.x - x, b.y - y) - b.r; if (d < bd) { bd = d; best = b; } }
    if (best && bd < 34 && x > VW * 0.5) { In.ptr[e.pointerId] = best.n; In.press(best.n); return; }
    if (x < VW * 0.5 && !In.stick) { In.ptr[e.pointerId] = 'stick'; In.stick = { id: e.pointerId, x, y, dx: 0, dy: 0 }; }
  },
  move(e) { const s = In.stick; if (!s || s.id !== e.pointerId) return; const x = e.clientX * W2T, y = e.clientY * W2T; s.dx = x - s.x; s.dy = y - s.y; const m = Math.hypot(s.dx, s.dy); if (m > 46) { s.x += s.dx * (1 - 46 / m); s.y += s.dy * (1 - 46 / m); s.dx *= 46 / m; s.dy *= 46 / m; } },
  up(e) { const n = In.ptr[e.pointerId]; if (!n) return; delete In.ptr[e.pointerId]; if (n === 'stick') In.stick = null; else In.release(n); },
  icon(g, n, r) {
    g.strokeStyle = g.fillStyle = '#ffe9c8'; g.lineWidth = r * 0.12; g.lineCap = 'round'; g.lineJoin = 'round'; const k = r / 30; g.save(); g.scale(k, k);
    if (n === 'jump') { line(g, 4.5, -11, 4, 0, -9, 11, 4); line(g, 4.5, 0, -8, 0, 13); }
    if (n === 'atk') { g.fillStyle = '#ffb45a'; g.beginPath(); g.arc(-4, 0, 17, -1.1, 1.1); g.arc(-11, 0, 16, 0.95, -0.95, true); g.fill(); line(g, 3.5, -14, 0, 4, 0); }
    if (n === 'dash') { line(g, 4.5, -12, -8, -3, 0, -12, 8); line(g, 4.5, 1, -8, 10, 0, 1, 8); }
    if (n === 'cast') { g.rotate(Math.PI / 2); flame(g, 0, 8, 17, 0); }
    if (n === 'heal') { g.fillStyle = '#ff7a5a'; heart(g, 0, 0, 13); }
    if (n === 'use') { g.fillStyle = '#ffe9c8'; rrect(g, -13, -11, 26, 17, 6); poly(g, -5, 4, 4, 4, -5, 13); }
    if (n === 'pause') { g.fillRect(-9, -11, 6, 22); g.fillRect(3, -11, 6, 22); }
    if (n === 'map') { line(g, 3.5, -13, -8, -4, -11, 4, -8, 13, -11, 13, 8, 4, 11, -4, 8, -13, 11, -13, -8); line(g, 2.5, -4, -11, -4, 8); line(g, 2.5, 4, -8, 4, 11); }
    if (n === 'diff') { const c = D().color, q = DIFF_ORDER.length - DIFF_ORDER.indexOf(S.diff); for (let i = 0; i < 5; i++) { g.fillStyle = i < q ? c : '#ffffff33'; rrect(g, -14 + i * 6, 9 - i * 4.4, 4.4, 4 + i * 4.4, 1.5); } }
    g.restore();
  },
  draw(g) {
    for (const b of this.top()) { g.globalAlpha = 0.75; g.fillStyle = '#140c1a'; circ(g, b.x, b.y, b.r); g.globalAlpha = 1; g.save(); g.translate(b.x, b.y); this.icon(g, b.n, b.r * 0.92); g.restore(); }
    if (!In.touch) return;
    const f = G.hero.flame;
    for (const b of this.list()) { const dn = In.held[b.n], dim = (b.n === 'cast' && f < sparkCost()) || (b.n === 'heal' && f < 45); g.globalAlpha = dn ? 0.75 : 0.42; g.fillStyle = b.n === 'use' ? '#8a4a24' : dn ? '#5a3324' : '#140c1a'; circ(g, b.x, b.y, b.r * (dn ? 0.94 : 1)); g.globalAlpha = dim ? 0.3 : 0.85; g.strokeStyle = '#ffe9c8'; g.lineWidth = 1.4; g.beginPath(); g.arc(b.x, b.y, b.r * (dn ? 0.94 : 1), 0, TAU); g.stroke(); g.save(); g.translate(b.x, b.y); this.icon(g, b.n, b.r); g.restore(); }
    const s = In.stick, x = s ? s.x : 92, y = s ? s.y : VH - 84; g.globalAlpha = s ? 0.4 : 0.2; g.strokeStyle = '#ffe9c8'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 46, 0, TAU); g.stroke(); g.fillStyle = '#ffe9c8'; circ(g, x + (s ? s.dx : 0), y + (s ? s.dy : 0), 21); g.globalAlpha = 1;
  },
};
const cv = $('c');
cv.addEventListener('pointerdown', e => { e.preventDefault(); Pads.down(e); }); addEventListener('pointermove', e => Pads.move(e)); addEventListener('pointerup', e => Pads.up(e)); addEventListener('pointercancel', e => Pads.up(e));
addEventListener('contextmenu', e => e.preventDefault());

// ---- Heads-up display -------------------------------------------------
function heart(g, x, y, r) { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.8, y - r * 1.15, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.8, y - r * 1.15, x + r * 1.5, y - r * 0.1, x, y + r); g.fill(); }
function txt(g, s, x, y, size, c = '#ffe9c8', al = 'left', font = 'Text', wt = 700) { g.font = `${wt} ${size}px ${font}, sans-serif`; g.textAlign = al; g.lineJoin = 'round'; g.strokeStyle = '#0c0712cc'; g.lineWidth = size * 0.22; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); }
function drawHud(g, dt) {
  const h = G.hero, n = maxHearts(), x0 = 26, gap = Math.min(20, 170 / n), hr = gap < 16 ? 0.8 : 1;
  // Flame orb with the heart row beside it
  const fx = x0 + 18, fy = 34, k = h.flame / S.flameMax; g.fillStyle = '#140c1acc'; circ(g, fx, fy, 22); g.save(); g.beginPath(); g.arc(fx, fy, 18.5, 0, TAU); g.clip(); g.fillStyle = '#3a1c1a'; g.fillRect(fx - 20, fy - 20, 40, 40); const y = fy + 19 - 38 * k; g.fillStyle = '#ff8a2a'; g.beginPath(); g.moveTo(fx - 20, fy + 20); for (let i = -20; i <= 20; i += 4) g.lineTo(fx + i, y + Math.sin(i * 0.3 + G.t * 4) * 1.6); g.lineTo(fx + 20, fy + 20); g.fill(); g.fillStyle = '#ffe08a66'; g.fillRect(fx - 20, fy + 19 - 38 * Math.min(1, 45 / S.flameMax), 40, 1.4); g.restore();
  G.flameWarn = Math.max(0, (G.flameWarn || 0) - dt); g.strokeStyle = G.flameWarn > 0 ? '#ff5a3a' : k * S.flameMax >= 45 ? '#ffe08a' : '#8a5a4a'; g.lineWidth = G.flameWarn > 0 ? 4 : 2.4; g.beginPath(); g.arc(fx, fy, 20.5, 0, TAU); g.stroke();
  for (let i = 0; i < n; i++) { const x = fx + 37 + i * gap, full = i < h.hp; g.fillStyle = '#140c1acc'; heart(g, x, 27, 10.5 * hr); g.fillStyle = full ? (h.hp === 1 && Math.sin(G.t * 8) > 0 ? '#ffd0a0' : '#ff6a4a') : '#4a2c34'; heart(g, x, 27, 8 * hr); if (full) { g.fillStyle = '#ffc8a8'; circ(g, x - 3, 24, 1.8); } }
  g.fillStyle = '#ffd86a'; poly(g, fx + 35, 42, fx + 40, 49, fx + 35, 56, fx + 30, 49); txt(g, S.glims, fx + 46, 54, 15, G.glimT > 0 ? '#fff6cc' : '#ffe9c8'); G.glimT = Math.max(0, (G.glimT || 0) - dt);
  if (G.boss && G.fight) { const b = G.boss, w = Math.min(VW * 0.42, 340), x = VW / 2 - w / 2; G.bossBar = lerp(G.bossBar === undefined ? 1 : G.bossBar, Math.max(0, b.hp / b.max), 0.08); txt(g, b.d.name, VW / 2, 24, 17, '#ffe9c8', 'center', 'Title', 500); g.fillStyle = '#0c0712dd'; rrect(g, x - 3, 31, w + 6, 11, 5); g.fillStyle = '#ffe9c8'; rrect(g, x, 34, w * G.bossBar, 5, 2.5); g.fillStyle = '#ff6a3a'; rrect(g, x, 34, w * Math.max(0, b.hp / b.max), 5, 2.5); }
  if (G.trial) drawTrialHud(g);
  Pads.draw(g);
}
function drawNotes(g, dt) {
  for (const n of G.notes) {
    n.t += dt; const a = clamp(Math.min(n.t * 3, (n.life - n.t) * 2), 0, 1); g.globalAlpha = a;
    if (n.big) { txt(g, n.text, VW / 2, 150, 46, '#ffe0b0', 'center', 'Title', 500); if (n.sub) txt(g, n.sub, VW / 2, 176, 16, '#ffe9c8', 'center', 'Text', 500); }
    else { g.font = '700 16px Text, sans-serif'; const w = Math.min(g.measureText(n.text).width, VW * 0.8), y = Talk.on ? 90 : 88; g.fillStyle = '#140c1acc'; rrect(g, VW / 2 - w / 2 - 16, y - 19, w + 32, 28, 14); txt(g, n.text, VW / 2, y, 16, '#ffe9c8', 'center'); }
    g.globalAlpha = 1;
  }
  G.notes = G.notes.filter(n => n.t < n.life);
}
