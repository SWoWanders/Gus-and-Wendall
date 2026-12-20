// ============================================================================
// THE LAIR, BUILT (lair-local metres: x right, y away from the camera, z up; floor at z = 0)
// Built from Stephen's picture of the vertical lair, in the same simple, friendly style as the flat:
// the cavern dome with stalactites and glowing crystals, the riveted elevator tower on the left (with doors
// that slide open), the wall of monitors over the console level with its big glowing porthole, the catwalk,
// the stone motorcycle with the giant G jar in its sidecar on the glowing platform, the costume case,
// the root CELLAR on the right, and down front the trophies, the giant beaver nickel "For saving Sudbury",
// the mustard sofa with its W and G cushions, the workbench and the little crystal pond.
// ============================================================================
const LB = {};
function lbTex(w, h, draw) { const { ctx, tex } = canvasTex(w, h); draw(ctx, w, h); tex.needsUpdate = true; tex.anisotropy = 4; return tex; }
function lbNoise(seed) { const n = vnoise3(seed); return (x, y, z) => n(x, y, z, 3); }
function lbRand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function lbPanel(parent, tex, w, h, pos, rotZ = 0, basic = true, extra = {}) {
  const m = basic ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, ...extra }) : new THREE.MeshStandardMaterial({ map: tex, roughness: .7, ...extra });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.rotation.set(Math.PI / 2, 0, rotZ, 'ZXY'); p.position.set(...pos); parent.add(p); return p;
}
// screens: a few kinds of glowing display
function lbScreens() {
  if (LB.screens) return LB.screens;
  const kinds = [];
  const bg = (c, w, h, col) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,255,255,.08)'; for (let i = 0; i < h; i += 4) { c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } };
  kinds.push(lbTex(256, 192, (c, w, h) => { bg(c, w, h, '#06222e'); c.strokeStyle = '#3fe0ff'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 120); c.bezierCurveTo(60, 60, 120, 150, 256, 70); c.stroke(); c.strokeStyle = '#2a8f6a'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * 30, 0); c.lineTo(i * 30 + 40, 192); c.stroke(); } c.fillStyle = '#ffd84a'; c.font = 'bold 20px Arial'; c.fillText('OTTAWA', 12, 26); c.fillStyle = '#ff4f6a'; c.beginPath(); c.arc(140, 104, 6, 0, 7); c.fill(); }));
  kinds.push(lbTex(256, 192, (c, w, h) => { bg(c, w, h, '#05261c'); c.strokeStyle = '#47ff9a'; c.lineWidth = 2; for (const r of [20, 45, 70, 90]) { c.beginPath(); c.arc(128, 96, r, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(128, 96); c.lineTo(205, 50); c.stroke(); c.fillStyle = '#b8ff5a'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(80 + i * 37, 60 + (i % 2) * 70, 4, 0, 7); c.fill(); } }));
  kinds.push(lbTex(256, 192, (c, w, h) => { bg(c, w, h, '#1b0d2e'); for (let i = 0; i < 10; i++) { const v = 30 + ((i * 53) % 120); c.fillStyle = i % 3 ? '#c36bff' : '#58e0ff'; c.fillRect(14 + i * 23, 170 - v, 15, v); } c.fillStyle = '#fff'; c.font = 'bold 16px Arial'; c.fillText('JAM LEVELS', 12, 22); }));
  kinds.push(lbTex(256, 192, (c, w, h) => { bg(c, w, h, '#0b1d33'); c.strokeStyle = '#59d0ff'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 256; i += 8) c.lineTo(i, 110 + Math.sin(i * .07) * 40 + Math.sin(i * .21) * 12); c.stroke(); c.strokeStyle = '#ff9f43'; c.beginPath(); for (let i = 0; i <= 256; i += 8) c.lineTo(i, 130 + Math.cos(i * .05) * 30); c.stroke(); }));
  kinds.push(lbTex(256, 192, (c, w, h) => { bg(c, w, h, '#2a1a08'); c.fillStyle = '#c89a5a'; c.beginPath(); c.ellipse(128, 104, 62, 44, .3, 0, 7); c.fill(); c.fillStyle = '#8a6030'; for (const [x, y] of [[100, 90], [140, 120], [155, 85], [115, 125]]) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); } c.fillStyle = '#ffd84a'; c.font = 'bold 18px Arial'; c.fillText('POTATO STOCK: LOW', 30, 26); }));
  kinds.push(lbTex(256, 192, (c, w, h) => { bg(c, w, h, '#06222e'); c.strokeStyle = '#3fe0ff'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i * .52; c.beginPath(); c.moveTo(128, 96); c.lineTo(128 + Math.cos(a) * 90, 96 + Math.sin(a) * 70); c.stroke(); } c.fillStyle = '#fff'; c.font = 'bold 16px Arial'; c.fillText('SUDBURY', 12, 22); for (let i = 0; i < 14; i++) { c.fillStyle = '#ffe680'; c.fillRect((i * 71) % 240, (i * 37) % 170 + 10, 3, 3); } }));
  return LB.screens = kinds;
}
// animated screens: radar sweep, scrolling waves, bouncing bars, a pulsing starburst, a dot riding the Ottawa line.
// They redraw about 20 times a second, and only while a screen showing them is actually being drawn.
function lbAnimScreens() {
  if (LB.anim) return LB.anim;
  const scan = (c, w, h, col) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,255,255,.08)'; for (let i = 0; i < h; i += 4) { c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } };
  const draws = [
    (c, w, h, t) => { scan(c, w, h, '#05261c'); c.strokeStyle = '#47ff9a'; c.lineWidth = 2; for (const r of [20, 45, 70, 90]) { c.beginPath(); c.arc(128, 96, r, 0, 7); c.stroke(); }
      const a = t * 1.6; for (let k = 0; k < 14; k++) { c.strokeStyle = `rgba(71,255,154,${.9 - k * .065})`; c.beginPath(); c.moveTo(128, 96); c.lineTo(128 + Math.cos(a - k * .045) * 92, 96 + Math.sin(a - k * .045) * 92); c.stroke(); }
      for (let i = 0; i < 4; i++) { const bx = 80 + i * 37, by = 60 + (i % 2) * 70, ba = Math.atan2(by - 96, bx - 128), d = ((a - ba) % 6.283 + 6.283) % 6.283; c.fillStyle = `rgba(184,255,90,${Math.max(.15, 1 - d / 3)})`; c.beginPath(); c.arc(bx, by, 4, 0, 7); c.fill(); } },
    (c, w, h, t) => { scan(c, w, h, '#0b1d33'); c.lineWidth = 3; c.strokeStyle = '#59d0ff'; c.beginPath(); for (let i = 0; i <= 256; i += 6) c.lineTo(i, 105 + Math.sin(i * .07 + t * 3) * 38 + Math.sin(i * .21 - t * 5) * 10); c.stroke();
      c.strokeStyle = '#ff9f43'; c.beginPath(); for (let i = 0; i <= 256; i += 6) c.lineTo(i, 130 + Math.cos(i * .05 - t * 2) * 28); c.stroke(); },
    (c, w, h, t) => { scan(c, w, h, '#1b0d2e'); for (let i = 0; i < 10; i++) { const v = 40 + (Math.sin(t * (1.3 + i * .37) + i) * .5 + .5) * 110; c.fillStyle = i % 3 ? '#c36bff' : '#58e0ff'; c.fillRect(14 + i * 23, 172 - v, 15, v); }
      c.fillStyle = '#fff'; c.font = 'bold 16px Arial'; c.fillText('JAM LEVELS', 12, 22); },
    (c, w, h, t) => { scan(c, w, h, '#06222e'); const p = .75 + Math.sin(t * 2.4) * .25; c.strokeStyle = '#3fe0ff'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i * .52 + t * .3; c.beginPath(); c.moveTo(128, 96); c.lineTo(128 + Math.cos(a) * 90 * p, 96 + Math.sin(a) * 70 * p); c.stroke(); }
      c.fillStyle = '#fff'; c.font = 'bold 16px Arial'; c.fillText('SUDBURY', 12, 22); c.fillStyle = '#9ff'; c.beginPath(); c.arc(128, 96, 5 + p * 4, 0, 7); c.fill(); },
    (c, w, h, t) => { scan(c, w, h, '#06222e'); c.strokeStyle = '#2a8f6a'; c.lineWidth = 2; const o = (t * 20) % 30; for (let i = -1; i < 10; i++) { c.beginPath(); c.moveTo(i * 30 + o, 0); c.lineTo(i * 30 + o + 40, 192); c.stroke(); }
      c.strokeStyle = '#3fe0ff'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 120); c.bezierCurveTo(60, 60, 120, 150, 256, 70); c.stroke();
      const u = (t * .25) % 1, bz = (a, b, cc, d) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * cc + u ** 3 * d; c.fillStyle = '#ff4a5a'; c.beginPath(); c.arc(bz(0, 60, 120, 256), bz(120, 60, 150, 70), 7, 0, 7); c.fill();
      c.fillStyle = '#ffd84a'; c.font = 'bold 20px Arial'; c.fillText('OTTAWA', 12, 26); },
  ];
  const list = draws.map(d => { const { ctx, tex } = canvasTex(256, 192); tex.anisotropy = 4; d(ctx, 256, 192, 0); tex.needsUpdate = true; return { ctx, tex, d }; });
  let last = 0;
  const tick = () => { const now = performance.now(); if (now - last < 50) return; last = now; const t = now / 1000; for (const a of list) { a.d(a.ctx, 256, 192, t); a.tex.needsUpdate = true; } };
  return LB.anim = { list, tick };
}
function lbSign(text, w = 512, h = 160, fg = '#3a2410', bgc = '#c9a46a', font = 'bold 70px Georgia, serif') {
  return lbTex(w, h, (c) => { c.fillStyle = bgc; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = fg; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle';
    const lines = text.split('\n'); lines.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * h / (lines.length + .6))); });
}
function lbCoinTex() {
  return lbTex(1024, 1024, (c, S) => {
    const g = c.createRadialGradient(S * .4, S * .35, S * .1, S / 2, S / 2, S / 2); g.addColorStop(0, '#e9ecef'); g.addColorStop(.7, '#b9bec4'); g.addColorStop(1, '#8e949b');
    c.fillStyle = g; c.beginPath(); c.arc(S / 2, S / 2, S / 2, 0, 7); c.fill();
    c.strokeStyle = '#7d838a'; c.lineWidth = 14; c.beginPath(); c.arc(S / 2, S / 2, S * .44, 0, 7); c.stroke();
    // the beaver on its rock (in raised relief: a light edge and a dark edge)
    const beaver = (dx, dy, col) => { c.save(); c.translate(S / 2 + dx, S * .53 + dy); c.fillStyle = col;
      c.beginPath(); c.ellipse(0, 0, 175, 105, -.08, 0, 7); c.fill();                         // body
      c.beginPath(); c.ellipse(-170, -40, 72, 60, -.2, 0, 7); c.fill();                       // head
      c.beginPath(); c.ellipse(205, 70, 115, 40, .25, 0, 7); c.fill();                        // tail
      c.beginPath(); c.arc(-150, -95, 18, 0, 7); c.fill();                                    // ear
      c.fillRect(-120, 70, 40, 50); c.fillRect(60, 70, 45, 50);                               // feet
      c.restore(); };
    beaver(-5, -5, '#f4f6f8'); beaver(5, 5, '#6f757c'); beaver(0, 0, '#bfc4ca');
    c.strokeStyle = '#8b9097'; c.lineWidth = 4; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(S / 2 + 120 + i * 16, S * .53 + 40); c.lineTo(S / 2 + 140 + i * 16, S * .53 + 110); c.stroke(); }   // tail crosshatch
    c.fillStyle = '#6f757c'; c.beginPath(); c.arc(S / 2 - 195, S * .53 - 55, 9, 0, 7); c.fill();
    c.fillStyle = '#9aa0a7'; c.fillRect(S * .2, S * .72, S * .6, 18);                           // the rock line
    c.fillStyle = '#5f656c'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 84px Georgia, serif'; c.fillText('5 CENTS', S / 2, S * .2); c.fillText('CANADA', S / 2, S * .86);
    c.font = 'bold 56px Georgia, serif'; c.fillText('W&G', S / 2, S * .77);
    for (const s of [-1, 1]) { c.save(); c.translate(S / 2 + s * 330, S * .5); c.fillStyle = '#7d838a'; c.beginPath(); for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2, r = k % 2 ? 14 : 34; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore(); }   // maple leaves (little stars)
  });
}
function lbEmblem(letter, bg, fg) { return lbTex(256, 256, (c, S) => { c.fillStyle = bg; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.strokeStyle = fg; c.lineWidth = 10; c.stroke(); c.fillStyle = fg; c.font = 'bold 170px Arial Black, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(letter, 128, 138); }); }
// a costume on its stand: legs, body, arms, cape, emblem, boots
function lbCostume(P, x, y, c) {
  const { body, cape, boot, belt, glove } = c;
  P.cyl([x - .1, y, .5], .075, .8, body, { segs: 12 }); P.cyl([x + .1, y, .5], .075, .8, body, { segs: 12 });
  P.box([x - .1, y - .02, .1], [.15, .24, .2], boot); P.box([x + .1, y - .02, .1], [.15, .24, .2], boot);
  P.sphere([x, y, 1.2], .26, body, { scale: [1, .7, 1.45], segs: 16, rings: 10 });
  P.cyl([x, y, .95], .21, .08, belt, { segs: 16 });
  for (const s of [-1, 1]) { P.rod([x + s * .25, y, 1.5], [x + s * .36, y - .02, .95], .06, body); P.sphere([x + s * .37, y - .02, .9], .07, glove, { segs: 10, rings: 6 }); }
  P.box([x, y + .17, 1.0], [.62, .04, 1.05], cape, [0, 0, 0]);
  P.cyl([x, y, 1.68], .05, .12, body, { segs: 10 });           // the neck of the stand
}
function buildLairScene(g) {
  const P = (name) => new Part(name);
  const rock = mat('LairRock', '#3b3352', .95, 0), rockD = mat('LairRockDark', '#2a2438', .95, 0), slate = mat('LairSlate', '#4a4a55', .85, 0);
  const brass = mat('LairBrass', '#b8893a', .35, .9), iron = mat('LairIron', '#4b4f58', .5, .8), copper = mat('LairCopper', '#b76a3c', .35, .85), wood = mat('LairWood', '#7a5230', .7, 0), woodD = mat('LairWoodD', '#4e3420', .8, 0);
  const glass = mat('LairGlass', '#bfe6ff', .05, .1, { opacity: .18, double: true }), gold = mat('LairGold', '#e0b440', .25, 1);
  const cyan = mat('LairCyanGlow', '#38e8ff', .3, 0, { emissive: '#38e8ff', ei: 2.5 }), blueX = mat('LairBlueCrystal', '#6fc8ff', .2, 0, { emissive: '#3a9cff', ei: 1.6, opacity: .9 }), purpX = mat('LairPurpleCrystal', '#b07dff', .2, 0, { emissive: '#8a46ff', ei: 1.6, opacity: .9 });
  const warmBulb = mat('LairBulb', '#ffd890', .3, 0, { emissive: '#ffc060', ei: 3 }), stone = mat('LairStone', '#8f8c86', .95, 0), stoneD = mat('LairStoneD', '#67635d', .95, 0), tire = mat('LairTire', '#2a2a2a', .9, 0);
  // ---- the cavern: a lumpy dome, with stalactites ----
  { const geo = new THREE.SphereGeometry(1, 72, 30, 0, Math.PI * 2, 0, Math.PI / 2); geo.rotateX(Math.PI / 2); const pa = geo.attributes.position, n = lbNoise(7), v = V(0, 0, 0);
    for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); const k = 1 + .14 * (n(v.x * 3 + 5, v.y * 3, v.z * 3) - .5) * 2 + .05 * (n(v.x * 9, v.y * 9 + 3, v.z * 9) - .5) * 2; const bx = v.x * 7.6, by = v.y * 8.2, ce = Math.max(0, 1 - Math.hypot((by + .4) / 2.6, Math.max(0, 6.4 - bx) / 1.6) ** 2) * (v.z < .45 ? 1 : Math.max(0, 1 - (v.z - .45) / .2));   // the rock stays well behind the cellar room
      const kk = Math.max(k, k + (1.32 - k) * ce); pa.setXYZ(i, v.x * 7.6 * kk, v.y * 8.2 * kk, Math.max(0, v.z) * 9.5 * kk); }
    geo.computeVertexNormals(); const m = new THREE.MeshStandardMaterial({ color: '#3a3350', roughness: .95, side: THREE.BackSide, flatShading: true });
    const dome = new THREE.Mesh(geo, m); dome.position.set(0, 5, -.2); dome.receiveShadow = true; g.add(dome); LB.dome = { n, k: (x, y, z) => 1 };
    const st = P('Lair_Stalactites'), r = mulberry32(5);
    for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * .85, x = Math.cos(a) * rr * 7.6, y = 5 + Math.sin(a) * rr * 8.2, top = 9.5 * Math.sqrt(Math.max(0, 1 - rr * rr)) * .93, L = .4 + r() * 1.5;
      if (top < 3.5) continue; st.cyl([x, y, top - L / 2], .05 + r() * .16, L, r() < .5 ? rock : rockD, { segs: 7, r2: .005, rot: [180, 0, 0] }); }
    st.build(null, { parent: g }); }
  // floor: slate flags, with a dark seam grid
  { const t = lbTex(512, 512, (c, S) => { c.fillStyle = '#4d4c56'; c.fillRect(0, 0, S, S); const r = mulberry32(2); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 70 + r() * 25; c.fillStyle = `rgb(${v},${v - 2},${v + 8})`; c.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8);
    const f = new THREE.Mesh(new THREE.CircleGeometry(9, 48), new THREE.MeshStandardMaterial({ map: t, roughness: .8 })); f.position.set(0, 5, .001); f.receiveShadow = true; g.add(f); }
  // ---- crystals: blue on the left, purple on the right ----
  { const cr = P('Lair_Crystals'), r = mulberry32(9);
    const cluster = (x, y, z, m, s) => { for (let k = 0; k < 6; k++) { const L = (.4 + r() * .7) * s, ax = (r() - .5) * 70, ay = (r() - .5) * 70; cr.cyl([x + (r() - .5) * .3 * s, y + (r() - .5) * .3 * s, z + L / 2], .07 * s + r() * .05 * s, L, m, { segs: 6, r2: .01, rot: [ax, ay, 0] }); } };
    for (const [x, y, z, s] of [[-6.6, 3.2, .1, 1.4], [-6.2, 5.0, 2.6, 1], [-6.7, 1.4, 1.2, 1.1], [-5.6, 3.8, 0, .9], [-6.4, 8.0, 3.8, 1], [-4.2, 1.2, 0, .7]]) cluster(x, y, z, blueX, s);
    for (const [x, y, z, s] of [[6.5, 8.6, 4.2, 1.3], [6.9, 6.8, 5.6, 1], [6.2, 3.2, 1.1, 1], [5.8, 9.6, 6.6, 1.1], [6.6, 2.2, 0, .9]]) cluster(x, y, z, purpX, s);
    cr.build(null, { parent: g, shadow: false }); }
  // ---- the elevator tower (left), with sliding doors ----
  { const E = LB.elev = { x: -4.6, y: 6.6, w: 1.7, h: 8.5 }, x0 = E.x - E.w / 2, x1 = E.x + E.w / 2, y0 = E.y - E.w / 2, y1 = E.y + E.w / 2, et = P('Lair_Elevator');
    for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) et.box([x, y, E.h / 2], [.12, .12, E.h], iron);
    for (let z = 2.4; z < E.h; z += 1.6) { et.box([E.x, y0, z], [E.w, .1, .1], brass); et.box([E.x, y1, z], [E.w, .1, .1], brass); et.box([x0, E.y, z], [.1, E.w, .1], brass); et.box([x1, E.y, z], [.1, E.w, .1], brass); }
    et.box([E.x, y1, 1.2], [E.w, .08, 2.4], iron); et.box([x0, E.y, 1.2], [.08, E.w, 2.4], iron); et.box([x1, E.y, 1.2], [.08, E.w, 2.4], iron);
    et.box([E.x - .7, y0, 1.15], [.3, .1, 2.3], iron); et.box([E.x + .7, y0, 1.15], [.3, .1, 2.3], iron); et.box([E.x, y0, 2.33], [E.w - .02, .16, .2], brass);   // door frame (deeper than the posts and lower than the ring, so no two faces share a plane and flicker)
    for (let z = 2.6; z < E.h - .3; z += 1.6) { et.box([E.x, y0 + .01, z + .8], [E.w - .1, .02, 1.45], glass); et.box([x0 + .01, E.y, z + .8], [.02, E.w - .1, 1.45], glass); et.box([x1 - .01, E.y, z + .8], [.02, E.w - .1, 1.45], glass); }
    et.box([E.x, E.y, .03], [E.w - .1, E.w - .1, .06], brass);                                           // the car's floor
    et.box([E.x, E.y, 2.3], [E.w - .14, E.w - .14, .08], brass);                                         // the car's roof
    for (const s of [-.3, .3]) et.rod([E.x + s, E.y, 2.35], [E.x + s, E.y, E.h - .6], .02, iron);          // cables
    // the big gear wheel up top
    const gz = E.h - .5; et.cyl([E.x, y0 - .15, gz], .9, .1, brass, { segs: 32, rot: [90, 0, 0], caps: true }); et.cyl([E.x, y0 - .2, gz], .7, .12, rockD, { segs: 32, rot: [90, 0, 0] });
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI; et.box([E.x, y0 - .22, gz], [1.4, .06, .08], brass, [0, k * 30, 0]); }
    for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; et.box([E.x + Math.cos(a) * .95, y0 - .15, gz + Math.sin(a) * .95], [.12, .08, .12], brass, [0, -a * 180 / Math.PI, 0]); }
    et.build(null, { parent: g });
    // the doors: two steel leaves with a porthole each
    const doorM = mat('LairDoor', '#6c7078', .45, .85), porthole = mat('LairPorthole', '#ffd89a', .2, 0, { emissive: '#ffb850', ei: 1.2 });
    E.doors = [-1, 1].map(s => { const d = new THREE.Group(); const leaf = new THREE.Mesh(new THREE.BoxGeometry(.56, .06, 2.2), doorM); leaf.position.z = 1.1; d.add(leaf);
      for (let k = 0; k < 6; k++) for (const xx of [-.24, .24]) { const rv = new THREE.Mesh(new THREE.SphereGeometry(.012, 6, 4), brass); rv.position.set(xx, -.035, .3 + k * .32); d.add(rv); }
      const ph = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .07, 20), porthole); ph.position.set(-s * .1, 0, 1.55); d.add(ph); const rim = new THREE.Mesh(new THREE.TorusGeometry(.1, .018, 8, 20), brass); rim.rotation.x = Math.PI / 2; rim.position.set(-s * .1, -.04, 1.55); d.add(rim);
      d.position.set(E.x + s * .28, y0 - .02, 0); d.userData.closed = E.x + s * .28; d.userData.open = E.x + s * .82; g.add(d); return d; });
    const car = new THREE.PointLight('#ffcf88', 3, 3.2, 1.5); car.position.set(E.x, E.y, 2.0); g.add(car);
  }
  // ---- the back: console level, the big porthole, the catwalk, and the wall of monitors ----
  { const bk = P('Lair_Back'), Y = 10.6;
    bk.box([0, Y + .3, 1.5], [8.4, .4, 3.0], rockD); bk.box([0, Y, 3.0], [8.4, 1.4, .14], iron);               // the console wall, and the catwalk deck
    for (let x = -4; x <= 4.01; x += .5) bk.rod([x, Y - .68, 3.07], [x, Y - .68, 3.95], .025, brass);
    bk.rod([-4.2, Y - .68, 3.95], [4.2, Y - .68, 3.95], .035, brass); bk.rod([-4.2, Y - .68, 3.5], [4.2, Y - .68, 3.5], .025, brass);
    for (const x of [-3.6, 3.6]) bk.box([x, Y - .55, 1.5], [.14, .14, 3.0], iron);
    // the porthole machine
    bk.cyl([0, Y + .05, 1.75], 1.05, .2, brass, { segs: 40, rot: [90, 0, 0] }); bk.cyl([0, Y, 1.75], .85, .22, iron, { segs: 40, rot: [90, 0, 0] });
    for (let k = 0; k < 8; k++) bk.box([0, Y - .12, 1.75], [1.6, .05, .07], brass, [0, k * 22.5, 0]);
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; bk.sphere([Math.cos(a) * .95, Y - .1, 1.75 + Math.sin(a) * .95], .035, brass, { segs: 8, rings: 5 }); }
    bk.sphere([0, Y - .15, 1.75], .22, cyan, { segs: 20, rings: 12 });
    // consoles either side
    for (const s of [-1, 1]) { bk.box([s * 2.3, Y - .5, .5], [1.8, .7, 1.0], copper); bk.box([s * 2.3, Y - .7, 1.05], [1.8, .4, .12], iron, [25, 0, 0]); }
    // pipes
    for (const [a, b] of [[[-4.2, Y, .4], [-4.2, Y, 6.8]], [[4.2, Y, .4], [4.2, Y, 6.8]], [[-4.2, Y - .1, 6.8], [4.2, Y - .1, 6.8]], [[-6, 8.6, 5.2], [-4.2, Y, 5.2]], [[6, 8.6, 5.6], [4.2, Y, 5.6]]]) bk.rod(a, b, .08, copper, 12);
    bk.box([0, Y + .15, 5.2], [8.4, .2, 3.8], iron);                       // the monitor wall's backing
    bk.build(null, { parent: g });
    // the screens
    const S = lbScreens(), r = mulberry32(21), frames = P('Lair_ScreenFrames'); let k = 0;
    for (let row = 0; row < 3; row++) for (let col = 0; col < 7; col++) {
      const w = .85 + r() * .25, h = .7 + r() * .2, x = -3.5 + col * 1.17 + (r() - .5) * .12, z = 3.75 + row * 1.05 + (r() - .5) * .1;
      frames.box([x, Y - .02, z], [w + .1, .12, h + .1], row === 1 && col === 3 ? brass : iron);
      const A = lbAnimScreens(), anim = (row * 7 + col) % 2 === 0;   // every other screen is a live, moving display
      const pn = lbPanel(g, anim ? A.list[(row * 3 + col) % A.list.length].tex : S[(k * 7 + row) % S.length], w, h, [x, Y - .09, z]); k++;
      if (anim) pn.onBeforeRender = A.tick;
    }
    const tilt = 25 * Math.PI / 180, nY = -Math.sin(tilt) * .066, nZ = Math.cos(tilt) * .066;   // just above the sloped console tops, facing whoever stands there
    for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .55 + (i > 2 ? 1.4 : -1.4), A = lbAnimScreens(), tp = lbPanel(g, i % 2 ? S[i % S.length] : A.list[(i + 2) % A.list.length].tex, .32, .24, [x * .9, Y - .7 + nY, 1.05 + nZ], 0);
      tp.rotation.set(tilt, 0, 0); if (!(i % 2)) tp.onBeforeRender = A.tick; }
    frames.build(null, { parent: g });
    const glow = new THREE.PointLight('#5fd8ff', 5, 9, 1.2); glow.position.set(0, 9.2, 4.6); g.add(glow);
  }
  // ---- the glowing platform, the stone motorcycle and the giant G jar ----
  { const C = LB.plat = { x: .3, y: 6.0 }, pl = P('Lair_Platform'), nKids = g.children.length;
    pl.cyl([C.x, C.y, .1], 1.75, .2, iron, { segs: 48 }); pl.cyl([C.x, C.y, .205], 1.45, .02, slate, { segs: 48 });
    pl.build(null, { parent: g });
    for (const [r0, t] of [[1.68, .045], [1.15, .025]]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r0, t, 8, 64), cyan); ring.position.set(C.x, C.y, .22); g.add(ring); }
    // ---- Wendell's super rock-motorbike and Gus's jam-jar sidecar ----
    // proportions from a real motorcycle (wheels 1.85 apart, 0.86 across), every part made of faceted rocks;
    // the headlight is a rock slab with a light-purple glowing W set into it, and a purple glow under the engine
    const nBike = g.children.length, DECK = .216;   // everything from here on (the bike and sidecar) stands on the platform's deck, not the floor
    const bk = P('Lair_RockBike'), bx = C.x, by = C.y + .3, rnd = lbRand(1867);
    const RK = ['#6f6a62', '#7f786d', '#5f5a54', '#8a8072', '#6a5f55', '#776e64'].map((c, i) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: .95, metalness: 0, flatShading: true }); m.name = 'LairBikeRock' + i; return m; });
    const rk = () => RK[(rnd() * RK.length) | 0];
    // one rough rock: a low-poly lump, squashed and turned at random, so no two look the same
    const rock = (p, r, sc = [1, 1, 1], m) => bk.sphere(p, r, m || rk(), { scale: sc.map(v => v * (.85 + rnd() * .3)), rot: [rnd() * 360, rnd() * 360, rnd() * 360], segs: 6 + ((rnd() * 2) | 0), rings: 4 + ((rnd() * 2) | 0) });
    // a chain of rocks from one point to another (forks, frame, handlebars)
    const chain = (a, b, r, n) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); n = Math.max(n, Math.ceil(L / (r * 1.25))); for (let k = 0; k <= n; k++) { const t = k / n; rock([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], r, [1.2, 1, 1]); } };   // packed, overlapping rocks
    // a big rubber wheel: a fat black tyre with chunky tread blocks, a dark rim, and a shiny purple hubcap ringed with rivets on each side
    const rubber = LB.rubber || (LB.rubber = new THREE.MeshStandardMaterial({ color: '#1b1a1d', roughness: .88, metalness: 0 }));
    const capM = LB.capM || (LB.capM = new THREE.MeshStandardMaterial({ color: '#9440ff', roughness: .28, metalness: .55, emissive: '#5a1aa8', emissiveIntensity: .55 }));
    const rivetM = LB.rivetM || (LB.rivetM = new THREE.MeshStandardMaterial({ color: '#d9d4e8', roughness: .25, metalness: .9 }));
    const wheel = (x, y, z, R, w) => {
      const tube = R * .3, ty = new THREE.Mesh(new THREE.TorusGeometry(R - tube, tube, 14, 40), rubber); ty.rotation.x = Math.PI / 2; ty.scale.z = w / (tube * 2) * 1.05; ty.position.set(x, y, z); g.add(ty);
      const n = Math.round(R * 60);
      for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), off = (k % 2 ? .22 : -.22) * w;
        bk.box([x + ca * (R - .012), y + off, z + sa * (R - .012)], [.045, w * .42, .05], rubber, [0, 90 - a * 180 / Math.PI, 0]); }   // the tread blocks, staggered, each square to the tyre
      bk.cyl([x, y, z], R - tube * 1.7, w * .78, slate, { segs: 28, rot: [90, 0, 0] });                                                   // the rim
      for (const s of [-1, 1]) {
        bk.cyl([x, y + s * w * .4, z], R * .46, .02, capM, { segs: 32, rot: [90, 0, 0] });                                                  // the hubcap
        bk.sphere([x, y + s * w * .41, z], R * .22, capM, { scale: [1, .45, 1], segs: 20, rings: 10 });                                     // its dome
        for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; bk.sphere([x + Math.cos(a) * R * .37, y + s * w * .415, z + Math.sin(a) * R * .37], R * .028, rivetM, { segs: 8, rings: 5 }); }   // the rivets
        bk.sphere([x, y + s * w * .5, z], R * .07, rivetM, { segs: 10, rings: 6 });                                                         // the centre bolt
      }
    };
    LB.purpleGem = LB.purpleGem || new THREE.MeshStandardMaterial({ color: '#b98cff', emissive: '#8a55ff', emissiveIntensity: 1.4, roughness: .3, flatShading: true });
    const R = .47, fx = bx - .93, rx = bx + .93, wz = R + .01;
    wheel(fx, by, wz, R, .26); wheel(rx, by, wz, R, .3);
    // forks up from the front hub to the headlight, and the stem to the handlebars
    for (const s of [-1, 1]) chain([fx + .08, by + s * .19, wz + R * .82], [fx + .3, by + s * .14, 1.32], .075, 5);   // from the top of the tyre up, so the hubcaps stay clear
    // the handlebars: knobbly rock bars curving up and out, with big rounded rock grips
    for (const s of [-1, 1]) { chain([fx + .33, by, 1.36], [fx + .4, by + s * .28, 1.42], .05, 4); chain([fx + .4, by + s * .28, 1.42], [fx + .47, by + s * .46, 1.47], .045, 3); rock([fx + .49, by + s * .5, 1.48], .06, [1, 1.5, 1]); }
    // front and rear fenders: curved slabs of rock over the wheels
    // the fenders: one smooth curved band of rock each, hugging the top of the tyre (low and clear of the headlight)
    const fender = (x, a0, len, w) => { const f = new THREE.Mesh(new THREE.TorusGeometry(R + .045, .03, 6, 20, len), RK[4]); f.rotation.set(Math.PI / 2, 0, 0); f.rotation.order = 'XYZ'; f.scale.z = w / .06;
      const piv = new THREE.Group(); piv.position.set(x, by, wz); piv.rotation.y = -a0; piv.add(f); g.add(piv); };
    fender(fx, Math.PI * .3, Math.PI * .44, .2); fender(rx, Math.PI * .12, Math.PI * .6, .24);
    // the frame: rock beams from the steering head back under the tank to the rear axle
    chain([fx + .32, by, 1.2], [bx + .1, by, .62], .09, 7); chain([bx + .1, by, .62], [rx, by, wz + .02], .08, 6); chain([bx + .25, by, 1.0], [rx - .05, by, .78], .075, 5);
    // the body: boulders packed between the steering head, the tank, the engine and the seat, so it reads as one solid rock machine
    for (let k = 0; k < 16; k++) rock([bx - .45 + rnd() * .85, by + (rnd() - .5) * .22, .62 + rnd() * .38], .1 + rnd() * .06, [1.1, .9, 1]);
    for (let k = 0; k < 5; k++) rock([bx + .45 + k * .09, by + (k % 2 ? .08 : -.08), .9 - k * .03], .09, [1.2, 1, .9]);   // under the saddle, down to the rear fender
    // the engine: a block of squared-off rocks, with the purple glow coming out from under it
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) rock([bx - .22 + i * .2, by + (j - .5) * .17, .55 + (i % 2) * .05], .11, [1.1, .9, .95]);
    for (let k = 0; k < 4; k++) rock([bx - .12 + k * .1, by, .8 + (k % 2) * .03], .1, [.9, 1.5, .6]);         // the cooling fins
    // the tank: one great rounded boulder, and smaller rocks packed round it
    rock([bx - .22, by, 1.12], .32, [1.25, .78, .78], RK[2]); rock([bx - .5, by, .98], .15, [1, 1.1, 1]); rock([bx + .02, by, .97], .14, [1.1, 1.1, .9]);
    // the saddle: brown leather, stitched and padded
    bk.sphere([bx + .38, by, 1.08], .25, LB.saddle = LB.saddle || mat('LairSaddle', '#6b3a1e', .55, 0), { scale: [1.35, .82, .32], segs: 18, rings: 10 });
    bk.sphere([bx + .62, by, 1.13], .14, LB.saddle, { scale: [1, 1, .55], segs: 14, rings: 8 });
    // the headlight: a big flat rock slab facing forward, the W glowing in it (added below)
    // (a ring of rough rocks frames the flat headlight plate, so it still looks like part of the rock machine)
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; rock([fx + .24, by + Math.cos(a) * .2, 1.22 + Math.sin(a) * .17], .055, [1.2, 1, 1]); }
    // glowing purple crystal shards poking out of the rocks round the headlight
    for (const [a, l] of [[.5, .11], [2.4, .09], [3.6, .1], [5.6, .08]]) bk.cyl([fx + .2, by + Math.cos(a) * .22, 1.22 + Math.sin(a) * .19], .02, l, LB.purpleGem, { segs: 5, rot: [a * 180 / Math.PI - 90, 0, 0] });   // each pointing outward
    // ---- the sidecar (toward us): a rock cradle on its own rock wheel, joined to the bike by two stone beams ----
    const sx = bx + .2, sy = by - .9, sz = .5;
    for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; rock([sx + Math.cos(a) * .55, sy + Math.sin(a) * .55, sz], .1, [1.2, 1.2, .8]); }
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; rock([sx + Math.cos(a) * .3, sy + Math.sin(a) * .3, sz - .04], .13, [1, 1, .55]); }
    rock([sx, sy, sz - .04], .2, [1.3, 1.3, .4]);
    for (const dx of [-.4, .4]) chain([sx + dx, sy + .45, sz], [bx + dx * .8, by - .1, .55], .07, 4);
    wheel(sx + .25, sy - .6, .37, .36, .22);
    chain([sx + .25, sy - .46, .37], [sx + .15, sy - .4, sz - .05], .06, 2);
    bk.build(null, { parent: g });
    // the headlight: a flat stone plate with the W cut right into it; the glowing letter sits at the bottom of the cut
    { const pts = [[-.5, .5], [-.31, .5], [-.19, -.06], [-.08, .34], [.08, .34], [.19, -.06], [.31, .5], [.5, .5], [.29, -.5], [.12, -.5], [0, -.12], [-.12, -.5], [-.29, -.5]];
      const wPath = (sc, P) => { pts.forEach(([x, y], i) => i ? P.lineTo(x * sc, y * sc) : P.moveTo(x * sc, y * sc)); P.closePath(); return P; };
      const basis = new THREE.Matrix4().makeBasis(V(0, -1, 0), V(0, 0, 1), V(-1, 0, 0)), Wsz = .2, front = fx + .14, hz = 1.22;
      // the plate: a rough, faceted chunk of split rock (jagged outline), the W-shaped hole cut through it
      const plate = new THREE.Shape(), jag = [[-.17, .02], [-.15, .12], [-.06, .155], [.05, .145], [.15, .13], [.175, .01], [.16, -.11], [.07, -.15], [-.05, -.145], [-.15, -.1]];
      jag.forEach(([x, y], i) => i ? plate.lineTo(x, y) : plate.moveTo(x, y)); plate.closePath();
      plate.holes.push(wPath(Wsz, new THREE.Path()));
      const pg = new THREE.ExtrudeGeometry(plate, { depth: .07, bevelEnabled: true, bevelThickness: .02, bevelSize: .016, bevelSegments: 1, curveSegments: 4 }); pg.applyMatrix4(basis);
      const pm = new THREE.Mesh(pg, RK[2]); pm.position.set(front + .07, by, hz); pm.rotation.x = .06; g.add(pm);
      // the back of the cut: dark violet stone, and on it the glowing W, a little smaller than the cut so a rock lip shows all round
      const back = new THREE.Mesh(new THREE.PlaneGeometry(.34, .3), new THREE.MeshStandardMaterial({ color: '#1e1030', roughness: .9 })); back.rotation.y = -Math.PI / 2; back.position.set(front + .085, by, hz); g.add(back);
      const wg = new THREE.ExtrudeGeometry(wPath(Wsz * .88, new THREE.Shape()), { depth: .02, bevelEnabled: true, bevelThickness: .003, bevelSize: .003, bevelSegments: 2 }); wg.applyMatrix4(basis);
      const wm = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: '#d8bcff', emissive: '#a875ff', emissiveIntensity: 1.8, roughness: .3 })); wm.position.set(front + .06, by, hz); g.add(wm);   // sunk about 3 cm into the rock
      // a soft purple halo spilling out of the cut, and a faint beam of light reaching forward
      const haloTex = lbTex(128, 128, (c, S) => { const gr = c.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(200,160,255,.9)'); gr.addColorStop(.35, 'rgba(160,100,255,.35)'); gr.addColorStop(1, 'rgba(120,60,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(.5, .45), new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })); halo.rotation.y = -Math.PI / 2; halo.position.set(front - .012, by, hz); g.add(halo);
      const beamTex = lbTex(64, 128, (c) => { const gr = c.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(170,120,255,0)'); gr.addColorStop(1, 'rgba(170,120,255,.5)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 128); });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(.34, .1, 1.1, 24, 1, true), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      beam.rotation.z = Math.PI / 2;   // the wide end reaching forward beam.position.set(front - .58, by, hz - .05); g.add(beam);
      const wl = new THREE.PointLight('#c9a6ff', 1.4, 2.2, 1.6); wl.position.set(fx - .3, by, 1.22); g.add(wl);
      const ul = new THREE.PointLight('#9a5cff', 2.4, 1.3, 1.8); ul.position.set(bx, by, .32); g.add(ul);       // the glow under the engine
      const glow = new THREE.Mesh(new THREE.CircleGeometry(.5, 24), new THREE.MeshBasicMaterial({ color: '#9a5cff', transparent: true, opacity: .35, depthWrite: false })); glow.scale.set(1.8, .55, 1); glow.position.set(bx, by, .222 - DECK + .002); g.add(glow); }
    // ---- Gus's jam jar: the real glass jar (CC0, Innerscene) with no lid, a cream label band and a big G, full of red jam gel to sit in ----
    { const JS = 12.5, jarAt = V(sx, sy, sz + .05 + DECK);   // big enough for Gus to sit in
      const glassM = new THREE.MeshPhysicalMaterial({ color: '#eaf6ff', roughness: .04, metalness: 0, transparent: true, opacity: .12, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1, clearcoatRoughness: .05 });
      const jamM = new THREE.MeshStandardMaterial({ color: '#8a0a1e', roughness: .22, metalness: 0, emissive: '#7a0a1c', emissiveIntensity: 1 });   // a warm glow of its own, so it reads as red jam under the lair's cyan and purple lights
      const bandM = new THREE.MeshStandardMaterial({ color: '#efe4c8', roughness: .8 });
      const place = jar => { jar.rotation.x = Math.PI / 2; jar.scale.setScalar(JS); jar.position.copy(jarAt); jar.traverse(o => { if (o.isMesh) o.castShadow = false; }); (LB.turn || g).add(jar); if (LB.turn) { jar.position.x -= LB.plat.x; jar.position.y -= LB.plat.y; } LB.jar = jar; };
      // the jam is smeared round the inside of the glass (thick and streaky low down, thinning to a wavy edge with drips),
      // with a thin layer on the bottom: the jar is hollow, so there's room for Gus to climb in
      const smearTex = lbTex(512, 256, (c, W, H) => {
        const r = lbRand(4242); c.clearRect(0, 0, W, H);
        for (let x = 0; x < W; x += 2) { const edge = H * (.32 + .14 * Math.sin(x * .031) + .08 * Math.sin(x * .093 + 1) + r() * .03);
          const gr = c.createLinearGradient(0, edge, 0, H); gr.addColorStop(0, 'rgba(150,12,34,.55)'); gr.addColorStop(.25, 'rgba(140,10,30,.82)'); gr.addColorStop(1, 'rgba(110,6,22,.95)'); c.fillStyle = gr; c.fillRect(x, edge, 2, H - edge); }
        for (let k = 0; k < 22; k++) { const x = r() * W, y0 = H * (.22 + r() * .25), len = 20 + r() * 50, w = 4 + r() * 6;   // drips running down from the edge
          c.fillStyle = 'rgba(150,12,34,.8)'; c.beginPath(); c.moveTo(x - w / 2, y0 + 10); c.lineTo(x - w / 2, y0 + len); c.arc(x, y0 + len, w / 2, Math.PI, 0, true); c.lineTo(x + w / 2, y0 + 10); c.fill(); }
        for (let k = 0; k < 140; k++) { c.fillStyle = `rgba(${r() < .5 ? '70,0,12' : '210,60,80'},${.15 + r() * .25})`; const x = r() * W, y = H * (.5 + r() * .5); c.fillRect(x, y, 1 + r() * 3, 1 + r() * 3); }   // seeds and shine
      });
      smearTex.wrapS = THREE.RepeatWrapping;
      const smearM = new THREE.MeshStandardMaterial({ map: smearTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: .25, emissive: '#5a0714', emissiveIntensity: .55, emissiveMap: smearTex });
      const smear = new THREE.Mesh(new THREE.CylinderGeometry(.0352, .0348, .074, 40, 1, true), smearM); smear.position.y = .044; smear.renderOrder = 2;
      const floor = new THREE.Mesh(new THREE.CircleGeometry(.034, 32), jamM); floor.rotation.x = -Math.PI / 2; floor.position.y = .0075;
      const gLabel = new THREE.Mesh(new THREE.CylinderGeometry(.0385, .0385, .032, 32, 1, true, -Math.PI * .28, Math.PI * .56), new THREE.MeshStandardMaterial({ map: lbSign('G', 256, 256, '#4a2412', '#f1e6c6', 'bold 200px Georgia, serif'), roughness: .8, side: THREE.DoubleSide }));
      gLabel.position.y = .04; gLabel.rotation.y = -Math.PI / 2;   // the G faces forward, the way the bike points
      new GLTFLoader().load('models/jamjar.glb', gl => {
        const jar = gl.scene; let ok = 0;
        jar.traverse(o => { if (!o.isMesh) return; const n = o.name.toLowerCase();
          if (n.includes('lid')) o.visible = false;                         // no lid: Gus sits in it
          else if (n.includes('glass')) { o.material = glassM; o.renderOrder = 3; ok++; }
          else if (n.includes('label')) o.material = bandM;
          else if (n.includes('contents') || n.includes('jam')) o.visible = false; });       // no solid jam: it's smeared on the glass instead
        jar.add(gLabel, smear, floor); place(jar);
        if (!ok) diag('Jam jar model: glass not found');
      }, undefined, () => {
        // no model: a plain glass jar instead, so the sidecar is never empty
        const jar = new THREE.Group(); jar.add(new THREE.Mesh(new THREE.CylinderGeometry(.037, .037, .085, 32, 1, true).translate(0, .0425, 0), glassM));
        jar.add(gLabel, smear, floor); place(jar); });
    }
    // the whole turntable (platform, bike, sidecar, jar) turns slowly on its centre; the cyan glow stays put
    const turn = new THREE.Group(); turn.name = 'Lair_Turntable'; turn.position.set(C.x, C.y, 0);
    for (const [i, o] of g.children.slice(nKids).entries()) { o.position.x -= C.x; o.position.y -= C.y; if (nKids + i >= nBike) o.position.z += DECK; turn.add(o); }
    g.add(turn); LB.turn = turn; let last = 0;
    const spin = () => { const now = performance.now(), dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; turn.rotation.z += dt * .18; };   // about one turn every 35 seconds
    { let hooked = null; turn.traverse(o => { if (!hooked && o.isMesh) hooked = o; }); if (hooked) { hooked.frustumCulled = false; hooked.onBeforeRender = spin; } }
    const pc = new THREE.PointLight('#3fe6ff', 4, 5, 1.5); pc.position.set(C.x, C.y - 1.2, .8); g.add(pc);
  }
  // ---- the costume case ----
  { const X = 3.5, Y = 8.4, cs = P('Lair_CostumeCase');
    cs.box([X, Y, .12], [2.0, .9, .24], brass); cs.box([X, Y, 2.85], [2.0, .9, .14], brass); cs.box([X, Y + .42, 1.5], [2.0, .06, 2.6], rockD);
    for (const [dx, dy] of [[-1, -.45], [1, -.45], [-1, .45], [1, .45]]) cs.box([X + dx, Y + dy, 1.5], [.08, .08, 2.6], brass);
    cs.box([X, Y - .44, 1.5], [1.95, .02, 2.5], glass); cs.box([X - .99, Y, 1.5], [.02, .85, 2.5], glass); cs.box([X + .99, Y, 1.5], [.02, .85, 2.5], glass);
    const Wc = { body: mat('LairCostW', '#e9c23a', .6, 0), cape: mat('LairCapeW', '#6a3aa0', .7, 0), boot: mat('LairBootW', '#9a9aa2', .6, .2), belt: mat('LairBeltW', '#6a3aa0', .6, 0), glove: mat('LairGloveW', '#7a3fb0', .6, 0) };
    const Gc = { body: mat('LairCostG', '#2f59c7', .6, 0), cape: mat('LairCapeG', '#c8343b', .7, 0), boot: mat('LairBootG', '#c8343b', .6, 0), belt: mat('LairBeltG', '#d4a92a', .5, .4), glove: mat('LairGloveG', '#9fd0ff', .6, 0) };
    for (const [c, dx] of [[Wc, -.45], [Gc, .45]]) { const sub = P('Lair_Costume'); sub.box([X + dx, Y + .1, .26], [.5, .4, .04], iron); lbCostume(sub, X + dx, Y + .05, c); sub.build(null, { parent: g }); }
    // Gus's super-toque: a true copy of the toque on his head (same model, same felt), on the stand over his costume
    if (GUS && GUS.beanie) { const tq = GUS.beanie.clone(true), ws = new THREE.Vector3(), gs = new THREE.Vector3(); GUS.beanie.getWorldScale(ws); g.updateWorldMatrix(true, false); g.getWorldScale(gs);
      tq.scale.set(ws.x / gs.x, ws.y / gs.y, ws.z / gs.z); tq.rotation.set(-.12, 0, 0); tq.position.set(X + .45, Y + .05, 1.74 - .1 * tq.scale.z); tq.traverse(o => { if (o.isMesh) o.castShadow = false; }); g.add(tq); LB.toque = tq; }
    cs.build(null, { parent: g });
    lbPanel(g, lbEmblem('W', '#6a3aa0', '#f2d04a'), .26, .26, [X - .45, Y - .23, 1.25], 0, false, { transparent: true });
    lbPanel(g, lbEmblem('G', '#f4efe2', '#22348a'), .26, .26, [X + .45, Y - .23, 1.25], 0, false, { transparent: true });
    lbPanel(g, lbSign('WENDELL', 512, 120, '#2a1a08', '#d8b25a', 'bold 64px Georgia, serif'), .5, .12, [X - .45, Y - .46, .12], 0, false);
    lbPanel(g, lbSign('GUS', 512, 120, '#2a1a08', '#d8b25a', 'bold 64px Georgia, serif'), .5, .12, [X + .45, Y - .46, .12], 0, false);
    const cl = new THREE.PointLight('#fff1d0', 2.2, 3.5, 1.5); cl.position.set(X, Y - .2, 2.6); g.add(cl);
  }
  // ---- the root cellar (right): an arched doorway into a warm little room of potatoes ----
  { const X0 = 5.9, Yc = 4.6, cl = P('Lair_Cellar'), W = 1.3, H = 2.1, bag = mat('LairBurlap', '#b28a5a', 1, 0), pot = mat('LairPotato', '#a87a45', .9, 0);
    { // the front wall, with its arched doorway (a flat shape, extruded and stood up facing the room)
      const sh = new THREE.Shape(), hw = .65, sp = 1.45; sh.moveTo(-2.5, 0); sh.lineTo(-hw, 0); sh.lineTo(-hw, sp); sh.absarc(0, sp, hw, Math.PI, 0, true); sh.lineTo(hw, 0); sh.lineTo(2.5, 0); sh.lineTo(2.5, 3.1); sh.lineTo(-2.5, 3.1); sh.closePath();
      const eg = new THREE.ExtrudeGeometry(sh, { depth: .4, bevelEnabled: false, curveSegments: 16 });
      eg.applyMatrix4(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0))); eg.translate(X0 - .2, Yc, 0); cl._add(eg, stone, null);
      const ring = new THREE.TorusGeometry(hw + .06, .07, 8, 24, Math.PI); ring.applyMatrix4(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0))); ring.translate(X0 - .22, Yc, sp); cl._add(ring, stoneD, null);
      for (const s of [-1, 1]) cl.box([X0 - .22, Yc + s * (hw + .06), sp / 2], [.1, .14, sp], stoneD);
      // the wall's face: rounded river rocks packed in rows (staggered), leaving the arched doorway clear
      const rocks = ['#7d776d', '#8f877a', '#6b665e', '#9a9384', '#756c62'].map((c, i) => mat('LairRock' + i, c, .95, 0)), rnd = lbRand(77);
      for (let r = 0, z = .13; z < 3.05; r++, z += .2 + rnd() * .03) for (let y = Yc - 2.5 + (r % 2) * .13 + rnd() * .05; y < Yc + 2.5; y += .23 + rnd() * .05) {
        const dy = y - Yc, rr = .11 + rnd() * .04; if (Math.abs(dy) < hw + .16 + rr && (z < sp || Math.hypot(dy, z - sp) < hw + .16 + rr)) continue;
        cl.sphere([X0 - .2 - .01 - rnd() * .02, y, z], rr, rocks[(rnd() * 5) | 0], { scale: [.42, 1.05 + rnd() * .2, .8 + rnd() * .15], segs: 9, rings: 6 }); } }
    // the room inside
    const X1 = 7.6; cl.box([(X0 + X1) / 2, Yc - 1.0, 1.4], [X1 - X0, .2, 2.8], stoneD); cl.box([(X0 + X1) / 2, Yc + 1.0, 1.4], [X1 - X0, .2, 2.8], stoneD); cl.box([X1, Yc, 1.4], [.2, 2.2, 2.8], stoneD); cl.box([(X0 + X1) / 2, Yc, 2.75], [X1 - X0, 2.2, .1], woodD);
    for (const z of [.5, 1.05, 1.6]) { cl.box([X1 - .55, Yc, z], [.45, 1.6, .05], wood); for (let i = 0; i < 9; i++) cl.sphere([X1 - .6 + (i % 3) * .1, Yc - .7 + i * .17, z + .07], .06, pot, { scale: [1.2, 1, .8], segs: 8, rings: 5 }); }
    cl.box([X1 - 1.2, Yc + .7, .2], [.5, .4, .4], wood);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) cl.sphere([X0 + .45 + i * .12, Yc + .85, 2.4 - k * .1], .04, mat('LairGarlic', '#efe6d0', .8, 0), { segs: 6, rings: 4 });
    cl.build(null, { parent: g });
    const sign = lbPanel(g, lbSign('CELLAR', 512, 140, '#3a2410', '#c9a46a', 'bold 80px Georgia, serif'), .8, .22, [X0 - .3, Yc, 3.15], -Math.PI / 2, false);
    const lamp = new THREE.PointLight('#ffb35c', 6, 6, 1.3); lamp.position.set(X0 + .8, Yc, 2.3); g.add(lamp);
    const porch = new THREE.PointLight('#ffc27a', 3, 4.5, 1.3); porch.position.set(X0 - 1.3, Yc, 2.4); g.add(porch);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), warmBulb); bulb.position.set(X0 + .8, Yc, 2.45); g.add(bulb);
    LB.cellar = { x: X0, y: Yc };
  }
  // ---- the giant nickel (Stephen's relief model) on its display stone ----
  { const X = 3.3, Y = 1.9, Z = 2.12, R = 1.0, nk = P('Lair_Nickel');
    nk.box([X, Y, .45], [1.6, 1.1, .9], stone); nk.box([X, Y - .75, .15], [1.6, .4, .3], stoneD); nk.box([X, Y - .55, .4], [1.6, .3, .2], stoneD);
    nk.box([X, Y + .02, .96], [1.5, .55, .12], woodD); nk.box([X, Y + .02, 1.05], [1.3, .45, .06], brass);
    for (const s of [-1, 1]) { nk.box([X + s * .62, Y + .02, 1.22], [.1, .26, .34], brass); nk.sphere([X + s * .62, Y + .02, 1.42], .07, brass, { segs: 12, rings: 8 }); }
    nk.build(null, { parent: g });
    const nickel = new THREE.MeshStandardMaterial({ color: '#8e949a', metalness: .65, roughness: .5, envMap: scene.environment, envMapIntensity: .45 });
    const coin = new THREE.Group(); coin.name = 'Lair_NickelCoin'; coin.position.set(X, Y, Z); coin.rotation.x = Math.PI / 2; g.add(coin);
    // the smooth edge, the plain back and a rounded rim (the model's rough edge and unfinished back stay hidden)
    const T = .05, edge = new THREE.Mesh(new THREE.CylinderGeometry(R, R, T * 2, 96, 1, true), nickel); edge.rotation.x = Math.PI / 2; coin.add(edge);
    const back = new THREE.Mesh(new THREE.CircleGeometry(R, 96), nickel); back.rotation.y = Math.PI; back.position.z = -T; coin.add(back);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R - .012, .03, 12, 128), nickel); rim.position.z = T; coin.add(rim);
    const im = new Image(); im.onload = () => {
      const N = im.width, c = document.createElement('canvas'); c.width = c.height = N; const cx = c.getContext('2d'); cx.drawImage(im, 0, 0); const px = cx.getImageData(0, 0, N, N).data;
      const S = 260, Rc = R * .955, pos = [], idx = [], map = new Int32Array((S + 1) * (S + 1)).fill(-1), k = Rc / 44 * 1.1;
      for (let j = 0; j <= S; j++) for (let i = 0; i <= S; i++) { const x = (i / S * 2 - 1) * R, y = (1 - j / S * 2) * R; if (Math.hypot(x, y) > Rc + 2 * R / S) continue;
        const xu = Math.max(-44, Math.min(44, x / Rc * 44)), yu = Math.max(-44, Math.min(44, y / Rc * 44)), u = Math.round((xu + 46) / 92 * (N - 1)), v = Math.round((46 - yu) / 92 * (N - 1));
        const r = Math.hypot(x, y), cl = r > Rc ? Rc / r : 1; map[j * (S + 1) + i] = pos.length / 3; pos.push(x * cl, y * cl, T + ((px[(v * N + u) * 4] * 256 + px[(v * N + u) * 4 + 1]) / 65535 * 4.2 + 1 - 3) * k); }
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const a = map[j * (S + 1) + i], b = map[j * (S + 1) + i + 1], c2 = map[(j + 1) * (S + 1) + i], d = map[(j + 1) * (S + 1) + i + 1]; if (a < 0 || b < 0 || c2 < 0 || d < 0) continue; idx.push(a, c2, b, b, c2, d); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const face = new THREE.Mesh(geo, nickel); face.castShadow = true; coin.add(face);
    }; im.src = 'models/nickel-height.png';
    lbPanel(g, lbSign('FOR SAVING\nSUDBURY', 512, 220, '#2a1a08', '#d4a84a', 'bold 64px Georgia, serif'), .7, .3, [X, Y - .56, .5], 0, false);
    const nl = new THREE.SpotLight('#fff2d8', 3.5, 7, .5, .4, 1); nl.position.set(X - 1.2, Y - 2.6, 4.2); nl.target.position.set(X, Y, 2.1); g.add(nl, nl.target);
  }
  // ---- the cosy corner: the spool table and the rugs ----
  { const X = .4, Y = .9, so = P('Lair_Sofa'), mus = mat('LairMustard', '#d4a33a', .9, 0);
    const tb = P('Lair_Spool'); tb.cyl([X, Y - 1.0, .45], .5, .06, wood, { segs: 24 }); tb.cyl([X, Y - 1.0, .22], .18, .44, woodD, { segs: 16 }); tb.cyl([X, Y - 1.0, .02], .45, .04, wood, { segs: 24 });
    tb.cyl([X - .15, Y - 1.05, .53], .05, .1, mat('LairMug', '#e8e0d0', .6, 0), { segs: 12 }); tb.build(null, { parent: g });
    const rug = lbTex(256, 256, (c, S) => { c.fillStyle = '#2f6f8a'; c.fillRect(0, 0, S, S); c.strokeStyle = '#e8a33a'; c.lineWidth = 12; for (let i = -S; i < S * 2; i += 40) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 40, S / 2); c.lineTo(i, S); c.stroke(); } c.strokeStyle = '#c8343b'; c.lineWidth = 10; c.strokeRect(10, 10, S - 20, S - 20); });
    const rg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshStandardMaterial({ map: rug, roughness: 1 })); rg.position.set(X, Y - .7, .006); g.add(rg);
    const rg2 = rg.clone(); rg2.position.set(3.0, 4.2, .006); rg2.rotation.z = .2; g.add(rg2);
  }
  // ---- string lights, hanging lanterns ----
  { const sl = P('Lair_StringLights'); for (const [a, b] of [[[-5, 8, 6.2], [4.5, 9.5, 6.6]], [[-5.5, 3, 5.2], [5.2, 4, 5.6]]]) { for (let i = 0; i <= 18; i++) { const t = i / 18, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - Math.sin(t * Math.PI) * .7]; sl.sphere(p, .045, warmBulb, { segs: 8, rings: 5 }); } }
    sl.build(null, { parent: g, shadow: false }); }
  // ---- the light: a cool cavern, with warm and cyan pools ----
  const hemi = new THREE.HemisphereLight('#8e96ff', '#2a1e33', 1.0); hemi.position.set(0, 0, 1); g.add(hemi);
  const key = new THREE.DirectionalLight('#c9d4ff', .7); key.position.set(-1, -4, 9); key.target.position.set(0, 5, 0); g.add(key, key.target);
  const purp = new THREE.PointLight('#a060ff', 4, 7, 1.3); purp.position.set(5.6, 7.5, 3.5); g.add(purp);
  const blue = new THREE.PointLight('#4aa8ff', 4, 7, 1.3); blue.position.set(-5.6, 3.2, 1.8); g.add(blue);
}
