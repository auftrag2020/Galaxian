/* Nebula Swarm: a formation-and-dive arcade shooter.
 * Plain HTML5 canvas, no dependencies. Runs in any browser and inside the Android WebView app. */
(() => {
  'use strict';

  const W = 448, H = 576;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Text setting: PIXEL draws at the game's native 448x576 and scales it up (blocky),
  // SMOOTH renders at 3x resolution with a clean font so text is sharp and readable.
  const FONT_KEY = 'nebulaSwarmText';
  let smoothText = localStorage.getItem(FONT_KEY) === 'smooth';
  let RES = 1;
  function applyTextMode() {
    RES = smoothText ? 3 : 1;
    canvas.width = W * RES; canvas.height = H * RES;
    canvas.style.imageRendering = smoothText ? 'auto' : '';
    ctx.imageSmoothingEnabled = false; // sprites stay crisp either way
  }
  applyTextMode();
  function toggleTextMode() {
    smoothText = !smoothText;
    localStorage.setItem(FONT_KEY, smoothText ? 'smooth' : 'pixel');
    applyTextMode();
  }

  // ---------------------------------------------------------------- sprites
  const PALETTE = {
    w: '#ffffff', b: '#3aa0ff', c: '#2ee6d6', p: '#d050ff', r: '#ff3b3b',
    o: '#ffa030', y: '#ffe14a', g: '#6cff6c', s: '#8a94b0', k: '#ff7ad9'
  };
  const PX = 3;

  function makeSprite(rows, scale = PX) {
    const w = Math.max(...rows.map(r => r.length));
    const c = document.createElement('canvas');
    c.width = w * scale; c.height = rows.length * scale;
    const g = c.getContext('2d');
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const col = PALETTE[row[x]];
        if (col) { g.fillStyle = col; g.fillRect(x * scale, y * scale, scale, scale); }
      }
    });
    return c;
  }

  const ART = {
    drone: [[
      '...b....b...',
      '....b..b....',
      '...cccccc...',
      '..ccwccwcc..',
      '.cccccccccc.',
      '.c.cccccc.c.',
      '.c.c....c.c.',
      '....c..c....'
    ], [
      '...b....b...',
      '....b..b....',
      '...cccccc...',
      '..ccwccwcc..',
      '.cccccccccc.',
      'c..cccccc..c',
      'c..c....c..c',
      '...c....c...'
    ]],
    striker: [[
      '.....pp.....',
      '....pwwp....',
      '.p..pppp..p.',
      '.pp.pkkp.pp.',
      '.pppppppppp.',
      '..pppppppp..',
      '...p.pp.p...',
      '..p......p..'
    ], [
      '.....pp.....',
      '.p..pwwp..p.',
      '.pp.pppp.pp.',
      '.ppppkkpppp.',
      '..pppppppp..',
      '....pppp....',
      '...p.pp.p...',
      '...p....p...'
    ]],
    warden: [[
      '....rrrr....',
      '...rwrrwr...',
      '..rrrrrrrr..',
      'r.rroooorr.r',
      'rrrrrrrrrrrr',
      'r..rr..rr..r',
      '...r....r...',
      '..r......r..'
    ], [
      '....rrrr....',
      '...rwrrwr...',
      'r.rrrrrrrr.r',
      'rrrroooorrrr',
      'r.rrrrrrrr.r',
      '...rr..rr...',
      '..r......r..',
      '...r....r...'
    ]],
    commander: [[
      '.....rr.....',
      '....yyyy....',
      '...ywyywy...',
      '.yyyyyyyyyy.',
      'yyyrryyrryyy',
      'y.yyyyyyyy.y',
      'y..y.yy.y..y',
      '...y....y...'
    ], [
      '.....rr.....',
      '....yyyy....',
      '...ywyywy...',
      'yyyyyyyyyyyy',
      '.yyrryyrryy.',
      '..yyyyyyyy..',
      '.y.y.yy.y.y.',
      '.y........y.'
    ]],
    weaver: [[
      '..g......g..',
      '...g....g...',
      '..gggggggg..',
      '.ggwggggwgg.',
      'gggggggggggg',
      'g.g.g..g.g.g',
      '.g.g....g.g.',
      'g..........g'
    ], [
      '.g........g.',
      '..g......g..',
      '..gggggggg..',
      '.ggwggggwgg.',
      'gggggggggggg',
      '.g.g.gg.g.g.',
      'g.g......g.g',
      '.g........g.'
    ]],
    bomber: [[
      '....oooo....',
      '..oooooooo..',
      '.oowoooowoo.',
      'oooooooooooo',
      'oo.oyyyyo.oo',
      'o..oyyyyo..o',
      '....oyyo....',
      '.....yy.....'
    ], [
      '....oooo....',
      '..oooooooo..',
      '.oowoooowoo.',
      'oooooooooooo',
      '.o.oyyyyo.o.',
      '.o.oyyyyo.o.',
      '..o.oyyo.o..',
      '.....yy.....'
    ]],
    lancer: [[
      '.....ww.....',
      '.....bb.....',
      '....bbbb....',
      '.b.bwbbwb.b.',
      '.bbbbbbbbbb.',
      '..bb.bb.bb..',
      '..b..bb..b..',
      '.....bb.....'
    ], [
      '.....ww.....',
      '.....bb.....',
      '.b..bbbb..b.',
      '.bbbwbbwbbb.',
      '..bbbbbbbb..',
      '..b..bb..b..',
      '.b...bb...b.',
      '.....bb.....'
    ]],
    guardian: [[
      '..ssssssss..',
      '.sswsssswss.',
      'sssskkkkssss',
      'swssskksssws',
      'ssssssssssss',
      's.ss.ss.ss.s',
      's..s....s..s',
      '...s....s...'
    ], [
      '..ssssssss..',
      '.sswsssswss.',
      'sssskkkkssss',
      'swssskksssws',
      'ssssssssssss',
      '.s.ss..ss.s.',
      '.s.s....s.s.',
      '..s......s..'
    ]],
    boss: [[
      '....kk....kk....',
      '...kppk..kppk...',
      '..kpppkkkkpppk..',
      '.kppppppppppppk.',
      'kppwwppppppwwppk',
      'kppwrppppppwrppk',
      'kppppppppppppppk',
      '.kpp.yyyyyy.ppk.',
      '..kp.y.yy.y.pk..',
      '...k........k...'
    ], [
      '....kk....kk....',
      '...kppk..kppk...',
      '..kpppkkkkpppk..',
      '.kppppppppppppk.',
      'kppwwppppppwwppk',
      'kppwrppppppwrppk',
      'kppppppppppppppk',
      '.kpp.yyyyyy.ppk.',
      '..kp.yy..yy.pk..',
      '..k..........k..'
    ]],
    player: [
      '......w......',
      '......w......',
      '.....www.....',
      '.....wbw.....',
      '....wwbww....',
      '.r..wwwww..r.',
      '.r.wwwwwww.r.',
      '.rwwwrwrwwwr.',
      '.wwwwrwrwwww.',
      'www.wwwww.www',
      'w....w.w....w'
    ]
  };

  const TYPES = {
    drone:     { frames: ART.drone.map(a => makeSprite(a)),     pts: [30, 60],   color: '#2ee6d6' },
    striker:   { frames: ART.striker.map(a => makeSprite(a)),   pts: [40, 80],   color: '#d050ff' },
    warden:    { frames: ART.warden.map(a => makeSprite(a)),    pts: [50, 100],  color: '#ff3b3b' },
    commander: { frames: ART.commander.map(a => makeSprite(a)), pts: [60, 150],  color: '#ffe14a' },
    weaver:    { frames: ART.weaver.map(a => makeSprite(a)),    pts: [40, 90],   color: '#6cff6c' },
    bomber:    { frames: ART.bomber.map(a => makeSprite(a)),    pts: [50, 120],  color: '#ffa030' },
    lancer:    { frames: ART.lancer.map(a => makeSprite(a)),    pts: [50, 100],  color: '#3aa0ff' },
    guardian:  { frames: ART.guardian.map(a => makeSprite(a)),  pts: [80, 200],  color: '#c8d0e0' }
  };
  // What each alien does, and the wave where it first joins the normal game.
  const ALIEN_INFO = {
    drone:     { name: 'DRONE',     wave: 1,  desc: 'THE BASIC DIVER.' },
    weaver:    { name: 'WEAVER',    wave: 3,  desc: 'ZIGZAGS SIDE TO SIDE WHILE IT DIVES.' },
    striker:   { name: 'STRIKER',   wave: 1,  desc: 'A QUICKER, TOUGHER DIVER.' },
    bomber:    { name: 'BOMBER',    wave: 6,  desc: 'DROPS BIG SLOW BOMBS STRAIGHT DOWN.' },
    warden:    { name: 'WARDEN',    wave: 1,  desc: 'ESCORTS COMMANDERS ON THEIR DIVES.' },
    lancer:    { name: 'LANCER',    wave: 9,  desc: 'SNIPES FAST SHOTS FROM THE FORMATION.' },
    commander: { name: 'COMMANDER', wave: 1,  desc: 'DIVES WITH 2 ESCORTS FOR BIG POINTS.' },
    guardian:  { name: 'GUARDIAN',  wave: 12, desc: 'HEAVY ARMOR (+2 HP), SLOW RAMMING DIVE.' }
  };
  const NEW_ALIENS = Object.entries(ALIEN_INFO).filter(([, i]) => i.wave > 1).map(([t, i]) => ({ type: t, wave: i.wave }));
  const PLAYER_IMG = makeSprite(ART.player);
  const BOSS_IMG = ART.boss.map(a => makeSprite(a, 6));
  const MOTHER_ART = [[
    '.....pp......pp.....', '....pssp....pssp....', '...pssssppppssssp...', '..pssssssssssssssp..',
    '.pssswwsssssswwsssp.', 'psssswrssyysswrssssp', 'pssssssyyyyyyssssssp', 'psssssssyyyysssssssp',
    '.pss.oooooooooo.ssp.', '..ps.o.oo..oo.o.sp..', '..p..o..o..o..o..p..', '.p................p.'
  ], [
    '.....pp......pp.....', '....pssp....pssp....', '...pssssppppssssp...', '..pssssssssssssssp..',
    '.pssswwsssssswwsssp.', 'psssswrssyysswrssssp', 'pssssssyyyyyyssssssp', 'psssssssyyyysssssssp',
    '.pss.oooooooooo.ssp.', '..ps.oo.o..o.oo.sp..', '..p.o..o....o..o.p..', '..p..............p..'
  ]];
  const MOTHER_IMG = MOTHER_ART.map(a => makeSprite(a, 6));
  const LIFE_IMG = makeSprite(ART.player, 2);

  // ---------------------------------------------------------------- audio
  const Sound = {
    ctx: null, muted: false,
    init() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    },
    tone(type, f0, f1, dur, vol = 0.12, delay = 0) {
      if (!this.ctx || this.muted) return;
      const t = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(this.ctx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    },
    noise(dur, vol = 0.2, freq = 1200) {
      if (!this.ctx || this.muted) return;
      const t = this.ctx.currentTime;
      const len = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource(); src.buffer = buf;
      const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
      const g = this.ctx.createGain(); g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(f).connect(g).connect(this.ctx.destination);
      src.start(t);
    },
    shoot() { this.tone('square', 1400, 300, 0.12, 0.05); },
    hit() { this.noise(0.25, 0.25, 2200); },
    boom() { this.noise(0.9, 0.4, 700); this.tone('sawtooth', 220, 40, 0.8, 0.08); },
    dive() { this.tone('sine', 1500, 500, 0.6, 0.04); },
    start() {
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone('square', f, f, 0.14, 0.05, i * 0.13));
    },
    extra() { [880, 1175, 1568].forEach((f, i) => this.tone('triangle', f, f, 0.12, 0.08, i * 0.1)); }
  };

  // ---------------------------------------------------------------- music
  // Background music: "Dash" (8-bit). Starts on the first tap or key press (browsers
  // block sound before that) and can be switched off; the choice is remembered.
  const MUSIC_KEY = 'nebulaSwarmMusic';
  let musicOn = localStorage.getItem(MUSIC_KEY) !== 'off';
  const music = new Audio('music/dash-8bit.mp3');
  music.loop = true; music.volume = 0.4; music.preload = 'auto';
  let musicUnlocked = false;
  function syncMusic() {
    if (musicOn && musicUnlocked && !document.hidden) music.play().catch(() => {});
    else music.pause();
  }
  function toggleMusic() {
    musicOn = !musicOn;
    localStorage.setItem(MUSIC_KEY, musicOn ? 'on' : 'off');
    syncMusic();
  }
  for (const type of ['pointerdown', 'keydown', 'touchstart']) {
    window.addEventListener(type, () => { if (!musicUnlocked) { musicUnlocked = true; syncMusic(); } }, { capture: true });
  }
  document.addEventListener('visibilitychange', syncMusic);

  // ---------------------------------------------------------------- input
  const input = { left: false, right: false, fire: false };
  const keyMap = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    Space: 'fire', KeyZ: 'fire', ArrowUp: 'fire', KeyW: 'fire'
  };
  window.addEventListener('keydown', e => {
    Sound.init();
    if (state.mode === 'invade') { invadeKey(e); return; }
    if (state.mode === 'editor') { editorKey(e); return; }
    if (state.mode === 'title' && e.code === 'KeyE') { openEditor(); return; }
    if (state.mode === 'title' && e.code === 'KeyS') { openStoryMenu(); return; }
    if (state.mode === 'title' && ['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(e.code)) {
      setGameType(state.gameType === 'invade' ? 'defend' : 'invade'); e.preventDefault(); return;
    }
    if (state.mode === 'shop') {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') shopMove(-1);
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') shopMove(1);
      else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') shopActivate(state.shopSel);
      e.preventDefault();
      return;
    }
    if (state.mode === 'cheat') { cheatKey(e); return; }
    if (e.code === 'KeyN') { toggleMusic(); return; }
    if (state.mode === 'cutscene') { if (cs.t > 20) endCutscene(); e.preventDefault(); return; }
    if (csInputLocked()) { e.preventDefault(); return; }
    if (state.mode === 'storyMenu' || state.mode === 'storyText') { storyKey(e); return; }
    if (state.mode === 'reset') {
      if (e.repeat) { e.preventDefault(); return; }
      if (resetHold.done || e.code === 'Escape') { state.mode = 'guide'; }
      else if (e.code === 'KeyR') resetHold.key = true;
      e.preventDefault(); return;
    }
    if (state.mode === 'guide') {
      if (e.code === 'KeyR') { openReset(); e.preventDefault(); return; }
      if (e.code === 'KeyC') { openCheats(); e.preventDefault(); return; }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') guideTurn(-1);
      else if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Space' || e.code === 'Enter') guideTurn(1);
      else if (e.code === 'KeyP' || e.code === 'Escape' || e.code === 'KeyH') state.mode = 'title';
      e.preventDefault();
      return;
    }
    if (state.mode === 'title' && e.code === 'KeyH') { togglePause(); return; }
    if (state.mode === 'title' && e.code === 'KeyT') { toggleTextMode(); return; }
    if (state.mode === 'title' && (e.code === 'ArrowLeft' || e.code === 'KeyA')) setMode(state.gameMode - 1);
    if (state.mode === 'title' && (e.code === 'ArrowRight' || e.code === 'KeyD')) setMode(state.gameMode + 1);
    if (keyMap[e.code]) { input[keyMap[e.code]] = true; e.preventDefault(); }
    if (e.code === 'Enter' || e.code === 'Space') onStartPressed();
    if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
    if (e.code === 'KeyG' && state.mode === 'paused') giveUpHold.key = true;
    if (e.code === 'KeyM') Sound.muted = !Sound.muted;
  });
  window.addEventListener('keyup', e => {
    if (keyMap[e.code]) input[keyMap[e.code]] = false;
    if (e.code === 'KeyG') giveUpHold.key = false;
    if (e.code === 'KeyR') resetHold.key = false;
  });

  // Pause menu: Resume, and Give Up which must be held to confirm.
  const RESUME_RECT = { x: W / 2 - 110, y: H / 2 - 4, w: 220, h: 50 };
  const GIVEUP_RECT = { x: W / 2 - 110, y: H / 2 + 66, w: 220, h: 50 };
  const GIVEUP_FRAMES = 90; // 1.5 seconds
  const giveUpHold = { pointer: null, key: false, frames: 0 };

  // Guide → RESET: deletes all progress (high scores, story chapters, Invade wins).
  // Your own editor levels and settings stay. Must be held for 2 seconds.
  const RESET_BTN = { x: 16, y: 58, w: 84, h: 24 };
  const RESET_HOLD_RECT = { x: W / 2 - 130, y: H / 2 + 10, w: 260, h: 56 };
  const RESET_CANCEL = { x: W / 2 - 80, y: H / 2 + 96, w: 160, h: 40 };
  const RESET_FRAMES = 120;
  const resetHold = { pointer: null, key: false, frames: 0, done: 0 };
  function openReset() { state.mode = 'reset'; Object.assign(resetHold, { pointer: null, key: false, frames: 0, done: 0 }); }
  function resetProgress() {
    for (const k of Object.keys(localStorage)) {
      if (k.startsWith('nebulaSwarmHiScore') || k.startsWith('nebulaSwarmInvadeWins_') || k === 'nebulaSwarmStory') localStorage.removeItem(k);
    }
    state.hi = 0;
    resetHold.done = 1; resetHold.pointer = null; resetHold.key = false;
    Sound.boom();
  }
  const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

  const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  if (isTouch) document.body.classList.add('touch');

  // Touch controls. Every touch on the control bar is mapped to the nearest button by its
  // x position, re-checked on every move. Sliding a finger from one button to another,
  // landing in the gap between buttons, or holding two buttons at once all keep working.
  const controlsEl = document.getElementById('controls');
  const BUTTON_IDS = ['left', 'right', 'pause', 'fire'];
  const buttonEls = BUTTON_IDS.map(id => document.getElementById(id));

  function buttonAt(x, y) {
    const bar = controlsEl.getBoundingClientRect();
    if (y < bar.top - 60) return null; // well above the bar: not a button press
    let best = null, bestDist = Infinity;
    for (const el of buttonEls) {
      const r = el.getBoundingClientRect();
      const dist = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      if (dist < bestDist) { bestDist = dist; best = el.id; }
    }
    return best;
  }

  function syncTouches(touches) {
    const held = { left: false, right: false, fire: false, pause: false };
    for (const t of touches) {
      const id = buttonAt(t.clientX, t.clientY);
      if (id) held[id] = true;
    }
    input.left = held.left; input.right = held.right; input.fire = held.fire;
    for (const el of buttonEls) el.classList.toggle('on', held[el.id]);
  }

  function onControlsTouch(e) {
    e.preventDefault();
    if (e.type === 'touchstart') {
      Sound.init();
      for (const t of e.changedTouches) {
        const id = buttonAt(t.clientX, t.clientY);
        if (id === 'pause') togglePause();
        if (id === 'fire') onStartPressed();
        if (state.mode === 'title' && id === 'left') setMode(state.gameMode - 1);
        if (state.mode === 'title' && id === 'right') setMode(state.gameMode + 1);
        if (state.mode === 'guide' && id === 'left') guideTurn(-1);
        if (state.mode === 'guide' && id === 'right') guideTurn(1);
      }
    }
    syncTouches(e.touches);
  }
  for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) {
    controlsEl.addEventListener(type, onControlsTouch, { passive: false });
  }

  function canvasPoint(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
  }
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault(); Sound.init();
    if (state.mode === 'invade') { invadePointerDown(e); return; }
    if (state.mode === 'editor') { editorPointerDown(e); return; }
    if (state.mode === 'shop') { const p = canvasPoint(e); shopTap(p.x, p.y); return; }
    if (state.mode === 'cheat') { cheatPointerDown(canvasPoint(e)); return; }
    if (state.mode === 'cutscene') { if (cs.t > 20) endCutscene(); return; }
    if (state.mode === 'reset') {
      const p = canvasPoint(e);
      if (resetHold.done || inRect(p, RESET_CANCEL)) { state.mode = 'guide'; return; }
      if (inRect(p, RESET_HOLD_RECT)) resetHold.pointer = e.pointerId;
      return;
    }
    if (state.mode === 'storyMenu' || state.mode === 'storyText') { storyPointerDown(canvasPoint(e)); return; }
    if (state.mode === 'guide') {
      const p = canvasPoint(e);
      if (inRect(p, { x: CHEAT_BTN.x - 4, y: CHEAT_BTN.y - 6, w: CHEAT_BTN.w + 8, h: CHEAT_BTN.h + 10 })) { openCheats(); return; }
      if (inRect(p, { x: RESET_BTN.x - 4, y: RESET_BTN.y - 6, w: RESET_BTN.w + 8, h: RESET_BTN.h + 10 })) { openReset(); return; }
      guideTurn(p.x < W / 3 ? -1 : 1); // tap left side: back, elsewhere: next
      return;
    }
    if (state.mode === 'title') {
      const p = canvasPoint(e), m = modeAt(p.x, p.y);
      if (m >= 0) { setMode(m); return; }
      const g = gameAt(p);
      if (g === 2) { openStoryMenu(); return; }
      if (g === 3) { openEditor(); return; }
      if (g >= 0) { setGameType(g ? 'invade' : 'defend'); return; }
      const t = TEXT_TOGGLE;
      if (p.x >= t.x - 6 && p.x <= t.x + t.w + 6 && p.y >= t.y - 6 && p.y <= t.y + t.h + 6) { toggleTextMode(); return; }
      const mt = MUSIC_TOGGLE;
      if (p.x >= mt.x - 6 && p.x <= mt.x + mt.w + 6 && p.y >= mt.y - 6 && p.y <= mt.y + mt.h + 6) { toggleMusic(); return; }
    }
    if (state.mode === 'paused') {
      const p = canvasPoint(e);
      if (inRect(p, GIVEUP_RECT)) { giveUpHold.pointer = e.pointerId; return; }
      if (inRect(p, RESUME_RECT)) togglePause();
      if (inRect(p, MUSIC_PAUSE)) toggleMusic();
      return;
    }
    onStartPressed();
  });
  // Give Up only counts while the finger stays on the button.
  canvas.addEventListener('pointermove', e => {
    invadePointerMove(e);
    editorPointerMove(e);
    if (giveUpHold.pointer === e.pointerId && !inRect(canvasPoint(e), GIVEUP_RECT)) giveUpHold.pointer = null;
    if (resetHold.pointer === e.pointerId && !inRect(canvasPoint(e), RESET_HOLD_RECT)) resetHold.pointer = null;
  });
  for (const type of ['pointerup', 'pointercancel']) {
    window.addEventListener(type, e => {
      if (giveUpHold.pointer === e.pointerId) giveUpHold.pointer = null;
      if (resetHold.pointer === e.pointerId) resetHold.pointer = null;
      if (type === 'pointerup') invadePointerUp(e); else if (inv) inv.drag = null;
      if (ed.paint && ed.paint.id === e.pointerId) ed.paint = null;
    });
  }
  // No long-press menus, text selection or their vibration anywhere in the page.
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('selectstart', e => e.preventDefault());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (state.mode === 'playing' || state.mode === 'invade')) togglePause();
  });

  // ---------------------------------------------------------------- layout
  function resize() {
    const controls = document.getElementById('controls');
    const ch = isTouch ? controls.offsetHeight : 0;
    const availW = window.innerWidth, availH = window.innerHeight - ch - 4;
    const scale = Math.min(availW / W, availH / H);
    canvas.style.width = Math.floor(W * scale) + 'px';
    canvas.style.height = Math.floor(H * scale) + 'px';
  }
  window.addEventListener('resize', resize);
  resize();

  // ---------------------------------------------------------------- game state
  const COLS = 10, COL_SP = 36, ROW_SP = 30, FORM_TOP = 92;
  const FORMATION = [
    { type: 'commander', cols: [3, 4, 5, 6] },
    { type: 'warden',    cols: [2, 3, 4, 5, 6, 7] },
    { type: 'striker',   cols: [1, 2, 3, 4, 5, 6, 7, 8] },
    { type: 'drone',     cols: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] },
    { type: 'drone',     cols: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] }
  ];
  const HI_KEY = 'nebulaSwarmHiScore';
  const MODE_KEY = 'nebulaSwarmMode';
  // Game modes chosen before playing. step scales how big each 5-wave tier jump is,
  // head starts the game further up the curve. Hard is the original balance.
  const MODES = [
    { name: 'EASY',       color: '#6cff6c', step: 0.35, head: 0,   lives: 5, coins: 1.5 },
    { name: 'MEDIUM',     color: '#ffe14a', step: 0.75, head: 0,   lives: 4, coins: 1.2 },
    { name: 'HARD',       color: '#ff3b3b', step: 1,    head: 0,   lives: 3, coins: 1 },
    { name: 'SUPER HARD', color: '#ff7ad9', step: 1.3,  head: 0.6, lives: 3, coins: 0.85 }
  ];
  const savedMode = Number(localStorage.getItem(MODE_KEY));
  const hiKey = m => m === 2 ? HI_KEY : HI_KEY + '_' + m; // Hard keeps the existing high score
  const EXTRA_LIFE_AT = 7000;

  const state = {
    mode: 'title', frame: 0, score: 0, hi: 0,
    gameMode: Number.isInteger(savedMode) && savedMode >= 0 && savedMode < 4 && localStorage.getItem(MODE_KEY) !== null ? savedMode : 2,
    lives: 3, wave: 1, timer: 0, extraGiven: false,
    coins: 0, shopSel: 0, shopMsg: '', shopMsgT: 0,
    up: { rapid: 0, twin: 0, engine: 0, shield: 0, pierce: 0, spread: 0, damper: 0, wingman: 0, recharge: 0, scanner: 0, warp: 0, phoenix: 0 }
  };
  state.hi = Number(localStorage.getItem(hiKey(state.gameMode))) || 0;
  let decoys = []; // Mega Insane fake aliens (not part of the wave)
  let enemies = [], bullets = [], enemyBullets = [], particles = [], popups = [];
  let player, sway = 0, swayDir = 1, diveTimer = 0, cmdTimer = 0;

  const stars = Array.from({ length: 110 }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    s: 0.4 + Math.random() * 1.6,
    c: ['#ffffff', '#ffe14a', '#3aa0ff', '#ff3b3b', '#6cff6c', '#d050ff'][Math.floor(Math.random() * 6)],
    p: Math.random() * Math.PI * 2
  }));

  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));

  function slotPos(e) {
    return { x: W / 2 + (e.col - (COLS - 1) / 2) * COL_SP + sway, y: FORM_TOP + e.row * ROW_SP };
  }

  // Difficulty goes up one tier every 5 waves and stays there for those 5 waves.
  const TIERS = [
    { name: 'NORMAL',       color: '#6cff6c' },
    { name: 'HARD',         color: '#ffe14a' },
    { name: 'VERY HARD',    color: '#ffa030' },
    { name: 'EXTREME',      color: '#ff3b3b' },
    { name: 'INSANE',       color: '#d050ff' },
    { name: 'SUPER INSANE', color: '#ff7ad9' },
    { name: 'MEGA INSANE',  color: '#ff2a2a' }
  ];
  // Mega Insane (wave 31+) never stops: it gets harder every wave, and its extra
  // threats switch on one at a time, two waves apart.
  const MEGA_START = 31;
  const isMega = (wave = state.wave) => !state.custom && wave >= MEGA_START;
  const MEGA_FEATURES = [
    { wave: 31, id: 'decoys', name: 'DECOYS',       desc: 'FAKE ALIENS SWING IN AND FIRE FAKE SHOTS. THEY LOOK REAL.' },
    { wave: 33, id: 'homing', name: 'HOMING SHOTS', desc: 'SOME ENEMY SHOTS (ORANGE) CURVE TOWARD YOU.' },
    { wave: 35, id: 'split',  name: 'SPLITTERS',    desc: 'COMMANDERS AND WARDENS BURST INTO 2 FAST DRONES.' },
    { wave: 37, id: 'cloak',  name: 'CLOAKERS',     desc: 'DIVERS FADE NEARLY INVISIBLE MID-DIVE.' },
    { wave: 39, id: 'rain',   name: 'BULLET RAIN',  desc: 'SHOTS FALL FROM THE TOP OF THE SCREEN.' }
  ];
  const megaOn = id => state.wave >= MEGA_FEATURES.find(x => x.id === id).wave;
  const tierFor = wave => state.custom ? state.custom.tier : Math.min(Math.floor((wave - 1) / 5), TIERS.length - 1);

  // Effective difficulty: the 5-wave tier scaled by the chosen game mode.
  // How hard each named tier really is. The first three climb in full steps; Extreme,
  // Insane and Super Insane climb gently; Mega Insane (the last one) jumps to brutal.
  const TIER_INTENSITY = [0, 1, 2, 2.4, 2.8, 3.3, 6];
  function effTier(wave = state.wave) {
    if (state.custom) return (state.custom.intensity ?? TIER_INTENSITY[state.custom.tier]) * storyEasyNow().mult; // story chapters and editor levels
    const m = MODES[state.gameMode];
    const ramp = isMega(wave) ? (wave - MEGA_START) * 0.12 : 0; // keeps climbing every wave
    return (TIER_INTENSITY[tierFor(wave)] + ramp) * m.step + m.head;
  }

  function difficulty() {
    const t = effTier();
    const warp = state.up.warp ? 0.75 : 1;      // Time Warp upgrade
    return {
      tier: tierFor(state.wave),
      diveEvery: Math.max(15, 150 - t * 25),    // frames between dive attacks
      maxDivers: Math.min(18, Math.round(2 + t * 2)), // aliens attacking at once
      speed: Math.min(8, 2.6 + t * 0.6) * warp, // dive speed
      turn: Math.min(0.12, 0.035 + t * 0.012),  // how sharply divers home in on you
      fire: Math.min(0.2, 0.012 + t * 0.014),   // chance per frame a diver shoots
      maxFired: Math.round(3 + t * 2),          // shots per dive
      bulletSpeed: Math.min(10, 4.3 + t * 0.6) * warp * storyEasyNow().bullets,
      spreadFire: t >= 2.8,                     // divers fire 3-shot fans (Insane and up)
      formationFire: t >= 1 ? 0.004 + (t - 1) * 0.006 : 0, // aliens shoot from the formation
      cmdEvery: Math.max(150, 700 - t * 100)    // frames between commander attacks
    };
  }

  // Armored aliens at higher tiers take more than one hit.
  function hpFor(type, t) {
    if (type === 'guardian') return 2 + hpFor('commander', t); // heavy armor
    const rank = { drone: 0, weaver: 1, striker: 1, bomber: 2, warden: 2, lancer: 2, commander: 3 }[type];
    if (t >= 6) return rank === 3 ? 5 : rank >= 2 ? 4 : 3; // Mega Insane: every alien takes at least 3 hits
    if (t >= 5) return rank === 3 ? 3 : 2;            // everything armored
    if (t >= 4) return rank === 3 ? 3 : rank >= 1 ? 2 : 1;
    if (t >= 3) return rank >= 1 ? 2 : 1;
    if (t >= 2) return rank >= 2 ? 2 : 1;
    if (t >= 1) return rank === 3 ? 2 : 1;
    return 1;
  }

  const PLAYER_START_Y = H - 56;
  function newPlayer() {
    return { x: W / 2, y: PLAYER_START_Y, alive: true, respawn: 0, cooldown: 0, invuln: 90 };
  }

  // The normal waves bring in one new alien type at a time.
  function waveLayout(wave) {
    const out = [];
    FORMATION.forEach((rowDef, row) => rowDef.cols.forEach(col => {
      let type = rowDef.type;
      if (wave >= 3 && row === 3 && (col <= 1 || col >= 8)) type = 'weaver';
      if (wave >= 6 && row === 2 && (col === 1 || col === 8)) type = 'bomber';
      if (wave >= 9 && row === 1 && (col === 2 || col === 7)) type = 'lancer';
      if (wave >= 12 && row === 0 && (col === 3 || col === 6)) type = 'guardian';
      if (wave >= 16 && row === 4 && (col === 0 || col === 9)) type = 'weaver';
      if (wave >= 20 && row === 2 && (col === 3 || col === 6)) type = 'bomber';
      out.push({ type, row, col });
    }));
    return out;
  }

  function spawnWave() {
    enemies = [];
    sway = 0; swayDir = 1;
    boss = null; zaps = [];
    state.noIntro = false;
    const layout = state.custom ? (state.custom.layout || levelLayout(state.custom.slot)) : waveLayout(state.wave);
    if (state.custom && state.custom.boss) spawnBoss();
    layout.forEach(({ type, row, col }) => {
      {
        const e = {
          type, row, col, state: 'entering', angle: Math.PI / 2,
          delay: row * 8 + Math.abs(col - 4.5) * 4, x: 0, y: 0, leader: null,
          phase: '', turned: 0, dir: 1, speed: 0, ox: 0, oy: 0,
          hp: hpFor(type, Math.floor(effTier() + 1e-9)), flash: 0
        };
        const s = slotPos(e);
        e.x = s.x; e.y = s.y - 420;
        enemies.push(e);
      }
    });
    diveTimer = 120; cmdTimer = difficulty().cmdEvery;
    enemyBullets = []; decoys = [];
    if (rechargeWave()) state.phoenixReady = true;
  }

  function startGame(custom = null) {
    state.custom = custom; state.cheat = false;
    state.score = 0; state.lives = MODES[state.gameMode].lives; state.wave = 1; state.extraGiven = false;
    state.coins = 0; state.up = { rapid: 0, twin: 0, engine: 0, shield: 0, pierce: 0, spread: 0, damper: 0, wingman: 0, recharge: 0, scanner: 0, warp: 0, phoenix: 0 };
    state.mode = 'playing'; state.timer = 0; state.hits = 0;
    bullets = []; enemyBullets = []; particles = []; popups = [];
    player = newPlayer();
    spawnWave();
    Sound.start();
  }

  function setMode(i) {
    state.gameMode = (i + MODES.length) % MODES.length;
    localStorage.setItem(MODE_KEY, String(state.gameMode));
    state.hi = Number(localStorage.getItem(hiKey(state.gameMode))) || 0;
    Sound.tone('square', 600 + state.gameMode * 150, 600 + state.gameMode * 150, 0.06, 0.05);
  }
  const TEXT_TOGGLE = { x: 24, y: 500, w: 194, h: 26 };
  const MUSIC_TOGGLE = { x: 230, y: 500, w: 194, h: 26 };
  const MUSIC_PAUSE = { x: W / 2 - 110, y: H / 2 + 146, w: 220, h: 36 };
  const MODE_Y = 438, MODE_H = 34, MODE_W = 98, MODE_GAP = 6;
  const modeX = i => (W - (4 * MODE_W + 3 * MODE_GAP)) / 2 + i * (MODE_W + MODE_GAP);
  function modeAt(x, y) {
    if (y < MODE_Y - 6 || y > MODE_Y + MODE_H + 6) return -1;
    for (let i = 0; i < MODES.length; i++) if (x >= modeX(i) - 3 && x <= modeX(i) + MODE_W + 3) return i;
    return -1;
  }

  function guideTurn(dir) {
    const n = state.guidePage + dir;
    if (n >= GUIDE_PAGES.length || n < 0) { state.mode = 'title'; return; }
    state.guidePage = n;
  }

  function onStartPressed() {
    if (state.mode === 'guide') { state.mode = 'title'; return; }
    if (state.mode === 'cheat') return;
    if (state.mode === 'title') { if (state.gameType === 'invade') startInvade(); else playCutscene('WAVE 1', MODES[state.gameMode].name + ' MODE', () => startGame()); }
    else if (state.mode === 'gameover' && state.timer > 60) { if (state.custom && state.custom.story) openStoryMenu(); else if (state.custom) openEditor(); else state.mode = 'title'; }
    else if (state.mode === 'customDone' && state.timer > 40) openEditor();
    else if (state.mode === 'invadeOver' && state.timer > 60) { state.mode = 'title'; setInvading(false); }
  }

  function giveUp() {
    giveUpHold.pointer = null; giveUpHold.key = false; giveUpHold.frames = 0;
    if (state.pausedFrom === 'invade') { endInvade(false); return; }
    if (player && player.alive) {
      explode(player.x, player.y, '#ffffff', 40, 4.5);
      player.alive = false;
    }
    Sound.boom();
    state.lives = 0;
    state.mode = 'gameover'; state.timer = 0;
  }

  function togglePause() {
    giveUpHold.pointer = null; giveUpHold.key = false; giveUpHold.frames = 0;
    // On the start screen the pause button opens the guide instead.
    if (state.mode === 'title') { state.mode = 'guide'; state.guidePage = 0; return; }
    if (state.mode === 'guide') { state.mode = 'title'; return; }
    if (state.mode === 'cheat') { state.mode = 'guide'; return; }
    if (state.mode === 'playing' || state.mode === 'invade') { state.pausedFrom = state.mode; state.mode = 'paused'; if (inv) inv.drag = null; }
    else if (state.mode === 'paused') state.mode = state.pausedFrom || 'playing';
  }

  function addScore(n) {
    state.score += n;
    if (!state.extraGiven && state.score >= EXTRA_LIFE_AT) {
      state.extraGiven = true; state.lives++; Sound.extra();
    }
    if (!state.custom && !state.cheat && state.score > state.hi) { state.hi = state.score; localStorage.setItem(hiKey(state.gameMode), String(state.hi)); }
  }

  function explode(x, y, color, n = 16, power = 3) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = Math.random() * power;
      particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 25 + Math.random() * 20, color });
    }
  }

  // ---------------------------------------------------------------- attack logic
  function launchDive(e, leader = null, offset = 0) {
    e.state = 'diving';
    e.phase = leader ? 'escort' : 'loop';
    e.leader = leader;
    e.ox = offset; e.oy = -14;
    e.angle = -Math.PI / 2;
    e.turned = 0;
    e.dir = e.x < W / 2 ? -1 : 1;
    e.speed = difficulty().speed * (e.type === 'guardian' ? 0.7 : 1);
    e.fired = 0;
  }

  function pickDiver() {
    const pool = enemies.filter(e => e.state === 'formation' && e.type !== 'commander');
    if (!pool.length) return null;
    // Prefer aliens on the outer edges of the formation.
    const cols = pool.map(e => e.col);
    const minC = Math.min(...cols), maxC = Math.max(...cols);
    const edge = pool.filter(e => e.col <= minC + 1 || e.col >= maxC - 1);
    const from = Math.random() < 0.7 && edge.length ? edge : pool;
    return from[Math.floor(Math.random() * from.length)];
  }

  function enemyShoot(e, d) {
    const slow = state.up.damper ? 0.8 : 1;
    const vy = d.bulletSpeed * slow;
    const t = Math.max((player.y - e.y) / vy, 1);
    const vx = clamp((player.x - e.x) / t, -1.8, 1.8);
    const fake = !!e.decoy;
    if (e.type === 'bomber' && !fake) { // a big slow bomb, straight down
      enemyBullets.push({ x: e.x, y: e.y + 12, vx: 0, vy: vy * 0.55, bomb: true });
      return;
    }
    if (e.type === 'lancer' && !fake) { // a fast aimed lance
      enemyBullets.push({ x: e.x, y: e.y + 12, vx: vx * 1.4, vy: vy * 1.5, lance: true });
      return;
    }
    if (!fake && isMega() && megaOn('homing') && Math.random() < 0.25) {
      enemyBullets.push({ x: e.x, y: e.y + 10, vx, vy: vy * 0.75, homing: true });
      return;
    }
    enemyBullets.push({ x: e.x, y: e.y + 10, vx, vy, fake });
    if (d.spreadFire && e.state === 'diving') {
      enemyBullets.push({ x: e.x, y: e.y + 10, vx: vx - 1.3, vy, fake }, { x: e.x, y: e.y + 10, vx: vx + 1.3, vy, fake });
    }
  }

  // ---- Mega Insane extras
  function updateMega(d) {
    if (!isMega() || !player.alive) return;
    const over = state.wave - MEGA_START; // how deep into Mega Insane
    // decoys: fake aliens that look exactly like real ones
    if (megaOn('decoys') && enemies.length && Math.random() < Math.min(0.006 + over * 0.0015, 0.03)) {
      const types = ['drone', 'striker', 'warden', 'commander'];
      const dt = types[Math.floor(Math.random() * 4)];
      decoys.push({ decoy: true, type: dt, x: rand(30, W - 30), y: -20,
        angle: Math.PI / 2, speed: d.speed, fired: 0, state: 'diving', wob: Math.random() * 6, hp: hpFor(dt, 6), flash: 0 });
    }
    for (const e of decoys) {
      let want = Math.atan2(player.y - e.y, player.x - e.x);
      want = clamp(want, Math.PI / 2 - 1.05, Math.PI / 2 + 1.05);
      if (e.y < H * 0.7) e.angle += clamp(wrapAngle(want - e.angle), -d.turn, d.turn);
      e.x = clamp(e.x + Math.cos(e.angle) * e.speed + Math.sin(state.frame / 9 + e.wob) * 1.2, 12, W - 12); // swinging
      e.y += Math.sin(e.angle) * e.speed;
      if (e.y > 90 && e.y < H * 0.62 && e.fired < d.maxFired && Math.random() < d.fire) { enemyShoot(e, d); e.fired++; }
    }
    decoys = decoys.filter(e => e.y < H + 24);
    // bullet rain
    if (megaOn('rain') && Math.random() < Math.min(0.01 + (state.wave - 39) * 0.003, 0.05)) {
      enemyBullets.push({ x: rand(10, W - 10), y: 40, vx: 0, vy: d.bulletSpeed * 0.8 });
    }
    // homing shots steer toward the ship
    for (const b of enemyBullets) {
      if (b.homing && b.y < player.y - 40) b.vx = clamp(b.vx + Math.sign(player.x - b.x) * 0.09, -3, 3);
    }
  }

  function updateAttacks() {
    const d = difficulty();
    const alive = enemies.length;
    const divers = enemies.filter(e => e.state === 'diving' || e.state === 'returning').length;
    if (!player.alive) return; // aliens stay home while the player respawns

    const lancers = enemies.filter(e => e.type === 'lancer' && e.state === 'formation');
    if (lancers.length && Math.random() < Math.min(0.012, 0.0025 * lancers.length) * (1 + effTier() * 0.25)) {
      enemyShoot(lancers[Math.floor(Math.random() * lancers.length)], d);
    }

    if (d.formationFire && Math.random() < d.formationFire) {
      const home = enemies.filter(e => e.state === 'formation');
      if (home.length) enemyShoot(home[Math.floor(Math.random() * home.length)], d);
    }

    const everyone = alive <= 6; // the last few attack relentlessly
    if (--diveTimer <= 0 && (divers < d.maxDivers || everyone)) {
      if (everyone) {
        enemies.filter(e => e.state === 'formation').forEach(e => launchDive(e));
        if (enemies.some(e => e.state === 'diving')) Sound.dive();
      } else {
        const e = pickDiver();
        if (e) { launchDive(e); Sound.dive(); }
      }
      diveTimer = everyone ? 40 : d.diveEvery * rand(0.6, 1.3);
    }

    if (--cmdTimer <= 0) {
      cmdTimer = d.cmdEvery * rand(0.8, 1.2);
      const cmds = enemies.filter(e => e.type === 'commander' && e.state === 'formation');
      if (cmds.length) {
        const c = cmds[Math.floor(Math.random() * cmds.length)];
        launchDive(c);
        const escorts = enemies
          .filter(e => e.type === 'warden' && e.state === 'formation' && Math.abs(e.col - c.col) <= 1)
          .slice(0, 2);
        escorts.forEach((e, i) => launchDive(e, c, escorts.length === 1 ? (e.col < c.col ? -28 : 28) : (i ? 28 : -28)));
        c.escorts = escorts.length;
        c.escortsKilled = 0;
        Sound.dive();
      }
    }
  }

  function updateEnemy(e, d) {
    const s = slotPos(e);
    switch (e.state) {
      case 'entering':
        if (e.delay > 0) { e.delay--; e.x = s.x; break; }
        e.x = s.x;
        e.y += Math.max(1.5, (s.y - e.y) * 0.07);
        if (Math.abs(s.y - e.y) < 1.5) { e.y = s.y; e.state = 'formation'; }
        break;

      case 'formation':
        e.x = s.x; e.y = s.y; e.angle = Math.PI / 2;
        break;

      case 'diving':
        if (e.phase === 'escort') {
          const L = e.leader;
          if (L && enemies.includes(L) && L.state === 'diving') {
            const ca = Math.cos(L.angle - Math.PI / 2), sa = Math.sin(L.angle - Math.PI / 2);
            e.x = L.x + e.ox * ca - e.oy * sa;
            e.y = L.y + e.ox * sa + e.oy * ca;
            e.angle = L.angle;
          } else {
            e.phase = 'attack';
            e.angle = wrapAngle(e.angle);
          }
        } else if (e.phase === 'loop') {
          const step = 0.075;
          e.angle += e.dir * step; e.turned += step;
          e.x += Math.cos(e.angle) * e.speed * 0.9;
          e.y += Math.sin(e.angle) * e.speed * 0.9;
          if (e.turned >= Math.PI) { e.phase = 'attack'; e.angle = wrapAngle(e.angle); }
        } else {
          if (e.y < H * 0.72 && player.alive) {
            let want = Math.atan2(player.y - e.y, player.x - e.x);
            want = clamp(want, Math.PI / 2 - 1.05, Math.PI / 2 + 1.05);
            const diff = wrapAngle(want - e.angle);
            e.angle += clamp(diff, -d.turn, d.turn);
          }
          e.x += Math.cos(e.angle) * e.speed;
          e.y += Math.sin(e.angle) * e.speed;
          if (e.type === 'weaver') e.x += Math.sin((state.frame + e.col * 7) / 7) * 2.6; // zigzag
          if (e.x < 14 || e.x > W - 14) { e.x = clamp(e.x, 14, W - 14); e.angle = Math.PI - e.angle; }
          // fire at the player
          if (player.alive && e.y > 110 && e.y < H * 0.62 && e.fired < d.maxFired && Math.random() < d.fire) {
            enemyShoot(e, d);
            e.fired++;
          }
        }
        if (e.y > H + 24 && e.child) { enemies.splice(enemies.indexOf(e), 1); break; }
        if (e.y > H + 24) {
          // fly off the bottom and come back in from the top
          e.y = -24; e.x = clamp(e.x, 20, W - 20);
          e.state = 'returning'; e.leader = null;
          if (enemies.length <= 6 && player.alive) launchDive(e);
        }
        break;

      case 'returning': {
        const dx = s.x - e.x, dy = s.y - e.y, dist = Math.hypot(dx, dy);
        const sp = d.speed * 1.1;
        if (dist <= sp) { e.x = s.x; e.y = s.y; e.state = 'formation'; e.angle = Math.PI / 2; }
        else { e.x += dx / dist * sp; e.y += dy / dist * sp; e.angle = Math.atan2(dy, dx); }
        break;
      }
    }
  }

  function killEnemy(e) {
    const diving = e.state === 'diving' || e.state === 'returning';
    let pts = TYPES[e.type].pts[diving ? 1 : 0];
    if (e.type === 'commander' && diving && e.escorts) {
      pts = e.escortsKilled >= e.escorts ? 800 : 300;
    }
    if (e.leader && enemies.includes(e.leader)) e.leader.escortsKilled = (e.leader.escortsKilled || 0) + 1;
    addScore(pts);
    state.coinFrac = (state.coinFrac || 0) + ((diving ? 2 : 1) + (e.type === 'commander' ? 2 : 0)) * MODES[state.gameMode].coins * (isMega() ? 2 : 1);
    const whole = Math.floor(state.coinFrac); state.coins += whole; state.coinFrac -= whole;
    if (diving) popups.push({ x: e.x, y: e.y, text: String(pts), life: 60 });
    explode(e.x, e.y, TYPES[e.type].color);
    Sound.hit();
    enemies.splice(enemies.indexOf(e), 1);
    if (isMega() && megaOn('split') && (e.type === 'commander' || e.type === 'warden')) {
      const d = difficulty();
      for (const side of [-1, 1]) {
        enemies.push({ type: 'drone', row: e.row, col: e.col, state: 'diving', phase: 'attack', child: true,
          angle: Math.PI / 2 + side * 0.6, x: e.x + side * 10, y: e.y, speed: d.speed * 1.3, hp: hpFor('drone', 6), flash: 0,
          leader: null, turned: 0, dir: side, ox: 0, oy: 0, fired: 0 });
      }
    }
  }

  // Safe (blinking) time after a hit shrinks with every hit you take, to none after 6.
  const SAFE_HITS = 6;
  const safeTime = base => Math.max(0, Math.round(base * (1 - (state.hits || 0) / SAFE_HITS)));

  // Chain lightning (story upgrade): a kill zaps the nearest alien, which can jump again.
  let zaps = [];
  function chainLightning(x, y, jumps) {
    let best = null, bd = 120;
    for (const e of enemies) { const dd = Math.hypot(e.x - x, e.y - y); if (dd < bd) { bd = dd; best = e; } }
    if (!best) return;
    zaps.push({ x1: x, y1: y, x2: best.x, y2: best.y, life: 14 });
    Sound.tone('sawtooth', 1400, 300, 0.08, 0.04);
    if (--best.hp > 0) { best.flash = 8; return; }
    const bx = best.x, by = best.y;
    killEnemy(best);
    if (jumps > 1) chainLightning(bx, by, jumps - 1);
  }
  const orbitOrbs = () => [0, 1].map(k => { const a = state.frame * 0.07 + k * Math.PI; return { x: player.x + Math.cos(a) * 30, y: player.y - 4 + Math.sin(a) * 26 }; });

  function hitPlayer() {
    state.hits = (state.hits || 0) + 1;
    if (state.up.shield > 0) {
      state.up.shield--;
      player.invuln = safeTime(90);
      explode(player.x, player.y - 4, '#3aa0ff', 24, 3);
      Sound.tone('triangle', 300, 1200, 0.25, 0.1);
      return;
    }
    if (state.up.phoenix && state.phoenixReady) {
      // Phoenix: once per wave, a nova saves you and wipes out the attack
      state.phoenixReady = false;
      player.invuln = safeTime(120);
      enemyBullets = []; decoys = [];
      for (const e of enemies.filter(x => x.state === 'diving')) killEnemy(e);
      explode(player.x, player.y, '#ffa030', 60, 6);
      explode(player.x, player.y, '#ffe14a', 40, 4);
      popups.push({ x: player.x, y: player.y - 30, text: 'PHOENIX!', life: 70 });
      Sound.extra();
      return;
    }
    killPlayer();
  }

  function killPlayer() {
    player.alive = false;
    player.respawn = 150;
    explode(player.x, player.y, '#ffffff', 40, 4.5);
    explode(player.x, player.y, '#ff3b3b', 30, 3);
    Sound.boom();
    state.lives--;
    bullets = [];
    if (isMega()) loseUpgrade(); // in Mega Insane, dying also costs an upgrade
  }

  function loseUpgrade() {
    const owned = SHOP.filter(it => it.id !== 'life' && state.up[it.id] > 0);
    if (!owned.length) return;
    const it = owned[Math.floor(Math.random() * owned.length)];
    state.up[it.id]--;
    popups.push({ x: clamp(player.x, 80, W - 80), y: player.y - 44, text: 'LOST ' + it.name, life: 100 });
  }
  // Mega Insane: Auto Shield and Phoenix only recharge every 3rd wave, and you carry at most 3 ships.
  const MEGA_MAX_LIVES = 3;
  const rechargeWave = () => !isMega() || (state.wave - MEGA_START) % 3 === 0;


  // ---------------------------------------------------------------- shop
  // tier: the difficulty tier at which an upgrade unlocks (one new upgrade per tier).
  const SHOP = [
    { id: 'rapid',    tier: 0, name: 'RAPID FIRE',  desc: '+1 SHOT ON SCREEN',   max: 2, cost: l => 45 + l * 55 },
    { id: 'twin',     tier: 0, name: 'TWIN CANNON', desc: 'TWO SHOTS AT ONCE',   max: 1, cost: () => 90 },
    { id: 'engine',   tier: 0, name: 'THRUSTERS',   desc: 'MOVE 12% FASTER',     max: 3, cost: l => 30 + l * 30 },
    { id: 'shield',   tier: 0, name: 'SHIELD',      desc: 'BLOCKS ONE HIT',      max: 1, cost: () => 45 },
    { id: 'life',     tier: 0, name: 'EXTRA SHIP',  desc: 'ONE MORE LIFE',       max: 6, cost: () => 120 },
    { id: 'pierce',   tier: 1, name: 'PIERCER',     desc: 'SHOTS PASS THROUGH 1', max: 1, cost: () => 130 },
    { id: 'spread',   tier: 2, name: 'SPREAD SHOT', desc: '+2 ANGLED SHOTS',     max: 1, cost: () => 180 },
    { id: 'damper',   tier: 3, name: 'DAMPER',      desc: 'ENEMY SHOTS 20% SLOWER', max: 1, cost: () => 170 },
    { id: 'wingman',  tier: 4, name: 'WINGMAN',     desc: 'ESCORT SHIP FIRES TOO', max: 1, cost: () => 220 },
    { id: 'recharge', tier: 5, name: 'AUTO SHIELD', desc: 'SHIELD REFILLS EVERY WAVE', max: 1, cost: () => 260 },
    { id: 'scanner',  tier: 6, name: 'SCANNER',     desc: 'SHOWS DECOYS + FAKE SHOTS', max: 1, cost: () => 600 },
    { id: 'warp',     tier: 6, name: 'TIME WARP',   desc: 'ENEMIES + SHOTS 25% SLOWER', max: 1, cost: () => 900 },
    { id: 'phoenix',  tier: 6, name: 'PHOENIX',     desc: 'ONCE A WAVE: SURVIVE + NOVA', max: 1, cost: () => 1200 }
  ];

  // Two-column grid of shop cards.
  const CARD_W = (W - 52) / 2;
  // Up to 5 rows use roomy cards; Mega Insane's extra items switch to compact ones.
  const shopRows = () => Math.ceil(shopItems().length / 2);
  const cardH = () => shopRows() > 5 ? 46 : 58;
  const cardGap = () => shopRows() > 5 ? 4 : 6;
  const shopTop = () => shopRows() > 5 ? 140 : 150;
  const continueY = () => shopTop() + shopRows() * (cardH() + cardGap()) + 6;
  const shopTier = () => tierFor(state.wave + 1); // tier of the wave you're about to play
  const shopItems = () => SHOP.filter(it => it.tier <= shopTier());
  function cardRect(i) {
    return { x: 20 + (i % 2) * (CARD_W + 12), y: shopTop() + Math.floor(i / 2) * (cardH() + cardGap()), w: CARD_W, h: cardH() };
  }

  function itemLevel(item) { return item.id === 'life' ? 0 : state.up[item.id]; }
  function itemMaxed(item) { return item.id === 'life' ? state.lives >= (isMega(state.wave + 1) ? MEGA_MAX_LIVES : item.max) : itemLevel(item) >= item.max; }

  function openShop() {
    const bonus = Math.round((5 + state.wave) * MODES[state.gameMode].coins);
    state.coins += bonus;
    state.mode = 'shop';
    state.shopSel = 0;
    state.shopMsg = 'WAVE BONUS +' + bonus; state.shopMsgT = 120;
    input.fire = false;
    bullets = []; enemyBullets = [];
  }

  function leaveShop() {
    state.wave++; state.timer = 0;
    state.mode = 'playing';
    player.invuln = 60;
    if (state.wave === MEGA_START && state.lives > MEGA_MAX_LIVES) {
      state.coins += (state.lives - MEGA_MAX_LIVES) * 120; // spare ships are refunded
      state.lives = MEGA_MAX_LIVES;
    }
    if (state.up.recharge && rechargeWave()) state.up.shield = Math.max(state.up.shield, 1);
    spawnWave();
    Sound.start();
  }

  function buy(item) {
    if (itemMaxed(item)) { state.shopMsg = 'ALREADY MAXED'; state.shopMsgT = 60; return; }
    const cost = item.cost(itemLevel(item));
    if (state.coins < cost) { state.shopMsg = 'NOT ENOUGH ◆'; state.shopMsgT = 60; Sound.tone('square', 160, 120, 0.15, 0.06); return; }
    state.coins -= cost;
    if (item.id === 'life') state.lives++; else state.up[item.id]++;
    state.shopMsg = item.name + ' BOUGHT'; state.shopMsgT = 60;
    Sound.extra();
  }

  function shopActivate(i) {
    const items = shopItems();
    if (i >= items.length) leaveShop(); else buy(items[i]);
  }
  function shopMove(dir) { const n = shopItems().length + 1; state.shopSel = (state.shopSel + dir + n) % n; }
  function shopTap(x, y) {
    const items = shopItems();
    for (let i = 0; i < items.length; i++) {
      const r = cardRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) { state.shopSel = i; buy(items[i]); return; }
    }
    const cy = continueY();
    if (y >= cy && y <= cy + 44 && Math.abs(x - W / 2) <= 110) { state.shopSel = items.length; leaveShop(); }
  }

  function drawShop() {
    ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(0, 44, W, H - 74);
    text('UPGRADE SHOP', W / 2, 72, '#ffe14a', 26);
    text('YOU HAVE ◆ ' + state.coins, W / 2, 100, '#fff', 15);
    const next = TIERS[shopTier()];
    const tierUp = shopTier() > tierFor(state.wave);
    if (isMega(state.wave + 1)) {
      const f = MEGA_FEATURES.find(x => x.wave === state.wave + 1);
      if (f && !tierUp) { text('NEXT WAVE: NEW THREAT · ' + f.name, W / 2, 126, '#ff9aa8', 13); }
    }
    if (tierUp || !MEGA_FEATURES.some(x => x.wave === state.wave + 1)) {
      text((tierUp ? 'DIFFICULTY UP! ' : 'NEXT: ') + next.name + (tierUp ? (shopTier() === 6 ? ' · 3 NEW UPGRADES' : ' · NEW UPGRADE') : ''), W / 2, 126, next.color, 13);
    }
    const items = shopItems();
    items.forEach((item, i) => {
      const r = cardRect(i);
      const maxed = itemMaxed(item);
      const cost = item.cost(itemLevel(item));
      const afford = !maxed && state.coins >= cost;
      const isNew = item.tier > 0 && item.tier === shopTier();
      ctx.fillStyle = i === state.shopSel ? '#1d2d6b' : '#0b1230';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = isNew ? '#ff7ad9' : i === state.shopSel ? '#5d7cff' : '#2b3a66';
      ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h);
      const y1 = r.y + r.h * 0.22, y2 = r.y + r.h * 0.51, y3 = r.y + r.h * 0.8;
      text(item.name, r.x + 8, y1, afford ? '#fff' : '#8a94b0', 13, 'left');
      if (isNew) text('NEW', r.x + r.w - 8, y1, '#ff7ad9', 11, 'right');
      text(item.desc, r.x + 8, y2, '#8a94b0', 9, 'left');
      text(maxed ? 'MAX' : '◆ ' + cost, r.x + 8, y3, maxed ? '#6cff6c' : afford ? '#ffe14a' : '#ff3b3b', 13, 'left');
      if (item.max > 1 && item.id !== 'life') {
        for (let l = 0; l < item.max; l++) {
          ctx.fillStyle = l < itemLevel(item) ? '#6cff6c' : '#2b3a66';
          ctx.fillRect(r.x + r.w - 10 - (item.max - l) * 12, y3 - 4, 9, 7);
        }
      }
      if (item.id === 'shield' && state.up.shield) text('ACTIVE', r.x + r.w - 8, y3, '#3aa0ff', 10, 'right');
      if (item.id === 'life') text('SHIPS ' + state.lives, r.x + r.w - 8, y3, '#8a94b0', 10, 'right');
    });
    const sel = state.shopSel === items.length;
    ctx.fillStyle = sel ? '#1e6b2a' : '#0f3a17';
    const cy = continueY();
    ctx.fillRect(W / 2 - 110, cy, 220, 44);
    ctx.strokeStyle = '#6cff6c'; ctx.lineWidth = 2; ctx.strokeRect(W / 2 - 110, cy, 220, 44);
    text('NEXT WAVE ▶', W / 2, cy + 22, '#fff', 18);
    if (state.shopMsgT > 0) { state.shopMsgT--; text(state.shopMsg, W / 2, cy + 58, '#ffe14a', 14); }
    else if (!isTouch) text('↑↓ CHOOSE · ENTER BUY', W / 2, cy + 58, '#8a94b0', 11);
  }

  // ---------------------------------------------------------------- cheat menu
  // Opened from the guide. Typing 1+1=1+1 jumps to the last difficulty (Mega Insane)
  // with every shop upgrade already bought. Cheat runs don't save a high score.
  const CHEAT_CODE = '1+1=1+1';
  const CHEAT_BTN = { x: W - 100, y: 58, w: 84, h: 24 };
  const CK_W = 80, CK_H = 54, CK_GAP = 10, CK_X = (W - (4 * CK_W + 3 * CK_GAP)) / 2, CK_Y = 206;
  const CHEAT_KEYS = [['1', '2', '3', '+'], ['4', '5', '6', '='], ['7', '8', '9', '-'], ['DEL', '0', 'CLR', 'OK']];
  const CHEAT_BACK = { x: CK_X, y: CK_Y + 4 * (CK_H + CK_GAP) + 6, w: 4 * CK_W + 3 * CK_GAP, h: 40 };
  const cheat = { code: '', msg: '', msgT: 0, bad: 0 };
  const ckRect = (r, c) => ({ x: CK_X + c * (CK_W + CK_GAP), y: CK_Y + r * (CK_H + CK_GAP), w: CK_W, h: CK_H });

  function openCheats() { state.mode = 'cheat'; cheat.code = ''; cheat.msgT = 0; Sound.tone('square', 300, 900, 0.1, 0.05); }

  function cheatPress(k) {
    if (k === 'DEL') cheat.code = cheat.code.slice(0, -1);
    else if (k === 'CLR') cheat.code = '';
    else if (k === 'OK') return cheatSubmit();
    else if (cheat.code.length < 14) cheat.code += k;
    Sound.tone('square', 600 + '0123456789+=-'.indexOf(k) * 40, 600, 0.04, 0.04);
  }

  function cheatSubmit() {
    if (cheat.code !== CHEAT_CODE) {
      cheat.msg = 'WRONG CODE'; cheat.msgT = 80; cheat.bad = 16; cheat.code = '';
      Sound.tone('sawtooth', 220, 110, 0.25, 0.06);
      return;
    }
    Sound.extra();
    state.gameType = 'defend';
    startGame();
    state.cheat = true;
    state.wave = MEGA_START;
    for (const it of SHOP) if (it.id !== 'life') state.up[it.id] = it.max;
    state.lives = MEGA_MAX_LIVES;
    spawnWave();
  }

  function cheatPointerDown(p) {
    if (inRect(p, CHEAT_BACK)) { state.mode = 'guide'; return; }
    CHEAT_KEYS.forEach((row, r) => row.forEach((k, c) => { if (inRect(p, ckRect(r, c))) cheatPress(k); }));
  }

  function cheatKey(e) {
    if (e.key === 'Escape') state.mode = 'guide';
    else if (e.key === 'Enter') cheatSubmit();
    else if (e.key === 'Backspace') cheatPress('DEL');
    else if ('0123456789+=-'.includes(e.key) && e.key.length === 1) cheatPress(e.key);
    else return;
    e.preventDefault();
  }

  function drawCheats() {
    ctx.fillStyle = 'rgba(0,0,0,0.9)'; ctx.fillRect(0, 44, W, H - 44);
    text('CHEAT CODES', W / 2, 84, '#ff3b3b', 24);
    const shake = cheat.bad > 0 ? Math.sin(cheat.bad--) * 6 : 0;
    const bx = 49 + shake;
    ctx.fillStyle = '#0b1230'; ctx.fillRect(bx, 118, 350, 44);
    ctx.strokeStyle = cheat.bad > 0 ? '#ff3b3b' : '#5d7cff'; ctx.lineWidth = 2; ctx.strokeRect(bx, 118, 350, 44);
    const cursor = Math.floor(state.frame / 20) % 2 ? '_' : ' ';
    text(cheat.code + cursor, bx + 175, 141, '#fff', 24);
    if (cheat.msgT > 0) { cheat.msgT--; text(cheat.msg, W / 2, 184, '#ff9aa8', 14); }
    else text('TYPE A CODE AND PRESS OK', W / 2, 184, '#8a94b0', 11);
    CHEAT_KEYS.forEach((row, r) => row.forEach((k, c) => {
      const b = ckRect(r, c), ok = k === 'OK';
      ctx.fillStyle = ok ? '#0f3a17' : '#0b1230'; ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = ok ? '#6cff6c' : k.length > 1 ? '#ff5d7c' : '#2b3a66'; ctx.lineWidth = 2; ctx.strokeRect(b.x, b.y, b.w, b.h);
      text(k, b.x + b.w / 2, b.y + b.h / 2 + 1, '#fff', k.length > 1 ? 16 : 24);
    }));
    const bk = CHEAT_BACK;
    ctx.fillStyle = '#0b1230'; ctx.fillRect(bk.x, bk.y, bk.w, bk.h);
    ctx.strokeStyle = '#2b3a66'; ctx.lineWidth = 2; ctx.strokeRect(bk.x, bk.y, bk.w, bk.h);
    text('◀ BACK TO GUIDE', W / 2, bk.y + bk.h / 2 + 1, '#fff', 14);
  }

  // ---------------------------------------------------------------- level editor
  // Paint your own formation on a 10x6 grid, pick its speed, and play it. Six level
  // slots are saved on the device.
  const LEVELS_KEY = 'nebulaSwarmLevels';
  const ED_TYPES = ['drone', 'weaver', 'striker', 'bomber', 'warden', 'lancer', 'commander', 'guardian'];
  const ED_CODE = { drone: 'd', weaver: 'v', striker: 's', bomber: 'b', warden: 'w', lancer: 'l', commander: 'c', guardian: 'g' };
  const ED_FROM_CODE = Object.fromEntries(Object.entries(ED_CODE).map(([k, v]) => [v, k]));
  const ED_ROWS = 6, ED_COLS = 10, ED_SLOTS = 6;
  const ED_X = 24, ED_Y = 76, ED_CW = 40, ED_CH = 34;
  const ED_PAL_Y = 294, ED_PAL_W = 44, ED_PAL_GAP = 3, ED_PAL_X = 12;
  const ED_BACK = { x: 6, y: 6, w: 70, h: 26 };
  const ED_SPEED_L = { x: 150, y: 388, w: 40, h: 30 }, ED_SPEED_R = { x: 364, y: 388, w: 40, h: 30 };
  const ED_TOOLS = [
    { id: 'clear',   label: 'CLEAR',   x: 24,  y: 430, w: 124, h: 32 },
    { id: 'mirror',  label: 'MIRROR',  x: 162, y: 430, w: 124, h: 32 },
    { id: 'classic', label: 'CLASSIC', x: 300, y: 430, w: 124, h: 32 }
  ];
  const ED_PLAY = { x: 24, y: 476, w: 400, h: 48 };
  const edSlotRect = i => ({ x: 74 + i * 50, y: 40, w: 44, h: 26 });
  const emptyGrid = () => Array.from({ length: ED_ROWS }, () => '.'.repeat(ED_COLS));
  const classicGrid = () => ['...cccc...', '..wwwwww..', '.ssssssss.', 'dddddddddd', 'dddddddddd', '..........'];

  function loadLevels() {
    let lv = null;
    try { lv = JSON.parse(localStorage.getItem(LEVELS_KEY)); } catch (e) { lv = null; }
    const ok = Array.isArray(lv) && lv.length === ED_SLOTS && lv.every(l => l && Array.isArray(l.grid) && l.grid.length === ED_ROWS &&
      l.grid.every(r => typeof r === 'string' && r.length === ED_COLS) && Number.isInteger(l.tier));
    if (ok) return lv;
    return Array.from({ length: ED_SLOTS }, (_, i) => ({ grid: i === 0 ? classicGrid() : emptyGrid(), tier: 0 }));
  }
  const levels = loadLevels();
  const saveLevels = () => localStorage.setItem(LEVELS_KEY, JSON.stringify(levels));
  const ed = { slot: 0, tool: 0, paint: null };

  function levelLayout(slot) {
    const out = [];
    levels[slot].grid.forEach((row, r) => {
      for (let c = 0; c < ED_COLS; c++) if (ED_FROM_CODE[row[c]]) out.push({ type: ED_FROM_CODE[row[c]], row: r, col: c });
    });
    return out;
  }
  const levelCount = slot => levelLayout(slot).length;

  function openEditor() {
    state.mode = 'editor'; state.custom = null; state.timer = 0;
    ed.paint = null;
    setInvading(true);
  }

  function startCustom(slot) {
    if (!levelCount(slot)) { ed.msg = 'PLACE SOME ALIENS FIRST'; ed.msgT = 90; Sound.tone('square', 200, 150, 0.12, 0.05); return; }
    setInvading(false);
    startGame({ slot, tier: levels[slot].tier });
  }

  function setCell(r, c, ch) {
    const row = levels[ed.slot].grid[r];
    if (row[c] === ch) return;
    levels[ed.slot].grid[r] = row.slice(0, c) + ch + row.slice(c + 1);
    saveLevels();
    if (ch !== '.') Sound.tone('square', 500 + ED_TYPES.indexOf(ED_FROM_CODE[ch]) * 80, 500, 0.03, 0.03);
  }

  function edCell(p) {
    const c = Math.floor((p.x - ED_X) / ED_CW), r = Math.floor((p.y - ED_Y) / ED_CH);
    return r >= 0 && r < ED_ROWS && c >= 0 && c < ED_COLS ? { r, c } : null;
  }
  const edToolChar = () => ed.tool < ED_TYPES.length ? ED_CODE[ED_TYPES[ed.tool]] : '.';
  const palRect = i => ({ x: ED_PAL_X + i * (ED_PAL_W + ED_PAL_GAP), y: ED_PAL_Y, w: ED_PAL_W, h: 44 });

  function editorTool(id) {
    const g = levels[ed.slot].grid;
    if (id === 'clear') levels[ed.slot].grid = emptyGrid();
    if (id === 'classic') levels[ed.slot].grid = classicGrid();
    if (id === 'mirror') levels[ed.slot].grid = g.map(row => row.slice(0, ED_COLS / 2) + row.slice(0, ED_COLS / 2).split('').reverse().join(''));
    saveLevels();
    Sound.tone('triangle', 600, 900, 0.08, 0.06);
  }

  function editorPointerDown(e) {
    const p = canvasPoint(e);
    if (inRect(p, ED_BACK)) { state.mode = 'title'; setInvading(false); return; }
    for (let i = 0; i < ED_SLOTS; i++) if (inRect(p, edSlotRect(i))) { ed.slot = i; Sound.tone('square', 700, 700, 0.04, 0.04); return; }
    const cell = edCell(p);
    if (cell) {
      // tapping a cell that already holds the chosen alien erases it; dragging paints
      const ch = levels[ed.slot].grid[cell.r][cell.c] === edToolChar() ? '.' : edToolChar();
      ed.paint = { id: e.pointerId, ch };
      setCell(cell.r, cell.c, ch);
      return;
    }
    for (let i = 0; i <= ED_TYPES.length; i++) if (inRect(p, palRect(i))) { ed.tool = i; Sound.tone('square', 800, 800, 0.04, 0.04); return; }
    const lv = levels[ed.slot];
    if (inRect(p, ED_SPEED_L)) { lv.tier = Math.max(0, lv.tier - 1); saveLevels(); return; }
    if (inRect(p, ED_SPEED_R)) { lv.tier = Math.min(TIERS.length - 1, lv.tier + 1); saveLevels(); return; }
    for (const t of ED_TOOLS) if (inRect(p, t)) { editorTool(t.id); return; }
    if (inRect(p, ED_PLAY)) startCustom(ed.slot);
  }
  function editorPointerMove(e) {
    if (state.mode !== 'editor' || !ed.paint || ed.paint.id !== e.pointerId) return;
    const cell = edCell(canvasPoint(e));
    if (cell) setCell(cell.r, cell.c, ed.paint.ch);
  }
  function editorKey(e) {
    const k = e.code;
    if (k === 'Escape' || k === 'Backspace') { state.mode = 'title'; setInvading(false); }
    else if (k >= 'Digit1' && k <= 'Digit9') ed.tool = Number(k.slice(5)) - 1;
    else if (k === 'Enter') startCustom(ed.slot);
    else if (k === 'ArrowLeft') ed.slot = (ed.slot + ED_SLOTS - 1) % ED_SLOTS;
    else if (k === 'ArrowRight') ed.slot = (ed.slot + 1) % ED_SLOTS;
    else if (k === 'ArrowUp') { levels[ed.slot].tier = Math.min(TIERS.length - 1, levels[ed.slot].tier + 1); saveLevels(); }
    else if (k === 'ArrowDown') { levels[ed.slot].tier = Math.max(0, levels[ed.slot].tier - 1); saveLevels(); }
    else return;
    e.preventDefault();
  }

  function edButton(r, label, color, fill = '#0b1230', size = 13) {
    ctx.fillStyle = fill; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h);
    text(label, r.x + r.w / 2, r.y + r.h / 2 + 1, '#fff', size);
  }

  function drawEditor() {
    const lv = levels[ed.slot], anim = Math.floor(state.frame / 20) % 2;
    text('LEVEL EDITOR', W / 2 + 30, 19, '#ffe14a', 18);
    edButton(ED_BACK, '◀ BACK', '#2b3a66', '#0b1230', 11);
    text('LEVEL', 16, 53, '#3aa0ff', 12, 'left');
    for (let i = 0; i < ED_SLOTS; i++) {
      const r = edSlotRect(i), on = i === ed.slot;
      ctx.fillStyle = on ? '#1d2d6b' : '#0b1230'; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = on ? '#ffe14a' : levelCount(i) ? '#5d7cff' : '#2b3a66'; ctx.lineWidth = on ? 3 : 2; ctx.strokeRect(r.x, r.y, r.w, r.h);
      text(String(i + 1), r.x + r.w / 2, r.y + r.h / 2 + 1, on ? '#fff' : '#8a94b0', 14);
    }
    // grid
    ctx.fillStyle = 'rgba(11,18,48,0.75)'; ctx.fillRect(ED_X, ED_Y, ED_COLS * ED_CW, ED_ROWS * ED_CH);
    ctx.strokeStyle = '#1a2550'; ctx.lineWidth = 1;
    for (let r = 0; r <= ED_ROWS; r++) { ctx.beginPath(); ctx.moveTo(ED_X, ED_Y + r * ED_CH); ctx.lineTo(ED_X + ED_COLS * ED_CW, ED_Y + r * ED_CH); ctx.stroke(); }
    for (let c = 0; c <= ED_COLS; c++) { ctx.beginPath(); ctx.moveTo(ED_X + c * ED_CW, ED_Y); ctx.lineTo(ED_X + c * ED_CW, ED_Y + ED_ROWS * ED_CH); ctx.stroke(); }
    lv.grid.forEach((row, r) => {
      for (let c = 0; c < ED_COLS; c++) {
        const t = ED_FROM_CODE[row[c]];
        if (t) drawSprite(TYPES[t].frames[anim], ED_X + c * ED_CW + ED_CW / 2, ED_Y + r * ED_CH + ED_CH / 2);
      }
    });
    // palette
    for (let i = 0; i <= ED_TYPES.length; i++) {
      const r = palRect(i), on = i === ed.tool;
      ctx.fillStyle = on ? '#1d2d6b' : '#0b1230'; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = on ? '#ffe14a' : '#2b3a66'; ctx.lineWidth = on ? 3 : 2; ctx.strokeRect(r.x, r.y, r.w, r.h);
      if (i < ED_TYPES.length) {
        ctx.save(); ctx.translate(r.x + r.w / 2, r.y + r.h / 2); ctx.scale(0.85, 0.85);
        drawSprite(TYPES[ED_TYPES[i]].frames[anim], 0, 0); ctx.restore();
      } else {
        ctx.strokeStyle = '#ff5d7c'; ctx.lineWidth = 3; ctx.beginPath();
        ctx.moveTo(r.x + 13, r.y + 13); ctx.lineTo(r.x + r.w - 13, r.y + r.h - 13);
        ctx.moveTo(r.x + r.w - 13, r.y + 13); ctx.lineTo(r.x + 13, r.y + r.h - 13); ctx.stroke();
      }
    }
    if (ed.tool < ED_TYPES.length) {
      const t = ED_TYPES[ed.tool], info = ALIEN_INFO[t];
      text(info.name, 24, 354, TYPES[t].color, 14, 'left');
      text('HP ' + hpFor(t, 0) + ' · ' + TYPES[t].pts.join(' / ') + ' PTS', W - 24, 354, '#8a94b0', 11, 'right');
      text(info.desc, 24, 372, '#fff', 10, 'left');
    } else {
      text('ERASER', 24, 354, '#ff5d7c', 14, 'left');
      text('TAP OR DRAG OVER ALIENS TO REMOVE THEM', 24, 372, '#fff', 10, 'left');
    }
    // speed
    text('SPEED', 24, 404, '#3aa0ff', 13, 'left');
    edButton(ED_SPEED_L, '◀', '#2b3a66', '#0b1230', 14);
    edButton(ED_SPEED_R, '▶', '#2b3a66', '#0b1230', 14);
    const tier = TIERS[lv.tier];
    text(tier.name, (ED_SPEED_L.x + ED_SPEED_L.w + ED_SPEED_R.x) / 2, 404, tier.color, 14);
    for (const t of ED_TOOLS) edButton(t, t.label, '#5d7cff');
    const n = levelCount(ed.slot);
    edButton(ED_PLAY, n ? 'PLAY LEVEL ' + (ed.slot + 1) + '  (' + n + ' ALIENS)' : 'PLACE ALIENS TO PLAY', n ? '#6cff6c' : '#2b3a66', n ? '#0f3a17' : '#0b1230', 16);
    if (ed.msgT > 0) { ed.msgT--; text(ed.msg, W / 2, 540, '#ff9aa8', 13); }
    else text('TAP OR DRAG ON THE GRID · TAP AGAIN TO ERASE', W / 2, 540, '#8a94b0', 10);
    text('SAVED AUTOMATICALLY ON THIS DEVICE', W / 2, 558, '#5a6380', 9);
  }

  // ---------------------------------------------------------------- story mode
  // Six chapters, each with an animated cutscene before and after and two waves to clear.
  // Chapter 6 ends with a boss, the Hive Queen. Progress is saved on the device.
  const STORY_KEY = 'nebulaSwarmStory';
  // Story mode. Every chapter opens with an animated cutscene (scenes + talking
  // characters), and the last chapter ends with the ending cutscene and credits.
  // Page = { bg: scene name, who: speaker (or none for narration), lines }.
  const STORY = [
    {
      title: 'FIRST CONTACT', tier: 0, loadout: {},
      intro: [
        { bg: 'colony', lines: ['YEAR 2391.', 'THE MINING COLONY VESTA-9.', 'TWELVE THOUSAND PEOPLE.'] },
        { bg: 'blackout', lines: ['AT 03:12, EVERY LIGHT ON', 'VESTA-9 WENT OUT AT ONCE.'] },
        { bg: 'radar', who: 'HALE', lines: ['NOVA, LONG-RANGE RADAR IS', 'PICKING UP CONTACTS IN THE', 'NEBULA. HUNDREDS OF THEM.'] },
        { bg: 'radar', who: 'NOVA', lines: ['SHIPS?'] },
        { bg: 'swarm', who: 'HALE', lines: ['NOT SHIPS. SOMETHING ALIVE.', 'AND IT IS HEADING STRAIGHT', 'FOR THE COLONY.'] },
        { bg: 'hangar', who: 'HALE', lines: ['YOURS IS THE LAST INTERCEPTOR', 'WE HAVE. HOLD THEM OFF UNTIL', 'WE KNOW WHAT WE ARE FIGHTING.'] },
        { bg: 'hangar', who: 'NOVA', lines: ['COPY THAT.', 'NOVA, LAUNCHING.'] }
      ],
      outro: [
        { bg: 'scatter', who: 'NOVA', lines: ['FIRST WAVE IS DOWN.', 'THAT WAS... TOO EASY.'] },
        { bg: 'radar', who: 'HALE', lines: ['RADAR IS FILLING UP AGAIN.', 'AND NOVA... THE NEW ONES', 'HAVE A DIFFERENT SHAPE.'] }
      ],
      waves: [['....cc....', '..ssssss..', '.dddddddd.', 'dddddddddd'],
              ['...cccc...', '..wwwwww..', '.ssssssss.', 'dddddddddd', 'dddddddddd']]
    },
    {
      title: 'THEY ADAPT', tier: 1, loadout: { twin: 1 },
      intro: [
        { bg: 'weaver', who: 'HALE', lines: ['THEY WATCHED YOU FIGHT.', 'THE NEW ONES ZIGZAG WHEN', 'THEY DIVE, SO YOUR SHOTS MISS.'] },
        { bg: 'weld', who: 'ROOK', lines: ['THEN WE SHOOT TWICE AS MUCH.', 'I BOLTED A SECOND CANNON', 'ONTO YOUR HULL. ENJOY.'] },
        { bg: 'upgrade', lines: ['+ TWIN CANNON'] }
      ],
      outro: [
        { bg: 'static', who: 'VESTA-9', lines: ['...ANYONE... HEAR US...', '...DOMES... FAILING...', '...HURRY...'] },
        { bg: 'radar', who: 'HALE', lines: ['THAT CAME FROM VESTA-9.', 'THERE ARE SURVIVORS DOWN THERE.', 'WE ARE NOT TOO LATE.'] }
      ],
      waves: [['...cccc...', '..wwwwww..', 'vvvvvvvvvv', 'dddddddddd'],
              ['vvv....vvv', '.vvvvvvvv.', 'ssssssssss', 'dddddddddd']]
    },
    {
      title: 'BOMBING RUN', tier: 2, loadout: { twin: 1, rapid: 1 },
      intro: [
        { bg: 'bombers', who: 'HALE', lines: ['HEAVY BOMBERS, HEADING FOR', 'THE DOMES. IF THE DOMES BREAK,', 'NOBODY DOWN THERE SURVIVES.'] },
        { bg: 'weld', who: 'ROOK', lines: ['FASTER TRIGGER, FASTER', 'COOLING. AND NOVA... DO NOT', 'STAND UNDER THOSE BOMBS.'] },
        { bg: 'upgrade', lines: ['+ RAPID FIRE'] }
      ],
      outro: [
        { bg: 'domes', who: 'NOVA', lines: ['THE DOMES HELD.', 'WAIT. ONE OF THE WRECKS IS', 'STILL TRANSMITTING.'] },
        { bg: 'signal', who: 'HALE', lines: ['THAT IS NOT A DISTRESS CALL.', 'IT IS ORDERS. SOMETHING IS', 'TELLING THE SWARM WHAT TO DO.'] }
      ],
      waves: [['...cccc...', '.bbwwwwbb.', '.ssssssss.', 'vvddddddvv', 'dddddddddd'],
              ['bb..cc..bb', 'bbbbbbbbbb', 'ssssssssss', 'dddddddddd']]
    },
    {
      title: 'SNIPERS IN THE DARK', tier: 3, loadout: { twin: 1, rapid: 1, engine: 2 },
      intro: [
        { bg: 'signal', who: 'HALE', lines: ['WE TRACED THE SIGNAL TO THE', 'HEART OF THE NEBULA. FIND', 'WHAT IS SENDING IT.'] },
        { bg: 'lancer', who: 'HALE', lines: ['LANCERS GUARD THE WAY IN.', 'THEY SNIPE FROM THE FORMATION', 'AND NEVER BREAK RANK.'] },
        { bg: 'weld', who: 'ROOK', lines: ['NEW THRUSTERS. IF YOU STOP', 'MOVING, YOU ARE A TARGET.', 'SO DO NOT STOP.'] },
        { bg: 'upgrade', lines: ['+ THRUSTERS'] }
      ],
      outro: [
        { bg: 'nebula', who: 'NOVA', lines: ['I CAN SEE IT. THE NEBULA', 'GLOWS LIKE A GIANT EYE.', 'AND IT IS LOOKING AT ME.'] }
      ],
      waves: [['..l.cc.l..', '.lwwwwwwl.', 'bssssssssb', 'vvddddddvv', 'dddddddddd'],
              ['l.l.cc.l.l', 'llwwwwwwll', '.bbssssbb.', 'vvvvvvvvvv']]
    },
    {
      title: 'THE IRON WALL', tier: 4, loadout: { twin: 1, rapid: 1, engine: 2, spread: 1 },
      intro: [
        { bg: 'wall', who: 'HALE', lines: ['THE SWARM PULLED BACK AND', 'BUILT A WALL. ARMORED', 'GUARDIANS, ROW AFTER ROW.'] },
        { bg: 'wall', who: 'NOVA', lines: ['THEN WHOEVER GIVES THE', 'ORDERS IS SCARED OF ME.', 'GOOD.'] },
        { bg: 'weld', who: 'ROOK', lines: ['LAST TRICK I HAVE: IT FIRES', 'IN A FAN. MAKE EVERY SHOT', 'COUNT.'] },
        { bg: 'upgrade', lines: ['+ SPREAD SHOT'] }
      ],
      outro: [
        { bg: 'wallbreak', who: 'NOVA', lines: ['THE WALL IS DOWN.', 'I AM GOING IN.'] },
        { bg: 'radar', who: 'HALE', lines: ['NOVA, WAIT. ONE SHIP WILL', 'NOT SURVIVE WHAT IS IN THERE.'] }
      ],
      waves: [['...gccg...', '.lgwwwwgl.', 'bbssssssbb', 'vvvvvvvvvv', 'dddddddddd'],
              ['gg..gg..gg', 'gglwwwwlgg', 'bbbbbbbbbb', 'vvddddddvv', 'dddddddddd']]
    },
    {
      title: 'HEART OF THE SWARM', tier: 5, loadout: { twin: 1, rapid: 2, engine: 2, spread: 1, pierce: 1, wingman: 1 }, boss: 1, ending: true,
      intro: [
        { bg: 'kai', who: 'KAI', lines: ['THEN IT WILL NOT BE ALONE.', 'KAI, VESTA-9 DEFENSE. I FIXED', 'MY SHIP IN THE MINE TUNNELS.'] },
        { bg: 'kai', who: 'NOVA', lines: ['A SURVIVOR! GOOD TO HAVE YOU.', 'STAY ON MY WING, KAI.'] },
        { bg: 'queen', who: 'QUEEN', lines: ['LITTLE SHIPS.', 'THIS NEBULA IS MY NEST,', 'AND YOUR COLONY IS FOOD.'] },
        { bg: 'queen', who: 'NOVA', lines: ['NOT TODAY.'] },
        { bg: 'upgrade', lines: ['+ WINGMAN KAI', '+ PIERCER  + MAX RAPID FIRE'] }
      ],
      // the ending
      outro: [
        { bg: 'queenfall', lines: ['THE HIVE QUEEN SCREAMS.', 'HER SIGNAL GOES SILENT.'] },
        { bg: 'scatter', who: 'KAI', lines: ['LOOK! WITHOUT HER ORDERS', 'THE SWARM IS FALLING APART!'] },
        { bg: 'dawn', who: 'HALE', lines: ['POWER IS BACK ON VESTA-9.', 'TWELVE THOUSAND PEOPLE,', 'AND EVERY ONE OF THEM IS SAFE.'] },
        { bg: 'dawn', who: 'HALE', lines: ['COME HOME, NOVA.', 'YOU EARNED IT.'] },
        { bg: 'landing', who: 'NOVA', lines: ['HEADING HOME.'] },
        { bg: 'credits', lines: [] }
      ],
      waves: [['g.cccccc.g', 'glwwwwwwlg', 'bbssssssbb', 'vvvvvvvvvv', 'dddddddddd'],
              ['..........']]
    },
    // ---------------- PART II: THE HIVE MOTHER
    {
      title: 'THE ECHO', tier: 5, part: 2, diff: { name: 'ULTRA', color: '#ffa030', intensity: 3.6 },
      loadout: { twin: 1, rapid: 2, engine: 2, spread: 1, pierce: 1, wingman: 1, homing: 1 },
      intro: [
        { bg: 'echo', lines: ['THREE MONTHS LATER.', 'VESTA-9 IS REBUILDING.'] },
        { bg: 'echo', who: 'HALE', lines: ['NOVA, THE QUEEN\'S LAST SCREAM', 'DID NOT JUST FADE. IT TRAVELED', 'FAR BEYOND THE NEBULA.'] },
        { bg: 'radar2', who: 'HALE', lines: ['AND SOMETHING ANSWERED.', 'A NEW SWARM. BIGGER.', 'FASTER. ANGRIER.'] },
        { bg: 'weld', who: 'ROOK', lines: ['I WAS SAVING THESE FOR A RAINY', 'DAY. MISSILES THAT FIND THEIR', 'OWN TARGETS. GO GET THEM.'] },
        { bg: 'upgrade', lines: ['+ HOMING MISSILES'] }
      ],
      outro: [
        { bg: 'crystals', who: 'NOVA', lines: ['THEY ARE NOT GOING FOR THE', 'DOMES THIS TIME. THEY ARE', 'HEADING FOR THE CRYSTAL MINES.'] }
      ],
      waves: [['..cccccc..', '.wwwwwwww.', 'vvssssssvv', 'dddddddddd', 'dddddddddd'],
              ['l.bccccb.l', 'lwwwwwwwwl', 'vvvvvvvvvv', 'ssddddddss', 'dddddddddd']]
    },
    {
      title: 'THE TRUTH', tier: 5, part: 2, diff: { name: 'HYPER', color: '#ff5d7c', intensity: 3.9 },
      loadout: { twin: 1, rapid: 2, engine: 2, spread: 1, pierce: 1, wingman: 1, homing: 1, orbit: 1 },
      intro: [
        { bg: 'crystals', who: 'ROOK', lines: ['NOVA... I CRACKED OPEN ONE OF', 'THE NEBULA CRYSTALS WE MINE.', 'SOMETHING INSIDE IT MOVED.'] },
        { bg: 'hatch', who: 'ROOK', lines: ['THEY ARE NOT CRYSTALS.', 'THEY ARE EGGS. SWARM EGGS.'] },
        { bg: 'hatch', who: 'NOVA', lines: ['WE HAVE BEEN DIGGING UP', 'THEIR CHILDREN FOR YEARS...', 'NO WONDER THEY ARE ANGRY.'] },
        { bg: 'radar2', who: 'HALE', lines: ['RIGHT OR WRONG, THEY WILL', 'TEAR THE COLONY APART.', 'KEEP THEM BACK, NOVA.'] },
        { bg: 'weld', who: 'ROOK', lines: ['TWO LITTLE ORBS THAT CIRCLE', 'YOUR SHIP AND EAT ENEMY SHOTS.', 'MY BEST WORK, HONESTLY.'] },
        { bg: 'upgrade', lines: ['+ ORBIT SHIELDS'] }
      ],
      outro: [
        { bg: 'cargo', who: 'NOVA', lines: ['HALE, LISTEN. WHAT IF', 'WE GIVE THE EGGS BACK?'] },
        { bg: 'radar2', who: 'HALE', lines: ['...LOAD THE CARGO SHIP.', 'IF THERE IS A WAY TO END', 'THIS WITHOUT A WAR, TRY IT.'] }
      ],
      waves: [['g..cccc..g', 'gbwwwwwwbg', 'vvlsssslvv', 'vvddddddvv', 'dddddddddd'],
              ['bbbccccbbb', 'llwwwwwwll', 'ssssssssss', 'vvvvvvvvvv', 'dddddddddd']]
    },
    {
      title: 'STORM FRONT', tier: 5, part: 2, diff: { name: 'OMEGA', color: '#d050ff', intensity: 4.2 },
      loadout: { twin: 1, rapid: 2, engine: 2, spread: 1, pierce: 1, wingman: 1, homing: 1, orbit: 1, chain: 1 },
      intro: [
        { bg: 'cargo', who: 'HALE', lines: ['THE CARGO SHIP IS FULL OF', 'EGGS. IT IS SLOW, AND THE', 'SWARM DOES NOT TRUST US.'] },
        { bg: 'storm', who: 'KAI', lines: ['A WHOLE STORM OF THEM IS', 'COMING. STAY WITH THE CARGO,', 'I WILL WATCH YOUR BACK.'] },
        { bg: 'weld', who: 'ROOK', lines: ['CHAIN LIGHTNING. EVERY KILL', 'JUMPS TO THE NEXT ALIEN.', 'PLEASE DO NOT LICK IT.'] },
        { bg: 'upgrade', lines: ['+ CHAIN LIGHTNING'] }
      ],
      outro: [
        { bg: 'storm', who: 'NOVA', lines: ['WE MADE IT THROUGH THE STORM.', 'THE NEST MUST BE CLOSE NOW.'] }
      ],
      waves: [['ggbccccbgg', 'llwwwwwwll', 'vvssssssvv', 'bbddddddbb', 'dddddddddd'],
              ['g.gccccg.g', 'gglwwwwlgg', 'bbbbbbbbbb', 'vvvvvvvvvv', 'ssssssssss']]
    },
    {
      title: 'KAI GOES DOWN', tier: 5, part: 2, diff: { name: 'APEX', color: '#ff3b3b', intensity: 4.5 },
      loadout: { twin: 1, rapid: 2, engine: 2, spread: 1, pierce: 1, wingman: 0, homing: 1, orbit: 1, chain: 1, overdrive: 1 },
      intro: [
        { bg: 'ambush', who: 'KAI', lines: ['AMBUSH! THEY ARE COMING OUT', 'OF THE DARK, RIGHT ON TOP', 'OF US!'] },
        { bg: 'kaidown', who: 'KAI', lines: ['I AM HIT... ENGINE IS GONE.', 'I AM EJECTING. NOVA, KEEP', 'THE CARGO MOVING!'] },
        { bg: 'kaidown', who: 'NOVA', lines: ['KAI!!'] },
        { bg: 'radar2', who: 'HALE', lines: ['HIS ESCAPE POD IS SAFE. WE', 'WILL PICK HIM UP. YOU ARE ON', 'YOUR OWN NOW, NOVA.'] },
        { bg: 'weld', who: 'ROOK', lines: ['OVERDRIVE. IT PUSHES YOUR GUNS', 'PAST SAFE LIMITS. JUST BRING', 'THE SHIP BACK IN ONE PIECE.'] },
        { bg: 'upgrade', lines: ['+ OVERDRIVE', '- WINGMAN KAI'] }
      ],
      outro: [
        { bg: 'gate', who: 'NOVA', lines: ['THERE IS A GATE AHEAD.', 'AND TWO SHAPES GUARD IT.', 'THEY LOOK LIKE... QUEENS.'] }
      ],
      waves: [['ggbccccbgg', 'lgwwwwwwgl', 'llssssssll', 'vvbbbbbbvv', 'dddddddddd'],
              ['gggccccggg', 'llwwwwwwll', 'bbvvvvvvbb', 'ssssssssss', 'dddddddddd']]
    },
    {
      title: 'THE QUEEN SISTERS', tier: 5, part: 2, diff: { name: 'BEYOND', color: '#ff7ad9', intensity: 4.8 }, boss: 1, bossKind: 'twins',
      loadout: { twin: 1, rapid: 2, engine: 2, spread: 1, pierce: 1, wingman: 0, homing: 1, orbit: 1, chain: 1, overdrive: 1, phoenix: 1 },
      intro: [
        { bg: 'gate', who: 'QUEENS', lines: ['OUR SISTER FELL TO YOU.', 'NOW YOU BRING OUR CHILDREN', 'AS BAIT? YOU WILL NOT PASS.'] },
        { bg: 'gate', who: 'NOVA', lines: ['I AM NOT HERE TO FIGHT.', 'I AM HERE TO BRING THEM HOME.'] },
        { bg: 'gate', who: 'QUEENS', lines: ['LIES. ALL YOUR KIND', 'HAS EVER DONE IS TAKE.'] },
        { bg: 'weld', who: 'ROOK', lines: ['I BUILT YOU A PHOENIX CORE.', 'IF YOU GO DOWN, IT SAVES YOU.', 'ONCE PER WAVE. USE IT WELL.'] },
        { bg: 'upgrade', lines: ['+ PHOENIX CORE'] }
      ],
      outro: [
        { bg: 'gatebreak', who: 'NOVA', lines: ['THE GATE IS OPEN.', 'SHE IS WAITING ON THE OTHER', 'SIDE. THE HIVE MOTHER.'] }
      ],
      waves: [['gggccccggg', 'glwwwwwwlg', 'bbssssssbb', 'vvvvvvvvvv', 'dddddddddd'],
              ['..........']]
    },
    {
      title: 'MOTHER', tier: 5, part: 2, diff: { name: 'FINAL', color: '#ffffff', intensity: 5.2 }, boss: 2, bossKind: 'mother', ending: true,
      loadout: { twin: 1, rapid: 2, engine: 2, spread: 1, pierce: 1, wingman: 1, homing: 1, orbit: 1, chain: 1, overdrive: 1, phoenix: 1, recharge: 1 },
      intro: [
        { bg: 'mother', lines: ['BEYOND THE GATE, THE NEBULA', 'OPENS INTO ONE GIANT NEST.'] },
        { bg: 'mother', who: 'MOTHER', lines: ['SO SMALL. SO LOUD.', 'YOU STOLE MY CHILDREN,', 'AND NOW YOU DARE COME HERE.'] },
        { bg: 'mother', who: 'NOVA', lines: ['I CAME TO GIVE THEM BACK.', 'BUT YOU WILL NOT LISTEN', 'WHILE YOU ARE FIGHTING.'] },
        { bg: 'militia', who: 'KAI', lines: ['THEN WE MAKE HER LISTEN!', 'THE WHOLE COLONY CAME.', 'EVERY SHIP WE HAVE, NOVA!'] },
        { bg: 'militia', who: 'HALE', lines: ['BREAK HER ARMOR, THEN WE', 'TALK. THIS ENDS TODAY.'] },
        { bg: 'upgrade', lines: ['+ KAI IS BACK', '+ AUTO SHIELD'] }
      ],
      // the final ending
      outro: [
        { bg: 'shellbreak', lines: ['THE MOTHER\'S ARMOR SHATTERS.', 'SHE STOPS. AND FOR THE FIRST', 'TIME, SHE LISTENS.'] },
        { bg: 'return', who: 'NOVA', lines: ['THESE ARE YOURS.', 'WE DID NOT KNOW.', 'WE ARE SORRY.'] },
        { bg: 'return', who: 'MOTHER', lines: ['...MY CHILDREN.', 'LITTLE SHIP, YOU FOUGHT LIKE A', 'STORM, BUT YOU CAME IN PEACE.'] },
        { bg: 'peace', who: 'MOTHER', lines: ['THE SWARM WILL LEAVE YOUR', 'SKY. TAKE NO MORE OF OURS,', 'AND YOU WILL NEVER SEE US AGAIN.'] },
        { bg: 'peace', who: 'HALE', lines: ['THE MINES ARE CLOSED. FOR GOOD.', 'WE WILL FIND ANOTHER WAY.'] },
        { bg: 'home', who: 'KAI', lines: ['RACE YOU HOME, NOVA.'] },
        { bg: 'home', who: 'NOVA', lines: ['YOU ARE ON.'] },
        { bg: 'credits', lines: [] }
      ],
      waves: [['gggccccggg', 'llwwwwwwll', 'bbvvvvvvbb', 'ssssssssss', 'dddddddddd'],
              ['g.gccccg.g', 'lglwwwwlgl', 'bbbssssbbb', 'vvvvvvvvvv', 'ssddddddss'],
              ['..........']]
    }

  ];

  // ---- characters
  Object.assign(PALETTE, { F: '#f2c49b', D: '#9a6440', H: '#3b2a20', G: '#c8ccd4', E: '#10131f', U: '#2b4fa8', M: '#b0505a', A: '#ffd86b', O: '#ff8a1e', V: '#6fe8ff' });
  const PORTRAITS = {
    NOVA: { color: '#6cff6c', art: [
      '...wwwwww...', '..wwwwwwww..', '.wwHHHHHHww.', '.wHHFFFFHHw.', '.wHFFFFFFHw.', '.wFEFFFFEFw.', '.wFFFFFFFFw.',
      '.wFFFMMFFFw.', '..wFFFFFFw..', '...FFFFFF...', '..UUUFFUUU..', '.UUUUUUUUUU.', 'UUUyUUUUyUUU', 'UUUUUUUUUUUU'] },
    HALE: { color: '#ffe14a', art: [
      '...GGGGGG...', '..GGGGGGGG..', '.GGFFFFFFGG.', '.GFFFFFFFFG.', '.FFEEFFEEFF.', '.FFFFFFFFFF.', '.FFFFFFFFFF.',
      '..FGGGGGGF..', '..FFMMMMFF..', '...FFFFFF...', '..UUyFFyUU..', '.UUUUUUUUUU.', 'UUyyUUUUyyUU', 'UUUUUUUUUUUU'] },
    ROOK: { color: '#ffa030', art: [
      '...OOOOOO...', '..OOOOOOOO..', '.OOOOOOOOOOO', '.DDDDDDDDD..', '.DVVDDDDVVD.', '.DVVDDDDVVD.', '.DDDDDDDDDD.',
      '.DDDDMMDDDD.', '..DDDDDDDD..', '...DDDDDD...', '..ssDDDDss..', '.ssssssssss.', 'ssOOssssOOss', 'ssssssssssss'] },
    KAI: { color: '#3aa0ff', art: [
      '...rrrrrr...', '..rrrrrrrr..', '.rrAAAAAArr.', '.rAAFFFFAAr.', '.rAFFFFFFAr.', '.rFEFFFFEFr.', '.rFFFFFFFFr.',
      '.rFFMMMMFFr.', '..rFFFFFFr..', '...FFFFFF...', '..sssFFsss..', '.ssssssssss.', 'sssbssssbsss', 'ssssssssssss'] },
    'VESTA-9': { color: '#8a94b0', art: null },
    QUEEN: { color: '#ff7ad9', art: null },
    QUEENS: { color: '#ff7ad9', art: null },
    MOTHER: { color: '#ffffff', art: null }
  };
  const PORTRAIT_IMG = {};
  for (const [k, v] of Object.entries(PORTRAITS)) if (v.art) PORTRAIT_IMG[k] = makeSprite(v.art, 5);

  const story = { ch: 0, wave: 0, pages: null, page: 0, t: 0, then: null, ending: false };
  const storyCleared = () => Number(localStorage.getItem(STORY_KEY)) || 0;
  const gridLayout = grid => {
    const out = [];
    grid.forEach((row, r) => { for (let c = 0; c < row.length; c++) if (ED_FROM_CODE[row[c]]) out.push({ type: ED_FROM_CODE[row[c]], row: r, col: c }); });
    return out;
  };
  const SM_BACK = { x: 24, y: 512, w: 400, h: 40 };
  const ST_BACK = { x: 6, y: 6, w: 70, h: 26 };
  const ST_SKIP = { x: W - 76, y: 6, w: 70, h: 26 };
  const smRect = i => ({ x: 24, y: 120 + i * 63, w: 400, h: 55 });
  const partRect = i => ({ x: 24 + i * 204, y: 46, w: 196, h: 26 });
  let storyPart = 0;
  const partOpen = i => i === 0 || storyCleared() >= 6;
  // Story easy modes: pick one in the story menu, it applies to every chapter.
  const STORY_EASY_KEY = 'nebulaSwarmStoryEasy';
  const STORY_EASY = [
    { name: 'NORMAL',       short: 'NORMAL',  color: '#8a94b0', mult: 1,    bullets: 1,    lives: 0, boss: 1 },
    { name: 'LOW EASY',     short: 'LOW',     color: '#6cff6c', mult: 0.8,  bullets: 0.9,  lives: 1, boss: 0.85 },
    { name: 'MEDIUM EASY',  short: 'MEDIUM',  color: '#3aa0ff', mult: 0.6,  bullets: 0.8,  lives: 2, boss: 0.7 },
    { name: 'HIGHKEY EASY', short: 'HIGHKEY', color: '#ff7ad9', mult: 0.4,  bullets: 0.65, lives: 3, boss: 0.5 }
  ];
  let storyEasy = Math.min(3, Math.max(0, Number(localStorage.getItem(STORY_EASY_KEY)) || 0));
  const easyRect = i => ({ x: 24 + i * 101, y: 80, w: 97, h: 30 });
  const storyEasyNow = () => state.custom && state.custom.story ? STORY_EASY[storyEasy] : STORY_EASY[0];
  function setStoryEasy(i) {
    storyEasy = (i + 4) % 4;
    localStorage.setItem(STORY_EASY_KEY, String(storyEasy));
    Sound.tone('square', 500 + storyEasy * 120, 500 + storyEasy * 120, 0.06, 0.05);
  }

  function openStoryMenu() {
    state.mode = 'storyMenu'; state.custom = null; boss = null;
    if (story.ch >= 6) storyPart = 1;
    if (!partOpen(storyPart)) storyPart = 0;
    setInvading(true);
  }
  function showStory(pages, then, ending = false) {
    Object.assign(story, { pages, page: 0, t: 0, then, ending });
    state.mode = 'storyText';
    setInvading(true);
    storyPageSound();
  }
  function startChapter(i) {
    story.ch = i;
    showStory(STORY[i].intro, () => playChapterWave(0, true));
  }
  function playChapterWave(w, fresh) {
    const C = STORY[story.ch];
    story.wave = w;
    const custom = { story: true, tier: C.tier, intensity: C.diff ? C.diff.intensity : undefined, diff: C.diff, bossKind: C.bossKind || 'queen',
      label: 'CHAPTER ' + (story.ch + 1), layout: gridLayout(C.waves[w]), boss: C.boss === w };
    if (fresh) {
      playCutscene('CHAPTER ' + (story.ch + 1), C.title, () => {
        startGame(custom);
        Object.assign(state.up, C.loadout);
        state.up.shield = 1;
        state.lives += STORY_EASY[storyEasy].lives;
      });
    } else {
      state.custom = custom;
      state.up.shield = Math.max(state.up.shield, 1);
      state.timer = 0; enemyBullets = []; bullets = [];
      spawnWave();
      Sound.start();
    }
  }
  function storyWaveCleared() {
    const C = STORY[story.ch];
    if (story.wave + 1 < C.waves.length) { playChapterWave(story.wave + 1, false); return; }
    localStorage.setItem(STORY_KEY, String(Math.max(storyCleared(), story.ch + 1)));
    Sound.extra();
    const end = !!C.ending || story.ch + 1 >= STORY.length;
    showStory(C.outro, () => { if (!end) startChapter(story.ch + 1); else { if (story.ch === 5) storyPart = 1; openStoryMenu(); } }, end);
  }
  const curPage = () => story.pages[story.page];
  const pageChars = () => curPage().lines.join('').length;
  const CREDITS_LEN = 900;
  const pageDone = () => curPage().bg === 'credits' ? story.t > 240 : story.t * 0.8 >= pageChars();
  function storyPageSound() {
    const bg = curPage().bg;
    if (bg === 'upgrade') Sound.extra();
    else if (bg === 'queenfall') Sound.boom();
    else if (bg === 'queen') Sound.tone('sawtooth', 90, 60, 0.9, 0.08);
    else if (bg === 'blackout') Sound.tone('sine', 300, 60, 1.2, 0.08);
    else if (bg === 'kaidown' || bg === 'shellbreak') Sound.boom();
    else if (bg === 'mother' || bg === 'gate') Sound.tone('sawtooth', 70, 45, 1.2, 0.09);
    else if (bg === 'ambush') Sound.tone('square', 900, 300, 0.3, 0.08);
  }
  function storyTap() {
    if (!pageDone()) { story.t = curPage().bg === 'credits' ? Math.max(story.t, 241) : pageChars() / 0.8 + 1; return; } // finish the page first
    if (++story.page >= story.pages.length) { story.then(); return; }
    story.t = 0;
    Sound.tone('square', 700, 900, 0.04, 0.04);
    storyPageSound();
  }
  function storySkip() {
    if (story.ending) { story.page = story.pages.length - 1; story.t = 0; return; } // the ending skips to the credits
    story.then();
  }
  function storyPointerDown(p) {
    if (state.mode === 'storyMenu') {
      if (inRect(p, SM_BACK)) { state.mode = 'title'; setInvading(false); return; }
      for (let i = 0; i < 4; i++) if (inRect(p, easyRect(i))) { setStoryEasy(i); return; }
      for (let i = 0; i < 2; i++) if (inRect(p, partRect(i))) { if (partOpen(i)) { storyPart = i; Sound.tone('square', 600, 800, 0.05, 0.05); } else Sound.tone('square', 200, 150, 0.1, 0.05); return; }
      for (let i = 0; i < 6; i++) { const ch = storyPart * 6 + i; if (inRect(p, smRect(i)) && ch <= storyCleared()) { startChapter(ch); return; } }
      return;
    }
    if (inRect(p, ST_BACK)) { openStoryMenu(); return; }
    if (inRect(p, ST_SKIP)) { storySkip(); return; }
    storyTap();
  }
  function storyKey(e) {
    const k = e.code;
    if (state.mode === 'storyMenu') {
      if (k === 'Escape' || k === 'Backspace') { state.mode = 'title'; setInvading(false); }
      else if (k >= 'Digit1' && k <= 'Digit6' && storyPart * 6 + Number(k.slice(5)) - 1 <= storyCleared()) startChapter(storyPart * 6 + Number(k.slice(5)) - 1);
      else if (k === 'Enter') startChapter(Math.min(storyCleared(), STORY.length - 1));
      else if ((k === 'ArrowUp' || k === 'ArrowDown' || k === 'Tab') && partOpen(1 - storyPart)) storyPart = 1 - storyPart;
      else if (k === 'ArrowLeft' || k === 'KeyA') setStoryEasy(storyEasy - 1);
      else if (k === 'ArrowRight' || k === 'KeyD') setStoryEasy(storyEasy + 1);
      else return;
    } else {
      if (k === 'Escape') openStoryMenu();
      else if (k === 'Enter' || k === 'Space') storyTap();
      else if (k === 'KeyS') storySkip();
      else return;
    }
    e.preventDefault();
  }

  function drawStoryMenu() {
    text('STORY MODE', W / 2, 26, '#ffe14a', 24);
    ['PART I: THE QUEEN', 'PART II: THE MOTHER'].forEach((name, i) => {
      const r = partRect(i), on = i === storyPart, open = partOpen(i);
      ctx.fillStyle = on ? '#2a1d4a' : '#0b1230'; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = on ? '#d050ff' : '#2b3a66'; ctx.lineWidth = on ? 3 : 2; ctx.strokeRect(r.x, r.y, r.w, r.h);
      text(open ? name : name + ' (LOCKED)', r.x + r.w / 2, r.y + r.h / 2 + 1, on ? '#fff' : open ? '#8a94b0' : '#3a4566', 11);
    });
    STORY_EASY.forEach((E, i) => {
      const r = easyRect(i), on = i === storyEasy;
      ctx.fillStyle = on ? '#1d2d6b' : '#0b1230'; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = on ? E.color : '#2b3a66'; ctx.lineWidth = on ? 3 : 2; ctx.strokeRect(r.x, r.y, r.w, r.h);
      text(i === 0 ? 'NORMAL' : E.short, r.x + r.w / 2, r.y + (i === 0 ? r.h / 2 : 11), on ? E.color : '#5a6380', 11);
      if (i) text('EASY', r.x + r.w / 2, r.y + 22, on ? '#fff' : '#3a4566', 9);
    });
    const done = storyCleared();
    STORY.slice(storyPart * 6, storyPart * 6 + 6).forEach((C, k) => {
      const i = storyPart * 6 + k;
      const r = smRect(k), open = i <= done, cleared = i < done;
      const dn = C.diff || TIERS[C.tier];
      if (open) text(dn.name, r.x + r.w - 14, r.y + 44, dn.color, 9, 'right');
      ctx.fillStyle = open ? (cleared ? '#0f2a17' : '#1d2d6b') : '#0b1230'; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = cleared ? '#6cff6c' : open ? '#ffe14a' : '#2b3a66'; ctx.lineWidth = open && !cleared ? 3 : 2; ctx.strokeRect(r.x, r.y, r.w, r.h);
      text('CHAPTER ' + (i + 1), r.x + 14, r.y + 17, open ? '#3aa0ff' : '#3a4566', 11, 'left');
      text(open ? C.title : '? ? ?', r.x + 14, r.y + 38, open ? '#fff' : '#3a4566', 16, 'left');
      text(cleared ? 'REPLAY ▶' : open ? 'PLAY ▶' : 'LOCKED', r.x + r.w - 14, r.y + 22, cleared ? '#6cff6c' : open ? '#ffe14a' : '#3a4566', 13, 'right');
    });
    ctx.fillStyle = '#0b1230'; ctx.fillRect(SM_BACK.x, SM_BACK.y, SM_BACK.w, SM_BACK.h);
    ctx.strokeStyle = '#2b3a66'; ctx.lineWidth = 2; ctx.strokeRect(SM_BACK.x, SM_BACK.y, SM_BACK.w, SM_BACK.h);
    text('◀ BACK', W / 2, SM_BACK.y + SM_BACK.h / 2 + 1, '#fff', 14);
    const E = STORY_EASY[storyEasy];
    const easyInfo = storyEasy === 0 ? 'FULL DIFFICULTY' : 'ALIENS ' + Math.round((1 - E.mult) * 100) + '% CALMER · SHOTS ' + Math.round((1 - E.bullets) * 100) + '% SLOWER · BOSS ' + Math.round((1 - E.boss) * 100) + '% WEAKER';
    text(easyInfo, W / 2, 498, storyEasy ? E.color : '#5a6380', 9);
    text(done >= STORY.length ? 'THE WHOLE STORY IS COMPLETE! PEACE AT LAST.' : done >= 6 && storyPart === 0 ? 'PART I COMPLETE! PART II IS OPEN.' : (MODES[state.gameMode].lives + E.lives) + ' SHIPS PER CHAPTER (' + MODES[state.gameMode].name + (storyEasy ? ' · ' + E.name : '') + ')', W / 2, 566, done >= STORY.length || (done >= 6 && storyPart === 0) ? '#6cff6c' : '#5a6380', 10);
  }

  // ---- cutscene scenes
  const SC_TOP = 40, SC_BOT = 412; // scene area between the movie bars and the dialogue box
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }; // stable pseudo-random
  function bigSprite(img, x, y, s) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, Math.round(x - img.width * s / 2), Math.round(y - img.height * s / 2), Math.round(img.width * s), Math.round(img.height * s));
  }
  function planet(lightsOn, sky) {
    if (sky) { const g = ctx.createLinearGradient(0, SC_TOP, 0, SC_BOT); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); ctx.fillStyle = g; ctx.fillRect(0, SC_TOP, W, SC_BOT - SC_TOP); }
    ctx.fillStyle = '#26304f'; ctx.beginPath(); ctx.arc(W / 2, 760, 460, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#323e66'; ctx.beginPath(); ctx.arc(W / 2, 770, 450, Math.PI * 1.1, Math.PI * 1.9); ctx.fill();
    const domes = [[90, 340, 46], [210, 322, 64], [340, 338, 50]];
    let n = 0;
    for (const [x, y, r] of domes) {
      ctx.fillStyle = 'rgba(150,190,255,0.18)'; ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#7f9bd6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.stroke();
      for (let row = 0; row < 3; row++) for (let c = -2; c <= 2; c++) {
        const wx = x + c * r * 0.3, wy = y - 10 - row * r * 0.22;
        if (Math.hypot(wx - x, wy - y) > r - 8) continue;
        const on = typeof lightsOn === 'number' ? rnd(n) < lightsOn : lightsOn;
        n++;
        ctx.fillStyle = on ? '#ffe14a' : '#1a2140'; ctx.fillRect(wx - 3, wy - 3, 6, 5);
      }
    }
  }
  function hangarBg(t) {
    ctx.fillStyle = '#0b1230'; ctx.fillRect(0, SC_TOP, W, SC_BOT - SC_TOP);
    ctx.fillStyle = '#16204a';
    for (let x = 0; x < W; x += 56) ctx.fillRect(x, SC_TOP, 6, SC_BOT - SC_TOP);
    ctx.fillRect(0, 330, W, 8);
    for (let i = 0; i < 8; i++) { ctx.fillStyle = Math.floor(t / 20 + i) % 3 === 0 ? '#ffe14a' : '#3a3410'; ctx.fillRect(20 + i * 56, 60, 10, 6); }
    ctx.fillStyle = '#2a3566'; ctx.fillRect(W / 2 - 70, 300, 140, 10);
  }
  function radarBg(t, blips) {
    const cx = W / 2, cy = 225, r = 150;
    ctx.fillStyle = '#04140a'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1c6b34'; ctx.lineWidth = 1;
    for (const k of [0.33, 0.66, 1]) { ctx.beginPath(); ctx.arc(cx, cy, r * k, 0, Math.PI * 2); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
    const a = t / 30;
    ctx.strokeStyle = '#6cff6c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.stroke();
    const n = Math.min(blips, Math.floor(t / 3));
    for (let i = 0; i < n; i++) {
      const ba = -Math.PI * 0.9 + rnd(i) * Math.PI * 0.8, br = r * (0.45 + rnd(i + 99) * 0.5);
      ctx.fillStyle = `rgba(255,59,59,${0.5 + 0.5 * Math.sin(t / 8 + i)})`;
      ctx.fillRect(cx + Math.cos(ba) * br - 2, cy + Math.sin(ba) * br - 2, 4, 4);
    }
    ctx.fillStyle = '#6cff6c'; ctx.fillRect(cx - 3, cy + r * 0.7, 6, 6);
    text('VESTA-9', cx, cy + r * 0.7 + 14, '#6cff6c', 9);
  }
  function nebulaBg(t, eye) {
    for (let i = 0; i < 14; i++) {
      const x = W / 2 + Math.cos(i * 2.4 + t / 300) * (60 + i * 10), y = 220 + Math.sin(i * 1.7 + t / 260) * (30 + i * 5);
      ctx.fillStyle = i % 2 ? 'rgba(208,80,255,0.10)' : 'rgba(255,122,217,0.08)';
      ctx.beginPath(); ctx.arc(x, y, 60 + rnd(i) * 70, 0, Math.PI * 2); ctx.fill();
    }
    if (eye) {
      const open = Math.min(1, t / 60) * (0.7 + 0.3 * Math.abs(Math.sin(t / 40)));
      ctx.fillStyle = '#ffd0f0'; ctx.beginPath(); ctx.ellipse(W / 2, 220, 90, 40 * open, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d050ff'; ctx.beginPath(); ctx.arc(W / 2 + Math.sin(t / 50) * 30, 220, 26 * open, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#10131f'; ctx.beginPath(); ctx.arc(W / 2 + Math.sin(t / 50) * 30, 220, 10 * open, 0, Math.PI * 2); ctx.fill();
    }
  }
  function formation(types, t, y0, scale, spread, motion) {
    types.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        const type = ED_FROM_CODE[row[c]]; if (!type) continue;
        const x = W / 2 + (c - (row.length - 1) / 2) * spread, y = y0 + r * spread * 0.8;
        const [dx, dy] = motion ? motion(x, y, r, c) : [0, 0];
        bigSprite(TYPES[type].frames[Math.floor(t / 15) % 2], x + dx, y + dy, scale);
      }
    });
  }
  const shipImg = () => PLAYER_IMG;
  function drawScene(bg, t) {
    switch (bg) {
      case 'colony': planet(true); break;
      case 'blackout': planet(Math.max(0, 1 - t / 80)); if (t > 80 && t < 90) { ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(0, SC_TOP, W, SC_BOT - SC_TOP); } break;
      case 'domes': planet(0.7); for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(120,120,140,0.25)'; ctx.beginPath(); ctx.arc(120 + i * 50, 280 - ((t * 0.5 + i * 30) % 120), 18 + ((t * 0.3 + i * 20) % 30), 0, Math.PI * 2); ctx.fill(); } break;
      case 'dawn': {
        const k = Math.min(1, t / 120);
        planet(k, [`rgb(${20 + k * 60},${20 + k * 40},${60 + k * 60})`, `rgb(${40 + k * 200},${30 + k * 120},${60 + k * 40})`]);
        break;
      }
      case 'radar': radarBg(t, 40); break;
      case 'swarm': formation(['..cccc..', '.wwwwww.', 'ssssssss', 'dddddddd'], t, 120 - 20 + Math.min(40, t / 4), 0.6 + Math.min(0.6, t / 300), 34 + Math.min(16, t / 20), (x, y, r, c) => [Math.sin(t / 30 + r) * 6, 0]); break;
      case 'hangar': hangarBg(t); bigSprite(shipImg(), W / 2 + Math.sin(t / 20) * 1, 270, 2); break;
      case 'weld': {
        hangarBg(t); bigSprite(shipImg(), W / 2, 270, 2);
        if (t % 3 === 0) for (let i = 0; i < 3; i++) particles.push({ x: W / 2 + 34, y: 262, vx: (Math.random() - 0.3) * 4, vy: -Math.random() * 3, life: 25, color: Math.random() < 0.5 ? '#ffe14a' : '#fff' });
        ctx.fillStyle = Math.floor(t / 3) % 2 ? '#fff' : '#6fe8ff'; ctx.beginPath(); ctx.arc(W / 2 + 34, 262, 5, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'upgrade': {
        hangarBg(t);
        ctx.fillStyle = `rgba(108,255,108,${0.15 + 0.1 * Math.sin(t / 10)})`; ctx.beginPath(); ctx.arc(W / 2, 230, 90, 0, Math.PI * 2); ctx.fill();
        bigSprite(shipImg(), W / 2, 230, 2.5 + Math.sin(t / 20) * 0.1);
        break;
      }
      case 'weaver': formation(['vvvvvvvv', 'vvvvvvvv'], t, 170, 1.4, 46, (x, y, r, c) => [Math.sin(t / 12 + c + r * 2) * 26, 0]); break;
      case 'bombers': {
        formation(['bbbbbb'], t, 120, 1.5, 60, () => [0, 0]);
        for (let i = 0; i < 6; i++) { const y = 150 + ((t * 1.5 + i * 47) % 220); ctx.fillStyle = '#ffa030'; ctx.beginPath(); ctx.arc(W / 2 + (i - 2.5) * 60, y, 7, 0, Math.PI * 2); ctx.fill(); }
        break;
      }
      case 'lancer': {
        formation(['llllll'], t, 130, 1.5, 60, () => [0, 0]);
        for (let i = 0; i < 6; i++) { const y = 150 + ((t * 5 + i * 70) % 260); ctx.fillStyle = '#3aa0ff'; ctx.fillRect(W / 2 + (i - 2.5) * 60 - 2, y, 4, 16); }
        break;
      }
      case 'wall': formation(['gggggg', 'gggggg', 'gggggg'], t, 140, 1.4, 58, () => [0, Math.sin(t / 25) * 3]); break;
      case 'wallbreak': formation(['gggggg', 'gggggg', 'gggggg'], t, 140, 1.4, 58, (x, y) => [(x - W / 2) * Math.min(3, t / 40), (y - 190) * Math.min(2, t / 60)]); bigSprite(shipImg(), W / 2, 380 - Math.min(200, t * 1.5), 1.5); break;
      case 'scatter': {
        if (story.ending) nebulaBg(t, false);
        formation(['.cccccc.', 'wwwwwwww', 'ssssssss', 'dddddddd'], t, 140, 1, 40, (x, y) => { const k = Math.max(0, t - 20) / 30; return [(x - W / 2) * k * k, (y - 190) * k * k]; });
        if (story.ending) bigSprite(shipImg(), W / 2 - 30, 360, 1.3), bigSprite(shipImg(), W / 2 + 30, 370, 1.1);
        break;
      }
      case 'signal': {
        for (let i = 0; i < 5; i++) { const r = ((t * 1.2 + i * 40) % 200); ctx.strokeStyle = `rgba(255,122,217,${1 - r / 200})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(W / 2, 230, r, 0, Math.PI * 2); ctx.stroke(); }
        bigSprite(TYPES.bomber.frames[0], W / 2, 230, 1.5);
        text('▸ ' + 'ATTACK · DOMES · NOW'.slice(0, Math.floor(t / 4)), W / 2, 340, '#ff7ad9', 12);
        break;
      }
      case 'static': {
        planet(0.3);
        for (let i = 0; i < 300; i++) { ctx.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.4)'; ctx.fillRect(Math.random() * W, SC_TOP + Math.random() * (SC_BOT - SC_TOP), 3, 2); }
        break;
      }
      case 'nebula': nebulaBg(t, true); bigSprite(shipImg(), W / 2, 380, 1.2); break;
      case 'kai': {
        for (let i = 0; i < 30; i++) { const y = SC_TOP + ((t * 6 + i * 53) % (SC_BOT - SC_TOP)); ctx.fillStyle = '#9ad0ff'; ctx.fillRect((i * 97) % W, y, 1, 10); }
        bigSprite(shipImg(), W / 2 - 50, 250 + Math.sin(t / 25) * 6, 2);
        bigSprite(shipImg(), W / 2 + 50 + Math.max(0, 200 - t * 3), 262 + Math.sin(t / 25 + 1) * 6, 1.6);
        break;
      }
      case 'queen': {
        nebulaBg(t, false);
        const y = Math.min(200, 60 + t * 1.5);
        ctx.fillStyle = `rgba(255,122,217,${0.15 + 0.1 * Math.sin(t / 8)})`; ctx.beginPath(); ctx.arc(W / 2, y, 140, 0, Math.PI * 2); ctx.fill();
        bigSprite(BOSS_IMG[Math.floor(t / 20) % 2], W / 2, y, 2.2);
        break;
      }
      case 'queenfall': {
        nebulaBg(t, false);
        const sh = t < 120 ? (Math.random() - 0.5) * 10 : 0;
        if (t < 120) bigSprite(BOSS_IMG[Math.floor(t / 6) % 2], W / 2 + sh, 200 + t * 0.4, 2.2 - t / 200);
        if (t % 8 === 0 && t < 120) { explode(W / 2 + (Math.random() - 0.5) * 160, 200 + (Math.random() - 0.5) * 80, ['#ff7ad9', '#ffe14a', '#fff'][t % 3], 20, 4); Sound.noise(0.2, 0.15, 900); }
        if (t === 120) { explode(W / 2, 250, '#fff', 80, 7); explode(W / 2, 250, '#ff7ad9', 60, 5); Sound.boom(); }
        if (t > 115 && t < 140) { ctx.fillStyle = `rgba(255,255,255,${1 - Math.abs(t - 120) / 20})`; ctx.fillRect(0, SC_TOP, W, SC_BOT - SC_TOP); }
        break;
      }
      case 'landing': {
        planet(true, ['#46508a', '#ffb070']);
        const k = Math.min(1, t / 160);
        bigSprite(shipImg(), W / 2 - 10 + k * 10, 80 + k * 210, 2 - k * 1.4);
        if (k < 1) { ctx.fillStyle = 'rgba(255,160,48,0.6)'; ctx.fillRect(W / 2 - 2 + k * 10 - 10, 100 + k * 210, 4, 10 * (1 - k)); }
        break;
      }
      // ---- Part II scenes
      case 'echo': {
        planet(true);
        for (let i = 0; i < 4; i++) { const r = ((t * 1.6 + i * 70) % 280); ctx.strokeStyle = `rgba(255,122,217,${1 - r / 280})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(W / 2, 60, r, 0, Math.PI); ctx.stroke(); }
        break;
      }
      case 'radar2': radarBg(t, 90); break;
      case 'crystals': case 'hatch': {
        ctx.fillStyle = '#120c1c'; ctx.fillRect(0, SC_TOP, W, SC_BOT - SC_TOP);
        ctx.fillStyle = '#2a1f3a'; ctx.beginPath(); ctx.moveTo(0, 360); for (let x = 0; x <= W; x += 32) ctx.lineTo(x, 340 + rnd(x) * 30); ctx.lineTo(W, SC_BOT); ctx.lineTo(0, SC_BOT); ctx.fill();
        const crystal = (x, y, s, glow) => {
          ctx.fillStyle = `rgba(46,230,214,${0.15 + glow * 0.2})`; ctx.beginPath(); ctx.arc(x, y, s * 1.6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#2ee6d6'; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.55, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.55, y); ctx.fill();
          ctx.fillStyle = '#c8fff9'; ctx.fillRect(x - 2, y - s * 0.5, 3, s * 0.5);
        };
        if (bg === 'crystals') {
          for (let i = 0; i < 9; i++) crystal(30 + i * 48, 300 + rnd(i + 5) * 50, 14 + rnd(i) * 14, 0.5 + 0.5 * Math.sin(t / 15 + i));
        } else {
          const crack = Math.min(1, t / 90);
          crystal(W / 2, 230, 70, 0.5 + 0.5 * Math.sin(t / 8));
          ctx.strokeStyle = '#10131f'; ctx.lineWidth = 3; ctx.beginPath();
          ctx.moveTo(W / 2, 170); ctx.lineTo(W / 2 - 14 * crack, 200); ctx.lineTo(W / 2 + 10 * crack, 230); ctx.lineTo(W / 2 - 8 * crack, 260 * crack + 230 * (1 - crack)); ctx.stroke();
          if (t > 90) bigSprite(TYPES.drone.frames[Math.floor(t / 15) % 2], W / 2, 230 - Math.min(30, (t - 90) * 0.5), 0.8 + Math.min(0.6, (t - 90) / 100));
        }
        break;
      }
      case 'cargo': {
        for (let i = 0; i < 30; i++) { const x = W - ((t * 3 + i * 61) % W); ctx.fillStyle = '#9ad0ff'; ctx.fillRect(x, SC_TOP + (i * 37) % (SC_BOT - SC_TOP), 8, 1); }
        const cx = W / 2 + Math.sin(t / 60) * 10;
        ctx.fillStyle = '#4a5578'; ctx.fillRect(cx - 120, 190, 240, 70); ctx.fillStyle = '#323e66'; ctx.fillRect(cx - 140, 205, 20, 40); ctx.fillRect(cx + 120, 210, 30, 30);
        for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(46,230,214,${0.5 + 0.5 * Math.sin(t / 10 + i)})`; ctx.fillRect(cx - 100 + i * 36, 210, 22, 30); }
        ctx.fillStyle = '#ffa030'; ctx.fillRect(cx - 150, 215, 10, 20);
        bigSprite(shipImg(), cx - 60, 300 + Math.sin(t / 20) * 4, 1.2);
        if (story.ch < 9) bigSprite(shipImg(), cx + 60, 310 + Math.sin(t / 20 + 1) * 4, 1);
        break;
      }
      case 'storm': {
        for (let i = 0; i < 60; i++) { const y = SC_TOP + ((t * 8 + i * 41) % (SC_BOT - SC_TOP)); const x = (i * 83 + t * 3) % W; ctx.strokeStyle = 'rgba(208,80,255,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 16); ctx.stroke(); }
        if (t % 90 < 4) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, SC_TOP, W, SC_BOT - SC_TOP); }
        formation(['ssssssss', 'vvvvvvvv'], t, 110, 0.8, 40, (x, y, r, c) => [Math.sin(t / 10 + c) * 10, Math.sin(t / 14 + r + c) * 8]);
        bigSprite(shipImg(), W / 2 - 40, 330, 1.3); bigSprite(shipImg(), W / 2 + 40, 340, 1.1);
        break;
      }
      case 'ambush': {
        formation(['ssssss', 'cccccc'], t, 150, 1.2, 56, (x, y, r, c) => { const k = Math.max(0, 1 - t / 60); return [(c < 3 ? -1 : 1) * 260 * k, -80 * k]; });
        bigSprite(shipImg(), W / 2 - 40, 340, 1.3); bigSprite(shipImg(), W / 2 + 40, 340, 1.1);
        if (t > 55 && t < 62) { ctx.fillStyle = 'rgba(255,59,59,0.3)'; ctx.fillRect(0, SC_TOP, W, SC_BOT - SC_TOP); }
        break;
      }
      case 'kaidown': {
        bigSprite(shipImg(), W / 2 - 80, 300, 1.4);
        const k = Math.min(1, t / 100);
        ctx.save(); ctx.translate(W / 2 + 60 + k * 60, 200 + k * 160); ctx.rotate(k * 2.5); ctx.drawImage(shipImg(), -shipImg().width * 0.6, -shipImg().height * 0.6, shipImg().width * 1.2, shipImg().height * 1.2); ctx.restore();
        if (t % 3 === 0 && t < 110) particles.push({ x: W / 2 + 60 + k * 60, y: 200 + k * 160, vx: (Math.random() - 0.5), vy: -1 - Math.random(), life: 40, color: Math.random() < 0.5 ? '#8a94b0' : '#ffa030' });
        if (t === 20) explode(W / 2 + 60, 200, '#ffa030', 30, 4);
        if (t > 40) { const py = 190 - (t - 40) * 0.6; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(W / 2 + 70, py, 6, 0, Math.PI * 2); ctx.fill(); if (Math.floor(t / 10) % 2) { ctx.fillStyle = '#ff3b3b'; ctx.fillRect(W / 2 + 68, py - 2, 4, 4); } }
        break;
      }
      case 'gate': case 'gatebreak': {
        nebulaBg(t, false);
        const open = bg === 'gatebreak' ? Math.min(1, t / 80) : 0;
        ctx.fillStyle = `rgba(255,240,255,${0.15 + open * 0.6})`; ctx.beginPath(); ctx.ellipse(W / 2, 220, 120 * (0.3 + open * 0.7), 150 * (0.3 + open * 0.7), 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(W / 2, 220, 130, 160, 0, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + t / 80; ctx.fillStyle = i % 2 ? '#ff7ad9' : '#2ee6d6'; ctx.fillRect(W / 2 + Math.cos(a) * 130 - 4, 220 + Math.sin(a) * 160 - 4, 8, 8); }
        if (bg === 'gate') { bigSprite(BOSS_IMG[Math.floor(t / 20) % 2], W / 2 - 150, 200 + Math.sin(t / 30) * 8, 1.1); bigSprite(BOSS_IMG[Math.floor(t / 20 + 1) % 2], W / 2 + 150, 200 - Math.sin(t / 30) * 8, 1.1); }
        else bigSprite(shipImg(), W / 2, 380 - Math.min(150, t * 1.2), 1.3 - Math.min(0.8, t / 150));
        break;
      }
      case 'mother': {
        nebulaBg(t, false);
        const y = Math.min(190, 40 + t * 1.2);
        ctx.fillStyle = `rgba(255,122,217,${0.18 + 0.1 * Math.sin(t / 8)})`; ctx.beginPath(); ctx.arc(W / 2, y, 190, 0, Math.PI * 2); ctx.fill();
        bigSprite(MOTHER_IMG[Math.floor(t / 20) % 2], W / 2, y, 1.6);
        break;
      }
      case 'militia': {
        for (let i = 0; i < 30; i++) { const y = SC_TOP + ((t * 6 + i * 53) % (SC_BOT - SC_TOP)); ctx.fillStyle = '#9ad0ff'; ctx.fillRect((i * 97) % W, y, 1, 10); }
        bigSprite(MOTHER_IMG[0], W / 2, 70, 0.6);
        for (let i = 0; i < 15; i++) { const row = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2), col = i - row * (row + 1) / 2; const x = W / 2 + (col - row / 2) * 46, y = 200 + row * 40 + Math.max(0, 160 - t * 2) + Math.sin(t / 20 + i) * 3; bigSprite(shipImg(), x, y, i === 0 ? 1.4 : 0.9); }
        break;
      }
      case 'shellbreak': {
        nebulaBg(t, false);
        const sh = t < 100 ? (Math.random() - 0.5) * 8 : 0;
        bigSprite(MOTHER_IMG[0], W / 2 + sh, 200, 1.6);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
        for (let i = 0; i < Math.min(8, Math.floor(t / 10)); i++) { ctx.beginPath(); ctx.moveTo(W / 2 + (rnd(i) - 0.5) * 140, 160 + rnd(i + 9) * 40); ctx.lineTo(W / 2 + (rnd(i + 3) - 0.5) * 160, 200 + rnd(i + 4) * 50); ctx.stroke(); }
        if (t === 100) { explode(W / 2, 200, '#c8ccd4', 80, 7); explode(W / 2, 200, '#ff7ad9', 50, 5); }
        if (t > 95 && t < 125) { ctx.fillStyle = `rgba(255,255,255,${1 - Math.abs(t - 100) / 25})`; ctx.fillRect(0, SC_TOP, W, SC_BOT - SC_TOP); }
        break;
      }
      case 'return': {
        nebulaBg(t, false);
        ctx.globalAlpha = 0.85; bigSprite(MOTHER_IMG[Math.floor(t / 30) % 2], W / 2, 110, 1.2); ctx.globalAlpha = 1;
        for (let i = 0; i < 14; i++) {
          const k = ((t * 0.8 + i * 25) % 260) / 260;
          const x = W / 2 + Math.sin(i * 2.1 + t / 30) * (120 * (1 - k)), y = 360 - k * 230;
          ctx.fillStyle = `rgba(46,230,214,${0.3 + 0.7 * (1 - k)})`; ctx.beginPath(); ctx.arc(x, y, 7 + 3 * Math.sin(t / 6 + i), 0, Math.PI * 2); ctx.fill();
        }
        bigSprite(shipImg(), W / 2, 380, 1.2);
        break;
      }
      case 'peace': {
        const k = Math.min(1, t / 200);
        const g = ctx.createLinearGradient(0, SC_TOP, 0, SC_BOT); g.addColorStop(0, `rgba(40,30,90,${1 - k * 0.5})`); g.addColorStop(1, `rgba(255,150,120,${0.2 + k * 0.4})`); ctx.fillStyle = g; ctx.fillRect(0, SC_TOP, W, SC_BOT - SC_TOP);
        formation(['.cccccc.', 'wwwwwwww', 'ssssssss', 'dddddddd'], t, 220, 1 - k * 0.7, 40 * (1 - k * 0.6), (x, y) => [0, -t * 0.6]);
        bigSprite(MOTHER_IMG[Math.floor(t / 30) % 2], W / 2, 140 - t * 0.5, 1.2 - k * 0.8);
        break;
      }
      case 'home': {
        planet(true, ['#46508a', '#ffb070']);
        const k = Math.min(1, t / 160);
        bigSprite(shipImg(), W / 2 - 40 + k * 20, 80 + k * 200, 1.8 - k * 1.2);
        bigSprite(shipImg(), W / 2 + 40 - k * 10, 70 + k * 205, 1.6 - k * 1.1);
        break;
      }
      case 'credits': {
        nebulaBg(t, false);
        const lines = story.ch >= 6 ? ['NEBULA SWARM', '', 'PART II: THE HIVE MOTHER', '', '', 'NOVA', 'INTERCEPTOR PILOT', '', 'KAI', 'VESTA-9 DEFENSE', '', 'COMMANDER HALE', 'COLONY COMMAND', '', 'ROOK', 'CHIEF ENGINEER', '', 'THE HIVE MOTHER', 'AT PEACE', '', 'THE QUEEN SISTERS', 'GUARDIANS OF THE GATE', '', '', 'MUSIC', 'DASH DESTROYER (8-BIT) BY MDK', '', '', 'THE SWARM NEVER RETURNED.', 'THE MINES STAYED CLOSED.', '', 'THANK YOU FOR PLAYING'] : ['NEBULA SWARM', '', 'THE STORY OF VESTA-9', '', '', 'NOVA', 'INTERCEPTOR PILOT', '', 'KAI', 'VESTA-9 DEFENSE', '', 'COMMANDER HALE', 'COLONY COMMAND', '', 'ROOK', 'CHIEF ENGINEER', '', 'THE HIVE QUEEN', 'DEFEATED', '', '', 'MUSIC', 'DASH DESTROYER (8-BIT) BY MDK', '', '', 'THANK YOU FOR PLAYING'];
        const y0 = SC_BOT + 20 - t * 0.9;
        lines.forEach((l, i) => { const y = y0 + i * 24; if (y > SC_TOP - 10 && y < 560) text(l, W / 2, y, i === 0 ? '#ffe14a' : /^[A-Z ]+$/.test(l) && lines[i + 1] && lines[i + 1] !== '' && i > 2 ? '#3aa0ff' : '#fff', i === 0 ? 26 : 14); });
        const endY = y0 + lines.length * 24 + 80;
        const fy = Math.max(250, endY);
        text('THE END', W / 2, fy, '#ffe14a', 34);
        if (fy === 250 && story.ch < 6 && Math.floor(t / 40) % 2 === 0) text('...?', W / 2 + 90, fy + 4, '#ff7ad9', 14);
        if (fy === 250 && story.ch < 6) text('PART II UNLOCKED', W / 2, fy + 44, '#d050ff', 13);
        break;
      }
    }
  }

  function drawStoryText() {
    const C = STORY[story.ch];
    const P = curPage(), t = story.t;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, SC_TOP, W, H - SC_TOP * 2); ctx.clip();
    drawScene(P.bg, t);
    ctx.restore();
    for (const p of particles) { ctx.globalAlpha = Math.min(1, p.life / 20); ctx.fillStyle = p.color; ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); }
    ctx.globalAlpha = 1;
    // movie bars
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, SC_TOP); ctx.fillRect(0, H - SC_TOP, W, SC_TOP);
    text(story.ending ? 'ENDING' : 'CHAPTER ' + (story.ch + 1) + ' · ' + C.title, W / 2, 19, '#5a6380', 11);
    // chapter title card on the first page
    if (story.page === 0 && !story.ending && story.pages === C.intro && t < 110) {
      const a = Math.min(1, t / 15, (110 - t) / 20);
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 150, W, 110);
      text('CHAPTER ' + (story.ch + 1), W / 2, 180, '#3aa0ff', 18);
      text(C.title, W / 2, 222, '#ffe14a', 30);
      ctx.globalAlpha = 1;
    }
    let left = Math.floor(t * 0.8);
    if (P.bg === 'upgrade') {
      P.lines.forEach((line, i) => { text(line.slice(0, Math.max(0, left)), W / 2, 340 + i * 30, line.startsWith('-') ? '#ff3b3b' : '#6cff6c', 22); left -= line.length; });
      text('NEW UPGRADE', W / 2, 110, '#fff', 14);
    } else if (P.bg !== 'credits') {
      // dialogue box
      const bx = 10, by = 420, bw = W - 20, bh = 104;
      ctx.fillStyle = 'rgba(8,12,32,0.92)'; ctx.fillRect(bx, by, bw, bh);
      const who = P.who && PORTRAITS[P.who];
      ctx.strokeStyle = who ? who.color : '#2b3a66'; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, bh);
      let tx = W / 2, align = 'center';
      if (who) {
        const img = PORTRAIT_IMG[P.who];
        ctx.fillStyle = '#000'; ctx.fillRect(bx + 10, by + 12, 64, 76);
        if (img) {
          const talking = left < pageChars() && Math.floor(t / 5) % 2 === 0;
          ctx.drawImage(img, bx + 12, by + 16);
          if (talking) { ctx.fillStyle = '#5a1a20'; ctx.fillRect(bx + 12 + 25, by + 16 + 37, 10, 4); }
        } else if (P.who === 'QUEEN' || P.who === 'QUEENS') {
          bigSprite(BOSS_IMG[Math.floor(t / 10) % 2], bx + 42, by + 50, 0.62);
        } else if (P.who === 'MOTHER') {
          bigSprite(MOTHER_IMG[Math.floor(t / 10) % 2], bx + 42, by + 50, 0.5);
        } else {
          for (let i = 0; i < 60; i++) { ctx.fillStyle = Math.random() < 0.5 ? '#8a94b0' : '#20263a'; ctx.fillRect(bx + 12 + Math.random() * 60, by + 14 + Math.random() * 72, 3, 2); }
        }
        text(P.who, bx + 84, by + 16, who.color, 13, 'left');
        tx = bx + 84; align = 'left';
      }
      P.lines.forEach((line, i) => {
        const shown = line.slice(0, Math.max(0, left));
        left -= line.length;
        text(shown, tx, by + (who ? 40 : 30) + i * 21, who ? '#fff' : '#c8d0e0', 13, align);
      });
    }
    if (pageDone() && Math.floor(state.frame / 30) % 2 === 0) {
      const last = story.page === story.pages.length - 1;
      const what = last ? (story.ending ? ' TO FINISH' : story.pages === C.intro ? ' TO LAUNCH' : ' TO CONTINUE') : '';
      text((isTouch ? 'TAP' : 'ENTER') + what + ' ▶', W - 16, H - 20, '#6cff6c', 12, 'right');
    }
    text((story.page + 1) + ' / ' + story.pages.length, 16, H - 20, '#5a6380', 10, 'left');
    ctx.fillStyle = '#0b1230'; ctx.fillRect(ST_BACK.x, ST_BACK.y, ST_BACK.w, ST_BACK.h);
    ctx.strokeStyle = '#2b3a66'; ctx.lineWidth = 2; ctx.strokeRect(ST_BACK.x, ST_BACK.y, ST_BACK.w, ST_BACK.h);
    text('◀ MENU', ST_BACK.x + ST_BACK.w / 2, ST_BACK.y + ST_BACK.h / 2 + 1, '#fff', 11);
    if (P.bg !== 'credits') {
      ctx.fillStyle = '#0b1230'; ctx.fillRect(ST_SKIP.x, ST_SKIP.y, ST_SKIP.w, ST_SKIP.h);
      ctx.strokeStyle = '#2b3a66'; ctx.strokeRect(ST_SKIP.x, ST_SKIP.y, ST_SKIP.w, ST_SKIP.h);
      text('SKIP ▶▶', ST_SKIP.x + ST_SKIP.w / 2, ST_SKIP.y + ST_SKIP.h / 2 + 1, '#fff', 11);
    }
  }

  // ---- bosses: the Hive Queen (chapter 6), the Queen Sisters (chapter 11) and the
  // Hive Mother (chapter 12, three phases)
  const BOSS_HP = 120;
  const BOSS_KINDS = {
    queen:  { name: 'HIVE QUEEN',    hp: 120, color: '#ff7ad9', score: 5000 },
    twins:  { name: 'QUEEN SISTERS', hp: 340, color: '#ff7ad9', score: 8000 },
    mother: { name: 'HIVE MOTHER',   hp: 520, color: '#ffffff', score: 20000 }
  };
  let boss = null;
  function spawnBoss() {
    const kind = (state.custom && state.custom.bossKind) || 'queen';
    const hp = Math.round(BOSS_KINDS[kind].hp * storyEasyNow().boss);
    boss = { kind, x: W / 2, y: kind === 'mother' ? -90 : -60, hp, max: hp, t: 0, flash: 0, phase: 1, spin: 0, laser: null,
      parts: kind === 'twins' ? [{ x: W / 2 - 100, y: -60 }, { x: W / 2 + 100, y: -60 }] : null };
  }
  const bossParts = () => !boss ? [] : boss.kind === 'twins' ? boss.parts : [boss];
  const bossHitbox = () => boss && boss.kind === 'mother' ? [58, 32] : [44, 26];
  function bossDrones(d, x, y, type = 'drone', n = 2) {
    for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1;
      enemies.push({ type, row: 0, col: 0, state: 'diving', phase: 'attack', child: true,
        angle: Math.PI / 2 + s * 0.5, x: x + s * 30, y: y + 20, speed: d.speed * 1.2, hp: hpFor(type, Math.floor(effTier())), flash: 0,
        leader: null, turned: 0, dir: s, ox: 0, oy: 0, fired: 0 }); }
  }
  function aimedFan(x, y, n, spread, speed) {
    const a = Math.atan2(player.y - y, player.x - x);
    for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * spread; enemyBullets.push({ x, y, vx: Math.cos(a + o) * speed, vy: Math.sin(a + o) * speed }); }
  }
  function updateBoss(d) {
    if (!boss) return;
    const b = boss;
    b.t++;
    if (b.flash > 0) b.flash--;
    const slow = storyEasyNow().bullets;
    if (b.kind === 'twins') {
      const rising = b.parts[0].y < 130;
      const sw = Math.sin(b.t / 55) * 45;
      b.parts[0].x = W / 2 - 95 - sw; b.parts[1].x = W / 2 + 95 + sw;
      for (const p of b.parts) p.y = rising ? p.y + 1.2 : 130 + Math.sin(b.t / 40 + (p === b.parts[0] ? 0 : Math.PI)) * 14;
      if (rising || !player.alive) return;
      const angry = b.hp < b.max / 2;
      if (b.t % (angry ? 34 : 46) === 0) { const p = b.parts[Math.floor(b.t / 46) % 2]; aimedFan(p.x, p.y + 24, angry ? 5 : 3, 0.2, 4 * slow); }
      if (b.t % 280 === 0) for (const p of b.parts) bossDrones(d, p.x, p.y, 'drone', 1);
      if (angry && b.t % 170 === 85) for (const p of b.parts) for (let k = 0; k < 6; k++) { const a = Math.PI * (0.2 + k * 0.6 / 5); enemyBullets.push({ x: p.x, y: p.y + 20, vx: Math.cos(a) * 3 * slow, vy: Math.sin(a) * 3 * slow }); }
      return;
    }
    if (b.kind === 'mother') {
      if (b.y < 125) { b.y += 1; return; }
      const f = b.hp / b.max;
      const phase = f > 0.66 ? 1 : f > 0.33 ? 2 : 3;
      if (phase !== b.phase) {
        b.phase = phase; enemyBullets = []; b.laser = null;
        popups.push({ x: W / 2, y: 220, text: phase === 2 ? 'PHASE 2: THE BROOD' : 'FINAL PHASE: FURY', life: 120 });
        explode(b.x, b.y, '#ff7ad9', 50, 5); Sound.boom();
      }
      b.x = W / 2 + Math.sin(b.t / (phase === 3 ? 50 : 80)) * (phase === 3 ? 130 : 100);
      if (b.laser) {
        b.laser.t++;
        if (b.laser.t === 55) Sound.tone('sawtooth', 200, 80, 0.6, 0.1);
        if (b.laser.t > 55 && b.laser.t < 90 && player.alive && player.invuln === 0 && b.laser.xs.some(x => Math.abs(player.x - x) < 15)) hitPlayer();
        if (b.laser.t >= 90) b.laser = null;
      }
      if (!player.alive) return;
      // rotating bullet spiral: one arm, then two, then three
      const every = phase === 3 ? 7 : 6;
      if (b.t % every === 0) {
        b.spin += phase === 1 ? 0.27 : 0.21;
        for (let arm = 0; arm < phase; arm++) { const a = b.spin + arm * Math.PI * 2 / phase; if (Math.sin(a) < -0.2) continue; enemyBullets.push({ x: b.x, y: b.y + 26, vx: Math.cos(a) * 2.7 * slow, vy: Math.abs(Math.sin(a)) * 2.7 * slow + 0.4 }); }
      }
      if (phase >= 2 && b.t % 110 === 0) aimedFan(b.x, b.y + 30, 5, 0.17, 4.2 * slow);
      if (phase === 1 && b.t % 240 === 0) bossDrones(d, b.x, b.y, 'drone', 2);
      if (phase === 2 && b.t % 300 === 0) bossDrones(d, b.x, b.y, 'striker', 3);
      if (phase === 3) {
        // giant lasers: warning lines first, then the beam
        if (!b.laser && b.t % 160 === 0) b.laser = { xs: [player.x, clamp(player.x + (Math.random() < 0.5 ? -1 : 1) * rand(90, 160), 30, W - 30)], t: 0 };
        if (b.t % 400 === 200) bossDrones(d, b.x, b.y, 'striker', 2);
      }
      return;
    }
    // the Hive Queen
    if (b.y < 130) { b.y += 1.2; return; }
    const angry = b.hp < b.max / 2;
    b.x = W / 2 + Math.sin(b.t / (angry ? 45 : 70)) * 140;
    if (!player.alive) return;
    if (b.t % (angry ? 48 : 70) === 0) aimedFan(b.x, b.y + 30, 5, 0.18, 4.2 * slow); // aimed 5-shot fan
    if (b.t % 260 === 0) bossDrones(d, b.x, b.y); // launches drones
    if (angry && b.t % 150 === 75) { // downward burst
      for (let k = 0; k < 7; k++) { const a = Math.PI * (0.15 + k * 0.7 / 6); enemyBullets.push({ x: b.x, y: b.y + 20, vx: Math.cos(a) * 3.2 * slow, vy: Math.sin(a) * 3.2 * slow }); }
    }
  }
  function killBoss() {
    const K = BOSS_KINDS[boss.kind];
    for (const p of bossParts()) for (let k = 0; k < (boss.kind === 'mother' ? 12 : 6); k++) explode(p.x + rand(-50, 50), p.y + rand(-30, 30), ['#ff7ad9', '#d050ff', '#ffe14a', '#fff'][k % 4], 30, 5);
    popups.push({ x: W / 2, y: boss.y, text: (boss.kind === 'mother' ? 'ARMOR BROKEN!' : K.name + ' DOWN!') + ' +' + K.score, life: 140 });
    addScore(K.score);
    enemyBullets = [];
    Sound.boom(); Sound.extra();
    boss = null;
  }
  function drawBoss() {
    if (!boss) return;
    const K = BOSS_KINDS[boss.kind];
    if (boss.kind === 'mother' && boss.laser) {
      for (const x of boss.laser.xs) {
        if (boss.laser.t <= 55) { if (Math.floor(boss.laser.t / 5) % 2 === 0) { ctx.fillStyle = 'rgba(255,59,59,0.5)'; ctx.fillRect(x - 1, boss.y, 2, H - boss.y); } }
        else { ctx.fillStyle = 'rgba(255,122,217,0.45)'; ctx.fillRect(x - 16, boss.y, 32, H - boss.y); ctx.fillStyle = '#fff'; ctx.fillRect(x - 6, boss.y, 12, H - boss.y); }
      }
    }
    if (boss.flash > 0) ctx.globalAlpha = 0.5;
    if (boss.kind === 'mother') {
      if (boss.phase === 3) { ctx.fillStyle = `rgba(255,40,60,${0.18 + 0.1 * Math.sin(state.frame / 6)})`; ctx.beginPath(); ctx.arc(boss.x, boss.y, 80, 0, Math.PI * 2); ctx.fill(); }
      drawSprite(MOTHER_IMG[Math.floor(state.frame / 12) % 2], boss.x, boss.y);
    } else for (const p of bossParts()) drawSprite(BOSS_IMG[Math.floor(state.frame / 12) % 2], p.x, p.y);
    ctx.globalAlpha = 1;
    text(K.name + (boss.kind === 'mother' ? ' · PHASE ' + boss.phase : ''), W / 2, 64, K.color, 12);
    ctx.fillStyle = '#2a0b12'; ctx.fillRect(74, 72, 300, 8);
    ctx.fillStyle = boss.hp < boss.max / 3 ? '#ff3b3b' : boss.hp < boss.max * 2 / 3 ? '#ffa030' : '#ff7ad9'; ctx.fillRect(74, 72, 300 * boss.hp / boss.max, 8);
    if (boss.kind === 'mother') { ctx.fillStyle = '#000'; ctx.fillRect(74 + 100, 72, 2, 8); ctx.fillRect(74 + 200, 72, 2, 8); }
  }

  // ---------------------------------------------------------------- launch cutscene
  // Plays when you press play: hangar countdown, launch and a warp jump. Then the
  // real wave starts underneath the cutscene: the aliens fly in, the title slams
  // in, the movie bars slide away and the controls fade in. Tap to skip.
  const CS_LEN = 230;      // pre-game part (countdown, launch, warp)
  const CS_OVERLAY = 150;  // frames of cutscene overlay on top of the live wave
  const cs = { t: 0, label: '', sub: '', then: null, streaks: [], shake: 0, ov: 0 };
  function hideControls(on) { document.body.classList.toggle('cs-hide', on); }
  function playCutscene(label, sub, then) {
    setInvading(false);   // keep the layout the same as in play, so nothing jumps
    hideControls(true);
    particles = [];
    state.mode = 'cutscene';
    Object.assign(cs, { t: 0, label, sub, then, shake: 0, ov: 0 });
    cs.streaks = Array.from({ length: 90 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random() * 300, v: 2 + Math.random() * 5, c: ['#fff', '#9ad0ff', '#d050ff', '#ffe14a'][Math.floor(Math.random() * 4)] }));
  }
  // Hands over to the real game; the overlay keeps running on top of it.
  function endCutscene() {
    if (state.mode !== 'cutscene') return;
    const then = cs.then; cs.then = null;
    if (then) then();
    state.noIntro = true;
    cs.ov = 1;
    Sound.noise(0.5, 0.25, 3000);
    cs.shake = 6;
  }
  const csOverlayOn = () => cs.ov > 0 && cs.ov <= CS_OVERLAY;
  const csInputLocked = () => state.mode === 'playing' && cs.ov > 0 && cs.ov < 95;
  function updateCutscene() {
    const t = ++cs.t;
    if (cs.shake > 0) cs.shake *= 0.88;
    if (t === 1 || t === 30 || t === 60) Sound.tone('square', 440, 440, 0.12, 0.08);
    if (t === 90) { Sound.tone('square', 880, 880, 0.25, 0.1); Sound.noise(1.6, 0.3, 500); cs.shake = 10; }
    if (t === 150) Sound.tone('sawtooth', 120, 1600, 1.3, 0.07);
    if (t >= 90 && t < 160 && t % 2 === 0) {
      const y = 470 - Math.min(1, (t - 90) / 60) ** 2 * 520;
      particles.push({ x: W / 2 + (Math.random() - 0.5) * 10, y: y + 22, vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 3, life: 30, color: Math.random() < 0.5 ? '#ffa030' : '#ffe14a' });
    }
    if (t >= CS_LEN) endCutscene();
  }
  // Runs every frame of the live wave while the overlay is still showing.
  function updateCutsceneOverlay() {
    if (!csOverlayOn()) return;
    cs.ov++;
    if (cs.shake > 0) cs.shake *= 0.88;
    if (cs.ov === 28) { Sound.boom(); cs.shake = 12; }
    if (cs.ov === 95) hideControls(false);   // controls fade in (CSS transition)
    if (csInputLocked()) { input.left = input.right = input.fire = false; }
  }
  function letterbox(h) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, h); ctx.fillRect(0, H - h, W, h);
  }
  function drawCutscene() {
    const t = cs.t;
    ctx.save();
    if (cs.shake > 0.5) ctx.translate((Math.random() - 0.5) * cs.shake, (Math.random() - 0.5) * cs.shake);
    if (t < 90) {
      // hangar: launch tube walls, blinking lights, countdown
      ctx.fillStyle = '#0b1230'; ctx.fillRect(0, 0, 120, H); ctx.fillRect(W - 120, 0, 120, H);
      ctx.fillStyle = '#16204a';
      for (let y = (t * 0.5) % 48 - 48; y < H; y += 48) { ctx.fillRect(0, y, 120, 6); ctx.fillRect(W - 120, y, 120, 6); }
      for (let i = 0; i < 6; i++) {
        const on = Math.floor(t / 8 + i) % 2 === 0;
        ctx.fillStyle = on ? '#ff3b3b' : '#401010';
        ctx.fillRect(108, 80 + i * 70, 8, 8); ctx.fillRect(W - 116, 80 + i * 70, 8, 8);
      }
      ctx.fillStyle = '#2a3566'; ctx.fillRect(W / 2 - 60, 500, 120, 10);
      const glow = t / 90;
      ctx.globalAlpha = glow; ctx.fillStyle = '#ffa030'; ctx.beginPath(); ctx.arc(W / 2, 494 + glow * 8, 4 + glow * 9, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      drawSprite(PLAYER_IMG, W / 2 + (Math.random() - 0.5) * glow * 3, 470);
      const n = 3 - Math.floor(t / 30);
      const k = (t % 30) / 30;
      ctx.save(); ctx.translate(W / 2, 250); ctx.scale(2.2 - k, 2.2 - k); ctx.globalAlpha = 1 - k * 0.7;
      text(String(n), 0, 0, '#ffe14a', 64); ctx.restore();
      text('LAUNCH SEQUENCE', W / 2, 140, '#3aa0ff', 16);
    } else {
      // launch + warp: streaks fly out from the centre, getting faster
      const sp = t < 150 ? (t - 90) / 60 : 1 + (t - 150) / 20;
      for (const s of cs.streaks) {
        s.r += s.v * sp * 2.2; if (s.r > 420) s.r = Math.random() * 30;
        const len = 4 + sp * 22;
        const x1 = W / 2 + Math.cos(s.a) * s.r, y1 = H / 2 + Math.sin(s.a) * s.r;
        const x2 = W / 2 + Math.cos(s.a) * (s.r + len), y2 = H / 2 + Math.sin(s.a) * (s.r + len);
        ctx.strokeStyle = s.c; ctx.globalAlpha = Math.min(1, s.r / 120); ctx.lineWidth = 1 + sp * 0.5;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // the ship drops back to its battle position (where the real game puts it)
      const back = Math.max(0, Math.min(1, (t - 160) / 50));
      const y = t < 150 ? 470 - Math.min(1, (t - 90) / 60) ** 2 * 520 : -40 + (PLAYER_START_Y + 40) * (1 - (1 - back) ** 3);
      if (t < 150 || t > 160) drawSprite(PLAYER_IMG, W / 2, y);
      if (t >= 160) { ctx.globalAlpha = Math.max(0, Math.min(1, (t - 160) / 10, (CS_LEN - 15 - t) / 15)); text('WARP JUMP', W / 2, 120, '#d050ff', 22 + Math.sin(t / 3) * 2); ctx.globalAlpha = 1; }
      if (t < 100) { ctx.globalAlpha = 1 - (t - 90) / 10; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
      // build up to the white flash that hides the hand-off
      if (t > CS_LEN - 12) { ctx.globalAlpha = (t - (CS_LEN - 12)) / 12; ctx.fillStyle = '#fff'; ctx.fillRect(-20, -20, W + 40, H + 40); ctx.globalAlpha = 1; }
    }
    ctx.restore();
    for (const p of particles) { ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, 3, 3); }
    letterbox(Math.min(1, t / 20) * 44);
    if (t > 20 && t < CS_LEN - 15) text(isTouch ? 'TAP TO SKIP' : 'PRESS ANY KEY TO SKIP', W - 10, H - 22, '#5a6380', 11, 'right');
  }
  // Drawn on top of the live wave right after the hand-off.
  function drawCutsceneOverlay() {
    if (!csOverlayOn()) return;
    const o = cs.ov;
    if (o < 18) { ctx.globalAlpha = 1 - o / 18; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    if (o >= 20) {
      const k = Math.min(1, (o - 20) / 10);
      const fade = Math.max(0, Math.min(1, (125 - o) / 25));
      const sc = 4 - 3 * k;
      ctx.save(); ctx.translate(W / 2 + (Math.random() - 0.5) * cs.shake, H / 2 + 50); ctx.scale(sc, sc); ctx.globalAlpha = k * fade;
      text(cs.label, 2, 2, '#000', 40); text(cs.label, 0, 0, '#ffe14a', 40);
      ctx.restore();
      ctx.globalAlpha = Math.max(0, Math.min(1, (o - 38) / 10)) * fade;
      text(cs.sub, W / 2, H / 2 + 92, '#ff7ad9', 18);
      ctx.globalAlpha = 1;
    }
    // the movie bars slide away
    const bar = 44 * Math.max(0, Math.min(1, (115 - o) / 30));
    if (bar > 0) letterbox(bar);
  }

  // ---------------------------------------------------------------- invade mode
  // You command the swarm, a bot flies the ship. Energy fills over time; spend it on
  // cards and drop each one wherever you like above the ship. Destroy the ship before
  // the clock runs out. The difficulty buttons set how good the bot is.
  const INV_TIME = 180 * 60;            // 3 minute match
  const INV_OVERDRIVE = 60 * 60;        // last minute: energy fills twice as fast
  const INV_MAX_E = 10, INV_REGEN = 36; // frames per energy point
  // The ship gets a new upgrade every 20 seconds.
  const BOT_UPGRADES = [
    { at: 20,  name: 'THRUSTERS',     apply: s => { s.engine = 1; } },
    { at: 40,  name: 'TWIN CANNON',   apply: s => { s.twin = true; } },
    { at: 60,  name: 'SHIELD',        apply: s => { s.shield = 1; } },
    { at: 80,  name: 'RAPID FIRE',    apply: s => { s.rapid = 1; } },
    { at: 100, name: 'SPREAD SHOT',   apply: s => { s.spread = true; } },
    { at: 120, name: 'WINGMAN + SHIELD', apply: s => { s.wing = true; s.shield = 1; } },
    { at: 140, name: 'PIERCER',       apply: s => { s.pierce = 1; } },
    { at: 160, name: 'MAX POWER + SHIELD', apply: s => { s.rapid = 2; s.engine = 2; s.shield = 1; } }
  ];
  const TRAY_Y = 436, SHIP_Y = 398, ZONE_TOP = 66, ZONE_BOT = 300;
  const IC_W = 86, IC_H = 96, IC_Y = 472, IC_GAP = 6;
  const NEXT_RECT = { x: 10 + 4 * (IC_W + IC_GAP), y: 492, w: 58, h: 72 };
  const INV_PAUSE = { x: W - 44, y: 4, w: 38, h: 32 };
  const INV_WINS_KEY = 'nebulaSwarmInvadeWins_';
  const GAME_KEY = 'nebulaSwarmGameType';
  // Bot skill per difficulty: look = frames it predicts ahead, think = frames between
  // decisions, aim = how close (px) a target must line up before it shoots.
  const BOTS = [
    { lives: 7, look: 12, think: 16, aim: 22, wobble: 40, speed: 2.8, trigger: 0.3 },
    { lives: 7, look: 20, think: 9,  aim: 15, wobble: 24, speed: 3.1, trigger: 0.5 },
    { lives: 8, look: 28, think: 5,  aim: 10, wobble: 12, speed: 3.4, trigger: 0.7 },
    { lives: 9, look: 38, think: 2,  aim: 7,  wobble: 4,  speed: 3.7, trigger: 0.9 }
  ];
  const CARDS = [
    { id: 'drone',   name: 'DRONE',    cost: 1, icon: 'drone',     desc: '1 DRONE DIVES AT THE SHIP' },
    { id: 'swarm',   name: 'SWARM',    cost: 3, icon: 'drone',     desc: '5 DRONES IN A V' },
    { id: 'strike',  name: 'STRIKERS', cost: 3, icon: 'striker',   desc: '2 FAST LOOPING HUNTERS' },
    { id: 'gunner',  name: 'GUNNER',   cost: 4, icon: 'warden',    desc: 'HOVERS 9S, SHOOTS NONSTOP (3 HP)' },
    { id: 'tank',    name: 'TANK',     cost: 5, icon: 'commander', desc: 'SLOW, 7 HP, FIRES 3-SHOT FANS' },
    { id: 'raid',    name: 'RAID',     cost: 6, icon: 'commander', desc: 'COMMANDER + 2 ESCORTS' },
    { id: 'rain',    name: 'RAIN',     cost: 3, icon: 'rain',      desc: 'SHOWER OF SHOTS AROUND THE DROP' },
    { id: 'decoys',  name: 'DECOYS',   cost: 2, icon: 'decoys',    desc: '4 FAKES THE BOT WASTES SHOTS ON' },
    { id: 'emp',     name: 'EMP',      cost: 4, icon: 'emp',       desc: 'JAMS THE SHIP\'S GUN FOR 4S' }
  ];
  const cardById = id => CARDS.find(c => c.id === id);

  state.gameType = localStorage.getItem(GAME_KEY) === 'invade' ? 'invade' : 'defend';
  let inv = null;      // the running invade match
  let units = [];      // your aliens in invade mode
  let rainQueue = [];  // pending RAIN shots

  function setGameType(t) {
    state.gameType = t;
    localStorage.setItem(GAME_KEY, t);
    Sound.tone('square', t === 'invade' ? 900 : 500, t === 'invade' ? 900 : 500, 0.06, 0.05);
  }
  function setInvading(on) {
    document.body.classList.toggle('invading', on);
    resize();
  }
  const invWins = () => Number(localStorage.getItem(INV_WINS_KEY + state.gameMode)) || 0;

  function startInvade() {
    const bot = BOTS[state.gameMode];
    const deck = CARDS.map(c => c.id).sort(() => Math.random() - 0.5);
    inv = {
      t: INV_TIME, energy: 8, regen: 0, hand: deck.slice(0, 4), queue: deck.slice(4),
      sel: -1, drag: null, aimX: W / 2, played: 0, kills: 0, won: false, msg: '', msgT: 0,
      ship: { x: W / 2, y: SHIP_Y, lives: bot.lives, invuln: 90, cd: 0, jam: 0, shield: 0, twin: false, rapid: 0, spread: false, wing: false, pierce: 0, engine: 0, ups: 0, wingCd: 0, target: W / 2, plan: 0, wob: 0 }
    };
    units = []; rainQueue = []; bullets = []; enemyBullets = []; particles = []; popups = [];
    state.mode = 'invade'; state.timer = 0;
    setInvading(true);
    Sound.start();
  }

  function endInvade(won) {
    inv.won = won;
    state.mode = 'invadeOver'; state.timer = 0;
    if (won) {
      localStorage.setItem(INV_WINS_KEY + state.gameMode, String(invWins() + 1));
      explode(inv.ship.x, inv.ship.y, '#ffffff', 60, 5);
      explode(inv.ship.x, inv.ship.y, '#ff3b3b', 40, 4);
      Sound.boom(); Sound.extra();
    } else {
      Sound.tone('sawtooth', 500, 120, 0.8, 0.08);
    }
  }

  // ---- your cards
  function cardRectInv(i) { return { x: 10 + i * (IC_W + IC_GAP), y: IC_Y, w: IC_W, h: IC_H }; }
  function cardAtInv(p) {
    for (let i = 0; i < 4; i++) if (inRect(p, cardRectInv(i))) return i;
    return -1;
  }
  const dropPoint = p => ({ x: clamp(p.x, 18, W - 18), y: clamp(p.y, ZONE_TOP, ZONE_BOT) });

  function selectCard(i) {
    inv.sel = inv.sel === i ? -1 : i;
    Sound.tone('square', 700, 700, 0.04, 0.04);
  }

  function playCard(i, at) {
    const card = cardById(inv.hand[i]);
    if (inv.energy < card.cost) {
      inv.msg = 'NOT ENOUGH ENERGY'; inv.msgT = 50;
      Sound.tone('square', 200, 150, 0.12, 0.05);
      return false;
    }
    inv.energy -= card.cost;
    inv.queue.push(card.id);
    inv.hand[i] = inv.queue.shift();
    inv.sel = -1; inv.played++;
    deploy(card.id, at.x, at.y);
    return true;
  }

  function newUnit(type, x, y, o = {}) {
    return Object.assign({ type, x, y, angle: Math.PI / 2, speed: 3, turn: 0.045, hp: 1, ai: 'dive',
      shots: 1, fired: 0, cd: 20, fan: false, fake: false, life: 0, flash: 0, turned: 0, dir: x < W / 2 ? 1 : -1 }, o);
  }

  function deploy(id, x, y) {
    explode(x, y, '#5d7cff', 12, 2);
    Sound.dive();
    switch (id) {
      case 'drone': units.push(newUnit('drone', x, y, { speed: 3.3, shots: 1 })); break;
      case 'swarm':
        [[0, 0], [-22, -16], [22, -16], [-44, -32], [44, -32]].forEach(([dx, dy]) =>
          units.push(newUnit('drone', clamp(x + dx, 14, W - 14), y + dy, { speed: 2.7, turn: 0.03, shots: 1 })));
        break;
      case 'strike':
        for (const s of [-1, 1]) units.push(newUnit('striker', clamp(x + s * 16, 14, W - 14), y,
          { ai: 'loop', dir: s, speed: 3.9, turn: 0.075, shots: 2, angle: -Math.PI / 2 }));
        break;
      case 'gunner': units.push(newUnit('warden', x, y, { ai: 'hover', hp: 3, hx: x, hy: y, life: 540, cd: 30, shots: 99 })); break;
      case 'tank': units.push(newUnit('commander', x, y, { speed: 1.35, turn: 0.03, hp: 7, shots: 99, fan: true, cd: 40 })); break;
      case 'raid': {
        const lead = newUnit('commander', x, y, { speed: 3.1, turn: 0.055, hp: 3, shots: 3, fan: true });
        units.push(lead);
        for (const s of [-1, 1]) units.push(newUnit('warden', x + s * 26, y - 14, { ai: 'escort', leader: lead, ox: s * 26, oy: -14, hp: 2, speed: 3.1, turn: 0.055, shots: 2 }));
        break;
      }
      case 'rain':
        for (let k = 0; k < 16; k++) rainQueue.push({ at: k * 4, x: clamp(x + rand(-70, 70), 6, W - 6), y });
        break;
      case 'decoys': {
        const types = ['drone', 'striker', 'warden', 'commander'];
        for (let k = 0; k < 4; k++) units.push(newUnit(types[k], clamp(x + (k - 1.5) * 30, 14, W - 14), y - Math.abs(k - 1.5) * 10,
          { fake: true, speed: 2.6, turn: 0.04, shots: 2, wob: Math.random() * 6 }));
        break;
      }
      case 'emp':
        inv.ship.jam = 240;
        for (let k = 0; k < 3; k++) explode(inv.ship.x, inv.ship.y, '#ffe14a', 14, 3);
        Sound.tone('sawtooth', 1800, 60, 0.5, 0.08);
        break;
    }
  }

  function unitShoot(u) {
    const sh = inv.ship, vy = 4.6;
    const t = Math.max((sh.y - u.y) / vy, 1);
    const vx = clamp((sh.x - u.x) / t, -1.9, 1.9);
    enemyBullets.push({ x: u.x, y: u.y + 10, vx, vy, fake: u.fake });
    if (u.fan) enemyBullets.push({ x: u.x, y: u.y + 10, vx: vx - 1.3, vy, fake: u.fake }, { x: u.x, y: u.y + 10, vx: vx + 1.3, vy, fake: u.fake });
  }

  function updateUnit(u) {
    const sh = inv.ship;
    if (u.flash > 0) u.flash--;
    if (u.cd > 0) u.cd--;
    if (u.ai === 'escort') {
      const L = u.leader;
      if (L && units.includes(L)) {
        const ca = Math.cos(L.angle - Math.PI / 2), sa = Math.sin(L.angle - Math.PI / 2);
        u.x = L.x + u.ox * ca - u.oy * sa; u.y = L.y + u.ox * sa + u.oy * ca; u.angle = L.angle;
      } else u.ai = 'dive';
    } else if (u.ai === 'loop') {
      u.angle += u.dir * 0.09; u.turned += 0.09;
      u.x += Math.cos(u.angle) * u.speed * 0.8; u.y += Math.sin(u.angle) * u.speed * 0.8;
      if (u.turned >= Math.PI * 1.5) { u.ai = 'dive'; u.angle = wrapAngle(u.angle); }
    } else if (u.ai === 'hover') {
      u.x = clamp(u.hx + Math.sin(state.frame / 40 + u.hy) * 110, 16, W - 16);
      u.y += (u.hy - u.y) * 0.1;
      if (u.cd <= 0) { unitShoot(u); u.cd = 42; }
      if (--u.life <= 0) u.ai = 'leave';
    } else if (u.ai === 'leave') {
      u.y -= 3; u.angle = -Math.PI / 2;
    } else {
      if (u.y < sh.y - 40) {
        let want = Math.atan2(sh.y - u.y, sh.x - u.x);
        want = clamp(want, Math.PI / 2 - 1.1, Math.PI / 2 + 1.1);
        u.angle += clamp(wrapAngle(want - u.angle), -u.turn, u.turn);
      }
      u.x += Math.cos(u.angle) * u.speed + (u.fake ? Math.sin(state.frame / 9 + u.wob) * 1.1 : 0);
      u.y += Math.sin(u.angle) * u.speed;
      if (u.x < 14 || u.x > W - 14) { u.x = clamp(u.x, 14, W - 14); u.angle = Math.PI - u.angle; }
      if (u.y < sh.y - 70 && u.fired < u.shots && u.cd <= 0 && Math.random() < (u.fan ? 0.05 : 0.035)) {
        unitShoot(u); u.fired++; u.cd = u.fan ? 60 : 26;
      }
    }
  }

  // ---- the bot pilot
  function predict(u, t) {
    if (u.ai === 'hover') return { x: u.x, y: u.y };
    if (u.ai === 'leave') return { x: u.x, y: u.y - 3 * t };
    return { x: u.x + Math.cos(u.angle) * u.speed * t, y: u.y + Math.sin(u.angle) * u.speed * t };
  }

  function dangerFor(cx, bot) {
    const sh = inv.ship, sp = bot.speed * (1 + 0.15 * sh.engine);
    let x = sh.x, cost = 0;
    for (let t = 1; t <= bot.look; t += 2) {
      x += clamp(cx - x, -sp * 2, sp * 2);
      for (const b of enemyBullets) {
        const by = b.y + b.vy * t;
        if (Math.abs(by - sh.y) > 16) continue;
        if (Math.abs(b.x + b.vx * t - x) < 16) cost += 900 / (t + 6);
      }
      for (const u of units) {
        const p = predict(u, t);
        if (Math.abs(p.y - sh.y) < 30 && Math.abs(p.x - x) < 30) cost += 1200 / (t + 6);
      }
    }
    return cost;
  }

  function pickTarget() {
    const sh = inv.ship;
    let best = null, bestScore = -Infinity;
    for (const u of units) {
      if (u.y > sh.y - 30 || u.y < 30) continue;
      const score = u.y - Math.abs(u.x - sh.x) * 0.6; // closest threats first
      if (score > bestScore) { bestScore = score; best = u; }
    }
    return best;
  }

  function leadX(u) {
    const t = (inv.ship.y - 14 - u.y) / 9;
    return predict(u, t).x;
  }

  function updateBot() {
    const sh = inv.ship, bot = BOTS[state.gameMode];
    if (sh.invuln > 0) sh.invuln--;
    if (sh.jam > 0) sh.jam--;
    if (sh.cd > 0) sh.cd--;
    if (--sh.plan <= 0) {
      sh.plan = bot.think;
      if (Math.random() < 0.1) sh.wob = rand(-bot.wobble, bot.wobble);
      const target = pickTarget();
      const want = target ? leadX(target) + sh.wob : W / 2 + sh.wob;
      let best = sh.x, bestCost = Infinity;
      for (let cx = 22; cx <= W - 22; cx += 18) {
        const c = dangerFor(cx, bot) + Math.abs(cx - want) * 0.08 + Math.abs(cx - sh.x) * 0.01;
        if (c < bestCost) { bestCost = c; best = cx; }
      }
      const stay = dangerFor(sh.x, bot) + Math.abs(sh.x - want) * 0.08;
      sh.target = stay <= bestCost ? sh.x : best;
    }
    const spd = bot.speed * (1 + 0.15 * sh.engine);
    sh.x = clamp(sh.x + clamp(sh.target - sh.x, -spd, spd), 22, W - 22);
    // shoot
    if (sh.jam > 0) return;
    const perShot = (sh.twin ? 2 : 1) + (sh.spread ? 2 : 0);
    const maxShots = (1 + sh.rapid) * perShot;
    const mine = bullets.filter(b => !b.wing).length;
    const lined = units.some(u => u.y < sh.y - 30 && Math.abs(leadX(u) - sh.x) < bot.aim);
    if (sh.cd === 0 && mine + perShot <= maxShots && lined && Math.random() < bot.trigger) {
      const pierce = sh.pierce;
      if (sh.twin) bullets.push({ x: sh.x - 8, y: sh.y - 12, vx: 0, pierce }, { x: sh.x + 8, y: sh.y - 12, vx: 0, pierce });
      else bullets.push({ x: sh.x, y: sh.y - 18, vx: 0, pierce });
      if (sh.spread) bullets.push({ x: sh.x - 6, y: sh.y - 10, vx: -2.2, pierce }, { x: sh.x + 6, y: sh.y - 10, vx: 2.2, pierce });
      sh.cd = 12 - sh.rapid * 3;
      Sound.shoot();
    }
    // wingman: fires at whatever is above it
    if (sh.wing) {
      if (sh.wingCd > 0) sh.wingCd--;
      const wx = clamp(sh.x - 32, 12, W - 12);
      if (!sh.wingCd && !bullets.some(b => b.wing) && units.some(u => u.y < sh.y - 30 && Math.abs(leadX(u) - wx) < 14)) {
        bullets.push({ x: wx, y: sh.y - 8, vx: 0, pierce: 0, wing: true }); sh.wingCd = 14;
      }
    }
  }

  function hitShip() {
    const sh = inv.ship;
    if (sh.shield > 0) {
      sh.shield--; sh.invuln = 90;
      explode(sh.x, sh.y - 4, '#3aa0ff', 24, 3);
      Sound.tone('triangle', 300, 1200, 0.25, 0.1);
      return;
    }
    sh.lives--; sh.invuln = 120;
    explode(sh.x, sh.y, '#ffffff', 30, 4);
    explode(sh.x, sh.y, '#ff3b3b', 20, 3);
    popups.push({ x: sh.x, y: sh.y - 34, text: 'HIT!', life: 50 });
    Sound.boom();
    if (sh.lives <= 0) endInvade(true);
  }

  function updateInvade() {
    const sh = inv.ship;
    inv.t--;
    // the ship powers up as the match goes on
    const elapsed = INV_TIME - inv.t;
    const nextUp = BOT_UPGRADES[sh.ups];
    if (nextUp && elapsed >= nextUp.at * 60) {
      nextUp.apply(sh); sh.ups++;
      inv.msg = 'SHIP UPGRADE: ' + nextUp.name; inv.msgT = 120; Sound.extra();
      explode(sh.x, sh.y, '#3aa0ff', 20, 3);
    }
    if (inv.t === INV_OVERDRIVE) Sound.extra();
    if (inv.msgT > 0) inv.msgT--;
    // energy
    if (inv.energy < INV_MAX_E) {
      inv.regen += inv.t <= INV_OVERDRIVE ? 2 : 1;
      if (inv.regen >= INV_REGEN) { inv.regen -= INV_REGEN; inv.energy++; }
    } else inv.regen = 0;

    for (const r of rainQueue) if (--r.at <= 0) enemyBullets.push({ x: r.x, y: r.y, vx: rand(-0.3, 0.3), vy: 5.2 });
    rainQueue = rainQueue.filter(r => r.at > 0);

    updateBot();
    bullets = bullets.filter(b => {
      if (b.missile) {
        let best = null, bd = 1e9;
        for (const e of enemies) { const dd = Math.hypot(e.x - b.x, e.y - b.y); if (dd < bd) { bd = dd; best = e; } }
        for (const q of bossParts()) { const dd = Math.hypot(q.x - b.x, q.y - b.y); if (dd < bd) { bd = dd; best = q; } }
        const sp = 6.5;
        if (best) { const a = Math.atan2(best.y - b.y, best.x - b.x), cur = Math.atan2(b.vy, b.vx); let diff = a - cur; while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2; const na = cur + clamp(diff, -0.14, 0.14); b.vx = Math.cos(na) * sp; b.vy = Math.sin(na) * sp; }
        else { b.vy = -sp; b.vx *= 0.9; }
        b.x += b.vx; b.y += b.vy;
        if (state.frame % 2 === 0) particles.push({ x: b.x, y: b.y, vx: 0, vy: 0, life: 10, color: '#ffa030' });
        return --b.life > 0 && b.y > -20 && b.y < H + 20 && b.x > -20 && b.x < W + 20;
      }
      b.y -= 9; b.x += b.vx || 0; return b.y > -10 && b.x > -10 && b.x < W + 10;
    });
    zaps = zaps.filter(z => --z.life > 0);
    enemyBullets = enemyBullets.filter(b => { b.x += b.vx; b.y += b.vy; return b.y < TRAY_Y; });
    for (const u of units.slice()) updateUnit(u);
    units = units.filter(u => u.y < TRAY_Y + 10 && u.y > -40);

    // ship shots vs your aliens
    for (const b of bullets.slice()) {
      const u = units.find(u => Math.abs(b.x - u.x) < 15 && Math.abs(b.y - u.y) < 13);
      if (!u) continue;
      if (b.pierce > 0) b.pierce--; else bullets.splice(bullets.indexOf(b), 1);
      if (u.fake) { units.splice(units.indexOf(u), 1); explode(u.x, u.y, '#8a94b0', 10, 2); continue; }
      if (--u.hp > 0) { u.flash = 8; Sound.tone('square', 900, 600, 0.06, 0.04); continue; }
      units.splice(units.indexOf(u), 1);
      inv.kills++;
      explode(u.x, u.y, TYPES[u.type].color);
      Sound.hit();
    }
    // your shots and rams vs the ship
    if (sh.invuln === 0) {
      const b = enemyBullets.find(b => !b.fake && Math.abs(b.x - sh.x) < 12 && Math.abs(b.y - sh.y) < 14);
      if (b) { enemyBullets.splice(enemyBullets.indexOf(b), 1); hitShip(); }
    }
    if (state.mode === 'invade' && sh.invuln === 0) {
      const u = units.find(u => !u.fake && Math.hypot(u.x - sh.x, u.y - sh.y) < 24);
      if (u) { units.splice(units.indexOf(u), 1); explode(u.x, u.y, TYPES[u.type].color); hitShip(); }
    }
    if (state.mode === 'invade' && inv.t <= 0) endInvade(false);
  }

  // ---- input
  function invadePointerDown(e) {
    const p = canvasPoint(e);
    if (inRect(p, { x: INV_PAUSE.x - 6, y: 0, w: INV_PAUSE.w + 12, h: INV_PAUSE.h + 10 })) { togglePause(); return; }
    const c = cardAtInv(p);
    if (c >= 0) {
      if (inv.sel !== c) selectCard(c);
      inv.drag = { id: e.pointerId, card: c, x: p.x, y: p.y, moved: false, wasSel: inv.sel === c };
      return;
    }
    if (p.y < TRAY_Y && inv.sel >= 0) playCard(inv.sel, dropPoint(p));
  }
  function invadePointerMove(e) {
    if (!inv || !inv.drag || inv.drag.id !== e.pointerId) return;
    const p = canvasPoint(e);
    inv.drag.x = p.x; inv.drag.y = p.y;
    if (p.y < TRAY_Y) inv.drag.moved = true;
  }
  function invadePointerUp(e) {
    if (!inv || !inv.drag || inv.drag.id !== e.pointerId) return;
    const d = inv.drag; inv.drag = null;
    if (state.mode !== 'invade') return;
    if (d.y < TRAY_Y) playCard(d.card, dropPoint(d));
  }
  function invadeKey(e) {
    const k = e.code;
    if (k >= 'Digit1' && k <= 'Digit4') selectCard(Number(k.slice(5)) - 1);
    else if (k === 'ArrowLeft' || k === 'KeyA') inv.aimX = clamp(inv.aimX - 24, 18, W - 18);
    else if (k === 'ArrowRight' || k === 'KeyD') inv.aimX = clamp(inv.aimX + 24, 18, W - 18);
    else if ((k === 'Space' || k === 'Enter') && inv.sel >= 0) playCard(inv.sel, { x: inv.aimX, y: 120 });
    else if (k === 'KeyP' || k === 'Escape') togglePause();
    else if (k === 'KeyM') Sound.muted = !Sound.muted;
    else return;
    e.preventDefault();
  }

  // ---- drawing
  function fmtTime(f) {
    const s = Math.max(0, Math.ceil(f / 60));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function drawCardIcon(id, cx, cy, alpha) {
    const card = cardById(id);
    ctx.globalAlpha = alpha;
    const f = Math.floor(state.frame / 20) % 2;
    if (card.icon === 'rain') {
      ctx.fillStyle = '#fff';
      for (let k = 0; k < 7; k++) ctx.fillRect(cx - 18 + k * 6, cy - 12 + ((k * 7 + state.frame / 2) % 22), 2, 7);
    } else if (card.icon === 'emp') {
      ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx + 4, cy - 15); ctx.lineTo(cx - 6, cy + 1); ctx.lineTo(cx + 4, cy + 1); ctx.lineTo(cx - 4, cy + 15); ctx.stroke();
    } else if (card.icon === 'decoys') {
      ctx.globalAlpha = alpha * 0.55;
      drawSprite(TYPES.striker.frames[f], cx - 8, cy);
      drawSprite(TYPES.drone.frames[f], cx + 10, cy + 4);
      ctx.globalAlpha = alpha;
      text('?', cx, cy - 2, '#fff', 18);
    } else if (id === 'swarm') {
      drawSprite(TYPES.drone.frames[f], cx, cy + 6);
      ctx.globalAlpha = alpha * 0.7;
      drawSprite(TYPES.drone.frames[f], cx - 16, cy - 6);
      drawSprite(TYPES.drone.frames[f], cx + 16, cy - 6);
    } else if (id === 'raid') {
      drawSprite(TYPES.commander.frames[f], cx, cy + 4);
      ctx.globalAlpha = alpha * 0.7;
      drawSprite(TYPES.warden.frames[f], cx - 20, cy - 6);
      drawSprite(TYPES.warden.frames[f], cx + 20, cy - 6);
    } else if (id === 'strike') {
      drawSprite(TYPES.striker.frames[f], cx - 10, cy);
      drawSprite(TYPES.striker.frames[f], cx + 10, cy);
    } else {
      drawSprite(TYPES[card.icon].frames[f], cx, cy);
    }
    ctx.globalAlpha = 1;
  }

  function drawInvade() {
    const sh = inv.ship;
    // HUD
    text('INVADE', 12, 14, '#ff7ad9', 13, 'left');
    text('VS ' + MODES[state.gameMode].name + ' BOT', 12, 32, MODES[state.gameMode].color, 10, 'left');
    const od = inv.t <= INV_OVERDRIVE;
    text(fmtTime(inv.t), W / 2, 20, od && Math.floor(state.frame / 15) % 2 ? '#ff7ad9' : '#fff', 24);
    if (od) text('OVERDRIVE', W / 2, 42, '#ff7ad9', 10);
    text('SHIP', W - 58, 14, '#ff3b3b', 11, 'right');
    ctx.drawImage(LIFE_IMG, W - 112, 22, 20, 20 * LIFE_IMG.height / LIFE_IMG.width);
    text('x' + sh.lives, W - 88, 32, '#fff', 16, 'left');
    const nu = BOT_UPGRADES[sh.ups];
    if (nu) text('UPGRADE IN ' + Math.max(0, Math.ceil(nu.at - (INV_TIME - inv.t) / 60)) + 'S', W - 8, 50, '#3aa0ff', 9, 'right');
    // pause button
    const pb = INV_PAUSE;
    ctx.fillStyle = '#0b1230'; ctx.fillRect(pb.x, pb.y, pb.w, pb.h);
    ctx.strokeStyle = '#2b3a66'; ctx.lineWidth = 2; ctx.strokeRect(pb.x, pb.y, pb.w, pb.h);
    ctx.fillStyle = '#9fb6ff'; ctx.fillRect(pb.x + 13, pb.y + 9, 4, 14); ctx.fillRect(pb.x + 21, pb.y + 9, 4, 14);

    // drop zone while a card is chosen
    if (state.mode === 'invade' && inv.sel >= 0) {
      ctx.fillStyle = 'rgba(93,124,255,0.08)'; ctx.fillRect(4, ZONE_TOP, W - 8, ZONE_BOT - ZONE_TOP);
      ctx.strokeStyle = 'rgba(93,124,255,0.6)'; ctx.lineWidth = 1; ctx.setLineDash([6, 6]);
      ctx.strokeRect(4, ZONE_TOP, W - 8, ZONE_BOT - ZONE_TOP); ctx.setLineDash([]);
      text(isTouch ? 'TAP OR DRAG HERE TO DROP' : 'CLICK HERE TO DROP (OR SPACE)', W / 2, ZONE_BOT - 12, '#5d7cff', 11);
      if (!isTouch) { ctx.fillStyle = '#5d7cff'; ctx.fillRect(inv.aimX - 1, 112, 3, 16); }
    }

    const anim = Math.floor(state.frame / 8) % 2;
    for (const u of units) {
      if (u.flash > 0) ctx.globalAlpha = 0.45;
      drawSprite(TYPES[u.type].frames[anim], u.x, u.y, u.angle);
      ctx.globalAlpha = 1;
      if (u.hp > 1) { ctx.fillStyle = '#fff'; for (let k = 1; k < u.hp; k++) ctx.fillRect(u.x - 10 + (k - 1) * 5, u.y - 18, 3, 3); }
      if (u.fake) { ctx.fillStyle = '#ff7ad9'; ctx.fillRect(u.x - 1, u.y - 20, 3, 3); } // only you can see which are fake
    }
    if (sh.lives > 0 && (sh.invuln === 0 || Math.floor(sh.invuln / 5) % 2 === 0)) {
      drawSprite(PLAYER_IMG, sh.x, sh.y);
      if (sh.wing) drawSprite(LIFE_IMG, clamp(sh.x - 32, 12, W - 12), sh.y + 4);
      if (sh.shield > 0) {
        ctx.strokeStyle = `rgba(58,160,255,${0.5 + 0.3 * Math.sin(state.frame / 6)})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(sh.x, sh.y, 26, 0, Math.PI * 2); ctx.stroke();
      }
      if (sh.jam > 0 && state.frame % 6 < 3) {
        ctx.fillStyle = '#ffe14a';
        for (let k = 0; k < 3; k++) ctx.fillRect(sh.x + rand(-14, 14), sh.y + rand(-16, 10), 3, 3);
      }
    }
    for (const b of bullets) { ctx.fillStyle = b.wing ? '#6cff6c' : b.pierce > 0 ? '#2ee6d6' : '#ffe14a'; ctx.fillRect(b.x - 1, b.y - 6, 3, 12); }
    for (const b of enemyBullets) { ctx.fillStyle = '#ffffff'; ctx.fillRect(b.x - 1.5, b.y - 4, 3, 8); }
    for (const p of particles) {
      ctx.globalAlpha = Math.min(1, p.life / 20); ctx.fillStyle = p.color; ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
    }
    ctx.globalAlpha = 1;
    for (const p of popups) text(p.text, p.x, p.y, '#ffe14a', 14);
    if (inv.t <= INV_OVERDRIVE && inv.t > INV_OVERDRIVE - 150) text('OVERDRIVE: ENERGY x2', W / 2, 356, '#ff7ad9', 16);
    if (inv.msgT > 0) text(inv.msg, W / 2, 330, inv.msg.startsWith('NOT') ? '#ff9aa8' : '#ffe14a', 14);
    if (state.mode === 'invade' && inv.t > INV_TIME - 150) {
      text('DESTROY THE SHIP!', W / 2, 200, '#ff7ad9', 22);
      text('TAP A CARD, THEN TAP WHERE TO DROP IT', W / 2, 228, '#fff', 11);
    }

    // card tray
    ctx.fillStyle = '#05081a'; ctx.fillRect(0, TRAY_Y, W, H - TRAY_Y);
    ctx.fillStyle = '#2b3a66'; ctx.fillRect(0, TRAY_Y, W, 2);
    // energy
    const ex = 40, ew = W - ex - 12, seg = ew / INV_MAX_E;
    ctx.fillStyle = '#d050ff'; ctx.beginPath(); ctx.arc(20, 456, 13, 0, Math.PI * 2); ctx.fill();
    text(String(inv.energy), 20, 457, '#fff', 15);
    for (let i = 0; i < INV_MAX_E; i++) {
      ctx.fillStyle = '#1a1030'; ctx.fillRect(ex + i * seg + 1, 448, seg - 2, 16);
      let fill = i < inv.energy ? 1 : i === inv.energy ? inv.regen / INV_REGEN : 0;
      if (fill > 0) { ctx.fillStyle = fill === 1 ? (od ? '#ff7ad9' : '#d050ff') : '#5a2a7a'; ctx.fillRect(ex + i * seg + 1, 448, (seg - 2) * fill, 16); }
    }
    // hand
    for (let i = 0; i < 4; i++) {
      const r = cardRectInv(i), card = cardById(inv.hand[i]);
      const ok = inv.energy >= card.cost, sel = inv.sel === i;
      const y = r.y - (sel ? 6 : 0);
      ctx.fillStyle = sel ? '#1d2d6b' : '#0b1230'; ctx.fillRect(r.x, y, r.w, r.h);
      ctx.strokeStyle = sel ? '#ffe14a' : ok ? '#5d7cff' : '#2b3a66'; ctx.lineWidth = sel ? 3 : 2; ctx.strokeRect(r.x, y, r.w, r.h);
      drawCardIcon(card.id, r.x + r.w / 2, y + 42, ok ? 1 : 0.35);
      text(card.name, r.x + r.w / 2, y + 78, ok ? '#fff' : '#5a6380', card.name.length > 7 ? 11 : 12);
      ctx.fillStyle = ok ? '#d050ff' : '#3a2a50'; ctx.beginPath(); ctx.arc(r.x + 14, y + 14, 11, 0, Math.PI * 2); ctx.fill();
      text(String(card.cost), r.x + 14, y + 15, '#fff', 13);
      if (!isTouch) text(String(i + 1), r.x + r.w - 10, y + 12, '#5a6380', 10);
      if (!ok) {
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(r.x, y + r.h - 6, r.w, 6);
        ctx.fillStyle = '#d050ff'; ctx.fillRect(r.x, y + r.h - 6, r.w * clamp((inv.energy + inv.regen / INV_REGEN) / card.cost, 0, 1), 6);
      }
    }
    const n = NEXT_RECT;
    text('NEXT', n.x + n.w / 2, n.y - 8, '#8a94b0', 10);
    ctx.fillStyle = '#0b1230'; ctx.fillRect(n.x, n.y, n.w, n.h);
    ctx.strokeStyle = '#2b3a66'; ctx.lineWidth = 2; ctx.strokeRect(n.x, n.y, n.w, n.h);
    drawCardIcon(inv.queue[0], n.x + n.w / 2, n.y + 30, 0.7);
    text(String(cardById(inv.queue[0]).cost), n.x + n.w / 2, n.y + n.h - 12, '#d050ff', 12);
    // dragged card ghost
    if (inv.drag && inv.drag.y < TRAY_Y && state.mode === 'invade') {
      const dp = dropPoint(inv.drag);
      drawCardIcon(inv.hand[inv.drag.card], dp.x, dp.y, 0.6);
    }

    if (state.mode === 'invadeOver') {
      ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(0, 0, W, TRAY_Y);
      text(inv.won ? 'SHIP DESTROYED!' : 'THE SHIP SURVIVED', W / 2, 150, inv.won ? '#6cff6c' : '#ff3b3b', 28);
      text(inv.won ? 'YOU WIN' : 'YOU LOSE', W / 2, 190, '#fff', 22);
      if (inv.won) text('TIME LEFT ' + fmtTime(inv.t), W / 2, 230, '#ffe14a', 14);
      text('CARDS PLAYED ' + inv.played + ' · ALIENS LOST ' + inv.kills, W / 2, 256, '#8a94b0', 12);
      text('WINS VS ' + MODES[state.gameMode].name + ' BOT: ' + invWins(), W / 2, 282, MODES[state.gameMode].color, 13);
      if (state.timer > 60) text(isTouch ? 'TAP TO CONTINUE' : 'PRESS ENTER', W / 2, 330, '#fff', 14);
    }
  }

  // ---------------------------------------------------------------- update
  function update() {
    state.frame++;
    for (const s of stars) { s.y += s.s * (state.mode === 'playing' ? 1 : 0.5); if (s.y > H) { s.y = 0; s.x = Math.random() * W; } }
    particles = particles.filter(p => { p.x += p.vx; p.y += p.vy; p.vx *= 0.97; p.vy *= 0.97; return --p.life > 0; });
    popups = popups.filter(p => { p.y -= 0.3; return --p.life > 0; });

    if (state.mode === 'reset') {
      if (resetHold.done) return;
      if (resetHold.pointer !== null || resetHold.key) { if (++resetHold.frames >= RESET_FRAMES) resetProgress(); else if (resetHold.frames % 20 === 0) Sound.tone('square', 300 + resetHold.frames * 4, 300 + resetHold.frames * 4, 0.05, 0.05); }
      else resetHold.frames = Math.max(0, resetHold.frames - 4);
      return;
    }
    if (state.mode === 'title' || state.mode === 'guide' || state.mode === 'cheat') { sway = Math.sin(state.frame / 60) * 30; return; }
    if (state.mode === 'gameover') { state.timer++; if (state.timer > 600) { if (state.custom && state.custom.story) openStoryMenu(); else if (state.custom) openEditor(); else state.mode = 'title'; } return; }
    if (state.mode === 'storyMenu') return;
    if (state.mode === 'storyText') { story.t++; return; }
    if (state.mode === 'cutscene') { updateCutscene(); return; }
    if (state.mode === 'customDone') { state.timer++; return; }
    if (state.mode === 'editor') return;
    if (state.mode === 'paused') {
      if (giveUpHold.pointer !== null || giveUpHold.key) {
        if (++giveUpHold.frames >= GIVEUP_FRAMES) giveUp();
      } else {
        giveUpHold.frames = Math.max(0, giveUpHold.frames - 4); // let go: the bar drains
      }
      return;
    }
    if (state.mode === 'invade') { updateInvade(); return; }
    if (state.mode === 'invadeOver') { state.timer++; return; }
    if (state.mode !== 'playing') return;
    updateCutsceneOverlay();

    const d = difficulty();

    // formation sway
    sway += swayDir * 0.35;
    if (sway > 34 || sway < -34) swayDir *= -1;

    // player
    if (player.alive) {
      const speed = 3.4 * (1 + 0.12 * state.up.engine);
      if (input.left) player.x -= speed;
      if (input.right) player.x += speed;
      player.x = clamp(player.x, 22, W - 22);
      if (player.cooldown > 0) player.cooldown--;
      if (player.invuln > 0) player.invuln--;
      const perShot = (state.up.twin ? 2 : 1) + (state.up.spread ? 2 : 0);
      const maxShots = (1 + state.up.rapid + (state.up.overdrive ? 1 : 0)) * perShot;
      const mine = bullets.filter(b => !b.wing).length;
      if (input.fire && mine + perShot <= maxShots && player.cooldown === 0) {
        const pierce = state.up.pierce;
        if (state.up.twin) {
          bullets.push({ x: player.x - 8, y: player.y - 12, vx: 0, pierce }, { x: player.x + 8, y: player.y - 12, vx: 0, pierce });
        } else {
          bullets.push({ x: player.x, y: player.y - 18, vx: 0, pierce });
        }
        if (state.up.spread) {
          bullets.push({ x: player.x - 6, y: player.y - 10, vx: -2.2, pierce }, { x: player.x + 6, y: player.y - 10, vx: 2.2, pierce });
        }
        player.cooldown = Math.max(3, 10 - state.up.rapid * 2 - (state.up.overdrive ? 3 : 0));
        Sound.shoot();
      }
      // homing missiles: every 0.6 s while firing, a missile that seeks the nearest alien
      if (state.up.homing) {
        if (player.missileCd > 0) player.missileCd--;
        if (input.fire && !(player.missileCd > 0)) {
          const side = (player.missileSide = -(player.missileSide || 1));
          bullets.push({ x: player.x + side * 14, y: player.y - 6, vx: side * 1.5, vy: -4, missile: true, life: 160, pierce: 0 });
          player.missileCd = 36;
          Sound.tone('triangle', 500, 900, 0.08, 0.04);
        }
      }
      // orbit shields: two orbs circle the ship and destroy enemy shots they touch
      if (state.up.orbit) {
        for (const o of orbitOrbs()) {
          for (const b of enemyBullets.slice()) if (Math.abs(b.x - o.x) < (b.bomb ? 12 : 8) && Math.abs(b.y - o.y) < (b.bomb ? 12 : 8)) {
            enemyBullets.splice(enemyBullets.indexOf(b), 1);
            particles.push({ x: o.x, y: o.y, vx: rand(-1, 1), vy: rand(-1, 1), life: 12, color: '#2ee6d6' });
          }
        }
      }
      // wingman: a small escort ship to the left that fires its own shot
      if (state.up.wingman) {
        const wx = clamp(player.x - 32, 12, W - 12);
        if (player.wingCd > 0) player.wingCd--;
        if (input.fire && !bullets.some(b => b.wing) && !(player.wingCd > 0)) {
          bullets.push({ x: wx, y: player.y - 8, vx: 0, pierce: 0, wing: true });
          player.wingCd = 14;
        }
      }
    } else if (state.lives >= 0) {
      player.respawn--;
      const calm = enemies.every(e => e.state === 'formation' || e.state === 'entering');
      if (isMega() && player.respawn <= 132) {
        // Mega Insane: instant restart, no waiting for the aliens to calm down
        if (state.lives <= 0) { state.mode = 'gameover'; state.timer = 0; return; }
        player = newPlayer(); player.invuln = safeTime(120);
      } else if (player.respawn <= 0 && ((calm && enemyBullets.length === 0) || (boss && player.respawn <= -60))) {
        if (state.lives <= 0) { state.mode = 'gameover'; state.timer = 0; return; }
        player = newPlayer(); player.invuln = safeTime(90);
      }
    }

    // bullets
    bullets = bullets.filter(b => {
      if (b.missile) {
        let best = null, bd = 1e9;
        for (const e of enemies) { const dd = Math.hypot(e.x - b.x, e.y - b.y); if (dd < bd) { bd = dd; best = e; } }
        for (const q of bossParts()) { const dd = Math.hypot(q.x - b.x, q.y - b.y); if (dd < bd) { bd = dd; best = q; } }
        const sp = 6.5;
        if (best) { const a = Math.atan2(best.y - b.y, best.x - b.x), cur = Math.atan2(b.vy, b.vx); let diff = a - cur; while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2; const na = cur + clamp(diff, -0.14, 0.14); b.vx = Math.cos(na) * sp; b.vy = Math.sin(na) * sp; }
        else { b.vy = -sp; b.vx *= 0.9; }
        b.x += b.vx; b.y += b.vy;
        if (state.frame % 2 === 0) particles.push({ x: b.x, y: b.y, vx: 0, vy: 0, life: 10, color: '#ffa030' });
        return --b.life > 0 && b.y > -20 && b.y < H + 20 && b.x > -20 && b.x < W + 20;
      }
      b.y -= 9; b.x += b.vx || 0; return b.y > -10 && b.x > -10 && b.x < W + 10;
    });
    zaps = zaps.filter(z => --z.life > 0);
    enemyBullets = enemyBullets.filter(b => { b.x += b.vx; b.y += b.vy; return b.y < H + 10; });

    // enemies
    updateAttacks();
    updateBoss(d);
    for (const e of enemies.slice()) updateEnemy(e, d);
    updateMega(d);

    // collisions: player bullet vs aliens
    for (const b of bullets.slice()) {
      const [bhx, bhy] = bossHitbox();
      if (boss && bossParts().some(q => q.y > 40 && Math.abs(b.x - q.x) < bhx && Math.abs(b.y - q.y) < bhy)) {
        bullets.splice(bullets.indexOf(b), 1);
        boss.flash = 3;
        if (--boss.hp <= 0) killBoss(); else if (boss.hp % 4 === 0) Sound.tone('square', 700, 500, 0.05, 0.04);
        continue;
      }
      const dec = decoys.find(e => Math.abs(b.x - e.x) < 15 && Math.abs(b.y - e.y) < 13);
      if (dec) { // decoys soak hits like real armored aliens, then pop for no points
        if (b.pierce > 0) b.pierce--; else bullets.splice(bullets.indexOf(b), 1);
        if (--dec.hp > 0) { dec.flash = 8; Sound.tone('square', 900, 600, 0.06, 0.04); continue; }
        decoys.splice(decoys.indexOf(dec), 1);
        explode(dec.x, dec.y, '#8a94b0', 10, 2);
        continue;
      }
      for (const e of enemies) {
        if (Math.abs(b.x - e.x) < 15 && Math.abs(b.y - e.y) < 13) {
          if (b.pierce > 0) b.pierce--; // piercing shots keep going
          else bullets.splice(bullets.indexOf(b), 1);
          if (--e.hp > 0) { e.flash = 8; Sound.tone('square', 900, 600, 0.06, 0.04); }
          else { killEnemy(e); if (state.up.chain) chainLightning(e.x, e.y, 2); }
          break;
        }
      }
    }

    // collisions: aliens / bullets vs player
    if (player.alive && player.invuln === 0) {
      for (const b of enemyBullets) {
        if (b.fake) continue; // decoy bullets pass right through
        if (Math.abs(b.x - player.x) < (b.bomb ? 16 : 12) && Math.abs(b.y - player.y) < (b.bomb ? 16 : 14)) {
          enemyBullets.splice(enemyBullets.indexOf(b), 1); // a bullet can only hit you once
          hitPlayer(); break;
        }
      }
    }
    if (player.alive && player.invuln === 0) {
      for (const e of enemies) {
        if (e.state === 'diving' && Math.hypot(e.x - player.x, e.y - player.y) < 24) {
          killEnemy(e); hitPlayer(); break;
        }
      }
    }

    // wave cleared
    if (enemies.length === 0 && !boss) {
      state.timer++;
      if (state.timer > 120) {
        if (state.custom && state.custom.story) storyWaveCleared();
        else if (state.custom) { state.mode = 'customDone'; state.timer = 0; Sound.extra(); }
        else openShop();
      }
    }
  }

  // ---------------------------------------------------------------- draw
  function text(str, x, y, color = '#fff', size = 16, align = 'center') {
    ctx.font = smoothText
      ? `bold ${size}px "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
      : `bold ${size}px "Courier New", monospace`;
    ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }

  function drawSprite(img, x, y, angle = Math.PI / 2) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (angle !== Math.PI / 2) ctx.rotate(angle - Math.PI / 2);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    ctx.restore();
  }

  function draw() {
    ctx.setTransform(RES, 0, 0, RES, 0, 0);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);

    for (const s of stars) {
      const tw = 0.5 + 0.5 * Math.sin(state.frame / 12 + s.p);
      ctx.globalAlpha = 0.25 + 0.75 * tw;
      ctx.fillStyle = s.c;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), s.s > 1.4 ? 2 : 1, s.s > 1.4 ? 2 : 1);
    }
    ctx.globalAlpha = 1;

    if (state.mode === 'editor') { drawEditor(); return; }
    if (state.mode === 'storyMenu') { drawStoryMenu(); return; }
    if (state.mode === 'storyText') { drawStoryText(); return; }
    if (state.mode === 'cutscene') { drawCutscene(); return; }
    if (inv && (state.mode === 'invade' || state.mode === 'invadeOver' || (state.mode === 'paused' && state.pausedFrom === 'invade'))) {
      drawInvade();
      if (state.mode === 'paused') drawPauseOverlay();
      return;
    }

    // HUD
    text('SCORE', 16, 16, '#ff3b3b', 14, 'left');
    text(String(state.score).padStart(6, '0'), 16, 34, '#fff', 16, 'left');
    text('HIGH SCORE', W / 2, 16, '#ff3b3b', 14);
    text(String(state.hi).padStart(6, '0'), W / 2, 34, '#fff', 16);
    if (state.mode !== 'title' && state.mode !== 'guide' && state.mode !== 'cheat') {
      text(state.custom ? (state.custom.label || 'LEVEL ' + (state.custom.slot + 1)) : 'WAVE ' + state.wave, W - 16, 16, '#3aa0ff', 14, 'right');
      const ht = state.custom && state.custom.diff ? state.custom.diff : TIERS[tierFor(state.wave)];
      text(ht.name, W / 2, 52, ht.color, 12);
      if (state.custom) text(state.custom.story ? 'STORY · WAVE ' + (story.wave + 1) + '/' + STORY[story.ch].waves.length + (storyEasy ? ' · ' + STORY_EASY[storyEasy].name : '') : 'MY LEVEL', 16, 52, '#ffe14a', 11, 'left');
      else text(MODES[state.gameMode].name + (state.cheat ? ' · CHEAT' : ''), 16, 52, state.cheat ? '#ff3b3b' : MODES[state.gameMode].color, 11, 'left');
      text('◆ ' + state.coins, W - 16, 34, '#ffe14a', 14, 'right');
      for (let i = 0; i < Math.min(state.lives - (player && player.alive ? 1 : 0), 6); i++) {
        ctx.drawImage(LIFE_IMG, 12 + i * 30, H - 28);
      }
      for (let i = 0; i < Math.min(state.wave, 10); i++) {
        ctx.fillStyle = '#ff3b3b'; ctx.fillRect(W - 20 - i * 14, H - 26, 8, 6);
        ctx.fillStyle = '#ffe14a'; ctx.fillRect(W - 20 - i * 14, H - 26, 2, 16);
      }
    }

    if (state.mode === 'title') { drawTitle(); return; }
    if (state.mode === 'guide') { drawGuide(); return; }
    if (state.mode === 'cheat') { drawCheats(); return; }
    if (state.mode === 'reset') { drawReset(); return; }

    const anim = Math.floor(state.frame / 20) % 2;
    for (const e of enemies) {
      const f = e.state === 'diving' ? Math.floor(state.frame / 8) % 2 : anim;
      if (e.flash > 0) { e.flash--; ctx.globalAlpha = 0.45; }
      else if (e.state === 'diving' && isMega() && megaOn('cloak') && e.y > 150 && e.y < H - 150) {
        ctx.globalAlpha = 0.08 + 0.12 * Math.abs(Math.sin(state.frame / 20 + e.col)); // cloaked
      }
      drawSprite(TYPES[e.type].frames[f], e.x, e.y, e.angle);
      ctx.globalAlpha = 1;
      if (e.hp > 1) { ctx.fillStyle = '#fff'; for (let k = 1; k < e.hp; k++) ctx.fillRect(e.x - 8 + (k - 1) * 6, e.y - 18, 4, 3); }
    }

    drawBoss();
    if (player && player.alive && (player.invuln === 0 || Math.floor(player.invuln / 5) % 2 === 0)) {
      drawSprite(PLAYER_IMG, player.x, player.y);
      if (state.up.shield > 0) {
        ctx.strokeStyle = `rgba(58,160,255,${0.5 + 0.3 * Math.sin(state.frame / 6)})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(player.x, player.y, 26, 0, Math.PI * 2); ctx.stroke();
      }
    }
    if (player && player.alive && state.up.wingman) {
      drawSprite(LIFE_IMG, clamp(player.x - 32, 12, W - 12), player.y + 4);
    }
    for (const b of bullets) {
      if (b.missile) { ctx.fillStyle = '#ffa030'; ctx.fillRect(b.x - 2.5, b.y - 2.5, 5, 5); ctx.fillStyle = '#fff'; ctx.fillRect(b.x - 1, b.y - 1, 2, 2); continue; }
      ctx.fillStyle = b.wing ? '#6cff6c' : b.pierce > 0 ? '#2ee6d6' : '#ffe14a';
      ctx.fillRect(b.x - 1, b.y - 6, 3, 12);
    }
    if (player && player.alive && state.up.orbit) for (const o of orbitOrbs()) {
      ctx.fillStyle = 'rgba(46,230,214,0.3)'; ctx.beginPath(); ctx.arc(o.x, o.y, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2ee6d6'; ctx.beginPath(); ctx.arc(o.x, o.y, 4, 0, Math.PI * 2); ctx.fill();
    }
    for (const z of zaps) {
      ctx.strokeStyle = `rgba(160,220,255,${z.life / 14})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(z.x1, z.y1);
      for (let k = 1; k < 5; k++) ctx.lineTo(z.x1 + (z.x2 - z.x1) * k / 5 + rand(-6, 6), z.y1 + (z.y2 - z.y1) * k / 5 + rand(-6, 6));
      ctx.lineTo(z.x2, z.y2); ctx.stroke();
    }
    for (const e of decoys) {
      if (state.up.scanner) ctx.globalAlpha = 0.3 + 0.15 * Math.sin(state.frame / 4); // Scanner reveals fakes
      drawSprite(TYPES[e.type].frames[Math.floor(state.frame / 8) % 2], e.x, e.y, e.angle);
      ctx.globalAlpha = 1;
      if (e.flash > 0) e.flash--;
      if (e.hp > 1 && !state.up.scanner) { ctx.fillStyle = '#fff'; for (let k = 1; k < e.hp; k++) ctx.fillRect(e.x - 8 + (k - 1) * 6, e.y - 18, 4, 3); }
    }
    for (const b of enemyBullets) {
      if (b.bomb) {
        ctx.fillStyle = '#ffa030'; ctx.fillRect(b.x - 4, b.y - 5, 8, 10);
        ctx.fillStyle = state.frame % 10 < 5 ? '#ffe14a' : '#ff3b3b'; ctx.fillRect(b.x - 2, b.y - 2, 4, 4);
        continue;
      }
      if (b.lance) { ctx.fillStyle = '#3aa0ff'; ctx.fillRect(b.x - 1, b.y - 8, 3, 16); continue; }
      ctx.fillStyle = b.homing ? '#ffa030' : (b.fake && state.up.scanner) ? '#555b6e' : '#ffffff';
      ctx.fillRect(b.x - 1.5, b.y - 4, 3, 8);
    }

    for (const p of particles) {
      ctx.globalAlpha = Math.min(1, p.life / 20);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
    }
    ctx.globalAlpha = 1;
    for (const p of popups) text(p.text, p.x, p.y, '#ffe14a', 14);

    if (state.mode === 'playing' && !state.noIntro && enemies.length && enemies.every(e => e.state === 'entering') && state.frame % 60 < 45) {
      text(state.custom ? (state.custom.label || 'LEVEL ' + (state.custom.slot + 1)) : 'WAVE ' + state.wave, W / 2, H / 2 + 40, '#3aa0ff', 24);
      const tier = TIERS[tierFor(state.wave)];
      if (!state.custom && ((state.wave - 1) % 5 === 0 && state.wave > 1 && !isMega()) || state.wave === MEGA_START) text('DIFFICULTY UP!', W / 2, H / 2 + 72, '#fff', 16);
      text(tier.name, W / 2, H / 2 + 96, tier.color, 20);
      const feat = MEGA_FEATURES.find(f => f.wave === state.wave);
      const na = state.custom ? null : NEW_ALIENS.find(a => a.wave === state.wave);
      if (na && !feat) {
        text('NEW ALIEN: ' + ALIEN_INFO[na.type].name, W / 2, H / 2 + 124, TYPES[na.type].color, 15);
        text(ALIEN_INFO[na.type].desc, W / 2, H / 2 + 144, '#fff', 10);
      } else if (feat) { text('NEW THREAT: ' + feat.name, W / 2, H / 2 + 124, '#ff9aa8', 15); text(feat.desc, W / 2, H / 2 + 144, '#fff', 10); }
      else if (isMega()) text('HARDER EVERY WAVE', W / 2, H / 2 + 124, '#ff9aa8', 13);
    }
    if (enemies.length === 0 && !boss && state.mode === 'playing') text(state.custom ? (state.custom.story ? 'WAVE CLEARED' : 'LEVEL CLEARED') : 'WAVE CLEARED', W / 2, H / 2, '#6cff6c', 24);
    if (boss && bossParts()[0].y < (boss.kind === 'mother' ? 125 : 130) && state.mode === 'playing') text('THE ' + BOSS_KINDS[boss.kind].name, W / 2, H / 2 + 40, BOSS_KINDS[boss.kind].color, 26);
    if (state.mode === 'customDone') {
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
      text('LEVEL ' + (state.custom.slot + 1) + ' CLEARED!', W / 2, H / 2 - 30, '#6cff6c', 28);
      text('SCORE ' + state.score + ' · SHIPS LEFT ' + state.lives, W / 2, H / 2 + 10, '#fff', 14);
      if (state.timer > 40) text(isTouch ? 'TAP TO GO BACK TO THE EDITOR' : 'PRESS ENTER FOR THE EDITOR', W / 2, H / 2 + 50, '#ffe14a', 13);
    }
    if (state.mode === 'playing' && player && !player.alive && state.lives > 0) text('GET READY', W / 2, H / 2 + 40, '#ffe14a', 22);
    if (state.mode === 'shop') drawShop();
    if (state.mode === 'paused') drawPauseOverlay();
    if (state.mode === 'gameover') {
      text('GAME OVER', W / 2, H / 2 - 10, '#ff3b3b', 34);
      if (state.timer > 60) text(isTouch ? 'TAP TO CONTINUE' : 'PRESS ENTER', W / 2, H / 2 + 30, '#fff', 14);
    }
    if (state.mode === 'playing') drawCutsceneOverlay();
  }

  function drawPauseOverlay() {
      ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, 0, W, H);
      text('PAUSED', W / 2, H / 2 - 50, '#fff', 30);
      const r = RESUME_RECT, g = GIVEUP_RECT;
      ctx.fillStyle = '#0f3a17'; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = '#6cff6c'; ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h);
      text(isTouch ? 'RESUME' : 'RESUME (P)', W / 2, r.y + r.h / 2, '#fff', 18);
      const fill = giveUpHold.frames / GIVEUP_FRAMES;
      ctx.fillStyle = '#2a0b12'; ctx.fillRect(g.x, g.y, g.w, g.h);
      ctx.fillStyle = '#b0203a'; ctx.fillRect(g.x, g.y, g.w * fill, g.h);
      ctx.strokeStyle = '#ff5d7c'; ctx.lineWidth = 2; ctx.strokeRect(g.x, g.y, g.w, g.h);
      text(fill > 0 ? 'KEEP HOLDING…' : 'GIVE UP', W / 2, g.y + g.h / 2, '#fff', 18);
      text(isTouch ? 'HOLD TO GIVE UP' : 'HOLD G TO GIVE UP', W / 2, g.y + g.h + 16, '#ff9aa8', 11);
      const mp = MUSIC_PAUSE;
      ctx.fillStyle = '#0b1230'; ctx.fillRect(mp.x, mp.y, mp.w, mp.h);
      ctx.strokeStyle = musicOn ? '#6cff6c' : '#5d7cff'; ctx.lineWidth = 2; ctx.strokeRect(mp.x, mp.y, mp.w, mp.h);
      text('♪ MUSIC: ' + (musicOn ? 'ON' : 'OFF') + (isTouch ? '' : ' (N)'), W / 2, mp.y + mp.h / 2, musicOn ? '#6cff6c' : '#8a94b0', 14);
  }

  const GAME_Y = 166, GAME_H = 52, GAME_W = 100;
  const gameX = i => 12 + i * (GAME_W + 8);
  function gameAt(p) {
    for (let i = 0; i < 4; i++) if (inRect(p, { x: gameX(i) - 3, y: GAME_Y - 4, w: GAME_W + 6, h: GAME_H + 8 })) return i;
    return -1;
  }

  function drawTitle() {
    text('NEBULA', W / 2, 64, '#ffe14a', 46);
    text('SWARM', W / 2, 110, '#ff3b3b', 46);
    text('CHOOSE GAME', W / 2, 150, '#3aa0ff', 14);
    const invading = state.gameType === 'invade';
    [['DEFEND', 'FLY THE SHIP', '#6cff6c'], ['INVADE', 'SEND ALIENS', '#ff7ad9'], ['STORY', '6 CHAPTERS', '#3aa0ff'], ['EDITOR', 'BUILD LEVELS', '#ffe14a']].forEach(([name, sub, c], i) => {
      const x = gameX(i), on = i < 2 && (i === 1) === invading;
      ctx.fillStyle = on ? '#1d2d6b' : '#0b1230'; ctx.fillRect(x, GAME_Y, GAME_W, GAME_H);
      ctx.strokeStyle = on ? c : '#2b3a66'; ctx.lineWidth = on ? 3 : 2; ctx.strokeRect(x, GAME_Y, GAME_W, GAME_H);
      text(name, x + GAME_W / 2, GAME_Y + 19, on ? c : '#8a94b0', 17);
      text(sub, x + GAME_W / 2, GAME_Y + 39, on ? '#fff' : '#5a6380', 9);
    });
    if (!isTouch) text('↑ ↓ TO SWITCH · S = STORY · E = EDITOR', W / 2, GAME_Y + GAME_H + 12, '#5a6380', 10);
    const anim = Math.floor(state.frame / 20) % 2;
    if (!invading) {
      text('SCORE: IN FORMATION / DIVING', W / 2, 252, '#3aa0ff', 13);
      ['commander', 'warden', 'striker', 'drone', 'guardian', 'lancer', 'bomber', 'weaver'].forEach((t, i) => {
        const x = i < 4 ? 50 : 250, y = 280 + (i % 4) * 30;
        drawSprite(TYPES[t].frames[anim], x, y);
        text(t === 'commander' ? '60 / 150-800' : TYPES[t].pts.join(' / '), x + 32, y, '#fff', 13, 'left');
      });
    } else {
      [['YOU CONTROL THE ALIENS. A BOT FLIES THE SHIP.', '#fff'],
       ['ENERGY FILLS UP OVER TIME: SPEND IT ON CARDS.', '#fff'],
       ['TAP A CARD, THEN TAP WHERE TO DROP IT.', '#fff'],
       ['DESTROY THE SHIP BEFORE THE 3:00 CLOCK RUNS OUT.', '#ffe14a']].forEach(([l, c], i) => text(l, W / 2, 250 + i * 20, c, 11));
      ['drone', 'striker', 'warden', 'commander'].forEach((t, i) => drawSprite(TYPES[t].frames[anim], W / 2 - 96 + i * 44, 350 + Math.sin(state.frame / 15 + i) * 4));
      drawSprite(PLAYER_IMG, W / 2 + 96, 356);
      text('WINS VS ' + MODES[state.gameMode].name + ' BOT: ' + invWins(), W / 2, 392, MODES[state.gameMode].color, 12);
    }

    text(invading ? 'CHOOSE BOT SKILL' : 'CHOOSE DIFFICULTY', W / 2, MODE_Y - 16, '#3aa0ff', 14);
    MODES.forEach((m, i) => {
      const x = modeX(i), on = i === state.gameMode;
      ctx.fillStyle = on ? '#1d2d6b' : '#0b1230';
      ctx.fillRect(x, MODE_Y, MODE_W, MODE_H);
      ctx.strokeStyle = on ? m.color : '#2b3a66';
      ctx.lineWidth = on ? 3 : 2;
      ctx.strokeRect(x, MODE_Y, MODE_W, MODE_H);
      text(m.name, x + MODE_W / 2, MODE_Y + MODE_H / 2 + 1, on ? m.color : '#8a94b0', m.name.length > 6 ? 12 : 14);
    });
    const cur = MODES[state.gameMode];
    text((invading ? 'BOT HAS ' + BOTS[state.gameMode].lives : cur.lives) + ' SHIPS · ' + (isTouch ? '◀ ▶ OR TAP TO CHANGE' : '← → TO CHANGE'), W / 2, MODE_Y + MODE_H + 16, '#8a94b0', 11);

    if (Math.floor(state.frame / 30) % 2 === 0) {
      text(isTouch ? 'TAP FIRE TO START' : 'PRESS ENTER TO START', W / 2, 546, '#6cff6c', 18);
    }
    // setting: text style
    const t = TEXT_TOGGLE;
    ctx.fillStyle = '#0b1230'; ctx.fillRect(t.x, t.y, t.w, t.h);
    ctx.strokeStyle = '#5d7cff'; ctx.lineWidth = 2; ctx.strokeRect(t.x, t.y, t.w, t.h);
    text('TEXT: ' + (smoothText ? 'SMOOTH' : 'PIXEL') + (isTouch ? '' : ' (T)'), t.x + t.w / 2, t.y + t.h / 2, '#fff', 12);
    const mt = MUSIC_TOGGLE;
    ctx.fillStyle = '#0b1230'; ctx.fillRect(mt.x, mt.y, mt.w, mt.h);
    ctx.strokeStyle = musicOn ? '#6cff6c' : '#5d7cff'; ctx.lineWidth = 2; ctx.strokeRect(mt.x, mt.y, mt.w, mt.h);
    text('♪ MUSIC: ' + (musicOn ? 'ON' : 'OFF') + (isTouch ? '' : ' (N)'), mt.x + mt.w / 2, mt.y + mt.h / 2, musicOn ? '#6cff6c' : '#8a94b0', 12);
    text(isTouch ? 'GUIDE BUTTON ▶ WAVES, DIFFICULTY, UPGRADES' : 'H = GUIDE: WAVES, DIFFICULTY, UPGRADES', W / 2, 566, '#3aa0ff', 11);
  }


  // ---------------------------------------------------------------- guide
  // Built from the same tables the game uses, so it stays accurate.
  const TIER_NOTES = [
    ['BASE SPEED. ALIENS ONLY SHOOT WHILE DIVING.'],
    ['ALIENS SHOOT FROM THE FORMATION TOO.', 'COMMANDERS TAKE 2 HITS.'],
    ['WARDENS TAKE 2 HITS.'],
    ['A LITTLE FASTER, A FEW MORE SHOTS.'],
    ['DIVERS FIRE 3-SHOT FANS.'],
    ['STRIKERS AND WEAVERS TAKE 2 HITS.'],
    ['ULTIMATE: HARDER EVERY WAVE, ALIENS TAKE 3+ HITS,', 'DYING COSTS AN UPGRADE, NEW THREATS (MEGA PAGE).']
  ];
  const GUIDE_PAGES = ['BASICS', 'DIFFICULTY', '5 WAVES', 'UPGRADES', 'MEGA', 'INVADE', 'ALIENS'];

  function guideLines(lines, y0, step = 17, size = 11) {
    lines.forEach((l, i) => {
      const [str, color] = Array.isArray(l) ? l : [l, '#fff'];
      text(str, 24, y0 + i * step, color, size, 'left');
    });
  }

  function drawReset() {
    ctx.fillStyle = 'rgba(0,0,0,0.9)'; ctx.fillRect(0, 0, W, H);
    if (resetHold.done) {
      text('PROGRESS DELETED', W / 2, H / 2 - 40, '#ff3b3b', 26);
      text('A FRESH START.', W / 2, H / 2, '#fff', 14);
      text(isTouch ? 'TAP TO GO BACK' : 'PRESS ANY KEY', W / 2, H / 2 + 50, '#6cff6c', 13);
      return;
    }
    text('DELETE ALL PROGRESS?', W / 2, 120, '#ff3b3b', 24);
    guideLines([
      'THIS DELETES:',
      ['  · ALL HIGH SCORES (EVERY DIFFICULTY)', '#ffc070'],
      ['  · STORY MODE CHAPTERS (BACK TO CHAPTER 1)', '#ffc070'],
      ['  · INVADE MODE WINS', '#ffc070'],
      '',
      'YOUR EDITOR LEVELS AND SETTINGS STAY.',
      ['THIS CANNOT BE UNDONE.', '#ff3b3b']
    ], 160, 20, 12);
    const r = RESET_HOLD_RECT, f = resetHold.frames / RESET_FRAMES;
    ctx.fillStyle = '#3a0b12'; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = '#c0283a'; ctx.fillRect(r.x, r.y, r.w * f, r.h);
    ctx.strokeStyle = '#ff3b3b'; ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h);
    text(isTouch ? 'HOLD TO DELETE' : 'HOLD R TO DELETE', W / 2, r.y + r.h / 2, '#fff', 16);
    text('KEEP HOLDING FOR 2 SECONDS', W / 2, r.y + r.h + 14, '#ff9aa8', 10);
    const c = RESET_CANCEL;
    ctx.fillStyle = '#0f3a17'; ctx.fillRect(c.x, c.y, c.w, c.h);
    ctx.strokeStyle = '#6cff6c'; ctx.strokeRect(c.x, c.y, c.w, c.h);
    text(isTouch ? 'CANCEL' : 'CANCEL (ESC)', W / 2, c.y + c.h / 2, '#fff', 14);
  }

  function drawGuide() {
    ctx.fillStyle = 'rgba(0,0,0,0.88)'; ctx.fillRect(0, 44, W, H - 44);
    const page = state.guidePage;
    text('GUIDE', W / 2, 70, '#ffe14a', 24);
    ctx.fillStyle = '#2a0b12'; ctx.fillRect(CHEAT_BTN.x, CHEAT_BTN.y, CHEAT_BTN.w, CHEAT_BTN.h);
    ctx.strokeStyle = '#ff5d7c'; ctx.lineWidth = 2; ctx.strokeRect(CHEAT_BTN.x, CHEAT_BTN.y, CHEAT_BTN.w, CHEAT_BTN.h);
    text(isTouch ? 'CHEATS' : 'CHEATS (C)', CHEAT_BTN.x + CHEAT_BTN.w / 2, CHEAT_BTN.y + CHEAT_BTN.h / 2 + 1, '#ff9aa8', isTouch ? 11 : 9);
    ctx.fillStyle = '#1a1405'; ctx.fillRect(RESET_BTN.x, RESET_BTN.y, RESET_BTN.w, RESET_BTN.h);
    ctx.strokeStyle = '#ffa030'; ctx.lineWidth = 2; ctx.strokeRect(RESET_BTN.x, RESET_BTN.y, RESET_BTN.w, RESET_BTN.h);
    text(isTouch ? 'RESET' : 'RESET (R)', RESET_BTN.x + RESET_BTN.w / 2, RESET_BTN.y + RESET_BTN.h / 2 + 1, '#ffc070', isTouch ? 11 : 9);
    GUIDE_PAGES.forEach((name, i) => {
      const x = 24 + i * ((W - 48) / GUIDE_PAGES.length), w = (W - 48) / GUIDE_PAGES.length - 4;
      ctx.fillStyle = i === page ? '#1d2d6b' : '#0b1230';
      ctx.fillRect(x, 88, w, 22);
      text(name, x + w / 2, 99, i === page ? '#fff' : '#8a94b0', 8);
    });

    if (page === 0) {
      guideLines([
        ['GOAL', '#3aa0ff'],
        'SHOOT EVERY ALIEN TO CLEAR THE WAVE. THEY SWAY',
        'IN FORMATION, THEN PEEL OFF AND DIVE AT YOU.',
        'DON\'T GET SHOT OR RAMMED.',
        '',
        ['CONTROLS', '#3aa0ff'],
        isTouch ? '◀ ▶ MOVE · HOLD FIRE TO KEEP SHOOTING' : 'ARROWS / A D MOVE · SPACE FIRES',
        isTouch ? 'II PAUSE · HOLD GIVE UP IN PAUSE TO QUIT' : 'P PAUSE · HOLD G IN PAUSE TO GIVE UP · M MUTE',
        '',
        ['SCORE (IN FORMATION / DIVING)', '#3aa0ff'],
        'DRONE 30/60 · STRIKER 40/80 · WARDEN 50/100',
        'COMMANDER 60/150. SHOOT ITS ESCORTS FIRST',
        'FOR 300, OR 800 IF BOTH ESCORTS ARE DOWN.',
        'BONUS SHIP AT ' + EXTRA_LIFE_AT + ' POINTS.',
        '',
        ['COINS ◆ AND THE SHOP', '#3aa0ff'],
        'KILLS EARN COINS (DIVING ALIENS AND',
        'COMMANDERS PAY MORE) PLUS A BONUS PER WAVE.',
        'AFTER EVERY WAVE THE SHOP OPENS: SPEND COINS',
        'ON UPGRADES. THEY LAST UNTIL GAME OVER.',
        '',
        ['THE LAST 6 ALIENS OF A WAVE ATTACK NONSTOP.', '#ff9aa8']
      ], 134);
    } else if (page === 1) {
      guideLines([
        ['PICK ON THE START SCREEN. EACH HAS ITS', '#8a94b0'],
        ['OWN HIGH SCORE.', '#8a94b0']
      ], 134);
      const notes = [
        'TIERS RAMP UP GENTLY.',
        'TIERS RAMP UP AT ABOUT 3/4 OF HARD.',
        'THE STANDARD GAME.',
        'STARTS TOUGHER, EVERY TIER JUMPS 30% MORE, AND LATE ALIENS GET EXTRA ARMOR.'
      ];
      MODES.forEach((m, i) => {
        const y = 186 + i * 88;
        ctx.strokeStyle = m.color; ctx.lineWidth = 2; ctx.strokeRect(20, y - 14, W - 40, 78);
        text(m.name, 32, y + 2, m.color, 16, 'left');
        text(m.lives + ' SHIPS', W - 32, y + 2, '#fff', 12, 'right');
        const coin = m.coins === 1 ? 'NORMAL COINS' : (m.coins > 1 ? '+' : '') + Math.round((m.coins - 1) * 100) + '% COINS';
        text(coin, W - 32, y + 20, '#ffe14a', 11, 'right');
        const words = notes[i].split(' '); let line = '', ly = y + 22;
        for (const wd of words) {
          if ((line + ' ' + wd).trim().length > 36) { text(line.trim(), 32, ly, '#fff', 11, 'left'); ly += 15; line = ''; }
          line += ' ' + wd;
        }
        text(line.trim(), 32, ly, '#fff', 11, 'left');
      });
    } else if (page === 2) {
      guideLines([
        ['EVERY 5 WAVES THE GAME GOES UP ONE TIER:', '#8a94b0'],
        ['ALIENS DIVE FASTER, MORE OFTEN, IN BIGGER', '#8a94b0'],
        ['GROUPS, AND SHOOT MORE AND FASTER. NEW TIERS', '#8a94b0'],
        ['ALSO UNLOCK A NEW UPGRADE IN THE SHOP.', '#8a94b0']
      ], 130, 15);
      TIERS.forEach((t, i) => {
        const y = 196 + i * 46;
        const waves = i === TIERS.length - 1 ? 'WAVE ' + (i * 5 + 1) + '+' : 'WAVES ' + (i * 5 + 1) + '-' + (i * 5 + 5);
        text(waves, 24, y, '#8a94b0', 11, 'left');
        text(t.name, 120, y, t.color, 14, 'left');
        const unlocks = SHOP.filter(it => it.tier === i && i > 0);
        if (unlocks.length) text('NEW: ' + (unlocks.length > 1 ? unlocks.length + ' UPGRADES' : unlocks[0].name), W - 24, y, '#ff7ad9', 11, 'right');
        TIER_NOTES[i].forEach((n, k) => text(n, 120, y + 15 + k * 12, '#fff', 9, 'left'));
      });
      text('EASY/MEDIUM: SMALLER STEPS · SUPER HARD: BIGGER', W / 2, 530, '#ffe14a', 10);
    } else if (page === 3) {
      text('PRICE FOR EACH LEVEL · UNLOCKS AT', W / 2, 128, '#8a94b0', 11);
      SHOP.forEach((it, i) => {
        const y = 150 + i * 29;
        const prices = [];
        const maxShown = it.id === 'life' ? 1 : it.max;
        for (let l = 0; l < maxShown; l++) prices.push(it.cost(l));
        text(it.name, 24, y, '#fff', 12, 'left');
        text('◆ ' + prices.join(' / '), W - 24, y, '#ffe14a', 11, 'right');
        const when = it.tier === 0 ? 'FROM THE START' : TIERS[it.tier].name + ' (WAVE ' + (it.tier * 5 + 1) + ')';
        text(it.desc + ' · ' + when, 24, y + 12, it.tier === 6 ? '#ff2a2a' : it.tier ? '#ff7ad9' : '#8a94b0', 8, 'left');
      });
    } else if (page === 6) {
      const anim = Math.floor(state.frame / 20) % 2;
      ED_TYPES.forEach((t, i) => {
        const y = 132 + i * 46, info = ALIEN_INFO[t];
        drawSprite(TYPES[t].frames[anim], 42, y + 6);
        text(info.name, 72, y, TYPES[t].color, 13, 'left');
        text(TYPES[t].pts.join(' / ') + ' PTS', W - 24, y, '#fff', 11, 'right');
        text(info.desc, 72, y + 14, '#fff', 9, 'left');
        text(info.wave > 1 ? 'JOINS AT WAVE ' + info.wave : 'FROM WAVE 1', W - 24, y + 14, '#8a94b0', 9, 'right');
      });
      text('BUILD YOUR OWN WAVES: START SCREEN ▶ EDITOR', W / 2, 512, '#ffe14a', 10);
    } else if (page === 5) {
      text('INVADE MODE', W / 2, 130, '#ff7ad9', 18);
      guideLines([
        'PICK INVADE ON THE START SCREEN: YOU SEND',
        'THE ALIENS AND A BOT FLIES THE SHIP. DESTROY',
        'ALL ITS SHIPS BEFORE THE 3:00 CLOCK RUNS OUT.',
        ['BOT SHIPS: ' + MODES.map((m, i) => m.name + ' ' + BOTS[i].lives).join(' · '), '#8a94b0'],
        ['ENERGY +1 EVERY ' + (INV_REGEN / 60).toFixed(1) + 'S (MAX 10), x2 IN THE LAST MINUTE.', '#d050ff'],
        'TAP A CARD, THEN TAP OR DRAG WHERE TO DROP IT.',
        ['THE SHIP GETS A NEW UPGRADE EVERY 20S: THRUSTERS,', '#ff9aa8'],
        ['TWIN, SHIELD, RAPID, SPREAD, WINGMAN, PIERCER, MAX.', '#ff9aa8']
      ], 154, 15, 10);
      CARDS.forEach((c, i) => {
        const y = 290 + i * 28;
        text(String(c.cost), 30, y + 5, '#d050ff', 14);
        text(c.name, 48, y, '#fff', 12, 'left');
        text(c.desc, 48, y + 12, '#8a94b0', 9, 'left');
      });
    } else {
      text('MEGA INSANE · WAVE ' + MEGA_START + '+', W / 2, 132, '#ff2a2a', 18);
      guideLines([
        ['NO MORE 5-WAVE STEPS: IT GETS HARDER EVERY', '#fff'],
        ['SINGLE WAVE, FOREVER. WHEN YOU DIE YOU', '#fff'],
        ['RESPAWN INSTANTLY. KILLS PAY DOUBLE COINS.', '#fff'],
        ['MAX 3 SHIPS. SHIELD + PHOENIX REFILL EVERY 3 WAVES.', '#ff9aa8'],
        ['NEW THREATS, ONE AT A TIME:', '#3aa0ff']
      ], 160, 16);
      MEGA_FEATURES.forEach((f, i) => {
        const y = 256 + i * 38;
        text('WAVE ' + f.wave, 24, y, '#8a94b0', 11, 'left');
        text(f.name, 100, y, '#ff9aa8', 13, 'left');
        text(f.desc, 100, y + 15, '#fff', 8, 'left');
      });
      text('3 NEW UPGRADES IN THE SHOP:', 24, 456, '#3aa0ff', 11, 'left');
      SHOP.filter(it => it.tier === 6).forEach((it, i) => {
        const y = 476 + i * 18;
        text(it.name, 24, y, '#fff', 11, 'left');
        text(it.desc, 130, y, '#8a94b0', 8, 'left');
        text('◆ ' + it.cost(0), W - 24, y, '#ffe14a', 11, 'right');
      });
    }
    text((isTouch ? '◀ ▶ OR TAP: PAGES · CLOSE BUTTON: EXIT' : '← → PAGES · ESC CLOSE') + '   ' + (page + 1) + '/' + GUIDE_PAGES.length, W / 2, H - 14, '#3aa0ff', 11);
  }

  // ---------------------------------------------------------------- main loop
  const STEP = 1000 / 60;
  let last = performance.now(), acc = 0;
  // The II button doubles as the guide button on the start screen: label it so.
  const pauseBtn = document.getElementById('pause');
  function syncPauseLabel() {
    const label = state.mode === 'title' ? 'GUIDE' : state.mode === 'guide' ? 'CLOSE' : state.mode === 'cheat' ? 'BACK' : 'II';
    if (pauseBtn && pauseBtn.textContent !== label) {
      pauseBtn.textContent = label;
      pauseBtn.classList.toggle('word', label !== 'II');
    }
  }

  function loop(now) {
    acc += Math.min(now - last, 250);
    last = now;
    while (acc >= STEP) { update(); acc -= STEP; }
    syncPauseLabel();
    draw();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // Small hook for automated tests.
  window.__nebula = { eb: () => enemyBullets, state, input, update, draw, startGame, shopTap, SHOP, get enemies() { return enemies; }, get player() { return player; }, startInvade, playCard, deploy, get inv() { return inv; }, get units() { return units; }, BOTS, CARDS, openEditor, startCustom, levels, ed, waveLayout, leaveShop, openCheats, cheatPress, openStoryMenu, startChapter, storyTap, STORY, story, get boss() { return boss; }, get bullets() { return bullets; }, get enemyBullets() { return enemyBullets; }, resetHold, openReset, difficulty, effTier, toggleMusic, cs, playCutscene, endCutscene };
})();
