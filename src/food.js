// ============================================================================
// FOOD: the food the puppets talk about is made on screen, step by step.
// Jam on toast: the jar opened (the lid twisted off, or the foil cap taken off), a butter knife into the jar,
// the jam spread on the toast (a dot, a smear on one square, or a maple leaf across all four), the knife put down,
// the jar closed again and put back in the fridge.
// ============================================================================
const FOOD = { jam: null, stand: null };
function buildFood() {
  // the butter knife lives on the counter beside the toast plate
  const hp = homeLocal('toast');
  const k = new Part('Butter_Knife', .001).rod([0, 0, 0], [.075, 0, 0], .0055, M.Teak, 8).box([.118, 0, 0], [.085, .017, .0025], M.Chrome)
    .build('kitchen', { loc: [hp.x - .13, hp.y - .03, hp.z + .006] });
  k.rotation.z = Math.PI - .2;      // (handle toward the plate, the blade pointing away from it) regItem('butter_knife', k, 'the butter knife'); ITEMS.butter_knife.home.quat.copy(k.quaternion);
  FOOD.jamMat = mat('JamSpread', '#A3122A', .22);
  buildAppleCutting(); buildMilkGlass(); buildStove(); buildFishNet(); buildParade(); buildWashing(); kStoreAll();
}
// the toast on the plate (one mesh for all four squares)
function toastMesh() { return ITEMS.toast && ITEMS.toast.obj.children.find(m => m.material === M.Toast); }
function clearToastJam() { if (FOOD.jam) { FOOD.jam.parent && FOOD.jam.parent.remove(FOOD.jam); FOOD.jam = null; } }
// a maple leaf, pointing away from whoever stands at the kitchen side of the plate
function mapleLeafShape(s) {
  const P = [[0, 1], [.12, .7], [.32, .78], [.26, .45], [.55, .55], [.5, .38], [.7, .3], [.42, .1], [.5, -.05], [.1, 0], [.05, -.38], [-.05, -.38], [-.1, 0], [-.5, -.05], [-.42, .1], [-.7, .3], [-.5, .38], [-.55, .55], [-.26, .45], [-.32, .78], [-.12, .7]];
  const sh = new THREE.Shape(); P.forEach(([x, y], i) => i ? sh.lineTo(x * s, -y * s) : sh.moveTo(x * s, -y * s)); sh.closePath(); return sh;
}
// the jam itself, on the toast: it grows as it is spread (scale 0..1)
function addToastJam(kind) {
  const tm = toastMesh(); if (!tm) return null;
  if (!FOOD.jam) { FOOD.jam = new THREE.Group(); FOOD.jam.name = 'Toast_Jam'; tm.add(FOOD.jam); }
  let m;
  if (kind === 'leaf') { m = new THREE.Mesh(new THREE.ShapeGeometry(mapleLeafShape(.058)), FOOD.jamMat); m.position.set(0, .004, .0236); }
  else if (kind === 'smear') { m = new THREE.Mesh(new THREE.BoxGeometry(.042, .042, .0014), FOOD.jamMat); m.position.set(-.028, -.028, .0237); }
  else { m = new THREE.Mesh(new THREE.CylinderGeometry(.0085, .0095, .0018, 18), FOOD.jamMat); m.rotation.x = Math.PI / 2; m.position.set(.028, -.028, .0238); }
  m.scale.setScalar(.05); FOOD.jam.add(m); return m;
}
function toastPt(local) { const tm = toastMesh(); tm.updateWorldMatrix(true, false); return root.worldToLocal(tm.localToWorld(local.clone())); }
// open the jar where it stands: the lid twisted off and set down beside it (or the foil cap peeled off)
async function openJar(p, jarAt) {
  if (KX.foilCap && KX.foilCap.visible) {
    await touchOn(p, 1, jarAt.clone().add(V(0, 0, .11)), { ms: 550, grip: .6, lean: .4 });
    for (let i = 0; i < 3; i++) { SFX.crinkle ? SFX.crinkle() : noise(.18, .06, 0, 5000, 'highpass'); await sleep(200); }
    KX.foilCap.visible = false; touchOff(p, 1); await sleep(200); return 'foil';
  }
  const lid = ITEMS.jam_lid; if (!lid || lid.holder || lid.obj.parent !== ITEMS.jam.obj) return 'none';
  await touchOn(p, 1, jarAt.clone().add(V(0, 0, .112)), { ms: 600, grip: .85, lean: .4 });
  const d = await SFX.jar(true), n = d ? Math.max(6, Math.round(d * 1000 / 45)) : 12;
  for (let i = 0; i < n; i++) { lid.obj.rotation.z += 6.3 / n; p.reach && (p.reach.target = RW(jarAt.clone().add(V(Math.cos(i * .5) * .006, Math.sin(i * .5) * .006, .112)))); await sleep(d ? 45 : 70); }
  p.take('jam_lid', 1); const to = jarAt.clone().add(V(.02, .1, 0));
  await putWithHand(p, 'jam_lid', to, () => setDown(p, 'jam_lid', to.clone(), 0)); return 'lid';
}
// and close it again
async function closeJar(p, jarAt, how) {
  if (how === 'foil') {
    await touchOn(p, 1, jarAt.clone().add(V(0, 0, .12)), { ms: 550, grip: .6, lean: .4 });
    for (let i = 0; i < 3; i++) { SFX.crinkle ? SFX.crinkle() : noise(.18, .06, 0, 5000, 'highpass'); await sleep(200); }
    KX.foilCap.visible = true; touchOff(p, 1); await sleep(200); return;
  }
  if (how !== 'lid') return;
  await takeWithHand(p, 'jam_lid');
  await touchOn(p, 1, jarAt.clone().add(V(0, 0, .118)), { ms: 550, grip: .85, lean: .4 });
  p.putBack('jam_lid'); const lid = ITEMS.jam_lid.obj, r0 = lid.rotation.z; lid.rotation.z = r0 + 6.3;
  const d = await SFX.jar(false), n = d ? Math.max(6, Math.round(d * 1000 / 45)) : 12;
  for (let i = 0; i < n; i++) { lid.rotation.z = r0 + 6.3 * (1 - (i + 1) / n); p.reach && (p.reach.target = RW(jarAt.clone().add(V(Math.cos(i * .5) * .006, Math.sin(i * .5) * .006, .112)))); await sleep(d ? 45 : 70); }
  lid.rotation.z = r0; touchOff(p, 1); await sleep(200);
}
// jam on the toast. kind: 'dot' (one small dot), 'smear' (one square spread), 'leaf' (a maple leaf over all four)
async function jamStep(p, kind) {
  const it = ITEMS.toast; if (!it || it.gone) return;
  // the toast has to be made, and on its plate
  for (let i = 0; i < 45 && (REF.toastSlices.visible || !(toastMesh() && toastMesh().visible)); i++) await sleep(200);
  const tm = toastMesh(); if (!tm || !tm.visible) return;
  await kFetch(p, ['butter_knife']);
  const hp = homeLocal('toast'), h = it.holder;
  // whoever is holding the plate puts it down on the counter first
  if (h) { await goTo(h, nearestNode(hp.x, hp.y)); await putWithHand(h, 'toast', hp, () => h.putBack('toast')); }
  // the jam from the fridge (hands free first)
  if (p.holding[1] !== 'jam' && p.holding[-1] !== 'jam') { await putAwayHeld(p); await doAction(p, 'take_jam'); }
  if (p.holding[1] !== 'jam' && p.holding[-1] !== 'jam') return;
  const stand = [hp.x + .06, hp.y + .44];
  await goTo(p, nearestNode(stand[0], stand[1])); await p.walkPath([stand]); p.faceToward(hp.x, hp.y);
  const watcher = h && h !== p ? h : other(p); if (watcher) { watcher.look = hp.clone(); watcher.faceToward(hp.x, hp.y); }
  p.look = hp.clone(); SHOW.lastAct = performance.now();
  // the jar down beside the plate, and opened
  const jarAt = hp.clone().add(V(.17, .06, 0));
  p.toRight('jam'); await putWithHand(p, 'jam', jarAt, () => setDown(p, 'jam', jarAt.clone()));
  const how = await openJar(p, jarAt);
  // the knife, into the jar
  await takeWithHand(p, 'butter_knife');
  await touchOn(p, 1, jarAt.clone().add(V(-.02, 0, .14)), { ms: 600, grip: .9, lean: .45 });
  p.reach.target = RW(jarAt.clone().add(V(0, 0, .09))); await sleep(350); p.reach.target = RW(jarAt.clone().add(V(-.03, 0, .16))); await sleep(300);
  // spread it on the toast, for as long as the knife sound lasts
  const centre = kind === 'leaf' ? V(0, 0, .03) : kind === 'smear' ? V(-.028, -.028, .03) : V(.028, -.028, .03), r = kind === 'leaf' ? .03 : kind === 'smear' ? .014 : .004;
  const blob = addToastJam(kind), dur = kind === 'leaf' ? 3.4 : kind === 'smear' ? 1.8 : 1.0;
  sndClip('jam-spread', { vol: .6, dur, off: kind === 'dot' ? .6 : 0 });
  const n = Math.round(dur * 1000 / 90);
  for (let k = 0; k < n; k++) {
    const pt = toastPt(centre.clone().add(V(Math.cos(k * 1.3) * r, Math.sin(k * .9) * r, 0)));
    p.reach.target = RW(pt.add(V(-.05, .02, .01))); if (blob) blob.scale.setScalar(Math.min(1, .15 + (k + 1) / n)); await sleep(90);
  }
  if (blob) blob.scale.setScalar(1);
  p.reach.target = RW(hp.clone().add(V(0, .05, .14))); await sleep(300);
  // the knife down, the jar closed, and back in the fridge it goes (the plate goes back to whoever had it)
  await putWithHand(p, 'butter_knife', homeLocal('butter_knife'), () => p.putBack('butter_knife')); kUsed('butter_knife');
  await closeJar(p, jarAt, how);
  await takeWithHand(p, 'jam'); p.look = null; if (watcher) watcher.look = null;
  await Promise.all([doAction(p, 'put_back'), h && h !== p ? doAction(h, 'take_toast') : null]);
  if (h === p || !h) await doAction(p, 'take_toast');   // (nobody had it: the one who made it picks it up)
}

// ---- cutting the apple in half, on the chopping board on the counter ----
FOOD.board = V(1.74, 4.64, .8);
function halfAppleMeshes(part, stem) {
  // cut side up: the round bottom half of the apple, its pale inside on top, and the seeds' little star
  part.sphere([0, 0, .042], .042, M.AppleRed, { segs: 22, rings: 10, lower: true, scale: [1, 1, .9] })
    .cyl([0, 0, .0425], .0405, .002, FOOD.appleFlesh, { segs: 22 })
    .cyl([0, 0, .0442], .009, .0008, FOOD.appleCore, { segs: 10 });
  if (stem) part.rod([.036, 0, .04], [.046, 0, .052], .003, M.StemBrown, 6);
  return part;
}
function buildAppleCutting() {
  FOOD.appleFlesh = mat('AppleFlesh', '#F3E6B8', .7); FOOD.appleCore = mat('AppleCore', '#C9A86A', .8);
  const B = FOOD.board;
  new Part('Chopping_Board', .002).box([0, 0, .007], [.26, .17, .014], M.Teak).build('kitchen', { loc: [B.x, B.y, B.z] });
  const pk = new Part('Paring_Knife', .001).rod([0, 0, 0], [.07, 0, 0], .006, mat('KnifeHandle', '#2E2E2E', .5), 8).box([.115, 0, 0], [.09, .014, .002], M.Chrome)
    .build('kitchen', { loc: [B.x + .02, B.y - .06, B.z + .02] });
  pk.rotation.z = Math.PI; regItem('paring_knife', pk, 'the kitchen knife'); ITEMS.paring_knife.home.quat.copy(pk.quaternion);
  // the stem half lives inside the apple (shown once it is cut); the other half is its own thing, on the board
  const a = ITEMS.apple.obj, hg = halfAppleMeshes(new Part('Apple_Half_Stem'), true).build('kitchen', { parent: a }); hg.position.set(0, 0, 0); hg.visible = false; FOOD.appleHalf = hg;
  const h2 = halfAppleMeshes(new Part('Apple_Half'), false).build('kitchen', { loc: [B.x + .05, B.y + .02, B.z + .014] });
  regItem('apple_half', h2, 'half an apple'); h2.visible = false; ITEMS.apple_half.gone = true;
}
function appleWhole(whole) {
  const a = ITEMS.apple.obj; a.children.forEach(c => { c.visible = c === FOOD.appleHalf ? !whole : whole; });
  const h = ITEMS.apple_half; if (h && whole) { if (h.holder) h.holder.dropRef('apple_half'); h.holder = null; h.obj.visible = false; h.gone = true; h.home.parent.add(h.obj); h.obj.position.copy(h.home.pos); h.obj.quaternion.copy(h.home.quat); h.obj.scale.set(1, 1, 1); }
}
function foodMorning() { try { clearToastJam(); appleWhole(true); milkLevel(0); potReset(); kStoreAll(); if (ITEMS.leftovers) ITEMS.leftovers.stored = false; if (FOOD.extra) { FOOD.extra.forEach(m => m.parent && m.parent.remove(m)); FOOD.extra = []; } fishCloud(0); if (ITEMS.mixing_bowl) ITEMS.mixing_bowl.tilt = 0; if (FOOD.hat && FOOD.hat.parent) { FOOD.hat.parent.remove(FOOD.hat); hazelCap(true); } const g = ITEMS.milk_glass; if (g && g.holder) g.holder.putBack('milk_glass'); } catch {} }
async function appleCut(p) {
  const A = ITEMS.apple; if (!A || A.gone) return;
  if (FOOD.appleHalf && FOOD.appleHalf.visible) return;            // already cut
  await kFetch(p, ['board', 'paring_knife']);
  if (A.holder && A.holder !== p) { await goTo(p, nearestNode(A.holder.pos().x, A.holder.pos().y)); A.holder.giveTo(p, 'apple'); }
  if (A.holder !== p) { await putAwayHeld(p); await doAction(p, 'take_apple'); }
  if (A.holder !== p) return;
  const B = FOOD.board, stand = [B.x + .04, B.y + .44];
  await goTo(p, nearestNode(stand[0], stand[1])); await p.walkPath([stand]); p.faceToward(B.x, B.y);
  const o = other(p); if (o) o.look = B.clone(); p.look = B.clone(); SHOW.lastAct = performance.now();
  // the apple onto the board, stem up
  const at = B.clone().add(V(0, .01, .014)); p.toRight('apple'); await putWithHand(p, 'apple', at, () => setDown(p, 'apple', at.clone()));
  // the knife, and one careful cut straight down the middle
  await takeWithHand(p, 'paring_knife'); if (p.holding[-1]) p.toRight('paring_knife');
  p.reach = { side: 1, on: true, grip: 1, target: RW(at.clone().add(V(-.06, .02, .16))), lean: .45 }; await sleep(500);
  p.reach.target = RW(at.clone().add(V(-.06, .02, .11))); await sleep(350);
  for (let k = 0; k < 5; k++) { p.reach.target = RW(at.clone().add(V(-.06, .02, .11 - k * .014))); await sleep(120); }
  SFX.click(); noise(.06, .1, 0, 1800, 'lowpass');
  // two halves: the stem half stays where the apple was, the other rolls a little to the side
  appleWhole(false); const h = ITEMS.apple_half; h.gone = false; h.obj.visible = true; setDown(p, 'apple_half', at.clone().add(V(.055, 0, 0)), .4);
  A.obj.position.x -= .03; await sleep(400);
  await putWithHand(p, 'paring_knife', homeLocal('paring_knife'), () => p.putBack('paring_knife')); kUsed('board', 'paring_knife');
  // pick both halves up: the one with the stem in the right hand, the other in the left
  await takeWithHand(p, 'apple'); p.take('apple_half', -1); SFX.click(); await sleep(250);
  p.look = null; if (o) o.look = null;
}

// ---- a glass of milk, poured from the bagged-milk jug ----
function buildMilkGlass() {
  const hp = homeLocal('toast'), at = V(hp.x + .27, hp.y - .06, hp.z);
  const g = new Part('Milk_Glass', .001).cyl([0, 0, .05], .03, .1, M.Glass, { segs: 20, r2: .034, caps: false }).cyl([0, 0, .002], .03, .004, M.Glass, { segs: 20 })
    .build('kitchen', { loc: [at.x, at.y, at.z] });
  regItem('milk_glass', g, 'a glass of milk');
  const milk = new THREE.Mesh(new THREE.CylinderGeometry(.031, .028, .085, 20), mat('MilkInGlass', '#FAFAF4', .35)); milk.rotation.x = Math.PI / 2;
  const mg = new THREE.Group(); mg.position.z = .004; milk.position.z = .0425; mg.add(milk); mg.scale.z = .001; mg.visible = false; g.add(mg); FOOD.milkIn = mg;
}
function milkLevel(f) { const m = FOOD.milkIn; if (!m) return; m.visible = f > .02; m.scale.z = Math.max(.001, f); }
async function milkGlass(p) {
  const S = TEA, jug = ITEMS.milk_jug, gl = ITEMS.milk_glass; if (!jug || !gl) return;
  await putAwayHeld(p); await kFetch(p, ['milk_glass']); kUsed('milk_glass');
  // the jug from the fridge
  if (!jug.holder) { await goTo(p, 'fridge'); p.faceToward(3.95, 6.0); await fridgeDoor(p, true); await takeWithHand(p, 'milk_jug'); await fridgeDoor(p, false); }
  const at = itemSpot('milk_glass'), stand = [at.x - .04, at.y + .44];
  await goTo(p, nearestNode(stand[0], stand[1])); await p.walkPath([stand]); p.faceToward(at.x, at.y);
  const o = other(p); if (o) o.look = at.clone(); p.look = at.clone(); SHOW.lastAct = performance.now();
  // a fresh bag: snip its corner first, with the kitchen scissors
  if (S.cut && !S.cut.visible) {
    const js = at.clone().add(V(.16, .05, 0)); await putWithHand(p, 'milk_jug', js, () => setDown(p, 'milk_jug', js.clone(), Math.PI));
    await p.walkPath([[1.25, 5.45]]); p.faceToward(S.crock.x, S.crock.y); p.play('reach'); await sleep(400); p.take('scissors', 1); SFX.click();
    await p.walkPath([stand]); p.faceToward(at.x, at.y);
    p.reach = { side: 1, on: true, grip: 1, target: RW(jug.obj.position.clone().add(V(0, -.04, .26))), lean: .35 }; await sleep(700);
    teaSFX.snip(); S.cut.visible = true; await sleep(450); p.reach.on = false;
    await p.walkPath([[1.25, 5.45]]); p.faceToward(S.crock.x, S.crock.y); p.play('reach'); await sleep(400); p.putBack('scissors'); SFX.click();
    await p.walkPath([stand]); p.faceToward(at.x, at.y); await takeWithHand(p, 'milk_jug');
  }
  // pour: over the glass, tip, and the milk rises as it pours
  p.toRight('milk_jug'); p.reach = { side: 1, on: true, grip: 1, target: RW(at.clone().add(V(0, .09, .24))), lean: .4 }; await sleep(700);
  for (let k = 0; k <= 8; k++) { jug.tilt = k * .09; await sleep(40); }
  teaSFX.pour(1.6); teaStream(spoutOf('milk_jug', .05), at.clone().add(V(0, 0, .09)), 1.6, '#FFFFFF');
  for (let k = 1; k <= 16; k++) { milkLevel(k / 16 * .85); await sleep(100); }
  for (let k = 8; k >= 0; k--) { jug.tilt = k * .09; await sleep(30); }
  p.reach.on = false; await sleep(200);
  // the jug back in the fridge, then the glass to whoever it is for
  await doAction(p, 'put_back');
  await goTo(p, nearestNode(stand[0], stand[1])); await p.walkPath([stand]); await takeWithHand(p, 'milk_glass');
  if (o) { p.toRight('milk_glass'); await doAction(p, 'give'); p.look = null; if (ITEMS.milk_glass.holder === o) await drinkMilk(o); }
  else await drinkMilk(p);
  p.look = null; if (o) o.look = null;
}
// a big gulp or two from the glass
async function drinkMilk(p) {
  const gl = ITEMS.milk_glass; if (gl.holder !== p) return;
  p.toRight('milk_glass'); p.play('eat');
  for (let i = 0; i < 2; i++) { await sleep(500); noise(.09, .16, 0, 520, 'lowpass'); noise(.07, .1, .16, 480, 'lowpass'); milkLevel(Math.max(.15, FOOD.milkIn.scale.z - .3)); await sleep(500); }
}

// ---- cheese on toast: slices cut from the block, laid on the warm toast, and melting ----
async function cheeseToast(p) {
  const C = ITEMS.cheese; if (!C || C.gone) return;
  await kFetch(p, ['board', 'paring_knife']);
  if (C.holder && C.holder !== p) { await goTo(p, nearestNode(C.holder.pos().x, C.holder.pos().y)); C.holder.faceToward(p.pos().x, p.pos().y); C.holder.giveTo(p, 'cheese'); SFX.click(); }
  if (C.holder !== p) { await putAwayHeld(p); await doAction(p, 'take_cheese'); }
  if (C.holder !== p) return;
  const B = FOOD.board, stand = [B.x + .04, B.y + .44];
  await goTo(p, nearestNode(stand[0], stand[1])); await p.walkPath([stand]); p.faceToward(B.x, B.y);
  const o = other(p); if (o) o.look = B.clone(); p.look = B.clone(); SHOW.lastAct = performance.now();
  const at = B.clone().add(V(0, .01, .014)); p.toRight('cheese'); await putWithHand(p, 'cheese', at, () => setDown(p, 'cheese', at.clone()));
  await takeWithHand(p, 'paring_knife');
  for (let s = 0; s < 4; s++) {        // four thin slices, one for each square of toast
    p.reach = { side: 1, on: true, grip: 1, target: RW(at.clone().add(V(-.04, .02, .15))), lean: .45 }; await sleep(300);
    p.reach.target = RW(at.clone().add(V(-.04, .02, .08))); await sleep(260); SFX.click(); C.obj.scale.multiplyScalar(.9); await sleep(150);
  }
  await putWithHand(p, 'paring_knife', homeLocal('paring_knife'), () => p.putBack('paring_knife')); kUsed('board', 'paring_knife');
  await takeWithHand(p, 'cheese'); p.toLeft && p.toLeft('cheese');
  // onto the toast (it has to be made and on its plate)
  for (let i = 0; i < 45 && (REF.toastSlices.visible || !(toastMesh() && toastMesh().visible)); i++) await sleep(200);
  const tm = toastMesh(), T = ITEMS.toast; if (!tm || !tm.visible) return;
  if (T.holder && T.holder !== p) { const h = T.holder, hp0 = homeLocal('toast'); await goTo(h, nearestNode(hp0.x, hp0.y)); await putWithHand(h, 'toast', hp0, () => h.putBack('toast')); }
  const hp = homeLocal('toast'), st2 = [hp.x + .06, hp.y + .44]; await goTo(p, nearestNode(st2[0], st2[1])); await p.walkPath([st2]); p.faceToward(hp.x, hp.y);
  if (p.holding[1] === 'cheese') { const h1 = p.holding[1]; p.holding[1] = p.holding[-1]; p.holding[-1] = h1; }
  if (!FOOD.jam) { FOOD.jam = new THREE.Group(); FOOD.jam.name = 'Toast_Topping'; tm.add(FOOD.jam); }
  const cm = mat('CheeseMelt', '#F4D35E', .45).clone(), slices = [];
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    p.reach = { side: 1, on: true, grip: .6, target: RW(toastPt(V(a * .028, b * .028, .06))), lean: .45 }; await sleep(380);
    const m = new THREE.Mesh(new THREE.BoxGeometry(.044, .044, .003), cm); m.position.set(a * .028, b * .028, .0245); FOOD.jam.add(m); slices.push(m); SFX.click(); await sleep(150);
  }
  p.reach.on = false;
  // the warm toast melts it: the slices sag, spread, and turn golden
  const c0 = new THREE.Color('#F4D35E'), c1 = new THREE.Color('#E9A829');
  for (let k = 1; k <= 20; k++) { const f = k / 20; slices.forEach(m => { m.scale.set(1 + f * .1, 1 + f * .1, 1 - f * .5); }); cm.color.copy(c0).lerp(c1, f); await sleep(100); }
  p.look = null; if (o) o.look = null;
}

// ============================================================================
// THE STOVE: a saucepan on the front right burner, a ladle, two bowls on the counter, the oven (its door in p3.js),
// and oven mitts for Wendell's hands. Yesterday's stew warmed and served; the shepherd's pie potatoes peeled and
// boiled, the pie baked in the oven and served.
// ============================================================================
FOOD.burner = V(3.12, 6.01, .93); FOOD.bowlsAt = [V(2.2, 4.66, .8), V(2.38, 4.66, .8)]; FOOD.stand = [2.95, 5.5];
function buildStove() {
  const B = FOOD.burner, steel = mat('PanSteel', '#B9BDC2', .3, .8);
  const pot = new Part('Saucepan', .002).cyl([0, 0, .055], .085, .1, steel, { segs: 28, caps: false }).cyl([0, 0, .004], .085, .008, steel, { segs: 28 })
    .rod([.085, 0, .085], [.2, 0, .095], .008, M.Black, 8).build('kitchen', { loc: [B.x, B.y, B.z] });
  regItem('pot', pot, 'the saucepan');
  const inPot = (h, m, z) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(.081, .081, h, 26), m); o.rotation.x = Math.PI / 2; o.position.z = z; o.visible = false; pot.add(o); return o; };
  FOOD.potWater = inPot(.06, mat('PotWater', '#CFE6EE', .05, 0, { opacity: .55 }), .04);
  FOOD.potStew = inPot(.05, M.Stew, .035);
  FOOD.potSpuds = [0, 1, 2].map(i => { const s = new THREE.Mesh(new THREE.SphereGeometry(.026, 12, 8), mat('PeeledPotato', '#EBDDA6', .7)); s.scale.set(1.15, .9, .8); s.position.set(Math.cos(i * 2.1) * .04, Math.sin(i * 2.1) * .04, .04); s.visible = false; pot.add(s); return s; });
  const ld = new Part('Ladle', .001).rod([0, 0, 0], [.16, 0, .04], .005, steel, 6).sphere([.19, 0, .03], .028, steel, { segs: 14, rings: 8, lower: true })
    .build('kitchen', { loc: [B.x + .02, B.y + .25, B.z + .01] });
  ld.rotation.z = Math.PI; regItem('ladle', ld, 'the ladle'); ITEMS.ladle.home.quat.copy(ld.quaternion);
  FOOD.bowlFill = {};
  ['bowl_w', 'bowl_g'].forEach((k, i) => {
    const at = FOOD.bowlsAt[i], b = new Part('Bowl_' + k, .001).cyl([0, 0, .028], .065, .05, M.CeramicWhite, { segs: 24, r2: .04, caps: false }).cyl([0, 0, .004], .04, .008, M.CeramicWhite, { segs: 20 })
      .cyl([0, 0, .053], .066, .004, mat('BowlBlueRim', '#3C7DB8', .3), { segs: 24, caps: false }).build('kitchen', { loc: [at.x, at.y, at.z] });
    regItem(k, b, i ? "Gus's bowl" : "Wendell's bowl");
    const f = new THREE.Mesh(new THREE.CylinderGeometry(.056, .045, .022, 22), M.Stew); f.rotation.x = Math.PI / 2; f.position.z = .034; f.visible = false; b.add(f);
    const top = new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), mat('PieMash', '#f1e2b8', .85)); top.rotation.x = Math.PI / 2; top.scale.set(1, .35, 1); top.position.z = .044; top.visible = false; b.add(top);
    FOOD.bowlFill[k] = { f, top };
  });
  // oven mitts: quilted red pads that go on over Wendell's hands when he touches anything hot
  FOOD.mitts = [];
  FOOD.ovenGlow = new THREE.Mesh(new THREE.PlaneGeometry(.58, .44), mat('OvenGlow', '#FF7A2A', .5, 0, { emissive: '#FF5A10', ei: .9 }));
  FOOD.ovenGlow.position.set(REF.ovenAt.x, REF.ovenAt.y + .27, .47); FOOD.ovenGlow.rotation.x = Math.PI / 2; FOOD.ovenGlow.visible = false; COLL.kitchen.add(FOOD.ovenGlow);
}
function mitts(p, on) {
  if (!FOOD.mitts.length) for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8), mat('OvenMitt', '#C8342E', .9)); m.scale.set(1, .8, 1.5); m.visible = false; FOOD.mitts.push({ m, s }); }
  for (const { m, s } of FOOD.mitts) { if (m.parent !== p.arm[s].grip) p.arm[s].grip.add(m); m.position.set(0, .01, .02); m.visible = on; }
}
function potBurner(on) {
  if (!FOOD.glow) { const g = new THREE.Mesh(new THREE.TorusGeometry(.06, .008, 6, 24), mat('BurnerGlow', '#FF5A1F', .4, 0, { emissive: '#FF3A0A', ei: 2 })); g.position.set(FOOD.burner.x, FOOD.burner.y, FOOD.burner.z - .002); COLL.kitchen.add(g); FOOD.glow = g; }
  FOOD.glow.visible = on;
  if (on && !FOOD.simmer && AC) sndBuf('kettle-boil').then(b => { if (!b || FOOD.simmer) return; const s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; s.buffer = b; s.loop = true; g.gain.setValueAtTime(0, AC.currentTime); g.gain.linearRampToValueAtTime(.35, AC.currentTime + 2); s.connect(f).connect(g).connect(sfxGain); s.start(); FOOD.simmer = { s, g }; FOOD.simmerT = setTimeout(() => potBurner(false), 240000); });
  if (!on && FOOD.simmer) { const { s, g } = FOOD.simmer, t = AC.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .8); s.stop(t + .9); FOOD.simmer = null; clearTimeout(FOOD.simmerT); }
}
const stoveCam = () => { if (store.get('cam', 'director') === 'director') { DIRECTOR.set(V(2.2, 4.75, 1.55), V(2.9, 6.0, .8), false); } };
async function atStove(p) { await goTo(p, 'stove'); await p.walkPath([FOOD.stand]); p.faceToward(FOOD.stand[0], 6.1); }
function stewBits(k, v) { const it = ITEMS[k]; if (it) it.obj.children.forEach(c => { if (c.material !== M.CeramicWhite && c.material !== M.LidBlue) c.visible = v; }); }
function potReset() { potBurner(false); FOOD.potWater.visible = FOOD.potStew.visible = false; FOOD.potSpuds.forEach(s => s.visible = false); for (const k of ['pot', 'ladle', 'bowl_w', 'bowl_g', 'pie_dish']) { const it = ITEMS[k]; if (!it) continue; if (it.holder) it.holder.putBack(k); else { it.home.parent.add(it.obj); it.obj.position.copy(it.home.pos); it.obj.quaternion.copy(it.home.quat); } } for (const k in FOOD.bowlFill) { FOOD.bowlFill[k].f.visible = FOOD.bowlFill[k].top.visible = false; FOOD.bowlFill[k].f.scale.set(1, 1, 1); } stewBits('leftovers', true); ovenDoor(0, true); FOOD.ovenGlow.visible = false; }
// stir the pot with the ladle, round and round
async function stirPot(p, n = 8) {
  await takeWithHand(p, 'ladle'); const c = FOOD.burner;
  p.reach = { side: 1, on: true, grip: 1, target: RW(c.clone().add(V(0, 0, .2))), lean: .4 }; await sleep(450);
  for (let k = 0; k < n; k++) { p.reach.target = RW(V(c.x + Math.cos(k * .9) * .04, c.y + Math.sin(k * .9) * .04, c.z + .17)); await sleep(140); }
  p.reach.target = RW(c.clone().add(V(0, 0, .2))); await sleep(200);
  await putWithHand(p, 'ladle', homeLocal('ladle'), () => p.putBack('ladle'));
}
// ---- yesterday's stew: out of its dish into the saucepan, heated, stirred ----
async function stewWarm(p) {
  const L = ITEMS.leftovers; if (!L || L.gone) return;
  if (L.holder && L.holder !== p) { await goTo(p, nearestNode(L.holder.pos().x, L.holder.pos().y)); L.holder.giveTo(p, 'leftovers'); }
  if (L.holder !== p) { await putAwayHeld(p); await doAction(p, 'take_leftovers'); }
  if (L.holder !== p) return;
  if (kStored('pot') || kStored('ladle')) {    // (the stew set down on the counter while the saucepan and ladle come out of the cupboard)
    await goTo(p, 'kMid'); await p.walkPath([[2.45, 5.57]]); p.faceToward(2.45, 6.02); await putWithHand(p, 'leftovers', V(2.45, 6.02, .92), () => setDown(p, 'leftovers', V(2.45, 6.02, .92)));
    await kFetch(p, ['pot', 'ladle']); await goTo(p, 'kMid'); await p.walkPath([[2.45, 5.57]]); p.faceToward(2.45, 6.02); await takeWithHand(p, 'leftovers'); }
  kUsed('pot', 'ladle', 'leftovers');
  stoveCam(); await atStove(p); p.look = FOOD.burner.clone(); SHOW.lastAct = performance.now();
  p.toRight('leftovers'); p.reach = { side: 1, on: true, grip: 1, target: RW(FOOD.burner.clone().add(V(-.06, -.05, .25))), lean: .45 }; await sleep(700);
  for (let k = 0; k <= 10; k++) { L.tilt = k * .1; await sleep(50); }
  noise(.9, .07, 0, 900, 'lowpass'); await sleep(300); FOOD.potStew.visible = true; stewBits('leftovers', false); await sleep(500);
  for (let k = 10; k >= 0; k--) { L.tilt = k * .1; await sleep(30); }
  const side = V(2.45, 6.02, .92); p.reach.target = RW(side.clone().add(V(0, 0, .12))); await sleep(500); setDown(p, 'leftovers', side.clone()); p.reach.on = false; SFX.click(); await sleep(200);
  // the burner on (the knob at the front), and a good stir
  p.play('reach'); await sleep(350); SFX.click(); potBurner(true); await sleep(500);
  await stirPot(p, 8); p.look = null;
}
// into the bowls (from the pot, or from the pie dish), one for each
async function serveBowls(p, fromPie) {
  stoveCam(); SHOW.lastAct = performance.now();
  // the two bowls out of the cupboard, then over to the stove
  await putAwayHeld(p); await kFetch(p, ['bowl_w', 'bowl_g', 'ladle']); kUsed('bowl_w', 'bowl_g', 'ladle', fromPie ? 'pot' : 'pot'); await goTo(p, nearestNode(FOOD.bowlsAt[0].x, FOOD.bowlsAt[0].y + .45)); await p.walkPath([[FOOD.bowlsAt[0].x + .09, FOOD.bowlsAt[0].y + .45]]); p.faceToward(FOOD.bowlsAt[0].x + .09, FOOD.bowlsAt[0].y);
  await takeWithHand(p, 'bowl_g'); p.take('bowl_w', -1); SFX.click(); await sleep(200);
  await atStove(p);
  const spots = [V(2.78, 6.25, .93), V(3.12, 6.25, .93)];
  await putWithHand(p, 'bowl_w', spots[0], () => setDown(p, 'bowl_w', spots[0].clone()));
  await putWithHand(p, 'bowl_g', spots[1], () => setDown(p, 'bowl_g', spots[1].clone()));
  const src = fromPie ? FOOD.dishAt : FOOD.burner;
  await takeWithHand(p, 'ladle');
  for (const [i, k] of [[1, 'bowl_g'], [0, 'bowl_w']]) {
    for (let s = 0; s < 2; s++) {
      p.reach = { side: 1, on: true, grip: 1, target: RW(src.clone().add(V(0, 0, .16))), lean: .45 }; await sleep(420);
      p.reach.target = RW(src.clone().add(V(0, 0, .09))); await sleep(300); noise(.15, .05, 0, 700, 'lowpass');
      p.reach.target = RW(spots[i].clone().add(V(0, 0, .16))); await sleep(480); noise(.2, .06, 0, 600, 'lowpass');
      const F = FOOD.bowlFill[k]; F.f.visible = true; F.f.material = fromPie ? PIE_MEAT_MAT() : M.Stew; if (fromPie && s === 1) F.top.visible = true; await sleep(150);
    }
  }
  p.reach.on = false; await putWithHand(p, 'ladle', homeLocal('ladle'), () => p.putBack('ladle'));
  if (!fromPie) { potBurner(false); FOOD.potStew.visible = false; }
  // a bowl in each hand: Gus's in the right, to hand over
  await takeWithHand(p, 'bowl_g'); p.take('bowl_w', -1); SFX.click(); await sleep(200);
}
const PIE_MEAT_MAT = () => (PIE.layers && PIE.layers.meat.material) || M.Stew;
// eating from a bowl: a spoonful at a time, the bowl slowly emptying (the bowl stays)
async function eatBowl(p, key) {
  const F = FOOD.bowlFill[key]; p.toRight(key); p.play('eat');
  (await teaSFX.spoon('spoon-tap', 1.1)) || teaSFX.tink(); await sleep(900);
  if (F) { const z = Math.max(.25, F.f.scale.z - .3); F.f.scale.z = z; if (F.top.visible) F.top.scale.y = Math.max(.1, F.top.scale.y - .12); }
}
// ---- the oven ----
async function ovenDoor(open, now) {
  const D = REF.ovenDoor; if (!D) return; const to = open ? 1.42 : 0;
  if (now) { D.rotation.x = to; return; }
  const from = D.rotation.x; SFX.hinge ? SFX.hinge('cupboard') : SFX.creak();
  for (let k = 1; k <= 12; k++) { D.rotation.x = from + (to - from) * k / 12; await sleep(40); }
  if (!open) SFX.click();
}
async function openOven(p, open) {
  await atStove(p); const h = V(REF.ovenAt.x, REF.ovenAt.y - .36, .72);
  await touchOn(p, 1, h, { ms: 550, grip: .8, lean: .5 });
  if (open) { p.reach.target = RW(V(h.x, h.y - .3, .35)); } await ovenDoor(open); touchOff(p, 1); await sleep(200);
}
// ---- shepherd's pie: peel the potatoes, into the pot of water, boil ----
async function pieBoil(p) {
  await basketDown(); await kFetch(p, ['pot']); kUsed('pot'); stoveCam(); SHOW.lastAct = performance.now();
  const bk = V(2.36, 6.05, .92);
  // water in the pan first (it lives on the stove: a jug of water from the tap would be next)
  FOOD.potWater.visible = true;
  await goTo(p, 'kMid'); await p.walkPath([[2.42, 5.5]]); p.faceToward(bk.x, bk.y);
  if (!FOOD.peelMat) FOOD.peelMat = mat('PotatoSkin', '#A8793F', .85).clone();
  for (let i = 0; i < 3; i++) {
    // one potato from the basket: peeled in the hand, a few quick strokes, brown to pale
    const sp = new THREE.Mesh(new THREE.SphereGeometry(.026, 12, 8), FOOD.peelMat.clone()); sp.scale.set(1.15, .9, .8); FOOD.peelMat.color.set('#A8793F');
    p.reach2 = { side: -1, on: true, grip: 0, target: RW(bk.clone().add(V(0, 0, .1))), lean: .4 }; await sleep(500);
    p.arm[-1].grip.add(sp); sp.position.set(0, -.03, 0); p.reach2.grip = .9; await sleep(200);
    p.reach2.target = RW(V(2.42, 5.82, 1.05)); await sleep(400);
    p.reach = { side: 1, on: true, grip: .9, target: RW(V(2.44, 5.78, 1.08)), lean: .3 }; await sleep(300);
    const c0 = new THREE.Color('#A8793F'), c1 = new THREE.Color('#EBDDA6');
    for (let k = 0; k < 6; k++) { p.reach.target = RW(V(2.44, 5.78 + (k % 2 ? .04 : -.02), 1.08 - (k % 2) * .04)); sp.material.color.copy(c0).lerp(c1, (k + 1) / 6); noise(.07, .05, 0, 3500, 'highpass'); await sleep(160); }
    p.reach.on = false;
    // into the pan: plop
    await atStove(p); p.reach2.target = RW(FOOD.burner.clone().add(V(0, 0, .18))); await sleep(500);
    sp.parent.remove(sp); FOOD.potSpuds[i].visible = true; SFX.splash ? SFX.splash() : noise(.3, .12, 0, 1200); p.reach2.on = false; await sleep(250);
    if (i < 2) { await p.walkPath([[2.42, 5.5]]); p.faceToward(bk.x, bk.y); }
  }
  p.play('reach'); await sleep(300); SFX.click(); potBurner(true); p.look = null;
}
// the boiled potatoes over to the pie dish (the water poured off in the sink on the way), ready for mashing
async function pieDrain(p) {
  if (!FOOD.potSpuds[0].visible) return;
  await atStove(p); p.play('reach'); await sleep(300); SFX.click(); potBurner(false); mitts(p, true);
  await takeWithHand(p, 'pot'); SHOW.lastAct = performance.now();
  await goTo(p, 'sink'); p.faceToward(1.75, 6.2); p.reach = { side: 1, on: true, grip: 1, target: RW(V(1.75, 6.0, 1.1)), lean: .4 }; await sleep(500);
  const P = ITEMS.pot; for (let k = 0; k <= 8; k++) { P.tilt = k * .07; await sleep(40); } noise(1.1, .1, 0, 1500, 'lowpass'); FOOD.potWater.visible = false; await sleep(900); for (let k = 8; k >= 0; k--) { P.tilt = k * .07; await sleep(30); }
  await pieStand(); p.reach.target = RW(PIE_AT.clone().add(V(.05, 0, .25))); await sleep(500);
  for (let k = 0; k <= 10; k++) { P.tilt = k * .09; await sleep(40); } noise(.3, .1, 0, 700, 'lowpass'); FOOD.potSpuds.forEach(s => s.visible = false); await sleep(400); for (let k = 10; k >= 0; k--) { P.tilt = k * .09; await sleep(30); }
  const rest = V(PIE_AT.x - .35, PIE_AT.y + .02, .92); p.reach.target = RW(rest.clone().add(V(0, 0, .14))); await sleep(500); setDown(p, 'pot', rest.clone()); p.reach.on = false; SFX.click(); mitts(p, false); await sleep(200);
}
// into the oven (mitts on), the oven on, and later out again
async function pieOven(p) {
  const D = ITEMS.pie_dish; if (!D) return; stoveCam(); SHOW.lastAct = performance.now();
  if (D.holder !== p) { await putAwayHeld(p); await pieStand(); p.play('reach'); await sleep(350); mitts(p, true); p.take('pie_dish', 1); SFX.click(); }
  await openOven(p, true);
  const inside = V(REF.ovenAt.x, REF.ovenAt.y + .02, .304); p.reach = { side: 1, on: true, grip: 1, target: RW(V(inside.x, inside.y - .25, .5)), lean: .6 }; await sleep(600);
  p.reach.target = RW(inside.clone().add(V(0, 0, .1))); await sleep(500); setDown(p, 'pie_dish', inside.clone()); p.reach.on = false; SFX.click(); await sleep(250);
  await openOven(p, false); FOOD.ovenGlow.visible = true; p.play('reach'); await sleep(250); SFX.click(); mitts(p, false);
}
async function pieServe(p) {
  const D = ITEMS.pie_dish; if (!D) return; stoveCam(); SHOW.lastAct = performance.now();
  SFX.ding && SFX.ding(); await sleep(500); await atStove(p); mitts(p, true); FOOD.ovenGlow.visible = false;
  await openOven(p, true);
  const inside = V(REF.ovenAt.x, REF.ovenAt.y + .02, .304); p.reach = { side: 1, on: true, grip: 1, target: RW(inside.clone().add(V(0, 0, .1))), lean: .6 }; await sleep(600);
  p.take('pie_dish', 1); SFX.click(); p.reach.target = RW(V(inside.x, inside.y - .3, .6)); await sleep(500);
  FOOD.dishAt = V(FOOD.burner.x - .17, FOOD.burner.y, .93); p.reach.target = RW(FOOD.dishAt.clone().add(V(0, 0, .14))); await sleep(500); setDown(p, 'pie_dish', FOOD.dishAt.clone()); p.reach.on = false; SFX.click();
  await openOven(p, false); mitts(p, false); await sleep(300);
  await serveBowls(p, true);
}

// ============================================================================
// OTHER THINGS THAT ARE SAID AND SO ARE DONE
// ============================================================================
// ---- Mr. Fennimore: the big pinch (extra flakes that he can't finish, and cloudy water), scooping them out with the
// little fish net, and the finger trick (he swims up to a finger held just above the water) ----
function fishCloud(f) {
  if (!FOOD.water0) FOOD.water0 = { c: M.Water.color.clone(), o: M.Water.opacity };
  M.Water.color.copy(FOOD.water0.c).lerp(new THREE.Color('#CDBF8E'), f); M.Water.opacity = FOOD.water0.o + (Math.min(.85, FOOD.water0.o + .35) - FOOD.water0.o) * f; FOOD.cloud = f;
}
function extraFlakes(n) {
  const c = REF.fishCenter; FOOD.extra = FOOD.extra || [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(.008 + Math.random() * .005, 7), new THREE.MeshStandardMaterial({ color: i % 2 ? '#F2A33A' : '#E8603C', roughness: .8, side: THREE.DoubleSide }));
    const a = Math.random() * 6.28, r = Math.random() * .06; m.position.set(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2] + .0235 - Math.random() * .05); m.rotation.set(Math.random(), Math.random(), Math.random());
    COLL.props.add(m); FOOD.extra.push(m);
  }
}
function buildFishNet() {
  const fl = homeLocal('fish_flakes');
  const n = new Part('Fish_Net', .001).rod([0, 0, 0], [.14, 0, 0], .003, mat('NetHandle', '#2F7A4A', .5), 6).build('props', { loc: [fl.x + .07, fl.y - .06, fl.z + .004] });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.028, .002, 6, 20), mat('NetRing', '#2F7A4A', .5)); ring.position.set(.17, 0, .002); n.add(ring);
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(.027, 16), mat('NetMesh', '#EDEDE4', .9, 0, { opacity: .5, double: true })); mesh.position.set(.17, 0, .001); n.add(mesh);
  n.rotation.z = 2.6; regItem('fish_net', n, 'the little fish net'); ITEMS.fish_net.home.quat.copy(n.quaternion);
}
async function fishScoop(p) {
  if (!FOOD.extra || !FOOD.extra.length) return;
  const c = V(...REF.fishCenter); await putAwayHeld(p); await goTo(p, 'shelf'); p.faceToward(c.x, c.y); p.look = c.clone();
  const o = other(p); if (o) o.look = c.clone(); SHOW.lastAct = performance.now();
  await takeWithHand(p, 'fish_net');
  const n = FOOD.extra.length, steps = 6;
  for (let k = 0; k < steps; k++) {
    const a = k * 1.9; p.reach = { side: 1, on: true, grip: 1, target: RW(c.clone().add(V(Math.cos(a) * .05 - .12, Math.sin(a) * .05, .05))), lean: .45 }; await sleep(420);
    noise(.25, .04, 0, 1400, 'lowpass');
    FOOD.extra.splice(0, Math.ceil(n / steps)).forEach(m => { m.parent && m.parent.remove(m); });
    fishCloud(Math.max(0, (FOOD.cloud || 0) - 1 / steps)); await sleep(260);
  }
  fishCloud(0); p.reach.on = false;
  await putWithHand(p, 'fish_net', homeLocal('fish_net'), () => p.putBack('fish_net'));
  p.look = null; if (o) o.look = null;
}
// the finger held up just above the water: Mr. Fennimore comes to it
async function fishFinger(p) {
  const c = V(...REF.fishCenter), at = c.clone().add(V(.02, -.02, .085));
  p.reach2 = { side: -1, on: true, grip: .3, target: RW(at.clone()), lean: .45 }; p.look = at.clone(); await sleep(700);
  REF.fishGoal = { p: V(at.x, at.y, c.z + .012), until: performance.now() + 7000 }; await sleep(2200);
  return at;
}
// ---- whistling: a squeak, a tiny real whistle, and two ----
const WHISTLE = {
  squeak() { noise(.35, .05, 0, 1600, 'bandpass'); tone(1150, .22, 'sawtooth', .025, .12, sfxGain, 1700); tone(1700, .12, 'square', .02, .3, sfxGain, 2300); },
  tiny() { noise(.25, .03, 0, 1800, 'bandpass'); tone(1760, .35, 'sine', .07, .1, sfxGain, 1830); },
  two() { tone(1870, .22, 'sine', .08, 0, sfxGain, 1930); tone(1900, .3, 'sine', .08, .35, sfxGain, 1980); }
};
async function whistleAct(p, kind) { p.play('thinking'); await sleep(200); (WHISTLE[kind] || WHISTLE.tiny)(); await sleep(kind === 'two' ? 750 : 550); }
// ---- the Canada Day kitchen parade: a mixing bowl drum, and marching past the fridge, the sink and the toaster ----
function buildParade() {
  const at = V(2.0, 4.78, .8), steel = mat('BowlSteel', '#C9CDD2', .25, .8);
  const b = new Part('Mixing_Bowl', .001).cyl([0, 0, .04], .085, .08, steel, { segs: 28, r2: .05, caps: false }).cyl([0, 0, .003], .05, .006, steel, { segs: 24 }).build('kitchen', { loc: [at.x, at.y, at.z] });
  regItem('mixing_bowl', b, 'the mixing bowl');
  const sp = new Part('Wooden_Spoon', .001).rod([0, 0, 0], [.2, 0, 0], .005, M.Teak, 6).sphere([.225, 0, 0], .018, M.Teak, { segs: 10, rings: 6, scale: [1.3, 1, .4] })
    .build('kitchen', { loc: [at.x - .06, at.y - .1, at.z + .006] });
  sp.rotation.z = .2; regItem('wooden_spoon', sp, 'the wooden spoon'); ITEMS.wooden_spoon.home.quat.copy(sp.quaternion);
}
function drumBeat(p, n = 1) {
  const bowl = ITEMS.mixing_bowl; if (bowl.holder !== p) return;
  const at = itemSpot('mixing_bowl');
  p.reach = { side: 1, on: true, grip: 1, target: RW(at.clone().add(V(0, 0, .16))), lean: .2 };
  setTimeout(() => { if (p.reach) p.reach.target = RW(at.clone().add(V(0, 0, .09))); tone(150, .35, 'triangle', .12); tone(300, .2, 'sine', .05); noise(.05, .12, 0, 900, 'lowpass'); }, 120);
}
async function paradeDrum(p) {
  await putAwayHeld(p); await kFetch(p, ['mixing_bowl', 'wooden_spoon']); kUsed('mixing_bowl', 'wooden_spoon'); const at = itemSpot('mixing_bowl'); await goTo(p, nearestNode(at.x, at.y + .45)); await p.walkPath([[at.x, at.y + .45]]); p.faceToward(at.x, at.y);
  await takeWithHand(p, 'mixing_bowl'); p.holding[-1] = 'mixing_bowl'; p.holding[1] = null; await takeWithHand(p, 'wooden_spoon');
  ITEMS.mixing_bowl.tilt = Math.PI;      // upside down, for a drum
  for (let i = 0; i < 3; i++) { drumBeat(p); await sleep(520); }
  if (p.reach) p.reach.on = false;
}
async function paradeMarch(lead) {
  const f = other(lead), route = ['fridge', 'sink', 'toaster'];
  let on = true; (async () => { while (on) { if (ITEMS.mixing_bowl.holder) drumBeat(ITEMS.mixing_bowl.holder); await sleep(520); } })();
  for (const n of route) { await Promise.all([goTo(lead, n), sleep(700).then(() => goTo(f, n))]); lead.play('conduct'); await sleep(300); }
  on = false; for (const p of [lead, f]) if (p.reach) p.reach.on = false;
  if (ITEMS.mixing_bowl.holder) ITEMS.mixing_bowl.tilt = 0;
}
// ---- Hazel's yellow hat: blown onto the tall tulip; Sprig climbs up, brings it back, and it goes back on her head ----
// (her yellow hat is the yellow cap she always wears: that is what blows away)
function hazelCap(show) { const f = famBy('Hazel'); if (f) f.g.traverse(o => { if (o.isMesh && o.material === M.CapHazel) o.visible = show; }); }
function hazelHat() {
  if (FOOD.hat) return FOOD.hat; const hz = famBy('Hazel'); if (!hz) return null; const s = hz.h || .06;
  const g = new THREE.SphereGeometry(s * .24, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); g.rotateX(Math.PI / 2);
  FOOD.hat = new THREE.Mesh(g, M.CapHazel || mat('HazelHat', '#E8C547', .6)); FOOD.hat.name = 'Hazels_Hat'; return FOOD.hat;
}
// the hat on someone's head: on Hazel it is simply her cap again; on Sprig it sits on top of his own
function hatOn(k) {
  const f = famBy(k), h = hazelHat(); if (!f || !h) return;
  if (k === 'Hazel') { h.parent && h.parent.remove(h); hazelCap(true); return; }
  f.g.add(h); h.position.set(0, 0, (f.h || .07) * 1.0); h.rotation.set(0, 0, 0);
}
async function hatStep(step) {
  const h = hazelHat(); if (!h) return;
  if (step === 'tulip') {          // it is up on a tulip petal: blown there by the wind
    // (it was on her head; a puff of wind lifts it off and carries it up onto the tulip)
    const hz = famBy('Hazel'), sp = fnSpot('tulip', hz), z = hz.g.position.z + (hz.h || .06) * 1.9;
    hz.g.updateWorldMatrix(true, true); const from = root.worldToLocal(hz.g.localToWorld(V(0, 0, (hz.h || .06) * .8))); hazelCap(false); COLL.props.add(h); h.position.copy(from);
    const to = V(sp[0] + .012, sp[1], z); noise(1.1, .07, 0, 900, 'bandpass');
    for (let k = 1; k <= 30; k++) { const f = k / 30; h.position.copy(from).lerp(to, f); h.position.z += Math.sin(f * Math.PI) * .09; h.rotation.set(Math.sin(f * 9) * .5, f * 2, f * 4); await sleep(35); }
    h.rotation.set(.35, .2, 0); return;
  }
  if (step === 'find') {           // Sprig up the ladder to the tulip, and back to Hazel with it
    await fwalk('Sprig', 'tulip'); await fhop('Sprig', 3); hatOn('Sprig'); SFX.pop && SFX.pop();
    await fwalk('Sprig', 'near:Hazel'); flook('Sprig', 'Hazel'); flook('Hazel', 'Sprig'); await sleep(300); hatOn('Hazel'); SFX.click(); await fhop('Hazel', 1);
  }
}

// ============================================================================
// THE KITCHEN THINGS LIVE IN THE CUPBOARD (the one beside the sink), and come out only when they are needed:
// the chopping board and the kitchen knife, the butter knife, the milk glass, the two bowls, the saucepan and the ladle,
// the mixing bowl and the wooden spoon. After they have been used, the washing-up happens properly and without any
// hurry: Wendell runs warm water and washes each thing with the sponge, Gus dries it with the tea towel and puts it
// away in the cupboard. (Nothing in this show is rushed.)
// ============================================================================
const KSTORE = ['board', 'paring_knife', 'butter_knife', 'milk_glass', 'bowl_w', 'bowl_g', 'pot', 'ladle', 'mixing_bowl', 'wooden_spoon'];
const KDIRTY = new Set();          // used, and still to be washed (or just put away, for the ones that stay clean)
const KCLEAN_OK = new Set(['mixing_bowl', 'wooden_spoon']);      // (the pot-lid drum never touched food: dusted off, not washed)
const CUPK = { stand: () => [KX.foilHome.x + .05, KX.foilHome.y - .45], inside: () => V(KX.foilHome.x + .05, KX.foilHome.y + .03, .45) };
function kStored(k) { return !!(ITEMS[k] && ITEMS[k].stored); }
function kStoreNow(k) { const it = ITEMS[k]; if (!it) return; if (it.holder) it.holder.putBack(k); else { it.home.parent.add(it.obj); it.obj.position.copy(it.home.pos); it.obj.quaternion.copy(it.home.quat); } it.obj.visible = false; it.stored = true; it.tilt = 0; }
function kStoreAll() { for (const k of KSTORE) kStoreNow(k); KDIRTY.clear(); }
function kUsed(...keys) { for (const k of keys) if (ITEMS[k]) KDIRTY.add(k); }
async function kToCupboard(p) { if (p.posture !== 'stand') p.stand(); await goTo(p, 'kMid'); await p.walkPath([CUPK.stand()]); p.faceToward(KX.foilHome.x, KX.foilHome.y); await sleep(300); }
// out of the cupboard, two at a time (one in each hand), and over to where each one is used
async function kFetch(p, keys) {
  keys = keys.filter(kStored); if (!keys.length) return;
  await putAwayHeld(p); SHOW.lastAct = performance.now();
  for (let i = 0; i < keys.length; i += 2) {
    const two = keys.slice(i, i + 2);
    await kToCupboard(p); await cupboardDoor(p, true); p.look = CUPK.inside();
    for (const [j, k] of two.entries()) { p.play('reach'); await sleep(550); const it = ITEMS[k]; it.obj.visible = true; it.stored = false; p.take(k, j ? -1 : 1); SFX.click(); await sleep(350); }
    await cupboardDoor(p, false); p.look = null;
    for (const k of two) {
      const h = homeLocal(k); await goTo(p, nearestNode(h.x, h.y)); if (h.y > 5.6) await p.walkPath([[h.x, Math.min(h.y - .45, 5.6)]]); else await p.walkPath([[h.x + .04, h.y + .44]]);
      if (p.holding[-1] === k) p.toRight(k); await putWithHand(p, k, h, () => p.putBack(k)); await sleep(250);
    }
  }
}
// a sponge by the sink and a tea towel hanging on the oven door handle
function buildWashing() {
  const sp = new Part('Dish_Sponge', .001).box([0, 0, .012], [.07, .045, .016], mat('SpongeYellow', '#F2D04A', .95)).box([0, 0, .023], [.07, .045, .006], mat('SpongeGreen', '#3E8E4A', .9))
    .build('kitchen', { loc: [1.6, 6.37, .92] });
  regItem('sponge', sp, 'the sponge');
  const tw = new Part('Tea_Towel', .001).box([0, 0, -.1], [.2, .006, .22], labelMat(128, 128, (c, W, H) => { c.fillStyle = '#F5F1E6'; c.fillRect(0, 0, W, H); c.fillStyle = '#C8342E'; for (let i = 0; i < 4; i++) c.fillRect(0, 14 + i * 30, W, 8); c.fillStyle = '#2F5FB5'; c.fillRect(0, 0, 10, H); c.fillRect(W - 10, 0, 10, H); }))
    .build('kitchen', { loc: [REF.ovenAt.x + .12, REF.ovenAt.y - .375, .74] });
  regItem('dish_towel', tw, 'the tea towel');
  // the board was part of the counter: now it's a thing of its own, kept in the cupboard
  const b = COLL.kitchen.getObjectByName('Chopping_Board'); if (b) { regItem('board', b, 'the chopping board'); }
}
function kClean(k) {                  // the food on it is washed away
  if (k === 'pot') { FOOD.potWater.visible = FOOD.potStew.visible = false; FOOD.potSpuds.forEach(s => s.visible = false); }
  if (FOOD.bowlFill[k]) { FOOD.bowlFill[k].f.visible = FOOD.bowlFill[k].top.visible = false; FOOD.bowlFill[k].f.scale.set(1, 1, 1); FOOD.bowlFill[k].top.scale.set(1, .35, 1); }
  if (k === 'milk_glass') milkLevel(0);
}
const WASH_SPOT = V(1.8, 6.06, 1.0), DRY_SPOTS = [V(2.22, 6.02, .92), V(2.36, 6.02, .92), V(2.22, 6.16, .92), V(2.36, 6.16, .92)];
const WASH_TALK = {
  start: [[['Wendell', 'Now, the washing-up. Warm water, a little soap, and no hurry.'], ['Gus', 'I will dry! I am an excellent dryer.']],
    [['Gus', 'Dishes time! You wash, I dry?'], ['Wendell', 'A fine arrangement. Slow and careful, so nothing slips.']],
    [['Wendell', 'Before anything else, we wash what we used.'], ['Gus', 'And put it all back where it lives!']]],
  end: [[['Wendell', 'There. Everything clean, and everything in its place.'], ['Gus', 'Teamwork!']],
    [['Gus', 'All dry, all away!'], ['Wendell', 'Thank you, Gus. I like a tidy kitchen.']],
    [['Wendell', 'Clean and put away. Ready for next time.'], ['Gus', 'The cupboard says thank you.']]]
};
let WASH_BUSY = false;
async function washUp() {
  if (WASH_BUSY || !KDIRTY.size || SHOW.mode !== 'day') return; WASH_BUSY = true;
  const W = WEN, G = GUS, keys = [...KDIRTY].filter(k => ITEMS[k] && !kStored(k)); KDIRTY.clear();
  try {
    const say = (who, s) => performLine({ who, say: s, e: 'happy', scripted: true });
    for (const [who, s] of pickR(WASH_TALK.start)) await say(who, s);
    await Promise.all([putAwayHeld(W), sleep(400).then(() => putAwayHeld(G))]);
    const dirty = keys.filter(k => !KCLEAN_OK.has(k)), clean = keys.filter(k => KCLEAN_OK.has(k));
    if (store.get('cam', 'director') === 'director') { DIRECTOR.set(V(1.95, 4.75, 1.5), V(2.0, 6.0, .9), false); SHOW.camLock = true; }
    // Wendell brings each thing to the sink and washes it; Gus dries each one as it is done and puts it away
    const ready = [], done = { w: false };
    const washer = (async () => {
      if (!dirty.length) { done.w = true; return; }
      await goTo(W, 'sink'); W.faceToward(KX.stream.x, KX.stream.y + .2); await kitchenTap(W, -1, true);
      await takeWithHand(W, 'sponge'); W.toRight && W.toRight('sponge');
      let slot = 0;
      for (const k of dirty) {
        SHOW.lastAct = performance.now();
        // fetch it (wherever it was left), one thing at a time, then back to the sink
        const at = itemSpot(k); if (ITEMS[k].holder && ITEMS[k].holder !== W) { ITEMS[k].holder.putBack(k); }
        if (Math.hypot(at.x - 1.75, at.y - 5.62) > .7) { await goTo(W, nearestNode(at.x, at.y)); }
        await W.walkPath([[at.x, at.y > 5.6 ? at.y - .45 : at.y + .44]]); W.faceToward(at.x, at.y); W.play('reach'); await sleep(500); W.take(k, -1); SFX.click(); await sleep(250);
        await goTo(W, 'sink'); W.faceToward(KX.stream.x, KX.stream.y + .2); W.look = KX.stream.clone().add(V(0, 0, -.1));
        // held right under the running water, the sponge going round and round, then a rinse
        const stopTap = holdUnderTap(W, k, V(0, 0, .02), .98, .01); await sleep(700);
        kClean(k);
        for (let s = 0; s < 10; s++) { const a = s * 1.3; W.reach = { side: 1, on: true, grip: 1, target: RW(WASH_SPOT.clone().add(V(Math.cos(a) * .05, -.05 + Math.sin(a) * .03, .04))), lean: .4 }; noise(.22, .035, 0, 1800, 'bandpass'); await sleep(260); SHOW.lastAct = performance.now(); }
        W.reach.on = false; await sleep(1100);              // the rinse
        stopTap();
        // onto the draining spot beside the sink, for Gus
        const spot = DRY_SPOTS[slot++ % DRY_SPOTS.length]; W.look = spot.clone(); W.reach2 = { side: -1, on: true, grip: 1, target: RW(spot.clone().add(V(0, 0, .12))), lean: .4 }; await sleep(700);
        setDown(W, k, spot.clone()); W.reach2.on = false; SFX.click(); ready.push(k); await sleep(400);
        W.faceToward(1.8, 6.1);
      }
      await putWithHand(W, 'sponge', homeLocal('sponge'), () => W.putBack('sponge')); await kitchenTap(W, -1, false); W.look = null; done.w = true;
    })();
    const dryer = (async () => {
      await sleep(1500); await goTo(G, 'stove'); await G.walkPath([[REF.ovenAt.x + .12, REF.ovenAt.y - .8]]); G.faceToward(REF.ovenAt.x + .12, REF.ovenAt.y); G.play('reach'); await sleep(500); G.take('dish_towel', 1); SFX.click();
      await G.walkPath([[2.32, 5.55]]); G.faceToward(2.3, 6.1);
      while (!(done.w && !ready.length)) {
        if (!ready.length) { await sleep(300); SHOW.lastAct = performance.now(); continue; }
        const k = ready.shift(), at = itemSpot(k); G.look = at.clone(); G.faceToward(at.x, at.y); G.play('reach'); await sleep(500); G.take(k, -1); await sleep(200);
        // dried all over with the tea towel, slowly
        const held = () => itemSpot(k);
        for (let s = 0; s < 9; s++) { const a = s * 1.5, c = held(); G.reach = { side: 1, on: true, grip: .7, target: RW(c.clone().add(V(Math.cos(a) * .04, Math.sin(a) * .03, .02))), lean: .25 }; noise(.25, .02, 0, 900, 'lowpass'); await sleep(280); }
        G.reach.on = false; await sleep(300);
        // and away in the cupboard
        await G.walkPath([CUPK.stand()]); G.faceToward(KX.foilHome.x, KX.foilHome.y); await cupboardDoor(G, true); G.look = CUPK.inside();
        G.reach2 = { side: -1, on: true, grip: 1, target: RW(CUPK.inside()), lean: .4 }; await sleep(650); kStoreNow(k); SFX.click(); G.reach2.on = false; await sleep(300);
        await cupboardDoor(G, false); await G.walkPath([[2.32, 5.55]]); G.faceToward(2.3, 6.1); G.look = null;
      }
      // the things that only needed putting away
      for (const k of clean) {
        if (kStored(k)) continue; const at = itemSpot(k); if (ITEMS[k].holder) ITEMS[k].holder.putBack(k);
        await goTo(G, nearestNode(at.x, at.y)); await G.walkPath([[at.x, at.y > 5.6 ? at.y - .45 : at.y + .44]]); G.faceToward(at.x, at.y); G.play('reach'); await sleep(500); G.take(k, -1);
        await kToCupboard(G); await cupboardDoor(G, true); G.reach2 = { side: -1, on: true, grip: 1, target: RW(CUPK.inside()), lean: .4 }; await sleep(650); kStoreNow(k); G.reach2.on = false; SFX.click(); await cupboardDoor(G, false);
      }
      // the tea towel back on the oven handle
      await goTo(G, 'stove'); await G.walkPath([[REF.ovenAt.x + .12, REF.ovenAt.y - .8]]); G.faceToward(REF.ovenAt.x + .12, REF.ovenAt.y); await putWithHand(G, 'dish_towel', homeLocal('dish_towel'), () => G.putBack('dish_towel'));
    })();
    await Promise.all([washer, dryer]);
    SHOW.camLock = false;
    await Promise.all([goTo(W, 'kMid'), sleep(500).then(() => goTo(G, 'stove'))]); W.faceToward(G.pos().x, G.pos().y); G.faceToward(W.pos().x, W.pos().y);
    for (const [who, s] of pickR(WASH_TALK.end)) await say(who, s);
  } catch (e) { diag('Washing-up: ' + e.message); for (const k of keys) if (!kStored(k)) kStoreNow(k); }
  WASH_BUSY = false;
}
