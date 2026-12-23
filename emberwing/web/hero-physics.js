'use strict';
// Cinder's movement, kept free of combat and effects so it can be tested on its own.
const PH = { run: 190, jump: 580, dbl: 545, wallY: 540, wallX: 230, grav: 1500, fall: 620, dash: 470, dashT: 0.18 };
function newBody(x, y) { return { x: x - 9, y: y - 30, w: 18, h: 30, vx: 0, vy: 0, face: 1, ground: false, coy: 0, jb: 0, db: 0, dash: 0, dcd: 0, airDash: true, air: true, wl: 0, wt: 0, ws: 0, kb: 0, cut: false, ev: null }; }
// The hanging light within reach (1-based), or 0. Each one works once until you land or use another.
function ringNear(h) { const R = World.room.rings; for (let k = 0; k < R.length; k++) if (h.lastRing !== k + 1 && Math.hypot(R[k].x - h.x - 9, R[k].y - h.y - 12) < 46) return k + 1; return 0; }
// i: {x, down, jp (jump pressed), jh (jump held), dp (dash pressed), root}
function heroPhysics(h, i, dt, ab) {
  h.ev = null;
  h.coy = h.ground ? 0.09 : Math.max(0, h.coy - dt);
  h.jb = i.jp ? 0.13 : Math.max(0, h.jb - dt); h.db = i.dp ? 0.12 : Math.max(0, h.db - dt);
  h.dcd = Math.max(0, h.dcd - dt); h.wl = Math.max(0, h.wl - dt); h.kb = Math.max(0, h.kb - dt);
  if (h.ground) { h.airDash = true; h.air = true; h.lastRing = 0; }
  const free = h.kb <= 0 && !i.root;
  if (h.db > 0 && ab.dash && h.dcd <= 0 && h.dash <= 0 && free && (h.ground || h.airDash)) {
    if (!h.ground) h.airDash = false;
    if (h.sliding) h.face = -h.ws; else if (i.x) h.face = i.x;
    h.dash = PH.dashT; h.dcd = 0.42; h.db = 0; h.vy = 0; h.cut = false; h.ev = 'dash';
  }
  let drop = false;
  if (h.dash > 0) {
    h.dash -= dt; h.vx = h.face * PH.dash; h.vy = 0;
    if (h.jb > 0 && h.coy > 0 && !i.down) { h.dash = 0; h.vy = -PH.jump; h.jb = 0; h.coy = 0; h.cut = true; h.ev = 'jump'; } // dash-jump
    else if (h.dash <= 0) h.vx = h.face * PH.run;
  } else {
    if (free && h.wl <= 0) {
      const to = i.x * PH.run, over = Math.abs(h.vx) > PH.run && sgn(h.vx) === i.x;
      h.vx = approach(h.vx, to, (h.ground ? (World.ice ? 620 : 2700) : over ? 500 : 1900) * dt);
      if (i.x) h.face = i.x;
    } else if (i.root) h.vx = approach(h.vx, 0, 1800 * dt);
    const [wx, wy] = World.windAt(h.x + h.w / 2, h.y + h.h / 2);
    let g = PH.grav; if (Math.abs(h.vy) < 60 && i.jh) g *= 0.7; if (i.hover) { g = 0; h.vy = approach(h.vy, 0, 2600 * dt); }
    h.vy += (g + wy) * dt; if (h.vy < 0 && h.cut && !i.jh) h.vy += PH.grav * 1.5 * dt;
    if (wy) h.vy = Math.max(h.vy, -330);
    h.windX = wx;
    h.sliding = ab.wall && !h.ground && h.wt > 0 && i.x === h.ws && h.vy > 0 && free;
    if (h.sliding) h.vy = Math.min(h.vy, 85);
    h.vy = Math.min(h.vy, PH.fall);
    if (h.jb > 0 && free) {
      if (h.coy > 0 && i.down && World.at(Math.floor((h.x + 9) / T), Math.floor((h.y + h.h + 2) / T)) === 2) { drop = true; h.dropT = 0.16; h.jb = 0; h.coy = 0; }
      else if (h.coy > 0) { h.vy = -PH.jump; h.jb = 0; h.coy = 0; h.cut = true; h.ev = 'jump'; }
      else if (ab.step && ringNear(h)) { const q = ringNear(h); h.lastRing = q; h.ringed = World.room.rings[q - 1]; h.vy = -640; h.jb = 0; h.cut = true; h.air = true; h.airDash = true; h.ev = 'ring'; }
      else if (ab.wall && h.wt > 0) { h.vy = -PH.wallY; h.vx = -h.ws * PH.wallX; h.face = -h.ws; h.wl = 0.13; h.wt = 0; h.jb = 0; h.cut = true; h.air = true; h.airDash = true; h.ev = 'wall'; }
      else if (ab.wings && h.air) { h.vy = -PH.dbl; h.air = false; h.jb = 0; h.cut = true; h.ev = 'wings'; }
    }
  }
  h.dropT = Math.max(0, (h.dropT || 0) - dt); if (h.dropT > 0) drop = true;
  if (h.ride && !drop) { h.x += h.ride.dx; h.y += h.ride.dy; if (World.boxSolid(h.x, h.y, h.w, h.h)) h.x -= h.ride.dx; }
  const vy0 = h.vy;
  World.move(h, (h.vx + (h.dash > 0 ? 0 : h.windX || 0) * 0.33) * dt, h.vy * dt, { drop, ride: true });
  if (h.ground) h.vy = 0; else if (h.hitY < 0) h.vy = 0;
  if (h.hitX && h.dash > 0) { h.dash = 0; h.vx = 0; }
  if (h.ground && vy0 > 260) h.ev = 'land';
  for (const b of World.room.bouncers) if (vy0 > 0 && Math.abs(h.x + 9 - b.x) < 26 && h.y + h.h > b.y - 24 && h.y + h.h < b.y + 6) { h.y = b.y - 24 - h.h; h.vy = -b.v; h.cut = false; h.air = true; h.airDash = true; h.ground = false; h.coy = 0; h.ev = 'bounce'; h.bounced = b; }
  // Wall contact, with a little forgiveness after letting go
  const probe = s => World.boxSolid(s > 0 ? h.x + h.w : h.x - 2, h.y + 6, 2, h.h - 12);
  if (!h.ground && (i.x || h.ws) && probe(i.x || h.ws)) { h.ws = i.x || h.ws; h.wt = 0.1; } else { h.wt = Math.max(0, h.wt - dt); if (h.wt <= 0) h.ws = 0; }
}
