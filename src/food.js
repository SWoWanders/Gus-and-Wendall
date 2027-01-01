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
  await putWithHand(p, 'butter_knife', homeLocal('butter_knife'), () => p.putBack('butter_knife'));
  await closeJar(p, jarAt, how);
  await takeWithHand(p, 'jam'); p.look = null; if (watcher) watcher.look = null;
  await Promise.all([doAction(p, 'put_back'), h && h !== p ? doAction(h, 'take_toast') : null]);
  if (h === p || !h) await doAction(p, 'take_toast');   // (nobody had it: the one who made it picks it up)
}
