'use strict';
// ---- Secret codes ----
// Typed in from the pause menu. Gifts work once in every save file, switches turn on and off as often as you like.
// `gift` hands something over and returns what to say. `fun` names a switch that is kept in S.fun.
const codeCoins = share => { const n = Math.round(PACKS[packStep()] * share); S.coins += n; Snd.play('gold'); return `You got <b>${n.toLocaleString('en')}</b> coins.`; };
const codeItem = id => { const it = ITEMS[id]; S.own[id] = S.own[id] || 0; S.eq[it.slot] = id; G.hero.dress(); Snd.play('level'); return `You found <b>${it.name}</b>! You are already ${it.slot === 'weapon' ? 'holding' : 'wearing'} it.`; };
const CODES = {
  ULTRASWING: { gift: () => codeItem('ultraswing') },
  QUACK: { gift: () => codeItem('duck') },
  HOHOHO: { gift: () => codeItem('santahat') },
  GOLDRUSH: { gift: () => codeCoins(2) },
  NEBULASWARM: { gift: () => codeCoins(0.5) },
  LUCKYLODGE: { gift: () => codeCoins(0.5) },
  IRONCIRCLE: { gift: () => codeCoins(0.5) },
  EMBERWING: { gift: () => codeCoins(0.5) },
  POTIONPARTY: { gift: () => { S.potions = 9; Snd.play('drink'); return 'Your bag is full: 9 potions.'; } },
  LEVELUP: { gift: () => { const a = S.lvl; if (a >= MAX_LVL) return codeCoins(1); S.lvl = Math.min(MAX_LVL, a + 3); S.xp = 0; S.hp = G.hero.stats().hp; Snd.play('level'); return `You are level <b>${S.lvl}</b> now.`; } },
  OUTOFIDEAS: { gift: () => { S.coins++; Snd.play('coin'); return 'Me too. Here is <b>1</b> coin.'; } },
  '4PIECE': { gift: () => 'You are a <b>Code Master</b> now. Look at your achievements in the main menu.' },
  BIGHEAD: { fun: 'big', on: 'Everybody has a big head now.', off: 'The heads are back to normal.' },
  TINYHERO: { fun: 'tiny', on: 'You are very small now.', off: 'You are your normal size again.' },
  MOONJUMP: { fun: 'moon', on: 'You can jump like on the moon.', off: 'You are heavy again.' },
  DISCO: { fun: 'disco', on: 'Everybody dance!', off: 'The disco is closed.' },
};
const Codes = {
  // Returns [did it work, what to say].
  use(text) {
    const id = text.toUpperCase().replace(/[^A-Z0-9]/g, ''), C = Object.hasOwn(CODES, id) ? CODES[id] : null; if (!id) return [false, 'Type a code first.']; if (!C) { Snd.play('no'); return [false, 'That is not a code. Check the spelling.']; }
    const known = S.codes.includes(id); let say; if (C.gift && known) { Snd.play('no'); return [false, 'You have already used that one in this save file.']; }
    if (!known) S.codes.push(id); if (C.gift) say = C.gift(); else { S.fun[C.fun] = !S.fun[C.fun]; say = S.fun[C.fun] ? C.on + ' Use the code again to turn it off.' : C.off; Snd.play('skill'); this.apply(); G.hero.dress(); } saveNow(); return [true, say];
  },
  // Shows the switches on what is already there. New people are built with them (human in models.js).
  apply() { document.body.classList.toggle('disco', !!S.fun.disco); for (const p of [...G.folk, ...G.foes]) if (p.rig && p.rig.type === 'human') p.rig.head.scale.setScalar(S.fun.big ? 1.9 : 1); },
  open(note) {
    const p = UI.open('fair'); UI.head(p, 'Secret codes'); p.querySelector('.x').onclick = () => { Snd.play('ui'); UI.pause(); }; const b = el('div', 'scroll codes'), f = el('form'), i = el('input'), say = el('p', 'say' + (note ? note[0] ? ' yes' : ' no' : ''), note ? note[1] : 'Big or small letters do not matter.');
    i.type = 'text'; i.maxLength = 24; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('autocapitalize', 'characters'); i.placeholder = 'Type a code'; i.setAttribute('aria-label', 'Code'); const go = btn('Use', () => {}, 'main'); go.type = 'submit'; f.append(i, go); f.onsubmit = e => { e.preventDefault(); i.blur(); this.open(this.use(i.value)); };
    b.append(f, say, el('h2', '', `Found: ${S.codes.length} of ${Object.keys(CODES).length}`)); const L = el('div', 'found'); for (const id of S.codes) if (CODES[id]) { const C = CODES[id]; L.append(C.fun ? btn(`${id}<small>${S.fun[C.fun] ? 'On' : 'Off'}</small>`, () => this.open(this.use(id)), S.fun[C.fun] ? 'on' : '') : el('span', '', id)); } b.append(L); p.append(b);
  },
};
