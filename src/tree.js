// ============================================================================
// THE CHRISTMAS TREE (tree.js)
// A six-foot, 1960s-style knock-down tree, the kind that lives in a long box: a green-painted wooden pole in two halves
// with drilled holes in rows (two tiers of holes to a row, spiralling round), a folding metal X stand, a wooden spike for
// the top, and 39 wire branches with spruce needles. Each branch's stem is dipped in paint, matching a dot by its row:
//   BLACK (bottom, longest), BLUE, YELLOW, RED, WHITE (top, shortest). They go in bottom-up and come out top-down.
// It stands in the living room by the partition wall, between the bedroom doorway and the kitchen.
// Who does what: Wendell carries the box and sorts (he can tell the colours); Gus stacks the piles from his bar stool,
// sets out the stand, and puts in the bottom rows while Wendell turns the tree for him; Wendell does the middle row;
// then Gus fetches his footstool from the kitchen and hands the top rows up to Wendell, standing on it.
// Hands are never anywhere but on things: everything is held, passed, carried and set down. When the tree turns, it turns
// the way that keeps every branch already in clear of both of them (trTurnFor).
//
// When it happens (Ottawa time):
//   December 1 to 24, and the tree isn't up yet ... the next Puttering Time is putting up the tree
//   December 25 to January 6 ......................... the tree is up (if they missed putting it up on screen, it's
//                                                       simply already up)
//   January 7 onward, tree still up .................. the next Puttering Time is packing it away, in reverse
//   Christmas morning ................................ Gus's present for Wendell is opened (see xmasGiftSkit)
// Wendell's present (Gus's gift, wrapped and propped under the tree) is the album "A Teaspoon Christmas"; it is not on
// the record shelf until he has unwrapped it.
// Previews: ?preview=tree (putting it up), ?preview=treedown (packing it away), ?preview=gift (Christmas morning).
// ============================================================================
const TR_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// the rows, bottom to top (the order they go in). Each row has two tiers of holes (z: lower, upper), alternating round the
// pole, so the branches spiral up it. len is the branch from the hole to its tip; el is how much the hole slants upward.
const TR_ROWS = [
  { key: 'black', name: 'black', col: '#151515', n: 9, z: [.32, .43], len: .37, el: .12 },
  { key: 'blue', name: 'blue', col: '#2D5DB8', n: 9, z: [.58, .69], len: .32, el: .16 },
  { key: 'yellow', name: 'yellow', col: '#E9C234', n: 8, z: [.84, .95], len: .265, el: .21 },
  { key: 'red', name: 'red', col: '#C4302A', n: 7, z: [1.1, 1.21], len: .21, el: .27 },
  { key: 'white', name: 'white', col: '#F4F0E4', n: 6, z: [1.36, 1.48], len: .16, el: .36 }];
// a six-foot tree: two pole halves of about 82 cm, a sleeve where they join, and a spike that brings it to 1.8 m
const TR_POLE_R = .022, TR_SEAT = .012, TR_JOIN = .82, TR_TOP = 1.6;
const TREE = {
  built: false, g0: null, g: null, branches: [], follow: [], fast: 1,
  // where it lives (and is put together): in the living room by the partition wall, between the bedroom doorway and the
  // kitchen. (By the west window a tree this big would block the only way through to the record corner.)
  spot: [3.99, 3.93],
  box: [2.52, 4.362, .80],              // the box, opened on the east end of the peninsula
  gusStool: [2.0, 3.95],                // Gus's bar stool (he stacks the piles from it)
  wenCounter: [2.92, 3.92],             // where Wendell stands at the box
  closet: [7.75, 4.6], solid: null, occBase: null
};
const TR_PILE_X = [1.715, 1.78, 1.845, 1.91, 1.975];      // the five piles, just west of the box, in front of Gus's stool
const TR_ROT = -2.25 + Math.PI / 4;                        // how the finished tree stands (the X stand's feet clear of the present)
const TR_GIFT_A = -2.25;                                   // the present goes on this side (toward the room)
const TR_GIFTSTAND = () => atS(-1.4, .6);                // where Gus crouches to put it there (beside it, not in front of the camera)

// ---- the date ----
function trNow() { const o = ottawaNow(), y = +String(o.date).slice(0, 4), m = TR_MONTHS.indexOf(o.month); return { o, y, m, d: o.day, sy: m === 11 ? y : y - 1 }; }
function treeIsUp() { const t = trNow(), T = MEM.tree; return !!(T && T.up && T.sy === t.sy && (t.m === 11 || t.m === 0)); }
// what the tree should be doing now: 'build' (put it up at the next Puttering Time), 'pack' (take it down), or null
function treeDue() {
  if (TREE.preview) return null;
  const t = trNow(), up = treeIsUp();
  if (t.m === 11 && t.d < 25 && !up) return 'build';
  if (t.m === 11 && t.d === 24 && up && !decDone()) return 'decorate';
  if (t.m === 0 && t.d >= 7 && up) return 'pack';
  return null;
}
// the album is Wendell's once he has opened it (or, for anyone tuning in later, from Boxing Day 2026 on)
function xmasAlbumOwned() { if (TREE.giftOpenedNow) return true; if (TREE.preview === 'gift' || TREE.preview === 'morning') return false; if (MEM.xmasAlbum) return true; const t = trNow(); return t.y > 2026 || (t.y === 2026 && t.m === 11 && t.d >= 26); }
function giftWaiting() { return treeIsUp() && !xmasAlbumOwned(); }
function sleepsToChristmas() { const t = trNow(); if (t.m !== 11 || t.d >= 25) return 0; return 25 - t.d; }

// ============================================================================
// THE PIECES
// ============================================================================
function trCanvasMat(w, h, draw, o = {}) { const { ctx, tex } = canvasTex(w, h); draw(ctx, w, h); tex.anisotropy = 4; tex.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: tex, roughness: o.rough ?? .8, ...o.extra }); }
function trMesh(geo, mat, at, rot) { const m = new THREE.Mesh(geo, mat); if (at) m.position.set(...at); if (rot) m.rotation.set(...rot); m.castShadow = true; m.receiveShadow = true; return m; }
const TRM = {};
// spruce needles, as on the real thing: short stiff needles all round a little twig, dark at the base, lighter at the tips.
// One strip of twig, tiling along its length (u), with the needles fanning out forward on both sides (v), on clear ground.
function trNeedleTex() {
  const W = 256, H = 64, { ctx: c, tex } = canvasTex(W, H); c.clearRect(0, 0, W, H);
  const pxU = W / .1, pxV = H / .05;          // the strip is 10 cm of twig long and 5 cm across
  const needle = (x, side, a, l, base, tip, wd) => {
    const dx = Math.cos(a) * l * pxU, dy = Math.sin(a) * l * pxV * side, y0 = H / 2 + side * 1.5;
    for (const o of [-W, 0, W]) {
      c.lineCap = 'round'; c.lineWidth = wd; c.strokeStyle = base; c.beginPath(); c.moveTo(x + o, y0); c.lineTo(x + o + dx * .62, y0 + dy * .62); c.stroke();
      c.lineWidth = wd * .8; c.strokeStyle = tip; c.beginPath(); c.moveTo(x + o + dx * .55, y0 + dy * .55); c.lineTo(x + o + dx, y0 + dy); c.stroke();
    }
  };
  const G = [['#1B4A2E', '#2F6A40'], ['#1E5232', '#367548'], ['#21563A', '#3D7C55'], ['#1D4D3A', '#3A7565']];       // (a little blue in some, like a spruce)
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < 170; i++) {
    const g = G[Math.floor(Math.random() * G.length)], side = Math.random() < .5 ? -1 : 1;
    needle(Math.random() * W, side, .5 + Math.random() * .6 - pass * .1, .012 + Math.random() * .007, g[0], pass === 2 ? '#4F8A5A' : g[1], 3.2 - pass * .5);
  }
  c.lineWidth = 2.5; c.strokeStyle = '#4A3F28'; c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.stroke();          // the twig itself
  tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4; tex.needsUpdate = true; return tex;
}
function treeMaterials() {
  if (TRM.pole) return;
  TRM.pole = new THREE.MeshStandardMaterial({ color: '#2E6B3F', roughness: .55 });
  TRM.hole = new THREE.MeshBasicMaterial({ color: '#0E1A10' });
  TRM.wood = new THREE.MeshStandardMaterial({ color: '#C99E6A', roughness: .7 });
  TRM.metal = new THREE.MeshStandardMaterial({ color: '#B23A2E', roughness: .45, metalness: .35 });
  TRM.brass = new THREE.MeshStandardMaterial({ color: '#C9A64A', roughness: .35, metalness: .6 });
  TRM.wire = new THREE.MeshStandardMaterial({ color: '#4E5A48', roughness: .5, metalness: .4 });
  const nt = trNeedleTex();
  TRM.needles = new THREE.MeshStandardMaterial({ map: nt, alphaTest: .42, side: THREE.DoubleSide, vertexColors: true, roughness: .82 });
  TRM.needleDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: nt, alphaTest: .42 });
  TRM.needleDist = new THREE.MeshDistanceMaterial({ map: nt, alphaTest: .42 });
  TRM.card = new THREE.MeshStandardMaterial({ color: '#C8A570', roughness: .9 });
  TRM.cardIn = new THREE.MeshStandardMaterial({ color: '#B8935E', roughness: .95, side: THREE.DoubleSide });
  TRM.tissue = new THREE.MeshStandardMaterial({ color: '#FBF7EE', roughness: 1, side: THREE.DoubleSide });
  // the lid: an old printed label (an invented brand)
  TRM.lid = trCanvasMat(512, 160, (c, w, h) => {
    c.fillStyle = '#E9DDC2'; c.fillRect(0, 0, w, h); c.fillStyle = '#B3372E'; c.fillRect(0, 0, w, 22); c.fillRect(0, h - 22, w, 22);
    c.fillStyle = '#2E6B3F'; for (let x = 10; x < w; x += 26) { c.beginPath(); c.moveTo(x, 18); c.lineTo(x + 8, 4); c.lineTo(x + 16, 18); c.fill(); }
    c.save(); c.translate(w * .5, h * .47); c.fillStyle = '#B3372E'; c.font = 'italic 800 44px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Parlour Pine', 0, 0); c.restore();
    txt(c, 'DELUXE KNOCK-DOWN CHRISTMAS TREE  ·  6 FT  ·  NO TOOLS NEEDED', w / 2, h * .76, 15, '#2E3A2A', 700);
    c.fillStyle = '#2E6B3F'; for (const s of [-1, 1]) { c.beginPath(); const x = w / 2 + s * 200; c.moveTo(x, 40); c.lineTo(x - 22, 98); c.lineTo(x + 22, 98); c.fill(); c.fillStyle = '#7A4A22'; c.fillRect(x - 4, 98, 8, 10); c.fillStyle = '#2E6B3F'; }
  });
  TRM.side = trCanvasMat(512, 96, (c, w, h) => { c.fillStyle = '#C8A570'; c.fillRect(0, 0, w, h); txt(c, 'PARLOUR PINE  ·  6 FT TREE  ·  THIS SIDE UP  →', w / 2, h / 2, 26, 'rgba(120,40,30,.75)', 800); });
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
// ---- a branch: a wire stem (its end dipped in the row's colour) carrying a spray of needled twigs ----
// The twigs are laid out twice, squashed flat (as they come out of the box) and fluffed right out, with the same twigs in
// the same order; fluffing a branch slides its twigs from the one layout to the other.
function trRand(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function trBranchTwigs(R, fl, seed) {
  const rnd = trRand(seed), out = [], L = R.len;
  // a real branch of this kind: a main stem and a couple of side stems coming off it (hinged, folded flat in the box,
  // spread when fluffed), each one a spray of needled twigs
  const sprays = [{ o: V(.03, 0, 0), yaw: 0, pitch: fl ? .05 : 0, L: L - .03 }];
  if (L > .12) for (const side of [-1, 1]) { const t = .04 + L * .22 + (side > 0 ? .02 : 0); sprays.push({ o: V(t, 0, 0), yaw: side * (fl ? .62 + rnd() * .15 : .04), pitch: fl ? (side > 0 ? .22 : -.1) : 0, L: (L - t) * .78 }); }
  if (L > .25) for (const side of [-1, 1]) { const t = .04 + L * .5; sprays.push({ o: V(t, 0, 0), yaw: side * (fl ? .5 : .03), pitch: fl ? (side > 0 ? -.15 : .28) : 0, L: (L - t) * .72 }); }
  for (const sp of sprays) {
    const q = trQ(0, -sp.pitch, sp.yaw), at = (x, y, z) => V(x, y, z).applyQuaternion(q).add(sp.o), dir = (x, y, z) => V(x, y, z).applyQuaternion(q).normalize();
    out.push({ a: at(.0, 0, 0), d: dir(1, 0, fl ? .05 : 0), L: sp.L, w: .042, w2: .03 });           // the stem's own twig
    let i = 0;
    for (let t = .02; t < sp.L - .02; t += .021, i++) for (const side of [-1, 1]) {
      const r1 = rnd(), r2 = rnd(), r3 = rnd(), tt = t + side * .005;
      const Ls = Math.min(.1, Math.max(.024, (sp.L - tt) * .62 + .02 + (r1 - .5) * .014));
      const ang = fl ? .85 + (r2 - .5) * .45 : .2 + (r2 - .5) * .06;
      const tilt = fl ? (((i + (side > 0 ? 1 : 0)) % 2 ? .5 : -.38) + (r3 - .5) * .45) : (r3 - .5) * .1;
      out.push({ a: at(tt, side * .004, 0), d: dir(Math.cos(ang), side * Math.sin(ang), Math.sin(ang) * Math.tan(tilt)), L: Ls, w: .04, w2: .026 });
    }
    for (const s of [-1, 0, 1]) out.push({ a: at(sp.L - .012, 0, 0), d: dir(Math.cos(s * .35), Math.sin(s * .35), fl ? .1 : 0), L: .028, w: .034, w2: .02 });   // a tuft at the tip
  }
  return out;
}
function trBranchGeo(R, seed) {
  const A = trBranchTwigs(R, 0, seed), B = trBranchTwigs(R, 1, seed), n = A.length * 3;
  const pos = new Float32Array(n * 12), pos2 = new Float32Array(n * 12), uv = new Float32Array(n * 8), col = new Float32Array(n * 12), nor = new Float32Array(n * 12), idx = [];
  const rnd = trRand(seed * 7 + 3), up = V(0, 0, 1), s1 = V(), s2 = V(), b = V(), P = [V(), V(), V(), V()];
  const quads = (T, arr) => {
    let q = 0;
    for (const tw of T) {
      s1.crossVectors(tw.d, up); if (s1.lengthSq() < 1e-6) s1.set(0, 1, 0); s1.normalize(); s2.crossVectors(tw.d, s1).normalize();
      b.copy(tw.a).addScaledVector(tw.d, tw.L);
      const sA = s1.clone(), sB = s1.clone().multiplyScalar(.5).addScaledVector(s2, .866), sC = s1.clone().multiplyScalar(-.5).addScaledVector(s2, .866);      // three strips, 60 degrees apart round the twig
      for (const s of [sA, sB, sC]) {
        P[0].copy(tw.a).addScaledVector(s, -tw.w / 2); P[1].copy(tw.a).addScaledVector(s, tw.w / 2); P[2].copy(b).addScaledVector(s, tw.w2 / 2); P[3].copy(b).addScaledVector(s, -tw.w2 / 2);
        for (let j = 0; j < 4; j++) { arr[q * 12 + j * 3] = P[j].x; arr[q * 12 + j * 3 + 1] = P[j].y; arr[q * 12 + j * 3 + 2] = P[j].z; }
        q++;
      }
    }
  };
  quads(A, pos); quads(B, pos2);
  let q = 0;
  for (const tw of A) for (let k = 0; k < 3; k++) {
    const u0 = rnd() * 4, u1 = u0 + tw.L / .1, tone = .9 + rnd() * .14;
    uv.set([u0, 0, u0, 1, u1, 1, u1, 0], q * 8);
    for (let j = 0; j < 4; j++) {
      const x = pos[q * 12 + j * 3], sh = (.74 + .26 * Math.min(1, Math.max(0, x / R.len))) * tone;       // darker in toward the stem
      col.set([sh, sh, sh], q * 12 + j * 3); nor.set([0, 0, 1], q * 12 + j * 3);
    }
    const o = q * 4; idx.push(o, o + 1, o + 2, o, o + 2, o + 3); q++;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(idx);
  g.userData.pos0 = pos.slice(); g.userData.pos1 = pos2;          // (squashed, and fluffed out: each branch slides between the two)
  g.computeBoundingSphere(); g.boundingSphere.radius += .06;
  return g;
}
const TR_GEO = {};
function makeBranch(R, k) {
  const g = new THREE.Group(); g.name = 'Branch_' + R.key;
  const key = R.key + (k % 3); if (!TR_GEO[key]) TR_GEO[key] = trBranchGeo(R, TR_ROWS.indexOf(R) * 31 + (k % 3) * 7 + 1);     // (three slightly different branches per row)
  g.add(trMesh(new THREE.CylinderGeometry(.0026, .0026, .07, 6), TRM.wire, [.02, 0, 0], [0, 0, Math.PI / 2]));          // the wire stem (its end goes in the hole)
  g.add(trMesh(new THREE.CylinderGeometry(.0042, .0042, .02, 8), TRM.dab[R.key], [.013, 0, 0], [0, 0, Math.PI / 2]));   // the dipped end, in the row's colour
  const G0 = TR_GEO[key], geo = new THREE.BufferGeometry();          // (its own positions, so it can be fluffed by itself; the rest is shared)
  for (const a of ['uv', 'color', 'normal']) geo.setAttribute(a, G0.attributes[a]); geo.setIndex(G0.index);
  geo.setAttribute('position', new THREE.BufferAttribute(G0.userData.pos0.slice(), 3)); geo.boundingSphere = G0.boundingSphere.clone(); geo.userData = G0.userData;
  const nd = new THREE.Mesh(geo, TRM.needles); nd.castShadow = true; nd.receiveShadow = true; nd.customDepthMaterial = TRM.needleDepth; nd.customDistanceMaterial = TRM.needleDist;
  nd.userData.t = 0; g.add(nd);
  g.userData = { R, needles: nd, fl: .4 };
  return g;
}
// fluff: 0.4 is squashed flat (as they come out of the box), 1 is spread right out
function treeFluff(br, k) {
  br.userData.fl = k; const nd = br.userData.needles, t = Math.max(0, Math.min(1, (k - .4) / .6)); if (Math.abs(nd.userData.t - t) < 1e-4) return;
  nd.userData.t = t; const a = nd.geometry.userData.pos0, b = nd.geometry.userData.pos1, P = nd.geometry.attributes.position, out = P.array;
  for (let i = 0; i < out.length; i++) out[i] = a[i] + (b[i] - a[i]) * t;
  P.needsUpdate = true;
}
// the X stand: two flat bars (one folds round to make the X), rubber feet, and a socket with two thumbscrews
function makeStand() {
  const g = new THREE.Group(); g.name = 'Tree_Stand';
  const bar = () => { const b = new THREE.Group(); b.add(trMesh(new THREE.BoxGeometry(.5, .032, .01), TRM.metal, [0, 0, .008])); for (const s of [-1, 1]) b.add(trMesh(new THREE.CylinderGeometry(.016, .016, .007, 12), TRM.wire, [s * .24, 0, .0035], [Math.PI / 2, 0, 0])); return b; };
  const a = bar(), b = bar(); b.position.z = .01; g.add(a, b); g.userData.fold = b;
  g.add(trMesh(new THREE.CylinderGeometry(.033, .036, .08, 18), TRM.metal, [0, 0, .056], [Math.PI / 2, 0, 0]));
  for (const s of [-1, 1]) { g.add(trMesh(new THREE.CylinderGeometry(.005, .005, .032, 8), TRM.brass, [s * .042, 0, .07], [0, 0, Math.PI / 2])); g.add(trMesh(new THREE.SphereGeometry(.009, 8, 6), TRM.brass, [s * .06, 0, .07])); }
  return g;
}
function standFold(st, k) { st.userData.fold.rotation.z = k * Math.PI / 2; }        // 0 folded, 1 an X
// the hole for branch k of a row: round the pole, alternating between the row's two tiers
function trHoleA(ri, k) { const R = TR_ROWS[ri]; return k / R.n * Math.PI * 2 + ri * .55; }
function trHoleZ(ri, k) { return TR_ROWS[ri].z[k % 2]; }
// a pole half: its holes and a paint dot beside each row; z0 is where the half starts on the finished pole
function makePoleHalf(z0, z1, rows, ferrule) {
  const g = new THREE.Group(), h = z1 - z0; g.name = 'Tree_Pole';
  g.add(trMesh(new THREE.CylinderGeometry(TR_POLE_R, TR_POLE_R, h, 16), TRM.pole, [0, 0, h / 2], [Math.PI / 2, 0, 0]));
  if (ferrule) g.add(trMesh(new THREE.CylinderGeometry(TR_POLE_R + .005, TR_POLE_R + .005, .05, 16), TRM.brass, [0, 0, h - .022], [Math.PI / 2, 0, 0]));
  for (const R of rows) {
    const ri = TR_ROWS.indexOf(R);
    for (let k = 0; k < R.n; k++) { const a = trHoleA(ri, k), hm = new THREE.Mesh(new THREE.CircleGeometry(.0055, 10), TRM.hole); hm.position.set(Math.cos(a) * (TR_POLE_R + .0006), Math.sin(a) * (TR_POLE_R + .0006), trHoleZ(ri, k) - z0); hm.rotation.set(0, Math.PI / 2, a, 'ZYX'); g.add(hm); }
    const ad = trHoleA(ri, 0) + Math.PI / R.n, dot = trMesh(new THREE.SphereGeometry(.005, 8, 6), TRM.dab[R.key], [Math.cos(ad) * TR_POLE_R, Math.sin(ad) * TR_POLE_R, (R.z[0] + R.z[1]) / 2 - z0]); g.add(dot);
  }
  return g;
}
// the spike: a wooden peg (hidden in the top of the pole), a collar, and a point
function makeSpike() {
  const g = new THREE.Group(); g.name = 'Tree_Spike';
  g.add(trMesh(new THREE.CylinderGeometry(.011, .011, .05, 10), TRM.wood, [0, 0, -.025], [Math.PI / 2, 0, 0]));
  g.add(trMesh(new THREE.CylinderGeometry(.021, .023, .014, 14), TRM.wood, [0, 0, .007], [Math.PI / 2, 0, 0]));
  g.add(trMesh(new THREE.ConeGeometry(.019, .15, 14), TRM.wood, [0, 0, .089], [Math.PI / 2, 0, 0]));
  return g;
}
// the box (open, origin at the middle of its floor, long side along x) and its lid; the tissue lies on top of everything
const TR_BOX = [.96, .31, .22];
function makeBox() {
  const g = new THREE.Group(); g.name = 'Tree_Box'; const [L, W, H] = TR_BOX, t = .005;
  g.add(trMesh(new THREE.BoxGeometry(L, W, t), TRM.cardIn, [0, 0, t / 2]));
  for (const s of [-1, 1]) { g.add(trMesh(new THREE.BoxGeometry(L, t, H), [TRM.card, TRM.card, TRM.card, TRM.card, TRM.side, TRM.side], [0, s * (W / 2 - t / 2), H / 2], [0, 0, s < 0 ? 0 : Math.PI])); g.add(trMesh(new THREE.BoxGeometry(t, W, H), TRM.card, [s * (L / 2 - t / 2), 0, H / 2])); }
  return g;
}
const TR_LID = { L: TR_BOX[0] + .014, W: TR_BOX[1] + .014, H: .04 };
function makeLid() {
  const g = new THREE.Group(); g.name = 'Tree_Lid'; const { L: Lw, W: Ww, H } = TR_LID, t = .005;
  g.add(trMesh(new THREE.BoxGeometry(Lw, Ww, t), [TRM.card, TRM.card, TRM.card, TRM.card, TRM.lid, TRM.cardIn], [0, 0, H - t / 2]));
  for (const s of [-1, 1]) { g.add(trMesh(new THREE.BoxGeometry(Lw, t, H), TRM.card, [0, s * Ww / 2, H / 2])); g.add(trMesh(new THREE.BoxGeometry(t, Ww, H), TRM.card, [s * Lw / 2, 0, H / 2])); }
  return g;        // (origin at the bottom of its rim)
}
function makeTissue() {
  const geo = new THREE.PlaneGeometry(TR_BOX[0] - .04, TR_BOX[1] - .03, 22, 7), p = geo.attributes.position;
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
  TREE.stand = makeStand(); TREE.poleA = makePoleHalf(TR_SEAT, TR_JOIN, TR_ROWS.slice(0, 3), true); TREE.poleB = makePoleHalf(TR_JOIN, TR_TOP, TR_ROWS.slice(3), false);
  TREE.spike = makeSpike(); TREE.boxG = makeBox(); TREE.lid = makeLid(); TREE.tissue = makeTissue(); TREE.gift = makeGift();
  TREE.branches = [];
  TR_ROWS.forEach((R, ri) => { for (let k = 0; k < R.n; k++) { const b = makeBranch(R, k); b.userData.ri = ri; b.userData.k = k; TREE.branches.push(b); } });
  TREE.g = new THREE.Group(); TREE.g.name = 'Christmas_Tree'; g0.add(TREE.g);
  for (const o of [TREE.stand, TREE.poleA, TREE.poleB, TREE.spike, TREE.boxG, TREE.lid, TREE.tissue, TREE.gift, ...TREE.branches]) g0.add(o);
  TREE.built = true; treeHideAll();
}
function treeHideAll() { if (!TREE.built) return; for (const o of TREE.g0.children) o.visible = false; TREE.g.visible = true; for (const o of TREE.g.children) o.visible = false; }

// ============================================================================
// POSES (all in the frame of the flat: x east, y north, z up)
// ============================================================================
const trQ = (x, y, z, ord = 'ZYX') => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, ord));
const trP = (p, q) => ({ p: Array.isArray(p) ? V(...p) : p.clone(), q: q.clone() });
// a turn that points a thing's own x axis along a direction
const qDir = (x, y, z) => new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), V(x, y, z).normalize());
const qBasis = (bx, by, bz) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(...bx), V(...by), V(...bz)));
const trDir = a => [Math.cos(a), Math.sin(a)];
function atS(a, r) { const S = TREE.spot; return [S[0] + Math.cos(a) * r, S[1] + Math.sin(a) * r]; }
// a hole's pose on the tree, in the tree's own frame (out: that far out along the hole, as a branch is slid in)
function holeLocal(ri, k, out = 0) {
  const R = TR_ROWS[ri], a = trHoleA(ri, k), dir = V(Math.cos(a) * Math.cos(R.el), Math.sin(a) * Math.cos(R.el), Math.sin(R.el));
  const p = V(Math.cos(a) * TR_POLE_R, Math.sin(a) * TR_POLE_R, trHoleZ(ri, k)).addScaledVector(dir, out);
  return { p, q: trQ(0, -R.el, a) };
}
// a pose in the tree's frame, in the flat's frame (the tree only ever turns about its pole)
function treeToFlat(P) { const g = TREE.g, q = trQ(0, 0, g.rotation.z); return { p: P.p.clone().applyQuaternion(q).add(g.position), q: q.clone().multiply(P.q) }; }
function poseIn(o, P) { o.position.copy(P.p); o.quaternion.copy(P.q); }
// in the box: everything jumbled, branches on top (stems toward the +x end), the pole halves, stand and spike underneath
function boxLocalPose(br, i) {
  const r = (n => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); });
  const R = br.userData.R, x0 = TR_BOX[0] / 2 - .03 - r(i) * .06;
  return { p: V(x0, -.08 + r(i + 7) * .16, .05 + (i / TREE.branches.length) * .09 + r(i + 3) * .006), q: trQ(0, 0, Math.PI + (r(i + 11) - .5) * .3) };
}
function boxToFlat(P) { const b = TREE.boxG; b.updateMatrixWorld(true); return { p: P.p.clone().applyQuaternion(b.quaternion).add(b.position), q: b.quaternion.clone().multiply(P.q) }; }
const TR_LIDZ = TR_BOX[2] - TR_LID.H + .006;              // the lid, on: its rim over the top of the box
// the lid, set aside: standing on its long edge on the floor, leaning against the front of the peninsula between the two
// bar stools, its label toward the room
const TR_LIDX = 1.45;
function lidLeanPose() { const th = Math.PI / 2 - .25, hw = TR_LID.W / 2; return trP([TR_LIDX, 4.33 - hw * Math.sin(.25), hw * Math.sin(th)], trQ(th, 0, 0, 'XYZ')); }
// the tissue, folded in four, on the seat of the other bar stool
function tissueFoldedPose() { return trP([1.0, 3.95, .536], trQ(0, 0, .3)); }
// the five piles: in front of Gus's stool, stems toward the edge, each branch lying north
function pilePose(ri, n) { const j = (n * 37 % 7) / 7 - .5; return trP([TR_PILE_X[ri] + j * .008, 4.235 + (n % 2) * .006, TREE.box[2] + .028 + n * .011], trQ(0, 0, Math.PI / 2 + j * .06)); }
// put everything back in the box (the start of putting it up, and the end of packing it away)
function treeIntoBox(at) {
  treeBuild(); TREE.follow = [];
  for (const o of [...TREE.g0.children]) if (o !== TREE.g && o.isGroup && !o.name) { for (const c of [...o.children]) TREE.g0.attach(c); TREE.g0.remove(o); }    // (old bundles)
  for (const o of [...TREE.boxG.children]) if (o.isGroup) TREE.g0.attach(o);
  for (const o of [TREE.stand, TREE.poleA, TREE.poleB, TREE.spike, TREE.lid, TREE.tissue, TREE.gift, ...TREE.branches]) TREE.g0.attach(o);
  treeHideAll();
  const b = TREE.boxG; b.visible = true; b.position.set(...(at || TREE.box)); b.quaternion.set(0, 0, 0, 1); b.scale.set(1, 1, 1);
  poseIn(TREE.stand, boxToFlat({ p: V(0, -.075, .014), q: trQ(0, 0, 0) })); standFold(TREE.stand, 0); TREE.stand.visible = true;
  poseIn(TREE.poleA, boxToFlat({ p: V(-.43, .035, .027), q: trQ(0, Math.PI / 2, 0, 'XYZ') })); TREE.poleA.visible = true;
  poseIn(TREE.poleB, boxToFlat({ p: V(-.43, .09, .027), q: trQ(0, Math.PI / 2, 0, 'XYZ') })); TREE.poleB.visible = true;
  poseIn(TREE.spike, boxToFlat({ p: V(.3, .085, .02), q: trQ(0, Math.PI / 2, 0, 'XYZ') })); TREE.spike.visible = true;
  const order = TREE.branches.map((b, i) => [b, (Math.sin(i * 12.9898) * 43758.5) % 1]).sort((a, c) => a[1] - c[1]).map(x => x[0]);
  order.forEach((br, i) => { poseIn(br, boxToFlat(boxLocalPose(br, i))); treeFluff(br, .4); br.visible = true; br.userData.boxOrder = i; });
  TREE.tissue.visible = true; TREE.tissue.scale.set(1, 1, 1); poseIn(TREE.tissue, boxToFlat({ p: V(0, 0, TR_BOX[2] - .022), q: trQ(0, 0, 0) }));
  TREE.lid.visible = true; poseIn(TREE.lid, boxToFlat({ p: V(0, 0, TR_LIDZ), q: trQ(0, 0, 0) }));
  return order;
}
// the box and everything in it moving as one (carried, or set down)
const trBoxThings = () => [TREE.lid, TREE.tissue, TREE.stand, TREE.poleA, TREE.poleB, TREE.spike, ...TREE.branches.filter(b => b.parent === TREE.g0), ...TREE.g0.children.filter(o => o.isGroup && !o.name)];
function boxPack(on) { if (on) { for (const o of trBoxThings()) if (o.parent === TREE.g0 && o !== TREE.boxG) { TREE.boxG.attach(o); o.visible = true; } } else for (const o of [...TREE.boxG.children]) if (o.isGroup) TREE.g0.attach(o); }
// the finished tree, standing in its spot
function treeStanding(at = TREE.spot, rot = TR_ROT) {
  treeBuild(); treeHideAll(); TREE.follow = [];
  const g = TREE.g; g.position.set(at[0], at[1], 0); g.rotation.set(0, 0, rot);
  for (const [o, P] of [[TREE.stand, { p: V(0, 0, 0), q: trQ(0, 0, 0) }], [TREE.poleA, { p: V(0, 0, TR_SEAT), q: trQ(0, 0, 0) }], [TREE.poleB, { p: V(0, 0, TR_JOIN), q: trQ(0, 0, 0) }], [TREE.spike, { p: V(0, 0, TR_TOP), q: trQ(0, 0, 0) }]]) { g.attach(o); poseIn(o, P); o.visible = true; }
  standFold(TREE.stand, 1);
  for (const br of TREE.branches) { g.attach(br); poseIn(br, holeLocal(br.userData.ri, br.userData.k)); treeFluff(br, 1); br.visible = true; }
  treeSolid(at);
}
// the present, standing up and leaning back against the stand, under the bottom branches on the room side
function giftPose() { const [x, y] = atS(TR_GIFT_A, .27); return trP([x, y, .158], trQ(0, Math.PI / 2 - .26, 0, 'XYZ').premultiply(trQ(0, 0, TR_GIFT_A)).multiply(trQ(0, 0, Math.PI / 2))); }
const GIFT_Q = trQ(Math.PI / 2, 0, 0, 'XYZ');          // held upright in front of him, its front facing away (to show it)
const GIFT_Q_ME = trQ(-Math.PI / 2 + .5, 0, 0, 'XYZ'); // held up in front of him, its front tipped toward his own face
function giftShow(on) {
  treeBuild(); const G = TREE.gift; G.visible = !!on; if (!on) return;
  TREE.g0.attach(G); poseIn(G, giftPose()); for (const h of G.userData.halves) { h.visible = true; h.scale.set(1, 1, 1); h.position.y = 0; h.rotation.set(0, 0, 0); h.position.x = (h === G.userData.halves[0] ? -1 : 1) * TR_GIFT[0] / 4; }
  const bow = G.userData.bow; if (bow.parent !== G) { if (bow.parent) bow.parent.remove(bow); G.add(bow); TREE.bow = null; } bow.position.set(0, 0, TR_GIFT[2] / 2 + .004); bow.scale.setScalar(1); bow.rotation.set(0, 0, 0);
  G.userData.rib.visible = G.userData.bow.visible = G.userData.tag.visible = true;
}
// the standing tree is something to walk round: its footprint goes into the floor map, and the way through from the
// living room to the kitchen moves over a little to go round it
function treeSolid(at, r = .37) {
  if (!TREE.passHome) TREE.passHome = NODES.pass.slice();
  const i = SOLIDS.indexOf(TREE.solid); if (i >= 0) SOLIDS.splice(i, 1); TREE.solid = null;
  if (OCC.g && !TREE.occBase) TREE.occBase = { g: OCC.g.slice(), zlo: OCC.zlo.slice(), zhi: OCC.zhi.slice() };
  if (TREE.occBase) { OCC.g.set(TREE.occBase.g); OCC.zlo.set(TREE.occBase.zlo); OCC.zhi.set(TREE.occBase.zhi); }
  NODES.pass[0] = TREE.passHome[0]; NODES.pass[1] = TREE.passHome[1];
  if (at) {
    TREE.solid = [at[0] - r * .8, at[0] + r * .8, at[1] - r * .8, at[1] + r * .8]; SOLIDS.push(TREE.solid);
    NODES.pass[0] = 3.3; NODES.pass[1] = 3.95;
    if (OCC.g) { const c = OCC.cell; for (let x = at[0] - r; x <= at[0] + r; x += c / 2) for (let y = at[1] - r; y <= at[1] + r; y += c / 2) { if (Math.hypot(x - at[0], y - at[1]) > r) continue; const i2 = Math.floor((x - OCC.x0) / c), j = Math.floor((y - OCC.y0) / c); if (i2 < 0 || j < 0 || i2 >= OCC.nx || j >= OCC.ny) continue; const k = j * OCC.nx + i2; OCC.g[k] = 1; OCC.zlo[k] = Math.min(OCC.zlo[k], .2); OCC.zhi[k] = Math.max(OCC.zhi[k], 1.85); } }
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
    if (treeIsUp()) { if (!TREE.built || !TREE.stand.visible || TREE.stand.parent !== TREE.g || Math.abs(TREE.g.position.x - TREE.spot[0]) > .01) treeStanding(); giftShow(giftWaiting()); decSync(); try { xmSync(); } catch (e) { diag('Christmas morning sync: ' + e.message); } }
    else if (TREE.built) { treeHideAll(); treeSolid(null); }
    xmasAlbumSync();
  } catch (e) { diag('Tree: ' + e.message); }
}
// the Christmas album sits on the shelf only once it's Wendell's
function xmasAlbumSync() { const al = REC.byKey && REC.byKey.j7; if (!al) return; const own = xmasAlbumOwned(); if (al.state === 'shelf' || !own) al.jacket.visible = own; }
// carried things: a pose kept in front of a puppet as he walks (hands follow it, as with everything else)
function treeTick(dt) {
  if (!TREE.follow.length) return;
  for (const F of TREE.follow) try {
    const p = F.p, h = p.heading, fw = V(Math.sin(h), -Math.cos(h), 0), left = V(Math.cos(h), Math.sin(h), 0), c = p.root.position;
    F.o.position.set(c.x, c.y, 0).addScaledVector(fw, F.fwd).addScaledVector(left, F.left || 0); F.o.position.z = F.z + (F.rel ? c.z : 0);
    F.o.quaternion.copy(trQ(0, 0, h + (F.yaw || 0))).multiply(F.q || new THREE.Quaternion());
  } catch (e) { if (!F.err) { F.err = e.message; diag('Carry failed (' + (F.o && F.o.name) + '): ' + e.message); } }    // (one bad one doesn't stop the rest)
}
function carry(o, p, fwd, z, opt = {}) { TREE.follow = TREE.follow.filter(F => F.o !== o); TREE.follow.push({ o, p, fwd, z, left: opt.left || 0, yaw: opt.yaw || 0, q: opt.q || null, rel: opt.rel }); }
function uncarry(o) { TREE.follow = TREE.follow.filter(F => F.o !== o); }
// the pose carry() would give, so a thing can be eased into it first (no jumps)
function carryPose(p, fwd, z, opt = {}) {
  const h = p.heading, c = p.root.position, P = V(c.x, c.y, 0).addScaledVector(V(Math.sin(h), -Math.cos(h), 0), fwd).addScaledVector(V(Math.cos(h), Math.sin(h), 0), opt.left || 0); P.z = z + (opt.rel ? c.z : 0);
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
// put down what he's holding (laid in the open box, out of the way), and remember how he held it
async function tmPutDown(W) {
  for (const h of REC.hands.filter(h => h.p === W && h.o === TREE.g)) letGo(W, h.side);          // (a hand steadying the tree just lets go)
  const carried = TREE.follow.filter(F => F.p === W && F.o !== TREE.g).map(F => F.o);
  const things = [...new Set([...carried, ...REC.hands.filter(h => h.p === W).map(h => h.o)])];
  const stash = things.map(o => { const F = TREE.follow.find(F => F.o === o && F.p === W);
    return { o, F: F ? { fwd: F.fwd, z: F.z, left: F.left, yaw: F.yaw, q: F.q } : null, pose: { p: o.position.clone(), q: o.quaternion.clone() },
      hands: REC.hands.filter(h => h.p === W && h.o === o).map(h => ({ side: h.side, local: h.local.toArray(), want: h.want ? h.want.toArray() : undefined, lean: h.lean })) }; });
  if (!stash.length) return stash;
  await trWalk(W, [TR_BOXSTAND]); W.faceToward(TR_BOXSTAND[0], 5); await sleep(250);
  for (const [k, st] of stash.entries()) { uncarry(st.o); await tweenTo(st.o, tmLayPose(st.o, k), trMs(900), null, true); for (const h of st.hands) letGo(W, h.side); }
  letGoAll(W); return stash;
}
async function tmPickUp(W, stash, back, face) {
  if (stash.length) {
    await trWalk(W, [TR_BOXSTAND]); W.faceToward(TR_BOXSTAND[0], 5); await sleep(250);
    for (const st of stash) {
      for (const h of st.hands) holdOn(W, h.side, st.o, h.local, { want: h.want, lean: h.lean }); await handsReady(st.o);
      if (st.F) await carryTo(st.o, W, st.F.fwd, st.F.z, { left: st.F.left, yaw: st.F.yaw, q: st.F.q }, 800); else await tweenTo(st.o, st.pose, trMs(800));
    }
  }
  await trWalk(W, [back]); W.headingTarget = face; await sleep(300);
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
// move the camera back along its line of sight by k, stopping short of any wall or furniture behind it
const _tcRay = new THREE.Raycaster();
function trCamBack(p, t, k) {
  const want = p.clone().sub(t).multiplyScalar(k).add(t); if (typeof COLL === 'undefined') return p;
  const a = toW(...p.toArray()), b = toW(...want.toArray()), d = b.clone().sub(a), len = d.length(); if (len < .01) return p;
  _tcRay.set(a, d.clone().normalize()); _tcRay.far = len + .2;
  const hit = _tcRay.intersectObjects([COLL.arch, COLL.ext, COLL.living, COLL.kitchen, COLL.bedroom, COLL.bath, COLL.props], true).find(h => { for (let o = h.object; o; o = o.parent) if (!o.visible) return false; return h.object.isMesh; });
  if (!hit) return want;
  const f = Math.max(0, (hit.distance - .2) / len); return p.clone().lerp(want, Math.min(1, f));
}
function trCam(P, T, cut = false) {
  if (store.get('cam', 'director') !== 'director') return; SHOW.camLock = true;
  const p = V(...P), t = V(...T); if (innerWidth < innerHeight) p.copy(trCamBack(p, t, 1.3));       // (an upright phone sees less from side to side: stand further back, but never back through a wall)
  DIRECTOR.set(p, t, cut);
}
const TR_SHOTS = {
  couch: [[3.55, 2.0, 1.35], [1.62, 2.0, .86]],
  counter: [[2.45, 5.85, 1.75], [2.4, 4.0, .8]], counterClose: [[2.5, 5.55, 1.5], [2.4, 4.1, .85]],
  lid: [[2.6, 3.0, 1.1], [1.45, 4.25, .3]], handStand: [[3.75, 2.85, 1.65], [2.45, 3.75, .7]],
  wide: [[2.35, 1.55, 1.75], [3.05, 3.85, .8]],
  tree: [[2.3, 2.35, 2.05], [3.9, 3.8, .9]], treeLow: [[2.5, 2.35, 1.85], [3.9, 3.8, .45]], treeMid: [[3.1, 2.2, 1.7], [3.85, 3.85, .95]], treeHigh: [[3.3, 5.45, 2.1], [3.8, 3.85, 1.15]],
  stand: [[3.0, 3.3, 1.9], [3.98, 3.8, .2]], gift: [[2.5, 3.3, .8], [3.85, 3.72, .25]]
};
// ---- the people round the tree ----
const TRK = {
  gus: () => atS(-1.75, .66),            // Gus's place for the bottom rows: south of the tree, a step back from the branches
  wen: () => atS(Math.PI, .59),          // Wendell's: west of it
  help: [3.15, 3.45],                    // Gus's place when he's helping Wendell (handing things up)
  stoolAt: () => atS(Math.PI, .63),     // the footstool, its top step toward the tree
  pileStand: [1.5, 3.75],                // where Wendell stands to gather a pile off the peninsula (clear of the bar stools)
  handoff: [3.15, 3.0]                   // where Wendell hands Gus a bundle (Gus at his helping place, on Wendell's left)
};
const faceS = p => p.faceToward(...TREE.spot);
// walking during the tree skits: if the way passes through the other one, it bends round him (a step clear of his body)
function trWalk(p, pts) {
  const o = p === WEN ? GUS : WEN, op = o.pos(), out = []; let cur = [p.pos().x, p.pos().y];
  for (const t of pts) {
    const dx = t[0] - cur[0], dy = t[1] - cur[1], L2 = dx * dx + dy * dy, u = L2 > 1e-6 ? Math.max(0, Math.min(1, ((op.x - cur[0]) * dx + (op.y - cur[1]) * dy) / L2)) : 0;
    const cx = cur[0] + dx * u, cy = cur[1] + dy * u, d = Math.hypot(cx - op.x, cy - op.y);
    if (d < .5 && u > .02 && u < .98 && Math.hypot(t[0] - op.x, t[1] - op.y) > .4) {
      let nx = cx - op.x, ny = cy - op.y; if (Math.hypot(nx, ny) < 1e-3) { nx = -dy; ny = dx; } const nl = Math.hypot(nx, ny);
      out.push([op.x + nx / nl * .58, op.y + ny / nl * .58]);
    }
    out.push(t); cur = t;
  }
  return p.walkPath(out);
}
const TR_BOXSTAND = [2.52, 3.95];          // where Wendell stands to reach right into the box
// ---- keeping branches out of people ----
// where the puppets are, as upright cylinders (Gus's big head makes him wider)
function trBodies() { return [WEN, GUS].map(p => ({ x: p.root.position.x, y: p.root.position.y, z0: p.root.position.z, z1: p.root.position.z + (p === GUS ? 1.07 : 1.42), r: p === GUS ? .25 : .17 })); }
function trPlaced() { return TREE.branches.filter(b => b.parent === TREE.g && b.visible).map(b => [b.userData.ri, b.userData.k]); }
// the nearest any branch in the tree comes to anybody, with the tree turned to rot
function trClear(rot, placed, bodies) {
  const S = TREE.g.position; let m = 9;
  for (const [ri, k] of placed) {
    const R = TR_ROWS[ri], a = trHoleA(ri, k) + rot, z = trHoleZ(ri, k), c = Math.cos(a), s = Math.sin(a);
    for (const f of [.5, .78, 1]) {
      const d = TR_POLE_R + R.len * f * Math.cos(R.el), x = S.x + c * d, y = S.y + s * d, zz = z + R.len * f * Math.sin(R.el);
      for (const b of bodies) if (zz > b.z0 - .03 && zz < b.z1) m = Math.min(m, Math.hypot(x - b.x, y - b.y) - b.r);
    }
  }
  return m;
}
function trSweep(r0, r1, placed, bodies) { let m = 9; const n = Math.max(1, Math.ceil(Math.abs(r1 - r0) / .1)); for (let i = 0; i <= n; i++) m = Math.min(m, trClear(r0 + (r1 - r0) * i / n, placed, bodies)); return m; }
// the turn of the tree that brings hole k of row ri round to whoever is putting the branch in: off to his side by about a
// radian (toward the camera, if that can be done), so the branch goes in beside him and sticks out past him, not into
// him; and the way round to it (either way) that never sweeps a branch already in through anybody
function trTurnFor(ri, k, ins) {
  const S = TREE.g.position, ph = Math.atan2(ins.root.position.y - S.y, ins.root.position.x - S.x), r0 = TREE.g.rotation.z;
  const sg = Math.sin(TREE.camA - ph) >= 0 ? 1 : -1, placed = trPlaced(), bodies = trBodies(), withNew = [...placed, [ri, k]];
  let best = null;
  for (const s of [sg, -sg]) for (let off = .75; off <= 1.41; off += .05) {
    let d = ph + s * off - trHoleA(ri, k) - r0; d = Math.atan2(Math.sin(d), Math.cos(d));
    for (const dd of [d, d - Math.sign(d || 1) * Math.PI * 2]) {
      const r1 = r0 + dd, cl = Math.min(trSweep(r0, r1, placed, bodies), trClear(r1, withNew, bodies));
      const sc = Math.min(cl, .05) * 12 - (s === sg ? 0 : .12) - Math.abs(off - 1) * .15 - Math.abs(dd) * .04;
      if (!best || sc > best.sc) best = { sc, r1, cl };
    }
  }
  return best;
}
// a turn to a given angle (the nearest of a few equivalents), the way round that keeps the branches clear of everyone
function trTurnTo(rots) {
  const r0 = TREE.g.rotation.z, placed = trPlaced(), bodies = trBodies(); let best = null;
  for (const r of rots) { let d = r - r0; d = Math.atan2(Math.sin(d), Math.cos(d)); for (const dd of [d, d - Math.sign(d || 1) * Math.PI * 2]) { const sc = Math.min(trSweep(r0, r0 + dd, placed, bodies), .05) * 12 - Math.abs(dd) * .04; if (!best || sc > best.sc) best = { sc, r1: r0 + dd }; } }
  return best.r1;
}
// someone turns the tree: a hand round the pole (at height zh), and round it goes
async function trTurn(p, side, zh, r1, lean = .35) {
  const r0 = TREE.g.rotation.z; if (Math.abs(r1 - r0) < .02) return;
  holdOn(p, side, TREE.g, [0, 0, zh], { lean }); await handsReady(TREE.g);
  await tween(trMs(Math.min(1500, 380 + Math.abs(r1 - r0) * 420)), e => { TREE.g.rotation.z = r0 + (r1 - r0) * e; });
  letGo(p, side); await sleep(trMs(120));
}
// a branch (already in his hand) slid in along its hole
async function trInsert(p, side, br, ri, k) {
  await tweenTo(br, treeToFlat(holeLocal(ri, k, .1)), trMs(650));
  await tweenTo(br, treeToFlat(holeLocal(ri, k)), trMs(450), null, true); SFX.click();
  letGo(p, side); TREE.g.attach(br); poseIn(br, holeLocal(ri, k));
}
// a branch drawn out of a bundle into the other hand
async function trPluck(p, side, br, lean = .2, at = .06) { holdOn(p, side, br, [at, 0, 0], { lean }); await handsReady(br); TREE.g0.attach(br); }
// a pile gathered up as a bundle (held by the stems)
function trBundle(ris) {
  const B = new THREE.Group(); TREE.g0.add(B); const P = pilePose(ris[0], 0); B.position.copy(P.p); B.quaternion.copy(P.q);
  for (const br of TREE.branches) if (ris.includes(br.userData.ri) && br.parent !== TREE.g) B.attach(br);
  return B;
}
// (a second pile, slid across onto the first, so all the stems are in one fistful)
async function trGather(B, ri) {
  const mv = B.children.filter(b => b.userData.ri === ri), n0 = B.children.length - mv.length;
  const from = mv.map(b => b.position.clone()), to = mv.map((b, i) => V(0, 0, (n0 + i) * .011));
  await tween(trMs(500), e => mv.forEach((b, i) => b.position.lerpVectors(from[i], to[i], e)));
}
const TR_WB = { fwd: .3, z: .78, opt: { left: .2, q: qDir(.42, -.15, .86), rel: true } };       // Wendell, a bundle in his left hand: stems in his fist, branches up and out
const TR_GB = { fwd: .1, z: .5, opt: { left: -.27, q: qDir(-.45, .25, .86) } };     // Gus, a bundle in his right
// Wendell picks a pile (or two) up off the peninsula
async function trFetchPiles(W, ris, msg) {
  await trWalk(W, [TRK.pileStand]); W.faceToward(TRK.pileStand[0] + .2, 5); await sleep(trMs(200));
  const B = trBundle(ris); holdOn(W, 1, B, [.015, 0, .01], { lean: .5 }); await handsReady(B);
  for (const ri of ris.slice(1)) await trGather(B, ri);
  await tweenTo(B, trP([TRK.pileStand[0] + .2, 4.12, .98], qDir(.1, .6, .8)), trMs(600));
  holdOn(W, 1, B, [.015, 0, .01], { lean: .15 });
  await tweenTo(B, trP([TRK.pileStand[0] - .22, 4.0, .95], qDir(-.3, .4, .85)), trMs(500));          // (round to his left side, out in front of him, not through him)
  await carryTo(B, W, TR_WB.fwd, TR_WB.z, TR_WB.opt, 600);
  return B;
}
// fluffing a row: fingertips at the tips nearest each of them, a little shake, the twigs spreading out
async function trFluffRow(ri, who) {
  const row = TREE.branches.filter(b => b.userData.ri === ri && b.parent === TREE.g), R = TR_ROWS[ri];
  const tip = (b, f = .72) => { b.updateMatrixWorld(true); return b.localToWorld(V(R.len * f, 0, .012)); };
  const jobs = who.map(([p, side]) => { const hw = p.headWorld(); const b = row.slice().sort((a, c) => tip(a).distanceTo(hw) - tip(c).distanceTo(hw))[0]; return { p, side, b }; });
  for (const J of jobs) J.p[J.side === 1 ? 'reach' : 'reach2'] = { side: J.side, on: true, grip: .55, target: tip(J.b), lean: .4 };
  noise(.6, .06, 0, 4000, 'highpass');
  await tween(trMs(1400), e => { for (const b of row) treeFluff(b, .4 + .6 * e); for (const [i, J] of jobs.entries()) J.p[J.side === 1 ? 'reach' : 'reach2'].target = tip(J.b).add(V(0, 0, Math.sin(e * 13 + i) * .014)); });
  for (const J of jobs) J.p[J.side === 1 ? 'reach' : 'reach2'].on = false; await sleep(trMs(250));
}
// ---- the footstool (Gus's, from the kitchen), for Wendell to stand on for the top of the tree ----
const TR_STOOLCARRY = [.42, .04, { q: trQ(0, 0, Math.PI) }];
const stoolGrip = (G, st, lean = .35, ny = 0) => { holdOn(G, 1, st, [-.15, ny, .41], { lean }); holdOn(G, -1, st, [.15, ny, .41], { lean }); };
function trStool() { return ITEMS.footstool && ITEMS.footstool.obj; }
const TR_STOOL_YAW = -Math.PI / 2;            // its top step toward the tree (local +y pointing east)
const stoolPt = ly => { const [x, y] = TRK.stoolAt(); return [x + ly, y]; };           // a point along the stool, toward the tree
async function trStoolFetch(G) {
  const st = trStool(), it = ITEMS.footstool; if (!st) return; if (it.holder) it.holder.dropRef('footstool'); it.holder = null;
  await goTo(G, 'kIn'); const h = KX.stoolHome; await trWalk(G, [[h.x + .5, h.y - .1]]); G.faceToward(h.x, h.y); await sleep(trMs(200));
  stoolGrip(G, st); await handsReady(st);
  root.attach(st); await tweenTo(st, trP([h.x + .1, h.y, .12], st.quaternion), trMs(500)); await tweenTo(st, carryPose(G, ...TR_STOOLCARRY), trMs(700));
  carry(st, G, ...TR_STOOLCARRY);          // (held out in front by the top step, the top step away from him)
  await goTo(G, 'kIn'); const [sx, sy] = TRK.stoolAt(); await trWalk(G, [[sx - .41, sy]]); G.faceToward(sx, sy); await sleep(trMs(200));
  uncarry(st); stoolGrip(G, st, .75, -.17); await tweenTo(st, trP([sx, sy, .06], trQ(0, 0, TR_STOOL_YAW)), trMs(700)); await tweenTo(st, trP([sx, sy, 0], trQ(0, 0, TR_STOOL_YAW)), trMs(350), null, true); SFX.click();
  letGoAll(G); await sleep(trMs(200));
}
async function trStoolBack(G) {
  const st = trStool(), it = ITEMS.footstool; if (!st) return; const [sx, sy] = TRK.stoolAt();
  await trWalk(G, [[sx - .41, sy]]); G.faceToward(sx, sy); await sleep(trMs(200));
  stoolGrip(G, st, .75, -.17); await handsReady(st);
  await tweenTo(st, trP([sx, sy, .1], st.quaternion), trMs(400)); stoolGrip(G, st); await carryTo(st, G, ...TR_STOOLCARRY, 700);
  await goTo(G, 'kIn'); const h = KX.stoolHome; await trWalk(G, [[h.x + .5, h.y - .1]]); G.faceToward(h.x, h.y); await sleep(trMs(200));
  uncarry(st); await tweenTo(st, trP([h.x, h.y, 0], it.home.quat), trMs(700), null, true); letGoAll(G);
  it.home.parent.attach(st); st.position.copy(it.home.pos); st.quaternion.copy(it.home.quat); SFX.click();
}
function trStoolHome() { const st = trStool(), it = ITEMS.footstool; if (!st || it.holder) return; uncarry(st); it.home.parent.attach(st); st.position.copy(it.home.pos); st.quaternion.copy(it.home.quat); }
async function wenUp(W) {
  const z = .415; await trWalk(W, [stoolPt(-.42)]); W.faceToward(TREE.spot[0], stoolPt(0)[1]); await sleep(trMs(250));
  await climbStep(W, [...stoolPt(-.07), .2], true, 1); await sleep(trMs(120)); await climbStep(W, [...stoolPt(.08), z], true, -1);
  W.scriptedHold = true; await sleep(trMs(200));
}
async function wenDown(W) {
  await climbStep(W, [...stoolPt(-.07), .2], false, 1); await sleep(trMs(120)); await climbStep(W, [...stoolPt(-.4), 0], false, -1);
  W.scriptedHold = false; W.root.position.z = 0; await sleep(trMs(200));
}
// ---- the box ----
const TR_QV = qBasis([0, 0, 1], [0, 1, 0], [-1, 0, 0]);          // carried standing on its end, hugged in front of him (the lid against him)
const TR_QT = qBasis([1, 0, 0], [0, 0, 1], [0, -1, 0]);          // turned on its side, long way across, its lid toward him (label the right way up)
const TR_BOXCARRY = { fwd: .46, z: .58, opt: { yaw: -Math.PI / 2, q: TR_QV } };
const boxHands = (W, mid = true) => { if (mid) { holdOn(W, 1, TREE.boxG, [0, .16, .1], { lean: .1 }); holdOn(W, -1, TREE.boxG, [0, -.16, .1], { lean: .1 }); } else { holdOn(W, 1, TREE.boxG, [-.22, -.16, .12], { lean: .15 }); holdOn(W, -1, TREE.boxG, [.22, -.16, .12], { lean: .15 }); } };
// out of the closet (it stands on its end in there), along to the peninsula, and onto the counter
async function boxFetch(W) {
  SHOW.camLock = false; await goTo(W, 'bBedDoor'); await goTo(W, 'closetIn'); await goTo(W, 'closet'); W.faceToward(7.75, 5.2); await sleep(trMs(400));
  const box = TREE.boxG; boxPack(true); box.visible = true; for (const o of box.children) if (o.isGroup) o.visible = true;
  { const P = carryPose(W, .6, .48, TR_BOXCARRY.opt); poseIn(box, P); } SFX.creak();          // (there it is, on its end)
  boxHands(W); await handsReady(box);
  await tweenTo(box, carryPose(W, TR_BOXCARRY.fwd, TR_BOXCARRY.z, TR_BOXCARRY.opt), trMs(800)); carry(box, W, TR_BOXCARRY.fwd, TR_BOXCARRY.z, TR_BOXCARRY.opt);
  W.faceToward(7.75, 3.4); await sleep(trMs(300));
  await goTo(W, 'closetIn'); await goTo(W, 'bBedDoor'); await goTo(W, 'lBedDoor');
  trCam(...TR_SHOTS.counter);
  await trWalk(W, [[TREE.box[0], 3.36]]); W.faceToward(TREE.box[0], 5); await sleep(trMs(300));
  // turned on its side (long way across), then laid flat, then slid onto the counter
  uncarry(box); const x = TREE.box[0];
  await tweenTo(box, trP([x, 3.84, .74], TR_QT), trMs(800));
  await tweenTo(box, trP([x, 3.78, .84], new THREE.Quaternion()), trMs(800));
  letGo(W, 1); holdOn(W, 1, box, [-.22, -.16, .12], { lean: .15 }); await sleep(trMs(200)); letGo(W, -1); holdOn(W, -1, box, [.22, -.16, .12], { lean: .15 }); await handsReady(box);
  await Promise.all([tweenTo(box, trP([x, 4.1, .84], new THREE.Quaternion()), trMs(700)), sleep(trMs(250)).then(() => trWalk(W, [[x, 3.62]]))]);
  W.faceToward(x, 5);
  await trWalk(W, [[x, 3.72]]); W.faceToward(x, 5); await tweenTo(box, trP([x, TREE.box[1], TREE.box[2] + .012], new THREE.Quaternion()), trMs(700)); await tweenTo(box, trP(TREE.box, new THREE.Quaternion()), trMs(250), null, true); SFX.click();
  letGoAll(W); boxPack(false);
}
// the lid off (leaned against the front of the peninsula), and the tissue out (folded, on the other bar stool)
async function boxOpen(W, said) {
  const lid = TREE.lid, tis = TREE.tissue, x = TREE.box[0];
  await trWalk(W, [[x, 3.86]]); W.faceToward(x, 5); trCam(...TR_SHOTS.counter);
  holdOn(W, 1, lid, [-TR_LID.L / 2, 0, .02], { lean: .3 }); holdOn(W, -1, lid, [TR_LID.L / 2, 0, .02], { lean: .3 }); await handsReady(lid); SFX.creak();
  await tweenTo(lid, trP([x, 4.36, 1.05], new THREE.Quaternion()), trMs(600));
  await carryTo(lid, W, .46, .95, { q: trQ(0, 0, Math.PI) }, 600);
  await trWalk(W, [[TR_LIDX, 3.72]]); W.faceToward(TR_LIDX, 5); await sleep(trMs(200)); uncarry(lid); trCam(...TR_SHOTS.lid);
  await tweenTo(lid, trP([TR_LIDX, 4.08, .6], trQ(.9, 0, 0, 'XYZ')), trMs(800));
  await tweenTo(lid, lidLeanPose(), trMs(900), null, true); letGoAll(W); SFX.click(); await sleep(trMs(300));
  await trWalk(W, [[x, 3.86]]); W.faceToward(x, 5);
  trCam(...TR_SHOTS.counterClose);
  const talk = said ? trLines(said) : Promise.resolve();
  holdOn(W, 1, tis, [-.3, -.09, 0], { lean: .4 }); holdOn(W, -1, tis, [.3, -.09, 0], { lean: .4 }); await handsReady(tis); noise(.5, .1, 0, 5000, 'highpass');
  await tweenTo(tis, trP([x, 4.15, 1.12], trQ(.7, 0, 0, 'XYZ')), trMs(700));
  noise(.4, .1, 0, 5000, 'highpass'); await tween(trMs(500), e => tis.scale.set(1 - .5 * e, 1, 1)); await tween(trMs(500), e => tis.scale.set(.5, 1 - .5 * e, 1));
  await talk;
  await carryTo(tis, W, .3, .95, { q: trQ(0, 0, Math.PI).multiply(trQ(.6, 0, 0, 'XYZ')) }, 500);
  await trWalk(W, [[1.3, 3.62]]); W.faceToward(1.0, 3.95); await sleep(trMs(200)); uncarry(tis);
  await tweenTo(tis, tissueFoldedPose(), trMs(700), null, true); letGoAll(W);
}
// and the reverse: the tissue back in (unfolded) and the lid back on
async function boxClose(W) {
  const lid = TREE.lid, tis = TREE.tissue, x = TREE.box[0];
  await trWalk(W, [[1.3, 3.62]]); W.faceToward(1.0, 3.95); await sleep(trMs(200));
  holdOn(W, 1, tis, [-.3, -.09, 0], { lean: .3 }); holdOn(W, -1, tis, [.3, -.09, 0], { lean: .3 }); await handsReady(tis);
  await carryTo(tis, W, .3, .95, { q: trQ(0, 0, Math.PI).multiply(trQ(.6, 0, 0, 'XYZ')) }, 600);
  await trWalk(W, [[x, 3.86]]); W.faceToward(x, 5); uncarry(tis); trCam(...TR_SHOTS.counterClose);
  await tweenTo(tis, trP([x, 4.15, 1.12], trQ(.7, 0, 0, 'XYZ')), trMs(500));
  noise(.4, .1, 0, 5000, 'highpass'); await tween(trMs(450), e => tis.scale.set(.5, .5 + .5 * e, 1)); await tween(trMs(450), e => tis.scale.set(.5 + .5 * e, 1, 1));
  await tweenTo(tis, boxToFlat({ p: V(0, 0, TR_BOX[2] - .022), q: trQ(0, 0, 0) }), trMs(800), null, true); letGoAll(W);
  await trWalk(W, [[TR_LIDX, 3.72]]); W.faceToward(TR_LIDX, 5); trCam(...TR_SHOTS.lid);
  holdOn(W, 1, lid, [-TR_LID.L / 2, 0, .02], { lean: .3 }); holdOn(W, -1, lid, [TR_LID.L / 2, 0, .02], { lean: .3 }); await handsReady(lid);
  await tweenTo(lid, trP([TR_LIDX, 4.08, .6], trQ(.9, 0, 0, 'XYZ')), trMs(800));
  await carryTo(lid, W, .46, .95, { q: trQ(0, 0, Math.PI) }, 700);
  await trWalk(W, [[x, 3.86]]); W.faceToward(x, 5); uncarry(lid); trCam(...TR_SHOTS.counter);
  await tweenTo(lid, trP([x, 4.36, 1.05], new THREE.Quaternion()), trMs(700));
  await tweenTo(lid, boxToFlat({ p: V(0, 0, TR_LIDZ), q: trQ(0, 0, 0) }), trMs(700), null, true); letGoAll(W); SFX.creak();
}
// off the counter, up on its end, and back to the closet
async function boxAway(W) {
  const box = TREE.boxG, x = TREE.box[0]; boxPack(true);
  await trWalk(W, [[x, 3.72]]); W.faceToward(x, 5); boxHands(W, false); await handsReady(box);
  await tweenTo(box, trP([x, TREE.box[1], TREE.box[2] + .02], new THREE.Quaternion()), trMs(300));
  await Promise.all([tweenTo(box, trP([x, 4.1, .84], new THREE.Quaternion()), trMs(700)), trWalk(W, [[x, 3.36]])]); W.faceToward(x, 5);
  await tweenTo(box, trP([x, 3.78, .84], new THREE.Quaternion()), trMs(500));
  letGo(W, 1); holdOn(W, 1, box, [0, .16, .1], { lean: .1 }); await sleep(trMs(200)); letGo(W, -1); holdOn(W, -1, box, [0, -.16, .1], { lean: .1 }); await handsReady(box);
  await tweenTo(box, trP([x, 3.84, .74], TR_QT), trMs(800));
  await tweenTo(box, carryPose(W, TR_BOXCARRY.fwd, TR_BOXCARRY.z, TR_BOXCARRY.opt), trMs(800)); carry(box, W, TR_BOXCARRY.fwd, TR_BOXCARRY.z, TR_BOXCARRY.opt);
  SHOW.camLock = false;
  await goTo(W, 'bBedDoor'); await goTo(W, 'closetIn'); await goTo(W, 'closet'); W.faceToward(7.75, 5.2); await sleep(trMs(300));
  uncarry(box); await tweenTo(box, carryPose(W, .6, .48, TR_BOXCARRY.opt), trMs(800), null, true); letGoAll(W); SFX.creak();
  await sleep(trMs(300)); box.visible = false; for (const o of box.children) if (o.isGroup) o.visible = false;
  boxPack(false);
}
// where something Wendell's holding goes when the record wants turning over: laid in the open box for a moment
function tmLayPose(o, k) {
  if (o === TREE.poleA || o === TREE.poleB) return boxToFlat({ p: V(-.43, -.07 + k * .1, .17), q: trQ(0, Math.PI / 2, 0, 'XYZ') });
  if (o === TREE.spike) return boxToFlat({ p: V(.25, .09, .17), q: trQ(0, Math.PI / 2, 0, 'XYZ') });
  if (o === TREE.stand) return boxToFlat({ p: V(0, .06, .17), q: trQ(0, 0, 0) });
  return boxToFlat({ p: V(.42, -.07 + k * .12, .17), q: trQ(0, 0, Math.PI) });
}


// ============================================================================
// PUTTING IT UP
// ============================================================================
const TR_ROW_TALK = [
  [['Wendell', 'Black first. The holes slant upward a little, so push the stem in along the hole. Gently.', 'thinking'], ['Gus', 'In it goes!', 'excited'],
    ['Wendell', 'I\'ll turn the tree a little each time, so the next hole comes round to you.', 'happy'], ['Gus', 'Like a merry-go-round!', 'excited'],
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
const trSleepsLine = () => { const n = sleepsToChristmas(); return n <= 0 ? 'None at all! It\'s Christmas!' : n === 1 ? 'Just one more sleep.' : `Let me think... ${['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || n} more sleeps.`; };
const trTalk = ri => (async () => { for (const L of TR_ROW_TALK[ri]) await trSay(L[0], L[1] === '{sleeps}' ? trSleepsLine() : L[1], L[2]); })();
// (testing only: everything set out as it would be part-way through)
function trTestSetup(at) {
  const W = WEN, G = GUS;
  treeIntoBox(TREE.box); poseIn(TREE.lid, lidLeanPose()); TREE.tissue.scale.set(.5, .5, 1); poseIn(TREE.tissue, tissueFoldedPose());
  const n = [0, 0, 0, 0, 0]; for (const br of TREE.branches) { const ri = br.userData.ri; poseIn(br, pilePose(ri, n[ri]++)); }
  TREE.g.position.set(...TREE.spot, 0); TREE.g.rotation.set(0, 0, 0);
  W.setPlace(...TREE.wenCounter, Math.PI); G.setPlace(2.2, 3.4, Math.PI);
  if (at === 'rows' || at === 'top') {
    for (const [o, P] of [[TREE.stand, { p: V(0, 0, 0), q: trQ(0, 0, 0) }], [TREE.poleA, { p: V(0, 0, TR_SEAT), q: trQ(0, 0, 0) }], [TREE.poleB, { p: V(0, 0, TR_JOIN), q: trQ(0, 0, 0) }]]) { TREE.g.attach(o); poseIn(o, P); o.visible = true; }
    standFold(TREE.stand, 1);
    W.setPlace(...TRK.wen(), Math.PI / 2); G.setPlace(...TRK.gus(), Math.PI);
  }
  if (at === 'top') {
    for (const br of TREE.branches) if (br.userData.ri < 3) { TREE.g.attach(br); poseIn(br, holeLocal(br.userData.ri, br.userData.k)); treeFluff(br, 1); }
    G.setPlace(...TRK.help, Math.PI);
  }
}
async function treeSkit() {
  const wenRow = async (ri, zh, lean) => {
    for (const br of TREE.branches.filter(b => b.userData.ri === ri)) {
      if (W.root.position.z < .1) await tmCheck();
      faceS(W); G.faceToward(TREE.spot[0] - .3, TREE.spot[1]);
      const k = br.userData.k, T = trTurnFor(ri, k, W);
      await trTurn(W, -1, zh, T.r1, lean);
      await trPluck(W, -1, br, .25, .16);
      { const P = carryPose(W, .38, .95 + W.root.position.z, { q: qDir(.2, 0, 1) }); await tweenTo(br, P, trMs(400)); }      // (up in front of him first)
      holdOn(W, -1, br, [.06, 0, 0], { lean }); await trInsert(W, -1, br, ri, k);
    }
  };
  treeBuild(); TREE.busy = true; SHOW.putterNote = { tree: true };
  const W = WEN, G = GUS, S = TREE.spot;
  { const c = TR_SHOTS.tree[0]; TREE.camA = Math.atan2(c[1] - S[1], c[0] - S[0]); }
  try {
    for (const p of [W, G]) { await putAwayHeld(p).catch(() => {}); letGoAll(p); if (p.posture !== 'stand') p.stand(); }
    TREE.g.position.set(...S, 0); TREE.g.rotation.set(0, 0, 0); treeSolid(null); NODES.pass[0] = 3.3; NODES.pass[1] = 3.95;       // (the way round the tree corner, from the start)
    const at = TREE.startAt;
    if (at) trTestSetup(at);
    if (!at) {
      // it begins on the couch; Wendell puts a Christmas record on first
      if (W.posture !== 'sit' || G.posture !== 'sit') await couchSit();
      trCam(...TR_SHOTS.couch, true);
      await trSay('Gus', 'Wendell! It\'s December! Can we put up the tree?', 'excited');
      await tmStart('I was hoping you would ask. But first, some music for putting up a tree.');
      await trLines([['Wendell', 'Evergreen and Earl Grey. The Teaspoon Trio\'s Christmas record for decorating.', 'happy'], ['Gus', 'Ooh. Jazzy and Christmassy!', 'excited'],
        ['Wendell', 'Now. The tree lives in the bedroom closet, in its long box. It\'s a big box. I\'ll carry it.', 'happy']]);
      // Wendell fetches the box (Gus goes along as far as the bedroom door, and runs back ahead)
      const order = treeIntoBox(TREE.box); TREE.boxG.visible = false; for (const o of TREE.g0.children) if (o !== TREE.g) o.visible = false;
      const gus = (async () => { G.stand(); await sleep(900); await goTo(G, 'lBedDoor'); await goTo(G, 'bBedDoor'); G.faceToward(7.75, 3.4); await sleep(trMs(2500));
        await trSay('Gus', 'It\'s nearly as tall as me!', 'surprised'); await goTo(G, 'lBedDoor'); await trWalk(G, [[1.9, 2.95]]); G.faceToward(2.3, 3.9); })();
      await boxFetch(W);
      await gus;
      await trLines([['Gus', 'It\'s long and skinny. Like a tree in a sleeping bag!', 'silly'], ['Wendell', 'That\'s exactly what it is. A six-foot tree, in a sleeping bag.', 'happy']]);
      await boxOpen(W, [['Gus', 'Tissue paper! It smells like... old Christmases.', 'happy'], ['Wendell', 'Pine, cardboard, and a little bit of closet. My favourite smell.', 'happy']]);
      trCam(...TR_SHOTS.counter);
      await trLines([['Gus', 'Whoa. It\'s all in pieces!', 'surprised'],
        ['Wendell', 'It\'s a knock-down tree. A wooden pole that comes apart in the middle, a metal stand, and lots and lots of branches. We put it together ourselves.', 'happy'],
        ['Gus', 'Like a puzzle! A big, pokey, green puzzle.', 'excited']]);
      // SORTING: Wendell lifts each branch out, turns it to see the dab of paint on its stem, and hands it across to Gus,
      // up on his stool, who lays it on the right pile
      await Promise.all([(async () => { await trWalk(G, [[TREE.gusStool[0], TREE.gusStool[1] - .45]]); G.faceToward(TREE.gusStool[0], 5); await sleep(300); G.sit(TREE.gusStool[0], TREE.gusStool[1], Math.PI, .53, [TREE.gusStool[0], TREE.gusStool[1] - .45]); })(),
        (async () => { await trWalk(W, [TREE.wenCounter]); W.faceToward(TREE.wenCounter[0], 5); })()]);
      trCam(...TR_SHOTS.counterClose);
      await trSay('Wendell', 'First we sort. See the end of each stem? It\'s dipped in paint. The colour tells us which row the branch goes in.', 'thinking');
      const piles = [0, 0, 0, 0, 0], seen = new Set();
      const NAMES = {
        black: [],
        blue: [['Wendell', 'Blue. A little shorter. Second row up.'], ['Gus', 'Medium long.', 'thinking']],
        yellow: [['Wendell', 'Yellow. Right in the middle.'], ['Gus', 'Medium medium.', 'happy']],
        red: [['Wendell', 'Red. Shorter still. Up near the top.'], ['Gus', 'Smallish!', 'happy']],
        white: [['Wendell', 'And white. The littlest ones, right at the very top.'], ['Gus', 'Teeny!', 'excited']]
      };
      const sortOne = async (br, quick) => {
        await tmCheck();
        const R = br.userData.R, ri = br.userData.ri, d = quick ? .55 : 1;
        W.faceToward(TREE.wenCounter[0] - .05, 5);                    // (facing the box he's working at)
        holdOn(W, 1, br, [.012, 0, 0], { lean: .4 }); await handsReady(br);
        const up = qDir(-.35, .2, .9);
        await tweenTo(br, trP([2.8, 4.2, 1.06], up), trMs(650 * d));                                              // up out of the box by its stem
        await tweenTo(br, trP([2.72, 4.1, 1.05], up.clone().multiply(trQ(Math.PI, 0, 0, 'XYZ'))), trMs(450 * d));  // a turn of the wrist: there's the colour
        if (!seen.has(R.key)) { seen.add(R.key); await trLines(NAMES[R.key]); }
        holdOn(W, 1, br, [.012, 0, 0], { lean: .12 });                                                          // (standing up straight again to pass it)
        await tweenTo(br, trP([2.44, 4.12, 1.0], qDir(0, .5, .85)), trMs(550 * d));                                // across to Gus, stem first
        holdOn(G, -1, br, [.035, 0, 0], { lean: .08 }); await handsReady(br); letGo(W, 1);
        await tweenTo(br, pilePose(ri, piles[ri]), trMs(650 * d), null, true); piles[ri]++; letGo(G, -1); SFX.click();
      };
      // the first of each colour, named; the rest go quickly while they chat
      const firsts = [], rest = []; for (const br of order) { if (!firsts.some(b => b.userData.ri === br.userData.ri)) firsts.push(br); else rest.push(br); }
      for (const br of firsts) await sortOne(br, false);
      await trLines([['Gus', 'Black, blue, yellow, red, white. Big to little!', 'excited'], ['Wendell', 'Bottom to top. You\'ve got it.', 'proud']]);
      const sorting = (async () => { for (const br of rest) await sortOne(br, true); })();
      await trLines([['Gus', 'There are so many! How many branches is it?', 'surprised'], ['Wendell', 'Thirty-nine. I counted them, the year we bought it.', 'proud'],
        ['Gus', 'Wendell, why do people put trees inside at Christmas?', 'thinking'],
        ['Wendell', 'It\'s a very old custom. Families in Germany brought evergreen trees indoors at Christmas hundreds of years ago, and the idea spread all over the world.', 'happy'],
        ['Gus', 'Evergreen means it stays green all winter?', 'thinking'],
        ['Wendell', 'That\'s right. Even when everything outside is white and frozen. A little bit of green, to remind us that spring will come back.', 'happy'],
        ['Gus', 'When did the first Christmas tree come to Canada?', 'thinking'],
        ['Wendell', 'People say the first one was in Sorel, in Quebec, on Christmas Eve in 1781. A family from Germany lit it with candles.', 'happy'],
        ['Gus', 'Candles? On a tree? That\'s a lot of fire!', 'surprised'],
        ['Wendell', 'It was. That\'s why people use little electric lights now. Much safer.', 'prim'],
        ['Gus', 'The piles are getting so tall! Like little green haystacks.', 'excited'], ['Wendell', 'Tidy haystacks. Keep them neat, the stems all one way.', 'happy'],
        ['Gus', 'Wendell, what did you do at Christmas when you were little? In England?', 'thinking'],
        ['Wendell', 'We pulled Christmas crackers at dinner. Two people pull, it goes snap, and out falls a paper crown, a tiny toy, and a very bad joke.', 'happy'],
        ['Gus', 'A paper crown! Did you wear it?', 'excited'], ['Wendell', 'Everybody wears the crown. That\'s the rule. Even Grandad.', 'proud'],
        ['Gus', 'What was the very bad joke?', 'silly'], ['Wendell', 'What do you call a snowman in July? A puddle.', 'prim'], ['Gus', 'Ha! A puddle!', 'silly'],
        ['Gus', 'Is it true Ottawa is one of the coldest capital cities in the whole world?', 'thinking'],
        ['Wendell', 'People do say so. Colder than Moscow, some winters. That\'s why we have such good mittens.', 'happy'],
        ['Gus', 'And the canal turns into a giant skating rink!', 'excited'],
        ['Wendell', 'The Rideau Canal Skateway. It usually opens in January, once the ice is thick enough. You can skate right through the middle of the city.', 'happy'],
        ['Gus', 'With a BeaverTail at the end. With cinnamon sugar.', 'happy'], ['Wendell', 'Naturally.', 'happy'],
        ['Gus', 'Do you know where tinsel comes from?', 'thinking'],
        ['Wendell', 'Hundreds of years ago, in Germany, tinsel was made of real silver, pulled into thin strands. It went dark and tarnished from the candle smoke.', 'thinking'],
        ['Gus', 'Real silver! On a tree! Fancy.', 'surprised'],
        ['Wendell', 'Shall we make shortbread this week? My Mum\'s recipe. Butter, sugar and flour, that\'s all.', 'happy'],
        ['Gus', 'Yes! Can I press the fork marks in the top?', 'excited'], ['Wendell', 'You\'re in charge of the fork marks.', 'happy'],
        ['Gus', 'And paper snowflakes for the window. Fold, fold, snip, snip.', 'happy'],
        ['Wendell', 'Every one comes out different. Just like real snowflakes.', 'happy'],
        ['Gus', 'I\'m humming along to this song. Doo doo dooo, dee dee dum... Do you hear me humming?', 'silly'], ['Wendell', 'Loud and clear. Hum away.', 'happy'],
        ['Gus', 'Doo dee dum, dee dee doo, doo doo dum...', 'happy']]);
      await sorting;
      await trLines([['Gus', 'That\'s the last one!', 'excited'], ['Wendell', 'Five tidy piles. Now, the stand.', 'proud']]);
    }
    if (!at || at === 'assemble') {
      // THE STAND: out of the box, handed down to Gus, who carries it over and sets it on the floor in the tree's corner
      await tmCheck();
      trCam(...TR_SHOTS.handStand);
      G.stand(); await trWalk(G, [[2.3, 3.3]]); G.faceToward(2.5, 4);
      await trWalk(W, [TR_BOXSTAND]); W.faceToward(TREE.box[0], 5);
      holdOn(W, 1, TREE.stand, [-.2, 0, .012], { lean: .5 }); holdOn(W, -1, TREE.stand, [.2, 0, .012], { lean: .5 }); await handsReady(TREE.stand);
      await tweenTo(TREE.stand, trP([TREE.box[0], 4.08, 1.0], trQ(0, 0, 0)), trMs(700));
      await tweenTo(TREE.stand, trP([2.42, 3.62, .62], trQ(0, 0, 0)), trMs(700));
      await trSay('Wendell', 'Here you are. Mind your toes.', 'happy');
      await trWalk(G, [[2.42, 3.33]]); G.faceToward(2.42, 4);
      holdOn(G, 1, TREE.stand, [-.15, 0, .012], { lean: .25 }); holdOn(G, -1, TREE.stand, [.15, 0, .012], { lean: .25 }); await handsReady(TREE.stand); letGoAll(W);
      await carryTo(TREE.stand, G, .3, .42, {}, 500);
      trCam(...TR_SHOTS.stand);
      const ga = atS(-1.75, .42); await trWalk(G, [[ga[0] - .1, ga[1] - .25], ga]); faceS(G); await sleep(trMs(300)); uncarry(TREE.stand);
      await tweenTo(TREE.stand, trP([...S, .07], trQ(0, 0, G.heading)), trMs(800)); await tweenTo(TREE.stand, trP([...S, 0], trQ(0, 0, G.heading)), trMs(400), null, true); SFX.click();
      TREE.g.rotation.z = G.heading; TREE.g.attach(TREE.stand);
      await trSay('Gus', 'It\'s flat. Is it broken?', 'worried');
      await trSay('Wendell', 'It folds. Swing the top bar round.', 'happy');
      letGoAll(G); holdOn(G, -1, TREE.stand.userData.fold, [-.21, 0, .012], { lean: .9 }); await handsReady(TREE.stand.userData.fold); SFX.creak();
      await tween(trMs(1200), e => standFold(TREE.stand, e)); letGoAll(G); SFX.click();
      await trSay('Gus', 'An X! X marks the spot!', 'excited');
      await trWalk(G, [TRK.gus()]); faceS(G);
      await tmCheck();
      // THE POLE: the bottom half into the socket (a quarter turn to seat it), then the top half into its brass sleeve
      const poleUp = async (pole, hz, carryZ) => {
        await trWalk(W, [TR_BOXSTAND]); W.faceToward(TREE.box[0], 5);
        holdOn(W, -1, pole, [0, 0, hz], { lean: .4 }); await handsReady(pole);
        const at = (q, pt) => { const o = V(0, 0, hz).applyQuaternion(q); return trP(pt.clone().sub(o), q); };
        await tweenTo(pole, at(trQ(0, Math.PI / 2, 0, 'XYZ'), V(TREE.box[0] + .05, 4.12, 1.0)), trMs(600));     // up out of the box, still lying down
        await trWalk(W, [[TREE.box[0], 3.66]]); W.faceToward(TREE.box[0], 5);                              // a step back from the counter, to have room
        holdOn(W, -1, pole, [0, 0, hz], { lean: .2 });
        await tweenTo(pole, at(new THREE.Quaternion(), V(TREE.box[0] + .08, 3.97, .74)), trMs(700));        // stood up on end in front of him
        await carryTo(pole, W, .3, carryZ, { left: -.16 }, 500);
        trCam(...TR_SHOTS.tree);
        await trWalk(W, [TRK.wen()]); faceS(W); await sleep(trMs(300)); uncarry(pole);
      };
      await poleUp(TREE.poleA, .45, .16);
      await tweenTo(TREE.poleA, treeToFlat({ p: V(0, 0, .1), q: trQ(0, 0, -Math.PI / 2) }), trMs(800));
      await trSay('Wendell', 'The bottom half goes in the middle. Push down, and a little quarter turn, so it sits snug.', 'thinking');
      await tweenTo(TREE.poleA, treeToFlat({ p: V(0, 0, TR_SEAT), q: trQ(0, 0, 0) }), trMs(1000), null, true); SFX.click(); TREE.g.attach(TREE.poleA); letGo(W, -1);
      await trSay('Gus', 'Snug as a bug!', 'happy'); await tmCheck();
      await poleUp(TREE.poleB, .25, .26);
      holdOn(G, 1, TREE.g, [0, 0, .55], { lean: .85 }); await handsReady(TREE.g);
      await trSay('Gus', 'I\'ll hold the bottom steady!', 'excited');
      await tweenTo(TREE.poleB, treeToFlat({ p: V(0, 0, TR_JOIN + .08), q: trQ(0, 0, 0) }), trMs(800));
      await trSay('Wendell', 'And the top half slides into the brass sleeve on the bottom half.', 'thinking');
      await tweenTo(TREE.poleB, treeToFlat({ p: V(0, 0, TR_JOIN), q: trQ(0, 0, 0) }), trMs(700), null, true); SFX.click(); TREE.g.attach(TREE.poleB); letGo(W, -1); letGo(G, 1);
      await trLines([['Gus', 'It\'s taller than you, Wendell! It\'s a very tall, very green stick.', 'silly'], ['Wendell', 'Not a stick for long.', 'happy']]);
    }
    if (!at || at === 'assemble' || at === 'rows') {
      // THE BOTTOM ROWS (black, blue): Wendell holds the bundle, turns the tree so the next hole comes round beside Gus,
      // and hands him each branch stem first; Gus pushes it in along the hole's upward slant
      for (const ri of [0, 1]) {
        await tmCheck();
        trCam(...TR_SHOTS.wide);
        const B = await trFetchPiles(W, [ri]);
        await trWalk(W, [TRK.wen()]); faceS(W); await sleep(trMs(250));
        trCam(...TR_SHOTS.treeLow);
        const talk = trTalk(ri);
        for (const br of TREE.branches.filter(b => b.userData.ri === ri)) {
          await tmCheck(); faceS(W); faceS(G);
          const k = br.userData.k, T = trTurnFor(ri, k, G);
          await trTurn(W, -1, .8, T.r1, .3);
          await trPluck(W, -1, br, .2);
          { const P = carryPose(W, .4, .95, { q: qDir(.2, 0, 1) }); await tweenTo(br, P, trMs(400)); }      // (up in front of him first, standing on end)
          await tweenTo(br, trP([...atS(-2.25, .47), .66], qDir(-.6, .1, .8)), trMs(550));         // across the front, stem first
          holdOn(G, 1, br, [.07, 0, 0], { lean: ri === 0 ? .95 : .35 }); await handsReady(br); letGo(W, -1);
          await trInsert(G, 1, br, ri, k);
        }
        uncarry(B); letGo(W, 1); TREE.g0.remove(B);
        await talk;
        if (ri === 0) await trSay('Wendell', 'Now we fluff. Spread the twigs out with your fingertips, so it looks full.', 'happy');
        const fl = trFluffRow(ri, [[G, 1], [W, -1]]);
        if (ri === 0) await trSay('Gus', 'Fluff, fluff, fluff. It\'s like doing its hair!', 'silly');
        await fl;
      }
      // YELLOW, the middle row: Wendell does these himself, from the bundle in his left hand: a turn of the tree, a
      // branch drawn from the bundle, and in it goes. Gus watches from beside him (and fluffs after)
      await tmCheck(); trCam(...TR_SHOTS.wide);
      const gusHelp = trWalk(G, [TRK.help]).then(() => G.faceToward(TRK.help[0] + .2, TRK.help[1] + .5));
      const BY = await trFetchPiles(W, [2]); await gusHelp;
      await trSay('Gus', 'You do the middle ones, Wendell. I\'ll watch for gaps!', 'excited');
      await trWalk(W, [TRK.wen()]); faceS(W); trCam(...TR_SHOTS.treeMid);
      const talk2 = trTalk(2);
      await wenRow(2, .8, .3);
      uncarry(BY); letGo(W, 1); TREE.g0.remove(BY);
      await talk2;
      await trFluffRow(2, [[W, -1], [G, 1]]);
    }
    if (!at || at === 'assemble' || at === 'rows' || at === 'top') {
      // THE TOP ROWS (red, white) and the spike: Gus fetches his footstool from the kitchen; Wendell climbs up with the
      // last bundle, and Gus holds the footstool steady for him
      await tmCheck(); trCam(...TR_SHOTS.wide);
      await trLines([['Wendell', 'Now the top. I\'m not quite tall enough for the top.', 'thinking'], ['Gus', 'My footstool! I\'ll get it!', 'excited']]);
      let BT;
      await Promise.all([(async () => { BT = await trFetchPiles(W, [3, 4]);
        // the spike from the box, into his cardigan pocket for later
        await trWalk(W, [TR_BOXSTAND]); W.faceToward(TREE.box[0], 5); holdOn(W, -1, TREE.spike, [0, 0, .03], { lean: .5 }); await handsReady(TREE.spike);
        await tweenTo(TREE.spike, trP([TREE.box[0] + .2, 4.05, 1.0], trQ(0, 0, 0)), trMs(500)); await tweenTo(TREE.spike, carryPose(W, .12, .78, { left: -.12 }), trMs(500)); TREE.spike.visible = false; letGo(W, -1);
        await trWalk(W, [[3.62, 3.3]]); faceS(W); })(),          // (out of Gus's way while he sets the footstool)
        trStoolFetch(G).then(() => trWalk(G, [TRK.help]))]);
      await tmCheck();
      await wenUp(W);
      // Gus steadies the footstool (both hands on its side)
      { const st = trStool(), spot = [stoolPt(.02)[0] - .02, stoolPt(0)[1] - .5]; await trWalk(G, [spot]); G.faceToward(stoolPt(.02)[0], stoolPt(0)[1]);
        holdOn(G, 1, st, [.19, -.1, .28], { lean: .5 }); holdOn(G, -1, st, [.19, .12, .28], { lean: .5 }); }
      trCam(...TR_SHOTS.treeHigh);
      await trLines([['Wendell', 'Up I go. Hold it steady for me?', 'happy'], ['Gus', 'Steady as a rock!', 'proud']]);
      for (const ri of [3, 4]) {
        const talk = trTalk(ri);
        await wenRow(ri, 1.06, .4);
        await talk;
        await trFluffRow(ri, [[W, -1]]);
      }
      uncarry(BT); letGo(W, 1); TREE.g0.remove(BT);
      // the spike, last of all
      await trSay('Wendell', 'And last of all, the spike on top. I kept it in my pocket.', 'happy');
      poseIn(TREE.spike, carryPose(W, .14, .38, { left: -.12, rel: true })); TREE.spike.visible = true; holdOn(W, -1, TREE.spike, [0, 0, .03], { lean: .5 }); await handsReady(TREE.spike);
      await tweenTo(TREE.spike, treeToFlat({ p: V(0, 0, TR_TOP + .09), q: trQ(0, 0, 0) }), trMs(800));
      await tweenTo(TREE.spike, treeToFlat({ p: V(0, 0, TR_TOP), q: trQ(0, 0, 0) }), trMs(500), null, true); SFX.click(); TREE.g.attach(TREE.spike); letGo(W, -1);
      await trLines([['Gus', 'Done!', 'excited'], ['Wendell', 'Done. Let me turn its good side to the room.', 'happy']]);
      await trTurn(W, 1, 1.06, trTurnTo([0, 1, 2, 3].map(i => TR_ROT + i * Math.PI / 2)), .45);
      letGoAll(G); await wenDown(W);
    }
    // the reveal
    trCam(...TR_SHOTS.tree);
    await trSay('Wendell', 'Let\'s step back and look.', 'happy');
    await Promise.all([trWalk(W, [[3.08, 3.42]]), trWalk(G, [[3.5, 3.0]])]);
    faceS(W); faceS(G); W.look = V(S[0], S[1], 1.1); G.look = V(S[0], S[1], 1.0);
    await sleep(trMs(1200));
    await trLines([['Gus', 'Wendell... it\'s beautiful.', 'happy'], ['Wendell', 'It\'s a bit gappy. You can see the pole, in places.', 'thinking'], ['Gus', 'That\'s how you know we made it ourselves!', 'proud'], ['Wendell', 'Quite right.', 'happy'],
      ['Gus', 'And it fits just right in the corner. By the kitchen, so we can see it from everywhere.', 'excited'], ['Wendell', 'From the couch, from the kitchen, and on the way to bed.', 'happy']]);
    W.play('cheer'); await sleep(250); G.play('cheer'); SFX.ding(); await sleep(trMs(1800)); await tmCheck();
    treeSolid(S);
    if (!TREE.preview) { MEM.tree = { sy: trNow().sy, up: true }; saveMem(); }
    // Gus's present (only if the album isn't already Wendell's)
    if (!xmasAlbumOwned() || TREE.preview === 'tree') await giftUnderTree();
    // tidying up: the box back to the closet, the footstool back to the kitchen
    await tmCheck(); trCam(...TR_SHOTS.counter);
    await trLines([['Wendell', 'I\'ll put the box away, safe for January.', 'happy'], ['Gus', 'And I\'ll put my footstool back!', 'happy']]);
    await Promise.all([(async () => { await boxClose(W); await boxAway(W); })(), trStoolBack(G)]);
    // the record off and put away; back to the couch
    const away = tmFinish();
    await trWalk(G, [[3.0, 3.3]]); await trSay('Gus', 'That was a nice record, Wendell.', 'happy'); await away;
    await trSay('Wendell', 'Back on the shelf until next year\'s tree.', 'happy');
    await couchSit(); trCam(...TR_SHOTS.couch);
    await trLines([['Gus', 'Look at it, Wendell. Our tree.', 'happy'], ['Wendell', 'Our tree. Merry almost-Christmas, Gus.', 'happy']]);
    diag('Puttering Time: the Christmas tree is up');
  } finally {
    TM.on = false; if (XMAS.runout) stopMusic();
    TREE.busy = false; TREE.follow = []; letGoAll(W); letGoAll(G); SHOW.camLock = false;
    if (W.root.position.z > .1 && W.scriptedHold) { W.scriptedHold = false; W.root.position.z = 0; }
    trStoolHome();
    if (!TREE.preview) { MEM.tree = { sy: trNow().sy, up: true }; saveMem(); }       // even if it was cut short, it's up (the rest happened off camera)
    if (!TREE.preview || TREE.preview === 'tree') { treeStanding(); if (!xmasAlbumOwned() || TREE.preview) giftShow(true); }
  }
}

// "Close your eyes!": Gus fetches his present from the bedroom and props it under the tree
async function giftUnderTree() {
  const W = WEN, G = GUS, gift = TREE.gift;
  await trLines([['Gus', 'Wendell, can you close your eyes for a minute? And turn around. No peeking!', 'excited'], ['Wendell', 'Eyes closed. No peeking.', 'happy']]);
  await trWalk(W, [[3.05, 2.55]]); W.faceToward(1.5, 2.6); await sleep(trMs(500)); W.emotion = 'sleepy';
  const hd = () => W.headWorld(), fw = () => V(Math.sin(W.heading), -Math.cos(W.heading), 0);
  const covering = setInterval(() => { const h = hd().add(fw().multiplyScalar(.13)); h.z += .02; const lw = V(Math.cos(W.heading), Math.sin(W.heading), 0);
    W.reach = { side: 1, on: true, grip: .1, target: root.localToWorld(h.clone().addScaledVector(lw, .05)), lean: 0 }; W.reach2 = { side: -1, on: true, grip: .1, target: root.localToWorld(h.clone().addScaledVector(lw, -.05)), lean: 0 }; }, 100);
  try {
    SHOW.camLock = false;
    await goTo(G, 'bBedDoor'); await trWalk(G, [[6.2, 2.35]]); G.faceToward(6.5, 2.75); await sleep(trMs(700));
    giftShow(true); carry(gift, G, .37, .5, { q: GIFT_Q }); treeTick(0); twoHands(G, gift, .15, 0, 0); SFX.crunch();
    await trWalk(G, [[4.9, 3.12], [4.15, 3.12]]); trCam(...TR_SHOTS.gift);
    await trWalk(G, [TR_GIFTSTAND()]); G.faceToward(...giftPose().p.toArray().slice(0, 2)); await sleep(trMs(300));
    uncarry(gift); { const P = giftPose(); await tweenTo(gift, trP(P.p.clone().add(V(0, 0, .08)), P.q), trMs(800)); await tweenTo(gift, P, trMs(400), null, true); } letGoAll(G); SFX.click();
    await trWalk(G, [atS(-1.3, .95)]);
  } finally { clearInterval(covering); W.reach && (W.reach.on = false); W.reach2 && (W.reach2.on = false); W.emotion = 'happy'; }
  await trSay('Gus', 'Okay! You can look!', 'excited');
  W.faceToward(...TREE.spot); W.look = giftPose().p; await sleep(trMs(600));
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
    if (!TREE.stand.visible || TREE.stand.parent !== TREE.g || Math.abs(TREE.g.position.x - TREE.spot[0]) > .01) treeStanding(); giftShow(true);
    for (const p of [W, G]) { await putAwayHeld(p).catch(() => {}); letGoAll(p); }
    // on the couch, Christmas morning
    if (W.posture !== 'sit' || G.posture !== 'sit') await couchSit();
    couchCam();
    await trLines([['Gus', 'Wendell! Wendell! It\'s Christmas morning!', 'excited'], ['Wendell', 'Merry Christmas, Gus.', 'happy'], ['Gus', 'Merry Christmas! Wait right there. Don\'t move!', 'excited']]);
    // Gus fetches his present from under the tree
    G.stand(); trCam(...TR_SHOTS.gift);
    await trWalk(G, [TR_GIFTSTAND()]); G.faceToward(...giftPose().p.toArray().slice(0, 2)); await sleep(trMs(300));
    twoHands(G, gift, .15, 0, 0, { lean: 1 }); await handsReady(gift); SFX.crunch();
    await carryTo(gift, G, .37, .5, { q: GIFT_Q }, 900);
    await trWalk(G, [[2.1, 2.55]]); G.faceToward(1.62, 1.6);
    couchCam(); uncarry(gift);
    await tweenTo(gift, trP([1.95, 1.75, .78], trQ(0, 0, Math.PI / 2).multiply(GIFT_Q_ME)), trMs(900));
    await trSay('Gus', 'Merry Christmas, Wendell. From me.', 'happy');
    twoHands(W, gift, .15, .02, 0); await handsReady(gift); letGoAll(G);
    await tweenTo(gift, carryPose(W, .3, .78, { q: GIFT_Q_ME }), trMs(800));
    // Gus sits back down beside him to watch
    await trWalk(G, [[2.05, 2.4]]); G.faceToward(3, 2.4); await sleep(300); G.sit(1.62, 2.4, Math.PI / 2, .55); G.look = gift.position.clone(); W.look = gift.position.clone();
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
// PACKING IT AWAY (from January 7th): the same steps, in reverse, top-down
// ============================================================================
const TR_GUSBOX = [2.8, 3.9];           // where Gus stands to put things in the box (on tiptoe, nearly)
async function trIntoBox(p, side, o, P) { await tweenTo(o, trP(P.p.clone().add(V(0, -.06, .14)), P.q), trMs(700)); await tweenTo(o, P, trMs(500), null, true); letGo(p, side); SFX.click(); }
async function treePackSkit() {
  treeBuild(); if (typeof decUndress === 'function' && DEC.built) decUndress(); TREE.busy = true; SHOW.putterNote = { treedown: true }; const W = WEN, G = GUS, S = TREE.spot;
  { const c = TR_SHOTS.tree[0]; TREE.camA = Math.atan2(c[1] - S[1], c[0] - S[0]); }
  let layer = 0; const lay = (o, kind) => { const z = .02 + layer * .022; layer++;
    if (kind === 'pole') return boxToFlat({ p: V(-.43, -.05 + (layer % 2) * .1, z + .022), q: trQ(0, Math.PI / 2, 0, 'XYZ') });
    if (kind === 'flat') return boxToFlat({ p: V(0, 0, z), q: trQ(0, 0, 0) });
    return boxToFlat({ p: V(kind === 'gus' ? .3 : .4, kind === 'gus' ? -.06 : (layer % 3 - 1) * .07, z), q: trQ(0, 0, Math.PI) }); };
  try {
    if (!TREE.stand.visible || TREE.stand.parent !== TREE.g) treeStanding();
    for (const p of [W, G]) { await putAwayHeld(p).catch(() => {}); letGoAll(p); if (p.posture !== 'stand') p.stand(); }
    if (TREE.startAt !== 'poles') {
      await trLines([['Wendell', 'Twelfth Night has come and gone, Gus. It\'s time to pack the tree away.', 'sad'], ['Gus', 'Already? It went so fast.', 'sad'],
        ['Wendell', 'It\'ll be back next December. That\'s what makes it special.', 'happy'], ['Wendell', 'I\'ll fetch the box. Would you bring your footstool?', 'happy'], ['Gus', 'On it!', 'excited']]);
      // the empty box (lid and tissue in it) from the closet; Gus's footstool from the kitchen
      { const b = TREE.boxG; b.position.set(...TREE.box); b.quaternion.identity(); b.visible = false;
        for (const [o, z] of [[TREE.tissue, .02], [TREE.lid, TR_LIDZ]]) { TREE.g0.attach(o); o.scale.set(1, 1, 1); poseIn(o, boxToFlat({ p: V(0, 0, z), q: trQ(0, 0, 0) })); o.visible = true; b.attach(o); } }
      await Promise.all([boxFetch(W), trStoolFetch(G)]);
      await boxOpen(W, [['Gus', 'The box is so light when it\'s empty.', 'thinking'], ['Wendell', 'All the tree is out in the room. Not for long.', 'happy']]);
      // the spike and the top two rows, from the footstool: Wendell pulls each branch straight out along its hole and
      // hands it down; Gus gathers them in a bundle
      trCam(...TR_SHOTS.treeHigh);
      await trWalk(G, [TRK.help]); G.faceToward(TRK.help[0] + .2, TRK.help[1] + .5);
      await wenUp(W);
      await trSay('Wendell', 'Everything comes out in the opposite order. The spike first.', 'thinking');
      holdOn(W, -1, TREE.spike, [0, 0, .03], { lean: .5 }); await handsReady(TREE.spike); TREE.g0.attach(TREE.spike);
      await tweenTo(TREE.spike, treeToFlat({ p: V(0, 0, TR_TOP + .09), q: trQ(0, 0, 0) }), trMs(600));
      await tweenTo(TREE.spike, carryPose(W, .14, .38, { left: -.12, rel: true }), trMs(600)); TREE.spike.visible = false; letGo(W, -1);       // (into his cardigan pocket)
      await trSay('Wendell', 'Into my pocket, for now.', 'happy');
      const BT = new THREE.Group(); TREE.g0.add(BT); poseIn(BT, carryPose(G, TR_GB.fwd, TR_GB.z, TR_GB.opt)); carry(BT, G, TR_GB.fwd, TR_GB.z, TR_GB.opt); holdOn(G, -1, BT, [.015, 0, 0], { lean: .2 });
      const PACK_TALK = [
        [['Gus', 'Then the white ones. The baby branches.', 'happy'], ['Wendell', 'Pull each one straight out, along the slant of its hole. No yanking.', 'thinking']],
        [['Gus', 'Wendell, what was your favourite part of Christmas?', 'thinking'], ['Wendell', 'Christmas morning. Your face when I opened your present.', 'happy'], ['Gus', 'Mine too!', 'excited']],
        [['Gus', 'Do you have a New Year\'s resolution?', 'thinking'], ['Wendell', 'To read one new book every month. And you?', 'happy'], ['Gus', 'To learn to whistle with two fingers!', 'excited'], ['Wendell', 'Heaven help us.', 'prim']],
        [['Wendell', 'In some places, people take their trees down on Twelfth Night, the night before the Epiphany, on January the sixth.', 'thinking'], ['Gus', 'We\'re a little late!', 'silly'], ['Wendell', 'A day or two. The tree doesn\'t mind.', 'happy']],
        [['Gus', 'The black ones are last, because they went in first.', 'proud'], ['Wendell', 'Exactly. Last in, first out. First in, last out.', 'proud']]
      ];
      const pullOut = async (p, side, br, ri, lean) => {
        holdOn(p, side, br, [.05, 0, 0], { lean }); await handsReady(br); TREE.g0.attach(br);
        await tweenTo(br, treeToFlat(holeLocal(ri, br.userData.k, .1)), trMs(500)); treeFluff(br, .55); SFX.click();
      };
      const intoBundle = async (p, side, br, B) => { B.updateMatrixWorld(true); const n = B.children.length; const P = { p: B.localToWorld(V(0, 0, n * .011)), q: B.quaternion.clone() }; root.worldToLocal(P.p);
        await tweenTo(br, P, trMs(450)); B.attach(br); poseIn(br, { p: V(0, 0, n * .011), q: trQ(0, 0, 0) }); treeFluff(br, .4); letGo(p, side); };
      for (const ri of [4, 3]) {
        const talk = (async () => { for (const L of PACK_TALK[4 - ri]) await trSay(...L); })();
        for (const br of TREE.branches.filter(b => b.userData.ri === ri)) {
          const T = trTurnFor(ri, br.userData.k, W); await trTurn(W, 1, 1.06, T.r1, .45);
          await pullOut(W, -1, br, ri, .45);
          await tweenTo(br, trP([TRK.help[0] + .2, TRK.help[1] + .28, 1.0], qDir(-.5, .1, .85)), trMs(550));       // down to Gus
          holdOn(G, 1, br, [.06, 0, 0], { lean: .2 }); await handsReady(br); letGo(W, -1);
          await intoBundle(G, 1, br, BT);
        }
        await talk;
      }
      await wenDown(W);
      // Wendell takes the bundle (to put in the box); Gus takes his footstool back to the kitchen
      await trWalk(W, [TRK.handoff]); W.faceToward(TRK.handoff[0] + 1, TRK.handoff[1]); await sleep(trMs(200));
      uncarry(BT); holdOn(W, 1, BT, [.015, 0, 0], { lean: .3 }); await handsReady(BT); letGo(G, -1); await carryTo(BT, W, TR_WB.fwd, TR_WB.z, TR_WB.opt, 600);
      const stoolGone = trStoolBack(G);
      trCam(...TR_SHOTS.wide);
      await trWalk(W, [TR_BOXSTAND]); W.faceToward(TR_BOXSTAND[0], 5); uncarry(BT); await trIntoBox(W, 1, BT, lay(BT));
      const gusBox = async B => { await trWalk(G, [TR_GUSBOX]); G.faceToward(TR_GUSBOX[0], 5); await sleep(trMs(200)); uncarry(B); await trIntoBox(G, -1, B, lay(B, 'gus')); };
      await stoolGone; const gusGo = trWalk(G, [TRK.help]).then(() => G.faceToward(...S));
      trCam(...TR_SHOTS.treeMid);
      await trWalk(W, [TRK.wen()]); faceS(W);
      const BY = new THREE.Group(); TREE.g0.add(BY); poseIn(BY, carryPose(W, TR_WB.fwd, TR_WB.z, TR_WB.opt)); carry(BY, W, TR_WB.fwd, TR_WB.z, TR_WB.opt); holdOn(W, 1, BY, [.015, 0, 0], { lean: .2 });
      { const talk = (async () => { for (const L of PACK_TALK[2]) await trSay(...L); })();
        for (const br of TREE.branches.filter(b => b.userData.ri === 2)) {
          const T = trTurnFor(2, br.userData.k, W); await trTurn(W, -1, .8, T.r1, .3);
          await pullOut(W, -1, br, 2, .35); await intoBundle(W, -1, br, BY);
        }
        await talk; }
      await gusGo;
      await trWalk(W, [TR_BOXSTAND]); W.faceToward(TR_BOXSTAND[0], 5); uncarry(BY); await trIntoBox(W, 1, BY, lay(BY));
      // the bottom rows: Gus pulls them out (and bundles them), Wendell turns the tree for him
      for (const ri of [1, 0]) {
        await Promise.all([trWalk(W, [TRK.wen()]).then(() => faceS(W)), trWalk(G, [TRK.gus()]).then(() => faceS(G))]);
        trCam(...TR_SHOTS.treeLow);
        const B = new THREE.Group(); TREE.g0.add(B); poseIn(B, carryPose(G, TR_GB.fwd, TR_GB.z, TR_GB.opt)); carry(B, G, TR_GB.fwd, TR_GB.z, TR_GB.opt); holdOn(G, -1, B, [.015, 0, 0], { lean: .2 });
        const talk = (async () => { for (const L of PACK_TALK[4 - ri]) await trSay(...L); })();
        for (const br of TREE.branches.filter(b => b.userData.ri === ri)) {
          const T = trTurnFor(ri, br.userData.k, G); await trTurn(W, -1, .8, T.r1, .3);
          await pullOut(G, 1, br, ri, ri === 0 ? .95 : .7); await intoBundle(G, 1, br, B);
        }
        await talk;
        trCam(...TR_SHOTS.wide); await gusBox(B);
      }
    } else {        // (testing only: start with the branches all packed, and the pole still standing)
      treeIntoBox(TREE.box); treeStanding(TREE.spot, 0); poseIn(TREE.lid, lidLeanPose()); TREE.lid.visible = true; TREE.tissue.scale.set(.5, .5, 1); poseIn(TREE.tissue, tissueFoldedPose()); TREE.tissue.visible = true; TREE.boxG.visible = true;
      for (const br of TREE.branches) { TREE.g0.attach(br); poseIn(br, boxToFlat(boxLocalPose(br, br.userData.ri * 7 + br.userData.k))); treeFluff(br, .4); br.visible = true; }
      TREE.g0.attach(TREE.spike); TREE.spike.visible = false; treeSolid(null); W.setPlace(...TRK.wen(), Math.PI / 2); G.setPlace(...TRK.gus(), Math.PI);
      layer = 5;
    }
    // the top half of the pole (Gus holds the bottom steady), then the bottom half, a quarter turn back
    trCam(...TR_SHOTS.tree);
    await Promise.all([trWalk(W, [TRK.wen()]).then(() => faceS(W)), trWalk(G, [TRK.gus()]).then(() => faceS(G))]);
    await trSay('Wendell', 'Now the top half of the pole, out of its sleeve.', 'thinking');
    holdOn(G, 1, TREE.g, [0, 0, .55], { lean: .85 });
    holdOn(W, -1, TREE.poleB, [0, 0, .25], { lean: .3 }); await handsReady(TREE.poleB); TREE.g0.attach(TREE.poleB);
    await tweenTo(TREE.poleB, treeToFlat({ p: V(0, 0, TR_JOIN + .09), q: trQ(0, 0, 0) }), trMs(700)); letGo(G, 1);
    const toBox = async (pole, hz, carryZ) => {
      await carryTo(pole, W, .27, carryZ, { left: -.15 }, 500); trCam(...TR_SHOTS.counter);
      await trWalk(W, [TR_BOXSTAND]); W.faceToward(TR_BOXSTAND[0], 5); uncarry(pole);
      const at = (q, pt) => { const o = V(0, 0, hz).applyQuaternion(q); return trP(pt.clone().sub(o), q); };
      await tweenTo(pole, at(new THREE.Quaternion(), V(TREE.box[0] + .05, 4.0, .76)), trMs(500));
      await tweenTo(pole, at(trQ(0, Math.PI / 2, 0, 'XYZ'), V(TREE.box[0] + .05, 4.1, 1.0)), trMs(700));
      await tweenTo(pole, lay(pole, 'pole'), trMs(700), null, true); letGo(W, -1); SFX.click();
    };
    await toBox(TREE.poleB, .25, .45);
    trCam(...TR_SHOTS.tree); await trWalk(W, [TRK.wen()]); faceS(W);
    await trSay('Wendell', 'A quarter turn back, and the bottom half lifts out.', 'thinking');
    holdOn(W, -1, TREE.poleA, [0, 0, .45], { lean: .3 }); await handsReady(TREE.poleA); TREE.g0.attach(TREE.poleA);
    await tweenTo(TREE.poleA, treeToFlat({ p: V(0, 0, .1), q: trQ(0, 0, -Math.PI / 2) }), trMs(900));
    await toBox(TREE.poleA, .45, .3);
    // the spike (still in his pocket)
    poseIn(TREE.spike, carryPose(W, .14, .78, { left: -.12 })); TREE.spike.visible = true; holdOn(W, -1, TREE.spike, [0, 0, .03], { lean: .4 }); await trIntoBox(W, -1, TREE.spike, boxToFlat({ p: V(.3, .1, .03 + layer * .022), q: trQ(0, Math.PI / 2, 0, 'XYZ') }));
    // the stand: Gus folds it and brings it over
    trCam(...TR_SHOTS.stand);
    const ga = atS(-1.75, .42); await trWalk(G, [ga]); faceS(G); TREE.g0.attach(TREE.stand);
    await trSay('Gus', 'I\'ll fold the stand. Swing the bar round... flat!', 'happy');
    holdOn(G, -1, TREE.stand.userData.fold, [-.21, 0, .012], { lean: .9 }); await handsReady(TREE.stand.userData.fold); SFX.creak();
    await tween(trMs(1100), e => standFold(TREE.stand, 1 - e)); letGoAll(G);
    const sx = (() => { TREE.stand.updateMatrixWorld(true); const a = root.worldToLocal(TREE.stand.localToWorld(V(.15, 0, 0))); return sideOf(G, a.x, a.y); })();
    twoHands(G, TREE.stand, .15, 0, .012, { lean: .9 }); await handsReady(TREE.stand);
    await carryTo(TREE.stand, G, .3, .42, { yaw: sx === 1 ? 0 : Math.PI }, 700);
    trCam(...TR_SHOTS.counter); await trWalk(G, [TR_GUSBOX]); G.faceToward(TR_GUSBOX[0] - .3, 5); uncarry(TREE.stand);
    await trWalk(W, [[2.36, 3.88]]); W.faceToward(2.6, 4.2);
    await tweenTo(TREE.stand, trP([2.58, 4.05, .72], trQ(0, 0, 0)), trMs(600));
    holdOn(W, 1, TREE.stand, [-.2, 0, .012], { lean: .3 }); holdOn(W, -1, TREE.stand, [.2, 0, .012], { lean: .3 }); await handsReady(TREE.stand); letGoAll(G);
    await trSay('Gus', 'Here you go!', 'happy');
    await tweenTo(TREE.stand, trP([TREE.box[0], 4.1, .98], trQ(0, 0, 0)), trMs(600)); await tweenTo(TREE.stand, lay(TREE.stand, 'flat'), trMs(600), null, true); letGoAll(W); SFX.click();
    // the tissue over the top, the lid on, and back to the closet; Gus's footstool back to the kitchen
    await trLines([['Wendell', 'The tissue on top, to keep the needles nice.', 'happy'], ['Gus', 'Goodnight, tree. See you next Christmas.', 'sad']]);
    await boxClose(W); await trLines([['Wendell', 'Next December. It\'ll come round sooner than you think.', 'happy']]); await boxAway(W);
    treeSolid(null);
    diag('Puttering Time: the Christmas tree is packed away until next December');
  } finally {
    TREE.busy = false; TREE.follow = []; letGoAll(W); letGoAll(G); SHOW.camLock = false;
    if (W.root.position.z > .1 && W.scriptedHold) { W.scriptedHold = false; W.root.position.z = 0; }
    trStoolHome();
    if (!TREE.preview) { MEM.tree = { sy: trNow().sy, up: false }; saveMem(); }
    // put every piece back in its own place, ready for next year (and out of sight)
    for (const o of [...TREE.g0.children]) if (o !== TREE.g && o.isGroup && !o.name) { for (const c of [...o.children]) TREE.g0.attach(c); TREE.g0.remove(o); }
    for (const o of [...TREE.boxG.children]) if (o.isGroup) TREE.g0.attach(o);
    for (const o of [...TREE.g0.children]) if (o !== TREE.g && o.isGroup && !o.name) { for (const c of [...o.children]) TREE.g0.attach(c); TREE.g0.remove(o); }
    for (const br of TREE.branches) TREE.g0.attach(br);
    TREE.tissue.scale.set(1, 1, 1); treeHideAll(); treeSolid(null);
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
      if (kind === 'decorate') { treeStanding(); giftShow(true); decBuild(); decUndress(); await decorateSkit(); DEC.dimT = 0; }
      if (kind === 'morning') { const al = REC.byKey.j7; recResetInstant(); al.jacket.visible = false; treeStanding(); xmDressTree(); giftShow(true); await xmasMorningSkit(); }
      if (kind === 'gift') { const al = REC.byKey.j7; recResetInstant(); al.jacket.visible = false; treeStanding(); giftShow(true); await xmasGiftSkit(); stopMusic(); }
    } catch (e) { diag('Preview recovered from: ' + (e && e.message)); }
    TREE.previewRuns = (TREE.previewRuns || 0) + 1;      // (for testing: how many times the preview has played through)
    putterCleanup(); await sleep(4000);
  }
}
