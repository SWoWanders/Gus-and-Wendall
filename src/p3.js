
// ============================================================================
// ROOMS, FURNITURE AND INTERACTIVE THINGS
// ============================================================================
const REF = {};                 // handles to things that move or change
const ITEMS = {};               // props that can be picked up: key -> {obj, home:{parent,pos,rot}, holder}
function itemBox(obj) {
  const b = new THREE.Box3();
  for (const m of obj.children) if (m.isMesh) { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrix)); }
  return b;
}
function regItem(key, obj, label) {
  ITEMS[key] = { key, label: label || key.replace(/_/g, ' '), obj, holder: null, gone: false, box: itemBox(obj),
    home: { parent: obj.parent, pos: obj.position.clone(), quat: obj.quaternion.clone() } };
  return ITEMS[key];
}

// ---- small readable labels and stitched felt, for the props that get picked up ----
function labelMat(w, h, draw, rough = .5) {
  const { ctx, tex } = canvasTex(w, h); draw(ctx, w, h); tex.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map: tex, roughness: rough });
}
function wrapTwice(draw) { return (c, w, h) => { draw(c, w / 2, h); c.save(); c.translate(w / 2, 0); draw(c, w / 2, h); c.restore(); }; }
function txt(c, s, x, y, size, col, weight = 800) { c.fillStyle = col; c.font = `${weight} ${size}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function stitches(p, a, b, n, m, r = .0016) {   // a dashed running stitch from a to b
  for (let i = 0; i < n; i++) { const t0 = i / n, t1 = t0 + .55 / n; p.rod(a.map((v, k) => v + (b[k] - v) * t0), a.map((v, k) => v + (b[k] - v) * t1), r, m, 5); }
}
function buildPropMaterials() {
  felt('Rob_body', '#E3A43A', '#F7D98F'); felt('Rob_teal', '#3E9A92', '#9ED8D0'); felt('Rob_red', '#C8463B', '#F09A90');
  felt('Rob_cream', '#F3E6CC', '#FFFFFF'); felt('Rob_pink', '#EE9AA8', '#FFD3DA');
  mat('Thread', '#3A2A22', .9); mat('ButtonEye', '#141414', .25); mat('ButtonRim', '#5A5A5A', .3);
  mat('CheeseHole', '#D9A92E', .7); mat('AppleRed', '#C42A2A', .28); mat('StemBrown', '#5A3A1E', .8); mat('CarrotTop', '#3E9A3A', .7);
  mat('LidBlue', '#3F6FB0', .35); mat('Stew', '#C8662A', .7); mat('BookCloth', '#2F5E46', .7); mat('Pages', '#F4ECD8', .9); mat('Bristle', '#F7F7F7', .8); mat('BristleBlue', '#5BB7E8', .8);
  mat('ToothHandle', '#E8505B', .35); mat('ShakerCap', '#C8343B', .4);
  M.MilkLbl = labelMat(256, 256, (c, w, h) => { c.fillStyle = '#FBFBF6'; c.fillRect(0, 0, w, h); c.fillStyle = '#2E6FC0'; c.fillRect(0, h * .38, w, h * .34); txt(c, 'MILK', w / 2, h * .55, 74, '#FFFFFF'); c.fillStyle = '#2E6FC0'; for (const [x, y, r] of [[.25, .18, 22], [.7, .2, 16], [.45, .88, 18]]) { c.beginPath(); c.ellipse(w * x, h * y, r * 1.4, r, .3, 0, 7); c.fill(); } });
  M.JamLbl = labelMat(512, 128, wrapTwice((c, w, h) => { c.fillStyle = '#F6EBD2'; c.fillRect(0, 0, w, h); c.fillStyle = '#C8283C'; c.beginPath(); c.moveTo(w * .3, h * .3); c.quadraticCurveTo(w * .3, h * .85, w * .38, h * .85); c.quadraticCurveTo(w * .46, h * .85, w * .46, h * .3); c.closePath(); c.fill(); c.fillStyle = '#3E9A3A'; c.fillRect(w * .33, h * .18, w * .1, h * .12); txt(c, 'JAM', w * .66, h * .55, 52, '#8C1C2C'); }));
  M.Gingham = labelMat(64, 64, (c, w, h) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(200,40,50,.55)'; for (let i = 0; i < 8; i += 2) { c.fillRect(i * 8, 0, 8, h); c.fillRect(0, i * 8, w, 8); } }, .8);
  M.FlakesLbl = labelMat(512, 128, wrapTwice((c, w, h) => { c.fillStyle = '#F7D447'; c.fillRect(0, 0, w, h); c.fillStyle = '#F07A1A'; c.beginPath(); c.ellipse(w * .3, h * .5, w * .13, h * .2, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(w * .42, h * .5); c.lineTo(w * .52, h * .3); c.lineTo(w * .52, h * .7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(w * .22, h * .45, 5, 0, 7); c.fill(); txt(c, 'FISH', w * .74, h * .5, 40, '#1F4E8C'); }));
  M.CookieLid = labelMat(256, 256, (c, w, h) => { c.fillStyle = '#3F6FB0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#F2D06B'; c.lineWidth = 10; c.beginPath(); c.arc(w / 2, h / 2, w * .44, 0, 7); c.stroke(); for (const [x, y] of [[.38, .4], [.62, .42], [.5, .64]]) { c.fillStyle = '#D9A15A'; c.beginPath(); c.arc(w * x, h * y, w * .13, 0, 7); c.fill(); c.fillStyle = '#5A3218'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(w * x + Math.cos(k * 1.7) * 14, h * y + Math.sin(k * 2.3) * 12, 5, 0, 7); c.fill(); } } });
  M.CookieSide = labelMat(512, 64, (c, w, h) => { c.fillStyle = '#3F6FB0'; c.fillRect(0, 0, w, h); c.fillStyle = '#F2D06B'; for (let x = 8; x < w; x += 32) { c.beginPath(); c.arc(x, h / 2, 8, 0, 7); c.fill(); } });
  M.BookCover = labelMat(256, 360, (c, w, h) => { c.fillStyle = '#2F5E46'; c.fillRect(0, 0, w, h); c.strokeStyle = '#D8B654'; c.lineWidth = 6; c.strokeRect(16, 16, w - 32, h - 32); c.fillStyle = '#D8B654'; c.beginPath(); c.ellipse(w / 2, h * .58, w * .2, h * .1, 0, 0, 7); c.fill(); txt(c, 'ROCKS', w / 2, h * .26, 48, '#E9CC6A'); txt(c, 'of the world', w / 2, h * .36, 24, '#E9CC6A', 600); });
}
function buildSeating(name, coll, seats, fabric, loc, rotZ, pillow, seatW = .62) {
  const p = new Part(name, .05), legs = new Part(name + '_Legs'), arm = .18, dp = .88, wd = seats * seatW + 2 * arm;
  p.box([0, 0, .27], [wd, dp, .26], fabric);
  for (const sx of [-1, 1]) p.box([sx * (wd / 2 - arm / 2), 0, .39], [arm, dp, .5], fabric);
  p.box([0, dp / 2 - .1, .53], [wd, .2, .78], fabric);
  const x0 = -wd / 2 + arm;
  for (let i = 0; i < seats; i++) { const cx = x0 + seatW * (i + .5); p.box([cx, -.11, .475], [seatW - .02, dp - .22, .15], fabric); p.box([cx, .17, .77], [seatW - .02, .16, .42], fabric, [-10, 0, 0]); }
  if (pillow) p.sphere([x0 + .2, 0, .68], .2, pillow, { scale: [.5, 1, 1], rot: [0, 0, 25] });
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) legs.cyl([sx * (wd / 2 - .08), sy * (dp / 2 - .08), .07], .02, .14, M.Walnut, { segs: 12, r2: .03 });
  p.build(coll, { loc, rotZ }); legs.build(coll, { loc, rotZ });
}
const LAMPS = [];
function buildTableLamp(name, coll, x, y, z, baseMat, k = 1) {
  const p = new Part(name);
  p.sphere([x, y, z + .1 * k], .09 * k, baseMat, { scale: [1, 1, 1.2] });
  p.rod([x, y, z + .2 * k], [x, y, z + .36 * k], .008 * k, M.Brass);
  p.cyl([x, y, z + .38 * k], .19 * k, .24 * k, M.LampGlow, { segs: 28, r2: .12 * k, caps: false });
  p.sphere([x, y, z + .34 * k], .04 * k, M.LampGlow);
  p.build(coll);
  LAMPS.push([x, y, z + .36 * k]);
}
function fillBooks(p, xBack, y0, y1, zb, zt) {
  let y = y0 + .01;
  while (y < y1 - .04) {
    const bw = uni(.025, .05); if (y + bw > y1 - .01) break;
    const bh = uni(.18, Math.min(.3, zt - zb - .04)), bd = uni(.17, .24);
    p.box([xBack - bd / 2 - .01, y + bw / 2, zb + bh / 2], [bd, bw, bh], pick(M.books));
    y += bw + .002;
  }
}
// ---- a canvas texture that can be redrawn (TV, paintings, photo strip) ----
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return { cv, ctx: cv.getContext('2d'), tex: t }; }
function drawPuppetFace(c, who, x, y, s, mood = 'smile') {
  // simple painted likenesses of our two puppets (used by the portraits)
  c.save(); c.translate(x, y); c.scale(s, s);
  if (who === 'W') {
    c.fillStyle = '#7A3E6E'; c.beginPath(); c.ellipse(0, 0, 34, 46, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#F6F2EA'; for (const [hx, hy, r] of [[-22, -40, 14], [0, -50, 17], [22, -40, 14], [-10, -48, 12], [12, -48, 12]]) { c.beginPath(); c.arc(hx, hy, r, 0, Math.PI * 2); c.fill(); }
    c.strokeStyle = '#d8dce0'; c.lineWidth = 3; for (const ex of [-13, 13]) { c.beginPath(); c.arc(ex, -8, 9, 0, Math.PI * 2); c.stroke(); }
    c.beginPath(); c.moveTo(-4, -8); c.lineTo(4, -8); c.stroke();
    c.fillStyle = '#fff'; for (const ex of [-13, 13]) { c.beginPath(); c.arc(ex, -8, 5, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#111'; for (const ex of [-12, 14]) { c.beginPath(); c.arc(ex, -7, 2.4, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#5E2C55'; c.beginPath(); c.ellipse(0, 6, 5, 9, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2A0D12'; c.beginPath(); if (mood === 'o') c.ellipse(0, 26, 8, 9, 0, 0, Math.PI * 2); else c.ellipse(0, 24, 16, 5, 0, 0, Math.PI); c.fill();
    c.fillStyle = '#C9962E'; c.fillRect(-40, 44, 80, 50);
  } else {
    c.fillStyle = '#6FB7E8'; c.beginPath(); c.ellipse(0, 0, 46, 40, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#B5562B'; for (let i = -4; i <= 4; i++) { c.beginPath(); c.arc(i * 9, -30, 9, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#3E7D4A'; c.beginPath(); c.ellipse(4, -40, 40, 20, -0.15, Math.PI, 0); c.fill(); c.fillRect(-34, -42, 74, 8);
    c.fillStyle = '#fff'; for (const ex of [-15, 15]) { c.beginPath(); c.arc(ex, -6, 10, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#111'; for (const ex of [-13, 17]) { c.beginPath(); c.arc(ex, -5, 4, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#2E5F8A'; c.beginPath(); c.arc(0, 8, 6, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#3F86BE'; for (const [fx, fy] of [[-24, 10], [-28, 4], [-20, 4], [24, 10], [28, 4], [20, 4]]) { c.beginPath(); c.arc(fx, fy, 1.8, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#2A0D12'; c.beginPath(); if (mood === 'o') c.ellipse(0, 24, 9, 10, 0, 0, Math.PI * 2); else c.ellipse(0, 20, 22, 10, 0, 0, Math.PI); c.fill();
    c.fillStyle = '#C8343B'; c.fillRect(-30, 36, 60, 10); c.fillStyle = '#F1E7D0'; c.fillRect(-10, 36, 8, 10); c.fillRect(10, 36, 8, 10);
  }
  c.restore();
}
function paintPortrait(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, h * .6); g.addColorStop(0, '#E9D8B4'); g.addColorStop(1, '#8C6A44');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 2, 0, 0, Math.PI * 2); ctx.clip();
  drawPuppetFace(ctx, 'G', w / 2 + 28, h * .34, .95);
  // bunny-ear fingers behind Wendell's head
  ctx.fillStyle = '#6FB7E8'; for (const dx of [-8, 8]) { ctx.beginPath(); ctx.ellipse(w / 2 - 30 + dx, h * .38, 5, 18, dx * .02, 0, Math.PI * 2); ctx.fill(); }
  drawPuppetFace(ctx, 'W', w / 2 - 30, h * .6, .95, 'prim');
  for (let i = 0; i < 900; i++) { ctx.fillStyle = `rgba(${Math.random() < .5 ? '255,240,210' : '60,40,20'},${Math.random() * .06})`; ctx.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 5, 1 + Math.random() * 2); }
  ctx.restore();
}
function paintPhotoStrip(ctx, w, h) {
  ctx.fillStyle = '#fafaf5'; ctx.fillRect(0, 0, w, h);
  const fh = (h - 25) / 4;
  for (let i = 0; i < 4; i++) {
    const y = 5 + i * (fh + 5);
    ctx.fillStyle = i === 3 ? '#E7C9A8' : ['#B9D7E8', '#E8C9D7', '#D7E8B9'][i]; ctx.fillRect(5, y, w - 10, fh);
    ctx.save(); ctx.beginPath(); ctx.rect(5, y, w - 10, fh); ctx.clip();
    if (i < 3) { drawPuppetFace(ctx, 'W', w * .32, y + fh * .55, .42, i === 1 ? 'o' : 'smile'); drawPuppetFace(ctx, 'G', w * .7, y + fh * .52, .42, i === 0 ? 'o' : 'smile'); }
    else { drawPuppetFace(ctx, 'W', w * .38, y + fh * .55, .42); drawPuppetFace(ctx, 'G', w * .62, y + fh * .55, .42); ctx.fillStyle = '#6FB7E8'; ctx.beginPath(); ctx.ellipse(w * .42, y + fh * .85, 22, 6, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
}

function buildLivingRoom() {
  buildSeating('Sofa_Rust', 'living', 3, M.SofaRust, [1.5, 2.0, 0], 90, M.Mustard);
  buildSeating('Lounge_Chair_Teal', 'living', 1, M.ChairTeal, [3.25, .75, 0], -147, M.RugCream, .6);
  const rug = new Part('Rug_Braided_Round'), rings = [M.RugRust, M.RugCream, M.RugBrown];
  for (let r = 1.1, k = 0; r > .08; r -= .08, k++) { const dep = .01 + .0008 * k; rug.cyl([2.55, 2.0, dep / 2], r, dep, rings[k % 3], { segs: 48 }); }
  rug.build('living');
  const loc = [2.55, 2.0, 0];
  const t = new Part('Coffee_Table', .012);
  t.box([0, 0, .42], [1.1, .55, .04], M.Walnut);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) t.rod([sx * .45, sy * .2, .4], [sx * .5, sy * .24, 0], .02, M.Walnut);
  t.build('living', { loc, rotZ: 90 });
  const ch = new Part('Chess_Set'), sq = .045;
  ch.box([0, 0, .4475], [.38, .38, .015], M.Walnut);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) ch.box([-.1575 + i * sq, -.1575 + j * sq, .457], [sq, sq, .004], (i + j) % 2 ? M.Ivory : M.Ebony);
  ch.build('props', { loc, rotZ: 90 });
  buildChessPieces();
  // a little pouffe on the far side of the coffee table, for Gus at chess time
  new Part('Pouffe', .04).cyl([3.38, 2.0, .2], .19, .4, M.Mustard, { segs: 28 }).cyl([3.38, 2.0, .405], .17, .02, M.RugCream, { segs: 28 }).build('living');
  // beside the teal lounge chair (out of the way of the record corner's camera angles)
  const st = new Part('Side_Table_Turned', .006), sx = 2.6, sy = .34;
  st.cyl([sx, sy, .02], .18, .04, M.Teak, { segs: 32 }); st.cyl([sx, sy, .33], .03, .5, M.Teak, { segs: 16 });
  for (const zz of [.2, .42]) st.sphere([sx, sy, zz], .055, M.Teak, { scale: [1, 1, .8] });
  st.cyl([sx, sy, .595], .26, .03, M.Teak, { segs: 40 });
  st.build('living');
  buildTableLamp('Lamp_Living', 'living', sx, sy, .61, M.CeramicAvocado);

  // console TV (screen is a live canvas)
  const tvloc = [4.2, 2.0, 0];
  const tv = new Part('TV_Console', .015);
  tv.box([0, 0, .43], [.95, .5, .62], M.Teak);
  tv.box([-.15, -.255, .45], [.56, .02, .44], M.Black);
  tv.box([.31, -.255, .435], [.26, .02, .37], M.Grille);
  for (const a of [-1, 1]) for (const b of [-1, 1]) tv.cyl([a * .4, b * .18, .06], .018, .12, M.Walnut, { segs: 12, r2: .025 });
  tv.build('living', { loc: tvloc, rotZ: -90 });
  new Part('TV_Glass', .04).box([-.15, -.27, .45], [.5, .03, .38], M.TVBody).build('living', { loc: tvloc, rotZ: -90 });
  const kn = new Part('TV_Knobs_Antenna');
  for (const kx of [.25, .37]) kn.cyl([kx, -.275, .68], .022, .03, M.Chrome, { segs: 16, rot: [90, 0, 0] });
  kn.sphere([-.2, .05, .76], .04, M.Chrome, { scale: [1, 1, .6] });
  for (const tip of [[-.48, .14, 1.15], [.06, .16, 1.2]]) { kn.rod([-.2, .05, .77], tip, .004, M.Chrome, 6); kn.sphere(tip, .008, M.Chrome, { segs: 8, rings: 4 }); }
  kn.build('living', { loc: tvloc, rotZ: -90 });
  REF.tv = canvasTex(256, 192);
  REF.tvScreen = card('living', .46, .34, REF.tv.tex, [3.905, 2.15, .45], FACE_NEG_X);

  // formal oval portrait above the TV
  const pf = new Part('Portrait_Frame');
  pf.ellipseOnWall('y', [4.45 - .015, 2.0, 1.78], .37, .46, .03, M.Walnut, 48);
  REF.portrait = new THREE.Group(); REF.portrait.position.set(4.45 - .03, 2.0, 1.78); COLL.living.add(REF.portrait);
  const pfg = pf.build('living'); pfg.position.set(-(4.45 - .03), -2.0, -1.78); REF.portrait.add(pfg);
  const pt = canvasTex(256, 320); paintPortrait(pt.ctx, 256, 320); pt.tex.needsUpdate = true;
  const pmesh = new THREE.Mesh(new THREE.PlaneGeometry(.64, .8), new THREE.MeshStandardMaterial({ map: pt.tex, transparent: true, roughness: .7 }));
  pmesh.position.set(-.02, 0, 0); pmesh.rotation.copy(eul(FACE_NEG_X)); REF.portrait.add(pmesh);
  REF.portraitTilt = 0.08;

  // cork board of Wendell's postcards (left wall, above the sofa)
  const cb = new Part('Postcard_Corkboard');
  cb.box([.075, 2.47, 1.72], [.03, .98, .64], M.Walnut); cb.box([.093, 2.47, 1.72], [.01, .92, .58], M.Cork);
  for (let i = 0; i < 9; i++) {
    const py = 2.47 - .34 + (i % 3) * .34 + uni(-.03, .03), pz = 1.72 + .17 - Math.floor(i / 3) * .17 + uni(-.02, .02), rot = uni(-8, 8);
    cb.box([.1, py, pz], [.006, .14, .1], M.Postcard, [rot, 0, 0]);
    cb.box([.104, py, pz], [.004, .12, .075], pick([...M.art, ...M.quilt]), [rot, 0, 0]);
    cb.sphere([.108, py, pz + .04], .007, M.PinRed, { segs: 8, rings: 4 });
  }
  cb.build('living');

  // record console under the front-left corner: a real shelf of records and a working turntable (records.js)
  buildRecordCorner();

  // step stool under the window (the window is high: it's a basement)
  const ls = new Part('Window_Stepladder', .01);
  ls.box([.32, 3.5, .96], [.36, .42, .04], M.Stool);                    // top step: high enough for Gus to look down into the planter
  for (const yy of [3.31, 3.69]) ls.box([.36, yy, .48], [.44, .03, .96], M.Stool);
  ls.box([.6, 3.5, .49], [.16, .4, .03], M.Stool);                      // lower step
  ls.box([.6, 3.5, .03], [.16, .36, .03], M.Stool);
  ls.build('living');

  buildBookcase();
}
function buildBookcase() {
  const p = new Part('Bookcase_BuiltIn', .004);
  const x1 = 4.5 - INT_T / 2, dep = .36, x0 = x1 - dep, y0 = .15, y1 = 1.35, t = .03, xc = (x0 + x1) / 2, yc = (y0 + y1) / 2;
  p.box([xc, y0 + t / 2, H / 2], [dep, t, H], M.Walnut); p.box([xc, y1 - t / 2, H / 2], [dep, t, H], M.Walnut);
  p.box([x1 - .01, yc, H / 2], [.02, y1 - y0, H], M.Teak); p.box([xc + .02, yc, .06], [dep - .04, y1 - y0 - 2 * t, .12], M.Walnut);
  const levels = [.12, .52, .92, 1.32, 1.72, 2.12, 2.52];
  for (const z of levels) p.box([xc, yc, z + .015], [dep, y1 - y0, .03], M.Walnut);
  p.box([xc, yc, 2.58], [dep + .03, y1 - y0 + .04, .04], M.Walnut);
  p.build('living');
  const books = new Part('Books'), deco = new Part('Bookshelf_Decor'), xb = x1 - .02;
  const comps = levels.slice(0, -1).map((z, i) => [z + .03, levels[i + 1]]), iy0 = y0 + t, iy1 = y1 - t;
  let [zb, zt] = comps[0]; fillBooks(books, xb, iy0, iy1, zb, zt);
  [zb, zt] = comps[1]; fillBooks(books, xb, iy0 + .55, iy1, zb, zt);          // fish bowl lives at the left of this shelf
  [zb, zt] = comps[2]; fillBooks(books, xb, iy0 + .5, iy1 - .26, zb, zt);   // the storybooks (storyread.js) and the Big Book of Art stand at the end
  const storyZ = zb;
  for (const [vy, hgt, m] of [[iy0 + .12, .24, M.CeramicOrange], [iy0 + .3, .16, M.CeramicAvocado]]) { deco.cyl([xb - .15, vy, zb + hgt / 2], .05, hgt, m, { segs: 20, r2: .03 }); deco.sphere([xb - .15, vy, zb + hgt * .35], .07, m, { scale: [1, 1, .8] }); }
  [zb, zt] = comps[3]; fillBooks(books, xb, iy0, iy1, zb, zt);
  [zb, zt] = comps[4]; fillBooks(books, xb, iy0 + .55, iy1, zb, zt);
  for (let i = 0; i < 5; i++) books.box([xb - .13, iy0 + .17, zb + .02 + i * .04], [.22, uni(.24, .3), .038], pick(M.books));
  deco.cyl([xb - .15, iy0 + .42, zb + .06], .07, .12, M.Terracotta, { segs: 20, r2: .08 });
  for (let i = 0; i < 7; i++) { const a = i * .9; deco.sphere([xb - .15 + .06 * Math.cos(a), iy0 + .42 + .06 * Math.sin(a), zb + .13 - i * .04], .045, M.Plant, { scale: [1, 1, .6] }); }
  [zb, zt] = comps[5]; fillBooks(books, xb, iy0, iy1 - .3, zb, zt);
  books.build('props'); deco.build('props');
  // Mr. Fennimore's bowl
  const bz = comps[1][0], bx = xb - .16, by = iy0 + .25;
  const bowl = new Part('Fish_Bowl');
  // the glass bowl has a round opening at the top, with a rolled rim
  { const open = .62, gl = M.Glass.clone(); gl.side = THREE.DoubleSide; gl.name = 'BowlGlass';
    const g = new THREE.SphereGeometry(.1, 32, 18, 0, Math.PI * 2, open, Math.PI - open); g.rotateX(Math.PI / 2);
    bowl._add(g, gl, new THREE.Matrix4().makeTranslation(bx, by, bz + .1));
    const rr = .1 * Math.sin(open), rz = .1 * Math.cos(open), rim = new THREE.TorusGeometry(rr, .0045, 8, 40);
    bowl._add(rim, gl, new THREE.Matrix4().makeTranslation(bx, by, bz + .1 + rz)); }
  bowl.sphere([bx, by, bz + .1], .093, M.Water, { segs: 28, rings: 14, lower: true });
  bowl.cyl([bx, by, bz + .012], .06, .02, M.Pebble, { segs: 16 });
  bowl.build('props', { shadow: false });
  REF.fishCenter = [bx, by, bz + .075];
  const fish = new Part('Mr_Fennimore');
  fish.sphere([0, 0, 0], .025, M.FishOrange, { scale: [1, .45, .7] });
  fish.sphere([.03, 0, 0], .014, M.FishOrange, { scale: [.6, .2, 1] });
  fish.sphere([-.015, -.009, .006], .004, M.Pupil, { segs: 8, rings: 4 }); fish.sphere([-.015, .009, .006], .004, M.Pupil, { segs: 8, rings: 4 });
  REF.fish = fish.build('props', { loc: REF.fishCenter });
  const fl = new Part('Fish_Flakes').cyl([0, 0, .045], .028, .09, M.FlakesLbl, { segs: 24 }).cyl([0, 0, .097], .03, .016, M.ShakerCap, { segs: 24 });
  for (let k = 0; k < 5; k++) fl.cyl([Math.cos(k * 1.26) * .014, Math.sin(k * 1.26) * .014, .1055], .0035, .002, M.Black, { segs: 8 });
  regItem('fish_flakes', fl.build('props', { loc: [bx, iy0 + .48, bz] }), "Mr. Fennimore's food flakes");
  const bk = new Part('Wendells_Book', .003)
    .box([0, -.0165, 0], [.16, .004, .22], M.BookCover).box([0, .0165, 0], [.16, .004, .22], M.BookCloth).box([-.078, 0, 0], [.006, .037, .22], M.BookCloth)
    .box([.004, 0, 0], [.148, .029, .208], M.Pages).box([-.081, 0, .06], [.002, .03, .012], M.Gold).box([-.081, 0, -.06], [.002, .03, .012], M.Gold)
    .build('props', { loc: [xb - .12, iy0 + .7, comps[3][0] + .11] });
  regItem('book', bk, "Wendell's book");
  buildStorybooks(xb, storyZ);   // storyread.js: Wendell's three picture books
  try { buildRefBooks(); } catch (e) { diag('Rock book: ' + e.message); }
  try { buildXmasBook(); } catch (e) { diag('Christmas book: ' + e.message); }   // refbooks.js: Wendell's rock book, beside them
  buildLairBits();       // lair.js: the beaver bookend lever, and the button behind the shelves
}

function cabinetDoors(p, x0, x1, yFront, z0, z1, count, drawers = false, facing = -1, skip = -1, skipDrawer = -1) {
  const gap = .008, w = (x1 - x0) / count, yf = yFront + facing * .011;
  for (let i = 0; i < count; i++) {
    const cx = x0 + w * (i + .5); let top = z1;
    if (drawers && i !== skipDrawer) { p.box([cx, yf, z1 - .08], [w - gap, .022, .14], M.Walnut); p.box([cx, yf + facing * .018, z1 - .06], [.1, .012, .012], M.Chrome); top = z1 - .16; }
    else if (drawers) top = z1 - .16;      // this drawer slides out on its own (letters.js)
    if (i === skip) continue;      // this door is built on its own so it can swing open (the foil cupboard)
    p.box([cx, yf, (z0 + top) / 2], [w - gap, .022, top - z0 - gap], M.Walnut);
    p.box([cx + (w / 2 - .05) * (i % 2 ? 1 : -1), yf + facing * .018, top - .1], [.012, .012, .1], M.Chrome);
  }
}
function buildKitchen() {
  const yw = D - EXT_T / 2;
  const c = new Part('Kitchen_Base_Cabinets', .003), x0 = EXT_T / 2, x1 = 2.55, dep = .58;
  c.box([(x0 + x1) / 2, yw - dep / 2, .49], [x1 - x0, dep, .78], M.Walnut);
  c.box([(x0 + x1) / 2, yw - dep / 2 + .04, .05], [x1 - x0, dep - .08, .1], M.Black);
  cabinetDoors(c, x0, x1, yw - dep, .1, .88, 5, true, -1, 4, 4); c.build('kitchen');
  const top = new Part('Kitchen_Countertop', .006), y0c = yw - .64, sx0 = 1.45, sx1 = 2.05, sy0 = 5.95, sy1 = 6.32;
  for (const [a, b, ya, yb] of [[x0, sx0, y0c, yw], [sx1, x1, y0c, yw], [sx0, sx1, y0c, sy0], [sx0, sx1, sy1, yw]]) top.box([(a + b) / 2, (ya + yb) / 2, .9], [b - a, yb - ya, .04], M.Counter);
  top.box([(x0 + x1) / 2, yw - .012, .98], [x1 - x0, .024, .12], M.Counter); top.build('kitchen');
  const sink = new Part('Kitchen_Sink'), sxc = (sx0 + sx1) / 2, syc = (sy0 + sy1) / 2;
  sink.box([sxc, syc, .72], [sx1 - sx0, sy1 - sy0, .01], M.Chrome);
  for (const [cx, cy, w_, d_] of [[sxc, sy0, sx1 - sx0, .01], [sxc, sy1, sx1 - sx0, .01], [sx0, syc, .01, sy1 - sy0], [sx1, syc, .01, sy1 - sy0]]) sink.box([cx, cy, .81], [w_, d_, .18], M.Chrome);
  sink.path([[2.12, 5.98, .92], [2.12, 5.98, 1.15], [2.1, 6.0, 1.17], [1.85, 6.04, 1.17], [1.8, 6.04, 1.15], [1.8, 6.04, 1.09]], .012, M.Chrome);   // a gooseneck from the side of the sink, its lever within Gus's reach
  sink.cyl([2.12, 5.98, .93], .022, .02, M.Chrome, { segs: 16 });
  sink.build('kitchen');
  // stove
  const st = new Part('Stove_Avocado', .01), xsc = 2.95, ysc = yw - .31;
  // the body is a frame round a real oven: the top, the kick plate, the sides and the back, and a dark oven inside
  st.box([xsc, ysc, .81], [.7, .62, .18], M.EnamelAvocado).box([xsc, ysc, .11], [.7, .62, .22], M.EnamelAvocado);
  for (const s of [-1, 1]) st.box([xsc + s * .335, ysc, .47], [.03, .62, .5], M.EnamelAvocado);
  st.box([xsc, ysc + .29, .47], [.7, .04, .5], M.EnamelAvocado);
  { const oi = mat('OvenInside', '#2A2622', .8); st.box([xsc, ysc + .03, .225], [.64, .5, .01], oi).box([xsc, ysc + .03, .715], [.64, .5, .01], oi).box([xsc, ysc + .275, .47], [.64, .01, .5], oi);
    for (const s of [-1, 1]) st.box([xsc + s * .317, ysc + .03, .47], [.005, .5, .5], oi);
    for (let i = 0; i < 7; i++) st.box([xsc - .27 + i * .09, ysc + .03, .3], [.006, .46, .006], M.Chrome); st.box([xsc, ysc - .2, .3], [.58, .006, .006], M.Chrome); }   // the oven rack
  st.box([xsc, ysc, .91], [.7, .62, .02], M.EnamelWhite);
  st.box([xsc, yw - .03, 1.01], [.7, .06, .18], M.EnamelAvocado); st.build('kitchen');
  // the oven door, hinged along its bottom edge (REF.ovenDoor.rotation.x opens it towards the room), with its window and handle
  const od = new Part('Oven_Door', .005).box([0, 0, .25], [.6, .02, .5], M.EnamelAvocado).box([0, -.012, .25], [.4, .006, .2], M.Black)
    .path([[-.25, -.01, .51], [-.25, -.04, .51], [.25, -.04, .51], [.25, -.01, .51]], .01, M.Chrome);
  REF.ovenDoor = od.build('kitchen', { loc: [xsc, ysc - .32, .22] }); REF.ovenAt = V(xsc, ysc, .22);
  const sh = new Part('Stove_Burners');
  for (const bx of [xsc - .17, xsc + .17]) for (const by of [ysc - .12, ysc + .12]) { sh.cyl([bx, by, .925], .08, .01, M.Black, { segs: 24 }); sh.rod([bx - .08, by, .935], [bx + .08, by, .935], .005, M.Black, 6); sh.rod([bx, by - .08, .935], [bx, by + .08, .935], .005, M.Black, 6); }
  for (let i = 0; i < 4; i++) sh.cyl([xsc - .27 + i * .12 + (i > 1 ? .06 : 0), yw - .065, 1.0], .02, .025, M.Chrome, { segs: 12, rot: [90, 0, 0] });
  sh.build('kitchen');
  new Part('Range_Hood', .01).box([xsc, yw - .225, 1.85], [.72, .45, .18], M.EnamelAvocado).box([xsc, yw - .15, 2.25], [.28, .25, .62], M.EnamelAvocado).build('kitchen');
  // fridge with opening doors and food inside
  const fx = 3.95, fy = yw - .37;
  const fb = new Part('Refrigerator_Body', .03);
  fb.box([fx, fy + .34, .89], [.8, .04, 1.74], M.EnamelAvocado);
  for (const s of [-1, 1]) fb.box([fx + s * .38, fy + .02, .89], [.04, .68, 1.74], M.EnamelAvocado);
  fb.box([fx, fy + .02, 1.74], [.8, .68, .04], M.EnamelAvocado); fb.box([fx, fy + .02, .05], [.8, .68, .1], M.EnamelAvocado);
  fb.box([fx, fy + .02, 1.22], [.72, .6, .03], M.EnamelAvocado);
  fb.build('kitchen');
  const inside = new Part('Fridge_Inside');
  inside.box([fx, fy + .31, .89], [.72, .01, 1.6], M.FridgeIn);
  for (const s of [-1, 1]) inside.box([fx + s * .355, fy + .02, .66], [.005, .6, 1.1], M.FridgeIn);
  inside.box([fx, fy + .02, .54], [.72, .58, .01], M.Glass); inside.box([fx, fy + .02, .84], [.72, .58, .01], M.Glass);
  inside.build('kitchen', { shadow: false });
  // food sits just inside the opening
  const fzS = [.55, .85, .11], food = [
    ['milk', fzS[0], fx - .2, p => { p.box([0, 0, .085], [.075, .075, .17], M.MilkLbl); for (const s of [-1, 1]) p.box([0, s * .019, .188], [.075, .056, .004], M.Milk, [s * -42, 0, 0]); p.box([0, 0, .212], [.075, .006, .018], M.Milk); }],
    ['carrot', fzS[0], fx + .02, p => { p.cyl([0, 0, .02], .02, .17, M.Carrot, { segs: 14, r2: .003, rot: [0, -90, 0] }); for (const [dy, dz] of [[-.012, .01], [0, .016], [.012, .008]]) p.rod([.085, 0, .02], [.14, dy * 2.4, .02 + dz * 2], .0035, M.CarrotTop, 6); }],
    ['cheese', fzS[1], fx - .15, p => { p.cyl([0, 0, .028], .07, .056, M.Cheese, { segs: 3, rot: [0, 0, 30] }); for (const [x, y, z] of [[-.012, .01, .056], [.02, -.01, .056], [-.03, -.012, .03], [.005, .022, .02]]) p.sphere([x, y, z], .008, M.CheeseHole, { segs: 10, rings: 6 }); }],
    ['apple', fzS[1], fx + .1, p => { p.sphere([0, 0, .04], .042, M.AppleRed, { segs: 22, rings: 14, scale: [1, 1, .9] }); p.rod([0, 0, .07], [.004, 0, .092], .003, M.StemBrown, 6); p.sphere([.014, 0, .086], .013, M.Leaf, { segs: 10, rings: 6, scale: [1, .35, .5], rot: [0, -25, 0] }); }],
    ['leftovers', fzS[2], fx, p => { p.cyl([0, 0, .03], .075, .06, M.CeramicWhite, { segs: 28, r2: .085 }); p.cyl([0, 0, .055], .08, .006, M.LidBlue, { segs: 28 }); p.cyl([0, 0, .059], .072, .004, M.Stew, { segs: 28 }); for (let k = 0; k < 5; k++) p.sphere([Math.cos(k * 1.3) * .035, Math.sin(k * 1.3) * .035, .062], .011, k % 2 ? M.Carrot : M.Leaf, { segs: 8, rings: 5 }); }]
  ];
  for (const [key, z, x, fn] of food) { const prt = new Part('Food_' + key); fn(prt); regItem(key, prt.build('kitchen', { loc: [x, fy - .12, z] })); }
  ITEMS.milk.obj.visible = false; ITEMS.milk.gone = true;      // no milk carton: Wendell and Gus use Canadian bagged milk, in a jug (kitchenx.js)
  REF.fridgeDoors = [];
  for (const [zc, hgt] of [[1.47, .48], [.65, 1.08]]) {
    const pivot = new THREE.Group(); pivot.position.set(fx + .38, fy - .35, 0); COLL.kitchen.add(pivot);
    const d = new Part('Fridge_Door', .03).box([-.38, 0, zc], [.76, .04, hgt], M.EnamelAvocado)
      .path([[-.7, -.02, zc - hgt * .3], [-.7, -.06, zc - hgt * .3 + .03], [-.7, -.06, zc + hgt * .2], [-.7, -.02, zc + hgt * .2 + .03]], .012, M.Chrome)
      .build('kitchen', { parent: pivot });
    REF.fridgeDoors.push(pivot);
  }
  REF.fridgeOpen = 0;
  // upper cabinets
  const up = new Part('Kitchen_Upper_Cabinets', .003);
  for (const [a, b, z0, z1] of [[EXT_T / 2, 1.05, 1.5, 2.2], [3.55, 4.35, 1.85, 2.3]]) { up.box([(a + b) / 2, yw - .165, (z0 + z1) / 2], [b - a, .33, z1 - z0], M.Walnut); cabinetDoors(up, a, b, yw - .33, z0 + .01, z1 - .01, 2); }
  up.build('kitchen');
  // peninsula + stools
  const pn = new Part('Peninsula', .003), px0 = EXT_T / 2, px1 = 2.9, pc = (px0 + px1) / 2;
  pn.box([pc, 4.6, .43], [px1 - px0, .5, .66], M.Walnut); pn.box([pc, 4.6, .05], [px1 - px0, .42, .1], M.Black);
  for (let x = px0 + .06; x < px1 - .03; x += .1) pn.box([x, 4.34, .43], [.06, .02, .64], M.Teak);
  cabinetDoors(pn, px0, px1, 4.85, .1, .74, 5, false, 1); pn.build('kitchen');
  new Part('Peninsula_Top', .008).box([pc + .05, 4.575, .78], [px1 - px0 + .1, .75, .04], M.Counter).build('kitchen');
  [1.0, 2.0].forEach((sxp, i) => {
    const s = new Part('Barstool_' + (i + 1)), cx = sxp, cy = 3.95;
    s.cyl([cx, cy, .5], .19, .06, M.Mustard, { segs: 32 });
    for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; s.rod([cx + .12 * Math.cos(a), cy + .12 * Math.sin(a), .47], [cx + .2 * Math.cos(a), cy + .2 * Math.sin(a), 0], .015, M.Walnut); }
    s.path(ellipsePts(cx, cy, .2, .168, .168, 16), .008, M.Chrome, { closed: true });
    s.build('kitchen');
  });
  // counter things
  const kp = new Part('Kitchen_Canisters');
  for (const [cx, r, hgt] of [[.3, .08, .24], [.5, .07, .2], [.68, .06, .16]]) { kp.cyl([cx, 6.22, .92 + hgt / 2], r, hgt, M.CeramicOrange, { segs: 24 }); kp.cyl([cx, 6.22, .92 + hgt + .012], r + .005, .024, M.Teak, { segs: 24 }); }
  kp.cyl([.75, 4.62, .83], .16, .06, M.Teak, { segs: 32, r2: .18 });
  for (const [dx, dy, m] of [[0, 0, M.Orange], [.07, .05, M.Orange], [-.07, .04, M.Apple]]) kp.sphere([.75 + dx, 4.62 + dy, .89], .045, m, { segs: 14, rings: 8 });
  for (let i = 0; i < 5; i++) kp.cyl([2.05, 4.72, .806 + i * .014], .12, .012, M.CeramicWhite, { segs: 32, r2: .125 });
  kp.build('props');
  // toaster + bread box
  new Part('Toaster', .02).box([1.05, 6.2, 1.02], [.26, .16, .2], M.Chrome).box([1.05, 6.2, 1.121], [.2, .03, .004], M.Black).box([1.19, 6.2, 1.0], [.02, .03, .05], M.Black).build('kitchen');
  REF.toastSlices = new Part('Toast_Slices').box([0, -.02, 0], [.12, .012, .1], M.Toast).box([0, .02, 0], [.12, .012, .1], M.Toast).build('kitchen', { loc: [1.05, 6.2, 1.06] });
  REF.toastSlices.visible = false; REF.toastZ = 1.06;
  new Part('Bread_Box', .02).box([2.3, 6.18, 1.02], [.36, .24, .2], M.Teak).box([2.3, 6.05, 1.02], [.33, .01, .17], M.Walnut).build('kitchen');
  // props you can carry
  const plate = new Part('Toast_Plate').cyl([0, 0, .006], .1, .012, M.CeramicWhite, { segs: 28, r2: .105 });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) plate.box([a * .028, b * .028, .018], [.05, .05, .01], M.Toast);
  const pl = plate.build('props', { loc: [1.1, 4.68, .8] }); regItem('toast', pl, "Wendell's plate of toast");
  REF.toastSquares = pl;
  // the jam jar lives in the fridge (top shelf); its gingham lid screws off
  const jam = new Part('Jam_Jar').cyl([0, 0, .05], .036, .1, M.Jam, { segs: 24 }).cyl([0, 0, .048], .0372, .05, M.JamLbl, { segs: 24, caps: false }).cyl([0, 0, .1005], .03, .003, M.Glass, { segs: 20 }).build('kitchen', { loc: [4.2, D - EXT_T / 2 - .49, .85] });
  regItem('jam', jam, 'the jam jar');
  const jl = new Part('Jam_Lid').cyl([0, 0, .009], .039, .018, M.Gingham, { segs: 24 }).build('kitchen', { parent: jam }); jl.position.set(0, 0, .099);
  regItem('jam_lid', jl, 'the jam jar lid');
  const tin = new Part('Cookie_Tin').cyl([0, 0, .045], .09, .09, M.CookieSide, { segs: 32 }).cyl([0, 0, .095], .093, .014, M.LidBlue, { segs: 32 }).disc([0, 0, .1025], .09, M.CookieLid, { segs: 32 }).build('props', { loc: [2.6, 4.6, .8] });
  regItem('cookie', tin, 'the cookie tin');
  // sunburst clock on the kitchen wall
  const sun = new Part('Sunburst_Clock'), cxw = EXT_T / 2 + .03, cy = 5.3, cz = 1.8;
  sun.cyl([cxw, cy, cz], .12, .03, M.Gold, { segs: 32, rot: [0, 90, 0] }); sun.cyl([cxw + .017, cy, cz], .09, .004, M.Ivory, { segs: 32, rot: [0, 90, 0] });
  for (let i = 0; i < 24; i++) {
    const a = 2 * Math.PI * i / 24, ln = i % 2 === 0 ? .36 : .27, tip = [cxw - .005, cy + ln * Math.cos(a), cz + ln * Math.sin(a)];
    sun.rod([cxw - .005, cy + .12 * Math.cos(a), cz + .12 * Math.sin(a)], tip, .006, M.Gold, 6);
    if (i % 2 === 0) sun.sphere(tip, .016, M.Gold, { segs: 10, rings: 5 });
  }
  sun.build('kitchen');
  REF.clockHands = new THREE.Group(); REF.clockHands.position.set(cxw + .022, cy, cz); COLL.kitchen.add(REF.clockHands);
  REF.hourHand = new Part('Hour').box([0, 0, .025], [.004, .008, .05], M.Black).build('kitchen', { parent: REF.clockHands });
  REF.minHand = new Part('Min').box([.002, 0, .035], [.004, .005, .07], M.Black).build('kitchen', { parent: REF.clockHands });
}

function buildBedroom() {
  buildTwinBed('Bed_Gus', [7.4, 1.05, 0], -90);
  buildTwinBed('Bed_Wendell', [7.4, 2.75, 0], -90);
  const ns = new Part('Nightstand', .008);
  ns.box([0, 0, .35], [.48, .4, .5], M.Walnut); ns.box([0, -.205, .48], [.42, .02, .16], M.Teak); ns.box([0, -.205, .26], [.42, .02, .2], M.Teak);
  ns.sphere([0, -.225, .48], .018, M.Brass, { segs: 12, rings: 6 });
  for (const a of [-1, 1]) for (const b of [-1, 1]) ns.cyl([a * .2, b * .15, .05], .015, .1, M.Walnut, { segs: 10 });
  ns.build('bedroom', { loc: [8.2, 1.9, 0], rotZ: -90 });
  buildTableLamp('Lamp_Bedroom', 'bedroom', 8.3, 1.92, .6, M.CeramicOrange, .8);
  new Part('Water_Glass').cyl([8.25, 1.74, .66], .03, .12, M.Glass, { segs: 16 }).build('props', { shadow: false });
  // a digital alarm clock (models/alarm-clock.glb), its amber display showing the real time in Ottawa
  REF.alarm = new THREE.Group(); REF.alarm.name = 'Alarm_Clock'; REF.alarm.position.set(8.05, 1.72, .6); COLL.bedroom.add(REF.alarm); buildAlarmClock();
  buildBedtimeThings();
  // dresser + photo strip
  const dloc = [4.81, 1.0, 0];
  const dr = new Part('Dresser', .01); dr.box([0, 0, .475], [1.2, .48, .75], M.Walnut);
  for (const a of [-1, 1]) for (const b of [-1, 1]) dr.cyl([a * .55, b * .2, .05], .02, .1, M.Walnut, { segs: 10, r2: .025 });
  dr.build('bedroom', { loc: dloc, rotZ: 90 });
  const df = new Part('Dresser_Drawers', .004);
  for (const cx of [-.3, .3]) for (const zc of [.24, .48, .72]) { df.box([cx, -.25, zc], [.57, .02, .22], M.Teak); df.box([cx, -.27, zc], [.2, .015, .015], M.Chrome); }
  df.build('bedroom', { loc: dloc, rotZ: 90 });
  new Part('Photo_Frame', .004).box([4.62, 1.535, .99], [.03, .12, .3], M.Walnut).rod([4.59, 1.535, .86], [4.56, 1.535, .95], .004, M.Walnut, 6).build('bedroom');   // at the far end, leaving room to open a binder
  const ps = canvasTex(96, 320); paintPhotoStrip(ps.ctx, 96, 320); ps.tex.needsUpdate = true;
  card('bedroom', .09, .28, ps.tex, [4.637, 1.535, .99], FACE_POS_X, false);
  new Part('Dresser_Plant').cyl([4.85, .6, .92], .06, .12, M.Terracotta, { segs: 16, r2: .07 }).sphere([4.85, .6, 1.02], .08, M.Plant, { scale: [1, 1, .8] }).build('bedroom');
  // (the old round mirror above the dresser made way for the Magic Frame: see the Art Corner)
  const rug = new Part('Rug_Nested'), rcol = [M.RugRust, M.RugCream, M.RugBrown, M.Mustard];
  for (let k = 0; k < 4; k++) { const th = .01 + .001 * k; rug.box([5.85, 1.9, th / 2], [1.3 - .24 * k, 1.6 - .24 * k, th], rcol[k]); }
  rug.build('bedroom');
  // closet (empty for now: rail, shelf, suitcase, boxes)
  const cl = new Part('Closet_Fittings', .006);
  cl.box([7.75, 6.2, 1.95], [1.35, .45, .025], M.Walnut); cl.rod([7.08, 6.1, 1.75], [8.42, 6.1, 1.75], .014, M.Chrome);
  cl.box([7.75, 6.2, 2.1], [.6, .4, .22], M.RugBrown);
  for (const bx of [7.3, 7.65, 8.0]) cl.box([bx, 6.15, .08], [.3, .18, .16], pick(M.quilt));
  cl.build('bedroom');
  buildMusicTrunk(); buildWateringCan(); buildArtCorner(); buildLaptop();
  // Sprocket: the soft felt robot Gus's mum sewed for him, with button eyes, a patched tummy and a wind-up key
  const sp = new Part('Sprocket', .014), T = M.Thread;
  for (const sx of [-1, 1]) { sp.box([sx * .032, 0, .028], [.036, .042, .056], M.Rob_teal); sp.box([sx * .032, -.008, .012], [.042, .06, .024], M.Rob_red); stitches(sp, [sx * .032, -.0215, .03], [sx * .032, -.0215, .055], 3, T); }
  sp.box([0, 0, .108], [.118, .08, .105], M.Rob_body);                                         // tummy-body
  sp.box([0, -.041, .103], [.056, .004, .048], M.Rob_red);                                      // patch
  stitches(sp, [-.03, -.0435, .078], [.03, -.0435, .078], 6, T); stitches(sp, [-.03, -.0435, .128], [.03, -.0435, .128], 6, T);
  stitches(sp, [-.03, -.0435, .078], [-.03, -.0435, .128], 5, T); stitches(sp, [.03, -.0435, .078], [.03, -.0435, .128], 5, T);
  // a little cream felt heart on his patch: a square turned on its point, with two round lobes on its upper edges
  sp.box([0, -.0445, .1], [.009, .002, .009], M.Rob_cream, [0, 45, 0]);
  for (const sx of [-1, 1]) sp.cyl([sx * .00318, -.0445, .10318], .0045, .002, M.Rob_cream, { segs: 16, rot: [90, 0, 0] });
  for (const sx of [-1, 1]) {                                                                   // floppy arms and mitten hands
    sp.path([[sx * .062, 0, .145], [sx * .086, -.006, .118], [sx * .092, -.014, .085]], .015, M.Rob_teal);
    sp.sphere([sx * .093, -.016, .072], .02, M.Rob_body, { segs: 14, rings: 10 });
  }
  sp.box([0, 0, .2], [.112, .084, .088], M.Rob_teal);                                           // head
  sp.box([0, -.043, .198], [.088, .004, .066], M.Rob_cream);                                    // face panel
  stitches(sp, [-.044, -.0455, .166], [.044, -.0455, .166], 7, T); stitches(sp, [-.044, -.0455, .231], [.044, -.0455, .231], 7, T);
  for (const sx of [-1, 1]) {
    sp.cyl([sx * .02, -.046, .208], .0135, .006, M.ButtonRim, { segs: 18, rot: [90, 0, 0] });  // button eyes
    sp.cyl([sx * .02, -.049, .208], .011, .004, M.ButtonEye, { segs: 18, rot: [90, 0, 0] });
    for (const dx of [-.004, .004]) sp.cyl([sx * .02 + dx, -.0515, .208], .0018, .002, M.Rob_cream, { segs: 6, rot: [90, 0, 0] });
    sp.cyl([sx * .036, -.0455, .19], .008, .002, M.Rob_pink, { segs: 14, rot: [90, 0, 0] });     // cheeks
    sp.cyl([sx * .062, 0, .2], .016, .014, M.Rob_red, { segs: 16, rot: [0, 90, 0] });             // ear bolts
  }
  const smile = [-.017, -.009, 0, .009, .017].map((x, k) => [x, -.0455, .184 - Math.cos((k - 2) / 2.2) * .006 + .006]);
  for (let k = 0; k < smile.length - 1; k++) stitches(sp, smile[k], smile[k + 1], 1, T, .0019);
  // antenna + pompom; the pompom has its own material so it can glow red while Sprocket beeps
  if (!M.Rob_antenna) { M.Rob_antenna = M.Rob_red.clone(); M.Rob_antenna.emissive = new THREE.Color('#FF2A1A'); M.Rob_antenna.emissiveIntensity = 0; }
  sp.rod([0, 0, .244], [.006, 0, .282], .004, M.Rob_teal, 8); sp.sphere([.007, 0, .29], .014, M.Rob_antenna, { segs: 14, rings: 10 });
  sp.rod([0, .04, .11], [0, .058, .11], .004, M.Brass, 8);                                      // wind-up key in his back
  for (const sx of [-1, 1]) sp.sphere([sx * .012, .06, .11], .011, M.Brass, { segs: 12, rings: 8, scale: [1, .3, .7] });
  regItem('sprocket', sp.build('props', { loc: [6.64, 1.0, .592], rotZ: 0 }), 'Sprocket');   // sitting on top of the quilt, clear of the footboard
}

// ---- bedtime things: hat stand with nightcaps, the star projector and its sky ----
// a star-print nightcap: a soft dome, a wide cream satin cuff, and a long floppy tail that tapers to a point
function starCloth(bg) {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
  c.fillStyle = bg; c.fillRect(0, 0, S, S);

  const star = (x, y, r, a) => { c.beginPath(); for (let i = 0; i < 12; i++) { const ang = a + i * Math.PI / 6, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr); } c.closePath(); c.fill(); };
  let k = 7; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
  c.fillStyle = '#EADFA8';
  for (let row = 0; row < 5; row++) for (let col = 0; col < 5; col++) {
    const x = (col + (row % 2) * .5) * S / 5 + rnd() * 10 - 5, y = (row + .5) * S / 5 + rnd() * 10 - 5, r = 14 + rnd() * 5, a = rnd();
    for (const [dx, dy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) star(x + dx, y + dy, r, a);   // seamless
  }
  clothWeave(c, S);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
// a soft woven-cotton look: fine crossing threads and a little fuzz, laid over whatever is drawn
function clothWeave(c, S) {
  let k = 3; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < S; y += 2) { c.fillStyle = `rgba(0,0,0,${.05 + rnd() * .05})`; c.fillRect(0, y, S, 1); }
  for (let x = 0; x < S; x += 2) { c.fillStyle = `rgba(255,255,255,${.03 + rnd() * .04})`; c.fillRect(x, 0, 1, S); }
  for (let i = 0; i < 1800; i++) { c.fillStyle = rnd() < .5 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.07)'; c.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 2, 1); }
}
function weaveBump() {
  if (M._weave) return M._weave;
  const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
  c.fillStyle = '#808080'; c.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x += 2) { c.fillStyle = (x + y) % 4 ? '#9a9a9a' : '#666'; c.fillRect(x, y, 2, 2); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 10); return M._weave = t;
}
function capMats(col) {
  const key = 'CapStar_' + col;
  if (!M[key]) { const t = starCloth(col === 'blue' ? '#1E4D8C' : '#A3202E'); t.repeat.set(2, 1.4);
    M[key] = new THREE.MeshStandardMaterial({ map: t, roughness: 1, metalness: 0, bumpMap: weaveBump(), bumpScale: .6, side: THREE.DoubleSide }); }
  if (!M.CapCuff) { const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'); c.fillStyle = '#EDE3C2'; c.fillRect(0, 0, S, S); clothWeave(c, S);
    const ct = new THREE.CanvasTexture(cv); ct.colorSpace = THREE.SRGBColorSpace; ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(6, 1);
    M.CapCuff = new THREE.MeshStandardMaterial({ map: ct, roughness: 1, metalness: 0, bumpMap: weaveBump(), bumpScale: .6, side: THREE.DoubleSide }); }
  return [M[key], M.CapCuff];
}
// a swept, tapering tube with uvs, so the star print wraps round it
function tailGeometry(pts, r0, flat = .72) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), N = 28, R = 14;
  const pos = [], uv = [], idx = [], fr = curve.computeFrenetFrames(N, false);
  for (let i = 0; i <= N; i++) {
    const t = i / N, c = curve.getPointAt(t), rr = r0 * Math.pow(1 - t, .85) + .0015, n = fr.normals[i], bn = fr.binormals[i];
    for (let j = 0; j <= R; j++) { const a = j / R * Math.PI * 2, x = Math.cos(a) * rr, y = Math.sin(a) * rr * flat;
      pos.push(c.x + n.x * x + bn.x * y, c.y + n.y * x + bn.y * y, c.z + n.z * x + bn.z * y); uv.push(j / R * 1.2, t * 2.2); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j, b = a + R + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function nightcapPart(name, r, col, droop = 1) {
  const [cloth, cuff] = capMats(col), p = new Part(name);
  p.sphere([0, 0, 0], r, cloth, { upper: true, segs: 28, rings: 12, scale: [1.16, 1.1, 1.3] });   // tall and roomy, so hair stays inside
  p.cyl([0, 0, r * .12], r * 1.19, r * .34, cuff, { segs: 32, scale: [1.0, .96, 1], caps: false, r2: r * 1.16 });                 // the wide cream cuff
  // the tail: rises from the crown, folds over toward the back, and flops down to a point
  const d = droop, pts = [[0, r * .15, r * .95], [r * .05, r * .55, r * 1.25], [r * .12, r * 1.0, r * 1.15], [r * .2, r * 1.3, r * .7 - r * .3 * (d - 1)], [r * .26, r * 1.42, r * .05 - r * .6 * (d - 1)], [r * .3, r * 1.45, -r * .55 - r * .8 * (d - 1)]];
  p._add(tailGeometry(pts, r * .62), cloth);
  return p;
}
function buildBedtimeThings() {
  mat('CapCreamW', '#F3EBD6', .9); mat('CapBlueW', '#5B79B8', .9); mat('CapRedG', '#C8343B', .9); mat('CapCreamG', '#F6E7C6', .9);   // (blue is still used for the projector and Gus's toothbrush)
  // hat stand by the bedroom wall
  const hx = 4.8, hy = 3.56;   // in the corner by the door, out of the way of the Art Corner
  const hs = new Part('Hat_Stand', .004);
  hs.cyl([0, 0, .02], .17, .04, M.Walnut, { segs: 24 }); hs.rod([0, 0, .03], [0, 0, 1.62], .018, M.Teak, 12); hs.sphere([0, 0, 1.64], .035, M.Teak);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; hs.rod([0, 0, 1.45], [Math.cos(a) * .17, Math.sin(a) * .17, 1.56], .01, M.Teak, 8); hs.sphere([Math.cos(a) * .17, Math.sin(a) * .17, 1.56], .016, M.Teak); }
  hs.build('bedroom', { loc: [hx, hy, 0] });
  REF.hatStand = [hx, hy];
  const hook = i => { const a = i * Math.PI / 2 + .4; return [hx + Math.cos(a) * .17, hy + Math.sin(a) * .17, 1.5]; };
  // the nightcaps hang there all day
  REF.standCapW = nightcapPart('Stand_Cap_W', .11, 'blue', 1.4).build('bedroom', { loc: hook(1) }); REF.standCapW.rotation.x = 2.2;
  REF.standCapG = nightcapPart('Stand_Cap_G', .12, 'red', 1.4).build('bedroom', { loc: hook(3) }); REF.standCapG.rotation.x = -2.2;
  // ...and Gus's toque hangs there all night
  const sb = new Part('Stand_Beanie');
  sb.sphere([0, 0, 0], .24, M.G_beanie, { upper: true, scale: [1.15, 1.06, .8], segs: 28, rings: 12 }); sb.cyl([0, 0, -.01], .274, .08, M.G_beanie, { segs: 32, scale: [1.12, 1.03, 1] }); sb.sphere([0, 0, .2], .05, M.G_scarfC);
  REF.standBeanie = sb.build('bedroom', { loc: [hx, hy, 1.66] }); REF.standBeanie.rotation.x = .25; REF.standBeanie.visible = false;
  // a little star projector on the nightstand
  const pr = new Part('Star_Projector');
  pr.cyl([0, 0, .02], .06, .04, M.Walnut, { segs: 24 }); pr.sphere([0, 0, .04], .055, M.CapBlueW, { upper: true, segs: 24, rings: 10 });
  for (let i = 0; i < 14; i++) { const a = i * 2.4, e = .3 + (i % 5) * .22; pr.sphere([Math.cos(a) * Math.cos(e) * .055, Math.sin(a) * Math.cos(e) * .055, .04 + Math.sin(e) * .055], .006, M.Gold, { segs: 6, rings: 4 }); }
  pr.build('bedroom', { loc: [8.05, 2.08, .6] });
  // the projected sky: stars and soft nebulae on the ceiling and the wall behind the beds
  const { cv, ctx, tex } = canvasTex(1024, 1024), R = mulberry32(2026);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1024, 1024);
  for (const [x, y, r, c] of [[300, 320, 260, '120,70,200'], [700, 640, 300, '40,150,190'], [620, 250, 200, '210,80,160'], [260, 760, 220, '60,90,210'], [820, 880, 160, '150,60,200']]) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},.32)`); g.addColorStop(.5, `rgba(${c},.1)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 1024);
  }
  // (the stars themselves are the real Ottawa sky: see SKY)
  tex.needsUpdate = true;
  const skyMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 3.1), skyMat); ceil.position.set(6.5, 1.65, H - .02); ceil.rotation.x = Math.PI; COLL.bedroom.add(ceil);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 2.0), skyMat); back.position.set(8.42, 1.65, 1.55); back.rotation.y = -Math.PI / 2; back.rotation.z = Math.PI / 2; COLL.bedroom.add(back);
  REF.sky = { mat: skyMat, k: 0, target: 0, meshes: [ceil, back] };
  SKY.build(COLL.bedroom);
  // Wendell's little laser pointer, standing by his pillow on the nightstand, for pointing out stars
  const lz = new Part('Laser_Pointer');
  lz.cyl([0, 0, .055], .009, .11, M.Chrome, { segs: 12 }); lz.cyl([0, 0, .113], .0095, .006, M.TinRed, { segs: 12 }); lz.box([.008, 0, .075], [.004, .006, .012], M.TinRed);
  regItem('laser', lz.build('props', { loc: [8.2, 2.1, .6] }), "Wendell's laser pointer");
  // Gus's toothbrush, next to Wendell's
  return true;
}
function buildTwinBed(name, loc, rotZ) {
  const bw = .95, px = bw / 2 + .065, hw = bw + .15;
  const fr = new Part(name + '_Frame', .01);
  for (const sx of [-1, 1]) {
    fr.box([sx * (bw / 2 + .005), 0, .3], [.04, 2.0, .18], M.Teak);
    fr.cyl([sx * px, 1.0, .5], .04, 1.0, M.Teak, { segs: 16 }); fr.cyl([sx * px, -1.0, .31], .04, .62, M.Teak, { segs: 16 });
    fr.sphere([sx * px, 1.0, 1.01], .05, M.Teak, { segs: 14, rings: 7 }); fr.sphere([sx * px, -1.0, .63], .05, M.Teak, { segs: 14, rings: 7 });
  }
  fr.box([0, 1.0, .5], [hw, .06, .85], M.Teak); fr.cyl([0, 1.0, .93], .06, hw, M.Teak, { segs: 20, rot: [0, 90, 0] });
  fr.box([0, -1.0, .3], [hw, .05, .5], M.Teak); fr.cyl([0, -1.0, .56], .05, hw, M.Teak, { segs: 20, rot: [0, 90, 0] });
  fr.build('bedroom', { loc, rotZ });
  const mt = new Part(name + '_Mattress', .05);
  mt.box([0, 0, .43], [bw - .05, 1.95, .22], M.Mattress); mt.sphere([0, .72, .6], .3, M.Pillow, { scale: [1.15, .55, .28] });
  mt.build('bedroom', { loc, rotZ });
  // the quilt: one soft, bendable sheet (patchwork on top, a white turned-down sheet at the head end)
  // that drapes over whoever is in bed and hangs down over the sides
  const qw = bw - .01, ql = 1.53, yFoot = -.98, side = .2, cols = 30, rows = 44;
  const { ctx: qc, tex: qtex } = canvasTex(256, 512), qcols = M.quilt.map(m => '#' + m.color.getHexString());
  const Wt = 256, Ht = 512, sideFrac = side / (qw + 2 * side);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { qc.fillStyle = qcols[(i * 3 + j * 5 + name.length) % qcols.length]; qc.fillRect(Wt * (sideFrac + (1 - 2 * sideFrac) * i / 4), Ht * .14 + Ht * j / 7 * .86, Wt * (1 - 2 * sideFrac) / 4 + 1, Ht / 7 * .86 + 1); }
  qc.fillStyle = qcols[name.length % qcols.length]; qc.fillRect(0, Ht * .14, Wt * sideFrac, Ht * .86); qc.fillRect(Wt * (1 - sideFrac), Ht * .14, Wt * sideFrac, Ht * .86);
  qc.strokeStyle = 'rgba(255,255,255,.55)'; qc.setLineDash([4, 4]); qc.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { const x = Wt * (sideFrac + (1 - 2 * sideFrac) * i / 4); qc.beginPath(); qc.moveTo(x, Ht * .14); qc.lineTo(x, Ht); qc.stroke(); }
  for (let j = 0; j <= 7; j++) { const y = Ht * .14 + Ht * j / 7 * .86; qc.beginPath(); qc.moveTo(0, y); qc.lineTo(Wt, y); qc.stroke(); }
  qc.setLineDash([]); qc.fillStyle = '#F6F3EC'; qc.fillRect(0, 0, Wt, Ht * .14); qc.fillStyle = 'rgba(150,170,200,.4)'; qc.fillRect(0, Ht * .14 - 9, Wt, 3); qtex.needsUpdate = true;
  const geo = new THREE.PlaneGeometry(qw + 2 * side, ql, cols, rows); geo.translate(0, yFoot + ql / 2, 0);
  const pa = geo.attributes.position.array, n = pa.length / 3, x0 = new Float32Array(n), y0 = new Float32Array(n), base = .575;
  for (let i = 0; i < n; i++) { x0[i] = pa[i * 3]; y0[i] = pa[i * 3 + 1]; const over = Math.abs(x0[i]) - qw / 2; pa[i * 3 + 2] = over > 0 ? Math.max(.33, base - over * 3.2) : base; }
  // the flat UVs above put the turned-down sheet at the head end (v near 1 = +y)
  geo.computeVertexNormals();
  const pivot = new THREE.Group(); pivot.position.set(...loc); pivot.rotation.z = rotZ * DEG; COLL.bedroom.add(pivot);
  const qg = new THREE.Group(); qg.position.set(0, .99, 0); pivot.add(qg);
  const qm = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: qtex, roughness: .95, side: THREE.DoubleSide })); qm.position.set(0, -.99, 0); qm.castShadow = qm.receiveShadow = true; qg.add(qm);
  (REF.quilts = REF.quilts || {})[name] = { g: qg, k: 1, target: 1, lift: 0, liftT: 0, slide: 0, slideT: 0, footY: -.975, geo, x0, y0, n, base, halfW: qw / 2, pivot, pivotY: .99, loc, cols, rows };
}

function buildBathroom() {
  const tcx = 6.03, tcy = 6.0, rim = .62;
  // the tub itself is a model, loaded in bath.js (buildTub)
  REF.tubWater = new Part('Tub_Water').cyl([0, 0, 0], 1, .004, M.Water, { segs: 40, scale: [.72, .3, 1] }).build('bath', { loc: [tcx, tcy, .3], shadow: false });
  REF.tubWater.visible = false; REF.tubLevel = 0;
  REF.tapStream = new Part('Tap_Stream').cyl([0, 0, 0], .007, .34, M.Water, { segs: 8 }).build('bath', { loc: [tcx, tcy - .165, .6], shadow: false }); REF.tapStream.visible = false;
  const sr = new Part('Shower_Rod_Curtain'), rzz = 2.0;
  sr.path(ellipsePts(tcx, tcy, rzz, .86, .44, 32), .01, M.Chrome, { closed: true });
  for (const dx of [-.5, .5]) sr.rod([tcx + dx, tcy + .4, rzz], [tcx + dx, D - EXT_T / 2, rzz], .008, M.Chrome);
  for (let i = 0; i < 14; i++) {
    const a0 = Math.PI * .62 + i * .09, a1 = a0 + .09, p0 = [tcx + .86 * Math.cos(a0), tcy + .44 * Math.sin(a0)], p1 = [tcx + .86 * Math.cos(a1), tcy + .44 * Math.sin(a1)];
    const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) / DEG + (i % 2 ? 18 : -18), len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * 1.15;
    sr.box([(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, rzz - .62], [len, .01, 1.22], M.Curtain, [0, 0, ang]);
  }
  sr.build('bath');
  const face = 4.5 + INT_T / 2 + .025, skx = face + .25, sky = 5.0;
  new Part('Pedestal', .01).cyl([skx, sky, .36], .13, .72, M.CeramicWhite, { segs: 24, r2: .08 }).build('bath');
  new Part('Basin').sphere([skx, sky, .86], 1, M.CeramicWhite2S, { scale: [.24, .28, .16], segs: 32, rings: 10, lower: true }).build('bath');
  const sf = new Part('Sink_Faucet');
  sf.path(ellipsePts(skx, sky, .86, .235, .275, 28), .016, M.CeramicWhite, { closed: true });
  sf.box([face + .05, sky, .88], [.1, .4, .04], M.CeramicWhite);
  sf.path([[face + .05, sky, .9], [face + .05, sky, 1.0], [face + .15, sky, 1.0], [face + .15, sky, .97]], .01, M.Chrome);
  sf.cyl([face + .05, sky + .15, .95], .025, .07, M.Glass, { segs: 14 });
  // the tap handle: a little chrome cross on a stem, beside the spout, for a hand to turn
  sf.cyl([face + .05, sky - .12, .915], .012, .035, M.Chrome, { segs: 10 }); sf.box([face + .05, sky - .12, .935], [.05, .012, .012], M.Chrome); sf.box([face + .05, sky - .12, .935], [.012, .05, .012], M.Chrome);
  sf.sphere([face + .05, sky - .12, .942], .011, M.Chrome, { segs: 10, rings: 6 });
  sf.build('bath');
  REF.sinkTap = V(face + .05, sky - .12, .94); REF.sinkSpout = V(face + .15, sky, .95); REF.sinkBrushAt = V(face + .05, sky + .15, .97);
  const tb = new Part('Toothbrush', .003).box([0, 0, .085], [.014, .01, .17], M.ToothHandle).box([0, -.009, .158], [.012, .01, .03], M.Bristle).box([0, -.0095, .148], [.0125, .011, .008], M.BristleBlue);
  regItem('toothbrush', tb.build('props', { loc: [face + .05, sky + .15, .93] }), "Wendell's toothbrush");
  const tg = new Part('Toothbrush_Gus', .003).box([0, 0, .085], [.014, .01, .17], M.CapBlueW).box([0, -.009, .158], [.012, .01, .03], M.Bristle).box([0, -.0095, .148], [.0125, .011, .008], M.Jam);
  regItem('toothbrush_gus', tg.build('props', { loc: [face + .065, sky + .135, .93] }), "Gus's toothbrush");
  // a dab of toothpaste for each brush (shown on the bristles once it's squeezed on)
  for (const k of ['toothbrush', 'toothbrush_gus']) { const g = ITEMS[k].obj, d = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), mat('Toothpaste', '#F3F7FB', .45));
    d.scale.set(.0065, .006, .016); d.position.set(0, -.0165, .158); d.visible = false; d.name = 'paste'; g.add(d); ITEMS[k].paste = d; }
  // the toothpaste tube, standing on its cap at the end of the ledge, and its red screw cap (which comes off)
  const tp = new Part('Toothpaste', .002);
  tp.cyl([0, 0, .062], .017, .1, mat('PasteTube', '#F2F2EE', .5), { segs: 16, scale: [1, .72, 1] });
  tp.cyl([0, 0, .075], .0173, .04, mat('PasteBand', '#2E7FD1', .45), { segs: 16, scale: [1, .72, 1] });
  tp.box([0, 0, .116], [.036, .009, .012], mat('PasteTube', '#F2F2EE', .5)); tp.cyl([0, 0, .009], .006, .008, mat('PasteTube', '#F2F2EE', .5), { segs: 10 });
  const tube = tp.build('props', { loc: [face + .05, sky + .205, .9] });
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.0105, .0105, .014, 14), mat('PasteCap', '#D8343A', .5)); cap.rotation.x = Math.PI / 2; cap.position.set(0, 0, .006); cap.castShadow = true; tube.add(cap);
  regItem('toothpaste', tube, 'the toothpaste'); ITEMS.toothpaste.cap = cap;
  REF.pasteCapSpot = V(face + .035, sky + .085, .905);      // where the cap sits on the ledge while it's off
  buildCalendar();
  const mr = new Part('Bath_Mirror'), wf = 4.5 + INT_T / 2;
  mr.ellipseOnWall('y', [wf + .01, sky, 1.6], .26, .34, .02, M.Gold, 40); mr.ellipseOnWall('y', [wf + .022, sky, 1.6], .22, .3, .006, M.Mirror, 40); mr.build('bath');
  // toilet faces -x against the closet partition
  const to = new Part('Toilet', .02);
  to.box([0, .28, .6], [.45, .2, .38], M.CeramicWhite); to.box([0, .28, .8], [.48, .22, .03], M.CeramicWhite);
  to.sphere([0, -.05, .3], 1, M.CeramicWhite, { scale: [.19, .26, .15] }); to.cyl([0, .05, .15], .12, .3, M.CeramicWhite, { segs: 20, scale: [1, 1.4, 1] });
  to.cyl([0, -.05, .43], 1, .03, M.CeramicWhite, { segs: 28, scale: [.2, .27, 1] });
  to.build('bath', { loc: [6.6, 4.55, 0], rotZ: -90 });
  const yt = 3.8 + INT_T / 2 + .025, tw = new Part('Towel_Rack');
  tw.rod([4.8, yt + .09, 1.1], [5.4, yt + .09, 1.1], .01, M.Chrome);
  for (const xx of [4.8, 5.4]) tw.rod([xx, yt, 1.1], [xx, yt + .09, 1.1], .008, M.Chrome);
  tw.box([5.1, yt + .07, .86], [.4, .012, .48], M.TowelTeal); tw.box([5.1, yt + .11, .9], [.4, .012, .4], M.TowelTeal);
  tw.cyl([5.1, yt + .09, 1.1], .025, .4, M.TowelTeal, { segs: 12, rot: [0, 90, 0] });
  tw.build('bath');
  const bp = new Part('Bath_Props'), sillY = D - EXT_T / 2 - .06;
  bp.box([6.03, 5.35, .006], [.8, .45, .012], M.BathTrim);
  bp.cyl([4.9, 6.2, .25], .18, .5, M.Wicker, { segs: 20, r2: .2 }); bp.cyl([4.9, 6.2, .51], .21, .03, M.Wicker, { segs: 20 });
  bp.cyl([5.82, sillY, 1.66], .05, .1, M.Terracotta, { segs: 16, r2: .06 });
  for (let i = 0; i < 5; i++) { const a = i * 1.25; bp.sphere([5.82 + .035 * Math.cos(a), sillY + .03 * Math.sin(a), 1.75 + .02 * (i % 2)], .04, M.Plant, { scale: [1, 1, .8] }); }
  bp.build('props');
}

// ============================================================================
// THE THIMBLEWHISTLES — seed-folk in the planter
// ============================================================================
const FAMILY = [
  { key: 'Fennel', cap: '#7A4E2A', cloak: '#6B8E3A', h: .09, y: 3.18, pitch: 1.55, rate: 1.1 },
  { key: 'Clover', cap: '#4C8A3A', cloak: '#3E8A3E', h: .085, y: 3.38, pitch: 1.75, rate: 1.1 },
  { key: 'Sprig', cap: '#C0392B', cloak: '#D96C3B', h: .07, y: 3.79, pitch: 1.9, rate: 1.2 },
  { key: 'Hazel', cap: '#E8C547', cloak: '#F2B8C6', h: .06, y: 3.89, pitch: 2.0, rate: 1.15 },
  { key: 'Nub', cap: '#F6F2EA', cloak: '#C9B58A', h: .045, y: 3.99, pitch: 2.0, rate: 1.3 }
];
// ---- real-looking paper cocktail umbrellas: a pleated 12-sided canopy printed with tropical flowers,
// white ribs and struts underneath, rib tips poking out round the edge, a little cap on top, a toothpick handle ----
const UMBRELLA_STYLES = [
  { base: '#F26A3D', flower: '#33B8E8', leaf: '#3E8F55', vine: '#8A3A6A' },     // orange with blue hibiscus
  { base: '#1FB5A8', flower: '#FF6FAE', leaf: '#2D7A4A', vine: '#0E5E66' },     // turquoise with pink
  { base: '#FF4F9A', flower: '#FFD23F', leaf: '#3E8F55', vine: '#A3245E' },     // hot pink with yellow
  { base: '#FFD23F', flower: '#E8343B', leaf: '#3E8F55', vine: '#C27A1A' },     // yellow with red
  { base: '#7B4FD6', flower: '#FFFFFF', leaf: '#5FC46A', vine: '#C8A6FF' }      // purple with white
];
const _umbTex = {};
function umbrellaPrint(S, seed) {
  const key = S.base + seed; if (_umbTex[key]) return _umbTex[key];
  const N = 256, { ctx: c, tex } = canvasTex(N, N), R = mulberry32(seed), cx = N / 2;
  c.fillStyle = S.base; c.fillRect(0, 0, N, N);
  // the pleats: every other panel catches the light a little differently
  for (let k = 0; k < 12; k++) { const a0 = k / 12 * Math.PI * 2, a1 = (k + 1) / 12 * Math.PI * 2; c.fillStyle = k % 2 ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.07)'; c.beginPath(); c.moveTo(cx, cx); c.arc(cx, cx, N / 2, a0, a1); c.closePath(); c.fill(); }
  // a ring of vines and fern leaves, then flowers on top
  c.strokeStyle = S.vine; c.lineWidth = 3; c.beginPath();
  for (let a = 0; a <= Math.PI * 2 + .01; a += .05) { const r = N * .36 + Math.sin(a * 9) * N * .03, x = cx + Math.cos(a) * r, y = cx + Math.sin(a) * r; a ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2 + R() * .05, r = N * (.33 + R() * .09), x = cx + Math.cos(a) * r, y = cx + Math.sin(a) * r;
    c.save(); c.translate(x, y); c.rotate(a + (R() - .5) * 1.4); c.fillStyle = S.leaf; for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(j * 4 - 6, (j % 2 ? 3 : -3), 4, 1.8, j % 2 ? .6 : -.6, 0, 7); c.fill(); } c.restore(); }
  const nf = 7; for (let i = 0; i < nf; i++) { const a = i / nf * Math.PI * 2 + R() * .3, r = N * .37, x = cx + Math.cos(a) * r, y = cx + Math.sin(a) * r, s = N * (.065 + R() * .015);
    c.save(); c.translate(x, y); c.rotate(R() * 6);
    for (let k = 0; k < 5; k++) { c.rotate(Math.PI * 2 / 5); c.fillStyle = S.flower; c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.beginPath(); c.ellipse(s * .55, 0, s * .58, s * .36, 0, 0, 7); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(s * .2, 0); c.lineTo(s * .9, 0); c.stroke(); }
    c.fillStyle = '#E8F27A'; c.beginPath(); c.arc(0, 0, s * .16, 0, 7); c.fill(); c.strokeStyle = '#E8F27A'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * .5, -s * .25); c.stroke(); c.restore(); }
  // a crisp edge
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cx, N / 2 - 2, 0, 7); c.stroke();
  tex.needsUpdate = true; return (_umbTex[key] = tex);
}
function toothpick(len, r) {
  const g = new THREE.CylinderGeometry(r, r * .15, len, 6); g.rotateX(Math.PI / 2); g.translate(0, 0, len / 2);
  return new THREE.Mesh(g, mat('Toothpick', '#E2C48C', .75));
}
function cocktailUmbrella(R, S, seed) {
  const g = new THREE.Group(), canopy = new THREE.Group(); g.add(canopy);
  const n = 12, hc = R * .42, pos = [], uv = [];
  // a faceted (pleated) shallow cone: one flat triangle per panel
  for (let k = 0; k < n; k++) {
    const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2, p0 = [Math.cos(a0) * R, Math.sin(a0) * R, 0], p1 = [Math.cos(a1) * R, Math.sin(a1) * R, 0];
    pos.push(0, 0, hc, ...p0, ...p1); uv.push(.5, .5, .5 + p0[0] / R / 2, .5 + p0[1] / R / 2, .5 + p1[0] / R / 2, .5 + p1[1] / R / 2);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  canopy.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: umbrellaPrint(S, seed), roughness: .85, side: THREE.FrontSide })));
  { const under = new THREE.MeshStandardMaterial({ color: '#EEEAE0', roughness: .9, side: THREE.BackSide }); canopy.add(new THREE.Mesh(geo, under)); }
  // ribs (poking out a little past the paper), struts down to the runner on the stick, the top cap
  const white = mat('UmbRib', '#F4F2EC', .6), parts = [];
  for (let k = 0; k < n; k++) {
    const a = k / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), L = Math.hypot(R * 1.08, hc);
    const rib = new THREE.BoxGeometry(R * .05, R * .028, L); rib.translate(0, 0, L / 2); rib.rotateX(Math.atan2(-R * 1.08, -hc)); rib.rotateZ(a - Math.PI / 2); rib.translate(0, 0, hc - .0002); parts.push(rib);
    const mx = ca * R * .55, my = sa * R * .55, mz = hc * .45 - R * .01, rz = -hc * .55, Ls = Math.hypot(R * .55, mz - rz);
    const st = new THREE.BoxGeometry(R * .025, R * .02, Ls); st.translate(0, 0, Ls / 2); st.rotateX(Math.atan2(-R * .55, mz - rz)); st.rotateZ(a - Math.PI / 2); st.translate(0, 0, rz); parts.push(st);
  }
  const runner = new THREE.CylinderGeometry(R * .07, R * .07, R * .12, 8); runner.rotateX(Math.PI / 2); runner.translate(0, 0, -hc * .55); parts.push(runner);
  const cap = new THREE.CylinderGeometry(R * .06, R * .075, R * .09, 8); cap.rotateX(Math.PI / 2); cap.translate(0, 0, hc + R * .03); parts.push(cap);
  canopy.add(new THREE.Mesh(mergeGeometries(parts, false), white));
  return { g, canopy };
}

// ---- the Thimblewhistles' house: an upturned plastic yogurt cup Gus gave them, with a door flap he cut ----
function buildYogurtHouse(x, y, zs) {
  const W = 512, H = 128, { ctx: c, tex } = canvasTex(W, H);
  c.fillStyle = '#FBF8F2'; c.fillRect(0, 0, W, H);
  // the old label (upside down now, since the cup is upturned): a pink band with little strawberries
  c.save(); c.translate(W, H); c.rotate(Math.PI);
  c.fillStyle = '#F39AB4'; c.fillRect(0, 34, W, 44); c.fillStyle = '#E2577F'; c.fillRect(0, 34, W, 4); c.fillRect(0, 74, W, 4);
  for (let i = 0; i < 8; i++) { const sx = 30 + i * 64; c.fillStyle = '#D8323F'; c.beginPath(); c.moveTo(sx - 9, 50); c.quadraticCurveTo(sx, 74, sx + 9, 50); c.quadraticCurveTo(sx, 42, sx - 9, 50); c.fill(); c.fillStyle = '#3E9A3A'; c.fillRect(sx - 6, 45, 12, 4); c.fillStyle = '#FFE48A'; for (const [a, b] of [[-3, 54], [3, 56], [0, 61]]) c.fillRect(sx + a, b, 2, 2); }
  c.fillStyle = '#fff'; c.font = 'bold 15px system-ui'; c.textAlign = 'center'; c.fillText('Sunny Spoon · STRAWBERRY', W * .25, 62); c.restore();
  // the door hole, cut with scissors (a bit wobbly), and a round window
  const dx = W * .75;
  c.fillStyle = '#2A1D14'; c.beginPath(); c.moveTo(dx - 22, H); c.lineTo(dx - 21, H - 70); c.quadraticCurveTo(dx - 20, H - 102, dx + 1, H - 103); c.quadraticCurveTo(dx + 22, H - 101, dx + 21, H - 70); c.lineTo(dx + 23, H); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = '#2A1D14'; c.beginPath(); c.arc(dx + 62, H - 70, 11, 0, 7); c.fill(); c.strokeStyle = '#E9B44C'; c.lineWidth = 2; c.beginPath(); c.moveTo(dx + 62, H - 81); c.lineTo(dx + 62, H - 59); c.moveTo(dx + 51, H - 70); c.lineTo(dx + 73, H - 70); c.stroke();
  tex.needsUpdate = true;
  const rB = .056, rT = .043, hh = .1, cupM = new THREE.MeshStandardMaterial({ map: tex, roughness: .35, metalness: 0 });
  const cg = new THREE.CylinderGeometry(rT, rB, hh, 40, 1, false); cg.rotateX(Math.PI / 2);
  // the flat top (the cup's old bottom) is plain white plastic: point its texture at the label's plain white top edge, not a slice of the artwork
  { const uv = cg.attributes.uv, idx = cg.index; for (const gr of cg.groups) if (gr.materialIndex > 0) for (let i = gr.start; i < gr.start + gr.count; i++) uv.setXY(idx.getX(i), .02, .97); uv.needsUpdate = true; }
  const cup = new THREE.Mesh(cg, cupM); cup.position.set(x, y, zs + hh / 2 - .002); cup.castShadow = cup.receiveShadow = true; COLL.ext.add(cup);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(rB + .002, .003, 6, 40), mat('YogurtLip', '#F3EFE6', .35)); lip.position.set(x, y, zs + .002); COLL.ext.add(lip);
  // the flap Gus cut, hinged on one side and left a little open
  const dw = .036, dh = .066, r = rB - (rB - rT) * (dh * .5 / hh), fg = new THREE.BufferGeometry();
  fg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, -dw, 0, 0, -dw, dh, 0, 0, dh], 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); fg.setIndex([0, 1, 2, 0, 2, 3]); fg.computeVertexNormals();
  const flap = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color: '#F7F3EA', roughness: .35, side: THREE.DoubleSide }));
  const hinge = new THREE.Group(); hinge.position.set(x - r - .001, y + dw / 2, zs); hinge.rotation.z = -.85; hinge.add(flap); COLL.ext.add(hinge);
  // a flat pebble doorstep
  const step = new THREE.Mesh(new THREE.CylinderGeometry(.02, .022, .006, 10), M.Pebble); step.rotation.x = Math.PI / 2; step.scale.set(1, .7, 1); step.position.set(x - rB - .012, y, zs + .002); COLL.ext.add(step);
  REF.yogurtHouse = { cup, hinge };
}
// ---- their sign: two popsicle sticks glued side by side on a popsicle-stick post, crudely painted ----
function buildFamilySign(x, y, zs) {
  const W = 512, H = 96, { ctx: c, tex } = canvasTex(W, H), R = mulberry32(77);
  c.fillStyle = '#E8CFA0'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(150,110,60,.35)'; c.lineWidth = 1; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, R() * H); c.bezierCurveTo(W * .3, R() * H, W * .6, R() * H, W, R() * H); c.stroke(); }
  c.fillStyle = 'rgba(120,80,40,.5)'; c.fillRect(0, H / 2 - 1, W, 2);                          // the seam between the two sticks
  // splashes and drips
  for (let i = 0; i < 26; i++) { c.fillStyle = ['#E8343B', '#1FB5A8', '#FFD23F', '#7B4FD6', '#FF8C1A', '#3E8F55'][i % 6]; c.globalAlpha = .7; c.beginPath(); c.arc(R() * W, R() * H, 2 + R() * 7, 0, 7); c.fill(); }
  c.globalAlpha = 1;
  // the words, painted with a big brush by tiny hands: wobbly, uneven letters in mixed colours
  const words = [['The', 20, 34, 30], ['Thimble-whistles', 18, 80, 40]];
  for (const [txt, x0, y0, sz] of words) { let cx = x0;
    for (const ch of txt) { c.save(); c.translate(cx, y0 + (R() - .5) * 6); c.rotate((R() - .5) * .3); c.font = `900 ${sz + (R() - .5) * 8}px "Comic Sans MS", "Chalkboard SE", system-ui`; c.fillStyle = ['#C8262E', '#1B6FB8', '#2E8B3E', '#E86A10', '#7B2FBF'][Math.floor(R() * 5)];
      c.lineWidth = 1.5; c.lineJoin = 'round'; c.strokeStyle = c.fillStyle; c.strokeText(ch, 0, 0); c.fillText(ch, 0, 0); if (R() < .25) c.fillRect(2, 2, 3, 6 + R() * 12); const w = c.measureText(ch).width; c.restore(); cx += w * .94; } }
  tex.needsUpdate = true;
  const wood = mat('PopsicleWood', '#E3C996', .8), bw = .13, bh = .024;
  const board = new THREE.Mesh(new THREE.BoxGeometry(.003, bh, bw), [wood, new THREE.MeshStandardMaterial({ map: tex, roughness: .8 }), wood, wood, wood, wood]);
  board.position.set(x, y, zs + .085); board.rotation.x = Math.PI / 2 + .05; COLL.ext.add(board);
  const post = new THREE.Mesh(new THREE.BoxGeometry(.002, .01, .11), wood); post.position.set(x + .003, y, zs + .045); COLL.ext.add(post);
  for (const s of [-1, 1]) { const end = new THREE.Mesh(new THREE.CylinderGeometry(bh / 4, bh / 4, .003, 10, 1, false, 0, Math.PI), wood); end.rotation.set(0, 0, s > 0 ? 0 : Math.PI); end.position.set(x, y + s * bw / 2, zs + .085 + bh / 4); COLL.ext.add(end); const end2 = end.clone(); end2.position.z -= bh / 2; COLL.ext.add(end2); }
}
// ---- Sally, the family's pet worm, and her drinking bowl ----
function buildSally(hx, hy, bx, by, zs) {
  // her hole: a little dark opening with a crumbly ring of dirt
  const hole = new THREE.Mesh(new THREE.CircleGeometry(.009, 14), mat('WormHole', '#1A120C', .95)); hole.position.set(hx, hy, zs + .0008); COLL.ext.add(hole);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.011, .003, 6, 14), M.Soil); ring.position.set(hx, hy, zs + .001); ring.scale.z = .45; COLL.ext.add(ring);
  // her bowl, with SALLY printed round the side
  const W = 256, H = 48, { ctx: c, tex } = canvasTex(W, H); c.fillStyle = '#D63A3A'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = '900 26px system-ui'; c.textAlign = 'center'; c.fillText('SALLY', W * .75, 34); c.fillText('SALLY', W * .25, 34);
  c.fillStyle = '#fff'; c.beginPath(); c.arc(W * .75 - 52, 24, 4, 0, 7); c.arc(W * .75 + 52, 24, 4, 0, 7); c.fill(); tex.needsUpdate = true;
  const bg = new THREE.CylinderGeometry(.014, .019, .011, 24, 1, true); bg.rotateX(Math.PI / 2);
  const bowl = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ map: tex, roughness: .3, side: THREE.DoubleSide })); bowl.position.set(bx, by, zs + .0055); COLL.ext.add(bowl);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(.0135, 20), mat('WormWater', '#7FC4E8', .1)); inner.position.set(bx, by, zs + .008); COLL.ext.add(inner);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.014, .0012, 5, 24), mat('BowlRim', '#B82E2E', .3)); rim.position.set(bx, by, zs + .011); COLL.ext.add(rim);
  // Sally herself: a chain of soft pink segments, two tiny eyes on her head
  const pink = mat('WormPink', '#E8909A', .55), band = mat('WormBand', '#D9737F', .55), sg = new THREE.SphereGeometry(1, 10, 8), segs = [];
  for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(sg, i === 15 || i === 16 ? band : pink); m.visible = false; COLL.ext.add(m); segs.push(m); }
  const eyes = [0, 1].map(() => { const e = new THREE.Mesh(sg, M.Pupil); e.scale.setScalar(.0012); e.visible = false; COLL.ext.add(e); return e; });
  REF.sally = { segs, eyes, hole: [hx, hy, zs], bowl: [bx, by, zs + .011], k: 0, phase: 'idle', t: 0, next: 12 + Math.random() * 20, bowlMeshes: [bowl, inner, rim], zs };
}
// ---- pipe-cleaner arms: two fuzzy chenille segments that bend at the elbow; the very tip is the hand ----
const PIPE_COLS = ['#FF5FA2', '#3FC5F0', '#9BE34A', '#FF9A2E', '#B37CFF', '#FFE14D', '#FF4A4A', '#2ED3B7'];
const _pipeTex = {};
function pipeTex() {
  if (_pipeTex.t) return _pipeTex.t;
  const { ctx: c, tex } = canvasTex(64, 128); const R = mulberry32(9);
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, 64, 128);
  for (let i = 0; i < 900; i++) { const x = R() * 64, y = R() * 128, l = 2 + R() * 4, v = 200 + R() * 55 | 0; c.strokeStyle = `rgb(${v},${v},${v})`; c.lineWidth = .8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R() - .5) * l, y + (R() - .5) * l); c.stroke(); }
  for (let y = 0; y < 128; y += 16) { c.fillStyle = 'rgba(0,0,0,.07)'; c.fillRect(0, y, 64, 3); }        // the faint twist of the wire core
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.needsUpdate = true; return (_pipeTex.t = tex);
}
function famArms(f) {
  const h = f.h, i = FAMILY.indexOf(f), r = h * .04, L1 = h * .21, L2 = h * .21;
  f.arms = {};
  for (const s of [1, -1]) {
    const col = PIPE_COLS[(i * 3 + (s > 0 ? 0 : 1)) % PIPE_COLS.length];
    const m = new THREE.MeshPhysicalMaterial({ color: col, map: pipeTex(), roughness: .95, sheen: 1, sheenRoughness: .5, sheenColor: new THREE.Color(col).lerp(new THREE.Color('#ffffff'), .5) });
    const seg = L => { const g = new THREE.CylinderGeometry(r, r, L, 8, 6, true); g.rotateX(Math.PI / 2); g.translate(0, 0, -L / 2);
      const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setY(k, uv.getY(k) * L / (r * 6)); return new THREE.Mesh(g, m); };
    const ball = () => new THREE.Mesh(new THREE.SphereGeometry(r * 1.02, 8, 6), m);
    const sh = new THREE.Group(); sh.position.set(-h * .01, s * h * .135, h * .5); f.g.add(sh);
    const up = seg(L1); sh.add(up); sh.add(ball());
    const el = new THREE.Group(); el.position.z = -L1; sh.add(el); el.add(ball());
    const fo = seg(L2); el.add(fo);
    const tip = new THREE.Group(); tip.position.z = -L2; el.add(tip); const hand = ball(); hand.scale.setScalar(1.15); tip.add(hand);
    for (const o of [up, fo, hand]) o.castShadow = true;
    f.arms[s] = { sh, el, tip, raise: 0, out: .28, bend: .45 };
  }
}
function buildFamily() {
  const zs = PLANTER.zt - .03, xc = PLANTER.xIn - PLANTER.dep / 2;
  for (const f of FAMILY) {
    const p = new Part('Seedfolk_' + f.key), h = f.h, capM = mat('Cap' + f.key, f.cap, .6), cloakM = mat('Cloak' + f.key, f.cloak, .8);
    p.cyl([0, 0, h * .3], h * .28, h * .6, cloakM, { segs: 12, r2: h * .12 });
    p.sphere([0, 0, h * .72], h * .2, M.SF_skin, { segs: 12, rings: 8 });
    p.sphere([0, 0, h * .8], h * .24, capM, { upper: true, segs: 12, rings: 6 });
    p.rod([0, 0, h * .8 + h * .22], [0, 0, h * .8 + h * .3], h * .03, M.Walnut, 6);
    for (const s of [-1, 1]) p.sphere([-h * .18, s * h * .07, h * .74], h * .035, M.Pupil, { segs: 6, rings: 4 });
    if (f.key === 'Fennel') {      // Papa Thimblewhistle's bushy grey beard: a full, shaggy beard from cheek to cheek that hangs down over his front, and a droopy moustache
      const shades = ['#B9B7B1', '#A9A7A1', '#C8C6C0', '#9E9C96'].map((c, k) => mat('FennelBeard' + k, c, .97)), R = mulberry32(5);
      const front = z => { const dz = z - h * .72, face = dz * dz < (h * .2) ** 2 ? Math.sqrt((h * .2) ** 2 - dz * dz) : 0, body = z < h * .6 ? h * (.28 - .16 * z / (h * .6)) : 0; return Math.max(face, body); };
      for (let row = 0; row < 6; row++) {
        const z = h * (.625 - row * .04), w = h * (.135 - row * .016), n = Math.max(2, 6 - Math.floor(row / 2));
        for (let k = 0; k < n; k++) {
          const yy = (n === 1 ? 0 : -w + 2 * w * k / (n - 1)) + (R() - .5) * h * .02, x = -front(z) * Math.cos(Math.min(1.1, Math.abs(yy) / (h * .2))) - h * (.015 + R() * .015);
          const r = h * (.036 + R() * .014 - row * .002), g = new THREE.SphereGeometry(1, 9, 7);
          p._add(g, shades[(row + k) % shades.length], mtx([x, yy, z + (R() - .5) * h * .015], [R() * 40, R() * 40, R() * 40], [r * 1.05, r * 1.2, r * 1.35]));
        }
      }
      // bushy eyebrows: three shaggy tufts over each eye, just under the cap
      const brow = mat('FennelBrow', '#D8D6D0', .97);
      for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const yy = sd * h * (.035 + k * .03), r = h * (.027 + R() * .006);
        p._add(new THREE.SphereGeometry(1, 8, 6), brow, mtx([-h * .2 + k * h * .016, yy, h * (.776 + k * .004) + (R() - .5) * h * .005], [sd * (15 + k * 10), R() * 30, 0], [r * .9, r * 1.3, r * .85])); }
      // sideburns: tufts running down each side of his face, from under the cap to the top of the beard
      for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { const z = h * (.77 - k * .045), ang = 1.15 - k * .14, rr = h * .2 + h * .006;
        const dz = z - h * .72, ring = Math.sqrt(Math.max(0, rr * rr - dz * dz)), r = h * (.03 + R() * .008);
        p._add(new THREE.SphereGeometry(1, 8, 6), shades[k % 4], mtx([-ring * Math.cos(ang), sd * ring * Math.sin(ang), z], [R() * 30, R() * 30, 0], [r * .8, r, r * 1.3])); }
      // the moustache: two soft drooping tufts under the eyes
      for (const sd of [-1, 1]) p._add(new THREE.SphereGeometry(1, 10, 7), shades[2], mtx([-h * .2, sd * h * .045, h * .65], [sd * 25, 0, 0], [h * .022, h * .05, h * .022]));
    }
    f.g = p.build('ext', { loc: [xc + .04, f.y, zs] });      // eyes on the -x side: they face the garden, three-quarters to the window
    famArms(f);
    f.g.rotation.z = (Math.random() - .5) * .6;
    f.base = f.g.position.clone(); f.hop = 0; f.hide = 0;
    // a paper cocktail umbrella, folded away until it rains (or Big Gus waters the flowers)
    const U = UMBRELLA_STYLES[FAMILY.indexOf(f) % UMBRELLA_STYLES.length], R = h * .66;
    const u = new THREE.Group(); u.position.set(-h * .04, h * .3, 0); u.rotation.x = .22; f.g.add(u);
    const parts = cocktailUmbrella(R, U, FAMILY.indexOf(f) * 7 + 3); parts.g.position.z = h * 1.3; u.add(parts.g);
    const stick = toothpick(h * 1.12, R * .035); stick.position.z = h * .26; u.add(stick);
    const cg = parts.canopy;
    u.visible = false; f.umb = { u, cg, k: 0, spin: Math.random() * 6 };
  }
  const home = new Part('Planter_Bits');
  home.rod([xc + .01, 3.7, zs], [xc - .01, 3.72, zs + .2], .002, M.Walnut, 4); home.rod([xc + .03, 3.7, zs], [xc + .01, 3.72, zs + .2], .002, M.Walnut, 4);
  for (let i = 1; i < 6; i++) home.rod([xc + .01 - i * .004 + .0, 3.7 + i * .004, zs + i * .033], [xc + .03 - i * .004, 3.7 + i * .004, zs + i * .033], .0015, M.Walnut, 4);
  home.build('ext');
  // the family's thimble (their namesake, and their water cup): a real dimpled thimble model, in pewter
  { const pewter = new THREE.MeshStandardMaterial({ color: '#8d9093', metalness: .7, roughness: .46 }), at = [xc + .06, 3.3, zs];
    new GLTFLoader().load('models/thimble.glb', gl => { const t = gl.scene; t.traverse(o => { if (o.isMesh) { o.geometry.computeVertexNormals(); o.material = pewter; o.castShadow = true; } }); t.position.set(...at); COLL.ext.add(t); REF.thimble = t; },
      undefined, () => { const t = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .025, 16).rotateX(Math.PI / 2), pewter); t.position.set(at[0], at[1], at[2] + .0125); COLL.ext.add(t); REF.thimble = t; }); }
  // the house, its sign and Sally's hole sit in the middle of the box, right where the camera looks in
  buildYogurtHouse(xc - .02, 3.5, zs);
  buildFamilySign(xc - .075, 3.61, zs);
  buildSally(xc - .075, 3.37, xc - .115, 3.37, zs);      // her bowl right beside her hole, on the camera's side (SALLY facing us); clear of the front door
}

// ============================================================================
// THE BEDROOM CALENDAR — an Ottawa scene for each month (original painted
// illustrations), and the real month's grid with today circled
// ============================================================================
const CAL_MONTHS = [['JANUARY', 'janvier'], ['FEBRUARY', 'février'], ['MARCH', 'mars'], ['APRIL', 'avril'], ['MAY', 'mai'], ['JUNE', 'juin'], ['JULY', 'juillet'], ['AUGUST', 'août'], ['SEPTEMBER', 'septembre'], ['OCTOBER', 'octobre'], ['NOVEMBER', 'novembre'], ['DECEMBER', 'décembre']];
const CAL_CAPTIONS = ['Skating on the Rideau Canal', 'Ice sculptures at Winterlude', 'Sugar shack season', 'The river ice breaks up', 'Tulips by Dow’s Lake', 'Saturday at the ByWard Market', 'Canada Day fireworks', 'Boats in the Rideau Canal locks', 'Chinatown Royal Gateway at dusk', 'Autumn colours in Gatineau Park', 'Evening at the Dominion Observatory', 'Holiday lights on the Hill'];
function ottawaYMD() {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
  const g = t => +p.find(x => x.type === t).value; return { y: g('year'), m: g('month') - 1, d: g('day') };
}
function nthWeekday(y, m, wd, n) { const first = new Date(y, m, 1).getDay(); return 1 + ((wd - first + 7) % 7) + (n - 1) * 7; }
function lastWeekdayBefore(y, m, day, wd) { for (let d = day - 1; d > day - 8; d--) if (new Date(y, m, d).getDay() === wd) return d; return day - 1; }
function calHolidays(y, m) {
  const h = {};
  if (m === 0) h[1] = "New Year's Day";
  if (m === 1) { h[nthWeekday(y, 1, 1, 3)] = 'Family Day'; h[14] = "Valentine's Day"; }
  if (m === 4) h[lastWeekdayBefore(y, 4, 25, 1)] = 'Victoria Day';
  if (m === 5) h[21] = "Nat'l Indigenous Peoples Day";
  if (m === 6) h[1] = 'Canada Day';
  if (m === 7) h[nthWeekday(y, 7, 1, 1)] = 'Civic Holiday';
  if (m === 8) h[nthWeekday(y, 8, 1, 1)] = 'Labour Day';
  if (m === 9) { h[nthWeekday(y, 9, 1, 2)] = 'Thanksgiving'; h[31] = 'Halloween'; }
  if (m === 10) h[11] = 'Remembrance Day';
  if (m === 11) { h[25] = 'Christmas Day'; h[26] = 'Boxing Day'; }
  return h;
}
// ---- small painting helpers ----
function gradSky(c, w, h, top, bot) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, w, h); }
function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function tri(c, x1, y1, x2, y2, x3, y3, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill(); }
function dot(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function hills(c, w, base, amp, col, seed) { c.fillStyle = col; c.beginPath(); c.moveTo(0, base + 60); for (let x = 0; x <= w; x += 8) c.lineTo(x, base - amp * (.5 + .5 * Math.sin(x * .013 + seed) * Math.cos(x * .007 + seed * 2))); c.lineTo(w, base + 300); c.lineTo(0, base + 300); c.fill(); }
// ---- the digital alarm clock: "Universal home" electronics model (CC0, supplied by Stephen), with its own fixed amber
// segments hidden and a drawn seven-segment display on top that shows the real Ottawa time (12-hour, a dot for PM),
// the colon blinking each second, and the whole display flashing while the alarm rings ----
function buildAlarmClock() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 112; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  REF.alarmFace = { c, tex, key: '' };
  new GLTFLoader().load('models/alarm-clock.glb', gl => {
    const s = gl.scene; s.traverse(o => { if (o.isMesh) { if (/^(Light_guide|Light guide|Spindle)/.test(o.name)) o.visible = false; o.castShadow = true; } });
    const disp = new THREE.Mesh(new THREE.PlaneGeometry(.142, .064), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })); disp.position.set(0, .064, .0589); s.add(disp);
    s.rotation.x = Math.PI / 2; const w = new THREE.Group(); w.add(s); w.rotation.z = -Math.PI / 2; w.scale.setScalar(.55); REF.alarm.add(w); drawAlarmFace();
  }, undefined, e => diag('Alarm clock: ' + (e && e.message)));
}
const SEG7 = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function drawAlarmFace() {
  const F = REF.alarmFace; if (!F) return;
  const o = ottawaNow(), h12 = (o.h % 12) || 12, pm = o.h >= 12, sec = new Date().getSeconds(), ring = REF.alarmRing > 0;
  const flashOff = ring && Math.floor(performance.now() / 250) % 2, key = h12 + ':' + o.m + (sec % 2) + pm + flashOff;
  if (key === F.key) return; F.key = key;
  const g = F.c.getContext('2d'), W = F.c.width, H = F.c.height; g.clearRect(0, 0, W, H);
  const digits = [h12 >= 10 ? 1 : null, h12 % 10, Math.floor(o.m / 10), o.m % 10], xs = [22, 72, 142, 192], dw = 40, dh = 76, y0 = 18, t = 8;
  const seg = (x, y, l, vert) => { g.beginPath(); if (vert) { g.moveTo(x, y); g.lineTo(x + t / 2, y + t / 2); g.lineTo(x + t / 2, y + l - t / 2); g.lineTo(x, y + l); g.lineTo(x - t / 2, y + l - t / 2); g.lineTo(x - t / 2, y + t / 2); } else { g.moveTo(x, y); g.lineTo(x + t / 2, y - t / 2); g.lineTo(x + l - t / 2, y - t / 2); g.lineTo(x + l, y); g.lineTo(x + l - t / 2, y + t / 2); g.lineTo(x + t / 2, y + t / 2); } g.closePath(); g.fill(); };
  const drawDigit = (x, d, lit) => {
    const on = d == null ? '' : SEG7[d], P = { a: [x, y0, dw, 0], b: [x + dw, y0, dh / 2, 1], c: [x + dw, y0 + dh / 2, dh / 2, 1], d: [x, y0 + dh, dw, 0], e: [x, y0 + dh / 2, dh / 2, 1], f: [x, y0, dh / 2, 1], g: [x, y0 + dh / 2, dw, 0] };
    for (const k in P) { const lt = lit && on.includes(k); g.fillStyle = lt ? '#FFB23A' : 'rgba(255,170,60,.07)'; g.shadowColor = '#FF8A1A'; g.shadowBlur = lt ? 10 : 0; const [a, b, l, v] = P[k]; seg(a, b, l, v); }
  };
  digits.forEach((d, i) => drawDigit(xs[i], d, !flashOff));
  g.shadowBlur = 8; g.fillStyle = (sec % 2 && !flashOff) ? '#FFB23A' : 'rgba(255,170,60,.07)';
  g.beginPath(); g.arc(124, y0 + dh * .3, 5, 0, 7); g.arc(124, y0 + dh * .7, 5, 0, 7); g.fill();
  g.fillStyle = pm && !flashOff ? '#FFB23A' : 'rgba(255,170,60,.07)'; g.beginPath(); g.arc(10, y0 + dh - 4, 4, 0, 7); g.fill();     // the PM dot
  F.tex.needsUpdate = true;
}
function parliament(c, cx, base, s, col, glow) {        // a simple Gothic-revival silhouette with a central clock tower
  rect(c, cx - 150 * s, base - 50 * s, 300 * s, 50 * s, col);
  for (let i = -6; i <= 6; i++) tri(c, cx + i * 24 * s - 9 * s, base - 50 * s, cx + i * 24 * s + 9 * s, base - 50 * s, cx + i * 24 * s, base - 64 * s, col);
  rect(c, cx - 18 * s, base - 150 * s, 36 * s, 100 * s, col); tri(c, cx - 22 * s, base - 150 * s, cx + 22 * s, base - 150 * s, cx, base - 205 * s, col);
  rect(c, cx - 2 * s, base - 222 * s, 4 * s, 18 * s, col);
  if (glow) { dot(c, cx, base - 128 * s, 7 * s, glow); for (let i = -5; i <= 5; i++) if (i) rect(c, cx + i * 26 * s - 4 * s, base - 38 * s, 8 * s, 14 * s, glow); }
}
function snow(c, w, h, n, R) { for (let i = 0; i < n; i++) dot(c, R() * w, R() * h, 1 + R() * 2.2, 'rgba(255,255,255,.85)'); }
function tree(c, x, base, hgt, col) { tri(c, x - hgt * .28, base, x + hgt * .28, base, x, base - hgt, col); rect(c, x - 3, base, 6, 8, '#4a3220'); }
function round(c, x, y, r, col) { dot(c, x, y, r, col); }
const CAL_SCENES = [
  (c, w, h, R) => { gradSky(c, w, h, '#2b3f73', '#f2a96e'); parliament(c, w * .7, h * .52, .55, '#1d2440', '#ffd27a'); rect(c, 0, h * .55, w, h * .45, '#dfeef7'); rect(c, 0, h * .62, w, h * .2, '#b8d8ea');
    for (let i = 0; i < 14; i++) { const x = R() * w, y = h * .64 + R() * h * .16; rect(c, x - 2, y - 14, 4, 12, ['#c8343b', '#3f6fb0', '#2f7f7a', '#e2a33a'][i % 4]); dot(c, x, y - 17, 3, '#f1d4b0'); } snow(c, w, h * .55, 40, R); },
  (c, w, h, R) => { gradSky(c, w, h, '#0e1838', '#3a4f8a'); rect(c, 0, h * .7, w, h * .3, '#e8f2fb');
    for (const [x, s] of [[.25, 1], [.55, 1.3], [.8, .9]]) { const X = w * x, B = h * .72; c.fillStyle = 'rgba(170,220,255,.85)'; c.beginPath(); c.moveTo(X - 40 * s, B); c.lineTo(X - 25 * s, B - 90 * s); c.lineTo(X, B - 120 * s); c.lineTo(X + 28 * s, B - 85 * s); c.lineTo(X + 40 * s, B); c.fill(); dot(c, X, B - 70 * s, 14 * s, 'rgba(255,255,255,.6)'); }
    for (let i = 0; i < 26; i++) dot(c, i * w / 25, h * .2 + Math.sin(i) * 12, 4, ['#ff6fb5', '#7fe0ff', '#ffe066'][i % 3]); snow(c, w, h, 60, R); },
  (c, w, h, R) => { gradSky(c, w, h, '#9fc7e8', '#e6eef2'); rect(c, 0, h * .65, w, h * .35, '#f2f4f2'); for (let i = 0; i < 12; i++) dot(c, R() * w, h * .7 + R() * h * .25, 10 + R() * 18, '#8a7a5c');
    for (const x of [.12, .32, .85]) { const X = w * x; rect(c, X - 6, h * .3, 12, h * .38, '#5a4030'); dot(c, X, h * .3, 46, 'rgba(110,90,70,.5)'); rect(c, X + 6, h * .5, 12, 14, '#9aa5ad'); }
    rect(c, w * .45, h * .42, w * .3, h * .25, '#8b4a2b'); tri(c, w * .42, h * .42, w * .78, h * .42, w * .6, h * .3, '#5a2e1a'); rect(c, w * .56, h * .55, w * .06, h * .12, '#3a2010'); for (let i = 0; i < 4; i++) dot(c, w * .68 + i * 6, h * .26 - i * 18, 10 + i * 4, 'rgba(255,255,255,.7)'); },
  (c, w, h, R) => { gradSky(c, w, h, '#88b4dc', '#dbe8f0'); hills(c, w, h * .45, 30, '#6b8a73', 1); rect(c, 0, h * .5, w, h * .5, '#4d7da0');
    for (let i = 0; i < 18; i++) { const x = R() * w, y = h * .55 + R() * h * .4; c.fillStyle = '#eef4f8'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30 + R() * 30, y - 4); c.lineTo(x + 40, y + 8); c.lineTo(x + 6, y + 10); c.fill(); }
    c.strokeStyle = '#3a3a40'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, h * .42); c.lineTo(w, h * .4); c.stroke(); for (let x = 0; x < w; x += 36) { c.beginPath(); c.moveTo(x, h * .42); c.lineTo(x + 18, h * .32); c.lineTo(x + 36, h * .42); c.stroke(); } c.beginPath(); c.moveTo(0, h * .32); c.lineTo(w, h * .31); c.stroke(); },
  (c, w, h, R) => { gradSky(c, w, h, '#8cc8f0', '#d8f0ff'); rect(c, 0, h * .42, w, h * .12, '#5a9cc8'); rect(c, 0, h * .54, w, h * .46, '#6aa84f');
    for (let row = 0; row < 7; row++) for (let i = 0; i < 16; i++) { const x = i * w / 15 + (row % 2) * 12, y = h * .6 + row * h * .055, col = ['#e2304a', '#ffd23f', '#ff7eb6', '#ffffff', '#9b59d0'][(row + Math.floor(i / 4)) % 5]; rect(c, x - 1, y, 2, 14, '#2f6a2a'); c.fillStyle = col; c.beginPath(); c.ellipse(x, y - 2, 6 + row * .6, 9 + row * .8, 0, 0, 7); c.fill(); } },
  (c, w, h, R) => { gradSky(c, w, h, '#a8d8f8', '#f0f6fa'); rect(c, 0, h * .25, w, h * .4, '#c9a27a'); for (let i = 0; i < 9; i++) rect(c, 20 + i * (w - 40) / 9, h * .3, 18, 22, '#5a3a22');
    for (let i = 0; i < 4; i++) { const x = 10 + i * w / 4; for (let k = 0; k < 6; k++) rect(c, x + k * 20, h * .58, 20, 26, k % 2 ? '#ffffff' : ['#c8343b', '#2f7f7a', '#e2a33a', '#3f6fb0'][i]); rect(c, x + 4, h * .64, 112, 70, '#7a5a3a'); for (let k = 0; k < 9; k++) dot(c, x + 16 + (k % 5) * 22, h * .7 + Math.floor(k / 5) * 20, 9, ['#e2304a', '#ffd23f', '#6aa84f', '#ff8a24'][k % 4]); }
    rect(c, 0, h * .9, w, h * .1, '#8a8a8a'); },
  (c, w, h, R) => { gradSky(c, w, h, '#060b24', '#1a2550'); parliament(c, w * .5, h * .82, .7, '#0d1124', '#ffe2a0'); rect(c, 0, h * .82, w, h * .18, '#0b0f1e');
    for (const [x, y, col] of [[.25, .25, '#ff4d5e'], [.6, .18, '#ffffff'], [.82, .32, '#ff4d5e'], [.42, .38, '#ffd23f']]) for (let k = 0; k < 28; k++) { const a = k / 28 * 6.28, r = 40 + (k % 3) * 8; c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(w * x + Math.cos(a) * 8, h * y + Math.sin(a) * 8); c.lineTo(w * x + Math.cos(a) * r, h * y + Math.sin(a) * r); c.stroke(); } },
  (c, w, h, R) => { gradSky(c, w, h, '#7cc0ee', '#eaf6ff'); rect(c, 0, h * .5, w, h * .5, '#3f7fa8'); rect(c, 0, h * .42, w * .3, h * .58, '#9a8a72'); rect(c, w * .7, h * .42, w * .3, h * .58, '#9a8a72');
    rect(c, w * .3, h * .5, 14, h * .5, '#5a3a22'); rect(c, w * .7 - 14, h * .5, 14, h * .5, '#5a3a22'); for (const [x, y, col] of [[.42, .64, '#ffffff'], [.55, .78, '#c8343b']]) { c.fillStyle = col; c.beginPath(); c.moveTo(w * x - 40, h * y); c.lineTo(w * x + 40, h * y); c.lineTo(w * x + 30, h * y + 16); c.lineTo(w * x - 30, h * y + 16); c.fill(); rect(c, w * x - 12, h * y - 14, 24, 14, '#e8e0d0'); }
    tree(c, w * .1, h * .42, 70, '#2f6a2a'); tree(c, w * .9, h * .42, 60, '#2f6a2a'); },
  (c, w, h, R) => { gradSky(c, w, h, '#16306e', '#5a7cc0'); rect(c, 0, h * .78, w, h * .22, '#2a2a33'); for (let i = 0; i < 6; i++) rect(c, R() * w, h * .85 + R() * h * .1, 60 + R() * 60, 3, ['#ff3b30', '#ffe0a0'][i % 2]);
    const L = w * .14, Rr = w * .86, T = h * .3, col = '#c8343b'; rect(c, L, T, 18, h * .48, col); rect(c, Rr - 18, T, 18, h * .48, col); rect(c, L - 20, T - 8, Rr - L + 40, 36, '#2f7f7a'); rect(c, L - 10, T + 28, Rr - L + 20, 14, '#e2a33a');
    for (const [x, y, s] of [[.5, .17, 1.2], [.3, .22, .8], [.7, .22, .8], [.15, .26, .6], [.85, .26, .6]]) { const X = w * x, Y = h * y; c.fillStyle = '#7a2a1a'; c.beginPath(); c.moveTo(X - 70 * s, Y + 20 * s); c.quadraticCurveTo(X, Y - 10 * s, X + 70 * s, Y + 20 * s); c.lineTo(X + 50 * s, Y + 26 * s); c.lineTo(X - 50 * s, Y + 26 * s); c.fill(); rect(c, X - 40 * s, Y + 26 * s, 80 * s, 22 * s, '#2f7f7a'); }
    rect(c, w * .44, h * .24, w * .12, h * .06, '#1f3f8a'); for (let i = 0; i < 6; i++) dot(c, L + 10 + i * (Rr - L) / 5, T + 34, 3, '#ffe28a'); },
  (c, w, h, R) => { gradSky(c, w, h, '#9fd0f0', '#eef6fa'); hills(c, w, h * .4, 40, '#c8642a', 2); hills(c, w, h * .5, 35, '#e2a33a', 4); hills(c, w, h * .6, 30, '#b8402a', 6); rect(c, 0, h * .66, w, h * .34, '#4f86a8');
    for (let i = 0; i < 30; i++) dot(c, R() * w, h * .45 + R() * h * .18, 6 + R() * 8, ['#e2304a', '#ff8a24', '#ffd23f', '#8a3a1a'][i % 4]); for (let i = 0; i < 8; i++) rect(c, R() * w, h * .7 + R() * h * .25, 30 + R() * 40, 2, 'rgba(255,255,255,.6)'); },
  (c, w, h, R) => { gradSky(c, w, h, '#0c1230', '#3a3f6e'); for (let i = 0; i < 90; i++) dot(c, R() * w, R() * h * .55, R() * 1.6 + .3, '#fff'); rect(c, 0, h * .75, w, h * .25, '#3a4a32');
    const X = w * .5, B = h * .75; rect(c, X - 110, B - 70, 220, 70, '#b9a58a'); for (let i = -4; i <= 4; i++) rect(c, X + i * 22 - 5, B - 58, 10, 20, '#3a3022'); dot(c, X, B - 70, 52, '#7a8a96'); rect(c, X - 6, B - 122, 12, 52, '#2a3036'); rect(c, X - 60, B - 70, 120, 4, '#5a4a38');
    for (const x of [.12, .86]) { tree(c, w * x, B, 120, '#24342a'); } },
  (c, w, h, R) => { gradSky(c, w, h, '#0a1436', '#28407a'); parliament(c, w * .5, h * .7, .62, '#121a33', '#ffd27a'); rect(c, 0, h * .7, w, h * .3, '#e8f0f8');
    for (let i = 0; i < 40; i++) dot(c, w * .1 + i * w * .8 / 39, h * .7 + Math.sin(i * .9) * 4, 3, ['#ff4d5e', '#6fe08a', '#ffd23f', '#7fc8ff'][i % 4]); tree(c, w * .14, h * .7, 90, '#1e5a32'); tree(c, w * .86, h * .7, 80, '#1e5a32'); for (let i = 0; i < 8; i++) dot(c, w * .14 + (R() - .5) * 40, h * .7 - R() * 80, 3, '#ffe08a'); snow(c, w, h, 70, R); }
];
function drawCalendar(c, W, H, ymd) {
  const { y, m, d } = ymd, R = mulberry32(y * 12 + m + 7);
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H);
  // the picture (top half)
  const ph = Math.round(H * .48); c.save(); c.beginPath(); c.rect(0, 0, W, ph); c.clip(); CAL_SCENES[m](c, W, ph, R); c.restore();
  c.fillStyle = '#222'; c.fillRect(0, ph, W, 2);
  // the month heading, bilingual
  const [en, fr] = CAL_MONTHS[m];
  c.fillStyle = '#d9533a'; c.font = '700 54px system-ui, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(en, 22, ph + 66);
  c.font = '600 22px system-ui, sans-serif'; c.fillText(`${y} ${fr}`, 26, ph + 96);
  // the picture's caption sits on a little strip along the bottom of the picture
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, ph - 26, W, 26); c.fillStyle = '#fff'; c.font = 'italic 15px system-ui, sans-serif'; c.textAlign = 'right'; c.fillText(CAL_CAPTIONS[m] + ' · Ottawa', W - 12, ph - 8);
  // the grid
  const top = ph + 118, gx = 18, gw = W - 36, cw = gw / 7, days = new Date(y, m + 1, 0).getDate(), first = new Date(y, m, 1).getDay(), rows = Math.ceil((first + days) / 7), rh = (H - top - 24 - 26) / rows;
  c.font = '700 15px system-ui, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#333';
  ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].forEach((s, i) => c.fillText(s, gx + cw * i + cw / 2, top + 16));
  const hol = calHolidays(y, m), gy = top + 26;
  c.strokeStyle = '#9a9a9a'; c.lineWidth = 1.2;
  for (let r = 0; r <= rows; r++) { c.beginPath(); c.moveTo(gx, gy + r * rh); c.lineTo(gx + gw, gy + r * rh); c.stroke(); }
  for (let k = 0; k <= 7; k++) { c.beginPath(); c.moveTo(gx + k * cw, gy); c.lineTo(gx + k * cw, gy + rows * rh); c.stroke(); }
  for (let dd = 1; dd <= days; dd++) {
    const idx = first + dd - 1, cx = gx + (idx % 7) * cw, cy = gy + Math.floor(idx / 7) * rh;
    c.textAlign = 'left'; c.fillStyle = hol[dd] ? '#c8343b' : '#222'; c.font = '700 22px system-ui, sans-serif'; c.fillText(String(dd), cx + 6, cy + 24);
    if (hol[dd]) { c.font = '600 10px system-ui, sans-serif'; c.fillStyle = '#c8343b'; const words = hol[dd].split(' '); c.fillText(words.slice(0, 2).join(' '), cx + 5, cy + rh - 16); if (words.length > 2) c.fillText(words.slice(2).join(' '), cx + 5, cy + rh - 5); }
    if (dd === d) { c.strokeStyle = '#d9533a'; c.lineWidth = 4; c.beginPath(); c.ellipse(cx + cw / 2, cy + rh / 2, cw * .42, rh * .42, -.1, 0, 7); c.stroke(); c.strokeStyle = '#9a9a9a'; c.lineWidth = 1.2; }
    else if (dd < d) { c.strokeStyle = 'rgba(80,80,80,.55)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(cx + 8, cy + rh - 8); c.lineTo(cx + cw - 8, cy + 8); c.stroke(); c.strokeStyle = '#9a9a9a'; c.lineWidth = 1.2; }   // days gone by, crossed off
  }
}
function buildCalendar() {
  const W = 512, H = 768, ct = canvasTex(W, H); ct.tex.anisotropy = 8;
  REF.calendar = { ...ct, W, H, key: '' };
  updateCalendar();
  // hung in the bedroom, on the back wall beside Wendell's headboard, by a little nail, on a cardboard back
  const x = 8.44 - .007, y = 3.52, z = 1.5;
  new Part('Calendar_Back').box([x, y, z], [.012, .33, .49], M.Ivory).cyl([x - .01, y, z + .27], .006, .02, M.Brass, { segs: 8, rot: [0, 90, 0] }).build('bedroom');
  card('bedroom', .32, .48, ct.tex, [x - .008, y, z], FACE_NEG_X, false);
}
function updateCalendar() {
  const C = REF.calendar; if (!C) return; const ymd = (typeof TREE !== 'undefined' && TREE.preview === 'decorate') ? { ...ottawaYMD(), y: 2026, m: 11, d: 24 } : ottawaYMD(), key = `${ymd.y}-${ymd.m}-${ymd.d}`;
  if (key === C.key) return; C.key = key; drawCalendar(C.ctx, C.W, C.H, ymd); C.tex.needsUpdate = true;
}

// ============================================================================
// CHESS PIECES — a real set of 32 that can move (Wendell plays white from the sofa)
// ============================================================================
const CHESS3D = { board: { x0: 2.3925, y0: 2.1575, sq: .045, z: .459 } };
function sqWorld(r, f) { const B = CHESS3D.board; return [B.x0 + r * B.sq, B.y0 - f * B.sq, B.z]; }
function chessPiecePart(type, m) {
  const p = new Part('Chess_' + type);
  p.cyl([0, 0, .004], .0145, .008, m, { segs: 16 });
  if (type === 'p') { p.cyl([0, 0, .016], .007, .018, m, { segs: 12, r2: .005 }); p.sphere([0, 0, .03], .0085, m, { segs: 12, rings: 8 }); }
  if (type === 'r') { p.cyl([0, 0, .022], .011, .03, m, { segs: 14, r2: .0095 }); p.cyl([0, 0, .04], .013, .008, m, { segs: 14 }); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .4; p.box([Math.cos(a) * .009, Math.sin(a) * .009, .047], [.006, .006, .006], m); } }
  if (type === 'n') { p.cyl([0, 0, .018], .01, .022, m, { segs: 12, r2: .008 }); p.box([0, .002, .036], [.012, .02, .018], m, [-25, 0, 0]); p.box([0, -.008, .033], [.01, .014, .009], m); p.box([0, .008, .046], [.004, .006, .008], m); }
  if (type === 'b') { p.cyl([0, 0, .022], .009, .03, m, { segs: 12, r2: .005 }); p.sphere([0, 0, .042], .0085, m, { segs: 12, rings: 8, scale: [1, 1, 1.35] }); p.sphere([0, 0, .055], .003, m, { segs: 6, rings: 4 }); }
  if (type === 'q') { p.cyl([0, 0, .026], .01, .038, m, { segs: 14, r2: .006 }); p.cyl([0, 0, .047], .009, .006, m, { segs: 14, r2: .011 }); p.sphere([0, 0, .054], .0045, m, { segs: 8, rings: 6 }); }
  if (type === 'k') { p.cyl([0, 0, .028], .0105, .042, m, { segs: 14, r2: .0065 }); p.cyl([0, 0, .051], .009, .006, m, { segs: 14, r2: .0085 }); p.box([0, 0, .061], [.003, .003, .013], m); p.box([0, 0, .062], [.009, .003, .003], m); }
  return p;
}
function buildChessPieces() {
  CHESS3D.pieces = [];
  const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
  for (const [col, m, r0, r1] of [['w', M.Ivory, 0, 1], ['b', M.Ebony, 7, 6]]) {
    for (let f = 0; f < 8; f++) for (const [r, t] of [[r0, back[f]], [r1, 'p']]) {
      const g = chessPiecePart(t, m).build('props', { loc: sqWorld(r, f) });
      if (t === 'n') g.rotation.z = col === 'w' ? Math.PI / 2 : -Math.PI / 2;      // knights face the opponent
      CHESS3D.pieces.push({ g, col, t, r, f, home: [r, f, t], alive: true });
    }
  }
}

// ============================================================================
// THE STAR TRUNK in the closet: two ukuleles, a method booklet and sheet music
// ============================================================================
function starShape(r) { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } sh.closePath(); return sh; }
// where each fret wire sits along the neck (x), for a scale of .445 from the bridge (x -.045) to the nut (x .4)
const UKE_NUT = .4, UKE_SCALE = .445;
function FRET_X(n) { return UKE_NUT - UKE_SCALE * (1 - Math.pow(2, -n / 12)); }
function ukePart(name, bodyM, topM, trimM) {
  // a soprano-ish ukulele lying along +x (neck toward +x), face up (+z): body, soundhole, neck, frets, headstock, 4 pegs, 4 strings
  const p = new Part(name);
  p.cyl([0, 0, 0], .095, .055, bodyM, { segs: 32, scale: [1, .92, 1] }); p.cyl([.11, 0, 0], .078, .055, bodyM, { segs: 32, scale: [1, .9, 1] });   // lower and upper bouts
  p.cyl([0, 0, .0285], .093, .002, topM, { segs: 32, scale: [1, .92, 1] }); p.cyl([.11, 0, .0285], .076, .002, topM, { segs: 32, scale: [1, .9, 1] });
  p.cyl([.105, 0, .03], .026, .002, M.Black, { segs: 24 });                                          // soundhole
  p.cyl([.105, 0, .0302], .03, .0015, trimM, { segs: 24 });
  p.box([-.045, 0, .033], [.012, .06, .007], M.Ebony);                                                  // bridge
  p.box([.3, 0, .022], [.2, .036, .018], M.Teak); p.box([.3, 0, .0315], [.2, .034, .002], M.Ebony);   // neck + fingerboard
  for (let n = 1; n <= 8; n++) p.box([FRET_X(n), 0, .0335], [.0015, .034, .0015], M.Chrome);       // real fret spacing: wider near the nut
  p.box([FRET_X(0) - .002, 0, .0345], [.004, .036, .004], M.Ivory);                                   // the nut
  for (const n of [5, 7]) p.cyl([(FRET_X(n - 1) + FRET_X(n)) / 2, 0, .0326], .0025, .0008, M.Ivory, { segs: 10 });   // position dots
  p.box([.42, 0, .024], [.06, .05, .014], bodyM, [0, -10, 0]);                                        // headstock
  for (const [x, y] of [[.405, -.019], [.435, -.019], [.405, .019], [.435, .019]]) p.cyl([x, y * 1.6, .025], .0045, .02, M.Ivory, { segs: 8, rot: [90, 0, 0] });
  for (let s = 0; s < 4; s++) { const y = -.0105 + s * .007; p.rod([-.045, y, .037], [.4, y * .9, .033], .0007, M.Chrome, 4); }   // the four strings
  return p;
}
function bookletTexture() {
  const { ctx: c, tex } = canvasTex(256, 360);
  c.fillStyle = '#F3E3B5'; c.fillRect(0, 0, 256, 360); c.fillStyle = '#C8343B'; c.fillRect(0, 0, 256, 70);
  c.fillStyle = '#fff'; c.font = '800 30px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('UKULELE', 128, 34); c.font = '600 17px system-ui,sans-serif'; c.fillText('for Beginners', 128, 58);
  c.fillStyle = '#5a3a22'; c.font = '600 15px system-ui,sans-serif'; c.fillText('Four strings, four friends:', 128, 98); c.font = '800 26px system-ui,sans-serif'; c.fillText('G  C  E  A', 128, 128);
  const chord = (x, y, name, frets) => { c.strokeStyle = '#333'; c.lineWidth = 2; for (let s = 0; s < 4; s++) { c.beginPath(); c.moveTo(x + s * 14, y); c.lineTo(x + s * 14, y + 60); c.stroke(); } for (let f = 0; f <= 4; f++) { c.lineWidth = f ? 1.5 : 4; c.beginPath(); c.moveTo(x, y + f * 15); c.lineTo(x + 42, y + f * 15); c.stroke(); } frets.forEach((fr, s) => { if (fr) { c.fillStyle = '#C8343B'; c.beginPath(); c.arc(x + s * 14, y + fr * 15 - 7.5, 5, 0, 7); c.fill(); } }); c.fillStyle = '#222'; c.font = '800 16px system-ui,sans-serif'; c.fillText(name, x + 21, y - 8); };
  chord(30, 170, 'C', [0, 0, 0, 3]); chord(108, 170, 'Am', [2, 0, 0, 0]); chord(186, 170, 'F', [2, 0, 1, 0]);
  chord(70, 270, 'G7', [0, 2, 1, 2]); chord(150, 270, 'G', [0, 2, 3, 2]);
  return tex;
}
// sheet music pages: one for each song they can learn (both traditional, public domain)
// ---- the ukulele song book: public domain songs only (traditional, or published long ago) ----
// notes: one slot per eighth note (MIDI numbers, 0 = hold or rest). chords: one per strum, every `strum` slots.
// round: how many slots the second player waits before starting the same tune (0 = not a round).
// a tune written as [note, how many eighths] pairs (0 = a rest), spread out one slot per eighth note
const slotsOf = list => { const o = []; for (const [n, d] of list) { o.push(n); for (let k = 1; k < d; k++) o.push(0); } return o; };
const C4 = 60, D4 = 62, E4 = 64, F4 = 65, G4 = 67, A4 = 69;
const SONGBOOK = {
  row: { title: 'Row, Row, Row Your Boat', sub: 'traditional, a round', time: '6/8', eighth: 60 / 76 / 3, strum: 3, round: 12,
    fact: 'The words were first printed in 1852, and the tune we know was printed in 1881.',
    notes: [60, 0, 0, 60, 0, 0,  60, 0, 62, 64, 0, 0,  64, 0, 62, 64, 0, 65,  67, 0, 0, 0, 0, 0,
            72, 72, 72, 67, 67, 67,  64, 64, 64, 60, 60, 60,  67, 0, 65, 64, 0, 62,  60, 0, 0, 0, 0, 0],
    chords: ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'G7', 'G7', 'C', 'C'],
    words: ['Row, row, row your boat,', 'gently down the stream.', 'Merrily, merrily, merrily, merrily, life is but a dream.'] },
  frere: { title: 'Frère Jacques', sub: 'traditional French, a round', time: '4/4', eighth: 60 / 104 / 2, strum: 2, round: 16,
    fact: 'It is a French song more than two hundred years old. In English we sing it as: Are you sleeping, Brother John?',
    notes: [65, 0, 67, 0, 69, 0, 65, 0,  65, 0, 67, 0, 69, 0, 65, 0,  69, 0, 70, 0, 72, 0, 0, 0,  69, 0, 70, 0, 72, 0, 0, 0,
            72, 74, 72, 70, 69, 0, 65, 0,  72, 74, 72, 70, 69, 0, 65, 0,  65, 0, 60, 0, 65, 0, 0, 0,  65, 0, 60, 0, 65, 0, 0, 0],
    chords: ['F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'C7', 'F', 'F', 'F', 'C7', 'F', 'F'],
    words: ['Frère Jacques, frère Jacques,', 'dormez-vous? Dormez-vous?', 'Sonnez les matines! Ding, dang, dong.'] },
  alouette: { title: 'Alouette', sub: 'traditional French-Canadian', time: '4/4', eighth: 60 / 112 / 2, strum: 2, round: 0,
    fact: 'It is a French-Canadian folk song. It was printed in Montreal in 1879, in a song book for students at McGill. Alouette means a lark, a little singing bird.',
    notes: [65, 0, 0, 67, 69, 0, 69, 0,  67, 65, 67, 69, 65, 0, 60, 0,  65, 0, 0, 67, 69, 0, 69, 0,  67, 65, 67, 69, 65, 0, 0, 0,
            65, 65, 65, 65, 65, 69, 72, 0,  72, 74, 72, 70, 69, 67, 65, 0,  72, 72, 72, 0, 60, 60, 60, 0,  72, 72, 72, 0, 60, 60, 60, 0,
            72, 0, 70, 0, 69, 0, 67, 0,  65, 0, 0, 67, 69, 0, 69, 0,  67, 65, 67, 69, 65, 0, 60, 0,  65, 0, 0, 67, 69, 0, 69, 0,  67, 65, 67, 69, 65, 0, 0, 0],
    chords: ['F', 'F', 'F', 'F', 'C7', 'C7', 'F', 'F', 'F', 'F', 'F', 'F', 'C7', 'C7', 'F', 'F', 'F', 'F', 'F', 'F', 'C7', 'C7', 'F', 'F', 'C7', 'C7', 'C7', 'C7', 'C7', 'C7', 'C7', 'C7',
             'C7', 'C7', 'C7', 'C7', 'F', 'F', 'F', 'F', 'C7', 'C7', 'F', 'F', 'F', 'F', 'F', 'F', 'C7', 'C7', 'F', 'F'],
    words: ['Alouette, gentille alouette,', 'Alouette, je te plumerai.', 'Je te plumerai la tête...'] },
  mary: { title: 'Mary Had a Little Lamb', sub: 'words 1830, tune traditional', time: '4/4', eighth: 60 / 108 / 2, strum: 2, round: 0,
    fact: 'The poem was written in 1830 by Sarah Josepha Hale. It is about a real girl whose pet lamb followed her to school!',
    notes: [64, 0, 62, 0, 60, 0, 62, 0,  64, 0, 64, 0, 64, 0, 0, 0,  62, 0, 62, 0, 62, 0, 0, 0,  64, 0, 67, 0, 67, 0, 0, 0,
            64, 0, 62, 0, 60, 0, 62, 0,  64, 0, 64, 0, 64, 0, 64, 0,  62, 0, 62, 0, 64, 0, 62, 0,  60, 0, 0, 0, 0, 0, 0, 0],
    chords: ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'G7', 'G7', 'G7', 'G7', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'G7', 'G7', 'G7', 'G7', 'C', 'C', 'C', 'C'],
    words: ['Mary had a little lamb,', 'little lamb, little lamb,', 'its fleece was white as snow.'],
    learn: [['Gus', 'A lamb at school! Did the teacher let it stay?'], ['Wendell', 'In the poem, the teacher sends it outside, and it waits patiently by the door until Mary comes out.'], ['Gus', 'Because it loved her. Aww.']] },
  london: { title: 'London Bridge', sub: 'traditional English', time: '4/4', eighth: 60 / 112 / 2, strum: 2, round: 0,
    fact: 'This is a very old English singing game. Two people make an arch with their arms, and everyone else walks underneath.',
    notes: [67, 0, 69, 0, 67, 0, 65, 0,  64, 0, 65, 0, 67, 0, 0, 0,  62, 0, 64, 0, 65, 0, 0, 0,  64, 0, 65, 0, 67, 0, 0, 0,
            67, 0, 69, 0, 67, 0, 65, 0,  64, 0, 65, 0, 67, 0, 0, 0,  62, 0, 0, 0, 67, 0, 0, 0,  64, 0, 60, 0, 0, 0, 0, 0],
    chords: ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'G7', 'G7', 'G7', 'G7', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'G7', 'G7', 'G7', 'G7', 'C', 'C', 'C', 'C'],
    words: ['London Bridge is falling down,', 'falling down, falling down,', 'London Bridge is falling down, my fair lady.'],
    learn: [['Gus', 'Is London Bridge really falling down?'], ['Wendell', 'Not today. But the old bridge was rebuilt many times over hundreds of years. Bridges need a lot of looking after.'], ['Gus', 'Let\'s play the game! You be one side of the arch!']] },
  oldmac: { title: 'Old MacDonald Had a Farm', sub: 'traditional', time: '4/4', eighth: 60 / 116 / 2, strum: 2, round: 0,
    fact: 'A farm song from more than a hundred years ago. Every verse brings a new animal, and a new noise!',
    notes: [60, 0, 60, 0, 60, 0, 67, 0,  69, 0, 69, 0, 67, 0, 0, 0,  64, 0, 64, 0, 62, 0, 62, 0,  60, 0, 0, 0, 0, 0, 67, 0,
            60, 0, 60, 0, 60, 0, 67, 0,  69, 0, 69, 0, 67, 0, 0, 0,  64, 0, 64, 0, 62, 0, 62, 0,  60, 0, 0, 0, 0, 0, 0, 0],
    chords: ['C', 'C', 'C', 'C', 'F', 'F', 'C', 'C', 'C', 'C', 'G7', 'G7', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'F', 'F', 'C', 'C', 'C', 'C', 'G7', 'G7', 'C', 'C', 'C', 'C'],
    words: ['Old MacDonald had a farm,', 'E-I-E-I-O!', 'And on that farm he had a cow...'],
    learn: [['Gus', 'Next verse, a duck! Quack quack here!'], ['Wendell', 'In each new verse you add the new animal, and keep all the others. A song that grows and grows is called a cumulative song.'], ['Gus', 'A cumu... a cumulus? Like a cloud?'], ['Wendell', 'Cumulative. But a cloud that keeps growing is a good way to think of it.']] },
  hotcross: { title: 'Hot Cross Buns', sub: 'traditional English street cry', time: '4/4', eighth: 60 / 100 / 2, strum: 2, round: 0,
    fact: 'Long ago, bakers walked the streets of London singing this, to sell their buns. It was printed more than two hundred years ago.',
    notes: slotsOf([[E4, 2], [D4, 2], [C4, 4], [E4, 2], [D4, 2], [C4, 4], [C4, 1], [C4, 1], [C4, 1], [C4, 1], [D4, 1], [D4, 1], [D4, 1], [D4, 1], [E4, 2], [D4, 2], [C4, 4]]),
    chords: ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'G7', 'G7', 'C', 'G7', 'C', 'C'],
    words: ['Hot cross buns! Hot cross buns!', 'One a penny, two a penny,', 'hot cross buns!'],
    learn: [['Gus', 'Wait. That whole song only used three notes!'], ['Wendell', 'Just three. E, D and C, like walking down three stairs. You do not need lots of notes to make a real song.'], ['Gus', 'Three stairs. Down, down, down!']] },
  baa: { title: 'Baa, Baa, Black Sheep', sub: 'words 1744, tune traditional', time: '4/4', eighth: 60 / 104 / 2, strum: 2, round: 0,
    fact: 'The words were printed in 1744, in a little book of songs for children.',
    notes: slotsOf([[C4, 2], [C4, 2], [G4, 2], [G4, 2], [A4, 1], [A4, 1], [A4, 1], [A4, 1], [G4, 4], [F4, 2], [F4, 2], [E4, 2], [E4, 2], [D4, 2], [D4, 2], [C4, 4],
      [G4, 2], [G4, 1], [G4, 1], [F4, 2], [F4, 2], [E4, 2], [E4, 1], [E4, 1], [D4, 4], [G4, 1], [G4, 1], [G4, 1], [G4, 1], [F4, 1], [F4, 1], [F4, 2], [E4, 1], [E4, 1], [E4, 1], [E4, 1], [D4, 4],
      [C4, 2], [C4, 2], [G4, 2], [G4, 2], [A4, 1], [A4, 1], [A4, 1], [A4, 1], [G4, 4], [F4, 2], [F4, 2], [E4, 2], [E4, 2], [D4, 2], [D4, 2], [C4, 4]]),
    chords: ['C', 'C', 'C', 'C', 'F', 'F', 'C', 'C', 'F', 'F', 'C', 'C', 'G7', 'G7', 'C', 'C', 'C', 'C', 'F', 'F', 'C', 'C', 'G7', 'G7', 'C', 'C', 'F', 'F', 'C', 'C', 'G7', 'G7',
      'C', 'C', 'C', 'C', 'F', 'F', 'C', 'C', 'F', 'F', 'C', 'C', 'G7', 'G7', 'C', 'C'],
    words: ['Baa, baa, black sheep, have you any wool?', 'Yes sir, yes sir, three bags full.', 'One for the master, one for the dame...'],
    learn: [['Gus', 'Hey! That tune sounded just like Twinkle, Twinkle, Little Star!'], ['Wendell', 'Well spotted! It is the very same tune. The Alphabet Song uses it too. Three songs, one tune, different words.'],
      ['Wendell', 'The tune is from France, from about 1761. Mozart even wrote twelve variations on it. I have that record!'], ['Gus', 'So I could put my OWN words on it too?'], ['Wendell', 'People have been doing exactly that for hundreds of years.']] },
  oldman: { title: 'This Old Man', sub: 'traditional counting song', time: '4/4', eighth: 60 / 112 / 2, strum: 2, round: 0,
    fact: 'A counting song, more than a hundred years old. Each verse counts one higher.',
    notes: slotsOf([[G4, 2], [E4, 2], [G4, 4], [G4, 2], [E4, 2], [G4, 4], [A4, 2], [G4, 2], [F4, 2], [E4, 2], [D4, 2], [E4, 2], [F4, 4],
      [E4, 1], [F4, 1], [G4, 2], [C4, 1], [C4, 1], [C4, 1], [C4, 1], [C4, 1], [D4, 1], [E4, 1], [F4, 1], [G4, 4], [G4, 2], [D4, 1], [D4, 1], [F4, 2], [E4, 1], [D4, 1], [C4, 8]]),
    chords: ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'F', 'F', 'C', 'C', 'G7', 'G7', 'G7', 'G7', 'C', 'C', 'C', 'C', 'C', 'C', 'G7', 'G7', 'G7', 'G7', 'G7', 'G7', 'C', 'C', 'C', 'C'],
    words: ['This old man, he played one,', 'he played knick-knack on my thumb,', 'with a knick-knack paddywhack, give a dog a bone...'],
    learn: [['Gus', 'One and thumb! They rhyme!'], ['Wendell', 'They do. In the next verse it is two, on my shoe. Then three, on my knee.'], ['Gus', 'Four on my door! Five on my... hive?'], ['Wendell', 'Close. A rhyme for every number. Songs are a wonderful way to remember things, like counting.']] },
  clair: { title: 'Au clair de la lune', sub: 'traditional French', time: '4/4', eighth: 60 / 96 / 2, strum: 2, round: 0, instrumental: true,
    fact: 'A French song from the 1700s. It means: by the light of the moon. A man asks his friend Pierrot to lend him a pen, because his candle has gone out.',
    notes: slotsOf([[F4, 2], [F4, 2], [F4, 2], [G4, 2], [A4, 4], [G4, 4], [F4, 2], [A4, 2], [G4, 2], [G4, 2], [F4, 8],
      [F4, 2], [F4, 2], [F4, 2], [G4, 2], [A4, 4], [G4, 4], [F4, 2], [A4, 2], [G4, 2], [G4, 2], [F4, 8],
      [G4, 2], [G4, 2], [G4, 2], [G4, 2], [D4, 4], [D4, 4], [G4, 2], [F4, 2], [E4, 2], [D4, 2], [C4, 8],
      [F4, 2], [F4, 2], [F4, 2], [G4, 2], [A4, 4], [G4, 4], [F4, 2], [A4, 2], [G4, 2], [G4, 2], [F4, 8]]),
    chords: ['F', 'F', 'F', 'F', 'F', 'F', 'C7', 'C7', 'F', 'F', 'C7', 'C7', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'C7', 'C7', 'F', 'F', 'C7', 'C7', 'F', 'F', 'F', 'F',
      'Gm', 'Gm', 'Gm', 'Gm', 'Gm', 'Gm', 'Gm', 'Gm', 'C7', 'C7', 'C7', 'C7', 'C7', 'C7', 'C7', 'C7', 'F', 'F', 'F', 'F', 'F', 'F', 'C7', 'C7', 'F', 'F', 'C7', 'C7', 'F', 'F', 'F', 'F'],
    words: ['Au clair de la lune, mon ami Pierrot,', 'prête-moi ta plume pour écrire un mot.', 'Ma chandelle est morte, je n\'ai plus de feu...'],
    learn: [['Gus', 'The first part and the last part were the same!'], ['Wendell', 'Yes. A tune, then something different in the middle, then the first tune comes home again. Lots of songs are built like that.'],
      ['Wendell', 'And here is a remarkable thing. In 1860, a man in France recorded someone singing this song. It is one of the oldest recordings of a voice ever made.'], ['Gus', 'Before records? Before radios? Wow.']] },
  ode: { title: 'Ode to Joy', sub: 'Ludwig van Beethoven, 1824', time: '4/4', eighth: 60 / 100 / 2, strum: 2, round: 0,
    fact: 'Beethoven wrote this tune for his Ninth Symphony, in 1824. He could not hear any more by then, but he still made music.',
    notes: [64, 0, 64, 0, 65, 0, 67, 0,  67, 0, 65, 0, 64, 0, 62, 0,  60, 0, 60, 0, 62, 0, 64, 0,  64, 0, 0, 62, 62, 0, 0, 0,
            64, 0, 64, 0, 65, 0, 67, 0,  67, 0, 65, 0, 64, 0, 62, 0,  60, 0, 60, 0, 62, 0, 64, 0,  62, 0, 0, 60, 60, 0, 0, 0],
    chords: ['C', 'C', 'C', 'C', 'G7', 'G7', 'G7', 'G7', 'C', 'C', 'C', 'C', 'G7', 'G7', 'G7', 'G7', 'C', 'C', 'C', 'C', 'G7', 'G7', 'G7', 'G7', 'C', 'C', 'C', 'C', 'G7', 'G7', 'C', 'C'],
    words: null }
};
// sheet music for any song in the book: real note heads on the staff, chords above, words below
function songSheet(key) {
  const S = SONGBOOK[key], { ctx: c, tex } = canvasTex(256, 340);
  c.fillStyle = '#FBF8EE'; c.fillRect(0, 0, 256, 340); c.fillStyle = '#222'; c.font = '700 17px Georgia,serif'; c.textAlign = 'center'; c.fillText(S.title, 128, 30); c.font = 'italic 12px Georgia,serif'; c.fillText(S.sub, 128, 48);
  const notes = S.notes.filter(n => n), per = Math.ceil(notes.length / 3), step = n => { const pc = n % 12, oct = Math.floor(n / 12) - 5; return oct * 7 + [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][pc]; };
  for (let row = 0; row < 3; row++) { const y0 = 80 + row * 85; c.strokeStyle = '#444'; c.lineWidth = 1; for (let l = 0; l < 5; l++) { c.beginPath(); c.moveTo(16, y0 + l * 8); c.lineTo(240, y0 + l * 8); c.stroke(); }
    const ns = notes.slice(row * per, row * per + per), chs = S.chords.filter((_, i) => i % Math.max(1, Math.round(S.chords.length / 12)) === 0).slice(row * 4, row * 4 + 4);
    c.fillStyle = '#222'; c.font = '700 12px system-ui'; chs.forEach((ch, i) => c.fillText(ch, 40 + i * 56, y0 - 10));
    ns.forEach((n, i) => { const x = 28 + i * (205 / Math.max(1, ns.length)), y = y0 + 32 - (step(n) - 2) * 4; c.beginPath(); c.ellipse(x, y, 4.2, 3.2, -.4, 0, 7); c.fill(); c.fillRect(x + 3.2, y - 20, 1.2, 20); if (n % 12 === 10) { c.font = '10px serif'; c.fillText('♭', x - 9, y + 3); } });
    if (S.words && S.words[row]) { c.font = 'italic 10px Georgia,serif'; c.fillText(S.words[row].slice(0, 46), 128, y0 + 62); } }
  tex.needsUpdate = true; return tex;
}
function sheetTexture(song = 'twinkle') {
  const { ctx: c, tex } = canvasTex(256, 340), S = song === 'early'
    ? { title: 'Early One Morning', sub: 'traditional English folk song', chords: [['F', 'Gm', 'C7', 'F'], ['F', 'Bb', 'C7', 'F'], ['C7', 'F', 'C7', 'F']], notes: [3, 3, 3, 3, 5, 7, 7, 8, 6, 4, 3, 2, 4, 0, 2], words: ['Early one morning,', 'just as the sun was rising,', 'I heard a maid sing...'] }
    : { title: 'Twinkle, Twinkle, Little Star', sub: 'traditional', chords: [['C', 'F', 'C', 'G7'], ['C', 'F', 'C', 'G7'], ['C', 'F', 'C', 'G7']], notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0], words: null };
  c.fillStyle = '#FBF8EE'; c.fillRect(0, 0, 256, 340); c.fillStyle = '#222'; c.font = '700 18px Georgia,serif'; c.textAlign = 'center'; c.fillText(S.title, 128, 30); c.font = 'italic 12px Georgia,serif'; c.fillText(S.sub, 128, 48);
  for (let row = 0; row < 3; row++) { const y0 = 80 + row * 85; c.strokeStyle = '#444'; c.lineWidth = 1; for (let l = 0; l < 5; l++) { c.beginPath(); c.moveTo(16, y0 + l * 8); c.lineTo(240, y0 + l * 8); c.stroke(); }
    c.fillStyle = '#222'; c.font = '700 12px system-ui'; S.chords[row].forEach((ch, i) => c.fillText(ch, 40 + i * 56, y0 - 10));
    const ns = row === 0 ? S.notes : S.notes.map((n, i) => S.notes[(i + row * 5) % S.notes.length]);
    ns.forEach((n, i) => { const x = 28 + i * (210 / ns.length), y = y0 + 44 - n * 4; c.beginPath(); c.ellipse(x, y, 4.5, 3.4, -.4, 0, 7); c.fill(); c.fillRect(x + 3.5, y - 22, 1.2, 22); });
    if (S.words) { c.font = 'italic 10px Georgia,serif'; c.fillText(S.words[row], 128, y0 + 62); } }
  tex.needsUpdate = true; return tex;
}
// Gus's watering can: dark green plastic, lives on the kitchen counter by the sink
function buildWateringCan() {
  const g = mat('CanGreen', '#1E4A2C', .42, 0), gd = mat('CanGreenDark', '#163A22', .5, 0), c = new Part('Watering_Can', .006);
  c.cyl([0, 0, .055], .055, .11, g, { segs: 20 }); c.cyl([0, 0, .112], .052, .006, gd, { segs: 20 }); c.cyl([0, 0, .004], .057, .008, gd, { segs: 20 });
  c.path([[0, .05, .05], [0, .068, .13], [0, .035, .175], [0, -.02, .17], [0, -.04, .125]], .008, g);        // handle over the top
  c.rod([0, -.045, .025], [0, -.165, .12], .009, g, 10);                                                    // spout, angled up
  c.sphere([0, -.172, .126], .02, gd, { scale: [1, .45, 1], segs: 12, rings: 6 });                         // the rose, with its holes
  c.cyl([0, .02, .113], .022, .004, mat('CanCap', '#2E6B3E', .4), { segs: 12 });
  const can = c.build('kitchen', { loc: [2.3, 6.12, .92] }); can.rotation.z = Math.PI * .85;
  regItem('watering_can', can, "Gus's watering can");
  // the kitchen tap's own little stream of water
  REF.kTap = new Part('Kitchen_Tap_Stream').cyl([0, 0, 0], .005, .3, M.Water, { segs: 8 }).build('kitchen', { loc: [1.8, 6.04, .935], shadow: false }); REF.kTap.visible = false;
}
function buildMusicTrunk() {
  const tx = 7.75, ty = 5.62, w = .82, d = .46, hb = .36, lidH = .1;
  const wood = mat('TrunkWood', '#7A4A2A', .6), band = mat('TrunkBand', '#4A2C18', .5), starM = mat('TrunkStar', '#F2C744', .4, .3, { emissive: '#5a4a10', ei: .15 });
  const t = new Part('Star_Trunk', .01), tw = .025, dark = new THREE.MeshBasicMaterial({ color: '#030303' });
  // hollow: a floor and four walls, and inside, a pitch-dark lining
  t.box([0, 0, .015], [w, d, .03], wood);
  t.box([0, -d / 2 + tw / 2, hb / 2], [w, tw, hb], wood); t.box([0, d / 2 - tw / 2, hb / 2], [w, tw, hb], wood);
  t.box([-w / 2 + tw / 2, 0, hb / 2], [tw, d - 2 * tw, hb], wood); t.box([w / 2 - tw / 2, 0, hb / 2], [tw, d - 2 * tw, hb], wood);
  const iw = w - 2 * tw - .002, id = d - 2 * tw - .002;
  t.box([0, 0, .131], [iw, id, .002], dark);      // a false bottom, so things inside are within reach of a puppet's arm
  t.box([0, -id / 2, hb / 2 + .016], [iw, .002, hb - .03], dark); t.box([0, id / 2, hb / 2 + .016], [iw, .002, hb - .03], dark);
  t.box([-iw / 2, 0, hb / 2 + .016], [.002, id, hb - .03], dark); t.box([iw / 2, 0, hb / 2 + .016], [.002, id, hb - .03], dark);
  for (const x of [-.3, .3]) for (const sy of [-1, 1]) t.box([x, sy * (d / 2 + .003), hb / 2], [.05, .006, hb + .004], band);   // the bands, outside only
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) t.box([sx * (w / 2 - .02), sy * (d / 2 - .02), .02], [.05, .05, .045], M.Brass);
  t.box([0, -d / 2 - .006, hb - .03], [.06, .012, .05], M.Brass);
  for (const sx of [-1, 1]) t.box([sx * (w / 2 + .004), 0, hb * .6], [.012, .12, .03], M.Brass);   // side handles
  t.build('bedroom', { loc: [tx, ty, 0] });
  // stars painted on the front and the lid
  const addStars = (parent, pts, plane) => { for (const [x, y, z, r] of pts) { const g = new THREE.Mesh(new THREE.ShapeGeometry(starShape(r)), starM); g.position.set(x, y, z); if (plane === 'front') g.rotation.x = Math.PI / 2; parent.add(g); } };
  const front = new THREE.Group(); front.position.set(tx, ty - d / 2 - .002, 0); COLL.bedroom.add(front);
  addStars(front, [[-.18, 0, .12, .035], [.05, 0, .2, .045], [.2, 0, .09, .028], [-.05, 0, .07, .022], [.32, 0, .24, .02], [-.33, 0, .22, .025]], 'front');
  // the lid, hinged at the back
  const pivot = new THREE.Group(); pivot.position.set(tx, ty + d / 2, hb); COLL.bedroom.add(pivot);
  const lid = new Part('Trunk_Lid', .01); lid.box([0, -d / 2, lidH / 2], [w + .01, d + .01, lidH], wood); for (const x of [-.3, .3]) lid.box([x, -d / 2, lidH / 2], [.05, d + .018, lidH + .004], band);
  lid.box([0, -d / 2, -.001], [w - 2 * tw, d - 2 * tw, .002], dark);      // dark under the lid too
  lid.build('bedroom', { parent: pivot });
  const lidStars = new THREE.Group(); lidStars.position.set(0, -d / 2, lidH + .003); pivot.add(lidStars);
  addStars(lidStars, [[-.25, .05, 0, .04], [0, -.08, 0, .05], [.22, .1, 0, .035], [.1, .12, 0, .02], [-.1, .14, 0, .025], [.32, -.12, 0, .022], [-.34, -.1, 0, .03]], 'top');
  // a little round SWoW Music sticker on the front, slapped on slightly askew
  { const tex = new THREE.TextureLoader().load(SWOW_STICKER); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const st = new THREE.Mesh(new THREE.CircleGeometry(.055, 40), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .45 }));
    st.position.set(.25, -.002, .2); st.rotation.set(Math.PI / 2, 0, 0); st.rotateZ(-.24); front.add(st); }
  REF.trunk = { pivot, open: 0, target: 0, x: tx, y: ty };
  // what's inside
  const ukeW = ukePart('Uke_Wendell', mat('KoaWood', '#A8662E', .45), mat('KoaTop', '#C88A4A', .4), M.Ivory).build('bedroom', { loc: [tx - .19, ty - .04, .2] });
  ukeW.rotation.z = .08; regItem('uke_w', ukeW, "Wendell's ukulele");
  const ukeG = ukePart('Uke_Gus', mat('UkeRed', '#C8343B', .35), mat('UkeSun', '#F2C744', .35), M.Ivory).build('bedroom', { loc: [tx - .19, ty + .1, .23] });
  ukeG.rotation.z = -.06; regItem('uke_g', ukeG, "Gus's ukulele");
  const bk = new Part('Uke_Booklet', .002); bk.box([0, 0, .004], [.15, .21, .008], M.Ivory);
  const bookG = bk.build('bedroom', { loc: [tx + .25, ty - .08, .185] });
  const bc = new THREE.Mesh(new THREE.PlaneGeometry(.148, .208), new THREE.MeshStandardMaterial({ map: bookletTexture(), roughness: .8 })); bc.position.set(0, 0, .0087); bookG.add(bc);
  regItem('uke_book', bookG, 'the ukulele booklet');
  const sh = new Part('Sheet_Music'); sh.box([0, 0, .002], [.15, .2, .003], M.Ivory);
  const shG = sh.build('bedroom', { loc: [tx + .25, ty + .12, .185] });
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(.148, .198), new THREE.MeshStandardMaterial({ map: sheetTexture('twinkle'), roughness: .9 })); sc.position.set(0, 0, .0037); shG.add(sc);
  REF.sheet = { mat: sc.material, tex: { twinkle: sc.material.map, early: sheetTexture('early') } };
  for (const k of Object.keys(SONGBOOK)) REF.sheet.tex[k] = songSheet(k);
  regItem('sheet_music', shG, 'the sheet music');
  // a music stand each, folded up in the closet on either side of the trunk
  buildMusicStand('stand_w', "Wendell's music stand", mat('StandBlack', '#26272B', .45, .55), .9, [7.2, 5.66]);
  buildMusicStand('stand_g', "Gus's music stand", mat('StandRed', '#C8343B', .4, .35), .76, [8.3, 5.66]);
  buildAutotuneMic(tx, ty); buildPocketMic(tx, ty);      // autotune.js: folded up in the trunk, for singing
}
// a classic folding music stand: three legs, a tube, and a desk that leans back a little, with a lip for the book.
// The desk faces -y (toward whoever is reading). Its origin is on the floor, under the tube.
const STAND_TILT = .35;
function buildMusicStand(key, label, m, H, [x, y]) {
  const p = new Part('Music_Stand_' + key, .004);
  for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + Math.PI / 2; p.rod([Math.cos(a) * .14, Math.sin(a) * .14, .005], [0, 0, .24], .007, m, 6); }
  p.cyl([0, 0, .24], .014, .05, m, { segs: 10 });                                   // the collar
  p.rod([0, 0, .24], [0, 0, H - .08], .009, m, 8);                                   // the tube
  p.box([0, 0, H], [.34, .008, .24], m, [-STAND_TILT * 57.3, 0, 0]);                 // the desk, leaning back
  const lipY = -Math.sin(STAND_TILT) * .12 - .02, lipZ = H - Math.cos(STAND_TILT) * .12;
  p.box([0, lipY, lipZ], [.34, .045, .008], m);                                      // the lip the book sits on
  const g = p.build('bedroom', { loc: [x, y, 0] }); g.userData.deskH = H;
  regItem(key, g, label);
}

const SWOW_STICKER = 'data:image/png;base64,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';
