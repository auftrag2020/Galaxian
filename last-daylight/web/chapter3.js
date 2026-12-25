'use strict';
// Chapter 3, "The One Who Tells It": the voice that has told the whole story does not want it to
// end, so it rewrites the game. pages.js holds the games on its pages. This file holds the book in
// town, the story scenes and the fight against the Narrator.

// A big open book with a face on its pages. Used for the boss and, much smaller, for the lectern.
function bookModel(sc = 1) {
  const mat = MAT.clone(), M = p => mk(p, mat), root = grp(null), r = { type: 'book', root, mat, sc, height: 4.9 * sc }; r.body = grp(root, 0, 2.7, 0); const cov = '#5c2347', pg = '#f4ecd8', ink = '#2b1f3a';
  r.half = [1, -1].map(s => { const h = grp(r.body, 0, 0, 0); h.add(M([['box', [1.95, 2.9, 0.14], [s * 0.98, 0, 0], cov], ['box', [1.8, 2.66, 0.24], [s * 0.93, 0, 0.18], pg], ['box', [0.3, 0.3, 0.18], [s * 1.82, 1.3, 0], '#ffcf4a'], ['box', [0.3, 0.3, 0.18], [s * 1.82, -1.3, 0], '#ffcf4a'], ...[...Array(5).keys()].map(i => ['box', [1.4 - (i % 2) * 0.35, 0.05, 0.02], [s * 0.95, -0.35 - i * 0.2, 0.31], '#b8a890']), ['box', [1.4, 0.05, 0.02], [s * 0.95, 1.12, 0.31], '#b8a890']]));
    const eye = grp(h, s * 0.9, 0.45, 0.32); eye.add(M([['ball', [0.36, 2], [0, 0, 0], ink, { s: [0.85, 1.15, 0.2] }], ['ball', [0.11, 1], [0.08, 0.14, 0.07], '#fff6cf', { s: [1, 1, 0.4], glow: true }]])); const brow = grp(h, s * 0.9, 0.96, 0.36); brow.add(M([['box', [0.72, 0.13, 0.05], [0, 0, 0], ink]])); return { h, eye, brow, s }; });
  r.leaves = [0, 1, 2].map(() => { const l = grp(r.body, 0, 0, 0.3); l.add(M([['box', [1.6, 2.5, 0.02], [0.8, 0, 0], '#fff8e8']])); return l; }); r.body.add(M([['box', [0.26, 2.9, 0.2], [0, 0, -0.06], cov], ['box', [0.2, 1.3, 0.05], [0, -1.9, 0.1], '#c4483c'], ['box', [0.62, 0.1, 0.05], [0, -0.12, 0.42], ink]]));
  r.weapon = grp(r.body, 2.7, 0.1, 0.7); r.weapon.add(M([['cone', [0.07, 0.34, 5], [0, -0.95, 0], ink, { r: [Math.PI, 0, 0] }], ['cyl', [0.045, 0.06, 1.3, 5], [0, -0.2, 0], '#f3f0ff'], ['cone', [0.42, 2.2, 4], [0.1, 0.9, 0], '#dcd4f4', { s: [1, 1, 0.12], r: [0, 0, -0.12] }]]));
  r.halo = grp(r.body, 0, 0, -0.5); [...'ONCEUPONATIME'].forEach((c, i) => { const w = wordMesh(c, 0.085, i % 2 ? '#ffd98a' : '#ff9a7a', 1.2, { glow: true }); w.position.set(Math.sin(i * TAU / 13) * 2.75, Math.cos(i * TAU / 13) * 2.45, 0); r.halo.add(w); }); root.scale.setScalar(sc); return r;
}
function poseBook(r, p) {
  const a = p.atk ? p.atk.k : 0, wind = step01(0, 0.35, a) * (1 - step01(0.4, 0.55, a)), out = a > 0.38 ? 1 - step01(0.45, 0.85, a) : 0, d = p.dead || 0, sit = p.sit || 0, c = p.cast || 0, t = p.t, open = clamp(0.42 + Math.sin(t * 2.2) * 0.07 - c * 0.3 + wind * 0.4 - out * 0.4 + sit * 0.25 + d * 1.05, 0, 1.5);
  r.body.position.y = 2.7 + Math.sin(t * 1.7) * 0.16 * (1 - sit) + wind * 0.5 - out * 0.7 - sit * 0.8 - d * 1.3; r.body.rotation.x = -wind * 0.35 + out * 0.6 - sit * 0.12; r.body.rotation.z = Math.sin(t * 1.3) * 0.05; const blink = t % 3.7 < 0.13 || d > 0.4 ? 0.08 : 1;
  for (const q of r.half) { q.h.rotation.y = -q.s * open; q.eye.scale.y = blink; q.brow.rotation.z = q.s * (sit ? -0.35 : 0.42 + c * 0.1); q.brow.position.y = 0.96 + (sit ? 0.06 : -c * 0.05); } r.leaves.forEach((l, i) => { const k = (t * (0.5 + c * 1.6) + i / 3) % 1; l.rotation.y = -0.4 - k * (Math.PI - 0.8); l.visible = k < 0.96 && !d && !sit; });
  r.weapon.rotation.z = -0.3 + Math.sin(t * (c ? 16 : 3)) * (c ? 0.3 : 0.12); r.weapon.position.y = 0.1 + Math.sin(t * 2.6) * 0.2; r.halo.visible = !sit && d < 0.3; r.halo.rotation.z = -t * 0.35;
}
const NARR = { // the health at which the Narrator changes the game, and what it changes it to
  flips: [
    { at: 0.82, stage: 'moth', say: 'Enough swords. You are a moth again. A very small one.', back: ['Wren', 'You squashed the ENDING! Keep going!'] },
    { at: 0.62, stage: 'tanks', say: 'Then you are a tank! And there are four more, and they are all VERY cross!', back: ['Nova', 'Somebody order a pilot? Null is here too. Null brought snacks!'], ally: ['nova', 'null'] },
    { at: 0.42, stage: 'lodge', say: 'Then you have GUESTS! Look, they are HUNGRY!', back: ['Vesper', 'I liked that hotel. Stand aside, book. I have broken bigger things than you.'], ally: ['vesper'] },
    { at: 0.2, stage: 'flip', say: 'NO! Then EVERYTHING! All of it! ALL AT ONCE!', back: ['Wren', "It's running out of ideas! Take my light!"], light: true },
    { at: 0.03, stage: 'title', say: 'Fine. FINE. Then the game is over, and you can go home.', back: ['Wren', "We're still here."] },
  ],
};

// ---- The Narrator's own attacks. It always writes them down before it does them ----
Object.assign(Boss.prototype, {
  wipeLine() { if (this.line) { G.world.scene.remove(this.line); this.line = null; } },
  narr(...lines) { Tell.now(pick(lines)); },
  *flipNow() {
    const k = NARR.flips[this.flipN], h = G.hero; this.until = null; this.interrupt(); this.wipeLine(); Shots.clear(); Tele.clear(); Waves.clear(); this.hp = this.max * k.at; h.inv = 6; this.cast = 1; Snd.play('roar'); G.shake = 0.6; this.narr(k.say); Fx.ring(this.x, this.y, this.z, '#fff6cf', 16, 0.9); yield this.still(k.stage === 'title' ? 2.6 : 2.2); for (const f of G.foes) if (!f.boss && !f.dead) { f.gone = true; freeRig(f.rig); } this.cast = 0; this.flipN++; G.lastFlip = this.flipN; G.flatten(this, k.stage); yield 0.4;
    if (k.ally) k.ally.forEach((a, i) => Allies.add(a, this.A.x - 6 + i * 12, this.A.z + 9)); if (k.light) { Snd.play('light'); h.heal(h.stats().hp); h.inv = 3; h.skillCd = 0; Fx.pillar(h.x, h.y, h.z, '#ffe27a', 2.4, 30, 2); } Tell.now(k.back[1], k.back[0]); yield this.still(1.4); if (k.stage === 'title') { this.hp = 0; this.die(); }
  },
  *wordrain() {
    this.narr('Then it rained words.', 'Heavy words were falling.', 'The weather turned to nouns.'); yield this.approach(8, 1.4); this.cast = 1; yield this.still(0.4); const n = 6 + this.phaseNo * 2; for (let i = 0; i < n; i++) { const h = G.hero, a = rnd(TAU), d = i % 3 ? rnd(2, 8) : rnd(0, 1); this.inkWord(pick(['OUCH', 'DOOM', 'THUD', 'ANVIL', 'PIANO', 'BRICK', 'MONDAY', 'BROCCOLI', 'HOMEWORK']), h.x + Math.sin(a) * d, h.z + Math.cos(a) * d); yield 0.34; } this.cast = 0; yield this.face(1.1);
  },
  inkWord(text, x, z) { // one word that falls flat on the ground, turned so that you can read it
    const d = dist2(x, z, this.A.x, this.A.z), m = this.A.r - 2; if (d > m) { x = this.A.x + (x - this.A.x) * m / d; z = this.A.z + (z - this.A.z) * m / d; } const u = 0.26, w = wordW(text, u), a = G.yaw + Math.PI, sx = Math.cos(a), sz = -Math.sin(a), y = G.world.height(x, z), o = grp(null), T = 1.15 / Diff().espd; o.add(wordMesh(text, u, '#ff8a6a', 2.4, { glow: true })); o.rotation.y = a; Fx.add(o, T + 0.35, k => { const q = clamp(k * (T + 0.35) / T, 0, 1); o.position.set(x, y + 0.7 + (1 - q * q) * 17, z); if (q >= 1) o.scale.y = 0.55; });
    Tele.add({ line: [x - sx * w / 2, z - sz * w / 2, Math.atan2(sx, sz), 1, w] }, 1.15, this.dmg * 0.9, this, () => { Snd.play('boom'); G.shake = Math.max(G.shake, 0.25); for (let i = -1; i <= 1; i++) Fx.burst(x + sx * w * 0.35 * i, y + 0.4, z + sz * w * 0.35 * i, ['#ff8a6a', '#fff6cf'], 7, 7, 0.22, 0.5); });
  },
  *sentence() { // a long sentence that sweeps over the ground: jump it, or slip between two words
    this.narr('And then came a very long sentence. It was not going to stop.', 'This next line is important, so I will say it at you quite hard.'); yield this.approach(8, 1.2); this.cast = 1; yield this.still(0.6); this.cast = 0;
    for (let k = 0; k < Math.min(3, this.phaseNo + 1); k++) {
      const A = this.A, th = G.yaw, fx = Math.sin(th), fz = Math.cos(th), ax = -Math.cos(th), az = Math.sin(th), words = pick(['THEY ALL LIVED HAPPILY EVER AFTER', 'AND NOTHING EVER HAPPENED TO THEM', 'SO THEY WENT TO BED AND SLEPT TIGHT', 'NOW CLOSE THE BOOK AND GO OUTSIDE']), u = 0.23, blocks = [], o = this.line = grp(G.world.scene); let c = 0; const W = wordW(words, u); for (const w of words.split(' ')) { const l = wordW(w, u), mid = c + l / 2 - W / 2, m = wordMesh(w, u, '#ffd98a', 2.6, { glow: true }); m.position.x = mid; o.add(m); blocks.push([mid - l / 2 - 0.15, mid + l / 2 + 0.15]); c += (w.length + 1) * 6 * u; }
      o.rotation.y = th + Math.PI; let s = A.r + 1, hit = false; const v = 11 + this.phaseNo; Snd.play('page'); yield dt => { s -= v * dt; o.position.set(A.x + fx * s, this.y + 0.62, A.z + fz * s); const h = G.hero, rx = h.x - A.x, rz = h.z - A.z, al = rx * fx + rz * fz - s, la = rx * ax + rz * az; if (!hit && Math.abs(al) < 0.7 && h.air < 0.85 && blocks.some(b => la > b[0] && la < b[1])) { hit = true; h.hurt(this.dmg * 0.85, this); } this.yaw = turn(this.yaw, this.yawTo, dt * 5); return s < -A.r - 1; }; this.wipeLine(); yield 0.25;
    } yield this.face(0.8);
  },
  *fullstop() { for (let i = 0; i < Math.min(2, this.phaseNo); i++) { this.narr('Full stop.', 'And that was that. Full stop.'); yield this.approach(6, 1); this.cast = 1; const h = G.hero, x = h.x, z = h.z, d = dist2(x, z, this.A.x, this.A.z); dropRock(x, z, 5.6, 1.5 / Diff().espd, '#ff7a5a', () => {}); Tele.add({ circle: [x, z, 5.6] }, 1.5, this.dmg * 1.25, this, () => { Snd.play('boom'); G.shake = 0.8; Fx.ring(x, this.y, z, '#ff7a5a', 9); Fx.burst(x, this.y + 0.5, z, ['#ff7a5a', '#fff6cf'], 36, 11, 0.36, 0.9); if (d < this.A.r - 2) Waves.add(x, z, this.dmg * 0.7, this); }); yield this.still(1.9); this.cast = 0; yield this.face(0.7); } },
  *crossout() { this.narr('I will simply cross you out.', 'No, no, no. This bit has to go.'); yield 0.5; yield* this.crossing(); },
  *lavafloor() { this.narr('The floor was lava. Only half of it. And then the other half.'); yield 0.7; yield* this.gridfire(); },
  *dots() { this.narr('Dot, dot, dot...'); yield this.approach(7, 1.6); yield* this.stars(); },
  *castof() { if (G.foes.filter(f => !f.dead && !f.boss).length > 2) { yield* this.wordrain(); return; } const [kind, n, text] = pick([['wolf', 4, 'Suddenly there were wolves.'], ['copyknight', 2, 'Two knights walked in. Nobody asked them to.'], ['tusker', 3, 'Then some pigs arrived. Very angry pigs.'], ['drone', 4, 'And the square things came back.']]); this.narr(text); yield* this.summon(kind, n); },
});

// ---- The book in town ----
const Chapter3 = {
  at: { x: -13.5, z: -17 }, coins: [15000, 20000, 25000, 20000],
  after: ['It is over. The lamplighter rests.', 'Everything was finished, so nothing happened.', 'The lamplighter walked about, looking for something to do. There was nothing to do.'],
  town(W) {
    if (!S.ended2) return; const { x, z } = this.at, y = Math.atan2(-x, 6 - z), dx = Math.sin(y), dz = Math.cos(y); W.place([['cyl', [0.9, 1.1, 0.3, 8], [0, 0.15, 0], '#8d8778'], ['cyl', [0.2, 0.3, 1, 7], [0, 0.75, 0], '#6b4a35'], ['box', [1.5, 0.12, 0.7], [0, 1.24, 0], '#8a5f3c']], x, z, y); W.addSolid(x, z, 1.1); W.glow(x, 2.1, z, '#ffd98a', 5, 0.45);
    const r = this.book = bookModel(0.42), b = { rig: r, x, z, y: W.height(x, z) + 0.95, yaw: y, home: y, t: 0, pose: { sit: 1 }, twin: true }; W.scene.add(r.root); r.root.scale.setScalar(0.42); r.weapon.visible = false; G.folk.push(b); G.spots.push({ x: x + dx * 1.9, z: z + dz * 1.9, r: 2.8, label: S.ended3 ? 'Talk to the Narrator' : 'The big book', fn: () => this.use(), dot: '#ffd98a', name: 'The big book' });
    if (S.ended3) { const c = { rig: mothModel(), x: 5.5, z: 6.5, y: W.height(5.5, 6.5), yaw: -2.4, home: -2.4, t: 0, pose: {} }; W.scene.add(c.rig.root); G.folk.push(c); G.spots.push({ x: 5.5, z: 6.5, r: 2.5, label: 'Talk to Cinder', fn: () => UI.talk(S.ended5 ? [['Cinder', 'It goes out every evening. And then it comes back! Every time!'], ['Cinder', 'I bring my brother here to watch it. He cried. He says that he did not.']] : S.c5 > 0 ? [['Cinder', 'I heard it humming in there. I put my ear on the glass.'], ['Cinder', 'I am coming with you. I know about small lights.']] : S.ended4 ? [['Cinder', 'I tried to light the big lamp again. I used eleven matches.'], ['Cinder', 'It will catch. It is only thinking about it.']] : S.heard4 ? [['Cinder', 'Where I come from, there was never enough light. I did not know that you could have too much.']] : [['Cinder', 'This lamp is very big. I am going to look at it for a while.'], ['Cinder', 'My brother would like it here. I will bring him next time.']]), dot: '#ff9a4a', name: 'Cinder' }); }
  },
  use() { if (S.heard4) UI.talk(Story4.narrator(), () => this.open()); else if (S.ended3) UI.talk([['The Narrator', pick(['"The lamplighter came over to say hello." Look at that. I did not even have to make it up.', 'I have written forty pages since you left. Thirty-nine of them are about soup.', 'I tried writing one without you in it. It just sat there.', 'You came back. I am going to write that down.'])]], () => this.open()); else if (!S.heard3) UI.talk([['Wren', "It says THE END on the last page. Somebody has written it twice."], ['Wren', 'Isolde might know whose book this is.']]); else if (!S.seen.book3) { S.seen.book3 = true; Story3.begin(); } else this.open(); },
  goal() {
    if (!S.ended2 || S.ended3) return null; if (!S.heard3) { G.goal = { x: 4.6, z: -5.4 }; return 'Talk to Elder Isolde'; } G.goal = this.at; return S.c3 > 3 ? 'Get ready, then open the last page' : S.c3 ? 'Turn the page in the big book' : 'Look at the big book';
  },
  open() {
    const p = UI.open('fair'); UI.head(p, 'The big book'); const box = el('div', 'scroll'); p.append(box); PAGE_ORDER.forEach((id, i) => { const P = PAGES[id], open = i <= S.c3, j = el('div', 'job'); j.append(el('div', '', open ? `<h2>${P.name}</h2><p>${P.sub}</p>` : '<h2>? ? ?</h2><p>This page is stuck to the one before it.</p>')); if (open) j.append(btn(i < S.c3 ? 'Read again' : 'Turn the page', () => this.card(id), i === S.c3 ? 'main' : '')); box.append(j); });
    const j = el('div', 'job'); j.append(el('div', '', S.ended3 ? '<h2>The Last Page</h2><p>You can only read this one again in the Dream Machine.</p>' : S.c3 > 3 ? '<h2>The Last Page</h2><p>It has teeth. Wear your best armour and take potions.</p>' : '<h2>The Last Page</h2><p>Not yet.</p>')); if (S.c3 > 3 && !S.ended3) j.append(btn('Open it', () => { UI.close(); G.load('lastpage'); }, 'main')); box.append(j); const q = box.querySelector('.main'); if (q) box.scrollTop = q.offsetTop - box.offsetTop - 90;
  },
  card(id) { const P = PAGES[id], p = UI.open('fair'); UI.prev = () => this.open(); UI.head(p, P.name); const b = el('div', 'scroll booth'); b.append(el('p', '', P.how), el('p', '', id === 'blank' ? '' : `You have ${maxHearts()} hearts here. The difficulty you play on decides how many.`)); p.append(b); const a = el('div', 'acts2'); a.append(btn('Start', () => { UI.close(); this.page(id); }, 'main'), btn('Back', () => this.open())); p.append(a); },
  page(id) { Mini.start(id, { page: true, done: () => this.done(id) }); },
  done(id) {
    const i = PAGE_ORDER.indexOf(id), first = S.c3 === i, n = first ? this.coins[i] : id === 'blank' ? 0 : Math.round(Mini.gold() * 0.8); S.coins += n; if (first) { S.c3++; for (const g of PAGES[id].gift) if (!(g in S.own)) S.own[g] = 0; } saveNow(); Snd.music(G.townSong()); Snd.play('gold'); const tell = () => { if (n) UI.toast(`You earned <b>${n}</b> coins.`); if (first) { UI.toast(`New in your gear: <b>${PAGES[id].gift.map(g => ITEMS[g].name).join('</b> and <b>')}</b>`); if (i === 0) UI.toast("New things are in Nova's Workshop."); } }; if (first) UI.talk(Story3.after[id], tell); else tell();
  },
};

const T3 = 'The Narrator';
const Story3 = {
  elder() {
    if (S.ended3) return [['Elder Isolde', 'The book reads to the children in the evenings now. It does all the voices.'], ['Elder Isolde', 'Last night it asked them what should happen next. They said soup. So there was soup.']];
    if (!S.heard3) return [['Elder Isolde', 'Lamplighter. This will sound odd. Can you hear a voice?'], [null, 'said the old woman, who was imagining things.'], ['Elder Isolde', 'THERE. That one!'], [null, 'Nobody else had heard anything. The old woman went back to her knitting.'], ['Elder Isolde', 'I do not knit. I have never knitted.'], ['Elder Isolde', 'It comes from the big book, over behind the weapon shop. I do not remember us ever having a big book.']];
    return [[['Elder Isolde', 'Go and see about that book. And if it tells you to knit, say no.']], [['Elder Isolde', 'You were a moth? What was that like?'], ['Elder Isolde', 'I would have liked to be a moth.']], [['Elder Isolde', 'It called my house "a small house of no importance". Out loud. I was in it.']], [['Elder Isolde', 'Somebody has written "it was a quiet evening" on my door. It is ten in the morning.']], [['Elder Isolde', 'It is frightened, you say? Books usually are, near the end.'], ['Elder Isolde', 'Wear the good armour. Then be firm, and then be kind. You know the order by now.']]][S.c3];
  },
  vesper() { if (S.ended3) return [['Vesper', 'It asked me how I stopped being afraid of the end. I said that I have not. I just have breakfast first.']]; if (!S.heard3) return null; return [['Vesper', S.c3 > 2 ? 'A thing that would rather end the world than wait for it to end. Yes. I have met somebody like that. In the mirror.' : 'That voice was there when I broke the sun. It described my hands. I thought that it was my conscience.']]; },
  after: {
    moth: [[null, 'That was not how that was supposed to go.'], ['Wren', 'I had to write UP three times. My hand hurts, and I do not even have hands!'], [null, 'You cannot write in here. It is MY book. I have a different page. It is much louder.'], ['Wren', 'Look, the little moth left its match behind for you.']],
    tanks: [[null, 'Who told you that you could be giant?'], ['Wren', 'Me!'], [null, 'I have been telling this story since before you were a light, little light.'], ['Wren', 'Then how come you do not know how it ends?'], [null, '...'], [null, 'Next page.']],
    lodge: [[null, 'They were supposed to be MONSTERS. You gave them pillows.'], ['Wren', 'They were nice! The Hive Queen named the duck!'], [null, 'What did she name it?'], ['Wren', 'Duck.'], [null, 'Hm. That is quite good. No. NO. There will be no more nice pages. There will be no more anything.']],
    blank: [['Wren', 'It is not angry at all, is it? It is scared.'], ['Wren', 'It thinks that when we stop playing, it will be alone in there. In the dark.'], [null, 'I can hear you. I can always hear you. That is the whole problem.'], [null, 'There is one more page. Bring your sword. I am going to do this properly.']],
  },
  begin() {
    UI.toastClear(); Story2.alone(); Chapter3.book.root.visible = true; const B = Chapter3.at, h = G.hero, W = G.world, y = Math.atan2(-B.x, 6 - B.z), s = Math.sin(y), c = Math.cos(y); h.x = B.x + s * 1.7 - c * 1.9; h.z = B.z + c * 1.7 + s * 1.9; h.yaw = y + 2.3; h.y = gy(h.x, h.z); G.wrenAt = [B.x + s * 1.3 + c * 1.1, gy(B.x, B.z) + 2.3, B.z + c * 1.3 - s * 1.1]; Snd.music('blank'); Tell.clear();
    const sh = (o, d0, d1, e) => ({ d: 5, cam: [at(B.x + s * d0 + c * e, 2.1, B.z + c * d0 - s * e), at(B.x + s * d1 + c * e, 2.05, B.z + c * d1 - s * e)], look: [at(B.x, 1.8, B.z), at(B.x, 1.9, B.z)], ...o });
    Scene.play([
      sh({ text: 'And so the lamplighter found the big book, and saw that it was finished.' }, 7, 6, 2.4), sh({ text: 'The sun was up. The sky was closed. Everybody lived happily ever after. The End.' }, 6, 5, -2.4), sh({ who: 'Wren', text: 'Who said that?' }, 4.6, 4.2, 2),
      sh({ text: 'Nobody said that. That is only how stories work.' }, 4.6, 4.3, -2), sh({ who: 'Wren', text: 'No, I know you! You said the sun broke into four pieces. You said it came up again. You have been here the WHOLE time!' }, 4.4, 4, 2.2),
      sh({ text: '...', on: () => Snd.music(null) }, 4, 3.7, 0.6), sh({ who: T3, text: 'The little light was not supposed to talk to ME.', on: () => Snd.music('narr') }, 3.6, 3.2, 0.4),
      sh({ who: T3, text: 'I said The End. I said it TWICE. And both times, you came back and wanted more.' }, 3.2, 3, -0.5),
      sh({ who: T3, text: 'So you want a different story? I have hundreds. In this one you are very, very small.', on: () => { Snd.play('page'); G.shake = 0.6; }, tick: () => { Fx.bit(B.x + rnd(-3, 3), gy(B.x, B.z) + rnd(0.3, 4), B.z + rnd(-3, 3), rnd(-2, 2), 3, rnd(-2, 2), '#f4ecd8', 0.4, 0.8); } }, 3, 5, 0.4),
      { d: 3, cam: [at(B.x + s * 4, 2.6, B.z + c * 4), at(B.x + s * 1.2, 2, B.z + c * 1.2)], look: [at(B.x, 1.9, B.z), at(B.x, 1.9, B.z)], on: () => UI.card('Chapter 3', 'The One Who Tells It') },
    ], () => { G.wrenAt = null; saveNow(); Chapter3.page('moth'); });
  },
  // The last page: a sheet of paper in the dark, with writing on it.
  last() {
    const W = G.world, line = (t, z, u) => { const m = wordMesh(t, u, '#8a7a94', 0.2); m.rotation.x = -Math.PI / 2; m.position.set(0, W.height(0, z) + 0.03, z); W.scene.add(m); }; line('ONCE UPON', -11, 0.42); line('A TIME', -5.4, 0.42); line('THERE WAS', 1.6, 0.36); line('A LIGHT', 7.6, 0.36);
    G.spots.push({ x: 0, z: 0, r: 4, label: 'Go home to Lanternhold', gone: () => !G.bossGone, fn: () => G.load('town') }); const h = G.hero, go = () => { S.seen['met-narrator'] = true; G.lastFlip = 0; G.startBoss(S.ended3); };
    if (S.seen['met-narrator']) { go(); return; }
    const L = [[T3, 'You read the blank page. All of it. Nobody ever reads all of it.'], ['Wren', "You don't have to do this. You could just write another chapter."], [T3, 'And then what? Another? And one evening, you will not come back. You will not even know that it was the last time.'], [T3, 'No. I will say when it is over. ME. I am the one who tells it!']]; const a = Scene.actor('b', bookModel(1), 0, -9, 0, {}); a.rig.sc = 1;
    Scene.play(L.map(([who, text], i) => ({ d: 5, who, text, cam: who === 'Wren' ? [at(3, 2.2, 6), at(2.6, 2.1, 6.4)] : [at([-4, 0, 3.4, 0.6][i], 2.4, [2, 0, 1, -1][i]), at([-3.4, 0, 2.8, 0.3][i], 2.2, [1, 0, 0, -3.4][i])], look: who === 'Wren' ? [at(0, 1.6, 10), at(0, 1.7, 10)] : [at(0, 2.9, -9), at(0, 3, -9)], on: () => { h.x = 0; h.z = 11; h.yaw = Math.PI; if (i === 3) { a.pose = { cast: 1 }; Snd.play('roar'); G.shake = 0.8; } else Snd.play('page'); } })), go);
  },
  ending(done) {
    const W = G.world, h = G.hero; h.x = 3.2; h.z = 3.4; h.yaw = -2.4; h.y = gy(h.x, h.z); h.atk = null; h.roll = 0; h.move = 0; W.lightTo = 0.5; Snd.music('blank'); G.wrenAt = [0.4, h.y + 2.3, 2.2]; Tell.clear(); const near = (a, b) => ({ d: 5, cam: [at(a, 2.1, 6.6), at(b, 2, 6.1)], look: [at(0, 1.5, 0), at(0, 1.6, 0)] }), who = (x, z) => ({ d: 5, cam: [at(x * 0.45, 1.9, z + 3.6), at(x * 0.5, 1.85, z + 3.3)], look: [at(x, 1.45, z), at(x, 1.45, z)] });
    const nul = () => { const r = calm(bossModel('null')); r.sc = 1.05; r.root.scale.setScalar(1.05); r.halo.visible = false; return r; };
    Scene.play([
      { who: T3, text: 'So. This is the part where you close me.', ...near(-2, -1.6), on: () => { const b = bookModel(0.62); b.sc = 0.62; Scene.actor('b', b, 0, 0, 0.1, { sit: 1 }); Scene.actor('n', calm(novaModel()), -4.4, 1.4, 1.3); Scene.actor('z', nul(), -5.8, 3, 1.5); Scene.actor('v', calm(vesperModel()), 4.8, -0.6, -1.4); Scene.actor('c', mothModel(), -2.7, 3, 2.4); } },
      { who: 'Wren', text: 'No. This is the part where we turn the page.', ...near(1.8, 1.4) },
      { who: T3, text: 'There is no page. I looked. After this one it is all blank.', ...near(-1.4, -1.1) },
      { who: 'Vesper', text: 'I was so afraid of an ending that I broke the sun. It did not help. What helped was somebody staying for breakfast.', ...who(4.8, -0.6) },
      { who: 'Null', text: "When nobody plays, I wait. It isn't the same as being gone. Then somebody presses start.", ...who(-5.8, 3) },
      { who: 'Cinder', text: 'When my light went out, I lit it again. You are allowed to do it more than once.', d: 5, cam: [at(-1.5, 1.3, 7), at(-1.6, 1.25, 6.6)], look: [at(-2.7, 0.75, 3), at(-2.7, 0.75, 3)] },
      { who: 'Wren', text: 'Every story you told is still here. I remember all of it. You did the wolves really well.', ...near(1.6, 1.2) },
      { who: T3, text: 'I did do the wolves well.', ...near(-1, -0.8) },
      { who: 'Wren', text: "And blank isn't the end, silly. Blank is where you put the new ones.", ...near(1.2, 0.8), on: () => { W.lightTo = 1; Snd.play('light'); Snd.music('dawn'); }, must: () => { W.lightTo = 1; } },
      { who: T3, text: 'Then... lamplighter. You have the pencil. What should I write?', ...near(0.4, 0), on: () => { W.lightTo = 1; Fx.pillar(0, gy(0, 0), 0, '#ffe27a', 1.6, 40, 2); } },
    ], () => { G.wrenAt = null; this.choose(done); });
  },
  choose(done) {
    const p = UI.open('fair'); UI.head(p, 'What should it write?'); p.querySelector('.x').remove(); const b = el('div', 'scroll last'); p.append(b); [['Once upon a time', 'Once upon a time, somebody came back.'], ['To be continued', 'To be continued. I will wait. I am good at it now.'], ['And then there was soup', 'And then there was soup, and everybody had some.']].forEach(([t, s]) => b.append(btn(t, () => { S.last = s; UI.close(); UI.cardFor(t, 'You saved the story. Thank you for playing.', 5200); Snd.play('level'); G.mode = 'load'; document.body.classList.add('menu'); setTimeout(done, 4600); })));
  },
};

// ---- The Long Night: how strong and how well paid each wave is ----
const NIGHT = {
  START: 1000, MAX: 1100, at: [[1, 38, 13], [10, 150, 35], [20, 420, 66], [32, 1050, 112], [50, 3000, 185], [100, 7000, 300], [250, 24000, 1000], [500, 80000, 2400], [1000, 300000, 8000], [1100, 380000, 10000]],
  power(w) { const A = this.at; let i = 0; while (i < A.length - 2 && w > A[i + 1][0]) i++; const [a, b] = [A[i], A[i + 1]], k = (w - a[0]) / (b[0] - a[0]), f = n => Math.exp(lerp(Math.log(a[n]), Math.log(b[n]), k)); return { hp: f(1), dmg: f(2) }; },
  pay: w => Math.round(12 + w * 9 + w * w * 0.9 + w * w * w * 0.0011),
  // Which creatures come: the strongest kinds that the wave allows, from lands you have been to.
  tier(w) { const hp = this.power(w).hp * 1.001; let t = 1; while (t < 8 && TIER[t + 1].hp <= hp) t++; return clamp(t, 1, S.ended && !S.c2 ? 5 : Math.min(8, progress() + 1)); },
  count: w => Math.min(w >= 200 ? 8 : 7, 3 + Math.floor(w / 3)),
  spawn(w) { const t = this.tier(w), P = this.power(w), n = this.count(w), pool = REGIONS[ALL_LANDS[t - 1]].foes; for (let i = 0; i < n; i++) { const a = i * TAU / n + rnd(0.4), f = new Foe(pick(pool), Math.sin(a) * 17, Math.cos(a) * 17, t, { pop: true, hpx: P.hp / TIER[t].hp }); f.dmg *= P.dmg / TIER[t].dmg; f.group_rift = true; f.purse = Math.max(TIER[t].coin, this.pay(w) * 0.25 / n); f.cd += i * 0.3; G.foes.push(f); } },
  open() {
    const p = UI.open('fair'); UI.head(p, 'The Long Night'); let w = clamp(S.night || 1, 1, this.START); const b = el('div', 'scroll booth night'), big = el('div', 'pick'), num = el('p', 'score'), info = el('p'), r = el('input'); r.type = 'range'; r.min = 0; r.max = 1000; r.setAttribute('aria-label', 'Starting wave'); const pos = v => Math.round(Math.log(v) / Math.log(this.START) * 1000);
    const draw = slide => { const P = this.power(w), st = calcStats(), hits = Math.ceil(st.hp / (P.dmg * st.cut * Diff().hurt)), h = P.hp * Diff().ehp / (st.dmg / st.C.time); num.textContent = 'Wave ' + w; if (!slide) r.value = pos(w); const how = hits < 2 && h > 12 ? ['Practically impossible', '#ff5d4d'] : hits < 2 || h > 9 ? ['Deadly', '#ff7d6b'] : hits < 4 || h > 4 ? ['Very hard', '#ff9a4a'] : hits < 7 || h > 1.6 ? ['A fair fight', '#ffcf4a'] : ['Easy for you', '#8fe39a']; info.innerHTML = `Beating it pays <b>${this.pay(w).toLocaleString('en')}</b> coins. With your gear: <b style="color:${how[1]}">${how[0]}</b>`; };
    const go = n => { w = clamp(n, 1, this.START); draw(); }; r.oninput = () => { w = clamp(Math.round(Math.pow(this.START, r.value / 1000)), 1, this.START); draw(true); }; const row = el('div', 'steps'); [-100, -10, -1, 1, 10, 100].forEach(d => row.append(btn((d > 0 ? '+' : '−') + Math.abs(d), () => go(w + d)))); big.append(num); b.append(big, r, row, info, el('p', '', `Every wave is stronger than the last one and pays more. You can start as high as wave ${this.START}. The night ends after wave ${this.MAX}.${S.best ? ` Your best is wave ${S.best}.` : ''}`)); p.append(b); draw();
    const a = el('div', 'acts2'); a.append(btn('Start', () => { S.night = w; UI.close(); G.load('arena'); }, 'main'), btn(S.best > 1 ? `Go to ${Math.min(this.START, S.best)}` : 'Not now', () => { if (S.best > 1) go(S.best); else UI.close(); })); p.append(a);
  },
};
