'use strict';
// ---- Graphics ----
// One material draws the whole city. A number on each vertex picks the look: windows, brick, road, grass, glass and so on,
// all worked out in the shader, so there are no pictures to load. Three levels: 2 Beautiful, 1 High, 0 Fast.
const GFX_NAMES = ['Fast', 'High', 'Beautiful'];
const S = { PLAIN: 0, GLASS: 1, FLATS: 2, BRICK: 3, METAL: 4, SHOP: 5, ROAD: 6, CROSS: 7, PAVE: 9, GRASS: 10, SAND: 11, ROOF: 12, DIRT: 13, WOOD: 14, TILES: 15, SIGN: 16, CARGLASS: 20, PAINT: 21, SKIN: 22 };
// Glow numbers: 1 always bright, 2 bright at night, 3 dim lamp that brightens at night.

const U = { // shared by every shader
  uT: { value: 0 }, uNight: { value: 0 }, uWet: { value: 0 }, uSkyTop: { value: new THREE.Color('#3f86d8') }, uSkyHor: { value: new THREE.Color('#cfe3ee') }, uSunCol: { value: new THREE.Color('#fff') }, uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.3) }, uFog: { value: new THREE.Color('#cfe3ee') },
  uHeadP: { value: new THREE.Vector4(0, 0, 0, 0) }, uHeadD: { value: new THREE.Vector3(0, 0, 1) }, uSpot: { value: new THREE.Vector4(0, 0, 0, 0) }, uSigns: { value: null }, uFogR: { value: new THREE.Vector2(80, 420) }, uFlash: { value: new THREE.Vector4(0, 0, 0, 0) },
};
const NOISE = `
float hs(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + vec2(1., 1.)), f.x), f.y); }
float fb(vec2 p){ return ns(p) * .55 + ns(p * 2.1 + 7.) * .3 + ns(p * 4.3 + 3.) * .15; }
`;
const FRAG_HEAD = `
varying vec4 vA; varying vec2 vU; varying vec3 vW; varying vec3 vN;
uniform float uT, uNight, uWet; uniform vec3 uSkyTop, uSkyHor, uSunCol, uSunDir, uHeadD; uniform vec4 uHeadP, uSpot, uFlash; uniform sampler2D uSigns;
${NOISE}
// A soft-edged box from a to b, a being the width of a pixel.
float band(float x, float a, float b, float w){ return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); }
vec3 skyAt(vec3 d){ return mix(uSkyHor, uSkyTop, smoothstep(0., .55, d.y)); }
`;
const FRAG_STYLE = `
vec3 glowC = vec3(0.); float shiny = 0., style = floor(vA.x + .5), seed = vA.y; vec3 wn = normalize(vN); vec3 toCam = cameraPosition - vW; float camD = length(toCam); toCam /= camD; vec3 base = diffuseColor.rgb;
if (style > .5) {
  vec2 px = fwidth(vU) + 1e-4; float fine = clamp(1.6 - camD / 90., 0., 1.);
  if (style < 3.5) { // walls with windows
    vec2 cell = style < 1.5 ? vec2(2.6, 3.5) : style < 2.5 ? vec2(3.3, 3.2) : vec2(3., 3.4), q = vU / cell, id = floor(q), f = fract(q), w = px / cell;
    vec4 r = style < 1.5 ? vec4(.05, .95, .16, .97) : style < 2.5 ? vec4(.2, .8, .26, .82) : vec4(.28, .72, .24, .78);
    if (style < 1.5) { float k = fract(seed * 7.3); if (k < .33) r = vec4(.0, 1., .3, .9); else if (k < .6) r = vec4(.16, .84, .02, .98); }
    float win = band(f.x, r.x, r.y, w.x) * band(f.y, r.z, r.w, w.y); float cov = (r.y - r.x) * (r.w - r.z); win = mix(win, cov, smoothstep(.25, .8, max(w.x, w.y)));
    float h = hs(id + floor(seed * 91.)), h2 = hs(id * 1.7 + 3. + seed); vec3 R = reflect(-toCam, wn); float fr = .25 + .75 * pow(1. - abs(dot(toCam, wn)), 3.);
    vec3 glass = mix(vec3(.018, .03, .042), skyAt(abs(R)) * (style < 1.5 ? .75 : .42), fr * .8) * (.8 + .4 * h2);
    if (style > 2.5) { vec2 b = vU / vec2(.52, .17); b.x += step(1., mod(b.y, 2.)) * .5; vec2 bf = fract(b); float mortar = 1. - band(bf.x, .05, .97, .04) * band(bf.y, .1, .92, .1); base *= mix(1., mix(.86 + .26 * hs(floor(b)), 1.25, mortar), clamp(1.5 - camD / 34., 0., 1.)); }
    float sill = band(f.y, r.z - .07, r.z, w.y) * band(f.x, r.x - .04, r.y + .04, w.x) * step(1.5, style); base *= 1. + sill * .5 * fine; base *= .9 + .2 * fb(vU * .13 + seed * 9.); base *= .72 + .28 * smoothstep(0., 5., vU.y);
    base = mix(base, glass, win); float lit = step(1. - (style < 1.5 ? .34 : .42) , h) * uNight; float blind = style > 1.5 ? .55 + .45 * step(f.y, mix(.4, .85, h2)) : .7 + .3 * h2;
    glowC += win * lit * mix(vec3(1.25, .72, .32), vec3(.75, .92, 1.1), step(.72, h2) * .8) * blind * (style < 1.5 ? .7 : .85); shiny = win * .7;
  } else if (style < 4.5) { float rib = sin(vU.x * 9.); base *= 1. + .13 * rib * clamp(1.4 - camD / 40., 0., 1.); base *= .78 + .35 * fb(vU * vec2(.35, .08) + seed * 20.); float hi = band(vU.y, 4.2, 5.4, px.y) * step(.5, fract(vU.x / 6.)) * step(seed, .7); base = mix(base, vec3(.03, .05, .06), hi); glowC += hi * uNight * vec3(.9, .6, .3) * .6; }
  else if (style < 5.5) { // a shop window
    vec2 q = vec2(vU.x / 3.2, vU.y), f = vec2(fract(q.x), q.y); float w = px.x / 3.2; float gl = band(f.x, .05, .95, w) * band(f.y, .55, 2.9, px.y); float h = hs(vec2(floor(q.x), floor(seed * 77.))); vec3 R = reflect(-toCam, wn);
    vec3 inside = mix(vec3(.3, .2, .12), vec3(.2, .26, .3), h) * (.35 + .65 * smoothstep(.4, 2.9, f.y)); float shelf = step(.5, hs(floor(vec2(vU.x * 2.6, f.y * 2.2)) + seed * 40.)) * step(f.y, 2.1) * fine; inside *= 1. + shelf * .1; base = mix(base * .75, inside * .5 + skyAt(abs(R)) * .22, gl); glowC += gl * inside * (.15 + uNight * 1.9); shiny = gl * .8; }
  else if (style < 6.5) { // road: x is across, y along the block
    float ax = abs(vU.x); float n = fb(vW.xz * .55) , g = hs(floor(vW.xz * 9.)); base *= .82 + .3 * n + (g - .5) * .14 * fine; base *= 1. - .14 * band(ax, 1.7, 3.7, .6) ; float worn = .55 + .45 * smoothstep(.25, .6, fb(vW.xz * 1.7));
    float L = band(ax, .1, .24, px.x) * band(vU.y, 4.4, 63.6, px.y); vec3 yel = vec3(.62, .36, .05), whi = vec3(.62); base = mix(base, yel, L * worn);
    float park = band(ax, 5.15, 5.28, px.x) * step(.5, fract(vU.y / 3.)) * band(vU.y, 9., 59., px.y); base = mix(base, whi, park * worn * .8);
    float zeb = (band(vU.y, .7, 3.3, px.y) + band(vU.y, 64.7, 67.3, px.y)) * step(.5, fract(vU.x * .8 + .25)) * step(ax, 7.4); base = mix(base, whi, zeb * worn);
    float stp = (band(vU.y, 4.1, 4.5, px.y) * step(vU.x, 0.) + band(vU.y, 63.5, 63.9, px.y) * step(0., vU.x)) * step(ax, 5.1); base = mix(base, whi, stp * worn); shiny = -1.; }
  else if (style < 7.5) { base *= .82 + .3 * fb(vW.xz * .55) + (hs(floor(vW.xz * 9.)) - .5) * .14 * fine; shiny = -1.; }
  else if (style < 9.5) { vec2 q = vW.xz / 1.5, f = fract(q), w = fwidth(q); float j = 1. - band(f.x, .02, .98, w.x) * band(f.y, .02, .98, w.y); base *= mix(1., .72, j * clamp(1.5 - camD / 45., 0., 1.)); base *= .88 + .1 * hs(floor(q)) + .14 * fb(vW.xz * .3); shiny = -.6; }
  else if (style < 10.5) { base *= .62 + .55 * fb(vW.xz * .16) + .28 * (ns(vW.xz * 3.1) - .5) * fine + .3 * (ns(vW.xz * 11.) - .5) * fine; }
  else if (style < 11.5) { base *= .88 + .2 * fb(vW.xz * .2) + .12 * (ns(vW.xz * vec2(.7, 4.)) - .5) * fine; float wetS = smoothstep(-1.9, -3., vW.y); base *= 1. - .45 * wetS; }
  else if (style < 12.5) { base *= .75 + .3 * fb(vW.xz * .22) + .2 * (hs(floor(vW.xz * 6.)) - .5) * fine; }
  else if (style < 13.5) { float st = smoothstep(.93, .8, wn.y + (ns(vW.xz * .25) - .5) * .1), n = fb(vW.xz * .07); vec3 rock = vec3(.15, .115, .09) * (.7 + .6 * fb(vW.xz * .5 + vW.y * .4)); base *= .6 + .6 * n + .35 * (ns(vW.xz * 2.7) - .5) * fine; base = mix(base, rock, st); }
  else if (style < 14.5) { float p = vU.x * 3.2, f = fract(p); base *= (.78 + .35 * hs(vec2(floor(p), seed * 9.))) * mix(1., .55, (1. - band(f, .03, .97, fwidth(p))) * fine); }
  else if (style < 15.5) { vec2 q = vU / vec2(.5, .42); float f = fract(q.y); base *= (.84 + .3 * hs(floor(vec2(q.x + step(1., mod(q.y, 2.)) * .5, q.y)))) * mix(1., .62 + .42 * f, fine); }
  else if (style < 16.5) { vec4 t = texture2D(uSigns, vU); base = t.rgb * t.rgb; glowC += base * (.12 + uNight * 1.35); }
  else if (style < 20.5) { vec3 R = reflect(-toCam, wn); float fr = .1 + .9 * pow(1. - max(dot(toCam, wn), 0.), 4.); base = mix(vec3(.012, .018, .022), skyAt(vec3(R.x, abs(R.y), R.z)), fr * .75 + .1); shiny = 1.; }
  else if (style < 21.5) { vec3 R = reflect(-toCam, wn); float fr = .04 + .6 * pow(1. - max(dot(toCam, wn), 0.), 4.); base = mix(base, skyAt(vec3(R.x, abs(R.y), R.z)) * smoothstep(-.3, .25, R.y), fr); shiny = 1.; }
}
if (uWet > 0. && wn.y > .7 && style < 14.) { float pud = smoothstep(.45, .62, fb(vW.xz * .16 + 4.)) * step(style, 9.5) * step(5.5, style); vec3 R = reflect(-toCam, normalize(wn + vec3(ns(vW.xz * 5. + uT * 2.) - .5, 0., ns(vW.xz * 5. - uT * 2.) - .5) * .1)); float fr = pow(1. - max(dot(toCam, wn), 0.), 3.); base = mix(base * mix(1., .6, uWet), skyAt(abs(R)), uWet * (pud * (.12 + .6 * fr) + .16 * fr)); }
if (vA.w > .5) { if (vA.w < 1.5) glowC += base * 1.6; else if (vA.w < 2.5) glowC += base * (.1 + 2.2 * uNight); else glowC += base * (.12 + 1.1 * uNight); }
diffuseColor.rgb = base;
`;
const FRAG_LIGHT = `
{ // sunshine on shiny things, street lamps, the headlights of your car and the search light
  if (shiny > 0.) { vec3 H = normalize(toCam + uSunDir); outgoingLight += uSunCol * pow(max(dot(wn, H), 0.), 90.) * shiny * 1.3 * (1. - uNight); }
  vec3 add = vec3(0.);
  if (uNight > .02) {
    vec2 g = mod(vW.xz + 420., 84.); if (abs(vW.x) < 436. && abs(vW.z) < 436.) {
      vec2 e = min(g, 84. - g), al = abs(mod(g, 28.) - 14.); float up = clamp(1. - vW.y / 7., 0., 1.);
      float a = length(vec2(al.y, e.x - 8.2)), b = length(vec2(al.x, e.y - 8.2)); float k = exp(-a * a / 46.) + exp(-b * b / 46.); add += vec3(1.0, .60, .27) * k * uNight * (wn.y * .55 + .45) * up * 1.15; }
    if (uHeadP.w > 0.) { vec3 d = vW - uHeadP.xyz; float l = length(d); d /= max(l, .01); float c = smoothstep(.80, .97, dot(d, uHeadD)); add += vec3(1., .93, .78) * c * uHeadP.w * uNight * 3.2 / (1. + l * l * .006) * (.35 + .65 * max(dot(wn, -d), 0.)) * smoothstep(.5, 3., l) * smoothstep(70., 30., l); }
  }
  if (uSpot.w > 0.) { float l = length(vW.xz - uSpot.xy); add += vec3(.85, .95, 1.) * smoothstep(uSpot.w, uSpot.w * .7, l) * (.4 + uNight * 1.3) * (.3 + .7 * max(wn.y, 0.)); }
  if (uFlash.w > 0.) { float l = length(vW - uFlash.xyz); add += vec3(1., .7, .35) * uFlash.w / (1. + l * l * .12); }
  outgoingLight += diffuseColor.rgb * add + glowC;
}
#include <opaque_fragment>`;

function cityMaterial(extra = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...extra });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'attribute vec4 aMx; varying vec4 vA; varying vec2 vU; varying vec3 vW; varying vec3 vN;\n' + sh.vertexShader
      .replace('#include <color_vertex>', `vColor = vec4(color, 1.);
        #ifdef USE_INSTANCING_COLOR
          vColor.rgb *= mix(vec3(1.), instanceColor.rgb, aMx.z);
        #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec4 q = vec4(position, 1.); vec3 nn = normal;
        #ifdef USE_INSTANCING
          q = instanceMatrix * q; nn = mat3(instanceMatrix) * nn;
        #endif
        vW = (modelMatrix * q).xyz; vN = mat3(modelMatrix) * nn; vA = aMx; vU = uv; }`);
    sh.fragmentShader = FRAG_HEAD + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + FRAG_STYLE).replace('#include <opaque_fragment>', FRAG_LIGHT);
  };
  m.customProgramCacheKey = () => 'city'; return m;
}

const Gfx = {
  bad: false, w: 0, h: 0, slow: 0, res: 1,
  best() { return Opt.gfx > 1 && !this.bad; },
  init(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: Opt.gfx === 1, powerPreference: 'high-performance' });
    r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.info.autoReset = false;
    const gl = r.getContext(); if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) this.bad = true;
    r.debug.onShaderError = (g, p, v, f) => { console.error('shader', g.getShaderInfoLog(v), g.getShaderInfoLog(f)); };
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(62, 1, 0.25, 1500); this.mat = cityMaterial();
    this.hemi = new THREE.HemisphereLight('#bcd8ff', '#6b5a48', 1.2); this.sun = new THREE.DirectionalLight('#fff', 2.6); this.scene.add(this.hemi, this.sun, this.sun.target); this.scene.fog = new THREE.Fog('#cfe3ee', 90, 430);
    this.makeSky(); this.level(Opt.gfx); addEventListener('resize', () => this.resize()); this.resize();
  },
  level(n) {
    Opt.gfx = n; const s = this.sun; this.r.shadowMap.enabled = n > 0; s.castShadow = n > 0; const m = n > 1 ? 2048 : 1024; if (s.shadow.mapSize.x !== m) { s.shadow.mapSize.set(m, m); if (s.shadow.map) { s.shadow.map.dispose(); s.shadow.map = null; } }
    const R = n > 1 ? 85 : 60, c = s.shadow.camera; c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = 420; c.updateProjectionMatrix(); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.06; s.shadow.radius = 1.5;
    this.far = [230, 380, 560][n]; if (n < 2) this.free(); this.slow = 0; this.resize();
  },
  resize() { const w = innerWidth, h = innerHeight, top = [1, 1.5, 1.5][Opt.gfx]; this.r.setPixelRatio(Math.max(0.5, Math.min(devicePixelRatio, top) * this.res)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); },
  // Lowers the resolution, then the level, when the phone can't keep up.
  watch(dt) { if (!Opt.auto || document.hidden) return; this.slow = clamp(this.slow + (dt > 0.036 ? dt : -dt * 0.6), 0, 5); if (this.slow < 4) return; this.slow = 0; if (this.res > 0.72) { this.res -= 0.15; this.resize(); } else if (Opt.gfx > 0) { this.res = 0.9; this.level(Opt.gfx - 1); saveOpt(); } },

  makeSky() {
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1300, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U,
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 d; uniform float uT, uNight, uWet; uniform vec3 uSkyTop, uSkyHor, uSunCol, uSunDir, uFog; ${NOISE}
        void main(){ vec3 v = normalize(d); vec3 c = mix(uFog, uSkyHor, smoothstep(0., .08, v.y)); c = mix(c, uSkyTop, smoothstep(.04, .6, v.y)); float s = max(dot(v, uSunDir), 0.);
          c += uSunCol * (pow(s, 900.) * 6. + pow(s, 24.) * .22 + pow(s, 5.) * .1) * (1. - uWet * .9) * step(-.12, uSunDir.y);
          if (v.y > .0) { vec2 p = v.xz / (v.y + .12); float n = fb(p * 1.1 + uT * .006) * .7 + fb(p * 2.9 - uT * .004) * .3; float cl = smoothstep(.52 - uWet * .35, .78 - uWet * .1, n) * smoothstep(.02, .2, v.y); vec3 cc = mix(uSkyHor * 1.12 + uSunCol * .12, uSkyHor * .62, smoothstep(.5, .95, n)); c = mix(c, cc, cl * .8);
            vec2 g = v.xz / (v.y + .35) * 90., id = floor(g); float st = hs(id); c += vec3(.8, .9, 1.) * step(.985, st) * smoothstep(.45, .05, length(fract(g) - .5)) * uNight * (1. - cl) * smoothstep(.05, .3, v.y) * smoothstep(.55, 1., uNight) * (.5 + .5 * sin(uT * 2. + st * 700.)); 
            vec3 mo = normalize(vec3(-.35, .5, -.6)); float m = dot(v, mo); c += vec3(.85, .9, 1.) * (smoothstep(.9994, .9996, m) * (.75 + .3 * ns(v.xy * 90.)) + pow(max(m, 0.), 300.) * .18) * uNight * (1. - uWet); }
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); this.sky.frustumCulled = false; this.sky.renderOrder = -5; this.scene.add(this.sky);
    this.sea = new THREE.Mesh(new THREE.PlaneGeometry(3200, 3200, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U,
      vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
      fragmentShader: `varying vec3 w; uniform float uT, uNight; uniform vec3 uSkyTop, uSkyHor, uSunCol, uSunDir, uFog; uniform vec2 uFogR; ${NOISE}
        float hh(vec2 p){ return ns(p * .22 + uT * .25) + .5 * ns(p * .5 - uT * .4) + .22 * ns(p * 1.3 + uT * .7); }
        void main(){ vec3 V = cameraPosition - w; float far = length(V); V /= far; vec2 p = w.xz, e = vec2(.35, 0.); float h = hh(p), k = 1.5 / (1. + far * .012); vec3 N = normalize(vec3((h - hh(p + e)) * k, 1., (h - hh(p + e.yx)) * k));
          float fr = .05 + .95 * pow(1. - max(dot(N, V), 0.), 4.); vec3 R = reflect(-V, N); R.y = abs(R.y); vec3 sky = mix(uSkyHor, uSkyTop, smoothstep(0., .5, R.y)); float lit = mix(1., .1, uNight);
          vec3 c = mix(vec3(.02, .16, .2), vec3(.03, .26, .28), h * .5) * lit; float shore = max(smoothstep(444., 452., p.y) * smoothstep(480., 462., p.y) * step(abs(p.x), 470.), 0.); c = mix(c, vec3(.7) * lit, shore * smoothstep(.75, 1.1, h + .25 * sin(p.y * .8 - uT * 1.3)));
          c = mix(c, sky, fr * .8); c += uSunCol * pow(max(dot(R, uSunDir), 0.), 220.) * 3. * (1. - uNight); if (uNight > 0.) c += vec3(1., .55, .25) * uNight * .06 * smoothstep(1., 1.5, h) * smoothstep(300., 100., abs(p.x));
          c = mix(c, uFog, smoothstep(uFogR.x, uFogR.y, far)); gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); this.sea.position.y = -3; this.sea.frustumCulled = false; this.scene.add(this.sea);
    const n = 1400, p = new Float32Array(n * 6), k = new Float32Array(n * 2), R = seeded(3); for (let i = 0; i < n; i++) { const a = [R(), R(), R()]; p.set([...a, ...a], i * 6); k[i * 2 + 1] = 1; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('k', new THREE.BufferAttribute(k, 1));
    const q = []; for (let i = 0; i < n; i++) q.push(i * 2, i * 2 + 1, i * 2 + 1); g.setIndex(q); // thin triangles drawn as lines
    this.rain = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, wireframe: true, uniforms: { ...U, mid: { value: new THREE.Vector3() } }, vertexShader: 'attribute float k; uniform float uT; uniform vec3 mid; varying float a; void main(){ const vec3 B = vec3(30., 16., 30.); vec3 w = position * B - vec3(0., uT * 26., 0.); vec3 o = mod(w - mid, B) - B * .5; o.y += k * .55; a = .3; gl_Position = projectionMatrix * viewMatrix * vec4(mid + o, 1.); }', fragmentShader: 'varying float a; void main(){ gl_FragColor = vec4(.75, .85, .95, a); }' })); this.rain.frustumCulled = false; this.rain.visible = false; this.rain.renderOrder = 6; this.scene.add(this.rain);
  },

  // hour 0..24, wet 0..1
  daylight(hour, wet) {
    const a = (hour - 6) / 12 * Math.PI, up = Math.sin(a), day = smooth(-0.08, 0.28, up), dusk = Math.exp(-Math.pow((up - 0.06) / 0.2, 2)) * (1 - wet * 0.7), C = (...h) => new THREE.Color(...h);
    U.uNight.value = 1 - smooth(-0.1, 0.17, up); U.uWet.value = wet; const sd = U.uSunDir.value.set(Math.cos(a) * 0.9, up, 0.42).normalize();
    const mix3 = (n, d, k, kk) => C(n).lerp(C(d), day).lerp(C(k), kk);
    U.uSkyTop.value.copy(mix3('#070d22', '#3079cf', '#3f4f8f', dusk * 0.7)).lerp(C('#59646e').multiplyScalar(0.08 + day * 0.7), wet * 0.85);
    U.uSkyHor.value.copy(mix3('#1c2440', '#bcd9ea', '#f3a677', dusk * 0.72)).lerp(C('#8d969c').multiplyScalar(0.1 + day * 0.8), wet * 0.85);
    U.uFog.value.copy(U.uSkyHor.value).lerp(U.uSkyTop.value, 0.15); this.scene.fog.color.copy(U.uFog.value);
    U.uSunCol.value.copy(C('#fff1dc').lerp(C('#ff9a55'), dusk)).multiplyScalar(day * (1 - wet * 0.85));
    if (up > 0) { this.sun.color.copy(C('#fff3e2').lerp(C('#ffa566'), dusk)); this.sun.intensity = 3.1 * smooth(0, 0.22, up) * (1 - wet * 0.75); this.lightDir = sd.clone(); if (this.lightDir.y < 0.22) this.lightDir.setY(0.22).normalize(); }
    else { this.sun.color.set('#8fa8e0'); this.sun.intensity = 0.75 * smooth(0, -0.2, up) * (1 - wet * 0.5); this.lightDir = new THREE.Vector3(-0.35, 0.75, -0.5).normalize(); }
    this.hemi.color.copy(C('#52679f').lerp(C('#c3dcf5'), day).lerp(C('#ffc79a'), dusk * 0.4)); this.hemi.groundColor.copy(C('#4a3f42').lerp(C('#8a7a68'), day)); this.hemi.intensity = lerp(1.25, 1.55, day);
    this.scene.fog.near = this.far * lerp(0.28, 0.12, wet); this.scene.fog.far = this.far * lerp(1, 0.72, wet); U.uFogR.value.set(this.scene.fog.near, this.scene.fog.far); this.rain.visible = wet > 0.35 && Opt.gfx > 0;
  },
  free() { if (!this.main) return; for (const t of [this.main, this.aux, this.aux2, ...this.dn, ...this.up]) t.dispose(); this.main.depthTexture.dispose(); this.main = null; this.w = 0; },
  size(w, h) {
    this.free(); this.w = w; this.h = h; const RT = (k, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w / k | 0), Math.max(1, h / k | 0), { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
    this.main = RT(1, { depthBuffer: true, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) }); this.aux = RT(3); this.aux2 = RT(3); this.dn = [4, 8, 16, 32].map(k => RT(k)); this.up = [4, 8, 16].map(k => RT(k));
    this.r.setRenderTarget(this.main); const gl = this.r.getContext(); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { this.bad = true; this.free(); } this.r.setRenderTarget(null);
  },
  make() {
    const V2 = () => new THREE.Vector2(), mat = (f, un) => new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 u;\n' + f, uniforms: Object.fromEntries(Object.entries(un).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.Camera();
    this.mDown = mat('uniform sampler2D t; uniform vec2 px; uniform float th; vec3 s(vec2 o){ vec3 c = min(texture2D(t, u + o * px).rgb, vec3(8.)); if (th > 0.) { float l = max(c.r, max(c.g, c.b)); c *= max(0., l - th) / max(l, 1e-4); } return c; } void main(){ gl_FragColor = vec4(s(vec2(0.)) * .25 + (s(vec2(1., 1.)) + s(vec2(-1., 1.)) + s(vec2(1., -1.)) + s(vec2(-1., -1.))) * .1875, 1.); }', { t: null, px: V2(), th: 0 });
    this.mUp = mat('uniform sampler2D a, b; uniform vec2 px; void main(){ vec3 c = texture2D(b, u).rgb * .25; for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? 1. : -1., i % 2 == 0 ? 1. : -1.) * px; c += texture2D(b, u + o).rgb * .1875; } gl_FragColor = vec4(texture2D(a, u).rgb + c, 1.); }', { a: null, b: null, px: V2() });
    this.mAo = mat(`uniform sampler2D d; uniform vec2 nf; uniform float asp; float z(vec2 p){ float q = texture2D(d, p).r * 2. - 1.; return 2. * nf.x * nf.y / (nf.y + nf.x - q * (nf.y - nf.x)); }
      void main(){ float z0 = z(u), ao = 0.; if (z0 < 160.) { float R = clamp(.9 / z0, .004, .2), a = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5) * 6.283; for (int i = 0; i < 9; i++) { float k = (float(i) + .5) / 9., an = a + float(i) * 2.4; float dz = z0 - z(u + vec2(cos(an) * asp, sin(an)) * R * sqrt(k)), s = 1. + z0 * .03; ao += smoothstep(.06 * s, .5 * s, dz) * smoothstep(2.6 * s, .8 * s, dz); } ao /= 9.; } gl_FragColor = vec4(1. - ao); }`, { d: null, nf: V2(), asp: 1 });
    this.mBlur = mat('uniform sampler2D t; uniform vec2 px; void main(){ vec4 c = vec4(0.); float w = 0.; for (int i = -2; i <= 2; i++) { float k = exp(-float(i * i) / 3.); c += texture2D(t, u + px * float(i)) * k; w += k; } gl_FragColor = c / w; }', { t: null, px: V2() });
    this.mEnd = mat(`uniform sampler2D c, aux, bloom; uniform vec2 px; uniform float ex, night, speed; const vec3 L = vec3(.2126, .7152, .0722);
      float lu(vec3 q){ float l = dot(q, L); return l / (1. + l); } vec3 T(vec2 p){ return texture2D(c, p).rgb; }
      vec3 edge(vec2 p){ vec3 m = T(p); float a = lu(T(p - px)), b = lu(T(p + vec2(px.x, -px.y))), d = lu(T(p + vec2(-px.x, px.y))), e = lu(T(p + px)), l = lu(m), mn = min(l, min(min(a, b), min(d, e))), mx = max(l, max(max(a, b), max(d, e))); if (mx - mn < max(.012, mx * .1)) return m;
        vec2 r = vec2(-((a + b) - (d + e)), (a + d) - (b + e)); r = clamp(r / (min(abs(r.x), abs(r.y)) + max((a + b + d + e) * .03125, .0078)), -8., 8.) * px; vec3 A = .5 * (T(p - r / 6.) + T(p + r / 6.)), B = A * .5 + .25 * (T(p - r * .5) + T(p + r * .5)); float lb = lu(B); return lb < mn || lb > mx ? A : B; }
      vec3 neutral(vec3 k){ float x = min(k.r, min(k.g, k.b)), o = x < .08 ? x - 6.25 * x * x : .04; k -= o; float p = max(k.r, max(k.g, k.b)); if (p < .76) return k; float d = .24, n = 1. - d * d / (p + d - .76); k *= n / p; float g = 1. - 1. / (.15 * (p - n) + 1.); return mix(k, vec3(n), g); }
      void main(){ vec2 v = u - .5; vec3 k = edge(u); if (speed > 0.) { float q = dot(v, v) * speed; for (int i = 1; i < 5; i++) k += T(u - v * q * .12 * float(i)); k /= 5.; } k = k * mix(.35, 1., texture2D(aux, u).r) + texture2D(bloom, u).rgb * mix(.16, .42, night); k = neutral(k * ex); float l = dot(k, L); k = max(mix(vec3(l), k, .98), 0.);
        k *= mix(vec3(.94, .99, 1.08), vec3(1.04, 1., .95), smoothstep(.03, .6, l)); k = mix(k, k * k * (3. - 2. * k), .06); k *= 1. - .25 * smoothstep(.12, .62, dot(v, v) * 1.5); gl_FragColor = vec4(clamp(k, 0., 1.), 1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5) - .5) / 255.; }`, { c: null, aux: null, bloom: null, px: V2(), ex: 1, night: 0, speed: 0 });
  },
  pass(m, out) { this.quad.material = m; this.r.setRenderTarget(out); this.r.render(this.qs, this.qc); },
  draw(speed = 0) {
    const r = this.r, cam = this.cam, s = this.sun, f = this.focus || cam.position; r.info.reset();
    if (this.lightDir) { const g = 2 * s.shadow.camera.right / s.shadow.mapSize.x * 8, x = Math.round(f.x / g) * g, z = Math.round(f.z / g) * g; s.target.position.set(x, 0, z); s.position.set(x, 0, z).addScaledVector(this.lightDir, 220); }
    this.sky.position.copy(cam.position); this.sea.position.x = cam.position.x; this.sea.position.z = cam.position.z; this.rain.material.uniforms.mid.value.copy(cam.position); r.toneMappingExposure = 1.05;
    if (this.best()) { const c = r.domElement; if (this.w !== c.width || this.h !== c.height || !this.main) this.size(c.width, c.height); } if (!this.best()) { r.setRenderTarget(null); r.render(this.scene, cam); return; }
    if (!this.quad) this.make(); const w = this.w, h = this.h, tm = r.toneMapping, D = this.mDown.uniforms, dn = this.dn; r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(this.main); r.render(this.scene, cam);
    D.t.value = this.main.texture; D.th.value = 0.95; D.px.value.set(1.5 / w, 1.5 / h); this.pass(this.mDown, dn[0]); D.th.value = 0;
    for (let i = 1; i < 4; i++) { D.t.value = dn[i - 1].texture; D.px.value.set(0.9 / dn[i - 1].width, 0.9 / dn[i - 1].height); this.pass(this.mDown, dn[i]); } let b = dn[3]; const P = this.mUp.uniforms; for (let i = 2; i >= 0; i--) { P.a.value = dn[i].texture; P.b.value = b.texture; P.px.value.set(1 / b.width, 1 / b.height); this.pass(this.mUp, this.up[i]); b = this.up[i]; }
    const A = this.mAo.uniforms, B = this.mBlur.uniforms; A.d.value = this.main.depthTexture; A.nf.value.set(cam.near, cam.far); A.asp.value = h / w; this.pass(this.mAo, this.aux); B.t.value = this.aux.texture; B.px.value.set(3 / w, 0); this.pass(this.mBlur, this.aux2); B.t.value = this.aux2.texture; B.px.value.set(0, 3 / h); this.pass(this.mBlur, this.aux);
    const E = this.mEnd.uniforms; E.c.value = this.main.texture; E.aux.value = this.aux.texture; E.bloom.value = b.texture; E.px.value.set(1 / w, 1 / h); E.ex.value = 1.12; E.night.value = U.uNight.value; E.speed.value = speed; this.pass(this.mEnd, null); r.toneMapping = tm;
  },
};
