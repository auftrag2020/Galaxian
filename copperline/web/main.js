'use strict';
// ---- Start, the loop, and the start screen ----
const Main = {
  async boot() {
    try { await Promise.all(['800 40px "Barlow Condensed"', '700 20px "Barlow Condensed"'].map(f => document.fonts.load(f))); } catch (e) { /* the fallback font is fine */ }
    Gfx.init($('gl')); City.build(); Cars.init(); People.init(); Fx.init(); Glow.init(); Pickups.init(); Game.s = FRESH(); Player.init(); Game.init(); Hud.init(); Input.init(); U.uT.value = 5; this.toTitle(); $('load').classList.add('done'); requestAnimationFrame(t => { this.last = t; this.loop(t); });
  },
  toTitle() { Game.mode = 'title'; Game.s = store.get('save', null) || FRESH(); this.reset(); Hero.hidden = true; Game.s.hour = 17.75; Game.s.wet = 0; Hero.x = -40; Hero.z = 380; Hero.y = 0.2; document.body.classList.remove('play'); Menu.title(); },
  reset() { Police.clear(); if (Police.heli) { Police.heli.keep = false; Police.heli = null; } Hero.car = null; for (const c of Cars.list.slice()) Cars.drop(c); for (const p of People.list) if (p !== Hero) p.gone = true; for (const s of City.spots) s.v = null; Pickups.list = []; Hud.big(); Hero.fall = Hero.tumble = 0; Hero.mode = 'walk'; Hero.aim = 0; Player.lost = false; Player.wait = false; City.seen[0] = 1e9; },
  start(sv) {
    $('title').hidden = true; Hud.fade(() => { const s = Game.s = Object.assign(FRESH(), sv ? store.get('save', sv) : {}); this.reset(); Cam.cut = null; Hero.hidden = false; Game.mode = 'play'; document.body.classList.add('play'); Hero.hp = Math.max(25, s.hp); Player.dress(); Player.mags = {}; Hero.gun = s.gun; Game.wetT = 150; Game.weather = s.wet > 0.5 ? 1 : 0; Game.gullsOn(); this.toys(); if (sv && s.at) Player.place(s.at[0], s.at[1], s.at[2], s.at[3] + 0.5); else if (sv) { const h = Game.place('home'); Player.place(h.x, h.z, 0); } Hud.last = {}; Hud.gun(); if (!s.done.length) { const a = MISSIONS[0].at(); Player.place(a[0], a[1], 0); Story.begin(MISSIONS[0]); setTimeout(() => Tips.once('start'), 22000); } });
  },
  toys() { for (const o of Game.s.toys || []) { if (Cars.list.some(c => c.mine === o.id)) continue; const [x, z, r] = o.type === 'heli' ? [476, 4, -Math.PI / 2] : [-108, 480 + 22, 0], v = Cars.make(o.type, x, z, r, { color: o.color }); v.color = o.color; v.mine = o.id; } },
  loop(t) { requestAnimationFrame(q => this.loop(q)); const raw = Math.min(0.25, (t - this.last) / 1000); this.last = t; if (this.stop || document.hidden) return; Gfx.watch(raw); this.frame(Math.min(raw, 0.05)); },
  frame(dt) {
    Input.gamepad(dt); if (Input.take('back')) Menu.back(); const run = Game.mode === 'play' && !Game.paused; if (run && !Game.cut) { if (Input.take('map')) { if (!Player.lost) Menu.map(); } else if (Input.take('phone')) Menu.open(); } else if (Game.cut && (Input.take('jump') || Input.take('ok') || Input.take('use'))) Story.tap();
    if (Game.mode === 'title') this.titleCam(dt); else if (!Menu.up && Cam.cut && Cam.cut.menu) Cam.cut = null;
    if (run || Game.mode === 'title') { U.uT.value += dt; const n = dt > 0.027 ? 2 : 1; for (let k = 0; k < n; k++) this.step(dt / n); }
    if (!Game.s) return; Game.drawMarks(); Cam.cut && Menu.up && Cam.cut.menu || run || Game.mode === 'title' ? Cam.update(dt) : (Input.lx = Input.ly = 0); Gfx.focus = Game.mode === 'title' || Game.cut ? null : Hero; const f = Gfx.cam.position; if (!Game.focusOff) City.update(Game.cut || Game.mode === 'title' ? f.x : Hero.x, Game.cut || Game.mode === 'title' ? f.z : Hero.z, U.uT.value, dt);
    Gfx.daylight(Game.s.hour, Game.s.wet); this.beams(); Cars.render(); People.render(Game.paused && Cam.cut ? dt : run || Game.mode === 'title' ? dt : 0); Pickups.render(); Glow.render(); Fx.render(run ? dt : 0); if (Game.mode === 'play') Hud.update(dt); Snd.update(dt); const c = Hero.car; Gfx.draw(c && !Game.cut && Game.mode === 'play' ? clamp((Cars.speed(c) - 34) / 28, 0, 1) * 0.7 + (c.nitro ? 0.5 : 0) : 0);
  },
  step(dt) {
    if (Game.mode === 'play') { Game.update(dt); Story.update(dt); Job.update(dt); if (Job.tickRace && Job.on) Job.tickRace(dt); if (!Game.cut) Player.control(dt); else { Hero.v = 0; if (!Hero.car) People.step(Hero, 0, 0, dt); } } Traffic.update(dt); if (Game.mode === 'play') { if (!Game.cut) Police.update(dt); Combat.update(dt); Pickups.update(dt); } Cars.update(dt); if (Hero.car) { const c = Hero.car; Hero.x = c.x; Hero.y = c.y; Hero.z = c.z; Hero.rot = c.rot; } Fx.update(dt); Input.hit.jump = false; if (People.list.some(p => p.gone)) People.list = People.list.filter(p => !p.gone);
  },
  beams() { const c = Hero.car, p = U.uHeadP.value; if (c && !c.dead && U.uNight.value > 0.05 && Game.mode === 'play') { const s = Math.sin(c.rot), q = Math.cos(c.rot); p.set(c.x + s * c.s.size[1], c.ry + 0.8, c.z + q * c.s.size[1], 1); U.uHeadD.value.set(s, c.s.kind === 'heli' ? -0.5 : -0.07 - Math.sin(c.pitch), q).normalize(); } else p.w = 0; if (U.uNight.value > 0.3) { const f = Gfx.cam.position; for (const v of Cars.list) if (v.driver && !v.dead && v.s.kind !== 'heli' && dist2(v.x, v.z, f.x, f.z) < 150) { const s = Math.sin(v.rot), q = Math.cos(v.rot), w = v.s.size[0] * 0.68, l = v.s.size[1]; const front = (f.x - v.x) * s + (f.z - v.z) * q > 0; for (const e of v.s.kind === 'bike' ? [0] : [1, -1]) front ? Fx.halo(v.x + s * (l + 0.1) + q * w * e, v.ry + 0.65, v.z + q * (l + 0.1) - s * w * e, 1.3, '#ffe8c0', 0.55 * U.uNight.value) : Fx.halo(v.x - s * (l + 0.1) + q * w * e, v.ry + 0.75, v.z - q * (l + 0.1) - s * w * e, 0.7, '#ff2a1a', 0.4 * U.uNight.value); } } },
  titleCam(dt) { this.tt = (this.tt || 0) + dt; const a = this.tt * 0.018, x = -190 + Math.sin(a) * 60, z = 560 - Math.cos(a) * 18; Cam.cut = { t: 9, dur: 1, from: [x, 15 + Math.sin(a * 2) * 3, z], look: [10 + Math.sin(a) * 40, 36, 60], fov: 46 }; },
};
window.mobileBack = () => { if (Game.mode === 'title' && !Menu.up) return false; Menu.back(); return true; };
window.saveNow = () => { if (Game.mode === 'play') { Game.save(); if (!Game.paused && !Game.cut) Menu.open(); } Snd.pause(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) window.saveNow(); else Snd.resume(); });
Main.boot();
