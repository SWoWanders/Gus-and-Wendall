// ============================================================================
// THE AUTOTUNE MICROPHONE (lives in the star trunk)
// Before they sing, Gus fetches it. The real reason: the singing voices are made ahead of time, word by word,
// and that takes a while on a phone. Gus's trip to the trunk (and his rummaging) covers that wait, so when the
// song starts every sung line is ready and plays smoothly. It goes on a little telescoping stand between their
// mouths (both their hands are busy with ukuleles); when the singing is over it folds up into Gus's pocket,
// and goes back into the trunk with everything else.
// ============================================================================
const MIC = { out: false, ext: null, glow: null };
function buildAutotuneMic(tx, ty) {
  const g = new THREE.Group(); g.name = 'Autotune_Mic';
  const chrome = new THREE.MeshStandardMaterial({ color: '#c9ccd2', metalness: 1, roughness: .22 }), black = new THREE.MeshStandardMaterial({ color: '#1c1d21', roughness: .5, metalness: .3 });
  const rod = (a, b, r, m) => { const A = V(...a), B = V(...b), len = A.distanceTo(B), c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), m); c.position.copy(A).add(B).multiplyScalar(.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); return c; };
  // the stand (feet, pole, collar) is magically engineered to fold right up into the microphone: it all sits in a
  // group whose pivot is up at the mic (z .7), so shrinking that group folds everything into it
  const standG = new THREE.Group(); standG.position.z = .7; g.add(standG); MIC.stand = standG; const sIn = new THREE.Group(); sIn.position.z = -.7; standG.add(sIn);
  for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + Math.PI / 3; sIn.add(rod([Math.cos(a) * .15, Math.sin(a) * .15, .006], [0, 0, .16], .006, black)); }
  sIn.add(rod([0, 0, .14], [0, 0, .7], .011, black));
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .03, 12), chrome); collar.rotation.x = Math.PI / 2; collar.position.z = .7; sIn.add(collar);
  // the part that slides up: inner tube, a short boom, and the microphone pointing back at the singers (-x)
  const ext = new THREE.Group(); ext.position.z = .7; g.add(ext); MIC.ext = ext;
  const tubeG = new THREE.Group(); ext.add(tubeG); MIC.tube = tubeG; tubeG.add(rod([0, 0, -.3], [0, 0, 0], .007, chrome));
  ext.add(rod([0, 0, 0], [-.08, 0, .03], .006, black));
  const body = rod([-.08, 0, .03], [-.16, 0, .055], .016, black); ext.add(body);
  const grille = new THREE.Mesh(new THREE.SphereGeometry(.03, 20, 14), new THREE.MeshStandardMaterial({ color: '#d8dbe0', metalness: .9, roughness: .45, wireframe: false })); grille.position.set(-.175, 0, .06); ext.add(grille);
  const glow = new THREE.Mesh(new THREE.TorusGeometry(.019, .004, 8, 24), new THREE.MeshStandardMaterial({ color: '#4ff0ff', emissive: '#4ff0ff', emissiveIntensity: .2, roughness: .3 }));
  glow.position.set(-.14, 0, .05); glow.quaternion.setFromUnitVectors(V(0, 0, 1), V(-.08, 0, .025).normalize()); ext.add(glow); MIC.glow = glow;
  // a little label on the handle
  const { ctx: c, tex } = canvasTex(256, 64); c.fillStyle = '#1c1d21'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#4ff0ff'; c.font = 'bold 34px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AUTO-TUNE', 128, 34);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(.06, .015), new THREE.MeshStandardMaterial({ map: tex, roughness: .5 })); lab.position.set(-.115, -.0165, .043); lab.rotation.set(Math.PI / 2, -.3, 0); ext.add(lab);
  // in the trunk it lies on its side, folded
  // lying corner to corner in the trunk (it's longer than the trunk is wide), and kept down in its magic depths until it's taken out
  g.position.set(tx + .356, ty + .172, .25); g.rotation.y = -Math.PI / 2; g.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), .45)); COLL.bedroom.add(g);
  g.userData.deep = true; g.visible = false;
  regItem('autotune_mic', g, 'the autotune microphone').box = new THREE.Box3(V(-.016, -.016, -.016), V(.016, .016, .016));   // (its parts now sit in folding groups: same footprint as before)
}
function micExtendTo(e, ms = 1200) {
  const ext = MIC.ext; if (!ext) return Promise.resolve(); const z0 = ext.position.z, z1 = .7 + clamp(e, 0, .32), t0 = performance.now();
  return new Promise(res => { const k = () => { const u = Math.min(1, (performance.now() - t0) / ms); ext.position.z = z0 + (z1 - z0) * ease3(u); if (u < 1) requestAnimationFrame(k); else res(); }; k(); });
}
// fold the stand into the mic (f 0) or open it out (f 1), with a little magical spin
function micFold(f1, ms = 1100) {
  const S = MIC.stand, T = MIC.tube; if (!S) return Promise.resolve(); const f0 = S.scale.x, t0 = performance.now();
  return new Promise(res => { const k = () => { const u = Math.min(1, (performance.now() - t0) / ms), f = f0 + (f1 - f0) * ease3(u), sc = Math.max(.001, f);
    S.scale.set(sc, sc, sc); S.rotation.z = (1 - f) * Math.PI * 1.5; if (T) T.scale.set(1, 1, sc); if (u < 1) requestAnimationFrame(k); else res(); }; k(); });
}
// a hand to Gus's trouser pocket (on his hip): `at` runs when the hand is in the pocket (something appears or vanishes)
async function toPocket(side, at) {
  const k = side === 1 ? 'reach' : 'reach2', s = GUS.s, hip = () => GUS.hips.localToWorld(V(side * (s.torsoR * s.torsoScale[0] * .85), .02, -.02));
  GUS[k] = { side, on: true, grip: .6, target: hip(), lean: .15 };
  const t0 = performance.now(); while (performance.now() - t0 < 750) { if (GUS[k]) GUS[k].target.copy(hip()); await sleep(40); }
  if (at) at(); SFX.click && SFX.click(); await sleep(300);
}
function micGlow(on) { if (MIC.glow) MIC.glow.material.emissiveIntensity = on ? 2.2 : .2; }
const MIC_RUMMAGE = ["It's in here somewhere...", 'Not the kazoo. Not the rubber duck...', 'Spare strings, a sock... why is there a sock in here?', 'Getting warmer...', 'I can hear it humming. It must be close!', 'Almost... almost...', 'Wendell, did you tidy the trunk again?', 'Aha! No, that is a banana. A very old banana.'];
// fetch the mic and set it up between them, while the singing is being made. waits for `ready` (a promise, or a
// list of them) as long as it reasonably can; resolves true when the singing is ready
async function micUp(ready, opts = {}) {
  const list = (Array.isArray(ready) ? ready : [ready]).filter(Boolean); let done = !list.length;
  const all = Promise.all(list).then(() => { done = true; }, () => { done = true; });
  const say = async (who, text, e = 'happy', g) => { const L = guardLine({ who, say: text, e, g }, null); if (L) await performLine(L); };
  const lock = SHOW.camLock;
  if (MIC.out) {          // already set up: just a little fiddling with the dial while the next part is made
    if (!done) { await say('Gus', pickR(['One moment. Turning the autotune dial to Wendell!', 'Autotune, get ready for a new singer!']), 'excited'); GUS.play('reach'); micGlow(false); }
    const t0 = performance.now(); while (!done && performance.now() - t0 < 60000) await sleep(400);
    micGlow(true); micShot(lock); return done;
  }
  await say('Gus', 'Time to bring out the autotune microphone for our singing!', 'excited');
  await say('Wendell', 'The autotune microphone? Whatever for?', 'thinking');
  await say('Gus', 'It nudges our voices right onto the notes. Even yours!', 'silly');
  await say('Wendell', 'Even mine. Charming. Go on, then.', 'prim');
  SHOW.camLock = false; GUS.ukePlay = null; GUS.stand();
  if (MIC.pocket) {         // it is still folded up in his pocket from last time: out it comes, right here
    await goTo(GUS, 'sofa2'); const midY = 1.94; GUS.faceToward(3, midY); await sleep(300);
    const pm = ITEMS.pocket_mic; await toPocket(-1, () => { if (pm) { pm.obj.visible = true; GUS.take('pocket_mic', -1); } });      // (his other hand has the ukulele)
    GUS.reach2 = { side: -1, on: true, grip: .6, target: RW(V(1.97, midY, .74)), lean: .3 }; await sleep(800);
    if (pm) { GUS.putBack('pocket_mic'); pm.obj.visible = false; } GUS.reach2.on = false;
    const it = ITEMS.autotune_mic; it.obj.visible = true; MIC.pocket = false; setItemAt(GUS, 'autotune_mic', 1.97, midY, 0, 0); MIC.out = true; micExtendTo(0, 10); MIC.stand.scale.set(.001, .001, .001); if (MIC.tube) MIC.tube.scale.set(1, 1, .001);
    await say('Gus', 'Out of my pocket, and... unfold!', 'excited'); await micFold(1, 1300);
    const t1 = performance.now(), bag = ['Now we wait for it to warm up.', 'Turning the autotune dial. Click.', 'The little light is thinking about it.', 'Almost ready...'].sort(() => Math.random() - .5); let j = 0;
    while (!done && performance.now() - t1 < 120000 && SHOW.mode === 'day') { if (j < bag.length && performance.now() - t1 > j * 7000) await say('Gus', bag[j++], 'happy'); else await sleep(900); }
    GUS.faceToward(1, 2.18); await sleep(300); GUS.sit(1.62, 2.18, Math.PI / 2, .55); GUS.ukePlay = 'uke_g';
    WEN.sit(1.62, 1.72, Math.PI / 2, .55); await sleep(500);
    const hw0 = WEN.headWorld(), hg0 = GUS.headWorld(); micExtendTo((hw0.z + hg0.z) / 2 - .09 - .7 - .06); SFX.click && SFX.click();
    await say('Gus', 'Up it goes!', 'excited'); micGlow(done);
    SHOW.camLock = lock; micShot(lock); if (opts.after) opts.after(); return done;
  }
  await goTo(GUS, 'closetIn'); const T = REF.trunk; await GUS.walkPath([[T.x + .1, T.y - .47]]);
  await trunkOpen(GUS);
  // rummage, one hand down in the dark, until the singing is ready (two minutes at most)
  const t0 = performance.now(), bag = MIC_RUMMAGE.slice().sort(() => Math.random() - .5); let i = 0;
  const stopFeel = () => done || performance.now() - t0 > 120000 || SHOW.mode !== 'day';
  const feeling = trunkFeel(GUS, 1, stopFeel);
  while (!stopFeel()) {
    if (i < bag.length && performance.now() - t0 > i * 7000) await say('Gus', bag[i++], pickR(['thinking', 'silly', 'happy']));
    else await sleep(900);
  }
  await feeling; if (GUS.reach) GUS.reach.on = false;
  await trunkTake(GUS, 'autotune_mic', -1);
  if (done) await say('Gus', 'Found it! The autotune microphone!', 'excited', 'cheer');
  else await say('Gus', 'Found it! Oh no. Its batteries are flat. We will just play, then.', 'sorry');
  // back to the sofa: the stand goes between their seats, the pole slides up to their mouths, and they sit close
  await goTo(GUS, 'sofa2');
  const midY = 1.94; GUS.faceToward(3, midY); await sleep(300); GUS.play('reach'); await sleep(450);
  setItemAt(GUS, 'autotune_mic', 1.97, midY, 0, 0); MIC.out = true; micExtendTo(0, 10);
  GUS.faceToward(1, 2.18); await sleep(300); GUS.sit(1.62, 2.18, Math.PI / 2, .55); GUS.ukePlay = 'uke_g';
  await say('Gus', 'Scoot closer, big brother. It has to hear us both!', 'happy');
  WEN.sit(1.62, 1.72, Math.PI / 2, .55); await sleep(500);
  const hw = WEN.headWorld(), hg = GUS.headWorld(), mouthZ = (hw.z + hg.z) / 2 - .09;
  micExtendTo(mouthZ - .7 - .06); SFX.click && SFX.click();
  await say('Gus', 'Up it goes!', 'excited');
  micGlow(done);
  SHOW.camLock = lock; micShot(lock); if (opts.after) opts.after();
  return done;
}
// singing over: the stand folds down, and the mic goes into Gus's pocket until the trunk
async function micAway() {
  const it = ITEMS.autotune_mic; if (!it || !MIC.out) return;
  micGlow(false); await micExtendTo(0, 700);
  await micFold(0, 1200);                           // feet, pole and all fold right up into the microphone
  // Gus takes the little mic, and into his trouser pocket it goes (where it vanishes until he needs it again)
  const p0 = it.obj.getWorldPosition(V()); const top = V(0, 0, .74).applyMatrix4(it.obj.matrixWorld);
  const keepUke = GUS.ukePlay; GUS.ukePlay = null;
  GUS.reach2 = { side: -1, on: true, grip: .2, target: top, lean: .3 }; await sleep(800);      // (the ukulele stays in his other hand)
  it.obj.visible = false; it.holder = null; const pm = ITEMS.pocket_mic; if (pm) { pm.obj.visible = true; GUS.take('pocket_mic', -1); } GUS.reach2.grip = .8; await sleep(300);
  await toPocket(-1, () => { if (pm) { GUS.putBack('pocket_mic'); pm.obj.visible = false; } });
  if (GUS.reach2) GUS.reach2.on = false; GUS.ukePlay = keepUke;
  MIC.pocket = true; MIC.out = false;
}
// at the trunk: out of the pocket first (it appears in his hand), then into the trunk
async function micFromPocket() {
  const pm = ITEMS.pocket_mic; if (!pm || !MIC.pocket) return;
  await toPocket(-1, () => { pm.obj.visible = true; GUS.take('pocket_mic', -1); });
  if (GUS.reach2) GUS.reach2.on = false; await sleep(250);
}
// at the trunk: out of the pocket, back in its place
function micHome() {
  const it = ITEMS.autotune_mic; if (!it) return;
  const pm = ITEMS.pocket_mic; if (pm && GUS.holding[1] === 'pocket_mic' || pm && GUS.holding[-1] === 'pocket_mic') { GUS.putBack('pocket_mic'); pm.obj.visible = false; }
  it.obj.visible = true; if (it.holder) it.holder.dropRef('autotune_mic'); GUS.putBack('autotune_mic'); if (MIC.ext) MIC.ext.position.z = .7;
  if (MIC.stand) { MIC.stand.scale.set(1, 1, 1); MIC.stand.rotation.z = 0; } if (MIC.tube) MIC.tube.scale.set(1, 1, 1);
  micGlow(false); MIC.out = false; MIC.pocket = false;
}
function micShot(lock) { if (lock && store.get('cam', 'director') === 'director') DIRECTOR.set(V(2.95, 1.95, 1.15), V(1.65, 1.95, .9), true); }
// ---- the pocket autotune microphone: for songs sung standing up (no ukuleles, so Gus holds it) ----
function buildPocketMic(tx, ty) {
  const g = new THREE.Group(); g.name = 'Pocket_Mic';
  const black = new THREE.MeshStandardMaterial({ color: '#1c1d21', roughness: .5, metalness: .3 });
  const h = new THREE.Mesh(new THREE.CylinderGeometry(.013, .009, .1, 12), black); h.rotation.x = Math.PI / 2; h.position.z = .05; g.add(h);
  const gr = new THREE.Mesh(new THREE.SphereGeometry(.026, 18, 12), new THREE.MeshStandardMaterial({ color: '#d8dbe0', metalness: .9, roughness: .45 })); gr.position.z = .118; g.add(gr);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.0145, .0035, 8, 20), new THREE.MeshStandardMaterial({ color: '#4ff0ff', emissive: '#4ff0ff', emissiveIntensity: .2 })); ring.position.z = .095; g.add(ring); MIC.ring2 = ring;
  g.position.set(tx, ty, .05); g.visible = false; COLL.bedroom.add(g);
  regItem('pocket_mic', g, 'the pocket autotune microphone');
}
// out of Gus's pocket, held up between their mouths (toward the camera) while the song is made.
// `state()` says how the singing is coming along: 'pending' (still being made: keep chatting, the light stays off),
// 'ready' (every line made: the light comes on) or 'failed' (the pitch-shifted singing could not be made).
// resolves 'ready' or 'spoken' (the batteries are dead: a spoken-word version instead)
const MIC_CHATTER = [['Gus', 'Testing, testing. One, two, three!', 'excited'], ['Wendell', 'Is it switched on?', 'thinking'], ['Gus', 'It is warming up. Our autotune microphone is very fussy.', 'happy'],
  ['Wendell', 'A fussy microphone. Just what we needed.', 'prim'], ['Gus', 'The little light is still thinking about it.', 'happy'], ['Gus', 'Ahem. Me me me me meee!', 'silly'],
  ['Wendell', 'Do microphones need a cup of tea to get going? I know I do.', 'prim'], ['Gus', 'Maybe it needs a pep talk. You can do it, microphone!', 'excited'],
  ['Wendell', 'While we wait: a good song needs a good breath. In through the nose.', 'happy'], ['Gus', 'And out through the... ears?', 'silly'], ['Wendell', 'The mouth, Gus. The mouth.', 'prim'],
  ['Gus', 'I am going to sing so high, Mr. Fennimore will do a loop.', 'excited'], ['Wendell', 'And I shall sing low and dignified, like a cello.', 'happy'],
  ['Gus', 'Is it ready? Is it ready? Not yet.', 'excited'], ['Wendell', 'Patience is part of the music, little brother.', 'happy'], ['Gus', 'Hum along with me while we wait. Hmm hmm hmmm.', 'silly'],
  ['Wendell', 'Hmm hmm hmmm. Rather catchy, actually.', 'happy'], ['Gus', 'Nearly there. I can feel it in my buttons.', 'excited']];
async function micInHand(state, cam) {
  const say = async (who, text, e = 'happy') => { const L = guardLine({ who, say: text, e }, null); if (L) await performLine(L); };
  const it = ITEMS.pocket_mic;
  if (!it) { const t0 = performance.now(); while (state() === 'pending' && performance.now() - t0 < 300000) await sleep(300); return state() === 'ready' ? 'ready' : 'spoken'; }
  // the hand nearer his brother, so the mic goes up between them easily (whatever was in that hand is set down first)
  const hw = WEN.headWorld(), near = sd => { const g = root.worldToLocal(GUS.arm[sd].grip.getWorldPosition(V())); return Math.hypot(g.x - hw.x, g.y - hw.y); };
  let side = near(1) <= near(-1) ? 1 : -1;
  if (GUS.holding[side]) await setDownHeld(GUS);
  if (GUS.holding[side]) side = -side;
  await say('Gus', pickR(['Wait! My pocket autotune microphone!', 'Hold on. Singing needs the pocket autotune microphone!']), 'excited');
  await toPocket(side, () => { it.obj.visible = true; GUS.take('pocket_mic', side); });      // hand to his trouser pocket, and out it comes
  // held up between their two mouths, a little toward the camera
  // (while they sing it drifts a little toward whoever is singing: MIC.leanS, -1 Wendell .. +1 Gus, plus a tiny hand wobble)
  const mouths = () => { const a = WEN.headWorld(), b = GUS.headWorld(), t = performance.now() / 1000, m = a.lerp(b, .5 + .2 * (MIC.leanS || 0)); m.z -= .1 - .008 * Math.sin(t * 1.7) * (MIC.leanS != null ? 1 : 0);
    if (cam) { const d = cam.clone().sub(m).setZ(0); if (d.lengthSq() > 1e-6) m.addScaledVector(d.normalize(), .14 + .14 * (1 + Math.min(0, MIC.leanS ?? 0))); } return m; };   // (out in front of their faces: further out when it isn't leaning to Wendell, so it never ends up inside Gus's big head)
  MIC.stopHold = steerHeld(GUS, 'pocket_mic', V(0, 0, .118), mouths, .5, .25);   // (only a little lean, so his big head stays clear of the mic)
  MIC.ring2.material.emissiveIntensity = .2;
  // keep chatting (never the same line twice in a row) for as long as the singing is still being made: the light stays off until all of it is ready
  const t0 = performance.now(); let i = 0, lastSay = 0;
  while (state() === 'pending' && performance.now() - t0 < 300000 && SHOW.mode === 'day') {
    if (performance.now() - lastSay > 5500) { const [w, t, e] = MIC_CHATTER[i % MIC_CHATTER.length]; i++; await say(w, t, e); lastSay = performance.now(); MIC.ring2.material.emissiveIntensity = .2 + .25 * (i % 2); }
    else await sleep(400);
  }
  if (state() === 'ready') { MIC.ring2.material.emissiveIntensity = 2.2; SFX.click && SFX.click(); await say('Gus', 'There! The light is on. Ready!', 'excited'); return 'ready'; }
  // the pitch-shifted singing could not be made: wait a little more, and make sure the voices themselves still work
  MIC.ring2.material.emissiveIntensity = .2;
  await say('Gus', 'Hmm. The light is flickering.', 'thinking');
  const t1 = performance.now(); while (state() !== 'ready' && performance.now() - t1 < 15000) await sleep(400);
  if (state() === 'ready') { MIC.ring2.material.emissiveIntensity = 2.2; await say('Gus', 'There it goes! Ready!', 'excited'); return 'ready'; }
  let voicesOK = !KOKO.use();     // (with no Kokoro, the phone's own voices carry on as usual)
  if (KOKO.use()) { try { voicesOK = !!(await Promise.race([KOKO.make('ready', KOKO.specForLine({ who: 'Gus', say: 'ready' }), KOKO.talkRate(), 2), sleep(20000).then(() => null)])); } catch { voicesOK = false; } }
  diag(voicesOK ? 'Singing: the autotune singing could not be made, so this one is a spoken-word version' : 'Singing: the voices are struggling too, so a spoken-word version with the plain voices');
  await say('Gus', pickR(['Oh no. The batteries are dead! Let us do a spoken word version instead.', 'Aw, the batteries are dead. We will have to do a spoken word version!']), 'sorry');
  await micPocket();      // back into his pocket it goes
  await say('Wendell', 'Like a couple of cool beatniks.', 'happy');
  return 'spoken';
}
async function micPocket() {
  const it = ITEMS.pocket_mic; if (!it) return;
  if (MIC.stopHold) { MIC.stopHold(); MIC.stopHold = null; }
  for (const k of ['reach', 'reach2']) if (GUS[k]) GUS[k].on = false;
  MIC.ring2 && (MIC.ring2.material.emissiveIntensity = .2);
  const side = GUS.holding[1] === 'pocket_mic' ? 1 : GUS.holding[-1] === 'pocket_mic' ? -1 : 0;
  if (side && SHOW.mode === 'day') await toPocket(side, () => { GUS.putBack('pocket_mic'); it.obj.visible = false; });     // hand to his trouser pocket: in it goes, and it vanishes
  else { if (it.holder) it.holder.putBack('pocket_mic'); it.obj.visible = false; }
  for (const k of ['reach', 'reach2']) if (GUS[k]) GUS[k].on = false;
}
