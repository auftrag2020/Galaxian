'use strict';
// ---- Graphics ----
// Three levels (Opt.gfx): 2 Beautiful, 1 High, 0 Fast. Beautiful draws the world into a floating point picture first and then
// adds glow, sun rays, soft shade in corners, smooth edges and colour. High draws straight to the screen, but keeps the grass,
// clouds, water and light on edges. Fast leaves all of that out. G.watch steps down by itself when a phone can't keep up.
const GFX_NAMES = ['Fast', 'High', 'Beautiful'];
if (Opt.gfx === undefined) Opt.gfx = Opt.high ? 2 : 0;
Opt.high = Opt.gfx > 0; // the older switch: shadows and full particle effects

// Light on the edges of things and a little shine, added to the plain material everything is made of.
const LAMBERT = THREE.ShaderLib.lambert, LAMBERT_PLAIN = LAMBERT.fragmentShader, LAMBERT_RIM = LAMBERT_PLAIN.replace('#include <opaque_fragment>', `
#if NUM_DIR_LIGHTS > 0
{ vec3 V = normalize(vViewPosition), N = normalize(normal), Hv = normalize(V + directionalLights[0].direction), upv = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
  float fr = pow(1. - clamp(dot(N, V), 0., 1.), 3.), side = 1. - smoothstep(.55, .9, dot(N, upv)), nearF = smoothstep(70., 12., length(vViewPosition));
  #if NUM_HEMI_LIGHTS > 0
  outgoingLight += hemisphereLights[0].skyColor * fr * side * nearF * .16 * (.3 + diffuseColor.rgb);
  #endif
  outgoingLight += directionalLights[0].color * (fr * .26 + pow(max(dot(N, Hv), 0.), 50.) * .22) * side * nearF * (.25 + diffuseColor.rgb) * smoothstep(-.35, .3, dot(N, directionalLights[0].direction)); }
#endif
#include <opaque_fragment>`);

const NOISE = `float hs(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + vec2(1., 1.)), f.x), f.y); }
`;
// Reads the height of the land, on exactly the same triangles as World.height.
const LANDH = `uniform sampler2D hm; uniform vec3 hs3;
float hAt(ivec2 q){ return texelFetch(hm, clamp(q, ivec2(0), ivec2(int(hs3.z))), 0).r; }
float landH(vec2 p){ vec2 g = clamp((p + hs3.x) / hs3.y, vec2(0.), vec2(hs3.z - .001)); ivec2 i = ivec2(g); vec2 f = g - vec2(i); float b = hAt(i + ivec2(1, 0)), c = hAt(i + ivec2(0, 1)); if (f.x + f.y < 1.) { float a = hAt(i); return a + f.x * (b - a) + f.y * (c - a); } float d = hAt(i + ivec2(1, 1)); return d + (1. - f.x) * (c - d) + (1. - f.y) * (b - d); }
`;
// How thick the grass stands in each land, and what floats in the air there: [colour, falling speed, size, how many]
const LUSH = { town: 0.95, meadow: 1, noon: 0.75, glitch: 1, hive: 0.55, citadel: 0.6, far: 0.5, mother: 0.35, frost: 0.1, desert: 0.07 };
const MOTES = { town: ['#ffe9a8', -0.12, 0.05, 90], meadow: ['#ffe7a0', -0.15, 0.055, 160], noon: ['#ffc46a', 0.5, 0.05, 160], desert: ['#ffdca8', -0.1, 0.045, 140], frost: ['#ffffff', -1.7, 0.085, 420], forge: ['#ff9a3c', 1.1, 0.075, 260], citadel: ['#c8a8ff', 0.35, 0.07, 200], glitch: ['#7af0d8', 0.4, 0.07, 160], hive: ['#ff9ae0', 0.25, 0.07, 180], far: ['#a8c0ff', 0.2, 0.07, 220], mother: ['#5cf2e0', 0.5, 0.07, 180], arena: ['#c8a8ff', 0.3, 0.07, 160], lastpage: ['#8a7a5a', -0.4, 0.07, 120] };

const Gfx = {
  bad: false, w: 0, h: 0, hero: { value: new THREE.Vector3() }, mid: { value: new THREE.Vector3() }, time: { value: 0 },
  best: () => Opt.gfx > 1 && !Gfx.bad,
  init(r) {
    this.r = r; const gl = r.getContext(); if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) this.bad = true;
    r.debug.onShaderError = (g, p, v, f) => { console.warn('shader', g.getShaderInfoLog(v), g.getShaderInfoLog(f)); this.bad = true; }; // a phone that can't do it gets High
    this.level();
  },
  set(n) { Opt.gfx = n; Opt.high = n > 0; this.level(); },
  // The edge light only changes when the game starts the next time, because three.js keeps the programs it has built.
  level() { LAMBERT.fragmentShader = Opt.gfx > 0 ? LAMBERT_RIM : LAMBERT_PLAIN; if (!this.best()) this.free(); },
  // Turns the parts of a land on or off.
  dress(W) {
    const on = Opt.gfx > 0, best = Opt.gfx > 1; if (W.lush) { W.lush.visible = on; W.lush.geometry.instanceCount = best ? 16000 : 7000; } if (W.motes) W.motes.visible = on; W.sky.material.uniforms.cloud.value = on ? 1 : 0;
    const n = best ? 2048 : 1024, sh = W.dir.shadow; if (sh.mapSize.x !== n) { sh.mapSize.set(n, n); if (sh.map) { sh.map.dispose(); sh.map = null; } } sh.radius = best ? 1.6 : 1; W.applyLight(W.light);
  },
  // ---- things in a land ----
  ground(mat) { // small patches and grains, so the ground is not one flat colour
    mat.onBeforeCompile = sh => {
      sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = position;');
      sh.fragmentShader = 'varying vec3 vWp;\n' + NOISE + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { float far = smoothstep(75., 12., length(vViewPosition)), a = ns(vWp.xz * .55 + 7.), b = ns(vWp.xz * 2.3), c = ns(vWp.xz * 9.); diffuseColor.rgb *= 1. + ((a - .5) * .22 + (b - .5) * .16 + (c - .5) * .2 * far) * (.4 + .6 * far); float s = smoothstep(.86, .93, ns(vWp.xz * 5.3 + 31.)) * far; diffuseColor.rgb *= 1. - s * .16; }`);
    };
  },
  maps(W, H, tint) { // height and colour of the land as textures, for the grass and the water
    const n = W.N + 1, hm = new THREE.DataTexture(H, n, n, THREE.RedFormat, THREE.FloatType); hm.needsUpdate = true; const cm = new THREE.DataTexture(tint, n, n, THREE.RGBAFormat); cm.magFilter = cm.minFilter = THREE.LinearFilter; cm.needsUpdate = true;
    W.own.push(hm, cm); W.maps = { hm: { value: hm }, cm: { value: cm }, hs3: { value: new THREE.Vector3(W.half, W.cs, W.N) } };
  },
  grass(W) { // a square of blades that travels with the player. Each blade keeps its own place in the land
    if (!LUSH[W.id]) return; const N = 16000, R = seeded(77), geo = new THREE.InstancedBufferGeometry(), P = [], K = []; [[0, 0, 0], [0.13, 0.06, 2.1], [-0.1, 0.11, 4.2]].forEach(([x, z, a], i) => { const c = Math.cos(a) * 0.045, s = Math.sin(a) * 0.045, h = [0.52, 0.4, 0.34][i]; P.push(x - c, 0, z - s, x + c, 0, z + s, x + s * 2.4, h, z - c * 2.4); K.push(0, 0, 1); });
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(K.flatMap(() => [0, 1, 0]), 3)); geo.setAttribute('tip', new THREE.Float32BufferAttribute(K, 1)); const q = new Float32Array(N * 4); for (let i = 0; i < N; i++) { q[i * 4] = R(); q[i * 4 + 1] = R(); q[i * 4 + 2] = R(); q[i * 4 + 3] = R(); } geo.setAttribute('seat', new THREE.InstancedBufferAttribute(q, 4));
    const mat = new THREE.MeshLambertMaterial({ color: '#fff', vertexColors: true, side: THREE.DoubleSide }); geo.setAttribute('color', new THREE.Float32BufferAttribute(P.map(() => 1), 3));
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, W.maps, { uT: this.time, uHero: this.hero, uMid: this.mid });
      sh.vertexShader = 'attribute vec4 seat; attribute float tip; uniform float uT; uniform vec3 uHero, uMid; uniform sampler2D cm;\n' + NOISE + LANDH + sh.vertexShader.replace('#include <begin_vertex>', `
        const float L = 50.; vec2 c = uMid.xz + mod(seat.xy * L - uMid.xz, L) - L * .5, d = c - uMid.xz; vec4 gc = texture2D(cm, ((c + hs3.x) / hs3.y + .5) / (hs3.z + 1.));
        float size = step(seat.z, gc.a) * smoothstep(L * .5, L * .36, length(d)) * (.8 + .8 * seat.w) * (.7 + .6 * ns(c * .16)); float an = seat.z * 91.; vec3 q = position; q.xz = mat2(cos(an), sin(an), -sin(an), cos(an)) * q.xz; q *= size;
        float w = (sin(uT * 1.8 + c.x * .35 + c.y * .22) + .5 * sin(uT * 3.7 + c.x * .9)) * .1; q.xz += vec2(w, w * .6) * tip * size; vec2 away = c - uHero.xz; float push = smoothstep(1.3, .2, length(away)) * step(abs(uHero.y - landH(c)), 1.2); q.xz += normalize(away + .001) * push * .4 * tip; q.y *= 1. - push * .6;
        vec3 transformed = vec3(c.x, landH(c) - .03, c.y) + q; vColor.rgb = gc.rgb * gc.rgb * mix(.74, 1.75 + .5 * (seat.w - .5), tip);`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
    };
    const m = W.lush = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.receiveShadow = true; W.scene.add(m); W.own.push(geo, mat);
  },
  float(W) { // pollen, snow or sparks around the camera
    const D = MOTES[W.id]; if (!D) return; const n = D[3], R = seeded(5), p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = R(); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: W.id === 'frost' || W.id === 'lastpage' ? THREE.NormalBlending : THREE.AdditiveBlending, uniforms: { t: this.time, mid: { value: new THREE.Vector3() }, col: { value: new THREE.Color(D[0]) }, v: { value: D[1] }, size: { value: D[2] }, px: { value: 1 } },
      vertexShader: `uniform float t, v, size, px; uniform vec3 mid; varying float a; void main(){ const vec3 B = vec3(34., 15., 34.); vec3 w = position * B + vec3(sin(t * .5 + position.y * 40.) * .8 + t * .25, t * v, cos(t * .4 + position.x * 40.) * .8); vec3 o = mod(w - mid, B) - B * .5; vec4 mv = viewMatrix * vec4(mid + o, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(size * (.6 + position.z) * px / max(.5, -mv.z), 1., 40.); a = smoothstep(17., 10., length(o.xz)) * smoothstep(.6, 2.5, -mv.z) * (.55 + .45 * sin(t * (1. + position.x * 2.) + position.z * 50.)); }`,
      fragmentShader: 'uniform vec3 col; varying float a; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(col * 1.3, smoothstep(.5, .15, d) * a * .8);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    const m = W.motes = new THREE.Points(geo, mat); m.frustumCulled = false; m.renderOrder = 4; W.scene.add(m); W.own.push(geo, mat);
  },
  water(W) { // 0 water, 1 lava, 2 ice
    const kind = W.g.edge === 'lava' ? 1 : W.id === 'frost' ? 2 : 0, u = W.sky.material.uniforms;
    const mat = new THREE.ShaderMaterial({ transparent: !kind, uniforms: { ...W.maps, t: this.time, kind: { value: kind }, top: u.top, hor: u.hor, fogc: u.fogc, sun: { value: W.lightDir }, sunc: { value: W.dir.color }, fog: { value: new THREE.Vector2(40, 150) }, lvl: { value: W.level } },
      vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
      fragmentShader: `varying vec3 w; uniform float t, kind, lvl; uniform vec3 top, hor, fogc, sun, sunc; uniform vec2 fog;\n${NOISE}${LANDH}
        void main(){ vec2 p = w.xz; vec3 V = cameraPosition - w; float far = length(V); V /= far; float deep = lvl - landH(p); vec3 c; float al = 1.;
          if (kind == 1.) { vec2 q = p * .22 + vec2(ns(p * .1 + t * .05), ns(p * .1 - t * .04)) * 2.4; float a = ns(q + vec2(t * .07, 0.)), b = ns(q * 2.3 - vec2(0., t * .09)), k = smoothstep(.2, .62, abs(a - .5) * 1.5 + b * .42); c = mix(vec3(2.6, .85, .16), vec3(.5, .045, .012), k); c += vec3(1.6, .6, .1) * smoothstep(.9, .1, deep); }
          else { float s = kind == 2. ? .0 : 1.; vec2 e = vec2(.12, 0.); vec2 q = p * .75; float h0 = ns(q + t * .5) + .5 * ns(q * 2.1 - t * .7), hx = ns(q + e + t * .5) + .5 * ns((q + e) * 2.1 - t * .7), hz = ns(q + e.yx + t * .5) + .5 * ns((q + e.yx) * 2.1 - t * .7); vec3 N = normalize(vec3((h0 - hx) * 1.3 * s, 1., (h0 - hz) * 1.3 * s) + vec3(.0));
            float fr = .06 + .94 * pow(1. - max(dot(N, V), 0.), 4.); vec3 R = reflect(-V, N), sky = mix(hor, top, smoothstep(.0, .5, R.y)); float lit = .35 + .65 * dot(sunc, vec3(.33));
            if (kind == 2.) { float cr = smoothstep(.035, .0, abs(ns(p * .45) - .5)) + .6 * smoothstep(.03, .0, abs(ns(p * 1.1 + 9.) - .5)); c = mix(vec3(.30, .60, .78), vec3(.62, .84, .94), ns(p * .3)) * lit + cr * .22 * lit; }
            else { c = mix(vec3(.10, .42, .48), vec3(.02, .13, .26), smoothstep(.1, 2.2, deep)) * lit; float foam = smoothstep(.5, .0, deep + (ns(p * 1.6 + t * .3) - .5) * .5); c = mix(c, vec3(.9) * lit, foam * .75); al = mix(.72, .95, smoothstep(.1, 1.6, deep)); }
            c = mix(c, sky, fr * .75); c += sunc * pow(max(dot(R, sun), 0.), 180.) * 2.2; }
          c = mix(c, fogc, smoothstep(fog.x, fog.y, far)); gl_FragColor = vec4(c, al);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` }); return mat;
  },
  // Called before every picture.
  before(W, cam, hero, t) {
    this.time.value = t; if (hero) { this.hero.value.set(hero.x, hero.y, hero.z); const f = _gv.set(0, 0, -1).applyQuaternion(cam.quaternion); f.y = 0; f.normalize(); this.mid.value.copy(cam.position).addScaledVector(f, 17); }
    if (W.motes) { const u = W.motes.material.uniforms; u.mid.value.copy(cam.position); u.px.value = this.r.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360)); } if (W.water) W.water.material.uniforms.fog.value.set(W.scene.fog.near, W.scene.fog.far);
  },
  // ---- the picture ----
  free() { if (!this.main) return; for (const t of [this.main, ...this.dn, ...this.up, ...this.q]) t.dispose(); if (this.main.depthTexture) this.main.depthTexture.dispose(); this.main = null; this.w = 0; },
  size(w, h) {
    this.free(); this.w = w; this.h = h; const RT = (k, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w / k | 0), Math.max(1, h / k | 0), { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
    this.main = RT(1, { depthBuffer: true, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) }); this.q = [RT(4), RT(4), RT(4)]; this.dn = [8, 16, 32, 64].map(k => RT(k)); this.up = [8, 16, 32].map(k => RT(k));
    this.r.setRenderTarget(this.main); const gl = this.r.getContext(); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { this.bad = true; this.free(); } this.r.setRenderTarget(null);
  },
  make() {
    const V2 = () => new THREE.Vector2(), mat = (f, un) => new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 u;\n' + f, uniforms: Object.fromEntries(Object.entries(un).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.Camera();
    this.mDown = mat('uniform sampler2D t; uniform vec2 px; uniform float th; vec3 s(vec2 o){ vec3 c = min(texture2D(t, u + o * px).rgb, vec3(8.)); if (th > 0.) { float l = max(c.r, max(c.g, c.b)); c *= max(0., l - th) / max(l, 1e-4); } return c; } void main(){ gl_FragColor = vec4(s(vec2(0.)) * .25 + (s(vec2(1., 1.)) + s(vec2(-1., 1.)) + s(vec2(1., -1.)) + s(vec2(-1., -1.))) * .1875, 1.); }', { t: null, px: V2(), th: 0 });
    this.mUp = mat('uniform sampler2D a, b; uniform vec2 px; void main(){ vec3 c = texture2D(b, u).rgb * .25; for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? 1. : -1., i % 2 == 0 ? 1. : -1.) * px; c += texture2D(b, u + o).rgb * .1875; } gl_FragColor = vec4(texture2D(a, u).rgb + c, 1.); }', { a: null, b: null, px: V2() });
    this.mAux = mat(`uniform sampler2D c, d; uniform vec2 sun, nf; uniform float on, asp; float z(vec2 p){ float q = texture2D(d, p).r * 2. - 1.; return 2. * nf.x * nf.y / (nf.y + nf.x - q * (nf.y - nf.x)); } float rn(vec2 k){ return fract(sin(dot(gl_FragCoord.xy, k)) * 43758.5); }
      void main(){ float z0 = z(u), ao = 0.; if (z0 < 70.) { float R = .6 / z0, a = rn(vec2(12.9898, 78.233)) * 6.283; for (int i = 0; i < 9; i++) { float k = (float(i) + .5) / 9., an = a + float(i) * 2.4; float dz = z0 - z(u + vec2(cos(an) * asp, sin(an)) * R * sqrt(k)); ao += smoothstep(.05, .35, dz) * smoothstep(1.7, .5, dz); } ao /= 9.; }
      vec3 g = vec3(0.); if (on > 0.) { vec2 st = (sun - u) / 22., p = u + st * rn(vec2(39.3, 11.1)); float w = 1.; for (int i = 0; i < 22; i++) { if (p.x > 0. && p.x < 1. && p.y > 0. && p.y < 1.) g += step(.99995, texture2D(d, p).r) * min(texture2D(c, p).rgb, vec3(1.6)) * w * smoothstep(.45, .02, length((p - sun) * vec2(1. / asp, 1.))); p += st; w *= .93; } g *= on / 22.; }
      gl_FragColor = vec4(g, 1. - ao); }`, { c: null, d: null, sun: V2(), nf: V2(), on: 0, asp: 1 });
    this.mBlur = mat('uniform sampler2D t; uniform vec2 px; void main(){ vec4 c = vec4(0.); float w = 0.; for (int i = -2; i <= 2; i++) { float k = exp(-float(i * i) / 3.); c += texture2D(t, u + px * float(i)) * k; w += k; } gl_FragColor = c / w; }', { t: null, px: V2() });
    this.mEnd = mat(`uniform sampler2D c, aux, bloom; uniform vec2 px; uniform float ex, bl, ao, vig, sat, warm; uniform vec3 sunc; const vec3 L = vec3(.2126, .7152, .0722);
      float lu(vec3 q){ float l = dot(q, L); return l / (1. + l); } vec3 T(vec2 p){ return texture2D(c, p).rgb; }
      vec3 edge(vec2 p){ vec3 m = T(p); float a = lu(T(p + vec2(-px.x, -px.y))), b = lu(T(p + vec2(px.x, -px.y))), d = lu(T(p + vec2(-px.x, px.y))), e = lu(T(p + px)), l = lu(m), mn = min(l, min(min(a, b), min(d, e))), mx = max(l, max(max(a, b), max(d, e))); if (mx - mn < max(.012, mx * .1)) return m;
        vec2 r = vec2(-((a + b) - (d + e)), (a + d) - (b + e)); r = clamp(r / (min(abs(r.x), abs(r.y)) + max((a + b + d + e) * .03125, .0078)), -8., 8.) * px; vec3 A = .5 * (T(p + r * (1. / 3. - .5)) + T(p + r * (2. / 3. - .5))), B = A * .5 + .25 * (T(p - r * .5) + T(p + r * .5)); float lb = lu(B); return lb < mn || lb > mx ? A : B; }
      vec3 neutral(vec3 k){ float x = min(k.r, min(k.g, k.b)), o = x < .08 ? x - 6.25 * x * x : .04; k -= o; float p = max(k.r, max(k.g, k.b)); if (p < .76) return k; float d = .24, n = 1. - d * d / (p + d - .76); k *= n / p; float g = 1. - 1. / (.15 * (p - n) + 1.); return mix(k, vec3(n), g); }
      void main(){ vec4 x = texture2D(aux, u); vec3 k = edge(u) * mix(1., x.a, ao) + texture2D(bloom, u).rgb * bl + x.rgb * sunc; k = neutral(k * ex); float l = dot(k, L); k = max(mix(vec3(l), k, sat), 0.); k *= mix(vec3(1.), mix(vec3(.90, .97, 1.13), vec3(1.05, 1.0, .94), smoothstep(.03, .6, l)), warm); k = mix(k, k * k * (3. - 2. * k), warm * .12);
        vec2 v = u - .5; k *= 1. - vig * smoothstep(.12, .62, dot(v, v) * 1.5); gl_FragColor = vec4(clamp(k, 0., 1.), 1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5) - .5) / 255.; }`, { c: null, aux: null, bloom: null, px: V2(), ex: 1, bl: .5, ao: .8, vig: .35, sat: 1.1, warm: 1, sunc: new THREE.Color() });
  },
  pass(m, out) { this.quad.material = m; this.r.setRenderTarget(out); this.r.render(this.qs, this.qc); },
  draw(scene, cam, W) { // W is the land, or nothing for a minigame, which only gets glow and smooth edges
    const r = this.r, best = this.best(); GLOW.color.setScalar(best && W ? 1.55 : 1); if (W) W.sunMesh.material.color.setScalar(best ? 1.35 : 1);
    if (best) { const c = r.domElement; if (this.w !== c.width || this.h !== c.height || !this.main) this.size(c.width, c.height); } if (!this.best()) { r.setRenderTarget(null); r.render(scene, cam); return; }
    if (!this.quad) this.make(); const w = this.w, h = this.h, tm = r.toneMapping, D = this.mDown.uniforms, dn = this.dn, q = this.q; r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(this.main); r.render(scene, cam);
    D.t.value = this.main.texture; D.px.value.set(1 / w, 1 / h); D.th.value = 0; this.pass(this.mDown, q[0]); D.t.value = q[0].texture; D.th.value = W ? 0.92 : 1.02; D.px.value.set(3 / w, 3 / h); this.pass(this.mDown, dn[0]); D.th.value = 0;
    for (let i = 1; i < 4; i++) { D.t.value = dn[i - 1].texture; D.px.value.set(0.9 / dn[i - 1].width, 0.9 / dn[i - 1].height); this.pass(this.mDown, dn[i]); } let b = dn[3]; const U = this.mUp.uniforms; for (let i = 2; i >= 0; i--) { U.a.value = dn[i].texture; U.b.value = b.texture; U.px.value.set(1 / b.width, 1 / b.height); this.pass(this.mUp, this.up[i]); b = this.up[i]; }
    const E = this.mEnd.uniforms;
    if (W) {
      const A = this.mAux.uniforms, s = _gv.copy(W.sunMesh.position).sub(cam.position).normalize(), front = s.dot(cam.getWorldDirection(_gw)); s.copy(W.sunMesh.position).project(cam); A.c.value = q[0].texture; A.d.value = this.main.depthTexture; A.sun.value.set(s.x * 0.5 + 0.5, s.y * 0.5 + 0.5); A.nf.value.set(cam.near, cam.far); A.asp.value = h / w; A.on.value = front > 0.1 ? step01(0.1, 0.5, front) * (0.25 + W.light * 0.75) : 0; this.pass(this.mAux, q[1]);
      const B = this.mBlur.uniforms; B.t.value = q[1].texture; B.px.value.set(4 / w, 0); this.pass(this.mBlur, q[2]); B.t.value = q[2].texture; B.px.value.set(0, 4 / h); this.pass(this.mBlur, q[1]); E.sunc.value.copy(W.dir.color); E.aux.value = q[1].texture;
    } else { E.sunc.value.set(0, 0, 0); E.aux.value = q[0].texture; }
    E.ao.value = W ? 0.85 : 0; E.vig.value = W ? 0.2 : 0; E.warm.value = W ? 1 : 0; E.sat.value = W ? 1.1 : 1.04; E.bl.value = W ? 0.42 : 0.3; E.ex.value = r.toneMappingExposure * (W ? 1.22 : 1); E.c.value = this.main.texture; E.bloom.value = b.texture; E.px.value.set(1 / w, 1 / h); this.pass(this.mEnd, null); r.toneMapping = tm;
  },
};
const _gv = new THREE.Vector3(), _gw = new THREE.Vector3();
