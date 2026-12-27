'use strict';
// ---- The big map: places by name, what they sell and the way there ----

// Everything that can stand on the map. path is a 24 by 24 picture.
const CAR_ICON = 'M3 12l2-5c.4-1 1-1.500 2-1.500h10c1 0 1.600.5 2 1.500l2 5v7h-3v-2H6v2H3zM6 11h12l-1.200-3H7.200z';
const KINDS = {
  mission: { name: 'Next mission', short: 'Mission', color: '#f2b51d', dark: true, text: 'The next part of the story.', path: 'M12 2l3 7 7 .6-5.400 4.700L18.300 22 12 17.800 5.700 22l1.700-7.700L2 9.600 9 9z' },
  goal:    { name: 'Your goal', short: 'Goal', color: '#f2b51d', dark: true, text: 'Go here now.', path: 'M10 3h4l-.6 11h-2.800zM10 17h4v4h-4z' },
  gun:     { name: 'Guns and armour', short: 'Guns', color: '#b3261e', text: 'Sells guns, ammo, a bat and armoured vests.', path: GUNS.pistol.icon },
  garage:  { name: 'Car repair and paint', short: 'Repair', color: '#c25a12', text: 'Repairs, paints and tunes the car you drive in. New paint also loses the police.', path: 'M21 7.500a5 5 0 0 1-6.600 4.700L8 18.600a2.100 2.100 0 0 1-3-3l6.400-6.400A5 5 0 0 1 17.500 3l-2.800 2.800.6 2.900 2.900.6z' },
  food:    { name: 'Food', short: 'Food', color: '#1f7a3d', text: 'Eating gives you health back.', path: 'M6 3h1.500v5H9V3h1.500v6a2.500 2.500 0 0 1-1.500 2.300V21H7.500v-9.700A2.500 2.500 0 0 1 6 9zM14 3c2.500 0 4 3 4 7v2h-2v9h-2z' },
  cloth:   { name: 'Clothes', short: 'Clothes', color: '#8e3a80', text: 'Outfits and hats. They only change how you look.', path: 'M8 4L2 8l2.500 4L7 10.500V20h10v-9.500l2.500 1.500L22 8l-6-4a4 4 0 0 1-8 0z' },
  cars:    { name: 'Cars to buy', short: 'Buy cars', color: '#1c5fb0', text: 'Sells cars, bikes, a boat and a helicopter. They stay yours.', path: CAR_ICON },
  estate:  { name: 'Homes and businesses', short: 'Property', color: '#0f6f73', text: 'Homes are extra places to save. Businesses pay you every day.', path: 'M8 7a5 5 0 1 0 4.600 7H15v3h3v-3h4v-4h-9.400A5 5 0 0 0 8 7zM8 10.300a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400z' },
  home:    { name: 'Your home', short: 'Home', color: '#5b4bb5', text: 'Sleep to heal and save the game. Change your clothes and hair.', path: 'M12 3L2 12h3v8h5v-5h4v5h5v-8h3z' },
  sale:    { name: 'Home for sale', short: 'For sale', color: '#6f6a78', text: 'Buy it here to get another place to sleep and save.', path: 'M12 3L2 12h3v8h5v-5h4v5h5v-8h3z' },
  race:    { name: 'Races', short: 'Race', color: '#0e7fa3', text: 'Drive here in a car or on a bike to start. Winning pays money.', path: 'M5 3h2v18H5zM8 4h11l-3 4 3 4H8z' },
  dock:    { name: 'Sell stolen cars', short: 'Sell cars', color: '#4a5a66', text: 'Dock 9 pays you for the cars on its list.', path: 'M3 4h18v4H3zM4 9h16v11H4zM9 11h6v2H9z' },
  mine:    { name: 'Your car', short: 'Your car', color: '#1c5fb0', text: 'You left it here.', path: CAR_ICON },
  mark:    { name: 'Your mark', short: '', color: '#a02fd0', text: 'You set this mark. Follow the line to get there.', path: 'M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7z' },
};
// What the list beside the map offers, in this order.
const FIND = ['mission', 'gun', 'garage', 'food', 'cloth', 'cars', 'estate', 'home', 'race', 'dock'];
const kindSvg = k => `<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${KINDS[k].path}"/></svg>`;
const metres = d => d > 999 ? (d / 1000).toFixed(1) + ' km' : Math.round(d / 10) * 10 + ' m';

const CityMap = {
  AREAS: [['COPPER HILL', -300, -300], ['OLD TOWN', -330, 230], ['KINGFISHER ROW', -20, -60], ['MIDTOWN', -215, -60], ['THE STRAND', -170, 455], ['THE IRONWORKS', 260, -250], ['THE DOCKS', 400, 105], ['LOOKOUT HILLS', 40, -690], ['MARL BAY', 0, 545]],

  open() {
    Menu.page('Map', [], { back: () => Menu.open(), cls: 'mapp' });
    const rows = $('panel').querySelector('.rows'), view = el('div', 'view'), c = this.c = el('canvas'), zoom = el('div', 'zoom'); this.list = el('div', 'find'); this.card = el('div', 'card');
    for (const [t, name, f] of [['+', 'Zoom in', () => this.scale(1.4)], ['−', 'Zoom out', () => this.scale(1 / 1.4)], ['Me', 'Show where I am', () => { this.x = Hero.x; this.z = Hero.z; this.draw(); }]]) { const b = el('button', '', t); b.setAttribute('aria-label', name); b.onclick = f; zoom.append(b); }
    view.append(c, zoom, this.card); rows.append(view, this.list);
    this.ctx = c.getContext('2d'); this.world = Hud.drawWorld(2); this.x = Hero.x; this.z = Hero.z; this.sel = null;
    this.busy = !!(Story.run || Job.on); this.all = Game.blips(true);
    this.k = Math.max(0.55, c.getBoundingClientRect().width / 620); // screen pixels per metre
    this.touch(); this.show(); this.draw();
    if (this.ro) this.ro.disconnect(); this.ro = new ResizeObserver(() => { if (c.isConnected) this.draw(); else { this.ro.disconnect(); this.world = null; } }); this.ro.observe(c);
  },

  // Between metres in the city and pixels on the map as it is shown right now.
  size() { const r = this.c.getBoundingClientRect(); return [r.width, r.height]; },
  at(x, z) { const [w, h] = this.size(); return [w / 2 + (x - this.x) * this.k, h / 2 + (z - this.z) * this.k]; },
  from(e) { const r = this.c.getBoundingClientRect(); return [(e.clientX - r.left - r.width / 2) / this.k + this.x, (e.clientY - r.top - r.height / 2) / this.k + this.z]; },
  scale(f) { this.k = clamp(this.k * f, 0.25, 4); this.draw(); },

  draw() {
    const c = this.c, x = this.ctx, q = Math.min(3, devicePixelRatio || 1), [w, h] = this.size(); if (!w || !h) return;
    this.x = clamp(this.x, MW.x0, MW.x0 + MW.w); this.z = clamp(this.z, MW.z0, MW.z0 + MW.h);
    if (c.width !== Math.round(w * q) || c.height !== Math.round(h * q)) { c.width = Math.round(w * q); c.height = Math.round(h * q); }
    x.setTransform(q, 0, 0, q, 0, 0); x.fillStyle = MAPCOL.water; x.fillRect(0, 0, w, h); const f = (a, b) => this.at(a, b);
    x.drawImage(this.world, ...f(MW.x0, MW.z0), MW.w * this.k, MW.h * this.k);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    const write = (t, a, b, font, fill, edge) => { x.font = font; x.lineWidth = 4; x.strokeStyle = edge; x.strokeText(t, a, b); x.fillStyle = fill; x.fillText(t, a, b); };
    Hud.path(x, f, 6);

    // Important places first, so that their names win when there is no room for all.
    const rank = l => (l === this.sel ? -2 : l[5] ? -1 : FIND.indexOf(l[3]) < 0 ? 5 : FIND.indexOf(l[3])), L = [...this.all].sort((a, b) => rank(a) - rank(b)), R = 12, boxes = [], me = f(Hero.x, Hero.z);
    for (const l of L) { const [a, b] = f(l[0], l[1]); if (l[3]) boxes.push([a - R, b - R, a + R, b + R]); }
    boxes.push([me[0] - 16, me[1] - 16, me[0] + 16, me[1] + 16]);
    for (const l of [...L].reverse()) { const [a, b] = f(l[0], l[1]), shut = this.busy && !l[5]; x.globalAlpha = shut ? 0.5 : 1; if (l === this.sel) { x.beginPath(); x.arc(a, b, R + 6, 0, TAU); x.fillStyle = 'rgba(160,47,208,.35)'; x.fill(); } Hud.icon(x, a, b, l, l[3] ? R : 6); }
    x.globalAlpha = 1; x.font = '700 14px "Barlow Condensed", sans-serif';
    for (const l of L) { const K = KINDS[l[3]]; if (!K || !K.short) continue; const [a, b] = f(l[0], l[1]), m = x.measureText(K.short).width / 2; for (const [p, y] of [[a, b + R + 9], [a, b - R - 9], [a + R + m + 4, b], [a - R - m - 4, b]]) { const t = [p - m - 2, y - 7, p + m + 2, y + 7]; if (boxes.some(o => t[0] < o[2] && t[2] > o[0] && t[1] < o[3] && t[3] > o[1])) continue; boxes.push(t); write(K.short, p, y, '700 14px "Barlow Condensed", sans-serif', '#14181b', '#fffdf6'); break; } }
    for (const [n, a, b] of this.AREAS) { const [p, y] = f(a, b), m = x.measureText(n).width / 2 + 3; if (!boxes.some(o => p - m < o[2] && p + m > o[0] && y - 8 < o[3] && y + 8 > o[1])) write(n, p, y, x.font, '#6b6552', 'rgba(250,246,236,.8)'); }
    x.save(); x.translate(...me); x.rotate(Math.PI - Hero.rot); x.beginPath(); x.moveTo(0, -15); x.lineTo(10, 11); x.lineTo(0, 6); x.lineTo(-10, 11); x.closePath(); x.lineWidth = 5; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = '#14181b'; x.fill(); x.restore();
    write('You', me[0], me[1] - 23, '800 15px "Barlow Condensed", sans-serif', '#14181b', '#fff');
  },

  // Choosing a place sets the mark there. During a mission it only tells you about it.
  pick(l, go) {
    this.sel = l; if (!l[5] && !this.busy || l[3] === 'mission') { Game.way = [l[0], l[1]]; this.route(); } if (go) { this.x = l[0]; this.z = l[1]; const [w, h] = this.size(), d = Math.max(Math.abs(Hero.x - l[0]) / w, Math.abs(Hero.z - l[1]) / h); this.x = (Hero.x + l[0]) / 2; this.z = (Hero.z + l[1]) / 2; this.k = clamp(0.62 / Math.max(d, 1e-3), 0.25, 1.6); }
    this.show(); this.draw();
  },
  route() { this.all = Game.blips(true); if (this.sel) this.sel = this.all.find(l => l[0] === this.sel[0] && l[1] === this.sel[1] && l[3] === this.sel[3]) || null; Hud.routeT = -1; const t = Game.target(); Hud.route = t && dist2(t[0], t[1], Hero.x, Hero.z) > 45 ? City.route(Hero.x, Hero.z, t[0], t[1]) : []; },
  clear() { Game.way = null; this.sel = null; this.route(); this.show(); this.draw(); },

  // The card about the chosen place, and the list of things to look for.
  show() {
    const far = l => dist2(l[0], l[1], Hero.x, Hero.z), s = this.sel || Game.way && this.all.find(l => l[3] === 'mark'), C = this.card; C.innerHTML = ''; C.hidden = !s;
    if (s) { const K = KINDS[s[3]], b = el('button', '', 'Remove mark'); C.append(el('div', '', `<b>${esc(s[4])}</b><em>${metres(far(s))} away</em><p>${esc(this.busy && FIND.includes(s[3]) && s[3] !== 'mission' ? K.text + ' Open again when your mission or job is over.' : K.text)}</p>`)); if (Game.way) { b.onclick = () => { Snd.fx('ui'); this.clear(); }; C.append(b); } }
    const top = this.list.scrollTop; this.list.innerHTML = ''; this.list.append(el('h3', '', 'Tap to find the nearest'));
    for (const k of FIND) { const L = this.all.filter(l => l[3] === k).sort((a, b) => far(a) - far(b)); if (!L.length) continue; const on = this.sel && this.sel[3] === k, b = el('button', on ? 'on' : '', `<i style="background:${KINDS[k].color};color:${KINDS[k].dark ? '#14181b' : '#fff'}">${kindSvg(k)}</i><span>${esc(KINDS[k].name)}</span><em>${metres(far(L[0]))}</em>`); b.onclick = () => { Snd.fx('ui'); const i = this.sel ? L.findIndex(l => l[0] === this.sel[0] && l[1] === this.sel[1]) : -1; this.pick(L[(i + 1) % L.length], true); }; this.list.append(b); }
    this.list.append(el('p', '', 'Tap again for the next one. You can also tap the map to set your own mark.')); this.list.scrollTop = top;
  },

  // Drag to move, pinch or wheel to zoom, tap to choose. A finger may wobble a little during a tap.
  touch() {
    const c = this.c, P = new Map(); let start = null, moved = false, gap = 0;
    c.onpointerdown = e => { c.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) { start = [e.clientX, e.clientY]; moved = false; } else moved = true; gap = 0; };
    c.onpointermove = e => {
      const o = P.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY]; if (!moved && dist2(...n, ...start) < 12) return;
      moved = true; P.set(e.pointerId, n); if (P.size === 1) { this.x -= (n[0] - o[0]) / this.k; this.z -= (n[1] - o[1]) / this.k; } else { const [a, b] = [...P.values()], d = dist2(...a, ...b); if (gap) this.k = clamp(this.k * d / gap, 0.25, 4); gap = d; } this.draw();
    };
    c.onpointerup = c.onpointercancel = e => { P.delete(e.pointerId); gap = 0; };
    // Not on pointerup: the card would open under the finger and its button would get the click.
    c.onclick = e => { if (!moved) this.tap(...this.from(e)); };
    c.onwheel = e => { e.preventDefault(); this.scale(e.deltaY > 0 ? 0.87 : 1.15); };
  },
  tap(x, z) {
    const d = l => dist2(l[0], l[1], x, z) * this.k, hit = this.all.filter(l => KINDS[l[3]] && d(l) < 26).sort((a, b) => d(a) - d(b))[0]; Snd.fx('ui');
    if (hit && hit[3] === 'mark') return this.clear(); if (hit) return this.pick(hit); this.sel = null; Game.way = [x, z]; this.route(); this.show(); this.draw();
  },
};
