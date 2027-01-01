// ============================================================================
// THE SECRET LAIR (and the root cellar just past it)
// Wendell tips back the little wooden beaver bookend; the whole built-in bookcase sinks into the floor until its
// top is flush with it. They step on, Wendell presses the button that was hidden behind the shelves, and down
// they go. In the shaft: a static close shot in near darkness, with a thin band of light sweeping up past them
// again and again (they're falling past the lights), and a bit of a rattle. Then the lair (lairbuild.js, built
// from Stephen's picture of it): their costumes, their super motorcycle, the giant jar, the trophies, the giant
// beaver nickel... none of which they ever mention properly, because they only came down for potatoes.
// It's only built (once) and drawn when they go down there.
// ============================================================================
const LAIR = { on: false, built: false, group: null, ride: false, bc: null, saved: null };
const LAIR_O = V(60, 0, 0);                                         // the lair's own origin, far from the flat (its floor is at z = 0)
const LP = (x, y) => [LAIR_O.x + x, LAIR_O.y + y];                // a floor spot in the lair (lairbuild.js coordinates)
const LP3 = (x, y, z) => V(LAIR_O.x + x, LAIR_O.y + y, LAIR_O.z + z);
const BOOKCASE = { x0: 4.09, x1: 4.45, y0: .15, y1: 1.35, top: 2.6, xc: 4.27 };
function lairPreload() {
  if (!LAIR.built) { const g = lairGroup(); try { buildLairScene(g); LAIR.built = true; diag('Lair built'); } catch (e) { diag('Lair could not be built: ' + e.message); } }
  return Promise.resolve(LAIR.built);
}
function lairGroup() {
  if (LAIR.group) return LAIR.group;
  const g = new THREE.Group(); g.name = 'Lair'; g.visible = false; g.position.copy(LAIR_O); root.add(g); LAIR.group = g;
  // an open bag of potatoes in the cellar, potatoes showing at the top
  const bag = new THREE.Group(); bag.name = 'Potato_Bag';
  const { ctx: c, tex } = canvasTex(256, 128); c.fillStyle = '#b28a5a'; c.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 256; i += 4) { c.fillStyle = 'rgba(80,55,30,.18)'; c.fillRect(i, 0, 1.5, 128); c.fillRect(0, i, 256, 1.5); }
  c.fillStyle = '#4a2e14'; c.font = 'bold 34px Georgia, serif'; c.textAlign = 'center'; c.fillText('POTATOES', 128, 76);
  const burlap = new THREE.MeshStandardMaterial({ map: tex, roughness: 1, side: THREE.DoubleSide }), potM = new THREE.MeshStandardMaterial({ color: '#a87a45', roughness: .9 });
  const sackM = new THREE.Mesh(new THREE.CylinderGeometry(.2, .23, .42, 18, 1, true), burlap); sackM.rotation.x = Math.PI / 2; sackM.position.z = .21; bag.add(sackM);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(.2, .03, 6, 18), burlap); lip.position.z = .42; bag.add(lip);
  for (let k = 0; k < 9; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.05, 9, 7), potM); p.scale.set(1.25, 1, .8); const a = k * 2.4; p.position.set(Math.cos(a) * .1 * (k % 3) / 2, Math.sin(a) * .1 * (k % 3) / 2, .37 + (k % 2) * .02); bag.add(p); }
  bag.position.set(6.6, 4.95, 0); g.add(bag); LAIR.bag = bag;
  return g;
}
// the lift doors in the lair: slide open or shut
function lairDoors(open, ms = 1400) {
  const E = LB.elev; if (!E || !E.doors) return Promise.resolve(); liftPlay('door', { vol: open ? .85 : .55 });
  const from = E.doors.map(d => d.position.x), t0 = performance.now();
  return new Promise(res => { const k = () => { const u = Math.min(1, (performance.now() - t0) / ms), e = u * u * (3 - 2 * u);
    E.doors.forEach((d, i) => { d.position.x = from[i] + ((open ? d.userData.open : d.userData.closed) - from[i]) * e; }); if (u < 1) requestAnimationFrame(k); else res(); }; k(); });
}
// ---- the cavern: everything heard down here rings round a huge stone hall, and water drips from the roof ----
const CAVE = { send: null, drip: 0 };
function caveIR(sec = 4.2) {
  const sr = AC.sampleRate, n = Math.floor(sr * sec), b = AC.createBuffer(2, n, sr);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0;
    for (let i = 0; i < n; i++) { const t = i / sr, w = Math.random() * 2 - 1; lp += (w - lp) * (.18 + .5 * Math.exp(-t * 1.5)); d[i] = lp * Math.exp(-t * 1.55) * (t < .012 ? t / .012 : 1); }
    for (const [ms, a] of [[37, .5], [61, .38], [93, .3], [131, .24], [187, .18], [241, .14]]) { const k = Math.floor(ms / 1000 * sr * (ch ? 1.07 : 1)); if (k < n) d[k] += a * (ch ? -1 : 1); } }
  return b;
}
function caveFx(on) {
  if (typeof AC === 'undefined' || !AC || !master || !masterLim) return;
  if (!CAVE.send) { const send = AC.createGain(), pre = AC.createDelay(.2), cv = AC.createConvolver(), lp = AC.createBiquadFilter(), wet = AC.createGain();
    send.gain.value = 0; pre.delayTime.value = .045; cv.buffer = caveIR(); lp.type = 'lowpass'; lp.frequency.value = 3200; wet.gain.value = .9;
    master.connect(send); send.connect(pre); pre.connect(cv); cv.connect(lp); lp.connect(wet); wet.connect(masterLim); CAVE.send = send; }
  const t = AC.currentTime; CAVE.send.gain.cancelScheduledValues(t); CAVE.send.gain.setValueAtTime(CAVE.send.gain.value, t); CAVE.send.gain.linearRampToValueAtTime(on ? .55 : 0, t + (on ? .6 : 1.2));
  clearTimeout(CAVE.drip); if (on) caveDrip();
}
// one water drop: a tiny tick, then the little rising 'plink' of a bubble, somewhere off to one side
function caveDrip() {
  CAVE.drip = setTimeout(caveDrip, 1400 + Math.random() * 4200);
  if (!LAIR.saved || !LAIR.group || !LAIR.group.visible || !AC) return;
  try { const t = AC.currentTime + .02, o = AC.createOscillator(), g = AC.createGain(), p = AC.createStereoPanner ? AC.createStereoPanner() : null, f0 = 700 + Math.random() * 900, v = .05 + Math.random() * .07;
    o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * (1.9 + Math.random() * .8), t + .06);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0005, t + .09);
    o.connect(g); if (p) { p.pan.value = Math.random() * 1.6 - .8; g.connect(p); p.connect(sfxGain); } else g.connect(sfxGain); o.start(t); o.stop(t + .12);
    if (Math.random() < .35) { const o2 = AC.createOscillator(), g2 = AC.createGain(), t2 = t + .18 + Math.random() * .25, f2 = f0 * 1.3; o2.frequency.setValueAtTime(f2, t2); o2.frequency.exponentialRampToValueAtTime(f2 * 2, t2 + .05);
      g2.gain.setValueAtTime(0, t2); g2.gain.linearRampToValueAtTime(v * .5, t2 + .004); g2.gain.exponentialRampToValueAtTime(.0005, t2 + .07); o2.connect(g2); g2.connect(p || sfxGain); o2.start(t2); o2.stop(t2 + .1); }
  } catch {}
}
// ---- the flat hides, the lair (or the shaft) shows; every other light goes dark until they come back ----
function lairDark(on) {
  if (on && !LAIR.saved) {
    const s = LAIR.saved = { vis: {}, lights: [], bg: scene.background && scene.background.clone(), fog: scene.fog, env: scene.environment }; scene.environment = null;
    for (const k of ['arch', 'ext', 'living', 'kitchen', 'bedroom', 'bath', 'props', 'light']) { s.vis[k] = COLL[k].visible; COLL[k].visible = false; }
    scene.traverse(o => { if (o.isLight && !lairOwns(o)) { s.lights.push([o, o.intensity]); o.intensity = 0; } });
    const sky = scene.getObjectByName('Sky_Backdrop'); if (sky) { s.sky = sky.visible; sky.visible = false; }
    scene.background = new THREE.Color('#030308'); scene.fog = null; caveFx(true);
  } else if (!on && LAIR.saved) {
    const s = LAIR.saved; LAIR.saved = null;
    for (const k in s.vis) COLL[k].visible = s.vis[k];
    for (const [o, i] of s.lights) o.intensity = i;
    const sky = scene.getObjectByName('Sky_Backdrop'); if (sky && s.sky !== undefined) sky.visible = s.sky;
    if (s.bg) scene.background = s.bg; scene.fog = s.fog; scene.environment = s.env; applyLight(); caveFx(false);
  }
}
function lairOwns(o) { for (let p = o; p; p = p.parent) if (p === LAIR.group || p === LAIR.shaft) return true; return false; }
// ---- the bookcase lift ----
function bookcaseParts() {
  if (LAIR.bc) return LAIR.bc;
  const B = BOOKCASE, out = [], box = new THREE.Box3(), inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  for (const k of ['living', 'props']) for (const o of COLL[k].children) {
    if (o.name === 'Lair_Button' || o.isLight) continue;
    box.setFromObject(o); if (box.isEmpty()) continue; box.applyMatrix4(inv);
    if (box.min.x > B.x0 - .05 && box.max.x < B.x1 + .05 && box.min.y > B.y0 - .05 && box.max.y < B.y1 + .05 && box.max.z > .05) out.push({ o, z0: o.position.z });
  }
  return LAIR.bc = { parts: out, fish0: REF.fishCenter ? REF.fishCenter[2] : 0, dz: 0 };
}
function bookcaseTo(dz) {
  const bc = bookcaseParts(); bc.dz = dz;
  for (const p of bc.parts) p.o.position.z = p.z0 + dz;
  if (REF.fishCenter) REF.fishCenter[2] = bc.fish0 + dz;
  if (REF.bowlLight) REF.bowlLight.position.z = bc.fish0 + dz + .22;
  if (LAIR.hole) LAIR.hole.visible = dz < -BOOKCASE.top - .02;
}
function bookcaseMove(dz1, ms, riders = []) {
  const bc = bookcaseParts(), dz0 = bc.dz, t0 = performance.now(), rz = riders.map(p => p.root.position.z - dz0);
  return new Promise(res => { const k = () => { const u = Math.min(1, (performance.now() - t0) / ms), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, dz = dz0 + (dz1 - dz0) * e;
    bookcaseTo(dz); riders.forEach((p, i) => { p.root.position.z = rz[i] + dz; }); if (u < 1) requestAnimationFrame(k); else res(); }; k(); });
}
// the beaver bookend (the lever), the button hidden behind the shelves, and the dark of the hole
function buildLairBits() {
  if (LAIR.beaver) return;
  const wood = new THREE.MeshStandardMaterial({ color: '#8a5a2b', roughness: .7 }), dark = new THREE.MeshStandardMaterial({ color: '#4b2e15', roughness: .8 });
  const bv = new THREE.Group(); bv.name = 'Beaver_Bookend';
  const pivot = new THREE.Group(); bv.add(pivot);       // tips back about its tail end
  const body = new THREE.Mesh(new THREE.SphereGeometry(.045, 16, 12), wood); body.scale.set(1.25, .85, .9); body.position.set(0, 0, .045); pivot.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.03, 14, 10), wood); head.position.set(-.055, 0, .075); pivot.add(head);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.009, 8, 6), dark); nose.position.set(-.084, 0, .078); pivot.add(nose);
  const teeth = new THREE.Mesh(new THREE.BoxGeometry(.004, .012, .01), new THREE.MeshStandardMaterial({ color: '#f4ead2' })); teeth.position.set(-.08, 0, .062); pivot.add(teeth);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.0045, 8, 6), dark); e.position.set(-.075, s * .014, .088); pivot.add(e); const ear = new THREE.Mesh(new THREE.SphereGeometry(.008, 8, 6), wood); ear.position.set(-.045, s * .022, .1); pivot.add(ear); }
  const tail = new THREE.Mesh(new THREE.BoxGeometry(.075, .045, .008), dark); tail.position.set(.07, 0, .006); pivot.add(tail);
  const base = new THREE.Mesh(new THREE.BoxGeometry(.16, .1, .01), wood); base.position.z = .005; bv.add(base);
  bv.position.set(BOOKCASE.xc + .02, .62, .955); COLL.props.add(bv); LAIR.beaver = pivot;
  // the call button, on the wall behind the shelves
  const btn = new THREE.Group(); btn.name = 'Lair_Button';
  const plate = new THREE.Mesh(new THREE.BoxGeometry(.012, .11, .16), new THREE.MeshStandardMaterial({ color: '#b8893a', metalness: .9, roughness: .35 })); btn.add(plate);
  const red = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .018, 20), new THREE.MeshStandardMaterial({ color: '#d0262a', emissive: '#5a0000', roughness: .4 })); red.rotation.z = Math.PI / 2; red.position.x = -.012; btn.add(red); LAIR.red = red;
  btn.position.set(BOOKCASE.x1 - .006, .75, 1.08); COLL.living.add(btn);
  // the hole, once the platform goes on down below the floor
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(BOOKCASE.x1 - BOOKCASE.x0, BOOKCASE.y1 - BOOKCASE.y0), new THREE.MeshBasicMaterial({ color: '#050505' }));
  hole.position.set(BOOKCASE.xc, (BOOKCASE.y0 + BOOKCASE.y1) / 2, .002); hole.visible = false; COLL.living.add(hole); LAIR.hole = hole;
}
// the lift's own sounds (Stephen's mix: a real elevator travelling, with a futuristic hum under it; and a muffled bell)
const LIFT_SND = {};
function liftBuf(name) { if (typeof AC === 'undefined' || !AC) return Promise.resolve(null); if (!LIFT_SND[name]) LIFT_SND[name] = fetch(`sounds/lift-${name}.m4a`).then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).catch(() => null); return LIFT_SND[name]; }
async function liftPlay(name, { loop = false, vol = .8 } = {}) {
  const b = await liftBuf(name); if (!b || !AC) return null;
  const src = AC.createBufferSource(), g = AC.createGain(); src.buffer = b; src.loop = loop; if (loop) { src.loopStart = 1.2; src.loopEnd = 13.8; }
  g.gain.value = vol; src.connect(g).connect(sfxGain); src.start(); return { src, g };
}
function liftStop(h, fade = .9) { if (!h || !AC) return; try { const t = AC.currentTime; h.g.gain.cancelScheduledValues(t); h.g.gain.setValueAtTime(h.g.gain.value, t); h.g.gain.linearRampToValueAtTime(0, t + fade); h.src.stop(t + fade + .05); } catch {} }
const lairRumble = (s = 3) => { try { noise(s, .22, 0, 150, 'lowpass'); tone(42, s, 'sawtooth', .05, 0, sfxGain, 38); } catch {} };
const lairDing = () => { try { tone(1318, .5, 'sine', .09); tone(1046, .7, 'sine', .08, .18); } catch {} };
function walkRaw(p, pts) { return new Promise(res => { if (p.posture !== 'stand') p.stand(); p.endMove(); p.move = { pts, i: 0, resolve: res, t0: performance.now(), best: 1e9 }; }); }
function setHeading(p, h) { p.heading = p.headingTarget = h; }
// ---- the shaft: a dark, open-fronted box far from anywhere, a slit of light sweeping past them ----
function buildShaft() {
  if (LAIR.shaft) return LAIR.shaft;
  const g = new THREE.Group(); g.name = 'Lift_Shaft'; g.visible = false; root.add(g); LAIR.shaft = g;
  const C = LAIR.shaftAt = V(-60, 0, 0), m = new THREE.MeshStandardMaterial({ color: '#2a2a30', roughness: .95 });
  const wall = (w, h, x, y, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(C.x + x, C.y + y, C.z + z); p.rotation.set(Math.PI / 2, ry, 0); g.add(p); };
  wall(1.7, 6, 0, .55, 2, 0);                         // back
  wall(1.3, 6, -.85, 0, 2, Math.PI / 2); wall(1.3, 6, .85, 0, 2, -Math.PI / 2);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.3), m); fl.position.set(C.x, C.y, .001); g.add(fl);
  // the slit: a spotlight that throws a thin horizontal line of light
  const { ctx: c, tex } = canvasTex(256, 256); c.fillStyle = '#000'; c.fillRect(0, 0, 256, 256); const gr = c.createLinearGradient(0, 118, 0, 138); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 118, 256, 20);
  const sp = new THREE.SpotLight('#ffe7bd', 0, 6, .75, .1, 0); sp.map = tex; sp.castShadow = true; sp.shadow.mapSize.set(512, 512); g.add(sp, sp.target); LAIR.slit = sp;
  const dim = new THREE.HemisphereLight('#3a4a7a', '#000000', .06); g.add(dim);
  return g;
}
async function shaftRide(dir, waitFor, minMs = 7000) {
  buildShaft(); const g = LAIR.shaft, C = LAIR.shaftAt, sp = LAIR.slit;
  lairDark(true); if (LAIR.group) LAIR.group.visible = false; g.visible = true;
  // side by side, facing the camera
  for (const [p, x] of [[WEN, -.3], [GUS, .3]]) { p.endMove(); p.stand(); p.root.position.set(C.x + x, C.y, 0); setHeading(p, 0); p.look = null; }
  WEN.look = GUS; GUS.look = WEN;
  const top = 1.42, bot = .62, mid = (top + bot) / 2, needH = top - bot + .1, needW = 1.05;
  const tv = Math.tan(camera.fov * Math.PI / 360), th = tv * camera.aspect, d = Math.max(needH / 2 / tv, needW / 2 / th);
  const camP = V(C.x, C.y - d, mid), camL = V(C.x, C.y, mid);
  SHOW.camLock = true; DIRECTOR.set(camP.clone(), camL.clone(), true);
  let done = !waitFor; if (waitFor) Promise.resolve(waitFor).then(() => { done = true; }, () => { done = true; });
  const t0 = performance.now(), period = 1100, sweep = 800;
  let lookT = 0;
  await new Promise(res => {
    const k = () => {
      const t = performance.now() - t0, ph = t % period, u = ph / sweep;
      // the band: a horizontal slit, moving up (going down) or down (going up), off between passes
      if (u <= 1) { const z = dir > 0 ? bot - .3 + u * (top - bot + .7) : top + .3 - u * (top - bot + .7); sp.position.set(C.x, C.y - 1.3, z); sp.target.position.set(C.x, C.y + .6, z); sp.intensity = 14; }
      else sp.intensity = 0;
      // a rattly ride
      const j = .006, jx = Math.sin(t * .031) * j + Math.sin(t * .077) * j * .6, jz = Math.sin(t * .043 + 1) * j + Math.sin(t * .11) * j * .5;
      DIRECTOR.set(camP.clone().add(V(jx, 0, jz)), camL.clone().add(V(jx * 1.5, 0, jz * 1.5)), true);
      if (t - lookT > 2200) { lookT = t; const r = Math.random(); WEN.look = r < .5 ? GUS : null; GUS.look = r < .5 ? WEN : (Math.random() < .5 ? WEN : null); }
      if ((t > minMs && done) || t > 90000) { sp.intensity = 0; return res(); }
      requestAnimationFrame(k);
    };
    k();
  });
  g.visible = false;
}
// ---- the whole trip: called from the potato skit ----
const lairQ = k => { try { return new URLSearchParams(location.search).has(k); } catch { return false; } };
async function lairTrip() {
  if (lairQ('skipLair')) { basketPotatoes(4); return; }       // testing: ?skipLair=1 skips the trip itself
  const say = async (who, text, e = 'happy', g = null) => { const L = guardLine({ who, say: text, e, g }, null); if (L) { SHOW.camLock = true; await performLine(L); } };
  const shot = (p, l, cut = true) => { SHOW.camLock = true; DIRECTOR.set(V(...p), V(...l), cut); };
  buildLairBits(); lairGroup(); const loaded = lairPreload(); for (const n of ['down', 'up', 'bell', 'door']) liftBuf(n);
  await Promise.all([WEN.holding[1] === 'potato_basket' || WEN.holding[-1] === 'potato_basket' ? null : putAwayHeld(WEN), sleep(300).then(() => putAwayHeld(GUS))]);   // Wendell keeps the potato basket
  LAIR.ride = true;
  try {
    // 1. the bookcase
    await Promise.all([goTo(WEN, 'shelf'), sleep(700).then(() => goTo(GUS, 'shelf'))]);
    await Promise.all([walkRaw(GUS, [[3.97, .3]]), walkRaw(WEN, [[3.92, .95]])]);
    WEN.faceToward(BOOKCASE.xc, .62); GUS.faceToward(BOOKCASE.xc, .6);
    const B = BOOKCASE; shot([3.15, 2.3, 2.2], [4.2, .85, .8]);
    await say('Wendell', 'Right. The beaver.', 'thinking');
    WEN.reach2 = { side: -1, on: true, grip: .6, target: RW(V(B.xc - .03, .62, 1.04)), lean: .25 }; await sleep(700);
    { const t0 = performance.now(); await new Promise(r => { const k = () => { const u = Math.min(1, (performance.now() - t0) / 500); LAIR.beaver.rotation.y = -.5 * u; if (u < 1) requestAnimationFrame(k); else r(); }; k(); }); }
    SFX.click(); if (WEN.reach2) WEN.reach2.on = false; await sleep(400);
    lairRumble(4); await bookcaseMove(-B.top + .004, 4200);
    LAIR.beaver.rotation.y = 0;
    await say('Gus', pickR(['Going down!', 'I love this bit!']), 'excited', 'jump');
    // 2. on they step
    await Promise.all([walkRaw(GUS, [[B.xc, .5]]), sleep(500).then(() => walkRaw(WEN, [[B.xc, 1.0]]))]);
    for (const p of [WEN, GUS]) { p.root.position.z = .004; setHeading(p, -Math.PI / 2); }
    await say('Wendell', 'Cellar, please.', 'prim');
    WEN.faceToward(B.x1, .75); WEN.reach2 = { side: -1, on: true, grip: .2, point: true, target: RW(V(B.x1 - .03, .75, 1.08)), lean: .2 }; await sleep(650);
    LAIR.red.position.x = -.004; SFX.click(); await sleep(300); LAIR.red.position.x = -.012; if (WEN.reach2) WEN.reach2.on = false;
    setHeading(WEN, -Math.PI / 2); await sleep(400);
    LAIR.snd = await liftPlay('down', { loop: true }); await bookcaseMove(-B.top - 2.2, 3600, [WEN, GUS]);
    // 3. the shaft (the lair finishes loading while they ride)
    await shaftRide(1, loaded, 6500);
    await say('Gus', pickR(['Whee!', 'My tummy went upside down!']), 'excited');
    if (LAIR.built) await lairVisit(say, shot);
    else { await say('Wendell', 'Hmm. The lights are out down there. We will try again tomorrow.', 'worried'); }
    // 4. back up
    await shaftRide(-1, null, 6500);
    lairDark(false);
    for (const [p, y] of [[GUS, .5], [WEN, 1.0]]) { p.endMove(); p.root.position.set(B.xc, y, -2.2 + .004); setHeading(p, -Math.PI / 2); }
    shot([3.15, 2.3, 2.2], [4.2, .85, .8]);
    await bookcaseMove(-B.top + .004, 3600, [WEN, GUS]); liftStop(LAIR.snd, .5); LAIR.snd = null; liftPlay('bell');
    for (const p of [WEN, GUS]) p.root.position.z = 0;
    await Promise.all([walkRaw(GUS, [[3.97, .3]]), walkRaw(WEN, [[3.92, .95]])]);
    lairRumble(4); await bookcaseMove(0, 4200);
    WEN.look = GUS; GUS.look = WEN;
  } finally {
    LAIR.ride = false; liftStop(LAIR.snd); LAIR.snd = null; lairDark(false); if (LAIR.group) LAIR.group.visible = false; if (LAIR.shaft) LAIR.shaft.visible = false;
    if (LAIR.bc && LAIR.bc.dz !== 0) bookcaseTo(0); if (LAIR.beaver) LAIR.beaver.rotation.y = 0;
    for (const p of [WEN, GUS]) if (Math.abs(p.root.position.x) > 30 || p.root.position.z !== 0) { p.endMove(); p.root.position.set(p === WEN ? 3.75 : 3.55, p === WEN ? 1.05 : .5, 0); }
    SHOW.camLock = false;
  }
}
// the lair itself: out of the lift, past everything, into the cellar, and back
async function lairVisit(say, shot) {
  lairDark(true); LAIR.group.visible = true;
  const E = LB.elev; E.doors.forEach(d => { d.position.x = d.userData.closed; });
  for (const [p, dx] of [[WEN, -.3], [GUS, .3]]) { p.endMove(); p.stand(); const [x, y] = LP(E.x + dx, E.y + .1); p.root.position.set(x, y, 0); setHeading(p, 0); p.look = null; }
  let camP = null, look = null, alive = true;
  const cam = (p, l) => { camP = LP3(...p); look = LP3(...l); shot(camP.toArray(), look.toArray()); };
  const follow = () => { if (!alive) return; if (camP && LAIR.follow) { const m = WEN.headWorld().add(GUS.headWorld()).multiplyScalar(.5); m.z = Math.max(1.1, m.z); look.lerp(m, .04); DIRECTOR.set(camP.clone(), look.clone(), false); } requestAnimationFrame(follow); };
  const both = (w, g, gap = 400) => Promise.all([walkRaw(WEN, w.map(q => LP(...q))), sleep(gap).then(() => walkRaw(GUS, g.map(q => LP(...q))))]);
  const faceBoth = (x, y) => { WEN.faceToward(...LP(x, y)); GUS.faceToward(...LP(x, y)); };
  try {
    // the doors open on the lair
    cam([-2.2, 3.0, 2.0], [-4.6, 6.2, 1.25]); liftStop(LAIR.snd, .6); LAIR.snd = null; await sleep(500); liftPlay('bell'); await sleep(700); await lairDoors(true);
    await both([[-4.75, 5.0]], [[-4.25, 4.8]], 250);
    // the whole lair, from up high
    LAIR.follow = true; cam([.4, -1.3, 3.9], [-2.5, 5.2, 1.6]); follow();
    lairDoors(false);
    await both([[-3.2, 4.0], [-1.5, 3.7]], [[-3.0, 3.5], [-1.2, 3.15]]);
    faceBoth(.3, 6.0);
    await say('Gus', 'Is that our super motorcycle? With the giant jar in the sidecar?', 'excited', 'point');
    await say('Wendell', 'Probably. Mind you don\'t trip on it.', 'thinking');
    await both([[1.0, 3.9], [2.3, 6.6]], [[1.0, 3.4], [2.0, 5.95]]);
    LAIR.follow = false; cam([1.0, 4.4, 1.75], [3.3, 8.2, 1.35]); faceBoth(3.5, 8.4);
    await say('Wendell', 'Oh, my. I forgot we had all this stuff!', 'surprised', 'adjust_glasses');
    await say('Gus', 'Our costumes! Mine still has the cape.', 'excited', 'point');
    await say('Wendell', 'Yes. Very nice. Potatoes are this way.', 'prim');
    LAIR.follow = true; cam([.4, -1.3, 3.9], [2.5, 5.0, 1.4]);
    await both([[3.4, 5.3], [4.2, 4.5]], [[3.0, 4.9], [3.9, 4.0]]);
    LAIR.follow = false; cam([2.0, -.6, 2.0], [3.7, 3.4, 1.7]); faceBoth(3.3, 1.9);
    await say('Gus', 'And a really, really big nickel! With a beaver!', 'surprised', 'point');
    await say('Wendell', 'Mm. Potatoes, Gus.', 'prim');
    cam([3.1, 3.0, 1.8], [6.4, 4.6, 1.2]);
    await both([[5.25, 4.95], [6.1, 4.35]], [[5.3, 4.5], [6.12, 4.88]], 200);
    WEN.faceToward(...LP(6.12, 4.88)); GUS.faceToward(...LP(6.6, 4.95));
    await say('Wendell', 'There is the bag. Four nice ones, please, Gus.', 'happy');
    const count = ['One potato,', 'two potato,', 'three potato,', 'four!'];
    for (let k = 0; k < 4; k++) {
      GUS.faceToward(...LP(6.6, 4.95)); GUS.play('reach'); await sleep(450);
      GUS.faceToward(...LP(6.1, 4.35)); GUS.play('reach'); await sleep(350); basketPotatoes(k + 1); SFX.click();
      await say('Gus', count[k], k === 3 ? 'excited' : 'happy');
    }
    await say('Wendell', 'Splendid. Shepherd\'s pie is saved.', 'happy');
    // and back to the lift
    LAIR.follow = true; cam([.4, -1.3, 3.9], [2.0, 4.5, 1.4]);
    await both([[5.2, 4.9], [3.8, 4.3], [0.5, 3.6], [-3.2, 4.2], [-4.6, 5.0]], [[5.3, 4.4], [3.6, 3.9], [0.8, 3.2], [-3.0, 3.7], [-4.2, 4.7]]);
    await say('Gus', pickR(['Bye, giant nickel!', 'Bye, costumes! See you next time we run out of potatoes!']), 'happy', 'wave');
    LAIR.follow = false; cam([-2.2, 3.0, 2.0], [-4.6, 6.2, 1.25]); await lairDoors(true);
    await both([[-4.85, 6.4]], [[-4.3, 6.5]], 300);
    for (const p of [WEN, GUS]) setHeading(p, 0);
    await sleep(400); await lairDoors(false); LAIR.snd = await liftPlay('up', { loop: true }); await sleep(500);
  } finally { alive = false; LAIR.follow = false; LAIR.group.visible = false; }
}

// ---- the potato basket: in the bottom cupboard by the sink (the foil cupboard), carried by its handle ----
// the potato basket: a small oval willow hand basket. Flared woven sides over upright stakes, a cane-wrapped rim,
// a foot ring, and a tall bentwood handle with a spiral binding, lashed to the rim at each end
function basketWeaveTex() {
  const { ctx: c, tex } = canvasTex(256, 128), row = 16;
  c.fillStyle = '#5e4022'; c.fillRect(0, 0, 256, 128);
  for (let r = 0; r < 8; r++) for (let k = -1; k < 9; k++) {           // strands pass over one stake, under the next; rows alternate
    const x = k * 32 + (r % 2 ? 16 : 0), y = r * row, gr = c.createLinearGradient(0, y, 0, y + row);
    gr.addColorStop(0, '#9c7240'); gr.addColorStop(.35, '#d8b071'); gr.addColorStop(.7, '#c09456'); gr.addColorStop(1, '#7d5a30');
    c.fillStyle = gr; c.beginPath(); c.roundRect(x + 1, y + 1.5, 30, row - 3, 6); c.fill();
    c.strokeStyle = 'rgba(80,52,24,.35)'; c.lineWidth = 1; for (let l = 0; l < 3; l++) { c.beginPath(); c.moveTo(x + 4 + l * 9, y + 4 + l); c.lineTo(x + 12 + l * 9, y + 5 + l); c.stroke(); }
  }
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(7, 1); tex.anisotropy = 4; tex.needsUpdate = true; return tex;
}
function basketWrapTex() {
  const { ctx: c, tex } = canvasTex(64, 16);
  for (let i = -2; i < 12; i++) { const gr = c.createLinearGradient(i * 8, 0, i * 8 + 8, 16); gr.addColorStop(0, '#8a6236'); gr.addColorStop(.5, '#d9b277'); gr.addColorStop(1, '#8a6236');
    c.fillStyle = gr; c.beginPath(); c.moveTo(i * 8, 16); c.lineTo(i * 8 + 6, 0); c.lineTo(i * 8 + 13, 0); c.lineTo(i * 8 + 7, 16); c.fill(); }
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(40, 1); tex.needsUpdate = true; return tex;
}
function buildPotatoBasket() {
  if (ITEMS.potato_basket) return ITEMS.potato_basket;
  const OV = 1.3, RB = .096, RT = .122, H = .126;                        // oval (long along x), bottom and top radius, rim height
  const weave = new THREE.MeshStandardMaterial({ name: 'BasketWeave', map: basketWeaveTex(), roughness: .82, side: THREE.DoubleSide });
  const wrap = new THREE.MeshStandardMaterial({ name: 'BasketWrap', map: basketWrapTex(), roughness: .75 });
  const cane = mat('BasketCane', '#b88a4f', .7), caneD = mat('BasketCaneDark', '#7a5530', .8);
  const P = new Part('Potato_Basket', .002);
  P.cyl([0, 0, .008 + (H - .008) / 2], RB, H - .008, weave, { segs: 48, r2: RT, caps: false, scale: [OV, 1, 1] });     // woven sides
  P._add(new THREE.CircleGeometry(RB, 48), weave, mtx([0, 0, .009], [0, 0, 0], [OV, 1, 1]));                              // woven floor
  P._add(new THREE.TorusGeometry(RB, .007, 8, 56), caneD, mtx([0, 0, .007], [0, 0, 0], [OV, 1, 1]));                      // foot ring
  for (let i = 0; i < 20; i++) {                                                                                           // upright stakes
    const a = 2 * Math.PI * (i + .5) / 20, o = .0035;
    P.rod([(RB + o) * OV * Math.cos(a), (RB + o) * Math.sin(a), .012], [(RT + o) * OV * Math.cos(a), (RT + o) * Math.sin(a), H - .006], .0032, cane, 6);
  }
  const rimCurve = new THREE.EllipseCurve(0, 0, RT * OV, RT, 0, 2 * Math.PI), rimPts = rimCurve.getPoints(80).map(p => V(p.x, p.y, H));
  P._add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, true), 120, .011, 10, true), wrap, null);              // cane-wrapped rim
  // the handle: a bentwood arch springing from the ends of the oval, with a spiral cane binding
  const HX = RT * OV - .004, HT = .28, arc = t => V(HX * Math.cos(Math.PI * t), 0, H + (HT - H) * Math.sin(Math.PI * t));
  const hc = new THREE.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => arc(i / 24)));
  P._add(new THREE.TubeGeometry(hc, 64, .0095, 10, false), cane, null);
  const helix = []; for (let i = 0; i <= 260; i++) { const t = i / 260, p = hc.getPoint(t), tg = hc.getTangent(t), n = V(-tg.z, 0, tg.x).normalize(), ph = t * 2 * Math.PI * 26;
    helix.push(p.add(n.multiplyScalar(.0105 * Math.cos(ph))).add(V(0, .0105 * Math.sin(ph), 0))); }
  P._add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix), 900, .0026, 5, false), caneD, null);
  for (const sx of [-1, 1]) {                                                                                              // lashings where handle meets rim
    for (let k = 0; k < 4; k++) P._add(new THREE.TorusGeometry(.0145, .0028, 6, 16), caneD, mtx([sx * (HX - .002), -.012 + k * .008, H - .002], [90, 0, 0], [1, 1, 1]));
  }
  const fx = KX.foilHome, home = [fx.x + .06, fx.y + .03 - .22, .1];
  const g = P.build('kitchen', { loc: home });
  // four lumpy potatoes: two on the floor, two resting on top and peeking over the rim
  const potM = mat('BasketPotato', '#94643a', .92); LAIR.potatoes = [];
  const lumpy = seed => { const gg = new THREE.SphereGeometry(.045, 16, 11), p = gg.attributes.position; let s = seed;
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }, bumps = Array.from({ length: 5 }, () => [V(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), .06 + rnd() * .08]);
    for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), d = v.clone().normalize(); let k = 1; for (const [b, h] of bumps) k += h * Math.max(0, d.dot(b)) ** 3; v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); }
    gg.computeVertexNormals(); return gg; };
  [[-.056, .004, .043, .3], [.056, -.006, .043, -.4], [-.012, .03, .094, 1.1], [.03, -.03, .1, 2]].forEach(([x, y, z, r], i) => {
    const p = new THREE.Mesh(lumpy(17 + i * 31), potM); p.scale.set(1.25, .98, .8); p.rotation.set(i * .3, i * .2, r); p.position.set(x, y, z); p.castShadow = true; p.visible = false; g.add(p); LAIR.potatoes.push(p); });
  regItem('potato_basket', g, 'the potato basket');
  return ITEMS.potato_basket;
}
function basketPotatoes(n) { (LAIR.potatoes || []).forEach((p, i) => { p.visible = i < n; }); }
// Wendell opens the bottom cupboard, takes out the potato basket... and it's empty
async function basketFetch() {
  pieLoad(); pieReset();
  const it = buildPotatoBasket(); if (it.holder) it.holder.putBack('potato_basket'); basketPotatoes(0);
  if (SHOW.planter) await leavePlanter();
  const fpos = KX.foilHome; await goTo(WEN, 'kMid');
  if (store.get('cam', 'director') === 'director') { DIRECTOR.set(V(1.15, 5.0, 1.4), V(2.25, 5.85, .62), false); SHOW.camLock = true; }
  await WEN.walkPath([[fpos.x + .05, fpos.y - .48]]); WEN.faceToward(fpos.x, fpos.y);
  await cupboardDoor(WEN, true); await takeWithHand(WEN, 'potato_basket'); await sleep(200);
  await cupboardDoor(WEN, false); SFX.click();
  WEN.look = GUS; SHOW.camLock = false;
}
async function basketDown() {
  const it = ITEMS.potato_basket; if (!it || !it.holder) return;
  const h = it.holder; await h.walkPath([[2.36, 5.43]]); h.faceToward(2.36, 6.05);
  h.play('reach'); await sleep(450); setItemAt(h, 'potato_basket', 2.36, 6.05, .92);
}

// ============================================================================
// SHEPHERD'S PIE: the baking dish and the potato masher (CC0 models, Stephen), on the counter left of the sink.
// Wendell layers the meat and then the corn into the dish; Gus passes him the masher; on goes the mashed potato.
// ============================================================================
const PIE = { loaded: null, layers: null };
const PIE_AT = V(1.22, 5.93, .92), MASHER_AT = V(1.4, 5.84, .92);
function pieLoad() {
  if (PIE.loaded) return PIE.loaded;
  PIE.loaded = new Promise(res => {
    const L = new GLTFLoader(); let n = 0; const done = () => { if (++n === 2) res(true); };
    const wrap = (gl, s, lift) => { const w = new THREE.Group(), m = gl.scene; m.rotation.x = Math.PI / 2; m.scale.setScalar(s); m.position.z = lift * s; m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); w.add(m); return w; };
    L.load('models/baking-dish.glb', gl => { const w = wrap(gl, .17, .236); pieLayers(w); w.position.copy(PIE_AT); COLL.kitchen.add(w); regItem('pie_dish', w, 'the baking dish'); done(); }, undefined, () => done());
    L.load('models/potato-masher.glb', gl => { const w = wrap(gl, .14, .958); w.position.copy(MASHER_AT); COLL.kitchen.add(w); regItem('masher', w, 'the potato masher'); done(); }, undefined, () => done());
  });
  return PIE.loaded;
}
function pieLayers(w) {
  const meat = new THREE.Mesh(new THREE.BoxGeometry(.27, .17, .028), mat('PieMeat', '#6b3b22', .9)); meat.position.z = .032;
  const ct = canvasTex(256, 160); { const c = ct.ctx; c.fillStyle = '#d9a930'; c.fillRect(0, 0, 256, 160); for (let i = 0; i < 420; i++) { c.fillStyle = i % 3 ? '#ffd84a' : '#f2c02a'; c.beginPath(); c.arc((i * 61) % 256, (i * 37) % 160, 4.5, 0, 7); c.fill(); } ct.tex.needsUpdate = true; }
  const corn = new THREE.Mesh(new THREE.BoxGeometry(.27, .17, .01), new THREE.MeshStandardMaterial({ map: ct.tex, roughness: .6 })); corn.position.z = .051;
  const mash = new THREE.Group(), cream = mat('PieMash', '#f1e2b8', .85);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(.27, .17, .02), cream); slab.position.z = .064; mash.add(slab);
  for (let i = 0; i < 18; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.022, 10, 7), cream); p.scale.set(1, 1, .55); p.position.set(-.11 + (i % 6) * .044, -.055 + Math.floor(i / 6) * .055, .074); mash.add(p); }
  for (const o of [meat, corn, mash]) { o.visible = false; w.add(o); }
  PIE.layers = { meat, corn, mash };
}
function pieReset() { LAIR.pie = false; if (PIE.layers) for (const k in PIE.layers) PIE.layers[k].visible = false; for (const k of ['masher', 'pie_dish']) { const it = ITEMS[k]; if (it && it.holder) it.holder.putBack(k); } }
const pieShot = () => { if (store.get('cam', 'director') === 'director') { SHOW.camLock = true; DIRECTOR.set(V(2.3, 4.85, 1.85), V(1.15, 5.95, .95), false); } };
async function pieFill() {
  await pieLoad(); if (!PIE.layers) return; LAIR.pie = true;
  if (WEN.holding[1] || WEN.holding[-1]) await setDownHeld(WEN);
  await pieStand(); pieShot(); for (const k of ['meat', 'corn']) { WEN.reach = { side: 1, on: true, grip: .6, target: RW(PIE_AT.clone().add(V(0, 0, .12))), lean: .3 }; await sleep(650); PIE.layers[k].visible = true; SFX.click(); WEN.reach.on = false; await sleep(450); }
}
// Wendell to his spot in front of the dish: into the kitchen first, then straight to the spot (no crowd-dodging nudges)
async function pieStand() {
  const sp = [PIE_AT.x, PIE_AT.y - .6], d = Math.hypot(WEN.root.position.x - sp[0], WEN.root.position.y - sp[1]);
  if (d > .12) { if (d > 2.5) await goTo(WEN, 'kMid'); await walkRaw(WEN, [sp]); }
  WEN.faceToward(PIE_AT.x, PIE_AT.y); await sleep(250);
}
async function piePass() {
  await pieLoad(); if (!ITEMS.masher) return; pieShot();
  await goTo(GUS, 'kMid'); await GUS.walkPath([[MASHER_AT.x + .1, MASHER_AT.y - .55]]); GUS.faceToward(MASHER_AT.x, MASHER_AT.y);
  GUS.play('reach'); await sleep(450); GUS.take('masher', 1);
  await GUS.walkPath([[PIE_AT.x + .5, PIE_AT.y - .65]]); GUS.faceToward(PIE_AT.x, PIE_AT.y - .6); WEN.faceToward(PIE_AT.x + .5, PIE_AT.y - .65);
  GUS.play('reach'); await sleep(400); WEN.take('masher', 1); WEN.faceToward(PIE_AT.x, PIE_AT.y); GUS.faceToward(PIE_AT.x, PIE_AT.y);
}
async function pieMash() {
  if (!PIE.layers) return; await pieStand(); pieShot();
  // up and down across the dish: a squish each time the masher presses into the potato
  for (let i = 0; i < 12; i++) {
    const down = i % 2 === 0;
    WEN.reach = { side: 1, on: true, grip: .6, target: RW(PIE_AT.clone().add(V((Math.floor(i / 2) % 3 - 1) * .07, ((Math.floor(i / 2) % 2) - .5) * .04, down ? .16 : .28))), lean: .3 };
    if (down) setTimeout(() => { try { SFX.mash(); } catch {} }, 170);
    await sleep(down ? 340 : 300);
    if (i === 1) PIE.layers.mash.visible = true;
  }
  if (WEN.reach) WEN.reach.on = false; await sleep(300);
  setItemAt(WEN, 'masher', PIE_AT.x + .3, PIE_AT.y + .05, .92);
  setTimeout(() => { SHOW.camLock = false; LAIR.pie = false; }, 9000);
}
