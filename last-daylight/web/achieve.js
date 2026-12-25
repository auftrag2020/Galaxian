'use strict';
// ---- Achievements ----
// They belong to the player, not to one save file, so they are kept with the options (Opt.ach: id and the time it was won).
// `has` looks at a save and says if it is done. `at` says how far a save is, as [have, of]. Saves from before there were
// achievements are looked through once at the start, so nothing has to be done again.
const beat = (s, id) => !!(s.reg[id] && s.reg[id].boss);
const bossesOf = s => [...ALL_LANDS.map(id => beat(s, id)), s.ended3, s.ended5, s.gar > 4].filter(Boolean).length, BOSS_COUNT = ALL_LANDS.length + 3; // and the Narrator, all of the Gap, and the ice cream van
const goldsOf = s => Object.keys(GAMES).filter(k => medalOf(k, s.mini[k] || 0) === 3).length;
const PIECES = ['meadow', 'desert', 'frost', 'forge'], NIGHT_GOAL = 1000, NIGHT_OK = ['easy', 'lowkey', 'normal', 'xhard'];
const STAR = 'M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z', SKULL = 'M12 3c-5 0-8 3.300-8 7.500 0 2.800 1.400 4.500 3 5.500v3.500h2.300V17.500h1.500v2h2.400v-2h1.500v2H17V16c1.600-1 3-2.700 3-5.500C20 6.300 17 3 12 3zM8.700 9a2 2 0 110 4 2 2 0 010-4zm6.600 0a2 2 0 110 4 2 2 0 010-4z';
const chapter = (n, name, key) => ({ id: 'ch' + n, name, text: `Finish Chapter ${n}.`, mark: String(n), has: s => !!s[key] });
const ACHIEVEMENTS = [
  { id: 'boss', name: 'Too Big to Fall', text: 'Beat any boss.', icon: SKULL, has: s => bossesOf(s) > 0 },
  { id: 'pieces', name: 'Four of a Kind', text: 'Win back all 4 pieces of the sun.', icon: 'M11 3v8H3a9 9 0 018-8zm2 0a9 9 0 018 8h-8zM3 13h8v8a9 9 0 01-8-8zm10 0h8a9 9 0 01-8 8z', at: s => [PIECES.filter(id => beat(s, id)).length, 4] },
  chapter(1, 'Good Morning', 'ended'), chapter(2, 'Game Over, Null', 'ended2'), chapter(3, 'The Last Word', 'ended3'), chapter(4, 'Lights Out', 'ended4'), chapter(5, 'A New Day', 'ended5'),
  { id: 'side', name: 'Good Neighbours', text: 'Finish the side story in the garden next door. The door is in a hedge near the fair after Chapter 3.', icon: 'M11 21v-7C6 14 4 11 4 7c4 0 6.500 1.500 8 4.500C13 7 16 4.500 20.500 4.500 20.500 10 18 13 13 13.500V21z', at: s => [Math.max(0, Math.min(s.gar, 5) - 1), 4] },
  { id: 'bosses', name: 'Nobody Left to Fight', text: 'Beat every boss in one save file, also the ones at the end of a chapter and the one in the garden.', icon: 'M3 7l4.500 4L12 4l4.500 7L21 7l-2 11H5zM5 19.500h14V21H5z', at: s => [bossesOf(s), BOSS_COUNT] },
  { id: 'gear', name: 'As Good as It Gets', text: 'Upgrade a weapon or a piece of armour all the way to +10. The last five upgrades open after Chapter 2.', icon: 'M12 3l7 7h-4v4H9v-4H5zM9 15.500h6V18H9zm0 3.500h6v2H9z', at: s => [Math.min(10, Math.max(0, ...Object.values(s.own))), 10] },
  { id: 'gold', name: 'Golden Hands', text: 'Win the gold medal in all 4 fair games.', icon: STAR, at: s => [goldsOf(s), Object.keys(GAMES).length] },
  { id: 'night', name: 'The Longest Night', text: `Beat wave ${NIGHT_GOAL} of the Long Night on Easy or harder. It does not count if you change the difficulty during the wave, not even to a harder one.`, icon: 'M14.500 3A9 9 0 1021 15.500 8 8 0 0114.500 3z' },
  { id: 'code', name: 'Code Master', text: 'Use the secret code 4PIECE in the pause menu.', icon: 'M8.500 6L3 12l5.500 6 1.800-1.700L6.500 12l3.800-4.300zm7 0L21 12l-5.500 6-1.800-1.700 3.800-4.300-3.800-4.300z', has: s => s.codes.includes('4PIECE') },
];
const Achieve = {
  queue: [], busy: false,
  won: () => ACHIEVEMENTS.filter(a => Opt.ach[a.id]).length,
  done: (a, s) => a.at ? a.at(s)[0] >= a.at(s)[1] : !!(a.has && a.has(s)),
  // Runs with every save. Only looks at what is still missing.
  check(s) { for (const a of ACHIEVEMENTS) if (!Opt.ach[a.id] && this.done(a, s)) this.get(a.id); },
  get(id) { if (Opt.ach[id]) return; Opt.ach[id] = Date.now(); this.show('Achievement unlocked', ACHIEVEMENTS.find(a => a.id === id)); },
  // Everything the save files had already done, told in one go.
  old() {
    const files = allFiles().filter(Boolean), L = ACHIEVEMENTS.filter(a => !Opt.ach[a.id] && files.some(s => this.done(a, s))); for (const a of L) Opt.ach[a.id] = Date.now();
    if (L.length) { saveNow(); this.show('From your save files', L.length > 1 ? { ...L[0], name: `${L.length} achievements unlocked`, icon: STAR } : L[0]); }
  },
  badge: (a, on) => `<svg class="badge${on ? ' on' : ''}" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22"/>${a.icon ? `<path transform="translate(10.800 10.800) scale(1.100)" fill-rule="evenodd" d="${a.icon}"/>` : `<text x="24" y="33.500" text-anchor="middle">${a.mark}</text>`}</svg>`,
  show(top, a) { this.queue.push([top, a]); if (!this.busy) this.next(); },
  next() {
    const q = this.queue.shift(), box = $('achieved'); this.busy = !!q; box.hidden = !q; if (!q) return; box.innerHTML = `${this.badge(q[1], true)}<div><small>${q[0]}</small><b>${q[1].name}</b></div>`; box.classList.remove('in'); void box.offsetWidth; box.classList.add('in'); Snd.play('level'); setTimeout(() => this.next(), 4200);
  },
  // ---- Wave 1000: the difficulty has to stay the same from the start of the wave to its end ----
  wave(q) { q.diff = S.diff; q.mixed = false; },
  tick(q) { if (q.wave < NIGHT_GOAL || q.mixed || S.diff === q.diff) return; q.mixed = true; if (!Opt.ach.night) UI.toast('You changed the difficulty, so this wave does not count for the achievement.'); },
  cleared(q) { if (q.wave >= NIGHT_GOAL && !q.mixed && NIGHT_OK.includes(q.diff)) this.get('night'); },
  open() {
    const p = UI.open('wide log achieve'), files = allFiles().filter(Boolean), n = this.won(); UI.head(p, 'Achievements'); const b = el('div', 'scroll'); p.append(b);
    const part = (title, list) => { if (!list.length) return; b.append(el('h2', '', title)); const g = el('div', 'badges'); b.append(g); for (const a of list) {
      const t = Opt.ach[a.id], best = !t && a.at ? files.map(a.at).reduce((m, x) => x[0] > m[0] ? x : m, [0, a.at(newSave())[1]]) : null;
      g.append(el('div', t ? 'won' : '', `${this.badge(a, t)}<div><h3>${a.name}</h3><p>${a.text}</p>${t ? `<small>Unlocked on ${new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</small>` : best ? `<span class="bar"><i style="width:${best[0] / best[1] * 100}%"></i></span><small>${best[0]} of ${best[1]}</small>` : ''}</div>`));
    } };
    if (n === ACHIEVEMENTS.length) b.append(el('p', 'all', 'You have every single one. The sun is proud of you.'));
    part(`Unlocked: ${n} of ${ACHIEVEMENTS.length}`, ACHIEVEMENTS.filter(a => Opt.ach[a.id])); part(`Still to get: ${ACHIEVEMENTS.length - n}`, ACHIEVEMENTS.filter(a => !Opt.ach[a.id]));
  },
};
