
// ============================================================================
// "CRUMBS OF THUNDER": the imagination sequence
// The needle drops; the camera pulls slowly up and away from Gus and Wendell until their home is a dot, the dot
// fades into a starfield, and the camera turns to find them sitting on a giant biscuit, slowly turning in space,
// circled by giant gold musical notes. Mid-song the picture starts to feed back on itself (the Howlround effect,
// from Stephen's Howlround app), cycling through its looks; near the end the camera turns away to the stars, the
// effects and the stars fade, and the camera travels back down to the real Gus and Wendell at the record player.
// ============================================================================

/* ---- HOWLROUND: video feedback, ported from the Howlround app (SWoWanders/Howlround) ----
   each generation the previous frame is re-filmed slightly zoomed, rotated and shifted, overdriven, colour-drifted
   and softened, then the live picture is keyed on top. Runs on the viewer's GPU in its own small canvas. */
function createHowlround(opt) {
  opt = opt || {};
  let W = opt.width || 854, H = opt.height || 480;
  const canvas = opt.canvas || document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, alpha: false, antialias: false, premultipliedAlpha: false });
  if (!gl) return null;
  const DEFAULTS = { zoom: 1.03, rotate: 1.5, offsetX: 0, offsetY: 0, centerX: 0, centerY: 0, decay: .96, contrast: 1.25, bright: 0, sat: 1, hue: 3, chroma: 0, blur: .6, warp: .2, invert: 0, edge: 0, frame: 0, srcMix: 1, key: .35, keySoft: .15, mode: 0, drift: 0, speed: 1, grain: .02, scan: 0, vignette: .25, glow: .3 };
  const P = Object.assign({}, DEFAULTS, opt.params || {});
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const PREC = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  const FB = PREC + `
varying vec2 v;
uniform sampler2D uPrev,uSrc;
uniform vec2 uRes,uOffset,uCenter;
uniform float uZoom,uRot,uDecay,uHue,uContrast,uBright,uSat,uChroma,uBlur,uWarp,uTime,uSrcMix,uKey,uKeySoft,uEdge,uMode,uGrain,uHasSrc,uFrame;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
vec2 xf(vec2 uv,float z){
  float a=uRes.x/uRes.y; vec2 q=uv-.5-uCenter; q.x*=a;
  float c=cos(uRot),s=sin(uRot); q=mat2(c,-s,s,c)*q/z; q.x/=a;
  return q+.5+uCenter-uOffset;}
vec3 S(vec2 uv){
  if(uEdge>1.5) uv=fract(uv);
  else if(uEdge>.5) uv=1.-abs(1.-mod(uv,2.));
  else {
    vec2 d=min(uv,1.-uv); float m=min(d.x*uRes.x/uRes.y,d.y);
    if(m<0.) return vec3(0.);
    if(uFrame>0.&&m<.02) return vec3(uFrame*smoothstep(0.,.006,m));
  }
  return texture2D(uPrev,uv).rgb;}
vec3 B(vec2 uv){
  if(uBlur<.01) return S(uv);
  vec2 px=uBlur/uRes;
  return (S(uv)*2.+S(uv+vec2(px.x,0.))+S(uv-vec2(px.x,0.))+S(uv+vec2(0.,px.y))+S(uv-vec2(0.,px.y)))/6.;}
vec3 hueRot(vec3 c,float a){const vec3 k=vec3(.57735);float ca=cos(a);return c*ca+cross(k,c)*sin(a)+k*dot(k,c)*(1.-ca);}
void main(){
  vec2 w=vec2(noise(v*9.+vec2(uTime*.6,0.)),noise(v*9.+vec2(3.7,uTime*.57)))-.5;
  w+=.5*(vec2(noise(v*23.+vec2(0.,uTime*1.1)),noise(v*23.+vec2(8.1,-uTime)))-.5);
  vec2 b=v+w*uWarp*.006;
  vec3 col;
  if(uChroma<.0005){ col=B(xf(b,uZoom)); }
  else { col.r=B(xf(b,uZoom*(1.+uChroma))).r; col.g=B(xf(b,uZoom)).g; col.b=B(xf(b,uZoom*(1.-uChroma))).b; }
  col=hueRot(col,uHue);
  float l=dot(col,vec3(.299,.587,.114));
  col=mix(vec3(l),col,uSat);
  col=(col-.5)*uContrast+.5+uBright;
  vec3 hi=max(col-.8,0.); col=min(col,.8)+hi/(1.+5.*hi);
  col*=uDecay;
  if(uHasSrc>.5){
    vec3 s=texture2D(uSrc,v).rgb;
    float sl=dot(s,vec3(.299,.587,.114));
    if(uMode<.5){ float k=smoothstep(uKey-uKeySoft,uKey+uKeySoft,sl)*uSrcMix; col=mix(col,s,k); }
    else if(uMode<1.5){ col+=s*uSrcMix; }
    else { col=max(col,s*uSrcMix); }
  }
  col+=(hash(v*uRes+fract(uTime)*91.)-.5)*(1.5/255.+uGrain);
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;
  const DS = PREC + `
varying vec2 v;
uniform sampler2D uTex; uniform vec2 uRes; uniform float uScan,uVig,uGlow,uInvert;
void main(){
  vec3 c=texture2D(uTex,v).rgb;
  if(uGlow>.01){vec2 px=2.5/uRes;
    vec3 g=(texture2D(uTex,v+px).rgb+texture2D(uTex,v-px).rgb+texture2D(uTex,v+vec2(px.x,-px.y)).rgb+texture2D(uTex,v+vec2(-px.x,px.y)).rgb)*.25;
    c+=max(g-.55,0.)*uGlow*1.6;}
  c=mix(c,1.-c,uInvert);
  float sl=.5+.5*sin(v.y*240.*6.28318);
  c*=1.-uScan*.45*(1.-sl);
  vec2 d=v-.5; c*=1.-uVig*dot(d,d)*1.8;
  gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;
  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Howlround shader: ' + gl.getShaderInfoLog(s)); return s; }
  function prog(fs) {
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Howlround link: ' + gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
    return { p, u };
  }
  const fbP = prog(FB), dsP = prog(DS);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  function mkTex(w, h) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    return t;
  }
  let tex = [], fbo = [], cur = 0;
  function alloc() {
    tex.forEach(t => gl.deleteTexture(t)); fbo.forEach(f => gl.deleteFramebuffer(f));
    tex = [mkTex(W, H), mkTex(W, H)];
    fbo = tex.map(t => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return f; });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  alloc();
  const srcTex = mkTex(0, 0); let hasSrc = false;
  let t0 = performance.now(), pulse = 0, lost = false;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
  function setSource(el) {
    hasSrc = false; if (!el) return;
    const w = el.videoWidth || el.naturalWidth || el.width, h = el.videoHeight || el.naturalHeight || el.height; if (!w || !h) return;
    gl.bindTexture(gl.TEXTURE_2D, srcTex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el); hasSrc = true; } catch (e) { hasSrc = false; }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }
  function step(time) {
    const u = fbP.u, dr = P.drift, pk = pulse;
    const rot = (P.rotate + Math.sin(time * .13) * dr * 3 + pk * 6) * Math.PI / 180;
    const zoom = P.zoom * (1 + Math.sin(time * .29) * dr * .03 + pk * .05);
    const cx = P.centerX + Math.sin(time * .21) * dr * .12, cy = P.centerY + Math.cos(time * .17) * dr * .1;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[1 - cur]); gl.viewport(0, 0, W, H); gl.useProgram(fbP.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[cur]); gl.uniform1i(u.uPrev, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, srcTex); gl.uniform1i(u.uSrc, 1);
    gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uOffset, P.offsetX, P.offsetY); gl.uniform2f(u.uCenter, cx, cy);
    gl.uniform1f(u.uZoom, Math.max(.2, zoom)); gl.uniform1f(u.uRot, rot); gl.uniform1f(u.uDecay, P.decay);
    gl.uniform1f(u.uHue, (P.hue + pk * 25) * Math.PI / 180); gl.uniform1f(u.uContrast, P.contrast); gl.uniform1f(u.uBright, P.bright + pk * .06);
    gl.uniform1f(u.uSat, P.sat); gl.uniform1f(u.uChroma, P.chroma); gl.uniform1f(u.uBlur, P.blur); gl.uniform1f(u.uWarp, P.warp); gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uSrcMix, P.srcMix); gl.uniform1f(u.uKey, P.key); gl.uniform1f(u.uKeySoft, Math.max(.01, P.keySoft)); gl.uniform1f(u.uEdge, P.edge);
    gl.uniform1f(u.uMode, P.mode); gl.uniform1f(u.uGrain, P.grain); gl.uniform1f(u.uFrame, P.edge === 0 ? P.frame : 0); gl.uniform1f(u.uHasSrc, hasSrc && P.srcMix > 0 ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); cur = 1 - cur;
  }
  function display() {
    const u = dsP.u; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(dsP.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[cur]); gl.uniform1i(u.uTex, 0); gl.uniform2f(u.uRes, W, H);
    gl.uniform1f(u.uScan, P.scan); gl.uniform1f(u.uVig, P.vignette); gl.uniform1f(u.uGlow, P.glow); gl.uniform1f(u.uInvert, P.invert ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  return {
    canvas, params: P, defaults: DEFAULTS,
    get ok() { return !lost && !gl.isContextLost(); },
    set(o) { Object.assign(P, o); },
    render(source) { if (lost || gl.isContextLost()) return false; setSource(source); const time = (performance.now() - t0) / 1000; const n = Math.max(1, Math.min(4, Math.round(P.speed))); for (let i = 0; i < n; i++) step(time + i * .016); display(); pulse *= .86; if (pulse < .002) pulse = 0; return true; },
    kick(a) { pulse = Math.min(1.5, pulse + (a == null ? 1 : a)); },
    clear() { fbo.forEach(f => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); },
    resize(w, h) { W = w; H = h; canvas.width = w; canvas.height = h; alloc(); },
    get width() { return W; }, get height() { return H; }
  };
}
/* the Howlround app's looks, inspired by broadcast feedback graphics of the 60s-80s */
const HOWLROUND_PRESETS = {
  'Vortex ’63': { zoom: .975, rotate: 6, offsetX: 0, offsetY: 0, decay: .99, contrast: 1.22, bright: 0, sat: 0, hue: 0, chroma: 0, blur: 2, warp: 2.5, invert: 0, edge: 0, frame: 0, srcMix: 1, key: .4, keySoft: .2, mode: 0, drift: .35, speed: 1, grain: .02, scan: .35, vignette: .5, glow: .5 },
  'Tunnel of Screens': { zoom: .88, rotate: 1.2, offsetX: 0, offsetY: 0, decay: .985, contrast: 1, bright: 0, sat: 1.1, hue: 3, chroma: 0, blur: .3, warp: 0, invert: 0, edge: 0, frame: .85, srcMix: 1, key: .08, keySoft: .06, mode: 0, drift: .2, speed: 1, grain: .015, scan: .25, vignette: .3, glow: .25 },
  'Colour Seventies': { zoom: .975, rotate: -4, offsetX: 0, offsetY: 0, decay: .975, contrast: 1.08, bright: 0, sat: 1.3, hue: 6, chroma: .012, blur: 1, warp: .6, invert: 0, edge: 0, frame: 0, srcMix: 1, key: .4, keySoft: .2, mode: 0, drift: .3, speed: 1, grain: .02, scan: .3, vignette: .4, glow: .5 },
  'Pop Studio ’80s': { zoom: .93, rotate: 7, offsetX: 0, offsetY: 0, decay: .985, contrast: 1.2, bright: .01, sat: 1.7, hue: 14, chroma: .006, blur: .4, warp: .1, invert: 0, edge: 0, frame: .6, srcMix: 1, key: .3, keySoft: .12, mode: 0, drift: .15, speed: 1, grain: .015, scan: .2, vignette: .3, glow: .55 },
  'Spiral Mandala': { zoom: .965, rotate: 16, offsetX: 0, offsetY: 0, decay: .97, contrast: 1.15, bright: 0, sat: 1.4, hue: 9, chroma: .004, blur: .6, warp: 0, invert: 0, edge: 1, frame: 0, srcMix: 1, key: .3, keySoft: .15, mode: 0, drift: .1, speed: 1, grain: .01, scan: 0, vignette: .35, glow: .4 },
  'Negative Kaleido': { zoom: .97, rotate: -11, offsetX: 0, offsetY: 0, decay: .975, contrast: 1.12, bright: 0, sat: 1.3, hue: -8, chroma: .006, blur: .7, warp: .2, invert: 1, edge: 1, frame: 0, srcMix: 1, key: .35, keySoft: .15, mode: 0, drift: .2, speed: 1, grain: .015, scan: .25, vignette: .35, glow: .2 },
  'Ghost Trails': { zoom: 1, rotate: 0, offsetX: 0, offsetY: 0, decay: .94, contrast: 1, bright: 0, sat: 1.1, hue: 2.5, chroma: 0, blur: .5, warp: 0, invert: 0, edge: 0, frame: 0, srcMix: 1, key: .12, keySoft: .1, mode: 2, drift: 0, speed: 1, grain: .008, scan: .15, vignette: .25, glow: .3 },
  'Fractal Drift': { zoom: .9, rotate: 9, offsetX: .025, offsetY: .01, decay: .98, contrast: 1.15, bright: 0, sat: 1.5, hue: 7, chroma: .005, blur: .4, warp: .05, invert: 0, edge: 2, frame: 0, srcMix: 1, key: .3, keySoft: .12, mode: 0, drift: .3, speed: 1, grain: .01, scan: .1, vignette: .3, glow: .35 },
  'Smoke Ring': { zoom: 1.02, rotate: 2, offsetX: 0, offsetY: 0, decay: .985, contrast: 1.15, bright: 0, sat: .7, hue: 1.5, chroma: .008, blur: 2.5, warp: 3, invert: 0, edge: 0, frame: 0, srcMix: 1, key: .35, keySoft: .2, mode: 0, drift: .4, speed: 2, grain: .02, scan: .2, vignette: .55, glow: .6 }
};
// the order the looks play in: gentle first, wilder through the middle, softer again toward the end
const HOWL_ORDER = ['Ghost Trails', 'Colour Seventies', 'Tunnel of Screens', 'Spiral Mandala', 'Pop Studio ’80s', 'Fractal Drift', 'Negative Kaleido', 'Vortex ’63', 'Smoke Ring', 'Ghost Trails'];
// the gentle looks only, for The Planets: soft trails, a warm colour wash, a slow tunnel of screens, then soft trails again
const HOWL_MILD = ['Ghost Trails', 'Colour Seventies', 'Tunnel of Screens', 'Colour Seventies', 'Ghost Trails'];
const HOWL = { eng: null, el: null, k: 0, kT: 0, idx: -1, from: null, to: null, blendT: 1, lastSwitch: 0 };
function howlInit() {
  if (HOWL.eng) return HOWL.eng;
  const cv = document.createElement('canvas'); cv.id = 'howl';
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;opacity:0;display:none';
  document.body.insertBefore(cv, document.getElementById('cap'));
  const portrait = innerHeight > innerWidth;
  try { HOWL.eng = createHowlround({ canvas: cv, width: portrait ? 400 : 720, height: portrait ? 720 : 400, params: HOWLROUND_PRESETS['Ghost Trails'] }); } catch (e) { diag('Howlround could not start: ' + e.message); HOWL.eng = null; }
  HOWL.el = cv; return HOWL.eng;
}
// glide every number from one look to the next; switches (edge, mode, invert) flip halfway
function howlLook(name, secs = 4) { const P = HOWLROUND_PRESETS[name]; if (!P || !HOWL.eng) return; HOWL.from = { ...HOWL.eng.params }; HOWL.to = P; HOWL.blendT = 0; HOWL.blendDur = secs; }
function howlTick(dt) {
  const e = HOWL.eng; if (!e) return;
  HOWL.k += (HOWL.kT - HOWL.k) * (1 - Math.exp(-dt * 1.2));
  const vis = HOWL.k > .01; HOWL.el.style.display = vis ? 'block' : 'none'; HOWL.el.style.opacity = HOWL.k.toFixed(3);
  if (HOWL.to && HOWL.blendT < 1) {
    HOWL.blendT = Math.min(1, HOWL.blendT + dt / HOWL.blendDur); const u = HOWL.blendT, s = u * u * (3 - 2 * u), o = {};
    for (const k in HOWL.to) { const a = HOWL.from[k], b = HOWL.to[k]; o[k] = (['edge', 'mode', 'invert'].includes(k)) ? (u < .5 ? a : b) : a + (b - a) * s; }
    e.set(o);
  }
  if (vis) {
    // beats from the song itself kick the feedback (zoom, twist and colour lunge on each thump)
    if (REAL.an) { const d = HOWL.fd || (HOWL.fd = new Uint8Array(REAL.an.frequencyBinCount)); REAL.an.getByteFrequencyData(d); let lo = 0; for (let i = 1; i < 8; i++) lo += d[i]; lo /= 7 * 255; HOWL.avg = (HOWL.avg || lo) * .93 + lo * .07; if (lo > HOWL.avg * 1.18 && lo > .35 && performance.now() - (HOWL.lastKick || 0) > 260) { e.kick(.6); HOWL.lastKick = performance.now(); } }
    e.render(renderer.domElement);
  }
}
// ---- the imagination sequence itself ----
const FANT = { on: false, loaded: false, loading: null, t: 0, phase: '', group: null, biscuit: null, notes: [], stars: null, lights: null };
const FANT_SKY = new THREE.Color(), FANT_BLACK = new THREE.Color('#010104'), FANT_NIGHT = new THREE.Color('#0a1330');
function fantLoad() {
  if (FANT.loading) return FANT.loading;
  FANT.loading = new Promise(res => {
    const L = new GLTFLoader(); let n = 0; const done = () => { if (++n === 2) { FANT.loaded = true; res(true); } };
    L.load('models/scone.glb', g => { let mesh = null; g.scene.traverse(o => { if (o.isMesh && !mesh) mesh = o; }); FANT.sconeGeo = mesh.geometry; FANT.sconeMat = mesh.material; FANT.sconeMat.side = THREE.DoubleSide; FANT.sconeMat.roughness = .85; FANT.sconeMat.metalness = 0; done(); }, undefined, e => { diag('The biscuit model did not load; using a stand-in'); FANT.sconeGeo = null; done(); });
    L.load('models/notes.glb', g => { FANT.noteGeos = []; g.scene.traverse(o => { if (o.isMesh) { const ge = o.geometry.clone(); ge.rotateX(Math.PI / 2); ge.computeVertexNormals(); FANT.noteGeos.push(ge); } }); done(); }, undefined, e => { diag('The musical notes did not load; using stand-ins'); FANT.noteGeos = null; done(); });
  });
  return FANT.loading;
}
// stand-in notes, drawn here, for when models/notes.glb cannot be fetched: a quarter note, an eighth note, two beamed eighths
function noteStandIns() {
  if (FANT.noteFake) return FANT.noteFake;
  const head = (sh, x, y) => { const h = new THREE.Shape(); h.absellipse(x, y, .085, .06, 0, Math.PI * 2, false, .45); sh.push(h); };
  const rect = (sh, x0, y0, x1, y1) => { const r = new THREE.Shape(); r.moveTo(x0, y0); r.lineTo(x1, y0); r.lineTo(x1, y1); r.lineTo(x0, y1); r.closePath(); sh.push(r); };
  const flag = (sh, x, y) => { const f = new THREE.Shape(); f.moveTo(x, y); f.bezierCurveTo(x + .02, y - .1, x + .16, y - .12, x + .1, y - .3); f.bezierCurveTo(x + .12, y - .18, x + .04, y - .14, x, y - .12); f.closePath(); sh.push(f); };
  const mk = shapes => { const g = new THREE.ExtrudeGeometry(shapes, { depth: .05, bevelEnabled: true, bevelThickness: .015, bevelSize: .012, bevelSegments: 3, curveSegments: 16 }); g.center(); g.rotateX(Math.PI / 2); g.computeVertexNormals(); return g; };
  const q = []; head(q, 0, 0); rect(q, .065, 0, .09, .42);
  const e = []; head(e, 0, 0); rect(e, .065, 0, .09, .42); flag(e, .075, .42);
  const b = []; head(b, 0, 0); head(b, .26, 0); rect(b, .065, 0, .09, .42); rect(b, .325, 0, .35, .42); rect(b, .065, .36, .35, .44);
  return FANT.noteFake = [mk(q), mk(e), mk(b)];
}
// the real notes, fetched again if the first try failed (a dropped connection on a phone)
async function noteGeosReady() {
  if (FANT.noteGeos && FANT.noteGeos.length) return;
  await new Promise(res => { const t = setTimeout(res, 6000); new GLTFLoader().load('models/notes.glb', g => { FANT.noteGeos = []; g.scene.traverse(o => { if (o.isMesh) { const ge = o.geometry.clone(); ge.rotateX(Math.PI / 2); ge.computeVertexNormals(); FANT.noteGeos.push(ge); } }); clearTimeout(t); res(); }, undefined, () => { clearTimeout(t); res(); }); });
}
function fantBuild(S) {
  const g = new THREE.Group(); g.name = 'Fantasy'; COLL.props.add(g); FANT.group = g;
  // the giant biscuit, 2.6 m across
  const bis = new THREE.Group(); g.add(bis); FANT.biscuit = bis;
  let geo = FANT.sconeGeo, mat = FANT.sconeMat;
  if (!geo) { geo = new THREE.SphereGeometry(.5, 48, 24); geo.scale(1, 1, .72); geo.translate(0, 0, .26); mat = new THREE.MeshStandardMaterial({ color: '#D9A453', roughness: .9 }); }
  const sm = new THREE.Mesh(geo, mat); sm.scale.setScalar(2.6); sm.position.z = -.48; bis.add(sm); FANT.sconeMesh = sm;
  bis.position.copy(S);
  // giant gold musical notes, drifting in from far away to circle them
  const gold = new THREE.MeshStandardMaterial({ color: '#E8B64A', metalness: 1, roughness: .22, envMapIntensity: 1.4 });
  const geos = FANT.noteGeos && FANT.noteGeos.length ? FANT.noteGeos : noteStandIns();
  FANT.notes = [];
  const r = mulberry32(7);
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(geos[i % geos.length], gold), s = .5 + r() * .35; m.scale.setScalar(s); g.add(m);
    FANT.notes.push({ m, R: 2.35 + r() * 1.1, a: i / 16 * Math.PI * 2 + r() * .3, w: (.18 + r() * .14) * (i % 3 === 2 ? -1 : 1), h: -.4 + r() * 2.3, ph: r() * 6, spin: .4 + r() * .8, in0: 9 + r() * 6 });
  }
  // stars: a big sphere of points around the place in space
  const N = 5000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const u = r() * 2 - 1, th = r() * Math.PI * 2, rr = 1400 + r() * 300, sq = Math.sqrt(1 - u * u);
    pos[i * 3] = S.x + Math.cos(th) * sq * rr; pos[i * 3 + 1] = S.y + Math.sin(th) * sq * rr; pos[i * 3 + 2] = S.z + u * rr;
    const b = .45 + r() * .55, tint = r(); col[i * 3] = b * (tint < .15 ? 1 : tint > .85 ? .8 : .95); col[i * 3 + 1] = b * .95; col[i * 3 + 2] = b * (tint > .85 ? 1 : tint < .15 ? .75 : .95);
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  FANT.starMat = new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, fog: false, depthWrite: false });
  FANT.stars = new THREE.Points(sg, FANT.starMat); FANT.stars.frustumCulled = false; g.add(FANT.stars);
  // space light: a warm key, a cool fill and a rim
  const L = new THREE.Group(); g.add(L); FANT.lights = L;
  const hemi = new THREE.HemisphereLight('#cfe0ff', '#3a2a40', 1.1); hemi.position.set(0, 0, 1); L.add(hemi);
  const key = new THREE.DirectionalLight('#fff1d6', 2.6); key.position.copy(S).add(V(3, -4, 6)); key.target.position.copy(S); L.add(key, key.target);
  const rim = new THREE.DirectionalLight('#9fb8ff', 1.4); rim.position.copy(S).add(V(-5, 4, 2)); rim.target.position.copy(S); L.add(rim, rim.target);
  bis.visible = false; L.visible = false; FANT.notes.forEach(n => n.m.visible = false);
}
// where each of them sits on the biscuit: measured on the real top surface, so nobody sinks in or floats
const _ray = new THREE.Raycaster();
function biscuitTopAt(lx, ly) {
  const b = FANT.biscuit; b.updateMatrixWorld(true);
  const o = b.localToWorld(V(lx, ly, 3)), d = b.localToWorld(V(lx, ly, -3)).sub(o).normalize();
  _ray.set(o, d); const hit = _ray.intersectObject(FANT.sconeMesh, false)[0];
  return hit ? b.worldToLocal(hit.point.clone()).z : 0;
}
function biscuitSeat(p, lx, ly) {
  const s = p.s, L = s.thigh + s.shin, tops = [];
  for (let k = -3; k <= 10; k++) { const x = lx + k / 10 * (L + .06); tops.push([x - lx, biscuitTopAt(x, ly - .06), biscuitTopAt(x, ly + .06)]); }
  const under = Math.max(...tops.filter(t => t[0] <= .04).flatMap(t => [t[1], t[2]]));
  // legs straight out along the top, angled to follow its slope, never through it
  const foot = Math.max(tops[tops.length - 1][1], tops[tops.length - 1][2]), tilt = clamp(Math.atan2(under - foot, L), 0, .45);
  let hip = under + s.legR + .012;
  for (const [dx, a, b] of tops) if (dx > 0) hip = Math.max(hip, Math.max(a, b) + s.legR + .012 + dx * Math.tan(tilt));
  return { lx, ly, hip, tilt };
}
const FANT_SEATS = { Gus: [-.05, .34], Wendell: [-.05, -.36] };
function fantSeatPuppets() {
  for (const p of [WEN, GUS]) {
    const [lx, ly] = FANT_SEATS[p.name], st = biscuitSeat(p, lx, ly); FANT.seat[p.name] = st;
    p.endMove && p.endMove(); for (const sd of [-1, 1]) if (p.holding && p.holding[sd]) p.putBack(p.holding[sd]);
    p.sit(0, 0, Math.PI / 2, 0); p.fit = { x: 0, z: 0, hipX: -Math.PI / 2 + st.tilt, knX: 0, anX: -.4, torsoX: -.08, shX: 0, shY: .08, elX: -.7 };
    for (const sd of [-1, 1]) { p.cur['hipX' + sd] = p.fit.hipX; p.cur['knX' + sd] = 0; }
  }
  fantPlacePuppets();
}
function fantPlacePuppets() {
  const b = FANT.biscuit, yaw = b.rotation.z;
  for (const p of [WEN, GUS]) { const st = FANT.seat[p.name]; if (!st) continue; const w = b.localToWorld(V(st.lx, st.ly, st.hip)); const r = root.worldToLocal(w); p.root.position.set(r.x, r.y, r.z - p.s.hipH); p.heading = p.headingTarget = Math.PI / 2 + yaw; }
}
// ---- the camera's whole journey, and the scene around it, driven by the song's own clock ----
const ease3 = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
function slerpDir(a, b, k) { const q = new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize()); return a.clone().normalize().applyQuaternion(new THREE.Quaternion().slerp(q, k)); }
function fantTimes(D) {
  const s = D / 352;                                  // laid out for the 5:52 song; a shorter one squeezes it all
  return { A: 24 * s, B: 31 * s, C: 41 * s, H0: 150 * s, E1: 315 * s, E2: 328 * s, END: 348 * s, D };
}
async function biscuitDream(opts = {}) {
  await fantLoad(); await noteGeosReady();
  const F = (() => { const a = WEN.headWorld(), b = GUS.headWorld(); return root.worldToLocal(a.add(b).multiplyScalar(.5)); })();
  const C0 = DIRECTOR.pos.clone(), L0 = DIRECTOR.look.clone(), dir0 = C0.clone().sub(F).normalize(), dirTop = V(.32, -.5, 1).normalize(), FAR = 640;
  const Pend = F.clone().addScaledVector(dirTop, FAR), R = 5.6, h = 1.25, S = Pend.clone().add(V(R + 3.5, 0, -h));
  const save = { far: camera.far, fog: scene.fog, wen: { p: WEN.root.position.clone(), h: WEN.heading }, gus: { p: GUS.root.position.clone(), h: GUS.heading } };
  fantBuild(S); FANT.seat = {}; FANT.on = true; FANT.done = false; FANT.t = 0; SHOW.camLock = true;
  const backdrop = scene.getObjectByName('Sky_Backdrop'); if (backdrop) { save.backdrop = backdrop; backdrop.visible = false; }
  camera.far = 5000; camera.updateProjectionMatrix();
  FANT_SKY.copy(scene.background); scene.fog = new THREE.Fog(scene.background.clone(), 260, 900);
  const T = fantTimes(opts.duration || 352), clock0 = performance.now();
  const songT = () => (REAL.el && MUSIC.playing && MUSIC.playing.real ? REAL.el.currentTime : (performance.now() - clock0) / 1000);
  const cam = { p: C0.clone(), l: L0.clone() };
  let seated = false, home = false, lookAway = null, ret = null;
  howlInit(); HOWL.kT = 0; HOWL.k = 0; let look = -1;
  FANT.tick = dt => {
    const t = songT(); FANT.t = t; const bg = scene.background;
    if (t < T.A) {                                                    // A: pull up and away, always looking at them
      const u = t / T.A, e = ease3(u), d = C0.distanceTo(F) * Math.pow(FAR / C0.distanceTo(F), Math.pow(u, 1.35));
      cam.p.copy(F).addScaledVector(slerpDir(dir0, dirTop, ease3(Math.min(1, u * 1.4))), d); cam.l.lerpVectors(L0, F, ease3(Math.min(1, u * 4)));
      bg.copy(FANT_SKY).lerp(FANT_NIGHT, ease3((d - 6) / 300));
    } else if (t < T.B) {                                             // B: the dot fades away; the stars fill the sky
      const u = (t - T.A) / (T.B - T.A); cam.p.copy(F).addScaledVector(dirTop, FAR); cam.l.copy(F);
      bg.copy(FANT_NIGHT).lerp(FANT_BLACK, ease3(u)); scene.fog.far = 900 - 560 * ease3(u); FANT.starMat.opacity = ease3(u);
    } else if (t < T.E1) {                                            // C + D: turn to find them on the biscuit, then circle slowly
      if (!seated) { seated = true; FANT.biscuit.visible = true; FANT.lights.visible = true; FANT.notes.forEach(n => n.m.visible = true); fantSeatPuppets(); FANT.starMat.opacity = 1; bg.copy(FANT_BLACK); scene.fog.far = 340; }
      bg.copy(FANT_BLACK);
      const tc = Math.max(0, t - T.B), u = Math.min(1, tc / (T.C - T.B)), th = Math.PI + (t - T.B) * .075, rr = R + Math.sin(t * .05) * .5;
      const orbit = S.clone().add(V(Math.cos(th) * rr, Math.sin(th) * rr, h + Math.sin(t * .11) * .45)), target = S.clone().add(V(0, 0, .55));
      if (u < 1) { const k = ease3(u); cam.p.lerpVectors(Pend, orbit, k); const dl = slerpDir(F.clone().sub(Pend), target.clone().sub(cam.p), k); cam.l.copy(cam.p).addScaledVector(dl, 10); }
      else { cam.p.copy(orbit); cam.l.copy(target); }
      // the howlround: in at the middle of the song, a new look every 18 seconds or so
      if (t > T.H0) { HOWL.kT = .97; const li = Math.min(HOWL_ORDER.length - 1, Math.floor((t - T.H0) / ((T.E1 - T.H0) / HOWL_ORDER.length))); if (li !== look) { look = li; if (li === 0 && HOWL.eng) { HOWL.eng.set(HOWLROUND_PRESETS[HOWL_ORDER[0]]); HOWL.eng.clear(); } else howlLook(HOWL_ORDER[li]); diag('Howlround look: ' + HOWL_ORDER[li]); } }
    } else if (t < T.E2) {                                            // E1: turn away to the open stars; the effects and the stars fade
      const u = (t - T.E1) / (T.E2 - T.E1); if (!lookAway) lookAway = { p: cam.p.clone(), l: cam.l.clone(), away: cam.p.clone().add(cam.p.clone().sub(S).setZ(0).normalize().multiplyScalar(10)).add(V(0, 0, 6)) };
      cam.p.copy(lookAway.p); const dl = slerpDir(lookAway.l.clone().sub(lookAway.p), lookAway.away.clone().sub(lookAway.p), ease3(Math.min(1, u * 1.6))); cam.l.copy(cam.p).addScaledVector(dl, 10);
      HOWL.kT = 0; FANT.starMat.opacity = 1 - ease3((u - .35) / .65); bg.copy(FANT_BLACK);
    } else if (t < T.END) {                                           // E2: back down through the sky to the real Gus and Wendell
      if (!home) { home = true; FANT.biscuit.visible = false; FANT.lights.visible = false; FANT.notes.forEach(n => n.m.visible = false); fantHome(save); ret = { p: cam.p.clone(), dl: cam.l.clone().sub(cam.p).normalize(), end: opts.endShot || [C0, L0] }; }
      const u = (t - T.E2) / (T.END - T.E2), [Ce, Le] = ret.end, dEnd = Ce.distanceTo(F), dirE = Ce.clone().sub(F).normalize();
      const k1 = ease3(Math.min(1, u * 5));                       // first, turn to look back down and drop to above the house
      const d = FAR * Math.pow(dEnd / FAR, ease3(u)), onPath = F.clone().addScaledVector(slerpDir(dirTop, dirE, ease3((u - .55) / .45)), d);
      cam.p.lerpVectors(ret.p, onPath, k1); const dl = slerpDir(ret.dl, F.clone().sub(cam.p), k1); cam.l.copy(cam.p).addScaledVector(dl, cam.p.distanceTo(F));
      if (u > .8) cam.l.lerp(Le, ease3((u - .8) / .2));
      bg.copy(FANT_BLACK).lerp(FANT_SKY, ease3((u - .2) / .6)); scene.fog.color.copy(bg); scene.fog.far = 340 + 4000 * ease3(u * 1.4); FANT.starMat.opacity = 0;
    } else { cam.p.copy(ret ? ret.end[0] : C0); cam.l.copy(ret ? ret.end[1] : L0); FANT.done = true; }
    scene.fog.color.copy(bg);
    // the biscuit turns slowly; they ride along; the notes circle, spin and bob
    if (seated && !home) {
      const b = FANT.biscuit; b.rotation.z += dt * .09; b.position.z = S.z + Math.sin(t * .6) * .07; fantPlacePuppets();
      for (const n of FANT.notes) { n.a += dt * n.w; const comeIn = ease3((t - T.C + 4) / 10), R2 = n.in0 + (n.R - n.in0) * comeIn;
        n.m.position.set(S.x + Math.cos(n.a) * R2, S.y + Math.sin(n.a) * R2, S.z + n.h + Math.sin(t * .8 + n.ph) * .25); n.m.rotation.z += dt * n.spin; n.m.rotation.x = Math.sin(t * .5 + n.ph) * .3; }
      // they enjoy it: air guitar from Gus, a little conducting from Wendell
      if (!FANT.nextG || t > FANT.nextG) { FANT.nextG = t + 5 + Math.random() * 6; GUS.play(Math.random() < .6 ? 'air_guitar' : 'cheer'); GUS.look = Math.random() < .5 ? WEN : null; }
      if (!FANT.nextW || t > FANT.nextW) { FANT.nextW = t + 6 + Math.random() * 7; WEN.play(Math.random() < .6 ? 'conduct' : 'nod'); WEN.look = Math.random() < .5 ? GUS : null; }
    } else if (!seated && t > 3) {
      if (!FANT.nextG || t > FANT.nextG) { FANT.nextG = t + 4 + Math.random() * 4; GUS.play('air_guitar'); }
      if (!FANT.nextW || t > FANT.nextW) { FANT.nextW = t + 5 + Math.random() * 5; WEN.play('nod'); }
    }
    camera.position.copy(toW(...cam.p.toArray())); camera.lookAt(toW(...cam.l.toArray()));
    DIRECTOR.pos.copy(cam.p); DIRECTOR.look.copy(cam.l); DIRECTOR.goalPos.copy(cam.p); DIRECTOR.goalLook.copy(cam.l);
  };
  try {
    while (!FANT.done && FANT.on) {
      await sleep(250);
      if (SHOW.mode !== 'day') break;
      if (MUSIC.playing === null && songT() < T.E2 - 1 && (performance.now() - clock0) > 4000) { diag('The song stopped early; heading home'); break; }
    }
  } finally { fantEnd(save); }
}
function fantHome(save) {
  // back where they were standing, listening, before the daydream (they never really left)
  for (const [p, s] of [[WEN, save.wen], [GUS, save.gus]]) { p.fit = null; p.stand(); p.root.quaternion.identity(); p.posture = 'stand'; p.root.position.copy(s.p); p.heading = p.headingTarget = s.h; p.look = null; }
}
function fantEnd(save) {
  if (!FANT.on) return; FANT.on = false; FANT.tick = null;
  if (WEN.root.position.z > 20 || GUS.root.position.z > 20) fantHome(save);
  if (save.backdrop) save.backdrop.visible = true;
  camera.far = save.far; camera.updateProjectionMatrix(); scene.fog = save.fog || null; scene.background.copy(FANT_SKY);
  HOWL.kT = 0; HOWL.k = 0; if (HOWL.el) { HOWL.el.style.opacity = 0; HOWL.el.style.display = 'none'; }
  if (FANT.group) { FANT.group.traverse(o => { if (o.geometry && o !== FANT.sconeMesh && !(FANT.noteGeos || []).includes(o.geometry)) o.geometry.dispose(); }); FANT.group.removeFromParent(); FANT.group = null; }
  SHOW.camLock = false; applyLight();
}
