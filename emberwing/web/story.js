'use strict';
// The story: painted cutscenes, conversations, and everything characters say.
const P = {}; // scene painters: (g, t, w) on a view that is w by 400
function skyFill(g, w, ...c) { const f = g.createLinearGradient(0, 0, 0, VH); c.forEach((k, i) => f.addColorStop(i / (c.length - 1), k)); g.fillStyle = f; g.fillRect(0, 0, w, VH); }
function stars(g, w, t, n = 60) { const r = seeded(9); for (let i = 0; i < n; i++) { g.globalAlpha = 0.3 + 0.4 * Math.abs(Math.sin(t + i)); g.fillStyle = '#ffe9d0'; circ(g, r() * w, r() * 220, r() * 1.5 + 0.4); } g.globalAlpha = 1; }
function town(g, w, lit, t) { const r = seeded(4); for (let i = 0; i < 13; i++) { const x = (i + r() * 0.6) * w / 12, h = 26 + r() * 46, b = 18 + r() * 14; g.fillStyle = '#150d1c'; g.fillRect(x - b, 330 - h, b * 2, h + 80); poly(g, x - b * 1.4, 332 - h, x + b * 1.4, 332 - h, x + 4, 300 - h - b * 0.6); if (lit > i / 13) { g.fillStyle = '#ffc25a'; rrect(g, x - 6, 338 - h, 7, 11, 3); rrect(g, x + 5, 346 - h, 6, 10, 3); glow(g, x, 344 - h, 40, '#ffb45a', 0.5); } } g.fillStyle = '#0c0712'; g.fillRect(0, 330, w, 80); }
function tower(g, x, lit, t) {
  if (lit > 0) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const a = t * 0.12 + i * TAU / 6; g.globalAlpha = 0.11 * lit; g.fillStyle = '#ffe9a0'; poly(g, x, 104, x + Math.cos(a - 0.09) * 900, 104 + Math.sin(a - 0.09) * 900, x + Math.cos(a + 0.09) * 900, 104 + Math.sin(a + 0.09) * 900); } g.restore(); glow(g, x, 104, 230, '#ffd88a', lit); }
  g.fillStyle = '#241624'; poly(g, x - 42, 340, x - 23, 136, x + 23, 136, x + 42, 340); g.fillStyle = '#3a2434'; for (let i = 0; i < 4; i++) g.fillRect(x - 27 - i * 4, 176 + i * 40, 54 + i * 8, 6); g.fillRect(x - 40, 132, 80, 9);
  g.fillStyle = lit > 0.05 ? '#fff0c0' : '#1a1220'; g.globalAlpha = lit > 0.05 ? clamp(lit, 0.2, 1) : 1; oval(g, x, 104, 25, 29); g.globalAlpha = 1; g.strokeStyle = '#5a3a44'; g.lineWidth = 4; for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(x + s * 25, 133); g.quadraticCurveTo(x + s * 32, 100, x, 72); g.stroke(); } g.fillStyle = '#3a2434'; poly(g, x - 31, 80, x + 31, 80, x, 40);
}
function ashFall(g, w, t, c = '#c8a8a0', n = 40) { g.fillStyle = c; for (let i = 0; i < n; i++) { g.globalAlpha = 0.5; circ(g, ((i * 97 + Math.sin(t + i) * 20 + t * 12) % w + w) % w, (i * 53 + t * (18 + i % 5 * 6)) % 420, 1 + i % 3 * 0.6); } g.globalAlpha = 1; }
function moth(g, x, y, s, o = {}) { g.save(); g.translate(x, y); g.scale(s * (o.left ? -1 : 1), s); drawMoth(g, Object.assign({ t: G.t }, o)); g.restore(); }
function wingFlock(g, x, y, t, n, to) { for (let i = 0; i < n; i++) { const q = (t * 0.13 + i / n) % 1, px = lerp(x + Math.sin(i * 7) * 260, to[0], q), py = lerp(y + Math.cos(i * 5) * 60, to[1], q * q), s = (1 - q) * 7 + 2, f = Math.abs(Math.sin(t * 12 + i)); g.globalAlpha = 1 - q * 0.4; g.fillStyle = i % 3 ? '#ff9a4a' : '#ffd07a'; oval(g, px - s * 0.6 * f, py, s * f, s * 0.8, 0.5); oval(g, px + s * 0.6 * f, py, s * f, s * 0.8, -0.5); } g.globalAlpha = 1; }
P.lit = (g, t, w) => { skyFill(g, w, '#1d1430', '#6a3a4a', '#e08a4a'); tower(g, w * 0.5, 1, t); town(g, w, 1, t); wingFlock(g, w * 0.5, 280, t, 9, [w * 0.5, 104]); };
P.dying = (g, t, w) => { const l = clamp(1 - (t - 1) / 2.2, 0, 1) * (t > 1 && t < 3 && Math.sin(t * 40) > 0.3 ? 0.6 : 1); skyFill(g, w, '#0f0a18', l > 0.4 ? '#4a2a3c' : '#1f1424', l > 0.4 ? '#8a4a3a' : '#34202c'); if (l < 0.5) stars(g, w, t); tower(g, w * 0.5, l, t); town(g, w, l, t); };
P.eyes = (g, t, w) => { skyFill(g, w, '#07040a', '#120a18', '#1d1020'); const r = seeded(3); for (let i = 0; i < 16; i++) { const x = r() * w, y = 90 + r() * 200, s = 3 + r() * 6, k = clamp(t * 1.4 - i * 0.18, 0, 1), b = Math.sin(t * 1.3 + i * 2) > 0.96 ? 0.1 : 1; g.fillStyle = i % 4 ? '#ff6a3a' : '#c8a0ff'; g.globalAlpha = k; oval(g, x - s * 1.5, y, s * 0.8, s * b, 0.3); oval(g, x + s * 1.5, y, s * 0.8, s * b, -0.3); } g.globalAlpha = 1; g.fillStyle = '#0a060e'; for (let i = 0; i < 9; i++) { g.strokeStyle = '#0a060e'; tree(g, seeded(i), i * w / 8, 410, 260 + i % 3 * 40, 18); } };
P.leaving = (g, t, w) => { skyFill(g, w, '#150f22', '#33202f', '#5a3434'); stars(g, w, t, 30); g.fillStyle = '#1c1220'; g.fillRect(0, 300, w, 120); g.fillStyle = '#140c18'; g.beginPath(); g.moveTo(0, 90); g.lineTo(w * 0.27, 130); g.lineTo(w * 0.27, 310); g.lineTo(0, 310); g.fill(); g.fillStyle = '#ffb45a'; g.globalAlpha = 0.85; rrect(g, w * 0.17, 190, 56, 112, 28); g.globalAlpha = 1; glow(g, w * 0.2, 250, 130, '#ffb45a', 0.5); const x = lerp(w * 0.44, w * 0.74, ease(t / 9)); moth(g, w * 0.3, 302, 2.1, {}); glow(g, x + 42, 212, 110 + Math.sin(t * 6) * 6, '#ffc25a', 0.9); moth(g, x, 302, 2.7, { run: true, cold: false }); tower(g, w * 0.92, 0, t); ashFall(g, w, t); };
P.title = (g, t, w) => { skyFill(g, w, '#150f22', '#33202f', '#6a3a38'); stars(g, w, t, 40); for (let i = 0; i < 7; i++) { g.fillStyle = g.strokeStyle = '#1f1424'; tree(g, seeded(i + 30), w * (0.3 + i * 0.12), 330, 200 + i % 3 * 60, 12); } tower(g, w * 0.9, 0, t); g.fillStyle = '#140c18'; g.fillRect(0, 312, w, 100); g.fillStyle = '#2a1c2a'; for (let i = 0; i < 24; i++) oval(g, i * w / 23, 314, 34, 5 + i % 3 * 3); const x = w * 0.66; glow(g, x, 230, 190 + Math.sin(t * 5) * 6, '#ff9a3a', 0.8); g.save(); g.translate(x, 316); g.scale(3.9, 3.9); drawMoth(g, { t }); g.restore(); ashFall(g, w, t); };
P.wake = (g, t, w) => { skyFill(g, w, '#120c18', '#2a1c2a', '#4a2e34'); for (let i = 0; i < 8; i++) { g.fillStyle = g.strokeStyle = '#1a111d'; tree(g, seeded(i + 20), i * w / 7, 330, 230 + i % 3 * 50, 15); } g.fillStyle = '#231825'; g.fillRect(0, 318, w, 100); g.fillStyle = '#3a2a38'; for (let i = 0; i < 20; i++) oval(g, i * w / 19, 320, 40, 7 + i % 3 * 3); const k = clamp((t - 1) / 1.5, 0, 1), up = ease((t - 2.6) / 0.9); glow(g, w * 0.5, 270, 30 + k * 150 + Math.sin(t * 5) * 6, '#ff9a3a', k); g.save(); g.translate(w * 0.5, 318); g.rotate(lerp(-1.45, 0, up)); g.scale(2.6, 2.6); drawMoth(g, { t }); g.restore(); ashFall(g, w, t); };
P.beetle = (g, t, w) => { skyFill(g, w, '#3a2030', '#a85a3a', '#ffc87a'); glow(g, w * 0.7, 120, 260, '#ffe08a', 0.9); g.fillStyle = '#2a1826'; g.fillRect(0, 306, w, 120); g.save(); g.translate(w * 0.42, 308); g.scale(0.8, 0.8); EDRAW.bramble(g, { t, sq: Math.sin(t * 2) * 0.2 }, false); g.restore(); for (let i = 0; i < 4; i++) { g.save(); g.translate(w * 0.55 + i * 40, 308); g.scale(-1, 1); EDRAW.mite(g, { t: t + i }, false); g.restore(); } wingFlock(g, w * 0.4, 230, t, 6, [w * 0.7, 110]); g.fillStyle = '#ffb06022'; g.fillRect(0, 0, w, VH); };
P.order = (g, t, w) => { skyFill(g, w, '#04181f', '#0c4a4c', '#2a9a84'); for (let i = 0; i < 6; i++) mushroom(g, i * w / 5, 330, 130 + i % 3 * 70, 120, '#0a3338', '#0a3338'); g.fillStyle = '#062126'; g.fillRect(0, 310, w, 100); glow(g, w * 0.4, 200, 200, '#a8ffe8', 0.6); g.save(); g.translate(w * 0.4, 312); g.scale(1.9, 1.9); drawQueen(g, t); g.restore(); g.save(); g.translate(w * 0.66, 312); g.scale(-1.35, 1.35); g.rotate(0.12); EDRAW.venna(g, { t, pose: 0 }, false); g.restore(); };
P.ledger = (g, t, w) => { skyFill(g, w, '#180d08', '#5a2e12', '#c87830'); gear(g, w * 0.14, 110, 86, t * 0.3, '#3d220f', '#5a2e12'); gear(g, w * 0.86, 170, 110, -t * 0.24, '#3d220f', '#5a2e12'); glow(g, w * 0.5, 70, 190, '#fff0b0', 0.95); g.fillStyle = '#fff4d0'; oval(g, w * 0.5, 40, 80, 46); g.fillStyle = '#1a0c06'; oval(g, w * 0.5, 44, 22, 28); g.fillStyle = '#25140a'; g.fillRect(0, 316, w, 90); wingFlock(g, w * 0.5, 300, t, 26, [w * 0.5, 62]); g.save(); g.translate(w * 0.24, 318); g.scale(1.1, 1.1); EDRAW.foreman(g, { t, pose: 0 }, false); g.restore(); };
P.queen = (g, t, w) => { const k = clamp((t - 2.5) / 2, 0, 1); skyFill(g, w, '#120d0a', k > 0.5 ? '#2a2420' : '#6a5020', k > 0.5 ? '#3a3a4a' : '#f0d48a'); glow(g, w * 0.62, 150, 240, '#fff0b0', 1 - k); g.fillStyle = '#fff4d0'; g.globalAlpha = 1 - k * 0.85; oval(g, w * 0.62, 150, 92, 86); g.globalAlpha = 1; g.fillStyle = '#1a0c06'; oval(g, w * 0.62, 150, 30, 60 * (1 - k) + 2); g.fillStyle = '#17110a'; g.fillRect(0, 326, w, 90); for (let i = 0; i < 7; i++) { g.fillStyle = '#1c140a'; g.fillRect(i * w / 6 - 13, 0, 26, 330); g.fillStyle = '#4a3a1c'; g.fillRect(i * w / 6 - 19, 312, 38, 14); g.fillRect(i * w / 6 - 13, 0, 4, 326); } g.save(); g.translate(w * 0.36, 328); g.scale(2.1, 2.1); drawQueen(g, t); g.restore(); if (k > 0) glow(g, w * 0.36, 200, 160 * k, '#9ff0e0', 0.7); };
P.siblings = (g, t, w) => { skyFill(g, w, '#0d1838', '#33578c', '#b4d8ec'); for (let i = 0; i < 5; i++) { g.fillStyle = '#4a719c'; poly(g, i * w / 4 - 160, 330, i * w / 4, 110 + i % 2 * 50, i * w / 4 + 160, 330); } g.fillStyle = '#e4f2fb'; g.fillRect(0, 312, w, 100); const k = ease((t - 1) / 3); glow(g, w * 0.5, 250, 60 + 90 * k, '#ff9a3a', k); moth(g, w * 0.41, 316, 2.9, {}); moth(g, w * 0.6, 316, 3.1, { left: true, cold: k < 0.7 }); flame(g, lerp(w * 0.55, w * 0.44, k), 258, 14, t, k < 0.6 ? '#6ab8ff' : '#ff8a2a', k < 0.6 ? '#e8f8ff' : '#ffe08a'); ashFall(g, w, t, '#ffffff', 60); };
P.oldLight = (g, t, w) => { const k = ease(t / 3); skyFill(g, w, '#1d1430', '#8a4a4a', '#ffb45a'); tower(g, w * 0.5, k, t); town(g, w, k, t); glow(g, w * 0.5, 104, 300 * k, '#fff0c0', k); g.globalAlpha = 0.75 * k; moth(g, w * 0.5, 126, 1.1, { air: true, vy: -60 }); g.globalAlpha = 1; };
P.candle = (g, t, w) => { skyFill(g, w, '#1a1020', '#3a2434', '#7a4a3a'); g.fillStyle = '#2a1826'; g.fillRect(0, 300, w, 120); g.fillStyle = '#120a16'; rrect(g, w * 0.56, 70, 170, 190, 80); glow(g, w * 0.56 + 85, 120, 120, '#ffe9a0', 0.8); g.fillStyle = '#fff4d0'; circ(g, w * 0.56 + 85, 120, 6); g.save(); g.translate(w * 0.36, 304); g.scale(2.4, 2.4); drawSconce(g, t); g.restore(); g.fillStyle = '#e8d8c0'; rrect(g, w * 0.56 + 76, 238, 18, 34, 4); flame(g, w * 0.56 + 85, 234, 13, t); glow(g, w * 0.56 + 85, 226, 80, '#ffb45a', 0.8); };
P.sparks = (g, t, w) => { const k = ease(t / 5); skyFill(g, w, '#120d20', '#3a2440', '#7a4448'); stars(g, w, t); tower(g, w * 0.5, 0, t); town(g, w, k * 1.2, t); const r = seeded(6); for (let i = 0; i < 70; i++) { const a = r() * TAU, d = r() * w * 0.62 * k, x = w * 0.5 + Math.cos(a) * d, y = 104 + Math.sin(a) * d * 0.3 + k * k * r() * 200; glow(g, x, y, 13, '#ffc25a', 0.9); g.fillStyle = '#fff4d0'; circ(g, x, y, 1.8); } moth(g, w * 0.5 - 20, 134, 0.9, {}); moth(g, w * 0.5 + 20, 134, 0.95, { left: true }); };
P.dawn = (g, t, w) => { skyFill(g, w, '#3a3a6a', '#c87a6a', '#ffe0a0'); glow(g, w * 0.72, 300, 200 + t * 10, '#ffe9a0', 1); g.fillStyle = '#4a2e44'; for (let i = 0; i < 9; i++) { g.strokeStyle = '#4a2e44'; g.fillStyle = '#4a2e44'; tree(g, seeded(i + 4), i * w / 8, 330, 130 + i % 3 * 40, 9); } g.fillStyle = '#2a1826'; g.fillRect(0, 314, w, 100); moth(g, w * 0.4, 316, 2.6, {}); moth(g, w * 0.52, 316, 2.7, {}); g.save(); g.translate(w * 0.24, 316); g.scale(1.7, 1.7); drawSconce(g, t); g.restore(); g.save(); g.translate(w * 0.68, 316); g.scale(-1.5, 1.5); drawTallow(g, t); g.restore(); for (let i = 0; i < 7; i++) { g.save(); g.translate(w * (0.15 + i * 0.115), 130 + Math.sin(t + i * 2) * 26); drawGlowling(g, t + i, 1.1); g.restore(); } };
P.credits = (g, t, w) => { skyFill(g, w, '#0f0a18', '#241628', '#4a2a34'); stars(g, w, t); glow(g, w * 0.5, 190, 190, '#ff9a3a', 0.9); g.fillStyle = '#0c0712'; g.fillRect(0, 262, w, 160); moth(g, w * 0.5, 262 , 3, { run: true }); ashFall(g, w, t, '#ffb45a', 50); };

const CINES = {
  intro: [
    [P.lit, 'Above the kingdom of Lumenreach hung the Great Lamp.', 'Under it, gardens grew in the dark. Under it, no one was afraid.'],
    [P.dying, 'Then, one night, it went out.'],
    [P.eyes, 'Creatures who had only ever known light forgot their own names. We call them the Dimmed.'],
    [P.leaving, 'Your brother Flint took the last flame from our hearth.', '"I will light it again, Cinder. Wait for me."', 'You waited. The hearth went cold.'],
    [P.wake, 'But an ember-moth is never quite out.', 'Wake up, Cinder.'],
  ],
  bramble: [[P.beetle, 'A memory slips out of the shell, warm as breath.', 'Bramblejaw, small and round, sharing crumbs under the Lamp.', 'And above him, moths. So many moths, all flying up. None flying down.']],
  venna: [[P.order, 'Her memory opens like a flower.', 'Queen Nocturne: "Let no flame pass these gardens, Venna. Not one. Not even a kind one."', 'Venna danced for a hundred nights to keep that promise.']],
  foreman: [[P.ledger, 'The Foreman kept a ledger. It is all one word, over and over.', 'Moth. Moth. Moth. Moth.', 'The Great Lamp never burned oil.']],
  flint: [[P.siblings, 'Flint: "I reached the top, Cinder. I saw what it eats."', '"So I put myself out, before it could use me. And I stayed here, to stop the next one."', '"But you are not burning for it, are you? You are burning at it."', '"Then take the last of my flame. Go and finish this."']],
  queen: [[P.queen, 'Queen Nocturne: "There is something living in the Lamp. It wears light the way we wear wings."', '"For a thousand years it asked for moths, and for a thousand years we said thank you."', '"So I put out the sun of my own kingdom. I would do it again."', '"It is still up there. It is so very hungry."']],
  endOld: [
    [P.oldLight, 'Cinder steps into the empty Lamp, and burns.', 'It is a gentle light. It asks for nothing.'],
    [P.candle, 'In Wickhaven, an old beetle sets a candle in the window every night.', 'So the Lamp will know that someone is looking back.'],
    [P.credits, 'EMBERWING', 'Ending: The Lamp', 'There is another ending. Your lamps still wait for you.'],
  ],
  endNew: [
    [P.sparks, 'Cinder holds up the last of the light, and breaks it.', 'A thousand small flames drift down over Lumenreach. One for every door.', 'One for every pair of wings that never came home.'],
    [P.dawn, 'No one hung a new Lamp. They found they did not need one.', 'Flint still complains about the walk back.'],
    [P.credits, 'EMBERWING', 'Ending: Every Small Flame', 'Thank you for playing.'],
  ],
};

// ---- Faces for the talk box ------------------------------------------
const FACES = {
  Cinder: g => { g.translate(94, 236); g.scale(4.6, 4.6); drawMoth(g, { t: G.t }); },
  Flint: g => { g.translate(94, 236); g.scale(4.6, 4.6); drawMoth(g, { t: G.t, cold: !flag('beat.flint') }); },
  'Grandmother Sconce': g => { g.translate(78, 208); g.scale(3, 3); drawSconce(g, G.t); },
  Tallow: g => { g.translate(68, 190); g.scale(3, 3); drawTallow(g, G.t); },
  'Queen Nocturne': g => { g.translate(100, 230); g.scale(2.1, 2.1); drawQueen(g, G.t); },
  Bramblejaw: g => { g.translate(50, 170); g.scale(1.7, 1.7); EDRAW.bramble(g, { t: G.t }, false); },
  Venna: g => { g.translate(88, 250); g.scale(2.4, 2.4); EDRAW.venna(g, { t: G.t }, false); },
  'The Foreman': g => { g.translate(68, 250); g.scale(1.6, 1.6); EDRAW.foreman(g, { t: G.t }, false); },
  'The Hungering Light': g => { g.translate(100, 172); g.scale(1.2, 1.2); EDRAW.light(g, { t: G.t }, false); },
};
const BOSS_TALK = {
  bramble: [['Bramblejaw', 'Hungry. Dark, and hungry. You are warm.'], ['Bramblejaw', 'Give warm!']],
  venna: [['Venna', 'A flame, on my stage? After all these nights?'], ['Cinder', 'I am looking for my brother.'], ['Venna', 'He asked politely too. I let him by, and I have regretted it ever since. Dance, little ember.']],
  foreman: [['The Foreman', 'MOTH. ONE. PLEASE PROCEED TO THE LAMP.'], ['Cinder', 'What happened to the others?'], ['The Foreman', 'QUOTA HAPPENED. PLEASE. PROCEED.']],
  flint: [['Cinder', 'Flint! You are alive. You are so cold.'], ['Flint', 'You were supposed to wait for me.'], ['Cinder', 'I did wait.'], ['Flint', 'Then I am sorry. I cannot let you carry a flame up there. Not even you. Least of all you.']],
  light: [['The Hungering Light', 'There you are. The last one.'], ['The Hungering Light', 'They sang when they came to me, you know. Come up. Come up and be the morning.'], ['Cinder', 'No.'], ['The Hungering Light', 'I was not asking.']],
};
const GIFTS = {
  dash: { name: 'Cinder Dash', touch: 'Tap the wing button to dash, on the ground or once in the air.', keys: 'Press C to dash, on the ground or once in the air.', then: 'Wide gaps can be crossed now. The Hollow Stump has one near the top.' },
  wall: { name: 'Mantis Grip', touch: 'Hold toward a wall to cling to it. Jump to leap off.', keys: 'Hold toward a wall to cling to it. Jump to leap off.', then: 'The way up is just to the east.' },
  wings: { name: 'Ember Wings', touch: 'Jump again in the air to beat your wings.', keys: 'Jump again in the air to beat your wings.', then: 'There is a high door in Wickhaven you could never reach.' },
  blaze: { name: 'Blazing Dash', touch: 'Your dash burns. It passes through attacks, hurts enemies and breaks dark veils.', keys: 'Your dash burns. It passes through attacks, hurts enemies and breaks dark veils.', then: 'The Great Lamp is east of here.' },
};
const SIGILS = {
  magpie: { name: 'Magpie Eye', text: 'Glims fly to you from far away, and are worth half as much again.' },
  quick: { name: 'Quickwick', text: 'You swing much faster.' },
  kindler: { name: 'Kindler', text: 'Hits fill your flame 40% more.' },
  phoenix: { name: 'Phoenix Ash', text: 'Once per rest, a killing blow leaves you with 2 hearts instead.' },
  reach: { name: 'Long Wick', text: 'Your staff reaches further.' },
  thick: { name: 'Thick Wax', text: 'You are safe for longer after being hit.' },
};
const SHOP = [
  { id: 'temper1', name: 'Temper the staff', text: 'Your hits do 50% more damage.', cost: 120, need: () => S.nail === 0, buy: () => S.nail = 1 },
  { id: 'temper2', name: 'Temper it again', text: 'Hits do a third more damage.', cost: 320, need: () => S.nail === 1, buy: () => S.nail = 2 },
  { id: 'temper3', name: 'White-hot staff', text: 'As sharp as it can get.', cost: 650, need: () => S.nail === 2, buy: () => S.nail = 3 },
  { id: 'heart3', name: 'Heart of wax', text: 'One more heart, for good.', cost: 240, buy: () => { S.hearts++; } },
  { id: 'vessel2', name: 'Bigger lantern', text: 'Holds 45 more flame, enough for one more heal.', cost: 280, buy: () => { S.flameMax += 45; } },
  { id: 'reach', name: 'Sigil: Long Wick', text: SIGILS.reach.text, cost: 180, buy: () => S.sig.push('reach') },
  { id: 'thick', name: 'Sigil: Thick Wax', text: SIGILS.thick.text, cost: 200, buy: () => S.sig.push('thick') },
];
const glowCount = () => [1, 2, 3, 4, 5].filter(i => flag('glow' + i)).length;
function sconceTalk() {
  const W = 'Grandmother Sconce', n = glowCount(), out = [];
  if (!flag('met.sconce')) { setFlag('met.sconce'); return [[W, 'Cinder? Oh, my spark. I thought I had lost the both of you.'], ['Cinder', 'I am going after Flint.'], [W, 'Of course you are. He went east, past the Bramble Run, and he has not written once.'], [W, 'Five little glowlings ran off when the Lamp died. If you find any, send them home. This town is too quiet.']]; }
  if (n >= 3 && !flag('glowgift1')) { setFlag('glowgift1'); S.slots = 3; out.push([W, 'Three of the little ones home! Here. I have stitched another pocket for your sigils.'], [W, 'You can wear 3 sigils now.']); }
  if (n >= 5 && !flag('glowgift2')) { setFlag('glowgift2'); S.hearts++; G.hero.hp = maxHearts(); out.push([W, 'All five. Listen to them. That is what this place used to sound like.'], [W, 'Take this heart of wax, dear. It was mine.']); }
  if (out.length) { saveGame(); return out; }
  if (S.done2) return [[W, 'It is a good sort of quiet now, my spark. I slept right through the night.']];
  if (S.done) return [[W, 'The new flames keep going out, and always nearest the old well, at the east end of town.'], [W, 'Flint has gone down already. Of course he has. Go after your brother, dear. Again.']];
  if (flag('beat.flint')) return [[W, 'You found him? He is alive? Then go and finish it, and bring him home for supper.']];
  if (flag('beat.foreman')) return [[W, 'Moths. All those years, moths. And we sang songs about how bright it was.'], [W, 'There is a door up there, above the east road. Flint had wings strong enough. Now so do you.']];
  if (flag('beat.venna')) return [[W, 'Venna was the Queen\'s own dancer. If she guarded the way, the Queen must have been frightened of something.'], [W, 'Past the gardens is the Brasshive. They built the Lamp\'s insides there.']];
  if (flag('beat.bramble')) return [[W, 'You sound different when you move. Quicker. Try the gardens, at the top of the Hollow Stump.']];
  return [[W, n ? `${n} of 5 glowlings home. The rest will be hiding somewhere warm.` : 'East, past the Bramble Run, and down into the Hollow Stump. Rest at my lamp first.']];
}
function tallowTalk() {
  if (!flag('met.tallow')) { setFlag('met.tallow'); return [['Tallow', 'A customer! With a pulse! Come in, come in.'], ['Tallow', 'I take glims. Shiny, solid, reliable glims. Break the clusters, squash the Dimmed, bring me the change.']]; }
  return null;
}
