// ============================================================================
// THE CHRISTMAS TREE (tree.js)
// A little 1960s knock-down tree, the kind that lives in a long narrow box: a green-painted wooden pole in two halves
// with drilled holes in rows, a folding metal X stand, a plain wooden spike for the top, and wire branches with vinyl
// needles. Each branch has a dab of paint on its stem that matches a dot beside its row of holes:
//   WHITE (top, shortest), RED, YELLOW, BLUE, BLACK (bottom, longest). They go in bottom-up and come out top-down.
// Who does what (from Stephen's skit guide): Wendell is the sorter and the holder (stage left); Gus is the builder and
// inserter (stage right). The pole is always between them; hand-offs go across the front of the pole, stem first.
//
// When it happens (Ottawa time):
//   December 1 to 24, and the tree isn't up yet ... the next Puttering Time is putting up the tree
//   December 25 to January 6 ......................... the tree stands by the window (if they missed putting it up on
//                                                       screen, it's simply already up)
//   January 7 onward, tree still up .................. the next Puttering Time is packing it away, in exact reverse
//   Christmas morning ................................ Gus's present for Wendell is opened (see xmasGiftSkit)
// Wendell's present (Gus's gift, wrapped and propped under the tree) is the album "A Teaspoon Christmas"; it is not on
// the record shelf until he has unwrapped it.
// Previews: ?preview=tree (putting it up), ?preview=treedown (packing it away), ?preview=gift (Christmas morning).
// ============================================================================
const TR_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// the rows, bottom to top (the order they go in)
const TR_ROWS = [
  { key: 'black', name: 'black', col: '#151515', n: 6, z: .20, len: .25, r: .036, el: .10 },
  { key: 'blue', name: 'blue', col: '#2D5DB8', n: 5, z: .295, len: .20, r: .032, el: .13 },
  { key: 'yellow', name: 'yellow', col: '#E9C234', n: 5, z: .41, len: .155, r: .028, el: .17 },
  { key: 'red', name: 'red', col: '#C4302A', n: 4, z: .505, len: .11, r: .024, el: .21 },
  { key: 'white', name: 'white', col: '#F4F0E4', n: 3, z: .595, len: .07, r: .02, el: .27 }];
const TR_POLE_R = .018, TR_SEAT = .012, TR_JOIN = .35, TR_TOP = .68;
const TREE = {
  built: false, g0: null, g: null, branches: [], follow: [], fast: 1,
  build: [2.6, 3.45],                  // where it's put together: the open floor between the sofa and the bar stools
  marks: { Wendell: [3.04, 3.47], Gus: [2.18, 3.47] },
  spot: [.31, 2.95],                    // where it lives: against the west wall, between the window and the sofa
  box: [2.0, 4.37, .80],                // the box, on the peninsula in front of Gus's stool
  piles: [2.42, 2.52, 2.62, 2.72, 2.82], pileY: 4.31,
  wenCounter: [2.72, 3.99], gusStool: [2.0, 3.95],
  closet: [7.75, 4.45], solid: null, occBase: null
};
// ---- the date ----
function trNow() { const o = ottawaNow(), y = +String(o.date).slice(0, 4), m = TR_MONTHS.indexOf(o.month); return { o, y, m, d: o.day, sy: m === 11 ? y : y - 1 }; }
function treeIsUp() { const t = trNow(), T = MEM.tree; return !!(T && T.up && T.sy === t.sy && (t.m === 11 || t.m === 0)); }
// what the tree should be doing now: 'build' (put it up at the next Puttering Time), 'pack' (take it down), or null
function treeDue() {
  if (TREE.preview) return null;
  const t = trNow(), up = treeIsUp();
  if (t.m === 11 && t.d < 25 && !up) return 'build';
  if (t.m === 0 && t.d >= 7 && up) return 'pack';
  return null;
}
// the album is Wendell's once he has opened it (or, for anyone tuning in later, from Boxing Day 2026 on)
function xmasAlbumOwned() { if (TREE.preview === 'gift' && !TREE.giftOpenedNow) return false; if (MEM.xmasAlbum) return true; const t = trNow(); return t.y > 2026 || (t.y === 2026 && t.m === 11 && t.d >= 26); }
function giftWaiting() { return treeIsUp() && !xmasAlbumOwned(); }
function sleepsToChristmas() { const t = trNow(); if (t.m !== 11 || t.d >= 25) return 0; return 25 - t.d; }

// ============================================================================
// THE PIECES
// ============================================================================
function trCanvasMat(w, h, draw, o = {}) { const { ctx, tex } = canvasTex(w, h); draw(ctx, w, h); tex.anisotropy = 4; tex.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: tex, roughness: o.rough ?? .8, ...o.extra }); }
function trMesh(geo, mat, at, rot) { const m = new THREE.Mesh(geo, mat); if (at) m.position.set(...at); if (rot) m.rotation.set(...rot); m.castShadow = true; m.receiveShadow = true; return m; }
const TRM = {};
function treeMaterials() {
  if (TRM.pole) return;
  TRM.pole = new THREE.MeshStandardMaterial({ color: '#2E6B3F', roughness: .55 });
  TRM.hole = new THREE.MeshBasicMaterial({ color: '#0E1A10' });
  TRM.wood = new THREE.MeshStandardMaterial({ color: '#C99E6A', roughness: .7 });
  TRM.metal = new THREE.MeshStandardMaterial({ color: '#B23A2E', roughness: .45, metalness: .35 });
  TRM.brass = new THREE.MeshStandardMaterial({ color: '#C9A64A', roughness: .35, metalness: .6 });
  TRM.wire = new THREE.MeshStandardMaterial({ color: '#4E5A48', roughness: .5, metalness: .4 });
  // vinyl needles: dark green streaks with lighter tips
  TRM.needles = trCanvasMat(128, 64, (c, w, h) => {
    c.fillStyle = '#244B31'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = Math.random() * w, y = Math.random() * h, g = 60 + Math.random() * 60; c.strokeStyle = `rgba(${30 + g * .3},${g + 40},${50 + g * .2},.8)`; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y + (Math.random() - .5) * 3); c.stroke(); }
  }, { rough: .75 });
  TRM.needles.map.wrapS = TRM.needles.map.wrapT = THREE.RepeatWrapping; TRM.needles.map.repeat.set(3, 2);
  TRM.card = new THREE.MeshStandardMaterial({ color: '#C8A570', roughness: .9 });
  TRM.cardIn = new THREE.MeshStandardMaterial({ color: '#B8935E', roughness: .95, side: THREE.DoubleSide });
  TRM.tissue = new THREE.MeshStandardMaterial({ color: '#FBF7EE', roughness: 1, side: THREE.DoubleSide });
  // the lid: an old printed label (an invented brand)
  TRM.lid = trCanvasMat(512, 160, (c, w, h) => {
    c.fillStyle = '#E9DDC2'; c.fillRect(0, 0, w, h); c.fillStyle = '#B3372E'; c.fillRect(0, 0, w, 22); c.fillRect(0, h - 22, w, 22);
    c.fillStyle = '#2E6B3F'; for (let x = 10; x < w; x += 26) { c.beginPath(); c.moveTo(x, 18); c.lineTo(x + 8, 4); c.lineTo(x + 16, 18); c.fill(); }
    c.save(); c.translate(w * .5, h * .47); c.fillStyle = '#B3372E'; c.font = 'italic 800 44px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Parlour Pine', 0, 0); c.restore();
    txt(c, 'DELUXE KNOCK-DOWN CHRISTMAS TREE  ·  3 FT  ·  NO TOOLS NEEDED', w / 2, h * .76, 15, '#2E3A2A', 700);
    c.fillStyle = '#2E6B3F'; for (const s of [-1, 1]) { c.beginPath(); const x = w / 2 + s * 200; c.moveTo(x, 40); c.lineTo(x - 22, 98); c.lineTo(x + 22, 98); c.fill(); c.fillStyle = '#7A4A22'; c.fillRect(x - 4, 98, 8, 10); c.fillStyle = '#2E6B3F'; }
  });
  TRM.side = trCanvasMat(512, 64, (c, w, h) => { c.fillStyle = '#C8A570'; c.fillRect(0, 0, w, h); txt(c, 'PARLOUR PINE  ·  THIS SIDE UP  ↑', w / 2, h / 2, 22, 'rgba(120,40,30,.75)', 800); });
  // Gus's wrapping paper: red, with little white snowflakes and tiny gold teacups (for Wendell)
  TRM.paper = trCanvasMat(256, 256, (c, w, h) => {
    c.fillStyle = '#B52A2A'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = i * 64 + (j % 2) * 32 + 16, y = j * 64 + 18;
      c.strokeStyle = '#FFF6EA'; c.lineWidth = 2; for (let a = 0; a < 3; a++) { const r = 9, an = a * Math.PI / 3; c.beginPath(); c.moveTo(x - Math.cos(an) * r, y - Math.sin(an) * r); c.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); c.stroke(); }
      const cx = x + 28, cy = y + 34; c.fillStyle = '#E8C25A'; c.beginPath(); c.moveTo(cx - 8, cy - 5); c.lineTo(cx + 8, cy - 5); c.quadraticCurveTo(cx + 7, cy + 6, cx, cy + 6); c.quadraticCurveTo(cx - 7, cy + 6, cx - 8, cy - 5); c.fill();
      c.strokeStyle = '#E8C25A'; c.lineWidth = 2; c.beginPath(); c.arc(cx + 9, cy - 1, 3, -1.2, 1.2); c.stroke();
    }
  }, { rough: .55 });
  TRM.paper.map.wrapS = TRM.paper.map.wrapT = THREE.RepeatWrapping;
  TRM.ribbon = new THREE.MeshStandardMaterial({ color: '#E2B33C', roughness: .35, metalness: .3 });
  TRM.tag = trCanvasMat(256, 128, (c, w, h) => { c.fillStyle = '#FFFBF0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#B52A2A'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = '#3A2A20'; c.font = 'italic 700 34px Georgia, serif'; c.textAlign = 'center'; c.fillText('To Wendell,', w / 2, 52); c.font = '700 30px "Comic Sans MS", system-ui, sans-serif'; c.fillText('love Gus ♥', w / 2, 96); });
  TRM.dab = {}; for (const R of TR_ROWS) TRM.dab[R.key] = new THREE.MeshStandardMaterial({ color: R.col, roughness: .5 });
}
// one branch: a wire stem (with its paint dab) and a bottle-brush of needles, lying along +x from the hole
function makeBranch(R) {
  const g = new THREE.Group(); g.name = 'Branch_' + R.key;
  const stem = trMesh(new THREE.CylinderGeometry(.0024, .0024, .055, 6), TRM.wire, [.0, 0, 0], [0, 0, Math.PI / 2]); g.add(stem);
  g.add(trMesh(new THREE.SphereGeometry(.0072, 10, 8), TRM.dab[R.key], [.016, 0, 0]));          // the paint dab
  const brush = new THREE.Group(); brush.position.x = .026; g.add(brush);
  const L = R.len - .026, bg = new THREE.CylinderGeometry(R.r * .45, R.r, L, 9, 1, false); bg.rotateZ(-Math.PI / 2); bg.translate(L / 2, 0, 0);
  brush.add(trMesh(bg, TRM.needles));
  const tip = trMesh(new THREE.SphereGeometry(R.r * .45, 8, 6), TRM.needles, [L, 0, 0]); brush.add(tip);
  if (R.len >= .15) for (const s of [-1, 1]) {          // two little side sprigs on the longer branches
    const l2 = L * .38, sg = new THREE.CylinderGeometry(R.r * .3, R.r * .55, l2, 7); sg.rotateZ(-Math.PI / 2); sg.translate(l2 / 2, 0, 0);
    const sp = trMesh(sg, TRM.needles); sp.position.x = L * .45; sp.rotation.z = s * .65; brush.add(sp);
  }
  g.userData = { R, brush, fl: .4 };
  treeFluff(g, .4);
  return g;
}
// fluff: 0.4 is squashed flat (as they come out of the box), 1 is spread right out
function treeFluff(br, k) { br.userData.fl = k; br.userData.brush.scale.set(1, .55 + .45 * k, .3 + .7 * k); }
// the X stand: two flat bars (one folds round to make the X), feet, and a socket in the middle
function makeStand() {
  const g = new THREE.Group(); g.name = 'Tree_Stand';
  const bar = () => { const b = new THREE.Group(); b.add(trMesh(new THREE.BoxGeometry(.28, .022, .008), TRM.metal, [0, 0, .006])); for (const s of [-1, 1]) b.add(trMesh(new THREE.CylinderGeometry(.012, .012, .006, 10), TRM.wire, [s * .135, 0, .003], [Math.PI / 2, 0, 0])); return b; };
  const a = bar(), b = bar(); b.position.z = .008; g.add(a, b); g.userData.fold = b;
  g.add(trMesh(new THREE.CylinderGeometry(.027, .029, .05, 16), TRM.metal, [0, 0, .035], [Math.PI / 2, 0, 0]));
  g.add(trMesh(new THREE.CylinderGeometry(.005, .005, .03, 8), TRM.brass, [.03, 0, .045], [0, 0, Math.PI / 2]));      // thumbscrew
  g.add(trMesh(new THREE.SphereGeometry(.008, 8, 6), TRM.brass, [.047, 0, .045]));
  return g;
}
function standFold(st, k) { st.userData.fold.rotation.z = (1 - k) * 0 + k * Math.PI / 2; }        // 0 folded, 1 an X
// a pole half: its rows of holes and the paint dot beside each row; z0 is where the half starts on the finished pole
function makePoleHalf(z0, z1, rows, ferrule) {
  const g = new THREE.Group(), h = z1 - z0; g.name = 'Tree_Pole';
  g.add(trMesh(new THREE.CylinderGeometry(TR_POLE_R, TR_POLE_R, h, 14), TRM.pole, [0, 0, h / 2], [Math.PI / 2, 0, 0]));
  if (ferrule) g.add(trMesh(new THREE.CylinderGeometry(TR_POLE_R + .004, TR_POLE_R + .004, .03, 14), TRM.brass, [0, 0, h - .012], [Math.PI / 2, 0, 0]));
  for (const R of rows) {
    const ri = TR_ROWS.indexOf(R);
    for (let k = 0; k < R.n; k++) { const a = trHoleA(ri, k), hm = new THREE.Mesh(new THREE.CircleGeometry(.0045, 10), TRM.hole); hm.position.set(Math.cos(a) * (TR_POLE_R + .0006), Math.sin(a) * (TR_POLE_R + .0006), R.z - z0); hm.rotation.set(0, Math.PI / 2, a, 'ZYX'); g.add(hm); }
    const ad = trHoleA(ri, 0) + Math.PI / R.n, dot = trMesh(new THREE.SphereGeometry(.0042, 8, 6), TRM.dab[R.key], [Math.cos(ad) * TR_POLE_R, Math.sin(ad) * TR_POLE_R, R.z - z0 + .012]); g.add(dot);
  }
  return g;
}
function makeSpike() {
  const g = new THREE.Group(); g.name = 'Tree_Spike';
  g.add(trMesh(new THREE.CylinderGeometry(.0075, .0075, .09, 10), TRM.wood, [0, 0, .005], [Math.PI / 2, 0, 0]));
  g.add(trMesh(new THREE.ConeGeometry(.012, .05, 12), TRM.wood, [0, 0, .075], [Math.PI / 2, 0, 0]));
  return g;
}
// the box (open, origin at the middle of its floor, long side along x) and its lid; the tissue lies on top of everything
const TR_BOX = [.5, .14, .09];
function makeBox() {
  const g = new THREE.Group(); g.name = 'Tree_Box'; const [L, W, H] = TR_BOX, t = .004;
  g.add(trMesh(new THREE.BoxGeometry(L, W, t), TRM.cardIn, [0, 0, t / 2]));
  for (const s of [-1, 1]) { g.add(trMesh(new THREE.BoxGeometry(L, t, H), [TRM.card, TRM.card, TRM.card, TRM.card, TRM.side, TRM.side], [0, s * (W / 2 - t / 2), H / 2], [0, 0, s < 0 ? 0 : Math.PI])); g.add(trMesh(new THREE.BoxGeometry(t, W, H), TRM.card, [s * (L / 2 - t / 2), 0, H / 2])); }
  return g;
}
function makeLid() {
  const g = new THREE.Group(); g.name = 'Tree_Lid'; const [L, W] = TR_BOX, H = .035, t = .004, Lw = L + .012, Ww = W + .012;
  g.add(trMesh(new THREE.BoxGeometry(Lw, Ww, t), [TRM.card, TRM.card, TRM.card, TRM.card, TRM.lid, TRM.cardIn], [0, 0, H - t / 2]));
  for (const s of [-1, 1]) { g.add(trMesh(new THREE.BoxGeometry(Lw, t, H), TRM.card, [0, s * Ww / 2, H / 2])); g.add(trMesh(new THREE.BoxGeometry(t, Ww, H), TRM.card, [s * Lw / 2, 0, H / 2])); }
  return g;        // (origin at the bottom of its rim)
}
function makeTissue() {
  const geo = new THREE.PlaneGeometry(.47, .13, 14, 5), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, (Math.random() - .5) * .008 + Math.sin(p.getX(i) * 40) * .003);
  geo.computeVertexNormals(); const m = trMesh(geo, TRM.tissue); m.name = 'Tree_Tissue'; const g = new THREE.Group(); g.add(m); return g;
}
// Gus's present: an LP-sized flat parcel (the album jacket sits inside it until it's opened)
const TR_GIFT = [.316, .316, .022];
function makeGift() {
  const g = new THREE.Group(); g.name = 'Gift_For_Wendell'; const [w, h, d] = TR_GIFT;
  const halves = [];
  for (const s of [-1, 1]) { const m = trMesh(new THREE.BoxGeometry(w / 2, h, d), TRM.paper, [s * w / 4, 0, 0]); g.add(m); halves.push(m); }
  const rib = new THREE.Group(); rib.add(trMesh(new THREE.BoxGeometry(w + .002, .03, d + .003), TRM.ribbon), trMesh(new THREE.BoxGeometry(.03, h + .002, d + .003), TRM.ribbon));
  const bow = new THREE.Group(); bow.position.z = d / 2 + .004;
  for (const s of [-1, 1]) { const loop = trMesh(new THREE.TorusGeometry(.028, .008, 6, 16), TRM.ribbon, [s * .03, 0, .006], [0, s * .5, 0]); loop.scale.set(1, .6, 1); bow.add(loop); }
  bow.add(trMesh(new THREE.SphereGeometry(.012, 10, 8), TRM.ribbon, [0, 0, .006]));
  const tag = trMesh(new THREE.PlaneGeometry(.09, .045), TRM.tag, [.09, -.1, d / 2 + .0035], [0, 0, -.25]);
  g.add(rib, bow, tag);
  g.userData = { halves, rib, bow, tag };
  return g;          // lies in its own xy plane, front (bow) toward +z
}
function treeBuild() {
  if (TREE.built) return; treeMaterials();
  const g0 = TREE.g0 = new THREE.Group(); g0.name = 'Christmas_Tree_Things'; root.add(g0);
  TREE.stand = makeStand(); TREE.poleA = makePoleHalf(TR_SEAT, TR_JOIN, TR_ROWS.slice(0, 2), true); TREE.poleB = makePoleHalf(TR_JOIN, TR_TOP, TR_ROWS.slice(2), false);
  TREE.spike = makeSpike(); TREE.boxG = makeBox(); TREE.lid = makeLid(); TREE.tissue = makeTissue(); TREE.gift = makeGift();
  TREE.branches = [];
  TR_ROWS.forEach((R, ri) => { for (let k = 0; k < R.n; k++) { const b = makeBranch(R); b.userData.ri = ri; b.userData.k = k; TREE.branches.push(b); } });
  TREE.g = new THREE.Group(); TREE.g.name = 'Christmas_Tree'; g0.add(TREE.g);
  for (const o of [TREE.stand, TREE.poleA, TREE.poleB, TREE.spike, TREE.boxG, TREE.lid, TREE.tissue, TREE.gift, ...TREE.branches]) g0.add(o);
  // the bow ends up on Gus's head on Christmas morning
  TREE.built = true; treeHideAll();
}
function treeHideAll() { if (!TREE.built) return; for (const o of TREE.g0.children) o.visible = false; TREE.g.visible = true; for (const o of TREE.g.children) o.visible = false; }

// ============================================================================
// POSES (all in the frame of the flat: x east, y north, z up)
// ============================================================================
const trQ = (x, y, z, ord = 'ZYX') => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, ord));
const trP = (p, q) => ({ p: Array.isArray(p) ? V(...p) : p.clone(), q: q.clone() });
function trHoleA(ri, k) { const R = TR_ROWS[ri]; return k / R.n * Math.PI * 2 + ri * .55; }
// a hole's pose on the tree, in the tree's own frame
function holeLocal(ri, k, out = 0) {
  const R = TR_ROWS[ri], a = trHoleA(ri, k), dir = V(Math.cos(a) * Math.cos(R.el), Math.sin(a) * Math.cos(R.el), Math.sin(R.el));
  const p = V(Math.cos(a) * TR_POLE_R, Math.sin(a) * TR_POLE_R, R.z).addScaledVector(dir, out);
  return { p, q: trQ(0, -R.el, a) };
}
// a pose in the tree's frame, in the flat's frame (the tree only ever moves along the floor and turns)
function treeToFlat(P) { const g = TREE.g, q = trQ(0, 0, g.rotation.z); return { p: P.p.clone().applyQuaternion(q).add(g.position), q: q.clone().multiply(P.q) }; }
function poseIn(o, P) { o.position.copy(P.p); o.quaternion.copy(P.q); }
// in the box: everything jumbled, branches on top (stems toward Wendell's end), the pole halves, stand and spike underneath
function boxLocalPose(br, i) {
  const r = (n => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); });
  const R = br.userData.R, x0 = TR_BOX[0] / 2 - .03 - R.len;          // stems toward +x
  return { p: V(x0 + r(i) * (.42 - R.len) * .5, -.045 + r(i + 7) * .09, .018 + (i % 6) * .009 + r(i + 3) * .004), q: trQ(0, 0, Math.PI + (r(i + 11) - .5) * .25) };
}
function boxToFlat(P) { const b = TREE.boxG; return { p: P.p.clone().applyQuaternion(b.quaternion).add(b.position), q: b.quaternion.clone().multiply(P.q) }; }
// the lid, set aside: standing on its long edge, leaning on the back of the box (its label toward the kitchen)
function lidLeanPose() { return trP([TREE.box[0], TREE.box[1] + .1, TREE.box[2] + .074], trQ(-(Math.PI / 2 - .3), 0, 0, 'XYZ').multiply(trQ(0, 0, Math.PI))); }
// the five piles: rows across the peninsula beside the box, stems to the west, black nearest the edge
function pileAt(ri) { return [2.36, 4.25 + ri * .08, TREE.box[2]]; }
function pilePose(ri, n) { const [x, y, z] = pileAt(ri); return trP([x + (n % 3) * .006, y + ((n % 2) - .5) * .012, z + .008 + n * .011], trQ(0, 0, 0)); }
// put everything back in the box (the start of putting it up, and the end of packing it away)
function treeIntoBox(at) {
  treeBuild(); TREE.follow = [];
  for (const o of [...TREE.boxG.children]) if (o.isGroup) TREE.g0.attach(o);
  for (const o of [...TREE.g0.children]) if (o !== TREE.g && o.isGroup && !o.name) { for (const c of [...o.children]) TREE.g0.attach(c); TREE.g0.remove(o); }    // (old bundles)
  for (const o of [TREE.stand, TREE.poleA, TREE.poleB, TREE.spike, TREE.lid, TREE.tissue, TREE.gift, ...TREE.branches]) TREE.g0.attach(o);
  treeHideAll();
  const b = TREE.boxG; b.visible = true; b.position.set(...(at || TREE.box)); b.quaternion.set(0, 0, 0, 1);
  poseIn(TREE.stand, boxToFlat({ p: V(-.08, .03, .006), q: trQ(0, 0, 0) })); standFold(TREE.stand, 0); TREE.stand.visible = true;
  poseIn(TREE.poleA, boxToFlat({ p: V(-.2, -.035, .022), q: trQ(0, Math.PI / 2, 0, 'XYZ') })); TREE.poleA.visible = true;
  poseIn(TREE.poleB, boxToFlat({ p: V(-.19, .0, .022), q: trQ(0, Math.PI / 2, 0, 'XYZ') })); TREE.poleB.visible = true;
  poseIn(TREE.spike, boxToFlat({ p: V(.17, .05, .012), q: trQ(0, Math.PI / 2, 0, 'XYZ') })); TREE.spike.visible = true;
  // branches in mixed-up order
  const order = TREE.branches.map((b, i) => [b, Math.sin(i * 12.9898) * 43758.5 % 1]).sort((a, c) => a[1] - c[1]).map(x => x[0]);
  order.forEach((br, i) => { TREE.g0.attach(br); poseIn(br, boxToFlat(boxLocalPose(br, i))); treeFluff(br, .4); br.visible = true; br.userData.boxOrder = i; });
  TREE.tissue.visible = true; poseIn(TREE.tissue, boxToFlat({ p: V(0, 0, .086), q: trQ(0, 0, 0) }));
  TREE.lid.visible = true; poseIn(TREE.lid, boxToFlat({ p: V(0, 0, .065), q: trQ(0, 0, 0) }));
  return order;
}
// the finished tree, standing (at its spot by the window, unless told otherwise)
function treeStanding(at = TREE.spot, rot = .4) {
  treeBuild(); treeHideAll(); TREE.follow = [];
  const g = TREE.g; g.position.set(at[0], at[1], 0); g.rotation.set(0, 0, rot);
  for (const [o, P] of [[TREE.stand, { p: V(0, 0, 0), q: trQ(0, 0, 0) }], [TREE.poleA, { p: V(0, 0, TR_SEAT), q: trQ(0, 0, 0) }], [TREE.poleB, { p: V(0, 0, TR_JOIN), q: trQ(0, 0, 0) }], [TREE.spike, { p: V(0, 0, TR_TOP - .005), q: trQ(0, 0, 0) }]]) { g.attach(o); poseIn(o, P); o.visible = true; }
  standFold(TREE.stand, 1);
  for (const br of TREE.branches) { g.attach(br); poseIn(br, holeLocal(br.userData.ri, br.userData.k)); treeFluff(br, 1); br.visible = true; }
  treeSolid(at);
}
// the present, propped against the stand on the room side of the tree
function giftPose() { const [x, y] = TREE.spot; return trP([x + .17, y - .13, .16], trQ(0, Math.PI / 2 - .26, 0, 'XYZ').premultiply(trQ(0, 0, -.55)).multiply(trQ(0, 0, Math.PI / 2))); }
const GIFT_Q = trQ(Math.PI / 2, 0, 0, 'XYZ');          // held upright in front of him, its front facing away (to show it)
const GIFT_Q_ME = trQ(-Math.PI / 2 + .5, 0, 0, 'XYZ'); // held up in front of him, its front tipped toward his own face
function giftShow(on) {
  treeBuild(); const G = TREE.gift; G.visible = !!on; if (!on) return;
  TREE.g0.attach(G); poseIn(G, giftPose()); for (const h of G.userData.halves) { h.visible = true; h.scale.set(1, 1, 1); h.position.y = 0; h.rotation.set(0, 0, 0); h.position.x = (h === G.userData.halves[0] ? -1 : 1) * TR_GIFT[0] / 4; }
  const bow = G.userData.bow; if (bow.parent !== G) { if (bow.parent) bow.parent.remove(bow); G.add(bow); TREE.bow = null; } bow.position.set(0, 0, TR_GIFT[2] / 2 + .004); bow.scale.setScalar(1); bow.rotation.set(0, 0, 0);
  G.userData.rib.visible = G.userData.bow.visible = G.userData.tag.visible = true;
}
// the standing tree is something to walk round (the sofa side stays open: a slim path between it and the sofa)
function treeSolid(at) {
  const i = SOLIDS.indexOf(TREE.solid); if (i >= 0) SOLIDS.splice(i, 1); TREE.solid = null;
  if (OCC.g && !TREE.occBase) TREE.occBase = { g: OCC.g.slice(), zlo: OCC.zlo.slice(), zhi: OCC.zhi.slice() };
  if (TREE.occBase) { OCC.g.set(TREE.occBase.g); OCC.zlo.set(TREE.occBase.zlo); OCC.zhi.set(TREE.occBase.zhi); }
  if (at) {
    TREE.solid = [at[0] - .2, at[0] + .2, at[1] - .2, at[1] + .2]; SOLIDS.push(TREE.solid);
    if (OCC.g) { const c = OCC.cell; for (let x = at[0] - .2; x <= at[0] + .2; x += c / 2) for (let y = at[1] - .2; y <= at[1] + .2; y += c / 2) { if (Math.hypot(x - at[0], y - at[1]) > .2) continue; const i2 = Math.floor((x - OCC.x0) / c), j = Math.floor((y - OCC.y0) / c); if (i2 < 0 || j < 0 || i2 >= OCC.nx || j >= OCC.ny) continue; const k = j * OCC.nx + i2; OCC.g[k] = 1; OCC.zlo[k] = Math.min(OCC.zlo[k], .12); OCC.zhi[k] = Math.max(OCC.zhi[k], .78); } }
  }
  if (OCC.g) try { buildClearance(); } catch (e) { diag('Tree floor map: ' + e.message); }
}
// the flat as it should look right now (called at the start and before every episode)
function treeSync() {
  try {
    const t = trNow(), T = MEM.tree;
    // a viewer who missed putting it up (Christmas Day to Twelfth Night): it's simply up
    if (!TREE.preview && !treeIsUp() && ((t.m === 11 && t.d >= 25) || (t.m === 0 && t.d <= 6))) { MEM.tree = { sy: t.sy, up: true }; saveMem(); }
    // packed away long ago (or a tree left up into February)
    if (!TREE.preview && T && T.up && !(t.m === 11 || t.m === 0)) { MEM.tree = { sy: T.sy, up: false }; saveMem(); }
    if (TREE.bow && !(t.m === 11 && t.d === 25 && t.o.hf < 20)) giftBowOff();
    if (TREE.busy) return;
    if (treeIsUp()) { if (!TREE.built || !TREE.stand.visible || TREE.stand.parent !== TREE.g || TREE.g.position.x > 1) treeStanding(); giftShow(giftWaiting()); }
    else if (TREE.built) { treeHideAll(); treeSolid(null); }
    xmasAlbumSync();
  } catch (e) { diag('Tree: ' + e.message); }
}
// the Christmas album sits on the shelf only once it's Wendell's
function xmasAlbumSync() { const al = REC.byKey && REC.byKey.j7; if (!al) return; const own = xmasAlbumOwned(); if (al.state === 'shelf' || !own) al.jacket.visible = own; }
// carried things: a pose kept in front of a puppet as he walks (hands follow it, as with everything else)
function treeTick(dt) {
  if (!TREE.follow.length) return;
  for (const F of TREE.follow) {
    const p = F.p, h = p.heading, fw = V(Math.sin(h), -Math.cos(h), 0), left = V(Math.cos(h), Math.sin(h), 0), c = p.root.position;
    F.o.position.set(c.x, c.y, 0).addScaledVector(fw, F.fwd).addScaledVector(left, F.left || 0); F.o.position.z = F.z;
    F.o.quaternion.copy(trQ(0, 0, h + (F.yaw || 0))).multiply(F.q || new THREE.Quaternion());
  }
}
function carry(o, p, fwd, z, opt = {}) { TREE.follow = TREE.follow.filter(F => F.o !== o); TREE.follow.push({ o, p, fwd, z, left: opt.left || 0, yaw: opt.yaw || 0, q: opt.q || null }); }
function uncarry(o) { TREE.follow = TREE.follow.filter(F => F.o !== o); }
// the pose carry() would give, so a thing can be eased into it first (no jumps)
function carryPose(p, fwd, z, opt = {}) {
  const h = p.heading, c = p.root.position, P = V(c.x, c.y, 0).addScaledVector(V(Math.sin(h), -Math.cos(h), 0), fwd).addScaledVector(V(Math.cos(h), Math.sin(h), 0), opt.left || 0); P.z = z;
  return { p: P, q: trQ(0, 0, h + (opt.yaw || 0)).multiply(opt.q || new THREE.Quaternion()) };
}
async function carryTo(o, p, fwd, z, opt = {}, ms = 700) { await tweenTo(o, carryPose(p, fwd, z, opt), trMs(ms)); carry(o, p, fwd, z, opt); }
// both hands on a thing, one at each end of its local x axis (whichever end is on which side of him)
function twoHands(p, o, half, y = 0, z = 0, opt = {}) {
  o.updateMatrixWorld(true); const a = root.worldToLocal(o.localToWorld(V(half, y, z))), s = sideOf(p, a.x, a.y);
  holdOn(p, s, o, [half, y, z], opt); holdOn(p, -s, o, [-half, y, z], opt);
}
// which hand is on the side of a point (1: his left, at his local +x)
function sideOf(p, x, y) { const h = p.heading, c = p.root.position; return ((x - c.x) * Math.cos(h) + (y - c.y) * Math.sin(h)) >= 0 ? 1 : -1; }
const trMs = m => m * (TREE.fast || 1);
const trSay = async (who, say, e, g) => { await tmWait(); if (SHOW.mode === 'day' || TREE.preview) await performLine({ who, say, e, g, scripted: true }); };

// ============================================================================
// THE RECORD THAT PLAYS WHILE THEY PUT UP THE TREE: "Evergreen & Earl Grey" (xmas2.js), one side at a time.
// Wendell puts it on from the couch before they start. When a side ends (the needle ticking round the run-out groove),
// at the next moment it can be done (tmCheck, placed at the natural pauses in the work) Wendell finishes what he is
// saying, puts down whatever is in his hands (on the peninsula), goes to the record player, lifts the arm, turns the
// record over, starts the other side, and comes back and picks up where he left off. Side B is followed by side A again.
// At the end he stops it, if it is still playing, and puts it away properly.
// ============================================================================
const TM = { on: false, al: null, side: 'A', want: false, job: null };
const TM_LINES = {
  toB: ['That\'s the end of side one. I\'ll turn the record over.', 'Hear that? Tick, tick, tick. Side one is finished. Back in a jiffy.', 'Side one is done. Excuse me a moment, Gus.'],
  toA: ['That\'s side two finished. Back to side one, I think.', 'The record\'s over. Shall we hear side one again?', 'Side two is done. Once more from the beginning.'],
  gus: ['I\'ll keep an eye on things!', 'Hurry back!', 'I\'ll wait right here.', 'Okay! I\'ll be right here.'],
  back: { A: ['Side one, once more.', 'There. From the top.'], B: ['Side two.', 'There we are. The other side.'] }
};
function tmSide(side) {
  TM.side = side; TM.want = false;
  playXmasAlbum(TM.al, { side, onEnd: () => { if (TM.on) TM.want = true; else stopMusic(); } });
}
// (a talking line waits while the record is being turned over)
async function tmWait() { while (TM.job) await TM.job.catch(() => {}); }
// a natural pause in the work: if the side has ended, see to the record now
async function tmCheck() {
  if (TM.job) return tmWait();
  if (!TM.on || !TM.want) return;
  TM.job = tmFlip().catch(e => diag('Turning the record over: ' + e.message)).finally(() => { TM.job = null; });
  return tmWait();
}
// Wendell, at the start (from the couch): the record out, onto the turntable, side one
async function tmStart(line) {
  TM.al = REC.byKey.j8; TM.on = false; TM.want = false; if (!TM.al) return; const W = WEN;
  await performLine({ who: 'Wendell', say: line, e: 'happy', scripted: true });
  SHOW.camLock = false; W.stand();
  await goTo(W, 'records'); cornerCam('Wendell');
  await playRecordCareful(W, TM.al.key, { quick: .8 });
  TM.on = true; tmSide('A'); SHOW.sceneCam = null;
}
// put down what he's holding (on the peninsula, out of the way), and remember how he held it
const TM_DOWN = [[2.87, 4.3, .805], [2.88, 4.45, .83]];
function tmLayQ(o) { return [TREE.poleA, TREE.poleB, TREE.spike].includes(o) ? trQ(Math.PI / 2, 0, 0, 'XYZ') : trQ(0, 0, Math.PI / 2); }
async function tmPutDown(W) {
  for (const h of REC.hands.filter(h => h.p === W && h.o === TREE.g)) letGo(W, h.side);          // (a hand steadying the tree just lets go)
  const carried = TREE.follow.filter(F => F.p === W && F.o !== TREE.g).map(F => F.o);
  const things = [...new Set([...carried, ...REC.hands.filter(h => h.p === W).map(h => h.o)])];
  const stash = things.map(o => { const F = TREE.follow.find(F => F.o === o && F.p === W);
    return { o, F: F ? { fwd: F.fwd, z: F.z, left: F.left, yaw: F.yaw, q: F.q } : null, pose: { p: o.position.clone(), q: o.quaternion.clone() },
      hands: REC.hands.filter(h => h.p === W && h.o === o).map(h => ({ side: h.side, local: h.local.toArray(), want: h.want ? h.want.toArray() : undefined, lean: h.lean })) }; });
  if (!stash.length) return stash;
  await W.walkPath([TREE.wenCounter]); W.faceToward(TREE.wenCounter[0], 5); await sleep(250);
  for (const [k, st] of stash.entries()) { uncarry(st.o); await tweenTo(st.o, trP(TM_DOWN[k % TM_DOWN.length], tmLayQ(st.o)), trMs(900), null, true); for (const h of st.hands) letGo(W, h.side); }
  letGoAll(W); return stash;
}
async function tmPickUp(W, stash, back, face) {
  if (stash.length) {
    await W.walkPath([TREE.wenCounter]); W.faceToward(TREE.wenCounter[0], 5); await sleep(250);
    for (const st of stash) {
      for (const h of st.hands) holdOn(W, h.side, st.o, h.local, { want: h.want, lean: h.lean }); await handsReady(st.o);
      if (st.F) await carryTo(st.o, W, st.F.fwd, st.F.z, { left: st.F.left, yaw: st.F.yaw, q: st.F.q }, 800); else await tweenTo(st.o, st.pose, trMs(800));
    }
  }
  await W.walkPath([back]); W.headingTarget = face; await sleep(300);
}
async function tmFlip() {
  const W = WEN;
  while (SHOW.inLine) await sleep(120);               // he finishes what he's saying first
  await sleep(400);
  const back = [W.pos().x, W.pos().y], face = W.heading, cam = { lock: SHOW.camLock, P: DIRECTOR.goalPos.clone(), T: DIRECTOR.goalLook.clone() };
  const next = TM.side === 'A' ? 'B' : 'A';
  await performLine({ who: 'Wendell', say: pickR(next === 'B' ? TM_LINES.toB : TM_LINES.toA), e: 'happy', scripted: true });
  if (Math.random() < .6) await performLine({ who: 'Gus', say: pickR(TM_LINES.gus), e: 'happy', scripted: true });
  const stash = await tmPutDown(W);
  SHOW.camLock = false;
  await goTo(W, 'records'); cornerCam('Wendell');
  await stopRecordCareful(W, { quick: .7 });
  await recFlip(W, .7);
  await playRecordCareful(W, TM.al.key, { quick: .7 });
  tmSide(next); SHOW.sceneCam = null;
  diag(`Wendell turned the record over: ${TM.al.title}, side ${next === 'A' ? 'one' : 'two'}`);
  const said = performLine({ who: 'Wendell', say: pickR(TM_LINES.back[next]), e: 'happy', scripted: true });
  await tmPickUp(W, stash, back, face); await said;
  if (cam.lock) { SHOW.camLock = true; DIRECTOR.set(cam.P, cam.T, false); }
}
// the end: the record stopped (if it's still going) and put away, the proper way
async function tmFinish() {
  const W = WEN; TM.on = false; await tmWait(); if (!TM.al || REC.onPlatter !== TM.al) return;
  SHOW.camLock = false; await goTo(W, 'records'); cornerCam('Wendell');
  await putRecordAway(W, { quick: .8 }); SHOW.sceneCam = null;
}
async function trLines(list) { for (const L of list) await trSay(...L); }
function trCam(P, T, cut = false) {
  if (store.get('cam', 'director') !== 'director') return; SHOW.camLock = true;
  const p = V(...P), t = V(...T); if (innerWidth < innerHeight) p.sub(t).multiplyScalar(1.3).add(t);       // (an upright phone sees less from side to side: stand further back)
  DIRECTOR.set(p, t, cut);
}
const TR_SHOTS = {
  counter: [[2.45, 5.85, 1.75], [2.32, 3.95, .72]], counterClose: [[2.4, 5.7, 1.55], [2.35, 4.1, .8]],
  build: [[2.6, 1.3, 1.5], [2.6, 3.55, .5]], buildClose: [[2.62, 1.95, 1.3], [2.6, 3.5, .5]], buildW: [[3.45, 1.95, 1.2], [2.55, 3.5, .45]],
  window: [[.82, 1.35, 1.3], [.36, 3.0, .45]], gift: [[.86, 2.0, .95], [.38, 2.98, .32]], carry: [[2.2, 2.0, 1.5], [1.1, 3.25, .5]]
};
// the turn of the tree in its stand (Wendell turns it, a little at a time, so the next hole faces Gus)
function treeTurnTo(rot, ms) { const r0 = TREE.g.rotation.z; let d = rot - r0; d = Math.atan2(Math.sin(d), Math.cos(d)); return tween(ms, e => { TREE.g.rotation.z = r0 + d * e; }); }
// the turn that brings a hole round to Gus: on his side of the pole, a little toward the camera (so the branch goes in
// where it can be seen, and sticks out past him rather than into him)
function holeFacing(ri, k, p) { const g = TREE.g.position, a = Math.atan2(p.root.position.y - g.y, p.root.position.x - g.x), toCam = Math.sin(a) > -.99 ? (Math.cos(a) < 0 ? .75 : -.75) : 0; return a + toCam - trHoleA(ri, k); }
const TR_LEAN = [.85, .6, .42, .32, .25];          // how far Gus bends for each row (the bottom row is down by his knees)

// ============================================================================
// PUTTING IT UP
// ============================================================================
async function treeSkit() {
  treeBuild(); TREE.busy = true; SHOW.putterNote = { tree: true };
  const W = WEN, G = GUS;
  try {
    for (const p of [W, G]) { await putAwayHeld(p).catch(() => {}); letGoAll(p); if (p.posture !== 'stand') p.stand(); }
    TREE.g.position.set(...TREE.build, 0); TREE.g.rotation.set(0, 0, 0);
    if (TREE.startAt) {        // (testing only: start part-way through, with everything where it would be by then)
      treeIntoBox(TREE.box); poseIn(TREE.lid, lidLeanPose()); poseIn(TREE.tissue, trP([1.55, 4.72, .815], trQ(0, 0, .2)));
      const n = [0, 0, 0, 0, 0]; for (const br of TREE.branches) { const ri = br.userData.ri; poseIn(br, pilePose(ri, n[ri]++)); }
      W.setPlace(2.38, 4.0, Math.PI); G.setPlace(2.12, 3.62, Math.PI);
      if (TREE.startAt === 'reveal') { treeStanding(TREE.build, 0); for (const o of [TREE.boxG, TREE.lid, TREE.tissue]) o.visible = true; treeSolid(null); W.setPlace(...TREE.marks.Wendell, -Math.PI / 2); G.setPlace(...TREE.marks.Gus, Math.PI / 2); }
    }
    if (!TREE.startAt) {
    // it begins on the couch; Wendell puts a Christmas record on first
    if (W.posture !== 'sit' || G.posture !== 'sit') await couchSit();
    trCam([3.55, 2.0, 1.35], [1.62, 2.0, .86], true);
    await trSay('Gus', 'Wendell! It\'s December! Can we put up the tree?', 'excited');
    await tmStart('I was hoping you would ask. But first, some music for putting up a tree.');
    await trLines([['Wendell', 'Evergreen and Earl Grey. The Teaspoon Trio\'s Christmas record for decorating.', 'happy'], ['Gus', 'Ooh. Jazzy and Christmassy!', 'excited'],
      ['Wendell', 'Now. The tree is in the bedroom closet, in its long box.', 'happy']]);
    // Gus fetches the box from the bedroom closet
    const order = treeIntoBox(TREE.box); for (const o of TREE.g0.children) if (o !== TREE.g) o.visible = false;
    const inBox = [TREE.lid, TREE.tissue, TREE.stand, TREE.poleA, TREE.poleB, TREE.spike, ...TREE.branches];
    const fetch = (async () => {
      SHOW.camLock = false; await goTo(G, 'bBedDoor'); await goTo(G, 'closetIn'); await goTo(G, 'closet'); G.faceToward(7.75, 5.2); await sleep(trMs(600));
      // the box and everything in it travel together while he carries it
      const box = TREE.boxG; for (const o of inBox) box.attach(o);
      carry(box, G, .3, .5); treeTick(0); twoHands(G, box, .22, 0, .05);
      for (const o of [box, ...inBox]) o.visible = true; SFX.creak();
      G.faceToward(7.75, 3.5); await sleep(trMs(500));
      await goTo(G, 'bBedDoor'); await goTo(G, 'lBedDoor'); await G.walkPath([[2.0, 3.5]]);
    })();
    await sleep(1200); await trSay('Wendell', 'Carry it flat, Gus. It has been in the family a long time.', 'prim');
    await fetch;
    // up onto the peninsula
    trCam(...TR_SHOTS.counter, true);
    G.faceToward(2.0, 5); await sleep(trMs(500));
    uncarry(TREE.boxG); await tweenTo(TREE.boxG, trP([2.0, 4.12, .9], trQ(0, 0, 0)), trMs(700)); await tweenTo(TREE.boxG, trP(TREE.box, trQ(0, 0, 0)), trMs(600), null, true);
    letGoAll(G); for (const o of inBox) TREE.g0.attach(o);
    await trSay('Gus', 'It\'s long and skinny. Like a tree in a sleeping bag!', 'silly');
    await trSay('Wendell', 'That\'s exactly what it is. Hop up on your stool. Let\'s do this properly.', 'happy');
    await Promise.all([(async () => { await G.walkPath([[TREE.gusStool[0], TREE.gusStool[1] - .45]]); G.faceToward(TREE.gusStool[0], 5); await sleep(300); G.sit(TREE.gusStool[0], TREE.gusStool[1], Math.PI, .53, [TREE.gusStool[0], TREE.gusStool[1] - .45]); })(),
      (async () => { await W.walkPath([TREE.wenCounter]); W.faceToward(TREE.wenCounter[0], 5); })()]);
    // the lid off, set to one side (on the far end of the peninsula); then the tissue
    trCam(...TR_SHOTS.counterClose);
    await W.walkPath([[2.4, 3.99]]); W.faceToward(2.4, 5);
    twoHands(W, TREE.lid, .2, 0, .03); await handsReady(TREE.lid);
    await tweenTo(TREE.lid, trP([2.1, 4.38, .98], trQ(0, 0, 0)), trMs(800)); SFX.creak();
    await tweenTo(TREE.lid, lidLeanPose(), trMs(900), null, true); letGoAll(W);
    await W.walkPath([TREE.wenCounter]); W.faceToward(TREE.wenCounter[0], 5);
    await trSay('Gus', 'Tissue paper! It smells like... old Christmases.', 'happy');
    await trSay('Wendell', 'Pine, cardboard, and a little bit of closet. My favourite smell.', 'happy');
    holdOn(G, -1, TREE.tissue, [.2, 0, 0]); await handsReady(TREE.tissue); noise(.5, .1, 0, 5000, 'highpass');
    await tweenTo(TREE.tissue, trP([2.1, 4.3, 1.0], trQ(.4, 0, 0)), trMs(700)); await tweenTo(TREE.tissue, trP([1.55, 4.72, .815], trQ(0, 0, .2)), trMs(900), null, true); letGo(G, -1);
    await trLines([['Gus', 'Whoa. It\'s all in pieces!', 'surprised'],
      ['Wendell', 'It\'s a knock-down tree. A wooden pole that comes apart in the middle, a little metal stand, and lots of wire branches. We put it together ourselves.', 'happy'],
      ['Gus', 'Like a puzzle! A pokey green puzzle.', 'excited']]);
    // SORTING: Gus lifts each branch out of the box and hands it over, stem first; Wendell turns it to see the dab and puts it on its pile
    await trSay('Wendell', 'First we sort. See the little dab of paint on each stem? It tells us which row the branch goes in.', 'thinking');
    const piles = [0, 0, 0, 0, 0], firstSeen = new Set();
    const NAMES = {
      black: [['Wendell', 'Black. Black ones are the longest. They go in at the very bottom.'], ['Gus', 'Long! Like a dachshund.', 'silly']],
      blue: [['Wendell', 'Blue. A little shorter. Second row up.'], ['Gus', 'Medium long.', 'thinking']],
      yellow: [['Wendell', 'Yellow. Right in the middle.'], ['Gus', 'Medium medium.', 'happy']],
      red: [['Wendell', 'Red. Shorter still.'], ['Gus', 'Smallish!', 'happy']],
      white: [['Wendell', 'And white. The littlest ones, right at the top.'], ['Gus', 'Teeny!', 'excited']]
    };
    const sortOne = async (br, quick) => {
      await tmCheck();
      const R = br.userData.R, ri = br.userData.ri, d = quick ? .6 : 1;
      holdOn(G, -1, br, [.012, 0, 0], { lean: .25 }); await handsReady(br);
      await tweenTo(br, trP([2.16, 4.24, 1.0], trQ(0, -1.1, Math.PI * .85)), trMs(650 * d));                    // up out of the box
      await tweenTo(br, trP([2.38, 4.12, .98], trQ(0, -1.35, Math.PI)), trMs(500 * d));                          // held out to Wendell, stem first
      holdOn(W, 1, br, [.035, 0, 0], { lean: .2 }); await handsReady(br); letGo(G, -1);
      await tweenTo(br, trP([2.48, 4.1, 1.03], trQ(Math.PI, -1.35, Math.PI)), trMs(550 * d));                   // a turn of the wrist: there's the dab
      if (!firstSeen.has(R.key)) { firstSeen.add(R.key); await trLines(NAMES[R.key]); }
      await tweenTo(br, pilePose(ri, piles[ri]), trMs(650 * d), null, true); piles[ri]++; letGo(W, 1); SFX.click();
    };
    // the first of each colour, named; the rest go quickly while they chat
    const firsts = [], rest = []; for (const br of order) { if (!firsts.some(b => b.userData.ri === br.userData.ri)) firsts.push(br); else rest.push(br); }
    firsts.sort((a, b) => a.userData.ri - b.userData.ri);       // (he picks out one of each, biggest first)
    // (the branches come out in box order, so the five firsts are shown in the order they turn up; the box is reached in from the top)
    for (const br of firsts) await sortOne(br, false);
    await trLines([['Gus', 'Black, blue, yellow, red, white. Big to little!', 'excited'], ['Wendell', 'Bottom to top. You\'ve got it.', 'proud']]);
    const sorting = (async () => { for (const br of rest) await sortOne(br, true); })();
    await trLines([['Gus', 'Wendell, why do people put trees inside at Christmas?', 'thinking'],
      ['Wendell', 'It\'s a very old custom. Families in Germany brought evergreen trees indoors at Christmas hundreds of years ago, and the idea spread all over the world.', 'happy'],
      ['Gus', 'Evergreen means it stays green all winter?', 'thinking'],
      ['Wendell', 'That\'s right. Even when everything outside is white and frozen. A little bit of green, to remind us that spring will come back.', 'happy'],
      ['Gus', 'When did the first Christmas tree come to Canada?', 'thinking'],
      ['Wendell', 'People say the first one was in Sorel, in Quebec, on Christmas Eve in 1781. A family from Germany lit it with candles.', 'happy'],
      ['Gus', 'Candles? On a tree? That\'s a lot of fire!', 'surprised'],
      ['Wendell', 'It was. That\'s why people use little electric lights now. Much safer.', 'prim']]);
    await sorting;
    await trLines([['Gus', 'That\'s the last one!', 'excited'], ['Wendell', 'Five tidy piles. Now, the stand.', 'proud']]);
    }
    if (!TREE.startAt || TREE.startAt === 'assemble') {
    // THE STAND AND THE POLE, out on the open floor
    await tmCheck();
    trCam(...TR_SHOTS.counter);
    await Promise.all([(async () => { G.stand(); await sleep(300); })(), (async () => { await W.walkPath([[2.38, 4.0]]); W.faceToward(2.3, 5); })()]);
    holdOn(W, -1, TREE.stand, [.11, 0, .008]); holdOn(W, 1, TREE.stand, [-.11, 0, .008]); await handsReady(TREE.stand);
    await tweenTo(TREE.stand, trP([2.36, 4.1, .98], trQ(0, 0, 0)), trMs(700));
    await G.walkPath([[2.12, 3.62]]); G.faceToward(2.36, 4);
    holdOn(G, -1, TREE.stand, [.09, 0, .008]); holdOn(G, 1, TREE.stand, [-.09, 0, .008]); letGoAll(W);
    await tweenTo(TREE.stand, trP([2.3, 3.78, .55], trQ(0, 0, 0)), trMs(700));
    trCam(...TR_SHOTS.build);
    await carryTo(TREE.stand, G, .3, .45, {}, 500); await G.walkPath([[TREE.build[0] - .32, TREE.build[1] + .05]]); G.faceToward(...TREE.build); await sleep(300); uncarry(TREE.stand);
    twoHands(G, TREE.stand, .09, 0, .008, { lean: 1 });
    await tweenTo(TREE.stand, trP([TREE.build[0], TREE.build[1], .06], trQ(0, 0, 0)), trMs(800)); await tweenTo(TREE.stand, trP([TREE.build[0], TREE.build[1], 0], trQ(0, 0, 0)), trMs(400), null, true);
    await trSay('Gus', 'It\'s flat. Is it broken?', 'worried');
    await trSay('Wendell', 'It folds. Swing the top bar round.', 'happy');
    holdOn(G, -1, TREE.stand.userData.fold, [.12, 0, .01], { lean: 1 }); await sleep(trMs(500)); SFX.creak();
    await tween(trMs(1100), e => standFold(TREE.stand, e)); letGoAll(G); SFX.click();
    TREE.g.attach(TREE.stand);
    await trSay('Gus', 'An X! X marks the spot!', 'excited'); await tmCheck();
    // the bottom half of the pole: Wendell brings it, sets it in the socket, a little quarter-turn to seat it
    await W.walkPath([[2.38, 4.0]]); W.faceToward(2.3, 5);
    holdOn(W, 1, TREE.poleA, [0, 0, .3]); await handsReady(TREE.poleA);
    await tweenTo(TREE.poleA, trP([2.4, 4.12, .9], trQ(0, 0, 0)), trMs(700));
    await carryTo(TREE.poleA, W, .3, .3, { left: .1 }, 500); await W.walkPath([TREE.marks.Wendell]); W.faceToward(...TREE.build); await sleep(300); uncarry(TREE.poleA);
    await G.walkPath([TREE.marks.Gus]); G.faceToward(...TREE.build);
    const PA = { p: V(0, 0, TR_SEAT), q: trQ(0, 0, 0) };
    await tweenTo(TREE.poleA, treeToFlat({ p: V(0, 0, .12), q: trQ(0, 0, -Math.PI / 2) }), trMs(800));
    await trSay('Wendell', 'The bottom half goes in the middle. Push down, and a little quarter turn, so it sits snug.', 'thinking');
    await tweenTo(TREE.poleA, treeToFlat(PA), trMs(1000), null, true); SFX.click(); TREE.g.attach(TREE.poleA); letGo(W, 1);
    await trSay('Gus', 'Snug as a bug!', 'happy');
    // the top half
    await W.walkPath([[2.38, 4.0]]); W.faceToward(2.3, 5);
    holdOn(W, 1, TREE.poleB, [0, 0, .28]); await handsReady(TREE.poleB);
    await tweenTo(TREE.poleB, trP([2.4, 4.12, .9], trQ(0, 0, 0)), trMs(700));
    await carryTo(TREE.poleB, W, .3, .45, { left: .1 }, 500); await W.walkPath([TREE.marks.Wendell]); W.faceToward(...TREE.build); await sleep(300); uncarry(TREE.poleB);
    await tweenTo(TREE.poleB, treeToFlat({ p: V(0, 0, TR_JOIN + .06), q: trQ(0, 0, 0) }), trMs(800));
    await trSay('Wendell', 'And the top half slides into the brass sleeve on the bottom half.', 'thinking');
    await tweenTo(TREE.poleB, treeToFlat({ p: V(0, 0, TR_JOIN), q: trQ(0, 0, 0) }), trMs(700), null, true); SFX.click(); TREE.g.attach(TREE.poleB); letGo(W, 1);
    await trLines([['Gus', 'Now it\'s a stick. A very green stick.', 'silly'], ['Wendell', 'Not for long.', 'happy']]); await tmCheck();
    // ROW BY ROW, from the bottom: Wendell fetches each pile, turns the tree so the next hole faces Gus, and passes the
    // branches across the front of the pole, stem first; Gus pushes each one in along the hole's upward slant
    const ROW_TALK = [
      [['Wendell', 'Black first. The holes slant upward a little, so push the stem in along the hole. Gently.', 'thinking'], ['Gus', 'In it goes!', 'excited'],
        ['Wendell', 'I\'ll turn the tree a little each time, so the next hole is right in front of you.', 'happy'], ['Gus', 'Like a merry-go-round!', 'excited'],
        ['Gus', 'What\'s your favourite Christmas tradition, Wendell?', 'thinking'],
        ['Wendell', 'Christmas Eve. Everything goes very quiet, and the snow looks blue under the street lamps. I like to sit by the tree with a cup of tea.', 'happy'],
        ['Gus', 'Mine is waking up super early to see if it snowed!', 'excited']],
      [['Gus', 'Do they put up lights on Parliament Hill?', 'thinking'],
        ['Wendell', 'Every winter. Thousands of coloured lights, all along the Hill and the buildings downtown. People bundle up and walk about to see them.', 'happy'],
        ['Gus', 'We should go! With mittens. And hot chocolate.', 'excited'], ['Wendell', 'With hot chocolate. Agreed.', 'happy']],
      [['Gus', 'How many sleeps until Christmas?', 'thinking'], ['Wendell', '{sleeps}', 'happy'],
        ['Gus', 'That\'s hardly any! But also, a lot!', 'excited'],
        ['Wendell', 'Waiting is part of it. Doing things like this, together, while we wait.', 'happy']],
      [['Wendell', 'Every year, Nova Scotia sends a great big Christmas tree all the way to Boston. A thank-you, for help they gave Halifax a long time ago.', 'happy'],
        ['Gus', 'A thank-you tree! That\'s the nicest kind of tree.', 'happy'],
        ['Gus', 'In Quebec, some families have a big meal on Christmas Eve, really late. With meat pie!', 'excited'],
        ['Wendell', 'The réveillon. And tourtière, the meat pie. You\'ve been reading.', 'proud']],
      [['Gus', 'The white ones are so little. Baby branches.', 'happy'],
        ['Wendell', 'The top of a tree is the youngest part. It\'s where a real tree keeps on growing.', 'happy']]
    ];
    const sleepsLine = () => { const n = sleepsToChristmas(); return n <= 0 ? 'None at all! It\'s Christmas!' : n === 1 ? 'Just one more sleep.' : `Let me think... ${['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || n} more sleeps.`; };
    for (let ri = 0; ri < TR_ROWS.length; ri++) {
      const R = TR_ROWS[ri], row = TREE.branches.filter(b => b.userData.ri === ri);
      // fetch the pile: all of that colour, held together in his right hand
      trCam(...TR_SHOTS.build);
      await W.walkPath([TREE.wenCounter]); W.faceToward(TREE.wenCounter[0], 5); await sleep(200);
      const bundle = new THREE.Group(); TREE.g0.add(bundle); bundle.position.set(...pileAt(ri)); for (const br of row) bundle.attach(br);
      holdOn(W, -1, bundle, [.015, 0, .02], { lean: .3 }); await handsReady(bundle);
      await tweenTo(bundle, trP([2.45, 4.12, .9], trQ(0, 0, 0)), trMs(600));
      await carryTo(bundle, W, .24, .62, { left: -.05, q: trQ(0, -1.25, 0) }, 600);
      await W.walkPath([TREE.marks.Wendell]); W.faceToward(...TREE.build); await sleep(300);
      trCam(...(ri % 2 ? TR_SHOTS.buildW : TR_SHOTS.buildClose));
      const talk = (async () => { for (const L of ROW_TALK[ri]) await trSay(L[0], L[1] === '{sleeps}' ? sleepsLine() : L[1], L[2]); })();
      for (const br of row) {
        await tmCheck();
        const k = br.userData.k;
        // turn the tree so the hole faces Gus
        holdOn(W, 1, TREE.g, [0, 0, .56], { lean: .2 }); await handsReady(TREE.g);
        await treeTurnTo(holeFacing(ri, k, G), trMs(700)); letGo(W, 1);
        // a branch out of the bundle, across the front of the pole, stem first
        TREE.g0.attach(br); holdOn(W, 1, br, [.04, 0, 0], { lean: .25 }); await handsReady(br);
        const hand = trP([TREE.build[0] + .05, TREE.build[1] - .2, .5 + ri * .03], trQ(0, -.2, Math.PI));
        await tweenTo(br, hand, trMs(650));
        holdOn(G, -1, br, [.014, 0, 0], { lean: TR_LEAN[ri] }); await handsReady(br); letGo(W, 1);
        const H = holeLocal(ri, k), out = treeToFlat(holeLocal(ri, k, .07));
        await tweenTo(br, out, trMs(600)); await tweenTo(br, treeToFlat(H), trMs(450), null, true); SFX.chessPiece ? SFX.chessPiece() : SFX.click();
        letGo(G, -1); TREE.g.attach(br); poseIn(br, H);
      }
      uncarry(bundle); letGo(W, -1); TREE.g0.remove(bundle);
      await talk;
      // fluff the row: fingertips spreading the needles (mirrored, one on each side)
      if (ri === 0) await trSay('Wendell', 'Now we fluff. Spread the needles out with your fingertips, so it looks full.', 'happy');
      const tip = (b, s) => { b.updateMatrixWorld(true); return b.localToWorld(V(R.len * .7, 0, .01)); };
      const nearest = p => row.slice().sort((a, b) => tip(a).distanceTo(p.headWorld()) - tip(b).distanceTo(p.headWorld()))[0];
      const bw = nearest(W), bg = nearest(G);
      W.reach = { side: 1, on: true, grip: .6, target: tip(bw), lean: .35 }; G.reach = { side: -1, on: true, grip: .6, target: tip(bg), lean: .35 };
      if (ri === 0) trSay('Gus', 'Fluff, fluff, fluff. It\'s like doing its hair!', 'silly');
      noise(.6, .06, 0, 4000, 'highpass');
      await tween(trMs(1300), e => { for (const b of row) treeFluff(b, .4 + .6 * e); W.reach.target = tip(bw).add(V(0, 0, Math.sin(e * 12) * .015)); G.reach.target = tip(bg).add(V(0, 0, Math.sin(e * 12 + 1) * .015)); });
      W.reach.on = false; G.reach.on = false; await sleep(trMs(300));
    }
    // the spike, last of all
    await tmCheck();
    await trSay('Wendell', 'And last of all, the spike on top.', 'happy');
    await W.walkPath([[2.38, 4.0]]); W.faceToward(2.3, 5);
    holdOn(W, 1, TREE.spike, [0, 0, .02]); await handsReady(TREE.spike); await tweenTo(TREE.spike, trP([2.4, 4.12, .95], trQ(0, 0, 0)), trMs(600));
    await carryTo(TREE.spike, W, .28, .7, { left: .12 }, 400); await W.walkPath([TREE.marks.Wendell]); W.faceToward(...TREE.build); await sleep(300); uncarry(TREE.spike);
    await tweenTo(TREE.spike, trP([TREE.build[0] + .08, TREE.build[1] - .14, .74], trQ(0, 0, 0)), trMs(600));
    await trSay('Gus', 'Can I? Can I?', 'excited'); await trSay('Wendell', 'Of course. You\'re the builder.', 'happy');
    holdOn(G, -1, TREE.spike, [0, 0, .0], { lean: .2 }); await handsReady(TREE.spike); letGo(W, 1);
    G.root.position.z = 0; await tweenTo(TREE.spike, treeToFlat({ p: V(0, 0, TR_TOP + .04), q: trQ(0, 0, 0) }), trMs(700));
    await tweenTo(TREE.spike, treeToFlat({ p: V(0, 0, TR_TOP - .005), q: trQ(0, 0, 0) }), trMs(450), null, true); SFX.click(); TREE.g.attach(TREE.spike); letGo(G, -1);
    await trSay('Gus', 'Done!', 'excited');
    }
    // the reveal
    trCam(...TR_SHOTS.build);
    await trSay('Wendell', 'Let\'s step back and look.', 'happy');
    await Promise.all([W.walkPath([[TREE.marks.Wendell[0] + .15, TREE.marks.Wendell[1] - .35]]), G.walkPath([[TREE.marks.Gus[0] - .12, TREE.marks.Gus[1] - .35]])]);
    W.faceToward(...TREE.build); G.faceToward(...TREE.build); W.look = V(TREE.build[0], TREE.build[1], .5); G.look = V(TREE.build[0], TREE.build[1], .5);
    await sleep(trMs(1200));
    await trLines([['Gus', 'Wendell... it\'s beautiful.', 'happy'], ['Wendell', 'It\'s a bit gappy. You can see the pole.', 'thinking'], ['Gus', 'That\'s how you know we made it ourselves!', 'proud'], ['Wendell', 'Quite right.', 'happy']]);
    W.play('cheer'); await sleep(250); G.play('cheer'); SFX.ding(); await sleep(trMs(1800)); await tmCheck();
    // to the window
    await trLines([['Wendell', 'Now. Where shall it live?', 'thinking'], ['Gus', 'By the window! So the Thimblewhistles can see it from the flower box!', 'excited'], ['Wendell', 'Perfect. I\'ll carry it. You tell me if I\'m about to bump into anything.', 'happy']]);
    await W.walkPath([[TREE.build[0] + .45, TREE.build[1]]]); W.faceToward(...TREE.build); await sleep(300);
    holdOn(W, 1, TREE.g, [0, -.025, .46]); holdOn(W, -1, TREE.g, [0, .025, .56]); await handsReady(TREE.g);
    const lift = { o: TREE.g, p: W, fwd: .45, z: .05, yaw: 0 }; TREE.follow.push(lift); lift.yaw = TREE.g.rotation.z - W.heading;
    trCam(...TR_SHOTS.window);
    const guide = (async () => { await G.walkPath([[1.05, 2.45]]); G.faceToward(.6, 3.0); await trSay('Gus', 'Left a bit... mind the sofa... a little more...', 'thinking'); })();
    await W.walkPath([[1.35, 3.38], [TREE.spot[0] + .45, TREE.spot[1]]]); W.faceToward(...TREE.spot); await sleep(trMs(700));
    uncarry(TREE.g); await tween(trMs(500), e => { TREE.g.position.z = .05 * (1 - e); }); letGoAll(W);
    // (snap it neatly onto its spot)
    { const g = TREE.g, x0 = g.position.x, y0 = g.position.y; await tween(trMs(400), e => { g.position.x = x0 + (TREE.spot[0] - x0) * e; g.position.y = y0 + (TREE.spot[1] - y0) * e; }); g.position.z = 0; }
    treeSolid(TREE.spot);
    await guide; await trLines([['Gus', 'There!', 'excited'], ['Wendell', 'Just right.', 'happy']]); await tmCheck();
    if (!TREE.preview) { MEM.tree = { sy: trNow().sy, up: true }; saveMem(); }
    // Gus's present (only if the album isn't already Wendell's)
    if (!xmasAlbumOwned() || TREE.preview === 'tree') await giftUnderTree();
    // the empty box back to the closet
    await tmCheck(); trCam(...TR_SHOTS.counter);
    await trSay('Gus', 'I\'ll put the box back in the closet. Safe for January.', 'happy');
    const lidBack = (async () => { await W.walkPath([[2.55, 3.98]]); W.faceToward(2.55, 5); holdOn(W, 1, TREE.lid, [.23, 0, .03]); await handsReady(TREE.lid);
      await tweenTo(TREE.lid, trP([2.3, 4.4, .95], trQ(0, 0, 0)), trMs(800)); await tweenTo(TREE.lid, boxToFlat({ p: V(0, 0, .065), q: trQ(0, 0, 0) }), trMs(800), null, true); letGo(W, 1); TREE.tissue.visible = false; })();
    await G.walkPath([[2.0, 3.55]]); await lidBack;
    await G.walkPath([[2.12, 3.98]]); G.faceToward(2.0, 5);
    TREE.boxG.attach(TREE.lid); holdOn(G, 1, TREE.boxG, [0, -.22, .05]); holdOn(G, -1, TREE.boxG, [0, .22, .05]); await handsReady(TREE.boxG);
    await tweenTo(TREE.boxG, trP([2.05, 4.0, .6], trQ(0, 0, 0)), trMs(700));
    carry(TREE.boxG, G, .3, .42, { yaw: Math.PI / 2 }); SHOW.camLock = false;
    await goTo(G, 'bBedDoor'); await goTo(G, 'closetIn'); await goTo(G, 'closet'); G.faceToward(7.75, 5.2); await sleep(trMs(500));
    uncarry(TREE.boxG); letGoAll(G); TREE.boxG.visible = false; TREE.lid.visible = false; SFX.creak();
    // the record off and put away; back to the couch
    const away = tmFinish();
    await G.walkPath([[3.0, 3.3]]); await trSay('Gus', 'That was a nice record, Wendell.', 'happy'); await away;
    await trSay('Wendell', 'Back on the shelf until next year\'s tree.', 'happy');
    await couchSit(); trCam([3.55, 2.0, 1.35], [1.62, 2.0, .86]);
    await trLines([['Gus', 'Look at it, Wendell. Our tree.', 'happy'], ['Wendell', 'Our tree. Merry almost-Christmas, Gus.', 'happy']]);
    diag('Puttering Time: the Christmas tree is up');
  } finally {
    TM.on = false; if (XMAS.runout) stopMusic();
    TREE.busy = false; TREE.follow = []; letGoAll(W); letGoAll(G); SHOW.camLock = false;
    if (TREE.preview !== 'tree' && (treeIsUp() || TREE.preview)) {}
    if (!TREE.preview) { MEM.tree = { sy: trNow().sy, up: true }; saveMem(); }       // even if it was cut short, it's up (the rest happened off camera)
    if (!TREE.preview || TREE.preview === 'tree') { treeStanding(); if (!xmasAlbumOwned() || TREE.preview) giftShow(true); }
  }
}
// "Close your eyes!": Gus fetches his present from the bedroom and props it under the tree
async function giftUnderTree() {
  const W = WEN, G = GUS, gift = TREE.gift;
  await trLines([['Gus', 'Wendell, can you close your eyes for a minute? And turn around. No peeking!', 'excited'], ['Wendell', 'Eyes closed. No peeking.', 'happy']]);
  W.faceToward(-1, W.pos().y + .6); await sleep(trMs(500)); W.emotion = 'sleepy';
  const hd = () => W.headWorld(), fw = () => V(Math.sin(W.heading), -Math.cos(W.heading), 0);
  const covering = setInterval(() => { const h = hd().add(fw().multiplyScalar(.13)); h.z += .02; const lw = V(Math.cos(W.heading), Math.sin(W.heading), 0);
    W.reach = { side: 1, on: true, grip: .1, target: root.localToWorld(h.clone().addScaledVector(lw, .05)), lean: 0 }; W.reach2 = { side: -1, on: true, grip: .1, target: root.localToWorld(h.clone().addScaledVector(lw, -.05)), lean: 0 }; }, 100);
  try {
    SHOW.camLock = false;
    await goTo(G, 'bBedDoor'); await G.walkPath([[6.2, 2.35]]); G.faceToward(6.5, 2.75); await sleep(trMs(700));
    giftShow(true); carry(gift, G, .26, .5, { q: GIFT_Q }); treeTick(0); twoHands(G, gift, .15, 0, 0); SFX.crunch();
    await G.walkPath([[4.9, 3.12], [4.15, 3.12]]); trCam(...TR_SHOTS.gift);
    await G.walkPath([[1.3, 3.4], [TREE.spot[0] + .55, TREE.spot[1] - .12]]); G.faceToward(...TREE.spot); await sleep(trMs(300));
    uncarry(gift); await tweenTo(gift, giftPose(), trMs(900), null, true); letGoAll(G); SFX.click();
    await G.walkPath([[TREE.spot[0] + .75, TREE.spot[1] - .35]]);
  } finally { clearInterval(covering); W.reach && (W.reach.on = false); W.reach2 && (W.reach2.on = false); W.emotion = 'happy'; }
  await trSay('Gus', 'Okay! You can look!', 'excited');
  W.faceToward(...TREE.spot); W.look = V(TREE.spot[0] + .2, TREE.spot[1], .2); await sleep(trMs(600));
  await trLines([['Wendell', 'Gus... is that a present?', 'surprised'], ['Gus', 'It\'s for you! But you can\'t open it until Christmas morning.', 'excited'],
    ['Wendell', 'Christmas morning. I promise.', 'happy'], ['Gus', 'This is going to be the best Christmas ever.', 'happy']]);
}

// ============================================================================
// CHRISTMAS MORNING: Wendell opens Gus's present (the Teaspoon Trio's Christmas album), and puts it on
// ============================================================================
function xmasGiftDue() { const t = trNow(); return !TREE.preview && t.m === 11 && t.d === 25 && t.o.hf >= 6.5 && !xmasAlbumOwned() && treeIsUp(); }
async function xmasGiftSkit() {
  treeBuild(); TREE.busy = true; const W = WEN, G = GUS, al = REC.byKey.j7, gift = TREE.gift;
  const couchCam = () => trCam([3.55, 2.0, 1.35], [1.62, 2.0, .86]);
  try {
    if (!treeIsUp() && !TREE.preview) { MEM.tree = { sy: trNow().sy, up: true }; saveMem(); }
    if (!TREE.stand.visible || TREE.g.position.x > 1) treeStanding(); giftShow(true);
    for (const p of [W, G]) { await putAwayHeld(p).catch(() => {}); letGoAll(p); }
    // on the couch, Christmas morning
    if (W.posture !== 'sit' || G.posture !== 'sit') await couchSit();
    couchCam();
    await trLines([['Gus', 'Wendell! Wendell! It\'s Christmas morning!', 'excited'], ['Wendell', 'Merry Christmas, Gus.', 'happy'], ['Gus', 'Merry Christmas! Wait right there. Don\'t move!', 'excited']]);
    // Gus fetches his present from under the tree
    G.stand(); trCam(...TR_SHOTS.window);
    await G.walkPath([[1.3, 3.35], [TREE.spot[0] + .5, TREE.spot[1] - .2]]); G.faceToward(TREE.spot[0] + .17, TREE.spot[1] - .13); await sleep(trMs(300));
    twoHands(G, gift, .15, 0, 0, { lean: 1 }); await handsReady(gift); SFX.crunch();
    await carryTo(gift, G, .28, .5, { q: GIFT_Q }, 900);
    await G.walkPath([[1.3, 3.35], [2.1, 2.55]]); G.faceToward(1.62, 1.6);
    couchCam(); uncarry(gift);
    await tweenTo(gift, trP([1.95, 1.75, .78], trQ(0, 0, Math.PI / 2).multiply(GIFT_Q_ME)), trMs(900));
    await trSay('Gus', 'Merry Christmas, Wendell. From me.', 'happy');
    twoHands(W, gift, .15, .02, 0); await handsReady(gift); letGoAll(G);
    await tweenTo(gift, carryPose(W, .3, .78, { q: GIFT_Q_ME }), trMs(800));
    // Gus sits back down beside him to watch
    await G.walkPath([[2.05, 2.4]]); G.faceToward(3, 2.4); await sleep(300); G.sit(1.62, 2.4, Math.PI / 2, .55); G.look = gift.position.clone(); W.look = gift.position.clone();
    await trLines([['Wendell', 'Thank you, Gus. Look at this paper. Little teacups!', 'happy'], ['Gus', 'I picked it specially! Open it! Open it!', 'excited']]);
    // the album inside, where the paper was
    gift.updateMatrixWorld(true); const gp = COLL.props.worldToLocal(gift.getWorldPosition(V())), gq = gift.getWorldQuaternion(new THREE.Quaternion());
    al.jacket.visible = true; al.jacket.position.copy(gp); al.jacket.quaternion.copy(gq); al.state = 'out';
    // the ribbon off, the paper in two halves
    noise(.35, .14, 0, 3500, 'highpass'); gift.userData.rib.visible = false; gift.userData.tag.visible = false;
    const bow = gift.userData.bow; bow.visible = false;
    await sleep(trMs(300)); noise(.8, .16, 0, 5000, 'highpass');
    const [h0, h1] = gift.userData.halves;
    await tween(trMs(900), e => { h0.position.x = -TR_GIFT[0] / 4 - e * .18; h1.position.x = TR_GIFT[0] / 4 + e * .18; h0.rotation.y = -e * 1.2; h1.rotation.y = e * 1.2; for (const h of [h0, h1]) { const s = Math.max(.02, 1 - e * .9); h.scale.set(s, s, 1); } });
    h0.visible = h1.visible = false; gift.visible = false;
    twoHands(W, al.jacket, .15, .02, 0);
    TREE.giftOpenedNow = true; if (!TREE.preview) { MEM.xmasAlbum = true; saveMem(); }
    await trLines([['Wendell', 'A Teaspoon Christmas! By the Teaspoon Trio!', 'surprised'], ['Gus', 'It\'s your favourite band, but Christmassy!', 'excited']]);
    // he turns it round to show it off
    await tweenTo(al.jacket, carryPose(W, .32, .8, { q: GIFT_Q }), trMs(900));
    await trSay('Wendell', 'Oh, Gus. It\'s perfect. Thank you.', 'happy');
    // the bow: Gus pops it on his own head
    G.head.add(bow); bow.visible = true; bow.position.set(0, 0, GUS.s.headR * GUS.s.headScale[2] + .07); bow.rotation.set(0, 0, 0); bow.scale.setScalar(1.6); TREE.bow = bow;
    await trSay('Gus', 'And I\'m keeping the bow!', 'silly');
    await trLines([['Wendell', 'Shall we put it on?', 'happy'], ['Gus', 'Yes! Christmas jazz!', 'excited']]);
    // over to the record corner, filed on the shelf, then played the proper, careful way
    W.stand(); await carryTo(al.jacket, W, .3, .7, { q: GIFT_Q }, 500); SHOW.camLock = false;
    await goTo(W, 'records'); W.faceToward(.27, .52); await sleep(trMs(300)); uncarry(al.jacket);
    await tweenTo(al.jacket, shelfPose(al), trMs(1100), null, true); al.state = 'shelf'; letGoAll(W);
    await doAction(W, 'play_j7').catch(e => diag('Christmas record: ' + e.message));
    await trLines([['Gus', 'Merry Christmas, Wendell.', 'happy'], ['Wendell', 'Merry Christmas, Gus. And a very merry Christmas to everyone watching.', 'happy', 'turn_to_camera']]);
    diag('Christmas morning: Wendell opened Gus\'s present, A Teaspoon Christmas');
  } finally {
    TREE.busy = false; TREE.follow = []; letGoAll(W); letGoAll(G); SHOW.camLock = false;
    if (!TREE.preview) { MEM.xmasAlbum = true; saveMem(); }
    if (TREE.gift) TREE.gift.visible = false;
    if (al.state === 'out') { applyPose(al.jacket, shelfPose(al)); al.state = 'shelf'; }
    xmasAlbumSync();
  }
}
// the bow comes off Gus's head at bedtime (and never survives a reload)
function giftBowOff() { if (TREE.bow && TREE.bow.parent && TREE.bow.parent !== TREE.gift) { TREE.bow.parent.remove(TREE.bow); TREE.gift.add(TREE.bow); TREE.bow.visible = false; TREE.bow = null; } }

// ============================================================================
// PACKING IT AWAY (from January 7th): the same steps, in exact reverse, top-down
// ============================================================================
async function treePackSkit() {
  treeBuild(); TREE.busy = true; SHOW.putterNote = { treedown: true }; const W = WEN, G = GUS;
  try {
    if (!TREE.stand.visible || TREE.stand.parent !== TREE.g) treeStanding();
    for (const p of [W, G]) { await putAwayHeld(p).catch(() => {}); letGoAll(p); if (p.posture !== 'stand') p.stand(); }
    let layer = 0;
    if (TREE.startAt !== 'poles') {
    await trLines([['Wendell', 'Twelfth Night has come and gone, Gus. It\'s time to pack the tree away.', 'sad'], ['Gus', 'Already? It went so fast.', 'sad'],
      ['Wendell', 'It\'ll be back next December. That\'s what makes it special.', 'happy']]);
    // Gus brings the box from the closet, onto the peninsula
    SHOW.camLock = false; treeIntoBox(TREE.box); treeStanding(); TREE.boxG.visible = TREE.lid.visible = TREE.tissue.visible = false;
    const fetch = (async () => {
      await goTo(G, 'bBedDoor'); await goTo(G, 'closetIn'); await goTo(G, 'closet'); G.faceToward(7.75, 5.2); await sleep(trMs(500));
      TREE.boxG.visible = TREE.lid.visible = true; TREE.boxG.attach(TREE.lid); poseIn(TREE.lid, { p: V(0, 0, .065), q: trQ(0, 0, 0) });
      carry(TREE.boxG, G, .3, .42, { yaw: Math.PI / 2 }); holdOn(G, 1, TREE.boxG, [0, -.25, .05]); holdOn(G, -1, TREE.boxG, [0, .25, .05]);
      await goTo(G, 'bBedDoor'); await G.walkPath([[2.0, 3.5]]); G.faceToward(2.0, 5);
      uncarry(TREE.boxG); await tweenTo(TREE.boxG, trP(TREE.box, trQ(0, 0, 0)), trMs(900), null, true); letGoAll(G);
      TREE.g0.attach(TREE.lid); twoHands(G, TREE.lid, .2, 0, .03, { lean: .3 }); await handsReady(TREE.lid); await tweenTo(TREE.lid, lidLeanPose(), trMs(900), null, true); letGoAll(G);
      TREE.tissue.visible = true; poseIn(TREE.tissue, trP([1.55, 4.72, .815], trQ(0, 0, .2)));        // (the tissue came out with it)
    })();
    // Wendell carries the tree back out to the open floor
    trCam(...TR_SHOTS.window); treeSolid(null);
    await W.walkPath([[TREE.spot[0] + .45, TREE.spot[1]]]); W.faceToward(...TREE.spot); await sleep(300);
    holdOn(W, 1, TREE.g, [0, -.025, .46]); holdOn(W, -1, TREE.g, [0, .025, .56]); await handsReady(TREE.g);
    await tween(trMs(400), e => { TREE.g.position.z = .05 * e; });
    const lift = { o: TREE.g, p: W, fwd: .45, z: .05, yaw: TREE.g.rotation.z - W.heading }; TREE.follow.push(lift);
    await W.walkPath([[1.0, 3.3], [TREE.build[0] + .45, TREE.build[1]]]); W.faceToward(...TREE.build); await sleep(300);
    uncarry(TREE.g); { const g = TREE.g, x0 = g.position.x, y0 = g.position.y; await tween(trMs(500), e => { g.position.x = x0 + (TREE.build[0] - x0) * e; g.position.y = y0 + (TREE.build[1] - y0) * e; g.position.z = .05 * (1 - e); }); }
    letGoAll(W); await fetch;
    await Promise.all([W.walkPath([TREE.marks.Wendell]), G.walkPath([TREE.marks.Gus])]); W.faceToward(...TREE.build); G.faceToward(...TREE.build);
    trCam(...TR_SHOTS.build);
    // the spike first
    await trSay('Wendell', 'Everything comes out in the opposite order. The spike first.', 'thinking');
    holdOn(G, -1, TREE.spike, [0, 0, .02], { lean: .2 }); await handsReady(TREE.spike); TREE.g0.attach(TREE.spike);
    await tweenTo(TREE.spike, treeToFlat({ p: V(0, 0, TR_TOP + .06), q: trQ(0, 0, 0) }), trMs(600));
    await tweenTo(TREE.spike, trP([TREE.build[0] + .05, TREE.build[1] - .2, .6], trQ(0, 0, 0)), trMs(600));
    holdOn(W, 1, TREE.spike, [0, 0, .02]); await handsReady(TREE.spike); letGo(G, -1); await carryTo(TREE.spike, W, .2, .75, { left: .12 }, 400); uncarry(TREE.spike); TREE.spike.visible = false; letGo(W, 1);      // (into his cardigan pocket)
    const PACK_TALK = [
      [['Gus', 'Then the white ones. The baby branches.', 'happy'], ['Wendell', 'Pull each one straight out, along the slant of its hole. No yanking.', 'thinking']],
      [['Gus', 'Wendell, what was your favourite part of Christmas?', 'thinking'], ['Wendell', 'Christmas morning. Your face when I opened your present.', 'happy'], ['Gus', 'Mine too!', 'excited']],
      [['Gus', 'Do you have a New Year\'s resolution?', 'thinking'], ['Wendell', 'To read one new book every month. And you?', 'happy'], ['Gus', 'To learn to whistle with two fingers!', 'excited'], ['Wendell', 'Heaven help us.', 'prim']],
      [['Wendell', 'In some places, people take their trees down on Twelfth Night, the night before the Epiphany, on January the sixth.', 'thinking'], ['Gus', 'We\'re a little late!', 'silly'], ['Wendell', 'A day or two. The tree doesn\'t mind.', 'happy']],
      [['Gus', 'The black ones are last, because they went in first.', 'proud'], ['Wendell', 'Exactly. Last in, first out. First in, last out.', 'proud']]
    ];
    // row by row, from the top: Gus pulls each branch out and passes it back; Wendell bundles the row, then lays it in the box
    // (white first, so the black ones end up on top)
    for (let ri = TR_ROWS.length - 1; ri >= 0; ri--) {
      const row = TREE.branches.filter(b => b.userData.ri === ri), R = TR_ROWS[ri];
      const bundle = new THREE.Group(); TREE.g0.add(bundle); carry(bundle, W, .2, .62, { left: -.14, q: trQ(0, -1.25, 0) }); treeTick(0);
      const talk = (async () => { for (const L of PACK_TALK[TR_ROWS.length - 1 - ri]) await trSay(...L); })();
      for (const br of row) {
        holdOn(W, 1, TREE.g, [0, 0, .56], { lean: .2 }); await handsReady(TREE.g); await treeTurnTo(holeFacing(ri, br.userData.k, G), trMs(650)); letGo(W, 1);
        holdOn(G, -1, br, [.014, 0, 0], { lean: TR_LEAN[ri] }); await handsReady(br); TREE.g0.attach(br);
        await tweenTo(br, treeToFlat(holeLocal(ri, br.userData.k, .08)), trMs(550)); treeFluff(br, .55);
        await tweenTo(br, trP([TREE.build[0] + .05, TREE.build[1] - .2, .5 + ri * .03], trQ(0, -.2, Math.PI)), trMs(550));
        holdOn(W, 1, br, [.04, 0, 0], { lean: .25 }); await handsReady(br); letGo(G, -1);
        bundle.updateMatrixWorld(true); const into = { p: bundle.position.clone(), q: bundle.quaternion.clone() };
        await tweenTo(br, into, trMs(500)); bundle.attach(br); poseIn(br, { p: V(0, (row.indexOf(br) - row.length / 2) * .006, 0), q: trQ(0, 0, 0) }); treeFluff(br, .4); letGo(W, 1);
      }
      await talk;
      // into the box
      trCam(...TR_SHOTS.counter); await W.walkPath([TREE.wenCounter]); W.faceToward(TREE.wenCounter[0], 5); await sleep(200);
      uncarry(bundle); holdOn(W, -1, bundle, [0, .012, .02], { lean: .3 }); await handsReady(bundle);
      const B = boxToFlat({ p: V(.0, 0, .014 + layer * .012), q: trQ(0, 0, 0) });
      await tweenTo(bundle, trP([TREE.box[0] + .1, 4.25, .95], trQ(0, 0, Math.PI)), trMs(650)); await tweenTo(bundle, { p: B.p.clone().add(V(.05, 0, 0)), q: trQ(0, 0, Math.PI) }, trMs(650), null, true);
      letGo(W, -1); layer += ri === 0 ? 0 : 1; SFX.click();
      if (ri > 0) { await W.walkPath([TREE.marks.Wendell]); W.faceToward(...TREE.build); trCam(...(ri % 2 ? TR_SHOTS.buildW : TR_SHOTS.buildClose)); }
      // (bundles stay as they are, in the box)
    }
    } else {        // (testing only: start with the branches already bundled in the box)
      treeIntoBox(TREE.box); treeStanding(TREE.build, 0); treeSolid(null); for (const o of [TREE.boxG, TREE.tissue]) o.visible = true; TREE.tissue.visible = true; poseIn(TREE.tissue, trP([1.55, 4.72, .815], trQ(0, 0, .2))); TREE.lid.visible = true; poseIn(TREE.lid, lidLeanPose());
      for (const br of TREE.branches) { TREE.g0.attach(br); poseIn(br, boxToFlat(boxLocalPose(br, br.userData.ri * 5 + br.userData.k))); br.visible = true; }
      TREE.g0.attach(TREE.spike); TREE.spike.visible = false; W.setPlace(...TREE.marks.Wendell, -Math.PI / 2); G.setPlace(...TREE.marks.Gus, Math.PI / 2);
      layer = 5;
    }
    // the top half of the pole, the bottom half (a quarter turn back), the stand folded flat
    trCam(...TR_SHOTS.buildClose);
    await W.walkPath([TREE.marks.Wendell]); W.faceToward(...TREE.build);
    await trSay('Wendell', 'Now the top half of the pole, out of its sleeve.', 'thinking');
    holdOn(W, 1, TREE.poleB, [0, 0, .28]); await handsReady(TREE.poleB); TREE.g0.attach(TREE.poleB);
    await tweenTo(TREE.poleB, treeToFlat({ p: V(0, 0, TR_JOIN + .07), q: trQ(0, 0, 0) }), trMs(700));
    await carryTo(TREE.poleB, W, .28, .45, { left: .1 }, 500); trCam(...TR_SHOTS.counter); await W.walkPath([TREE.wenCounter]); W.faceToward(TREE.wenCounter[0], 5); uncarry(TREE.poleB);
    await tweenTo(TREE.poleB, boxToFlat({ p: V(-.19, .0, .04 + layer * .012), q: trQ(0, Math.PI / 2, 0, 'XYZ') }), trMs(900), null, true); letGo(W, 1);
    await W.walkPath([TREE.marks.Wendell]); W.faceToward(...TREE.build); trCam(...TR_SHOTS.buildClose);
    await trSay('Wendell', 'A quarter turn back, and the bottom half lifts out.', 'thinking');
    holdOn(W, 1, TREE.poleA, [0, 0, .3]); await handsReady(TREE.poleA); TREE.g0.attach(TREE.poleA);
    await tweenTo(TREE.poleA, treeToFlat({ p: V(0, 0, .12), q: trQ(0, 0, -Math.PI / 2) }), trMs(900));
    await carryTo(TREE.poleA, W, .28, .3, { left: .1 }, 500); trCam(...TR_SHOTS.counter); await W.walkPath([TREE.wenCounter]); W.faceToward(TREE.wenCounter[0], 5); uncarry(TREE.poleA);
    await tweenTo(TREE.poleA, boxToFlat({ p: V(-.2, -.035, .04 + layer * .012), q: trQ(0, Math.PI / 2, 0, 'XYZ') }), trMs(900), null, true); letGo(W, 1);
    // Wendell had the spike in his pocket all this time: in it goes
    poseIn(TREE.spike, carryPose(W, .2, .75, { left: .12 })); TREE.spike.visible = true; holdOn(W, 1, TREE.spike, [0, 0, .02]); await tweenTo(TREE.spike, boxToFlat({ p: V(.17, .05, .05 + layer * .012), q: trQ(0, Math.PI / 2, 0, 'XYZ') }), trMs(800), null, true); letGo(W, 1);
    // the stand: Gus folds it and brings it over
    await G.walkPath([[TREE.build[0] - .3, TREE.build[1]]]); G.faceToward(...TREE.build); TREE.g0.attach(TREE.stand);
    await trSay('Gus', 'I\'ll fold the stand. Swing the bar round... flat!', 'happy');
    holdOn(G, -1, TREE.stand.userData.fold, [.12, 0, .01], { lean: .5 }); await tween(trMs(1000), e => standFold(TREE.stand, 1 - e)); SFX.creak();
    holdOn(G, -1, TREE.stand, [.09, 0, .008], { lean: .5 }); holdOn(G, 1, TREE.stand, [-.09, 0, .008], { lean: .5 }); await handsReady(TREE.stand);
    await tweenTo(TREE.stand, trP([TREE.build[0] - .05, TREE.build[1], .45], trQ(0, 0, 0)), trMs(800));
    await carryTo(TREE.stand, G, .3, .45, {}, 500); trCam(...TR_SHOTS.counter); await G.walkPath([[2.12, 3.62]]); G.faceToward(2.0, 5); uncarry(TREE.stand);
    holdOn(W, -1, TREE.stand, [.11, 0, .008]); holdOn(W, 1, TREE.stand, [-.11, 0, .008]); await W.walkPath([[2.38, 4.0]]); W.faceToward(2.3, 5); await handsReady(TREE.stand); letGoAll(G);
    await tweenTo(TREE.stand, boxToFlat({ p: V(-.08, .03, .06 + layer * .012), q: trQ(0, 0, 0) }), trMs(900), null, true); letGoAll(W);
    // the tissue over the top, and the lid
    await trSay('Wendell', 'The tissue on top, to keep the needles nice.', 'happy');
    holdOn(W, 1, TREE.tissue, [.2, 0, 0]); await handsReady(TREE.tissue); noise(.5, .1, 0, 5000, 'highpass');
    await tweenTo(TREE.tissue, boxToFlat({ p: V(0, 0, .086), q: trQ(0, 0, 0) }), trMs(1000), null, true); letGo(W, 1);
    holdOn(W, 1, TREE.lid, [.23, 0, .03]); await handsReady(TREE.lid);
    await tweenTo(TREE.lid, trP([2.3, 4.4, .98], trQ(0, 0, 0)), trMs(800)); await tweenTo(TREE.lid, boxToFlat({ p: V(0, 0, .065), q: trQ(0, 0, 0) }), trMs(800), null, true); letGo(W, 1); SFX.creak();
    await trLines([['Gus', 'Goodnight, tree. See you next Christmas.', 'sad'], ['Wendell', 'Next December. It\'ll come round sooner than you think.', 'happy']]);
    // back in the closet
    await G.walkPath([[2.12, 3.98]]); G.faceToward(2.0, 5);
    for (const o of [TREE.lid, TREE.tissue, TREE.stand, TREE.poleA, TREE.poleB, TREE.spike, ...TREE.g0.children.filter(o => o.isGroup && o.children.some(c => c.name && c.name.startsWith('Branch')))]) TREE.boxG.attach(o);
    holdOn(G, 1, TREE.boxG, [0, -.22, .05]); holdOn(G, -1, TREE.boxG, [0, .22, .05]); await handsReady(TREE.boxG);
    carry(TREE.boxG, G, .3, .42, { yaw: Math.PI / 2 }); SHOW.camLock = false;
    await goTo(G, 'bBedDoor'); await goTo(G, 'closetIn'); await goTo(G, 'closet'); G.faceToward(7.75, 5.2); await sleep(trMs(500));
    uncarry(TREE.boxG); letGoAll(G); SFX.creak();
    diag('Puttering Time: the Christmas tree is packed away until next December');
  } finally {
    TREE.busy = false; TREE.follow = []; letGoAll(W); letGoAll(G); SHOW.camLock = false;
    if (!TREE.preview) { MEM.tree = { sy: trNow().sy, up: false }; saveMem(); }
    // put every piece back in its own place, ready for next year (and out of sight)
    for (const o of [...TREE.g0.children]) if (o !== TREE.g && o.isGroup && !o.name) { for (const c of [...o.children]) TREE.g0.attach(c); TREE.g0.remove(o); }
    for (const o of [...TREE.boxG.children]) if (o.isGroup) TREE.g0.attach(o);
    for (const br of TREE.branches) TREE.g0.attach(br);
    treeHideAll(); treeSolid(null);
  }
}
// ---- previews (over and over): ?preview=tree, ?preview=treedown, ?preview=gift ----
async function treePreview(kind) {
  TREE.preview = kind; previewWake(); await sleep(1500);
  for (;;) {
    try {
      treeBuild(); TREE.giftOpenedNow = false; giftBowOff();
      if (kind === 'tree') { treeHideAll(); treeSolid(null); xmasAlbumSync(); await treeSkit(); }
      if (kind === 'treedown') { treeStanding(); await treePackSkit(); }
      if (kind === 'gift') { const al = REC.byKey.j7; recResetInstant(); al.jacket.visible = false; treeStanding(); giftShow(true); await xmasGiftSkit(); stopMusic(); }
    } catch (e) { diag('Preview recovered from: ' + (e && e.message)); }
    putterCleanup(); await sleep(4000);
  }
}
