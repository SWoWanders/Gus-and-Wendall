
// ============================================================================
// PUPPETS — rigged felt characters with hinged jaws, fingers and springy limbs
// local frame: Z up, face looks toward -Y
// ============================================================================
const _crV = new THREE.Vector3();
const SPEC = {
  Wendell: {
    skin: 'W_skin', top: 'W_card', sleeve: 'W_card', pants: 'W_pants', shoe: 'Shoe',
    hipH: .55, hipW: .085, thigh: .28, shin: .25, legR: .045, torso: .5, torsoR: .15, torsoScale: [1, .9, 1], neck: .13, neckR: .055,
    headR: .17, headScale: [.85, .85, 1.25], jawR: .175, jawScale: [.9, .88, .75], eyeR: .032, eyeSpread: .06, eyeZ: .1, pupil: .016,
    upper: .25, fore: .23, armR: .04, palm: [.06, .025, .07], finger: .05, fingerR: .009, walk: .7, voicePitch: .85, voiceRate: .92
  },
  Gus: {
    skin: 'G_skin', top: 'G_shirt', sleeve: 'G_skin', shortSleeve: 'G_shirt', pants: 'G_pants', belly: 'G_pants', shoe: 'ShoeRed',
    hipH: .36, hipW: .09, thigh: .18, shin: .16, legR: .05, torso: .38, torsoR: .2, torsoScale: [1.1, .95, 1], neck: .11, neckR: .07, jawMax: .38,
    headR: .24, headScale: [1.15, 1, .78], jawR: .24, jawScale: [1.1, .98, .7], eyeR: .058, eyeSpread: .085, eyeZ: .07, pupil: .026, browGap: .006, browLift: .009, browT: .019, browW: 1.75, browM: 'G_hair',
    upper: .19, fore: .17, armR: .048, palm: [.07, .03, .06], finger: .038, fingerR: .012, walk: .8, voicePitch: 1.35, voiceRate: 1.08
  }
};

function meshOf(geo, m) { const me = new THREE.Mesh(geo, m); me.castShadow = true; me.receiveShadow = true; return me; }
function capsule(r, len, m) { const g = new THREE.CapsuleGeometry(r, Math.max(.001, len), 6, 12); g.rotateX(Math.PI / 2); return meshOf(g, m); }
function ball(r, m, segs = 18, rings = 12) { const g = new THREE.SphereGeometry(r, segs, rings); return meshOf(g, m); }
function hemiMesh(r, m, lower) { const g = lower ? new THREE.SphereGeometry(r, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2) : new THREE.SphereGeometry(r, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2); g.rotateX(Math.PI / 2); return meshOf(g, m); }
function grp(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); if (parent) parent.add(g); return g; }

// WENDELL'S CRAVAT: a white silk bow with a twisted rosette knot, gathered pleats, and a bell of flower lace
function laceTexture() {
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
  const top = S * .2;
  // gathered pleats at the top, fanning out from the knot
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, S, top + 6);
  for (let i = 0; i <= 24; i++) { const x = i / 24 * S; c.strokeStyle = i % 2 ? '#d9dde2' : '#c9ced6'; c.lineWidth = 5; c.beginPath(); c.moveTo(S / 2 + (x - S / 2) * .35, 0); c.lineTo(x, top + 6); c.stroke(); }
  // the lace: solid ground with flowers, leaves and little round holes cut through
  c.fillStyle = '#ffffff'; c.fillRect(0, top, S, S - top);
  const rnd = (() => { let a = 99; return () => (a = (a * 16807) % 2147483647) / 2147483647; })();
  const flowers = []; let row = 0; for (let y = top + 80; y < S - 40; y += 150, row++) for (let x = row % 2 ? 0 : 85; x < S + 60; x += 170) flowers.push([x + rnd() * 20 - 10, y + rnd() * 16 - 8, 40 + rnd() * 10]);
  c.globalCompositeOperation = 'destination-out';
  for (const [x, y, r] of flowers) {
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 + rnd(); c.beginPath(); c.arc(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5, r * .22, 0, 7); c.fill(); }
    c.beginPath(); c.arc(x, y, r * .2, 0, 7); c.fill();
  }
  for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(rnd() * S, top + 30 + rnd() * (S - top - 60), 7 + rnd() * 5, 0, 7); c.fill(); }
  // a scalloped bottom edge
  c.beginPath(); c.moveTo(0, S); for (let x = 0; x <= S; x += 32) c.arc(x + 16, S - 14, 16, Math.PI, 0, true); c.lineTo(S, S); c.closePath(); c.fill();
  c.fillRect(0, S - 12, S, 12);
  c.globalCompositeOperation = 'source-over';
  // raised stitching on the petals, so the flowers read
  for (const [x, y, r] of flowers) {
    c.strokeStyle = '#c3c9d2'; c.lineWidth = 8; c.beginPath(); c.arc(x, y, r * .45, 0, 7); c.stroke();
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; c.lineWidth = 7; c.beginPath(); c.ellipse(x + Math.cos(a) * r * .95, y + Math.sin(a) * r * .95, r * .5, r * .34, a, 0, 7); c.stroke(); }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function buildCravat(s) {
  const g = new THREE.Group(), silk = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: .38, metalness: 0, side: THREE.DoubleSide });
  const lace = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: .75, map: laceTexture(), alphaTest: .5, side: THREE.DoubleSide });
  const front = z => -Math.sqrt(Math.max(0, s.torsoR ** 2 - Math.max(0, z - (s.torso - s.torsoR)) ** 2)) * s.torsoScale[1];
  const kz = .468, ky = front(kz) - .03;
  // the lace bell: a part-cone hanging from the knot, widening as it falls
  const bell = new THREE.CylinderGeometry(.016, .06, .135, 40, 6, true, -Math.PI * .47, Math.PI * .94); bell.rotateX(Math.PI / 2);
  // let the bell lie forward over the chest: bottom flares out a little
  const p = bell.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), t = (.0675 - z) / .135; p.setY(i, p.getY(i) - t * .006); }
  bell.computeVertexNormals();
  const bm = new THREE.Mesh(bell, lace); const ky0 = front(.452) - .03; bm.position.set(0, ky0 + .036, kz - .0675 - .004); g.add(bm);
  // the bow: two loops of ribbon on each side. Each loop is a band of ribbon (its width runs up and down)
  // that goes out from the knot and folds back, flattened front to back, so from the front you see its face
  for (const sd of [-1, 1]) for (const [ang, len, dz, w] of [[.2, 1, .007, .028], [-.22, .85, -.009, .024]]) {
    const band = new THREE.CylinderGeometry(.02, .02, w, 40, 4, true); band.rotateX(Math.PI / 2);
    // gathered tight where it goes into the knot, full and wide at the outer end, with a soft dip in the middle
    { const bp = band.attributes.position; for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), t = (x * sd / .02 + 1) / 2, wz = .12 + .88 * Math.pow(t, 1.6); bp.setZ(i, bp.getZ(i) * wz * (1 - .12 * Math.sin(t * Math.PI))); } band.computeVertexNormals(); }
    const m = new THREE.Mesh(band, silk); m.scale.set(1.75 * len, .38, 1); m.position.set(sd * .035 * len, ky - .002, kz + dz);
    m.rotation.set(0, sd * ang * .5, sd * ang); g.add(m);
  }
  // the rosette knot: a ball wrapped in a twisted coil of ribbon
  const knot = new THREE.Mesh(new THREE.SphereGeometry(.012, 16, 12), silk); knot.position.set(0, ky - .012, kz); g.add(knot);
  const coil = new THREE.Mesh(new THREE.TorusKnotGeometry(.0085, .0032, 64, 8, 2, 5), silk); coil.position.set(0, ky - .016, kz); coil.rotation.x = Math.PI / 2; g.add(coil);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
const _hqT = new THREE.Quaternion(), _hxT = new THREE.Vector3(1, 0, 0), _hq2m = new THREE.Matrix4(), _hv1 = new THREE.Vector3(), _hv2 = new THREE.Vector3(), _hv3 = new THREE.Vector3(), _hz = new THREE.Vector3(0, 0, 1), _hq = new THREE.Quaternion(), _hq2 = new THREE.Quaternion();
// how to finger each chord: [finger (0 index .. 3 pinky), string (0 G, 1 C, 2 E, 3 A; 2.5 = a barre over E and A), fret]
const FINGERING = { C: [[2, 3, 3]], Am: [[1, 0, 2]], F: [[0, 2, 1], [1, 0, 2]], G7: [[0, 2, 1], [1, 1, 2], [2, 3, 2]], G: [[0, 1, 2], [1, 3, 2], [2, 2, 3]],
  Dm: [[0, 2, 1], [1, 0, 2], [2, 1, 2]], Em: [[0, 3, 2], [1, 2, 3], [2, 1, 4]], Gm: [[0, 3, 1], [1, 1, 2], [2, 2, 3]], C7: [[0, 3, 1]], Bb: [[0, 2.5, 1], [1, 1, 2], [2, 0, 3]] };
const _fk = { m: new THREE.Matrix4(), a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), d: new THREE.Vector3(), q: new THREE.Quaternion(), x: new THREE.Vector3(), y: new THREE.Vector3(), z: new THREE.Vector3() };
const UKE_POSE = [-1.0, -.15, -.85, -.3, -.8, -1.0];   // fretting arm reaches along the neck, strumming hand rests over the soundhole
const GRIP_AT = { pocket_mic: .35, toothpaste: .6, potato_basket: .97, masher: .88, pointer: .9, kettle: .9, teapot: .62, milk_jug: .62, footstool: .95, tea_cosy: .8, stand_w: .3, stand_g: .22, watering_can: .88, toast: .3, book: .5, toothbrush: .3, carrot: .5, sprocket: .5, leftovers: .5 };   // where on the thing the hand closes (0 bottom, 1 top)
// where each puppet holds the ukulele against the body: [sideways, out from the tummy, height (share of the torso), tilt, turn, roll]
const UKE_HOLD = { Wendell: [-.094, .077, .448, .324, -.18, -.15], Gus: [-.184, .011, .323, -.12, -.66, 0] };
// things held in a closed fist (a microphone): how far the handle sits in front of the palm, and how far the fingers curl round it
const HELD_FIST = { pocket_mic: { off: .014, curl: 1.2 } };
const GRIP_YAW = { book: Math.PI / 2, carrot: Math.PI / 2 };
// ---- sitting properly on the sofa ----
// The sofa (p3: buildSeating at [1.5, 2.0], turned 90°) has its seat cushions' top at .55 and their front edge at x 1.94; the
// back cushions lean from x ≈1.37 (seat level) to 1.45 (top). The hip joint sits one leg-radius above the cushion so the thighs
// rest ON it. Gus's legs are short, so he sits like a small child: back to the cushions, legs straight out along the seat.
// Wendell's are long, so he sits forward with his knees just past the edge, shins hanging down the front, and leans back a little.
const SOFA_SEAT = { front: 1.94, top: .55, y0: 1.12, y1: 2.88 };
const CHAIR_SEAT = { x: 3.25, y: .75, h: -147 * Math.PI / 180, front: .44, top: .55 };   // the teal lounge chair (p3: buildSeating, turned -147°)
function seatFit(p, x, y, heading, seatZ) {
  { const C = CHAIR_SEAT, dh = Math.atan2(Math.sin(heading - C.h), Math.cos(heading - C.h));
    if (Math.abs(dh) < .25 && Math.hypot(x - C.x, y - C.y) < .4 && Math.abs(seatZ - C.top) < .06) {
      const s = p.s, fx = Math.sin(C.h), fy = -Math.cos(C.h), z = C.top + s.legR + .006, d = p.name === 'Gus' ? .02 : C.front + s.legR + .015 - s.thigh;
      const pose = p.name === 'Gus' ? { hipX: -1.57, knX: 0, anX: -.47, torsoX: 0, shX: 0, shY: .05, elX: -.8 } : { hipX: -1.55, knX: 1.47, torsoX: -.25, shX: .25, shY: .22, shZ: -.5, elX: -1.3 };
      return { ...pose, x: C.x + fx * d, y: C.y + fy * d, z };
    } }
  if (Math.abs(heading - Math.PI / 2) > .25 || Math.abs(x - 1.62) > .2 || Math.abs(seatZ - .55) > .05 || y < SOFA_SEAT.y0 || y > SOFA_SEAT.y1) return null;
  const s = p.s, z = SOFA_SEAT.top + s.legR + .006;
  if (p.name === 'Gus') return { x: 1.63, z, hipX: -1.57, knX: 0, anX: -.47, torsoX: 0, shX: 0, shY: .05, elX: -.8 };
  return { x: SOFA_SEAT.front + s.legR + .015 - s.thigh, z, hipX: -1.55, knX: 1.47, torsoX: -.25, shX: .25, shY: .22, shZ: -.5, elX: -1.3 };   // upper arms hanging at his sides, forearms angled in to rest the hands on his lap
}
const _bodyInv = new THREE.Matrix4(), _bodyA = new THREE.Vector3(), _bodyB = new THREE.Vector3(), _bodyC = new THREE.Vector3(), _bodyD = new THREE.Vector3();
class Puppet {
  constructor(name) {
    const s = SPEC[name]; this.name = name; this.s = s;
    const skin = M[s.skin];
    this.root = grp(COLL.cast); this.root.name = name;
    this.hips = grp(this.root, 0, 0, s.hipH);
    // legs
    this.leg = {};
    for (const side of [-1, 1]) {
      const L = {}; L.hip = grp(this.hips, side * s.hipW, 0, 0);
      const th = capsule(s.legR, s.thigh - s.legR * 2, M[s.pants]); th.position.z = -s.thigh / 2; L.hip.add(th);
      L.knee = grp(L.hip, 0, 0, -s.thigh);
      const sh = capsule(s.legR * .9, s.shin - s.legR * 2, M[s.pants]); sh.position.z = -s.shin / 2; L.knee.add(sh);
      L.ankle = grp(L.knee, 0, 0, -s.shin);
      const foot = new Part('foot', .02).box([0, -.04, -.025], [s.legR * 2.3, .14, .05], M[s.shoe]).build('cast', { parent: L.ankle });
      this.leg[side] = L;
    }
    // torso
    this.torso = grp(this.hips);
    const tor = capsule(s.torsoR, s.torso - s.torsoR * 2, M[s.top]); tor.position.z = s.torso / 2; tor.scale.set(...s.torsoScale); this.torso.add(tor);
    // Gus's trousers come up over the bottom of his round tummy
    if (s.belly) { const k = 1.012, bg = new THREE.SphereGeometry(s.torsoR, 40, 10, 0, Math.PI * 2, Math.PI * 2 / 3, Math.PI / 3);   // the bottom quarter
      const bm = meshOf(bg, M[s.belly]); bm.rotation.x = Math.PI / 2; bm.position.z = s.torso / 2; bm.scale.set(s.torsoScale[0] * k, k, s.torsoScale[1] * k); this.torso.add(bm); }
    this.torsoMesh = tor;
    // arms
    this.arm = {};
    for (const side of [-1, 1]) {
      const A = {}; A.sh = grp(this.torso, side * (s.torsoR * s.torsoScale[0] + .015), 0, s.torso - .06);
      const up = capsule(s.armR, s.upper - s.armR * 2, M[s.sleeve]); up.position.z = -s.upper / 2; A.sh.add(up);
      // a short sleeve (Gus's shirt): an open cuff that flares a little, over the top half of his upper arm
      if (s.shortSleeve) { const R = s.armR, sm = M[s.shortSleeve];
        const cg = new THREE.CylinderGeometry(R * 1.12, R * 1.32, s.upper * .55, 22, 1, true); cg.rotateX(Math.PI / 2);
        const sl = meshOf(cg, sm); sl.position.z = -s.upper * .27; A.sh.add(sl);
        const cap = ball(R * 1.12, sm); cap.scale.set(1, 1, .9); A.sh.add(cap); }
      A.el = grp(A.sh, 0, 0, -s.upper);
      const fo = capsule(s.armR * .9, s.fore - s.armR * 2, M[s.sleeve]); fo.position.z = -s.fore / 2; A.el.add(fo);
      A.wr = grp(A.el, 0, 0, -s.fore);
      const [pw, pd, ph] = s.palm;
      // the hand itself (palm, fingers, thumb) can turn on the wrist: hanging free, the palm faces the leg and the thumb points forward,
      // as a relaxed hand does; holding or reaching, it turns back so the grip works as before
      A.hand = grp(A.wr); A.twist = 0;
      const palm = new Part('palm', .012).box([0, 0, -ph / 2], [pw, pd, ph], skin).build('cast', { parent: A.hand });
      A.fingers = [];
      for (let f = 0; f < 4; f++) {
        const fx = (f - 1.5) * pw / 4.2;
        const f1 = grp(A.hand, fx, 0, -ph);
        const seg = s.finger / 2;
        const c1 = capsule(s.fingerR, seg, skin); c1.position.z = -seg / 2; f1.add(c1);
        const f2 = grp(f1, 0, 0, -seg); const c2 = capsule(s.fingerR * .9, seg * .85, skin); c2.position.z = -seg / 2; f2.add(c2);
        A.fingers.push([f1, f2]);
      }
      // the thumb: on the outer edge of the hand (as Stephen pointed out), on the palm side
      A.thumb = grp(A.hand, side * pw / 2, -pd / 2, -ph * .35);
      const tc = capsule(s.fingerR * 1.1, s.finger * .5, skin); tc.position.z = -s.finger * .3; A.thumb.add(tc);
      A.thumb.rotation.y = -side * .6;
      A.grip = grp(A.wr, 0, -pd, -ph * .8);          // where carried things attach
      this.arm[side] = A;
    }
    // neck + head
    this.neck = grp(this.torso, 0, 0, s.torso - .02);
    // the neck stops inside the bottom of the jaw, so it never shows inside an open mouth
    { const top = s.neck + s.headR * .15 - s.jawR * s.jawScale[2] * 1.0, bot = -s.neckR, len = Math.max(.001, top - bot - 2 * s.neckR);
      const nk = capsule(s.neckR, len, skin); nk.position.z = (top + bot) / 2; this.neck.add(nk); }
    this.head = grp(this.neck, 0, 0, s.neck + s.headR * .15);
    const cr = hemiMesh(s.headR, skin, false); cr.scale.set(...s.headScale); this.head.add(cr);
    const backY0 = s.headR * s.headScale[1] * .8;
    const plate = meshOf(new THREE.CircleGeometry(s.headR * .92, 28), M.MouthDark); plate.rotation.x = Math.PI; plate.scale.set(s.headScale[0], s.headScale[1], 1); plate.position.z = -.002; this.head.add(plate);
    // a lip: a red felt edge round the mouth, so there is no see-through gap between the mouth and the head
    { const lip = meshOf(new THREE.RingGeometry(s.headR * .88, s.headR * 1.025, 48, 1, Math.PI / 2 - 2.1, 4.2), M.Lip || (M.Lip = new THREE.MeshStandardMaterial({ color: '#C2303A', roughness: .92, side: THREE.DoubleSide }))); lip.rotation.x = Math.PI; lip.scale.set(s.headScale[0], s.headScale[1], 1); lip.position.z = -.0004; this.head.add(lip); }
    const backY = s.headR * s.headScale[1] * .8;
    this.jawPivot = grp(this.head, 0, backY, 0);
    const jaw = hemiMesh(s.jawR, skin, true); jaw.scale.set(...s.jawScale); jaw.position.y = -backY; this.jawPivot.add(jaw);
    const jplate = meshOf(new THREE.CircleGeometry(s.jawR * .92, 28), M.MouthDark); jplate.scale.set(s.jawScale[0], s.jawScale[1], 1); jplate.position.set(0, -backY, .002); this.jawPivot.add(jplate);
    { const lip = meshOf(new THREE.RingGeometry(s.jawR * .88, s.jawR * 1.025, 48, 1, -Math.PI / 2 - 2.1, 4.2), M.Lip || (M.Lip = new THREE.MeshStandardMaterial({ color: '#C2303A', roughness: .92, side: THREE.DoubleSide }))); lip.scale.set(s.jawScale[0], s.jawScale[1], 1); lip.position.set(0, -backY, .0004); this.jawPivot.add(lip); }
    // one smooth, flat oval tongue lying on the floor of the mouth
    const tongue = meshOf(new THREE.CircleGeometry(s.jawR * .45, 40), M.Tongue); tongue.scale.set(1, .85, 1); tongue.position.set(0, -backY - s.jawR * .25, .004); tongue.receiveShadow = tongue.castShadow = false; this.jawPivot.add(tongue);
    // eyes
    const fy = -s.headR * s.headScale[1];
    this.eyes = [];
    for (const side of [-1, 1]) {
      const eg = grp(this.head, side * s.eyeSpread, fy * .78, s.eyeZ);
      const ew = ball(s.eyeR, M.EyeWhite, 16, 10); eg.add(ew);
      const pg = grp(eg); const pu = ball(s.pupil, M.Pupil, 12, 8); pu.scale.y = .4; pu.position.y = -(s.eyeR - s.pupil * .25); pg.add(pu);   // a flat painted-on pupil, sitting just on the eye's surface
      const lid = hemiMesh(s.eyeR * 1.12, skin, false); lid.rotation.x = -Math.PI / 2; lid.scale.set(1, 1, 1); eg.add(lid);
      lid.userData.side = side;
      const bt = s.browT || .012, brow = new Part('brow', .004).box([0, 0, 0], [s.eyeR * (s.browW || 1.6), bt, bt], s.browM ? M[s.browM] : M.Brow).build('cast', { parent: grp(this.head, side * s.eyeSpread, fy * .8, s.eyeZ + s.eyeR + (s.browGap ?? .02)) });
      this.eyes.push({ g: eg, pupil: pg, lid, brow: brow.parent, side });
    }
    this.extras(name, fy);
    const capR = s.headR * (name === 'Gus' ? .84 : 1.02);
    this.cap = nightcapPart('cap', capR, name === 'Gus' ? 'red' : 'blue')
      .build('cast', { parent: this.head, loc: [0, .03, s.headR * (name === 'Gus' ? .42 : .74)] });   // Wendell's sits higher and further back, clear of his glasses
    this.cap.scale.set(s.headScale[0] * .95, 1, name === 'Gus' ? .9 : 1); this.cap.rotation.x = name === 'Gus' ? -.12 : -.3; this.cap.visible = false;
    // state
    this.cur = {}; this.tgt = {};
    this.heading = 0; this.posture = 'stand'; this.seatZ = 0; this.walking = false; this.phase = 0;
    this.move = null; this.look = null; this.gest = null; this.emotion = 'neutral';
    this.talkAmp = 0; this.speaking = false; this.jawOpen = 0; this.blinkT = 2 + Math.random() * 3; this.blink = 0;
    this.holding = { '-1': null, '1': null };
    this.lieQuat = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, -1, 0), V(0, 0, -1), V(1, 0, 0)));
  }
  extras(name, fy) {
    const s = this.s;
    if (name === 'Wendell') {
      const hair = new Part('hair');
      for (const [x, y, z, r] of [[0, .02, .2, .09], [-.08, .03, .17, .07], [.08, .03, .17, .07], [-.05, .08, .19, .07], [.05, .08, .19, .07], [0, .1, .14, .07], [-.1, -.02, .12, .05], [.1, -.02, .12, .05]]) hair.sphere([x, y, z], r, M.W_hair, { segs: 14, rings: 10 });
      hair.build('cast', { parent: this.head });
      const nose = new Part('nose').sphere([0, fy * .98, .045], .03, M.W_nose, { scale: [.8, 1.6, 1.1] }).build('cast', { parent: this.head });
      // the rims sit just in front of the face, so the curve of his head never cuts through them
      const GY = fy * 1.03;
      const gl = new THREE.Group(); this.head.add(gl);
      for (const side of [-1, 1]) { const t = meshOf(new THREE.TorusGeometry(s.eyeR * 1.35, .004, 6, 24), M.Chrome); t.rotation.x = Math.PI / 2; t.position.set(side * s.eyeSpread, GY, s.eyeZ); gl.add(t); }
      new Part('bridge').rod([-.02, GY, s.eyeZ + .01], [.02, GY, s.eyeZ + .01], .003, M.Chrome, 6)
        .rod([-s.eyeSpread - s.eyeR * 1.35, GY, s.eyeZ], [-s.headR * .8, 0, s.eyeZ + .01], .003, M.Chrome, 6)
        .rod([s.eyeSpread + s.eyeR * 1.35, GY, s.eyeZ], [s.headR * .8, 0, s.eyeZ + .01], .003, M.Chrome, 6).build('cast', { parent: gl });
      this.glasses = gl; this.glassesOn = true;
      // cardigan details: buttons + elbow patches + shirt collar
      const cd = new Part('cardigan');
      for (let i = 0; i < 3; i++) cd.sphere([0, -s.torsoR * .9, .14 + i * .1], .01, M.Walnut, { segs: 8, rings: 6 });
      // a white shirt collar (no cravat)
      { const cv = M.Cravat || (M.Cravat = new THREE.MeshStandardMaterial({ color: '#F7F4EC', roughness: .9 }));
        const front = z => -Math.sqrt(Math.max(0, s.torsoR ** 2 - Math.max(0, z - (s.torso - s.torsoR)) ** 2)) * s.torsoScale[1];
        // a crisp white shirt collar standing up round his neck, its two points folded down over the cravat
        const sh = M.Shirt || (M.Shirt = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: .7, side: THREE.DoubleSide }));
        cd.cyl([0, 0, .478], .088, .036, sh, { segs: 28, r2: .094 });
      }
      cd.build('cast', { parent: this.torso });
      this.torso.add(this.cravat = buildCravat(s));
      for (const side of [-1, 1]) new Part('patch').sphere([side * .01, .03, -s.fore * .25], .03, M.W_patch, { scale: [1, .5, 1.3] }).build('cast', { parent: this.arm[side].el });
    } else {
      const hair = new Part('yarn');
      // yarn hair peeks out under the toque brim at the sides and back only (never through the hat, never over the eyes)
      const hr = mulberry32(77);
      // tucked low, under the toque's thick cuff, so only the ends curl out below it
      for (let i = 0; i < 22; i++) { const a = -Math.PI * .1 + (i / 21) * Math.PI * 1.2, r = s.headR * .95;
        hair.sphere([Math.cos(a) * r * s.headScale[0] * .98, Math.sin(a) * r * .97, s.headR * .2 + hr() * .012], .032, M.G_hair, { scale: [1, 1, 1.2], segs: 8, rings: 6 }); }
      hair.build('cast', { parent: this.head });
      const bn = new Part('beanie');
      // a snug dome and a thick, wide folded cuff that covers the top of his hair all the way round
      bn.sphere([0, .01, s.headR * .5], s.headR, M.G_beanie, { upper: true, scale: [1.15, 1.06, .8], segs: 28, rings: 12 });
      bn.cyl([0, .01, s.headR * .46], s.headR * 1.14, .08, M.G_beanie, { segs: 32, scale: [1.12, 1.03, 1] });
      bn.sphere([0, .01, s.headR * 1.3], .05, M.G_scarfC, { segs: 12, rings: 8 });
      const bg = bn.build('cast', { parent: this.head }); bg.rotation.y = .05; bg.rotation.x = -.42; this.beanie = bg;   // pushed well back: clear of his eyes and eyebrows in front, low over his hair behind
      new Part('nose').sphere([0, fy * 1.01, .042], .04, M.G_nose, { scale: [1, .8, .9] }).build('cast', { parent: this.head });
      const fr = new Part('freckles');
      // up on his cheeks, just outside and below his eyes, sitting on the curve of his face (above the mouth line)
      const ax = s.headR * s.headScale[0], ay = s.headR * s.headScale[1], az = s.headR * s.headScale[2];
      for (const side of [-1, 1]) for (const [dx, dz] of [[0, 0], [.022, .012], [-.016, .014], [.014, -.01]]) {
        const x = s.eyeSpread + .072 + dx, z = .03 + dz, y = -ay * Math.sqrt(Math.max(0, 1 - (x / ax) ** 2 - (z / az) ** 2)) - .002;
        fr.sphere([side * x, y, z], .006, M.G_freckle, { segs: 6, rings: 4 });
      }
      fr.build('cast', { parent: this.head });
      // his shirt: blue buttons down the front and a simple turned-down collar
      { const sh = new Part('shirt'), cz = s.torso / 2, sy = s.torsoScale[1], R = s.torsoR;
        const frontY = z => -sy * Math.sqrt(Math.max(0, R * R - (z - cz) ** 2));
        for (const z of [cz - .035, cz + .035, cz + .1]) sh.sphere([0, frontY(z) - .004, z], .0115, M.G_button, { segs: 10, rings: 6, scale: [1, .55, 1] });
        sh.cyl([0, 0, s.torso - .012], s.neckR + .018, .03, M.G_shirt, { segs: 28, r2: s.neckR + .026 });
        sh.build('cast', { parent: this.torso });
        // the two collar points: little felt triangles lying on his chest either side of the top button, tips down and out
        const cm = M.G_collar || (M.G_collar = M.G_shirt.clone()); cm.color.set('#3E76CC');
        for (const side of [-1, 1]) { const t = new THREE.Shape(); t.moveTo(-.032, 0); t.lineTo(.032, 0); t.lineTo(side * .022, -.06); t.closePath();
          const g = new THREE.ExtrudeGeometry(t, { depth: .007, bevelEnabled: false }); g.rotateX(Math.PI / 2);      // (shape's y → down the chest, extrusion → toward the back)
          const z0 = s.torso - .035, me = meshOf(g, cm); me.position.set(side * .038, frontY(z0) + .001, z0); me.rotation.x = -.95; this.torso.add(me); } }
    }
  }
  pos() { return this.root.position; }
  headWorld() { const v = V(0, 0, 0); this.head.getWorldPosition(v); return root.worldToLocal(v); }
  forward() { return V(Math.sin(this.heading), -Math.cos(this.heading), 0); }
  faceToward(x, y) { const p = this.root.position; this.headingTarget = Math.atan2(x - p.x, -(y - p.y)); }
  setPlace(x, y, heading) { this.root.position.set(x, y, 0); this.heading = this.headingTarget = heading; }
  // ---- posture ----
  // standAt: where to stand up (clear of the seat). By default, a step forward off the front of the seat.
  sit(x, y, heading, seatZ, standAt) { this.posture = 'sit'; this.heading = this.headingTarget = heading;
    this.standAt = standAt || [x + Math.sin(heading) * .45, y - Math.cos(heading) * .45];
    // the sofa: settle properly on top of the cushion (see seatFit), not sunk into it
    const fit = this.fit = seatFit(this, x, y, heading, seatZ);
    if (fit) this.root.position.set(fit.x, fit.y ?? y, fit.z - this.s.hipH); else this.root.position.set(x, y, Math.max(0, seatZ - this.s.hipH));
    // the body arrives seated, so the legs arrive folded too (no sweeping down through the cushion on the way)
    for (const side of [-1, 1]) { this.cur['hipX' + side] = fit ? fit.hipX : -1.45; this.cur['knX' + side] = fit ? fit.knX : 1.4; } }
  stand() { if (this.posture === 'stand') return; this.fit = null; const wasSit = this.posture === 'sit'; this.posture = 'stand'; this.root.position.z = this.standZ || 0;
    if (wasSit && this.standAt) { this.root.position.x = this.standAt[0]; this.root.position.y = this.standAt[1]; } this.standAt = null; }
  // a walk that is replaced or cancelled still finishes, so nothing waits on it forever
  endMove() { const m = this.move; this.move = null; this.walking = false; if (m) m.resolve(); }
  lie(x, y, z) { this.posture = 'lie'; this.trans = null; this.root.position.set(x, y, z); }
  // sit on the edge -> swing round and lie down (and the reverse), over a couple of seconds
  toLie(x, y, z, dur = 2.2) { return new Promise(res => { this.trans = { t: 0, dur, fromP: this.root.position.clone(), toP: V(x, y, z), fromQ: this.root.quaternion.clone(), toQ: this.lieQuat.clone(), mid: () => { this.posture = 'lie'; }, done: () => { this.posture = 'lie'; }, res }; }); }
  fromLie(x, y, heading, seatZ, dur = 2.2) { return new Promise(res => { const q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), heading); this.heading = this.headingTarget = heading; this.trans = { t: 0, dur, fromP: this.root.position.clone(), toP: V(x, y, Math.max(0, seatZ - this.s.hipH)), fromQ: this.root.quaternion.clone(), toQ: q, mid: () => { this.posture = 'sit'; this.seatZ = seatZ; }, done: () => { this.posture = 'sit'; }, res }; }); }
  // ---- per-frame ----
  update(dt, t) {
    const s = this.s, T = this.tgt;
    // base pose
    const base = { hipsZ: 0, torsoX: 0, torsoY: 0, neckX: 0, headX: 0, headY: 0, headZ: 0, jaw: 0 };
    for (const side of [-1, 1]) Object.assign(base, {
      ['shX' + side]: .05, ['shY' + side]: -side * .12, ['shZ' + side]: 0, ['elX' + side]: -.25, ['wrX' + side]: 0, ['curl' + side]: .25,
      ['hipX' + side]: 0, ['knX' + side]: 0, ['anX' + side]: 0
    });
    // breathing + idle sway
    base.torsoX += Math.sin(t * 1.6 + (this.name === 'Gus' ? 1 : 0)) * .012;
    base.headZ += Math.sin(t * .37) * .05; base.headX += Math.sin(t * .53) * .025;
    // relaxed (singing on the couch): an easy side-to-side sway, a little lean back, the head bobbing gently with the tune
    if (this.relax) { const R = this.relax, o = this.name === 'Gus' ? 1.3 : 0; base.torsoY += Math.sin(t * 1.05 + o) * .045 * R; base.torsoX -= .035 * R;
      base.headZ += Math.sin(t * 1.25 + o) * .06 * R; base.headX += Math.sin(t * 3.14 + o) * .025 * R; base.neckX += Math.sin(t * .8 + o) * .02 * R; }
    // posture
    if (this.posture === 'sit' || this.posture === 'tub') {
      for (const side of [-1, 1]) { base['hipX' + side] = -1.45; base['knX' + side] = this.posture === 'tub' ? 1.0 : 1.4; base['curl' + side] = .3; base['shX' + side] = -.2; base['elX' + side] = -.9; }
      const F = this.posture === 'sit' && this.fit;
      if (F) { base.torsoX += F.torsoX; for (const side of [-1, 1]) { base['hipX' + side] = F.hipX; base['knX' + side] = F.knX; base['shX' + side] = F.shX; base['shY' + side] = -side * F.shY; base['shZ' + side] = side * (F.shZ || 0); base['elX' + side] = F.elX; } }
    }
    if (this.posture === 'lie') { for (const side of [-1, 1]) { base['shY' + side] = -side * .05; base['elX' + side] = -.1; } base.headX = -.1; }
    // walking cycle
    if (this.walking) {
      this.phase += dt * 9 * (this.name === 'Gus' ? 1.15 : 1) * (this.hurry || 1);   // quicker steps when in a hurry
      const sw = Math.sin(this.phase);
      for (const side of [-1, 1]) {
        const ph = side * sw;
        base['hipX' + side] = -ph * .45; base['knX' + side] = Math.max(0, side * Math.cos(this.phase)) * .7;
        base['shX' + side] = ph * .35 + .05; base['elX' + side] = -.4;
      }
      base.hipsZ = Math.abs(Math.cos(this.phase)) * .02;
    }
    // climbing a step: each leg posed on its own (climbStep in p6.js)
    if (this.legPose) { for (const side of [-1, 1]) { const lp = this.legPose[side]; if (lp) { base['hipX' + side] = lp[0]; base['knX' + side] = lp[1]; } } base.hipsZ = 0; }
    // bending the knees: crouching down for something low (asked for with this.crouch, in metres, or by itself when a
    // reaching hand's target is down near the floor). The feet stay flat and planted under the hips; the knees go forward.
    if (this.posture === 'stand' && !this.walking && !this.legPose && !this.dance) {
      let d = this.crouch || 0;
      for (const R of [this.reach, this.reach2]) if (R && R.on && R.target && !R.noCrouch) {
        const tz = _crV.copy(R.target); this.root.parent.worldToLocal(tz); const rel = tz.z - this.root.position.z;
        d = Math.max(d, (s.hipH * .85 - rel) * .85);
      }
      d = clamp(d, 0, (s.thigh + s.shin) * .55);
      if (d > .004) {
        const a = s.thigh, b = s.shin, H = a + b - d; let al = 0;
        let lo = 0, hi = Math.min(1.5, Math.asin(Math.min(1, b / a)));
        for (let i = 0; i < 16; i++) { al = (lo + hi) / 2; const be = Math.asin(clamp(a * Math.sin(al) / b, -1, 1)); if (a * Math.cos(al) + b * Math.cos(be) > H) lo = al; else hi = al; }
        const be = Math.asin(clamp(a * Math.sin(al) / b, -1, 1));
        for (const side of [-1, 1]) { base['hipX' + side] = -al; base['knX' + side] = al + be; base['anX' + side] = -(-al + al + be) + -al * .3; }
        base.hipsZ = -d; base.torsoX += d * .9;
      }
      this.crouchNow = d;
    }
    // emotion -> face and body
    const E = EMO[this.emotion] || EMO.neutral;
    if (this.punch) { base.headX += this.punch * .13; this.punch = Math.max(0, this.punch - dt * 4); }
    base.headX += E.headX || 0; base.brow = E.brow || 0; base.browTilt = E.tilt || 0; base.lid = E.lid || 0; base.jaw += E.jaw || 0;
    // look-at
    if (this.look) {
      const tgt = this.look.isVector3 ? this.look : (this.look.headWorld ? this.look.headWorld() : null);
      if (tgt) {
        const hw = this.headWorld(), loc = this.root.worldToLocal(root.localToWorld(tgt.clone()));
        const hl = this.root.worldToLocal(root.localToWorld(hw.clone()));
        const d = loc.sub(hl), yaw = Math.atan2(d.x, -d.y), pitch = Math.atan2(d.z, Math.hypot(d.x, d.y));
        // something right behind him: the head stays turned to the side it was already turned to (never whips across through
        // the back of his neck as the thing passes straight behind)
        let y = yaw; if (Math.abs(y) > 1.1) { if (!this._lookSide) this._lookSide = Math.sign(y); if (Math.abs(y) > 2.2) y = this._lookSide * 1.1; } else this._lookSide = 0;
        base.headZ += clamp(y, -1.1, 1.1); base.headX += clamp(-pitch * .8, -.5, .5);
      }
    }
    // gesture overrides
    if (this.gest) {
      const g = this.gest, k = (t - g.t0) / g.dur;
      if (k >= 1) { this.gest = null; } else { const fn = GEST[g.name]; if (fn) fn(base, k, t - g.t0, this); }
    }
    // playing the ukulele: one hand on the neck, the other strumming over the soundhole
    if (this.ukePlay) {
      const st = this.strumK || 0;
      const P = UKE_POSE;
      base.shX1 = P[0]; base.shY1 = P[1]; base.elX1 = P[2]; base.curl1 = .75;
      base['shX-1'] = P[3]; base['shY-1'] = P[4]; base['elX-1'] = P[5] + st * .35; base['curl-1'] = .4;
      this.strumK = Math.max(0, st - .08);
    }
    // carrying: hand forward
    for (const side of [-1, 1]) if (!this.ukePlay && this.holding[side] && !(this.gest && this.gest.uses && this.gest.uses.includes(side))) { base['shX' + side] = -.5; base['elX' + side] = -1.0; base['curl' + side] = .7; }
    // spring toward targets
    const k1 = 1 - Math.exp(-dt * 10), k2 = 1 - Math.exp(-dt * 16);
    for (const key in base) { const c = this.cur[key] ?? base[key]; this.cur[key] = c + (base[key] - c) * (key.startsWith('head') || key === 'jaw' ? k2 : k1); }
    const C = this.cur;
    // talking jaw (driven by speech)
    const talk = this.speaking ? this.jawOpen : 0;
    this.hips.position.z = s.hipH + C.hipsZ;
    this.torso.rotation.x = C.torsoX; this.torso.rotation.y = C.torsoY;
    const hx = C.headX + (this.speaking ? -talk * .12 : 0);
    // Gus's jaw stops before the top of his tummy could show inside his mouth: less room when his head is nodded down or tipped sideways
    // Wendell's opens less wide the further his head is bowed (nodding, leaning over, looking down at his hands), so the white of
    // his cravat never shows through the back of his mouth
    const down = Math.max(0, hx + Math.max(0, this.torso.rotation.x) + (this.neck ? this.neck.rotation.x : 0));
    const jawLim = s.jawMax ? Math.max(.1, s.jawMax - Math.max(0, hx) * 1.5 - Math.abs(C.headY) * .9) : Math.max(.22, .7 - down * 1.1);
    this.jawPivot.rotation.x = clamp(C.jaw + talk * .55, 0, jawLim);
    this.head.rotation.set(hx, C.headY, C.headZ);
    
    for (const side of [-1, 1]) {
      const A = this.arm[side], L = this.leg[side];
      A.sh.rotation.set(C['shX' + side], C['shY' + side], C['shZ' + side] || 0);
      A.el.rotation.x = C['elX' + side]; A.wr.rotation.x = C['wrX' + side];
      const cu = C['curl' + side];
      for (const [f1, f2] of A.fingers) { f1.rotation.x = -cu * 1.2; f2.rotation.x = -cu * 1.3; }
      A.thumb.rotation.x = -cu * .8;
      { const busy = this.holding[side] || this.gest || this.ukePlay || this.posture === 'lie' || [this.reach, this.reach2].some(R => R && R.on && (R.side || 1) === side);
        A.twist += ((busy ? 0 : -side * Math.PI / 2) - A.twist) * Math.min(1, dt * 6); A.hand.rotation.z = A.twist; }
      L.hip.rotation.x = C['hipX' + side]; L.knee.rotation.x = C['knX' + side]; L.ankle.rotation.x = this.posture === 'sit' && this.fit && this.fit.anX !== undefined ? this.fit.anX : -C['hipX' + side] * .3 + (C['anX' + side] || 0);
    }
    if (this.dance) applyDance(this);          // dancing (dance.js): the dance takes over the body
    // eyes: blink + brows + pupils toward look
    this.blinkT -= dt; if (this.blinkT < 0) { this.blink = .15; this.blinkT = 2.5 + Math.random() * 4; }
    if (this.blink > 0) this.blink -= dt;
    const lidAmt = this.posture === 'lie' && this.asleep ? 1 : Math.max(C.lid || 0, this.blink > 0 ? 1 : 0);
    // eyes that look somewhere other than where the head points (a sideways glance): this.eyeLook = a target, or null to centre
    let ey = 0, ep = 0;
    if (this.eyeLook) {
      const tgt = this.eyeLook.isVector3 ? this.eyeLook : (this.eyeLook.headWorld ? this.eyeLook.headWorld() : null);
      if (tgt) {
        const hw = this.headWorld(), loc = this.root.worldToLocal(root.localToWorld(tgt.clone())), hl = this.root.worldToLocal(root.localToWorld(hw.clone())), d = loc.sub(hl);
        ey = clamp(Math.atan2(d.x, -d.y) - C.headZ, -.75, .75); ep = clamp(Math.atan2(d.z, Math.hypot(d.x, d.y)) + C.headX / .8, -.5, .5);
      }
    }
    const er = 1 - Math.exp(-dt * (this.eyeRate || 14));
    this.eyeY = (this.eyeY || 0) + (ey - (this.eyeY || 0)) * er; this.eyeP = (this.eyeP || 0) + (ep - (this.eyeP || 0)) * er;
    for (const e of this.eyes) {
      e.pupil.rotation.z = this.eyeY; e.pupil.rotation.x = -this.eyeP;
      e.lid.rotation.x = -1.87 + lidAmt * 3.44;
      e.pupil.visible = lidAmt < .88;                     // fully closed: nothing pokes through
      e.brow.position.z = this.s.eyeZ + this.s.eyeR + (this.s.browGap ?? .02) + (C.brow || 0) * (this.s.browLift || .02);
      e.brow.rotation.y = -e.side * (C.browTilt || 0) * .5;
    }
    // heading + movement
    if (this.headingTarget !== undefined && this.posture !== 'lie') {
      let dh = this.headingTarget - this.heading; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      this.heading += dh * (1 - Math.exp(-dt * 7));
    }
    if (this.move) {
      const m = this.move, tgt = m.pts[m.i], p = this.root.position, dx = tgt[0] - p.x, dy = tgt[1] - p.y, dist = Math.hypot(dx, dy);
      if (dist < m.best - .02) { m.best = dist; m.t0 = performance.now(); }
      // stuck (blocked, or pushed about) for 12 seconds without getting closer: step to the point and carry on
      if (dist >= .04 && dist < .4 && performance.now() - m.t0 > 2500 && !(this.waitUntil && performance.now() < this.waitUntil)) { m.i++; m.best = 1e9; m.t0 = performance.now(); if (m.i >= m.pts.length) { this.move = null; this.walking = false; m.resolve(); } }   // blocked just short of the spot: close enough, stop walking
      else if (dist >= .04 && performance.now() - m.t0 > 12000 && !(this.waitUntil && performance.now() < this.waitUntil)) { p.x = tgt[0]; p.y = tgt[1]; m.best = 1e9; m.t0 = performance.now(); }
      else if (dist < .04) { m.i++; m.best = 1e9; m.t0 = performance.now(); if (m.i >= m.pts.length) { this.move = null; this.walking = false; m.resolve(); } }
      else if (this.waitUntil && performance.now() < this.waitUntil) { this.walking = false; }   // letting the other one pass
      else {
        this.headingTarget = Math.atan2(dx, -dy);
        let err = this.headingTarget - this.heading; err = Math.atan2(Math.sin(err), Math.cos(err));
        if (Math.abs(err) < .9) { const st = Math.min(dist, s.walk * (this.hurry || 1) * dt); p.x += dx / dist * st; p.y += dy / dist * st; }
        this.walking = true;
      }
    }
    if (this.trans) {
      const T = this.trans; T.t += dt; const k0 = Math.min(1, T.t / T.dur), k = k0 * k0 * (3 - 2 * k0);
      this.root.position.lerpVectors(T.fromP, T.toP, k); this.root.quaternion.slerpQuaternions(T.fromQ, T.toQ, Math.min(1, k * 1.15));
      if (!T.midDone && k0 > .45) { T.midDone = true; T.mid(); }
      if (k0 >= 1) { this.trans = null; T.done(); this.root.position.copy(T.toP); T.res(); }
    }
    else if (this.posture === 'lie') this.root.quaternion.copy(this.lieQuat);
    else this.root.quaternion.setFromAxisAngle(V(0, 0, 1), this.heading);
    // hop (jump gesture)
    if (this.hop) { this.hop.t += dt; const k = this.hop.t / .45; this.root.position.z = (this.hop.z0) + Math.sin(Math.min(1, k) * Math.PI) * .18; if (k >= 1) { this.root.position.z = this.hop.z0; this.hop = null; } }
  }
  play(name, dur) { this.gest = { name, t0: clock.elapsedTime, dur: dur || GEST_DUR[name] || 1.6, uses: GEST_USES[name] }; if (name === 'jump') this.hop = { t: 0, z0: this.root.position.z }; }
  walkPath(pts) { return new Promise(res => { if (!pts.length) return res(); if (this.posture !== 'stand') { this.stand(); } this.endMove(); if (typeof freeSpot === 'function') pts = pts.map(t => freeSpot(this, t)); if (typeof planWalk === 'function') pts = planWalk(this, pts); this.move = { pts, i: 0, resolve: res, t0: performance.now(), best: 1e9 }; }); }
  // GLASSES: off onto a spot (resting on their rims and arm tips, lenses facing `yaw`), or back on the face
  takeOffGlasses(parent, x, y, z, yaw) {
    const g = this.glasses; if (!g || !this.glassesOn) return; this.glassesOn = false;
    parent.add(g); const tilt = -.342;                               // tip it so the rims and the arm tips both touch the table
    g.rotation.set(tilt, 0, yaw, 'ZYX'); g.position.set(x, y, z - .1037 + .004);
  }
  putOnGlasses() { const g = this.glasses; if (!g || this.glassesOn) return; this.glassesOn = true; this.head.add(g); g.rotation.set(0, 0, 0, 'XYZ'); g.position.set(0, 0, 0); }
  // THE FRETTING HAND: put real fingertips on the real frets for the chord (or melody note) being played, so
  // children can copy it. The arm is solved numerically (a few small steps each frame), then each finger is
  // aimed and bent so its tip lands just behind the fret wire, on the right string.
  // REACHING: lean in and put the fingertips on a spot (a chess piece), palm down, fingers pinching.
  // this.reach = { side, target: Vector3 (world), grip: 0..1 }; this.reachK eases in and out.
  // two hands can reach at once: this.reach (usually the right) and this.reach2 (the other); the second keeps the lean the first chose
  // how far an arm pokes into the body (0 when it is clear): the elbow, and points along the upper arm and forearm, must stay
  // outside the torso (a capsule, a little wider for Gus's tummy). Used by every arm solver, so neither puppet ever puts an
  // elbow inside himself.
  bodyHit(A) {
    const s = this.s, inv = _bodyInv.copy(this.torso.matrixWorld).invert(), R = s.torsoR, [sx, sy] = s.torsoScale, hz = s.torso / 2 - R, zc = s.torso / 2;
    const sp = _bodyA.setFromMatrixPosition(A.sh.matrixWorld), ep = _bodyB.setFromMatrixPosition(A.el.matrixWorld), wp = _bodyC.setFromMatrixPosition(A.wr.matrixWorld);
    let pen = 0;
    for (const [a, b, t] of [[sp, ep, .55], [sp, ep, .8], [ep, ep, 0], [ep, wp, .35], [ep, wp, .65]]) {
      const q = _bodyD.lerpVectors(a, b, t).applyMatrix4(inv), dz = Math.max(0, Math.abs(q.z - zc) - hz), r = Math.hypot(q.x / sx, q.y / sy, dz), lim = R + s.armR * .6;
      if (r < lim) pen += (lim - r) ** 2;
    }
    return pen;
  }
  // elbows out to the side, never tucked in across the front: the elbow should be at least `out` wider than the shoulder
  elbowIn(A, side, out = 0, max = null) {    // (and with max: no further out than that, either)
    const inv = _bodyInv.copy(this.torso.matrixWorld).invert(), sp = _bodyA.setFromMatrixPosition(A.sh.matrixWorld).applyMatrix4(inv), ep = _bodyB.setFromMatrixPosition(A.el.matrixWorld).applyMatrix4(inv);
    const w = ep.x * side - sp.x * side;
    return Math.max(0, out - w) ** 2 + (max != null ? Math.max(0, w - max) ** 2 : 0);
  }
  // JOINT LIMITS: how a real shoulder and wrist move. Each one past its comfortable range costs the solver more the further it
  // goes, and so does an elbow or hand swung round behind the back, so a reach always finds a natural pose: the arm comes
  // forward and round to things, never twisted the wrong way or up over the head from behind.
  // a = [torso lean, shoulder x (swing forward/back), shoulder y (swing out to the side/across), shoulder z (twist along the arm), elbow, wrist]
  jointLimits(A, a, side) {
    const over = (v, lo, hi) => v < lo ? lo - v : v > hi ? v - hi : 0;
    let c = 0;
    c += over(a[1], -2.8, .6) ** 2;                     // the arm swings forward and up (nearly straight overhead), only a little back
    c += over(-side * a[2], -.7, 1.5) ** 2;             // it lifts out to the side, and crosses only so far over the front
    c += over(a[3], -1.6, 1.6) ** 2;                    // the upper arm twists only so far
    c += over(a[5], -1.1, 1.1) ** 2;                    // the wrist bends up or down, never folded right back
    // nothing behind the back: the elbow and the hand stay in front of (or level with) the shoulder, front to back
    const inv = _bodyInv.copy(this.torso.matrixWorld).invert(), sp = _bodyA.setFromMatrixPosition(A.sh.matrixWorld).applyMatrix4(inv);
    const ep = _bodyB.setFromMatrixPosition(A.el.matrixWorld).applyMatrix4(inv), wp = _bodyC.setFromMatrixPosition(A.wr.matrixWorld).applyMatrix4(inv);
    c += Math.max(0, (ep.y - sp.y) - .05) ** 2 * 8 + Math.max(0, (wp.y - sp.y) - .02) ** 2 * 8;   // (forward is -y, so behind is +y)
    return c * .05;
  }
  reachIK() {
    this.reachSolve('reach', false); this.reachSolve('reach2', !!(this.reach && this.reach.on));
    // the bend shared down the body: when he leans in from the waist, his neck tips back by part of it, so his head stays
    // up and back over his feet (his face never goes into the box he's reaching into) and still looks at what he's doing
    const K = Math.max(this.reachK || 0, this.reach2K || 0), lean = Math.max(0, this.torso.rotation.x - (this.cur.torsoX || 0));
    this.neck.rotation.x = K > .01 ? -lean * .5 * K : 0;
  }
  reachSolve(key, lockTorso) {
    const R = this[key], now = performance.now(), dt = Math.min(.1, (now - (this[key + 'T'] || now)) / 1000); this[key + 'T'] = now;
    this[key + 'K'] = (this[key + 'K'] || 0) + (((R && R.on) ? 1 : 0) - (this[key + 'K'] || 0)) * (1 - Math.exp(-dt * 7));
    if (!R || this[key + 'K'] < .01) { this[key + 'Ang'] = null; this[key + 'Disp'] = null; if (R && !R.on) this[key] = null; return; }
    const A = this.arm[R.side], s = this.s, k = this[key + 'K'];
    const tip = new THREE.Vector3(0, 0, -s.palm[2] - s.finger * .75);
    const fw = new THREE.Vector3(Math.sin(this.heading), -Math.cos(this.heading), 0);
    // in world space: forward, and "down"
    const fwW = fw.clone().transformDirection(this.root.parent.matrixWorld), dnW = new THREE.Vector3(0, 0, -1).transformDirection(this.root.parent.matrixWorld);
    const want = R.want ? R.want.clone().normalize() : dnW.clone().multiplyScalar(.85).addScaledVector(fwW, .5).normalize();
    const base = [this.torso.rotation.x, A.sh.rotation.x, A.sh.rotation.y, A.sh.rotation.z, A.el.rotation.x, A.wr.rotation.x];
    const ang = this[key + 'Ang'] ? this[key + 'Ang'].slice() : base.slice();
    // lean in from the waist: more for a piece further away
    { const sp = new THREE.Vector3().setFromMatrixPosition(A.sh.matrixWorld); const hd = Math.hypot(R.target.x - sp.x, R.target.z - sp.z); ang[0] = lockTorso ? this.torso.rotation.x : R.lean != null ? R.lean : clamp(.2 + (hd - .2) * 1.6, .22, .6); }
    const apply = a => { this.torso.rotation.x = a[0]; A.sh.rotation.set(a[1], a[2], a[3]); A.el.rotation.x = a[4]; A.wr.rotation.x = a[5]; this.torso.updateWorldMatrix(true, false); A.sh.updateWorldMatrix(false, false); A.el.updateWorldMatrix(false, false); A.wr.updateWorldMatrix(false, false); };
    const p = new THREE.Vector3(), o = new THREE.Vector3(), d = new THREE.Vector3();
    const err = a => {
      if ((!lockTorso && (a[0] < 0 || a[0] > Math.max(.75, R.lean || 0))) || a[4] > .05 || a[4] < -2.4) return 1e9;   // (a deep bow only when asked for: into the trunk)
      apply(a); p.copy(tip).applyMatrix4(A.wr.matrixWorld); o.setFromMatrixPosition(A.wr.matrixWorld);
      d.copy(p).sub(o).normalize();
      return p.distanceToSquared(R.target) + (R.wantW || .0006) * (1 - d.dot(want)) + .00008 * a[0] * a[0] + 40 * this.bodyHit(A) + (R.elbowW ?? 0) * this.elbowIn(A, R.side, R.elbowOut || 0, R.elbowMax) + this.jointLimits(A, a, R.side) + (R.lean != null ? Math.max(0, a[0] - R.lean - .15) ** 2 * .05 : 0);   // (and he bends about as far as he was asked to, not much further)
    };
    const descend = (a, big) => { let e0 = err(a); for (let step = big ? .25 : .05; step > .003; step *= .5) for (let it = 0; it < 2; it++) for (let i = 1; i < 6; i++) for (const sg of [1, -1]) { a[i] += sg * step; const e = err(a); if (e < e0) e0 = e; else a[i] -= sg * step; } return e0; };
    let best = ang, e0 = descend(ang, !this[key + 'Ang']);
    // stuck far from the spot? try again from a few different arm poses and keep the best
    if (e0 > .0009) for (const seed of [[-1.2, 0, 0, -1.2, 0], [-.6, .3 * R.side, .4 * R.side, -1.8, .3], [-1.6, -.2 * R.side, -.3 * R.side, -.6, -.2], [-.3, 0, .2 * R.side, -2.1, .4]]) {
      const a = [ang[0], ...seed], e = descend(a, true); if (e < e0) { e0 = e; best = a; }
    }
    ang.splice(0, 6, ...best);
    this[key + 'Ang'] = ang; this[key + 'Err'] = Math.sqrt(Math.max(0, e0));
    if (this[key + 'Err'] > .05) this[key + 'Ang'] = null;          // stuck in an awkward fold: start afresh next frame (big steps from the plain pose)
    // SMOOTH: the arm follows the answer at a natural pace (about a tenth of a second behind, and never faster than a quick
    // human reach), so when the solver flips between two ways of reaching the same spot the arm glides, it doesn't snap
    const dk = key + 'Disp'; if (!this[dk]) this[dk] = base.slice();
    { const D = this[dk], mix = 1 - Math.exp(-dt * 16), cap = 7 * Math.max(dt, .016);
      for (let i = 0; i < 6; i++) { const step = clamp((ang[i] - D[i]) * mix, -cap, cap); D[i] += step; } }
    apply(base.map((b, i) => b + (this[dk][i] - b) * k)); this.torso.updateWorldMatrix(false, true);
    // fingers: open as the hand arrives, then pinch round the piece
    const cu = .15 + (R.grip || 0) * .45, ix = R.side === 1 ? 0 : 3;
    // pointing: the index finger straight out, the others and the thumb curled in
    A.fingers.forEach(([f1, f2], i) => { const c = R.point ? (i === ix ? .02 : 1.25) : cu; f1.rotation.x = -c * 1.1; f2.rotation.x = -c * 1.2; }); A.thumb.rotation.x = -(R.point ? 1 : cu) * 1.4;
    // a palm that should face a certain way (flat on a page, say): the hand rolls on the wrist to face it
    if (R.palm) { const pn = _hv1, tw0 = A.hand.rotation.z; let best = tw0, bd = -2;
      for (let i = 0; i < 24; i++) { const tw = -Math.PI + i * Math.PI / 12; A.hand.rotation.z = tw; A.hand.updateWorldMatrix(false, false); pn.set(0, -1, 0).transformDirection(A.hand.matrixWorld); const d = pn.dot(R.palm); if (d > bd) { bd = d; best = tw; } }
      for (const st of [.13, .06, .03]) for (const sg of [1, -1]) { A.hand.rotation.z = best + sg * st; A.hand.updateWorldMatrix(false, false); pn.set(0, -1, 0).transformDirection(A.hand.matrixWorld); const d = pn.dot(R.palm); if (d > bd) { bd = d; best += sg * st; } }
      A.hand.rotation.z = tw0 + (best - tw0) * k; A.twist = A.hand.rotation.z; A.hand.updateWorldMatrix(false, true); }
  }
  // the strumming arm: the hand brushes the strings where the neck meets the body, with the elbow out in front and to the side,
  // resting on the top of the ukulele like a real player (never tucked back behind the body)
  strumIK() {
    const OW = .01;   // how much the hand's angle matters, next to where it is
    const it = this.ukePlay && ITEMS[this.ukePlay], A = this.arm[-1], s = this.s;
    this.strumW = (this.strumW || 0) + ((it ? 1 : 0) - (this.strumW || 0)) * .15;
    if (!it || this.strumW < .02) { this.stAng = null; return; }
    const u = it.obj; u.updateWorldMatrix(true, false); const UW = u.matrixWorld;
    const sk = this.strumK || 0, sy = .028 - (1 - sk) * .056 * (sk > 0 ? 1 : .5);               // sweeps across the strings on each strum
    const spot = new THREE.Vector3(.15, sy, .05).applyMatrix4(UW), N = new THREE.Vector3(0, 0, 1).transformDirection(UW);
    const knT = spot.clone().addScaledVector(N, .02);   // (the wrist: placed below, once the fingers' direction is known)
    const fw = new THREE.Vector3(Math.sin(this.heading), -Math.cos(this.heading), 0).transformDirection(this.root.parent.matrixWorld);
    const sp = new THREE.Vector3().setFromMatrixPosition(A.sh.matrixWorld), tc = new THREE.Vector3().setFromMatrixPosition(this.torso.matrixWorld);
    const out = sp.clone().sub(tc); out.y = 0; out.addScaledVector(fw, -out.dot(fw)).normalize();
    // like a real player: the palm faces the strings, the hand hangs loosely with the fingers pointing down across them
    // (the hand can roll on the wrist, a[5], so the back of the hand faces out, never the knuckles of a fist)
    const dnS = new THREE.Vector3(0, 1, 0).transformDirection(UW); if (dnS.y > 0) dnS.negate();       // across the strings, downward
    const fdT = dnS.clone().multiplyScalar(.85).addScaledVector(N, -.35).normalize();                 // fingers: down, tipped in toward the top
    const wrT = knT.clone().addScaledVector(fdT, -s.palm[2] * 1.05).addScaledVector(N, .015);       // the wrist just above the knuckles, out a touch from the top
    const base = [A.sh.rotation.x, A.sh.rotation.y, A.sh.rotation.z, A.el.rotation.x, A.wr.rotation.x, A.hand.rotation.z];
    const apply = a => { A.sh.rotation.set(a[0], a[1], a[2]); A.el.rotation.x = a[3]; A.wr.rotation.x = a[4]; A.hand.rotation.z = a[5]; A.hand.updateWorldMatrix(true, false); };
    const kn = new THREE.Vector3(), wp = new THREE.Vector3(), ep = new THREE.Vector3(), d = new THREE.Vector3(), pn = new THREE.Vector3(), fd = new THREE.Vector3();
    const err = a => {
      if (a[3] > .05 || a[3] < -2.5 || Math.abs(a[5]) > 2.2) return 1e9;
      apply(a); wp.setFromMatrixPosition(A.wr.matrixWorld); kn.set(0, 0, -s.palm[2]).applyMatrix4(A.hand.matrixWorld); ep.setFromMatrixPosition(A.el.matrixWorld);
      pn.set(0, -1, 0).transformDirection(A.hand.matrixWorld); fd.set(0, 0, -1).transformDirection(A.hand.matrixWorld);
      d.copy(ep).sub(sp); const fwd = d.dot(fw), side = d.dot(out), up = ep.y - sp.y;
      return wp.distanceToSquared(wrT) + kn.distanceToSquared(knT) * 1.5 + OW * ((1 + pn.dot(N)) + 1.5 * (1 - fd.dot(fdT)))
        + 3 * Math.max(0, .06 - fwd) ** 2 + 2 * Math.max(0, .03 - side) ** 2 + 2 * Math.max(0, up + .03) ** 2 + 40 * this.bodyHit(A);   // elbow: in front, out to the side, below the shoulder; never inside the body
    };
    const descend = (a, big) => { let e0 = err(a); for (let step = big ? .2 : .05; step > .004; step *= .5) for (let it2 = 0; it2 < 2; it2++) for (let i = 0; i < 6; i++) for (const sg of [1, -1]) { a[i] += sg * step; const e = err(a); if (e < e0) e0 = e; else a[i] -= sg * step; } return e0; };
    let ang = this.stAng ? this.stAng.slice() : [-.6, 0, .3, -1.4, 0, 0], e0 = descend(ang, !this.stAng);
    this.stTry = (this.stTry || 0) + 1;
    if (!this.stAng || (e0 > .0015 && this.stTry % 40 === 0)) for (const sd of [[-.5, .3, .5, -1.5, .1], [-.8, -.3, .3, -1.2, -.1], [-.3, .5, .8, -1.8, .2], [-.9, .2, -.2, -1.0, 0], [-.4, -.5, .6, -1.6, .3], [-1.1, 0, 0, -.8, 0], [-.7, 0, 0, -1.6, .2]]) for (const mir of [1, -1]) for (const tw of [0, 1.4, -1.4]) { const seed = [sd[0], sd[1] * mir, sd[2] * mir, sd[3], sd[4], tw];
      const a = seed.slice(), e = descend(a, true); if (e < e0) { e0 = e; ang = a; }
    }
    this.stAng = ang; this.strumErr = Math.sqrt(e0); err(ang); this.strumOri = [+pn.dot(N).toFixed(2), +fd.dot(fdT).toFixed(2), +wp.distanceTo(wrT).toFixed(3), +kn.distanceTo(knT).toFixed(3)];
    const k = this.strumW; apply(base.map((b, i) => b + (ang[i] - b) * k)); A.twist = A.hand.rotation.z;
    const cu = .35; A.fingers.forEach(([f1, f2], i) => { const c = i === 0 ? .2 : cu + i * .08; f1.rotation.x = -c * 1.1; f2.rotation.x = -c * 1.2; }); A.thumb.rotation.x = -.25;   // a loose, open hand: the index finger brushes the strings
  }
  fretIK() {
    const OW = .01;   // how much the hand's angle matters, next to where it is
    const it = this.ukePlay && ITEMS[this.ukePlay], shape = this.fretShape, A = this.arm[1], s = this.s;
    for (const [f1] of A.fingers) { f1.rotation.y = 0; f1.rotation.z = 0; }
    if (!it) this.fretShape = null;
    this.fretK = (this.fretK || 0) + (((it && shape) ? 1 : 0) - (this.fretK || 0)) * .15;
    if (!it || this.fretK < .02) { this.ikAng = null; return; }
    const u = it.obj; u.updateWorldMatrix(true, false); const UW = u.matrixWorld;
    const W = (x, y, z, out) => out.set(x, y, z).applyMatrix4(UW);
    // which edge of the neck is on top right now: that is where the G string goes
    const gS = W(.3, -.0105, .035, _fk.a).y > W(.3, .0105, .035, _fk.b).y ? -1 : 1;
    const strY = st => gS * (.0105 - st * .007) * .93;
    // what to press: [finger, string, fret]
    let list = [];
    const chord = typeof shape === 'string' ? shape : shape && shape.chord;
    if (chord) list = FINGERING[chord] || [];
    else if (shape && shape.s != null && shape.fr > 0) list = [[Math.min(3, Math.max(0, shape.fr - 1)), shape.s, shape.fr]];
    const buzz = shape && shape.buzz, seg = s.finger / 2, la = seg, lb = seg * .85 + s.fingerR * .9;
    const tgts = list.map(([f, st, fr]) => {
      const x = FRET_X(fr) + (FRET_X(fr - 1) - FRET_X(fr)) * (buzz ? .62 : .28), y = st === 2.5 ? (strY(2) + strY(3)) / 2 : strY(st) + (buzz ? gS * .003 : 0);
      return { f, p: W(x, y, .036 + s.fingerR * .8, new THREE.Vector3()) };
    });
    // where the hand should be: hovering over the pressed spots (or over the second fret, for open strings)
    const c = _fk.c.set(0, 0, 0);
    if (tgts.length) { for (const t of tgts) c.add(t.p); c.multiplyScalar(1 / tgts.length); }
    else W(FRET_X(2), 0, .04, c);
    const N = W(0, 0, 1, _fk.d).sub(W(0, 0, 0, _fk.x)).normalize();           // out of the fretboard
    const Gd = W(0, gS, 0, _fk.y).sub(W(0, 0, 0, _fk.z)).normalize();         // toward the top edge
    // like a real player: the hand sits under the neck, and the fingers curl up over the edge onto the strings,
    // so they can be seen from the front
    const knT = c.clone().addScaledVector(Gd, -(.012 + (la + lb) * .22)).addScaledVector(N, (la + lb) * .3);
    const wrT = knT.clone().addScaledVector(Gd, -s.palm[2] * .85).addScaledVector(N, -.005);
    // solve the arm: shoulder x/y/z, elbow, wrist
    // the palm faces the neck (and the player), the fingers point up past its lower edge and curl over onto the fretboard;
    // the thumb is behind the neck. The hand rolls on the wrist (a[5]) to get there.
    const fdT = Gd.clone().multiplyScalar(.8).addScaledVector(N, .6).normalize();
    const base = [A.sh.rotation.x, A.sh.rotation.y, A.sh.rotation.z, A.el.rotation.x, A.wr.rotation.x, A.hand.rotation.z];
    let ang = this.ikAng ? this.ikAng.slice() : base.slice();
    const apply = a => { A.sh.rotation.set(a[0], a[1], a[2]); A.el.rotation.x = a[3]; A.wr.rotation.x = a[4]; A.hand.rotation.z = a[5]; A.hand.updateWorldMatrix(true, false); };
    const kn = new THREE.Vector3(), wp = new THREE.Vector3(), pn = new THREE.Vector3(), fd = new THREE.Vector3();
    const err = a => { if (Math.abs(a[5]) > 2.2) return 1e9; apply(a); wp.setFromMatrixPosition(A.wr.matrixWorld); kn.set(0, 0, -s.palm[2]).applyMatrix4(A.hand.matrixWorld);
      pn.set(0, -1, 0).transformDirection(A.hand.matrixWorld); fd.set(0, 0, -1).transformDirection(A.hand.matrixWorld);
      return wp.distanceToSquared(wrT) + kn.distanceToSquared(knT) * 1.5 + OW * ((1 + pn.dot(N)) + .7 * (1 - fd.dot(fdT))) + 40 * this.bodyHit(A); };
    const descend = (a, big) => { let e = err(a); for (let step = big ? .2 : .12; step > .008; step *= .5) for (let it2 = 0; it2 < (big ? 2 : 1); it2++) for (let i = 0; i < 6; i++) for (const sg of [1, -1]) { a[i] += sg * step; const e2 = err(a); if (e2 < e) e = e2; else a[i] -= sg * step; } return e; };
    let e0 = descend(ang, false);
    // a fresh look for a better pose: at the start, and now and then while the fit is still poor (it can get stuck in a worse one)
    this.fretTry = (this.fretTry || 0) + 1;
    if (!this.ikAng || (e0 > .0012 && this.fretTry % 40 === 0)) for (const sd of [[0, 0, 0, 0, 0, 1.4], [0, 0, 0, 0, 0, -1.4], [-.9, .3, .2, -1.3, .2, 1.4], [-.9, -.3, -.2, -1.3, .2, -1.4], [-1.2, 0, .4, -1.6, .3, 2.0], [-1.2, 0, -.4, -1.6, .3, -2.0], [-.6, .2, 0, -1.9, 0, 1.0], [-.6, -.2, 0, -1.9, 0, -1.0]]) {
      const a = sd[0] === 0 && sd[3] === 0 ? ang.slice() : sd.slice(); if (sd[0] === 0 && sd[3] === 0) a[5] = sd[5]; const e = descend(a, true); if (e < e0) { e0 = e; ang = a; } }
    this.ikAng = ang; err(ang); this.fretOri = [+pn.dot(N).toFixed(2), +fd.dot(fdT).toFixed(2), +wp.distanceTo(wrT).toFixed(3), +kn.distanceTo(knT).toFixed(3)];
    const k = this.fretK; apply(base.map((b, i) => b + (ang[i] - b) * k)); A.twist = A.hand.rotation.z;
    // fingers: pressing ones aim and bend onto their spot; the rest curl gently out of the way
    const inv = _fk.m.copy(A.hand.matrixWorld).invert(), front = new THREE.Vector3(0, -1, 0);
    // give each target the nearest finger, so fingers don't cross
    const free = [0, 1, 2, 3], plan = [];
    for (const t of tgts.slice().sort((p, q) => p.f - q.f)) {
      const tl = t.p.clone().applyMatrix4(inv); let best = -1, bd = 1e9;
      for (const f of free) { const d = A.fingers[f][0].position.distanceTo(tl); if (d < bd) { bd = d; best = f; } }
      free.splice(free.indexOf(best), 1); plan.push([best, tl]);
    }
    for (const [f, tl] of plan) {
      const [f1, f2] = A.fingers[f], b = f1.position, dv = tl.clone().sub(b); let d = dv.length();
      d = clamp(d, Math.abs(la - lb) + .001, la + lb - .0005);
      const uD = dv.normalize(), w = front.clone().addScaledVector(uD, -front.dot(uD)); if (w.lengthSq() < 1e-6) w.set(1, 0, 0); w.normalize();
      const beta = Math.acos(clamp((la * la + d * d - lb * lb) / (2 * la * d), -1, 1)), gam = Math.acos(clamp((la * la + lb * lb - d * d) / (2 * la * lb), -1, 1));
      const fdir = uD.clone().multiplyScalar(Math.cos(beta)).addScaledVector(w, -Math.sin(beta));
      const yA = uD.clone().multiplyScalar(-Math.sin(beta)).addScaledVector(w, -Math.cos(beta));   // f1's local +y points away from the bend
      const zA = fdir.clone().negate(), xA = new THREE.Vector3().crossVectors(yA, zA).normalize(); yA.crossVectors(zA, xA);
      const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA, yA, zA));
      const q0 = new THREE.Quaternion().setFromEuler(f1.rotation); f1.quaternion.copy(q0.slerp(q, k));
      f2.rotation.x = -(Math.PI - gam) * k + f2.rotation.x * (1 - k);
    }
    // how close the fingertips got (for testing)
    this.fretErr = 0; A.hand.updateWorldMatrix(true, true);
    for (const [f, tl] of plan) { const tip = new THREE.Vector3(0, 0, -lb).applyMatrix4(A.fingers[f][1].matrixWorld), tw = tl.clone().applyMatrix4(A.hand.matrixWorld); this.fretErr = Math.max(this.fretErr, tip.distanceTo(tw)); }
    for (const f of free) { const [f1, f2] = A.fingers[f]; f1.rotation.x = -.5; f2.rotation.x = -.6; }
  }
  // carrying
  // one thing per hand, like a person: use the free hand; if both are full, the thing in the chosen hand goes back first
  take(item, side = 1) {
    { const it0 = ITEMS[item]; if (it0 && it0.obj.userData.deep) it0.obj.visible = true; }
    const it = ITEMS[item]; if (!it || it.gone) return false;
    if (this.holding[1] === item || this.holding[-1] === item) return true;
    if (this.holding[side]) side = this.holding[-side] ? side : -side;
    if (this.holding[side]) this.putBack(this.holding[side]);
    if (it.holder && it.holder !== this) it.holder.dropRef(item);
    root.add(it.obj); it.obj.scale.set(1, 1, 1);
    it.holder = this; this.holding[side] = item; this.syncHeld(); return true;
  }
  // move a held thing into the right hand (for eating, brushing, waving it about)
  toRight(item) { if (this.holding[-1] === item) { this.holding[-1] = this.holding[1]; this.holding[1] = item; } }
  // held things stay upright in the hand, gripped around their middle, in front of the palm
  syncHeld() {
    if (this.ukePlay && ITEMS[this.ukePlay]) {
      const it = ITEMS[this.ukePlay], s = this.s; this.torso.updateWorldMatrix(true, false);
      const m = new THREE.Matrix4().multiplyMatrices(_hq2m.copy(root.matrixWorld).invert(), this.torso.matrixWorld);
      const P = (window.__UKEP && window.__UKEP[this.name]) || UKE_HOLD[this.name] || [-.08, .04, .4, -.12, -.42, 0];
      const local = new THREE.Matrix4().compose(V(P[0], -(s.torsoR * s.torsoScale[1] + P[1]), s.torso * P[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 + P[3], P[4], P[5], 'ZYX')), V(1, 1, 1));
      m.multiply(local); m.decompose(it.obj.position, it.obj.quaternion, _hv3); it.obj.scale.set(1, 1, 1);
    }
    for (const side of [-1, 1]) {
      const key = this.holding[side]; if (!key || key === this.ukePlay) continue; const it = ITEMS[key]; if (!it || it.gone) continue;
      const g = this.arm[side].grip, gw = g.getWorldPosition(_hv1), loc = root.worldToLocal(gw);
      const n = _hv2.set(0, -1, 0).applyQuaternion(g.getWorldQuaternion(_hq)).applyQuaternion(_hq2.copy(root.quaternion).invert());
      n.z *= .25; if (n.lengthSq() < 1e-6) n.set(0, -1, 0); n.normalize();
      const b = it.box, cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2, h = b.max.z - b.min.z;
      const r = Math.min(.06, Math.max(b.max.x - b.min.x, b.max.y - b.min.y) / 2), zg = b.min.z + h * (GRIP_AT[key] ?? .45);
      it.obj.quaternion.setFromAxisAngle(_hz, this.heading + (GRIP_YAW[key] || 0));
      if (it.tilt) it.obj.quaternion.multiply(_hqT.setFromAxisAngle(_hxT, it.tilt));      // tipped forward, for pouring
      const off = _hv3.set(cx, cy, zg).applyQuaternion(it.obj.quaternion);
      const F = HELD_FIST[key];
      it.obj.position.copy(loc).addScaledVector(n, F ? F.off : r * .55 + .01).sub(off);
      if (F) {   // held in a proper fist: every finger curled right round the handle, the thumb wrapped over them
        const A = this.arm[side]; for (const [f1, f2] of A.fingers) { f1.rotation.x = -F.curl * 1.1; f2.rotation.x = -F.curl * 1.25; } A.thumb.rotation.x = -F.curl * .9; }
      if (it.wiggle) {   // a wound-up toy buzzing in the hand
        const t = (performance.now() - it.wiggle.t0) / 1000, sec = it.wiggle.secs;
        if (t > sec) it.wiggle = null;
        else { const k = Math.min(1, t / .2, (sec - t) / .4) * .09; it.obj.quaternion.multiply(_hq.setFromEuler(new THREE.Euler(Math.sin(t * 47) * k, Math.sin(t * 31 + 1) * k, Math.sin(t * 23 + 2) * k * 1.5))); }
      }
    }
  }
  dropRef(item) { for (const s of [-1, 1]) if (this.holding[s] === item) this.holding[s] = null; }
  held() { return this.holding[1] || this.holding[-1]; }
  putBack(item) {
    const it = ITEMS[item]; if (!it) return;
    this.dropRef(item); it.holder = null;
    it.home.parent.add(it.obj); it.obj.position.copy(it.home.pos); it.obj.quaternion.copy(it.home.quat); it.obj.scale.set(1, 1, 1);
    if (it.obj.userData.deep) it.obj.visible = false;      // (back down into the trunk's magic depths)
  }
  giveTo(other, item) {
    const it = ITEMS[item]; if (!it) return;
    this.dropRef(item); it.holder = null; other.take(item, 1);
  }
}
// emotions: brow height, brow tilt (+ = worried/sad, - = cross), eyelids, head tilt, slight jaw
const EMO = {
  neutral: {}, happy: { brow: .5, headX: -.04 }, excited: { brow: 1, jaw: .1, headX: -.08 }, silly: { brow: .8, tilt: .3, jaw: .08 },
  proud: { brow: .3, lid: .25, headX: -.12 }, prim: { brow: .2, lid: .35, headX: -.1 }, cross: { brow: -.6, tilt: -.7, headX: .06 },
  sad: { brow: -.2, tilt: .8, lid: .3, headX: .15 }, sorry: { brow: -.1, tilt: .7, lid: .2, headX: .18 }, worried: { brow: .4, tilt: .8 },
  surprised: { brow: 1.2, jaw: .25 }, sleepy: { lid: .5, headX: .12 }, thinking: { brow: .3, tilt: -.2, headX: -.1, headY: .1 }
};
const GEST_DUR = { yawn: 2.4, snap: 1.8, rinse: 1.8, spit: 1.2, wave: 2, shrug: 1.4, point: 1.6, facepalm: 2, clap: 1.6, arms_crossed: 3, hand_on_hip: 3, nod: 1, head_shake: 1.2, thinking: 2.6, jump: .6, hug: 2.4, double_take: 1.2, turn_to_camera: 1.8, air_guitar: 3, conduct: 3, eat: 2.2, read: 4, cheer: 1.8, hat: 1.4, slow_burn: 2.4, adjust_glasses: 1.5, fidget: 2, wind: 2.2, reach: 1.2, brush: 3, splash: 2 };
const GEST_USES = { yawn: [1], snap: [1], rinse: [1], spit: [], hat: [-1, 1], adjust_glasses: [1], wave: [1], point: [1], facepalm: [1], clap: [-1, 1], arms_crossed: [-1, 1], hand_on_hip: [-1, 1], thinking: [1], hug: [-1, 1], air_guitar: [-1, 1], conduct: [1], eat: [1], read: [-1, 1], cheer: [-1, 1], wind: [-1, 1], reach: [1], brush: [1], splash: [-1, 1] };
const GEST = {
  wave(b, k, t) { b.shX1 = -.3; b.shY1 = -1.6 * env(k); b.elX1 = -1.2 + Math.sin(t * 12) * .35; b.curl1 = 0; },
  shrug(b, k) { const e = env(k); for (const s of [-1, 1]) { b['shY' + s] = -s * .5 * e; b['elX' + s] = -1.3 * e; b['curl' + s] = 0; } b.headZ += .2 * e; b.headX -= .05 * e; },
  point(b, k) { const e = env(k); b.shX1 = -1.4 * e; b.elX1 = -.1; b.curl1 = .8 * e; },
  facepalm(b, k) { const e = env(k); b.shX1 = -1.6 * e; b.shY1 = .5 * e; b.elX1 = -2.2 * e; b.curl1 = 0; b.headX += .3 * e; },
  clap(b, k, t) { const e = env(k), c = (Math.sin(t * 18) + 1) / 2; for (const s of [-1, 1]) { b['shX' + s] = -1.0 * e; b['shY' + s] = s * (.35 * c) * e; b['elX' + s] = -1.1 * e; b['curl' + s] = 0; } },
  arms_crossed(b, k) { const e = env(k); for (const s of [-1, 1]) { b['shX' + s] = -.6 * e; b['shY' + s] = s * .6 * e; b['elX' + s] = -1.9 * e; } b.headX -= .06 * e; },
  hand_on_hip(b, k) { const e = env(k); for (const s of [-1, 1]) { b['shY' + s] = -s * .55 * e; b['elX' + s] = -.4; b['shZ' + s] = s * .8 * e; } },
  nod(b, k, t) { b.headX += Math.sin(t * 12) * .18 * env(k); },
  // a big yawn: the head tips back, the mouth opens wide, a hand comes up in front of it
  yawn(b, k) { const e = env(k), m = Math.sin(Math.min(1, k) * Math.PI); b.headX -= .22 * m; b.jaw = .55 * m; b.shX1 = -1.2 * e; b.shY1 = .35 * e; b.elX1 = -1.95 * e; b.curl1 = .2; },
  // trying to snap his fingers: the hand up by the shoulder, a little flick or two
  snap(b, k, t) { const e = env(k); b.shX1 = -1.1 * e; b.shY1 = -.2 * e; b.elX1 = -1.7 * e; b.curl1 = .4 + Math.max(0, Math.sin(t * 9)) * .5; },
  // rinse: a cupped hand of water up to the mouth, a swish; spit: a quick lean down over the sink
  rinse(b, k, t) { const e = env(k); b.shX1 = -1.1 * e; b.shY1 = .25 * e; b.elX1 = -1.9 * e; b.curl1 = .5 * e; b.headX += .12 * e + Math.sin(t * 14) * .04 * e; },
  spit(b, k) { const e = Math.sin(Math.min(1, k) * Math.PI); b.headX += .5 * e; },
  head_shake(b, k, t) { b.headZ += Math.sin(t * 14) * .3 * env(k); },
  thinking(b, k) { const e = env(k); b.shX1 = -1.0 * e; b.shY1 = .3 * e; b.elX1 = -2.3 * e; b.curl1 = .6; b.headX -= .15 * e; b.headZ += .2 * e; },
  jump(b, k) { const e = env(k); for (const s of [-1, 1]) { b['shY' + s] = -s * 1.4 * e; b['curl' + s] = 0; } },
  hug(b, k) { const e = env(k); for (const s of [-1, 1]) { b['shX' + s] = -1.3 * e; b['shY' + s] = s * .45 * e; b['elX' + s] = -.6 * e; } },
  double_take(b, k) { b.headZ += (k < .3 ? .6 : k < .55 ? -.1 : .6) * env(k); b.brow = 1.2; },
  turn_to_camera(b, k) { b.headZ += .0; b.lid = .4 * env(k); },
  air_guitar(b, k, t) { const e = env(k); b.shX1 = -.5 * e; b.shY1 = .2; b.elX1 = -1.3 + Math.sin(t * 16) * .3 * e; b['shX-1'] = -1.2 * e; b['shY-1'] = .5 * e; b['elX-1'] = -.5; b.headX += Math.sin(t * 8) * .12 * e; b.torsoX += Math.sin(t * 8) * .05 * e; },
  conduct(b, k, t) { const e = env(k); b.shX1 = -1.2 * e + Math.sin(t * 5) * .3 * e; b.shY1 = -Math.cos(t * 5) * .4 * e; b.elX1 = -.8; b.curl1 = .5; b.headX -= .1 * e; },
  eat(b, k, t) { const e = env(k); b.shX1 = -1.3 * e; b.shY1 = .4 * e; b.elX1 = -1.9 * e; b.jaw = (Math.sin(t * 9) + 1) * .15 * e; },
  read(b, k) { const e = env(k); for (const s of [-1, 1]) { b['shX' + s] = -.9 * e; b['shY' + s] = s * .25 * e; b['elX' + s] = -1.2 * e; } b.headX += .25 * e; },
  cheer(b, k, t) { const e = env(k); for (const s of [-1, 1]) { b['shY' + s] = -s * 2.4 * e; b['elX' + s] = -.2; b['curl' + s] = .8; } b.headX -= .15 * e; },
  wind(b, k, t) { const e = env(k); b['shX-1'] = -1.0 * e; b['elX-1'] = -1.2 * e; b.shX1 = -1.0 * e; b.shY1 = .4 * e; b.elX1 = -1.2 * e; b.wrX1 = Math.sin(t * 14) * .5; },
  reach(b, k) { const e = Math.sin(Math.min(1, k) * Math.PI); b.shX1 = -1.3 * e; b.elX1 = -.3; b.curl1 = .1; b.torsoX += .15 * e; },
  brush(b, k, t) { const e = env(k); b.shX1 = -1.3 * e; b.shY1 = .4 * e; b.elX1 = -1.8 * e + Math.sin(t * 20) * .12; b.jaw = .25 * e; },
  // comedy takes (after the old silent-film and vaudeville craft)
  slow_burn(b, k) { const e = Math.min(1, k * 1.6) * (k > .9 ? (1 - k) * 10 : 1); b.brow = -.5 * e; b.browTilt = -.5 * e; b.lid = .38 * e; b.headX -= .04 * e; },
  adjust_glasses(b, k) { const e = env(k); b.shX1 = -1.65 * e; b.shY1 = .55 * e; b.elX1 = -2.6 * e; b.curl1 = .55; b.headX -= .05 * e; },
  fidget(b, k, t) { const e = env(k); b.hipsZ += Math.abs(Math.sin(t * 9)) * .025 * e; b.torsoY += Math.sin(t * 4.5) * .06 * e; b.headZ += Math.sin(t * 4.5 + 1) * .1 * e; for (const s of [-1, 1]) b['shY' + s] = -s * (.15 + Math.sin(t * 9 + s) * .1) * e; },
  hat(b, k) { const e = Math.sin(Math.min(1, k) * Math.PI); for (const s of [-1, 1]) { b['shX' + s] = -1.5 * e; b['shY' + s] = -s * -.55 * e; b['elX' + s] = -2.3 * e; b['curl' + s] = .5; } b.headX += .08 * e; },
  splash(b, k, t) { const e = env(k); for (const s of [-1, 1]) { b['shX' + s] = -1.0 * e + Math.sin(t * 15 + s) * .4 * e; b['elX' + s] = -.5; } }
};
function env(k) { return k < .15 ? k / .15 : k > .85 ? (1 - k) / .15 : 1; }

// ============================================================================
// NAVIGATION — a small graph of spots around the flat
// ============================================================================
const NODES = {
  hub: [2.6, 3.3], window: [.92, 3.5], windowStool: [.34, 3.5], records: [.85, .55], doorIn: [.6, 1.5], sofa1: [2.05, 1.6], sofa2: [2.05, 2.4],
  sofaPath: [2.1, 3.1], tvFront: [3.5, 2.0], tvSide: [3.5, 2.6], shelf: [3.82, 1.45], portrait: [3.75, 2.0], stoolsBack: [1.5, 3.4],
  pass: [3.65, 3.9], kIn: [3.6, 4.95], fridge: [3.95, 5.15], stove: [2.95, 5.3], sink: [1.75, 5.3], toaster: [1.05, 5.3], kMid: [2.3, 5.3], penK: [1.6, 5.1],
  lBedDoor: [4.15, 3.12], bBedDoor: [4.9, 3.12], bMid: [5.8, 1.9], bFoot1: [6.1, 1.05], bFoot2: [6.1, 2.75], night: [7.85, 1.9], between: [6.2, 1.9], bNorth: [6.2, 3.55], dresser: [5.4, 1.0],
  bBathDoor: [6.0, 3.4], aDoor: [6.0, 4.2], aMid: [5.9, 4.85], tub: [6.0, 5.3], aSink: [5.15, 5.0], closetIn: [7.75, 3.4], closet: [7.75, 4.6]
};
const EDGES = [
  ['hub', 'window'], ['window', 'windowStool'], ['window', 'doorIn'], ['doorIn', 'records'], ['hub', 'sofaPath'], ['sofaPath', 'sofa2'], ['sofa2', 'sofa1'],
  ['hub', 'tvSide'], ['tvSide', 'tvFront'], ['tvFront', 'portrait'], ['tvFront', 'shelf'], ['hub', 'stoolsBack'], ['stoolsBack', 'window'],
  ['hub', 'pass'], ['pass', 'kIn'], ['kIn', 'fridge'], ['kIn', 'stove'], ['stove', 'kMid'], ['kMid', 'sink'], ['sink', 'toaster'], ['kMid', 'penK'], ['penK', 'toaster'],
  ['hub', 'lBedDoor'], ['pass', 'lBedDoor'], ['tvSide', 'lBedDoor'], ['lBedDoor', 'bBedDoor'], ['bBedDoor', 'bMid'], ['bMid', 'bFoot1'], ['bMid', 'bFoot2'], ['bMid', 'dresser'],
  ['bFoot1', 'between'], ['bFoot2', 'between'], ['bMid', 'between'], ['between', 'night'], ['bMid', 'bBathDoor'], ['bBedDoor', 'bBathDoor'], ['bBedDoor', 'bNorth'], ['bNorth', 'bBathDoor'], ['bNorth', 'closetIn'], ['bBathDoor', 'aDoor'], ['aDoor', 'aMid'], ['aMid', 'tub'], ['aMid', 'aSink'],
  ['closetIn', 'closet']
];
const ADJ = {}; for (const k in NODES) ADJ[k] = [];
for (const [a, b] of EDGES) { ADJ[a].push(b); ADJ[b].push(a); }
function nearestNode(x, y) { let best = 'hub', bd = 1e9; for (const k in NODES) { const [nx, ny] = NODES[k], d = Math.hypot(nx - x, ny - y); if (d < bd) { bd = d; best = k; } } return best; }
function route(from, to) {
  const prev = { [from]: null }, q = [from];
  while (q.length) { const n = q.shift(); if (n === to) break; for (const m of ADJ[n]) if (!(m in prev)) { prev[m] = n; q.push(m); } }
  if (!(to in prev)) return [to];
  const out = []; for (let n = to; n; n = prev[n]) out.unshift(n); return out;
}
function roomOf(x, y) {
  if (x < 0) return 'outside';
  if (x < 4.5) return y > 4.2 ? 'kitchen' : 'living';
  if (y < 3.8) return 'bedroom';
  return x < 7 ? 'bath' : 'closet';
}
