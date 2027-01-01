
// ============================================================================
// KITCHEN EXTRAS: Gus's footstool (so he can reach the sink), the foil cupboard (a base-cabinet door that opens),
// the craft basket in the Art Corner, and Sally's new bowl (the jam jar lid), done properly, step by step.
// ============================================================================
const KX = { yw: D - EXT_T / 2, door: 0, doorTarget: 0 };
KX.stoolHome = { x: .42, y: 5.62, yaw: Math.PI / 2 };     // tucked against the counter, by the window end of the kitchen
KX.stoolSink = { x: 1.88, y: 5.52, yaw: 0 };             // in front of the sink, a little toward the tap (the top step ends up at y 5.6)
KX.stoolH = .4;                                           // the top step: high enough that Gus's head clears the counter
KX.stream = V(1.8, 6.04, 1.085);                          // where the kitchen tap's water comes out
KX.leverAt = V(2.12, 5.98, 1.03);                         // the tap's lever, on the faucet's column beside the sink
KX.basket = [4.78, 2.52];  // under the art cart, between its wheels                                 
KX.jarSpot = V(2.28, 6.05, .92);                          // a clear bit of counter beside the sink

function buildKitchenExtras() {
  // ---- the kitchen tap's lever: on the side of the faucet column, it swings to turn the water on ----
  { const piv = new THREE.Group(); piv.position.copy(KX.leverAt); COLL.kitchen.add(piv); KX.lever = piv;
    new Part('Tap_Lever', .002).cyl([0, 0, 0], .016, .02, M.Chrome, { segs: 14 }).rod([0, 0, .004], [0, -.075, .012], .0055, M.Chrome, 8).sphere([0, -.077, .012], .0095, M.Chrome, { segs: 10, rings: 8 }).build('kitchen', { parent: piv }); }
  // ---- Gus's step stool: two red steps, so his big head clears the counter at the sink ----
  // (front of the stool is its -y side: the low step at the front, the top step behind it)
  const fs = new Part('Footstool', .003), red = mat('StoolRed', '#C8473B', .55);
  fs.box([0, -.08, .2], [.36, .14, .025], red).box([0, .085, .4], [.36, .17, .03], red);
  for (const x of [-.165, .165]) { fs.box([x, -.14, .1], [.03, .03, .2], M.Teak); fs.box([x, -.01, .2], [.03, .03, .4], M.Teak); fs.box([x, .155, .2], [.03, .03, .4], M.Teak);
    fs.box([x, .005, .07], [.03, .3, .025], M.Teak); }
  for (const y of [-.14, .155]) fs.box([0, y, .06], [.3, .02, .025], M.Teak);
  fs.box([0, .12, .417], [.08, .035, .004], mat('StoolHole', '#3A1A14', .8));         // the hand-hole in the top step
  const stool = fs.build('kitchen', { loc: [KX.stoolHome.x, KX.stoolHome.y, 0] }); stool.rotation.z = KX.stoolHome.yaw;
  regItem('footstool', stool, "Gus's footstool"); ITEMS.footstool.home.quat.copy(stool.quaternion);

  // ---- the foil cupboard: the base-cabinet door right of the sink swings open ----
  const x0 = EXT_T / 2, x1 = 2.55, w = (x1 - x0) / 5, cx = x0 + w * 4.5, yb = KX.yw - .58, yf = yb - .011, z0 = .1, top = .72, gap = .008;
  const piv = new THREE.Group(); piv.position.set(x1 - .004, yf, 0); COLL.kitchen.add(piv); KX.doorPiv = piv;
  KX.doorHandle = V(cx - (w / 2 - .05) - (x1 - .004), -.03, top - .1);      // the chrome pull, in the door's own frame
  new Part('Foil_Cupboard_Door', .003).box([-(w - gap) / 2 - .004, 0, (z0 + top) / 2], [w - gap, .022, top - z0 - gap], M.Walnut)
    .box([cx - (w / 2 - .05) - (x1 - .004), -.018, top - .1], [.012, .012, .1], M.Chrome).build('kitchen', { parent: piv });
  // inside: a dark cupboard with a shelf, and the box of foil (only seen while the door is open)
  const ins = new THREE.Group(); COLL.kitchen.add(ins); KX.inside = ins;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w - .03, top - z0 - .03), mat('CupboardDark', '#22160F', .95)); back.rotation.x = Math.PI / 2; back.position.set(cx, yb - .002, (z0 + top) / 2); ins.add(back);
  // beside the foil: a box of wax paper (for wrapping sandwiches), and under the shelf, the blue recycling bin
  const waxLbl = labelMat(128, 96, (c, W, H) => { c.fillStyle = '#E3B341'; c.fillRect(0, 0, W, H); c.fillStyle = '#F4EBD3'; c.fillRect(0, H * .6, W, H * .4); txt(c, 'WAX', W / 2, H * .2, 26, '#7A3E12'); txt(c, 'PAPER', W / 2, H * .44, 22, '#7A3E12'); txt(c, 'papier ciré', W / 2, H * .8, 15, '#7A3E12', 600); });
  new Part('Cupboard_Shelf', .002).box([cx, yb - .02, .4], [w - .03, .04, .012], M.Walnut).box([cx + .1, yb - .03, .44], [.12, .05, .07], waxLbl).build('kitchen', { parent: ins });
  const blue = mat('RecycleBlue', '#1F5FB8', .55), binLbl = labelMat(128, 96, (c, W, H) => { c.fillStyle = '#1F5FB8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#FFFFFF'; c.lineWidth = 7; c.lineJoin = 'round';
    for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * 2.094, a2 = a + 1.6, r = 28, x0 = W / 2, y0 = H / 2 + 4; c.beginPath(); c.moveTo(x0 + Math.cos(a) * r, y0 + Math.sin(a) * r); c.lineTo(x0 + Math.cos(a2) * r, y0 + Math.sin(a2) * r); c.stroke();
      const tx = x0 + Math.cos(a2) * r, ty = y0 + Math.sin(a2) * r, d = a2 + 2.6; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + Math.cos(d) * 12, ty + Math.sin(d) * 12); c.stroke(); } });
  const bin = new Part('Recycle_Bin', .004); bin.box([cx, yb - .068, .12], [.34, .12, .2], blue).box([cx, yb - .068, .225], [.35, .125, .012], blue);
  for (const sx of [-1, 1]) bin.box([cx + sx * .17, yb - .068, .225], [.012, .13, .02], blue);
  bin.box([cx, yb - .1285, .12], [.16, .002, .12], binLbl);
  bin.box([cx - .06, yb - .06, .25], [.06, .05, .05], mat('TinCan', '#B9C0C7', .3, .8)).box([cx + .07, yb - .07, .26], [.05, .04, .08], mat('Bottle', '#7FB89A', .15, 0, { transparent: true, opacity: .8 }));
  bin.build('kitchen', { parent: ins });
  const foilLbl = labelMat(256, 64, (c, W, H) => { c.fillStyle = '#2F5DA8'; c.fillRect(0, 0, W, H); c.fillStyle = '#D9DEE5'; c.fillRect(0, H * .62, W, H * .38); txt(c, 'TIN FOIL', W * .42, H * .32, 30, '#fff'); txt(c, 'papier d\'aluminium', W * .42, H * .8, 14, '#2F5DA8', 700); });
  const foil = new Part('Foil_Box', .002).box([0, 0, .025], [.3, .05, .05], foilLbl).cyl([0, 0, .026], .02, .28, mat('Foil', '#D7DCE2', .25, .9), { segs: 12, rot: [0, 90, 0] }).build('kitchen', { loc: [cx - .06, yb - .03, .407] });
  regItem('foil', foil, 'the box of tin foil'); KX.foilHome = foil.position.clone();
  ins.visible = false; foil.visible = false;
  // the foil cap that goes over the jam jar
  const cap = new Part('Jar_Foil_Cap', .001).cyl([0, 0, .006], .041, .014, mat('Foil', '#D7DCE2', .25, .9), { segs: 14 }).build('kitchen', { parent: ITEMS.jam.obj });
  cap.position.set(0, 0, .096); cap.visible = false; KX.foilCap = cap;
  // the lid's "water" (when it is Sally's bowl)
  const lw = new THREE.Mesh(new THREE.CircleGeometry(.034, 20), mat('WormWater', '#7FC4E8', .1)); lw.position.z = .0186; lw.visible = false; ITEMS.jam_lid.obj.add(lw); KX.lidWater = lw;

  // ---- the craft basket: a wicker basket of odds and ends for making things ----
  const bk = new Part('Craft_Basket', .003), wick = mat('Wicker', '#B98A4E', .85), wickD = mat('WickerDark', '#8E6534', .85);
  bk.cyl([0, 0, .07], .16, .14, wick, { segs: 20, r2: .13, caps: false }).cyl([0, 0, .005], .13, .01, wickD, { segs: 20 });
  for (let i = 0; i < 4; i++) bk.cyl([0, 0, .02 + i * .035], .132 + i * .007, .008, wickD, { segs: 20, caps: false });
  bk.cyl([0, 0, .142], .165, .012, wickD, { segs: 20, caps: false });
  // odds and ends peeking out: a ribbon spool, felt squares, buttons, a paper towel tube, a yogurt cup
  bk.cyl([-.05, .04, .15], .03, .03, mat('Ribbon', '#D94F70', .6), { segs: 12 }).box([.04, -.04, .14], [.08, .06, .01], mat('FeltGreen', '#3E8E5B', .9), [20, 10, 0])
    .box([.06, .05, .145], [.07, .05, .01], mat('FeltYellow', '#E9C341', .9), [-15, 0, 30]).cyl([-.02, -.07, .16], .02, .12, mat('Cardboard', '#B98D5A', .9), { segs: 12, rot: [70, 0, 30] })
    .sphere([.0, .0, .14], .012, mat('Button', '#3D6FB6', .4), { segs: 8, rings: 6 }).sphere([.03, .02, .143], .01, mat('Button2', '#E07A2E', .4), { segs: 8, rings: 6 });
  const bko = bk.build('props', { loc: [KX.basket[0], KX.basket[1], 0] }); bko.scale.setScalar(.8);
  KX.basketInside = V(KX.basket[0] + .04, KX.basket[1] - .02, .12);

  // remembered: Sally already has her lid bowl, the old one is in the basket, the jar wears foil
  if (MEM.sallyLid) applySallyLid(); if (MEM.jarFoil) { KX.foilCap.visible = true; }
  setInterval(kxTick, 33);
}
function kxTick() {
  KX.door += (KX.doorTarget - KX.door) * .2; if (KX.doorPiv) KX.doorPiv.rotation.z = KX.door * 1.75;
  const open = KX.door > .25; if (KX.inside) KX.inside.visible = open;
  const f = ITEMS.foil; if (f && !f.holder) f.obj.visible = open;
}
// put a held thing down at a spot (root-local position, facing yaw)
function setDown(p, key, pos, yaw = 0) {
  const it = ITEMS[key]; if (!it) return; p.dropRef(key); it.holder = null; root.add(it.obj); it.obj.position.copy(pos); it.obj.quaternion.setFromAxisAngle(V(0, 0, 1), yaw); it.obj.scale.set(1, 1, 1);
}
function itemSpot(key) { const v = V(); ITEMS[key].obj.getWorldPosition(v); return root.worldToLocal(v); }
// Sally's bowls: the jam lid is her new bowl, and her old one goes in the craft basket
function sallyBowlPos() { const s = REF.sally, v = V(s.bowl[0], s.bowl[1], s.zs); COLL.ext.updateWorldMatrix(true, false); return root.worldToLocal(COLL.ext.localToWorld(v)); }
function applySallyLid() {
  if (!REF.sally) return; for (const m of REF.sally.bowlMeshes) m.visible = false;
  const lid = ITEMS.jam_lid; lid.holder && lid.holder.dropRef('jam_lid'); lid.holder = null; root.add(lid.obj); lid.obj.position.copy(sallyBowlPos()); lid.obj.quaternion.identity(); KX.lidWater.visible = true;
  ensureOldBowl(); const ob = ITEMS.sally_old_bowl; ob.holder = null; root.add(ob.obj); ob.obj.position.copy(KX.basketInside); ob.obj.quaternion.setFromEuler(new THREE.Euler(.3, .2, 0)); ob.obj.visible = true;
}
function resetSallyBowls() {
  if (REF.sally) for (const m of REF.sally.bowlMeshes) m.visible = true;
  for (const k of ['jam_lid', 'sally_old_bowl']) { const it = ITEMS[k]; if (!it) continue; if (it.holder) it.holder.dropRef(k); it.holder = null; }
  if (ITEMS.sally_old_bowl) ITEMS.sally_old_bowl.obj.visible = false;
  const lid = ITEMS.jam_lid; lid.home.parent.add(lid.obj); lid.obj.position.copy(lid.home.pos); lid.obj.quaternion.copy(lid.home.quat); KX.lidWater.visible = false; KX.foilCap.visible = false;
  MEM.sallyLid = false; MEM.jarFoil = false; saveMem();
}
// a carryable copy of Sally's little red bowl (made the first time it is needed)
function ensureOldBowl() {
  if (ITEMS.sally_old_bowl) return; const g = new THREE.Group();
  for (const m of REF.sally.bowlMeshes) { const c = m.clone(); c.visible = true; c.position.sub(V(REF.sally.bowl[0], REF.sally.bowl[1], REF.sally.zs)); g.add(c); }
  root.add(g); g.visible = false; regItem('sally_old_bowl', g, "Sally's old bowl");
}
// up onto the footstool at the sink, and back down
// a side-on view of the sink, so we can see Gus up on his stool
function sinkCam() { if (store.get('cam', 'director') === 'director') { DIRECTOR.set(V(2.85, 5.05, 1.45), V(1.8, 5.95, .9), false); SHOW.camLock = true; KX.cam = true; } }
function camFree() { if (KX.cam) { SHOW.camLock = false; KX.cam = false; } }
async function stoolUp(p) {
  const s = KX.stoolSink; sinkCam(); await goTo(p, 'sink'); await p.walkPath([[s.x, s.y - .42]]); p.faceToward(s.x, 6.2); await sleep(200);
  await climbStep(p, [s.x, s.y - .07, .2], true, 1); await sleep(120); await climbStep(p, [s.x, s.y + .08, KX.stoolH], true, -1);
  p.scriptedHold = true; await sleep(200);
}
async function stoolDown(p) { const s = KX.stoolSink; sinkCam(); await climbStep(p, [s.x, s.y - .07, .2], false, 1); await sleep(120); await climbStep(p, [s.x, s.y - .38, 0], false, -1); p.scriptedHold = false; await sleep(200); }
async function fetchStool(p) {
  sinkCam(); const h = KX.stoolHome; await p.walkPath([[h.x + .38, h.y - .2]]); p.faceToward(h.x, h.y); p.play('reach'); await sleep(450); p.take('footstool', 1); SFX.click();
  const s = KX.stoolSink; await p.walkPath([[s.x, s.y - .5]]); p.faceToward(s.x, s.y); p.play('reach'); await sleep(350);
  setDown(p, 'footstool', V(s.x, s.y, 0), s.yaw); SFX.click(); await sleep(250);
}
async function returnStool(p) {
  const s = KX.stoolSink; p.faceToward(s.x, s.y); p.play('reach'); await sleep(350); p.take('footstool', 1);
  const h = KX.stoolHome; await p.walkPath([[h.x + .38, h.y - .2]]); p.faceToward(h.x, h.y); p.play('reach'); await sleep(350); p.putBack('footstool'); SFX.click(); await sleep(200); camFree();
}
// ---- the kitchen tap: a hand on the lever swings it, and the water runs (down to whatever is under it) ----
async function kitchenTap(p, side, on) {
  const piv = KX.lever, to = on ? .95 : 0;
  holdOn(p, side, piv, [0, -.077, .02], { grip: .85, lean: .45 }); await handsReady(piv); await sleep(150);
  const from = piv.rotation.z, t0 = performance.now();
  while (performance.now() - t0 < 450) { piv.rotation.z = from + (to - from) * Math.min(1, (performance.now() - t0) / 450); await sleep(25); }
  piv.rotation.z = to; REF.kTapOn = on ? 999 : 0;      // (the water's sound follows REF.kTapOn: see faucetWatch)
  await sleep(200); letGo(p, side);
}
// hold a carried thing so that one point of it (a watering can's fill hole, the middle of a lid) sits right under
// the tap: the hand keeps adjusting until it does. Returns a stop function.
function holdUnderTap(p, item, localPt, z, wobble = 0) {
  const it = ITEMS[item], side = p.holding[1] === item ? 1 : -1, key = side === 1 ? 'reach' : 'reach2';
  const want = V(KX.stream.x, KX.stream.y, z), tgt = want.clone(); let on = true;
  p[key] = { side, on: true, grip: 1, target: RW(tgt), lean: .5 };
  (async () => { while (on && it.holder === p) {
    it.obj.updateWorldMatrix(true, false); const at = root.worldToLocal(it.obj.localToWorld(localPt.clone())), w = want.clone();
    if (wobble) w.x += Math.sin(performance.now() / 120) * wobble;
    const d = w.sub(at); d.clampLength(0, .03); tgt.addScaledVector(d, .5); p[key].target.copy(RW(tgt)); REF.kTapBottom = at.z + .006; await sleep(40); } })();
  return () => { on = false; if (p[key]) p[key].on = false; REF.kTapBottom = null; };
}
// looking across the sink from the window corner: the tap, the water, the thing under it, and Gus's face
function tapCam() { if (store.get('cam', 'director') === 'director') { DIRECTOR.set(V(1.1, 6.33, 1.72), V(1.9, 5.85, .95), true); SHOW.camLock = true; KX.cam = true; } }
// the jam lid under the running tap: the lid in one hand, the lever in the other
async function underTap(p, secs, sound = true) {
  if (p.holding[-1] === 'jam_lid') p.toRight('jam_lid');
  tapCam(); p.look = KX.stream.clone(); const stop = holdUnderTap(p, 'jam_lid', V(0, 0, .012), .99, .02); await sleep(650);
  await kitchenTap(p, -1, true); if (!sound) SFX.splash && SFX.splash(); await sleep(secs * 1000); await kitchenTap(p, -1, false);
  await sleep(200); stop();
}
// Gus fills his watering can: up on his footstool, the can's fill hole right under the tap, the lever on and off
async function fillCanAtSink(p) {
  if (p.holding[-1] === 'watering_can') p.toRight('watering_can');
  GRIP_YAW.watering_can = Math.PI;           // turned round in the hand, so the fill hole is the near side of the tap
  tapCam(); p.look = KX.stream.clone(); const stop = holdUnderTap(p, 'watering_can', V(0, .02, .118), .99); await sleep(800);
  await kitchenTap(p, -1, true); await sleep(2600); await kitchenTap(p, -1, false);
  await sleep(250); stop(); delete GRIP_YAW.watering_can;
}

// ---- Sally's Bigger Bowl, step by step (each step is one action in the script) ----
async function sallyStep(p, step) {
  const G = GUS;
  switch (step) {
    case 'jar': {     // from the fridge: the jam jar
      if (MEM.sallyLid || MEM.jarFoil) resetSallyBowls();
      if (SHOW.planter) await leavePlanter();
      await putAwayHeld(G); await doAction(G, 'take_jam'); return;
    }
    case 'unscrew': { // hold the jar, twist the lid off with the other hand
      G.look = itemSpot('jam'); const lid = ITEMS.jam_lid.obj;
      // the twist matches the sound: the lid turns for as long as the grinding of the thread lasts
      G.play('reach'); const d = await SFX.jar(true), n = d ? Math.max(6, Math.round(d * 1000 / 45)) : 14;
      for (let i = 0; i < n; i++) { lid.rotation.z += 6.3 / n; if (!d && i % 4 === 0) SFX.click(); await sleep(d ? 45 : 70); }
      G.take('jam_lid', -1); SFX.pop && SFX.pop(); await sleep(300); return;
    }
    case 'stool': {   // jar down on the counter, footstool over to the sink, and up he goes
      await goTo(G, 'sink'); G.faceToward(KX.jarSpot.x, KX.jarSpot.y); G.play('reach'); await sleep(350); setDown(G, 'jam', KX.jarSpot.clone()); SFX.click();
      await fetchStool(G); await stoolUp(G); return;
    }
    case 'wash': await underTap(G, 2.6); G.play('nod'); await sleep(300); return;
    case 'fill': await underTap(G, .9, false); KX.lidWater.visible = true; SFX.splash && SFX.splash(); await sleep(200); return;
    case 'down': await stoolDown(G); await returnStool(G); return;
    case 'swap': {    // out of the window: the new bowl in, the old one out
      await doAction(G, 'visit_planter'); if (REF.sash) REF.sash.target = 1; SFX.hinge('sash'); await sleep(700);
      ensureOldBowl(); const to = sallyBowlPos(), lid = ITEMS.jam_lid, ob = ITEMS.sally_old_bowl;
      // pick up the old bowl
      G.reach = { side: 1, on: true, grip: 0, target: RW(to.clone().add(V(0, 0, .06))), lean: .35 }; await sleep(700);
      for (const m of REF.sally.bowlMeshes) m.visible = false; ob.obj.visible = true; G.take('sally_old_bowl', 1); await sleep(300);
      // and set the lid down in its place, a little splash of water inside
      G.reach2 = { side: -1, on: true, grip: 1, target: RW(to.clone().add(V(0, 0, .07))), lean: .35 }; await sleep(700);
      setDown(G, 'jam_lid', to.clone(), 0); G.reach2.on = false; SFX.click(); MEM.sallyLid = true; saveMem(); await sleep(300); G.reach.on = false;
      if (REF.sash) REF.sash.target = 0; return;
    }
    case 'basket': {  // the old bowl into the craft basket
      if (SHOW.planter) await leavePlanter();
      await goTo(G, 'bMid'); await G.walkPath([[KX.basket[0] + .42, KX.basket[1]]]); G.faceToward(KX.basket[0], KX.basket[1]);
      if (store.get('cam', 'director') === 'director') DIRECTOR.set(V(KX.basket[0] + 1.3, KX.basket[1] - .9, 1.05), V(KX.basket[0] + .1, KX.basket[1], .3), false);   // (a one-off look; the director carries on after)
      G.play('reach'); await sleep(500); setDown(G, 'sally_old_bowl', KX.basketInside.clone(), .4); ITEMS.sally_old_bowl.obj.rotation.x = .3; SFX.click(); await sleep(900); return;
    }
    case 'foil': {    // foil from the cupboard over the jar, foil back, jar into the fridge
      if (SHOW.planter) await leavePlanter();
      const fpos = KX.foilHome; await goTo(G, 'kMid');
      if (store.get('cam', 'director') === 'director') { DIRECTOR.set(V(1.15, 5.0, 1.4), V(2.25, 5.85, .62), false); SHOW.camLock = true; KX.cam = true; } await G.walkPath([[fpos.x + .05, fpos.y - .45]]); G.faceToward(fpos.x, fpos.y);
      await cupboardDoor(G, true); await takeWithHand(G, 'foil');
      await G.walkPath([[KX.jarSpot.x, KX.jarSpot.y - .62]]); G.faceToward(KX.jarSpot.x, KX.jarSpot.y); G.look = KX.jarSpot.clone();
      G.reach2 = { side: -1, on: true, grip: .6, target: RW(KX.jarSpot.clone().add(V(0, -.05, .12))), lean: .3 }; await sleep(500);
      for (let i = 0; i < 4; i++) { SFX.crinkle ? SFX.crinkle() : noise(.18, .06, 0, 5000, 'highpass'); await sleep(220); }
      KX.foilCap.visible = true; MEM.jarFoil = true; saveMem(); G.reach2.on = false; await sleep(250);
      await G.walkPath([[fpos.x + .05, fpos.y - .45]]); G.faceToward(fpos.x, fpos.y); G.play('reach'); await sleep(400); G.putBack('foil'); await cupboardDoor(G, false); SFX.click(); await sleep(200);
      await G.walkPath([[KX.jarSpot.x, KX.jarSpot.y - .62]]); G.faceToward(KX.jarSpot.x, KX.jarSpot.y); G.play('reach'); await sleep(400); G.take('jam', 1); camFree();
      await goTo(G, 'fridge'); G.faceToward(3.95, 6.0); await fridgeDoor(G, true); G.play('reach'); await sleep(400); G.putBack('jam'); await sleep(300); await fridgeDoor(G, false); return;
    }
  }
}

// ============================================================================
// TEA: a stovetop kettle, a teapot and its knitted cosy, a box of tea bags, two cups, a teaspoon,
// scissors in the utensil crock, and Canadian bagged milk: a jug with a pouch in it, and the big outer bag in the fridge.
// ============================================================================
const TEA = { gusSeat: [1.0, 3.95], gusPlate: V(.98, 4.4, .80), station: V(.62, 6.0, .92), cups: [V(.4, 5.93, .92), V(.84, 5.93, .92)], stoolAt: { x: .62, y: 5.6 }, burner: V(2.78, 6.01, .93), crock: V(1.33, 6.22, .92), wenAt: [.22, 5.52] };
function buildTea() {
  const yw = KX.yw, fx = 3.95, fy = yw - .37;
  // the kettle: round, cream enamel, black handle, a whistle on the spout (spout toward -y)
  const cream = mat('KettleCream', '#EFE6CF', .3, .1), blk = M.Black;
  const k = new Part('Kettle', .002).sphere([0, 0, .07], .085, cream, { segs: 24, rings: 14, scale: [1, 1, .85] }).cyl([0, 0, .01], .07, .02, cream, { segs: 24 })
    .rod([0, -.07, .07], [0, -.15, .12], .012, cream, 8).cyl([0, -.155, .125], .014, .02, blk, { segs: 8, rot: [30, 0, 0] })
    .path([[0, .06, .13], [0, .04, .2], [0, -.04, .2], [0, -.06, .13]], .009, blk).sphere([0, 0, .145], .015, blk, { segs: 10, rings: 6 });
  const ko = k.build('kitchen', { loc: [TEA.burner.x, TEA.burner.y, TEA.burner.z] }); regItem('kettle', ko, 'the kettle');
  // the teapot (brown betty), its spout toward -y, and the knitted cosy that sits over it
  const brown = mat('TeapotBrown', '#6B3A22', .2, .05);
  const tp = new Part('Teapot', .002).sphere([0, 0, .065], .075, brown, { segs: 24, rings: 14, scale: [1, 1, .85] }).rod([0, -.06, .05], [0, -.12, .1], .011, brown, 8)
    .path([[0, .065, .1], [0, .11, .09], [0, .11, .04], [0, .065, .035]], .009, brown).cyl([0, 0, .125], .04, .012, brown, { segs: 20 }).sphere([0, 0, .138], .012, brown, { segs: 8, rings: 6 });
  const tpo = tp.build('kitchen', { loc: [TEA.station.x, TEA.station.y, TEA.station.z] }); regItem('teapot', tpo, 'the teapot');
  const tag = new Part('Teabag_Tags', .001).rod([.03, .02, .13], [.07, .05, .06], .0012, mat('String', '#EEE', .8), 4).box([.072, .052, .05], [.018, .002, .022], mat('TagYellow', '#F2C230', .6)).build('kitchen', { parent: tpo });
  tag.visible = false; TEA.tag = tag;
  const knit = labelMat(128, 64, (c, W, H) => { for (let y = 0; y < H; y += 8) { c.fillStyle = (y / 8) % 3 === 0 ? '#F4ECD8' : '#C8343B'; c.fillRect(0, y, W, 8); } c.globalAlpha = .18; for (let x = 0; x < W; x += 4) { c.fillStyle = '#000'; c.fillRect(x, 0, 1, H); } });
  const cz = new Part('Tea_Cosy', .002).sphere([0, 0, 0], .095, knit, { segs: 24, rings: 12, upper: true, scale: [1, 1, 1.25] }).sphere([0, 0, .125], .025, mat('Pompom', '#F4ECD8', .95), { segs: 10, rings: 8 });
  const czo = cz.build('kitchen', { loc: [TEA.station.x + .2, TEA.station.y + .1, TEA.station.z] }); regItem('tea_cosy', czo, 'the tea cosy');
  // the box of tea bags
  const tb = labelMat(256, 128, (c, W, H) => { c.fillStyle = '#2E6A4F'; c.fillRect(0, 0, W, H); c.fillStyle = '#E9C341'; c.fillRect(0, H * .68, W, H * .32); txt(c, 'Tuppence Tea', W / 2, H * .34, 34, '#F7F1DE'); txt(c, '72 tea bags · thé', W / 2, H * .84, 20, '#2E6A4F'); });
  const tbo = new Part('Tea_Box', .002).box([0, 0, .05], [.16, .08, .1], tb).build('kitchen', { loc: [.2, 6.15, .92] }); regItem('tea_box', tbo, 'the box of tea bags');
  // two cups and saucers, a teaspoon
  const white = M.CeramicWhite; TEA.cupTea = [];
  TEA.cups.forEach((p, i) => {
    const c = new Part('Teacup_' + i, .001).cyl([0, 0, .004], .06, .006, white, { segs: 24 }).cyl([0, 0, .035], .042, .055, white, { segs: 24, r2: .03 })
      .path([[.04, 0, .05], [.062, 0, .045], [.06, 0, .025], [.036, 0, .022]], .005, white).cyl([0, 0, .0605], .043, .003, mat('CupRim', '#3C7DB8', .3), { segs: 24, caps: false });
    const o = c.build('kitchen', { loc: [p.x, p.y, p.z] }); (TEA.cupObj = TEA.cupObj || []).push(o);
    const tea = new THREE.Mesh(new THREE.CircleGeometry(.039, 22), new THREE.MeshStandardMaterial({ color: '#7A3E12', roughness: .15 })); tea.position.z = .056; tea.visible = false; o.add(tea); TEA.cupTea.push(tea);
  });
  // Gus's tea biscuit (tea is a grown-up drink: Gus gets a biscuit instead), on a little plate where his cup would be
  { const plate = new Part('Biscuit_Plate', .001).cyl([0, 0, .004], .065, .008, white, { segs: 24 }).cyl([0, 0, .0085], .045, .002, mat('PlateRim', '#3C7DB8', .3), { segs: 24, caps: false });
    const po = plate.build('kitchen', { loc: [TEA.cups[0].x - .03, TEA.cups[0].y - .02, TEA.cups[0].z] });
    const bis = new Part('Tea_Biscuit', .001).cyl([0, 0, .028], .034, .036, mat('BiscuitGold', '#D9A55B', .8), { segs: 20, r2: .03 }).sphere([0, 0, .046], .03, mat('BiscuitTop', '#B97A35', .75), { segs: 16, rings: 8, upper: true, scale: [1, 1, .35] }).build('kitchen', { parent: po });
    po.visible = false; TEA.biscuit = po; TEA.bis = bis; }
  const sp = new Part('Teaspoon', .001).rod([0, 0, 0], [.11, 0, 0], .003, M.Chrome, 6).sphere([.125, 0, 0], .012, M.Chrome, { segs: 10, rings: 6, scale: [1.3, 1, .35] }).build('kitchen', { loc: [TEA.station.x - .05, 5.86, .925] });
  sp.rotation.z = .3; regItem('teaspoon', sp, 'the teaspoon'); ITEMS.teaspoon.home.quat.copy(sp.quaternion);
  // the utensil crock by the toaster, with the kitchen scissors in it
  const crock = new Part('Utensil_Crock', .002).cyl([0, 0, .07], .05, .14, mat('CrockBlue', '#3F6F9E', .5), { segs: 20 }).rod([.01, .01, .1], [.02, .03, .24], .005, M.Teak, 6).rod([-.015, .0, .1], [-.03, -.01, .23], .006, M.Teak, 6);
  crock.build('kitchen', { loc: [TEA.crock.x, TEA.crock.y, TEA.crock.z] });
  const sc = new Part('Scissors', .001).box([0, 0, .07], [.008, .004, .09], M.Chrome).box([.008, 0, .065], [.006, .004, .08], M.Chrome)
    .sphere([-.004, 0, .135], .016, mat('ScissorRed', '#D33A2E', .5), { segs: 10, rings: 6, scale: [1, .35, 1] }).sphere([.014, 0, .13], .016, mat('ScissorRed', '#D33A2E', .5), { segs: 10, rings: 6, scale: [1, .35, 1] });
  const sco = sc.build('kitchen', { loc: [TEA.crock.x - .015, TEA.crock.y + .015, TEA.crock.z + .06] }); regItem('scissors', sco, 'the kitchen scissors');
  // Canadian bagged milk: the jug with a pouch in it (top shelf of the fridge) ...
  const jug = new Part('Milk_Jug', .002).cyl([0, 0, .08], .055, .16, mat('JugGreen', '#25433A', .45), { segs: 22, caps: false }).cyl([0, 0, .004], .055, .008, mat('JugGreen', '#25433A', .45), { segs: 22 })
    .path([[0, .055, .14], [0, .085, .13], [0, .085, .05], [0, .055, .04]], .009, mat('JugGreen', '#25433A', .45))
    .sphere([0, 0, .15], .05, mat('MilkPouch', '#F7F6F1', .35), { segs: 16, rings: 10, scale: [1, 1, .9] }).box([0, -.02, .2], [.07, .05, .06], mat('PouchClear', '#EEF2F5', .2, 0, { opacity: .55 }), [25, 0, 0]);
  const jo = jug.build('kitchen', { loc: [fx + .2, fy - .12, .55] }); regItem('milk_jug', jo, 'the milk jug');
  const cut = new THREE.Mesh(new THREE.SphereGeometry(.006, 6, 4), mat('MilkDrop', '#FFFFFF', .3)); cut.position.set(0, -.05, .23); cut.visible = false; jo.add(cut); TEA.cut = cut;
  // ... and the big outer bag with two more pouches, on the bottom shelf
  const bagLbl = labelMat(256, 160, (c, W, H) => { c.fillStyle = '#2B3C9E'; c.fillRect(0, 0, W, H); txt(c, 'Rideau Valley', W / 2, H * .2, 26, '#fff'); txt(c, 'DAIRY', W / 2, H * .38, 20, '#BFD3FF'); txt(c, '2%', W * .28, H * .7, 54, '#fff'); txt(c, 'milk', W * .7, H * .62, 30, '#fff'); txt(c, 'lait', W * .7, H * .84, 26, '#BFD3FF'); });
  new Part('Milk_Bag', .002).box([0, 0, .035], [.24, .15, .07], bagLbl).build('kitchen', { loc: [fx - .2, fy - .12, .115] });
  TEA.ready = true;
}
function resetTea() {
  for (const k of ['kettle', 'teapot', 'tea_cosy', 'tea_box', 'teaspoon', 'scissors', 'milk_jug']) { const it = ITEMS[k]; if (!it) continue; if (it.holder) it.holder.putBack(k); else { it.home.parent.add(it.obj); it.obj.position.copy(it.home.pos); it.obj.quaternion.copy(it.home.quat); } it.tilt = 0; }
  if (TEA.cupObj) TEA.cupObj[0].visible = false;      // only one cup of tea: Wendell's
  if (TEA.biscuit) { TEA.biscuit.visible = false; TEA.bis.scale.set(1, 1, 1); TEA.bis.position.set(0, 0, 0); TEA.biscuit.position.copy(TEA.gusPlate); }
  TEA.tag.visible = false; TEA.cut.visible = false; for (const t of TEA.cupTea) { t.visible = false; t.material.color.set('#7A3E12'); } TEA.burnerOn = false; if (TEA.glow) TEA.glow.visible = false;
}
// a little stream from a spout, and steam
function teaStream(from, to, secs, color = '#7A3E12') {
  const len = from.distanceTo(to), g = new THREE.CylinderGeometry(.004, .005, len, 6); g.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: .15, transparent: true, opacity: .85 })); m.position.copy(from).lerp(to, .5); m.lookAt(root.localToWorld(to.clone())); root.add(m);
  setTimeout(() => { root.remove(m); g.dispose(); }, secs * 1000);
}
function steamPuff(at, n = 10) {
  for (let i = 0; i < n; i++) setTimeout(() => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(.012, 8, 6), new THREE.MeshStandardMaterial({ color: '#FFFFFF', transparent: true, opacity: .5, depthWrite: false })); s.position.copy(at); root.add(s);
    const t0 = performance.now(); const tick = () => { const k = (performance.now() - t0) / 1400; if (k > 1) { root.remove(s); return; } s.position.z = at.z + k * .18; s.position.x = at.x + Math.sin(k * 6 + i) * .02; s.scale.setScalar(1 + k * 2.5); s.material.opacity = .5 * (1 - k); requestAnimationFrame(tick); }; tick();
  }, i * 140);
}
// ---- the kettle: "Kettle Whistle 01" by aglinder on Freesound (freesound.org/s/264475, CC0), cut in five in sounds/:
// kettle-heat (warming up, the rumble building), kettle-boil (on the boil, looped), kettle-whistle-start and kettle-whistle
// (the whistle, looped for as long as it sings) and kettle-off (off the heat, dying away). Each one joins on to the next.
// heat() when the burner goes on, sing() when it whistles, off() when the burner goes off (burnerGlow(false) calls it).
const KETTLE = { stage: null, nodes: [] };
const kettleSnd = {
  async _play(name, { loop = false, at = 0, fade = 0, vol = 1 } = {}) {
    const b = await sndBuf(name); if (!b || !AC) return null;
    const s = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime + at; s.buffer = b; s.loop = loop; s.connect(g); g.connect(sfxGain);
    if (fade) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + fade); } else g.gain.value = vol;
    s.start(t); const n = { s, g, b, t }; KETTLE.nodes.push(n); return n;
  },
  _stopAll(fade = .3) { const t = AC ? AC.currentTime : 0; for (const n of KETTLE.nodes) { try { n.g.gain.cancelScheduledValues(t); n.g.gain.setValueAtTime(n.g.gain.value, t); n.g.gain.linearRampToValueAtTime(0, t + fade); n.s.stop(t + fade + .05); } catch {} } KETTLE.nodes = []; },
  async heat() {
    if (!AC || KETTLE.stage) return; KETTLE.stage = 'heat';
    const h = await kettleSnd._play('kettle-heat', { fade: .5 }); if (!h || KETTLE.stage !== 'heat') return;
    const boil = await sndBuf('kettle-boil'); if (!boil || KETTLE.stage !== 'heat') return;
    const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = boil; s.loop = true; s.connect(g); g.connect(sfxGain); s.start(h.t + h.b.duration); KETTLE.nodes.push({ s, g, b: boil, t: h.t + h.b.duration });
    KETTLE.auto = setTimeout(() => { if (KETTLE.stage === 'heat') kettleSnd.off(); }, 240000);      // (never left boiling forever)
  },
  async sing() {
    if (!AC) return false; if (KETTLE.stage === 'sing') return true;
    const st = await sndBuf('kettle-whistle-start'), lp = await sndBuf('kettle-whistle'); if (!st || !lp) return false;
    kettleSnd._stopAll(.35); KETTLE.stage = 'sing';
    const a = await kettleSnd._play('kettle-whistle-start'); if (!a) return false;
    const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = lp; s.loop = true; s.connect(g); g.connect(sfxGain); s.start(a.t + a.b.duration); KETTLE.nodes.push({ s, g, b: lp, t: a.t + a.b.duration });
    clearTimeout(KETTLE.auto); KETTLE.auto = setTimeout(() => { if (KETTLE.stage === 'sing') kettleSnd.off(); }, 60000);
    return true;
  },
  off() {
    if (!KETTLE.stage) return; const was = KETTLE.stage; KETTLE.stage = null; clearTimeout(KETTLE.auto);
    kettleSnd._stopAll(was === 'sing' ? .25 : .8);
    if (was === 'sing') sndBuf('kettle-off').then(b => { if (!b || !AC) return; const s = AC.createBufferSource(); s.buffer = b; s.connect(sfxGain); s.start(); });
  }
};
const teaSFX = {
  // the kettle sings (the recording, if it loaded; the made-up whistle if not)
  whistle() { if (!AC) return; kettleSnd.sing().then(ok => { if (ok) return; tone(1800, 2.2, 'sine', .05, 0, sfxGain, 2300); tone(1810, 2.2, 'sine', .03, .05, sfxGain, 2320); noise(2.2, .03, 0, 3000, 'bandpass'); }); },
  farWhistle() {      // the neighbour's kettle, far off through the wall: the same whistle, quiet and muffled (the made-up one if it can't load)
    if (!AC) return; sndBuf('kettle-whistle').then(b => { if (!b) { tone(1650, 2.6, 'sine', .012, 0, sfxGain, 1900); tone(1660, 2.6, 'sine', .007, .08, sfxGain, 1920); noise(2.6, .006, 0, 2400, 'bandpass'); return; }
      const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime; s.buffer = b; s.loop = true; s.playbackRate.value = .93; f.type = 'lowpass'; f.frequency.value = 1400;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + .4); g.gain.setValueAtTime(.07, t + 2.2); g.gain.linearRampToValueAtTime(0, t + 2.8); s.connect(f); f.connect(g); g.connect(sfxGain); s.start(t); s.stop(t + 2.9); }); },
  // a snip of the scissors (the corner off the milk bag, a tea bag packet): one of three snips from "Snip with scissor" by PanosA
  // on Freesound (freesound.org/s/546366, CC0), sounds/snip-1..3, each the blades closing and then opening again
  snip() { if (!AC) return; sndBuf('snip-' + (1 + Math.floor(Math.random() * 3))).then(b => { if (!b) { noise(.05, .25, 0, 4000, 'highpass'); noise(.05, .2, .12, 4000, 'highpass'); return; } const s = AC.createBufferSource(); s.buffer = b; s.playbackRate.value = .97 + Math.random() * .06; s.connect(sfxGain); s.start(); }); },   // (played straight, no fade-in: a snip is all in its first moment)
  tink() { tone(2600, .25, 'sine', .06); },
  // the teaspoon: "A teaspoon tapping and stirring a china mug" by piego on Freesound (freesound.org/s/450769, CC0):
  // sounds/spoon-stir (round and round the cup) and spoon-tap (tapped on the rim), played straight (no fade: it's all clinks)
  spoon(name, rate = 1) { if (!AC) return Promise.resolve(false); return sndBuf(name).then(b => { if (!b) return false; const s = AC.createBufferSource(); s.buffer = b; s.playbackRate.value = rate * (.97 + Math.random() * .06); s.connect(sfxGain); s.start(); return b.duration / s.playbackRate.value; }); },
  // pouring (the kettle into the pot, the pot into the cups, the milk): "Pouring water into a mug" by augustclaire2211 on Freesound
  // (freesound.org/s/624776, CC0) in sounds/tea-pour.m4a, cut to the length of the pour. Short pours (milk, a cup) take a later,
  // fuller-sounding stretch of it, as a cup filling up sounds. If it can't load, the made-up hiss.
  pour(secs = 1.5) {
    const off = secs > 2 ? 0 : Math.min(4.5, 1.2 + Math.random() * 2.5);
    sndClip('tea-pour', { vol: 1, dur: secs + .25, off }).then(ok => ok || noise(secs, .08, 0, 900, 'bandpass'));
  }
};
function spoutOf(key, out = .15) { const v = V(0, -out, .12); ITEMS[key].obj.updateWorldMatrix(true, false); return root.worldToLocal(ITEMS[key].obj.localToWorld(v)); }
function teaCam() { if (store.get('cam', 'director') === 'director') { const ph = camera.aspect < 1; DIRECTOR.set(ph ? V(3.05, 5.95, 2.0) : V(2.45, 5.6, 1.78), V(.72, 4.95, .85), false); SHOW.camLock = true; KX.cam = true; } }
async function teaStep(p, step) {
  const G = GUS, W = WEN, S = TEA;
  switch (step) {
    case 'start': {   // safety first: Gus sits on the bar stool across the peninsula, facing Wendell, well away from the stove and the hot water
      resetTea(); await putAwayHeld(G); await putAwayHeld(W);
      const sp = TEA.gusSeat; await goTo(G, 'stoolsBack'); await G.walkPath([[sp[0], sp[1] - .45]]); G.faceToward(sp[0], 5); await sleep(300); G.sit(sp[0], sp[1], Math.PI, .53, [sp[0], sp[1] - .45]);
      await goTo(W, 'toaster'); await W.walkPath([S.wenAt]); W.faceToward(G.pos().x, G.pos().y); teaCam(); return;
    }
    case 'seated': G.look = S.station.clone(); W.faceToward(S.station.x, S.station.y); TEA.kettleP = null; return;
    case 'kettle': await (TEA.kettleP || teaStep(p, 'kettle_do')); TEA.kettleP = null; return;
    case 'kettle_do': {  // Wendell fills the kettle at the sink and puts it on the stove
      await goTo(W, 'stove'); W.faceToward(S.burner.x, S.burner.y); W.play('reach'); await sleep(450); W.take('kettle', 1); SFX.click();
      await goTo(W, 'sink'); W.faceToward(KX.stream.x, KX.stream.y + .2); W.look = KX.stream.clone(); { const stop = holdUnderTap(W, 'kettle', V(0, 0, .16), 1.0); await sleep(600); await kitchenTap(W, -1, true); await sleep(2200); await kitchenTap(W, -1, false); stop(); }
      await goTo(W, 'stove'); W.faceToward(S.burner.x, S.burner.y); W.play('reach'); await sleep(400); W.putBack('kettle'); SFX.click();
      W.play('reach'); await sleep(300); SFX.click(); S.burnerOn = true; burnerGlow(true); kettleSnd.heat(); await sleep(300);
      await W.walkPath([S.wenAt]); W.faceToward(S.station.x, S.station.y); return;
    }
    case 'bags': {    // Wendell: one tea bag for his cup, and one for the pot (Gus watches)
      G.look = S.station.clone(); W.look = S.station.clone(); W.reach = { side: 1, on: true, grip: 1, target: RW(V(.2, 6.12, 1.0)), lean: .35 }; await sleep(600);
      for (let i = 0; i < 2; i++) { W.reach.target.copy(RW(V(.2, 6.12, 1.0))); await sleep(450); W.reach.target.copy(RW(S.station.clone().add(V(0, 0, .2)))); await sleep(500); SFX.click(); }
      S.tag.visible = true; W.reach.on = false; return;
    }
    case 'biscuit': { // a tea biscuit for Gus, set out where his cup would go
      // from the tin by the stove side, round to the peninsula, and onto a little plate in front of Gus (no hot things go near him)
      W.look = V(.2, 6.12, 1.05); W.reach = { side: 1, on: true, grip: 1, target: RW(V(.2, 6.12, 1.05)), lean: .35 }; await sleep(600); W.reach.on = false;
      await W.walkPath([[S.gusPlate.x, 5.15]]); W.faceToward(S.gusPlate.x, 4.0); W.look = S.gusPlate.clone();
      W.reach = { side: 1, on: true, grip: 1, target: RW(S.gusPlate.clone().add(V(0, 0, .12))), lean: .45 }; await sleep(700);
      S.biscuit.position.copy(S.gusPlate); S.biscuit.visible = true; SFX.click(); await sleep(250); W.reach.on = false;
      G.look = S.gusPlate.clone(); G.play('cheer', 1); await sleep(400); await W.walkPath([S.wenAt]); W.faceToward(S.station.x, S.station.y); return;
    }
    case 'whistle': { // the kettle sings; Wendell turns it off and pours, carefully
      await sleep(1200); teaSFX.whistle(); steamPuff(spoutOf('kettle', .16), 14); await sleep(1600); return;
    }
    case 'pour': {
      await goTo(W, 'stove'); W.faceToward(S.burner.x, S.burner.y); W.play('reach'); await sleep(300); SFX.click(); burnerGlow(false); await sleep(200); W.take('kettle', 1);
      await W.walkPath([S.wenAt]); W.faceToward(S.station.x, S.station.y); W.reach = { side: 1, on: true, grip: 1, target: RW(S.station.clone().add(V(.08, -.1, .32))), lean: .3 }; await sleep(700);
      const it = ITEMS.kettle; for (let k = 0; k <= 10; k++) { it.tilt = k * .06; await sleep(40); }
      teaSFX.pour(2.4); teaStream(spoutOf('kettle', .16), S.station.clone().add(V(0, 0, .14)), 2.4, '#DDEEFF'); steamPuff(S.station.clone().add(V(0, 0, .16)), 8); await sleep(2400);
      for (let k = 10; k >= 0; k--) { it.tilt = k * .06; await sleep(30); }
      W.reach.target.copy(RW(V(1.0, 5.98, 1.05))); await sleep(500); setDown(W, 'kettle', V(1.0, 5.98, .92), 0); W.reach.on = false; SFX.click(); return;   // set down on the counter to cool
    }
    case 'cosy': {    // Wendell pops the cosy on: a woolly hat for the teapot
      const cz = ITEMS.tea_cosy; W.reach = { side: 1, on: true, grip: 0, target: RW(cz.obj.position.clone().add(V(0, 0, .08))), lean: .3 }; await sleep(600);
      W.take('tea_cosy', 1); await sleep(200); W.reach.target.copy(RW(S.station.clone().add(V(0, 0, .25)))); await sleep(500);
      setDown(W, 'tea_cosy', S.station.clone().add(V(0, 0, .0)), 0); W.reach.on = false; SFX.click(); return;
    }
    case 'milk': {    // Wendell brings the milk jug, and snips the corner off the pouch with the scissors
      await goTo(W, 'fridge'); W.faceToward(3.95, 6.0); await fridgeDoor(W, true); await takeWithHand(W, 'milk_jug'); await fridgeDoor(W, false);
      if (KX.cam) teaCam(); await goTo(W, 'toaster'); await W.walkPath([S.wenAt]); W.faceToward(S.station.x, S.station.y);
      W.reach = { side: 1, on: true, grip: 1, target: RW(S.cups[1].clone().add(V(.12, -.08, .12))), lean: .3 }; await sleep(600);
      setDown(W, 'milk_jug', S.cups[1].clone().add(V(.15, -.06, 0)), Math.PI); W.reach.on = false; await sleep(200);
      await W.walkPath([[1.25, 5.45]]); W.faceToward(S.crock.x, S.crock.y); W.play('reach'); await sleep(400); W.take('scissors', 1); SFX.click();
      await W.walkPath([S.wenAt]); W.faceToward(S.station.x, S.station.y); W.look = spoutOf('milk_jug', 0);
      return;
    }
    case 'snip': {
      W.reach = { side: 1, on: true, grip: 1, target: RW(ITEMS.milk_jug.obj.position.clone().add(V(0, -.04, .26))), lean: .3 }; await sleep(700);
      teaSFX.snip(); S.cut.visible = true; await sleep(500); W.reach.on = false;
      await W.walkPath([[1.25, 5.45]]); W.faceToward(S.crock.x, S.crock.y); W.play('reach'); await sleep(400); W.putBack('scissors'); SFX.click();
      await W.walkPath([S.wenAt]); W.faceToward(S.station.x, S.station.y); return;
    }
    case 'cups': {    // cosy off, and Wendell pours the tea into both cups
      const cz = ITEMS.tea_cosy; W.reach = { side: 1, on: true, grip: 0, target: RW(S.station.clone().add(V(0, 0, .2))), lean: .3 }; await sleep(500); W.take('tea_cosy', 1);
      setDown(W, 'tea_cosy', cz.home.pos.clone(), 0); W.reach.on = false; SFX.click(); await sleep(250);
      W.reach = { side: 1, on: true, grip: 0, target: RW(S.station.clone().add(V(0, .06, .1))), lean: .35 }; await sleep(600); W.take('teapot', 1); W.reach.on = false;
      for (const i of [1]) {           // one cup: Wendell's
        W.reach = { side: 1, on: true, grip: 1, target: RW(S.cups[i].clone().add(V(0, .1, .2))), lean: .35 }; await sleep(700);
        const it = ITEMS.teapot; for (let k = 0; k <= 8; k++) { it.tilt = k * .07; await sleep(40); }
        teaSFX.pour(1.6); teaStream(spoutOf('teapot', .12), S.cups[i].clone().add(V(0, 0, .06)), 1.6); await sleep(1500); S.cupTea[i].visible = true;
        for (let k = 8; k >= 0; k--) { it.tilt = k * .07; await sleep(30); }
      }
      W.reach.target.copy(RW(S.station.clone().add(V(0, 0, .2)))); await sleep(500); setDown(W, 'teapot', S.station.clone(), 0); W.reach.on = false; SFX.click(); return;
    }
    case 'addmilk': { // Wendell: a splash of milk, and the tea turns a lovely light brown
      const jug = ITEMS.milk_jug; W.reach = { side: 1, on: true, grip: 1, target: RW(jug.obj.position.clone().add(V(0, 0, .12))), lean: .35 }; await sleep(600); W.take('milk_jug', 1);
      W.reach.target.copy(RW(S.cups[1].clone().add(V(0, .08, .2)))); await sleep(700);
      for (let k = 0; k <= 8; k++) { jug.tilt = k * .08; await sleep(40); }
      teaSFX.pour(.9); teaStream(spoutOf('milk_jug', .05), S.cups[1].clone().add(V(0, 0, .06)), .9, '#FFFFFF'); await sleep(900); S.cupTea[1].material.color.set('#B07A4A');
      for (let k = 8; k >= 0; k--) { jug.tilt = k * .08; await sleep(30); }
      W.reach.target.copy(RW(S.cups[1].clone().add(V(.15, -.06, .15)))); await sleep(500); setDown(W, 'milk_jug', S.cups[1].clone().add(V(.15, -.06, 0)), Math.PI); W.reach.on = false; return;
    }
    case 'stir': {    // tink, tink, tink
      W.take('teaspoon', 1); const c = S.cups[1];
      const R = { side: 1, on: true, grip: 1, target: RW(c.clone().add(V(0, 0, .1))), lean: .35 };
      // round and round for as long as the stirring sound lasts, then tap, tap on the rim, and the spoon goes back
      const dur = await teaSFX.spoon('spoon-stir'), n = dur ? Math.round(dur * 1000 / 110) : 12;
      for (let k = 0; k < n; k++) { W.reach = R; R.target.copy(RW(V(c.x + Math.cos(k * .9) * .02, c.y + Math.sin(k * .9) * .02, c.z + .1))); await sleep(110); if (!dur && k % 4 === 3) SFX.click(); }
      for (let t = 0; t < 2; t++) { R.target.copy(RW(V(c.x + .03, c.y, c.z + .13))); await sleep(140); R.target.copy(RW(V(c.x + .028, c.y, c.z + .105))); (await teaSFX.spoon('spoon-tap', t ? 1.06 : 1)) || teaSFX.tink(); await sleep(260); }
      W.putBack('teaspoon'); W.reach.on = false; return;
    }
    case 'sip': {     // Wendell sips his tea; Gus nibbles his biscuit
      W.reach = { side: 1, on: true, grip: 1, target: RW(S.cups[1].clone().add(V(0, -.06, .25))), lean: .3 };
      G.reach = { side: 1, on: true, grip: 1, target: RW(S.gusPlate.clone().add(V(0, 0, .08))), lean: .3 }; G.look = S.gusPlate.clone();
      await sleep(900); W.play('nod'); G.play('nod');
      if (S.bis) { S.bis.scale.set(.82, .82, .9); S.bis.position.x = .006; }      // a bite gone
      await sleep(900); if (S.bis) { S.bis.scale.set(.62, .7, .85); S.bis.position.x = .012; }
      await sleep(600); G.reach.on = false; W.reach.on = false; return;
    }
    case 'tidy': {    // milk back in the fridge; Gus down off his stool and the stool put away
      await W.walkPath([S.wenAt]); W.reach = { side: 1, on: true, grip: 1, target: RW(ITEMS.milk_jug.obj.position.clone().add(V(0, 0, .12))), lean: .3 }; await sleep(500); W.take('milk_jug', 1); W.reach.on = false;
      const ws = (async () => { await goTo(W, 'fridge'); W.faceToward(3.95, 6.0); await fridgeDoor(W, true); W.play('reach'); await sleep(400); W.putBack('milk_jug'); await sleep(250); await fridgeDoor(W, false); })();
      if (S.biscuit) S.biscuit.visible = false;      // (every crumb eaten)
      if (S.cupObj) S.cupObj[0].visible = true;
      await sleep(400); if (G.posture === 'sit') G.stand(); camFree(); await ws; return;
    }
  }
}
function burnerGlow(on) {
  if (!TEA.glow) { const g = new THREE.Mesh(new THREE.TorusGeometry(.06, .008, 6, 24), mat('BurnerGlow', '#FF5A1F', .4, 0, { emissive: '#FF3A0A', ei: 2 })); g.position.set(TEA.burner.x, TEA.burner.y, TEA.burner.z - .002); COLL.kitchen.add(g); TEA.glow = g; }
  TEA.glow.visible = on;
  if (!on) kettleSnd.off();         // (off the heat: the kettle quietens)
}
