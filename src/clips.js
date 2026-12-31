// ============================================================================
// THE CLIP GUARD (clips.js): things that are held or being moved don't pass through people, and people don't pass
// through each other.
// Every frame, after the arms are solved: each prop in someone's hands (or being carried, or being moved) is checked, as
// its own box, against both puppets' heads, bodies and hips. If it has gone into one, it's eased back out for that frame
// (the same way held things are kept against the fingers: nothing creeps). Bigger problems are written down:
//   CLIPS.log ........ prop into a body, prop into the furniture, puppet into puppet (with what was being said)
//   Settings > Bump check shows them with the furniture bumps, as red puffs and lines in the list.
// ============================================================================
const CLIPS = { log: [], seen: new Map(), t: 0, on: true };
const _cv = new THREE.Vector3(), _cw = new THREE.Vector3();
// a puppet as a few balls: head, chest, hips (in the flat's frame)
function clipBalls(p) {
  const s = p.s, out = [], at = (o, local, r, part) => { o.updateMatrixWorld(true); const v = root.worldToLocal(o.localToWorld(_cv.set(...local))); out.push({ c: v.clone(), r, part, p }); };
  const hs = s.headScale || [1, 1, 1];
  at(p.head, [0, 0, s.headR * .3], s.headR * Math.min(hs[0], hs[1]) * .92, 'head');
  at(p.torso, [0, 0, s.torso * .62], s.torsoR * .92, 'chest');
  at(p.torso, [0, 0, s.torso * .22], s.torsoR * .95, 'hips');
  return out;
}
// a prop's own box (in its own frame), worked out once (and again if it changes, like a bundle growing)
function clipLocalBox(o) {
  const n = o.children.length; if (o.userData.clipBox && o.userData.clipN === n) return o.userData.clipBox;
  o.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(o.matrixWorld).invert(), B = new THREE.Box3(), tmp = new THREE.Box3();
  o.traverse(m => { if (!m.isMesh || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); tmp.copy(m.geometry.boundingBox).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)); B.union(tmp); });
  o.userData.clipBox = B.isEmpty() ? null : B; o.userData.clipN = n; return o.userData.clipBox;
}
// the props in play right now: in someone's hands, carried along, or moving on their own
function clipProps() {
  const S = new Set();
  for (const h of REC.hands) S.add(h.o);
  for (const t of REC.tweens) S.add(t.o);
  if (typeof TREE !== 'undefined') for (const F of TREE.follow) S.add(F.o);
  for (const o of [...S]) if (!o || !o.visible || o.userData.noClip || (typeof TREE !== 'undefined' && o === TREE.g)) S.delete(o);
  return [...S];
}
// how far a ball has gone into a box (its own frame; scale counted), and which way is out (in the flat's frame)
function clipBallBox(ball, o, B) {
  o.updateMatrixWorld(true); const wc = root.localToWorld(_cw.copy(ball.c)), lc = o.worldToLocal(wc.clone());
  const sc = o.getWorldScale(V()).x / root.getWorldScale(V()).x, r = ball.r / Math.max(.05, sc);
  const q = lc.clone().clamp(B.min, B.max), d = lc.distanceTo(q);
  if (d >= r) return null;
  let out;
  if (d > 1e-5) out = lc.clone().sub(q).normalize();
  else { const dx = Math.min(lc.x - B.min.x, B.max.x - lc.x), dy = Math.min(lc.y - B.min.y, B.max.y - lc.y), dz = Math.min(lc.z - B.min.z, B.max.z - lc.z), m = Math.min(dx, dy, dz);
    out = m === dx ? V(lc.x - B.min.x < B.max.x - lc.x ? -1 : 1, 0, 0) : m === dy ? V(0, lc.y - B.min.y < B.max.y - lc.y ? -1 : 1, 0) : V(0, 0, lc.z - B.min.z < B.max.z - lc.z ? -1 : 1); }
  const depth = (r - d) * sc;
  // the way out, for the ball: turned into the flat's frame
  const w0 = root.worldToLocal(o.localToWorld(V())), w1 = root.worldToLocal(o.localToWorld(out.clone()));
  return { depth, dir: w1.sub(w0).normalize() };
}
function clipNote(kind, a, b, cm, at) {
  const key = kind + a + b, now = performance.now(); if (now - (CLIPS.seen.get(key) || -1e9) < 3000) return; CLIPS.seen.set(key, now);
  const L = SHOW.lastLine, e = { t: Date.now(), kind, a, b, cm: Math.round(cm * 100), at: at ? at.toArray().map(v => +v.toFixed(2)) : null,
    line: L && SHOW.inLine ? `${L.who}: ${String(L.say).slice(0, 70)}` : '', scene: (SHOW.story && SHOW.story.title) || '' };
  CLIPS.log.push(e); if (CLIPS.log.length > 300) CLIPS.log.shift();
  if (store.get('bumpOn', 'off') === 'on' && typeof BUMP !== 'undefined') {
    BUMP.log.push({ t: e.t, who: a, part: `${kind === 'prop' ? 'is into' : kind === 'furniture' ? 'is into the furniture' : 'is into'} ${b}`, cm: e.cm, at: e.at || [0, 0, 0], room: e.at ? roomOf(e.at[0], e.at[1]) : '', walking: false, line: e.line, scene: e.scene });
    try { localStorage.setItem('wg_bumps', JSON.stringify(BUMP.log)); } catch {} if (typeof bumpShow === 'function') bumpShow();
  }
}
const clipName = o => { let n = o.name; for (let q = o; q && !n; q = q.parent) n = q.name; return (n || 'a thing').replace(/_/g, ' '); };
function clipGuard(dt) {
  if (!CLIPS.on || typeof WEN === 'undefined' || !WEN || !GUS) return;
  const balls = [...clipBalls(WEN), ...clipBalls(GUS)], props = clipProps();
  // props out of people (eased out for this frame; a big one written down)
  for (const o of props) {
    if (!o.parent) continue;
    // a bundle of things (a group of several pieces) is tested piece by piece: one box round a fan of branches is mostly air
    const parts = (!o.isMesh && o.children.length > 1) ? o.children.filter(c => c.visible) : [o];
    const push = V(); let worst = null;
    for (const part of parts) {
      const B = clipLocalBox(part); if (!B) continue;
      for (const ball of balls) {
        const hit = clipBallBox(ball, part, B); if (!hit || hit.depth < .006) continue;
        if (Math.abs(push.dot(hit.dir)) < Math.min(hit.depth, .12)) push.addScaledVector(hit.dir, -Math.min(hit.depth, .12));          // (the prop moves the other way from the ball)
        if (!worst || hit.depth > worst.depth) worst = { depth: hit.depth, ball };
      }
    }
    // (eased: it glides out of the body over a few frames, and back when it's clear, instead of jumping each frame)
    const off = easeOff(o, 'push', push, dt, 18);
    if (off.lengthSq() > 1e-8) {
      if (!REC.snapB.has(o)) REC.snapB.set(o, o.position.clone());
      const wp = o.getWorldPosition(V()), a = o.parent.worldToLocal(wp.clone()), b2 = o.parent.worldToLocal(root.localToWorld(root.worldToLocal(wp.clone()).add(off)));
      o.position.add(b2.sub(a)); o.updateMatrixWorld(true);
    }
    if (worst && worst.depth > .03) clipNote('prop', clipName(o), `${worst.ball.p.name}'s ${worst.ball.part}`, worst.depth, worst.ball.c);
  }
  CLIPS.t += dt; if (CLIPS.t < .2) return; CLIPS.t = 0;
  // props into the furniture (written down only)
  if (OCC.zlo) for (const o of props) {
    const B = clipLocalBox(o); if (!B) continue; const T = REC.tweens.find(t => t.o === o); if (T && T.place) continue;
    o.updateMatrixWorld(true); const c = B.getCenter(V()), h = B.getSize(V()).multiplyScalar(.35);
    for (const [sx, sy, sz] of [[0, 0, 0], [1, 1, 1], [-1, -1, 1], [1, -1, -1], [-1, 1, -1]]) {
      const w = root.worldToLocal(o.localToWorld(V(c.x + sx * h.x, c.y + sy * h.y, c.z + sz * h.z)));
      if (w.z > .05 && bumpHit(w.x, w.y, w.z - .01, w.z + .01)) { clipNote('furniture', clipName(o), 'the furniture', .05, w); break; }
    }
  }
  // the two of them, into each other
  for (const a of clipBalls(WEN)) for (const b of clipBalls(GUS)) { const d = a.c.distanceTo(b.c), pen = a.r + b.r - d; if (pen > .02) clipNote('people', `Wendell's ${a.part}`, `Gus's ${b.part}`, pen, a.c.clone().lerp(b.c, .5)); }
}
