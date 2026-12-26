'use strict';
// ---- The Dream Machine: every boss you have beaten can be fought again, asleep ----
// It replaces the old way of simply fighting a dead boss again in its land. Losing a dream costs nothing, and potions
// drunk in one are back in your bag when you wake up.
const DREAMS = { villain: ['The Lamplighter', 'Be the villain on top of the tower again', 'sleepless', () => S.ended4], party: ['The Gap, all together', 'All six of you against the hole in the sun', 'gap', () => S.ended5] };
const Dream = {
  on: null, at: { x: -20.5, z: -9 }, woke: null, potions: 0,
  lands: () => [...ALL_LANDS.filter(id => S.reg[id] && S.reg[id].boss), ...(S.ended3 ? ['lastpage'] : [])].sort((a, b) => REGIONS[a].tier - REGIONS[b].tier),
  town(W) {
    if (shardCount() < 1) return; const { x, z } = this.at, y = Math.atan2(-x, -z), dx = Math.sin(y), dz = Math.cos(y);
    W.place([['box', [1.7, 0.35, 3], [0, 0.4, 0.5], '#6b4a35'], ['box', [1.55, 0.3, 2.8], [0, 0.68, 0.5], '#f2e6cc'], ['box', [1.62, 0.14, 1.8], [0, 0.86, 1], '#5a4aa8'], ['box', [1.62, 0.16, 0.3], [0, 0.87, 0.2], '#ffe27a'], ['box', [1.1, 0.24, 0.55], [0, 0.92, -0.45], '#ffffff'],
      ['box', [2.6, 2.7, 0.9], [0, 1.35, -1.5], '#8a6a3c'], ['box', [2.8, 0.2, 1.1], [0, 2.75, -1.5], '#c9973e'], ['box', [2.8, 0.2, 1.1], [0, 0.1, -1.5], '#c9973e'], ['cyl', [0.62, 0.62, 0.1, 18], [0, 1.95, -1.03], '#1c1840', { r: [Math.PI / 2, 0, 0] }], ['tor', [0.64, 0.07, 22], [0, 1.95, -1], '#ffcf4a'], ['tor', [0.34, 0.09, 16], [0, 1.95, -0.95], '#c6a5ff', { glow: true }],
      ['cyl', [0.12, 0.12, 1.5, 7], [-1.05, 3.5, -1.5], '#c9973e'], ['cyl', [0.12, 0.12, 1.1, 7], [1.05, 3.3, -1.5], '#c9973e'], ['ball', [0.34, 1], [-1.05, 4.3, -1.5], '#c6a5ff', { glow: true }], ['ball', [0.26, 1], [1.05, 3.95, -1.5], '#7fd8ff', { glow: true }], ['cyl', [0.05, 0.05, 1.5, 5], [0, 2.25, -0.75], '#c9973e', { r: [1.1, 0, 0] }], ['tor', [0.34, 0.05, 14], [0, 1.6, -0.35], '#ffcf4a', { r: [Math.PI / 2, 0, 0] }],
      ...[-0.9, -0.5, 0.5, 0.9].map((q, i) => ['ball', [0.09, 0], [q, 0.95, -1.02], ['#ff6d7a', '#ffe27a', '#8fe39a', '#7fd8ff'][i], { glow: true }])], x, z, y);
    W.addSolid(x, z, 1.5); W.addSolid(x - dx * 1.5, z - dz * 1.5, 1.5); W.glow(x - dx * 1.4, W.height(x, z) + 3.6, z - dz * 1.4, '#c6a5ff', 6, 0.5);
    G.spots.push({ x: x + dx * 2.6, z: z + dz * 2.6, r: 3, label: 'The Dream Machine', fn: () => this.open(), dot: '#c6a5ff', name: 'The Dream Machine' });
  },
  open() {
    const p = UI.open('fair'); UI.head(p, 'The Dream Machine'); const b = el('div', 'scroll'); b.append(el('p', '', 'Lie down, and dream about a boss that you have already beaten. You wake up if you lose, and it costs you nothing.')); p.append(b);
    const row = (name, sub, coins, fn) => { const j = el('div', 'job'); j.append(el('div', '', `<h2>${name}</h2><p>${sub}. Up to ${Math.round(coins).toLocaleString('en')} coins</p>`), btn('Dream', fn, 'main')); b.append(j); };
    for (const id of this.lands()) { const B = BOSSES[REGIONS[id].boss]; row(B.name, B.sub, B.coins * 0.35, () => this.start(id)); }
    for (const id in DREAMS) { const [name, sub, like, open] = DREAMS[id], coins = Math.round(BOSSES[like].coins * 0.35); if (open()) row(name, sub, coins, () => { UI.close(); UI.card(null); Mini.start(id, { page: true, dream: true, done: () => { S.coins += coins; saveNow(); this.woke = `You won the dream, and there are <b>${coins.toLocaleString('en')}</b> coins under your pillow.`; G.load('town'); } }); }); }
  },
  start(id) { UI.close(); this.on = id; this.potions = S.potions; Snd.play('light'); G.load(id); },
  // Called once the land is there: nobody else is in the dream, and the boss is already waiting.
  begin(id) {
    if (id === 'lastpage') G.lastFlip = 0; for (const f of G.foes) if (f.rig && !f.gone) freeRig(f.rig); G.foes = G.foes.filter(f => f.isRift); G.spots = []; G.bossGone = true; S.hp = G.hero.stats().hp; G.startBoss(true);
  },
  wake(text) { S.potions = Math.max(S.potions, this.potions); this.woke = text; saveNow(); G.load('town'); },
  // Back in bed. Runs every time the town starts.
  up() {
    if (!this.woke) { if (shardCount() > 0 && !S.seen.dream) { S.seen.dream = true; UI.toast('Something new is humming near the weapon shop: <b>The Dream Machine</b>. Fight bosses again in your sleep.'); } return; }
    const h = G.hero, y = Math.atan2(-this.at.x, -this.at.z); h.x = this.at.x + Math.sin(y) * 3.4; h.z = this.at.z + Math.cos(y) * 3.4; h.y = G.world.height(h.x, h.z); h.yaw = y; G.yaw = y; UI.toast(this.woke); this.woke = null;
  },
};
