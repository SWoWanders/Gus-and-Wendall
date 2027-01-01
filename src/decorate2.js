// ============================================================================
// THE TREE DECORATING SKIT (Christmas Eve): "Where Did Christmas Come From?" (Stephen's script, trimmed) woven
// through decorating the tree. Every job is done for real, step by step: boxes fetched from the closet, lids off,
// lights tested and wound on, ornaments hung one by one, the Kindness Box made and filled and carried to the door,
// tinsel, the popcorn garland strung and draped, the star put on from the footstool, the colour wheel set up and
// switched on, and the living-room lights turned off to see it all glow.
// ============================================================================
const DEC_SHOTS = {
  closet: [[7.95, 3.95, 1.95], [7.72, 5.2, .25]], peninsula: [[3.3, 5.0, 1.7], [2.4, 3.95, .85]], penClose: [[3.0, 4.85, 1.35], [2.45, 4.0, .85]],
  tree: [[3.05, 5.15, 1.6], [3.75, 3.55, .85]], treeLow: [[3.15, 4.95, 1.05], [3.8, 3.6, .55]], treeHigh: [[3.2, 5.05, 2.05], [3.9, 3.8, 1.35]],
  outlet: [[3.6, 2.2, 1.75], [4.15, 3.5, .5]], calendar: [[8.2, 2.45, 1.85], [8.15, 3.65, 1.25]], calClose: [[7.92, 3.22, 1.5], [8.42, 3.52, 1.43]], glow: [[3.3, 2.4, 1.15], [4.05, 3.6, .62]], garland: [[2.52, 5.1, 1.45], [2.02, 4.22, .88]], charter: [[2.25, 4.05, 1.6], [1.3, 3.12, .82]], counter: [[2.45, 4.75, 1.5], [2.45, 5.95, .95]],
  door: [[1.0, 3.35, 1.4], [0.85, 1.95, .5]], hang: [[3.35, 5.45, 1.75], [3.3, 3.85, .75]], wide: [[2.0, 1.5, 1.8], [3.3, 3.6, .8]], sofa: [[3.2, 2.0, 1.3], [1.62, 2.0, .9]], end: [[3.25, .85, 1.65], [2.85, 3.0, .85]]
};
const dS = (who, say, e, g) => trSay(who, say, e, g);
const dL = list => trLines(list);
function dCam(k, cut = true) { dNearOff(); trCam(...DEC_SHOTS[k], cut); }      // (a clean cut: a gliding camera would pass through the walls between rooms)
// look at each other while talking (heads only; their bodies stay facing their work)
function dChat(on = true) { WEN.look = on ? GUS : null; GUS.look = on ? WEN : null; }
function dLook(p, o) { if (!o) { p.look = null; return; } if (o.isVector3) { p.look = o.clone(); return; } if (o.headWorld) { p.look = o; return; } const v = new THREE.Vector3(); o.updateWorldMatrix(true, false); o.getWorldPosition(v); p.look = root.worldToLocal(v); }
// a thing's place in the flat
function dAt(o) { const v = new THREE.Vector3(); o.updateWorldMatrix(true, false); o.getWorldPosition(v); return root.worldToLocal(v); }
function dIn(o) { TREE.g0.attach(o); }      // (so it can be tweened and carried in the flat's frame)
// walk somewhere, but never to a spot right on top of the other one: if he's standing there (or within an arm's
// length of it), stop a step short, on this side of him
async function dWalk(p, pts) {
  const o = p === WEN ? GUS : WEN, op = o.pos(), last = pts[pts.length - 1], d = Math.hypot(last[0] - op.x, last[1] - op.y), MIN = .58;
  if (d < MIN) { const here = p.pos(); let ux = last[0] - op.x, uy = last[1] - op.y; if (d < .02) { ux = here.x - op.x; uy = here.y - op.y; } const n = Math.hypot(ux, uy) || 1; pts = [...pts.slice(0, -1), [op.x + ux / n * MIN, op.y + uy / n * MIN]]; }
  await trWalk(p, pts);
}
async function dFace(p, x, y) { p.faceToward(x, y); const t0 = performance.now(); while (performance.now() - t0 < 900 && Math.abs(Math.atan2(Math.sin(p.heading - p.headingTarget), Math.cos(p.heading - p.headingTarget))) > .06) await sleep(50); }
async function dToCloset(p, spot) { if (p.posture !== 'stand') p.stand(); await goTo(p, 'bBedDoor'); await goTo(p, 'closetIn'); await dWalk(p, [[7.75, 4.4], spot]); }
// (from wherever he is: still in the closet, straight down it to the doorway; already out of it, never back in)
async function dFromCloset(p) { const c = p.pos(); if (c.y > 3.7) await dWalk(p, [[clamp(c.x, 7.5, 8.0), 3.5]]); await goTo(p, 'bBedDoor'); await goTo(p, 'lBedDoor'); }
// pick a box up off the floor with both hands (crouching), and carry it in front
async function dLiftBox(p, box, halfW, h, carryZ, fwd = .3) {
  const c = dAt(box); await dFace(p, c.x, c.y); dLook(p, box);
  holdOn(p, 1, box, [-halfW, 0, h * .6], { lean: .6 }); holdOn(p, -1, box, [halfW, 0, h * .6], { lean: .6 }); await handsReady(box);
  await tweenTo(box, trP([c.x, c.y, .12], trQ(0, 0, p.heading)), trMs(500));
  await dCarryTo(box, p, fwd, carryZ, {}, 700); dLook(p, null);
}
// set a carried box down on a surface at (x, y, z), facing (yaw)
async function dSetBox(p, box, at, yaw = 0) {
  uncarry(box); dLook(p, V(...at)); await tweenTo(box, trP([at[0], at[1], at[2] + .03], trQ(0, 0, yaw)), trMs(600));
  await tweenTo(box, trP(at, trQ(0, 0, yaw)), trMs(300), null, true); letGoAll(p); SFX.click && SFX.click(); dLook(p, null);
}
// lift something up out of the star trunk (it comes up out of the trunk's magic depths as the hands find it)
async function dTrunkLift(p, o, grips, startQ, carry) {
  const T = REF.trunk, x = clamp(p.pos().x, T.x - .2, T.x + .2); await dFace(p, T.x, T.y); dLook(p, V(x, T.y, .2));
  o.visible = true; o.position.set(x, T.y + .02, .24); o.quaternion.copy(startQ || new THREE.Quaternion());
  for (const [side, at] of grips) holdOn(p, side, o, at, { lean: trunkLean(p) * .8 }); await handsReady(o); dLook(p, o);
  if (typeof sbRustle === 'function') sbRustle();
  await tweenTo(o, trP([x, T.y - .04, .52], trQ(0, 0, p.heading + (carry.yaw || 0))), trMs(800));
  await dCarryTo(o, p, carry.fwd, carry.z, carry.opt || {}, 600); dLook(p, null);
}
// stand up straight again with whatever he's holding (after bending over to pick it up), so it's carried in front
// of him rather than left up over his back
async function dCarryTo(o, p, ...a) { dStraighten(p); return carryTo(o, p, ...a); }
function dStraighten(p, lean = .12) { for (const h of REC.hands) if (h.p === p) { h.lean = lean; if (p[h.key]) p[h.key].lean = lean; } }
// the bulb on the puppets' side of the tree, about chest height, to start bubbling first
function dFirstBubbler() {
  const S = TREE.spot, ma = Math.atan2((WEN.pos().y + GUS.pos().y) / 2 - S[1], (WEN.pos().x + GUS.pos().x) / 2 - S[0]);
  let best = DEC.bulbs[0], bs = -9;
  for (const b of DEC.bulbs) { if (!b.visible) continue; const p = dAt(b), a = Math.atan2(p.y - S[1], p.x - S[0]), sc = Math.cos(a - ma) - Math.abs(p.z - .9) * 1.5; if (sc > bs) { bs = sc; best = b; } }
  return best;
}
// cut to a close-up of one bubble light. The bulbs sit in among the branches, so for the close-up the few branches
// between the camera and that bulb are put out of sight (they come back at the next cut)
function dBulbClose(b) {
  const S = TREE.spot, p = dAt(b), dx = p.x - S[0], dy = p.y - S[1], r = Math.hypot(dx, dy) || 1, t = p.clone().add(V(0, 0, .05));
  const eye = V(t.x + dx / r * .26, t.y + dy / r * .26, t.z + .03);
  trCam(eye.toArray(), t.toArray(), true); DIRECTOR.closeIn = true; dClearSight(DIRECTOR.pos.clone(), p);
}
// put out of sight (until the next cut) any branch passing between the camera at E and the thing it looks at, P
function dClearSight(E, P, keep) {
  DEC.hidBr = DEC.hidBr || [];
  for (const br of TREE.branches) {
    if (!br.visible || br === keep) continue; const { ri, k } = br.userData, R = TR_ROWS[ri]; let near = 9;
    for (let i = 0; i <= 8; i++) { const q = treeToFlat(holeLocal(ri, k, R.len * i / 8)).p;
      for (let j = 0; j <= 10; j++) near = Math.min(near, q.distanceTo(E.clone().lerp(P, .04 + j / 10 * .86))); }
    if (near < .1) { br.visible = false; DEC.hidBr.push(br); }
  }
  DEC.nearOn = true;
}
// a close shot of an ornament going on: from out beside the branch end, off to one side of whoever is hanging it,
// on the room side (never from inside the wall), the branches in between put out of the way
function dHangClose(ri, k, a, tip) {
  const H = DEC_SHOTS.hang[0]; let best = null, bs = -1e9;
  const t = tip.clone().add(V(0, 0, .0));
  for (const da of [.6, -.6, .9, -.9, 1.2, -1.2]) { const b = a + da, e = V(tip.x + Math.cos(b) * .34, tip.y + Math.sin(b) * .34, tip.z + .05);
    if (e.x > 4.25 || e.x < 3.0) continue;
    // nobody's head or body in the way between the lens and the ornament
    let blocked = false; for (const q of [WEN, GUS]) { const c = q.pos(); for (const z of [.4, .75, 1.05]) { const pt = V(c.x, c.y, z), d = t.clone().sub(e), u = pt.clone().sub(e).dot(d) / d.lengthSq(); if (u > .05 && u < .95 && pt.distanceTo(e.clone().addScaledVector(d, u)) < .2) blocked = true; } }
    const sc = -e.distanceTo(V(...H)) - (blocked ? 5 : 0); if (sc > bs) { bs = sc; best = e; } }
  if (!best) return false;
  dNearOff(); trCam(best.toArray(), t.toArray(), true); dClearSight(DIRECTOR.pos.clone(), t, TREE.branches.find(b => b.userData.ri === ri && b.userData.k === k)); return true;
}
function dNearOff() { if (!DEC.nearOn) return; DEC.nearOn = false; for (const br of DEC.hidBr || []) br.visible = true; DEC.hidBr = []; }
// ---- where things go ----
const DEC_PEN = { orn: [2.74, 4.33, .8], lights: [2.3, 4.33, .8], ornStand: [2.78, 3.86], lightStand: [2.18, 3.9] };
const DEC_DOORBOX = [0.78, 2.02, 0];
// a free branch end on the room's side of the tree for row ri, nearest the angle 'want' (in the flat)
function dBranchFor(ri, want, used) {
  let best = null, bd = 9; const rot = TREE.g.rotation.z;
  for (let k = 0; k < TR_ROWS[ri].n; k++) { if (used.has(ri + ':' + k)) continue; const a = Math.atan2(Math.sin(trHoleA(ri, k) + rot), Math.cos(trHoleA(ri, k) + rot)), d = Math.abs(Math.atan2(Math.sin(a - want), Math.cos(a - want))); if (d < bd) { bd = d; best = k; } }
  if (best !== null) used.add(ri + ':' + best); return best;
}
// a point near the end of a branch (where an ornament hangs from), in the flat
function dTip(ri, k, f = .9) { const R = TR_ROWS[ri]; return treeToFlat(holeLocal(ri, k, R.len * f)).p; }
// reach into a box the way a person does: hand up over the box, down onto the thing, fingers close, straight up out of
// the box again, back toward himself clear of the box and the counter edge, then down to carrying height
// a straight-on single of one of them talking to the viewers: the camera out in the room in front of him (where the
// other one isn't in the way), and he turns to it and looks right down the lens
async function dToCam(p) {
  const o = p === WEN ? GUS : WEN, c = p.pos(), h = p.headWorld(), oc = o.pos(); let best = null;
  for (const da of [0, .3, -.3, .6, -.6, .9, -.9]) {
    const a = -Math.PI / 2 + da, e = V(c.x + Math.cos(a) * 1.15, c.y + Math.sin(a) * 1.15, h.z + .04);
    const d = e.clone().sub(c).setZ(0), u = Math.max(0, Math.min(1, V(oc.x - c.x, oc.y - c.y, 0).dot(d) / d.lengthSq()));
    if (V(c.x + d.x * u - oc.x, c.y + d.y * u - oc.y, 0).length() > .42) { best = e; break; }
  }
  best = best || V(c.x, c.y - 1.15, h.z + .04);
  await dFace(p, best.x, best.y); const hh = p.headWorld();
  dNearOff(); trCam(best.toArray(), hh.clone().add(V(0, 0, -.08)).toArray(), true); p.look = best.clone();
}
async function dPickFromBox(p, side, m, carry, local = [0, 0, -.004]) {
  const c = dAt(m), lean = p === GUS ? .16 : .12, top = Math.max(c.z + .2, dAt(DEC.ornBox).z + .28);
  dLook(p, m);
  await touchOn(p, side, V(c.x, c.y, top), { ms: trMs(550), grip: .15, lean });
  await touchOn(p, side, c.clone().add(V(0, 0, .012)), { ms: trMs(450), grip: .2, lean });
  holdOn(p, side, m, local, { lean, grip: .9 }); await handsReady(m); dIn(m); await sleep(trMs(150));
  await tweenTo(m, trP(V(c.x, c.y, top), m.quaternion), trMs(500));
  const pp = p.pos(), f = .26; await tweenTo(m, trP(V(pp.x + Math.sin(p.heading) * f + side * Math.cos(p.heading) * .12, pp.y - Math.cos(p.heading) * f + side * Math.sin(p.heading) * .12, top), m.quaternion), trMs(450));
  await dCarryTo(m, p, ...carry);
}
// the way an ornament is turned to show itself off: its front (local -y) facing out from the tree, toward the room
// a close look, from in front and a little above, at the front of something on the counter (dy: how far its front face
// is in front of its middle), past the puppets' shoulders
function dBoxClose(o, dy, e0) {
  const c = dAt(o).add(V(0, -dy, .04)), e = e0 ? V(...e0) : c.clone().add(V(.06, -.42, .32));
  dNearOff(); trCam(e.toArray(), c.toArray(), true); DIRECTOR.closeIn = true;
}
function dShowAngle(a, tip) {
  for (const da of [0, .35, -.35, .7, -.7, 1.05, -1.05]) { const b = a + da; if (tip.x + Math.cos(b) * .3 < 4.25 && tip.x + Math.cos(b) * .3 > 3.0) return b; }
  return a;
}
// a clear, straight-on close-up of a hung ornament (branches in front put out of the way until the next cut)
function dOrnClose(m, b) {
  const c = dAt(m).add(V(0, 0, -.045)), e = c.clone().add(V(Math.cos(b) * .24, Math.sin(b) * .24, .015));
  dNearOff(); trCam(e.toArray(), c.toArray(), true); DIRECTOR.closeIn = true; dClearSight(DIRECTOR.pos.clone(), c);   // (closeIn: a deliberate close-up, not pushed away from the puppets)
}
// hang an ornament: take it from its box compartment, carry it to the tree, hook it over a branch end, let go
async function dHang(p, key, ri, want, used, said) {
  const m = DEC.orn[key] || key, side = p === WEN ? -1 : 1, box = DEC.ornBox;
  const stand = p === WEN ? DEC_PEN.ornStand : [DEC_PEN.ornStand[0] - .28, DEC_PEN.ornStand[1]];
  await dWalk(p, [stand]); await dFace(p, dAt(box).x, dAt(box).y);
  await dPickFromBox(p, side, m, [p === WEN ? .3 : .36, p === WEN ? 1.0 : .72, { left: side * .15 }, 500]);
  const k = dBranchFor(ri, want, used), a = trHoleA(ri, k) + TREE.g.rotation.z, tip = dTip(ri, k), b = dShowAngle(a, tip), q = trQ(0, 0, b + Math.PI / 2);
  const r = TR_ROWS[ri].len * .9 + .36; await dWalk(p, [atS(a, r)]); await dFace(p, tip.x, tip.y); dLook(p, tip);
  const talk = said ? dL(said) : null;
  uncarry(m); const hook = tip.clone().add(V(0, 0, .012));
  await tweenTo(m, trP(hook.clone().add(V(Math.cos(a) * .05, Math.sin(a) * .05, .04)), q), trMs(600));
  await tweenTo(m, trP(hook, q), trMs(400), null, true); letGo(p, side); TREE.g.attach(m);
  m.userData.hung = [ri, k]; SFX.click && SFX.click(); await sleep(trMs(250)); dLook(p, m);
  if (said) {   // he steps back to admire it, and we get a good look at it too
    await dWalk(p, [atS(a, r + .32)]); await dFace(p, tip.x, tip.y); dLook(p, m);
    dOrnClose(m, b); await Promise.race([talk, sleep(trMs(3800))]); dCam('hang');
  }
  dLook(p, null);
  if (talk) await talk;
  return k;
}
// ---- the light string ----
function dSpiralFlat(t) { return dAt(TREE.g).add(decSpiral(t).applyAxisAngle(V(0, 0, 1), TREE.g.rotation.z)); }
function dWallPlug() { return V(DEC_OUTLET[0] - .02, DEC_OUTLET[1] + .007, DEC_OUTLET[2] - .02); }

// ============================================================================
async function decorateSkit() { dNearOff();
  treeBuild(); if (!treeIsUp() && !TREE.preview) return; decBuild(); decHome(); decStool(true);
  TREE.busy = true; SHOW.putterNote = { decorate: true }; const W = WEN, G = GUS; const used = new Set();
  for (const p of [W, G]) { if (p.posture !== 'stand') p.stand(); }
  if (typeof putAwayHeld === 'function') { for (const p of [W, G]) if (p.held && p.held()) await putAwayHeld(p); }
  const at = DEC.startAt; DEC.startAt = null; const from = k => !at || at === k;
  if (at) decQuick(at, used);
  try {
  if (!at) {
  // ---------------------------------------------------------------- 1. THE BOXES, AND THE BIG QUESTION
  dCam('wide');
  await Promise.all([dWalk(W, [atS(-2.2, .95)]), dWalk(G, [atS(-1.5, .95)])]); faceS(W); faceS(G); await sleep(trMs(300));
  dChat(); await dL([['Wendell', "It's Christmas Eve, Gus. The tree has been standing there all week, waiting.", 'happy'], ['Gus', 'Waiting for its clothes!', 'excited'],
    ['Wendell', 'For its ornaments. The boxes are in the closet.', 'nod'], ['Gus', "I'll get the lights. You get the breakable ones.", 'proud'], ['Wendell', 'A sensible plan.', 'happy']]); dChat(false);
  dCam('closet');
  { const T = REF.trunk;
    await Promise.all([dToCloset(W, [T.x - .05, T.y - .58]), (async () => { await sleep(1200); await dToCloset(G, [T.x + .4, T.y - .98]); })()]);
    // Wendell opens the trunk and lifts the ornament box up out of it, then steps back out of Gus's way
    await trunkOpen(W); await dS('Wendell', 'Everything we need is in the trunk.', 'nod');
    await dTrunkLift(W, DEC.ornBox, [[1, [-DEC_ORN_BOX[0] / 2, 0, DEC_ORN_BOX[2] * .6]], [-1, [DEC_ORN_BOX[0] / 2, 0, DEC_ORN_BOX[2] * .6]]], null, { fwd: .37, z: .72 });
    await dWalk(W, [[7.55, 4.4], [7.6, 3.45], [7.38, 3.28]]);   // (down the far side of the closet from Gus, so the box passes clear of him)
    await dFace(W, 7.0, 2.6);   // out of the closet, to wait in the bedroom (clear of the walls with the box)
    // Gus lifts out the light box, puts it down on the floor so he can shut the lid, and picks it up again
    await dWalk(G, [[T.x + .05, T.y - .58]]);
    await dTrunkLift(G, DEC.lightBox, [[1, [-.12, 0, .055]], [-1, [.12, 0, .055]]], null, { fwd: .35, z: .5 });
    await dS('Gus', 'Got them!', 'excited');
    await dFace(G, T.x + .5, T.y - .58); await dSetBox(G, DEC.lightBox, [T.x + .5, T.y - .58, 0], Math.PI / 2);
    await trunkOpen(G, false); await dWalk(G, [[T.x + .12, T.y - .62]]);
    await dLiftBox(G, DEC.lightBox, .12, .09, .5, .35); }
  dCam('peninsula');
  await Promise.all([(async () => { await dFromCloset(W); await dWalk(W, [DEC_PEN.ornStand]); await dFace(W, DEC_PEN.orn[0], 5); await dSetBox(W, DEC.ornBox, DEC_PEN.orn); })(),
    (async () => { await sleep(1500); { const t0 = performance.now(); while (performance.now() - t0 < 9000 && W.pos().distanceTo(G.pos()) < 1.4) await sleep(100); } await dFromCloset(G);   // (once Wendell is well ahead)
      await dWalk(G, [DEC_PEN.lightStand]); await dFace(G, DEC_PEN.lights[0], 5); await dSetBox(G, DEC.lightBox, DEC_PEN.lights); })()]);
  // the lid off the ornament box (set down on the counter behind it, clear of the box)
  dCam('penClose');
  { const lid = DEC.ornBox.userData.lid, c = dAt(DEC.ornBox); dLook(W, lid); holdOn(W, 1, lid, [-.2, 0, .03], { lean: .3 }); holdOn(W, -1, lid, [.2, 0, .03], { lean: .3 }); await handsReady(lid); dIn(lid); SFX.creak && SFX.creak();
    await tweenTo(lid, trP([c.x, c.y, .97], new THREE.Quaternion()), trMs(600)); await tweenTo(lid, trP([c.x + .02, c.y + .02, .97], trQ(0, 0, 0)), trMs(200));
    await tweenTo(lid, trP([2.85, 4.72, .8 + .002], trQ(0, 0, Math.PI / 2)), trMs(700), null, true); letGoAll(W); }
  dLook(G, DEC.ornBox); dLook(W, DEC.ornBox);
  await dL([['Gus', 'Ooh, all the shiny ones. Wendell, why do we put up a tree? And lights? And why does everyone say "Merry Christmas"?', 'thinking'],
    ['Wendell', 'That is a very good question. I think Christmas means different things to different people. Want to look it up together?', 'happy']]);
  dChat(); await dL([['Gus', 'Yes! Like detectives! Christmas Detectives!', 'excited'], ['Wendell', 'Very well, Detective Gus. I have just the book. A real one, from 1912.', 'proud']]); dChat(false);
  // the book: to the shelf, into the lounge chair, open on his lap, Gus at his shoulder
  await refOpen('xmas', true);
  await refTurnTo(XB_PAGE.names);
  await dL([['Wendell', '"Christmas in Ritual and Tradition," by Clement A. Miles. First clue: the word itself.', 'happy'],
    ['Wendell', 'It says the English "Christmas" plainly points to the church side of the festival. It comes from two old words, "Christ" and "Mass." A Mass is a special church service.', 'nod'],
    ['Wendell', 'So Christmas was a special service to remember the birth of Jesus. And the earliest celebration on December the twenty-fifth was in Rome, about the middle of the fourth century.', 'thinking'],
    ['Gus', 'Who is Jesus?', 'thinking']]);
  await refTurnTo(XB_PAGE.nativity);
  await dL([['Wendell', 'For Christians, Jesus is very special. Christians believe he is the Son of God.', 'nod'],
    ['Wendell', 'The story Christians tell is that he was born in a town called Bethlehem, in a stable, because there was no room at the inn. His parents were Mary and Joseph.', 'happy'],
    ['Gus', 'A stable? Like where animals sleep? There is a little dog in that picture!', 'surprised'],
    ['Wendell', 'Yes. And in the story, shepherds came to visit, and wise men followed a bright star to bring gifts.', 'happy'],
    ['Gus', 'So that is why people give gifts at Christmas?', 'thinking'],
    ['Wendell', 'That is one reason Christians give gifts: to remember those gifts, and to remember to be kind and generous. Lots of Christians go to church on Christmas Eve or Christmas Day, and sing carols.', 'nod'],
    ['Gus', 'Okay! But what about people who are not Christian? Do they celebrate Christmas too?', 'thinking'],
    ['Wendell', 'Some do, and some celebrate other holidays around this time. Our calendar will help. But first, the lights. Always lights first.', 'proud']]);
  dCam('wide'); await sleep(200); await refClose();
  // ---------------------------------------------------------------- 2. LIGHTS FIRST
  dCam('peninsula');
  await Promise.all([dWalk(G, [DEC_PEN.lightStand]).then(() => dFace(G, DEC_PEN.lights[0], 5)), dWalk(W, [[DEC_PEN.lightStand[0] + .4, DEC_PEN.lightStand[1] - .1]]).then(() => dFace(W, DEC_PEN.lights[0], 5))]);
  dLook(G, DEC.lightBox); dLook(W, DEC.lightBox);
  // Gus opens the flaps, and lifts the coil out with both hands
  for (const [i, f] of DEC.lightBox.userData.flaps.entries()) { const s = i ? 1 : -1, hp = dAt(DEC.lightBox).add(V(0, s * .09, .1)); await touchOn(G, s, hp, { ms: trMs(500), grip: .6, lean: .35 }); await tween(trMs(500), e => { f.rotation.x = -s * 2.6 * e; if (G[s === 1 ? 'reach' : 'reach2']) G[s === 1 ? 'reach' : 'reach2'].target.copy(RW(dAt(DEC.lightBox).add(V(0, s * (.1 + .08 * e), .1 + .07 * Math.sin(e * 2.6))))); }); touchOff(G, s); }
  { const c = dAt(DEC.coil), top = dAt(DEC.lightBox).z + .3, sd = V(Math.cos(G.heading), Math.sin(G.heading), 0).multiplyScalar(.075);      // hands up over the box, then down onto the coil
    await Promise.all([touchOn(G, 1, c.clone().sub(sd).setZ(top), { ms: trMs(500), grip: .15, lean: .15 }), touchOn(G, -1, c.clone().add(sd).setZ(top), { ms: trMs(500), grip: .15, lean: .15 })]);
    await Promise.all([touchOn(G, 1, c.clone().sub(sd).add(V(0, 0, .03)), { ms: trMs(450), grip: .2, lean: .2 }), touchOn(G, -1, c.clone().add(sd).add(V(0, 0, .03)), { ms: trMs(450), grip: .2, lean: .2 })]); }
  holdOn(G, 1, DEC.coil, [-.075, 0, 0], { lean: .2 }); holdOn(G, -1, DEC.coil, [.075, 0, 0], { lean: .2 }); await handsReady(DEC.coil); dIn(DEC.coil);
  await tweenTo(DEC.coil, trP(dAt(DEC.coil).add(V(0, 0, .22)), trQ(0, 0, G.heading)), trMs(650)); await dCarryTo(DEC.coil, G, .4, .66, { q: trQ(-1.2, 0, 0, 'XYZ') }, 500);
  await dL([['Gus', 'Bubble lights! Like the ones Grandpa had!', 'excited'], ['Wendell', 'The new kind. They light up with tiny bulbs that hardly get warm, so they are safe near the needles.', 'nod']]);
  // the test: Wendell takes the plug end to the outlet by the tree, and plugs it in while Gus holds the coil
  // Wendell goes on ahead, then Gus follows with the coil (walking side by side, the coil swung into Wendell)
  await dWalk(W, [[3.95, 3.05]]); await dWalk(G, [[3.5, 3.42]]); await dFace(G, 4.2, 3.5);
  dCam('outlet');
  { const plug = DEC.plug; plug.visible = true; plug.position.copy(dAt(DEC.coil).add(V(.05, 0, -.02))); plug.quaternion.identity(); DEC.cord = null;
    holdOn(W, 1, plug, [0, 0, -.005], { lean: .4 }); await handsReady(plug); await dFace(W, DEC_OUTLET[0], DEC_OUTLET[1]);
    await dCarryTo(plug, W, .25, .7, {}, 400); await dWalk(W, [[4.12, 3.52]]); await dFace(W, DEC_OUTLET[0], DEC_OUTLET[1]); dLook(W, V(...DEC_OUTLET)); uncarry(plug);
    const cordTick = setInterval(() => { DEC.cord = decCord(DEC.cord, dAt(DEC.coil), dAt(plug), false); }, 120);
    await tweenTo(plug, trP(dWallPlug().add(V(-.06, 0, 0)), trQ(0, Math.PI / 2, 0, 'XYZ')), trMs(700)); await tweenTo(plug, trP(dWallPlug(), trQ(0, Math.PI / 2, 0, 'XYZ')), trMs(250), null, true); letGo(W, 1); SFX.click && SFX.click();
    DEC.coilBulbs[3].userData.dead = true; DEC.coilOn = true; await sleep(trMs(500));
    await dWalk(W, [[4.0, 3.1]]); dLook(W, DEC.coil); dLook(G, DEC.coil);
    await dL([['Gus', 'They work! Well, all except that one.', 'excited'], ['Wendell', 'One bulb out. Let me check them one by one.', 'thinking']]);
    for (const k of [0, 1, 2, 3]) { dLook(W, DEC.coilBulbs[k]); await sleep(trMs(600)); }
    await dS('Gus', 'Let me try. Hold this a second?', 'silly');
    // Wendell takes the coil, Gus wiggles the dark bulb
    uncarry(DEC.coil); letGoAll(G); holdOn(W, 1, DEC.coil, [-.075, 0, 0], { lean: .3 }); holdOn(W, -1, DEC.coil, [.075, 0, 0], { lean: .3 }); await handsReady(DEC.coil); await dCarryTo(DEC.coil, W, .34, .88, { q: trQ(-1.2, 0, 0, 'XYZ') }, 400);
    const bulb = DEC.coilBulbs[3]; await dWalk(G, [[W.pos().x + Math.sin(W.heading) * .72, W.pos().y - Math.cos(W.heading) * .72]]); await dFace(G, dAt(bulb).x, dAt(bulb).y); dLook(G, bulb);
    await touchOn(G, 1, dAt(bulb), { ms: trMs(600), grip: .8, lean: .2 });
    for (let j = 0; j < 4; j++) { bulb.rotation.x = (j % 2 ? -1 : 1) * .25; await sleep(trMs(150)); } bulb.rotation.x = 0; bulb.userData.dead = false; touchOff(G, 1);
    dChat(); await dL([['Gus', 'Ta-da! It was just a little loose.', 'proud'], ['Wendell', 'Detective Gus solves another case.', 'happy']]); dChat(false);
    // the coil back to Gus first (handed over where they stand, so Wendell isn't swinging it about as he walks), then unplug
    await dFace(G, W.pos().x, W.pos().y); uncarry(DEC.coil); letGoAll(W);
    holdOn(G, 1, DEC.coil, [-.075, 0, 0], { lean: .3 }); holdOn(G, -1, DEC.coil, [.075, 0, 0], { lean: .3 }); await handsReady(DEC.coil); await dCarryTo(DEC.coil, G, .4, .66, { q: trQ(-1.2, 0, 0, 'XYZ') }, 400);
    await dWalk(W, [[4.12, 3.52]]); await dFace(W, DEC_OUTLET[0], DEC_OUTLET[1]); dLook(W, plug);
    holdOn(W, 1, plug, [0, 0, -.005], { lean: .4 }); await handsReady(plug); SFX.click && SFX.click(); DEC.coilOn = false;
    await tweenTo(plug, trP(dWallPlug().add(V(-.07, 0, 0)), trQ(0, Math.PI / 2, 0, 'XYZ')), trMs(400)); await dCarryTo(plug, W, .22, .75, {}, 400); clearInterval(DEC.cordTick); DEC.cordTick = setInterval(() => { DEC.cord = decCord(DEC.cord, dAt(DEC.coil), dAt(plug), false); }, 120);
    clearInterval(cordTick);
  }
  // winding it on: the plug end starts at the bottom; Wendell walks it round the front, turning the tree as he goes,
  // while Gus feeds the string off the coil
  dCam('tree');
  // Gus goes to his place first and turns the coil away from the tree, so Wendell can come round past him to his
  await dWalk(G, [[3.3, 3.25]]); await dFace(G, 2.9, 3.0);
  await dWalk(W, [[3.74, 3.56], TRK.wen()]); faceS(W); faceS(G); await sleep(trMs(300));
  await dS('Wendell', 'Now round and round, from the bottom up. You feed it to me, nice and slow.', 'nod');
  { const plug = DEC.plug; uncarry(plug); plug.visible = false; letGo(W, 1); clearInterval(DEC.cordTick); if (DEC.cord) { DEC.cord.parent.remove(DEC.cord); DEC.cord = null; }
    const steps = 14;
    { let w0 = Math.PI + 1.2; const cur = TREE.g.rotation.z; w0 = cur + Math.atan2(Math.sin(w0 - cur), Math.cos(w0 - cur)); await trTurn(W, 1, .5, w0, .3); }
    for (let i = 1; i <= steps; i++) {
      const t1 = i / steps, p1 = dSpiralFlat(t1);
      // turn the tree a little (Wendell's right hand on the trunk), so where the string goes next comes round to him
      let want = Math.PI - (t1 * Math.PI * 2 * 2.6 - 1.2); const cur = TREE.g.rotation.z; want = cur + Math.atan2(Math.sin(want - cur), Math.cos(want - cur));
      await trTurn(W, 1, Math.min(1.3, .45 + t1 * .9), want, .3);
      const pt = dSpiralFlat(t1); dLook(W, pt); dLook(G, pt);
      await touchOn(W, -1, pt, { ms: trMs(450), grip: .7, lean: .35 });
      await tween(trMs(700), e => decString((i - 1 + e) / steps)); touchOff(W, -1);
      if (i === 4) await dL([['Gus', 'Round and round and round!', 'excited'], ['Wendell', 'Not too tight. Lights like a little room to breathe.', 'happy']]);
      if (i === 9) await dS('Gus', 'The coil is getting so small!', 'surprised');
    }
    letGoAll(W); decString(1);
  }
  // the last of the coil (just the plug, now) to the outlet; plug in: the bubble tubes light up, but the bubbling takes a while
  uncarry(DEC.coil); letGoAll(G); DEC.coil.visible = false;
  { const plug = DEC.plug, end = dSpiralFlat(0); plug.visible = true; plug.position.copy(end); await dWalk(W, [[4.12, 3.52]]); await dFace(W, DEC_OUTLET[0], DEC_OUTLET[1]);
    holdOn(W, 1, plug, [0, 0, -.005], { lean: .55 }); await handsReady(plug); dCam('outlet'); dLook(W, V(...DEC_OUTLET));
    const tick = setInterval(() => { DEC.cord = decCord(DEC.cord, dSpiralFlat(0), dAt(plug), true); }, 120);
    await tweenTo(plug, trP(dWallPlug().add(V(-.06, 0, 0)), trQ(0, Math.PI / 2, 0, 'XYZ')), trMs(700)); await tweenTo(plug, trP(dWallPlug(), trQ(0, Math.PI / 2, 0, 'XYZ')), trMs(250), null, true); letGo(W, 1); SFX.click && SFX.click();
    clearInterval(tick); DEC.cord = decCord(DEC.cord, dSpiralFlat(0), dWallPlug(), true); DEC.lightsOn = true; for (const b of DEC.bulbs) b.userData.warm = 25 + Math.random() * 25; }
  dCam('tree');
  await Promise.all([dWalk(W, [atS(-2.2, .95)]).then(() => faceS(W)), dWalk(G, [atS(-1.5, .95)]).then(() => faceS(G))]);
  await dL([['Gus', 'Ooh! But they are not bubbling.', 'thinking'], ['Wendell', 'Give them a few minutes to warm up. Bubble lights are never in a hurry. Meanwhile, the calendar.', 'happy']]);
  // ---------------------------------------------------------------- 3. THE CALENDAR: LIGHT IN THE DARK DAYS
  dCam('calendar');
  await Promise.all([(async () => { await goTo(W, 'lBedDoor'); await goTo(W, 'bBedDoor'); await goTo(W, 'bNorth'); await dWalk(W, [[8.05, 3.78]]); await dFace(W, 8.44, 3.52); })(),
    (async () => { await sleep(900); await goTo(G, 'lBedDoor'); await goTo(G, 'bBedDoor'); await goTo(G, 'bNorth'); await dWalk(G, [[7.62, 3.55]]); await dFace(G, 8.44, 3.45); })()]);
  const calDay = dd => { const first = new Date(2026, 11, 1).getDay(), idx = first + dd - 1, gx = 18, cw = 476 / 7, ph = Math.round(768 * .48), gy = ph + 118 + 26, rh = (768 - (ph + 118) - 50) / 5;
    const u = gx + (idx % 7) * cw + cw / 2, v = gy + Math.floor(idx / 7) * rh + rh / 2; return V(8.415, 3.52 + .16 - u / 512 * .32, 1.5 + .24 - v / 768 * .48); };
  const point = async (dd, ms = 1500) => { const pt = calDay(dd); dLook(W, pt); await touchOn(W, 1, pt.clone().add(V(-.03, 0, 0)), { ms: trMs(500), grip: .25, lean: .1 }); await sleep(trMs(ms)); touchOff(W, 1); };
  dLook(W, calDay(15)); dLook(G, calDay(15));
  await dS('Wendell', 'Winter is a time when lots of people celebrate light, because the days get so short and dark. Like here in Ottawa.', 'thinking');
  dCam('calClose'); await point(21, 300); await dS('Wendell', 'This Monday, the twenty-first, was the winter solstice: the shortest day of the whole year. After that, the days start getting longer again.', 'nod');
  dCam('calendar'); await dS('Gus', 'I do like lights.', 'happy');
  dCam('calClose'); for (const dd of [4, 8, 12]) { await point(dd, 200); }
  await dS('Wendell', 'Jewish families celebrate Hanukkah. This year it was from the fourth to the twelfth. They light a special candle holder called a menorah, one more candle each night for eight nights.', 'happy');
  await dS('Wendell', 'They play a game with a spinning top called a dreidel, and eat yummy foods like latkes.', 'happy');
  dCam('calendar'); await dS('Gus', 'Eight nights of candles? That is a LOT of candles.', 'surprised');
  dCam('calClose'); await point(26, 300); await dS('Wendell', 'And on the twenty-sixth, Kwanzaa starts. Many African-Canadian and African-American families celebrate it for seven days. They light candles too, and talk about big ideas like family, working together, and being creative.', 'nod');
  dCam('calendar'); await dS('Gus', 'What about other people around the world?', 'thinking');
  await dS('Wendell', 'Many Hindu families celebrate Diwali, the Festival of Lights. It is in the fall. This year it was back in November, on the eighth. They light little lamps called diyas, make pretty patterns, and share sweets.', 'happy');
  dChat(); await dS('Gus', 'So everyone likes lights and sweets. I get it now.', 'proud');
  await dS('Wendell', 'Pretty much! And some people who do not follow a religion still love Christmas traditions: decorating, baking cookies, watching movies together, and being kind to neighbours.', 'happy'); dChat(false);
  await dS('Gus', 'Wait. What about the tree? And Santa? Were they in the Jesus story?', 'thinking');
  await dS('Wendell', 'Good detective work! No. Those came later. Back to the tree, and we will hang a timeline on it.', 'proud');
  // ---------------------------------------------------------------- 4. THE TIMELINE, IN ORNAMENTS
  dCam('tree');
  await Promise.all([(async () => { await goTo(W, 'bNorth'); await goTo(W, 'bBedDoor'); await goTo(W, 'lBedDoor'); })(), (async () => { await sleep(700); await goTo(G, 'bNorth'); await goTo(G, 'bBedDoor'); await goTo(G, 'lBedDoor'); })()]);
  await Promise.all([dWalk(W, [atS(-2.2, .95)]).then(() => faceS(W)), dWalk(G, [atS(-1.5, .95)]).then(() => faceS(G))]);
  dLook(W, dSpiralFlat(.3)); dLook(G, dSpiralFlat(.3));
  // one bulb starts first, on the side facing them; after Gus spots it, a close-up of its bubbles rising
  const firstB = dFirstBubbler(); for (const b of DEC.bulbs) b.userData.warm = b === firstB ? -1 : DEC.bubbleT + 6 + Math.random() * 25;
  await dS('Gus', 'Look! Look! That one is bubbling!', 'excited');
  dBulbClose(firstB); await sleep(trMs(2600));
  await dS('Wendell', 'There it goes. And the others will follow, one by one.', 'happy');
  dCam('hang');
  await dS('Wendell', 'Timeline. Number one, the oldest: the sun.', 'nod');
  await dHang(W, 'sun', 0, -2.3, used, [['Wendell', 'Long ago, before Christmas existed, people in Europe celebrated the winter solstice. After the shortest day, the days grew longer again, so they had fires and feasts.', 'happy'], ['Gus', 'Hooray for longer days!', 'excited']]);
  await dS('Wendell', 'My book says the Romans had a festival called the Saturnalia, from the seventeenth to the twenty-third of December. Feasting and games.', 'thinking');
  await dHang(G, 'star', 1, -1.6, used, [['Wendell', 'Number two, the star. Hundreds of years later, Christians started celebrating the birth of Jesus on December the twenty-fifth.', 'nod'],
    ['Wendell', 'Nobody knows the exact day he was born. One idea is that the date was chosen because people were already celebrating the light coming back. My book says nobody has found direct proof of that, though.', 'thinking'],
    ['Gus', 'Oh! So maybe they put the new celebration on top of the old celebration?', 'surprised'], ['Wendell', 'Maybe. Detectives keep an open mind.', 'happy']]);
  await dHang(W, 'fir', 2, -2.0, used, [['Wendell', 'Number three, the little evergreen. In Germany, people started bringing evergreen trees inside and decorating them, because evergreens stay green all winter.', 'happy'],
    ['Wendell', 'My book says the first time anyone wrote about it was in Strasbourg, in 1605. They hung paper roses, apples, wafers and sweets on fir trees in their parlours.', 'proud'], ['Gus', 'Apples on a tree! That is so silly. I love it!', 'excited']]);
  await dHang(W, 'nick', 3, -2.25, used, [['Gus', 'And number four is Santa!', 'excited'],
    ['Wendell', 'Saint Nicholas. A real person, a bishop who lived a very long time ago, in a town called Myra, in what is now Turkey. He was known for secretly giving gifts to people who needed help.', 'nod'],
    ['Wendell', 'Over hundreds of years, stories about him turned into Santa Claus.', 'happy']]);
  dChat(); await dL([['Gus', 'So Santa is like... a story about being generous?', 'thinking'], ['Wendell', 'Yes. And that might be my favourite part of all the winter holidays.', 'happy']]); dChat(false);
  // the rest of the ornaments, with their stories
  await dHang(W, 'bird', 2, -2.6, used, [['Wendell', "Grandmother's glass bird. She clipped it on her tree every year in England. Gently does it.", 'happy']]);
  await dHang(G, 'cone', 0, -1.4, used, [['Gus', 'And MY pinecone. With googly eyes. He is called Mister Prickles.', 'proud'], ['Wendell', 'Mister Prickles is a very fine ornament.', 'happy']]);
  await dHang(W, 'expo', 1, -2.7, used, [['Wendell', 'The Expo 67 one. A little silver Biosphère. Dad bought it in Montréal.', 'proud']]);
  await dHang(G, 'snow', 1, -1.25, used, [['Gus', 'My salt-dough snowman. His scarf is a bit wonky.', 'silly'], ['Wendell', 'He has character.', 'happy']]);
  await dHang(W, 'leaf', 3, -1.9, used, [['Wendell', 'And a maple leaf, of course.', 'proud']]);
  // the spacing debate: Gus hangs three glass balls all on one branch, side by side
  { const ri = 0, k = dBranchFor(ri, -1.75, used), a = trHoleA(ri, k) + TREE.g.rotation.z;
    for (const [j, key] of ['b1', 'b2', 'b3'].entries()) {
      const m = DEC.orn[key]; await dWalk(G, [[DEC_PEN.ornStand[0] - .28, DEC_PEN.ornStand[1]]]); await dFace(G, DEC_PEN.orn[0], 5); dLook(G, m);
      holdOn(G, 1, m, [0, 0, -.004], { lean: .35 }); await handsReady(m); dIn(m); await tweenTo(m, trP(dAt(m).add(V(0, -.05, .06)), m.quaternion), trMs(400)); await dCarryTo(m, G, .36, .72, { left: .15 }, 500);
      const r = TR_ROWS[ri].len, tip = treeToFlat(holeLocal(ri, k, r * (.45 + j * .17))).p; await dWalk(G, [atS(a, r + .38)]); await dFace(G, tip.x, tip.y); dLook(G, tip);
      uncarry(m); await tweenTo(m, trP(tip.clone().add(V(0, 0, .04)), new THREE.Quaternion()), trMs(500)); await tweenTo(m, trP(tip.clone().add(V(0, 0, .012)), new THREE.Quaternion()), trMs(300), null, true); letGo(G, 1); TREE.g.attach(m);
      if (j === 0) await dS('Gus', 'One...', 'happy'); if (j === 1) await dS('Gus', 'Two...', 'happy');
    }
    dLook(W, DEC.orn.b2);
    await dL([['Wendell', 'Gus, three on one branch? They ought to be evenly distributed.', 'thinking'], ['Gus', 'But they are friends! Friends like to hang out together.', 'excited']]);
    // Wendell moves one, then thinks better of it and puts it back
    const m = DEC.orn.b3, home = dAt(m); await dWalk(W, [atS(a - .3, TR_ROWS[0].len + .4)]); await dFace(W, home.x, home.y); dLook(W, m);
    holdOn(W, 1, m, [0, 0, -.004], { lean: .4 }); await handsReady(m); dIn(m); await tweenTo(m, trP(home.clone().add(V(0, 0, .05)), new THREE.Quaternion()), trMs(400));
    dLook(W, G); await dS('Wendell', 'Hmm. Well. I suppose they do look happy together.', 'happy');
    await tweenTo(m, trP(home, new THREE.Quaternion()), trMs(400), null, true); letGo(W, 1); TREE.g.attach(m);
    await dS('Gus', 'Friends forever.', 'proud');
  }
  await dHang(W, 'b4', 2, -1.5, used); await dHang(G, 'b5', 0, -2.1, used); await dHang(W, 'b6', 3, -2.6, used);
  }
  if (!at || at === 'kind') {
  // ---------------------------------------------------------------- 5. THE KINDNESS BOX
  dCam('peninsula');
  await Promise.all([dWalk(W, [[DEC_PEN.lightStand[0] + .5, DEC_PEN.lightStand[1] - .05]]).then(() => dFace(W, DEC_PEN.lights[0], 5)), dWalk(G, [[DEC_PEN.lightStand[0] - .15, DEC_PEN.lightStand[1]]]).then(() => dFace(G, DEC_PEN.lights[0], 5))]);
  dChat(); await dL([['Gus', 'Wendell, how do we be generous? I am just a little guy. I do not have a sleigh.', 'thinking'], ['Wendell', 'You do not need a sleigh. Let us think small. What do we have right here?', 'happy']]); dChat(false);
  dLook(G, CUP_IN()); dCam('counter');
  await dS('Gus', 'We have... the shopping for tomorrow, in the cupboard. Soup. Beans. Corn. Rice. And that extra box of crackers we did not open.', 'thinking');
  dLook(W, G);
  await dL([['Wendell', 'Exactly. Right here in Ottawa, there are food cupboards: places where families can go if they need a little extra food. One of them is the Ottawa Food Bank, and there are lots of neighbourhood food cupboards too.', 'nod'],
    ['Gus', 'Food cupboards? Like a cupboard full of food for everyone?', 'surprised'],
    ['Wendell', 'Kind of! They are run by neighbours helping neighbours. And they always need donations, especially in winter, because it is cold, food costs a lot, and more people need help.', 'nod'],
    ['Gus', 'Oh. I did not know that.', 'sad'], ['Wendell', 'A lot of people do not. That is why talking about it helps.', 'happy']]);
  dCam('penClose'); dLook(G, DEC.lightBox); dLook(W, DEC.lightBox);
  await dL([['Gus', 'Can we give them our extra crackers? In... in this empty light box!', 'excited'], ['Wendell', 'We can. What if we make it a Kindness Box?', 'happy'], ['Gus', 'A KINDNESS BOX! I love boxes!', 'excited']]);
  // the crayons and a card, out of the kitchen cupboard
  await decFetch(G, [DEC.tin, DEC.sign], pickR(['The crayons are in the cupboard! I will get them.', 'Crayons! And a card for the sign. Back in a jiffy!']));
  // the crayons: Gus opens the tin, and colours stars and hearts on the box while Wendell writes the sign out with him
  { const tin = DEC.tin; await dWalk(G, [[dAt(tin).x, 3.98]]); await dFace(G, dAt(tin).x, 5); dLook(G, tin);
    const cr = DEC.crayons[0]; await dPickFromBox(G, 1, cr, [.25, .86, { left: .12, q: trQ(Math.PI / 2, 0, 0, 'XYZ') }, 500], [0, 0, 0]);
    await dWalk(G, [[DEC_PEN.lightStand[0] - .1, DEC_PEN.lightStand[1]]]); await dFace(G, DEC_PEN.lights[0], 5); dLook(G, DEC.lightBox); uncarry(cr);
    const face = dAt(DEC.lightBox).add(V(0, -.105, .05));
    await dWalk(W, [[2.88, 3.86]]); await dFace(W, 2.4, 4.3); dLook(W, DEC.lightBox); dBoxClose(DEC.lightBox, .105, [2.64, 3.78, 1.12]); for (let j = 0; j < 6; j++) { await tweenTo(cr, trP(face.clone().add(V(-.06 + j * .024, -.005, (j % 2) * .02)), trQ(Math.PI / 2, 0, 0, 'XYZ')), trMs(350)); noise && noise(.15, .06, 0, 3000, 'bandpass'); }
    decBoxDoodles(); await dS('Gus', 'Stars, hearts, snowflakes...', 'happy'); dCam('penClose');
    // the sign
    dLook(W, DEC.sign); dLook(G, DEC.sign); { const sa = dAt(DEC.sign); await dWalk(G, [[sa.x, 3.92]]); await dFace(G, sa.x, 5); }
    await dS('Wendell', 'We can put a sign on it that says: If you can, please share. If you need, please take.', 'nod');
    dBoxClose(DEC.sign, 0, [dAt(DEC.sign).x + .2, 4.05, 1.3]); const sp = dAt(DEC.sign).add(V(0, 0, .005)); for (let j = 0; j <= 10; j++) { await tweenTo(cr, trP(sp.clone().add(V(-.06 + (j % 5) * .03, -.03 + Math.floor(j / 5) * .04, .004)), trQ(Math.PI / 2, 0, 0, 'XYZ')), trMs(300)); decSignDraw(j / 10); }
    dCam('penClose'); holdOn(G, 1, cr, [0, 0, 0], { lean: .3 }); await tweenTo(cr, trP(dAt(DEC.tin).add(V(-.049, 0, .024)), trQ(Math.PI / 2, 0, Math.PI / 2, 'XYZ')), trMs(500), null, true); letGo(G, 1); DEC.tin.attach(cr);
    // and onto the front of the box
    holdOn(G, 1, DEC.sign, [-.09, 0, 0], { lean: .3 }); holdOn(G, -1, DEC.sign, [.09, 0, 0], { lean: .3 }); await handsReady(DEC.sign); dIn(DEC.sign);
    DEC.sign.scale.setScalar(.6); await tweenTo(DEC.sign, trP(dAt(DEC.lightBox).add(V(0, -.104, .045)), trQ(0, 0, 0)), trMs(800), null, true); letGoAll(G); DEC.lightBox.attach(DEC.sign); SFX.click && SFX.click(); }
  // the food: from the kitchen counter into the box, one each, a line for each
  { const lines = [['Gus', 'This one is for someone who is hungry.', 'happy'], ['Wendell', 'And this one is for someone who needs a warm meal.', 'happy'], ['Gus', 'Beans! Beans are good for you.', 'silly'], ['Wendell', 'Rice keeps for a long time. Food cupboards love things like that.', 'nod'],
      ['Gus', 'Peanut butter is my favourite. So it is the best thing to give!', 'proud'], ['Wendell', 'Things in tins and jars that do not need the fridge.', 'nod'], ['Gus', 'And the crackers. Goodbye, crackers. Be delicious.', 'silly']];
    const order = [0, 1, 2, 5, 4, 3, 6]; dCam('peninsula');
    const fetch = async (j, fi) => {
      const p = j % 2 ? W : G, f = DEC.food[fi], side = 1;
      // out of the kitchen cupboard (the door stands open while they take the things out), one at a time
      if (f.userData.inCupboard) { dIn(f); f.position.copy(CUP_IN()).add(V((j % 3 - 1) * .06, 0, 0)); f.visible = true; f.userData.inCupboard = false; }
      const fa = dAt(f);
      await goTo(p, 'kMid'); await dWalk(p, [[fa.x + (p === WEN ? .32 : -.28), 5.5]]); await dFace(p, fa.x, fa.y); dLook(p, f);
      holdOn(p, side, f, [0, 0, .05], { lean: .45 }); await handsReady(f); dIn(f); await tweenTo(f, trP(fa.clone().add(V(0, -.12, .1)), f.quaternion), trMs(500)); await dCarryTo(f, p, p === WEN ? .3 : .36, p === WEN ? .95 : .7, { left: .12 }, 500);
      await goTo(p, 'kMid'); await dWalk(p, [[2.36 + (j % 2 ? .25 : -.25), 4.0]]); await dFace(p, DEC_PEN.lights[0], 5); dLook(p, DEC.lightBox); uncarry(f);
      const inBox = dAt(DEC.lightBox).add(V(-.07 + (j % 3) * .07, -.04 + Math.floor(j / 3) * .045, .012));
      await tweenTo(f, trP(inBox.clone().add(V(0, 0, .16)), new THREE.Quaternion()), trMs(500)); await tweenTo(f, trP(inBox, new THREE.Quaternion()), trMs(400), null, true); letGo(p, side); DEC.lightBox.attach(f);
    };
    await dS('Gus', 'I will open the cupboard!', 'happy'); await toCupboard(G); await cupboardDoor(G, true);
    for (let j = 0; j < order.length; j += 2) { await Promise.all([fetch(j, order[j]), j + 1 < order.length ? sleep(2600).then(() => fetch(j + 1, order[j + 1])) : null]); await dS(...lines[j]); if (lines[j + 1] && j + 1 < order.length) await dS(...lines[j + 1]); }
  }
  { await toCupboard(W); await cupboardDoor(W, false); dCam('peninsula'); await dWalk(W, [[DEC_PEN.lightStand[0] + .5, DEC_PEN.lightStand[1] - .05]]); await dFace(W, DEC_PEN.lights[0], 5); }     // (the cupboard closed again)
  await dL([['Gus', 'Should we put in a toy, too? For a kid who might feel sad?', 'thinking'], ['Wendell', 'That is very kind, Gus. Lots of food cupboards collect toys and warm socks and mittens in winter. But the most important thing is food.', 'happy']]);
  // Gus to the audience
  await dToCam(G);
  await dS('Gus', 'Hey! Do you have a food cupboard or a food bank near you? Here in Ottawa we have the Ottawa Food Bank, and lots of neighbourhood food cupboards. Maybe you and your grown-up can check what they need. Even one can helps!', 'excited');
  await dToCam(W); await dS('Wendell', 'And if your family needs help right now, that is okay too. That is what food cupboards are for. Everyone needs help sometimes.', 'happy');
  dChat(); await dL([['Gus', 'Everyone?', 'thinking'], ['Wendell', 'Everyone. Even Santa needs help from his reindeer.', 'silly'], ['Gus', 'That is true!', 'excited'], ['Gus', 'Can we take our Kindness Box to the door now, so we do not forget it?', 'thinking'], ['Wendell', 'Good idea, Detective Gus.', 'happy']]); dChat(false);
  // the box to the door: Gus carries it (it's heavy now: two hands), Wendell walks with him
  dCam('door');
  { const box = DEC.lightBox, c = dAt(box); await dWalk(G, [DEC_PEN.lightStand]); await dFace(G, c.x, 5); dLook(G, box);
    holdOn(G, 1, box, [-.12, 0, .06], { lean: .35 }); holdOn(G, -1, box, [.12, 0, .06], { lean: .35 }); await handsReady(box); dIn(box);
    await tweenTo(box, trP(c.clone().add(V(0, -.08, .06)), trQ(0, 0, G.heading)), trMs(500)); await dCarryTo(box, G, .37, .55, {}, 600);
    await Promise.all([(async () => { await goTo(G, 'hub'); await goTo(G, 'sofaPath'); await dWalk(G, [[1.12, 2.4]]); await dFace(G, DEC_DOORBOX[0], DEC_DOORBOX[1]); })(), (async () => { await sleep(800); await goTo(W, 'hub'); await goTo(W, 'sofaPath'); await dWalk(W, [[0.92, 3.22]]); })()]);
    uncarry(box); await tweenTo(box, trP([DEC_DOORBOX[0], DEC_DOORBOX[1], .1], trQ(0, 0, Math.PI / 2)), trMs(800)); await tweenTo(box, trP(DEC_DOORBOX, trQ(0, 0, Math.PI / 2)), trMs(400), null, true); letGoAll(G); SFX.click && SFX.click(); }
  // they step out from behind the sofa into the open floor, face each other, and talk (the box by the door behind them)
  await Promise.all([dWalk(G, [[1.2, 2.8], [1.62, 3.12]]), dWalk(W, [[1.03, 3.12]])]);
  dCam('charter'); await Promise.all([dFace(G, 1.75, 4.3), dFace(W, 2.15, 4.05)]); dChat();   // (bodies open to us, the way puppeteers play it; heads turned to each other)
  // ---------------------------------------------------------------- 6. AT THE DOOR: THE CHARTER (the first part)
  await dL([['Gus', 'Wendell... I was thinking. We are pretty lucky, are we not?', 'thinking'], ['Wendell', 'How do you mean?', 'thinking'],
    ['Gus', 'We can celebrate Christmas, and our neighbours can celebrate Hanukkah, and other neighbours can celebrate Kwanzaa, and nobody says we cannot. We all get to be different, together.', 'happy'],
    ['Wendell', 'Yes. We are lucky. And in Canada, it is not just luck. It is written down.', 'proud'], ['Gus', 'Written down? Like in a book?', 'surprised'],
    ['Wendell', 'Like in a very important set of rules for our country. It is called the Canadian Charter of Rights and Freedoms.', 'nod'],
    ['Gus', 'The Charter of Rights and Freedoms... that is a big name.', 'surprised'],
    ['Wendell', 'A big name for a big idea. The Charter is part of Canada\'s Constitution, the most important set of rules for how our country works. And it says everyone in Canada has freedom of conscience and religion.', 'nod'],
    ['Gus', 'What does that mean?', 'thinking'],
    ['Wendell', 'It means you are free to believe what you believe. You can celebrate Christmas, or Hanukkah, or Kwanzaa, or Diwali, or Ramadan, or nothing at all. No one can force you to believe something else, or punish you for what you believe.', 'happy'],
    ['Gus', 'That sounds fair.', 'nod'],
    ['Wendell', 'It also says you are free to think what you think, to say what you think, and to gather peacefully with your friends and family. Those freedoms belong to everyone who lives here.', 'proud'],
    ['Gus', 'Now can we do the tinsel?', 'excited'], ['Wendell', 'Now we can do the tinsel.', 'happy']]); dChat(false);
  }
  if (!at || at === 'kind' || at === 'tinsel') {
  // ---------------------------------------------------------------- 7. TINSEL, AND REASONABLE LIMITS
  dCam('closet');
  { const T = REF.trunk; await dToCloset(G, [T.x, T.y - .58]); await trunkOpen(G);
    await dTrunkLift(G, DEC.tinselB, [[1, [0, 0, 0]]], trQ(0, Math.PI / 2, .4, 'XYZ'), { fwd: .34, z: .66, opt: { left: .14 } });
    await trunkOpen(G, false); }
  await dFromCloset(G); dCam('tree');
  await Promise.all([dWalk(G, [TRK.gus()]).then(() => faceS(G)), dWalk(W, [atS(-2.6, .95)]).then(() => faceS(W))]);
  { const t = DEC.tinselB; const R = [[0, -1.5], [1, -1.9], [1, -1.4], [2, -1.7], [0, -2.0], [2, -2.2], [3, -1.8], [1, -2.4]];
    for (const [j, [ri, want]] of R.entries()) {
      const k = (j * 3 + ri) % TR_ROWS[ri].n, tip = dTip(ri, k, .6 + (j % 3) * .1); dLook(G, tip);
      uncarry(t); await tweenTo(t, trP(tip.clone().add(V(-Math.cos(TREE.g.rotation.z) * 0, 0, .05)).lerp(dAt(G.root).add(V(0, 0, .8)), .45), trQ(0, Math.PI / 2, 0, 'XYZ')), trMs(450));
      await dCarryTo(t, G, .34, .66, { left: .14 }, 350);
      const s = tinselStrand(.1 + (j % 3) * .02); s.position.copy(tip); TREE.g0.add(s); TREE.g.attach(s); DEC.tinsel.push(s); noise && noise(.25, .05, 0, 6000, 'highpass');
      if (j === 1) await dS('Gus', 'Wheee! Toss, toss, toss!', 'excited');
    }
    await dS('Wendell', 'Gus! Careful with those arms. You are free to swing them, but...', 'worried');
    await dWalk(W, [atS(-1.95, .85)]); await dFace(W, G.pos().x, G.pos().y); dChat();
    await dL([['Wendell', 'What if my nose is right here?', 'silly'], ['Gus', 'Oh! Then I would bonk your nose. Sorry, Wendell.', 'sorry'],
      ['Wendell', 'That is okay. See? Your freedom to swing your arms is real, but it stops where my nose starts. Because I have freedom too: freedom to be safe, and not get bonked.', 'happy'],
      ['Gus', 'So freedom is not just about me. It is about everybody.', 'thinking'],
      ['Wendell', 'Exactly. The Charter says freedoms can have reasonable limits. Like a red light. You are free to go for a drive, but you still stop at the red light, because if everyone went whenever they wanted, someone would get hurt.', 'nod'],
      ['Gus', 'Or like... I can play my drum, but not at three in the morning when everyone is sleeping?', 'thinking'], ['Wendell', 'Perfect example.', 'proud']]); dChat(false);
    await dS('Wendell', 'Now, a careful toss. One strand at a time.', 'prim');
    await dS('Gus', 'A toss, but a careful one.', 'nod'); }
  // ---------------------------------------------------------------- 8. THE POPCORN GARLAND, AND WHO DECIDES
  dCam('penClose');
  await Promise.all([dWalk(G, [[1.78, 3.92]]).then(() => dFace(G, 1.86, 5)), dWalk(W, [[2.26, 3.9]]).then(() => dFace(W, 2.0, 5))]);
  // the popcorn, the cranberries and the needle and thread, out of the cupboard
  await decFetch(W, [DEC.bowl, DEC.cran, DEC.needle], 'The popcorn and cranberries are in the cupboard. One moment.');
  await Promise.all([dWalk(G, [[1.78, 3.92]]).then(() => dFace(G, 1.86, 5)), dWalk(W, [[2.26, 3.9]]).then(() => dFace(W, 2.0, 5))]);
  // the tinsel bundle, what's left of it, goes down on the counter
  { const t = DEC.tinselB; uncarry(t); await tweenTo(t, trP([1.6, 4.32, .802], trQ(0, Math.PI / 2, .4, 'XYZ')), trMs(600), null, true); letGo(G, 1); }
  dCam('garland');
  // the garland grows along the counter top, from Wendell's end toward Gus; Wendell threads with the needle held low over
  // the end of it, pointing along the string, so we can see each piece go on
  const gEnd = k => V(2.3 - k * .019, 4.255, .845);
  { const needle = DEC.needle; dLook(W, needle); holdOn(W, 1, needle, [0, 0, .045], { lean: .2 }); await handsReady(needle); dIn(needle);
    await tweenTo(needle, trP(dAt(needle).add(V(0, 0, .08)), needle.quaternion), trMs(350)); await tweenTo(needle, trP(gEnd(0), trQ(0, -Math.PI / 2, 0, 'XYZ')), trMs(600));
    await dS('Wendell', 'Two popcorn, one cranberry. Two popcorn, one cranberry. That is the pattern.', 'nod');
    const gp = makeGarlandSegment(30); gp.position.set(2.3, 4.255, .809); gp.quaternion.copy(trQ(0, 0, Math.PI)); TREE.g0.add(gp); DEC.garlandPiece = gp;
    const talk = [['Wendell', 'Let us say a limit is made. In Canada, a limit is not fair just because someone in charge says so. They have to show their work.', 'nod'], ['Gus', 'Show their work? Like in math class?', 'surprised'],
      ['Wendell', 'Just like in math class! They have to answer some big questions, where everyone, and the courts, can check them. One: is there a really important reason? Like keeping people safe, not just "because I said so."', 'nod'],
      ['Wendell', 'Two: does the limit actually help with that reason, and is it as small as it can be? You do not close the whole playground just because one swing is broken. You fix the swing.', 'happy'],
      ['Gus', 'Do not use a giant hammer when you need a tiny screwdriver.', 'proud'],
      ['Wendell', 'Exactly! And three: is the good it does bigger than the harm it causes? If the answer to any of those is no, the limit is not justified.', 'nod'],
      ['Gus', 'What does "justified" mean? Like "justice"?', 'thinking'],
      ['Wendell', 'Yes! It is a grown-up word for "shown to be fair and right." You do not just say "trust me." You show your reasons and your proof, and other people get to check.', 'happy'],
      ['Gus', 'Like if I say I should get two handfuls of popcorn because I am hungry, I have to show I am really hungry, and that there is enough for everyone else?', 'silly'],
      ['Wendell', 'A perfect Gus example. If your reason is just "because I want two handfuls," it is not justified.', 'happy'],
      ['Gus', 'But who decides? If it is the same people who made the rule, that is like letting me decide if I get two handfuls.', 'thinking'],
      ['Wendell', 'Thinking like a detective again. In Canada, laws are made by Parliament, the people Canadians elect. And if someone thinks a limit is not fair, they can ask a court. Judges do not make the laws. Their job is to check the laws against the Charter.', 'nod'],
      ['Gus', 'So the judges are like... referees?', 'surprised'],
      ['Wendell', 'That is a great way to think about it. Referees listen to both sides and decide if the play was fair. The highest court is the Supreme Court of Canada.', 'happy']];
    let done = false; const talking = dL(talk).then(() => { done = true; }); let n = 0;
    while (!done && n < 30) {
      // Gus takes a piece (popcorn, popcorn, cranberry) and hands it to Wendell, who threads it; every fourth one, Gus eats instead
      const fromBowl = n % 3 !== 2, src = fromBowl ? DEC.bowl : DEC.cran; dLook(G, src);
      await touchOn(G, 1, dAt(src).add(V(0, 0, .06)), { ms: trMs(450), grip: .8, lean: .3 });
      if (fromBowl && n % 4 === 3) { const c = DEC.corn[DEC.corn.length - 1 - n]; if (c) c.visible = false; G.reach && (G.reach.target.copy(RW(G.headWorld ? root.worldToLocal(G.headWorld().clone()) : dAt(G.root).add(V(0, 0, 1))))); await sleep(trMs(450)); G.play && G.play('eat'); SFX.crunch && SFX.crunch(); touchOff(G, 1); n++; continue; }
      if (fromBowl) { const c = DEC.corn[DEC.corn.length - 1 - n]; if (c) c.visible = false; }
      const np = dAt(DEC.needle).add(V(0, 0, .02)); G.reach && G.reach.target.copy(RW(np)); await sleep(trMs(450)); touchOff(G, 1);
      const bi = Math.min(gp.children.length - 1, Math.floor(n * .9)), bead = gp.children[bi]; if (bead) bead.visible = true; dLook(W, needle);
      tweenTo(needle, trP(gEnd(bi + 1), trQ(0, -Math.PI / 2, 0, 'XYZ')), trMs(250));
      await sleep(trMs(300)); n++;
    }
    await talking; for (const b of gp.children) b.visible = true;
    await dS('Gus', 'Hmm. So freedom with limits is not less free. It is... freedom that looks after everyone.', 'thinking'); dChat(); await dS('Wendell', 'I could not have said it better myself.', 'happy'); dChat(false);
    await tweenTo(needle, trP([1.96, 4.24, .802], trQ(0, Math.PI / 2, .3, 'XYZ')), trMs(500), null, true); letGo(W, 1); }
  // draping it: Wendell has one end, Gus the other; three loops across the front of the tree
  dCam('tree');
  { const gp = DEC.garlandPiece; holdOn(W, 1, gp, [0, 0, 0], { lean: .3 }); holdOn(G, -1, gp, [.55, 0, 0], { lean: .3 }); await handsReady(gp); dIn(gp);
    await Promise.all([dWalk(W, [atS(-1.35, .78)]).then(() => faceS(W)), dWalk(G, [atS(-2.65, .74)]).then(() => faceS(G))]); letGoAll(W); letGoAll(G); gp.visible = false;   // (each keeps his own end: Wendell east, Gus west)
    const drape = [[.5, 1.03], [.72, .82], [.95, .6]];
    await dL([['Gus', 'What if the people in charge never hear from people like us?', 'thinking']]);
    for (const [j, [z0, ]] of drape.entries()) {
      const loop = new THREE.Group(); const pts = [], rot = TREE.g.rotation.z; for (let i = 0; i <= 20; i++) { const t = i / 20, a = -2.75 + t * 1.5 - rot, rr = [.22, .27, .31][j]; pts.push(V(Math.cos(a) * rr, Math.sin(a) * rr, z0 - Math.sin(t * Math.PI) * .06)); }
      const sp = new THREE.CatmullRomCurve3(pts), white = decMat('#FFF6DC', { r: .9 }), red = decMat('#A0141E', { r: .3 });
      for (let i = 0; i < 26; i++) { const p = sp.getPoint(i / 25), isRed = i % 3 === 2; const m = decMesh(isRed ? new THREE.SphereGeometry(.0065, 8, 6) : new THREE.DodecahedronGeometry(.0085, 0), isRed ? red : white, [p.x, p.y, p.z], [i, i, 0], loop); m.visible = false; }
      const w0 = treeToFlat({ p: pts[0], q: new THREE.Quaternion() }).p, w1 = treeToFlat({ p: pts[20], q: new THREE.Quaternion() }).p;
      // (in the tree's frame, so it turns with the tree; the tree is at its own spot, turned)
      TREE.g.add(loop);
      dLook(W, w1); dLook(G, w0);
      await Promise.all([touchOn(W, 1, w1, { ms: trMs(500), grip: .7, lean: .25 }), touchOn(G, -1, w0, { ms: trMs(500), grip: .7, lean: .25 })]);
      for (const [i, m] of loop.children.entries()) { m.visible = true; if (i % 4 === 0) await sleep(trMs(80)); }
      touchOff(W, 1); touchOff(G, -1); DEC.garland.push(loop);
      if (j === 0) await dL([['Wendell', 'Oh, we do get a say. Grown-ups can go to public meetings, write letters, sign petitions, and talk to their Member of Parliament, or their MPP here in Ontario.', 'nod'], ['Gus', 'What if they do not bother listening?', 'sad']]);
      if (j === 1) await dL([['Wendell', 'That can happen, and it feels frustrating. But sometimes it takes a lot of voices, saying the same fair thing, over and over. So you keep trying, peacefully. You bring a friend. You write again. You tell your story.', 'happy'],
        ['Gus', 'And kids? I cannot vote yet.', 'thinking'], ['Wendell', 'Kids can write a letter, with a grown-up\'s help, ask a question at school, or join a student council. Little voices matter too. You can vote when you are old enough.', 'happy']]);
      if (j === 2) await dL([['Gus', 'Can people hold up signs? And be loud?', 'excited'], ['Wendell', 'Yes! The Charter protects peaceful gathering. Holding a sign, singing, marching, or standing quietly with candles. A peaceful protest can be loud.', 'nod'],
        ['Gus', 'Really loud? Like... ROAR loud?', 'silly'], ['Wendell', 'Really loud, if you want! Loud does not mean angry or mean. Peaceful means no hurting people, no breaking things, and respecting everyone around you, even people who disagree with you.', 'happy'],
        ['Gus', 'I like being loud. I am good at being loud.', 'proud'], ['Wendell', 'I know you are, Gus.', 'happy']]);
    }
  }
  }
  // ---------------------------------------------------------------- 9. THE STAR ON TOP
  if (at !== 'wheel') {
  await dS('Wendell', 'And last of all, the star.', 'happy');
  await Promise.all([trStoolFetch(G), (async () => { await dWalk(W, [DEC_PEN.ornStand]); await dFace(W, DEC_PEN.orn[0], 5); const st = DEC.topper; dLook(W, st); await dPickFromBox(W, 1, st, [.36, .86, { left: .16 }, 600], [0, 0, .04]); await dWalk(W, [[3.25, 4.2]]); faceS(W); })()]);
  await dWalk(G, [TRK.help]); faceS(G);
  await wenUp(W); dCam('treeHigh');
  { const st = trStool(), spot = [stoolPt(.02)[0] - .02, stoolPt(0)[1] - .5]; await trWalk(G, [spot]); G.faceToward(stoolPt(.02)[0], stoolPt(0)[1]); holdOn(G, 1, st, [.19, -.1, .28], { lean: .5 }); holdOn(G, -1, st, [.19, .12, .28], { lean: .5 }); }
  await dL([['Wendell', 'Up I go. Steady?', 'happy'], ['Gus', 'Steady as a rock! Steady as a Kindness Box!', 'proud']]);
  { const top = dAt(TREE.g).add(V(0, 0, TR_TOP + .08)); dLook(W, top); dLook(G, top); uncarry(DEC.topper);
    await tweenTo(DEC.topper, trP(top.clone().add(V(0, 0, .12)), new THREE.Quaternion()), trMs(900)); await tweenTo(DEC.topper, trP(top, new THREE.Quaternion()), trMs(600), null, true); letGo(W, 1); TREE.g.attach(DEC.topper); SFX.click && SFX.click(); }
  dChat(); await dL([['Gus', 'Merry Christmas, Happy Hanukkah...', 'excited'], ['Wendell', '...Happy Kwanzaa, and Happy Winter to everyone!', 'happy']]); dChat(false);
  letGoAll(G); await wenDown(W); await trStoolBack(G);
  }
  // ---------------------------------------------------------------- 10. THE COLOUR WHEEL, AND LIGHTS OUT
  dCam('closet');
  { const T = REF.trunk; await dToCloset(G, [T.x, T.y - .6]); await trunkOpen(G); }
  { const wg = DEC.wheelG, T = REF.trunk;
    // it lies on its back in the trunk; up it comes, upright, out over the edge; down on the floor while the lid is shut; up again
    await dTrunkLift(G, wg, [[1, [-.07, 0, .12]], [-1, [.07, 0, .12]]], trQ(-Math.PI / 2, 0, Math.PI, 'XYZ'), { fwd: .44, z: .28, yaw: Math.PI, opt: { yaw: Math.PI } });
    await dFace(G, T.x + .5, T.y - .62); uncarry(wg); await tweenTo(wg, trP([T.x + .5, T.y - .62, .03], trQ(0, 0, G.heading + Math.PI)), trMs(600)); await tweenTo(wg, trP([T.x + .5, T.y - .62, 0], trQ(0, 0, G.heading + Math.PI)), trMs(300), null, true); letGoAll(G);
    await trunkOpen(G, false); await dWalk(G, [[T.x + .1, T.y - .7]]); await dFace(G, T.x + .5, T.y - .62); dLook(G, wg);
    holdOn(G, 1, wg, [-.07, 0, .12], { lean: .6 }); holdOn(G, -1, wg, [.07, 0, .12], { lean: .6 }); await handsReady(wg);
    await tweenTo(wg, trP(dAt(wg).add(V(0, 0, .08)), trQ(0, 0, G.heading + Math.PI)), trMs(500)); await dCarryTo(wg, G, .44, .28, { yaw: Math.PI }, 500);
    await dS('Gus', 'And the colour wheel! The very last thing!', 'excited');
    await dFromCloset(G); dCam('outlet'); await dWalk(G, [[DEC_WHEEL_AT[0] - .4, DEC_WHEEL_AT[1] - .34]]); await dFace(G, DEC_WHEEL_AT[0], DEC_WHEEL_AT[1]); uncarry(wg);
    const yaw = Math.atan2(TREE.spot[1] - DEC_WHEEL_AT[1], TREE.spot[0] - DEC_WHEEL_AT[0]) + Math.PI / 2;   // (its wheel and lamp, local -y, toward the tree)
    await tweenTo(wg, trP([DEC_WHEEL_AT[0], DEC_WHEEL_AT[1], .05], trQ(0, 0, yaw + Math.PI)), trMs(800)); await tweenTo(wg, trP([DEC_WHEEL_AT[0], DEC_WHEEL_AT[1], 0], trQ(0, 0, yaw + Math.PI)), trMs(300), null, true); letGoAll(G);
    // aim it: Gus turns it round to face the tree
    await touchOn(G, 1, dAt(wg).add(V(0, 0, .2)), { ms: trMs(400), grip: .7, lean: .45 }); await tween(trMs(900), e => wg.rotation.z = yaw + Math.PI * (1 - e)); touchOff(G, 1);
    await dS('Gus', 'Pointed right at the tree!', 'proud');
    // Wendell plugs it in, Gus flicks its switch
    const plug = DEC.wheelPlug; plug.visible = true; plug.position.copy(dAt(wg).add(V(0, 0, .01))); await dWalk(W, [[DEC_WHEEL_AT[0] - .3, DEC_WHEEL_AT[1] + .08]]); await dFace(W, DEC_WHEEL_AT[0], DEC_WHEEL_AT[1]);
    holdOn(W, 1, plug, [0, 0, -.005], { lean: .6 }); await handsReady(plug); await dCarryTo(plug, W, .25, .6, {}, 400); dCam('outlet');
    const tick = setInterval(() => { DEC.wcord = decCord(DEC.wcord, dAt(wg).add(V(0, 0, .02)), dAt(plug), true); }, 120);
    await dWalk(W, [[4.1, 3.52]]); await dFace(W, DEC_OUTLET[0], DEC_OUTLET[1]); uncarry(plug); const sock = dWallPlug().add(V(0, 0, .05));
    await tweenTo(plug, trP(sock.clone().add(V(-.06, 0, 0)), trQ(0, Math.PI / 2, 0, 'XYZ')), trMs(600)); await tweenTo(plug, trP(sock, trQ(0, Math.PI / 2, 0, 'XYZ')), trMs(250), null, true); letGo(W, 1); SFX.click && SFX.click();
    clearInterval(tick); DEC.wcord = decCord(DEC.wcord, dAt(wg).add(V(0, 0, .02)), sock, true);
    dCam('outlet'); await touchOn(G, 1, dAt(wg).add(V(.06, -.05, .02)), { ms: trMs(600), grip: .3, lean: .6 }); SFX.click && SFX.click(); DEC.wheelOn = true; touchOff(G, 1); }
  await dS('Gus', 'Ohhh. Now the lights. Wendell, the big lights!', 'excited');
  // Wendell to the light switch on the wall by the tree
  await dWalk(W, [[4.1, 3.5]]); await dFace(W, DEC_SWITCH[0], DEC_SWITCH[1]); dLook(W, V(...DEC_SWITCH));
  await touchOn(W, 1, V(...DEC_SWITCH).add(V(-.01, 0, 0)), { ms: trMs(600), grip: .3, lean: .05 }); SFX.lightSwitch(); DEC.dimT = 1; touchOff(W, 1);
  // the room goes dim and the colours roll round over the tree, coming from the wheel by the wall
  await sleep(trMs(600)); dCam('glow'); await sleep(trMs(6500));
  dCam('end');
  await Promise.all([(async () => { await goTo(W, 'sofa1'); W.faceToward(3, 1.6); await sleep(350); W.sit(1.62, 1.6, Math.PI / 2, .55); })(),
    (async () => { await sleep(700); await goTo(G, 'sofa2'); G.faceToward(3, 2.4); await sleep(350); G.sit(1.62, 2.4, Math.PI / 2, .55); })()]);
  const treeMid = dAt(TREE.g).add(V(0, 0, .9)); WEN.look = treeMid; GUS.look = treeMid; await sleep(trMs(2500));
  await dL([['Gus', 'Wendell... it is the most beautiful tree in the whole world.', 'happy'], ['Wendell', 'It is. Every single ornament.', 'happy']]);
  await dL([['Gus', 'What does your family do in winter? Do you light candles? Bake something? Tell stories? Or fill a Kindness Box? We would love to hear!', 'excited'],
    ['Wendell', 'Whatever you celebrate, or even if you do not celebrate anything, we are glad you are here with us.', 'happy']]);
  dChat(); await dL([['Wendell', 'Merry Christmas, Gus.', 'happy'], ['Gus', 'Merry Christmas, Wendell.', 'happy']]);
  WEN.look = treeMid; GUS.look = treeMid; await sleep(trMs(5000));
  // tidying up: the crayons back in their tin, everything back in the cupboard, the stool back at the peninsula
  for (const c of DEC.crayons) if (c.parent !== DEC.tin) DEC.tin.attach(c); DEC.crayons.forEach((cr, i) => { cr.position.set(-.049 + i * .014, 0, .024); cr.rotation.set(Math.PI / 2, 0, Math.PI / 2); });
  await dL([['Wendell', 'Now, the tidying. The popcorn things go back in the cupboard until next year.', 'prim'], ['Gus', 'And the crayons! Everything in its right place.', 'happy']]);
  await Promise.all([decPutAway(W, [DEC.bowl, DEC.cran, DEC.needle]), sleep(trMs(2500)).then(() => decPutAway(G, [DEC.tin]))]);
  await decStoolBack(W); decStool(false);
  if (!TREE.preview) { MEM.decor = { sy: trNow().sy, done: true, hung: Object.entries(DEC.orn).filter(([, m]) => m.userData.hung).map(([k, m]) => [k, ...m.userData.hung]) }; saveMem(); DEC.dressed = trNow().sy; }
  } finally { TREE.busy = false; for (const p of [WEN, GUS]) { p.look = null; } }
}
// the doodles on the Kindness Box: stars and hearts in crayon, drawn onto the box's front label
function decBoxDoodles() {
  const g = new THREE.Group(); const cols = ['#E8B83A', '#D8302C', '#2F5FE0', '#33B24A'];
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const sh = new THREE.Shape(), x = -.06 + i * .04, y = .03 + (i % 2) * .03;
    if (i % 2) { sh.moveTo(x, y); sh.bezierCurveTo(x - .012, y + .012, x - .012, y - .004, x, y - .012); sh.bezierCurveTo(x + .012, y - .004, x + .012, y + .012, x, y); }
    else { for (let a = 0; a < 10; a++) { const r = a % 2 ? .006 : .014, an = a * Math.PI / 5 - Math.PI / 2; a ? sh.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r) : sh.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: cols[(i + (sx > 0 ? 2 : 0)) % 4], roughness: .9, side: THREE.DoubleSide }));
    m.rotation.set(Math.PI / 2, sx * Math.PI / 2, 0, 'YXZ'); m.position.set(sx * .1225, 0, 0); g.add(m); }
  DEC.lightBox.add(g); DEC.doodles = g;
}
function cameraLocal() { return root.worldToLocal(camera.position.clone()); }
// ---- the decorating things live in the kitchen cupboard between Christmases: the popcorn bowl, the cranberries,
// the needle and thread, the crayon tin and the blank card for the Kindness Box sign. They are fetched from the
// cupboard when they are needed, and put back there when the decorating is done (carried in front, the door opened,
// each reached in and set on the shelf) ----
const DEC_HOMES = () => ({ bowl: [[1.86, 4.36, .8]], cran: [[2.04, 4.34, .8]], needle: [[1.96, 4.24, .802], trQ(0, Math.PI / 2, .3, 'XYZ')], tin: [[2.3, 4.57, .8]], sign: [[2.42, 4.73, .801], trQ(-Math.PI / 2, 0, 0, 'XYZ')] });
const decKey = o => Object.keys(DEC_HOMES()).find(k => DEC[k] === o);
const CUP_STAND = () => [KX.foilHome.x + .05, KX.foilHome.y - .45], CUP_IN = () => V(KX.foilHome.x + .05, KX.foilHome.y + .03, .45);
function decStoreNow(except = []) { for (const k of Object.keys(DEC_HOMES())) { if (except.includes(k)) continue; const o = DEC[k]; if (!o) continue; uncarry(o); dIn(o); o.position.copy(CUP_IN()); o.visible = false; o.userData.inCupboard = true; } }
function decOutNow() { const H = DEC_HOMES(); for (const k in H) { const o = DEC[k]; if (!o || !o.userData.inCupboard) continue; dIn(o); o.position.set(...H[k][0]); o.quaternion.copy(H[k][1] || new THREE.Quaternion()); o.visible = true; o.userData.inCupboard = false; } }
async function toCupboard(p) { if (p.posture !== 'stand') p.stand(); await goTo(p, 'kMid'); await dWalk(p, [CUP_STAND()]); await dFace(p, KX.foilHome.x, KX.foilHome.y); }
async function cupOpen(p, open) { const held = REC.hands.filter(h => h.p === p && h.side === 1); letGo(p, 1); await cupboardDoor(p, open); for (const h of held) holdOn(p, 1, h.o, h.local || [0, 0, .03], { lean: .3 }); }
// fetch things out of the cupboard and set them out on the peninsula where they're needed (two hands: up to three
// small things, the needle riding along in the popcorn bowl)
async function decFetch(p, objs, line) {
  objs = objs.filter(o => o && o.userData.inCupboard); if (!objs.length) return;
  if (line) await dS(p === WEN ? 'Wendell' : 'Gus', line, 'happy');
  dCam('counter'); await toCupboard(p); await cupOpen(p, true);
  const sides = [1, -1];
  for (let i = 0; i < objs.length; i++) {
    const o = objs[i], s = sides[Math.min(i, 1)]; o.position.copy(CUP_IN()); o.visible = true; dLook(p, o);
    if (i < 2) { holdOn(p, s, o, [0, 0, .03], { lean: .3 }); await handsReady(o); }
    await tweenTo(o, carryPose(p, .28, .95, { left: s * .08 + (i > 1 ? .02 : 0) }), trMs(500)); carry(o, p, .28, .95 + (i > 1 ? .04 : 0), { left: s * .08 + (i > 1 ? .02 : 0) });
    o.userData.inCupboard = false; SFX.click && SFX.click();
  }
  await cupOpen(p, false);
  dCam('peninsula'); const H = DEC_HOMES();
  for (let i = 0; i < objs.length; i++) {
    const o = objs[i], h = H[decKey(o)]; if (!h) continue;
    await dWalk(p, [[h[0][0], 3.98]]); await dFace(p, h[0][0], 5); uncarry(o);
    await tweenTo(o, trP(h[0], h[1] || new THREE.Quaternion()), trMs(550), null, true); if (i < 2) letGo(p, sides[Math.min(i, 1)]); SFX.click && SFX.click();
  }
  letGoAll(p);
}
// put them back: picked up off the peninsula, carried to the cupboard, set inside, the door closed
async function decPutAway(p, objs, line) {
  objs = objs.filter(o => o && !o.userData.inCupboard && o.visible !== false); if (!objs.length) return;
  if (line) await dS(p === WEN ? 'Wendell' : 'Gus', line, 'happy');
  dCam('peninsula'); const sides = [1, -1];
  for (let i = 0; i < objs.length; i++) {
    const o = objs[i], at = dAt(o), s = sides[Math.min(i, 1)]; await dWalk(p, [[at.x, 3.98]]); await dFace(p, at.x, 5); dLook(p, o); dIn(o);
    if (i < 2) { holdOn(p, s, o, [0, 0, .03], { lean: .3 }); await handsReady(o); }
    await tweenTo(o, carryPose(p, .28, .95, { left: s * .08 + (i > 1 ? .02 : 0) }), trMs(500)); carry(o, p, .28, .95 + (i > 1 ? .04 : 0), { left: s * .08 + (i > 1 ? .02 : 0) });
  }
  dCam('counter'); await toCupboard(p); await cupOpen(p, true);
  for (let i = 0; i < objs.length; i++) {
    const o = objs[i]; uncarry(o); dLook(p, CUP_IN()); await tweenTo(o, trP(CUP_IN(), o.quaternion.clone()), trMs(500));
    o.visible = false; o.userData.inCupboard = true; if (i < 2) letGo(p, sides[Math.min(i, 1)]); SFX.click && SFX.click(); await sleep(trMs(150));
  }
  letGoAll(p); await cupOpen(p, false);
}
// the east barstool, back from the window to its place at the peninsula (carried, not slid by magic)
async function decStoolBack(p) {
  const st = COLL.kitchen && COLL.kitchen.getObjectByName('Barstool_2'); if (!st || st.position.x === 0) return;
  const at = root.worldToLocal(st.getWorldPosition(V())); await dWalk(p, [[at.x + .05, at.y - .45]]); await dFace(p, at.x, at.y);
  p.play('reach'); await sleep(trMs(300)); noise(.9, .05, 0, 700, 'lowpass');
  const x0 = st.position.x, t0 = performance.now(), ms = trMs(1600), y0 = p.pos().y;
  const walk = dWalk(p, [[at.x - x0 + .05, y0]]);
  while (performance.now() - t0 < ms) { const k = Math.min(1, (performance.now() - t0) / ms); st.position.x = x0 * (1 - k); await sleep(30); }
  st.position.x = 0; await walk;
}
// ---- the dressed tree, from Christmas Eve until it is packed away ----
function decDone() { const t = trNow(), D = MEM.decor; return !!(D && D.done && D.sy === t.sy); }
// everything back where it was before decorating (for the preview, and when the tree is packed away)
function decUndress() { decStool(false);
  if (!DEC.built) return; DEC.lightsOn = false; DEC.wheelOn = false; DEC.dimT = 0; DEC.coilOn = undefined;
  for (const o of DEC_ORNS) { const m = DEC.orn[o.k]; DEC.ornBox.add(m); m.userData.hung = null; poseIn(m, ornBoxPose(o)); }
  DEC.ornBox.add(DEC.topper); DEC.topper.position.set(...DEC.ornBox.userData.starSlot); DEC.topper.quaternion.copy(trQ(0, Math.PI / 2, 0, 'XYZ'));
  DEC.lightBox.add(DEC.coil); DEC.coil.position.set(0, 0, .02); DEC.coil.quaternion.identity(); DEC.coil.scale.setScalar(1); DEC.coil.visible = true; for (const b of DEC.coilBulbs) b.userData.dead = false;
  for (const f of DEC.food) TREE.g0.add(f); TREE.g0.add(DEC.sign); DEC.sign.scale.setScalar(1); if (DEC.doodles) { DEC.doodles.parent.remove(DEC.doodles); DEC.doodles = null; }
  for (const c of DEC.crayons) if (c.parent !== DEC.tin) DEC.tin.attach(c);
  DEC.tin.children.length; DEC.crayons.forEach((cr, i) => { cr.position.set(-.049 + i * .014, 0, .024); cr.rotation.set(Math.PI / 2, 0, Math.PI / 2); });
  for (const s of DEC.tinsel) s.parent && s.parent.remove(s); DEC.tinsel = [];
  for (const l of DEC.garland) l.parent && l.parent.remove(l); DEC.garland = []; if (DEC.garlandPiece) { DEC.garlandPiece.parent && DEC.garlandPiece.parent.remove(DEC.garlandPiece); DEC.garlandPiece = null; }
  for (const c of [DEC.cord, DEC.wcord]) if (c) c.parent && c.parent.remove(c); DEC.cord = DEC.wcord = null; DEC.plug.visible = false; DEC.wheelPlug.visible = false;
  for (const o of [DEC.ornBox, DEC.lightBox, DEC.wheelG, DEC.tinselB, DEC.bowl, DEC.cran, DEC.needle, DEC.tin]) TREE.g0.attach(o);
  decHome(); if (typeof applyLight === 'function') applyLight();
}
// the dressed tree as it was left (for anyone tuning in after it was done): ornaments where they were hung, the
// lights on, the star on top, the Kindness Box by the door, the colour wheel by the tree (turning in the evening)
function decSync() {
  const t = trNow(), season = t.m === 11 || (t.m === 0 && t.d <= 7);
  if (!season) { if (DEC.built) { for (const o of [DEC.ornBox, DEC.lightBox, DEC.wheelG, DEC.tinselB, DEC.bowl, DEC.cran, DEC.needle, DEC.tin, DEC.sign, ...DEC.food]) o.visible = false; decStoreNow(); } decStool(false); return; }
  decBuild(); if (TREE.busy || DEC.dressed === t.sy) { if (DEC.dressed === t.sy) { const ev = t.o.hf >= 16 || t.o.hf < 7; DEC.wheelOn = ev && SHOW.mode !== 'night'; DEC.lightsOn = SHOW.mode !== 'night'; } return; }
  if (!decDone()) return;
  const D = MEM.decor, g = TREE.g, rot = g.rotation.z;
  for (const [k, ri, kk] of D.hung || []) { const m = DEC.orn[k]; if (!m) continue; const tip = dTip(ri, kk); m.position.copy(tip).add(V(0, 0, .012)); m.quaternion.identity(); TREE.g0.add(m); g.attach(m); m.userData.hung = [ri, kk]; }
  g.attach(DEC.topper); { const top = dAt(g).add(V(0, 0, TR_TOP + .08)); TREE.g0.attach(DEC.topper); DEC.topper.position.copy(top); DEC.topper.quaternion.identity(); g.attach(DEC.topper); }
  DEC.coil.visible = false; decString(1); DEC.cord = decCord(DEC.cord, dSpiralFlat(0), dWallPlug(), true);
  DEC.lightBox.position.set(...DEC_DOORBOX); DEC.lightBox.quaternion.copy(trQ(0, 0, Math.PI / 2)); for (const f of DEC.lightBox.userData.flaps) f.rotation.x = (f === DEC.lightBox.userData.flaps[0] ? 1 : -1) * 2.6;
  DEC.food.forEach((f, j) => { DEC.lightBox.add(f); f.visible = true; f.userData.inCupboard = false; f.position.set(-.07 + (j % 3) * .07, -.04 + Math.floor(j / 3) * .045, .012); f.quaternion.identity(); });
  DEC.lightBox.add(DEC.sign); DEC.sign.scale.setScalar(.6); DEC.sign.position.set(0, -.104, .045); DEC.sign.quaternion.identity(); decSignDraw(1); if (!DEC.doodles) decBoxDoodles();
  { const T = REF.trunk; DEC.ornBox.position.set(T.x, T.y, .135); DEC.ornBox.visible = false; DEC.tinselB.visible = false; }
  const yaw = Math.atan2(TREE.spot[1] - DEC_WHEEL_AT[1], TREE.spot[0] - DEC_WHEEL_AT[0]) + Math.PI / 2; DEC.wheelG.position.set(...DEC_WHEEL_AT, 0); DEC.wheelG.rotation.set(0, 0, yaw);
  DEC.wcord = decCord(DEC.wcord, dAt(DEC.wheelG).add(V(0, 0, .02)), dWallPlug().add(V(0, 0, .05)), true);
  // a few strands of tinsel and the three garland loops
  for (const [j, [ri]] of [[0, [0]], [1, [1]], [2, [1]], [3, [2]], [4, [0]], [5, [2]], [6, [3]], [7, [1]]]) { const k = (j * 3 + ri) % TR_ROWS[ri].n, s = tinselStrand(.1 + (j % 3) * .02); s.position.copy(dTip(ri, k, .6 + (j % 3) * .1)); TREE.g0.add(s); g.attach(s); DEC.tinsel.push(s); }
  for (const [j, z0] of [1.03, .82, .6].entries()) { const loop = new THREE.Group(), white = decMat('#FFF6DC', { r: .9 }), red = decMat('#A0141E', { r: .3 }), pts = [];
    for (let i = 0; i <= 20; i++) { const tt = i / 20, a = -2.75 + tt * 1.5 - rot, rr = [.22, .27, .31][j]; pts.push(V(Math.cos(a) * rr, Math.sin(a) * rr, z0 - Math.sin(tt * Math.PI) * .06)); }
    const sp = new THREE.CatmullRomCurve3(pts); for (let i = 0; i < 26; i++) { const p = sp.getPoint(i / 25), isRed = i % 3 === 2; decMesh(isRed ? new THREE.SphereGeometry(.0065, 8, 6) : new THREE.DodecahedronGeometry(.0085, 0), isRed ? red : white, [p.x, p.y, p.z], [i, i, 0], loop); }
    g.add(loop); DEC.garland.push(loop); }
  for (const k of DEC.corn.slice(-40)) k.visible = false;
  DEC.lightsOn = true; for (const b of DEC.bulbs) b.userData.warm = 0; DEC.dressed = t.sy;
  // the things used for decorating are back in the kitchen cupboard, the ornament box's lid is on it, the stool is home
  decStoreNow(['sign']); DEC.sign.visible = true; DEC.sign.userData.inCupboard = false;     // (the sign is on the Kindness Box now)
  { const lid = DEC.ornBox.userData.lid; DEC.ornBox.add(lid); lid.visible = true; lid.position.set(0, 0, DEC_ORN_BOX[2] - .035 + .006); lid.quaternion.identity(); }
  decStool(false);
}

// (tests) the state the flat would be in by a chapter, put there at once
function decQuick(at, used) {
  decOutNow();
  const lid = DEC.ornBox.userData.lid; TREE.g0.attach(lid); lid.position.set(2.85, 4.72, .802); lid.quaternion.copy(trQ(0, 0, Math.PI / 2));
  DEC.ornBox.position.set(...DEC_PEN.orn); DEC.ornBox.quaternion.identity(); DEC.lightBox.position.set(...DEC_PEN.lights); DEC.lightBox.quaternion.identity();
  for (const f of DEC.lightBox.userData.flaps) f.rotation.x = (f === DEC.lightBox.userData.flaps[0] ? 1 : -1) * 2.6;
  DEC.coil.visible = false; decString(1); DEC.cord = decCord(DEC.cord, dSpiralFlat(0), dWallPlug(), true); DEC.lightsOn = true; for (const b of DEC.bulbs) b.userData.warm = 0;
  const hang = (k, ri, want) => { const m = DEC.orn[k], kk = dBranchFor(ri, want, used); TREE.g0.attach(m); m.position.copy(dTip(ri, kk)).add(V(0, 0, .012)); m.quaternion.identity(); TREE.g.attach(m); m.userData.hung = [ri, kk]; };
  [['sun', 0, -2.3], ['star', 1, -1.6], ['fir', 2, -2.0], ['nick', 3, -2.25], ['bird', 2, -2.6], ['cone', 0, -1.4], ['expo', 1, -2.7], ['snow', 1, -1.25], ['leaf', 3, -1.9], ['b1', 0, -1.75], ['b2', 0, -1.75], ['b3', 0, -1.75], ['b4', 2, -1.5], ['b5', 0, -2.1], ['b6', 3, -2.6]].forEach(a => hang(...a));
  if (at === 'tinsel' || at === 'star' || at === 'wheel') { DEC.lightBox.position.set(...DEC_DOORBOX); DEC.lightBox.quaternion.copy(trQ(0, 0, Math.PI / 2)); DEC.food.forEach((f, j) => { DEC.lightBox.add(f); f.visible = true; f.userData.inCupboard = false; f.position.set(-.07 + (j % 3) * .07, -.04 + Math.floor(j / 3) * .045, .012); f.quaternion.identity(); }); }
  WEN.setPlace(...atS(-2.2, .95), 0); GUS.setPlace(...atS(-1.5, .95), 0);
}
