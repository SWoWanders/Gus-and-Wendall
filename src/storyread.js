
// ============================================================================
// READING TIME. Wendell takes one of the three storybooks (storybooks.js) from the living-room shelf, sits in the teal
// lounge chair beside the bookcase, opens it on his lap and reads aloud, turning real pages with his fingers. Gus leans
// on the arm of the chair, peeking over his shoulder, and now and then says something about the story or the picture.
// The book: a cover on a hinge, two blocks of pages, and one leaf that curls over as it turns. Pages are painted on
// canvases as they are needed (storyart.js), and thrown away when the book is closed.
// ============================================================================
const SBR = {
  W: .2, H: .25, T: .018, tilt: 28 * Math.PI / 180, items: {}, rig: null, tex: new Map(), spread: 0, book: null, on: false,
  chair: { x: 3.25, y: .75, h: -147 * Math.PI / 180 },
  stand: [3.86, 1.21],                   // in front of the storybooks on the shelf
  toChair: [[3.65, 1.55], [3.2, 1.45]],   // round the front of the chair, clear of the coffee table
  gusWait: [3.5, 2.6], gusVia: [[3.72, 2.25], [3.68, 1.62]], gusSpot: [3.78, 1.17]      // (his big head clear of the bookshelf, his hips clear of the chair)
};
// a point beside the chair, in the chair's own frame (x across the seat, y front (-) to back (+)), as a spot in the room
function sbChair(lx, ly) { const { x, y, h } = SBR.chair, c = Math.cos(h), s = Math.sin(h); return [x + lx * c - ly * s, y + lx * s + ly * c]; }

// ---- the three books on the shelf, standing up with their spines out, next to the Big Book of Art ----
function buildStorybooks(xb, zb) {
  const D = .21, Tk = .036, Hh = .27;
  SB_BOOKS.forEach((bk, i) => {
    const g = new THREE.Group(); g.name = 'Storybook_' + bk.id;
    const cloth = new THREE.MeshStandardMaterial({ color: bk.cloth, roughness: .78 }), paper = new THREE.MeshStandardMaterial({ color: '#EFE6CF', roughness: .92 });
    const add = (geo, m, x, y, z) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; g.add(me); return me; };
    add(new THREE.BoxGeometry(D, .004, Hh), cloth, 0, -Tk / 2 + .002, Hh / 2);
    add(new THREE.BoxGeometry(D, .004, Hh), cloth, 0, Tk / 2 - .002, Hh / 2);
    add(new THREE.BoxGeometry(.006, Tk, Hh), cloth, -D / 2 + .003, 0, Hh / 2);
    add(new THREE.BoxGeometry(D - .008, Tk - .008, Hh - .012), paper, .002, 0, Hh / 2);
    const { ctx: sc, tex: st } = canvasTex(64, 512); sbDrawSpine(sc, bk, 64, 512); st.needsUpdate = true; st.anisotropy = 4;
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(Tk, Hh), new THREE.MeshStandardMaterial({ map: st, roughness: .7 })); sp.rotation.set(Math.PI / 2, 0, -Math.PI / 2, 'ZYX'); sp.position.set(-D / 2 - .0006, 0, Hh / 2); g.add(sp);
    const { ctx: cc, tex: ct } = canvasTex(512, 640); sbDrawCover(cc, bk); ct.needsUpdate = true; ct.anisotropy = 8;
    const cm = new THREE.MeshStandardMaterial({ map: ct, roughness: .72 });
    const cv = new THREE.Mesh(new THREE.PlaneGeometry(D, Hh), cm); cv.rotation.x = Math.PI / 2; cv.position.set(0, -Tk / 2 - .0006, Hh / 2); g.add(cv);
    g.position.set(xb - D / 2 - .006, 1.165 + i * .046, zb);
    COLL.props.add(g);
    regItem('story_' + bk.id, g, bk.title);
    GRIP_AT['story_' + bk.id] = .45;
    SBR.items[bk.id] = { g, bk, coverMat: cm };
  });
}

// ---- the open book, held on Wendell's lap ----
function sbRig() {
  if (SBR.rig) return SBR.rig;
  const { W, H } = SBR, R = new THREE.Group(); R.name = 'Storybook_Open'; R.visible = false;
  const mk = (geo, m, parent = R) => { const me = new THREE.Mesh(geo, m); me.castShadow = true; me.receiveShadow = true; me.frustumCulled = false; parent.add(me); return me; };
  const cloth = new THREE.MeshStandardMaterial({ color: '#2F5D3A', roughness: .8 }), edge = new THREE.MeshStandardMaterial({ color: '#EAE0C6', roughness: .95 }), endp = new THREE.MeshStandardMaterial({ color: '#C9BFA6', roughness: .9 });
  const cover = new THREE.MeshStandardMaterial({ roughness: .72 });
  const back = mk(new THREE.BoxGeometry(W + .008, H + .012, .004), cloth); back.position.set((W + .008) / 2, 0, -.002);
  mk(new THREE.BoxGeometry(.012, H + .012, .006), cloth).position.set(0, 0, -.003);
  const fp = new THREE.Group(); R.add(fp);
  const fb = mk(new THREE.BoxGeometry(W + .008, H + .012, .004), [cloth, cloth, cloth, cloth, cover, endp], fp); fb.position.set((W + .008) / 2, 0, .002);
  const lb = mk(new THREE.BoxGeometry(W, H, 1), edge), rb = mk(new THREE.BoxGeometry(W, H, 1), edge); lb.position.x = -W / 2; rb.position.x = W / 2;
  const pm = () => new THREE.MeshStandardMaterial({ roughness: .9, color: '#ffffff' });
  const lp = mk(new THREE.PlaneGeometry(W, H), pm()), rp = mk(new THREE.PlaneGeometry(W, H), pm()); lp.position.x = -W / 2; rp.position.x = W / 2;
  // the turning leaf: a strip of segments that curls as it goes over; the back is the same shape, seen from underneath
  const n = 14, lg = new THREE.PlaneGeometry(W, H, n, 1); lg.translate(W / 2, 0, 0);
  const lgB = new THREE.BufferGeometry(); lgB.setIndex(lg.index); lgB.setAttribute('position', lg.attributes.position); lgB.setAttribute('normal', lg.attributes.normal);
  const uv = lg.attributes.uv.clone(); for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); lgB.setAttribute('uv', uv);
  const lf = mk(lg, new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.FrontSide })), lbk = mk(lgB, new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.BackSide }));
  lf.visible = lbk.visible = false;
  Object.assign(SBR, { rig: R, cloth, cover, fp, lb, rb, lp, rp, leafGeo: lg, leafN: n, lf, lbk });
  // every frame: the hands follow the book (and the turning page)
  back.onBeforeRender = () => sbHands();
  return R;
}
// how thick the two piles of pages are, with s spreads turned
function sbPiles(s) { const L = sbLayout(SBR.book).length, f = Math.min(1, (2 * s) / Math.max(2, L - 2)), T = SBR.T; return [Math.max(.0015, T * f), Math.max(.0015, T * (1 - f))]; }
function sbSetPiles(tl, tr) {
  const { lb, rb, lp, rp } = SBR; lb.scale.z = tl; lb.position.z = tl / 2; rb.scale.z = tr; rb.position.z = tr / 2; lp.position.z = tl + .0007; rp.position.z = tr + .0007;
  SBR.tl = tl; SBR.tr = tr;
}
function sbPageTex(n) {
  const bk = SBR.book, L = sbLayout(bk), key = bk.id + ':' + n; if (SBR.tex.has(key)) return SBR.tex.get(key);
  const { ctx, tex } = canvasTex(SBP.W, SBP.H); if (L[n]) sbDrawPage(ctx, L[n]); else { ctx.fillStyle = '#F4EBD3'; ctx.fillRect(0, 0, SBP.W, SBP.H); }
  tex.anisotropy = 8; tex.needsUpdate = true; SBR.tex.set(key, tex); return tex;
}
function sbShow(mesh, n) { mesh.material.map = sbPageTex(n); mesh.material.needsUpdate = true; }
// lay the leaf: e = how far over it is (0 flat on the right pile, 1 flat on the left), curled with its corner leading
function sbLeaf(e) {
  const { W, leafGeo: g, leafN: n } = SBR, pos = g.attributes.position, th = Math.PI * e, bend = Math.sin(Math.PI * e) * .75;
  const [, trNext] = sbPiles(SBR.spread), [tlNext] = sbPiles(SBR.spread + 1);
  const z0 = SBR.tr + .0012, z1 = tlNext + .0012; let x = 0, z = z0 + (z1 - z0) * e; const xs = [0], zs = [z];
  for (let i = 1; i <= n; i++) { const u = (i - .5) / n, phi = th + bend * u * u; x += Math.cos(phi) * W / n; z += Math.sin(phi) * W / n; xs.push(x); zs.push(Math.max(z, 0)); }
  for (let row = 0; row < 2; row++) for (let i = 0; i <= n; i++) { const k = row * (n + 1) + i; pos.setX(k, xs[i]); pos.setZ(k, zs[i]); }
  pos.needsUpdate = true; g.computeVertexNormals(); g.attributes.normal.needsUpdate = true;
  return V(xs[n], 0, zs[n]);                        // where the outer edge of the page is now (its middle)
}
// where the book sits on his lap (in Wendell's own frame: he faces -y, his left is +x, z up from the floor)
function sbPlace(shift = 0) {
  const R = SBR.rig, a = SBR.tilt, c = Math.cos(a), s = Math.sin(a), H = SBR.H;
  const m = new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, -c, s), V(0, s, c));
  R.quaternion.setFromRotationMatrix(m);
  R.position.set(0, -.17 - H / 2 * c, WEN.s.hipH + WEN.s.legR + .03 + H / 2 * s).addScaledVector(V(-1, 0, 0), shift);
}
// the hands: SBR.hand[1] (left) and SBR.hand[-1] (right) are spots on the book (book coordinates), or a function giving one
function sbHands() {
  if (!SBR.hold || !SBR.rig.visible) return;
  for (const side of [1, -1]) {
    const h = SBR.hand[side]; if (!h) continue; const k = side === 1 ? 'reach' : 'reach2', pt = typeof h === 'function' ? h() : h;
    const w = SBR.rig.localToWorld(pt.clone()), inward = pt.x > 0 ? -1 : 1, want = SBR.rig.localToWorld(V(inward, .15, -.7).add(V(0, 0, 0))).sub(SBR.rig.localToWorld(V(0, 0, 0))).normalize();
    // on the open pages: palm flat down on the paper, fingers nearly straight (closed, the hands grip the sides as before)
    const flat = typeof h === 'function', palm = flat ? SBR.rig.localToWorld(V(0, 0, -1)).sub(SBR.rig.localToWorld(V(0, 0, 0))).normalize() : null;
    if (!WEN[k] || !WEN[k].on) WEN[k] = { side, on: true, grip: flat ? .05 : .7, palm, target: w, lean: .08, want, wantW: .0015, elbowOut: .02, elbowMax: .055, elbowW: 10 }; else Object.assign(WEN[k], { lean: .08, want, wantW: .0015, elbowOut: .02, elbowMax: .055, elbowW: 10, palm, grip: flat ? .05 : .7 }), WEN[k].target.copy(w);
  }
}
const sbHoldL = () => V(-SBR.W + .012, -.035, SBR.tl + .005);
const sbHoldR = () => V(SBR.W - .012, -.035, SBR.tr + .005);
const sbTw = (ms, f) => new Promise(res => { const t0 = performance.now(); const st = () => { const k = Math.min(1, (performance.now() - t0) / ms), e = k * k * (3 - 2 * k); f(e, k); k < 1 ? requestAnimationFrame(st) : res(); }; st(); });
// a point on the book, as a spot in the room (for looking and for the camera)
const sbAtBook = v => { SBR.rig.updateWorldMatrix(true, false); return root.worldToLocal(SBR.rig.localToWorld(v.clone())); };

// sit down with the closed book, then open it on the lap
async function sbOpen(bk, beforeLift) {
  try { await Promise.race([document.fonts.load('40px "Candy Crayon"'), sleep(1500)]); } catch {}      // Gus's crayon on the bookplate
  const R = sbRig(); SBR.book = bk; SBR.spread = 0; SBR.cloth.color.set(bk.cloth); SBR.cover.map = SBR.items[bk.id].coverMat.map; SBR.cover.needsUpdate = true;
  WEN.root.add(R); R.visible = true; sbPlace(-SBR.W / 2);
  const T = SBR.T; sbSetPiles(.0015, T); SBR.fp.position.z = T + .0015; SBR.fp.rotation.y = 0;
  sbShow(SBR.lp, 0); sbShow(SBR.rp, 1); SBR.lp.visible = SBR.lb.visible = false;
  SBR.hand = { 1: V(-.004, -.1, T + .002), [-1]: V(SBR.W + .004, -.1, T + .002) }; SBR.hold = true;      // gripping the sides, clear of the cover picture
  await sleep(700);
  if (beforeLift) await beforeLift();          // (a good look at the cover first)
  // the right hand lifts the cover by its edge and lays it over to the left
  const edge = () => { const a = SBR.fp.rotation.y; return V(Math.cos(a) * (SBR.W - .015), -.03, SBR.fp.position.z + .006 - Math.sin(a) * (SBR.W - .015)); };
  SBR.hand[-1] = edge; await sleep(450); SFX.click && SFX.click();
  await sbTw(1100, e => { SBR.fp.rotation.y = -Math.PI * e; SBR.fp.position.z = (T + .0015) * (1 - e); sbPlace(-SBR.W / 2 * (1 - e)); });
  SBR.lp.visible = SBR.lb.visible = true;
  SBR.hand[1] = sbHoldL; await sleep(250);
  // the right hand comes back over the book to its own edge, lifting a little on the way (not jumping)
  { const a = edge(); let e = 0; SBR.hand[-1] = () => { const b = sbHoldR(); return a.clone().lerp(b, e).add(V(0, 0, Math.sin(Math.PI * e) * .07)); };
    await sbTw(900, k => { e = k; }); SBR.hand[-1] = sbHoldR; }
  await sleep(1100);
}
// turn over one page, with the right hand at its top corner
async function sbTurn(ms = 1300) {
  const s = SBR.spread, L = sbLayout(SBR.book); if (2 * s + 3 > L.length) return false;
  const { lf, lbk } = SBR;
  sbShow(lf, 2 * s + 1); sbShow(lbk, 2 * s + 2); sbLeaf(0); lf.visible = lbk.visible = true;
  sbShow(SBR.rp, 2 * s + 3);
  const corner = e => { const tip = sbLeaf(e); return V(tip.x, SBR.H / 2 - .035, tip.z + .004); };
  SBR.hand[-1] = () => corner(0); await sleep(ms * .32);
  if (typeof sbRustle === 'function') sbRustle();
  const [, tr1] = sbPiles(s + 1);
  await sbTw(ms, e => { const t = corner(e); SBR.hand[-1] = t; if (e > .5) sbSetPiles(SBR.tl, tr1); });
  const [tl1] = sbPiles(s + 1); SBR.spread = s + 1; sbSetPiles(tl1, tr1); sbShow(SBR.lp, 2 * s + 2); lf.visible = lbk.visible = false;
  SBR.hand[-1] = sbHoldR; await sleep(ms * .3);
  return true;
}
// close the book again (and tidy the pages away)
async function sbClose() {
  if (!SBR.rig || !SBR.rig.visible) return;
  const T = SBR.T; sbSetPiles(.0015, T); SBR.spread = 0; SBR.lp.visible = false;
  const edge = () => { const a = SBR.fp.rotation.y; return V(Math.cos(a) * (SBR.W - .015), -.03, SBR.fp.position.z + .006 - Math.sin(a) * (SBR.W - .015)); };
  SBR.hand[-1] = edge; await sleep(400);
  await sbTw(1000, e => { SBR.fp.rotation.y = -Math.PI * (1 - e); SBR.fp.position.z = (T + .0015) * e; sbPlace(-SBR.W / 2 * e); });
  SBR.lb.visible = false; SFX.click && SFX.click(); SBR.hand[1] = V(-.004, -.1, T + .002); SBR.hand[-1] = V(SBR.W + .004, -.1, T + .002); await sleep(400);
}
function sbPutAway() {
  SBR.hold = false; if (SBR.rig) { SBR.rig.visible = false; if (SBR.rig.parent) SBR.rig.parent.remove(SBR.rig); }
  for (const t of SBR.tex.values()) t.dispose(); SBR.tex.clear();
  for (const k of ['reach', 'reach2']) if (WEN[k]) WEN[k].on = false;
}
// a soft papery rustle for each page (made on the spot: a short burst of filtered noise)
function sbRustle() {
  try { if (typeof AC === 'undefined' || !AC) return; const len = Math.floor(AC.sampleRate * .45), b = AC.createBuffer(1, len, AC.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) { const t = i / len, env = Math.sin(Math.PI * Math.min(1, t * 1.6)) * (1 - t) ** 1.5 * (.6 + .4 * Math.sin(t * 40)); d[i] = (Math.random() * 2 - 1) * env; }
    const src = AC.createBufferSource(); src.buffer = b; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = .6; const g = AC.createGain(); g.gain.value = .22;
    src.connect(f); f.connect(g); g.connect(typeof SFXBUS !== 'undefined' && SFXBUS ? SFXBUS : AC.destination); src.start(); } catch {}
}

// ---- the camera ----
const sbDir = () => store.get('cam', 'director') === 'director';
// for the close-ups the camera is where Wendell's eyes are, so his head and body step out of the picture (his arms stay)
function sbPov(on) {
  if (!!SBR.pov === on) return; SBR.pov = on; const keep = new Set([WEN.arm[1].sh, WEN.arm[-1].sh]), sleeves = [1, -1].flatMap(s => [...WEN.arm[s].sh.children, ...WEN.arm[s].el.children].filter(m => m !== WEN.arm[s].el && m !== WEN.arm[s].wr));   // sleeves and elbow patches
  // only his head and body are hidden (they would block the view); his arms run down to his hands and his lap sits under the book.
  // (just the tops of his upper arms, right at the camera, are tucked away, so they never cover the words)
  const upper = [1, -1].flatMap(s => WEN.arm[s].sh.children.filter(m => m !== WEN.arm[s].el && !m.isGroup));
  const parts = [...WEN.torso.children.filter(ch => !keep.has(ch)), WEN.head, ...(SBR.povUpper ? upper : [])].filter(Boolean);   // and his knees, under the book      // (his sleeves too: from up here they would cover the words)
  if (on) { SBR.povWas = new Map(parts.map(ch => [ch, ch.visible])); for (const ch of parts) ch.visible = false; }      // (remembering what was showing: a smock stays hidden)
  else { for (const [ch, v] of SBR.povWas || []) ch.visible = v; SBR.povWas = null; }
}
function sbCam(kind, side = 1) {
  if (!sbDir() || !SBR.rig) return; SHOW.camLock = true; const W = SBR.W;
  sbPov(kind === 'page' || kind === 'spread' || kind === 'cover');
  if (kind === 'page') {                                // one page, as Wendell sees it from his chair, so you can read along
    DIRECTOR.set(sbAtBook(V(side * .055, -.03, .43)), sbAtBook(V(side * W / 2, .006, 0)), true); DIRECTOR.closeIn = true;
  } else if (kind === 'cover') {                       // the closed book on his lap, cover up
    const T = SBR.T; DIRECTOR.set(sbAtBook(V(W / 2, -.03, .45)), sbAtBook(V(W / 2, .004, T)), true); DIRECTOR.closeIn = true;
  } else if (kind === 'spread') {                       // both pages, and his hands turning them
    DIRECTOR.set(sbAtBook(V(0, -.05, .56)), sbAtBook(V(0, .005, 0)), true); DIRECTOR.closeIn = true;
  } else if (kind === 'two') {                          // from in front of the chair: both of them, and the book
    const w = WEN.root; w.updateWorldMatrix(true, false);
    const P = root.worldToLocal(w.localToWorld(V(.35, -1.75, 1.25))), L = root.worldToLocal(w.localToWorld(V(-.28, -.1, .95)));
    DIRECTOR.set(P, L, true);
  } else if (kind === 'gus') {                          // Gus, peeking in, from the front
    const g = GUS.headWorld(), w = WEN.root; w.updateWorldMatrix(true, false);
    const P = root.worldToLocal(w.localToWorld(V(-.15, -1.25, 1.15)));
    DIRECTOR.set(P, g.clone().add(V(0, 0, -.08)), true);
  } else if (kind === 'shelf') DIRECTOR.set(V(2.9, 1.0, 1.35), V(4.15, 1.2, 1.0), true);
  else if (kind === 'chair') DIRECTOR.set(V(2.2, 2.2, 1.35), V(3.25, .9, .75), true);
}

// ---- Gus, peeking over the arm of the chair ----
function sbGusLean(on) {
  if (!on) { for (const k of ['reach', 'reach2']) if (GUS[k]) GUS[k].on = false; return; }
  const [ax, ay] = sbChair(-.42, -.18), hand = V(ax, ay, .655), loc = GUS.root.worldToLocal(RW(hand)), side = loc.x > 0 ? 1 : -1;
  GUS.reach = { side, on: true, grip: .2, target: RW(hand), lean: .35 }; GUS.sbLeanSide = side;
}
// point at the picture on a page (the other hand stays on the chair)
async function sbGusPoint(side) {
  const ps = -(GUS.sbLeanSide || 1), k = 'reach2', tgt = sbAtBook(V(side * SBR.W / 2, .035, .05));
  GUS[k] = { side: ps, on: true, grip: 0, point: true, target: RW(tgt), lean: .35 }; await sleep(1300); if (GUS[k]) GUS[k].on = false;
}

// ---- what to read ----
function sbPlan() {
  if (SBR.force) { const b = SB_BOOKS.find(x => x.id === SBR.force.book), s = b && b.stories.find(x => x.id === SBR.force.story); if (b) return { bk: b, picks: [s || b.stories[0]] }; }
  const seen = MEM.readSeen || [], lastBook = (MEM.readBooks || [])[0];
  const books = SB_BOOKS.filter(b => b.id !== lastBook), score = b => b.stories.filter(s => !seen.includes(b.id + ':' + s.id)).length;
  const bk = books.sort((a, b) => score(b) - score(a) + (Math.random() - .5) * 1.5)[0];
  const fresh = bk.stories.filter(s => !seen.includes(bk.id + ':' + s.id)), pool = fresh.length ? fresh : bk.stories;
  const first = pickR(pool), picks = [first];
  if (first.pages.length <= 3) { const more = bk.stories.filter(s => s.start > first.start && s.pages.length <= 4); const next = more.find(s => pool.includes(s)) || more[0]; if (next) picks.push(next); }
  return { bk, picks };
}
function sbRemember(bk, st) {
  const k = bk.id + ':' + st.id; MEM.readSeen = [k, ...(MEM.readSeen || []).filter(x => x !== k)].slice(0, 10);
  MEM.readBooks = [bk.id, ...(MEM.readBooks || []).filter(x => x !== bk.id)].slice(0, 2); saveMem();
}

// ---- the whole activity ----
async function readingTime() {
  if (SBR.on) return; SBR.on = true; diag('Reading Time');
  const say = (who, text, e = 'happy', x = {}) => performLine({ who, say: text, e, scripted: true, ...x });
  const { bk, picks } = (() => { for (const b of SB_BOOKS) sbLayout(b); return sbPlan(); })(); SHOW.putterNote = { book: bk.title };
  const key = 'story_' + bk.id;
  try {
    for (const p of [WEN, GUS]) { if (p.posture !== 'stand') p.stand(); if (p.held() && typeof putAwayHeld === 'function') await putAwayHeld(p); }
    for (const [w, t, e] of pickR(SB_READING_INTROS)) await say(w, t, e);
    // Wendell chooses a book from the shelf; Gus waits by the television, out of the way
    const gusOver = (async () => { await sleep(400); await goTo(GUS, 'tvSide'); await GUS.walkPath([SBR.gusWait]); GUS.faceToward(SBR.stand[0], SBR.stand[1]); })();
    await goTo(WEN, 'shelf'); await WEN.walkPath([SBR.stand]); WEN.faceToward(4.4, SBR.stand[1]);
    sbCam('shelf'); WEN.look = V(4.25, 1.21, 1.1); await sleep(400);
    await say('Wendell', pickR([`Now then. Let me see. Ah. ${bk.title}.`, `Hmm. Which one today? ${bk.title}, I think.`, `${bk.title}. A very good choice, if I say so myself.`]), 'thinking');
    await takeWithHand(WEN, key); WEN.look = null;
    // round to the front of the chair, turn, and sit down
    await WEN.walkPath([...SBR.toChair, sbChair(0, -.62)]);
    const f = [Math.sin(SBR.chair.h), -Math.cos(SBR.chair.h)];
    WEN.faceToward(WEN.pos().x + f[0], WEN.pos().y + f[1]); await sleep(500);
    const [sx, sy] = sbChair(0, -.2); WEN.sit(sx, sy, SBR.chair.h, .55, sbChair(0, -.62));
    await sleep(300);
    // the book from his hand to his lap
    ITEMS[key].obj.visible = false; WEN.dropRef(key); ITEMS[key].holder = null;
    await sbOpen(bk, async () => {
      sbCam('cover'); await sleep(900);
      await say('Wendell', pickR([`${bk.title}. ${bk.sub}.`, `${bk.title}. Oh, I do love this one.`, `${bk.title}. ${bk.sub}.`]), 'happy');
      await sleep(400);
    });
    // inside the cover: the bookplate, with Gus's crayon
    sbCam('page', -1); await sleep(1500);
    { const bp = pickR([[['Wendell', 'This book belongs to Wendell.', 'prim'], ['Gus', 'And Gus! I wrote that part!', 'excited'], ['Wendell', 'In crayon. Yes. I noticed.', 'happy']],
        [['Wendell', 'This book belongs to Wendell. And, apparently, Gus.', 'thinking'], ['Gus', 'We share!', 'excited']],
        [['Gus', 'Look! My name is in the book!', 'excited'], ['Wendell', 'In orange crayon, right next to mine.', 'happy']]]);
      for (const [w, t, e] of bp) await say(w, t, e); }
    await sleep(500);
    WEN.look = sbAtBook(V(0, 0, 0)); WEN.emotion = 'happy';
    // Gus comes over and leans on the arm of the chair
    await gusOver;
    const gusIn = (async () => { await GUS.walkPath([...SBR.gusVia, SBR.gusSpot]); const c = sbAtBook(V(0, 0, 0)); GUS.faceToward(c.x, c.y); await sleep(400); sbGusLean(true); GUS.look = c; })();
    sbCam('two');
    await say('Gus', pickR(['Ooh, I love this book!', 'Scoot over. I want to see the pictures.', 'I am ready. My ears are open.']), 'excited');
    await gusIn;
    await say('Wendell', pickR(['Comfortable?', 'Can you see?', 'All set?']), 'happy');
    await say('Gus', pickR(['Yep!', 'I can see everything!', 'Comfy as a cushion.']), 'happy');
    for (let si = 0; si < picks.length; si++) {
      const st = picks[si], startSpread = st.start / 2;
      if (si === 0) await say('Wendell', pickR([`Today, I think, ${st.title}.`, `Let us read ${st.title}.`, `Here is one I like. ${st.title}.`]), 'happy');
      else { await say('Wendell', pickR(['Shall we read one more?', 'There is time for another. A short one.']), 'happy'); await say('Gus', pickR(['One more! One more!', 'Yes, please!']), 'excited'); await say('Wendell', st.title + '.', 'happy'); }
      // turn to the story, quickly through the pages in between
      sbCam('spread');
      while (SBR.spread < startSpread) if (!(await sbTurn(SBR.spread < startSpread - 1 ? 650 : 1200))) break;
      await sleep(500);
      // read it, page by page
      for (let i = 0; i < st.pages.length; i++) {
        const pg = st.pages[i], n = st.start + i, side = n % 2 ? 1 : -1;
        if (side === -1 && SBR.spread * 2 < n) { sbCam('spread'); await sbTurn(); await sleep(300); }
        sbCam('page', side); const look = sbAtBook(V(side * SBR.W / 2, 0, 0)); WEN.look = look; GUS.look = look;
        if (i + 1 < st.pages.length) try { KOKO.prefetch([{ who: 'Wendell', say: sbSpeech(st.pages[i + 1]) }]); } catch {}
        await sleep(i === 0 ? 1200 : 700);                                    // a moment to look at the picture first
        await performLine({ who: 'Wendell', say: sbSpeech(pg), e: /ROAR|BLEW|TRIP, TRAP/.test(pg.t) ? 'excited' : 'happy', scripted: true, reading: true, lookAt: look });
        if (pg.moral) { await sleep(300); await performLine({ who: 'Wendell', say: pg.moral, e: 'prim', scripted: true, reading: true, lookAt: look }); }
        // Gus's remark about this page: usually, not always
        const slot = (st.gus || []).find(g => g[0] === i), chance = i === st.pages.length - 1 ? .75 : .6;
        if (slot && Math.random() < chance) {
          const r = pickR(slot.slice(1));
          if (Math.random() < .45) { sbCam('page', side); await sbGusPoint(side); }
          sbCam(Math.random() < .5 ? 'gus' : 'two');
          await performLine({ who: 'Gus', say: r[0], e: /[!?]/.test(r[0]) ? 'excited' : 'happy', scripted: true, lookAt: look, joke: true });
          if (r[1]) await performLine({ who: 'Wendell', say: r[1], e: 'happy', scripted: true });
          if (r[2]) await performLine({ who: 'Gus', say: r[2], e: 'silly', scripted: true });
          GUS.look = look; WEN.look = look;
        } else if (Math.random() < .08) {
          const r = pickR(SB_ANY); sbCam('gus');
          await performLine({ who: 'Gus', say: r[0], e: 'excited', scripted: true, lookAt: look });
          if (r[1]) await performLine({ who: 'Wendell', say: r[1], e: 'happy', scripted: true }); if (r[2]) await performLine({ who: 'Gus', say: r[2], e: 'silly', scripted: true });
        }
      }
      sbCam('two'); await say('Wendell', 'The end.', 'happy');
      for (const [w, t] of st.end || []) await say(w, t, w === 'Gus' ? 'excited' : 'happy');
      sbRemember(bk, st);
    }
    // close the book; Gus steps back to let Wendell up; the book goes back on the shelf
    await say('Wendell', pickR(['And that is enough reading for now.', 'We will save the rest for another day.', 'What a lovely read.']), 'happy');
    await say('Gus', pickR(['Thank you for reading, Wendell.', 'That was the best. Thank you, Wendell.', 'Can we read again tomorrow?']), 'happy');
    await say('Wendell', pickR(['Thank you for listening. Mostly quietly.', 'Any time, Gus.', 'Of course we can.']), 'happy');
    sbGusLean(false); GUS.look = null; sbPov(false);
    await Promise.all([sbClose(), GUS.walkPath([SBR.gusVia[1], SBR.gusVia[0], SBR.gusWait])]);
    sbPutAway(); WEN.look = null;
    ITEMS[key].obj.visible = true; WEN.take(key, 1);
    WEN.stand(); await sleep(300);
    await WEN.walkPath([...SBR.toChair.slice().reverse(), SBR.stand]); WEN.faceToward(4.4, SBR.stand[1]); await sleep(300);
    sbCam('shelf');
    await putWithHand(WEN, key, homeLocal(key), () => WEN.putBack(key));
    MEM.log.push({ t: Date.now(), title: 'Reading Time', premise: `Wendell read ${picks.map(s => '"' + s.title + '"').join(' and ')} from ${bk.title} aloud in the lounge chair, while Gus peeked over his shoulder`, lesson: 'the fun of a good story', element: 'none', prop: 'none', script: 'reading', score: 0, src: 'free' }); saveMem();
  } finally { sbCleanup(); }
}
// after anything (an interruption included): the book back on its shelf, hands free, everyone standing
function sbCleanup() {
  SBR.on = false; sbGusLean(false); sbPutAway(); if (SBR.pov) sbPov(false);
  for (const b of SB_BOOKS) { const it = ITEMS['story_' + b.id]; if (!it) continue; it.obj.visible = true; for (const p of [WEN, GUS]) if (p.held && (p.holding[1] === it.key || p.holding[-1] === it.key)) p.putBack(it.key); if (!it.holder) { it.home.parent.add(it.obj); it.obj.position.copy(it.home.pos); it.obj.quaternion.copy(it.home.quat); } }
  for (const p of [WEN, GUS]) { if (p.reach2 && p.reach2.point) p.reach2.on = false; }
  if (WEN.posture === 'sit' && Math.hypot(WEN.pos().x - SBR.chair.x, WEN.pos().y - SBR.chair.y) < .5) WEN.stand();
}
