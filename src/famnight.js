// ============================================================================
// THE THIMBLEWHISTLES AT NIGHT — they never sleep. While Wendell and Gus are in bed, the family potters
// about the flower box: walking round it, popping in and out of their yogurt-cup house, chatting, and
// watching Sally the worm come up for a wriggle round the soil.
// Every move is planned on a fine grid of the planter floor so nobody walks through the house, the sign,
// Sally's hole or bowl, the tulip, the ladder, the thimble, a flower stem, a low leaf, or each other.
// ============================================================================
const FN = { speedMul: 1, cell: .008, walk: new Map(), door: Promise.resolve(), stat: null, abort: false, run: null };
const fnHouse = () => REF.yogurtHouse.cup.position;
const fnR = f => f.h * .3;                       // a Thimblewhistle's footprint (cloak hem) radius
const fnTop = f => f.h * 1.12;                   // top of the cap's pom
function fnBox() { const { xIn, dep, y0, y1 } = PLANTER, t = .04; return { x0: xIn - dep + t, x1: xIn - t, y0: y0 + t, y1: y1 - t }; }
function fnXC() { return PLANTER.xIn - PLANTER.dep / 2; }
// the things that never move (made once): circles {x, y, r, z}; z, if set, is how high off the soil the thing starts (a leaf)
function fnStatic() {
  if (FN.stat) return FN.stat;
  const xc = fnXC(), H = fnHouse(), S = REF.sally, zs = PLANTER.zt - .03, ob = [], c = (x, y, r, z) => ob.push({ x, y, r, z });
  c(H.x, H.y, .058);                                                        // the yogurt-cup house
  for (let k = 0; k <= 8; k++) c(xc - .075, 3.545 + k * .13 / 8, .006);    // the sign's post and its board (low enough to bump a cap)
  if (S) { c(S.hole[0], S.hole[1], .006); c(S.bowl[0], S.bowl[1], MEM.sallyLid ? .038 : .021); }   // (the jam-lid bowl is bigger)   // Sally's hole (flat: just don't stand on it) and her bowl
  c(xc - .07, 3.71, .045);                                                  // the tulip and its two leaves
  for (const x of [-.006, .008, .022, .036]) c(xc + x, 3.71, .012);        // the little stepladder's feet and rungs
  c(xc + .06, 3.3, .015);                                                   // the chrome thimble
  for (const s of PLANTER.stems || []) {
    // the stem leans as it rises: block where it is at cap height as well as at its foot
    for (const k of [0, .5, 1]) { const hz = .1 * k; c(s.x + (s.hx - s.x) * (hz / s.hgt), s.y, .015); }
    // each leaf is a long flattened oval, tipped up 25 degrees away from the stem: low near the stem, higher at its tip
    for (const [side, lz] of [[-1, s.leafL], [1, s.leafR]]) if (lz != null) for (let k = 0; k <= 8; k++) {
      const u = -.07 + k * .0175, w = Math.sqrt(Math.max(0, 1 - (u / .07) ** 2)), low = lz + u * .423 - .0285 * w - zs;
      if (low < .14 && w > .2) c(s.x - .01, s.y + side * (.06 + u * .906), .0175 * w + .002, Math.max(0, low));
    }
  }
  return (FN.stat = ob);
}
// the door flap, wherever it is swung to right now
function fnFlapObs() {
  const Y = REF.yogurtHouse, H = fnHouse(), a = Y.hinge.rotation.z, hx = Y.hinge.position.x, hy = Y.hinge.position.y, dx = Math.sin(a), dy = -Math.cos(a), out = [];
  for (let k = 0; k <= 3; k++) out.push({ x: hx + dx * .036 * k / 3, y: hy + dy * .036 * k / 3, r: .004 }); return out;
}
function fnSallyObs() {
  const S = REF.sally; if (!S || !S.segs[0].visible) return [];
  const zs = PLANTER.zt - .03; return S.segs.filter((m, i) => i % 3 === 0 && m.position.z > zs - .004).map(m => ({ x: m.position.x, y: m.position.y, r: .007 }));
}
// everything a walker must keep clear of right now
function fnObstacles(f, worm = false) {
  const ob = [...fnStatic(), ...fnFlapObs()];
  if (!worm) ob.push(...fnSallyObs());
  for (const o of FAMILY) { if (o === f || o.inside || !o.g.visible) continue;
    ob.push({ x: o.g.position.x, y: o.g.position.y, r: fnR(o) + .006 });
    const w = FN.walk.get(o); if (w && w.goal) ob.push({ x: w.goal[0], y: w.goal[1], r: fnR(o) + .006 }); }
  for (const k of ['leaf_letter', 'letter_paper']) { const it = ITEMS[k]; if (it && it.obj.visible && it.obj.parent === COLL.ext) ob.push({ x: it.obj.position.x, y: it.obj.position.y, r: .03 }); }
  return ob;
}
function fnFree(x, y, R, top, ob) {
  const b = fnBox(); if (x < b.x0 + R || x > b.x1 - R || y < b.y0 + R || y > b.y1 - R) return false;
  for (const o of ob) { if (o.z != null && o.z > top) continue; const d = Math.hypot(x - o.x, y - o.y); if (d < o.r + R) return false; }
  return true;
}
// a route over the planter floor (A* on the grid, then pulled straight wherever the way is clear)
function fnPlan(from, to, R, top, ob) {
  const b = fnBox(), c = FN.cell, nx = Math.ceil((b.x1 - b.x0) / c), ny = Math.ceil((b.y1 - b.y0) / c), N = nx * ny;
  const cx = i => b.x0 + (i + .5) * c, cy = j => b.y0 + (j + .5) * c, free = new Uint8Array(N);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) free[j * nx + i] = fnFree(cx(i), cy(j), R, top, ob) ? 1 : 0;
  const ci = x => Math.max(0, Math.min(nx - 1, Math.floor((x - b.x0) / c))), cj = y => Math.max(0, Math.min(ny - 1, Math.floor((y - b.y0) / c)));
  const near = (x, y) => { let best = -1, bd = 1e9; const i0 = ci(x), j0 = cj(y); for (let r = 0; r < 14 && best < 0; r++) for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || j < 0 || i >= nx || j >= ny || !free[j * nx + i]) continue; const d = Math.hypot(cx(i) - x, cy(j) - y); if (d < bd) { bd = d; best = j * nx + i; } } return best; };
  const s = near(from[0], from[1]), g = near(to[0], to[1]); if (s < 0 || g < 0) return null;
  const G = new Float32Array(N).fill(1e9), P = new Int32Array(N).fill(-1), done = new Uint8Array(N), heap = [];
  const push = (n, f) => { heap.push([f, n]); let k = heap.length - 1; while (k) { const q = (k - 1) >> 1; if (heap[q][0] <= heap[k][0]) break; [heap[q], heap[k]] = [heap[k], heap[q]]; k = q; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  const gx = g % nx, gy = (g / nx) | 0, hh = n => { const dx = Math.abs(n % nx - gx), dy = Math.abs(((n / nx) | 0) - gy); return Math.max(dx, dy) + .414 * Math.min(dx, dy); };
  G[s] = 0; push(s, hh(s));
  while (heap.length) { const [, n] = pop(); if (done[n]) continue; done[n] = 1; if (n === g) break;
    const i = n % nx, j = (n / nx) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const a = i + di, bb = j + dj; if (a < 0 || bb < 0 || a >= nx || bb >= ny) continue; const m = bb * nx + a; if (!free[m] || done[m]) continue;
      if (di && dj && (!free[j * nx + a] || !free[bb * nx + i])) continue;
      const ng = G[n] + (di && dj ? 1.414 : 1); if (ng < G[m]) { G[m] = ng; P[m] = n; push(m, ng + hh(m)); } } }
  let end = g;
  if (P[g] < 0 && g !== s) {      // can't get all the way there: go as near as possible instead
    let bd = 1e9; for (let n = 0; n < N; n++) if (done[n]) { const d = Math.hypot(cx(n % nx) - to[0], cy((n / nx) | 0) - to[1]); if (d < bd) { bd = d; end = n; } }
    if (end === s && Math.hypot(cx(s % nx) - from[0], cy((s / nx) | 0) - from[1]) < .004) return null;
  }
  const cells = []; for (let n = end; n >= 0; n = P[n]) { cells.push([cx(n % nx), cy((n / nx) | 0)]); if (n === s) break; } cells.reverse();
  const los = (a, q) => { const d = Math.hypot(q[0] - a[0], q[1] - a[1]), n = Math.ceil(d / (c * .5)); for (let k = 1; k <= n; k++) { const t = k / n; if (!fnFree(a[0] + (q[0] - a[0]) * t, a[1] + (q[1] - a[1]) * t, R, top, ob)) return false; } return true; };
  const out = [from]; let k = 0;
  while (k < cells.length - 1) { let m = cells.length - 1; while (m > k + 1 && !los(out[out.length - 1], cells[m])) m--; out.push(cells[m]); k = m; }
  if (out.length === 1) out.push(cells[cells.length - 1]);
  return out;
}
// walk a Thimblewhistle to a spot (resolves true when there, false if there was no way)
function fnWalk(f, to, o = {}) {
  if (FN.abort || f.inside) return Promise.resolve(false);
  if (f.homeRot == null) f.homeRot = f.g.rotation.z;
  const p = f.g.position, ob = fnObstacles(f), path = fnPlan([p.x, p.y], to, fnR(f), fnTop(f), ob);
  if (!path) return Promise.resolve(false);
  const prev = FN.walk.get(f); if (prev) prev.resolve(false);
  return new Promise(resolve => FN.walk.set(f, { f, path, i: 1, goal: path[path.length - 1], speed: o.speed || (.03 + f.h * .25), wait: 0, resolve, ph: 0, face: o.face }));
}
// every frame: move the walkers along, one small step at a time, waiting politely if someone is in the way
function fnTick(dt) {
  for (const [f, w] of FN.walk) {
    const p = f.g.position, tg = w.path[w.i]; if (!tg) { FN.walk.delete(f); w.resolve(true); continue; }
    const dx = tg[0] - p.x, dy = tg[1] - p.y, d = Math.hypot(dx, dy);
    if (d < .0015) { w.i++; if (w.i >= w.path.length) { FN.walk.delete(f); if (w.face) f.g.rotation.z = Math.atan2(-(w.face[1] - p.y), -(w.face[0] - p.x)); w.resolve(true); } continue; }
    const st = Math.min(d, w.speed * dt * FN.speedMul), nx = p.x + dx / d * st, ny = p.y + dy / d * st;
    let blocked = false;
    for (const o of FAMILY) { if (o === f || o.inside || !o.g.visible) continue; const q = o.g.position, dn = Math.hypot(nx - q.x, ny - q.y), dmin = fnR(f) + fnR(o) + .003;
      if (dn < dmin && dn < Math.hypot(p.x - q.x, p.y - q.y)) { blocked = true; break; } }
    if (!blocked) for (const o of fnSallyObs()) { const dn = Math.hypot(nx - o.x, ny - o.y); if (dn < o.r + fnR(f) && dn < Math.hypot(p.x - o.x, p.y - o.y)) { blocked = true; break; } }
    if (blocked) { w.wait += dt;
      if (w.wait > 1.3) { w.wait = 0; const np = fnPlan([p.x, p.y], w.goal, fnR(f), fnTop(f), fnObstacles(f)); if (np) { w.path = np; w.i = 1; } else if (w.giveUp = (w.giveUp || 0) + 1, w.giveUp > 4) { FN.walk.delete(f); w.resolve(false); } }
      continue; }
    w.wait = 0; p.x = nx; p.y = ny;
    // turn to face the way they're going, and a little waddle-hop with every step
    const want = Math.atan2(-dy, -dx); let da = want - f.g.rotation.z; da = Math.atan2(Math.sin(da), Math.cos(da)); f.g.rotation.z += da * (1 - Math.exp(-dt * 10));
    w.ph += st / (f.h * .22) * Math.PI; f.walkZ = Math.abs(Math.sin(w.ph)) * f.h * .05; f.g.rotation.x = Math.sin(w.ph) * .1;
  }
  for (const f of FAMILY) if (!FN.walk.has(f)) { f.walkZ = (f.walkZ || 0) * .8; f.g.rotation.x *= .85; }
}
function fnFace(f, x, y) { const p = f.g.position; f.g.rotation.z = Math.atan2(-(y - p.y), -(x - p.x)); }
// the door flap swinging (a gentle tween)
async function fnFlap(to, ms = 380) { const h = REF.yogurtHouse.hinge, a0 = h.rotation.z, t0 = performance.now(); while (performance.now() - t0 < ms) { const k = (performance.now() - t0) / ms; h.rotation.z = a0 + (to - a0) * (k * k * (3 - 2 * k)); await sleep(16); } h.rotation.z = to; }
const FLAP_SHUT = -.85, FLAP_OPEN = -2.9;
// in through the door: up to the doorstep, flap swung open, a step into the dark doorway, and gone (one at a time)
function fnEnter(f) {
  const go = async () => {
    if (FN.abort || f.inside) return; const H = fnHouse();
    if (!await fnWalk(f, [H.x - .112, H.y + .008]) || Math.hypot(f.g.position.x - (H.x - .112), f.g.position.y - (H.y + .008)) > .02) return;
    fnFace(f, H.x, H.y); await sleep(250); SFX.click(); await fnFlap(FLAP_OPEN);
    const p = f.g.position, x0 = p.x, t0 = performance.now(); while (performance.now() - t0 < 700) { const k = (performance.now() - t0) / 700; p.x = x0 + (H.x - .074 - x0) * k; p.y += (H.y - p.y) * .2; f.walkZ = Math.abs(Math.sin(k * Math.PI * 3)) * f.h * .05; await sleep(16); }
    p.x = H.x - .074;
    f.g.visible = false; f.inside = true; f.walkZ = 0; await sleep(250); await fnFlap(FLAP_SHUT); SFX.click();
  };
  return (FN.door = FN.door.then(go, go));
}
// out of the door: the flap swings open, they step out onto the doorstep and walk clear (waiting if someone's on the step)
function fnExit(f) {
  const go = async () => {
    if (!f.inside) return; const H = fnHouse(), step = [H.x - .112, H.y + .008];
    for (let k = 0; k < 40 && FAMILY.some(o => o !== f && !o.inside && o.g.visible && Math.hypot(o.g.position.x - step[0], o.g.position.y - step[1]) < fnR(o) + fnR(f) + .01); k++) await sleep(150);
    if (FN.abort) return;
    await fnFlap(FLAP_OPEN); SFX.click();
    const p = f.g.position; p.set(H.x - .074, H.y, p.z); f.g.rotation.z = 0; f.g.visible = true; f.inside = false;
    const t0 = performance.now(); while (performance.now() - t0 < 750) { const k = (performance.now() - t0) / 750; p.x = H.x - .074 + (step[0] - (H.x - .074)) * k; p.y = H.y + (step[1] - H.y) * k; f.walkZ = Math.abs(Math.sin(k * Math.PI * 3)) * f.h * .05; await sleep(16); }
    p.x = step[0]; p.y = step[1]; f.walkZ = 0; await fnFlap(FLAP_SHUT);
  };
  return (FN.door = FN.door.then(go, go));
}
// named places in the box (the planner nudges each to the nearest free spot)
function fnSpot(name, f) {
  if (Array.isArray(name)) return name;
  const xc = fnXC(), H = fnHouse(), S = REF.sally, b = fnBox();
  const at = { door: [H.x - .112, H.y + .008], hole: [S.hole[0] + .01, S.hole[1] - .045], bowl: [S.bowl[0] + .01, S.bowl[1] - .06], sign: [xc - .125, 3.62], tulip: [xc - .075, 3.8],
    ladder: [xc + .012, 3.664], thimble: [xc + .062, 3.258], end1: [xc - .02, 3.2], end2: [xc - .02, 3.86], middle: [xc - .06, 3.36], rimA: [b.x0 + .035, 3.3], rimB: [b.x0 + .035, 3.5], rimC: [b.x0 + .035, 3.7],
    window: [b.x1 - .035, 3.45], home: [f.base.x, f.base.y] };
  if (name.startsWith('near:')) { const o = famBy(name.slice(5)); if (o) { const q = o.g.position, p = f.g.position, d = Math.hypot(p.x - q.x, p.y - q.y) || 1, r = fnR(o) + fnR(f) + .012; return [q.x + (p.x - q.x) / d * r, q.y + (p.y - q.y) / d * r]; } }
  return at[name] || at.middle;
}

// ---- Sally's night wriggle: up out of her hole, a winding squirm round the soil, and back down ----
function fnSallyRoam(len = 3) {
  const S = REF.sally; if (!S || S.phase !== 'idle') return Promise.resolve(false);
  const zs = PLANTER.zt - .03, [hx, hy] = S.hole, ob = fnObstacles(null, true).filter(o => !(Math.abs(o.x - hx) < .001 && Math.abs(o.y - hy) < .001)), R = .007;
  // a few places to visit near her hole, and home again (each leg planned round everything)
  const pts = [[hx, hy]]; for (let k = 0; k < len; k++) { for (let tries = 0; tries < 40; tries++) { const a = Math.random() * 6.283, r = .06 + Math.random() * .12, q = [hx + Math.cos(a) * r, hy + Math.sin(a) * r]; if (fnFree(q[0], q[1], R + .004, .01, ob)) { pts.push(q); break; } } }
  pts.push([hx, hy]);
  const route = [[hx, hy]]; for (let k = 1; k < pts.length; k++) { const leg = fnPlan(route[route.length - 1], pts[k], R, .01, ob); if (!leg) continue; route.push(...leg.slice(1)); }
  route[route.length - 1] = [hx, hy];
  const wp = [V(hx, hy, zs - .035), V(hx, hy, zs + .0035), ...route.slice(1, -1).map(q => V(q[0], q[1], zs + .0035)), V(hx, hy, zs + .0035), V(hx, hy, zs - .125)];
  const trail = []; for (let z = zs - .035; z > zs - .2; z -= .002) trail.push(V(hx, hy, z));
  return new Promise(resolve => { S.roam = { wp, i: 1, base: wp[0].clone(), trail, resolve, t: 0 }; S.phase = 'roam'; S.t = 0; });
}
function fnSallyTick(S, dt, t) {
  const R = S.roam, zs = PLANTER.zt - .03, n = S.segs.length;
  R.t += dt; const tg = R.wp[R.i];
  if (tg) { const d = R.base.distanceTo(tg), up = Math.abs(tg.z - R.base.z) > .002, v = up ? .02 : .022, st = Math.min(d, v * dt * FN.speedMul);
    if (d < .0008) R.i++; else R.base.addScaledVector(tg.clone().sub(R.base).normalize(), st); }
  // the head wiggles side to side as she squirms along the surface
  const nxt = R.wp[Math.min(R.i, R.wp.length - 1)], dir = V(nxt.x - R.base.x, nxt.y - R.base.y, 0); if (dir.lengthSq() > 1e-10) dir.normalize(); else dir.set(1, 0, 0);
  const on = R.base.z > zs - .002, side = V(-dir.y, dir.x, 0), head = R.base.clone().addScaledVector(side, on ? Math.sin(R.t * 5) * .0035 : 0);
  if (!R.trail.length || R.trail[0].distanceTo(head) > .0012) { R.trail.unshift(head); if (R.trail.length > 500) R.trail.length = 500; }
  // her segments follow exactly the trail her head left (so she never cuts a corner through anything)
  let acc = 0, k = 0; const want = j => (n - 1 - j) * .0042;
  for (let j = n - 1; j >= 0; j--) {
    const dist = want(j); while (k < R.trail.length - 1 && acc + R.trail[k].distanceTo(R.trail[k + 1]) < dist) { acc += R.trail[k].distanceTo(R.trail[k + 1]); k++; }
    const a = R.trail[k], bq = R.trail[Math.min(k + 1, R.trail.length - 1)], seg = a.distanceTo(bq) || 1, u = Math.min(1, Math.max(0, (dist - acc) / seg)), pos = a.clone().lerp(bq, u);
    if (pos.z > zs - .003) pos.z += Math.max(0, Math.sin(j * .55 - t * 6)) * .0013;          // the ripple that runs down a crawling worm
    const m = S.segs[j]; m.position.copy(pos); m.visible = true; m.scale.setScalar(.0042 * (j === n - 1 ? 1.05 : .75 + .3 * Math.sin(Math.PI * Math.min(1, (j + 1) / n))));
  }
  const hd = S.segs[n - 1].position, pv = S.segs[n - 2].position, fw = hd.clone().sub(pv); if (fw.lengthSq() < 1e-12) fw.set(0, 0, 1); fw.normalize(); const sd = fw.clone().cross(V(0, 0, 1)); if (sd.lengthSq() < 1e-8) sd.set(1, 0, 0); sd.normalize();
  S.eyes.forEach((e, j) => { e.visible = true; e.position.copy(hd).addScaledVector(fw, .0028).addScaledVector(sd, (j ? 1 : -1) * .0022).add(V(0, 0, .0025)); });
  // all the way back down: tuck her away
  if (R.i >= R.wp.length && S.segs[0].position.z < zs - .012) { S.segs.forEach(m => m.visible = false); S.eyes.forEach(e => e.visible = false); S.phase = 'idle'; S.k = 0; S.next = 25 + Math.random() * 35; S.roam = null; R.resolve(true); }
}
// Sally up for a drink from her bowl (the same little routine as in the daytime)
function fnSallyDrink() { const S = REF.sally; if (!S || S.phase !== 'idle') return Promise.resolve(); S.phase = 'out'; S.t = 0; return (async () => { for (let k = 0; k < 120 && S.phase !== 'idle'; k++) await sleep(100); })(); }

// ---- the morning: everyone back at their places before the day begins (no walking: the camera is elsewhere) ----
function fnMorning() {
  FN.abort = true; FN.stat = null;      // re-measured next night (Sally may have a new bowl by then) for (const [, w] of FN.walk) w.resolve(false); FN.walk.clear();
  for (const f of FAMILY) { f.inside = false; f.g.visible = true; f.g.position.x = f.base.x; f.g.position.y = f.base.y; if (f.homeRot != null) f.g.rotation.z = f.homeRot; f.g.rotation.x = 0; f.walkZ = 0; }
  if (REF.yogurtHouse) REF.yogurtHouse.hinge.rotation.z = FLAP_SHUT;
  const S = REF.sally; if (S && S.phase === 'roam') { const r = S.roam; S.segs.forEach(m => m.visible = false); S.eyes.forEach(e => e.visible = false); S.phase = 'idle'; S.k = 0; S.roam = null; r.resolve(false); }
  setTimeout(() => { FN.abort = false; }, 50);
}

// ---- the night bits: little things the family gets up to (each one a few lines and a bit of moving about) ----
const fsay = (k, s) => FN.abort ? null : famSay(k, s);
const fwalk = (k, spot, o) => { const f = famBy(k); return f ? fnWalk(f, fnSpot(spot, f), o) : Promise.resolve(false); };
const fout = k => { const f = famBy(k); return f && f.inside ? fnExit(f) : Promise.resolve(); };
const fin = k => { const f = famBy(k); return f && !f.inside ? fnEnter(f) : Promise.resolve(); };
const fhop = async (k, n = 2) => { const f = famBy(k); if (!f) return; for (let i = 0; i < n; i++) { for (let s = 0; s <= 10; s++) { f.walkZ = Math.sin(s / 10 * Math.PI) * f.h * .3; await sleep(22); } await sleep(60); } f.walkZ = 0; };
const fspin = async k => { const f = famBy(k); if (!f) return; const r0 = f.g.rotation.z; for (let s = 0; s <= 30; s++) { f.g.rotation.z = r0 + s / 30 * Math.PI * 2; f.walkZ = Math.sin(s / 30 * Math.PI) * f.h * .15; await sleep(22); } f.walkZ = 0; };
const flook = (k, spot) => { const f = famBy(k); if (!f) return; const q = typeof spot === 'string' && !spot.startsWith('near:') && FAMILY.some(o => o.key === spot) ? famBy(spot).g.position : null; const s = q ? [q.x, q.y] : fnSpot(spot, f); fnFace(f, s[0], s[1]); };
const fsky = k => { const f = famBy(k); if (f) fnFace(f, f.g.position.x - 1, f.g.position.y); };   // turn to face the garden and the open sky
const fwait = ms => sleep(ms);
const fall = (...ps) => Promise.all(ps);
const moonWords = () => { const m = typeof SKY !== 'undefined' && SKY.moonNow; if (!m || !m.phase) return null; const k = m.phase.lit; return k > .97 ? 'round as a cookie' : k > .55 ? 'nearly round' : k > .45 ? 'half a cookie' : k > .05 ? 'a thin little smile' : null; };
const FAM_NIGHT = [
  { id: 'roof', cast: ['Fennel', 'Clover'], run: async () => {
    await fwalk('Fennel', 'door'); flook('Fennel', 'door'); await fsay('Fennel', 'Roof check. Very important. Roofs are sneaky at night.');
    await fin('Fennel'); for (let k = 0; k < 6; k++) { setTimeout(() => tone(900 + Math.random() * 300, .04, 'triangle', .05), k * 240 + Math.random() * 60); } await fwait(1700); await fout('Fennel');
    await fsay('Fennel', 'Roof is fixed. Mostly.'); await fwalk('Clover', 'near:Fennel'); flook('Clover', 'Fennel');
    await fsay('Clover', 'Mostly?'); await fsay('Fennel', 'Mostly mostly.'); await fhop('Fennel', 1); } },
  { id: 'sallyWiggle', cast: ['Hazel', 'Nub', 'Clover'], run: async () => {
    await fwalk('Hazel', 'hole'); flook('Hazel', [REF.sally.hole[0], REF.sally.hole[1]]); await fsay('Hazel', 'Sally? Are you awake? Do worms even sleep?');
    const r = fnSallyRoam(3); await fwait(2500); await fsay('Hazel', 'Hee hee! She\'s doing her midnight wiggle!');
    await fall(fwalk('Nub', 'near:Hazel'), fsay('Nub', 'Squeak! Squeak!')); await fwait(2500);
    await fsay('Clover', 'Mind your step, everyone. Sally has the right of way.'); await r;
    await fsay('Hazel', 'Goodnight, Sally. See you at breakfast.'); } },
  { id: 'moon', cast: ['Sprig', 'Hazel'], run: async () => {
    await fall(fwalk('Sprig', 'rimB'), fwalk('Hazel', 'rimA')); fsky('Sprig'); fsky('Hazel');
    const m = moonWords();
    await fsay('Sprig', m ? `Look at the moon! It's ${m} tonight.` : 'No moon tonight. Just stars and stars and stars.');
    await fsay('Hazel', m ? 'I bet it tastes like shortbread.' : 'The stars look like sugar sprinkles.');
    await fsay('Sprig', 'One day I am going to climb all the way up there.'); await fsay('Hazel', 'You can\'t even climb to the window yet.'); await fsay('Sprig', 'One day!'); } },
  { id: 'ladder', cast: ['Sprig', 'Clover'], run: async () => {
    await fwalk('Sprig', 'ladder'); flook('Sprig', [fnXC() + .01, 3.71]); await fsay('Sprig', 'Tonight is the night. I am climbing to the Great Indoors!');
    await fhop('Sprig', 2); await fsay('Clover', 'Sprig Thimblewhistle. Feet. On. The. Soil.'); await fsay('Sprig', '...Tomorrow is the night.');
    await fwalk('Sprig', 'home'); } },
  { id: 'hideSeek', cast: ['Hazel', 'Sprig', 'Nub'], run: async () => {
    await fsay('Hazel', 'Hide and seek! Sprig is it!'); await fin('Hazel'); flook('Sprig', 'sign');
    await fsay('Sprig', 'One, two, three... ten! Ready or not!'); await fwalk('Sprig', 'sign'); await fsay('Sprig', 'Not behind the sign...');
    await fwalk('Sprig', 'tulip'); await fsay('Sprig', 'Not under the tulip...'); await fwalk('Sprig', 'door'); await fsay('Sprig', 'Hmm. Nub, where is Hazel?');
    await fsay('Nub', 'Squeak!'); await fout('Hazel'); await fsay('Hazel', 'Boo! Hee hee hee!'); await fsay('Sprig', 'The house doesn\'t count!'); } },
  { id: 'stroll', cast: ['Clover', 'Nub'], run: async () => {
    await fsay('Clover', 'Come on, Nub. Our night stroll. Round the tulip and back.');
    await fwalk('Clover', 'tulip'); await fwalk('Nub', 'near:Clover'); await fsay('Nub', 'Squeak?');
    await fall(fwalk('Clover', 'end2'), fwait(600).then(() => fwalk('Nub', 'tulip'))); await fsay('Clover', 'That is the far end of the world. Well, of the flower box.');
    await fall(fwalk('Clover', 'home'), fwait(500).then(() => fwalk('Nub', 'home'))); await fsay('Nub', 'Squeak squeak!'); } },
  { id: 'nightShift', cast: ['Fennel', 'Clover', 'Sprig'], run: async () => {
    await fsay('Clover', 'Night shift, everyone. These stems will not straighten themselves.');
    await fall(fwalk('Fennel', 'end1'), fwalk('Sprig', 'middle'), fwalk('Clover', 'end2'));
    await fsay('Fennel', 'This one is leaning. Lean the other way, please.'); await fsay('Sprig', 'This one has a ladybug on it! Hello, ladybug!');
    await fsay('Clover', 'Good work. The flowers will look lovely for Big Gus in the morning.'); } },
  { id: 'counting', cast: ['Sprig', 'Hazel'], run: async () => {
    await fwalk('Sprig', 'rimC'); fsky('Sprig'); await fsay('Sprig', 'Three thousand and one... three thousand and two...');
    await fwalk('Hazel', 'near:Sprig'); flook('Hazel', 'Sprig'); await fsay('Hazel', 'What are you counting?'); await fsay('Sprig', 'Stars. Shh. Three thousand and three.');
    await fsay('Hazel', 'You counted that one already.'); await fsay('Sprig', '...One.'); } },
  { id: 'sallyDrink', cast: ['Fennel', 'Hazel'], run: async () => {
    await fwalk('Hazel', 'bowl'); flook('Hazel', [REF.sally.bowl[0], REF.sally.bowl[1]]); await fsay('Hazel', 'Are you thirsty, Sally?');
    const d = fnSallyDrink(); await fwait(1800); await fsay('Fennel', 'Fresh water from Big Gus. Only the best for Sally.'); await d; await fsay('Hazel', 'Sip, sip, sip. All gone!'); } },
  { id: 'snore', cast: ['Sprig', 'Clover', 'Fennel'], run: async () => {
    gusSnore(); await fwait(1600); await fwalk('Sprig', 'window'); flook('Sprig', 'window'); await fsay('Sprig', 'Listen! Big Gus is snoring!');
    gusSnore(); await fwait(1400); await fsay('Fennel', 'It sounds like a thunderstorm made of pillows.'); await fsay('Clover', 'Shh, everyone. Let him dream.'); } },
  { id: 'invention', cast: ['Fennel', 'Clover'], run: async () => {
    await fin('Fennel'); await fwait(1200); await fout('Fennel'); await fsay('Fennel', 'Behold! My newest invention!');
    await fwalk('Fennel', 'thimble'); flook('Fennel', [fnXC() + .06, 3.3]); await fsay('Fennel', 'A thimble... for listening to the night.');
    await fwalk('Clover', 'near:Fennel'); await fsay('Clover', 'That is the thimble we drink from, dear.'); await fsay('Fennel', '...For listening AND drinking. Very modern.'); } },
  { id: 'meeting', cast: ['Clover', 'Fennel', 'Sprig', 'Hazel', 'Nub'], run: async () => {
    await fsay('Clover', 'Family meeting! Everyone to the sign, please.');
    await fall(fwalk('Clover', 'sign'), fwait(300).then(() => fwalk('Fennel', 'near:Clover')), fwait(700).then(() => fwalk('Sprig', 'middle')), fwait(1000).then(() => fwalk('Hazel', 'tulip')), fwait(1300).then(() => fwalk('Nub', 'door')));
    await fsay('Clover', 'First item. Who left a sunflower seed on the roof?'); await fsay('Sprig', '...Nub did.'); await fsay('Nub', 'Squeak!');
    await fsay('Fennel', 'Second item. It was a very good seed. Meeting over.'); } },
  { id: 'snack', cast: ['Clover', 'Sprig', 'Hazel'], run: async () => {
    await fin('Clover'); await fwait(1500); await fout('Clover'); await fsay('Clover', 'Midnight snack! One crumb of Big Gus\'s toast each.');
    await fall(fwalk('Sprig', 'near:Clover'), fwalk('Hazel', 'near:Clover')); await fall(fhop('Sprig'), fhop('Hazel'));
    if (AC) sndBuf('bite-' + (1 + Math.floor(Math.random() * 3))).then(b => { if (!b) return; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.playbackRate.value = 1.9; g.gain.value = .25; s.connect(g).connect(sfxGain); s.start(); });     // a teeny crunch
    await fsay('Hazel', 'Crunchy! My favourite crumb ever.'); } },
  { id: 'goodnightGus', cast: ['Hazel', 'Clover'], run: async () => {
    await fwalk('Hazel', 'window'); flook('Hazel', 'window'); await fsay('Hazel', 'The Great Indoors is all dark. Goodnight, Big Gus.');
    await fsay('Clover', 'He can\'t hear you, sweet pea.'); await fsay('Hazel', 'He can hear it in his dreams.'); } },
  { id: 'dare', cast: ['Sprig', 'Clover'], run: async () => {
    await fwalk('Sprig', 'sign'); flook('Sprig', [fnXC() - .075, 3.61]); await fsay('Sprig', 'I bet I can jump high enough to touch the sign.');
    await fhop('Sprig', 3); await fsay('Sprig', 'I touched it! I touched it!'); await fsay('Clover', 'You touched the air near it.'); await fsay('Sprig', 'The air near it counts.'); } },
  { id: 'dance', cast: ['Hazel', 'Nub'], run: async () => {
    await fall(fwalk('Hazel', 'middle'), fwalk('Nub', 'near:Hazel')); await fsay('Hazel', 'Moonlight dance! Spin, Nub, spin!');
    await fall(fspin('Hazel'), fwait(200).then(() => fspin('Nub'))); await fsay('Nub', 'Squeeeak!'); await fall(fhop('Hazel', 2), fhop('Nub', 3)); await fsay('Hazel', 'We are the best dancers in the whole flower box.'); } },
  { id: 'grandTour', cast: ['Fennel', 'Sprig'], run: async () => {
    await fsay('Fennel', 'Everyone stand still. Sally is going on her grand tour.'); const r = fnSallyRoam(4); await fwait(3000);
    await fsay('Sprig', 'She\'s so long tonight! Is she getting longer?'); await fwait(2000); await fsay('Fennel', 'Worms grow a little every night. Like you.');
    await r; await fsay('Sprig', 'Bye, Sally!'); } },
  { id: 'snails', cast: ['Clover', 'Sprig'], run: async () => {
    await fwalk('Clover', 'rimA'); fsky('Clover'); await fsay('Clover', 'Snail patrol. All clear on this side.'); await fall(fwalk('Clover', 'rimC'), fwait(400).then(() => fwalk('Sprig', 'rimB')));
    await fsay('Sprig', 'What do we do if we see a snail?'); await fsay('Clover', 'We say good evening. Very politely. Then we move the lettuce.'); } },
  { id: 'storyTime', cast: ['Clover', 'Hazel', 'Nub', 'Fennel'], run: async () => {
    await fsay('Clover', 'Story time, inside. Hazel, Nub, in you go.'); await fin('Hazel'); await fin('Nub'); await fin('Clover');
    await fwalk('Fennel', 'door'); flook('Fennel', 'sign'); await fsay('Fennel', 'I will keep watch. Nothing gets past Fennel Thimblewhistle.'); await fwait(2500); await fsay('Fennel', 'Except moths. Moths get past.'); } },
  { id: 'everyoneOut', cast: ['Clover', 'Hazel', 'Nub', 'Sprig'], run: async () => {
    for (const k of ['Clover', 'Hazel', 'Nub', 'Sprig']) await fout(k);
    await fsay('Sprig', 'Is it morning yet?'); await fsay('Clover', 'Not even close. Plenty of night left.'); await fsay('Hazel', 'Yay! More night!'); } },
  { id: 'peekaboo', cast: ['Sprig', 'Hazel'], run: async () => {
    await fin('Sprig'); await fwalk('Hazel', 'door'); flook('Hazel', 'door'); await fsay('Hazel', 'Sprig? Are you in there?'); await fwait(1500);
    await fout('Sprig'); await fsay('Sprig', 'Peekaboo!'); await fhop('Hazel', 1); await fsay('Hazel', 'You can\'t peekaboo from a house! That\'s just coming out!'); } },
  { id: 'wishes', cast: ['Hazel', 'Sprig', 'Clover'], run: async () => {
    await fall(fwalk('Hazel', 'rimB'), fwalk('Sprig', 'rimC')); fsky('Hazel'); fsky('Sprig');
    await fsay('Hazel', 'If I see a shooting star, I\'m wishing for a bigger bed.'); await fsay('Sprig', 'I\'m wishing for a ladder that reaches the moon.');
    await fwalk('Clover', 'near:Hazel'); await fsay('Clover', 'I\'m wishing everyone wipes their feet.'); } },
  { id: 'homeAgain', cast: ['Fennel', 'Clover', 'Sprig', 'Hazel', 'Nub'], run: async () => {
    await fsay('Clover', 'Everyone back to your spots, please. Big Gus likes to see us in a nice row.');
    for (const k of ['Fennel', 'Clover', 'Sprig', 'Hazel', 'Nub']) await fout(k);
    await fall(...['Fennel', 'Clover', 'Sprig', 'Hazel', 'Nub'].map((k, i) => fwait(i * 350).then(() => fwalk(k, 'home'))));
    for (const k of ['Fennel', 'Clover', 'Sprig', 'Hazel', 'Nub']) { const f = famBy(k); if (f.homeRot != null) f.g.rotation.z = f.homeRot; }
    await fsay('Nub', 'Squeak.'); } },
];
// one little night bit for the family, one they haven't just done; the cast comes out of the house first if needed
async function famNightBit() {
  FN.abort = false;
  const recent = MEM.famBits || [], pool = FAM_NIGHT.filter(b => !recent.includes(b.id) && (b.id !== 'everyoneOut' || FAMILY.some(f => f.inside)) && (b.id !== 'homeAgain' || FAMILY.some(f => Math.hypot(f.g.position.x - f.base.x, f.g.position.y - f.base.y) > .03 || f.inside)));
  const bit = pickR(pool.length ? pool : FAM_NIGHT); MEM.famBits = [bit.id, ...recent].slice(0, 8); saveMem();
  for (const k of bit.cast) if (bit.id !== 'everyoneOut' && famBy(k).inside && !(bit.id === 'peekaboo' && k === 'Sprig')) await fout(k);
  try { await withTimeout(bit.run(), 120000); } catch (e) { diag('Thimblewhistles: ' + e.message); }
  for (let k = 0; k < 40 && FN.walk.size; k++) await sleep(200);      // let anyone still walking finish their steps
}
