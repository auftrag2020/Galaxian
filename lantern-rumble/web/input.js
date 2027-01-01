'use strict';
// Two thumbs on a phone, or keys and a mouse, or a game controller. Everything ends up in Input.move and Game.fire().
const Input = (() => {
  const st = { mx: 0, mz: 0, aim: null, sup: false }, keys = {}, mouse = { x: 0, y: 0, on: false }, sticks = {}; let el = {}, padHeld = {};
  const KEY = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  const put = (n, x, y) => { n.style.transform = `translate(${x}px,${y}px)`; };
  function init() {
    el = { layer: $('touch'), move: $('stMove'), fire: $('stFire'), sup: $('stSup') };
    const base = k => { const r = el[k].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width / 2]; };
    el.layer.addEventListener('pointerdown', e => { if (!Game.live()) return; Snd.init(); e.preventDefault(); if (e.pointerType === 'mouse') { buttons(e); return; } mouse.on = false; document.body.classList.remove('mouse');
      const s = base('sup'), near = hyp(e.clientX - s[0], e.clientY - s[1]) < s[2] * 1.35, k = e.clientX < innerWidth * 0.42 ? 'move' : near && Game.me.sup >= 1 ? 'sup' : 'fire'; if (sticks[k]) return; const b = base(k), float = k === 'move' || (k === 'fire' && hyp(e.clientX - b[0], e.clientY - b[1]) > b[2]); sticks[k] = { id: e.pointerId, x: float ? e.clientX : b[0], y: float ? e.clientY : b[1], r: b[2], dx: 0, dy: 0, far: false }; if (float) put(el[k], e.clientX - b[0], e.clientY - b[1]); el[k].classList.add('on'); try { el.layer.setPointerCapture(e.pointerId); } catch (x) { /* already gone */ } move(e); });
    // A second mouse button only shows up as a move, so read which buttons are down every time.
    function buttons(e) { mouse.on = true; mouse.x = e.clientX; mouse.y = e.clientY; document.body.classList.add('mouse'); const l = !!(e.buttons & 1), r = !!(e.buttons & 2); if (Game.live()) { if (l && !mouse.fire) mouse.tap = true; if (r && !mouse.right) mouse.sup = true; } mouse.fire = l && (mouse.fire || Game.live()); mouse.right = r; }
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) document.body.classList.add('mouse');
    const find = e => Object.keys(sticks).find(k => sticks[k] && sticks[k].id === e.pointerId);
    function move(e) { if (e.pointerType === 'mouse') { buttons(e); return; } const k = find(e); if (!k) return; const s = sticks[k], R2 = s.r * 0.8; let dx = e.clientX - s.x, dy = e.clientY - s.y; const d = hyp(dx, dy); if (d > R2) { dx *= R2 / d; dy *= R2 / d; } s.dx = dx / R2; s.dy = dy / R2; if (d > s.r * 0.35) s.far = true; put(el[k].firstElementChild, dx, dy); }
    el.layer.addEventListener('pointermove', move);
    const up = cancel => e => { if (e.pointerType === 'mouse') { buttons(e); return; } const k = find(e); if (!k) return; const s = sticks[k]; sticks[k] = null; el[k].classList.remove('on'); put(el[k], 0, 0); put(el[k].firstElementChild, 0, 0); if (k === 'move' || cancel || !Game.live()) return; const d = hyp(s.dx, s.dy); if (!s.far) Game.fire(k === 'sup', null); else if (d > 0.3) Game.fire(k === 'sup', { x: s.dx / d, z: s.dy / d, k: (d - 0.3) / 0.7 }); };
    el.layer.addEventListener('pointerup', up(false)); el.layer.addEventListener('pointercancel', up(true)); addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('keydown', e => { if (e.repeat) return; keys[e.code] = true; if (e.code === 'Escape' || e.code === 'KeyP') window.mobileBack(); if (Game.live()) { if (e.code === 'Space' || e.code === 'KeyE') { e.preventDefault(); mouse.sup = true; } if (e.code === 'KeyF' || e.code === 'KeyJ') mouse.key = true; if (KEY[e.code]) e.preventDefault(); } }); addEventListener('keyup', e => { keys[e.code] = false; }); addEventListener('blur', reset);
  }
  function reset() { for (const k in keys) keys[k] = false; for (const k of ['move', 'fire', 'sup']) { sticks[k] = null; if (el[k]) { el[k].classList.remove('on'); put(el[k], 0, 0); put(el[k].firstElementChild, 0, 0); } } mouse.fire = mouse.sup = mouse.tap = mouse.key = false; st.aim = null; st.mx = st.mz = 0; }
  function pad() { const p = navigator.getGamepads && [...navigator.getGamepads()].find(q => q && q.connected); if (!p) return; const x = p.axes[0] || 0, y = p.axes[1] || 0, u = p.axes[2] || 0, v = p.axes[3] || 0; if (hyp(x, y) > 0.2) { st.mx = x; st.mz = y; } const d = hyp(u, v), hold = d > 0.35; if (hold) { st.aim = { x: u / d, z: v / d, k: d }; padHeld.dir = st.aim; } const on = i => p.buttons[i] && p.buttons[i].pressed; for (const [i, s] of [[7, false], [5, false], [0, false], [6, true], [4, true], [3, true]]) { if (on(i) && !padHeld[i]) Game.fire(s, hold ? { ...padHeld.dir, k: 0.7 } : null); padHeld[i] = on(i); } if (on(9) && !padHeld[9]) window.mobileBack(); padHeld[9] = on(9); }
  function read() { // once a frame
    let x = 0, z = 0; for (const k in KEY) if (keys[k]) { x += KEY[k][0]; z += KEY[k][1]; } const s = sticks.move; if (s) { const d = hyp(s.dx, s.dy); if (d > 0.14) { x = s.dx / Math.max(d, 0.75); z = s.dy / Math.max(d, 0.75); } } st.mx = x; st.mz = z; st.aim = null; st.sup = false; const q = sticks.sup || sticks.fire; if (q && q.far) { const d = hyp(q.dx, q.dy); if (d > 0.3) { st.aim = { x: q.dx / d, z: q.dy / d, k: (d - 0.3) / 0.7 }; st.sup = q === sticks.sup; } }
    const held = keys.KeyF || keys.KeyJ; if (Game.live()) { if (mouse.key) { mouse.key = false; Game.fire(false, null); } else if (held) Game.fire(false, null, true); if (mouse.sup && !mouse.on) { mouse.sup = false; Game.fire(true, null); } }
    if (mouse.on && Game.live()) { const w = Gfx.pick(mouse.x, mouse.y), f = Game.me, dx = w[0] - f.x, dz = w[1] - f.z, d = hyp(dx, dz) || 1, a = { x: dx / d, z: dz / d, d }; st.aim = a; if (mouse.tap) { mouse.tap = false; Game.fire(false, a); } else if (mouse.fire) Game.fire(false, a, true); if (mouse.sup) { mouse.sup = false; Game.fire(true, a); } } pad(); return st;
  }
  return { init, read, reset, st };
})();
