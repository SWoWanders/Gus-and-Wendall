// ============================================================================
// DANCING: a cha-cha made by Stephen with his Mimic app (a video of a real dancer, turned into motion for a rigged
// copy of each puppet). The motion is stored as the direction of each body part over time (spine, upper arms,
// forearms, thighs, shins, head), so it can drive the show's own puppets directly: every frame, each joint is
// turned so its part points the same way the dancer's did. Feet are kept on the floor; the dancer's steps and
// spins are kept as they are.
// ============================================================================
const DANCE = { data: null, loading: null };
function loadDance() {
  if (DANCE.data) return Promise.resolve(DANCE.data);
  return DANCE.loading || (DANCE.loading = fetch('dance/chacha.json').then(r => r.json()).then(j => {
    const b = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    const dirs = new Int8Array(b(j.dirs).buffer), sway = new Int16Array(b(j.sway).buffer);
    DANCE.data = { fps: j.fps, n: j.n, nd: j.nd, dirs, sway, dur: j.n / j.fps }; return DANCE.data;
  }));
}
const _dv = new THREE.Vector3(), _dq = new THREE.Quaternion(), _dq2 = new THREE.Quaternion(), _dm = new THREE.Matrix4(), _dz = new THREE.Vector3(0, 0, -1), _dzu = new THREE.Vector3(0, 0, 1);
function danceVec(D, f, k, out) {   // part k's direction at (fractional) frame f, in the puppet's own frame (x right, y forward, z up)
  const i = Math.min(D.n - 2, Math.max(0, Math.floor(f))), u = Math.min(1, Math.max(0, f - i)), a = i * D.nd + k * 3, b = a + D.nd;
  // the file's frame has the dancer facing +y; our puppets face -y (their left is +x), so turn it half way round
  out.set(-(D.dirs[a] + (D.dirs[b] - D.dirs[a]) * u), -(D.dirs[a + 1] + (D.dirs[b + 1] - D.dirs[a + 1]) * u), D.dirs[a + 2] + (D.dirs[b + 2] - D.dirs[a + 2]) * u);
  return out.lengthSq() > 1 ? out.normalize() : out.set(0, 0, -1);
}
// turn joint J so that its part (lying along `rest` in J's own frame) points along world direction w
function aimJoint(J, rest, w, k = 1) {
  J.parent.getWorldQuaternion(_dq); const d = _dv.copy(w).applyQuaternion(_dq.invert());
  _dq2.setFromUnitVectors(rest, d); if (k < 1) J.quaternion.slerp(_dq2, k); else J.quaternion.copy(_dq2); J.updateWorldMatrix(false, true);
}
// called from the puppet's update, after its ordinary pose: while dancing, the dance takes over the body
function applyDance(p) {
  const D = DANCE.data, Dn = p.dance; if (!D || !Dn) return;
  const t = (performance.now() - Dn.t0) / 1000; Dn.t = t;
  const ease = Math.min(1, t / 1.2) * (Dn.stopAt ? Math.max(0, 1 - (performance.now() - Dn.stopAt) / 900) : 1);      // eases in, and back out at the end
  if (Dn.stopAt && ease <= 0) { endDance(p); return; }
  const f = Math.min(D.n - 1, t * D.fps), s = p.s, legL = s.thigh + s.shin;
  const i = Math.min(D.n - 2, Math.floor(f)), u = f - i, sw = k => (D.sway[i * 3 + k] + (D.sway[(i + 1) * 3 + k] - D.sway[i * 3 + k]) * u) / 1000;
  // hips: everything the dancer did, steps across the floor and full turns included (the travel is scaled to the puppet's legs)
  p.hips.position.x = -sw(0) * legL * ease; p.hips.position.y = -sw(1) * legL * ease; p.hips.rotation.z = sw(2) * ease;
  p.root.updateWorldMatrix(true, true); const R = p.root.getWorldQuaternion(new THREE.Quaternion()), H = p.hips.getWorldQuaternion(new THREE.Quaternion());
  const W = v => v.applyQuaternion(H);        // a direction in the dancer's own (hips) frame, to world
  const v = new THREE.Vector3();
  aimJoint(p.torso, _dzu, W(danceVec(D, f, 0, v)), ease);
  // the head: facing where the dancer's head faced, but only partly (big puppet heads look best moving a little)
  { const fw = W(danceVec(D, f, 9, new THREE.Vector3())), up = W(danceVec(D, f, 10, new THREE.Vector3()));
    p.head.parent.getWorldQuaternion(_dq); _dq.invert(); fw.applyQuaternion(_dq); up.applyQuaternion(_dq);
    // the face is on the head's -y side
    const by = fw.clone().negate().normalize(), bx = new THREE.Vector3().crossVectors(by, up).normalize(), bz = new THREE.Vector3().crossVectors(bx, by).normalize();
    _dm.makeBasis(bx, by, bz); _dq2.setFromRotationMatrix(_dm); p.head.quaternion.slerp(_dq2, .45 * ease); }
  // arms and legs (the dancer's left is the puppet's side +1, its left, at +x)
  for (const [side, up, fo, th, sh] of [[1, 1, 2, 5, 6], [-1, 3, 4, 7, 8]]) {
    const A = p.arm[side], L = p.leg[side];
    aimJoint(A.sh, _dz, W(danceVec(D, f, up, v)), ease); aimJoint(A.el, _dz, W(danceVec(D, f, fo, v)), ease);
    aimJoint(L.hip, _dz, W(danceVec(D, f, th, v)), ease); aimJoint(L.knee, _dz, W(danceVec(D, f, sh, v)), ease);
    L.ankle.quaternion.identity(); L.ankle.updateWorldMatrix(false, true);
    // keep the foot flat-ish on the floor: undo the shin's tilt at the ankle
    L.knee.getWorldQuaternion(_dq); _dq.invert().multiply(H);   // the feet turn with the hips
    L.ankle.quaternion.slerp(_dq, .8); L.ankle.updateWorldMatrix(false, true);
  }
  // feet on the floor: lift or lower the whole body so the lower foot just touches it
  const fl = p.root.worldToLocal(p.leg[-1].ankle.getWorldPosition(new THREE.Vector3())).z, fr = p.root.worldToLocal(p.leg[1].ankle.getWorldPosition(new THREE.Vector3())).z;
  if (Dn.ankle0 == null) Dn.ankle0 = Math.min(fl, fr) - (p.hips.position.z - s.hipH);
  p.hips.position.z += (Dn.ankle0 - Math.min(fl, fr)) * ease;
}
function startDance(p, delay = 0) {
  return loadDance().then(() => { p.dance = { t0: performance.now() + delay * 1000, stopAt: 0, ankle0: null }; p.look = null; });
}
function stopDance(p) { if (p.dance && !p.dance.stopAt) p.dance.stopAt = performance.now(); }
// between skits (and whenever a skit is cut short): nobody is still dancing when the next thing starts
function stopAllDancing() { SHOW.dancing = false; for (const p of [WEN, GUS]) if (p.dance) endDance(p); }
function endDance(p) {
  p.dance = null; p.hips.position.x = p.hips.position.y = 0; p.hips.rotation.set(0, 0, 0);
  for (const side of [-1, 1]) { const A = p.arm[side], L = p.leg[side]; A.sh.rotation.set(0, 0, 0); A.el.rotation.set(0, 0, 0); L.hip.rotation.set(0, 0, 0); L.knee.rotation.set(0, 0, 0); L.ankle.rotation.set(0, 0, 0); }
  p.torso.rotation.set(0, 0, 0); p.head.rotation.set(0, 0, 0);
}

// the dance floor: the open boards between the kitchen stools and the TV, near the bedroom door (Stephen marked the spots)
// (a little further apart than the marks first were, so their side-steps never meet; both well clear of the kitchen counter.
// Wendell, who leaves the record corner first, takes the far mark, so Gus never has to squeeze past him to reach his)
const DANCE_SPOTS = { Wendell: [3.55, 2.95], Gus: [2.75, 3.6] }, DANCE_CAM = [[2.2, .95, 1.55], [3.2, 3.2, .62]];
// the camera for the dance: from the lamp corner (the arrow on Stephen's plan); on a tall phone screen it goes up higher and
// further back over the lamp, so both dancers and their arms fit side by side in the narrow picture
const danceShot = () => camera.aspect < 1 ? [V(2.3, .3, 2.1), V(3.2, 3.2, .95)] : [V(...DANCE_CAM[0]), V(...DANCE_CAM[1])];
async function danceFloor() {
  SHOW.sceneCam = null;
  loadDance().catch(() => {});
  // one after the other through the gap by the sofa (two at once bump at the corner and end up off their marks),
  // then the last little way onto the exact mark, whatever the walk left
  // From the record corner each has a set way out: up the gap beside the console, along under the window, then across.
  // Gus, coming from the window wall, follows Wendell through the corner once he has gone.
  const inCorner = p => p.pos().x < 1.9 && p.pos().y < 1.0 || p.pos().x < 1.06 && p.pos().y < 3.1;
  const ROUTE = { Wendell: [[.76, 1.3], [.8, 3.0], [.88, 3.26], [1.3, 3.42], [2.6, 3.25]], Gus: [[.84, .6], [.78, 1.3], [.8, 3.0], [.88, 3.26], [1.3, 3.42], [2.2, 3.4]] };
  await Promise.all([WEN, GUS].map(async (p, i) => { await putAwayHeld(p); if (p.posture !== 'stand') p.stand(); if (i) await sleep(2600);
    if (inCorner(p)) { const r = ROUTE[p.name]; let k = 0; while (k < r.length - 1 && Math.hypot(r[k][0] - p.pos().x, r[k][1] - p.pos().y) > Math.hypot(r[k + 1][0] - p.pos().x, r[k + 1][1] - p.pos().y)) k++;
      await p.walkPath([...r.slice(k), DANCE_SPOTS[p.name]]); }
    else { await goTo(p, 'hub'); await p.walkPath([DANCE_SPOTS[p.name]]); }
    await stepTo(p, DANCE_SPOTS[p.name], DANCE_CAM[0]); }));
  for (const p of [WEN, GUS]) p.faceToward(DANCE_CAM[0][0], DANCE_CAM[0][1]);
  if (store.get('cam', 'director') === 'director') { SHOW.camLock = true; DIRECTOR.set(...danceShot(), true); }
  await sleep(700);
}
// Wendell starts; Gus watches his feet for a moment and joins in. They stop when the record does.
async function danceToTheEnd() {
  try { await loadDance(); } catch { return; }
  for (const p of [WEN, GUS]) p.faceToward(DANCE_CAM[0][0], DANCE_CAM[0][1]);
  if (store.get('cam', 'director') === 'director') { SHOW.camLock = true; DIRECTOR.set(...danceShot(), true); }
  startDance(WEN, 0); GUS.look = WEN; setTimeout(() => { if (SHOW.dancing) startDance(GUS, 0); }, 3200);
  SHOW.dancing = true; const el = REAL.el, t0 = performance.now();
  // until the music ends (or stops), or the dance runs out, whichever is first
  while (SHOW.dancing && performance.now() - t0 < DANCE.data.dur * 1000 - 1500) {
    if (!el || el.paused || el.ended || !(MUSIC.playing && MUSIC.playing.real)) break;
    if (typeof ABORT !== 'undefined' && ABORT.on) break;          // the skit is being stopped: the dancing stops with it
    SHOW.lastAct = performance.now();                              // (dancing is something happening: the watchdog mustn't think they're stuck)
    await sleep(100);
  }
  SHOW.dancing = false; stopDance(WEN); stopDance(GUS);
  await sleep(1000); for (const p of [WEN, GUS]) { if (p.dance) endDance(p); p.faceToward(DANCE_CAM[0][0], DANCE_CAM[0][1]); }
  GUS.look = WEN; await sleep(600); SHOW.camLock = false;
}
