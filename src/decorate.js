// ============================================================================
// DECORATING THE TREE (Christmas Eve). The props, all built here and kept in TREE.g0 (the flat's frame):
//  - the ornament box (a cardboard tray of compartments with a lid), the ornaments in it, and the star for the top
//  - a string of bubble lights (safe LED remakes) in their own box, with a plug, and a wall outlet by the tree
//  - a colour wheel on its stand, with a lamp behind it that throws slowly changing colour on the tree
//  - a bundle of tinsel, a bowl of popcorn with a needle and thread (for the garland), the Kindness Box things
//  - a light switch for the living-room lights (so the tree can be seen glowing)
// The skit itself is in decorate2.js.
// ============================================================================
const DEC = { built: false, orn: {}, bulbs: [], dim: 0, dimT: 0, wheelOn: false, wheelA: 0, lightsOn: false, bubbleT: 0, stringK: 0, garland: [], tinsel: [] };
const DEC_CLOSET = { orn: [7.2, 5.18], lights: [8.3, 5.18], wheel: [8.05, 5.02] };   // on the closet floor, either side of the trunk
const DEC_OUTLET = [4.423, 3.52, .3];          // the outlet on the east wall, just south of the tree
const DEC_SWITCH = [4.423, 3.3, 1.12];         // the living-room light switch, on the same wall
const DEC_WHEEL_AT = [4.27, 3.15];             // where the colour wheel stands, aimed at the tree
const DEC_ORN_BOX = [.42, .3, .1];
function decMat(col, o = {}) { return new THREE.MeshStandardMaterial({ color: col, roughness: o.r ?? .5, metalness: o.m ?? 0, transparent: !!o.op, opacity: o.op ?? 1, emissive: o.em || '#000000', emissiveIntensity: o.ei ?? 0, side: o.ds ? THREE.DoubleSide : THREE.FrontSide }); }
function decMesh(geo, m, at, rot, parent) { const me = new THREE.Mesh(geo, m); if (at) me.position.set(...at); if (rot) me.rotation.set(...rot); me.castShadow = true; me.receiveShadow = true; if (parent) parent.add(me); return me; }
function decLabel(w, h, draw, pw = 512, ph = 256) { const { ctx, tex } = canvasTex(pw, ph); draw(ctx, pw, ph); tex.anisotropy = 4; tex.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: tex, roughness: .8 }); }
// a little cap and wire loop on top of an ornament (its origin is the top of the loop, where it hangs)
function decCap(g, r = .009, drop = .018) {
  decMesh(new THREE.CylinderGeometry(r, r, .01, 12), decMat('#C9A23A', { m: .8, r: .3 }), [0, 0, -drop + .005], [Math.PI / 2, 0, 0], g);
  decMesh(new THREE.TorusGeometry(.005, .0012, 6, 14), decMat('#B8B8B8', { m: .9, r: .3 }), [0, 0, -.005], [0, Math.PI / 2, 0], g);
}
// ---- the ornaments ----
const DEC_ORNS = [
  // the four timeline ones, hung in order up the tree
  { k: 'sun', name: 'the sun', tl: 1 }, { k: 'star', name: 'the star', tl: 2 }, { k: 'fir', name: 'the little evergreen', tl: 3 }, { k: 'nick', name: 'Saint Nicholas', tl: 4 },
  // family ones, each with its story
  { k: 'bird', name: "Grandmother's glass bird" }, { k: 'expo', name: 'the Expo 67 ornament' }, { k: 'leaf', name: 'the felt maple leaf' },
  { k: 'cone', name: "Gus's pinecone" }, { k: 'snow', name: "Gus's salt-dough snowman" },
  // and glass balls
  { k: 'b1', ball: '#C7302C' }, { k: 'b2', ball: '#2F5FB5' }, { k: 'b3', ball: '#D8B23A' }, { k: 'b4', ball: '#2F8A4A' }, { k: 'b5', ball: '#C7302C' }, { k: 'b6', ball: '#8A3FA8' }
];
function makeOrnament(o) {
  const g = new THREE.Group(); g.name = 'Orn_' + o.k;
  const gold = decMat('#E2B43A', { m: .7, r: .28 }), silver = decMat('#D9DDE3', { m: .9, r: .2 });
  if (o.ball) { decMesh(new THREE.SphereGeometry(.026, 22, 16), decMat(o.ball, { m: .55, r: .18 }), [0, 0, -.044], null, g); decCap(g); }
  else if (o.k === 'sun') {
    const s = new THREE.Group(); s.position.z = -.05; g.add(s);
    decMesh(new THREE.CylinderGeometry(.022, .022, .008, 24), gold, [0, 0, 0], [Math.PI / 2, 0, 0], s);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = decMesh(new THREE.ConeGeometry(.007, .018, 4), gold, [Math.cos(a) * .029, 0, Math.sin(a) * .029], [0, -a + Math.PI / 2, 0], s); r.rotation.set(0, 0, 0); r.position.set(Math.cos(a) * .03, 0, Math.sin(a) * .03); r.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.cos(a), 0, Math.sin(a))); }
    const face = decLabel(.04, .04, (c, W, H) => { c.fillStyle = '#E8BD45'; c.fillRect(0, 0, W, H); c.fillStyle = '#8A5A10'; c.beginPath(); c.arc(W * .36, H * .42, W * .05, 0, 7); c.arc(W * .64, H * .42, W * .05, 0, 7); c.fill(); c.lineWidth = W * .04; c.strokeStyle = '#8A5A10'; c.beginPath(); c.arc(W / 2, H * .55, W * .18, .3, Math.PI - .3); c.stroke(); }, 128, 128);
    for (const sy of [-1, 1]) decMesh(new THREE.CircleGeometry(.021, 24), face, [0, sy * .0045, 0], [sy * Math.PI / 2, 0, sy < 0 ? 0 : Math.PI], s);
    decCap(g, .007, .022);
  } else if (o.k === 'star') {
    const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .014 : .034, a = i / 10 * Math.PI * 2 + Math.PI / 2; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: .008, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 1 }); geo.rotateX(Math.PI / 2); geo.translate(0, .004, 0);
    decMesh(geo, silver, [0, 0, -.052], null, g); decCap(g, .006, .02);
  } else if (o.k === 'fir') {
    const green = decMat('#2E7A3E', { r: .6 });
    decMesh(new THREE.ConeGeometry(.022, .03, 14), green, [0, 0, -.03], [Math.PI / 2, 0, 0], g); decMesh(new THREE.ConeGeometry(.027, .032, 14), green, [0, 0, -.048], [Math.PI / 2, 0, 0], g);
    decMesh(new THREE.CylinderGeometry(.005, .005, .012, 8), decMat('#6A4420'), [0, 0, -.068], [Math.PI / 2, 0, 0], g);
    for (const [x, z, col] of [[.01, -.045, '#D33'], [-.012, -.054, '#FD3'], [.004, -.034, '#39F']]) decMesh(new THREE.SphereGeometry(.0035, 8, 6), decMat(col, { em: col, ei: .4 }), [x, -.012, z], null, g);
    decCap(g, .005, .016);
  } else if (o.k === 'nick') {          // Saint Nicholas: a bishop in red with a white beard and a tall mitre
    const red = decMat('#B52A28', { r: .55 }), white = decMat('#F3EEE4', { r: .7 });
    decMesh(new THREE.ConeGeometry(.02, .05, 16), red, [0, 0, -.07], [Math.PI / 2, 0, 0], g);
    decMesh(new THREE.SphereGeometry(.012, 14, 10), decMat('#E9C4A4'), [0, 0, -.038], null, g);
    decMesh(new THREE.SphereGeometry(.011, 12, 8), white, [0, -.006, -.046], null, g).scale.set(1, .7, 1.2);
    decMesh(new THREE.ConeGeometry(.011, .026, 4), decMat('#D8B23A', { m: .5 }), [0, 0, -.017], [Math.PI / 2, 0, 0], g);
    decMesh(new THREE.BoxGeometry(.003, .003, .03), decMat('#D8B23A', { m: .6 }), [.012, -.012, -.075], null, g);    // his crozier
    decCap(g, .005, .006);
  } else if (o.k === 'bird') {          // a blown-glass bird on a clip, with a spun-glass tail
    const glass = decMat('#4A8FD8', { m: .3, r: .1, op: .85 });
    const b = decMesh(new THREE.SphereGeometry(.018, 18, 12), glass, [0, 0, -.03], null, g); b.scale.set(1.8, .9, .9);
    decMesh(new THREE.SphereGeometry(.011, 14, 10), glass, [.03, 0, -.022], null, g);
    decMesh(new THREE.ConeGeometry(.003, .01, 6), decMat('#E2B43A', { m: .6 }), [.044, 0, -.022], [0, 0, -Math.PI / 2], g);
    const tail = decMesh(new THREE.ConeGeometry(.014, .04, 10, 1, true), decMat('#F4F4FF', { op: .7, ds: true, r: .3 }), [-.045, 0, -.022], [0, 0, Math.PI / 2], g); tail.scale.set(1, 1, .3);
    decMesh(new THREE.BoxGeometry(.014, .006, .004), silver, [0, 0, -.01], null, g);       // the clip
    g.userData.clip = true;
  } else if (o.k === 'expo') {          // a little silver Biosphère, with EXPO 67 on a ribbon
    decMesh(new THREE.IcosahedronGeometry(.026, 1), decMat('#DDE3EA', { m: .8, r: .25, }), [0, 0, -.045], null, g);
    decMesh(new THREE.IcosahedronGeometry(.0262, 1), new THREE.MeshBasicMaterial({ color: '#6A7380', wireframe: true }), [0, 0, -.045], null, g);
    const rib = decLabel(.05, .012, (c, W, H) => { c.fillStyle = '#C7302C'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = `700 ${H * .7}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXPO 67', W / 2, H / 2 + 2); }, 256, 56);
    decMesh(new THREE.PlaneGeometry(.05, .011), rib, [0, -.0275, -.06], [Math.PI / 2, 0, 0], g);
    decCap(g);
  } else if (o.k === 'leaf') {          // red felt maple leaf, blanket-stitched
    const P = [[0, -1], [.18, -.62], [.42, -.78], [.36, -.42], [.82, -.48], [.62, -.2], [.9, 0], [.5, .1], [.56, .32], [.1, .22], [.06, .62], [-.06, .62], [-.1, .22], [-.56, .32], [-.5, .1], [-.9, 0], [-.62, -.2], [-.82, -.48], [-.36, -.42], [-.42, -.78], [-.18, -.62]];
    const sh = new THREE.Shape(); P.forEach(([x, y], i) => i ? sh.lineTo(x * .032, -y * .032) : sh.moveTo(x * .032, -y * .032));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: .004, bevelEnabled: false }); geo.rotateX(Math.PI / 2); geo.translate(0, .002, -.05);
    decMesh(geo, decMat('#C2262B', { r: .95 }), null, null, g);
    decMesh(new THREE.CylinderGeometry(.0012, .0012, .03, 4), decMat('#F2E8D0'), [0, 0, -.018], [Math.PI / 2, 0, 0], g);     // a loop of thread
  } else if (o.k === 'cone') {          // Gus's: a real pinecone with googly eyes and a felt hat
    const brown = decMat('#7A4E2A', { r: .9 });
    for (let i = 0; i < 6; i++) { const r = .02 - Math.abs(i - 2) * .004; decMesh(new THREE.ConeGeometry(r, .012, 9), brown, [0, 0, -.03 - i * .009], [Math.PI / 2, 0, i * .7], g); }
    for (const x of [-.008, .008]) { decMesh(new THREE.SphereGeometry(.0065, 12, 8), decMat('#FFFFFF', { r: .3 }), [x, -.018, -.045], null, g); decMesh(new THREE.SphereGeometry(.003, 8, 6), decMat('#111111'), [x + .001, -.024, -.046], null, g); }
    decMesh(new THREE.ConeGeometry(.012, .02, 12), decMat('#2F6F3E', { r: .9 }), [0, 0, -.018], [Math.PI / 2, 0, 0], g);
    decMesh(new THREE.TorusGeometry(.005, .0012, 6, 14), decMat('#D0C0A0'), [0, 0, -.006], [0, Math.PI / 2, 0], g);
  } else if (o.k === 'snow') {          // salt dough, a little lumpy, painted by Gus
    const dough = decMat('#F4EFE2', { r: .95 });
    decMesh(new THREE.CylinderGeometry(.02, .021, .008, 16), dough, [0, 0, -.058], [Math.PI / 2, 0, 0], g); decMesh(new THREE.CylinderGeometry(.014, .015, .008, 16), dough, [.002, 0, -.03], [Math.PI / 2, 0, 0], g);
    for (const [x, z, col, r] of [[-.004, -.027, '#222', .002], [.006, -.027, '#222', .002], [.001, -.032, '#E8761E', .0025], [0, -.052, '#222', .002], [0, -.062, '#222', .002]]) decMesh(new THREE.SphereGeometry(r, 8, 6), decMat(col), [x, -.005, z], null, g);
    decMesh(new THREE.BoxGeometry(.03, .009, .006), decMat('#C7302C', { r: .9 }), [.002, 0, -.041], [0, 0, .1], g);     // a painted scarf
    decMesh(new THREE.TorusGeometry(.005, .0012, 6, 14), decMat('#D0C0A0'), [0, 0, -.019], [0, Math.PI / 2, 0], g);
  }
  return g;
}
// the star for the top: gold, with a tube underneath that slides down over the tip of the pole
function makeTopper() {
  const g = new THREE.Group(); g.name = 'Tree_Topper';
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .03 : .075, a = i / 10 * Math.PI * 2 + Math.PI / 2; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: .014, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 }); geo.rotateX(Math.PI / 2); geo.translate(0, .007, .13);
  const m = decMat('#F2C744', { m: .6, r: .25, em: '#7a5a10', ei: .25 }); decMesh(geo, m, null, null, g); DEC.topperMat = m;
  decMesh(new THREE.CylinderGeometry(.012, .014, .08, 14), decMat('#D8B23A', { m: .7, r: .3 }), [0, 0, .04], [Math.PI / 2, 0, 0], g);
  return g;
}
// ---- the ornament box: a low tray with card dividers, and a lid with Wendell's label ----
function makeOrnBox() {
  const [W, D, H] = DEC_ORN_BOX, card = decMat('#C9A97A', { r: .95 }), inner = decMat('#B89566', { r: .95 });
  const g = new THREE.Group(); g.name = 'Ornament_Box';
  decMesh(new THREE.BoxGeometry(W, D, .004), card, [0, 0, .002], null, g);
  for (const [x, y, w, d] of [[0, -D / 2, W, .004], [0, D / 2, W, .004], [-W / 2, 0, .004, D], [W / 2, 0, .004, D]]) decMesh(new THREE.BoxGeometry(w, d, H), card, [x, y, H / 2], null, g);
  // the dividers: five across (four sections) and two along (three rows), and a long one at the back for the star
  for (let i = 1; i < 4; i++) decMesh(new THREE.BoxGeometry(.002, D * .68, H * .8), inner, [-W / 2 + i * W / 4, -D * .16, H * .4], null, g);
  for (const y of [-D / 2 + D * .23, -D / 2 + D * .46, D / 2 - D * .32]) decMesh(new THREE.BoxGeometry(W - .006, .002, H * .8), inner, [0, y, H * .4], null, g);
  const lid = new THREE.Group(); lid.name = 'Ornament_Box_Lid';
  const lw = W + .012, ld = D + .012, lh = .035;
  decMesh(new THREE.BoxGeometry(lw, ld, .004), card, [0, 0, lh - .002], null, lid);
  for (const [x, y, w, d] of [[0, -ld / 2, lw, .004], [0, ld / 2, lw, .004], [-lw / 2, 0, .004, ld], [lw / 2, 0, .004, ld]]) decMesh(new THREE.BoxGeometry(w, d, lh), card, [x, y, lh / 2], null, lid);
  const lab = decLabel(.26, .12, (c, w, h) => { c.fillStyle = '#F4ECD8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8A2A2A'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#2A2A40'; c.textAlign = 'center'; c.font = 'italic 700 44px Georgia, serif'; c.fillText('Christmas Ornaments', w / 2, 108); c.font = 'italic 32px Georgia, serif'; c.fillText('Handle with care.  W.', w / 2, 175); }, 512, 240);
  decMesh(new THREE.PlaneGeometry(.26, .12), lab, [0, 0, lh + .0006], null, lid);
  lid.position.z = H - lh + .006; g.add(lid);
  g.userData.lid = lid;
  // where each ornament sits: four across the front two rows, three in the third, the star tray at the back
  const slots = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) slots.push([-W / 2 + (c + .5) * W / 4, -D / 2 + (r + .5) * D * .23, .012]);
  g.userData.slots = slots; g.userData.starSlot = [0, D / 2 - D * .16, .016];
  return g;
}
function ornBoxPose(o) {             // an ornament standing in its compartment (hook up), in the box's frame; two share the last few
  const i = DEC_ORNS.indexOf(o), s = DEC.ornBox.userData.slots[i % 12], m = DEC.orn[o.k], dx = i >= 12 ? .026 : i < DEC_ORNS.length - 12 ? -.026 : 0;
  if (m.userData.bot === undefined) { const b = new THREE.Box3().setFromObject(m); m.userData.bot = b.min.z - m.position.z; }
  return { p: V(s[0] + dx, s[1], .006 - m.userData.bot), q: trQ(0, 0, (i * 1.3) % 3) };
}
// ---- the bubble lights ----
const DEC_BULB_N = 22;
const DEC_BULB_COLS = [['#3FB34F', '#E8607A', '#D8302C'], ['#D8302C', '#3FB34F', '#2F6FE0'], ['#E8D83A', '#D8302C', '#E8C43A'], ['#E8607A', '#E8D83A', '#3FB34F'], ['#3FB34F', '#E8607A', '#9A4AE0'], ['#D8302C', '#E8D83A', '#3FC0E0']];
// where the string runs on the tree, in the tree's frame: a spiral from the bottom tier up (t 0..1)
function decSpiral(t) {
  const z = .36 + t * 1.06, a = t * Math.PI * 2 * 2.6 - 1.2;
  const reach = z < .5 ? .3 : z < .76 ? .26 : z < 1.02 ? .21 : z < 1.28 ? .17 : .12;
  return V(Math.cos(a) * reach, Math.sin(a) * reach, z + .05);
}
function makeBulb(cols, i) {
  const g = new THREE.Group(); g.name = 'Bubble_Bulb';
  const [top, bot, liq] = cols;
  decMesh(new THREE.CylinderGeometry(.006, .006, .008, 10), decMat('#2C5A2E', { r: .6 }), [0, 0, -.004], [Math.PI / 2, 0, 0], g);       // the socket on the wire
  const botM = decMat(bot, { r: .35, em: bot, ei: 0 }), topM = decMat(top, { r: .35, em: top, ei: 0 });
  const b = decMesh(new THREE.SphereGeometry(.016, 16, 10, 0, Math.PI * 2, Math.PI * .5, Math.PI * .5), botM, [0, 0, .017], null, g); b.rotation.x = -Math.PI / 2; b.scale.set(1, 1, .8);   // the lower cup
  const t2 = decMesh(new THREE.CylinderGeometry(.0105, .0165, .012, 16), topM, [0, 0, .023], [Math.PI / 2, 0, 0], g);   // the upper cap (two-tone)
  decMesh(new THREE.CylinderGeometry(.006, .007, .004, 12), topM, [0, 0, .031], [Math.PI / 2, 0, 0], g);
  const tubeM = decMat(liq, { op: .75, r: .1, em: liq, ei: 0 });
  decMesh(new THREE.CylinderGeometry(.0042, .0042, .048, 12), tubeM, [0, 0, .057], [Math.PI / 2, 0, 0], g);
  decMesh(new THREE.ConeGeometry(.0042, .01, 12), decMat('#E8E8F0', { op: .6, r: .1 }), [0, 0, .086], [Math.PI / 2, 0, 0], g);   // the little glass tip
  const bub = []; for (let k = 0; k < 6; k++) { const s = decMesh(new THREE.SphereGeometry(.0024 - (k % 3) * .0004, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .95 }), [0, 0, .036], null, g); s.visible = false; bub.push(s); }
  g.userData = { botM, topM, tubeM, bub, warm: 2 + ((i * 7) % 11) * 1.3, phase: i * .37, dead: false };
  return g;
}
function makeLights() {
  // the string on the tree: a dark green wire with the bulbs clipped on, revealed bit by bit as it is wound on
  const pts = []; for (let i = 0; i <= 240; i++) pts.push(decSpiral(i / 240));
  const curve = new THREE.CatmullRomCurve3(pts), geo = new THREE.TubeGeometry(curve, 480, .0028, 6, false);
  const wire = new THREE.Mesh(geo, decMat('#244A26', { r: .6 })); wire.name = 'Bubble_Light_Wire'; wire.geometry.setDrawRange(0, 0); DEC.wire = wire; DEC.wireCount = geo.index.count;
  DEC.onTree = new THREE.Group(); DEC.onTree.name = 'Bubble_Lights_On_Tree'; DEC.onTree.add(wire);
  DEC.bulbs = [];
  for (let i = 0; i < DEC_BULB_N; i++) { const t = (i + .6) / DEC_BULB_N, b = makeBulb(DEC_BULB_COLS[i % DEC_BULB_COLS.length], i); b.position.copy(curve.getPoint(t)); b.scale.setScalar(1.35); b.userData.t = t; b.visible = false; DEC.onTree.add(b); DEC.bulbs.push(b); }
  // and three soft lights that glow with them (only a few: lights cost the phone a lot)
  DEC.glow = []; for (const [t, col] of [[.2, '#ff7060'], [.55, '#70ff80'], [.85, '#ffd060']]) { const l = new THREE.PointLight(col, 0, 1.1, 2); l.position.copy(curve.getPoint(t)); DEC.onTree.add(l); DEC.glow.push(l); }
  // the coil (as it comes out of the box, and gets smaller as it goes onto the tree)
  const coil = new THREE.Group(); coil.name = 'Bubble_Light_Coil';
  decMesh(new THREE.TorusGeometry(.07, .012, 8, 28), decMat('#244A26', { r: .6 }), [0, 0, 0], null, coil);
  DEC.coilBulbs = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, b = makeBulb(DEC_BULB_COLS[i % 6], i + 20); b.position.set(Math.cos(a) * .07, Math.sin(a) * .07, .006); b.rotation.set(0, 0, a); b.scale.setScalar(.95); coil.add(b); DEC.coilBulbs.push(b); }
  const plug = new THREE.Group(); plug.name = 'Light_Plug';
  decMesh(new THREE.BoxGeometry(.022, .014, .03), decMat('#244A26', { r: .5 }), [0, 0, 0], null, plug);
  for (const x of [-.005, .005]) decMesh(new THREE.BoxGeometry(.002, .006, .012), decMat('#D8D8D8', { m: .9, r: .3 }), [x, 0, .021], null, plug);
  DEC.plug = plug;
  // the box
  const box = new THREE.Group(), card = decMat('#E8E2D2', { r: .9 }); box.name = 'Bubble_Light_Box';
  const [W, D, H] = [.24, .2, .09];
  decMesh(new THREE.BoxGeometry(W, D, .004), card, [0, 0, .002], null, box);
  for (const [x, y, w, d] of [[0, -D / 2, W, .004], [0, D / 2, W, .004], [-W / 2, 0, .004, D], [W / 2, 0, .004, D]]) decMesh(new THREE.BoxGeometry(w, d, H), card, [x, y, H / 2], null, box);
  const art = decLabel(W, H, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#C7302C'); gr.addColorStop(1, '#2F8A4A'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#FFF6D8'; c.textAlign = 'center'; c.font = 'italic 900 64px Georgia, serif'; c.fillText('Bubble Lites', w / 2, 92); c.font = '700 26px Arial, sans-serif'; c.fillText('16 LIGHTS · SAFE LED · INDOOR USE', w / 2, 140);
    for (let i = 0; i < 7; i++) { const x = 60 + i * 66, col = ['#E8D83A', '#3FC0E0', '#E8607A', '#3FB34F', '#D8302C', '#9A4AE0', '#E8C43A'][i]; c.fillStyle = '#F2EEE0'; c.fillRect(x - 6, 158, 12, 50); c.fillStyle = col; c.fillRect(x - 4, 160, 8, 46); c.fillStyle = '#3FB34F'; c.beginPath(); c.ellipse(x, 214, 20, 12, 0, 0, 7); c.fill(); } }, 512, 240);
  decMesh(new THREE.PlaneGeometry(W - .01, H - .01), art, [0, -D / 2 - .0026, H / 2], [Math.PI / 2, 0, 0], box);
  box.userData.flaps = []; for (const s of [-1, 1]) { const f = new THREE.Group(); f.position.set(0, s * D / 2, H); box.add(f); decMesh(new THREE.BoxGeometry(W, D / 2, .003), card, [0, -s * D / 4, 0], null, f); box.userData.flaps.push(f); }
  DEC.lightBox = box; DEC.coil = coil;
}
// the wall outlet (a duplex), and the light switch, on the east wall (facing -x)
function makeWallBits() {
  const plate = decMat('#EFE9DC', { r: .5 }), slot = decMat('#3A3A3A', { r: .6 });
  const o = new THREE.Group(); o.name = 'Wall_Outlet'; o.position.set(...DEC_OUTLET);
  decMesh(new THREE.BoxGeometry(.006, .07, .115), plate, [0, 0, 0], null, o);
  for (const z of [-.025, .025]) for (const y of [-.007, .007]) decMesh(new THREE.BoxGeometry(.002, .003, .012), slot, [-.0035, y, z], null, o);
  const s = new THREE.Group(); s.name = 'Light_Switch'; s.position.set(...DEC_SWITCH);
  decMesh(new THREE.BoxGeometry(.006, .07, .115), plate, [0, 0, 0], null, s);
  DEC.toggle = decMesh(new THREE.BoxGeometry(.012, .014, .028), decMat('#F4EFE4', { r: .4 }), [-.007, 0, 0], null, s); DEC.toggle.rotation.y = -.35;
  return [o, s];
}
// ---- the colour wheel: a black stand, a lamp housing, and a four-colour ribbed wheel that turns in front of it ----
function makeWheel() {
  const g = new THREE.Group(); g.name = 'Colour_Wheel'; const black = decMat('#1E1E22', { r: .45, m: .3 });
  decMesh(new THREE.BoxGeometry(.16, .14, .02), black, [0, 0, .01], null, g);
  decMesh(new THREE.CylinderGeometry(.008, .008, .16, 10), black, [0, 0, .1], [Math.PI / 2, 0, 0], g);
  const head = new THREE.Group(); head.position.set(0, 0, .2); head.rotation.x = -.72; g.add(head);    // tipped up, toward the middle of the tree
  decMesh(new THREE.CylinderGeometry(.05, .06, .07, 20), black, [0, .02, 0], null, head);
  DEC.lamp = decMesh(new THREE.SphereGeometry(.022, 14, 10), decMat('#FFF6D8', { em: '#FFF0C0', ei: 0 }), [0, -.02, 0], null, head);
  const wheel = new THREE.Group(); wheel.position.set(0, -.05, 0); head.add(wheel); DEC.wheel = wheel;
  const segCols = ['#E23A33', '#2F5FE0', '#33B24A', '#F28A22']; DEC.wheelMats = [];
  for (let i = 0; i < 4; i++) { const m = decMat(segCols[i], { op: .82, r: .25, em: segCols[i], ei: 0, ds: true }); DEC.wheelMats.push(m);
    const seg = decMesh(new THREE.CircleGeometry(.15, 24, i * Math.PI / 2, Math.PI / 2), m, [0, 0, 0], [Math.PI / 2, 0, 0], wheel);
    for (let r = .04; r < .15; r += .022) decMesh(new THREE.TorusGeometry(r, .0016, 4, 10, Math.PI / 2), m, [0, -.001, 0], [Math.PI / 2, 0, i * Math.PI / 2], wheel);   // the ribs
    seg.castShadow = false; }
  decMesh(new THREE.CylinderGeometry(.016, .016, .012, 12), decMat('#C8C8C8', { m: .8, r: .3 }), [0, -.004, 0], null, wheel);
  // the light it throws (one spotlight whose colour follows the segment in front of the lamp)
  const sp = new THREE.SpotLight('#ffffff', 0, 4, .55, .45, 1.2); sp.position.set(0, -.06, 0); head.add(sp); const tg = new THREE.Object3D(); tg.position.set(0, -1, 0); head.add(tg); sp.target = tg; DEC.spot = sp;
  const plug = DEC.plug.clone(); plug.name = 'Wheel_Plug'; DEC.wheelPlug = plug;
  return g;
}
// ---- tinsel (a bundle, and the strands that end up on the branches), the popcorn bowl, the needle and thread ----
function makeTinselBundle() { const g = new THREE.Group(); g.name = 'Tinsel'; const m = decMat('#D8DDE6', { m: 1, r: .15 });
  for (let i = 0; i < 30; i++) { const s = decMesh(new THREE.BoxGeometry(.0012, .0006, .12 + (i % 5) * .01), m, [((i * 7) % 11 - 5) * .0018, ((i * 3) % 7 - 3) * .0015, -.06], [((i % 3) - 1) * .06, ((i % 5) - 2) * .03, 0], g); s.castShadow = false; }
  decMesh(new THREE.BoxGeometry(.03, .012, .012), decMat('#C7302C', { r: .9 }), [0, 0, .004], null, g); return g; }
function tinselStrand(len) { const g = new THREE.Group(); const m = decMat('#DDE2EA', { m: 1, r: .12 }); for (let i = 0; i < 3; i++) { const s = decMesh(new THREE.BoxGeometry(.001, .0005, len - i * .01), m, [i * .002, 0, -(len - i * .01) / 2], null, g); s.castShadow = false; } return g; }
function makePopcorn() {
  const bowl = new THREE.Group(); bowl.name = 'Popcorn_Bowl';
  const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(.03 + .07 * Math.sin(t * Math.PI / 2), t * .07)); }
  decMesh(new THREE.LatheGeometry(pts, 28), decMat('#2F6FB5', { r: .35, ds: true }), [0, 0, 0], [Math.PI / 2, 0, 0], bowl);
  DEC.corn = []; const white = decMat('#FFF6DC', { r: .9 });
  for (let i = 0; i < 90; i++) { const a = i * 2.4, r = Math.sqrt(i / 90) * .07, k = decMesh(new THREE.DodecahedronGeometry(.0085, 0), white, [Math.cos(a) * r, Math.sin(a) * r, .02 + (.07 - r) * .7 + (i % 3) * .004], [i, i * 2, 0], bowl); DEC.corn.push(k); }
  const cran = new THREE.Group(); cran.name = 'Cranberry_Dish'; decMesh(new THREE.CylinderGeometry(.045, .035, .02, 20), decMat('#F2F2F2', { r: .3 }), [0, 0, .01], [Math.PI / 2, 0, 0], cran);
  const red = decMat('#A0141E', { r: .3 }); for (let i = 0; i < 14; i++) decMesh(new THREE.SphereGeometry(.0065, 8, 6), red, [Math.cos(i * 2.3) * .022 * (i % 3) / 2, Math.sin(i * 2.3) * .022 * (i % 3) / 2, .024], null, cran);
  const needle = new THREE.Group(); needle.name = 'Needle_Thread'; decMesh(new THREE.CylinderGeometry(.0009, .0004, .05, 5), decMat('#D8D8D8', { m: .9, r: .2 }), [0, 0, .025], [Math.PI / 2, 0, 0], needle);
  return { bowl, cran, needle };
}
// the strung garland: popcorn and cranberries, two white to one red, along a thread
function makeGarlandSegment(n) {
  const g = new THREE.Group(); g.name = 'Garland_Piece'; const white = decMat('#FFF6DC', { r: .9 }), red = decMat('#A0141E', { r: .3 });
  for (let i = 0; i < n; i++) { const isRed = i % 3 === 2, m = decMesh(isRed ? new THREE.SphereGeometry(.0065, 8, 6) : new THREE.DodecahedronGeometry(.0085, 0), isRed ? red : white, [i * .019, 0, 0], [i, i * 1.7, 0], g); m.visible = false; }
  return g;
}
// ---- the Kindness Box things: crayons in a tin, a card sign, and what goes in from the cupboard ----
function makeKindness() {
  const tin = new THREE.Group(); tin.name = 'Crayon_Tin'; decMesh(new THREE.BoxGeometry(.12, .07, .02), decMat('#2F5FB5', { m: .5, r: .35 }), [0, 0, .01], null, tin);
  const cols = ['#D8302C', '#F28A22', '#E8D83A', '#33B24A', '#2F5FE0', '#8A3FA8', '#5A3A20', '#111111']; DEC.crayons = [];
  cols.forEach((c, i) => { const cr = decMesh(new THREE.CylinderGeometry(.0042, .0042, .09, 8), decMat(c, { r: .6 }), [-.049 + i * .014, 0, .024], [0, 0, Math.PI / 2], tin); cr.rotation.set(0, Math.PI / 2, 0); cr.position.set(-.049 + i * .014, 0, .024); cr.rotation.set(Math.PI / 2, 0, Math.PI / 2); DEC.crayons.push(cr); });
  const can = (label, col) => { const g = new THREE.Group(); g.name = 'Can_' + label; decMesh(new THREE.CylinderGeometry(.033, .033, .1, 20), decMat('#C8CCD2', { m: .85, r: .3 }), [0, 0, .05], [Math.PI / 2, 0, 0], g);
    const lm = decLabel(.21, .08, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 64px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, w / 4, h / 2); c.fillText(label, w * 3 / 4, h / 2); }, 512, 200);
    const lab = decMesh(new THREE.CylinderGeometry(.0335, .0335, .07, 20, 1, true), lm, [0, 0, .05], [Math.PI / 2, 0, 0], g); return g; };
  const items = [can('SOUP', '#C7302C'), can('BEANS', '#2F8A4A'), can('SOUP', '#C7302C'), can('CORN', '#E8B83A')];
  const pb = new THREE.Group(); pb.name = 'Peanut_Butter'; decMesh(new THREE.CylinderGeometry(.034, .034, .085, 20), decMat('#C08A4A', { r: .4, op: .95 }), [0, 0, .0425], [Math.PI / 2, 0, 0], pb); decMesh(new THREE.CylinderGeometry(.035, .035, .02, 20), decMat('#C7302C', { r: .4 }), [0, 0, .095], [Math.PI / 2, 0, 0], pb); items.push(pb);
  const rice = new THREE.Group(); rice.name = 'Rice_Bag'; decMesh(new THREE.BoxGeometry(.08, .05, .12), decMat('#F2EEE2', { r: .9 }), [0, 0, .06], null, rice); items.push(rice);
  const crack = new THREE.Group(); crack.name = 'Crackers'; decMesh(new THREE.BoxGeometry(.13, .045, .16), decMat('#E8B83A', { r: .7 }), [0, 0, .08], null, crack); items.push(crack);
  const sign = new THREE.Group(); sign.name = 'Kindness_Sign';
  DEC.signTex = canvasTex(512, 384); DEC.signTex.tex.anisotropy = 4;
  decMesh(new THREE.PlaneGeometry(.2, .15), new THREE.MeshStandardMaterial({ map: DEC.signTex.tex, roughness: .85, side: THREE.DoubleSide }), [0, 0, 0], [Math.PI / 2, 0, 0], sign);
  decSignDraw(0);
  return { tin, items, sign };
}
// the sign, written out a bit at a time (k from 0 to 1) in Gus's crayon writing, with Wendell's careful neat bit at the bottom
function decSignDraw(k) {
  const { ctx: c, tex } = DEC.signTex, W = 512, H = 384; c.fillStyle = '#FBF6EA'; c.fillRect(0, 0, W, H);
  const lines = [['KINDNESS BOX', '#C7302C', 64], ['If you can,', '#2F5FB5', 44], ['please share.', '#2F5FB5', 44], ['If you need,', '#2F8A4A', 44], ['please take.', '#2F8A4A', 44]];
  const n = Math.floor(k * (lines.length + 1)); c.textAlign = 'center';
  lines.slice(0, n).forEach(([t, col, px], i) => { c.fillStyle = col; c.font = `${px}px ${typeof SB_CRAYON !== 'undefined' ? SB_CRAYON : 'cursive'}`; c.fillText(t, W / 2, 80 + i * 66); });
  if (k >= 1) { c.fillStyle = '#E8B83A'; for (const [x, y] of [[60, 60], [450, 70], [70, 330], [440, 320]]) { c.beginPath(); for (let a = 0; a < 10; a++) { const r = a % 2 ? 10 : 24, an = a * Math.PI / 5 - Math.PI / 2; c.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } c.fill(); } }
  tex.needsUpdate = true;
}
function decBuild() {
  if (DEC.built) return; treeBuild(); const g0 = TREE.g0;
  DEC.ornBox = makeOrnBox(); g0.add(DEC.ornBox);
  for (const o of DEC_ORNS) { const m = makeOrnament(o); m.userData.orn = o; DEC.orn[o.k] = m; if (o.k === 'nick') m.scale.setScalar(.85); }
  for (const o of DEC_ORNS) { const m = DEC.orn[o.k]; DEC.ornBox.add(m); poseIn(m, ornBoxPose(o)); }
  DEC.topper = makeTopper(); DEC.ornBox.add(DEC.topper); DEC.topper.position.set(...DEC.ornBox.userData.starSlot); DEC.topper.quaternion.copy(trQ(0, Math.PI / 2, 0, 'XYZ'));
  makeLights(); g0.add(DEC.lightBox); DEC.lightBox.add(DEC.coil); DEC.coil.position.set(0, 0, .02); g0.add(DEC.plug); DEC.plug.visible = false;
  TREE.g.add(DEC.onTree);
  for (const b of makeWallBits()) g0.add(b);
  DEC.wheelG = makeWheel(); g0.add(DEC.wheelG); g0.add(DEC.wheelPlug); DEC.wheelPlug.visible = false;
  DEC.tinselB = makeTinselBundle(); g0.add(DEC.tinselB);
  const pc = makePopcorn(); DEC.bowl = pc.bowl; DEC.cran = pc.cran; DEC.needle = pc.needle; for (const o of [DEC.bowl, DEC.cran, DEC.needle]) g0.add(o);
  const kn = makeKindness(); DEC.tin = kn.tin; DEC.food = kn.items; DEC.sign = kn.sign; for (const o of [DEC.tin, DEC.sign, ...DEC.food]) g0.add(o);
  // the cords: plug to the first bulb (a short tail), and the colour wheel's cord along the floor
  DEC.cordM = decMat('#244A26', { r: .6 }); DEC.cord = null; DEC.wcord = null;
  DEC.built = true; decHome();
}
// everything where it lives before the skit (the boxes in the closet, the kitchen things in the cupboard)
// the east barstool is tucked over by the window for the evening, out of the way of the work along the peninsula
function decStool(away) { const st = COLL.kitchen && COLL.kitchen.getObjectByName('Barstool_2'); if (st) st.position.x = away ? -1.45 : 0; }
function decHome() {
  const P = (o, at, q = new THREE.Quaternion()) => { o.position.set(...at); o.quaternion.copy(q); o.visible = true; };
  // the boxes, the colour wheel and the tinsel live in the star trunk, down in its magic depths (out of sight until taken out)
  const T = REF.trunk, deep = o => { o.visible = false; o.userData.deep = true; };
  P(DEC.ornBox, [T.x, T.y, .135], trQ(0, 0, 0)); deep(DEC.ornBox); DEC.ornBox.userData.lid.visible = true; DEC.ornBox.add(DEC.ornBox.userData.lid); DEC.ornBox.userData.lid.position.set(0, 0, DEC_ORN_BOX[2] - .035 + .006); DEC.ornBox.userData.lid.quaternion.identity();
  P(DEC.lightBox, [T.x, T.y, .135]); deep(DEC.lightBox); for (const f of DEC.lightBox.userData.flaps) f.rotation.x = 0;
  P(DEC.wheelG, [T.x, T.y, .135], trQ(0, 0, Math.PI)); deep(DEC.wheelG);
  // popcorn (already popped, in its bowl), cranberries, the needle and thread, the crayon tin and a blank card on the peninsula; the
  // groceries for the cupboard (soup, beans, corn, peanut butter, rice, crackers) on the kitchen counter, still to be put away; the tinsel in the closet
  P(DEC.bowl, [1.86, 4.36, .8]); P(DEC.cran, [2.04, 4.34, .8]); P(DEC.needle, [1.96, 4.24, .802], trQ(0, Math.PI / 2, .3, 'XYZ'));
  P(DEC.tinselB, [T.x, T.y, .15], trQ(0, Math.PI / 2, .4, 'XYZ')); deep(DEC.tinselB);
  P(DEC.tin, [2.3, 4.57, .8]); P(DEC.sign, [2.42, 4.73, .801], trQ(-Math.PI / 2, 0, 0, 'XYZ'));
  DEC.food.forEach((f, i) => { P(f, CUP_IN().toArray(), trQ(0, 0, i * .7)); f.visible = false; f.userData.inCupboard = true; });      // the groceries: in the kitchen cupboard
  for (const k of DEC.corn) k.visible = true; decSignDraw(0);
  decStoreNow();       // (the popcorn, cranberries, needle, crayon tin and card wait in the kitchen cupboard until they're needed)
  decStool(false);    // (the east stool is only tucked away by the window while the decorating is going on)
  DEC.stringK = 0; decString(0); DEC.lightsOn = false; DEC.wheelOn = false; DEC.dim = 0;
}
// how much of the light string is on the tree (k 0..1)
function decString(k) { DEC.stringK = k; DEC.wire.geometry.setDrawRange(0, Math.floor(DEC.wireCount * k / 3) * 3); for (const b of DEC.bulbs) b.visible = b.userData.t <= k + .001; DEC.coil.scale.setScalar(Math.max(.35, 1 - k * .65)); }
// lights on (or off), the bubbles, the glow, the colour wheel, the room lights
function decTick(dt) {
  if (!DEC.built) return;
  if (Math.abs(DEC.dimT - DEC.dim) > .003) { DEC.dim += (DEC.dimT - DEC.dim) * Math.min(1, dt * 1.5); applyLight(); }
  const on = DEC.lightsOn; if (on) DEC.bubbleT += dt; else DEC.bubbleT = 0;
  const t = performance.now() / 1000;
  const lit = (b, flick) => { const u = b.userData, e = on && !u.dead ? 1.6 * flick : 0; u.botM.emissiveIntensity = e; u.topM.emissiveIntensity = e * .7; u.tubeM.emissiveIntensity = e * 1.4;
    const going = on && !u.dead && DEC.bubbleT > u.warm; for (let k = 0; k < u.bub.length; k++) { const s = u.bub[k]; s.visible = going; if (going) { const f = ((t * .9 + u.phase + k / u.bub.length) % 1); s.position.z = .036 + f * .042; s.position.x = Math.sin(t * 7 + k) * .0011; s.position.y = Math.cos(t * 5 + k * 2) * .0008; } } };
  for (const b of DEC.bulbs) if (b.visible) lit(b, 1);
  if (DEC.coilOn !== undefined) for (const b of DEC.coilBulbs) lit(b, DEC.coilOn ? 1 : 0);
  for (const l of DEC.glow) l.intensity = on && DEC.stringK > .9 ? .5 + .3 * DEC.dim : 0;
  if (DEC.wheelOn) { DEC.wheelA += dt * .55; DEC.wheel.rotation.y = DEC.wheelA; const seg = ((Math.floor((-DEC.wheelA + Math.PI / 4) / (Math.PI / 2)) % 4) + 4) % 4, f = ((-DEC.wheelA + Math.PI / 4) / (Math.PI / 2)) % 1;
    const cols = ['#ff4a40', '#4a70ff', '#40d060', '#ff9a30'], a = new THREE.Color(cols[seg]), b2 = new THREE.Color(cols[(seg + 1) % 4]);
    DEC.spot.color.copy(a.lerp(b2, Math.max(0, (Math.abs(f) - .8) / .2))); DEC.spot.intensity = 10 + 12 * DEC.dim; DEC.lamp.material.emissiveIntensity = 2.5; for (const m of DEC.wheelMats) m.emissiveIntensity = .5; }
  else { DEC.spot.intensity = 0; DEC.lamp.material.emissiveIntensity = 0; for (const m of DEC.wheelMats) m.emissiveIntensity = 0; }
  if (DEC.toggle) DEC.toggle.rotation.y = DEC.dimT > .5 ? .35 : -.35;
}
// a cord between two points in the flat (sagging along the floor)
function decCord(old, a, b, floor = true) {
  if (old) { old.geometry.dispose(); old.parent && old.parent.remove(old); }
  const pts = [a.clone()], n = 8; for (let i = 1; i < n; i++) { const t = i / n, p = a.clone().lerp(b, t); if (floor) p.z = Math.max(.004, Math.min(a.z, b.z) * (1 - Math.sin(Math.PI * t)) * .3 + .004); pts.push(p); } pts.push(b.clone());
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .0024, 5, false), DEC.cordM); m.castShadow = false; TREE.g0.add(m); return m;
}
