
// ============================================================================
// THE BATHTUB: a Victorian clawfoot tub, all drawn here: a white slipper tub with a rolled rim on four brass
// lion's-claw-and-ball feet, and a brass tub filler in the middle of its long side. The two tap wheels really
// turn, under a hand (red for hot, blue for cold). Bubble bath comes from a bottle, bubbles form on the water,
// pile up, and a few float off around the bathroom.
// ============================================================================
const BATH = { c: V(6.03, 6.0, 0), wheels: {}, ready: false, level: 0 };
function buildTub() {
  const g = new THREE.Group(); g.position.copy(BATH.c); COLL.bath.add(g); BATH.g = g;
  const porcelain = new THREE.MeshStandardMaterial({ color: '#FBFAF6', roughness: .28, metalness: 0, side: THREE.DoubleSide });
  const brass = new THREE.MeshStandardMaterial({ color: '#D9B45A', roughness: .28, metalness: .9 });
  g.add(tubShell(porcelain));
  // four feet, each turned a little outward, under the rounded bottom near the ends
  const foot = brassFoot();
  for (const [x, y] of [[-.34, -.15], [.34, -.15], [-.34, .15], [.34, .15]]) {
    const m = new THREE.Mesh(foot, brass); m.position.set(x, y, 0); m.rotation.z = Math.atan2(y * 1.6, x); m.castShadow = true; g.add(m);
  }
  // the tub filler: two pipes up from the floor, a bridge, valves, and a gooseneck spout over the rim
  const P = [], wx = .0792, wy = -.377, wz = .734, pipe = (a, b, r, segs = 14) => { const d = b.clone().sub(a), L = d.length(), c = new THREE.CylinderGeometry(r, r, L, segs);
    c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); c.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); P.push(c); };
  for (const s of [-1, 1]) {
    pipe(V(s * wx, wy, 0), V(s * wx, wy, .69), .011);
    { const f = new THREE.CylinderGeometry(.03, .034, .012, 20); f.rotateX(Math.PI / 2); f.translate(s * wx, wy, .006); P.push(f); }          // floor flange
    { const r = new THREE.CylinderGeometry(.017, .017, .014, 16); r.rotateX(Math.PI / 2); r.translate(s * wx, wy, .3); P.push(r); }         // a collar half way up
    { const v = new THREE.CylinderGeometry(.019, .022, .05, 18); v.rotateX(Math.PI / 2); v.translate(s * wx, wy, .7); P.push(v); }          // valve body
    { const st = new THREE.CylinderGeometry(.006, .006, .03, 8); st.rotateX(Math.PI / 2); st.translate(s * wx, wy, .728); P.push(st); }   // valve stem
  }
  pipe(V(-wx, wy, .66), V(wx, wy, .66), .012);                                                                                            // the bridge
  { const ball = new THREE.SphereGeometry(.02, 16, 12); ball.translate(0, wy, .66); P.push(ball); }
  { const curve = new THREE.CatmullRomCurve3([V(0, wy, .66), V(0, wy, .8), V(0, wy + .02, .9), V(0, wy + .09, .95), V(0, -.2, .925), V(0, -.172, .875)]);
    P.push(new THREE.TubeGeometry(curve, 40, .0115, 12, false));
    const mouth = new THREE.CylinderGeometry(.015, .013, .03, 14); mouth.rotateX(Math.PI / 2); mouth.translate(0, -.168, .86); P.push(mouth); }
  const fil = new THREE.Mesh(mergeGeometries(P, false), brass); fil.castShadow = true; g.add(fil);
  // the tap wheels: five spokes with little knobs, a cap in the middle (pivots where a hand takes hold)
  for (const [name, s, cap] of [['wheelR', -1, '#D9443A'], ['wheelL', 1, '#3B7BD9']]) {
    const piv = new THREE.Group(); piv.position.set(s * wx, wy, wz); g.add(piv); BATH.wheels[name] = piv;
    const W = [], ring = new THREE.TorusGeometry(.03, .0045, 8, 28); ring.translate(0, 0, .012); W.push(ring);
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, sp = new THREE.CylinderGeometry(.003, .004, .03, 6); sp.rotateZ(Math.PI / 2); sp.translate(.015, 0, 0); sp.rotateZ(a); sp.translate(0, 0, .012); W.push(sp);
      const kn = new THREE.SphereGeometry(.0065, 10, 8); kn.translate(Math.cos(a) * .034, Math.sin(a) * .034, .012); W.push(kn); }
    const hub = new THREE.CylinderGeometry(.009, .011, .016, 14); hub.rotateX(Math.PI / 2); hub.translate(0, 0, .01); W.push(hub);
    const wm = new THREE.Mesh(mergeGeometries(W, false), brass); wm.castShadow = true; piv.add(wm);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .004, 14), new THREE.MeshStandardMaterial({ color: cap, roughness: .3 })); c.rotation.x = Math.PI / 2; c.position.z = .019; piv.add(c);
  }
  BATH.ready = true;
}
// a lion's-claw-and-ball foot: a leg flaring up to the tub, three toes and a back toe gripping a ball
function brassFoot() {
  const G = [];
  const prof = [[.001, .055], [.024, .055], [.03, .07], [.024, .095], [.019, .12], [.022, .145], [.03, .17], [.042, .195], [.05, .215], [.052, .235], [.001, .235]].map(([r, z]) => new THREE.Vector2(r, z));
  const leg = new THREE.LatheGeometry(prof, 20); leg.rotateX(Math.PI / 2); leg.scale(1, .8, 1); G.push(leg);
  const ball = new THREE.SphereGeometry(.03, 18, 14); ball.translate(.012, 0, .03); G.push(ball);
  for (const a of [-.75, 0, .75, Math.PI]) {
    const d = V(Math.cos(a), Math.sin(a), 0), r = a === Math.PI ? .026 : .034, o = V(.012, 0, 0);
    const curve = new THREE.CatmullRomCurve3([o.clone().add(V(0, 0, .065)), o.clone().addScaledVector(d, r * .75).add(V(0, 0, .058)), o.clone().addScaledVector(d, r * 1.12).add(V(0, 0, .035)), o.clone().addScaledVector(d, r * 1.05).add(V(0, 0, .01)), o.clone().addScaledVector(d, r * .82).add(V(0, 0, .002))]);
    G.push(new THREE.TubeGeometry(curve, 16, a === Math.PI ? .0075 : .0095, 8, false));
    const k = new THREE.SphereGeometry(a === Math.PI ? .0085 : .0105, 10, 8); const p0 = curve.getPoint(.22); k.translate(p0.x, p0.y, p0.z + .002); G.push(k);     // the knuckle
  }
  return mergeGeometries(G.map(x => x.index ? x.toNonIndexed() : x), false);
}
// the tub: a slipper-shaped shell fitted to the model (wider and higher at the ends), with a rolled rim and an inside
function tubShell(mat) {
  const NA = 72, NZ = 18, z0 = .16, A = z => .41 + .5 * (z - z0), B = z => .24 + .25 * (z - z0), rimZ = th => .575 + .11 * Math.pow(Math.abs(Math.cos(th)), 1.5), ex = 2.3, th0 = .035;
  const pos = [], idx = [];
  const sup = (th, a, b) => { const c = Math.cos(th), s = Math.sin(th); return [a * Math.sign(c) * Math.pow(Math.abs(c), 2 / ex), b * Math.sign(s) * Math.pow(Math.abs(s), 2 / ex)]; };
  const grid = (fn, rows) => { const base = pos.length / 3; for (let j = 0; j <= rows; j++) for (let i = 0; i <= NA; i++) pos.push(...fn(i / NA * Math.PI * 2, j / rows));
    for (let j = 0; j < rows; j++) for (let i = 0; i < NA; i++) { const a = base + j * (NA + 1) + i, b = a + NA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } };
  // outside wall: from the bottom (rounded in) up to the rim
  grid((th, v) => { const zt = rimZ(th), z = z0 + (zt - z0) * v, k = v < .08 ? .75 + .25 * Math.sin(v / .08 * Math.PI / 2) : 1, [x, y] = sup(th, A(z) * k, B(z) * k); return [x, y, z]; }, NZ);
  // the rolled rim: a half-round lip over the top
  grid((th, v) => { const zt = rimZ(th), a = v * Math.PI, [x0, y0] = sup(th, A(zt), B(zt)), L = Math.hypot(x0, y0), nx = x0 / L, ny = y0 / L, r = .022, off = r - Math.cos(a) * r, dz = Math.sin(a) * r;
    return [x0 + nx * (r - r * Math.cos(a)) - nx * (v > .5 ? (v - .5) * 2 * (th0 - .0) : 0) * 0, y0 + ny * (r - r * Math.cos(a)), zt + dz]; }, 6);
  // inside wall, down to the floor
  grid((th, v) => { const zt = rimZ(th), z = zt - (zt - .23) * v, [x, y] = sup(th, A(z) - th0, B(z) - th0); return [x, y, z]; }, NZ);
  // the floors, outside bottom and inside floor
  const cap = (z, a, b) => { const c = pos.length / 3; pos.push(0, 0, z); const s = pos.length / 3; for (let i = 0; i <= NA; i++) { const [x, y] = sup(i / NA * Math.PI * 2, a, b); pos.push(x, y, z); } for (let i = 0; i < NA; i++) idx.push(c, s + i, s + i + 1); };
  cap(z0, A(z0) * .75, B(z0) * .75); cap(.23, A(.23) - th0, B(.23) - th0);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.name = 'Tub_Shell'; return m;
}
// where the spout pours, and the water's oval at a given height (it widens toward the rim)
BATH.spout = () => V(BATH.c.x, BATH.c.y - .165, .84);
function waterOval(z) { return [.41 + .5 * (z - .16) - .045, .24 + .25 * (z - .16) - .045]; }

// ---- the bubble bath bottle, on a little wooden shelf on the tiled wall beside the tub (at puppet-hand height) ----
const BUBBLE_SHELF = { x: 6.855, y: 5.25, z: .718, stand: [6.5, 5.25] };
function buildBubbleBottle() {
  const pink = mat('BubblePink', '#F28DB8', .25, 0), cap = mat('BubbleCap', '#FFFFFF', .3);
  const lbl = labelMat(128, 128, (c, W, H) => { c.fillStyle = '#FFF6FB'; c.fillRect(0, 0, W, H); c.fillStyle = '#F28DB8'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(20 + (i * 37) % 100, 18 + (i * 23) % 40, 5 + i % 3 * 3, 0, 7); c.stroke(); }
    txt(c, 'BUBBLE', W / 2, H * .62, 24, '#C2447A'); txt(c, 'BATH', W / 2, H * .84, 24, '#C2447A'); });
  const b = new Part('Bubble_Bath_Bottle', .002).cyl([0, 0, .07], .035, .14, pink, { segs: 18 }).cyl([0, 0, .07], .0362, .07, lbl, { segs: 18, caps: false })
    .cyl([0, 0, .15], .02, .02, pink, { segs: 14 }).cyl([0, 0, .172], .014, .024, cap, { segs: 12 }).cyl([0, -.012, .18], .004, .02, cap, { segs: 6, rot: [70, 0, 0] });
  const S = BUBBLE_SHELF, sh = new Part('Bubble_Shelf', .004);
  sh.box([S.x, S.y, S.z - .013], [.14, .32, .026], M.Teak);                                                     // the shelf board
  for (const dy of [-.12, .12]) sh.box([S.x + .055, S.y + dy, S.z - .07], [.02, .018, .1], M.Brass);          // two brass brackets under it
  sh.build('bath');
  const bo = b.build('bath', { loc: [S.x, S.y, S.z] }); regItem('bubble_bath', bo, 'the bubble bath');
}

// ---- turning the taps, hands on the wheels ----
function bathCam() { if (store.get('cam', 'director') === 'director') { DIRECTOR.set(V(6.95, 4.85, 1.45), V(6.0, 5.7, .72), true); SHOW.camLock = true; KX.cam = true; } }
async function turnTaps(p, on) {
  if (!BATH.ready) { REF.tapOn = on ? 99 : 0; return; }
  bathCam(); await goTo(p, 'tub'); p.faceToward(BATH.c.x, BATH.c.y); p.look = BATH.spout(); await putAwayHeld(p);
  const L = BATH.wheels.wheelL, R = BATH.wheels.wheelR;        // wheelL sits at +x, wheelR at -x (as we look at the taps)
  // facing the taps (+y), the left hand (side 1) is on the -x side
  holdOn(p, 1, R, [0, -.03, .014], { grip: .9, lean: .25 }); holdOn(p, -1, L, [0, -.03, .014], { grip: .9, lean: .25 }); await handsReady(R); await handsReady(L); await sleep(350);
  SFX.squeak ? SFX.squeak() : tone(900, .25, 'triangle', .04, 0, sfxGain, 1300);
  const dir = on ? 1 : -1, t0 = performance.now();
  while (performance.now() - t0 < 1700) { const k = (performance.now() - t0) / 1700; L.rotation.z = (BATH.turn || 0) + dir * k * 1.4; R.rotation.z = -((BATH.turn || 0) + dir * k * 1.4); await sleep(30); }
  BATH.turn = (BATH.turn || 0) + dir * 1.4; L.rotation.z = BATH.turn; R.rotation.z = -BATH.turn;
  REF.tapOn = on ? 99 : 0;      // (the water's sound follows REF.tapOn: see faucetWatch)
  await sleep(250); letGoAll(p); await sleep(200);
}
// ---- bubble bath from the bottle into the running water ----
async function pourBubbleBath(p, amount = 1) {
  bathCam(); await goTo(p, 'tub');
  const it = ITEMS.bubble_bath; if (!it) return;
  // over to the shelf for the bottle (a hand on it), then back to the taps to pour
  if (it.holder !== p) { await p.walkPath([BUBBLE_SHELF.stand]); p.faceToward(6.95, BUBBLE_SHELF.y); await sleep(250); await takeWithHand(p, 'bubble_bath'); }
  await p.walkPath([[6.0, 5.3]]); p.faceToward(BATH.c.x, BATH.c.y); await sleep(200);
  p.reach = { side: 1, on: true, grip: 0, target: RW(BATH.c.clone().setZ(.85).add(V(.12, -.18, 0))), lean: .35 };
  p.reach.target.copy(RW(BATH.c.clone().setZ(.85).add(V(.12, -.18, 0)))); p.look = V(BATH.c.x, BATH.c.y, .5); await sleep(700);
  for (let k = 0; k <= 10; k++) { it.tilt = k * .14; await sleep(35); }
  const n = Math.round(1 + amount * 2);
  for (let i = 0; i < n; i++) {
    const top = it.obj.localToWorld(V(0, -.03, .19)); teaStream && teaStream(root.worldToLocal(top), V(BATH.c.x + .1, BATH.c.y - .1, .3 + BATH.level * .26), 1.1, '#F28DB8');
    REF.bubbleTarget = Math.min(BUB.max, (REF.bubbleTarget || 0) + 45 * amount); BUB.escape = Math.min(1, .25 + amount * .25); for (let j = 0; j < 4; j++) setTimeout(SFX.bubble, j * 200);
    await sleep(1200);
  }
  for (let k = 10; k >= 0; k--) { it.tilt = k * .14; await sleep(30); }
  it.tilt = 0; p.reach.on = false; await sleep(300);
  // and back on its shelf, set down by hand
  await p.walkPath([BUBBLE_SHELF.stand]); p.faceToward(6.95, BUBBLE_SHELF.y); await sleep(250);
  if (it.holder === p) await putWithHand(p, 'bubble_bath', V(BUBBLE_SHELF.x, BUBBLE_SHELF.y, BUBBLE_SHELF.z), () => p.putBack('bubble_bath'));
}

// ---- the bubbles ----
const BUB = { max: 260, list: [], escape: 0 };
function buildBubbles() {
  const geo = new THREE.SphereGeometry(1, 12, 9);
  const foam = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: .15, metalness: 0, transparent: true, opacity: .72, iridescence: .6, iridescenceIOR: 1.3, clearcoat: .6 });
  const fly = new THREE.MeshPhysicalMaterial({ color: '#E9F7FF', roughness: 0, metalness: 0, transparent: true, opacity: .3, iridescence: 1, iridescenceIOR: 1.33, depthWrite: false, clearcoat: 1 });
  BUB.foam = new THREE.InstancedMesh(geo, foam, BUB.max); BUB.fly = new THREE.InstancedMesh(geo, fly, 40); BUB.foam.count = 0; BUB.fly.count = 0;
  BUB.foam.frustumCulled = false; BUB.fly.frustumCulled = false; COLL.bath.add(BUB.foam); COLL.bath.add(BUB.fly);
  BUB.flyers = [];
}
const _bm = new THREE.Matrix4(), _bq = new THREE.Quaternion(), _bs = new THREE.Vector3(), _bp = new THREE.Vector3();
function bathTick(dt, t) {
  if (!BUB.foam) return;
  // water level and its oval
  REF.tubLevel += ((REF.tubTarget || 0) - REF.tubLevel) * dt * .25; BATH.level = REF.tubLevel;
  const wz = .3 + REF.tubLevel * .26, [ox, oy] = waterOval(wz);
  REF.tubWater.visible = REF.tubLevel > .02; REF.tubWater.position.set(BATH.c.x, BATH.c.y, wz); REF.tubWater.scale.set(ox / .72, oy / .3, 1);
  // the stream from the spout while the taps are on
  const on = (REF.tapOn || 0) > 0; REF.tapStream.visible = on; if (REF.tapOn < 90) REF.tapOn = Math.max(0, (REF.tapOn || 0) - dt);
  if (on) { const s = BATH.spout(), len = Math.max(.05, s.z - wz); REF.tapStream.position.set(s.x, s.y, s.z - len / 2); REF.tapStream.scale.set(1, 1, len / .34); if (REF.tapOn >= 90) REF.tubTarget = Math.min(1, (REF.tubTarget || 0) + dt * .05); }
  // foam: bubbles form on the water (growing from nothing), wobble, and heap up when there are lots
  const L = BUB.list, want = REF.tubLevel > .05 ? (REF.bubbleTarget || 0) : 0;
  if (L.length < want) for (let k = 0; k < 3 && L.length < want; k++) {
    const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * .9, n = L.length;
    L.push({ x: Math.cos(a) * rr * ox, y: Math.sin(a) * rr * oy, h: Math.random() * Math.min(.35, n / 520), r: 0, rT: .018 + Math.random() * .04, ph: Math.random() * 6, pop: 0 });
  }
  if (L.length > want) { for (let k = 0; k < 2 && L.length > want; k++) { const b = L[Math.floor(Math.random() * L.length)]; b.pop = b.pop || 1; } }
  let n = 0;
  for (let i = L.length - 1; i >= 0; i--) {
    const b = L[i];
    if (b.pop) { b.r -= dt * .08; if (b.r <= 0) { L.splice(i, 1); continue; } } else b.r += (b.rT - b.r) * dt * 1.6;      // forming
    // a few bubble up and float away
    if (!b.pop && BUB.escape > 0 && BUB.flyers.length < 40 && Math.random() < BUB.escape * dt * .05) { BUB.flyers.push({ p: V(BATH.c.x + b.x, BATH.c.y + b.y, wz + b.h + b.r), v: V((Math.random() - .5) * .08, -.04 - Math.random() * .1, .08 + Math.random() * .1), r: Math.max(.012, b.r * .8), age: 0, life: 6 + Math.random() * 6, ph: Math.random() * 6 }); b.pop = 1; continue; }
  }
  for (const b of L) {
    const bob = Math.sin(t * 2 + b.ph) * .006, rise = Math.sin(t * .9 + b.ph * 2) * .01;      // the foam breathes, bubbling up gently
    _bp.set(BATH.c.x + b.x, BATH.c.y + b.y, wz + b.h + b.r * .55 + bob + rise * (b.h > .05 ? 1 : .3)); _bs.setScalar(Math.max(.0001, b.r)); _bm.compose(_bp, _bq, _bs); BUB.foam.setMatrixAt(n++, _bm);
  }
  BUB.foam.count = n; BUB.foam.instanceMatrix.needsUpdate = true;
  BUB.escape = Math.max(0, BUB.escape - dt * .03);
  // floating bubbles drift round the bathroom, catching the light, then pop
  let m = 0;
  for (let i = BUB.flyers.length - 1; i >= 0; i--) {
    const f = BUB.flyers[i]; f.age += dt;
    if (f.age > f.life || f.p.z > 2.3) { BUB.flyers.splice(i, 1); if (SHOW.bathView !== false) tone(1500 + Math.random() * 900, .03, 'sine', .025); continue; }
    f.v.z += (Math.sin(t * 1.3 + f.ph) * .02 - f.v.z * .4) * dt; f.v.x += Math.sin(t * .7 + f.ph * 3) * .03 * dt; f.v.y += Math.cos(t * .6 + f.ph) * .03 * dt;
    f.p.addScaledVector(f.v, dt); f.p.x = clamp(f.p.x, 4.75, 7.45); f.p.y = clamp(f.p.y, 4.4, 6.35);
    const s = f.r * Math.min(1, f.age * 3) * (f.age > f.life - .2 ? (f.life - f.age) / .2 : 1);
    _bs.setScalar(Math.max(.0001, s)); _bm.compose(f.p, _bq, _bs); BUB.fly.setMatrixAt(m++, _bm);
  }
  BUB.fly.count = m; BUB.fly.instanceMatrix.needsUpdate = true;
}

// ---- the bathroom door: hinged on the doorway's west side, it stands open against the wall until someone wants privacy ----
function buildBathDoor() {
  const piv = new THREE.Group(); piv.position.set(5.605, 3.8, 0); COLL.bath.add(piv); BATH.door = piv; BATH.doorOpen = 1;
  const p = new Part('Door_Bath', .004), w = .785, h = 2.08, t = .035;
  p.box([w / 2, 0, h / 2], [w, t, h], M.Door);
  for (const s of [1, -1]) { for (const [zc, ph] of [[.55, .6], [1.35, .7]]) p.box([w / 2, s * (t / 2 + .004), zc], [w * .7, .008, ph], M.Door); }
  for (const s of [1, -1]) { p.cyl([w - .07, s * (t / 2 + .03), .95], .022, .018, M.Brass, { segs: 14, rot: [90, 0, 0] }); p.cyl([w - .07, s * (t / 2 + .012), .95], .008, .03, M.Brass, { segs: 8, rot: [90, 0, 0] }); }
  p.build('bath', { parent: piv }); piv.rotation.z = Math.PI / 2 * .97;
}
async function bathDoor(open, p = null) {
  const piv = BATH.door; if (!piv) return; const to = open ? Math.PI / 2 * .97 : 0, from = piv.rotation.z;
  if (Math.abs(to - from) < .01) { BATH.doorOpen = open ? 1 : 0; return; }
  if (p) { holdOn(p, open ? -1 : 1, piv, [.715, .06, .95], { grip: .9, lean: .3 }); await handsReady(piv); }
  SFX.creak && SFX.creak(); const t0 = performance.now(), ms = 1300;
  while (performance.now() - t0 < ms) { const k = Math.min(1, (performance.now() - t0) / ms), e = k * k * (3 - 2 * k); piv.rotation.z = from + (to - from) * e; await sleep(25); }
  piv.rotation.z = to; BATH.doorOpen = open ? 1 : 0; if (!open) SFX.click && SFX.click();
  if (p) { await sleep(150); letGoAll(p); }
}
// Gus would like some privacy for his bubble bath: Wendell heads out, Gus closes the door behind him
async function bathPrivacy() {
  const cam = store.get('cam', 'director') === 'director';
  await Promise.all([(async () => { await goTo(WEN, 'bNorth'); await WEN.walkPath([[5.5, 3.3]]); WEN.faceToward(6.0, 4.3); })(),
    (async () => { await sleep(900); await goTo(GUS, 'aDoor'); await GUS.walkPath([[6.48, 4.12]]); GUS.faceToward(6.1, 3.5); })()]);
  if (cam) { DIRECTOR.set(V(6.5, 2.25, 1.4), V(6.0, 3.8, 1.0), true); SHOW.camLock = true; }
  GUS.play('wave'); await sleep(700);
  await bathDoor(false, GUS);
  WEN.look = V(6.0, 3.8, 1.2); await sleep(400);
  if (cam) SHOW.camLock = false;
}

// ---- while Gus has his bath (about ten minutes, door shut): Wendell's own quiet time ----
// He puts a record on, takes his rock book (Rocks and Minerals) off the bookshelf, settles in the reading chair, and turns
// through it, reading out the bits he likes and adding things he knows, until Gus comes out of the bathroom all clean.
// (true facts, said simply; the book's own page for each rock is read first)
const ROCK_ASIDES = {
  granite: 'The Canadian Shield, the huge rocky land all around Hudson Bay, is made of some of the oldest rock in the world.',
  obsidian: 'Most obsidian is black. But some has a golden shimmer, or even a rainbow, when the light catches it just so.',
  pumice: 'Some people scrub their feet with a pumice stone, to make rough skin smooth. A rock for the bath! Gus would like that.',
  geode: 'Some geodes are as small as a walnut. And some are big enough for a person to climb inside!',
  amethyst: 'If amethyst sits in bright sunshine for a very long time, its purple slowly fades.',
  sandstone: 'Sandstone often has stripes. Each stripe was once a different layer of sand.',
  limestone: 'Many caves are made in limestone. Water trickles through, and very slowly dissolves the stone away.',
  marble: 'One of the most famous marble buildings in the world is the Taj Mahal, in India. It is all white marble.',
  slate: 'Slate is so flat and smooth that the tops of the very best pool tables are made of it.',
  quartz: 'Lots of watches have a tiny piece of quartz inside. It wiggles very, very fast and steadily, and helps the watch keep time.',
  mica: 'The sparkle in some paints, and in glittery make-up, comes from mica.',
  sodalite: 'And here is a surprise. Under a special purple light, some kinds of sodalite glow orange!'
};
const ROCK_TALK = {
  open: ['Now then. A record, a comfy chair, and Rocks and Minerals.', 'Gus has his bubbles. I have my rocks. Everybody is happy.', 'A little quiet time with my rock book, I think.'],
  between: ['The rocks under our feet are always changing. Melted, worn into sand, pressed back into stone, and melted again. It is called the rock cycle, and it takes millions and millions of years.',
    'Scientists who study rocks are called geologists. They can read rocks the way we read a book.',
    'Some of the oldest rocks ever found on Earth are about four billion years old. And they were found here in Canada, in the Northwest Territories.',
    'Every grain of sand on a beach was once part of a bigger rock, broken down by wind and water.',
    'Minerals are the ingredients. Rocks are the recipes. Granite, for example, is a recipe of quartz, feldspar and mica.',
    'Rocks are sorted by how hard they are, from soft talc, which you can scratch with a fingernail, all the way up to diamond, the hardest of all.'],
  splash: ['That sounds like a happy bath.', 'Splishing and splashing. Good.', 'I do believe someone is making a bubble beard.']
};
async function wendellWhileGusBathes(totalMs = (window.__BATH_MS || 10 * 60 * 1000)) {
  const t0 = performance.now(), left = () => totalMs - (performance.now() - t0), aborted = () => typeof ABORT !== 'undefined' && ABORT.on;
  const say = async (text, e = 'happy') => { if (aborted()) return; await performLine({ who: 'Wendell', say: text, e, scripted: true }); };
  const nap = async ms => { const end = performance.now() + ms; while (performance.now() < end && !aborted()) { SHOW.lastAct = performance.now(); await sleep(250); } };
  let splashT = performance.now() + 50000;
  const splash = async () => { if (performance.now() < splashT) return; splashT = performance.now() + 60000 + Math.random() * 50000; SFX.splash && SFX.splash(); await nap(900); if (Math.random() < .5) await say(pickR(ROCK_TALK.splash)); };
  try {
    // a record on first (Wendell's own: some jazz), then over to the bookshelf for the rock book
    try { await withTimeout(doAction(WEN, 'play_jazz'), 120000); } catch (e) { diag('Bath-time record: ' + e.message); }
    if (aborted()) return;
    await refOpen('rocks', false);
    await say(pickR(ROCK_TALK.open));
    const pages = ROCKS.map(r => r.k); let i = 0, between = ROCK_TALK.between.slice().sort(() => Math.random() - .5), b = 0;
    // the first page: the three families of rocks
    await refTurnTo(2); sbCam('page', -1); await nap(1500); await say(ROCK_KINDS); await nap(5000);
    while (left() > 45000 && !aborted() && i < pages.length) {
      const k = pages[i], r = ROCKS.find(x => x.k === k), n = rockPage(k); i++;
      if (n >= 0) { await refTurnTo(n); const side = n % 2 ? 1 : -1; sbCam('page', side); WEN.look = sbAtBook(V(side * SBR.W / 2, 0, 0)); }
      await nap(1800); await say(`${r.name}. ${r.facts}`); await nap(4000 + Math.random() * 3000);
      if (ROCK_ASIDES[k] && i <= pages.length) { await say(ROCK_ASIDES[k], 'thinking'); await nap(5000 + Math.random() * 4000); }
      await splash();
      if (i % 3 === 0 && b < between.length) { sbCam('two'); await say(between[b++], 'thinking'); await nap(6000); }
    }
    // to the end of the book with time to spare: the rest of what he knows, with long quiet looks in between
    while (left() > 30000 && !aborted()) { await nap(15000 + Math.random() * 10000); await splash(); if (b < between.length && left() > 30000) { sbCam('two'); await say(between[b++], 'thinking'); } else await nap(10000); }
    while (left() > 0 && !aborted()) { await nap(Math.min(left(), 5000)); await splash(); }
    if (aborted()) return;
    // Gus comes out, all clean
    await say('I do believe I hear the bath draining.', 'happy');
    await refClose();
    if (typeof bathDoor === 'function') await bathDoor(true, GUS);
    await GUS.walkPath([[6.0, 3.6]]).catch(() => {}); await goTo(GUS, 'hub').catch(() => {});
    WEN.faceToward(GUS.pos().x, GUS.pos().y); GUS.faceToward(WEN.pos().x, WEN.pos().y);
    await performLine({ who: 'Gus', say: pickR(['All clean! I am as shiny as a bubble.', 'Squeaky clean! Ten whole minutes of bubbles!', 'I am all clean! And a little bit wrinkly.']), e: 'happy', scripted: true });
    await say(pickR(['Welcome back, little brother. I learned all about rocks.', 'Welcome back. While you were splashing, I was reading about rocks.', 'Just in time. I was about to tell you about geodes.']), 'happy');
  } catch (e) { diag('While Gus bathes: ' + e.message); }
}
