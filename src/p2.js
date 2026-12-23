
// ============================================================================
// MATERIALS
// ============================================================================
const W = 8.5, D = 6.5, H = 2.6, FRONT_H = 0.6, EXT_T = 0.12, INT_T = 0.10, WAINSCOT_H = 0.9, GRADE = 1.35;
const M = {};
function mat(key, hex, rough = 0.5, metal = 0, o = {}) {
  const m = new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal });
  if (o.emissive) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.ei ?? 1; }
  if (o.opacity !== undefined) { m.transparent = true; m.opacity = o.opacity; m.depthWrite = false; }
  if (o.double) m.side = THREE.DoubleSide;
  m.name = key; M[key] = m; return m;
}
function felt(key, hex, sheenHex) {
  const m = new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.95, metalness: 0, sheen: 1, sheenRoughness: 0.7, sheenColor: new THREE.Color(sheenHex || '#ffffff').multiplyScalar(0.5) });
  m.name = key; M[key] = m; return m;
}
function buildMaterials() {
  mat('Paint', '#E6DCC3', .85); mat('Wainscot', '#5A3A22', .55); mat('TrimWalnut', '#3E2716', .5); mat('TrimCream', '#F4EEDC', .5);
  mat('Subfloor', '#3A322B', .9); mat('OakA', '#9C6B3F', .45); mat('OakB', '#8A5C34', .45); mat('OakC', '#A97A4B', .45);
  mat('TileCream', '#EFE6CF', .3); mat('TileBrick', '#B4482F', .3); mat('TileWhite', '#F7F7F2', .25); mat('TileTeal', '#3F8F8C', .25);
  mat('BathTile', '#F2B8C6', .2); mat('BathTrim', '#9C3D5A', .25); mat('Grout', '#E8E2DC', .8);
  mat('Window', '#FBFAF5', .35); mat('Glass', '#BFE3F0', .05, 0, { opacity: .25 }); mat('Shade', '#F3E7C9', .9, 0, { double: true });
  mat('Door', '#7A4A28', .5); mat('Brass', '#C9A13B', .3, 1); mat('Chrome', '#D8DCE0', .15, 1); mat('Gold', '#C8A24A', .3, 1);
  mat('Mirror', '#E8EEF2', .03, 1); mat('Walnut', '#4E3220', .5); mat('Teak', '#8B5A2B', .5);
  mat('SofaRust', '#C8642A', .95); mat('ChairTeal', '#2F7F7A', .95); mat('Mustard', '#D9A23A', .9);
  mat('LampGlow', '#FFE2A8', .8, 0, { emissive: '#FFC977', ei: 1.4, double: true });
  mat('CeramicWhite', '#F5F3EE', .25); mat('CeramicWhite2S', '#F5F3EE', .25, 0, { double: true });
  mat('CeramicAvocado', '#7D8B3C', .3); mat('CeramicOrange', '#E07A2E', .3);
  mat('EnamelAvocado', '#7C8A3A', .35); mat('EnamelWhite', '#F2EFE6', .3); mat('Black', '#1B1B1B', .6);
  mat('Counter', '#E9D9AE', .4); mat('TVBody', '#22302E', .2);
  mat('Grille', '#6B5A45', .95); mat('Ivory', '#EFE6D2', .35); mat('Ebony', '#2A1A10', .35);
  mat('Grass', '#6FA34A', .95); mat('Concrete', '#9C968C', .9); mat('Hedge', '#3E7A3A', .9); mat('Fence', '#F7F4EA', .6);
  mat('Sky', '#9FD1F0', 1, 0, { emissive: '#9FD1F0', ei: .6 });
  mat('Mattress', '#F4F1E8', .9); mat('Pillow', '#FFFFFF', .9); mat('RugRust', '#9A4A22', .95); mat('RugCream', '#E7D3A8', .95);
  mat('RugBrown', '#5A3A22', .95); mat('TowelTeal', '#2F7F7A', .95); mat('Curtain', '#E8C547', .8, 0, { double: true });
  mat('Plant', '#3E8A3E', .7); mat('Terracotta', '#B4652F', .8); mat('Wicker', '#C9A46A', .9); mat('Vinyl', '#111111', .3);
  mat('Orange', '#F08A24', .5); mat('Apple', '#C0392B', .4);
  mat('Cork', '#B98A55', .95); mat('Postcard', '#FFFDF5', .6); mat('PinRed', '#C0392B', .3);
  mat('Toast', '#D9B37A', .85); mat('Bread', '#E6C48E', .85); mat('Jam', '#B0243A', .3); mat('Milk', '#F8F8F2', .5);
  mat('Carrot', '#F07A1A', .6); mat('Cheese', '#F2C744', .6); mat('FishOrange', '#FF8A1E', .4);
  mat('Water', '#7FC4E8', .08, 0, { opacity: .55 }); mat('Bubble', '#FFFFFF', .05, 0, { opacity: .55 });
  mat('FridgeIn', '#F4F7F2', .4); mat('TinBlue', '#6C8FA8', .35, .7); mat('TinRed', '#C0392B', .35, .5);
  mat('Stool', '#A0612F', .6); mat('Petal', '#FF6FB5', .6); mat('Stem', '#4C9A3A', .7); mat('Leaf', '#5DB047', .6);
  mat('Soil', '#4A3222', 1); mat('PlanterWood', '#A0612F', .7); mat('Pebble', '#9A958C', .8);
  mat('MouthDark', '#2A0D12', .9); mat('Tongue', '#C2455A', .6); mat('EyeWhite', '#FBFBF7', .3); mat('Pupil', '#111111', .2);
  mat('Shoe', '#2A1E17', .6); mat('ShoeRed', '#C8343B', .5);
  felt('W_skin', '#7A3E6E', '#C894BC'); felt('W_nose', '#5E2C55', '#A06F98'); felt('W_card', '#C9962E', '#F1D48A');
  felt('W_patch', '#6B4A2E'); felt('W_pants', '#5A4232'); felt('W_hair', '#F6F2EA', '#FFFFFF');
  felt('G_skin', '#6FB7E8', '#CDE9FA'); felt('G_freckle', '#3F86BE'); felt('G_nose', '#2E5F8A', '#7EA9CF');
  felt('G_hair', '#B5562B', '#E79A6E'); felt('G_beanie', '#3E7D4A', '#8BC39A'); felt('G_scarfR', '#C8343B', '#F08A8E');
  felt('G_scarfC', '#F1E7D0'); felt('G_pants', '#4D6B3A', '#8EAD79'); felt('G_shirt', '#2F62B3', '#7FA3E0').side = THREE.DoubleSide; felt('G_button', '#16346E', '#4F72B8'); felt('Brow', '#3A2333');
  felt('SF_skin', '#E9C9A0');
  M.art = ['#D9534F', '#F0AD4E', '#2E8B8B', '#2B3A55', '#E8C547', '#7A9E7E'].map(c => mat('Art' + c.slice(1), c, .8));
  M.books = ['#8E2C2C', '#2B4C7E', '#3D6B45', '#C98B2B', '#5B3A6B', '#D96C3B', '#1F3A3D', '#B8A07A'].map(c => mat('Book' + c.slice(1), c, .7));
  M.quilt = ['#C8642A', '#E8C547', '#2F7F7A', '#7A9E7E', '#B4482F', '#F1E7D0'].map(c => mat('Quilt' + c.slice(1), c, .95));
  M.petals = ['#E8455A', '#FF8C2E', '#FFD23F', '#C04FD6', '#FF6FB5', '#4F7BFF', '#FFFFFF'].map(c => mat('Petal' + c.slice(1), c, .6));
  M.classical = ['#1F2E4A', '#5B1E2B', '#24402E', '#E8DFC8', '#3B2F4A'].map(c => mat('Cls' + c.slice(1), c, .6));
  M.rock = ['#FF3B30', '#FFCC00', '#00C2FF', '#FF2D95', '#7CFC00'].map(c => mat('Rck' + c.slice(1), c, .5));
}

// ============================================================================
// GEOMETRY BUILDER — collects primitives, merges them per material
// ============================================================================
const eul = r => new THREE.Euler(r[0] * DEG, r[1] * DEG, r[2] * DEG, 'ZYX');
const mtx = (c, rot = [0, 0, 0], s = [1, 1, 1]) => new THREE.Matrix4().compose(V(...c), new THREE.Quaternion().setFromEuler(eul(rot)), V(...s));
class Part {
  constructor(name, bevel = 0) { this.name = name; this.bevel = bevel; this.items = new Map(); this.post = null; }
  _add(g, m, matrix) {
    if (matrix) g.applyMatrix4(matrix);
    if (g.index) { const n = g.toNonIndexed(); g.dispose(); g = n; }
    if (!this.items.has(m)) this.items.set(m, []);
    this.items.get(m).push(g); return this;
  }
  box(c, s, m, rot = [0, 0, 0]) {
    const b = Math.min(this.bevel, Math.min(s[0], s[1], s[2]) / 2 - 0.0005);
    const g = b > 0.002 ? new RoundedBoxGeometry(s[0], s[1], s[2], 2, b) : new THREE.BoxGeometry(s[0], s[1], s[2]);
    return this._add(g, m, mtx(c, rot));
  }
  cyl(c, r, depth, m, o = {}) {
    const segs = o.segs ?? 24, r2 = o.r2 ?? r;
    const g = new THREE.CylinderGeometry(Math.max(r2, 0.0005), r, depth, segs, 1, o.caps === false);
    g.rotateX(Math.PI / 2);
    return this._add(g, m, mtx(c, o.rot ?? [0, 0, 0], o.scale ?? [1, 1, 1]));
  }
  sphere(c, r, m, o = {}) {
    const segs = o.segs ?? 20, rings = o.rings ?? 10;
    const g = o.lower ? new THREE.SphereGeometry(r, segs, rings, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)
      : o.upper ? new THREE.SphereGeometry(r, segs, rings, 0, Math.PI * 2, 0, Math.PI / 2)
      : new THREE.SphereGeometry(r, segs, rings);
    g.rotateX(Math.PI / 2);
    return this._add(g, m, mtx(c, o.rot ?? [0, 0, 0], o.scale ?? [1, 1, 1]));
  }
  rod(p0, p1, r, m, segs = 12) {
    const a = V(...p0), b = V(...p1), d = b.clone().sub(a), L = d.length();
    if (L < 1e-6) return this;
    const g = new THREE.CylinderGeometry(r, r, L, segs, 1, false); g.rotateX(Math.PI / 2);
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.normalize());
    return this._add(g, m, new THREE.Matrix4().compose(a.add(b).multiplyScalar(.5), q, V(1, 1, 1)));
  }
  path(pts, r, m, o = {}) {
    if (o.closed) return this._add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p)), true), pts.length * 4, r, o.segs ?? 10, true), m, null);
    for (let i = 0; i < pts.length - 1; i++) this.rod(pts[i], pts[i + 1], r, m, o.segs ?? 10);
    if (o.joints !== false) for (const p of pts) this.sphere(p, r, m, { segs: o.segs ?? 10, rings: 5 });
    return this;
  }
  disc(c, r, m, o = {}) {        // flat circle facing +Z (rot to aim it)
    const g = new THREE.CircleGeometry(r, o.segs ?? 24);
    return this._add(g, m, mtx(c, o.rot ?? [0, 0, 0], o.scale ?? [1, 1, 1]));
  }
  ellipseOnWall(axis, c, hu, hz, th, m, segs = 32) {
    return axis === 'y' ? this.cyl(c, 1, 1, m, { segs, rot: [0, 90, 0], scale: [hz, hu, th] })
      : this.cyl(c, 1, 1, m, { segs, rot: [90, 0, 0], scale: [hu, hz, th] });
  }
  transform(m4) { this.post = m4; return this; }
  // build into a fresh Group (optionally parented); returns the group
  build(coll, o = {}) {
    const grp = new THREE.Group(); grp.name = this.name;
    for (const [m, geos] of this.items) {
      if (this.post) geos.forEach(g => g.applyMatrix4(this.post));
      const merged = mergeGeometries(geos, false);
      geos.forEach(g => g.dispose());
      if (!merged) continue;
      const mesh = new THREE.Mesh(merged, m);
      mesh.castShadow = !m.transparent && m !== M.Sky && o.shadow !== false; mesh.receiveShadow = true;
      grp.add(mesh);
    }
    const loc = o.loc ?? [0, 0, 0];
    grp.position.set(loc[0], loc[1], loc[2]);
    grp.rotation.z = (o.rotZ ?? 0) * DEG;
    (o.parent || COLL[coll]).add(grp);
    return grp;
  }
}
const createBox = (name, coll, c, s, m, bevel = 0) => new Part(name, bevel).box(c, s, m).build(coll);
const wpos = (ax, f, u, n, z) => ax === 'x' ? [u, f + n, z] : [f + n, u, z];
const wsize = (ax, su, sn, sz) => ax === 'x' ? [su, sn, sz] : [sn, su, sz];
const nrot = ax => ax === 'x' ? [90, 0, 0] : [0, 90, 0];
const urot = ax => ax === 'x' ? [0, 90, 0] : [90, 0, 0];
const ellipsePts = (cx, cy, z, rx, ry, n = 24) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos(2 * Math.PI * i / n), cy + ry * Math.sin(2 * Math.PI * i / n), z]);
// a flat textured card facing a direction (authoring coords), e.g. TV screens, paintings
function card(coll, w, h, texture, pos, rot, basic = true, transparent = false) {
  const m = basic ? new THREE.MeshBasicMaterial({ map: texture, transparent, toneMapped: false })
    : new THREE.MeshStandardMaterial({ map: texture, transparent, roughness: .8 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  mesh.position.set(...pos); mesh.rotation.copy(eul(rot));
  COLL[coll].add(mesh); return mesh;
}
const FACE_NEG_X = [90, 0, -90], FACE_POS_X = [90, 0, 90], FACE_NEG_Y = [90, 0, 0], FACE_POS_Y = [90, 0, 180];

// ============================================================================
// THE FLAT — architecture
// ============================================================================
function planks(p, x0, y0, x1, y1, mats, width = .15, th = .018, gap = .004) {
  let y = y0;
  while (y < y1 - 1e-6) {
    const w = Math.min(width, y1 - y);
    let runs = [[x0, x1]];
    if (x1 - x0 > 1.5) { const cut = uni(x0 + .6, x1 - .6); runs = [[x0, cut], [cut, x1]]; }
    for (const [a, b] of runs) p.box([(a + b) / 2, y + w / 2, -th / 2], [b - a - gap, w - gap, th], pick(mats));
    y += w;
  }
}
function checker(p, x0, y0, x1, y1, size, ma, mb, th = .018, gap = .003) {
  let y = y0, j = 0;
  while (y < y1 - 1e-6) {
    const h = Math.min(size, y1 - y); let x = x0, i = 0;
    while (x < x1 - 1e-6) { const w = Math.min(size, x1 - x); p.box([x + w / 2, y + h / 2, -th / 2], [w - gap, h - gap, th], (i + j) % 2 === 0 ? ma : mb); x += w; i++; }
    y += h; j++;
  }
}
function buildFloors() {
  createBox('Subfloor', 'arch', [W / 2, D / 2, -.065], [W + EXT_T, D + EXT_T, .11], M.Subfloor);
  const wood = [M.OakA, M.OakB, M.OakC], p = new Part('Floor_Wood');
  planks(p, 0, 0, 4.5, 4.5, wood); planks(p, 4.5, 0, W, 3.8, wood); planks(p, 7.0, 3.8, W, D, wood); p.build('arch');
  const k = new Part('Floor_Kitchen_Tile'); checker(k, 0, 4.5, 4.5, D, .3, M.TileCream, M.TileBrick); k.build('arch');
  const b = new Part('Floor_Bath_Tile'); checker(b, 4.5, 3.8, 7.0, D, .25, M.TileWhite, M.TileTeal); b.build('arch');
}
function buildWall(name, axis, fixed, a0, a1, thick, height, openings) {
  const wall = new Part(name), trim = new Part(name + '_Trim');
  const rects = []; let cur = a0;
  for (const [o0, o1, z0, z1] of [...openings].sort((a, b) => a[0] - b[0])) {
    if (o0 > cur) rects.push([cur, o0, 0, height]);
    if (z0 > 0) rects.push([o0, o1, 0, z0]);
    if (z1 < height) rects.push([o0, o1, z1, height]);
    cur = o1;
  }
  if (cur < a1) rects.push([cur, a1, 0, height]);
  const add = (part, u0, u1, z0, z1, t, m) => part.box(wpos(axis, fixed, (u0 + u1) / 2, 0, (z0 + z1) / 2), wsize(axis, u1 - u0, t, z1 - z0), m);
  for (const [u0, u1, z0, z1] of rects) {
    if (z0 < WAINSCOT_H) add(wall, u0, u1, z0, Math.min(z1, WAINSCOT_H), thick, M.Wainscot);
    if (z1 > WAINSCOT_H) add(wall, u0, u1, Math.max(z0, WAINSCOT_H), z1, thick, M.Paint);
    if (z0 === 0) add(trim, u0, u1, 0, .12, thick + .03, M.TrimWalnut);
    if (z0 < WAINSCOT_H && WAINSCOT_H < z1 - .05) add(trim, u0, u1, WAINSCOT_H - .02, WAINSCOT_H + .02, thick + .04, M.TrimWalnut);
    if (Math.abs(z1 - height) < 1e-6) add(trim, u0, u1, height - .06, height + .02, thick + .05, M.TrimCream);
  }
  wall.build('arch'); trim.build('arch');
}
function buildWindow(name, axis, fixed, u0, u1, z0, z1, thick, s) {
  const p = new Part(name), fw = .05, depth = thick + .02, w = u1 - u0, h = z1 - z0, uc = (u0 + u1) / 2, wm = M.Window;
  const B = (u, n, z, su, sn, sz, m) => p.box(wpos(axis, fixed, u, n * s, z), wsize(axis, su, sn, sz), m);
  B(u0 + fw / 2, 0, z0 + h / 2, fw, depth, h, wm); B(u1 - fw / 2, 0, z0 + h / 2, fw, depth, h, wm);
  B(uc, 0, z1 - fw / 2, w, depth, fw, wm); B(uc, 0, z0 + fw / 2, w, depth, fw, wm);
  B(uc, thick / 2 + .04, z0 - .015, w + .14, .1, .03, wm);
  const cw = .06;
  B(u0 - cw / 2, thick / 2 + .008, z0 + h / 2, cw, .016, h + cw, wm); B(u1 + cw / 2, thick / 2 + .008, z0 + h / 2, cw, .016, h + cw, wm);
  B(uc, thick / 2 + .008, z1 + cw / 2, w + 2 * cw, .016, cw, wm);
  const iu0 = u0 + fw, iu1 = u1 - fw, iz0 = z0 + fw, iz1 = z1 - fw, sw = .035, half = (iz1 - iz0) / 2, su = iu1 - iu0;
  // the living-room window's lower sash is its own piece, so Gus can slide it up to water the flower box
  const slide = name === 'Window_Living' ? new Part(name + '_LowerSash') : null;
  for (const [zb, nn] of [[iz0, .014], [iz0 + half, -.014]]) {
    const zt = zb + half, zc = zb + half / 2, q = slide && zb === iz0 ? slide : p;
    const Bq = (u, n, z, su_, sn, sz, m) => q.box(wpos(axis, fixed, u, n * s, z), wsize(axis, su_, sn, sz), m);
    Bq(uc, nn, zb + sw / 2, su, .028, sw, wm); Bq(uc, nn, zt - sw / 2, su, .028, sw, wm);
    Bq(iu0 + sw / 2, nn, zc, sw, .028, half, wm); Bq(iu1 - sw / 2, nn, zc, sw, .028, half, wm);
    Bq(uc, nn, zc, su - 2 * sw, .006, half - 2 * sw, M.Glass);
    Bq(uc, nn, zc, .014, .022, half - 2 * sw, wm);
  }
  if (slide) { REF.sash = { g: slide.build('arch'), k: 0, target: 0, lift: half }; }
  const drop = Math.min(.3, h * .35);
  p.cyl(wpos(axis, fixed, uc, (thick / 2 + .05) * s, z1 - .01), .025, w - .02, M.Shade, { segs: 16, rot: urot(axis) });
  B(uc, thick / 2 + .05, z1 - .03 - drop / 2, w - .04, .004, drop, M.Shade);
  B(uc, thick / 2 + .05, z1 - .03 - drop, w - .04, .012, .02, M.Teak);
  p.build('arch');
}
function buildCasing(name, axis, fixed, u0, u1, h, thick) {
  const p = new Part(name), w = u1 - u0, uc = (u0 + u1) / 2, tm = M.TrimWalnut;
  for (const side of [1, -1]) {
    const n = side * (thick / 2 + .01);
    p.box(wpos(axis, fixed, u0 - .035, n, (h + .07) / 2), wsize(axis, .07, .02, h + .07), tm);
    p.box(wpos(axis, fixed, u1 + .035, n, (h + .07) / 2), wsize(axis, .07, .02, h + .07), tm);
    p.box(wpos(axis, fixed, uc, n, h + .035), wsize(axis, w + .14, .02, .07), tm);
  }
  p.box(wpos(axis, fixed, u0 + .01, 0, h / 2), wsize(axis, .02, thick + .02, h), tm);
  p.box(wpos(axis, fixed, u1 - .01, 0, h / 2), wsize(axis, .02, thick + .02, h), tm);
  p.box(wpos(axis, fixed, uc, 0, h - .01), wsize(axis, w, thick + .02, .02), tm);
  p.build('arch');
}
function textTexture(text, w = 128, h = 128, font = 'bold 100px Georgia, serif', color = '#1b1b1b') {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d'); c.fillStyle = color; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 6);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function buildEntryDoor(axis, fixed, u0, u1, h, thick, s) {
  buildCasing('Door_Entry_Casing', axis, fixed, u0, u1, h, thick);
  const p = new Part('Door_Entry', .004), hw = new Part('Door_Entry_Hardware');
  const w = u1 - u0, uc = (u0 + u1) / 2, dw = w - .06, dh = h - .03, dt = .045;
  const B = (part, u, n, z, su, sn, sz, m) => part.box(wpos(axis, fixed, u, n * s, z), wsize(axis, su, sn, sz), m);
  B(p, uc, 0, dh / 2, dw, dt, dh, M.Door);
  for (const side of [1, -1]) { const n = side * (dt / 2 + .006); for (const ci of [-1, 1]) for (const [zc, ph] of [[.5, .55], [1.15, .5], [1.75, .45]]) B(p, uc + ci * dw * .22, n, zc, dw * .34, .012, ph, M.Door); }
  const ku = u1 - .1;
  for (const side of [1, -1]) {
    hw.sphere(wpos(axis, fixed, ku, side * (dt / 2 + .045) * s, 1.0), .032, M.Brass);
    hw.cyl(wpos(axis, fixed, ku, side * (dt / 2 + .022) * s, 1.0), .01, .045, M.Brass, { segs: 12, rot: nrot(axis) });
  }
  B(hw, uc, -(dt / 2 + .0025), 1.3, .13, .005, .17, M.Brass);
  p.build('arch'); hw.build('arch');
  card('arch', .11, .11, textTexture('B'), wpos(axis, fixed, uc, -(dt / 2 + .0065) * s, 1.3), FACE_NEG_X, false, true);
}
function tileWainscot(name, axis, fixed, half, a0, a1, s, gaps, height = 1.2, tile = .15) {
  const p = new Part(name), segs = []; let cur = a0;
  for (const [g0, g1] of gaps) { if (g0 > cur) segs.push([cur, g0]); cur = g1; }
  if (cur < a1) segs.push([cur, a1]);
  for (const [u0, u1] of segs) {
    const uc = (u0 + u1) / 2, su = u1 - u0;
    p.box(wpos(axis, fixed, uc, (half + .0125) * s, height / 2), wsize(axis, su, .025, height), M.BathTile);
    p.box(wpos(axis, fixed, uc, (half + .018) * s, height + .02), wsize(axis, su, .036, .04), M.BathTrim);
    const gn = (half + .0255) * s;
    for (let z = tile; z < height - 1e-3; z += tile) p.box(wpos(axis, fixed, uc, gn, z), wsize(axis, su, .002, .004), M.Grout);
    for (let u = u0 + tile; u < u1 - 1e-3; u += tile) p.box(wpos(axis, fixed, u, gn, height / 2), wsize(axis, .004, .002, height), M.Grout);
  }
  p.build('bath');
}
function buildArchitecture() {
  buildFloors();
  const e = EXT_T / 2;
  buildWall('Wall_Front_Low', 'x', 0, -e, W + e, EXT_T, FRONT_H, []);
  buildWall('Wall_Rear', 'x', D, -e, W + e, EXT_T, H, [[1.2, 2.3, 1.45, 2.3], [5.45, 6.2, 1.6, 2.25]]);
  buildWall('Wall_Left', 'y', 0, e, D - e, EXT_T, H, [[1.0, 1.95, 0, 2.1], [3.0, 4.0, 1.45, 2.3]]);
  buildWall('Wall_Right', 'y', W, e, D - e, EXT_T, H, [[1.3, 2.5, 1.45, 2.3]]);
  buildWall('Partition_Living_Bedroom', 'y', 4.5, e, D - e, INT_T, H, [[2.7, 3.55, 0, 2.1]]);
  buildWall('Partition_Bedroom_Bath', 'x', 3.8, 4.55, W - e, INT_T, H, [[5.6, 6.4, 0, 2.1], [7.1, W - e, 0, 2.1]]);
  buildWall('Partition_Bath_Closet', 'y', 7.0, 3.85, D - e, INT_T, H, []);
  buildWindow('Window_Kitchen', 'x', D, 1.2, 2.3, 1.45, 2.3, EXT_T, -1);
  buildWindow('Window_Bath', 'x', D, 5.45, 6.2, 1.6, 2.25, EXT_T, -1);
  buildWindow('Window_Living', 'y', 0, 3.0, 4.0, 1.45, 2.3, EXT_T, 1);
  buildWindow('Window_Bedroom', 'y', W, 1.3, 2.5, 1.45, 2.3, EXT_T, -1);
  buildEntryDoor('y', 0, 1.0, 1.95, 2.1, EXT_T, 1);
  buildCasing('Doorway_Bedroom_Casing', 'y', 4.5, 2.7, 3.55, 2.1, INT_T);
  buildCasing('Doorway_Bath_Casing', 'x', 3.8, 5.6, 6.4, 2.1, INT_T);
  buildCasing('Closet_Opening_Casing', 'x', 3.8, 7.1, W - e, 2.1, INT_T);
  const i = INT_T / 2;
  tileWainscot('Bath_Tile_West', 'y', 4.5, i, 3.85, D - e, 1, []);
  tileWainscot('Bath_Tile_East', 'y', 7.0, i, 3.85, D - e, -1, []);
  tileWainscot('Bath_Tile_North', 'x', 3.8, i, 4.55, 6.95, 1, [[5.53, 6.47]]);
  tileWainscot('Bath_Tile_Rear', 'x', D, e, 4.55, 6.95, -1, []);
}
function buildExterior() {
  const e = EXT_T / 2, p = new Part('Exterior_Berm');
  const berm = (x0, x1, y0, y1) => {
    p.box([(x0 + x1) / 2, (y0 + y1) / 2, GRADE / 2 - .06], [x1 - x0, y1 - y0, GRADE + .07], M.Concrete);
    p.box([(x0 + x1) / 2, (y0 + y1) / 2, GRADE - .025], [x1 - x0, y1 - y0, .05], M.Grass);
  };
  berm(-2.6, W + 2.0, D + e, D + 2.6); berm(W + e, W + 2.0, -e, D + e); berm(-2.6, -e, 2.2, D + e); berm(-2.6, -e, -e, .8);
  p.build('ext');
  const a = new Part('Exterior_Steps');
  a.box([-1.33, 1.5, -.03], [2.54, 1.4, .06], M.Concrete);
  const rise = GRADE / 6, run = .27;
  for (let k = 0; k < 6; k++) { const x1 = -.8 - k * run, top = rise * (k + 1); a.box([x1 - run / 2, 1.5, top / 2], [run, 1.4, top], M.Concrete); }
  a.box([-.45, 1.5, .005], [.6, .9, .01], M.RugBrown);
  a.build('ext');
  const rail = new Part('Exterior_Railing');
  for (const y of [.82, 2.18]) {
    rail.path([[-2.4, y, GRADE + .9], [-.1, y, GRADE + .9]], .02, M.Black, { joints: false });
    for (const x of [-2.35, -1.6, -.85, -.15]) rail.rod([x, y, GRADE], [x, y, GRADE + .9], .015, M.Black);
  }
  rail.build('ext');
  const f = new Part('Exterior_Fence'), fy = D + 2.2;
  for (let x = -2.4; x < W + 1.9; x += .15) { f.box([x, fy, GRADE + .4], [.07, .025, .8], M.Fence); f.box([x, fy, GRADE + .8], [.05, .025, .05], M.Fence, [0, 45, 0]); }
  for (const zz of [GRADE + .2, GRADE + .6]) f.box([(W - .5) / 2, fy + .03, zz], [W + 4.3, .03, .07], M.Fence);
  f.build('ext');
  const h = new Part('Exterior_Shrubs');
  for (const [bx, by] of [[.4, D + 1], [3.2, D + .9], [4.6, D + 1.2], [7.4, D + .9], [W + 1, .6], [W + 1.1, 3.4], [W + .9, 5.6], [-1.6, 5.2]]) {
    const r = uni(.35, .5);
    h.sphere([bx, by, GRADE + r * .6], r, M.Hedge, { scale: [1, .9, .8] });
    h.sphere([bx + r * .6, by - .1, GRADE + r * .4], r * .7, M.Hedge);
  }
  h.build('ext');
  REF.sky = createBox('Sky_Backdrop', 'ext', [W / 2, D + 3, 3], [W + 8, .05, 6], M.Sky);
  buildFlowerbox();
}
// the planter outside the living-room window: home of the Thimblewhistles
const PLANTER = { xIn: -EXT_T / 2, dep: .42, y0: 2.85, y1: 4.15, zt: GRADE + .32 };
function buildFlowerbox() {
  const { xIn, dep, y0, y1, zt } = PLANTER, x0 = xIn - dep, zb = GRADE, xc = (x0 + xIn) / 2, yc = (y0 + y1) / 2, t = .04;
  const box = new Part('Flowerbox_Planter', .008);
  box.box([x0 + t / 2, yc, (zb + zt) / 2], [t, y1 - y0, zt - zb], M.PlanterWood);
  box.box([xIn - t / 2, yc, (zb + zt) / 2], [t, y1 - y0, zt - zb], M.PlanterWood);
  box.box([xc, y0 + t / 2, (zb + zt) / 2], [dep, t, zt - zb], M.PlanterWood);
  box.box([xc, y1 - t / 2, (zb + zt) / 2], [dep, t, zt - zb], M.PlanterWood);
  box.box([x0 - .005, yc, zt - .02], [.03, y1 - y0 + .06, .05], M.TrimCream);
  for (let y = y0 + .18; y < y1 - .1; y += .26) box.box([x0 - .004, y, (zb + zt) / 2 - .02], [.012, .07, .2], M.TrimCream);
  box.box([xc, yc, zt - .05], [dep - 2 * t, y1 - y0 - 2 * t, .04], M.Soil);
  box.build('ext');
  const fl = new Part('Flowerbox_Flowers'), n = 11, used = [0, 0];
  // does a flower (its leaning stem and two leaves) touch any Thimblewhistle standing at home? (same shapes they walk round at night)
  const soil = zt - .03, homes = FAMILY.map(f => ({ x: xc + .04, y: f.y, R: f.h * .3 + .006, top: f.h * 1.12 + .004 }));
  const clash = c => {
    for (const h of homes) {
      for (const k of [0, .5, 1]) { const hz = .1 * k; if (Math.hypot(c.fx + (c.hx - c.fx) * (hz / c.hgt) - h.x, c.fy - h.y) < .015 + h.R) return true; }
      for (const [side, lz] of [[-1, c.lz[0]], [1, c.lz[1]]]) for (let k = 0; k <= 8; k++) {
        const u = -.07 + k * .0175, w = Math.sqrt(Math.max(0, 1 - (u / .07) ** 2)), low = lz + u * .423 - .0285 * w - soil;
        if (w > .2 && low < h.top && Math.hypot(c.fx - .01 - h.x, c.fy + side * (.06 + u * .906) - h.y) < .0175 * w + .002 + h.R) return true;
      }
    }
    return false;
  };
  for (let i = 0; i < n; i++) {
    // try a few placements until one stays clear of the family's spots (no leaf through anyone's cap)
    let c = null;
    for (let tries = 0; tries < 60; tries++) {
      let fy = y0 + .12 + (y1 - y0 - .24) * (i + uni(-.3, .3)) / (n - 1), hgt = uni(.35, .7), gap = 0;
      const fx = xc + uni(-.1, .1);
      // leave a little gap in front of the stepladder, so Gus's face shows through when he visits
      // (two flowers pushed out of the gap used to land on the very same spot, one right in front of the other: spread them)
      if (Math.abs(fy - 3.5) < .24) { const sd = Math.sign(fy - 3.5 || 1); gap = sd; fy = 3.5 + sd * (.26 + used[sd > 0 ? 1 : 0] * .11); hgt *= .75; }
      const cand = { fx, fy, hgt, gap, hx: fx - uni(.02, .1), hy: fy + uni(-.06, .06), lz: [zt + hgt * uni(.2, .55), zt + hgt * uni(.2, .55)] };
      c = cand; if (!clash(cand)) break;
    }
    if (c.gap) used[c.gap > 0 ? 1 : 0]++;
    const { fx, fy, hgt } = c, base = [fx, fy, zt - .04], head = [c.hx, c.hy, zt + hgt];
    (PLANTER.stems || (PLANTER.stems = [])).push({ x: fx, y: fy, hx: head[0], hgt, leafL: c.lz[0], leafR: c.lz[1] });     // remembered, so the Thimblewhistles can walk round the stems and under the leaves
    fl.rod(base, head, .012, M.Stem, 8);
    for (let k = 0; k < 2; k++) { const lz = c.lz[k], side = k ? 1 : -1; fl.sphere([fx - .01, fy + side * .06, lz], .07, M.Leaf, { scale: [.25, 1, .45], rot: [side * 25, 0, 0], segs: 12, rings: 6 }); }
    const r = uni(.06, .11), petal = pick(M.petals), centre = pick([M.Mustard, M.Black, M.Ebony, M.Orange]), petals = 5 + Math.floor(rand() * 4);
    fl.sphere([head[0] - .01, head[1], head[2]], r * .4, centre, { scale: [.6, 1, 1], segs: 14, rings: 7 });
    for (let k = 0; k < petals; k++) { const a = 2 * Math.PI * k / petals; fl.sphere([head[0], head[1] + r * .8 * Math.cos(a), head[2] + r * .8 * Math.sin(a)], r * .55, petal, { scale: [.3, 1, .6], rot: [a / DEG, 0, 0], segs: 12, rings: 6 }); }
  }
  buildTulip(fl, xc - .07, 3.71, zt - .032, .28);      // rising from the soil surface, standing tall
  REF.flowers = fl.build('ext');
}
// one red tulip beside the Thimblewhistles' house: six pointed petals in a cup (three outside, three inside),
// a gently curving stem and the long, broad leaves tulips have
function buildTulip(fl, x, y, z0, hgt) {
  const red = mat('TulipRed', '#D2232E', .5), redD = mat('TulipRedDark', '#A8141F', .55), leaf = mat('TulipLeaf', '#4F8A3A', .6);
  red.side = redD.side = THREE.DoubleSide;
  const lean = [x - .03, y + .02, z0 + hgt];                        // the flower head, leaning a little toward the window
  fl.path([[x, y, z0], [x - .004, y + .006, z0 + hgt * .5], [x - .02, y + .016, z0 + hgt * .86], lean], .007, M.Stem);
  // the leaves: long, broad and folded, rising from the soil and curving out
  for (const [ang, len, tilt] of [[35, .2, 16], [125, .17, 22]]) {   // both leaves turn away from the family's sign
    const d = Math.sin(tilt * DEG) * len * .5;
    fl.sphere([x + Math.cos(ang * DEG) * (.012 + d), y + Math.sin(ang * DEG) * (.012 + d), z0 + len * .48], .05, leaf,
      { scale: [.14, .5, len / .1], rot: [-tilt * Math.sin(ang * DEG), tilt * Math.cos(ang * DEG), 0], segs: 16, rings: 14 });
  }
  // the cup: each petal is a slice of a tulip-shaped curve, narrowed to a point at the top
  const prof = [[0, 0], [.012, .005], [.022, .02], [.029, .04], [.032, .06], [.032, .08], [.03, .098], [.027, .112], [.024, .122]].map(([r, h]) => new THREE.Vector2(r, h));
  for (let k = 0; k < 6; k++) {
    const inner = k % 2 === 1, span = Math.PI * 2 / 3 * (inner ? 1.0 : 1.04), start = (k >> 1) * Math.PI * 2 / 3 + (inner ? Math.PI / 3 : 0) - span / 2;
    const sc = inner ? .8 : 1, g = new THREE.LatheGeometry(prof.map(v => new THREE.Vector2(v.x * sc, v.y * (inner ? .88 : 1))), 18, start, span);
    const pa = g.attributes.position, mid = start + span / 2;
    for (let n = 0; n < pa.count; n++) {
      const px = pa.getX(n), py = pa.getY(n), pz = pa.getZ(n), r = Math.hypot(px, pz); if (r < 1e-6) continue;
      let a = Math.atan2(px, pz); const v = py / (.122 * (inner ? .88 : 1));
      const pinch = Math.max(0, (v - .62) / .38); a = mid + (a - mid) * (1 - .92 * Math.pow(pinch, 1.3));   // narrow toward a pointed tip
      const rr = r * (1 + (inner ? 0 : .04) * Math.sin(Math.PI * v)) * (1 + .08 * pinch);   // tips flare out a touch
      pa.setXYZ(n, Math.sin(a) * rr, py, Math.cos(a) * rr);
    }
    g.computeVertexNormals(); g.rotateX(Math.PI / 2);
    fl._add(g, inner ? redD : red, mtx([lean[0], lean[1], lean[2] - .006], [6, -4, k * 7], [1.15, 1.15, 1.15]));
  }
}
