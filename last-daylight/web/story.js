'use strict';
// Story scenes are played with the real 3D world and characters. A shot is:
// { cam: [from, to], look: [from, to], d: seconds, who, text, on: () => {}, tick: (k, dt) => {} }
// Shots with text wait for a tap. `who` left out means the narrator is speaking.

const Scene = {
  list: null, i: 0, t: 0, actors: {}, done: null, shown: 0,
  play(shots, done) {
    G.mode = 'scene'; document.body.classList.add('scene'); $('skip').hidden = false; this.list = shots; this.i = -1; this.done = done; this.actors = this.actors || {}; Input.reset(); this.next();
  },
  actor(name, rig, x, z, yaw, pose = {}, y) { this.drop(name); G.world.scene.add(rig.root); return (this.actors[name] = { rig, x, z, y: y === undefined ? G.world.height(x, z) : y, yaw, pose, t: rnd(5), phase: 0 }); },
  drop(name) { const a = this.actors[name]; if (a) { freeRig(a.rig); delete this.actors[name]; } },
  next() { this.i++; if (this.i >= this.list.length) return this.end(); const s = this.list[this.i]; this.t = 0; this.shown = 0; if (s.on) s.on(); UI.caption(s.who, s.text ? '' : null); },
  tap() { if (!this.list) return; const s = this.list[this.i]; if (this.t < 0.25) return; if (s.text && this.shown < s.text.length) { this.shown = s.text.length; UI.caption(s.who, s.text, true); } else if (s.text || this.t > 0.6) { Snd.play('ui'); this.next(); } },
  end() { if (!this.list) return; const shots = this.list, d = this.done; for (let k = this.i + 1; k < shots.length; k++) if (shots[k].must) shots[k].must(); this.list = null; this.done = null; for (const n in this.actors) this.drop(n); document.body.classList.remove('scene'); $('skip').hidden = true; UI.caption(null, null); UI.card(null); G.mode = 'play'; Input.reset(); if (d) d(); },
  update(dt) {
    const s = this.list[this.i]; this.t += dt; const k = clamp(this.t / (s.d || 5), 0, 1), e = ease(k), P = (p, o) => { const a = p[0], b = p[1] || a; o.set(lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)); };
    if (s.cam) { P(s.cam, G.camPos); P(s.look, G.camLook); } if (s.tick) s.tick(k, dt);
    for (const n in this.actors) { const a = this.actors[n]; a.t += dt; if (a.pose.speed) { a.phase += dt * 9 * a.pose.speed; } a.rig.root.position.set(a.x, a.y, a.z); a.rig.root.rotation.y = a.yaw; if (a.rig.type !== 'worm') poseFoe(a.rig, { t: a.t, phase: a.phase, ...a.pose }); }
    if (s.text) { const o = Math.floor(this.shown); this.shown = Math.min(s.text.length, this.shown + dt * 46); if (Math.floor(this.shown) !== o) { UI.caption(s.who, s.text.slice(0, Math.floor(this.shown)), this.shown >= s.text.length); if (s.who && o % 4 === 0) Snd.play('text'); } }
    else if (this.t >= (s.d || 3)) this.next();
  },
};

// Camera positions worked out from the ground, so scenes fit any terrain.
const gy = (x, z) => G.world.height(x, z);
const at = (x, h, z) => [x, gy(x, z) + h, z];

const Story = {
  intro(done) {
    const W = G.world, h = G.hero; h.x = 2.2; h.z = 4.4; h.yaw = 0.5; h.y = gy(h.x, h.z); drawSun(5); W.applyLight(1); W.lightTo = 1; G.wren.visible = false; Snd.music('title');
    const s = W.sunDir, sky = [s.x * 100, s.y * 100, s.z * 100]; const king = Scene.actor('king', bossModel('king'), 0, -24, 0.2, {}); king.y += 3.4; king.rig.root.visible = false; const stage = mk([['cyl', [2.2, 2.8, 3.6, 8], [0, 1.6, 0], '#54497e']]); stage.position.set(0, gy(0, -24), -24); W.scene.add(stage); stage.visible = false;
    const night = () => { drawSun(0); W.applyLight(0); W.lightTo = 0; king.rig.root.visible = false; stage.visible = false; };
    Scene.play([
      { d: 7, cam: [at(-9, 1.6, 24), at(-6, 2.2, 20)], look: [[0, 14, -20], [0, 17, -24]], text: 'For a thousand years, the sun came up over Lanternhold every single morning.' },
      { d: 6, cam: [at(3, 1.4, -14), at(2.2, 1, -16)], look: [at(0, 6.4, -24), at(0, 7.4, -24)], text: 'Then King Vesper raised his sword to the sky.', on: () => { king.rig.root.visible = stage.visible = true; king.yaw = 0.15; }, tick: k => { king.pose.raise = Math.max(0.001, ease(k * 2)); } },
      { d: 2.8, cam: [at(0, 2, 10), at(0, 2, 10)], look: [sky, sky], on: () => { Snd.play('skill'); }, tick: (k, dt) => { if (k > 0.35 && !W.broke) { W.broke = true; drawSun(0); W.lightTo = 0; Snd.play('shatter'); Snd.play('boom'); G.shake = 1.2; Fx.burst(s.x * 60, s.y * 60, s.z * 60, ['#ffe27a', '#fff6cf', '#ff8a4a'], 90, 34, 1.6, 2.4, 4); for (let i = 0; i < 4; i++) dropRock(-60 + i * 40, -60, 5, 2.2, '#ffd75e', () => {}); } }, must: night },
      { d: 7, cam: [at(18, 9, 20), at(12, 7, 22)], look: [[0, 2, 0], [0, 2, -4]], text: 'The sun broke into four pieces, and they fell to the far ends of the world. After that, nothing grew, and the night started walking.', on: night },
      { d: 6, cam: [at(5.6, 1.7, 9.5), at(4.8, 1.6, 8.6)], look: [at(1.8, 1.5, 4), at(1.8, 1.5, 4)], text: 'Only one lamp in the world was still burning. You were the one who kept it lit.' },
      { d: 5, who: 'A small voice', cam: [at(4.2, 1.6, 7.6), at(4, 1.6, 7.4)], look: [at(2.2, 1.6, 4.4), at(2.2, 1.6, 4.4)], text: "Hello? Oh, good! You can see me. Nobody ever sees me.", on: () => { G.wren.visible = true; Snd.play('light'); }, must: () => { G.wren.visible = true; } },
      { d: 5, who: 'Wren', cam: [at(4, 1.6, 7.4), at(3.4, 1.6, 7)], look: [at(2.4, 1.6, 4.4), at(2.4, 1.7, 4.4)], text: "I'm Wren. I can feel where the pieces fell. If we find all four, I think we can wake the sun up." },
      { d: 5, who: 'Wren', cam: [at(9, 4, 14), at(6, 5, 16)], look: [at(-4, 1, -4), at(4, 1, -5)], text: "But you're holding a hay knife. Visit the shops first, then take the gate to Goldmeadow. I'll be right beside you." },
    ], () => { W.scene.remove(stage); done(); });
  },
  // A slow flight over a new land.
  arrive(id, done) {
    const g = REGIONS[id], lines = {
      meadow: "It's harvest time here. It has been harvest time for a year. Look for the purple crystals. Those are the night rifts!",
      desert: "The sand is still warm. Something big is moving under it, so keep your feet busy.",
      frost: "It's so quiet. Snow should be lovely. This just feels like somebody holding their breath.",
      forge: "These are the king's forges. Don't step in the orange parts. I shouldn't have to say it, but I'm saying it.",
      citadel: "That tall tower, with the light on. That's my window. I remember it now.",
    };
    const m = MARKS[DECOR[id].mark]; Scene.play([
      { d: 5, cam: [at(-26, 24, -34), at(-14, 20, -8)], look: [[m.at[0], 12, Math.max(m.at[1], -80)], [0, 4, 30]], on: () => UI.card(g.name, g.sub) },
      { d: 4.5, who: lines[id] ? 'Wren' : (Story2.arrive[id] || Story4.arrive[id])[0], cam: [at(7, 5, 88), at(3.5, 3.4, 86)], look: [at(0, 1.4, 74), at(0, 1.4, 72)], text: lines[id] || (Story2.arrive[id] || Story4.arrive[id])[1], on: () => UI.card(null) },
    ], done);
  },
  bossIntro(id, boss, done) {
    const A = G.world.arena, h = G.hero, L = { mossback: ['Wren', 'The hill has eyes. The hill has EYES!'], worm: ['Wren', "Don't stand still. It hears your feet!"], queen: ['Vintra', 'Hush. The king asked for a long night, and I have made him one.'], titan: ['Vulkar', 'I made the sword that broke the sun. You think a little lamplighter can break me?'], king: ['Vesper', 'Stop there, lamplighter. One more step, and the morning comes.'] }[id] || Story2.boss[id] || Story4.boss[id];
    h.x = A.x; h.z = A.z + 12; h.yaw = Math.PI; h.y = gy(h.x, h.z); h.atk = null; h.roll = 0; boss.hidden = false; const b = boss.info, H = boss.height;
    const shots = [{ d: 3.2, cam: [at(A.x + 9, 2, A.z + 6), at(A.x + 6, 2.4, A.z + 4)], look: [[boss.x, boss.y + H * 0.35, boss.z], [boss.x, boss.y + H * 0.62, boss.z]], on: () => { UI.card(b.name, b.sub); Snd.play('roar'); G.shake = 0.6; boss.yaw = 0.3; }, tick: (k, dt) => { boss.t += dt; if (id === 'worm') boss.up = Math.min(1, boss.up + dt * 1.6); boss.cast = k < 0.7 ? 1 : 0; boss.sync(); if (id === 'worm' && k < 0.4) Fx.burst(boss.x, boss.y + 0.4, boss.z, '#e8bd78', 3, 8, 0.4, 0.8); } },
      { d: 4, who: L[0], text: L[1], cam: [at(A.x - 4, 2.2, A.z + 17), at(A.x - 3, 2.1, A.z + 16)], look: [[boss.x, boss.y + H * 0.45, boss.z], [boss.x, boss.y + H * 0.45, boss.z]], on: () => UI.card(null), tick: (k, dt) => { boss.t += dt; boss.cast = 0; boss.sync(); } }];
    if (id === 'null') Story2.bossMore.forEach(([who, text], i) => shots.push({ d: 4, who, text, on: () => { if (who === 'Nova') Scene.actor('n', calm(novaModel()), A.x + 2, A.z + 13, Math.PI); }, cam: i ? [at(A.x + 3.4, 1.9, A.z + 9.4), at(A.x + 3, 1.8, A.z + 9.8)] : [at(A.x + 3, 2.4, A.z - 3), at(A.x + 2.2, 2.6, A.z - 4)], look: i ? [at(A.x + 1.4, 1.5, A.z + 13), at(A.x + 1.4, 1.5, A.z + 13)] : [[boss.x, boss.y + 3, boss.z], [boss.x, boss.y + 3.2, boss.z]] }));
    if (id === 'king') shots.push(
      { d: 4, who: 'Vesper', text: 'The doctors said that my daughter would not live past sunrise. So I made sure the sun would never rise.', cam: [at(A.x + 3, 2.8, A.z - 3), at(A.x + 2.4, 3, A.z - 4)], look: [[boss.x, boss.y + 3.4, boss.z], [boss.x, boss.y + 3.5, boss.z]] },
      { d: 4, who: 'Wren', text: "Papa. It's me. I've been gone for a long time now. I only stayed so you wouldn't be alone in the dark.", cam: [at(A.x + 2.4, 1.8, A.z + 14.6), at(A.x + 2, 1.8, A.z + 14.2)], look: [at(A.x, 1.7, A.z + 12), at(A.x, 1.8, A.z + 12)] },
      { d: 4, who: 'Vesper', text: 'No. That is the night, wearing her voice. I will not let it have her!', cam: [at(A.x - 3, 2.6, A.z - 2), at(A.x - 2, 2.4, A.z - 3.4)], look: [[boss.x, boss.y + 3.4, boss.z], [boss.x, boss.y + 3.6, boss.z]], tick: (k, dt) => { boss.t += dt; boss.cast = k; boss.sync(); } });
    Scene.play(shots, () => { boss.cast = 0; if (id === 'worm') boss.up = 1; done(); });
  },
  shard(id, done) {
    const A = G.world.arena, h = G.hero, n = shardCount(); h.x = A.x; h.z = A.z + 3; h.yaw = 0; h.y = gy(h.x, h.z); h.atk = null; h.roll = 0; h.move = 0; const y = h.y;
    const piece = mk([['oct', [0.6], [0, 0, 0], '#ffe27a', { s: [0.8, 1.3, 0.5], glow: true }], ['oct', [0.36], [0.35, -0.2, 0.1], '#fff6cf', { s: [0.7, 1.2, 0.5], glow: true }]]); piece.add(glowSprite('#ffcf4a', 6, 0.9)); G.world.scene.add(piece); piece.position.set(A.x, y + 9, A.z + 3);
    const lit = () => { drawSun(n); G.world.lightTo = 1; }; const s = G.world.sunDir, more = {
      meadow: [['Wren', "That's one! Look up. Look up!"], ['Wren', "Poor old Mossback only wanted to sleep. The dark wouldn't let him."]],
      desert: [['Wren', 'Two! I can almost smell the morning. Bread, and wet grass.'], ['Wren', "Wait. How do I know what morning smells like? I don't think I've ever left the night."]],
      frost: [['Vintra', 'He asked me to keep it cold. He said the girl would live as long as morning never came.'], ['Wren', 'What girl? Lamplighter, what girl?']],
      forge: [['Vulkar', 'The king wept when I gave him that sword. It was for his daughter. She was so sick.'], ['Vulkar', 'Little Wren, he called her.'], ['Wren', '...Oh.'], ['Wren', 'Then I know where he is. We have to go to the citadel. I want to talk to my father.']],
    }[id];
    const near = i => ({ cam: [at(A.x + (i % 2 ? -3 : 3), 1.9, A.z + 6.6), at(A.x + (i % 2 ? -2.6 : 2.6), 1.8, A.z + 6.2)], look: [[A.x, y + 1.7, A.z + 3], [A.x, y + 1.7, A.z + 3]] });
    Snd.music('dawn'); Scene.play([
      { d: 3.4, cam: [at(A.x + 5, 1.4, A.z + 10), at(A.x + 3, 1.8, A.z + 8)], look: [[A.x, y + 4, A.z + 3], [A.x, y + 2.4, A.z + 3]], tick: (k, dt) => { h.t += dt; piece.position.y = lerp(y + 9, y + 2.9, ease(k)); piece.rotation.y += dt * 2; h.castUp = ease(k); Fx.bit(piece.position.x + rnd(-0.6, 0.6), piece.position.y, piece.position.z + rnd(-0.6, 0.6), 0, -1, 0, '#ffe27a', 0.14, 0.8); } },
      { d: 2.6, cam: [at(A.x + 1, 1.2, A.z + 9), at(A.x + 1, 1.2, A.z + 9)], look: [[A.x + s.x * 50, y + 3 + s.y * 50, A.z + s.z * 50], [A.x + s.x * 50, y + 4 + s.y * 50, A.z + s.z * 50]], on: () => { Snd.play('light'); Fx.pillar(A.x - 2.5, y, A.z, '#ffe27a', 0.7, 60, 2.2); piece.visible = false; lit(); G.shake = 0.4; }, must: lit },
      ...more.map(([who, text], i) => ({ d: 4, who, text, ...near(i) })),
    ], () => { G.world.scene.remove(piece); h.castUp = 0; done(); });
  },
  ending(done) {
    const A = G.world.arena, W = G.world, h = G.hero; h.x = A.x + 3.4; h.z = A.z + 3; h.yaw = -2.4; h.y = gy(h.x, h.z); h.atk = null; h.roll = 0; h.move = 0; const y = gy(A.x, A.z), king = Scene.actor('king', bossModel('king'), A.x, A.z, 0.2, { sit: 1 }); king.rig.weapon.visible = false; G.wrenAt = [A.x + 0.5, y + 1.9, A.z + 1.9]; W.lightTo = 0.12; Snd.music('dawn'); const s = W.sunDir;
    const close = (a, b) => ({ cam: [at(A.x + a, 1.9, A.z + 5), at(A.x + b, 1.8, A.z + 4.6)], look: [[A.x, y + 1.9, A.z], [A.x, y + 1.9, A.z]] });
    const day = () => { drawSun(5); W.lightTo = 1; };
    Scene.play([
      { d: 5, who: 'Vesper', text: 'I only wanted one more day with you.', ...close(-2.6, -2) },
      { d: 5, who: 'Wren', text: 'You gave me a whole year of them, Papa. But everybody else needs theirs back.', ...close(2.4, 1.9) },
      { d: 5, who: 'Vesper', text: 'Will it hurt?', ...close(-2, -1.6) },
      { d: 5, who: 'Wren', text: "No. It's just morning.", ...close(1.6, 1.2) },
      { d: 5, cam: [at(A.x + 1, 1.6, A.z + 10), at(A.x + 1, 1.6, A.z + 11)], look: [[A.x, y + 3, A.z], [A.x + s.x * 50, y + 4 + s.y * 50, A.z + s.z * 50]], on: () => { Snd.play('light'); }, tick: k => { G.wrenAt = [lerp(A.x + 0.5, A.x + s.x * 40, k * k), lerp(y + 1.9, y + s.y * 46, k * k), lerp(A.z + 1.9, A.z + s.z * 40, k * k)]; if (k > 0.75 && !W.up) { W.up = true; day(); Snd.play('light'); Snd.play('level'); G.shake = 0.4; } }, must: () => { day(); G.wren.visible = false; } },
      { d: 7, cam: [at(A.x - 9, 5, A.z + 16), at(A.x - 14, 11, A.z + 26)], look: [[A.x, y + 3, A.z], [A.x, y + 9, A.z - 20]], text: 'The sun came up. It came up the next day too, and the day after that.', on: () => { G.wren.visible = false; } },
      { d: 7, cam: [at(A.x + 14, 12, A.z + 30), at(A.x + 6, 9, A.z + 34)], look: [[A.x, y + 14, A.z - 30], [A.x + s.x * 80, y + s.y * 80, A.z + s.z * 80]], text: 'And every morning, just before it rises, one small light gets there first.' },
      { d: 6, cam: [at(A.x + 6, 9, A.z + 34), at(A.x + 4, 9, A.z + 36)], look: [[A.x + s.x * 80, y + s.y * 80, A.z + s.z * 80], [A.x + s.x * 80, y + s.y * 80, A.z + s.z * 80]], on: () => UI.card('Last Daylight', 'You saved the world. Thank you for playing.') },
    ], () => { G.wrenAt = null; done(); });
  },
  // What the people in town say. Lines change with how many pieces of the sun you have.
  elder() { const n = shardCount(); if (S.ended) return Story2.elder(); return [
    [['Elder Isolde', 'So the lamp picked you. Good. It has better taste than I do.'], ['Elder Isolde', 'Buy something with an edge from Brunna, and something solid from Osric. Then walk through the north gate to Goldmeadow.'], ['Elder Isolde', 'In every land there are three night rifts. Close them all and the thing guarding the sun piece will have to face you.']],
    [['Elder Isolde', 'I saw the sky change. I had forgotten that shadows have colours in them.'], ['Elder Isolde', 'The second piece fell in the Sunscar Desert. Keep moving out there. The sand listens.']],
    [['Elder Isolde', 'Two pieces. The bakers have started arguing about breakfast again. It is wonderful.'], ['Elder Isolde', 'Next is Frostpine. Queen Vintra was a friend of the king, before all this.']],
    [['Elder Isolde', 'You are asking about a girl? The king had a daughter. She was ill for a long time.'], ['Elder Isolde', 'We never heard what happened to her. The sun broke that same week. Go to the Cinderdeep. Vulkar forged the sword.']],
    [['Elder Isolde', 'All four pieces, and the little light beside you has gone very quiet.'], ['Elder Isolde', 'The way to the Eclipse Citadel is open. Osric and Brunna have something special for you. Do not go up there without it.']],
  ][n]; },
  saved: ['I was in that cage for so long that I named the rats. Thank you.', 'I am going to stand in the light for a while, if that is all right.', 'I told the others somebody would come. I did not really believe it.', 'Do you need anything carried? I owe you a lot of carrying.', 'They took my hat. I want you to know that I am still angry about the hat.', 'It smells like bread here. You have no idea.', 'Is it true about the little light that follows you?', 'I used to be afraid of the dark. Now I am just tired of it.', 'If you ever go up to the citadel, watch the edges.', 'I lit this lamp before you did. You are doing it better.'],
};
