// ============================================================================
// CHRISTMAS MORNING (December 25th): the presents.
// They wake up (nightcaps off, toque and glasses on), and Gus finds presents under the tree with his name on them.
// Wendell opens his first, the careful way (tape peeled, paper folded): A Teaspoon Christmas, straight onto the
// record player. Then Gus: the long box (shredded!) is a black light; the tube, a cardboard tube, has a poster
// inside: Lightning Biscuit, "Crumbs of Thunder". Wendell fetches a screwdriver and screws from the kitchen drawer,
// Gus brings the black light and his footstool, and the light goes up on the wall over the record console. Sticky
// tack from the craft basket in the bedroom, the poster up under it, the room lights down, the black light on, and
// the poster glows. To finish: Merry Christmas to the Thimblewhistles, who have made a tree of their own from a
// folded drink parasol and a strand of tinsel; Sprig hands Gus a tiny present; and Merry Christmas to everyone.
// Preview: ?preview=morning (START=gus | poster | glow | window to begin further in).
// ============================================================================
const XMO = { built: false, uv: 0, uvT: 0 };
const XMO_WALL = .066;                                   // the living room's west wall (the face of it), over the record console
const XMO_POSTER = { y: .55, z: 1.23, w: .383, h: .58 }; // the poster, centred over the console, its bottom edge just above the chair rail (z .92, which stands out from the wall)
const XMO_LAMP = { y: .55, z: 1.56, out: .13 };          // the black light bar, above it, held out from the wall on its bracket
const XMO_SEAT = { W: [1.62, 1.65], G: [1.62, 2.2] };    // on the sofa, side by side, facing the coffee table (east)
const XMO_STOOL = [.74, .28];                            // the footstool, in front of the console, beside Wendell
const XMO_WSTAND = [.74, .76];                           // where Wendell stands to put things on the wall
const XMO_FOLD = [2.55, 1.62, .444];                     // Wendell's folded wrapping paper: on the coffee table, by the chessboard
const XMO_SHOTS = {
  couch: [[3.55, 1.95, 1.35], [1.62, 1.95, .86]],
  couchClose: [[3.0, 1.95, 1.38], [1.72, 1.95, .95]],
  treeBox: [[3.15, 2.7, 1.3], [3.55, 3.75, .25]],
  tree: [[2.35, 3.0, 1.35], [3.85, 3.72, .55]],
  corner: [[3.1, .62, 2.0], [.5, .6, .95]],
  wall: [[2.3, .75, 1.8], [.1, .55, 1.22]],
  wallClose: [[1.25, .6, 1.38], [.07, .55, 1.23]],
  drawer: [[1.55, 4.95, 1.4], [1.0, 5.78, .8]],
  basket: [[6.0, 1.45, 1.15], [4.98, 2.5, .42]],
  wide: [[3.3, .7, 1.7], [1.6, 2.0, .9]],
  end: [[3.25, .85, 1.65], [2.2, 2.2, .95]]
};
function xmCam(k, cut = true) { SHOW.sceneCam = null; trCam(...XMO_SHOTS[k], cut); }

// ---- the props ----
function xmMat(col, o = {}) { return new THREE.MeshStandardMaterial({ color: col, roughness: o.r ?? .7, metalness: o.m ?? 0, emissive: o.em || '#000000', emissiveIntensity: o.ei ?? 0, transparent: !!o.op, opacity: o.op ?? 1, side: o.ds ? THREE.DoubleSide : THREE.FrontSide }); }
function xmMesh(geo, mat, pos, rot, parent) { const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); m.castShadow = true; m.receiveShadow = true; if (parent) parent.add(m); return m; }
function xmCanvas(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); draw(c, w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
// green paper with gold stars: Wendell's wrapping (the tags say "To Gus")
function xmPaper() {
  return new THREE.MeshStandardMaterial({ roughness: .55, map: xmCanvas(256, 256, (c, w, h) => { c.fillStyle = '#21613F'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#E6C255'; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const x = 26 + i * 51 + (j % 2) * 25, y = 26 + j * 51; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 6 : 14; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); } }) });
}
function xmTag(text) {
  return new THREE.MeshStandardMaterial({ roughness: .8, map: xmCanvas(256, 128, (c, w, h) => { c.fillStyle = '#FFFBF0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#21613F'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = '#3A2A20'; c.textAlign = 'center'; c.font = 'italic 700 38px Georgia, serif'; c.fillText('To Gus,', w / 2, 54); c.font = 'italic 30px Georgia, serif'; c.fillText(text, w / 2, 98); }) });
}
// a wrapped present: a paper box round whatever's inside, a ribbon both ways, a tag; plus the paper scraps it can be shredded into
function xmWrapBox(size, paper, tagMat) {
  const [w, d, h] = size, g = new THREE.Group(), rib = xmMat('#C8473B', { r: .35 });
  const wrap = new THREE.Group(); g.add(wrap);
  xmMesh(new THREE.BoxGeometry(w + .004, d + .004, h + .004), paper, [0, 0, h / 2], null, wrap);
  xmMesh(new THREE.BoxGeometry(w + .008, .025, h + .008), rib, [0, 0, h / 2], null, wrap); xmMesh(new THREE.BoxGeometry(.025, d + .008, h + .008), rib, [0, 0, h / 2], null, wrap);
  for (const s of [-1, 1]) { const lp = xmMesh(new THREE.TorusGeometry(.022, .007, 6, 14), rib, [s * .024, 0, h + .012], [Math.PI / 2, s * .5, 0], wrap); lp.scale.set(1, .6, 1); }
  xmMesh(new THREE.PlaneGeometry(.085, .042), tagMat, [w * .25, -d / 2 - .004, h * .55], [Math.PI / 2, 0, 0], wrap);
  g.userData.wrap = wrap; return g;
}
// the long tube, wrapped (paper twisted at both ends like a cracker)
function xmWrapTube(len, r, paper, tagMat) {
  const g = new THREE.Group(), wrap = new THREE.Group(); g.add(wrap); const rib = xmMat('#C8473B', { r: .35 });
  xmMesh(new THREE.CylinderGeometry(r + .004, r + .004, len, 20), paper, [0, 0, 0], [0, 0, Math.PI / 2], wrap);
  for (const s of [-1, 1]) { xmMesh(new THREE.CylinderGeometry(r * .35, r + .004, .05, 14), paper, [s * (len / 2 + .025), 0, 0], [0, 0, -s * Math.PI / 2], wrap); xmMesh(new THREE.CylinderGeometry(r * .5, r * .3, .03, 12), paper, [s * (len / 2 + .062), 0, 0], [0, 0, -s * Math.PI / 2], wrap);
    xmMesh(new THREE.TorusGeometry(r * .38, .005, 6, 14), rib, [s * (len / 2 + .048), 0, 0], [0, Math.PI / 2, 0], wrap); }
  xmMesh(new THREE.PlaneGeometry(.085, .042), tagMat, [len * .2, -r - .006, 0], [Math.PI / 2, 0, 0], wrap);
  g.userData.wrap = wrap; return g;
}
function xmBuild() {
  if (XMO.built) return; treeBuild(); const g0 = TREE.g0, paper = xmPaper();
  XMO.paper = paper;
  // ---- the black light, in its box (the box goes under the wrapping) ----
  const lampBox = xmWrapBox([.5, .12, .1], paper, xmTag('from Wendell')); lampBox.name = 'Gift_Black_Light'; g0.add(lampBox); XMO.lampBox = lampBox;
  const card = xmMat('#B9925F', { r: .9 });
  const inner = new THREE.Group(); lampBox.add(inner); inner.visible = false; XMO.lampCarton = inner;
  xmMesh(new THREE.BoxGeometry(.5, .12, .095), card, [0, 0, .0475], null, inner);
  const label = new THREE.MeshStandardMaterial({ roughness: .8, map: xmCanvas(512, 128, (c, w, h) => { c.fillStyle = '#16111F'; c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#8B3CFF'); g.addColorStop(1, '#E040FB');
    c.fillStyle = g; c.font = '900 64px "Arial Black", Impact, sans-serif'; c.textAlign = 'center'; c.fillText('BLACK LIGHT', w / 2, 80); c.fillStyle = '#BFA6FF'; c.font = '700 20px system-ui, sans-serif'; c.fillText('UV LED BAR  ·  SOLAR CHARGING', w / 2, 112); }) });
  xmMesh(new THREE.PlaneGeometry(.46, .09), label, [0, -.0605, .048], [Math.PI / 2, 0, 0], inner);
  const flap = new THREE.Group(); flap.position.set(0, .06, .096); inner.add(flap); xmMesh(new THREE.BoxGeometry(.5, .12, .004), card, [0, -.06, 0], null, flap); XMO.flap = flap;
  // the light itself: a black bar with a strip of UV LEDs along its underside, on an arm with a wall plate
  const lamp = new THREE.Group(); lamp.name = 'Black_Light'; const blk = xmMat('#1B1B1F', { r: .4, m: .3 });
  xmMesh(new THREE.CylinderGeometry(.022, .022, .42, 18), blk, [0, 0, 0], [0, 0, Math.PI / 2], lamp);
  for (const s of [-1, 1]) xmMesh(new THREE.CylinderGeometry(.023, .023, .006, 18), blk, [s * .213, 0, 0], [0, 0, Math.PI / 2], lamp);
  XMO.strip = xmMat('#3A2A55', { r: .3, em: '#9B4DFF', ei: 0 }); xmMesh(new THREE.BoxGeometry(.4, .012, .006), XMO.strip, [0, .006, -.02], null, lamp);
  xmMesh(new THREE.BoxGeometry(.012, .004, .008), xmMat('#444', { r: .5 }), [.17, -.016, .014], null, lamp);       // its switch
  const arm = new THREE.Group(); arm.position.set(0, .02, .012); lamp.add(arm); XMO.arm = arm;            // the arm runs back (+y, toward the wall) and up to the plate
  xmMesh(new THREE.BoxGeometry(.016, XMO_LAMP.out - .02, .006), blk, [0, (XMO_LAMP.out - .02) / 2, .02], [-.35, 0, 0], arm);
  const plate = xmMesh(new THREE.BoxGeometry(.06, .006, .07), blk, [0, XMO_LAMP.out - .02, .06], null, arm); XMO.plate = plate;
  XMO.screws = [-1, 1].map(s => { const sc = new THREE.Group(); xmMesh(new THREE.CylinderGeometry(.0045, .0045, .002, 10), xmMat('#C8C8C8', { m: .9, r: .3 }), [0, 0, 0], [Math.PI / 2, 0, 0], sc); xmMesh(new THREE.CylinderGeometry(.0018, .001, .022, 6), xmMat('#AAAAAA', { m: .9, r: .3 }), [0, .011, 0], [Math.PI / 2, 0, 0], sc); g0.add(sc); sc.visible = false; return sc; });
  inner.add(lamp); lamp.position.set(0, 0, .04); lamp.rotation.set(0, 0, 0); XMO.lamp = lamp;
  // the UV it throws: a violet spot down onto the poster, and a glow over the wall round it
  const sp = new THREE.SpotLight('#8A4DFF', 0, 2.2, .9, .6, 1.2); g0.add(sp); g0.add(sp.target); XMO.spot = sp;
  // ---- the tube, and the poster rolled up inside it ----
  const tube = xmWrapTube(.6, .048, paper, xmTag('from Wendell')); tube.name = 'Gift_Tube'; g0.add(tube); XMO.tube = tube;
  const kraft = xmMat('#A8825A', { r: .85 }), cardTube = new THREE.Group(); tube.add(cardTube); cardTube.visible = false; XMO.cardTube = cardTube;
  xmMesh(new THREE.CylinderGeometry(.045, .045, .6, 20, 1, true), kraft, [0, 0, 0], [0, 0, Math.PI / 2], cardTube).material.side = THREE.DoubleSide;
  xmMesh(new THREE.CylinderGeometry(.045, .045, .004, 20), kraft, [-.3, 0, 0], [0, 0, Math.PI / 2], cardTube);
  const cap = new THREE.Group(); cap.position.set(.3, 0, 0); cardTube.add(cap); xmMesh(new THREE.CylinderGeometry(.049, .049, .03, 20), xmMat('#2D2A26', { r: .6 }), [.012, 0, 0], [0, 0, Math.PI / 2], cap); XMO.cap = cap;
  const roll = xmMesh(new THREE.CylinderGeometry(.03, .03, .46, 18), xmMat('#F4F2EC', { r: .35 }), [0, 0, 0], [0, 0, Math.PI / 2]); g0.add(roll); roll.visible = false; XMO.roll = roll;
  // the poster: a sheet that hangs from its top edge (its origin), the picture on its front (+z); grows as it unrolls
  const loader = new THREE.TextureLoader(), tex = f => { const t = loader.load(f); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  XMO.texDay = tex('xmorning/poster-day.jpg'); XMO.texUV = tex('xmorning/poster-uv.jpg');
  XMO.posterMat = new THREE.MeshStandardMaterial({ map: XMO.texDay, roughness: .35, emissive: '#ffffff', emissiveMap: XMO.texUV, emissiveIntensity: 0 });
  const poster = new THREE.Group(); poster.name = 'Lightning_Biscuit_Poster'; g0.add(poster); poster.visible = false; XMO.poster = poster;
  const sheet = new THREE.Group(); poster.add(sheet); XMO.sheet = sheet;
  xmMesh(new THREE.PlaneGeometry(XMO_POSTER.w, XMO_POSTER.h), XMO.posterMat, [0, -XMO_POSTER.h / 2, .0008], null, sheet);
  xmMesh(new THREE.PlaneGeometry(XMO_POSTER.w, XMO_POSTER.h), xmMat('#F1EFEA', { r: .5 }), [0, -XMO_POSTER.h / 2, 0], [0, Math.PI, 0], sheet);    // its plain white back
  XMO.tacks = [[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([sx, b]) => xmMesh(new THREE.SphereGeometry(.008, 8, 6), xmMat('#8E9296', { r: .9 }), [sx * (XMO_POSTER.w / 2 - .02), -(b ? XMO_POSTER.h - .02 : .02), -.003], null, sheet));
  XMO.tacks.forEach(t => { t.scale.set(1, 1, .45); t.visible = false; });
  // the glow on the wall round it (only under the black light)
  const halo = xmMesh(new THREE.PlaneGeometry(.95, 1.2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
    map: xmCanvas(256, 320, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, h / 2); g.addColorStop(0, 'rgba(150,80,255,0.9)'); g.addColorStop(.45, 'rgba(120,60,255,0.45)'); g.addColorStop(1, 'rgba(90,40,200,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }) }));
  halo.castShadow = halo.receiveShadow = false; g0.add(halo); halo.visible = false; XMO.halo = halo;
  // ---- Wendell's folded paper, Gus's scraps ----
  XMO.folded = xmMesh(new THREE.BoxGeometry(.16, .16, .008), TRM.paper, [...XMO_FOLD], [0, 0, .2], g0); XMO.folded.visible = false;
  XMO.tapes = [[-.1, .158], [.1, .158], [0, -.158]].map(([x, y]) => xmMesh(new THREE.PlaneGeometry(.04, .018), xmMat('#F8F4E0', { r: .2, op: .75 }), [x, y, TR_GIFT[2] / 2 + .002], null, TREE.gift));
  XMO.scraps = []; const rib = xmMat('#C8473B', { r: .35 });
  for (let i = 0; i < 46; i++) { const s = .018 + Math.random() * .035, m = xmMesh(new THREE.PlaneGeometry(s, s * (.5 + Math.random() * .6)), i % 9 === 0 ? rib : paper, [0, 0, 0], null, g0); m.material = m.material; m.visible = false; m.userData.spin = Math.random() * 6; XMO.scraps.push(m); }
  for (const m of XMO.scraps) m.material = m.material === paper ? new THREE.MeshStandardMaterial({ map: paper.map, roughness: .55, side: THREE.DoubleSide }) : rib;
  // ---- the screwdriver and two screws, in the kitchen drawer; the sticky tack in the craft basket ----
  const sd = new THREE.Group(); sd.name = 'Screwdriver';
  xmMesh(new THREE.CylinderGeometry(.011, .013, .09, 10), xmMat('#C8473B', { r: .4 }), [0, 0, .045], [Math.PI / 2, 0, 0], sd); xmMesh(new THREE.CylinderGeometry(.0028, .0028, .09, 8), xmMat('#C8C8C8', { m: .9, r: .25 }), [0, 0, .135], [Math.PI / 2, 0, 0], sd);
  xmMesh(new THREE.BoxGeometry(.006, .0015, .01), xmMat('#C8C8C8', { m: .9, r: .25 }), [0, 0, .182], null, sd);
  LET.drawer.add(sd); sd.position.set(.02, .3, .752); sd.rotation.set(0, Math.PI / 2, .2); XMO.driver = sd; regItem('xm_driver', sd, 'the screwdriver');
  for (const [i, sc] of XMO.screws.entries()) { sc.userData.home = [.09 + i * .02, .31, .748]; }
  XMO.drawerScrews = XMO.screws.map((sc, i) => { const c = sc.clone(); LET.drawer.add(c); c.position.set(-.1 + i * .02, .3, .748); c.rotation.set(Math.PI / 2, 0, 0); c.visible = true; return c; });
  // (a group with the lump inside it: a held item's size is measured from its child meshes, and a bare mesh has none, which
  //  turned Gus's position into NaN the moment he picked it up)
  const tack = new THREE.Group(); tack.name = 'Sticky_Tack'; { const lump = xmMesh(new THREE.SphereGeometry(.022, 10, 8), xmMat('#8E9296', { r: .9 }), [0, 0, 0], null, tack); lump.scale.set(1.3, 1, .6); }
  COLL.props.add(tack); tack.position.set(KX.basket[0] + .03, KX.basket[1] - .03, .115); XMO.tack = tack; regItem('xm_tack', tack, 'the sticky tack');
  // ---- the Thimblewhistles' tree: a paper drink parasol, folded down, wound with a strand of tinsel, a sequin on top ----
  const par = new THREE.Group(); par.name = 'Parasol_Tree'; const xc = PLANTER.xIn - PLANTER.dep / 2;
  xmMesh(new THREE.CylinderGeometry(.0015, .0015, .13, 6), xmMat('#E8D6B0', { r: .8 }), [0, 0, .065], [Math.PI / 2, 0, 0], par);
  xmMesh(new THREE.ConeGeometry(.018, .085, 12, 1, true), xmMat('#3E9C6A', { r: .7, ds: true }), [0, 0, .09], [Math.PI / 2, 0, 0], par);
  for (let k = 0; k < 26; k++) { const t = k / 26, a = t * Math.PI * 6, r = .018 * (1 - t) + .003; xmMesh(new THREE.BoxGeometry(.006, .0015, .0015), xmMat('#D8DDE6', { m: 1, r: .15 }), [Math.cos(a) * r, Math.sin(a) * r, .05 + t * .085], [0, 0, a], par); }
  xmMesh(new THREE.OctahedronGeometry(.007), xmMat('#E6C255', { m: .7, r: .25, em: '#E6C255', ei: .3 }), [0, 0, .142], null, par);
  COLL.ext.add(par); par.position.set(xc + .04, 3.55, PLANTER.zt - .035); XMO.parasol = par; par.visible = false;
  // Sprig's present for Gus: a speck wrapped in a red sweet wrapper (one strand of their tinsel inside)
  const tiny = new THREE.Group(); xmMesh(new THREE.BoxGeometry(.016, .012, .012), xmMat('#D33A3A', { r: .3, m: .2 }), [0, 0, 0], null, tiny);
  for (const s of [-1, 1]) xmMesh(new THREE.ConeGeometry(.006, .01, 6), xmMat('#D33A3A', { r: .3, m: .2 }), [s * .012, 0, 0], [0, 0, s * Math.PI / 2], tiny);
  COLL.ext.add(tiny); tiny.visible = false; XMO.tiny = tiny; regItem('xm_tiny', tiny, 'the tiny present');
  // the last present: for Mr. Fennimore, the same size and shape as his tub of food flakes, a crayon tag
  const ff = new THREE.Group(); ff.name = 'Gift_For_Mr_Fennimore';
  xmMesh(new THREE.CylinderGeometry(.031, .031, .092, 24), TRM.paper, [0, 0, .046], [Math.PI / 2, 0, 0], ff); xmMesh(new THREE.CylinderGeometry(.033, .033, .016, 24), TRM.paper, [0, 0, .097], [Math.PI / 2, 0, 0], ff);
  xmMesh(new THREE.TorusGeometry(.012, .004, 6, 14), TRM.ribbon, [0, 0, .108], null, ff);
  const fTag = new THREE.MeshStandardMaterial({ roughness: .85, side: THREE.DoubleSide, map: xmCanvas(256, 160, (c, w, h) => { c.fillStyle = '#FFFBF0'; c.fillRect(0, 0, w, h);
    const crayon = (txt, x, y, size, col) => { c.font = `700 ${size}px "Comic Sans MS", "Chalkboard SE", system-ui, sans-serif`; c.textAlign = 'center'; c.fillStyle = col; for (let i = 0; i < 4; i++) { c.globalAlpha = .45; c.fillText(txt, x + (Math.random() - .5) * 2.5, y + (Math.random() - .5) * 2.5); } c.globalAlpha = 1; };
    crayon('To Mr. Fennimore', w / 2, 62, 30, '#1F5FB8'); crayon('From: Gus', w / 2, 118, 34, '#D33A3A'); c.strokeStyle = '#E2A02C'; c.lineWidth = 3; c.strokeRect(5, 5, w - 10, h - 10); }) });
  const ft = xmMesh(new THREE.PlaneGeometry(.06, .0375), fTag, [0, -.0335, .05], [Math.PI / 2, 0, -.1], ff); ft.castShadow = false;
  g0.add(ff); ff.visible = false; XMO.fishGift = ff;
  XMO.built = true; xmHome();
}
// where everything is on Christmas morning, before anyone opens anything
function xmHome() {
  const g0 = TREE.g0;
  const P = (o, p, q) => { g0.attach(o); o.position.set(...p); o.quaternion.copy(q || new THREE.Quaternion()); o.visible = true; };
  { const [x, y] = atS(-2.78, .52); P(XMO.lampBox, [x, y, 0], trQ(0, 0, -2.78 + Math.PI / 2)); XMO.lampBox.userData.wrap.visible = true; XMO.lampCarton.visible = false; XMO.flap.rotation.x = 0; XMO.lampCarton.add(XMO.lamp); XMO.lamp.position.set(0, 0, .04); XMO.lamp.quaternion.identity(); XMO.lamp.visible = true; XMO.arm.rotation.set(0, 0, 0); }
  { const [x, y] = atS(-1.72, .55); P(XMO.tube, [x, y, .053], trQ(0, 0, -1.72 + Math.PI / 2)); XMO.tube.userData.wrap.visible = true; XMO.cardTube.visible = false; XMO.cap.position.set(.3, 0, 0); XMO.cap.rotation.set(0, 0, 0); XMO.cardTube.add(XMO.cap); }
  XMO.roll.visible = false; XMO.poster.visible = false; XMO.sheet.scale.set(1, 1, 1); XMO.tacks.forEach(t => t.visible = false); XMO.halo.visible = false; XMO.halo.material.opacity = 0;
  XMO.folded.visible = false; XMO.tapes.forEach(t => { t.visible = true; TREE.gift.add(t); }); XMO.scraps.forEach(s => s.visible = false);
  XMO.screws.forEach(s => s.visible = false); XMO.drawerScrews.forEach(s => s.visible = true);
  for (const k of ['xm_driver', 'xm_tack']) { const it = ITEMS[k]; if (it.holder) it.holder.dropRef(k); it.holder = null; it.home.parent.add(it.obj); it.obj.position.copy(it.home.pos); it.obj.quaternion.copy(it.home.quat); it.obj.visible = true; }
  XMO.parasol.visible = true; XMO.tiny.visible = false; XMO.uv = XMO.uvT = 0; xmUV(0);
  { const [x, y] = atS(-2.85, .4); TREE.g0.attach(XMO.fishGift); XMO.fishGift.position.set(x, y, 0); XMO.fishGift.quaternion.identity(); XMO.fishGift.visible = true; }      // far at the back, under the tree
}
// the poster and the black light, up on the wall (where they stay after Christmas morning)
function xmWallPose() {
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0)));     // its picture facing into the room
  return { poster: trP([XMO_WALL + .002, XMO_POSTER.y, XMO_POSTER.z + XMO_POSTER.h / 2], q), lamp: trP([XMO_WALL + XMO_LAMP.out, XMO_LAMP.y, XMO_LAMP.z], trQ(0, 0, Math.PI / 2)) };
}
function xmOnWall() {
  const P = xmWallPose(), g0 = TREE.g0;
  g0.attach(XMO.poster); XMO.poster.position.copy(P.poster.p); XMO.poster.quaternion.copy(P.poster.q); XMO.poster.visible = true; XMO.sheet.scale.set(1, 1, 1); XMO.tacks.forEach(t => t.visible = true);
  g0.attach(XMO.lamp); XMO.lamp.position.copy(P.lamp.p); XMO.lamp.quaternion.copy(P.lamp.q); XMO.lamp.visible = true;
  XMO.screws.forEach((sc, i) => { sc.visible = true; sc.position.copy(xmScrewSpot(i)); sc.quaternion.copy(trQ(0, 0, Math.PI / 2)); });
  XMO.halo.position.set(XMO_WALL + .001, XMO_POSTER.y, XMO_POSTER.z); XMO.halo.quaternion.copy(P.poster.q); XMO.halo.visible = true;
  XMO.spot.position.set(XMO_WALL + XMO_LAMP.out + .02, XMO_LAMP.y, XMO_LAMP.z - .03); XMO.spot.target.position.set(XMO_WALL, XMO_POSTER.y, XMO_POSTER.z - .05); XMO.spot.target.updateMatrixWorld();
}
function xmScrewSpot(i) { return V(XMO_WALL + .004, XMO_LAMP.y + (i ? .022 : -.022), XMO_LAMP.z + .048); }
// the black light's effect: 0 (off) to 1 (on). The poster's glowing inks come up, the room goes down.
function xmUV(k) {
  XMO.uv = k; if (!XMO.built) return;
  XMO.posterMat.emissiveIntensity = 1.15 * k; XMO.posterMat.color.setScalar(1 - .82 * k);
  XMO.halo.material.opacity = .75 * k; XMO.spot.intensity = 5 * k; XMO.strip.emissiveIntensity = 2.5 * k;
}
function xmTick(dt) {
  if (!XMO.built) return;
  if (Math.abs(XMO.uvT - XMO.uv) > .002) { xmUV(XMO.uv + Math.sign(XMO.uvT - XMO.uv) * Math.min(Math.abs(XMO.uvT - XMO.uv), dt * 1.6)); applyLight(); }
  for (const s of XMO.scraps) if (s.userData.fly) { const f = s.userData.fly; f.t += dt; const e = Math.min(1, f.t / f.d); s.position.lerpVectors(f.a, f.b, e); s.position.z += Math.sin(e * Math.PI) * f.h; s.rotation.x += dt * s.userData.spin; s.rotation.y += dt * s.userData.spin * .7; if (e >= 1) { s.userData.fly = null; s.rotation.set(-Math.PI / 2 * 0, 0, Math.random() * 6); s.position.z = f.b.z; } }
}
function xmDone() { const t = trNow(); return !!MEM.xmMorning || t.y > 2026 || (t.y === 2026 && t.m === 11 && t.d >= 26); }
function xmMorningDue() { const t = trNow(); return !TREE.preview && t.m === 11 && t.d === 25 && t.o.hf >= 6.5 && !xmDone() && treeIsUp(); }
// after Christmas morning (and on reload): the poster and the light stay up on the wall; the black light is off
function xmSync() {
  if (!xmDone() && TREE.preview !== 'morning') { if (XMO.built) { for (const o of [XMO.lampBox, XMO.tube, XMO.poster, XMO.halo, XMO.fishGift]) o.visible = false; XMO.lamp.visible = false; XMO.parasol.visible = false; XMO.screws.forEach(s => s.visible = false); } return; }
  if (TREE.preview === 'morning') return; xmBuild();
  for (const o of [XMO.lampBox, XMO.tube, XMO.roll, XMO.folded]) o.visible = false; XMO.scraps.forEach(s => s.visible = false);
  xmOnWall(); XMO.uvT = XMO.uv = 0; xmUV(0); XMO.parasol.visible = true; XMO.tiny.visible = false;
  { const food = ITEMS.fish_flakes.obj.position; TREE.g0.attach(XMO.fishGift); XMO.fishGift.position.set(food.x - .1, food.y + .03, food.z); XMO.fishGift.quaternion.copy(trQ(0, 0, -.89)); XMO.fishGift.visible = true; }
}

// the tree as it is after Christmas Eve (for the preview, and if Christmas Eve's decorating never happened here)
function xmDressTree() {
  decBuild();
  if (decDone()) { DEC.dressed = null; decSync(); }
  else { decUndress(); decQuick('wheel', new Set()); const yaw = Math.atan2(TREE.spot[1] - DEC_WHEEL_AT[1], TREE.spot[0] - DEC_WHEEL_AT[0]) + Math.PI / 2; DEC.wheelG.visible = true; DEC.wheelG.position.set(...DEC_WHEEL_AT, 0); DEC.wheelG.rotation.set(0, 0, yaw); }
  DEC.lightsOn = true; DEC.wheelOn = false; DEC.dimT = 0; if (DEC.ornBox) DEC.ornBox.visible = false;
}
// ---- little helpers ----
const xmS = (who, say, e, g) => trSay(who, say, e, g);
const xmL = list => trLines(list);
async function xmSit(p, at) { await dWalk(p, [[at[0] + .43, at[1]]]); await dFace(p, 3, at[1]); await sleep(trMs(250)); p.sit(at[0], at[1], Math.PI / 2, .55); await sleep(trMs(350)); }
function xmUp(p) { p.stand(); }
// paper scraps off a present in Gus's lap, flying about and settling on the floor and the sofa
function xmShred(from, n0, n1) {
  for (let i = n0; i < n1; i++) { const s = XMO.scraps[i]; if (!s) continue; s.visible = true; const a = Math.random() * Math.PI * 2, r = .15 + Math.random() * .55;
    let b = V(from.x + .25 + Math.cos(a) * r, from.y + Math.sin(a) * r, .003 + Math.random() * .004); if (Math.random() < .25) b = V(XMO_SEAT.G[0] + (Math.random() - .5) * .25, from.y + (Math.random() - .5) * .5, .47);
    s.position.copy(from); s.userData.fly = { a: from.clone(), b, t: 0, d: .5 + Math.random() * .5, h: .15 + Math.random() * .25 }; }
}
// a nice close look at something held up (its front toward the room)
function xmLookAt(o, dist = .75, dz = 0) { const c = dAt(o).add(V(0, 0, dz)); trCam([c.x + dist, c.y - .05, c.z + .05], c.toArray(), true); DIRECTOR.closeIn = true; }

// ============================================================================
// THE SKIT
// ============================================================================
async function xmasMorningSkit() {
  xmBuild(); treeBuild(); TREE.busy = true; SHOW.putterNote = { xmasmorning: true };
  const W = WEN, G = GUS, al = REC.byKey.j7, gift = TREE.gift, at = XMO.startAt || window.__START || '';
  try {
    if (!TREE.stand.visible || TREE.stand.parent !== TREE.g) treeStanding();
    if (!TREE.preview && typeof decSync === 'function') decSync();
    xmHome(); giftShow(true); XMO.tapes.forEach(t => { TREE.gift.add(t); t.visible = true; });
    if (!at && !xmasAlbumOwned()) { al.jacket.visible = false; }
    if (!at) await xmWake();
    else xmQuick(at);
    if (!at) await xmWendellsPresent(al, gift);
    if (!at || at === 'gus') await xmGusBox();
    if (!at || at === 'gus' || at === 'poster') await xmGusTube();
    if (['', 'gus', 'poster', 'glow'].includes(at)) await xmPutUp(at === 'glow');
    if (at !== 'fish') await xmWindow();
    await xmFishGift();
    if (!TREE.preview) { MEM.xmMorning = true; MEM.xmasAlbum = true; saveMem(); }
    diag('Christmas morning: presents, the black light and the Lightning Biscuit poster');
  } finally {
    xmInsert(false); TREE.busy = false; TREE.follow = []; for (const p of [W, G]) letGoAll(p); SHOW.camLock = false; DIRECTOR.closeIn = false;
    if (W.root.position.z > .05 && W.scriptedHold) { W.scriptedHold = false; W.root.position.z = 0; }
    if (G.root.position.z > .05 && G.scriptedHold && !SHOW.planter) { G.scriptedHold = false; G.root.position.z = 0; }
    if (al && al.state === 'out') { applyPose(al.jacket, shelfPose(al)); al.state = 'shelf'; }
    if (TREE.gift) TREE.gift.visible = false;
    if (typeof DEC !== 'undefined') DEC.dimT = 0; XMO.uvT = 0;      // (afterwards: the room lights back on, the black light off)
    if (typeof trStoolHome === 'function') trStoolHome();
    xmasAlbumSync();
  }
}
// to begin part-way through (previews): everything that would have happened, done at once
function xmQuick(at) {
  const W = WEN, G = GUS, al = REC.byKey.j7;
  TREE.giftOpenedNow = true; TREE.gift.visible = false; al.jacket.visible = true; XMO.folded.visible = true;
  for (const p of [W, G]) { if (p.posture !== 'stand') p.stand(); capsOn(p, false); p.asleep = false; }
  W.putOnGlasses(); SHOW.mode = 'day'; applyLight();
  W.setPlace(XMO_SEAT.W[0] + .43, XMO_SEAT.W[1], Math.PI / 2); G.setPlace(XMO_SEAT.G[0] + .43, XMO_SEAT.G[1], Math.PI / 2);
  W.sit(...XMO_SEAT.W, Math.PI / 2, .55); G.sit(...XMO_SEAT.G, Math.PI / 2, .55);
  if (['poster', 'glow', 'window', 'fish'].includes(at)) { XMO.lampBox.userData.wrap.visible = false; XMO.lampCarton.visible = true; xmShred(V(1.9, 2.2, .7), 0, 46); TREE.g0.attach(XMO.lampBox); XMO.lampBox.position.set(1.62, 2.8, .52); XMO.lampBox.quaternion.copy(trQ(0, 0, Math.PI / 2)); }
  if (['glow', 'window', 'fish'].includes(at)) {
    XMO.tube.visible = false; XMO.lampBox.visible = false; xmOnWall();
    G.stand(); W.stand(); W.setPlace(...XMO_WSTAND, -Math.PI / 2); G.setPlace(1.2, .5, -Math.PI / 2);
  }
  if (at === 'fish') { G.setPlace(1.6, 3.25, Math.PI * .6); W.setPlace(2.22, 3.2, Math.PI * .6); }
}

// ---- 1. waking up ----
async function xmWake() {
  const W = WEN, G = GUS;
  if (W.posture !== 'lie' || G.posture !== 'lie') tuckIn(true);
  SHOW.camLock = true; camStars(); await sleep(trMs(1200));
  W.asleep = false; W.emotion = 'sleepy'; SNORE && SNORE.stop && SNORE.stop(); REF.sky.target = 0; SHOW.mode = 'day'; applyLight();
  G.asleep = false; G.emotion = 'excited';
  camBeds(); await sleep(trMs(600));
  await Promise.all([outOfBed(G), sleep(trMs(900)).then(() => outOfBed(W))]);
  await Promise.all([hatSwap(G, false), sleep(trMs(1500)).then(() => hatSwap(W, false))]);
  await goTo(W, 'night'); await nightstandGlasses(W, true);
  for (const p of [W, G]) capsOn(p, false);
  SHOW.camLock = false;
  dChat(); await xmL([['Gus', 'Wendell, it\'s Christmas, isn\'t it?', 'excited'], ['Wendell', 'It is indeed. Merry Christmas, Gus.', 'happy'], ['Gus', 'MERRY CHRISTMAS!', 'excited']]); dChat(false);
  // straight to the tree
  G.hurry = 1.5; await goTo(G, 'lBedDoor'); xmCam('tree'); await dWalk(G, [TR_GIFTSTAND()]); G.hurry = 1;
  await dFace(G, ...atS(-2.2, .4)); dLook(G, XMO.lampBox); G.play && G.play('reach');
  await xmS('Gus', 'There\'s something under here for me! I see my name on the tag!', 'excited');
  goTo(W, 'lBedDoor').then(() => dWalk(W, [atS(-1.15, 1.1)])).catch(() => {});
  await sleep(trMs(2200)); W.look = G;
  await xmS('Wendell', 'Would you like to open it?', 'happy');
  G.look = W; await xmS('Gus', 'Of course! But you go first, Wendell. I want to see you open yours!', 'excited');
}

// ---- 2. Wendell's present: tape peeled off, the paper folded, the album, onto the record player ----
async function xmWendellsPresent(al, gift) {
  const W = WEN, G = GUS;
  await goTo(W, 'sofa1'); xmCam('couch'); await xmSit(W, XMO_SEAT.W); W.look = G;
  await xmS('Wendell', 'Okay. Bring it here. I\'m very curious!', 'happy');
  // Gus fetches it from under the tree
  xmCam('tree'); await dWalk(G, [TR_GIFTSTAND()]); await dFace(G, ...giftPose().p.toArray().slice(0, 2)); dLook(G, gift);
  twoHands(G, gift, .15, 0, 0, { lean: .8 }); await handsReady(gift); SFX.crunch && SFX.crunch();
  await dCarryTo(gift, G, .37, .5, { q: GIFT_Q }, 900);
  xmCam('couch'); await dWalk(G, [[2.12, 2.32]]); await dFace(G, XMO_SEAT.W[0] + .2, XMO_SEAT.W[1]); uncarry(gift);
  await tweenTo(gift, trP([1.95, 1.72, .76], trQ(0, 0, Math.PI / 2).multiply(GIFT_Q_ME)), trMs(900));
  twoHands(W, gift, .15, .02, 0); await handsReady(gift); letGoAll(G);
  await tweenTo(gift, trP([1.94, 1.65, .7], trQ(0, 0, Math.PI / 2).multiply(GIFT_Q_ME)), trMs(700));
  // Gus sits beside him to watch
  await xmSit(G, XMO_SEAT.G); dLook(G, gift); dLook(W, gift);
  xmCam('couchClose');
  await xmS('Wendell', 'To Wendell, love Gus. How lovely.', 'happy');
  // the tape: one piece at a time, peeled off carefully
  const tapes = XMO.tapes.slice();
  for (const [i, t] of tapes.entries()) {
    const wp = dAt(t); await touchOn(W, i % 2 ? -1 : 1, wp, { ms: trMs(500), grip: .6, lean: .25 });
    noise(.25, .05, 0, 6000, 'highpass'); await tween(trMs(500), e => { t.rotation.x = -e * 1.4; t.position.z = TR_GIFT[2] / 2 + .002 + e * .02; }); t.visible = false; touchOff(W, i % 2 ? -1 : 1);
    if (i === 0) await xmL([['Gus', 'Just rip into it!', 'excited'], ['Wendell', 'Patience is a virtue, Gus.', 'prim']]);
    else await sleep(trMs(300));
  }
  // the paper off, the album inside it
  gift.updateMatrixWorld(true); const gp = COLL.props.worldToLocal(gift.getWorldPosition(V())), gq = gift.getWorldQuaternion(new THREE.Quaternion());
  al.jacket.visible = true; al.jacket.position.copy(gp); al.jacket.quaternion.copy(gq); al.state = 'out';
  gift.userData.rib.visible = false; gift.userData.tag.visible = false; gift.userData.bow.visible = false; noise(.4, .08, 0, 4200, 'highpass');
  const [h0, h1] = gift.userData.halves;
  await tween(trMs(1100), e => { h0.position.x = -TR_GIFT[0] / 4 - e * .2; h1.position.x = TR_GIFT[0] / 4 + e * .2; h0.rotation.y = -e * .9; h1.rotation.y = e * .9; });
  twoHands(W, al.jacket, .15, .02, 0); TREE.giftOpenedNow = true; if (!TREE.preview) { MEM.xmasAlbum = true; saveMem(); }
  // and folded: in half, in half again, and set tidily on the coffee table beside the chessboard
  await tween(trMs(800), e => { for (const h of [h0, h1]) { const s = Math.max(.05, 1 - e * .75); h.scale.set(s, s, 1); } }); h0.visible = h1.visible = false; gift.visible = false;
  XMO.folded.visible = true; XMO.folded.position.set(1.98, 1.42, .7); await tweenTo(XMO.folded, trP([...XMO_FOLD], trQ(0, 0, .2)), trMs(800), null, true); SFX.click && SFX.click();
  await tweenTo(al.jacket, carryPose(W, .3, .8, { q: GIFT_Q }), trMs(900));
  await xmL([['Wendell', 'I think I know what this is! The new Christmas album from the Teaspoon Trio!', 'surprised'], ['Wendell', 'Gus, what a wonderful gift. How thoughtful! I\'ll put it on right away!', 'happy'], ['Gus', 'I knew you\'d like it!', 'proud']]);
  // over to the record corner, filed, then played the proper, careful way
  W.stand(); await carryTo(al.jacket, W, .3, .7, { q: GIFT_Q }, 500);
  await goTo(W, 'records'); xmCam('corner'); W.faceToward(.27, .52); await sleep(trMs(300)); uncarry(al.jacket);
  await tweenTo(al.jacket, shelfPose(al), trMs(1100), null, true); al.state = 'shelf'; letGoAll(W);
  await doAction(W, 'play_j7').catch(e => diag('Christmas record: ' + e.message)); SHOW.sceneCam = null; xmCam('corner');
  W.look = G; await xmS('Wendell', 'Remarkable! Thank you, Gus.', 'happy');
}

// ---- 3. Gus's long box: shredded, a black light ----
async function xmGusBox() {
  const W = WEN, G = GUS, box = XMO.lampBox;
  if (G.posture === 'sit') { xmCam('couch'); await xmL([['Gus', 'My turn! My turn!', 'excited']]); }
  else await xmS('Gus', 'My turn! My turn!', 'excited');
  W.look = G; await xmS('Wendell', 'Quite right. Open the big rectangular one first.', 'happy');
  if (W.posture !== 'sit') { await goTo(W, 'sofa1'); xmCam('couch'); xmSit(W, XMO_SEAT.W).catch(() => {}); }
  xmUp(G); xmCam('treeBox'); await dWalk(G, [atS(-2.95, .95)]); await dFace(G, dAt(box).x, dAt(box).y); dLook(G, box);
  twoHands(G, box, .2, 0, .05, { lean: .7 }); await handsReady(box); SFX.crunch && SFX.crunch();
  await dCarryTo(box, G, .32, .52, {}, 800);      // crosswise, so it's never through his tummy
  await goTo(G, 'sofa2'); xmCam('couch'); await dWalk(G, [[XMO_SEAT.G[0] + .43, XMO_SEAT.G[1]]]); await dFace(G, 3, XMO_SEAT.G[1]); uncarry(box);
  G.sit(...XMO_SEAT.G, Math.PI / 2, .55); await sleep(trMs(300));
  await tweenTo(box, trP([1.92, 2.2, .62], trQ(0, 0, Math.PI / 2)), trMs(600)); twoHands(G, box, .2, 0, .05);
  xmCam('couchClose');
  // he looks at it, at Wendell, at it again; blinks twice... and then the paper goes everywhere
  dLook(G, box); await sleep(trMs(900)); G.look = W; await sleep(trMs(900)); dLook(G, box); await sleep(trMs(500));
  G.emotion = 'sleepy'; await sleep(160); G.emotion = 'excited'; await sleep(220); G.emotion = 'sleepy'; await sleep(160); G.emotion = 'excited'; await sleep(trMs(400));
  { const c = dAt(box).add(V(0, 0, .1)), half = (s, k) => touchOn(G, s, c.clone().add(V(.02, s * .12 + k * .03, .02)), { ms: 110, grip: .9, lean: .3 });
    box.userData.wrap.visible = false; XMO.lampCarton.visible = true;
    for (let k = 0; k < 10; k++) { half(k % 2 ? 1 : -1, (k % 3) - 1); noise(.16, .14, 0, 3800 + k * 200, 'highpass'); xmShred(c, k * 4, k * 4 + 5); await sleep(115); }
    xmShred(c, 40, 46); touchOff(G, 1); touchOff(G, -1); twoHands(G, box, .2, 0, .05); }
  W.look = G; W.emotion = 'thinking';
  await xmS('Wendell', 'Interesting technique.', 'thinking');
  dLook(G, box); await xmS('Gus', 'What is this?', 'curious');
  W.emotion = 'happy'; await xmS('Wendell', 'It\'s a black light.', 'happy');
  G.look = W; await xmS('Gus', 'What do I use it for?', 'curious');
  await xmS('Wendell', 'You\'ll soon see. Go ahead and open your next present.', 'happy');
  // the box goes down on the sofa beside him
  await tweenTo(box, trP([1.62, 2.8, .52], trQ(0, 0, Math.PI / 2)), trMs(700), null, true); letGoAll(G);
}

// ---- 4. the tube: a cardboard tube (!), a poster inside ----
async function xmGusTube() {
  const W = WEN, G = GUS, tube = XMO.tube;
  xmUp(G); xmCam('tree'); await dWalk(G, [atS(-1.55, 1.0)]); await dFace(G, dAt(tube).x, dAt(tube).y); dLook(G, tube);
  twoHands(G, tube, .22, 0, 0, { lean: .7 }); await handsReady(tube);
  await dCarryTo(tube, G, .3, .55, {}, 800);
  await goTo(G, 'sofa2'); xmCam('couch'); await dWalk(G, [[XMO_SEAT.G[0] + .43, XMO_SEAT.G[1]]]); await dFace(G, 3, XMO_SEAT.G[1]); uncarry(tube);
  G.sit(...XMO_SEAT.G, Math.PI / 2, .55); await sleep(trMs(300));
  await tweenTo(tube, trP([1.92, 2.2, .66], trQ(0, 0, Math.PI / 2)), trMs(600)); twoHands(G, tube, .22, 0, 0);
  xmCam('couchClose'); dLook(G, tube); W.look = G;
  await xmS('Gus', 'What could this be? It\'s long... a hamster?', 'curious');
  await xmS('Wendell', 'No. Not a hamster.', 'happy');
  // slowly this time: the twists at the ends, then the paper off
  noise(.5, .06, 0, 3000, 'highpass'); await sleep(trMs(600)); noise(.7, .08, 0, 3600, 'highpass');
  tube.userData.wrap.visible = false; XMO.cardTube.visible = true; xmShred(dAt(tube), 0, 6); await sleep(trMs(400));
  await xmS('Gus', 'A cardboard tube! Thank you, Wendell! That is so silly! I love it!', 'excited');
  // waving it about in one hand
  letGo(G, -1); holdOn(G, 1, tube, [.18, 0, 0], { grip: .9 });
  for (let k = 0; k < 3; k++) { await tweenTo(tube, trP([1.95, 2.05, .9], trQ(.4, 0, Math.PI / 2 + .6)), trMs(300)); await tweenTo(tube, trP([1.92, 2.35, .82], trQ(-.4, 0, Math.PI / 2 - .5)), trMs(300)); }
  await tweenTo(tube, trP([1.92, 2.2, .66], trQ(0, 0, Math.PI / 2)), trMs(400)); twoHands(G, tube, .22, 0, 0);
  W.look = G; await xmS('Wendell', 'Look inside it, Gus!', 'happy');
  // the cap off, a peek in, and the poster drawn out
  await touchOn(G, 1, dAt(XMO.cap), { ms: trMs(400), grip: .8, lean: .2 }); SFX.click && SFX.click();
  TREE.g0.attach(XMO.cap); await tweenTo(XMO.cap, trP(dAt(XMO.cap).add(V(.05, .1, .02)), XMO.cap.quaternion), trMs(400)); await tweenTo(XMO.cap, trP([1.62, 2.5, .47], trQ(0, 0, 0)), trMs(500), null, true); touchOff(G, 1);
  await tweenTo(tube, trP([1.95, 2.2, .86], trQ(.6, 0, Math.PI / 2, 'XYZ')), trMs(600)); dLook(G, XMO.cap.parent === TREE.g0 ? tube : tube);
  await xmS('Gus', 'There\'s something in here!', 'surprised');
  XMO.roll.visible = true; TREE.g0.attach(XMO.roll); { const e = dAt(tube); XMO.roll.position.copy(e); XMO.roll.quaternion.copy(tube.quaternion); }
  letGo(G, 1); holdOn(G, 1, XMO.roll, [.2, 0, 0], { grip: .9 }); await tweenTo(XMO.roll, trP(dAt(tube).add(V(-.06, .1, .1)), trQ(0, 0, Math.PI / 2 + .3)), trMs(800));
  letGoAll(G); await tweenTo(tube, trP([1.66, 2.0, .48], trQ(0, 0, .3)), trMs(500), null, true);
  twoHands(G, XMO.roll, .2, 0, 0);
  W.look = G; await xmS('Wendell', 'Unroll it!', 'happy');
  await xmS('Gus', 'What is it? What is it?', 'excited');
  // he stands, and unrolls it in front of himself, its picture toward him
  // (the roll goes with him, held in front, as he steps out from the sofa)
  xmUp(G); await carryTo(XMO.roll, G, .3, .85, {}, 400); await dWalk(G, [[2.2, 2.25]]); await dFace(G, 3.2, 2.25); uncarry(XMO.roll);
  const P = XMO.poster; TREE.g0.attach(P); P.visible = true;
  { const c = carryPose(G, .5, 1.06, {}); P.position.copy(c.p); }      // held out at arm's length, clear of his tummy (and of his face: he stands up straight to hold it)
  P.quaternion.copy(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, -1, 0), V(0, 0, 1), V(-1, 0, 0))));     // its picture toward Gus (west)
  XMO.sheet.scale.y = .02; letGoAll(G); twoHands(G, P, XMO_POSTER.w / 2 - .02, -.01, 0, { lean: .08 });
  XMO.roll.visible = true; noise(.9, .05, 0, 2500, 'highpass');
  await tween(trMs(1100), e => { XMO.sheet.scale.y = Math.max(.02, e); const b = P.localToWorld(V(0, -XMO_POSTER.h * e, .03)); XMO.roll.position.copy(root.worldToLocal(b)); XMO.roll.quaternion.copy(trQ(0, 0, Math.PI / 2)); });
  XMO.roll.visible = false; dLook(G, P);
  await xmS('Gus', 'A Lightning Biscuit poster! Gnarly!', 'excited');
  // turned round to show us, and a good close look at the whole of it
  { const qA = P.quaternion.clone(), qB = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0)));
    const pA = P.position.clone(), pB = carryPose(G, .6, 1.12, {}).p;      // and out a little further, so it never touches him as it swings round
    await tween(trMs(800), e => { P.quaternion.slerpQuaternions(qA, qB, e); P.position.lerpVectors(pA, pB, e); }); }
  { const c = dAt(P).add(V(0, 0, -XMO_POSTER.h / 2)); trCam([c.x + 1.05, c.y, c.z + .02], c.toArray(), true); DIRECTOR.closeIn = true; }
  await sleep(trMs(3200));
  xmCam('couch'); W.look = G;
  await xmS('Wendell', 'It\'s a special kind of poster, Gus. It glows when it\'s under a black light!', 'happy');
  await xmS('Gus', 'OH! That\'s what the lamp is for!', 'excited');
  await xmS('Wendell', 'That\'s right. Let me put it up for you.', 'happy');
  // Wendell takes it from him and lays it face down on the sofa, for now
  xmUp(W); trCam([3.6, .9, 1.9], [2.5, 2.25, .8], true); await dWalk(W, [[2.05, 1.62], [2.1, 1.38], [2.98, 1.38], [2.98, 2.25]]); await dFace(W, 2.2, 2.25); twoHands(W, P,   // (round the far side of the coffee table: Gus is standing in the gap by the sofa)
     XMO_POSTER.w / 2 - .02, -.01, 0); await handsReady(P); letGoAll(G);
  // he carries it back round the table to the sofa, flat and face down, its top edge toward him and the rest out in front
  await carryTo(P, W, .28, .9, { q: XM_FLAT_Q }, 800);
  await dWalk(W, [[2.98, 1.38], [2.1, 1.38], [2.0, 1.75]]); await dFace(W, 1.5, 1.95); uncarry(P);
  await tweenTo(P, trP([1.62, 1.95, .54], new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(1, 0, 0), V(0, 0, -1)))), trMs(900), null, true); letGoAll(W);
}

// ---- 5. putting it up: screwdriver and screws, the black light, the footstool, the sticky tack ----
// flat and face down in someone's hands (in the carrier's own frame: its top edge nearest him, the sheet out in front)
const XM_FLAT_Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 1, 0), V(0, 0, -1)));
async function xmPutUp(glowOnly) {
  const W = WEN, G = GUS, lamp = XMO.lamp, D = ITEMS.xm_driver;
  if (!glowOnly) {
    // the screwdriver and screws, from the kitchen drawer
    if (G.posture === 'stand') await xmSit(G, XMO_SEAT.G);      // (Gus sits back down first, out of the gap between the sofa and the table that Wendell walks through)
    xmUp(W); await goTo(W, 'kMid'); drawerCam(); SHOW.camLock = true; await dWalk(W, [LET.stand]); W.faceToward(LET.cx, 6.2); await sleep(trMs(300));
    await slideDrawer(W, -1, .22); dLook(W, D.obj);
    W.reach = { side: 1, on: true, grip: 1, target: LET.drawer.localToWorld(V(.02, .3, .8)), lean: .5 }; await sleep(trMs(600)); W.take('xm_driver', 1); W.reach.on = false;
    W.reach2 = { side: -1, on: true, grip: 1, target: LET.drawer.localToWorld(V(-.09, .3, .79)), lean: .5 }; await sleep(trMs(600)); XMO.drawerScrews.forEach(s => s.visible = false); W.reach2.on = false; SFX.click && SFX.click();
    await xmS('Wendell', 'Screwdriver. Two screws.', 'happy');
    await slideDrawer(W, -1, 0);
    await goTo(W, 'records'); xmCam('corner'); await dWalk(W, [XMO_WSTAND]); await dFace(W, XMO_WALL, XMO_WSTAND[1]);
    { const it = ITEMS.xm_driver; if (it.holder) it.holder.dropRef('xm_driver'); TREE.g0.attach(it.obj); it.obj.position.set(.42, .9, .63); it.obj.quaternion.copy(trQ(Math.PI / 2, 0, .3, 'XYZ')); it.holder = null; } SFX.click && SFX.click();
    XMO.screws.forEach((s, i) => { s.visible = true; s.position.set(.42, .82 + i * .025, .623); s.quaternion.copy(trQ(Math.PI / 2, 0, 0, 'XYZ')); });
    await xmS('Wendell', 'Bring the black light over here, Gus!', 'happy');
    await dWalk(W, [[1.12, 1.3]]); await dFace(W, .7, .5);      // out of Gus's way while he brings things
    // Gus opens the box and lifts the light out
    xmUp(G); xmCam('couch'); await dWalk(G, [[2.08, 2.8]]); await dFace(G, 1.62, 2.8); dLook(G, XMO.lampBox);
    await touchOn(G, 1, dAt(XMO.flap).add(V(0, -.06, .01)), { ms: trMs(400), grip: .7, lean: .6 }); await tween(trMs(500), e => XMO.flap.rotation.x = -e * 2.2); touchOff(G, 1);
    TREE.g0.attach(lamp); twoHands(G, lamp, .15, 0, 0, { lean: .6 }); await handsReady(lamp);
    await tweenTo(lamp, trP(dAt(lamp).add(V(0, 0, .2)), lamp.quaternion), trMs(500)); await dCarryTo(lamp, G, .32, .7, {}, 600);
    await goTo(G, 'records'); xmCam('corner'); await dWalk(G, [[.86, .32]]); await dFace(G, .3, .32); uncarry(lamp);
    await xmS('Wendell', 'Good. Can you also bring your footstool over here?', 'happy');
    await tweenTo(lamp, trP([.36, .3, .645], trQ(0, 0, Math.PI / 2)), trMs(700), null, true); letGoAll(G); SFX.click && SFX.click();
    await xmS('Gus', 'Coming right up!', 'excited');
    // the footstool, from the kitchen
    const st = trStool(), it = ITEMS.footstool; if (it.holder) it.holder.dropRef('footstool'); it.holder = null;
    await goTo(G, 'kIn'); const h = KX.stoolHome; await dWalk(G, [[h.x + .5, h.y - .1]]); G.faceToward(h.x, h.y); await sleep(trMs(200));
    stoolGrip(G, st); await handsReady(st); root.attach(st);
    await tweenTo(st, trP([h.x + .1, h.y, .12], st.quaternion), trMs(500)); await tweenTo(st, carryPose(G, ...TR_STOOLCARRY), trMs(700)); carry(st, G, ...TR_STOOLCARRY);
    await goTo(G, 'records'); xmCam('corner'); await dWalk(G, [[XMO_STOOL[0] + .41, XMO_STOOL[1]]]); await dFace(G, ...XMO_STOOL);
    uncarry(st); stoolGrip(G, st, .75, -.17);
    await tweenTo(st, trP([...XMO_STOOL, .06], trQ(0, 0, Math.PI / 2)), trMs(700)); await tweenTo(st, trP([...XMO_STOOL, 0], trQ(0, 0, Math.PI / 2)), trMs(350), null, true); SFX.click && SFX.click(); letGoAll(G);
    // Wendell holds the light up against the wall; Gus, up on the footstool, hands him the screws
    await dWalk(W, [XMO_WSTAND]); await dFace(W, XMO_WALL, XMO_WSTAND[1]); W.look = G;
    await xmS('Wendell', 'I\'ll hold the light up against the wall like this. Can you climb up on your footstool and pass me the screws, one at a time?', 'happy');
    const P = xmWallPose(); twoHands(W, lamp, .15, 0, 0, { lean: .4 }); await handsReady(lamp); XMO.arm.rotation.set(0, 0, 0);
    await tweenTo(lamp, trP(P.lamp.p.clone().add(V(.06, 0, -.05)), P.lamp.q), trMs(900)); await tweenTo(lamp, P.lamp, trMs(500), null, true); dLook(W, lamp);
    await climbStep(G, [XMO_STOOL[0] + .16, XMO_STOOL[1], .2], true, 1); await climbStep(G, [XMO_STOOL[0] + .04, XMO_STOOL[1], .415], true, -1); G.scriptedHold = true; G.faceToward(.3, .7);
    await xmS('Gus', 'Where\'s the plug?', 'curious');
    await xmS('Wendell', 'This lamp charges with little solar cells. It doesn\'t need a cord or a plug.', 'happy');
    await xmS('Gus', 'Neato!', 'excited');
    // the screwdriver into his right hand; the left keeps the light pressed to the wall
    letGo(W, 1); { const it2 = ITEMS.xm_driver; holdOn(W, 1, it2.obj, [0, 0, .03], { grip: .95, lean: .35 }); await handsReady(it2.obj); }
    for (const [i, sc] of XMO.screws.entries()) {
      // Gus picks up a screw and holds it up; Wendell brings the screwdriver down for it (it's magnetic: it sticks to the tip)
      dLook(G, sc); await touchOn(G, -1, dAt(sc), { ms: trMs(500), grip: .8, lean: .35 }); TREE.g0.attach(sc);
      await tweenTo(sc, trP([.5, .5, 1.3], sc.quaternion), trMs(600));
      await tweenTo(ITEMS.xm_driver.obj, trP([.52, .52, 1.36], trQ(0, Math.PI, 0, 'XYZ')), trMs(600)); touchOff(G, -1); SFX.click && SFX.click();
      if (i === 0) await xmS('Wendell', 'Thank you. It\'s magnetic: the screw sticks to the end.', 'happy');
      const spot = xmScrewSpot(i), tip = () => ITEMS.xm_driver.obj.localToWorld(V(0, 0, .19));
      const ride = setInterval(() => { sc.position.copy(root.worldToLocal(tip())); }, 30);
      await tweenTo(ITEMS.xm_driver.obj, trP(spot.clone().add(V(.2, 0, 0)), trQ(0, -Math.PI / 2, 0, 'XYZ')), trMs(700)); clearInterval(ride);
      sc.position.copy(spot).add(V(.018, 0, 0)); sc.quaternion.copy(trQ(0, 0, Math.PI / 2));
      for (let k = 0; k < 6; k++) { SFX.click && SFX.click(); await tween(trMs(220), e => { ITEMS.xm_driver.obj.rotateZ(.08); sc.position.x = spot.x + .018 * (1 - (k + e) / 6); }); }
      sc.position.copy(spot);
    }
    await xmS('Wendell', 'All secure!', 'proud'); letGoAll(W);
    { const it3 = ITEMS.xm_driver; await tweenTo(it3.obj, trP([.42, .9, .63], trQ(Math.PI / 2, 0, .3, 'XYZ')), trMs(600), null, true); }
    // the sticky tack, from the craft basket in the bedroom
    await xmS('Wendell', 'Now, go and get the sticky tack for hanging posters. It\'s in the craft basket, in the bedroom.', 'happy');
    await xmS('Gus', 'On it!', 'excited');
    await climbStep(G, [XMO_STOOL[0] + .16, XMO_STOOL[1], .2], false, 1); await climbStep(G, [XMO_STOOL[0] + .42, XMO_STOOL[1], 0], false, -1); G.scriptedHold = false; G.root.position.z = 0;
    G.hurry = 1.5; SHOW.camLock = false; await goTo(G, 'bBedDoor'); SHOW.camLock = true; xmCam('basket'); await dWalk(G, [[KX.basket[0] + .42, KX.basket[1]]]);      // (from the bedroom side of it: the other side is the wall) await dFace(G, ...KX.basket); dLook(G, XMO.tack);
    await touchOn(G, 1, dAt(XMO.tack), { ms: trMs(600), grip: .9, lean: .8 }); G.take('xm_tack', 1); touchOff(G, 1);
    await dFace(G, 6.0, 1.45);      // (holding it up to show us)
    await xmS('Gus', 'Here it is!', 'excited');
    // meanwhile Wendell has the poster ready, face down, held flat in front of him
    await goTo(W, 'sofa1'); await dWalk(W, [[1.95, 1.95]]); await dFace(W, 1.4, 1.95); twoHands(W, XMO.poster, XMO_POSTER.w / 2 - .02, -.01, 0, { lean: .6 }); await handsReady(XMO.poster);
    await carryTo(XMO.poster, W, .28, .9, { q: XM_FLAT_Q }, 700);      // (and it goes with him: not left on the sofa, his hands stretched back to it)
    await goTo(W, 'records'); await dWalk(W, [[.95, .78]]); await dFace(W, .3, .78);
    uncarry(XMO.poster); await tweenTo(XMO.poster, trP([.68, .62, .86], new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(1, 0, 0), V(0, 0, -1)))), trMs(700));
    await goTo(G, 'records'); G.hurry = 1; xmCam('corner'); await dWalk(G, [[1.0, .3]]); await dFace(G, .7, .55); dLook(G, XMO.poster);
  // a little piece on each back corner
  await xmS('Wendell', 'A little piece on each corner, on the back.', 'happy');
    const tk = ITEMS.xm_tack; for (const [i, t] of XMO.tacks.entries()) { const wp = root.worldToLocal(XMO.sheet.localToWorld(t.position.clone())); await touchOn(G, -1, wp, { ms: trMs(420), grip: .7, lean: .45 }); t.visible = true; noise(.1, .04, 0, 1500); touchOff(G, -1); }
    if (tk.holder) tk.holder.dropRef('xm_tack'); tk.holder = null; tk.obj.visible = false;
  // up it goes: Wendell turns it round and presses it to the wall, top corners first, then the bottom
  xmCam('wall');
  const PW = xmWallPose(); await dWalk(W, [XMO_WSTAND]); await dFace(W, XMO_WALL, XMO_WSTAND[1]);
  await tweenTo(XMO.poster, trP(PW.poster.p.clone().add(V(.12, 0, -.05)), PW.poster.q), trMs(1000)); await tweenTo(XMO.poster, PW.poster, trMs(500), null, true); letGoAll(W);
  for (const [dy, dz] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { await touchOn(W, dy < 0 ? -1 : 1, V(XMO_WALL + .01, XMO_POSTER.y + dy * (XMO_POSTER.w / 2 - .02), XMO_POSTER.z + XMO_POSTER.h / 2 - .02 - dz * (XMO_POSTER.h - .04)), { ms: trMs(450), grip: .2, lean: .45 }); await sleep(trMs(200)); touchOff(W, dy < 0 ? -1 : 1); }
  xmOnWall(); XMO.halo.material.opacity = 0;
  await Promise.all([dWalk(W, [[.95, 1.15]]).then(() => dFace(W, XMO_WALL, XMO_POSTER.y)), dWalk(G, [[1.72, .16]]).then(() => dFace(G, XMO_WALL, XMO_POSTER.y))]);      // a step back, both of them, to look at it (and out of our way)
  xmCam('wallClose'); await sleep(trMs(1500)); xmCam('wall');
  }
  W.look = G; await xmS('Wendell', 'Are you ready?', 'happy');
  G.look = W; await xmS('Gus', 'For what?', 'curious');
  await xmS('Wendell', 'For the black light! Gus, the big lights, please.', 'excited');
  // the room lights off (the switch on the wall by the tree), the black light on
  G.hurry = 1.6; await goTo(G, 'hub'); await dWalk(G, [[4.1, 3.5]]); await dFace(G, DEC_SWITCH[0], DEC_SWITCH[1]); dLook(G, V(...DEC_SWITCH));
  await touchOn(G, 1, V(...DEC_SWITCH).add(V(-.01, 0, -.02)), { ms: trMs(500), grip: .3, lean: .1 }); SFX.click && SFX.click(); touchOff(G, 1);
  if (typeof DEC !== 'undefined') DEC.dimT = 1; XMO.uvT = .35;      // (the lights down: just the daylight now, and not much of that)
  G.hurry = 1; await goTo(G, 'records'); await dWalk(G, [[1.72, .16]]); await dFace(G, XMO_WALL, .55); G.look = XMO.poster.position.clone();
  xmCam('wall'); await dWalk(W, [XMO_WSTAND]); await dFace(W, XMO_WALL, XMO_WSTAND[1]);
  await touchOn(W, 1, root.worldToLocal(XMO.lamp.localToWorld(V(.17, -.016, .02))), { ms: trMs(600), grip: .3, lean: .45 }); SFX.click && SFX.click(); touchOff(W, 1);
  XMO.uvT = 1; dWalk(W, [[.95, 1.15]]).then(() => dFace(W, XMO_WALL, XMO_POSTER.y)).catch(() => {});
  await sleep(trMs(1200)); xmCam('wallClose'); await sleep(trMs(2200));
  xmCam('wall'); await xmL([['Gus', 'WHOA! It\'s ALIVE!', 'excited'], ['Gus', 'Look at the lightning! And the biscuit! It\'s GLOWING!', 'excited'],
    ['Wendell', 'Special inks. They soak up the black light and give it back as colours you can see.', 'happy'], ['Gus', 'This is the best poster in the whole world. Thank you, Wendell!', 'happy'],
    ['Wendell', 'Merry Christmas, Gus.', 'happy']]);
}

// ---- 6. the Thimblewhistles' tree, and goodbye ----
async function xmWindow() {
  const W = WEN, G = GUS;
  await xmS('Gus', 'I have to say Merry Christmas to the Thimblewhistles!', 'excited');
  G.hurry = 1.5; await doAction(G, 'visit_planter'); G.hurry = 1; planterCam();
  if (REF.sash) { REF.sash.target = 1; SFX.creak && SFX.creak(); await sleep(trMs(900)); }
  await xmS('Gus', 'Merry Christmas, everybody!', 'excited');
  await famSay('Sprig', 'Merry Christmas, Gus!'); await famSay('Clover', 'Merry Christmas! Come and see what we made!');
  // the camera down at their size: the parasol, folded down, with the tinsel wound round it like a tree
  { const p = XMO.parasol.position; DIRECTOR.set(V(p.x + .42, p.y - .1, p.z + .12), V(p.x, p.y, p.z + .07), true); SHOW.camLock = true; DIRECTOR.closeIn = true; }
  await famSay('Fennel', 'A drink parasol, folded down, and a strand of tinsel we found on the floor. Our very own tree!');
  await sleep(trMs(1500)); planterCam();
  await xmS('Gus', 'They made a tree! Wendell, they made their own Christmas tree!', 'excited');
  await xmS('Wendell', 'Well. Everyone needs a tree.', 'happy');
  // Sprig's present for Gus: one strand of their tinsel, wrapped in a sweet wrapper
  await famSay('Sprig', 'And this is for you, Gus. It\'s a present!');
  famHold('Sprig', 'xm_tiny', 1.2); await sleep(trMs(600));
  { const f = famBy('Sprig'); G.reach = { side: 1, on: true, grip: 1, target: RW(V(f.g.position.x, f.g.position.y, f.base.z).add(V(.07, 0, .12))), lean: .5 }; await sleep(trMs(900)); G.take('xm_tiny', 1); G.reach.on = false; SFX.bubble && SFX.bubble(); }
  await xmS('Gus', 'For me? Thank you, Sprig!', 'surprised');
  await famSay('Hazel', 'It\'s a piece of our tinsel. For YOUR tree.');
  await xmS('Gus', 'I\'ll hang it right at the front. Merry Christmas!', 'happy');
  if (REF.sash) { REF.sash.target = 0; SFX.creak && SFX.creak(); await sleep(trMs(700)); }
  if (SHOW.planter) await leavePlanter();
  // the two of them, to everyone
  await Promise.all([dWalk(G, [[1.6, 3.25]]), dWalk(W, [[2.22, 3.2]])]);
  SHOW.planter = false; KX.cam = false; const E = V(2.95, 4.05, 1.35); await Promise.all([dFace(G, E.x, E.y), dFace(W, E.x, E.y)]);
  trCam(E.toArray(), [1.9, 3.22, 1.0], true); DIRECTOR.closeIn = true;
  G.look = E.clone(); W.look = E.clone();
  await xmS('Wendell', 'Merry Christmas, everyone,', 'happy');
  await xmS('Gus', 'from Gus and Wendell!', 'excited');
}
// an insert shot, as puppeteers do it: only Gus's arm in the frame. He's short and the shelf is at his chin, so when he
// leans in his face would fill the shot; for the few seconds of the insert his head and shirt aren't drawn (the arm is)
function xmInsert(on) { const T = GUS.torso, hide = [GUS.head, GUS.torsoMesh, ...(T ? T.children.filter(c => c.isMesh) : [])]; for (const o of hide) if (o) o.visible = !on; }
// ...but there's one more: a present for Mr. Fennimore
async function xmFishGift() {
  const W = WEN, G = GUS; SHOW.sceneCam = null; SHOW.camLock = true;
  { const E = V(2.95, 4.05, 1.35); trCam(E.toArray(), [1.9, 3.22, 1.0], true); DIRECTOR.closeIn = true; }
  await xmS('Gus', 'Wait! We forgot one present!', 'surprised');
  dChat(); await xmS('Wendell', 'We did?', 'surprised');
  const fg = XMO.fishGift; xmCam('treeBox');
  await dWalk(G, [atS(-2.92, .68)]); await dFace(G, dAt(fg).x, dAt(fg).y); dLook(G, fg);
  holdOn(G, 1, fg, [0, 0, .06], { grip: .95, lean: 1.0 }); await handsReady(fg); await sleep(trMs(400));
  await tweenTo(fg, trP(dAt(fg).add(V(-.12, -.1, .12)), fg.quaternion), trMs(600)); await dCarryTo(fg, G, .3, .62, {}, 500);
  // to Mr. Fennimore's shelf: only Gus's arm comes into the shot, with the present, and sets it down beside his food
  const fc = REF.fishCenter, food = ITEMS.fish_flakes.obj.position, spot = V(food.x - .1, food.y + .03, food.z);
  trCam([2.6, 2.6, 1.55], [3.85, 1.25, .55], true);      // across the room as he takes it over to the bookcase
  await dWalk(G, [[3.75, 1.45], [4.0, 1.06]]); await dFace(G, spot.x, spot.y); dLook(G, spot);
  // an insert of the shelf: only his arm comes in, with the present, and sets it down beside the food
  uncarry(fg); dStraighten(G, .5);
  await tweenTo(fg, trP(V(4.08, .86, .74), trQ(0, 0, -.89)), trMs(500));
  await tweenTo(fg, trP(spot.clone().add(V(-.07, .02, .14)), trQ(0, 0, -.89)), trMs(900)); await handsReady(fg);
  trCam([3.92, .4, .72], [4.25, .64, .6], true); DIRECTOR.closeIn = true; xmInsert(true); await sleep(trMs(500));
  await tweenTo(fg, trP(spot.clone().add(V(-.02, 0, .04)), trQ(0, 0, -.89)), trMs(900)); await tweenTo(fg, trP(spot, trQ(0, 0, -.89)), trMs(400), null, true); letGo(G, 1); SFX.click && SFX.click();
  await sleep(trMs(500)); xmInsert(false); dStraighten(G, .12); trCam([3.9, .4, .72], [4.27, .58, .6], true); DIRECTOR.closeIn = true; await sleep(trMs(600));
  await xmS('Gus', 'Merry Christmas, Mr. Fennimore!', 'happy');
  { const f = REF.fish.position; REF.fishLoop = { t: 0, d: 2.4, a0: Math.atan2(f.y - fc[1], f.x - fc[0]) }; SFX.bubble && SFX.bubble(); }
  await sleep(trMs(3200));
}
