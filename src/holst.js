// ============================================================================
// HOLST'S "THE PLANETS": the record, and the trip into space
// After a Planets talk about Mars, Venus, Mercury, Jupiter or Uranus, Wendell plays that planet's movement from
// Gustav Holst's suite (composed 1914-1916; Holst died in 1934, so the music itself is public domain). He checks
// the back of the jacket for the side and track, takes the record out the careful way, shows Gus the smooth gaps
// between the tracks, and Gus counts his way to the right one. The needle goes down, and the camera rises away
// from the flat into a starfield, then turns to find the two of them sitting on top of that planet, in its real
// place in the solar system, with every planet where it really is today.
// The scene: orbits (JPL elements) and the planets' sizes are each to scale. To see anything at all, the
// planets are drawn 37 times bigger compared with the distances between them (the same factor for every planet
// and for the Sun), and the planets run along their orbits faster than real life, every one at its true pace
// relative to the others. Axial tilts are real (Uranus rolls on its side, Venus is upside down).
// ============================================================================
// the LP: side one holds Mars to Jupiter, side two Saturn to Neptune (as on most LPs of the suite)
const HOLST_SIDES = {
  A: [['mars', 'Mars, the Bringer of War', 478], ['venus', 'Venus, the Bringer of Peace', 501], ['mercury', 'Mercury, the Winged Messenger', 263], ['jupiter', 'Jupiter, the Bringer of Jollity', 480]],
  B: [['saturn', 'Saturn, the Bringer of Old Age', 552], ['uranus', 'Uranus, the Magician', 319], ['neptune', 'Neptune, the Mystic', 470]]
};
const HOLST_PLAYS = ['mars', 'venus', 'mercury', 'jupiter', 'uranus'];      // the ones we have recordings of
const GROOVE_OUT = .14, GROOVE_IN = .065;                                     // where the music starts and ends on a side (metres from the centre)
const HOLST = { T: {}, tex: {} };
for (const side of ['A', 'B']) {
  const list = HOLST_SIDES[side], total = list.reduce((s, x) => s + x[2], 0); let cum = 0;
  list.forEach(([key, title, secs], i) => {
    const r0 = GROOVE_OUT - cum / total * (GROOVE_OUT - GROOVE_IN); cum += secs; const r1 = GROOVE_OUT - cum / total * (GROOVE_OUT - GROOVE_IN);
    HOLST.T[key] = { key, title, secs, side, n: i + 1, r0, r1, src: HOLST_PLAYS.includes(key) ? `sounds/holst-${key}.m4a` : null };
  });
}
const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
// the record's grooves, one side: fine rings of groove, and a smooth, shinier band between tracks (no sound cut there)
function holstGrooves(side) {
  const { ctx: c, tex } = canvasTex(1024, 1024), S = 1024, px = r => r / (2 * DISC_R) * S;
  c.fillStyle = '#0d0d0d'; c.fillRect(0, 0, S, S);
  for (let r = px(.049); r < px(GROOVE_OUT); r += 1.5) { const v = 38 + (r * 7 % 26); c.strokeStyle = `rgba(${v},${v},${v + 4},.6)`; c.lineWidth = .8; c.beginPath(); c.arc(S / 2, S / 2, r, 0, Math.PI * 2); c.stroke(); }
  const smooth = (a, b) => { c.strokeStyle = '#2a2a2e'; c.lineWidth = px(b) - px(a); c.beginPath(); c.arc(S / 2, S / 2, (px(a) + px(b)) / 2, 0, Math.PI * 2); c.stroke(); };
  smooth(GROOVE_OUT, DISC_R); smooth(.049, GROOVE_IN);                                            // lead-in at the edge, run-out by the label
  for (const [key] of HOLST_SIDES[side].slice(1)) { const r = HOLST.T[key].r0; smooth(r - .0012, r + .0012); }   // the gaps between tracks
  const g = c.createLinearGradient(0, 0, S, S); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.48, 'rgba(255,255,255,.12)'); g.addColorStop(.52, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, S, S);
  tex.anisotropy = 8; return tex;
}
function holstLabel(A, side) {
  const { ctx: c, tex } = canvasTex(256, 256), S = 256;
  c.clearRect(0, 0, S, S); c.fillStyle = '#16204A'; c.beginPath(); c.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#C9A227'; c.lineWidth = S * .012; c.beginPath(); c.arc(S / 2, S / 2, S * .46, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#F2E6C2'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `bold ${S * .07}px Arial, sans-serif`; c.fillText('BYTOWN RECORDS', S / 2, S * .2);
  c.font = `bold ${S * .1}px Georgia, serif`; c.fillText('HOLST', S / 2, S * .66); c.font = `italic ${S * .075}px Georgia, serif`; c.fillText('The Planets', S / 2, S * .78);
  c.font = `bold ${S * .065}px Arial, sans-serif`; c.fillText(side === 'A' ? 'SIDE ONE' : 'SIDE TWO', S * .5, S * .34); c.fillText('33⅓', S * .5, S * .42);
  c.fillStyle = '#222'; c.beginPath(); c.arc(S / 2, S / 2, S * .03, 0, Math.PI * 2); c.fill();
  tex.anisotropy = 4; return tex;
}
// called by makeAlbum for this record: its own two sides
function holstDressDisc(al) {
  const D = al.disc, dm = D.children[0], labels = D.children.slice(1);
  al.sideTex = { A: holstGrooves('A'), B: holstGrooves('B') }; al.labelTex = { A: holstLabel(al, 'A'), B: holstLabel(al, 'B') };
  al.vmA = new THREE.MeshStandardMaterial({ map: al.sideTex.A, roughness: .3, metalness: .15 }); al.vmB = new THREE.MeshStandardMaterial({ map: al.sideTex.B, roughness: .3, metalness: .15 });
  al.lmA = new THREE.MeshStandardMaterial({ map: al.labelTex.A, transparent: true, roughness: .6 }); al.lmB = new THREE.MeshStandardMaterial({ map: al.labelTex.B, transparent: true, roughness: .6 });
  al.labels = labels; holstSideUp(al, 'A');
}
// which side faces up (local +Z): the record turned over is the same shape, so turning it is a swap of its faces
function holstSideUp(al, side) {
  const dm = al.disc.children[0]; al.up = side;
  dm.material = [dm.material[0], side === 'A' ? al.vmA : al.vmB, side === 'A' ? al.vmB : al.vmA];
  al.labels[0].material = side === 'A' ? al.lmA : al.lmB; al.labels[1].material = side === 'A' ? al.lmB : al.lmA;
}
// the back of the jacket: the real titles of the movements, with each side's tracks numbered
function holstBack(c, S, A) {
  c.fillStyle = '#F1E6CF'; c.fillRect(0, 0, S, S); c.fillStyle = '#16204A'; c.fillRect(0, 0, S, S * .17);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#F2E6C2';
  c.font = `bold ${S * .062}px Georgia, serif`; c.fillText('GUSTAV HOLST', S / 2, S * .065); c.font = `italic ${S * .045}px Georgia, serif`; c.fillText('The Planets, Op. 32', S / 2, S * .125);
  c.textAlign = 'left';
  for (const [side, x0, y0] of [['A', S * .07, S * .23], ['B', S * .07, S * .58]]) {
    c.fillStyle = '#7A1F2B'; c.font = `bold ${S * .042}px Arial, sans-serif`; c.fillText(side === 'A' ? 'SIDE ONE' : 'SIDE TWO', x0, y0);
    HOLST_SIDES[side].forEach(([k, t, s], i) => {
      const y = y0 + S * (.065 + i * .062); c.fillStyle = '#16204A'; c.font = `bold ${S * .044}px Georgia, serif`; c.fillText(`${i + 1}.`, x0, y);
      c.font = `${S * .04}px Georgia, serif`; c.fillText(t, x0 + S * .06, y); c.textAlign = 'right'; c.font = `italic ${S * .036}px Georgia, serif`; c.fillText(mmss(s), S * .93, y); c.textAlign = 'left';
    });
  }
  c.fillStyle = '#C9A227'; c.fillRect(S * .07, S * .87, S * .86, S * .004);
  c.fillStyle = '#16204A'; c.font = `bold ${S * .03}px Arial, sans-serif`; c.fillText('BYTOWN RECORDS', S * .07, S * .92); c.textAlign = 'right'; c.font = `${S * .028}px Arial, sans-serif`; c.fillText('BR-149  ·  33⅓ RPM  ·  STEREO', S * .93, S * .92);
  c.textAlign = 'left'; c.font = `italic ${S * .03}px Georgia, serif`; c.fillStyle = '#4a4a4a'; c.fillText('Composed 1914-1916.', S * .07, S * .825);
}
function holstCover(c, S, A) {
  const g = c.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#0B1530'); g.addColorStop(1, '#16204A'); c.fillStyle = g; c.fillRect(0, 0, S, S);
  const r = mulberry32(149); for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,255,255,${.2 + r() * .6})`; c.fillRect(r() * S, r() * S, r() < .9 ? 1.5 : 3, r() < .9 ? 1.5 : 3); }
  // the planets in a gentle arc, in the order of the movements
  const cols = [['#D2603A', '#9C3D22'], ['#E9D6A2', '#C9AE6E'], ['#A8A29A', '#77716B'], ['#D9B48A', '#A9774E'], ['#E6CF95', '#C4A766'], ['#A6DDE3', '#7FC3CC'], ['#3E66D6', '#2A49A8']], sz = [.035, .05, .03, .11, .09, .06, .06];
  cols.forEach(([a, b], i) => { const x = S * (.1 + i * .133), y = S * (.48 - Math.sin(i / 6 * Math.PI) * .12), rr = S * sz[i]; const gg = c.createRadialGradient(x - rr * .3, y - rr * .3, rr * .1, x, y, rr); gg.addColorStop(0, a); gg.addColorStop(1, b); c.fillStyle = gg; c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2); c.fill();
    if (i === 4) { c.strokeStyle = 'rgba(226,205,150,.85)'; c.lineWidth = rr * .25; c.beginPath(); c.ellipse(x, y, rr * 2, rr * .55, -.3, 0, Math.PI * 2); c.stroke(); } });
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#F2E6C2'; c.font = `bold ${S * .12}px Georgia, serif`; c.fillText('THE PLANETS', S / 2, S * .76);
  c.fillStyle = '#C9A227'; c.font = `italic ${S * .06}px Georgia, serif`; c.fillText('Gustav Holst', S / 2, S * .86); c.font = `${S * .034}px Georgia, serif`; c.fillStyle = '#AEB9DA'; c.fillText('The Bytown Concert Band', S / 2, S * .92);
}
// ---- the music: the real recording of one movement ----
function playHolst(key) {
  const T = HOLST.T[key] && HOLST.T[key].src ? HOLST.T[key] : HOLST.T.mars; stopMusic();
  const piece = { composer: 'Holst', title: T.title, src: T.src, onFail: () => { diag(`"${T.title}" could not load`); stopMusic(); } };
  REAL.play(piece); MUSIC.playing = { kind: 'classical', piece, real: true, holst: T.key, at: () => [REAL.el ? REAL.el.currentTime : 0], radius: k => T.r0 - .0015 - k * (T.r0 - T.r1 - .003) };
  return piece;
}
// ============================================================================
// THE PLANETS IN 3D: textures painted here (nothing downloaded), from the planets' real colours and features
// ============================================================================
function vnoise3(seed) {
  const h = (x, y, z) => { let n = x * 374761393 + y * 668265263 + z * 1274126177 + seed * 69069; n = (n ^ (n >>> 13)) * 1274126177; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const f = (x, y, z) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
    const l = (a, b, t) => a + (b - a) * t;
    return l(l(l(h(xi, yi, zi), h(xi + 1, yi, zi), u), l(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v), l(l(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), l(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v), w);
  };
  return (x, y, z, oct = 4) => { let s = 0, a = .5, fr = 1; for (let i = 0; i < oct; i++) { s += a * f(x * fr, y * fr, z * fr); a *= .5; fr *= 2.03; } return s; };
}
const mixC = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const hexC = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function planetTexture(name, W) {
  const key = name + W; if (HOLST.tex[key]) return HOLST.tex[key];
  const H = W / 2, { ctx: c, tex } = canvasTex(W, H), img = c.createImageData(W, H), d = img.data, n = vnoise3(name.length * 31 + name.charCodeAt(0));
  const C = s => hexC(s);
  for (let j = 0; j < H; j++) {
    const lat = (.5 - (j + .5) / H) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat);
    for (let i = 0; i < W; i++) {
      const lon = (i + .5) / W * Math.PI * 2, x = Math.cos(lon) * cl, y = Math.sin(lon) * cl, z = sl; let col;
      const N = (f, o) => n(x * f + 11, y * f + 7, z * f + 3, o);
      if (name === 'Mercury') { const v = N(4, 5); col = mixC(C('#5e5a55'), C('#b3aca3'), v * 1.2 - .1); const cr = N(18, 2); if (cr > .62) col = mixC(col, C('#d8d2c8'), (cr - .62) * 3); }
      else if (name === 'Venus') { const v = N(2.2, 4), b = Math.sin(lat * 7 + v * 5) * .5 + .5; col = mixC(C('#c9a660'), C('#f3e2b0'), .45 + b * .35 + (v - .5) * .4); }
      else if (name === 'Earth') {
        const land = N(2.6, 5), cloud = N(5, 4), pol = Math.abs(lat) > 1.2; col = land > .53 ? mixC(C('#3f7d3a'), C('#b59a62'), Math.min(1, (land - .53) * 6)) : mixC(C('#123f8c'), C('#1f5fb4'), land);
        if (pol) col = C('#eef3f6'); if (cloud > .56) col = mixC(col, [250, 250, 252], Math.min(.85, (cloud - .56) * 4));
      }
      else if (name === 'Mars') { const v = N(3, 5), dk = N(1.6, 3); col = mixC(C('#7a2e14'), C('#c8643a'), v * 1.3 - .15); if (dk > .55) col = mixC(col, C('#5a2a1a'), (dk - .55) * 2.2); if (Math.abs(lat) > 1.32) col = mixC(col, C('#f4f1ec'), Math.min(1, (Math.abs(lat) - 1.32) * 8)); }
      else if (name === 'Jupiter') {
        const tw = N(3, 4) - .5, la = lat + tw * .12, band = Math.sin(la * 14) * .5 + .5, belt = Math.abs(la) < 1.2 ? band : .5;
        col = mixC(C('#f0e3c8'), C('#a8734a'), belt * .8); col = mixC(col, C('#c79a6e'), N(8, 3) * .3);
        const dl = (lon - 4.1), dy = (lat + .38); const e = (dl * dl) / .04 + (dy * dy) / .009; if (e < 1) col = mixC(col, C('#b5523a'), (1 - e) * .9 + .1);
      }
      else if (name === 'Saturn') { const tw = N(3, 3) - .5, band = Math.sin((lat + tw * .05) * 16) * .5 + .5; col = mixC(C('#f1e0ae'), C('#c4a766'), band * .55); }
      else if (name === 'Uranus') { const band = Math.sin(lat * 9) * .5 + .5; col = mixC(C('#5fb3c4'), C('#86cdd8'), band * .35 + N(3, 2) * .15); }
      else if (name === 'Neptune') { const tw = N(3, 3) - .5, band = Math.sin((lat + tw * .08) * 10) * .5 + .5; col = mixC(C('#2a49a8'), C('#4f78e0'), band * .6); const dl = lon - 2.2, dy = lat + .35, e = dl * dl / .05 + dy * dy / .012; if (e < 1) col = mixC(col, C('#16245e'), (1 - e)); if (N(9, 3) > .66 && Math.abs(lat) < .9) col = mixC(col, [235, 240, 255], .6); }
      else { const v = N(6, 4); col = mixC(C('#ff9a1f'), C('#fff1a8'), v * 1.3 - .1); }   // the Sun
      const o = (j * W + i) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
  }
  c.putImageData(img, 0, 0); tex.needsUpdate = true; tex.anisotropy = 4; return HOLST.tex[key] = tex;
}
function saturnRingTexture() {
  if (HOLST.tex.ring) return HOLST.tex.ring;
  const { ctx: c, tex } = canvasTex(1024, 1024), S = 1024, R = 2.27;      // in Saturn radii: C ring 1.24-1.53, B 1.53-1.95, Cassini gap, A 2.03-2.27
  c.clearRect(0, 0, S, S);
  for (let r = 1.24; r < R; r += .002) {
    const a = r < 1.53 ? .22 : r < 1.95 ? .85 - Math.sin(r * 90) * .08 : r < 2.03 ? .05 : .6 - Math.sin(r * 120) * .06, col = r < 1.53 ? '150,140,120' : r < 1.95 ? '226,210,170' : '205,190,155';
    c.strokeStyle = `rgba(${col},${a})`; c.lineWidth = S / 2 / R * .0025 + .6; c.beginPath(); c.arc(S / 2, S / 2, r / R * S / 2, 0, Math.PI * 2); c.stroke();
  }
  return HOLST.tex.ring = tex;
}
// day length (hours, sidereal) and axial tilt (degrees): NASA Planetary Fact Sheet
const PLANET_SPIN = { Mercury: [1407.6, .03], Venus: [5832.5, 177.4], Earth: [23.9, 23.4], Mars: [24.6, 25.2], Jupiter: [9.9, 3.1], Saturn: [10.7, 26.7], Uranus: [17.2, 97.8], Neptune: [16.1, 28.3] };
const SPACE_E = 37;                        // how much bigger the planets are drawn, compared with the distances
const SEAT_R = 1.3;                        // the planet they sit on is 2.6 m across (the size of the giant biscuit)
function spaceBuild(S, seatName) {
  const g = new THREE.Group(); g.name = 'Fantasy'; COLL.props.add(g); FANT.group = g;
  const seatP = PLANETS.find(P => P[0] === seatName), k = SEAT_R / (seatP[6] / 2), AUm = k * 149.6e6 / SPACE_E;   // metres per km of planet; metres per AU
  const SOL = new THREE.Group(); g.add(SOL); FANT.sol = SOL; FANT.AUm = AUm;
  const bodies = [];
  // the Sun: glowing, at its true size on this scale
  const sunR = SUN_DIAM_KM / 2 * k, sun = new THREE.Mesh(new THREE.SphereGeometry(sunR, 48, 24), new THREE.MeshBasicMaterial({ map: planetTexture('Sun', 256), color: '#ffffff', fog: false, toneMapped: false }));
  SOL.add(sun); FANT.sun = sun;
  const gl = canvasTex(256, 256); { const c = gl.ctx, gr = c.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, 'rgba(255,230,160,.9)'); gr.addColorStop(.35, 'rgba(255,190,90,.35)'); gr.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); gl.tex.needsUpdate = true; }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: gl.tex, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); glow.scale.setScalar(sunR * 5); SOL.add(glow);
  const light = new THREE.PointLight('#fff4e0', 2.2, 0, 0); SOL.add(light);
  // the planets, their orbits, and the asteroid belt
  const lineMat = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .3, fog: false, depthWrite: false });
  for (const P of PLANETS) {
    const name = P[0], r = P[6] / 2 * k, seat = name === seatName, [day, tilt] = PLANET_SPIN[name];
    const geo = new THREE.SphereGeometry(r, seat ? 96 : 48, seat ? 64 : 24); geo.rotateX(Math.PI / 2);   // poles on local Z
    const mat = new THREE.MeshStandardMaterial({ map: planetTexture(name, seat ? 1024 : 256), roughness: .95, metalness: 0, fog: false });
    const tiltG = new THREE.Group(), mesh = new THREE.Mesh(geo, mat); tiltG.rotation.x = tilt * Math.PI / 180; tiltG.add(mesh); SOL.add(tiltG);
    if (name === 'Saturn') { const rg = new THREE.RingGeometry(r * 1.24, r * 2.27, 128, 1); const rm = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ map: saturnRingTexture(), transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false, roughness: 1 })); tiltG.add(rm); }
    const pts = orbitPath(P, 480).map(([x, y]) => V(x * AUm, y * AUm, 0)); const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), lineMat); line.frustumCulled = false; SOL.add(line);
    bodies.push({ P, name, g: tiltG, mesh, spin: .12 * Math.min(4, 24 / day) * (seat ? .35 : 1) });
    if (seat) FANT.seatBody = bodies[bodies.length - 1];
  }
  { const N = 2500, pos = new Float32Array(N * 3), r = mulberry32(3); for (let i = 0; i < N; i++) { const a = r() * Math.PI * 2, R = (2.2 + r() * 1.1) * AUm; pos[i * 3] = Math.cos(a) * R; pos[i * 3 + 1] = Math.sin(a) * R; pos[i * 3 + 2] = (r() - .5) * .12 * AUm; }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const belt = new THREE.Points(bg, new THREE.PointsMaterial({ color: '#9a948c', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: .7, depthWrite: false })); belt.frustumCulled = false; SOL.add(belt); }
  FANT.bodies = bodies;
  // the seat: an invisible holder at S that turns so they always face the camera; the planet's top is just under it
  const holder = new THREE.Group(); holder.position.copy(S); g.add(holder); FANT.biscuit = holder; FANT.sconeMesh = FANT.seatBody.mesh;
  FANT.seatCentre = S.clone().add(V(0, 0, -SEAT_R + .14));
  // the days: today, then the planets run on at their true relative pace (the seat planet covers about 25 degrees of its orbit)
  FANT.day0 = Date.now(); FANT.daysPerSec = seatP[8] * (25 / 360) / Math.max(120, FANT.songLen || 400);
  // giant gold musical notes, as in the biscuit daydream
  const gold = new THREE.MeshStandardMaterial({ color: '#E8B64A', metalness: 1, roughness: .22, envMapIntensity: 1.4 });
  const geos = FANT.noteGeos && FANT.noteGeos.length ? FANT.noteGeos : noteStandIns();
  FANT.notes = []; const r = mulberry32(11);
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(geos[i % geos.length], gold), s = .45 + r() * .3; m.scale.setScalar(s); g.add(m); FANT.notes.push({ m, R: 2.3 + r() * 1.2, a: i / 16 * Math.PI * 2 + r() * .3, w: (.18 + r() * .14) * (i % 3 === 2 ? -1 : 1), h: -.2 + r() * 2.1, ph: r() * 6, spin: .4 + r() * .8, in0: 9 + r() * 6 }); }
  // the stars: far beyond Neptune
  const N = 6000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), RR = 1.6e5;
  for (let i = 0; i < N; i++) { const u = r() * 2 - 1, th = r() * Math.PI * 2, sq = Math.sqrt(1 - u * u); pos[i * 3] = S.x + Math.cos(th) * sq * RR; pos[i * 3 + 1] = S.y + Math.sin(th) * sq * RR; pos[i * 3 + 2] = S.z + u * RR; const b = .4 + r() * .6, t = r(); col[i * 3] = b * (t < .15 ? 1 : t > .85 ? .8 : .95); col[i * 3 + 1] = b * .95; col[i * 3 + 2] = b * (t > .85 ? 1 : t < .15 ? .75 : .95); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  FANT.starMat = new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, fog: false, depthWrite: false });
  FANT.stars = new THREE.Points(sg, FANT.starMat); FANT.stars.frustumCulled = false; g.add(FANT.stars);
  // light on Gus and Wendell: from the Sun's direction, with a soft fill so they are never in the dark
  const L = new THREE.Group(); g.add(L); FANT.lights = L;
  const hemi = new THREE.HemisphereLight('#cfe0ff', '#2a2030', .8); hemi.position.set(0, 0, 1); L.add(hemi);
  const key = new THREE.DirectionalLight('#fff1d6', 2.4); key.target.position.copy(S); L.add(key, key.target); FANT.key = key;
  SOL.visible = false; L.visible = false; FANT.notes.forEach(n => n.m.visible = false);
  spaceTick(0);
}
// every frame: planets where they are on the day, the whole system shifted so the seat planet stays put under them
function spaceTick(t) {
  const date = new Date(FANT.day0 + t * FANT.daysPerSec * 86400000), AUm = FANT.AUm;
  for (const b of FANT.bodies) { const [x, y] = planetXY(b.P, date); b.g.position.set(x * AUm, y * AUm, 0); b.mesh.rotation.z = t * b.spin; }
  const sp = FANT.seatBody.g.position; FANT.sol.position.copy(FANT.seatCentre).sub(sp);
  const sunW = FANT.sol.position.clone(); FANT.key.position.copy(sunW.sub(FANT.seatCentre).normalize().multiplyScalar(12).add(FANT.seatCentre));
}
async function spaceDream(planetKey, opts = {}) {
  await fantLoad(); await noteGeosReady();
  const seatName = planetKey[0].toUpperCase() + planetKey.slice(1);
  const F = (() => { const a = WEN.headWorld(), b = GUS.headWorld(); return root.worldToLocal(a.add(b).multiplyScalar(.5)); })();
  const C0 = DIRECTOR.pos.clone(), L0 = DIRECTOR.look.clone(), dir0 = C0.clone().sub(F).normalize(), dirTop = V(.32, -.5, 1).normalize(), FAR = 640;
  const Pend = F.clone().addScaledVector(dirTop, FAR), R = 6.2, h = 2.3, S = Pend.clone().add(V(R + 3.5, 0, -1.25));
  const save = { far: camera.far, fog: scene.fog, wen: { p: WEN.root.position.clone(), h: WEN.heading }, gus: { p: GUS.root.position.clone(), h: GUS.heading } };
  FANT.songLen = opts.duration || 400; spaceBuild(S, seatName); FANT.seat = {}; FANT.on = true; FANT.done = false; FANT.t = 0; SHOW.camLock = true;
  const backdrop = scene.getObjectByName('Sky_Backdrop'); if (backdrop) { save.backdrop = backdrop; backdrop.visible = false; }
  camera.far = 2.6e5; camera.updateProjectionMatrix();
  FANT_SKY.copy(scene.background); scene.fog = new THREE.Fog(scene.background.clone(), 260, 900);
  const T = fantTimes(opts.duration || 400), clock0 = performance.now();
  // in The Planets: the gold notes come circling in halfway through the piece; the feedback looks (only the gentle ones) at three quarters
  T.N0 = T.D * .5; T.HW = Math.min(T.D * .75, T.E1 - 8);
  const songT = () => (REAL.el && MUSIC.playing && MUSIC.playing.real ? REAL.el.currentTime : (performance.now() - clock0) / 1000);
  const cam = { p: C0.clone(), l: L0.clone() };
  let seated = false, home = false, lookAway = null, ret = null, look = -1;
  howlInit(); HOWL.kT = 0; HOWL.k = 0;
  FANT.tick = dt => {
    const t = songT(); FANT.t = t; const bg = scene.background;
    if (t < T.A) {
      const u = t / T.A, d = C0.distanceTo(F) * Math.pow(FAR / C0.distanceTo(F), Math.pow(u, 1.35));
      cam.p.copy(F).addScaledVector(slerpDir(dir0, dirTop, ease3(Math.min(1, u * 1.4))), d); cam.l.lerpVectors(L0, F, ease3(Math.min(1, u * 4)));
      bg.copy(FANT_SKY).lerp(FANT_NIGHT, ease3((d - 6) / 300));
    } else if (t < T.B) {
      const u = (t - T.A) / (T.B - T.A); cam.p.copy(F).addScaledVector(dirTop, FAR); cam.l.copy(F);
      bg.copy(FANT_NIGHT).lerp(FANT_BLACK, ease3(u)); scene.fog.far = 900 - 560 * ease3(u); FANT.starMat.opacity = ease3(u);
    } else if (t < T.E1) {
      if (!seated) { seated = true; FANT.sol.visible = true; FANT.lights.visible = true; FANT.notes.forEach(n => n.m.visible = true); spaceTick(t); FANT.sol.updateMatrixWorld(true); fantSeatPuppets(); FANT.starMat.opacity = 1; scene.fog.far = 340; }
      bg.copy(FANT_BLACK);
      const u = Math.min(1, (t - T.B) / (T.C - T.B)), th = Math.PI + (t - T.B) * .06, rr = R + Math.sin(t * .05) * 1.2;
      const orbit = S.clone().add(V(Math.cos(th) * rr, Math.sin(th) * rr, h + Math.sin(t * .11) * .6)), target = S.clone().add(V(0, 0, .45));
      if (u < 1) { const k = ease3(u); cam.p.lerpVectors(Pend, orbit, k); const dl = slerpDir(F.clone().sub(Pend), target.clone().sub(cam.p), k); cam.l.copy(cam.p).addScaledVector(dl, 10); }
      else { cam.p.copy(orbit); cam.l.copy(target); }
      if (t > T.HW) { HOWL.kT = .85; const li = Math.min(HOWL_MILD.length - 1, Math.floor((t - T.HW) / ((T.E1 - T.HW) / HOWL_MILD.length))); if (li !== look) { look = li; if (li === 0 && HOWL.eng) { HOWL.eng.set(HOWLROUND_PRESETS[HOWL_MILD[0]]); HOWL.eng.clear(); } else howlLook(HOWL_MILD[li]); } }
    } else if (t < T.E2) {
      const u = (t - T.E1) / (T.E2 - T.E1); if (!lookAway) lookAway = { p: cam.p.clone(), l: cam.l.clone(), away: cam.p.clone().add(cam.p.clone().sub(S).setZ(0).normalize().multiplyScalar(10)).add(V(0, 0, 6)) };
      cam.p.copy(lookAway.p); const dl = slerpDir(lookAway.l.clone().sub(lookAway.p), lookAway.away.clone().sub(lookAway.p), ease3(Math.min(1, u * 1.6))); cam.l.copy(cam.p).addScaledVector(dl, 10);
      HOWL.kT = 0; FANT.starMat.opacity = 1 - ease3((u - .35) / .65); bg.copy(FANT_BLACK);
      if (u > .6) FANT.sol.visible = false;
    } else if (t < T.END) {
      if (!home) { home = true; FANT.sol.visible = false; FANT.lights.visible = false; FANT.notes.forEach(n => n.m.visible = false); fantHome(save); ret = { p: cam.p.clone(), dl: cam.l.clone().sub(cam.p).normalize(), end: opts.endShot || [C0, L0] }; }
      const u = (t - T.E2) / (T.END - T.E2), [Ce, Le] = ret.end, dEnd = Ce.distanceTo(F), dirE = Ce.clone().sub(F).normalize();
      const k1 = ease3(Math.min(1, u * 5)), d = FAR * Math.pow(dEnd / FAR, ease3(u)), onPath = F.clone().addScaledVector(slerpDir(dirTop, dirE, ease3((u - .55) / .45)), d);
      cam.p.lerpVectors(ret.p, onPath, k1); const dl = slerpDir(ret.dl, F.clone().sub(cam.p), k1); cam.l.copy(cam.p).addScaledVector(dl, cam.p.distanceTo(F));
      if (u > .8) cam.l.lerp(Le, ease3((u - .8) / .2));
      bg.copy(FANT_BLACK).lerp(FANT_SKY, ease3((u - .2) / .6)); scene.fog.far = 340 + 4000 * ease3(u * 1.4); FANT.starMat.opacity = 0;
    } else { cam.p.copy(ret ? ret.end[0] : C0); cam.l.copy(ret ? ret.end[1] : L0); FANT.done = true; }
    scene.fog.color.copy(bg);
    if (seated && !home) {
      spaceTick(t);
      // the seat turns so the two of them always face the camera
      const b = FANT.biscuit, want = Math.atan2(cam.p.y - S.y, cam.p.x - S.x); let dy = want - b.rotation.z; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); b.rotation.z += dy * (1 - Math.exp(-dt * 3)); fantPlacePuppets();
      for (const n of FANT.notes) { n.a += dt * n.w; const comeIn = ease3((t - T.N0 + 6) / 12), R2 = n.in0 + (n.R - n.in0) * comeIn; n.m.visible = t > T.N0 - 6;
        n.m.position.set(S.x + Math.cos(n.a) * R2, S.y + Math.sin(n.a) * R2, S.z + n.h + Math.sin(t * .8 + n.ph) * .25); n.m.rotation.z += dt * n.spin; n.m.rotation.x = Math.sin(t * .5 + n.ph) * .3; }
      if (!FANT.nextG || t > FANT.nextG) { FANT.nextG = t + 6 + Math.random() * 6; GUS.play(pickR(['conduct', 'cheer', 'nod', 'wave'])); GUS.look = Math.random() < .4 ? WEN : null; }
      if (!FANT.nextW || t > FANT.nextW) { FANT.nextW = t + 6 + Math.random() * 7; WEN.play(Math.random() < .65 ? 'conduct' : 'nod'); WEN.look = Math.random() < .4 ? GUS : null; }
    } else if (!seated && t > 3) {
      if (!FANT.nextW || t > FANT.nextW) { FANT.nextW = t + 5 + Math.random() * 5; WEN.play('conduct'); }
      if (!FANT.nextG || t > FANT.nextG) { FANT.nextG = t + 5 + Math.random() * 4; GUS.play('nod'); }
    }
    camera.position.copy(toW(...cam.p.toArray())); camera.lookAt(toW(...cam.l.toArray()));
    DIRECTOR.pos.copy(cam.p); DIRECTOR.look.copy(cam.l); DIRECTOR.goalPos.copy(cam.p); DIRECTOR.goalLook.copy(cam.l);
  };
  try {
    while (!FANT.done && FANT.on) {
      await sleep(250);
      if (SHOW.mode !== 'day') break;
      if (MUSIC.playing === null && songT() < T.E2 - 1 && (performance.now() - clock0) > 4000) { diag('The music stopped early; heading home'); break; }
    }
  } finally { fantEnd(save); FANT.sol = null; FANT.bodies = null; }
}
// ============================================================================
// THE SKIT'S RECORD PART: Wendell plays one movement, the careful way, then (after the trip) puts it all away
// ============================================================================
const HOLST_SHOTS = { back: [[1.03, 1.03, .9], [.57, .44, .79]], grooves: [[.5, .6, .97], [.34, .75, .705]], flip: [[.2, .3, 1.05], [.62, .62, .8]] };
async function holstGo(key) {
  const T = HOLST.T[key]; if (!T || !T.src) return; const al = REC.byKey.c5; if (!al) return;
  const say = async (who, line, e, g) => { const lock = SHOW.camLock; SHOW.camLock = false; await performLine({ who, say: line, e: e || 'happy', g, scripted: true }); SHOW.camLock = lock; };
  const shot = s => { SHOW.camLock = true; DIRECTOR.set(V(...s[0]), V(...s[1]), true); };
  const sayHere = async (who, line, e) => { SHOW.camLock = true; await performLine({ who, say: line, e: e || 'happy', scripted: true }); };   // the camera stays on the close-up
  fantLoad(); HOLST.playing = key;
  await Promise.all([putAwayHeld(WEN), sleep(300).then(() => putAwayHeld(GUS))]);
  SHOW.camLock = false;
  await Promise.all([
    (async () => { await goTo(WEN, 'records'); await WEN.walkPath([RC.gusAt.shelf]); WEN.faceToward(.3, RC.gusAt.shelf[1]); })(),
    (async () => { await sleep(900); await goTo(GUS, 'records'); await GUS.walkPath([RC.wenWatch]); GUS.faceToward(...RC.gusAt.shelf); })()]);
  recShot('wide'); WEN.look = GUS; GUS.look = WEN;
  await say('Wendell', 'This record is The Planets, by Gustav Holst. He wrote a piece of music for seven of the planets, more than a hundred years ago.', 'happy');
  await say('Gus', 'Only seven? There are eight!', 'surprised');
  await say('Wendell', 'He left out Earth.', 'thinking'); await say('Gus', 'Hey! Earth is the best one!', 'silly');
  REC.atWork.add(WEN);
  const sideWord = T.side === 'A' ? 'one' : 'two', ord = ['', 'one', 'two', 'three', 'four'][T.n];
  const beat = async (stage, got) => {
    WEN.look = null; SHOW.camLock = false;
    if (stage === 'takeOut') { await say('Wendell', 'Out by the spine. Slowly, and straight, so the corners stay sharp.', 'thinking'); recShot('shelf'); }
    if (stage === 'sleeveOut') {
      const J = al.jacket; shot(HOLST_SHOTS.back); await tweenTo(J, P_([.57, .44, .8], qAxes([.79, -.61, 0], [0, 0, 1])), 1100);
      await sayHere('Wendell', 'The back of the jacket tells us where each piece is. Side one, and side two.', 'thinking');
      await sayHere('Wendell', `Here it is. ${T.title.split(',')[0]} is side ${sideWord}, track number ${ord}!`, 'excited');
      if (T.side === 'B') await sayHere('Gus', 'Side two? So the record has to go over, on its back!', 'thinking');
      await tweenTo(J, HELD(), 900); recShot('hands');
      await say('Wendell', 'Cover in one hand. The inner sleeve out with the other.', 'happy');
    }
    if (stage === 'discOut') await say('Wendell', 'Fingers on the label, thumb on the edge. Never on the grooves.', 'prim');
    if (stage === 'platter') {
      if (T.side === 'B' && got) {
        shot(HOLST_SHOTS.flip); await sayHere('Wendell', 'Side two, so over it goes. Gently, by the edges.', 'thinking');
        const D = got.disc, q0 = D.quaternion.clone(), p0 = D.position.clone(), ax = new THREE.Quaternion();
        for (const a of [Math.PI / 2, Math.PI]) await tweenTo(D, P_(p0, q0.clone().multiply(ax.setFromAxisAngle(V(0, 1, 0), a))), 800);
        D.quaternion.copy(q0); holstSideUp(got, 'B');                    // the same shape, turned over: now side two shows
      }
      await say('Wendell', 'Down over the spindle, nice and flat.', 'happy');
    }
    if (stage === 'start') {
      await say('Wendell', 'Start it turning first.', 'thinking');
    }
    if (stage === 'cue') {
      shot(HOLST_SHOTS.grooves); await sleep(600);
      await sayHere('Wendell', 'Look closely. See the smooth, shiny rings? No music is cut into them. They are the spaces between the pieces.', 'thinking');
      if (T.n === 1) await sayHere('Gus', 'So the first one starts right at the edge! Put the needle at one!', 'excited');
      else { await sayHere('Gus', ['', 'One', 'One, two', 'One, two, three', 'One, two, three, four'][T.n] + `! Put the needle at ${ord}!`, 'excited'); await sayHere('Wendell', `Just in the space before track ${ord}. Quite right.`, 'happy'); }
      await say('Wendell', 'Cue lever up, and over we go.', 'thinking');
    }
    if (stage === 'lower') { await say('Wendell', 'And let the lever lower it. Gently.', 'prim'); }
    recShot({ takeOut: 'shelf', sleeveOut: 'hands', jacketDown: 'hands', discOut: 'hands', cue: 'deck' }[stage] || 'deck');
  };
  if (REC.onPlatter === al && al.up !== T.side) await putRecordAway(WEN, { quick: .8 });
  if (REC.onPlatter !== al && al.up !== 'A' && !al.disc.visible) holstSideUp(al, 'A');
  await playRecordCareful(WEN, 'c5', { beat, quick: .85, radius: T.r0 - .0004 });
  await sleep(500); playHolst(key); WEN.emotion = GUS.emotion = 'happy';
  WEN.look = GUS; GUS.look = WEN; await sleep(1200);
  const dur = await new Promise(res => { const t0 = performance.now(); const k = () => (REAL.el && isFinite(REAL.el.duration) && REAL.el.duration > 0) ? res(REAL.el.duration) : performance.now() - t0 > 6000 ? res(T.secs) : setTimeout(k, 200); k(); });
  const td = +new URLSearchParams(location.search).get('dream');       // ?dream=60: a short trip, for testing
  await spaceDream(key, { duration: SHOW.testDreamDur || td || dur, endShot: [V(...REC_SHOTS.deck[0]), V(...REC_SHOTS.deck[1])] });
  REC.atWork.delete(WEN); recShot('deck'); WEN.faceToward(...RC.wenWatch); GUS.faceToward(...RC.gusAt.deck); WEN.look = GUS; GUS.look = WEN;
}
async function holstAway() {
  const al = REC.byKey.c5; if (!al) return;
  REC.atWork.add(WEN); WEN.faceToward(.3, WEN.pos().y); recShot('deck');
  if (REC.onPlatter === al) {
    await stopRecordCareful(WEN, { quick: .85 });
    await performLine({ who: 'Wendell', say: 'Arm home, platter off. And back it goes: label and edges, sleeve, cover, shelf.', e: 'happy', scripted: true });
    recShot('hands'); await putRecordAway(WEN, { quick: .85 });
  } else stopMusic();
  if (!al.disc.visible || al.state === 'shelf') holstSideUp(al, 'A');
  REC.atWork.delete(WEN); SHOW.camLock = false; WEN.look = GUS; GUS.look = WEN; HOLST.playing = null;
}
