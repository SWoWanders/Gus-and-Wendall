// ============================================================================
// LETTERS: the Thimblewhistles' letter on a leaf (too small for Gus to read, so Fennel reads it out), and Gus's
// letter back: notepaper and a pen from a kitchen drawer, written at the coffee table, handed in at the window.
// ============================================================================
const LET = { cx: EXT_T / 2 + (2.55 - EXT_T / 2) / 5 * 4.5, out: 0, stand: [0, 5.5], table: V(2.55, 1.58, .442), tableStand: [2.55, 1.27] };
LET.stand[0] = LET.cx;
const NOTE = { W: .15, H: .11, cw: 512, ch: 376, lines: ['Dear Thimblewhistles,', 'You are the best', 'neighbours.', '          Love, Gus'] };

function buildLetters() {
  // ---- the drawer: its front matches the others; it slides out on its own, with notepaper and a pen inside ----
  const yw = D - EXT_T / 2, yf = yw - .58 - .011, w = (2.55 - EXT_T / 2) / 5, gap = .008, dw = w - gap;
  const dr = new THREE.Group(); dr.position.set(LET.cx, yf, 0); COLL.kitchen.add(dr); LET.drawer = dr; LET.yf = yf;
  const inside = mat('DrawerInside', '#C9A877', .85);
  new Part('Note_Drawer', .002).box([0, 0, .80], [dw, .022, .14], M.Walnut).box([0, -.018, .82], [.1, .012, .012], M.Chrome)
    .box([0, .2, .738], [dw - .04, .38, .01], inside).box([-(dw - .04) / 2, .2, .78], [.01, .38, .08], inside).box([(dw - .04) / 2, .2, .78], [.01, .38, .08], inside)
    .box([0, .39, .78], [dw - .04, .01, .08], inside).build('kitchen', { parent: dr });
  // a pad of notepaper, and the pen lying beside it
  new Part('Note_Pad', .002).box([-.05, .2, .748], [.15, .11, .012], mat('NotePad', '#FBF8EE', .9)).build('kitchen', { parent: dr });
  const pen = new Part('Pen', .002).cyl([0, 0, .006], .0016, .012, M.Black, { segs: 8, r2: .0045 }).cyl([0, 0, .07], .0048, .118, mat('PenBlue', '#2C5BB8', .4), { segs: 10 })
    .cyl([0, 0, .133], .0052, .012, M.Black, { segs: 10 }).box([.006, 0, .11], [.003, .002, .04], M.Chrome).build('kitchen', { parent: dr });
  pen.position.set(.08, .2, .748); pen.rotation.set(0, Math.PI / 2, .3); regItem('pen', pen, 'the pen');
  // the sheet of notepaper Gus writes on (drawn as he writes)
  const { ctx, tex, cv } = canvasTex(NOTE.cw, NOTE.ch); LET.pctx = ctx; LET.ptex = tex;
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(NOTE.W, NOTE.H, .0012), [M.Ivory, M.Ivory, M.Ivory, M.Ivory, new THREE.MeshStandardMaterial({ map: tex, roughness: .9 }), M.Ivory]);
  sheet.position.z = .0006; sheet.castShadow = true;
  const paper = new THREE.Group(); paper.add(sheet); dr.add(paper); paper.position.set(-.05, .2, .755); regItem('letter_paper', paper, 'the letter');
  drawPaper(0);
  // ---- the leaf letter: the biggest leaf the Thimblewhistles could find, written all over in very tiny writing ----
  const lt = canvasTex(256, 160); LET.lctx = lt.ctx; drawLeaf(lt.ctx, 256, 160); lt.tex.needsUpdate = true;
  const sh = new THREE.Shape(); sh.moveTo(-.05, 0); sh.bezierCurveTo(-.03, .032, .02, .03, .05, 0); sh.bezierCurveTo(.02, -.03, -.03, -.032, -.05, 0);
  const lg = new THREE.ShapeGeometry(sh, 14), uv = lg.attributes.uv, pp = lg.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pp.getX(i) + .05) / .1, (pp.getY(i) + .032) / .064);
  const leaf = new THREE.Group(), lm = new THREE.Mesh(lg, new THREE.MeshStandardMaterial({ map: lt.tex, roughness: .7, side: THREE.DoubleSide })); lm.position.z = .002; leaf.add(lm);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.0012, .0016, .02, 5), mat('LeafStem', '#5E7A2E', .8)); stem.rotation.z = Math.PI / 2; stem.position.set(-.058, 0, .002); leaf.add(stem);
  root.add(leaf); leaf.visible = false; regItem('leaf_letter', leaf, 'the leaf letter');
}
function drawLeaf(c, W, H) {
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#6DAA3E'); g.addColorStop(1, '#4F8A2C'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(220,240,180,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.stroke(); c.lineWidth = 1.5;
  for (let i = 1; i < 7; i++) { const x = i * W / 7; c.beginPath(); c.moveTo(x - 18, H / 2); c.quadraticCurveTo(x, H / 2 - 30, x + 14, 18); c.moveTo(x - 18, H / 2); c.quadraticCurveTo(x, H / 2 + 30, x + 14, H - 18); c.stroke(); }
  // the tiniest handwriting: rows of little brown squiggles
  c.strokeStyle = '#4A2E14'; c.lineWidth = .9;
  for (let row = 0; row < 7; row++) { const y = 42 + row * 12; let x = 52 + (row % 2) * 4; const end = W - 52 - Math.abs(row - 3) * 12;
    while (x < end) { const n = 2 + Math.floor(Math.random() * 4); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < n; k++) { c.quadraticCurveTo(x + 1.5, y - 4, x + 3, y); x += 3; } c.stroke(); x += 4; } }
}
// the notepaper, with the first n letters of Gus's letter written on it; returns where the pen is (0..1 across, 0..1 down)
function drawPaper(n) {
  const c = LET.pctx, W = NOTE.cw, H = NOTE.ch; c.fillStyle = '#FBF8EE'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(90,140,210,.35)'; c.lineWidth = 2; for (let y = 86; y < H; y += 62) { c.beginPath(); c.moveTo(18, y); c.lineTo(W - 18, y); c.stroke(); }
  c.strokeStyle = 'rgba(220,90,90,.4)'; c.beginPath(); c.moveTo(44, 0); c.lineTo(44, H); c.stroke();
  c.fillStyle = '#123078'; c.font = "700 50px 'Comic Sans MS', 'Chalkboard SE', 'Segoe Print', cursive"; c.textBaseline = 'alphabetic';
  let left = n, at = [.12, .2];
  NOTE.lines.forEach((ln, i) => { if (left <= 0) return; const s = ln.slice(0, left); left -= ln.length; const y = 80 + i * 62; c.fillText(s, 58, y); at = [(58 + c.measureText(s).width) / W, (y - 10) / H]; });
  // a little heart after his name, once it is all written
  if (n >= NOTE.lines.join('').length) { c.fillStyle = '#E0457B'; c.beginPath(); const x = 58 + c.measureText(NOTE.lines[3]).width + 26, y = 80 + 3 * 62 - 14; c.moveTo(x, y + 8); c.bezierCurveTo(x - 16, y - 6, x - 6, y - 16, x, y - 6); c.bezierCurveTo(x + 6, y - 16, x + 16, y - 6, x, y + 8); c.fill(); }
  LET.ptex.needsUpdate = true; return at;
}
// steer a carried thing so one point of it goes where it should (the pen's tip on the paper, a leaf up to the eyes)
function steerHeld(p, item, localPt, wantFn, gain = .5, lean = .5) {
  const it = ITEMS[item], side = p.holding[1] === item ? 1 : -1, key = side === 1 ? 'reach' : 'reach2';
  const tgt = wantFn().clone(); let on = true;
  const R = p[key] = { side, on: true, grip: 1, target: RW(tgt), lean };
  (async () => { while (on && it.holder === p && p[key] === R && R.on) {
    it.obj.updateWorldMatrix(true, false); const at = root.worldToLocal(it.obj.localToWorld(localPt.clone())), d = wantFn().clone().sub(at);
    d.clampLength(0, .04); tgt.addScaledVector(d, gain);
    { const w = wantFn(), off = tgt.clone().sub(w); if (off.length() > .07) tgt.copy(w.add(off.setLength(.07))); }      // (never wandering far from where it should be)
    p[key].target.copy(RW(tgt)); await sleep(35); } })();
  return () => { on = false; if (p[key]) p[key].on = false; };
}
async function slideDrawer(p, side, to) {
  const dr = LET.drawer; holdOn(p, side, dr, [0, -.03, .82], { grip: .9, lean: .45 }); await handsReady(dr); await sleep(120);
  const from = LET.out, t0 = performance.now(); SFX.click && SFX.click();
  while (performance.now() - t0 < 600) { LET.out = from + (to - from) * Math.min(1, (performance.now() - t0) / 600); dr.position.y = LET.yf - LET.out; await sleep(25); }
  LET.out = to; dr.position.y = LET.yf - to; await sleep(120); letGo(p, side);
}
function planterCam() { if (store.get('cam', 'director') === 'director') { DIRECTOR.set(V(-1.0, 3.36, 2.08), V(-.2, 3.4, 1.7), true); SHOW.camLock = true; KX.cam = true; } }   // into the flower box, the letters front and centre
function drawerCam() { if (store.get('cam', 'director') === 'director') { DIRECTOR.set(V(LET.cx - .8, 5.22, 1.3), V(LET.cx + .05, 5.78, .74), true); SHOW.camLock = true; KX.cam = true; } }
function writeCam() { if (store.get('cam', 'director') === 'director') { DIRECTOR.set(V(2.62, 2.3, 1.0), V(2.55, 1.45, .62), true); SHOW.camLock = true; KX.cam = true; } }
// standing up on edge, its written side toward the garden (and the camera out there): first a quarter turn flat, then stood up
const faceGarden = yaw => new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), yaw).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -Math.PI / 2)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -Math.PI / 2));
const famBy = key => FAMILY.find(f => f.key === key);
// a Thimblewhistle scurries along the flower box (little hops), and later back to their own spot
async function famGo(key, y, ms = 900, dx = 0) {
  const f = famBy(key); if (!f) return; if (f.home0 == null) { f.home0 = f.g.position.y; f.homeX = f.g.position.x; }
  const y0 = f.g.position.y, x0 = f.g.position.x, x1 = f.homeX + dx, z0 = f.base.z, t0 = performance.now();
  while (performance.now() - t0 < ms) { const k = Math.min(1, (performance.now() - t0) / ms); f.g.position.y = y0 + (y - y0) * k; f.g.position.x = x0 + (x1 - x0) * k; f.base.z = z0 + Math.abs(Math.sin(k * Math.PI * 4)) * .012; await sleep(25); }
  f.g.position.y = y; f.g.position.x = x1; f.base.z = z0;
}
function famHomeAll() { for (const f of FAMILY) if (f.home0 != null) { f.g.position.y = f.home0; f.g.position.x = f.homeX; } }
// a thing in a Thimblewhistle's hands, held up in front of them
function famHold(key, item, up = 1) {
  const f = famBy(key), it = ITEMS[item]; if (!f || !it) return;
  if (it.holder) it.holder.dropRef(item); it.holder = null;
  f.g.add(it.obj); it.obj.visible = true; it.obj.scale.setScalar(1 / (f.g.scale.x || 1));
  it.obj.position.set(-.012, -.075, f.h * (.55 + .35 * up)); it.obj.quaternion.copy(faceGarden(-f.g.rotation.z));    // held up beside them, the writing toward the garden (and us)
}
// the letters left lying in the flower box, by the yogurt-cup house
function famKeep(item, dy) {
  const it = ITEMS[item]; if (!it) return; if (it.holder && it.holder.dropRef) it.holder.dropRef(item); it.holder = null;
  COLL.ext.add(it.obj); it.obj.scale.set(1, 1, 1); it.obj.position.set(PLANTER.xIn - PLANTER.dep / 2 + .06, 3.62 + dy, PLANTER.zt - .028); it.obj.quaternion.setFromAxisAngle(V(0, 0, 1), .4 + dy * 3);
}
function lettersReset() {
  const lf = ITEMS.leaf_letter; if (lf) { if (lf.holder && lf.holder.dropRef) lf.holder.dropRef('leaf_letter'); lf.holder = null; root.add(lf.obj); lf.obj.visible = false; lf.obj.scale.set(1, 1, 1); }
  const pa = ITEMS.letter_paper; if (pa) { if (pa.holder && pa.holder.dropRef) pa.holder.dropRef('letter_paper'); pa.holder = null; pa.home.parent.add(pa.obj); pa.obj.position.copy(pa.home.pos); pa.obj.quaternion.copy(pa.home.quat); pa.obj.scale.set(1, 1, 1); drawPaper(0); }
  const pn = ITEMS.pen; if (pn && pn.holder !== GUS && pn.holder !== WEN) { pn.holder = null; pn.home.parent.add(pn.obj); pn.obj.position.copy(pn.home.pos); pn.obj.quaternion.copy(pn.home.quat); }
  const f = famBy('Fennel'); if (f) f.g.rotation.z = f.rot0 ?? f.g.rotation.z;
  famHomeAll();
}
async function letterStep(p, step) {
  const G = GUS;
  switch (step) {
    case 'leafup': {      // Sprig and Hazel hold up the leaf between them
      lettersReset(); planterCam(); if (REF.sash && REF.sash.target < 1) { G.play('reach'); REF.sash.target = 1; SFX.hinge('sash'); await sleep(900); }      // window up first
      const lf = ITEMS.leaf_letter, sp = famBy('Sprig'), hz = famBy('Hazel');
      // the two of them carry it over, right in front of Big Gus, and hold it up
      COLL.ext.add(lf.obj); lf.obj.visible = true; const x = sp.base.x - .035, yc = 3.36;
      lf.obj.quaternion.copy(faceGarden(0));
      const carry = (async () => { const t0 = performance.now(), ys = (sp.g.position.y + hz.g.position.y) / 2; while (performance.now() - t0 < 1100) { const k = Math.min(1, (performance.now() - t0) / 1100); lf.obj.position.set(x, ys + (yc - ys) * k, sp.base.z + .03); await sleep(25); } })();
      await Promise.all([famGo('Sprig', yc - .062, 1100, -.04), famGo('Hazel', yc + .062, 1100, -.04), carry]);
      for (let k = 0; k <= 12; k++) { lf.obj.position.set(x, yc, sp.base.z + .03 + k / 12 * .07); await sleep(40); }
      SFX.bubble && SFX.bubble(); return;
    }
    case 'takeleaf': {    // Gus reaches down into the box and takes it
      const lf = ITEMS.leaf_letter; G.look = lf.obj.getWorldPosition(V()).applyMatrix4(_inv(root)); G.reach = { side: 1, on: true, grip: 0, target: lf.obj.getWorldPosition(V()), lean: .45 }; await sleep(700);
      G.take('leaf_letter', 1); G.reach.grip = 1; await sleep(250); G.reach.on = false; await sleep(300); return;
    }
    case 'squint': {      // up close to his eyes... closer... it's no good
      const it = ITEMS.leaf_letter; it.tilt = -1.35; G.emotion = 'thinking';
      const eye = () => { const h = root.worldToLocal(G.headWorld().clone()), f = V(Math.sin(G.heading), -Math.cos(G.heading), 0); return h.addScaledVector(f, .13).add(V(0, 0, -.02)); };
      const stop = steerHeld(G, 'leaf_letter', V(0, 0, 0), eye); let d = .13;
      for (let k = 0; k < 3; k++) { await sleep(600); d -= .025; } await sleep(500); stop(); it.tilt = 0; return;
    }
    case 'fennelreads': { // Gus holds it down to Fennel, who takes it and holds it up to read
      const f = famBy('Fennel'); f.rot0 = f.rot0 ?? f.g.rotation.z;
      await Promise.all([famGo('Sprig', famBy('Sprig').home0 ?? 3.79, 700), famGo('Hazel', famBy('Hazel').home0 ?? 3.89, 800), famGo('Fennel', 3.33, 1000, -.035)]);
      G.reach = { side: 1, on: true, grip: 1, target: RW(V(f.g.position.x, f.g.position.y, f.base.z).add(V(.06, 0, .12))), lean: .45 }; await sleep(800);
      famHold('Fennel', 'leaf_letter', 1); G.reach.on = false; SFX.bubble && SFX.bubble(); await sleep(400); return;
    }
    case 'getpaper': {    // from the kitchen drawer: a sheet of notepaper and the pen
      if (SHOW.planter) await leavePlanter();
      { const lf = ITEMS.leaf_letter, f = famBy('Fennel'); if (lf && f && lf.obj.parent === f.g) { famKeep('leaf_letter', -.07); if (f.rot0 != null) f.g.rotation.z = f.rot0; } famHomeAll(); }
      camFree(); G.hurry = 1.6; await putAwayHeld(G); performLine({ who: 'Gus', say: pickR(['Paper, paper... the kitchen drawer!', 'I need paper. And a pen!']), e: 'excited' }).catch(() => {});
      await goTo(G, 'kMid'); drawerCam(); await G.walkPath([LET.stand]); G.faceToward(LET.cx, 6.2); await sleep(200);
      await slideDrawer(G, 1, .2);
      G.look = LET.drawer.localToWorld(V(0, .2, .75)).applyMatrix4(_inv(root));
      G.reach2 = { side: -1, on: true, grip: 0, target: ITEMS.letter_paper.obj.getWorldPosition(V()), lean: .5 }; await sleep(650); G.take('letter_paper', -1); G.reach2.grip = 1; await sleep(200); G.reach2.on = false;
      G.reach = { side: 1, on: true, grip: 0, target: ITEMS.pen.obj.getWorldPosition(V()), lean: .5 }; await sleep(650); G.take('pen', 1); G.reach.grip = 1; await sleep(200); G.reach.on = false; SFX.click && SFX.click();
      performLine({ who: 'Gus', say: pickR(['A sheet of notepaper, and a pen!', 'Paper. Pen. Perfect!']), e: 'happy' }).catch(() => {});
      await sleep(300); await slideDrawer(G, 1, 0); camFree();
      await goTo(G, 'sofa1'); await G.walkPath([[2.12, 1.2], LET.tableStand]); G.faceToward(LET.table.x, LET.table.y + .5); await sleep(200);
      G.hurry = 1; G.play('reach'); await sleep(350); setDown(G, 'letter_paper', LET.table.clone(), 0); SFX.click && SFX.click(); await sleep(200); return;
    }
    case 'write': {       // the pen on the paper, letter by letter
      await faceFirst(G, LET.table.x, LET.table.y); writeCam(); const G2 = G, total = NOTE.lines.join('').length, P = LET.table; G2.look = P.clone(); G2.emotion = 'thinking';
      let n = 0, at = [.12, .2], lift = 0;
      const want = () => V(P.x + (at[0] - .5) * NOTE.W, P.y + (.5 - at[1]) * NOTE.H, P.z + .0012 + lift);       // the pen's tip right on the paper, at the end of the writing
      const stop = steerHeld(G2, 'pen', V(0, 0, 0), want, .6, .4);
      await sleep(700);
      // the pen on the paper: a word at a time, a little pause between words
      let penSnd = null; const scr = setInterval(() => { if (penSnd) penSnd(); penSnd = null; if (Math.random() < .8 && SFX.pencil) penSnd = SFX.pencil(.32, .55); }, 380);
      while (n < total) { n++; at = drawPaper(n); lift = (n % 3 === 0) ? .006 : 0; const ch = NOTE.lines.join('')[n - 1]; await sleep(ch === ' ' ? 60 : 135); if (NOTE.lines.slice(0, -1).reduce((a, l, i) => (a.push((a[i - 1] || 0) + l.length), a), []).includes(n)) { lift = .02; await sleep(260); } }
      clearInterval(scr); if (penSnd) penSnd(); lift = .03; await sleep(400); stop(); G2.emotion = 'happy'; camFree(); return;
    }
    case 'putpen': {      // pen down beside the paper; the letter picked up
      G.play('reach'); await sleep(300); setDown(G, 'pen', V(LET.table.x + .13, LET.table.y, .445), .3); SFX.click && SFX.click();
      G.reach = { side: 1, on: true, grip: 0, target: RW(LET.table.clone().add(V(0, -.03, .02))), lean: .5 }; await sleep(600); G.take('letter_paper', 1); G.reach.on = false; await sleep(200); return;
    }
    case 'deliver': {     // up at the window, sash up, and the letter handed to Fennel
      if (!ITEMS.letter_paper.holder) G.take('letter_paper', 1);
      await doAction(G, 'visit_planter'); planterCam();
      if (REF.sash) REF.sash.target = 1; SFX.hinge('sash'); await sleep(900);
      const f = famBy('Fennel'); f.rot0 = f.rot0 ?? f.g.rotation.z; await famGo('Fennel', 3.33, 900, -.035);
      G.reach = { side: 1, on: true, grip: 1, target: RW(V(f.g.position.x, f.g.position.y, f.base.z).add(V(.07, 0, .14))), lean: .5 }; await sleep(900);
      famHold('Fennel', 'letter_paper', 1.25); G.reach.on = false; SFX.bubble && SFX.bubble();
      { const lf = ITEMS.leaf_letter; if (lf.obj.parent === famBy('Fennel').g) famKeep('leaf_letter', -.07); }
      await sleep(500); return;
    }
    case 'tidy': {        // the letter is kept by the yogurt-cup house; the window goes down; the pen goes back in its drawer
      famKeep('letter_paper', .06); { const f = famBy('Fennel'); if (f && f.rot0 != null) f.g.rotation.z = f.rot0; } await famGo('Fennel', famBy('Fennel').home0 ?? 3.18, 900);
      if (REF.sash) REF.sash.target = 0; SFX.hinge('sash'); await sleep(700);
      const pn = ITEMS.pen; if (!pn || pn.holder) return;
      camFree(); G.hurry = 1.6; if (SHOW.planter) await leavePlanter();
      await goTo(G, 'sofa1'); await G.walkPath([[2.12, 1.2], LET.tableStand]); G.faceToward(LET.table.x, LET.table.y + .5); G.play('reach'); await sleep(400); G.take('pen', 1);
      performLine({ who: 'Gus', say: pickR(['Pen, pen, back you go.', 'Everything in its right place. Even pens.']), e: 'happy' }).catch(() => {});
      await goTo(G, 'kMid'); drawerCam(); await G.walkPath([LET.stand]); G.faceToward(LET.cx, 6.2); await slideDrawer(G, -1, .2);
      G.reach = { side: 1, on: true, grip: 1, target: LET.drawer.localToWorld(V(.08, .2, .8)), lean: .5 }; await sleep(600); G.putBack('pen'); G.reach.on = false; SFX.click && SFX.click();
      await slideDrawer(G, -1, 0); camFree(); G.hurry = 1;
      return;
    }
  }
}
const _invM = new THREE.Matrix4();
function _inv(o) { o.updateMatrixWorld(true); return _invM.copy(o.matrixWorld).invert(); }
