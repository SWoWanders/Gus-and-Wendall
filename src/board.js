// ============================================================================
// THE FRIDGE WHITEBOARD: a little magnetic dry-erase board on the fridge door, with a black marker clipped to it.
// Anyone can write on it, draw on it, and wipe it clean, in written scripts and in AI-written scenes alike:
//   @board_write "a few words"   @board_draw "star"   @board_erase
// What is on it stays on it (saved), until somebody wipes it.
// ============================================================================
const WB = { W: 512, H: 640, w: .32, h: .4, lines: 0, busy: false, shapes: ['star', 'heart', 'smiley', 'sun', 'house', 'maple leaf', 'check', 'arrow', 'fish', 'flower', 'snowflake', 'canada'] };
function buildWhiteboard() {
  const door = REF.fridgeDoors[1]; if (!door) return;           // the big lower door: it swings open and the board goes with it
  const { cv, ctx, tex } = canvasTex(WB.W, WB.H); WB.cv = cv; WB.ctx = ctx; WB.tex = tex;
  const bx = -.32, bz = .9, by = -.024;
  const g = new THREE.Group(); g.position.set(bx, by, bz); door.add(g); WB.group = g;
  // frame, white board face, a magnet strip on the back
  const fr = new Part('Whiteboard', .003);
  fr.box([0, -.004, 0], [WB.w + .024, .008, WB.h + .024], mat('BoardFrame', '#C9CDD2', .4)).build('kitchen', { parent: g });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(WB.w, WB.h), new THREE.MeshStandardMaterial({ map: tex, roughness: .25, metalness: 0 }));
  face.rotation.x = Math.PI / 2; face.position.set(0, -.0085, 0); g.add(face); WB.face = face;
  // the black dry-erase marker, clipped down the right-hand side
  const mk = new THREE.Group(); const body = new Part('Marker', .002);
  body.cyl([0, 0, 0], .0085, .11, mat('MarkerBlack', '#1C1C1E', .5), { segs: 12 }).cyl([0, 0, .062], .009, .022, mat('MarkerCap', '#111', .4), { segs: 12 }).cyl([0, 0, -.06], .004, .012, M.Chrome, { segs: 8 })
    .build('kitchen', { parent: mk });
  g.add(mk); WB.marker = mk; WB.markerHome = { pos: V(WB.w / 2 + .02, -.02, -.02), quat: new THREE.Quaternion() }; markerHome();
  new Part('Marker_Clip', .002).box([WB.w / 2 + .02, -.012, .03], [.024, .012, .01], mat('BoardFrame', '#C9CDD2', .4)).build('kitchen', { parent: g });
  // the black board eraser, clipped under the bottom edge (felt side toward the board)
  const er = new THREE.Group(), ep = new Part('Board_Eraser', .002);
  ep.box([0, .009, 0], [.1, .012, .04], mat('EraserFelt', '#1E1E22', .95)).box([0, -.006, 0], [.092, .02, .034], mat('EraserBlack', '#2A2A2E', .5)).box([0, -.018, 0], [.06, .006, .014], mat('EraserGrip', '#3A3A40', .45))
    .build('kitchen', { parent: er });
  g.add(er); WB.eraser = er; WB.eraserHome = V(-.07, -.03, -WB.h / 2 - .032); eraserHome();
  new Part('Eraser_Clip', .002).box([-.07, -.016, -WB.h / 2 - .012], [.05, .02, .008], mat('BoardFrame', '#C9CDD2', .4)).build('kitchen', { parent: g });
  wbRender();
}
function eraserHome() { if (!WB.eraser) return; WB.eraser.position.copy(WB.eraserHome); WB.eraser.quaternion.identity(); }
// the eraser in the hand, felt flat on the board at (u, v)
function wbEraserAt(p, u, v) {
  const on = WB.group.worldToLocal(wbWorld(u, v, .021)); WB.eraser.position.copy(on); WB.eraser.quaternion.identity();
  p.reach.target.copy(wbWorld(u, v, .05));
}
function markerHome() { WB.marker.position.copy(WB.markerHome.pos); WB.marker.quaternion.identity(); }
// board units: u 0..1 left to right, v 0..1 top to bottom (as you look at it)
function wbWorld(u, v, out = 0) { const l = V((u - .5) * WB.w, -.0085 - out, (.5 - v) * WB.h); WB.group.updateWorldMatrix(true, false); return l.applyMatrix4(WB.group.matrixWorld); }
const WB_FONT = s => `700 ${s}px "Comic Sans MS", "Chalkboard SE", "Comic Neue", "Segoe Print", "Bradley Hand", cursive`;
function wbClearCanvas() { const c = WB.ctx; c.fillStyle = '#FBFCFD'; c.fillRect(0, 0, WB.W, WB.H); c.strokeStyle = 'rgba(0,0,0,.05)'; c.lineWidth = 2; c.strokeRect(6, 6, WB.W - 12, WB.H - 12); }
function wbWrap(text, size) { const c = WB.ctx; c.font = WB_FONT(size); const words = String(text).split(/\s+/), out = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > WB.W - 56 && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
// redraw everything that is on the board, at once (after a reload)
function wbRender() { wbClearCanvas(); WB.lines = 0; for (const op of MEM.board || []) wbOp(op, null); WB.tex.needsUpdate = true; }
function wbOp(op, reveal) {
  const c = WB.ctx; c.fillStyle = '#16181C'; c.strokeStyle = '#16181C'; c.lineCap = c.lineJoin = 'round';
  if (op.t === 'text') { const size = op.size || 44, rows = wbWrap(op.s, size); c.font = WB_FONT(size);
    for (const r of rows) { const y = 30 + (WB.lines + .8) * size * 1.18; c.textBaseline = 'alphabetic'; c.fillText(r, 28, y); WB.lines++; } return; }
  if (op.t === 'draw') { const pts = wbShape(op.shape, op.cx, op.cy, op.r); c.lineWidth = 7; for (const s of pts) { c.beginPath(); s.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } }
}
// the drawings, as pen strokes (each stroke a list of points, in canvas pixels)
function wbShape(name, cx, cy, r) {
  const P = (a, rr) => [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr], arc = (a0, a1, rr, n = 24, ox = 0, oy = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + ox + Math.cos(a) * rr, cy + oy + Math.sin(a) * rr]; });
  switch (name) {
    case 'star': return [Array.from({ length: 11 }, (_, i) => P(-Math.PI / 2 + i * Math.PI * 4 / 5, r))];
    case 'heart': return [[...Array.from({ length: 30 }, (_, i) => { const t = Math.PI * 2 * i / 29; return [cx + r * .06 * 16 * Math.sin(t) ** 3, cy - r * .06 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; })]];
    case 'smiley': return [arc(0, Math.PI * 2, r, 36), arc(-.2, Math.PI * 2, r * .07, 8, -r * .35, -r * .25), arc(0, Math.PI * 2, r * .07, 8, r * .35, -r * .25), arc(.5, Math.PI - .5, r * .55, 16, 0, r * .05)];
    case 'sun': return [arc(0, Math.PI * 2, r * .45, 28), ...Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return [P(a, r * .62), P(a, r)]; })];
    case 'house': return [[[cx - r * .7, cy + r], [cx - r * .7, cy], [cx, cy - r * .7], [cx + r * .7, cy], [cx + r * .7, cy + r], [cx - r * .7, cy + r]], [[cx - r * .15, cy + r], [cx - r * .15, cy + r * .45], [cx + r * .15, cy + r * .45], [cx + r * .15, cy + r]]];
    case 'check': return [[[cx - r * .7, cy], [cx - r * .2, cy + r * .5], [cx + r * .8, cy - r * .6]]];
    case 'arrow': return [[[cx - r, cy], [cx + r, cy]], [[cx + r * .45, cy - r * .4], [cx + r, cy], [cx + r * .45, cy + r * .4]]];
    case 'fish': return [[...arc(Math.PI * .25, Math.PI * 1.75, r * .6, 20, -r * .1, 0), [cx + r * .85, cy - r * .35], [cx + r * .85, cy + r * .35], arc(Math.PI * .25, 0, r * .6, 2, -r * .1, 0)[0]], arc(0, Math.PI * 2, r * .06, 8, -r * .4, -r * .1)];
    case 'flower': return [...Array.from({ length: 6 }, (_, i) => arc(0, Math.PI * 2, r * .28, 16, Math.cos(i * Math.PI / 3) * r * .38, Math.sin(i * Math.PI / 3) * r * .38 - r * .3)), arc(0, Math.PI * 2, r * .12, 10, 0, -r * .3), [[cx, cy + r * .05], [cx, cy + r]]];
    case 'snowflake': return Array.from({ length: 3 }, (_, i) => { const a = i * Math.PI / 3; return [P(a, r), P(a + Math.PI, r)]; }).concat(Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3, m = P(a, r * .6); return [[m[0] + Math.cos(a + 2.4) * r * .25, m[1] + Math.sin(a + 2.4) * r * .25], m, [m[0] + Math.cos(a - 2.4) * r * .25, m[1] + Math.sin(a - 2.4) * r * .25]]; }));
    case 'maple leaf': case 'canada': {
      // a simple eleven-point maple leaf, like the one on the flag, with its stem
      const L = [[0, -1], [.2, -.62], [.38, -.7], [.32, -.25], [.72, -.5], [.62, -.3], [.88, -.12], [.5, .1], [.56, .3], [.12, .22], [.06, .62], [-.06, .62], [-.12, .22], [-.56, .3], [-.5, .1], [-.88, -.12], [-.62, -.3], [-.72, -.5], [-.32, -.25], [-.38, -.7], [-.2, -.62], [0, -1]];
      return [L.map(([x, y]) => [cx + x * r, cy + y * r]), [[cx, cy + .62 * r], [cx, cy + r]]];
    }
  }
  return [arc(0, Math.PI * 2, r, 30)];
}
// the hand holds the marker while it works: the tip is where the ink goes
function wbHand(p, u, v, press = true) {
  const tip = wbWorld(u, v, press ? .004 : .03), back = wbWorld(u, v, .12);
  if (!p.reach || !p.reach.on) p.reach = { side: 1, on: true, grip: 1, target: tip.clone(), lean: .25 }; else { p.reach.target.copy(tip); p.reach.grip = 1; }
  // the marker, tip on the board, body toward the hand
  const lt = WB.group.worldToLocal(tip.clone()), lb = WB.group.worldToLocal(back.clone());
  WB.marker.position.copy(lt).lerp(lb, .45); WB.marker.quaternion.setFromUnitVectors(V(0, 0, -1), lt.clone().sub(lb).normalize());
}
async function wbApproach(p) {
  if (p.held() && typeof putAwayHeld === 'function') await putAwayHeld(p);   // put things down before picking up the marker
  const at = wbWorld(.5, .55); const a = root.worldToLocal(at.clone());
  if (Math.hypot(p.pos().x - (a.x + .2), p.pos().y - (a.y - .4)) > .2) { if (typeof goTo === 'function') await goTo(p, 'fridge'); await p.walkPath([[a.x + .2, a.y - .4]]); }
  p.faceToward(a.x, a.y); p.look = a;
  // a three-quarter view from the side, so the board is not hidden behind whoever is writing
  if (store.get('cam', 'director') === 'director') { const b = root.worldToLocal(wbWorld(.5, .5)); DIRECTOR.set(V(b.x - .78, b.y - .3, b.z + .2), V(b.x - .05, b.y, b.z - .02), false); SHOW.camLock = true; WB.cam = true; }
  await sleep(250);
  p.play('reach'); await sleep(350); SFX.click();                                  // unclip the marker
}
async function wbDone(p) { p.reach && (p.reach.on = false); markerHome(); SFX.click(); WB.busy = false; p.look = null; await sleep(500); if (WB.cam) { SHOW.camLock = false; WB.cam = false; } }
// is what's on the board left over from before? (things written earlier in this same story can stay, so a list can grow)
function wbStale() { return WB.lines > 0 && (!SHOW.story || WB.stamp !== SHOW.story); }
async function wbWrite(p, text) {
  text = String(text || '').replace(/["“”]/g, '').trim().slice(0, 60); if (!text || WB.busy || !WB.ctx) return;
  WB.busy = true;
  const size = text.length > 26 ? 38 : 44, rows = wbWrap(text, size);
  await wbApproach(p);
  // something already up there from before (or no room left): wipe it clean first, then write
  if (wbStale() || WB.lines + rows.length > Math.floor((WB.H - 60) / (size * 1.18))) await wbErase(p, true);
  // write it out letter by letter, the hand moving along each line with a little handwriting wobble
  const c = WB.ctx; c.font = WB_FONT(size);
  for (const r of rows) {
    const y = 30 + (WB.lines + .8) * size * 1.18, wTot = c.measureText(r).width, t0 = performance.now(), ms = 260 + r.length * 120;
    const penSnd = SFX.pencil ? SFX.pencil(ms / 1000, .5, 1.2) : null;         // the marker squeaking along the line
    const off = document.createElement('canvas'); off.width = WB.W; off.height = Math.ceil(size * 1.4); const oc = off.getContext('2d'); oc.font = WB_FONT(size); oc.fillStyle = '#16181C'; oc.fillText(r, 28, size * 1.05);
    let shown = 0;
    while (true) {
      const k = Math.min(1, (performance.now() - t0) / ms), x = 28 + wTot * k;
      if (x > shown) { c.drawImage(off, shown, 0, x - shown + 1, off.height, shown, y - size * 1.05, x - shown + 1, off.height); shown = x; WB.tex.needsUpdate = true; }
      wbHand(p, x / WB.W, (y - size * .3 + Math.sin(k * r.length * 2.2) * size * .18) / WB.H);
      if (k >= 1) break; await sleep(40);
    }
    if (penSnd) penSnd(); WB.lines++; wbHand(p, (28 + wTot) / WB.W, (y - size * .3) / WB.H, false); await sleep(150);
  }
  MEM.board = [...(MEM.board || []), { t: 'text', s: text, size }]; saveMem(); WB.stamp = SHOW.story || null;
  await wbDone(p);
}
async function wbDraw(p, shape) {
  shape = String(shape || '').toLowerCase().replace(/["“”]/g, '').trim(); if (!WB.shapes.includes(shape)) shape = 'star';
  if (WB.busy || !WB.ctx) return; WB.busy = true;
  await wbApproach(p);
  const free = WB.H - (30 + WB.lines * 44 * 1.18) - 30, r = Math.min(110, free / 2 - 10);
  if (wbStale() || r < 50) await wbErase(p, true);                       // old things up there, or no room: wipe first
  const R = Math.min(110, (WB.H - (30 + WB.lines * 44 * 1.18) - 30) / 2 - 10), cx = WB.W / 2, cy = 30 + WB.lines * 44 * 1.18 + R + 18;
  const c = WB.ctx; c.strokeStyle = '#16181C'; c.lineWidth = 7; c.lineCap = c.lineJoin = 'round';
  for (const s of wbShape(shape, cx, cy, R)) {
    wbHand(p, s[0][0] / WB.W, s[0][1] / WB.H, false); await sleep(160);
    let segs = 0; for (let i = 1; i < s.length; i++) segs += Math.max(1, Math.ceil(Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]) / 14));
    const penSnd = SFX.pencil ? SFX.pencil(segs * .034 + .1, .5, 1.2) : null;
    for (let i = 1; i < s.length; i++) {
      const [x0, y0] = s[i - 1], [x1, y1] = s[i], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 14));
      for (let j = 1; j <= n; j++) { const a = (j - 1) / n, b = j / n; c.beginPath(); c.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a); c.lineTo(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b); c.stroke(); WB.tex.needsUpdate = true;
        wbHand(p, (x0 + (x1 - x0) * b) / WB.W, (y0 + (y1 - y0) * b) / WB.H); await sleep(28); }
    }
    if (penSnd) penSnd(); wbHand(p, s[s.length - 1][0] / WB.W, s[s.length - 1][1] / WB.H, false); await sleep(120);
  }
  WB.stamp = SHOW.story || null; MEM.board = [...(MEM.board || []), { t: 'draw', shape, cx, cy, r: R }]; WB.lines += Math.ceil((R * 2 + 30) / (44 * 1.18)); saveMem();
  await wbDone(p);
}
// wipe it clean with the board eraser: back and forth, top to bottom
async function wbErase(p, inline = false) {
  if (!WB.ctx || (WB.busy && !inline)) return; WB.busy = true;
  if (!inline) await wbApproach(p); else { p.reach && (p.reach.on = false); markerHome(); }
  const c = WB.ctx, rows = 6, band = WB.H / rows;
  // unclip the eraser from under the board
  p.reach = { side: 1, on: true, grip: 0, target: WB.group.localToWorld(WB.eraserHome.clone().add(V(0, -.05, 0))), lean: .25 }; await sleep(450);
  p.reach.grip = 1; SFX.click && SFX.click(); await sleep(200);
  { const from = WB.eraser.position.clone(), to = WB.group.worldToLocal(wbWorld(.1, .5 / rows, .021));   // carry it up onto the board
    for (let k = 1; k <= 10; k++) { WB.eraser.position.lerpVectors(from, to, k / 10); p.reach.target.copy(WB.group.localToWorld(WB.eraser.position.clone().add(V(0, -.03, 0)))); await sleep(30); } }
  for (let i = 0; i < rows; i++) {
    for (let k = 0; k <= 10; k++) {
      const u = i % 2 ? 1 - k / 10 : k / 10, v = (i + .5) / rows; wbEraserAt(p, .1 + u * .8, v);
      c.fillStyle = 'rgba(251,252,253,.75)'; c.fillRect(i % 2 ? WB.W * (1 - (k + 1) / 10) : WB.W * (k / 10) - 20, i * band - 6, WB.W / 10 + 40, band + 12); WB.tex.needsUpdate = true;
      await sleep(30);
    }
  }
  wbClearCanvas(); WB.tex.needsUpdate = true; WB.lines = 0; MEM.board = []; saveMem();
  // and clip it back
  p.reach.target.copy(WB.group.localToWorld(WB.eraserHome.clone().add(V(0, -.05, 0)))); await sleep(350); eraserHome(); p.reach.grip = 0;
  if (typeof SFX !== 'undefined' && SFX.click) SFX.click();
  if (!inline) { p.reach.on = false; WB.busy = false; p.look = null; if (WB.cam) { SHOW.camLock = false; WB.cam = false; } }
}
// what is on the board, in words (for the AI writers)
const boardWords = () => (MEM.board || []).length ? 'the fridge whiteboard says: ' + MEM.board.map(o => o.t === 'text' ? `"${o.s}"` : `(a drawing of a ${o.shape})`).join(', ') : 'the fridge whiteboard is blank';
