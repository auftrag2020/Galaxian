'use strict';
// The button tutorial. It runs in Lanternhold while the game goes on, so every button can be tried out.
// A new game starts with it, and the pause menu in town plays it again. A step is:
// { on: the thing on the screen (or a function that gives [x, y, w, h]), name, text, keys, start, test }
// `test` says when the player has done it. Steps without one only explain something.
const Tutor = {
  on: false, i: 0, fake: null,
  steps: [
    { on: '#stick', name: 'Walk', text: 'Put your thumb on the left side of the screen and drag.', keys: 'W A S D', start: h => ({ x: h.x, z: h.z }), test: (h, v) => dist2(h.x, h.z, v.x, v.z) > 2.5 },
    { on: () => [innerWidth * 0.56, innerHeight * 0.16, innerWidth * 0.24, innerHeight * 0.42], left: true, name: 'Look around', text: 'Drag anywhere on the right side to turn the camera.', keys: 'Drag with the mouse', start: () => ({ t: G.t, yaw: G.yaw }), test: (h, v) => Input.lastCam > v.t && Math.abs(angDiff(v.yaw, G.yaw)) > 0.3 },
    { on: '#bAttack', name: 'Attack', text: 'Swings your weapon. Tap it again and again for a combo.', keys: 'J', test: h => !!h.atk },
    { on: '#bRoll', name: 'Dodge', text: 'Rolls out of the way. Nothing can hurt you while you roll.', keys: 'Shift', test: h => h.roll > 0 },
    { on: '#bJump', name: 'Jump', text: 'Gets you over shockwaves and other things on the ground.', keys: 'Space', test: h => h.air > 0 },
    { on: '#bSkill', name: 'Special attack', text: 'A strong attack. Every kind of weapon has its own. The dark circle shows how long it needs to recharge.', keys: 'K', start: h => ({ cd: h.skillCd }), test: (h, v) => { const up = h.skillCd > v.cd + 0.01; v.cd = h.skillCd; return up; } },
    { on: '#bPotion', name: 'Potion', text: 'Heals you. The number shows how many you have left, and Pim sells more.', keys: 'Q' },
    { on: '#bUse', use: true, name: 'The yellow button', text: 'It only appears next to people, shops, chests and gates. Tap it to talk, buy or open.', keys: 'E', test: () => Tutor.used },
    { on: '#bars', name: 'Health, level and coins', text: 'Red is your health. The thin yellow line fills up until your next level. Your coins are below.' },
    { on: '#goal', name: 'What to do next', text: 'This line tells you where to go. The yellow diamond in the world and on the map shows the place. If it is an arrow, turn that way.' },
    { on: '#map', name: 'Map', text: 'You are the white arrow. The coloured dots are shops, people and enemies.' },
    { on: '#bDiff', name: 'Difficulty', text: 'Too hard or too easy? Change it here at any time, even in a boss fight.', hard: 'This is a hardcore run: it stays on Extra Hard, and you have only one life.' },
    { on: '#bPause', name: 'Pause', text: 'Stops the game. Your gear, the settings and the secret codes are in here, and this tutorial too.', keys: 'P' },
    { on: '#bBack', sun: true, name: 'The sun: go back', text: 'It always brings you back one step: out of a shop, a menu, a story scene or a land. Its pieces show how much of the sun you found, and the small number is your level. Tap it!', keys: 'Esc', test: () => Tutor.used },
  ],
  start(done) {
    this.stop(); this.on = true; this.done = done; UI.toastClear(); UI.card(null); const b = this.box = el('div'), r = this.ring = el('i'); b.id = 'tutor'; r.id = 'tutorRing'; document.body.classList.add('tutor'); document.body.append(r, b); this.go(0);
  },
  stop() { if (!this.on) return; this.on = false; this.fake = null; this.box.remove(); this.ring.remove(); document.body.classList.remove('tutor'); },
  end() { const d = this.done; this.stop(); G.near = null; Snd.play('level'); if (d) d(); },
  go(i) {
    if (i >= this.steps.length) { this.end(); return; } const s = this.steps[this.i = i], b = this.box; this.used = false; this.ok = 0; this.v = s.start ? s.start(G.hero) : null; this.fake = s.use ? { label: 'Try me', fn: () => { this.used = true; } } : null;
    b.innerHTML = ''; b.className = s.left ? 'left' : ''; b.append(el('h2', '', s.name), el('p', '', (S.hard && s.hard || s.text) + (s.keys && matchMedia('(pointer: fine)').matches ? ` <b>${s.keys}</b>` : ''))); const row = el('div', 'row'); this.next = btn(i === this.steps.length - 1 ? 'Done' : 'Next', () => this.go(i + 1), 'main'); row.append(btn('Skip tutorial', () => this.end()), el('span', '', `${i + 1} of ${this.steps.length}`), this.next); b.append(row); this.place();
  },
  back() { if (this.steps[this.i].sun) this.used = true; else if (this.i) this.go(this.i - 1); else UI.toast('Back in the game, this is how you go one step back.'); },
  place() {
    const s = this.steps[this.i], t = typeof s.on === 'string' ? $(s.on.slice(1)).getBoundingClientRect() : null, [x, y, w, h] = t ? [t.left, t.top, t.width, t.height] : s.on(), g = 7, key = [x, y, w, h].map(Math.round) + ''; if (key === this.key) return; this.key = key;
    Object.assign(this.ring.style, { left: x - g + 'px', top: y - g + 'px', width: w + g * 2 + 'px', height: h + g * 2 + 'px', borderRadius: t && Math.abs(w - h) < 4 ? '50%' : '16px' });
  },
  tick(dt) {
    if (!this.on) return; const s = this.steps[this.i]; this.place(); if (this.ok) { this.ok -= dt; if (this.ok <= 0) this.go(this.i + 1); return; }
    if (s.test && s.test(G.hero, this.v)) { this.ok = 0.9; this.box.classList.add('ok'); this.box.querySelector('h2').textContent = 'Well done!'; Snd.play('light'); }
  },
};
