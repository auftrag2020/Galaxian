'use strict';
// Buttons, bars, shops, menus and touch input.
const $ = id => document.getElementById(id);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const btn = (html, fn, cls) => { const b = el('button', cls, html); b.onclick = () => { Snd.kick(); Snd.play('ui'); fn(b); }; return b; };
const CLASS_ICON = {
  sword: 'M19.5 2.500l-1 5L9.5 16.500l-2-2L16.5 5.500zM6 13l5 5-1.5 1.5-1.8-1.800L4.5 21 3 19.500l3.3-3.200L4.5 14.500z', hammer: 'M8 3h11v7H8zM5 4.500h2v4H5zM12 11h3v11h-3z', dagger: 'M12 1.500l2.6 5V13H9.400V6.500zM7 14h10v2h-3.600v6h-2.800v-6H7z', spear: 'M21 3l-1.5 6-2.2-1.300L5 21.5 2.5 19 16.3 6.7 15 4.500z', bow: 'M5 2c9 1 14 7 15 17l-2 .3C17 11 13 6 5.3 4.300zM4 4l14.5 16-1.4 1L4 6zM3 21l3-7 4 4z', staff: 'M12 1.500a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM10.8 11h2.400v11.500h-2.400zM6 5.500h1.500a4.5 4.5 0 0 0 9 0H18a6 6 0 0 1-12 0z',
};

// ---- Input: touch, mouse, keyboard and game controllers ----
const Input = {
  keys: {}, down: {}, edge: {}, sx: 0, sy: 0, stickId: null, camId: null, lastCam: -9,
  held(k) { return !!this.down[k]; }, hit(k) { const v = this.edge[k]; this.edge[k] = false; return v; },
  press(k) { if (!this.down[k]) { this.down[k] = true; this.edge[k] = true; setTimeout(() => { this.edge[k] = false; }, 220); } }, release(k) { this.down[k] = false; },
  reset() { this.keys = {}; this.down = {}; this.edge = {}; this.sx = this.sy = 0; this.stickId = this.camId = null; this.drawStick(); },
  move() {
    let x = this.sx, y = this.sy; const K = this.keys; if (K.KeyA || K.ArrowLeft) x -= 1; if (K.KeyD || K.ArrowRight) x += 1; if (K.KeyW || K.ArrowUp) y -= 1; if (K.KeyS || K.ArrowDown) y += 1; if (this.px || this.py) { x += this.px; y += this.py; }
    const m = Math.min(1, Math.hypot(x, y)); return { m, a: G.yaw + Math.atan2(-x, -y), x };
  },
  drawStick() { const s = $('stick'); s.firstElementChild.style.transform = `translate(${this.sx * 44}px,${this.sy * 44}px)`; if (this.stickId === null) { s.style.left = s.style.top = s.style.bottom = ''; s.style.margin = ''; s.style.opacity = ''; s.className = 'rest'; } },
  init() {
    const c = $('gl');
    c.addEventListener('pointerdown', e => {
      Snd.kick(); if (Scene.list) return Scene.tap(); if (UI.talking) return UI.talkNext(); if (G.mode !== 'play') return; c.setPointerCapture && c.setPointerCapture(e.pointerId);
      if (e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.45 && this.stickId === null) { this.stickId = e.pointerId; this.ox = e.clientX; this.oy = e.clientY; const s = $('stick'); s.className = ''; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.style.bottom = 'auto'; s.style.opacity = 1; }
      else if (this.camId === null) { this.camId = e.pointerId; this.cx = e.clientX; this.cy = e.clientY; }
    });
    addEventListener('pointermove', e => {
      if (e.pointerId === this.stickId) { let x = (e.clientX - this.ox) / 48, y = (e.clientY - this.oy) / 48; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; if (m > 1.5) { this.ox += (e.clientX - this.ox) * (1 - 1.5 / m); this.oy += (e.clientY - this.oy) * (1 - 1.5 / m); } } this.sx = x; this.sy = y; this.drawStick(); }
      else if (e.pointerId === this.camId) { const k = 0.0062 * Opt.sens; G.yaw -= (e.clientX - this.cx) * k; G.pitch = clamp(G.pitch + (e.clientY - this.cy) * k * 0.7 * (Opt.invert ? -1 : 1), -0.05, 1.15); this.cx = e.clientX; this.cy = e.clientY; this.lastCam = G.t; }
    });
    const up = e => { if (e.pointerId === this.stickId) { this.stickId = null; this.sx = this.sy = 0; this.drawStick(); } if (e.pointerId === this.camId) this.camId = null; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    document.querySelectorAll('#pad button').forEach(b => { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture && b.setPointerCapture(e.pointerId); b.classList.add('down'); Snd.kick(); this.press(k); }); const r = () => { b.classList.remove('down'); this.release(k); }; b.addEventListener('pointerup', r); b.addEventListener('pointercancel', r); });
    const KEY = { KeyJ: 'attack', Space: 'jump', ShiftLeft: 'roll', ShiftRight: 'roll', KeyL: 'roll', KeyK: 'skill', KeyR: 'skill', KeyQ: 'potion' };
    addEventListener('keydown', e => { if (e.repeat) return; Snd.kick(); if (Scene.list) { if (e.code === 'Escape') Scene.end(); else if (['Space', 'Enter', 'KeyE', 'KeyJ'].includes(e.code)) Scene.tap(); return; } if (UI.talking) { if (['Space', 'Enter', 'KeyE', 'KeyJ', 'Escape'].includes(e.code)) UI.talkNext(); return; } if (e.code === 'Escape' || e.code === 'KeyP') { mobileBack(); return; } if (G.mode !== 'play') return; this.keys[e.code] = true; if (KEY[e.code]) { e.preventDefault(); this.press(KEY[e.code]); } if (e.code === 'KeyE') G.use(); if (e.code === 'KeyI') UI.shop('pack'); });
    addEventListener('keyup', e => { this.keys[e.code] = false; if (KEY[e.code]) this.release(KEY[e.code]); }); addEventListener('blur', () => this.reset()); addEventListener('contextmenu', e => e.preventDefault());
    c.addEventListener('wheel', e => { G.zoom = clamp(G.zoom + Math.sign(e.deltaY) * 0.7, 4.5, 13); }, { passive: true });
  },
  pads: {},
  pad() { // game controllers
    this.px = this.py = 0; const p = navigator.getGamepads && [...navigator.getGamepads()].find(q => q && q.connected); if (!p) return; const dz = v => Math.abs(v) > 0.18 ? v : 0; this.px = dz(p.axes[0] || 0); this.py = dz(p.axes[1] || 0);
    const rx = dz(p.axes[2] || 0), ry = dz(p.axes[3] || 0); if (rx || ry) { G.yaw -= rx * 0.045; G.pitch = clamp(G.pitch + ry * 0.03, -0.05, 1.15); this.lastCam = G.t; }
    const M = { 0: 'jump', 1: 'roll', 2: 'attack', 3: 'skill', 4: 'potion', 5: 'attack', 7: 'skill' }; p.buttons.forEach((b, i) => { const was = this.pads[i]; if (b.pressed && !was) { if (Scene.list) Scene.tap(); else if (UI.talking) UI.talkNext(); else if (i === 9) mobileBack(); else if (i === 0 && G.near) G.use(); else if (M[i] && G.mode === 'play') this.press(M[i]); } if (!b.pressed && was && M[i]) this.release(M[i]); this.pads[i] = b.pressed; });
  },
};

const UI = {
  nums: [], talking: null, say_t: 0, cache: {},
  set(id, v) { if (this.cache[id] !== v) { this.cache[id] = v; $(id).innerHTML = v; } },
  init() {
    $('bPause').onclick = () => { Snd.play('ui'); this.pause(); }; $('bDiff').onclick = () => { Snd.play('ui'); this.pause('diff'); }; $('bUse').onclick = () => G.use(); $('skip').onclick = () => { Snd.play('ui'); Scene.end(); };
    const c = this.over = $('over'), fit = () => { const d = Math.min(devicePixelRatio || 1, 2); c.width = innerWidth * d; c.height = innerHeight * d; this.d = d; $('pad').style.setProperty('--pad', clamp(innerHeight / 400, 0.82, 1.25)); if (G.r) G.fit(); }; addEventListener('resize', fit); fit(); Input.drawStick();
  },
  num(x, y, z, t, color, big) { if (this.nums.length > 40) this.nums.shift(); this.nums.push({ x, y, z, t: String(t), color, big, a: 0, dx: rnd(-14, 14) }); },
  flash() { const h = $('hurt'); h.style.transition = 'none'; h.style.opacity = 0.9; requestAnimationFrame(() => { h.style.transition = 'opacity .5s'; h.style.opacity = 0; }); },
  toast(html) { const box = $('toasts'); if ([...box.children].some(c => c.innerHTML === html)) return; const d = el('div', '', html); box.append(d); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => { d.style.opacity = 0; setTimeout(() => d.remove(), 400); }, 2600 + html.length * 28); },
  say(who, text) { this.toast(`<b>${who}:</b> ${text}`); Snd.play('light'); },
  coinPop() { const c = $('coins'); c.classList.add('pop'); clearTimeout(this.cp); this.cp = setTimeout(() => c.classList.remove('pop'), 180); },
  caption(who, text, full) { const c = $('cap'); if (text === null || text === undefined) { c.hidden = true; return; } c.hidden = false; c.className = who ? '' : 'tell'; c.children[0].textContent = who || ''; c.children[0].hidden = !who; c.children[1].textContent = text; c.children[2].style.visibility = full ? 'visible' : 'hidden'; },
  card(a, b) { const c = $('card'); clearTimeout(this.ct); if (!a) { c.classList.remove('on'); return; } c.children[0].textContent = a; c.children[1].textContent = b || ''; c.classList.add('on'); },
  cardFor(a, b, ms) { this.card(a, b); this.ct = setTimeout(() => this.card(null), ms); },
  talk(lines, done) { this.talking = { lines, i: 0, done }; G.mode = 'talk'; Input.reset(); document.body.classList.add('menu'); this.caption(lines[0][0], lines[0][1], true); Snd.play('text'); },
  talkNext() { const t = this.talking; if (!t) return; t.i++; Snd.play('text'); if (t.i < t.lines.length) this.caption(t.lines[t.i][0], t.lines[t.i][1], true); else { this.talking = null; this.caption(null, null); document.body.classList.remove('menu'); G.mode = 'play'; if (t.done) t.done(); } },
  // ---- the bars and markers drawn while playing ----
  dial() { const n = shardCount(); if (this.dn === n) return; this.dn = n; const c = $('sunDial').getContext('2d'); c.clearRect(0, 0, 132, 132); c.save(); c.translate(66, 66); for (let i = 0; i < 4; i++) { c.save(); c.rotate(-Math.PI / 2 + i * Math.PI / 2); c.beginPath(); c.moveTo(3, 3); c.arc(3, 3, 56, 0.04, Math.PI / 2 - 0.04); c.closePath(); c.fillStyle = i < n ? '#ffcf4a' : 'rgba(255,233,168,.42)'; c.fill(); c.lineWidth = 3; c.strokeStyle = i < n ? '#fff3c4' : 'rgba(18,22,47,.75)'; c.stroke(); c.restore(); } c.restore(); },
  hud(dt) {
    const h = G.hero, st = h.stats(), W = G.world; this.dial(); this.set('lvl', String(S.lvl)); $('hp').children[0].style.transform = `scaleX(${clamp(S.hp / st.hp, 0, 1)})`; const hp = Math.ceil(S.hp) + ' / ' + st.hp; if (this.cache.hp !== hp) { this.cache.hp = hp; $('hp').children[1].textContent = hp; }
    $('xp').children[0].style.transform = `scaleX(${S.lvl >= MAX_LVL ? 1 : clamp(S.xp / xpNeed(S.lvl), 0, 1)})`; this.set('coins', S.coins.toLocaleString('en')); $('guard').hidden = !(st.guard && h.guardT <= 0);
    const D = Diff(); if (this.cache.d !== S.diff) { this.cache.d = S.diff; $('bDiff').textContent = D.name; $('bDiff').style.color = D.color; } if (this.cache.w !== S.eq.weapon) { this.cache.w = S.eq.weapon; $('bAttack').innerHTML = `<svg viewBox="0 0 24 24"><path d="${CLASS_ICON[st.w.cls]}"/></svg>`; }
    const p = $('bPotion').children[1]; if (p.textContent !== String(S.potions)) p.textContent = S.potions; const cd = clamp(h.skillCd / h.skillMax, 0, 1); $('bSkill').children[1].style.background = cd > 0 ? `conic-gradient(rgba(10,12,34,.78) ${cd * 360}deg, transparent 0)` : 'none';
    this.set('goal', G.goalText()); const u = $('bUse'), near = G.near; if (near) { if (this.cache.use !== near.label) { this.cache.use = near.label; u.textContent = near.label; } } if (u.hidden !== !near) u.hidden = !near;
    const b = G.boss; const show = !!(b && b.fight && !b.dead); if ($('boss').hidden === show) $('boss').hidden = !show; if (show) { const e = $('boss'); if (e.children[0].textContent !== b.info.name) e.children[0].textContent = b.info.name; e.children[1].firstChild.style.transform = `scaleX(${clamp(b.hp / b.max, 0, 1)})`; }
    this.overlay(dt); this.map();
  },
  project(x, y, z) { _v.set(x, y, z).project(G.cam); return _v.z > 1 ? null : [(_v.x + 1) / 2 * innerWidth, (1 - _v.y) / 2 * innerHeight]; },
  overlay(dt) {
    const c = this.over.getContext('2d'); c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, innerWidth, innerHeight); if (G.mode !== 'play') { this.nums = []; return; }
    for (const f of G.foes) { if (f.dead || f.boss || f.hidden || !(f.seen > 0 || (f.isRift && !f.shielded))) continue; const p = this.project(f.x, f.y + f.height + 0.35, f.z); if (!p) continue; const w = f.isRift ? 74 : 44; c.fillStyle = 'rgba(12,14,38,.75)'; c.fillRect(p[0] - w / 2, p[1], w, 6); c.fillStyle = f.isRift ? '#b98aff' : '#ff7d5a'; c.fillRect(p[0] - w / 2 + 1, p[1] + 1, (w - 2) * clamp(f.hp / f.max, 0, 1), 4); }
    c.textAlign = 'center'; c.lineJoin = 'round'; for (const n of this.nums) { n.a += dt; const p = this.project(n.x, n.y + n.a * 1.2, n.z); if (!p) continue; const s = (n.big ? 27 : 20) * (n.a < 0.1 ? 0.6 + n.a * 5 : 1); c.globalAlpha = clamp(2.4 - n.a * 2.6, 0, 1); c.font = `900 ${s}px Overlock`; c.lineWidth = 4; c.strokeStyle = 'rgba(12,14,38,.85)'; c.strokeText(n.t, p[0] + n.dx, p[1]); c.fillStyle = n.color; c.fillText(n.t, p[0] + n.dx, p[1]); } c.globalAlpha = 1; this.nums = this.nums.filter(n => n.a < 0.92);
    const g = G.goal; if (g && !(G.boss && G.boss.fight)) { // points the way to the next thing to do
      const h = G.hero, d = dist2(h.x, h.z, g.x, g.z); if (d > 13) { let p = this.project(g.x, G.world.height(g.x, g.z) + 4.4, g.z), W = innerWidth, H = innerHeight; if (!p || p[0] < 50 || p[0] > W - 50 || p[1] < 78 || p[1] > H - 60) { const a = angDiff(G.yaw, Math.atan2(g.x - h.x, g.z - h.z)), ax = -Math.sin(a), ay = -Math.cos(a), k = Math.min((W / 2 - 60) / Math.abs(ax || 1e-3), (H / 2 - 82) / Math.abs(ay || 1e-3)); p = [W / 2 + ax * k, H / 2 + ay * k + 10]; }
        c.save(); c.translate(p[0], p[1]); c.rotate(Math.PI / 4); c.fillStyle = '#ffcf4a'; c.strokeStyle = 'rgba(12,14,38,.8)'; c.lineWidth = 3; c.beginPath(); c.rect(-7, -7, 14, 14); c.stroke(); c.fill(); c.restore(); c.font = '900 14px Overlock'; c.lineWidth = 3.5; c.strokeStyle = 'rgba(12,14,38,.8)'; c.strokeText(Math.round(d) + ' m', p[0], p[1] + 25); c.fillStyle = '#fff3cc'; c.fillText(Math.round(d) + ' m', p[0], p[1] + 25); } }
  },
  map() {
    const c = $('map').getContext('2d'), W = G.world, h = G.hero, R = 104, k = R / (W.R + 4), X = (x, z) => { const s = Math.sin(-G.yaw), q = Math.cos(-G.yaw); const rx = x * q + z * s, rz = -x * s + z * q; return [110 - rx * k, 110 - rz * k]; };
    c.clearRect(0, 0, 220, 220); c.fillStyle = 'rgba(18,22,47,.62)'; c.beginPath(); c.arc(110, 110, 107, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,233,168,.35)'; c.lineWidth = 9; c.lineCap = 'round'; for (const [a, b] of W.paths) { c.beginPath(); c.moveTo(...X(...a)); c.lineTo(...X(...b)); c.stroke(); }
    const dot = (x, z, col, r) => { const p = X(x, z); c.fillStyle = col; c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.fill(); }; if (W.arena) { const p = X(W.arena.x, W.arena.z); c.strokeStyle = G.bossGone ? '#ffcf4a' : '#ff7d5a'; c.lineWidth = 5; c.beginPath(); c.arc(p[0], p[1], W.arena.r * k, 0, TAU); c.stroke(); }
    for (const s of G.spots) if (s.dot && !(s.gone && s.gone())) dot(s.x, s.z, s.dot, 7); for (const f of G.foes) if (f.isRift) dot(f.x, f.z, f.closed ? '#ffcf4a' : '#b98aff', 11); else if (!f.dead && f.alert) dot(f.x, f.z, '#ff7d5a', 5);
    const p = X(h.x, h.z), a = angDiff(G.yaw, h.yaw); c.save(); c.translate(p[0], p[1]); c.rotate(-a); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -14); c.lineTo(10, 11); c.lineTo(0, 5); c.lineTo(-10, 11); c.fill(); c.restore();
  },
  // ---- panels ----
  open(cls) { this.card(null); const p = $('panel'); p.className = cls || ''; p.innerHTML = ''; p.hidden = false; p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; G.mode = 'menu'; Input.reset(); document.body.classList.add('menu'); return p; },
  close() { $('panel').hidden = true; document.body.classList.remove('menu'); if (this.preview) { this.preview = null; G.hero.dress(); } G.mode = 'play'; Input.reset(); saveNow(); },
  head(p, title, extra) { const h = el('header'), purse = el('span', 'purse', '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8.5"/></svg>' + S.coins.toLocaleString('en')); h.append(el('h1', '', title)); if (extra) h.append(extra); h.append(purse, btn('<svg viewBox="0 0 24 24"><path d="M5 3l7 7 7-7 2 2-7 7 7 7-2 2-7-7-7 7-2-2 7-7-7-7z"/></svg>', () => this.close(), 'x')); p.append(h); return purse; },
  tabs(list, cur, fn) { const t = el('div', 'tabs'); list.forEach(([k, n]) => t.append(btn(n, () => fn(k), k === cur ? 'on' : ''))); return t; },
  // Weapon, armour and charm shops, and your own pack, are the same screen with different shelves.
  shop(kind, tab, sel) {
    const K = { weapons: ["Brunna's Weapons", [['weapon', 'Weapons']]], armour: ["Osric's Armour", [['body', 'Armour'], ['helm', 'Helmets'], ['shield', 'Shields']]], charms: ["Pim's Charms and Potions", [['charm', 'Charms']]], pack: ['Your gear', [['weapon', 'Weapons'], ['body', 'Armour'], ['helm', 'Helmets'], ['shield', 'Shields'], ['charm', 'Charms']]] }[kind]; tab = tab || K[1][0][0];
    const fresh = $('panel').hidden, p = $('panel'), keep = p.querySelector('.scroll') ? p.querySelector('.scroll').scrollTop : 0; if (fresh) this.open(); else p.innerHTML = ''; this.preview = this.preview || { ...S.eq }; this.head(p, K[0], K[1].length > 1 && kind !== 'pack' ? this.tabs(K[1], tab, t => this.shop(kind, t)) : null); if (kind === 'pack') p.append(this.tabs(K[1], tab, t => this.shop(kind, t)));
    let list = Object.values(ITEMS).filter(i => i.slot === tab && (kind === 'pack' ? i.id in S.own : true)); if (kind === 'charms') list = [{ id: 'potion', slot: 'potion', name: 'Healing Potion', price: 20 + shardCount() * 15, need: 0, icon: '#ff6d7a', text: 'Heals half of your health. You can carry 9.' }, ...list];
    const cur = list.find(i => i.id === (sel || S.eq[tab])) || list[0], grid = el('div', 'grid scroll'), n = shardCount();
    for (const it of list) { const own = it.id in S.own, lock = !own && it.need > n, b = btn('', () => { this.shop(kind, tab, it.id); }, 'item' + (it === cur ? ' sel' : '') + (lock ? ' locked' : '')); b.append(this.thumb(it), el('span', '', it.name)); b.append(S.eq[it.slot] === it.id ? el('small', 'own', 'Wearing') : own ? el('small', 'own', 'Owned' + (S.own[it.id] ? ' +' + S.own[it.id] : '')) : lock ? el('small', 'lock', it.need + (it.need > 1 ? ' sun pieces' : ' sun piece')) : el('small', '', it.price)); if (it.slot === 'weapon' && S.eq.weapon === it.id) b.lastChild.textContent = 'Holding'; grid.append(b); }
    if (!list.length) grid.append(el('p', '', tab === 'shield' ? "You don't own a shield yet. Osric sells them in Lanternhold." : "You don't own a charm yet. Pim sells them in Lanternhold.")); p.append(grid); if (fresh) { const q = grid.querySelector('.sel'); if (q) grid.scrollTop = q.offsetTop - grid.offsetTop - 8; } else grid.scrollTop = keep; if (cur) p.append(this.detail(cur, kind, tab)); this.tryOn(cur);
  },
  detail(it, kind, tab) {
    const d = el('div', 'detail'), L = el('div'), A = el('div', 'acts'), own = it.id in S.own, up = S.own[it.id] || 0, eq = S.eq[it.slot], on = eq === it.id, again = () => this.shop(kind, tab, it.id); L.append(el('h2', '', it.name + (up ? ' +' + up : '')));
    const diff = (a, b) => { const v = Math.round(a) - Math.round(b); return v > 0 ? ` <span class="up">+${v}</span>` : v < 0 ? ` <span class="dn">${v}</span>` : ''; };
    if (it.slot === 'weapon') { const C = CLASSES[it.cls], a = calcStats({ ...S.eq, weapon: it.id }), b = calcStats(); L.append(el('p', 'stats', `${C.name}. Damage ${Math.round(a.dmg)}${on ? '' : diff(a.dmg, b.dmg)}, ${(1 / C.time).toFixed(1)} hits a second`), el('p', '', (it.el ? `${ELEMENTS[it.el].name}: ${ELEMENTS[it.el].text} ` : '') + `<b>${C.skill}:</b> ${C.skillText}`)); }
    else if (it.slot === 'charm' || it.slot === 'potion') L.append(el('p', '', it.text)); else { const v = itemDef(it), w = eq ? itemDef(ITEMS[eq]) : 0; L.append(el('p', 'stats', `Defence ${v}${on ? '' : diff(v, w)}`), el('p', '', it.text + (it.set && it.set !== 'travel' ? ` ${SETS[it.set].text}.` : ''))); }
    const pay = (n, fn) => { if (S.coins < n) { Snd.play('no'); this.toast(`You need ${n - S.coins} more coins.`); return; } S.coins -= n; fn(); saveNow(); again(); };
    if (it.slot === 'potion') { const b = btn(`Buy for ${it.price}`, () => pay(it.price, () => { S.potions++; Snd.play('buy'); }), 'main'); b.disabled = S.potions >= 9; A.append(b, el('p', '', `You have ${S.potions}.`)); }
    else if (own) {
      if (!on) A.append(btn(it.slot === 'weapon' ? 'Use this' : 'Wear this', () => { S.eq[it.slot] = it.id; this.preview = { ...S.eq }; Snd.play('buy'); saveNow(); again(); }, 'main')); else if (it.slot === 'shield' || it.slot === 'charm') A.append(btn('Take off', () => { S.eq[it.slot] = ''; this.preview = { ...S.eq }; again(); }));
      if (it.slot !== 'charm' && kind !== 'pack') { if (up < MAX_UP) A.append(btn(`Upgrade, ${upCost(it)}`, () => pay(upCost(it), () => { S.own[it.id] = up + 1; Snd.play('forge'); }), on ? 'main' : '')); else A.append(el('p', '', 'Fully upgraded')); }
    } else if (it.need > shardCount()) A.append(el('p', '', `Win back ${it.need} sun ${it.need > 1 ? 'pieces' : 'piece'} first.`)); else A.append(btn(`Buy for ${it.price}`, () => pay(it.price, () => { S.own[it.id] = 0; S.eq[it.slot] = it.id; this.preview = { ...S.eq }; Snd.play('buy'); G.previewSpin = 0; }), 'main'));
    d.append(L, A); return d;
  },
  tryOn(it) { const eq = { ...S.eq }; if (it && it.slot in eq) eq[it.slot] = it.id; this.preview = eq; const h = G.hero; freeRig(h.rig); h.rig = heroModel(eq); G.world.scene.add(h.rig.root); h.atk = null; h.sync(); },
  thumbs: {},
  thumb(it) { // small pictures of every item, drawn once with their own little renderer
    const c = el('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); if (this.thumbs[it.id]) { x.drawImage(this.thumbs[it.id], 0, 0); return c; }
    const T = this.tr || (this.tr = (() => { const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(128, 128, false); r.setClearAlpha(0); const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 30), d = new THREE.DirectionalLight('#fff4dc', 3); d.position.set(-2, 3, 4); s.add(new THREE.HemisphereLight('#dfe4ff', '#7a6a8a', 2.2), d); return { r, s, cam }; })());
    const g = grp(T.s); let sz = 1, cy = 0; if (it.slot === 'weapon') { g.add(mk(weaponParts(it))); g.rotation.set(0, it.cls === 'bow' ? -1.2 : 0.35, -0.72); } else if (it.slot === 'shield') { g.add(mk(shieldParts(it))); g.rotation.set(0.1, -0.5, 0); } else if (it.slot === 'helm') { g.add(mk([['box', [0.29, 0.3, 0.28], [0, 0.17, 0], SKIN], ...FACE, ...HELMS[it.id]])); g.rotation.y = 0.55; } else if (it.slot === 'body') { const r = heroModel({ weapon: 'farmblade', helm: 'travelhood', body: it.id }); r.weapon.visible = false; r.head.visible = false; r.lL.up.visible = r.lR.up.visible = false; poseHuman(r, { t: 0 }); g.add(r.root); g.rotation.y = 0.45; } else if (it.id === 'potion') g.add(mk([['ball', [0.4, 1], [0, 0, 0], '#ff6d7a'], ['cyl', [0.14, 0.18, 0.4, 7], [0, 0.45, 0], '#ffc8cc'], ['cyl', [0.17, 0.17, 0.14, 7], [0, 0.68, 0], '#8a5f3c']]));
    else { const C = it.icon, P = { locket: [['oct', [0.45], [0, 0, 0], C, { s: [1, 1.1, 0.5] }], ['tor', [0.62, 0.05, 14], [0, 0.25, -0.1], '#ffcf4a']], luckycoin: [['cyl', [0.6, 0.6, 0.12, 14], [0, 0, 0], '#ffcf4a', { r: [Math.PI / 2, 0, 0] }], ['cone', [0.3, 0.5, 4], [0, 0, 0.08], '#c98a24', { s: [1, 1, 0.2] }]], feather: [['cone', [0.24, 1.3, 4], [0, 0.1, 0], C, { s: [1, 1, 0.2], r: [0, 0, -0.5] }], ['cyl', [0.03, 0.04, 1.5, 5], [-0.1, -0.1, 0.04], '#f3f0ff', { r: [0, 0, -0.5] }]], powerring: [['tor', [0.45, 0.1, 16], [0, -0.1, 0], '#d9b65a'], ['oct', [0.24], [0, 0.45, 0], C]], wolffang: [['cone', [0.24, 1, 5], [0, -0.1, 0], C, { r: [Math.PI, 0, 0.25] }], ['cyl', [0.26, 0.24, 0.2, 6], [0.13, 0.42, 0], '#8a5f3c', { r: [0, 0, 0.25] }]], hourglass: [['cone', [0.34, 0.55, 8], [0, 0.26, 0], C, { r: [Math.PI, 0, 0] }], ['cone', [0.34, 0.55, 8], [0, -0.26, 0], C], ['cyl', [0.42, 0.42, 0.1, 8], [0, 0.56, 0], '#d9b65a'], ['cyl', [0.42, 0.42, 0.1, 8], [0, -0.56, 0], '#d9b65a']] }[it.id]; g.add(mk(P)); g.rotation.set(0.15, 0.5, 0); }
    g.updateMatrixWorld(true); const lo = [9, 9], hi = [-9, -9]; g.traverseVisible(o => { if (!o.geometry) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); lo[0] = Math.min(lo[0], _v.x); hi[0] = Math.max(hi[0], _v.x); lo[1] = Math.min(lo[1], _v.y); hi[1] = Math.max(hi[1], _v.y); } });
    sz = Math.max(hi[0] - lo[0], hi[1] - lo[1]); cy = (lo[1] + hi[1]) / 2; const cx = (lo[0] + hi[0]) / 2, z = sz * 2.05 + 0.4; T.cam.position.set(cx, cy, z); T.cam.lookAt(cx, cy, 0); T.r.render(T.s, T.cam); T.s.remove(g); const k = el('canvas'); k.width = k.height = 128; k.getContext('2d').drawImage(T.r.domElement, 0, 0); this.thumbs[it.id] = k; x.drawImage(k, 0, 0); return c;
  },
  worldMap() {
    const p = this.open('wide'); this.head(p, 'Where do you want to go?'); const L = el('div', 'lands');
    const art = { meadow: 'M0 74q25-14 50-4t50-6v36H0zM16 70v-14M13 56h6l-3-8z', desert: 'M0 78l18-22 14 14 20-30 26 38 22-10v32H0z', frost: 'M0 80l14-26 10 16 16-38 18 36 12-18 30 30v20H0z', forge: 'M0 84l26-14 16-32h14l18 34 26 10v18H0z', citadel: 'M20 64V44h8v8h8V26l7-12 7 12v26h8v-8h8v20l-22 26z' };
    LANDS.forEach((id, i) => { const g = REGIONS[id], open = landOpen(id), r = S.reg[id], b = btn(`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${art[id]}" fill="${g.ground[r && r.boss ? 1 : 0]}" stroke="${g.ground[1]}" stroke-width="1"/></svg><h2>${g.name}</h2><p>${g.sub}</p><small>${!open ? 'Beat ' + BOSSES[REGIONS[LANDS[i - 1]].boss].name + ' first' : r && r.boss ? 'Daylight is back' : r ? `Night rifts closed: ${r.rifts.filter(Boolean).length} of 3` : 'New'}</small>`, () => { this.close(); G.load(id); }, 'land'); const k = r && r.boss ? 1 : 0; b.style.setProperty('--bg', `linear-gradient(${g.top[k]}, ${g.hor[k]} 75%)`); b.disabled = !open; L.append(b); }); p.append(L);
  },
  pause(focus) {
    const p = this.open('wide'); this.head(p, 'Paused'); const C = el('div', 'cols'), m = el('div', 'menu scroll'), d = el('div', 'diffs scroll'); const inTown = G.world.id === 'town';
    m.append(btn('Keep playing', () => this.close(), 'main'), btn('Your gear', () => { this.close(); this.shop('pack'); })); if (!inTown) m.append(btn('Go back to Lanternhold', () => { this.close(); G.load('town'); }));
    const tog = (label, get, set) => { const b = btn('', () => { set(); draw(); saveNow(); }, 'set'), draw = () => { b.innerHTML = `<span>${label}</span><span>${get()}</span>`; }; draw(); m.append(b); };
    tog('Music', () => Opt.music ? 'On' : 'Off', () => { Opt.music = !Opt.music; Snd.mute(); }); tog('Sounds', () => Opt.sound ? 'On' : 'Off', () => { Opt.sound = !Opt.sound; }); tog('Graphics', () => Opt.high ? 'High' : 'Fast', () => { Opt.high = !Opt.high; G.quality(); }); tog('Camera speed', () => ({ 0.6: 'Slow', 1: 'Normal', 1.6: 'Fast' })[Opt.sens], () => { Opt.sens = Opt.sens === 1 ? 1.6 : Opt.sens === 1.6 ? 0.6 : 1; }); m.append(btn('Save and go to the title screen', () => { this.close(); G.title(); }));
    d.append(el('p', '', 'Difficulty. Change it whenever you like, even in a boss fight.')); for (const k in DIFFS) { const D = DIFFS[k], b = btn(`<b>${D.name}</b><small>${D.text}</small>`, () => { S.diff = k; saveNow(); [...d.querySelectorAll('button')].forEach(q => q.classList.toggle('on', q === b)); }, k === S.diff ? 'on' : ''); b.style.setProperty('--c', D.color); d.append(b); }
    C.append(m, d); p.append(C);
  },
  jobs() {
    const p = this.open(); this.head(p, 'Bounty board'); const box = el('div', 'scroll'); p.append(box); const B = S.bounty;
    if (B) { const done = B.have >= B.n, j = el('div', 'job'); j.append(el('div', '', `<h2>${FOES[B.kind].name} hunt</h2><p>${Math.min(B.have, B.n)} of ${B.n} beaten in ${REGIONS[B.land].name}</p>`)); j.append(done ? btn(`Collect ${B.coins}`, () => { S.coins += B.coins; S.bounty = null; S.offer = (S.offer || 0) + 1; Snd.play('buy'); saveNow(); this.jobs(); }, 'main') : btn('Give up', () => { S.bounty = null; this.jobs(); })); box.append(j); return; }
    const lands = LANDS.filter(landOpen), R = seeded((S.offer || 0) * 31 + lands.length); for (let i = 0; i < 3; i++) { const land = lands[Math.floor(R() * lands.length)], g = REGIONS[land], kind = g.foes[Math.floor(R() * g.foes.length)], n = 5 + Math.floor(R() * 3) * 2, coins = Math.round(n * TIER[g.tier].coin * 1.5 / 5) * 5, j = el('div', 'job'); j.append(el('div', '', `<h2>${FOES[kind].name} hunt</h2><p>Beat ${n} in ${g.name}. Reward: ${coins} coins</p>`), btn('Take it', () => { S.bounty = { kind, land, n, have: 0, coins }; this.close(); this.toast(`Bounty taken: beat ${n} of these: ${FOES[kind].name}.`); }, 'main')); box.append(j); }
  },
  titleScreen(has) {
    const t = $('title'); t.innerHTML = ''; t.hidden = false; t.append(el('h1', '', 'Last<br>Daylight'), el('p', '', 'The sun is broken. Arm yourself, find its four pieces and bring back the morning.')); const r = el('div', 'row'), start = () => { t.hidden = true; };
    if (has) r.append(btn('Continue', () => { start(); G.load('town'); }, 'main')); let sure = false; r.append(btn('New game', b => { if (has && !sure) { sure = true; b.textContent = 'Erase your save and start again?'; return; } start(); G.newGame(); }, has ? '' : 'main')); t.append(r);
  },
};
const _v = new THREE.Vector3();
