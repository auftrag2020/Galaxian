// Touch controls for IRON CIRCLE. Loaded after the game engine, so it can read the
// engine's globals (game, keys, mouse, save, activePage, isReplayPlaying ...).
// Inputs go through the same keyboard events and mouse state the desktop
// controls use, so replays and every game rule keep working unchanged.
(function () {
  'use strict';
  if (!window.MOBILE_TOUCH) return;

  var root = document.documentElement;
  var shell = document.querySelector('.arena-shell');
  var canvas = document.getElementById('gameCanvas');
  if (!shell || !canvas) return;

  // ---------- Build the overlay ----------
  var wrap = document.createElement('div');
  wrap.id = 'mbControls';
  wrap.innerHTML =
    '<div class="zone" id="mbMoveZone"></div>' +
    '<div class="zone" id="mbAimZone"></div>' +
    '<div class="mb-stick" id="mbMoveStick"><i></i></div>' +
    '<div class="mb-stick aim" id="mbAimStick"><i></i></div>' +
    '<div id="mbHud"><div class="bar hp"><span id="mbHp"></span></div>' +
    '<div class="bar sh"><span id="mbSh"></span></div><div class="txt" id="mbHudTxt"></div></div>' +
    '<div id="mbButtons">' +
    '<button data-ability="0"></button>' +
    '<button data-ability="1"></button>' +
    '<button data-ability="2"></button>' +
    '<button data-key="KeyC"><b>▦</b>WALL</button>' +
    '<button data-key="KeyV"><b>✸</b>MINE</button>' +
    '<button data-weapon="1"><b>⇄</b><small id="mbWpnName">WEAPON</small></button>' +
    '<button data-key="KeyR"><b>↻</b><small id="mbAmmo">RELOAD</small></button>' +
    '<button data-hold="ShiftLeft" class="boost"><b>»</b>BOOST</button>' +
    '<button data-key="Space" class="super"><b>✦</b><small id="mbSuper">SUPER</small></button>' +
    '</div>';
  // Keep the controls under the pause / end / perk overlays.
  var firstOverlay = shell.querySelector('.overlay');
  shell.insertBefore(wrap, firstOverlay || null);

  var $ = function (id) { return document.getElementById(id); };
  var moveZone = $('mbMoveZone'), aimZone = $('mbAimZone');
  var moveStick = $('mbMoveStick'), aimStick = $('mbAimStick');
  var STICK_R = 54;

  // ---------- Engine helpers ----------
  function g() { try { return game; } catch (e) { return null; } }
  function replaying() { try { return !!isReplayPlaying; } catch (e) { return false; } }
  function page() { try { return activePage; } catch (e) { return ''; } }

  function key(code, down) {
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code: code, bubbles: true }));
  }
  function tapKey(code) { key(code, true); setTimeout(function () { key(code, false); }, 60); }

  var held = {};
  function setHeld(code, on) {
    if (!!held[code] === on) return;
    held[code] = on;
    key(code, on);
  }

  function record(type, code, extra) {
    try { if (typeof recordReplayInput === 'function') recordReplayInput(type, code, extra); } catch (e) {}
  }

  // ---------- Movement stick ----------
  var move = null; // {id, ox, oy}
  function placeStick(el, x, y, dx, dy) {
    var r = shell.getBoundingClientRect();
    el.style.left = (x - r.left) + 'px';
    el.style.top = (y - r.top) + 'px';
    el.firstChild.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  }
  function restStick(el, side) {
    var r = shell.getBoundingClientRect();
    var x = side === 'left' ? r.left + 110 : r.right - 230;
    placeStick(el, x, r.bottom - 100, 0, 0);
    el.classList.remove('active', 'firing');
  }
  function stickVector(s, x, y) {
    var dx = x - s.ox, dy = y - s.oy, d = Math.hypot(dx, dy);
    if (d > STICK_R) { dx *= STICK_R / d; dy *= STICK_R / d; d = STICK_R; }
    return { dx: dx, dy: dy, m: d / STICK_R };
  }
  function applyMove(v) {
    var nx = v.dx / STICK_R, ny = v.dy / STICK_R, t = 0.38;
    var active = v.m > 0.2;
    setHeld('KeyW', active && ny < -t);
    setHeld('KeyS', active && ny > t);
    setHeld('KeyA', active && nx < -t);
    setHeld('KeyD', active && nx > t);
  }
  moveZone.addEventListener('pointerdown', function (e) {
    if (move) return;
    e.preventDefault();
    moveZone.setPointerCapture(e.pointerId);
    move = { id: e.pointerId, ox: e.clientX, oy: e.clientY };
    moveStick.classList.add('active');
    placeStick(moveStick, e.clientX, e.clientY, 0, 0);
  });
  moveZone.addEventListener('pointermove', function (e) {
    if (!move || e.pointerId !== move.id) return;
    var v = stickVector(move, e.clientX, e.clientY);
    // Let the stick follow the thumb when dragged far past the rim.
    var far = Math.hypot(e.clientX - move.ox, e.clientY - move.oy);
    if (far > STICK_R * 1.6) {
      var k = (far - STICK_R) / far;
      move.ox += (e.clientX - move.ox) * k; move.oy += (e.clientY - move.oy) * k;
      v = stickVector(move, e.clientX, e.clientY);
    }
    placeStick(moveStick, move.ox, move.oy, v.dx, v.dy);
    applyMove(v);
  });
  function endMove(e) {
    if (!move || (e && e.pointerId !== move.id)) return;
    move = null;
    applyMove({ dx: 0, dy: 0, m: 0 });
    restStick(moveStick, 'left');
  }
  moveZone.addEventListener('pointerup', endMove);
  moveZone.addEventListener('pointercancel', endMove);

  // ---------- Aim / fire stick ----------
  var aim = null;       // {id, ox, oy, t0, moved}
  var aimDir = { x: 1, y: 0, m: 0.5 };
  var firing = false, tapFireUntil = 0, lastAimRec = 0;

  function setFiring(on) {
    if (firing === on) return;
    firing = on;
    mouse.down = on;
    record(on ? 'mouseDown' : 'mouseUp', '0', { x: mouse.x / canvas.width, y: mouse.y / canvas.height });
    aimStick.classList.toggle('firing', on);
  }
  function updateAimPoint() {
    var gm = g();
    if (!gm || !gm.p || !gm.camera) return;
    var reach = 150 + 280 * aimDir.m;
    var px = gm.p.x - gm.camera.x, py = gm.p.y - gm.camera.y;
    mouse.x = px + aimDir.x * reach;
    mouse.y = py + aimDir.y * reach;
    var now = performance.now();
    if (now - lastAimRec > 80) {
      lastAimRec = now;
      var ax = Math.min(1, Math.max(0, mouse.x / canvas.width)), ay = Math.min(1, Math.max(0, mouse.y / canvas.height));
      record('aim', '', { x: ax, y: ay });
    }
  }
  aimZone.addEventListener('pointerdown', function (e) {
    if (aim) return;
    e.preventDefault();
    aimZone.setPointerCapture(e.pointerId);
    aim = { id: e.pointerId, ox: e.clientX, oy: e.clientY, t0: performance.now(), moved: false };
    aimStick.classList.add('active');
    placeStick(aimStick, e.clientX, e.clientY, 0, 0);
  });
  aimZone.addEventListener('pointermove', function (e) {
    if (!aim || e.pointerId !== aim.id) return;
    var v = stickVector(aim, e.clientX, e.clientY);
    placeStick(aimStick, aim.ox, aim.oy, v.dx, v.dy);
    if (v.m > 0.25) {
      aim.moved = true;
      var d = Math.hypot(v.dx, v.dy) || 1;
      aimDir = { x: v.dx / d, y: v.dy / d, m: v.m };
      setFiring(true);
    } else {
      setFiring(false);
    }
  });
  function endAim(e) {
    if (!aim || (e && e.pointerId !== aim.id)) return;
    var quickTap = !aim.moved && performance.now() - aim.t0 < 260;
    aim = null;
    setFiring(false);
    restStick(aimStick, 'right');
    // A quick tap fires one burst the way the turret already points.
    if (quickTap && e && e.type === 'pointerup') { tapFireUntil = performance.now() + 140; setFiring(true); }
  }
  aimZone.addEventListener('pointerup', endAim);
  aimZone.addEventListener('pointercancel', endAim);

  // ---------- Action buttons ----------
  var buttons = Array.prototype.slice.call(wrap.querySelectorAll('#mbButtons button'));
  buttons.forEach(function (b) {
    b.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      b.classList.add('down');
      if (b.dataset.hold) { b.setPointerCapture(e.pointerId); setHeld(b.dataset.hold, true); return; }
      if (b.dataset.key) { tapKey(b.dataset.key); return; }
      if (b.dataset.ability) { tapKey(['KeyQ', 'KeyE', 'KeyF'][+b.dataset.ability]); return; }
      if (b.dataset.weapon) { nextWeapon(); return; }
    });
    function up() {
      b.classList.remove('down');
      if (b.dataset.hold) setHeld(b.dataset.hold, false);
    }
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('pointerleave', function () { b.classList.remove('down'); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });

  function nextWeapon() {
    var gm = g();
    if (!gm || !gm.weaponSlots) return;
    var count = gm.petSniperEnabled ? 4 : 3, cur = gm.weaponSlot || 0;
    for (var i = 1; i <= count; i++) {
      var s = (cur + i) % count;
      if (s === 3 ? gm.petSniperEnabled : gm.weaponSlots[s]) { tapKey('Digit' + (s + 1)); return; }
    }
  }

  // ---------- Release everything when the controls go away ----------
  function releaseAll() {
    Object.keys(held).forEach(function (c) { setHeld(c, false); });
    if (firing) setFiring(false);
    move = null; aim = null;
    restStick(moveStick, 'left'); restStick(aimStick, 'right');
    buttons.forEach(function (b) { b.classList.remove('down'); });
  }
  window.addEventListener('blur', releaseAll);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      releaseAll();
      var gm = g();
      if (gm && gm.running && !gm.paused && typeof pauseGame === 'function') pauseGame();
    }
  });

  // ---------- HUD + button labels ----------
  var ABIL = (function () { try { return ABILITIES; } catch (e) { return []; } })();
  var lastLabels = '';
  function short(name) { return String(name || '').split(/[\s·-]+/)[0].slice(0, 8); }

  function refreshHud(gm) {
    var p = gm.p;
    if (!p) return;
    $('mbHp').style.width = Math.max(0, Math.min(100, p.hp / p.maxHp * 100)) + '%';
    $('mbSh').style.width = p.maxShield > 0 ? Math.max(0, Math.min(100, p.shield / p.maxShield * 100)) + '%' : '0%';
    $('mbHudTxt').textContent = 'HULL ' + Math.max(0, Math.ceil(p.hp)) + ' · SHIELD ' + Math.max(0, Math.ceil(p.shield || 0));

    var abilities = (typeof save !== 'undefined' && save.abilities) || [];
    var labels = abilities.join(',') + '|' + p.weapon;
    if (labels !== lastLabels) {
      lastLabels = labels;
      buttons.forEach(function (b) {
        if (!b.dataset.ability) return;
        var id = abilities[+b.dataset.ability], a = ABIL.find(function (x) { return x.id === id; });
        b.innerHTML = '<b>' + (a ? a.icon : '·') + '</b><small>' + (a ? short(a.name) : 'EMPTY') + '</small><span class="cd" hidden></span>';
      });
      try { $('mbWpnName').textContent = short(weaponById(p.weapon, true).name); } catch (e) {}
    }
    buttons.forEach(function (b) {
      if (!b.dataset.ability) return;
      var id = abilities[+b.dataset.ability], cd = gm.abilities && id ? gm.abilities[id] : 0, el = b.querySelector('.cd');
      if (!el) return;
      if (cd > 0) { el.hidden = false; el.textContent = Math.ceil(cd); b.classList.add('cool'); }
      else { el.hidden = true; b.classList.remove('cool'); }
    });
    try {
      var am = ammoStateFor(p, p.weapon);
      $('mbAmmo').textContent = am.reloading ? 'LOADING' : (am.mag + '/' + am.reserve);
    } catch (e) {}
    var sc = Math.floor(gm.superCharge || 0), cool = gm.superCooldownRemaining || 0;
    $('mbSuper').textContent = cool > 0 ? Math.ceil(cool) + 's' : sc + '%';
    wrap.querySelector('.super').classList.toggle('ready', sc >= 100 && cool <= 0);
  }

  // ---------- Battle map ----------
  var mini = document.getElementById('miniMap'), miniHome = mini && mini.parentNode, miniNext = mini && mini.nextSibling;
  function moveMiniMap(battle) {
    if (!mini) return;
    if (battle) { shell.insertBefore(mini, wrap); mini.classList.add('mb-mini'); }
    else { miniHome.insertBefore(mini, miniNext); mini.classList.remove('mb-mini'); }
  }

  // ---------- Main loop: show / hide, keep aim locked to the tank ----------
  var wasOn = false, wasBattle = false;
  function frame() {
    var gm = g(), battle = page() === 'battle' && !!gm;
    if (battle !== wasBattle) {
      wasBattle = battle;
      root.classList.toggle('mb-battle', battle);
      if (battle) window.scrollTo(0, 0);
      moveMiniMap(battle);
    }
    var on = battle && gm.running && !gm.paused && !gm.ending && !replaying() && !gm.customSpectator;
    if (on !== wasOn) {
      wasOn = on;
      wrap.classList.toggle('on', on);
      if (!on) releaseAll(); else { restStick(moveStick, 'left'); restStick(aimStick, 'right'); }
    }
    if (on) {
      if (firing && !aim && performance.now() > tapFireUntil) setFiring(false);
      updateAimPoint();
      refreshHud(gm);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---------- Android back button ----------
  // MainActivity calls this; returning false lets the app close.
  window.mobileBack = function () {
    var gm = g();
    if (replaying()) { tapKey('Escape'); return true; }
    if (gm && gm.running && !gm.ending) {
      if (gm.paused) { tapKey('Escape'); } else if (typeof pauseGame === 'function') { pauseGame(); }
      return true;
    }
    var p = page();
    if (p && p !== 'home' && typeof goto === 'function') { goto('home'); return true; }
    return false;
  };

  // ---------- Save files inside the Android app ----------
  // The game saves backups by clicking a blob: download link, which a WebView
  // cannot follow, so hand the file to the app instead.
  if (window.AndroidBridge) {
    var blobs = {};
    var create = URL.createObjectURL.bind(URL);
    URL.createObjectURL = function (obj) { var u = create(obj); if (obj instanceof Blob) blobs[u] = obj; return u; };
    var click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      var blob = blobs[this.href];
      if (this.download && blob) {
        var name = this.download;
        blob.text().then(function (text) { window.AndroidBridge.saveFile(name, text); });
        return;
      }
      return click.apply(this, arguments);
    };
  }
})();
