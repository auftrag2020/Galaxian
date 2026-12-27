'use strict';
// ---- Playing as other people: swap into a passer-by or a character, with free money and no damage if you like ----

// Characters you can become. look is made of the same parts as everyone else's.
const COP = { top: '#24406e', leg: '#1c2433', shoe: '#14110f', hat: 'cop', hatc: '#1c3158' };
const CAN_BE = [
  { name: 'Odette', text: 'Runs Vance Auto', look: WHO.odette }, { name: 'Nonna Bea', text: 'Cooks the best noodles in Old Town', look: WHO.bea, size: 0.92 },
  { name: 'Wick', text: 'The night voice of Tide FM', look: WHO.wick }, { name: 'Bruno', text: 'Used to hit people for Hale', look: WHO.bruno, size: 1.12 },
  { name: 'Cornelius Hale', text: 'Wants to own the whole city', look: WHO.hale }, { name: 'A Greycoat', text: 'One of Hale\'s guards', look: GREY },
  { name: 'A police officer', text: 'Only the uniform. The other officers are not fooled', look: COP },
];

const Roles = {
  get now() { return Game.s && Game.s.as; },
  // Free money and no damage only count while you are someone else, so the story stays Remy's.
  rich: () => !!(Game.s && Game.s.as && Game.s.rich), safe: () => !!(Game.s && Game.s.as && Game.s.safe),

  become(as) { Game.s.as = as; Player.dress(); if (this.safe()) Hero.hp = 100; Hud.last.money = null; },
  back(why) { if (!this.now) return; this.become(null); Hud.toast(why || 'You are Remy again'); },
  character(c) { this.become({ name: c.name, look: People.look(c.look), size: c.size || 1 }); },
  stranger() { this.become({ name: 'A stranger', look: People.look(), size: rnd(0.93, 1.08) }); },

  // The passer-by closest to you, and swapping places with them. Your old body walks off as one of the crowd.
  nearest() { let best = null, d = 130; for (const p of People.list) if (p.ped && !p.out && !p.gone && !p.fall && !p.car && !p.swim) { const q = dist2(p.x, p.z, Hero.x, Hero.z); if (q < d) { d = q; best = p; } } return best; },
  swap(p) {
    if (Hero.car) Player.leave(true); const old = People.make(Hero.x, Hero.z, { hp: 35, y: Hero.y, rot: Hero.rot, size: Hero.size }); old.look = Hero.look; old.side = 'civ'; old.ped = true; old.pace = 1.4;
    const { x, y, z, rot, look, size } = p; p.gone = true; this.become({ name: 'A passer-by', look, size }); Player.place(x, z, rot, y + 0.5);
  },

  page() {
    const s = Game.s, as = s.as, busy = Story.run ? 'Finish the mission first' : Job.on ? 'Finish the job first' : '', again = () => this.page(), pick = f => () => { if (busy) return Hud.toast(busy); f(); again(); }, near = this.nearest(), flip = k => () => { s[k] = !s[k]; if (this.safe()) Hero.hp = 100; again(); };
    const extra = (k, t, d) => ({ t, d: as || !s[k] ? d : 'Starts when you become someone else', r: s[k] ? 'On' : 'Off', on: flip(k) });
    Menu.page('Play as someone else', [
      ...(as ? [{ t: 'Be Remy again', d: 'Missions always put you back in Remy\'s shoes', sw: OUTFITS[s.outfit].top, on: pick(() => this.become(null)) }] : []),
      { head: 'While you are someone else' }, extra('rich', 'Infinite money', 'Everything is free, and you keep what you buy'), extra('safe', 'Invincible', 'Nothing hurts you and the police cannot arrest you'),
      { head: 'People on the street' }, { t: 'Swap with the nearest person', d: near ? `${Math.round(dist2(near.x, near.z, Hero.x, Hero.z))} m away. You take their place, and your old body walks off` : 'Nobody is close enough', sw: near ? css(near.look.top) : '#555', off: !near || !!busy, on: pick(() => this.swap(near)) }, { t: 'A random stranger', d: 'Someone new every time', sw: '#8a8578', off: !!busy, on: pick(() => this.stranger()) },
      { head: 'Characters' }, ...CAN_BE.map(c => ({ t: c.name, d: c.text, sw: c.look.top, sel: !!as && as.name === c.name, off: !!busy, on: pick(() => this.character(c)) })),
    ], { back: () => { Cam.cut = null; Menu.open(); }, keep: true, cls: 'look', sub: busy || `You are ${as ? as.name.replace(/^A /, 'a ') : 'Remy'}` });
    if (!Hero.car && !Hero.swim) Menu.pose();
  },
};
