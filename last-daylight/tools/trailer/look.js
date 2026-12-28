// Trailer look: HDR render, rim light and gloss on every surface, bloom, light shafts, ambient occlusion, depth of field, grading.
(() => {
const L = THREE.ShaderLib.lambert;
L.fragmentShader = L.fragmentShader.replace('#include <opaque_fragment>', `
#if NUM_DIR_LIGHTS > 0
{ vec3 V = normalize(vViewPosition), N = normalize(normal), Hv = normalize(V + directionalLights[0].direction); vec3 up = normalize((viewMatrix * vec4(0.,1.,0.,0.)).xyz);
  float fr = pow(1. - clamp(dot(N, V), 0., 1.), 3.), flat_ = 1. - smoothstep(.55, .9, dot(N, up)), nearF = smoothstep(70., 12., length(vViewPosition));
  #if NUM_HEMI_LIGHTS > 0
  outgoingLight += hemisphereLights[0].skyColor * fr * flat_ * nearF * .20 * (.35 + diffuseColor.rgb);
  #endif
  outgoingLight += directionalLights[0].color * (fr * flat_ * .32 + pow(max(dot(N, Hv), 0.), 60.) * .30) * nearF * (.25 + diffuseColor.rgb) * smoothstep(-.35, .3, dot(N, directionalLights[0].direction)); }
#endif
#include <opaque_fragment>`);
const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.Camera(); quad.frustumCulled = false; qs.add(quad);
const mat = (f, un) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 u;\n' + f, uniforms: Object.fromEntries(Object.entries(un).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false });
const RT = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
window.Look = {
  init(w, h, aa) {
    this.w = w; this.h = h; const r = G.r; r.setPixelRatio(1); r.setSize(w, h, false);
    this.main = RT(w, h, { depthBuffer: true, samples: aa || 0, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType), magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter });
    this.q = [RT(w / 4, h / 4), RT(w / 4, h / 4), RT(w / 4, h / 4)]; this.dn = [8, 16, 32, 64].map(k => RT(w / k, h / k)); this.up = [8, 16, 32].map(k => RT(w / k, h / k));
    const V2 = () => new THREE.Vector2(), V3 = () => new THREE.Vector3();
    this.mDown = mat(`uniform sampler2D t; uniform vec2 px; uniform float th; void main(){ vec3 c = vec3(0.); for (int i=-1;i<=1;i++) for (int j=-1;j<=1;j++){ vec3 s = min(texture2D(t, u + vec2(i,j)*px).rgb, vec3(12.)); if (th > 0.) { float l = max(s.r, max(s.g, s.b)); s *= max(0., l - th) / max(l, 1e-4); } c += s * (i==0?2.:1.) * (j==0?2.:1.); } gl_FragColor = vec4(c / 16., 1.); }`, { t: null, px: V2(), th: 0 });
    this.mUp = mat(`uniform sampler2D a, b; uniform vec2 px; void main(){ vec3 c = vec3(0.); for (int i=-1;i<=1;i++) for (int j=-1;j<=1;j++) c += texture2D(b, u + vec2(i,j)*px).rgb * (i==0?2.:1.) * (j==0?2.:1.); gl_FragColor = vec4(texture2D(a, u).rgb + c / 16., 1.); }`, { a: null, b: null, px: V2() });
    this.mAux = mat(`uniform sampler2D c, d; uniform vec2 sun, px, nf; uniform float on, asp, focus, dof; 
      float z(vec2 p){ float q = texture2D(d, p).r * 2. - 1.; return 2. * nf.x * nf.y / (nf.y + nf.x - q * (nf.y - nf.x)); }
      void main(){ float z0 = z(u), ao = 0.; if (z0 < 90.) { float R = .55 / z0; float a = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5) * 6.283; for (int i = 0; i < 12; i++) { float k = (float(i) + .5) / 12.; float an = a + float(i) * 2.4; vec2 o = vec2(cos(an), sin(an) * asp) * R * sqrt(k); float dz = z0 - z(u + o); ao += smoothstep(.04, .3, dz) * smoothstep(1.6, .5, dz); } ao /= 12.; }
      vec3 g = vec3(0.); if (on > 0.) { vec2 p = u, st = (sun - u) / 44.; float w = 1.; float j = fract(sin(dot(gl_FragCoord.xy, vec2(39.3, 11.1))) * 4375.5); p += st * j; for (int i = 0; i < 44; i++) { if (p.x > 0. && p.x < 1. && p.y > 0. && p.y < 1.) { float s = step(.99995, texture2D(d, p).r); vec3 k = min(texture2D(c, p).rgb, vec3(2.)); vec2 q = (p - sun) * vec2(1., asp); g += s * k * w * smoothstep(.5, .02, length(q)); } p += st; w *= .965; } g = g / 44. * on; }
      gl_FragColor = vec4(g, 1. - ao); }`, { c: null, d: null, sun: V2(), px: V2(), nf: V2(), on: 1, asp: 1, focus: 10, dof: 0 });
    this.mBlur = mat(`uniform sampler2D t; uniform vec2 px; void main(){ vec4 c = vec4(0.); float w = 0.; for (int i=-3;i<=3;i++){ float k = exp(-float(i*i)/6.); c += texture2D(t, u + px*float(i))*k; w += k; } gl_FragColor = c / w; }`, { t: null, px: V2() });
    this.mZoom = mat(`uniform sampler2D t; uniform float z; void main(){ vec3 s = vec3(0.); for (int i = 0; i < 16; i++) s += texture2D(t, .5 + (u - .5) * (1. - z * float(i) / 16.)).rgb; gl_FragColor = vec4(s / 16., 1.); }`, { t: null, z: 0 });
    this.mEnd = mat(`uniform sampler2D c, d, aux, blur, bloom, txt, zm; uniform vec2 px, nf, cen; uniform float exp_, bl, focus, dof, vig, ca, zoomB, flash, sat, grain, time, asp, bars, glitch, tA, tS, tG, tY, fade, teal, gam, viv; uniform vec3 fcol, sh, hl, sunc;
      float z(float q){ q = q * 2. - 1.; return 2. * nf.x * nf.y / (nf.y + nf.x - q * (nf.y - nf.x)); }
      float h1(float n){ return fract(sin(n * 91.7) * 4375.5); }
      vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
      vec3 px4(vec2 p){ // edge smoothing
        ivec2 q = ivec2(clamp(p, 0., .99999) / px); vec3 m = texelFetch(c, q, 0).rgb, n = texelFetch(c, q + ivec2(0, 1), 0).rgb, s = texelFetch(c, q - ivec2(0, 1), 0).rgb, e = texelFetch(c, q + ivec2(1, 0), 0).rgb, w = texelFetch(c, q - ivec2(1, 0), 0).rgb; const vec3 L = vec3(.3, .59, .11);
        float lm = dot(m, L), ln = dot(n, L), ls = dot(s, L), le = dot(e, L), lw = dot(w, L), a = min(lm, min(min(ln, ls), min(le, lw))), b = max(lm, max(max(ln, ls), max(le, lw))); if (b - a < .08 * b + .002) return m; bool hz = abs(ln - ls) > abs(le - lw); vec3 across = hz ? (n + s) : (e + w); return mix(m, (m * 2. + across) / 4., smoothstep(.08, .35, (b - a) / (b + .02))); }
      void main(){
        vec2 p = u; if (glitch > 0.) { float r = floor(p.y * 28.), t = floor(time * 24.); if (h1(r + t * 7.) < glitch * .6) p.x += (h1(r * 3. + t) - .5) * .12 * glitch; }
        vec2 v = p - .5; vec3 col; col = px4(p); if (ca > .0002) { vec3 m0 = texelFetch(c, ivec2(clamp(p, 0., .99999) / px), 0).rgb; col.r += texelFetch(c, ivec2(clamp(p + v * ca, 0., .9999) / px), 0).r - m0.r; col.b += texelFetch(c, ivec2(clamp(p - v * ca, 0., .9999) / px), 0).b - m0.b; col = max(col, 0.); }
        float dz = z(texture2D(d, p).r); vec4 ax = texture2D(aux, p); vec3 bk = texture2D(blur, p).rgb;
        col *= mix(1., ax.a, .85 * smoothstep(90., 40., dz)); 
        if (dof > 0.) col = mix(col, bk, clamp(abs(dz - focus) / focus - .35, 0., 1.) * dof);
        if (zoomB > 0.) { col = mix(col, texture2D(zm, p).rgb, smoothstep(.1, .75, length((p - cen) * vec2(1., asp))) * .9); }
        col += texture2D(bloom, p).rgb * bl + ax.rgb * sunc; col *= exp_;
        col = max(col, 0.); float l0 = dot(col, vec3(.2126, .7152, .0722)); col *= mix(vec3(1.), mix(sh, hl, smoothstep(.04, .8, l0)), teal);
        // neon colours: the strongest channel sets the brightness, the others are pushed down, so nothing washes out to white
        float mx = max(col.r, max(col.g, col.b)) + 1e-4; vec3 hue = col / mx; float s0 = 1. - min(hue.r, min(hue.g, hue.b)), s1 = 1. - pow(1. - s0, viv); hue = mix(1. - (1. - hue) * s1 / max(s0, 1e-3), pow(hue, vec3(viv)), .15); hue = mix(hue, vec3(1.), smoothstep(6., 16., mx) * .7);
        col = hue * pow(aces(vec3(mx)).r, gam); float l = dot(col, vec3(.2126, .7152, .0722)); col = mix(vec3(l), col, sat);
        float r = length(v * vec2(1., .82)); col *= 1. - vig * smoothstep(.28, .8, r);
        col = pow(clamp(col, 0., 1.), vec3(1. / 2.2));
        col += (fract(sin(dot(gl_FragCoord.xy * .5 + time * 60., vec2(12.9898, 78.233))) * 43758.5) - .5) * grain * (1. - l * .6);
        col = mix(col, fcol, flash);
        float bar = step(p.y, bars) + step(1. - bars, p.y); col *= 1. - clamp(bar, 0., 1.); col *= fade;
        if (tA > 0.) { vec2 q = (u - vec2(.5, .5 - tY)) / tS + vec2(.5, .5 - tY); if (tG > 0.) { float ro = floor(u.y * 40.), t = floor(time * 30.); if (h1(ro + t * 5.) < tG * .5) q.x += (h1(ro * 7. + t) - .5) * .1 * tG; } float o = .0010 * (1. + tG * 5.); vec4 a = texture2D(txt, q), R = texture2D(txt, q + vec2(o, 0.)), B = texture2D(txt, q - vec2(o, 0.)); if (max(max(a.a, R.a), B.a) > 0. && q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { col = mix(col, vec3(R.r * R.a, a.g * a.a, B.b * B.a) / max(max(a.a, max(R.a, B.a)), .01), max(a.a, max(R.a, B.a) * .75) * tA); } }
        gl_FragColor = vec4(col, 1.); }`,
      { zm: null, c: null, d: null, aux: null, blur: null, bloom: null, txt: null, px: V2(), nf: V2(), cen: new THREE.Vector2(.5, .5), exp_: 1, bl: .5, focus: 10, dof: 0, vig: .75, ca: 0, zoomB: 0, flash: 0, sat: 1.18, grain: .035, time: 0, asp: h / w, bars: 0, glitch: 0, tA: 0, tS: 1, tG: 0, tY: .287, fade: 1, teal: .55, gam: 1.16, viv: 2.2, fcol: new THREE.Vector3(1, 1, 1), sh: new THREE.Vector3(.86, .80, 1.25), hl: new THREE.Vector3(1.08, .98, .92), sunc: new THREE.Vector3(1, .8, .55) });
    this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h; this.tx = new THREE.CanvasTexture(this.cv); this.tx.generateMipmaps = false; this.tx.minFilter = THREE.LinearFilter; this.tkey = '';
  },
  pass(m, out) { quad.material = m; G.r.setRenderTarget(out); G.r.render(qs, qc); },
  text(key, draw) { if (this.tkey === key) return; this.tkey = key; const c = this.cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.w, this.h); c.setTransform(this.w / 1920, 0, 0, this.w / 1920, 0, 0); draw(c); this.tx.needsUpdate = true; },
  draw(scene, cam, o = {}) {
    const r = G.r, w = this.w, h = this.h, tm = r.toneMapping; r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(this.main); r.clear(); r.render(scene, cam);
    const D = this.mDown.uniforms, src = [this.main, ...this.dn];
    D.t.value = this.main.texture; D.px.value.set(1.5 / w, 1.5 / h); D.th.value = 0; this.pass(this.mDown, this.q[0]);
    D.t.value = this.q[0].texture; D.th.value = o.th || .95; D.px.value.set(4 / w, 4 / h); this.pass(this.mDown, this.dn[0]); D.th.value = 0;
    for (let i = 1; i < 4; i++) { D.t.value = this.dn[i - 1].texture; D.px.value.set(1 / this.dn[i - 1].width, 1 / this.dn[i - 1].height); this.pass(this.mDown, this.dn[i]); }
    let b = this.dn[3]; for (let i = 2; i >= 0; i--) { const U = this.mUp.uniforms; U.a.value = this.dn[i].texture; U.b.value = b.texture; U.px.value.set(1 / b.width, 1 / b.height); this.pass(this.mUp, this.up[i]); b = this.up[i]; }
    const A = this.mAux.uniforms, s = G.world.sunMesh.position.clone().project(cam), f = new THREE.Vector3(); cam.getWorldDirection(f); const front = f.dot(G.world.sunMesh.position.clone().sub(cam.position).normalize());
    A.c.value = this.q[0].texture; A.d.value = this.main.depthTexture; A.sun.value.set(s.x * .5 + .5, s.y * .5 + .5); A.nf.value.set(cam.near, cam.far); A.asp.value = h / w; A.on.value = front > .1 ? (o.rays === undefined ? 1 : o.rays) * step01(.1, .45, front) : 0; this.pass(this.mAux, this.q[1]);
    const B = this.mBlur.uniforms; B.t.value = this.q[1].texture; B.px.value.set(4 / w, 0); this.pass(this.mBlur, this.q[2]); B.t.value = this.q[2].texture; B.px.value.set(0, 4 / h); this.pass(this.mBlur, this.q[1]);
    const zb = this.q[2]; B.t.value = this.q[0].texture; B.px.value.set(5 / w, 0); this.b1 = this.b1 || RT(w / 4, h / 4); this.pass(this.mBlur, this.b1); B.t.value = this.b1.texture; B.px.value.set(0, 5 / h); this.pass(this.mBlur, zb);
    if ((o.zoomB || 0) < .004) o.zoomB = 0; else { this.z1 = this.z1 || RT(w / 4, h / 4); const Z = this.mZoom.uniforms; Z.t.value = zb.texture; Z.z.value = o.zoomB; this.pass(this.mZoom, this.z1); this.mEnd.uniforms.zm.value = this.z1.texture; }
    const E = this.mEnd.uniforms, set = { exp_: 1, bl: .5, focus: 10, dof: 0, vig: .75, ca: 0, zoomB: 0, flash: 0, sat: 1.18, grain: .035, time: 0, bars: 0, glitch: 0, tA: 0, tS: 1, tG: 0, tY: .287, fade: 1, teal: .55, gam: 1.16, viv: 2.2, ...o }; for (const k in set) if (E[k] && typeof set[k] === 'number') E[k].value = set[k];
    if (o.fcol) E.fcol.value.set(...o.fcol); else E.fcol.value.set(1, 1, 1); const sc = G.world.dir.color; E.sunc.value.set(sc.r, sc.g, sc.b).multiplyScalar(1.5);
    E.c.value = this.main.texture; E.d.value = this.main.depthTexture; E.aux.value = this.q[1].texture; E.blur.value = zb.texture; E.bloom.value = b.texture; E.txt.value = this.tx; E.px.value.set(1 / w, 1 / h); E.nf.value.set(cam.near, cam.far); this.pass(this.mEnd, null); r.toneMapping = tm;
  },
};
})();
