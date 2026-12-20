
// ============================================================================
// THE STAR PROJECTOR'S SKY — the real sky over Ottawa, right now
// Bright stars and constellation figures from real catalogue positions (J2000 right ascension in hours,
// declination in degrees, visual magnitude). The Moon and the bright planets are worked out from their
// orbits (Paul Schlyter's low-precision method), so they're in the right place on the right night.
// The sky is projected from a point in the middle of the bedroom onto the ceiling and the wall behind
// the beds, the way a real planetarium projector would: +x in the room is south, +y is east, up is up.
// (The faintest background dots are decorative; everything named is real.)
// ============================================================================
const SKY_STARS = {
  Dubhe: [11.062, 61.75, 1.8], Merak: [11.031, 56.38, 2.4], Phecda: [11.897, 53.69, 2.4], Megrez: [12.257, 57.03, 3.3], Alioth: [12.900, 55.96, 1.8], Mizar: [13.399, 54.93, 2.2], Alkaid: [13.792, 49.31, 1.9], Alcor: [13.420, 54.99, 4.0],
  Polaris: [2.530, 89.26, 2.0], Yildun: [17.537, 86.59, 4.4], 'eps UMi': [16.766, 82.04, 4.2], 'zet UMi': [15.734, 77.79, 4.3], Kochab: [14.845, 74.16, 2.1], Pherkad: [15.345, 71.83, 3.0], 'eta UMi': [16.292, 75.76, 5.0],
  Caph: [0.153, 59.15, 2.3], Schedar: [0.675, 56.54, 2.2], 'gam Cas': [0.945, 60.72, 2.4], Ruchbah: [1.430, 60.24, 2.7], Segin: [1.907, 63.67, 3.4],
  Alderamin: [21.310, 62.59, 2.5], Alfirk: [21.478, 70.56, 3.2], Errai: [23.656, 77.63, 3.2], 'iot Cep': [22.828, 66.20, 3.5], 'zet Cep': [22.181, 58.20, 3.4], 'del Cep': [22.486, 58.42, 4.1],
  Eltanin: [17.943, 51.49, 2.2], Rastaban: [17.507, 52.30, 2.8], Grumium: [17.892, 56.87, 3.7], Altais: [19.209, 67.66, 3.1], 'zet Dra': [17.146, 65.71, 3.2], Aldibain: [16.400, 61.51, 2.7], 'tht Dra': [16.031, 58.57, 4.0], Edasich: [15.415, 58.97, 3.3], Thuban: [14.073, 64.38, 3.7], 'kap Dra': [12.558, 69.79, 3.9], Giausar: [11.523, 69.33, 3.8],
  Betelgeuse: [5.919, 7.41, .5], Rigel: [5.242, -8.20, .1], Bellatrix: [5.419, 6.35, 1.6], Saiph: [5.796, -9.67, 2.1], Alnitak: [5.679, -1.94, 1.8], Alnilam: [5.604, -1.20, 1.7], Mintaka: [5.533, -.30, 2.2], Meissa: [5.585, 9.93, 3.4],
  Aldebaran: [4.599, 16.51, .9], Elnath: [5.438, 28.61, 1.7], 'zet Tau': [5.627, 21.14, 3.0], Ain: [4.477, 19.18, 3.5], 'gam Tau': [4.330, 15.63, 3.6],
  Alcyone: [3.791, 24.11, 2.9], Atlas: [3.819, 24.05, 3.6], Electra: [3.748, 24.11, 3.7], Maia: [3.763, 24.37, 3.9], Merope: [3.772, 23.95, 4.2], Taygeta: [3.754, 24.47, 4.3], Pleione: [3.819, 24.14, 5.0],
  Castor: [7.577, 31.89, 1.6], Pollux: [7.755, 28.03, 1.1], Alhena: [6.629, 16.40, 1.9], Mebsuta: [6.732, 25.13, 3.0], Tejat: [6.383, 22.51, 2.9], Wasat: [7.335, 21.98, 3.5],
  Sirius: [6.752, -16.72, -1.46], Mirzam: [6.378, -17.96, 2.0], Adhara: [6.977, -28.97, 1.5], Wezen: [7.140, -26.39, 1.8], Aludra: [7.402, -29.30, 2.4], Procyon: [7.655, 5.22, .4], Gomeisa: [7.453, 8.29, 2.9],
  Capella: [5.278, 46.00, .1], Menkalinan: [5.992, 44.95, 1.9], 'tht Aur': [5.995, 37.21, 2.6], Hassaleh: [4.950, 33.17, 2.7], 'eps Aur': [5.032, 43.82, 3.0],
  Mirfak: [3.405, 49.86, 1.8], Algol: [3.136, 40.96, 2.1], 'del Per': [3.715, 47.79, 3.0], 'gam Per': [3.080, 53.51, 2.9], 'eps Per': [3.964, 40.01, 2.9], 'zet Per': [3.902, 31.88, 2.9],
  Alpheratz: [.140, 29.09, 2.1], 'del And': [.655, 30.86, 3.3], Mirach: [1.162, 35.62, 2.1], Almach: [2.065, 42.33, 2.1], 'mu And': [.946, 38.50, 3.9], 'nu And': [.830, 41.08, 4.5],
  Markab: [23.079, 15.21, 2.5], Scheat: [23.063, 28.08, 2.4], Algenib: [.221, 15.18, 2.8], Enif: [21.736, 9.88, 2.4], Homam: [22.691, 10.83, 3.4], 'tht Peg': [22.170, 6.20, 3.5],
  Hamal: [2.120, 23.46, 2.0], Sheratan: [1.911, 20.81, 2.6], Mesarthim: [1.892, 19.29, 3.9],
  Vega: [18.616, 38.78, .0], 'eps Lyr': [18.739, 39.67, 4.7], 'zet Lyr': [18.746, 37.61, 4.3], Sheliak: [18.835, 33.36, 3.5], Sulafat: [18.982, 32.69, 3.2], 'del Lyr': [18.908, 36.90, 4.3],
  Deneb: [20.690, 45.28, 1.25], Sadr: [20.370, 40.26, 2.2], Gienah: [20.770, 33.97, 2.5], 'del Cyg': [19.750, 45.13, 2.9], Albireo: [19.512, 27.96, 3.1],
  Altair: [19.846, 8.87, .8], Tarazed: [19.771, 10.61, 2.7], Alshain: [19.922, 6.41, 3.7], 'del Aql': [19.425, 3.11, 3.4], 'zet Aql': [19.090, 13.86, 3.0], 'tht Aql': [20.188, -.82, 3.2], 'lam Aql': [19.104, -4.88, 3.4],
  Arcturus: [14.261, 19.18, -.05], Izar: [14.750, 27.07, 2.4], Seginus: [14.535, 38.31, 3.0], Nekkar: [15.032, 40.39, 3.5], 'del Boo': [15.258, 33.31, 3.5], Muphrid: [13.911, 18.40, 2.7], 'rho Boo': [14.531, 30.37, 3.6],
  Alphecca: [15.578, 26.71, 2.2], Nusakan: [15.464, 29.11, 3.7], 'tht CrB': [15.549, 31.36, 4.1], 'gam CrB': [15.712, 26.30, 3.8], 'del CrB': [15.827, 26.07, 4.6], 'eps CrB': [15.960, 26.88, 4.2],
  Regulus: [10.140, 11.97, 1.4], Denebola: [11.818, 14.57, 2.1], Algieba: [10.333, 19.84, 2.0], Zosma: [11.235, 20.52, 2.6], Chertan: [11.237, 15.43, 3.3], 'eta Leo': [10.122, 16.76, 3.5], Adhafera: [10.278, 23.42, 3.4], Rasalas: [9.879, 26.01, 3.9], 'eps Leo': [9.764, 23.77, 3.0],
  Antares: [16.490, -26.43, 1.0], Dschubba: [16.006, -22.62, 2.3], Acrab: [16.091, -19.81, 2.6], 'pi Sco': [15.981, -26.11, 2.9], 'sig Sco': [16.353, -25.59, 2.9], 'tau Sco': [16.598, -28.22, 2.8], Larawag: [16.836, -34.29, 2.3], 'mu Sco': [16.864, -38.05, 3.0], 'zet Sco': [16.910, -42.36, 3.6], 'eta Sco': [17.203, -43.24, 3.3], Sargas: [17.622, -43.00, 1.9], 'iot Sco': [17.793, -40.13, 3.0], Girtab: [17.708, -39.03, 2.4], Shaula: [17.560, -37.10, 1.6],
  'Kaus Australis': [18.403, -34.38, 1.8], Nunki: [18.921, -26.30, 2.0], Ascella: [19.043, -29.88, 2.6], 'Kaus Media': [18.350, -29.83, 2.7], 'Kaus Borealis': [18.466, -25.42, 2.8], 'phi Sgr': [18.761, -26.99, 3.2], 'tau Sgr': [19.116, -27.67, 3.3], Alnasl: [18.097, -30.42, 3.0],
  Spica: [13.420, -11.16, 1.0], Fomalhaut: [22.961, -29.62, 1.2], Rasalhague: [17.582, 12.56, 2.1], Diphda: [.726, -17.99, 2.0], Menkar: [3.038, 4.09, 2.5]
};
// star colours, for the ones whose colour you can see
const SKY_COL = { Betelgeuse: '#ffb07a', Antares: '#ff9866', Aldebaran: '#ffc488', Arcturus: '#ffcd8c', Pollux: '#ffd9a0', Capella: '#fff1c4', Rigel: '#c6daff', Vega: '#d4e3ff', Sirius: '#dce8ff', Spica: '#ccdcff', Regulus: '#d9e5ff', Albireo: '#ffd59a', Mirach: '#ffd0a0', Kochab: '#ffd09a', Enif: '#ffcf96', Scheat: '#ffc896', Hamal: '#ffd8a4', Alphecca: '#e6eeff' };
// the stick figures: '>' joins stars in a line, '|' starts a new line
const SKY_CONST = [
  { k: 'ursamajor', n: 'Big Dipper', l: 'Dubhe>Merak>Phecda>Megrez>Dubhe|Megrez>Alioth>Mizar>Alkaid', ptr: 'Merak>Dubhe>Polaris' },
  { k: 'ursaminor', n: 'Little Dipper', l: 'Polaris>Yildun>eps UMi>zet UMi>Kochab>Pherkad>eta UMi>zet UMi' },
  { k: 'cassiopeia', n: 'Cassiopeia', l: 'Caph>Schedar>gam Cas>Ruchbah>Segin' },
  { k: 'cepheus', n: 'Cepheus', l: 'Alderamin>Alfirk>Errai>iot Cep>zet Cep>Alderamin|Alfirk>iot Cep' },
  { k: 'draco', n: 'Draco', l: 'Rastaban>Eltanin>Grumium>Rastaban|Grumium>Altais>zet Dra>Aldibain>tht Dra>Edasich>Thuban>kap Dra>Giausar' },
  { k: 'orion', n: 'Orion', l: 'Meissa>Betelgeuse>Bellatrix>Meissa|Betelgeuse>Alnitak>Alnilam>Mintaka>Bellatrix|Alnitak>Saiph>Rigel>Mintaka' },
  { k: 'taurus', n: 'Taurus', l: 'zet Tau>Aldebaran>gam Tau>Ain>Elnath' },
  { k: 'gemini', n: 'Gemini', l: 'Castor>Mebsuta>Tejat|Pollux>Wasat>Alhena|Castor>Pollux' },
  { k: 'canismajor', n: 'Canis Major', l: 'Mirzam>Sirius>Wezen>Adhara|Wezen>Aludra' },
  { k: 'canisminor', n: 'Canis Minor', l: 'Procyon>Gomeisa' },
  { k: 'auriga', n: 'Auriga', l: 'Capella>Menkalinan>tht Aur>Elnath>Hassaleh>eps Aur>Capella' },
  { k: 'perseus', n: 'Perseus', l: 'gam Per>Mirfak>del Per>eps Per>zet Per|Mirfak>Algol' },
  { k: 'andromeda', n: 'Andromeda', l: 'Alpheratz>del And>Mirach>Almach|Mirach>mu And>nu And' },
  { k: 'pegasus', n: 'Pegasus', l: 'Alpheratz>Scheat>Markab>Algenib>Alpheratz|Markab>Homam>tht Peg>Enif' },
  { k: 'aries', n: 'Aries', l: 'Hamal>Sheratan>Mesarthim' },
  { k: 'lyra', n: 'Lyra', l: 'Vega>zet Lyr>del Lyr>Sulafat>Sheliak>zet Lyr|Vega>eps Lyr' },
  { k: 'cygnus', n: 'Cygnus', l: 'Deneb>Sadr>Albireo|del Cyg>Sadr>Gienah' },
  { k: 'aquila', n: 'Aquila', l: 'zet Aql>Tarazed>Altair>Alshain>tht Aql|Altair>del Aql>lam Aql' },
  { k: 'bootes', n: 'Boötes', l: 'Arcturus>Izar>del Boo>Nekkar>Seginus>rho Boo>Arcturus|Arcturus>Muphrid' },
  { k: 'coronaborealis', n: 'Corona Borealis', l: 'tht CrB>Nusakan>Alphecca>gam CrB>del CrB>eps CrB' },
  { k: 'leo', n: 'Leo', l: 'Regulus>eta Leo>Algieba>Adhafera>Rasalas>eps Leo|Algieba>Zosma>Denebola>Chertan>Regulus|Zosma>Chertan' },
  { k: 'scorpius', n: 'Scorpius', l: 'Acrab>Dschubba>pi Sco|Dschubba>sig Sco>Antares>tau Sco>Larawag>mu Sco>zet Sco>eta Sco>Sargas>iot Sco>Girtab>Shaula' },
  { k: 'sagittarius', n: 'Sagittarius', l: 'Alnasl>Kaus Media>Kaus Australis>Alnasl|Kaus Media>Kaus Borealis>phi Sgr>Kaus Media|Kaus Australis>Ascella>phi Sgr>Nunki>tau Sgr>Ascella' }
];
// fuzzy things you can see without a telescope
const SKY_FUZZ = [['Andromeda Galaxy', .712, 41.27, '#d8d0ff'], ['Orion Nebula', 5.588, -5.39, '#c8d8ff']];
// meteor showers: [name, month, peak day, constellation they seem to come from, how busy]
const SKY_SHOWERS = [['Quadrantid', 1, 3, 'Boötes', 1], ['Lyrid', 4, 22, 'Lyra', .6], ['Eta Aquariid', 5, 6, 'Aquarius', .5], ['Perseid', 8, 12, 'Perseus', 1], ['Orionid', 10, 21, 'Orion', .6], ['Leonid', 11, 17, 'Leo', .6], ['Geminid', 12, 14, 'Gemini', 1]];

const SKY = {
  LAT: 45.4215, LON: -75.6972, C: [7.0, 1.65, 1.15],
  CEIL: { z: 2.574, x0: 4.66, x1: 8.36, y0: .13, y1: 3.17 }, WALL: { x: 8.405, y0: .13, y1: 3.17, z0: .55, z1: 2.56 },
  k: 0, hl: null, hlK: 0, lastCalc: -1e9, shoots: [], nextShoot: 8, sheep: null, laser: null,
  // ---- astronomy ----
  jd(ms = Date.now()) { return ms / 86400000 + 2440587.5; },
  // direction in the room for a sky position: +x south, +y east, +z up
  dirRD(raH, decD, lst) {
    const D = Math.PI / 180, H = (lst - raH * 15) * D, d = decD * D, p = this.LAT * D;
    const e = -Math.cos(d) * Math.sin(H), n = Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.sin(p) * Math.cos(H), u = Math.sin(d) * Math.sin(p) + Math.cos(d) * Math.cos(p) * Math.cos(H);
    return [-n, e, u];
  },
  lst(jd) { return ((280.46061837 + 360.98564736629 * (jd - 2451545) + this.LON) % 360 + 360) % 360; },
  // Schlyter's orbital elements; returns the RA (hours) and Dec (degrees) of the Sun, the Moon and the planets
  bodies(jd) {
    const d = jd - 2451543.5, D = Math.PI / 180, r = x => ((x % 360) + 360) % 360;
    const orb = (N, i, w, a, e, M) => {
      M = r(M) * D; N *= D; i *= D; w *= D; let E = M + e * Math.sin(M) * (1 + e * Math.cos(M));
      for (let k = 0; k < 6; k++) E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      const xv = a * (Math.cos(E) - e), yv = a * Math.sqrt(1 - e * e) * Math.sin(E), v = Math.atan2(yv, xv), rr = Math.hypot(xv, yv);
      return [rr * (Math.cos(N) * Math.cos(v + w) - Math.sin(N) * Math.sin(v + w) * Math.cos(i)), rr * (Math.sin(N) * Math.cos(v + w) + Math.cos(N) * Math.sin(v + w) * Math.cos(i)), rr * Math.sin(v + w) * Math.sin(i)];
    };
    const ecl = (23.4393 - 3.563e-7 * d) * D;
    const eq = ([x, y, z]) => { const ye = y * Math.cos(ecl) - z * Math.sin(ecl), ze = y * Math.sin(ecl) + z * Math.cos(ecl); return [r(Math.atan2(ye, x) / D) / 15, Math.atan2(ze, Math.hypot(x, ye)) / D]; };
    const sun = orb(0, 0, 282.9404 + 4.70935e-5 * d, 1, .016709 - 1.151e-9 * d, 356.0470 + .9856002585 * d);
    const moon = orb(125.1228 - .0529538083 * d, 5.1454, 318.0634 + .1643573223 * d, 60.2666, .0549, 115.3654 + 13.0649929509 * d);
    const P = {
      Venus: orb(76.6799 + 2.4659e-5 * d, 3.3946 + 2.75e-8 * d, 54.8910 + 1.38374e-5 * d, .72333, .006773 - 1.302e-9 * d, 48.0052 + 1.6021302244 * d),
      Mars: orb(49.5574 + 2.11081e-5 * d, 1.8497 - 1.78e-8 * d, 286.5016 + 2.92961e-5 * d, 1.523688, .093405 + 2.516e-9 * d, 18.6021 + .5240207766 * d),
      Jupiter: orb(100.4542 + 2.76854e-5 * d, 1.3030 - 1.557e-7 * d, 273.8777 + 1.64505e-5 * d, 5.20256, .048498 + 4.469e-9 * d, 19.8950 + .0830853001 * d),
      Saturn: orb(113.6634 + 2.3898e-5 * d, 2.4886 - 1.081e-7 * d, 339.3939 + 2.97661e-5 * d, 9.55475, .055546 - 9.499e-9 * d, 316.9670 + .0334442282 * d)
    };
    const out = { sun: eq(sun), moon: eq(moon), planets: {} };
    for (const k in P) out.planets[k] = eq([P[k][0] + sun[0], P[k][1] + sun[1], P[k][2] + sun[2]]);
    const el = r(Math.atan2(moon[1], moon[0]) / D - Math.atan2(sun[1], sun[0]) / D);
    out.phase = { lit: (1 - Math.cos(el * D)) / 2, waxing: el < 180, el };
    return out;
  },
  // where a direction lands on the ceiling or the back wall (or null if it would hit another wall)
  project(d) {
    const [cx, cy, cz] = this.C, Cl = this.CEIL, Wl = this.WALL;
    const tc = d[2] > 1e-4 ? (Cl.z - cz) / d[2] : Infinity, tw = d[0] > 1e-4 ? (Wl.x - cx) / d[0] : Infinity;
    if (tc < tw) { const x = cx + d[0] * tc, y = cy + d[1] * tc; return (x > Cl.x0 && x < Cl.x1 && y > Cl.y0 && y < Cl.y1) ? { p: [x, y, Cl.z], s: 'c' } : null; }
    if (tw < Infinity) { const y = cy + d[1] * tw, z = cz + d[2] * tw; return (y > Wl.y0 && y < Wl.y1 && z > Wl.z0 && z < Wl.z1) ? { p: [Wl.x, y, z], s: 'w' } : null; }
    return null;
  },
  // ---- building the projector's pictures ----
  sprite(spikes) {
    const { cv, ctx, tex } = canvasTex(64, 64), g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.9)'); g.addColorStop(.45, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
    if (spikes) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(4, 31, 56, 2); ctx.fillRect(31, 4, 2, 56); }
    tex.needsUpdate = true; return tex;
  },
  quad(mat) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 3; return m; },
  // a flat picture lying on a surface: on the wall, right is -y and up is +z; on the ceiling, right is -y and up is +x (as seen from the beds)
  placeQuad(m, p, s, w, h, rot = 0, fwd = 0) {
    const R = [0, -1, 0], U = s === 'w' ? [0, 0, 1] : [-1, 0, 0], c = Math.cos(rot), sn = Math.sin(rot);
    const r = [R[0] * c + U[0] * sn, R[1] * c + U[1] * sn, R[2] * c + U[2] * sn], u = [U[0] * c - R[0] * sn, U[1] * c - R[1] * sn, U[2] * c - R[2] * sn];
    const off = s === 'w' ? [-.004 - fwd, 0, 0] : [0, 0, -.004 - fwd], a = m.geometry.attributes.position.array;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([i, j], q) => { for (let k = 0; k < 3; k++) a[q * 3 + k] = p[k] + off[k] + r[k] * i * w / 2 + u[k] * j * h / 2; });
    m.geometry.attributes.position.needsUpdate = true;
  },
  build(parent) {
    this.parent = parent; const names = Object.keys(SKY_STARS), R = mulberry32(4515);
    // stars, in a few size classes so the bright ones are bigger
    const classes = [[-9, .5, .2, true], [.5, 1.5, .155, true], [1.5, 2.5, .118, false], [2.5, 3.5, .088, false], [3.5, 9, .066, false]];
    this.groups = classes.map(([lo, hi, size, spk]) => ({ lo, hi, size, items: [], tex: this.sprite(spk) }));
    const add = (ra, dec, mag, col, tw, name) => { const g = this.groups.find(g => mag >= g.lo && mag < g.hi) || this.groups[4]; g.items.push({ ra, dec, mag, col: new THREE.Color(col || '#fff8ee'), tw, name, ph: R() * 7, f: 1.4 + R() * 2.6, f2: 3 + R() * 4 }); };
    for (const nm of names) { const [ra, dec, mag] = SKY_STARS[nm]; add(ra, dec, mag, SKY_COL[nm], 1, nm); }
    for (let i = 0; i < 650; i++) add(R() * 24, Math.asin(R() * 2 - 1) * 180 / Math.PI, 3.6 + R() * 1.6, R() < .2 ? '#ffe6cc' : R() < .3 ? '#dfe8ff' : '#fff8ee', 1, null);   // decorative faint ones
    for (const g of this.groups) {
      const n = g.items.length, geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
      g.mat = new THREE.PointsMaterial({ size: g.size, map: g.tex, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, sizeAttenuation: true });
      g.pts = new THREE.Points(geo, g.mat); g.pts.frustumCulled = false; g.pts.renderOrder = 4; parent.add(g.pts);
    }
    // planets: steady, coloured, no twinkle
    this.planetDefs = { Venus: ['#ffffff', .23], Jupiter: ['#fff0d2', .2], Saturn: ['#ffe2a6', .16], Mars: ['#ff9a68', .16] };
    { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(12), 3));
      this.pMat = new THREE.PointsMaterial({ size: .2, map: this.sprite(false), vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      this.pPts = new THREE.Points(geo, this.pMat); this.pPts.frustumCulled = false; this.pPts.renderOrder = 4; parent.add(this.pPts); }
    // fuzzy galaxy and nebula
    this.fuzz = SKY_FUZZ.map(([n, ra, dec, col]) => { const { ctx, tex } = canvasTex(64, 64), g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.35, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64); tex.needsUpdate = true;
      const m = this.quad(new THREE.MeshBasicMaterial({ map: tex, color: col, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); parent.add(m); return { n, ra, dec, m }; });
    // constellation lines, drawn along the sky's curve so they bend round the corner of wall and ceiling
    this.SUB = 6; this.segs = [];
    for (const c of SKY_CONST) { c.stars = new Set(); c.seg0 = this.segs.length; for (const chain of c.l.split('|')) { const st = chain.split('>'); st.forEach(s => c.stars.add(s)); for (let i = 0; i + 1 < st.length; i++) this.segs.push({ a: st[i], b: st[i + 1], c: c.k }); } c.seg1 = this.segs.length; }
    const nv = this.segs.length * this.SUB * 2, lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(nv * 3), 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(nv * 3), 3));
    this.lMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    this.lines = new THREE.LineSegments(lg, this.lMat); this.lines.frustumCulled = false; this.lines.renderOrder = 3; parent.add(this.lines);
    // the Moon, with its real phase
    { const { cv, ctx, tex } = canvasTex(128, 128); this.moonCv = { cv, ctx, tex }; this.moonM = this.quad(new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); parent.add(this.moonM); }
    // a name label for the constellation being talked about
    { const { cv, ctx, tex } = canvasTex(512, 96); this.lab = { cv, ctx, tex, txt: '' }; this.labM = this.quad(new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); parent.add(this.labM); }
    // shooting stars
    { const { ctx, tex } = canvasTex(256, 16), g = ctx.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.85, 'rgba(230,240,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,1)'); ctx.fillStyle = g; ctx.fillRect(0, 5, 256, 6); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(140, 3, 116, 10); tex.needsUpdate = true;
      this.shootPool = [0, 1, 2].map(() => { const m = this.quad(new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); m.visible = false; parent.add(m); return m; }); }
    // the sheep Gus always sees (an original little cartoon, projected in soft white light)
    { const { ctx, tex } = canvasTex(256, 192); this.drawSheep(ctx); tex.needsUpdate = true;
      this.sheepM = this.quad(new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); this.sheepM.visible = false; parent.add(this.sheepM); }
    // Wendell's laser pointer: a little red dot, and a faint beam through the dark
    { const { ctx, tex } = canvasTex(64, 64), g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,240,240,1)'); g.addColorStop(.15, 'rgba(255,40,40,1)'); g.addColorStop(.45, 'rgba(255,0,0,.35)'); g.addColorStop(1, 'rgba(255,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64); tex.needsUpdate = true;
      this.dotM = this.quad(new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); this.dotM.visible = false; this.dotM.renderOrder = 6; parent.add(this.dotM);
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3));
      this.beam = new THREE.Line(bg, new THREE.LineBasicMaterial({ color: '#ff2a2a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); this.beam.frustumCulled = false; this.beam.visible = false; parent.add(this.beam); }
    this.recompute();
  },
  drawSheep(c) {
    c.clearRect(0, 0, 256, 192); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineCap = 'round';
    // legs
    for (const x of [92, 116, 150, 172]) { c.beginPath(); c.moveTo(x, 120); c.lineTo(x + (x < 130 ? -6 : 6), 158); c.stroke(); }
    // fluffy cloud body
    c.fillStyle = 'rgba(255,255,255,.85)';
    for (const [x, y, r] of [[96, 96, 30], [128, 80, 34], [162, 92, 30], [176, 114, 24], [140, 120, 30], [104, 120, 26], [124, 104, 34]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    // face, ear and a happy sleepy eye
    c.fillStyle = 'rgba(150,150,190,.9)'; c.beginPath(); c.ellipse(208, 92, 22, 17, -.25, 0, 7); c.fill();
    c.beginPath(); c.ellipse(194, 72, 11, 6, -.9, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3.5; c.beginPath(); c.arc(212, 88, 6, Math.PI * .1, Math.PI * .9); c.stroke();
    c.beginPath(); c.arc(220, 100, 5, Math.PI * .1, Math.PI * .8); c.stroke();
    // a little puff of a tail and some motion lines
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(62, 92, 12, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 4; for (const y of [70, 96, 122]) { c.beginPath(); c.moveTo(8, y); c.lineTo(38, y); c.stroke(); }
  },
  drawMoon(ph) {
    const { ctx: c, tex } = this.moonCv, r = 54, x = 64, y = 64; c.clearRect(0, 0, 128, 128);
    const glow = c.createRadialGradient(x, y, r * .8, x, y, 64); glow.addColorStop(0, 'rgba(255,250,230,.25)'); glow.addColorStop(1, 'rgba(255,250,230,0)'); c.fillStyle = glow; c.fillRect(0, 0, 128, 128);
    c.fillStyle = 'rgba(70,75,100,.35)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.save(); c.translate(x, y); if (!ph.waxing) c.scale(-1, 1);
    const k = ph.lit, rx = r * Math.abs(1 - 2 * k);
    c.fillStyle = '#fbf5df'; c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false); c.ellipse(0, 0, Math.max(.1, rx), r, 0, Math.PI / 2, -Math.PI / 2, k < .5); c.fill();
    c.fillStyle = 'rgba(180,175,160,.35)'; for (const [a, b, s] of [[-14, -18, 10], [12, 8, 8], [-4, 22, 6], [20, -20, 5]]) { c.beginPath(); c.arc(a, b, s, 0, 7); c.fill(); }
    c.restore(); tex.needsUpdate = true;
  },
  // ---- the sky right now ----
  recompute(ms = this.testMs || Date.now()) {
    const jd = this.jd(ms), lst = this.lst(jd); this.lastCalc = performance.now(); this.lstNow = lst;
    this.pos = {};
    for (const g of this.groups) {
      const pa = g.pts.geometry.attributes.position.array;
      g.items.forEach((s, i) => { const d = this.dirRD(s.ra, s.dec, lst), pr = d[2] > -.02 ? this.project(d) : null; s.alt = Math.asin(Math.max(-1, Math.min(1, d[2]))) * 180 / Math.PI; s.vis = !!pr;
        if (pr) { const o = pr.s === 'w' ? [-.006, 0, 0] : [0, 0, -.006]; pa[i * 3] = pr.p[0] + o[0]; pa[i * 3 + 1] = pr.p[1] + o[1]; pa[i * 3 + 2] = pr.p[2] + o[2]; s.p = pr; } else { pa[i * 3] = 6.5; pa[i * 3 + 1] = 1.6; pa[i * 3 + 2] = 2.0; }
        if (s.name) this.pos[s.name] = { d, pr, alt: s.alt }; });
      g.pts.geometry.attributes.position.needsUpdate = true;
    }
    // constellation lines
    const la = this.lines.geometry.attributes.position.array; this.lineOn = new Float32Array(this.segs.length * this.SUB);
    this.segs.forEach((sg, si) => {
      const A = this.pos[sg.a], B = this.pos[sg.b];
      for (let k = 0; k < this.SUB; k++) {
        const vi = (si * this.SUB + k) * 6; let ok = false;
        if (A && B) { const lerp = t => { const v = [A.d[0] + (B.d[0] - A.d[0]) * t, A.d[1] + (B.d[1] - A.d[1]) * t, A.d[2] + (B.d[2] - A.d[2]) * t], l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
          const p1 = this.project(lerp(k / this.SUB)), p2 = this.project(lerp((k + 1) / this.SUB));
          if (p1 && p2 && p1.s === p2.s) { const o = p1.s === 'w' ? [-.008, 0, 0] : [0, 0, -.008]; for (let q = 0; q < 3; q++) { la[vi + q] = p1.p[q] + o[q]; la[vi + 3 + q] = p2.p[q] + o[q]; } ok = true; } }
        if (!ok) for (let q = 0; q < 6; q++) la[vi + q] = 0;
        this.lineOn[si * this.SUB + k] = ok ? 1 : 0;
      }
    });
    this.lines.geometry.attributes.position.needsUpdate = true;
    // Moon and planets
    const B = this.bodies(jd); this.now = B;
    const pp = this.pPts.geometry.attributes.position.array, pc = this.pPts.geometry.attributes.color.array; this.planetsNow = [];
    Object.keys(this.planetDefs).forEach((nm, i) => {
      const [ra, dec] = B.planets[nm], d = this.dirRD(ra, dec, this.lstNow), pr = d[2] > 0 ? this.project(d) : null, alt = Math.asin(d[2]) * 180 / Math.PI;
      if (pr) { const o = pr.s === 'w' ? [-.006, 0, 0] : [0, 0, -.006]; for (let q = 0; q < 3; q++) pp[i * 3 + q] = pr.p[q] + o[q]; const c = new THREE.Color(this.planetDefs[nm][0]); pc[i * 3] = c.r * 1.3; pc[i * 3 + 1] = c.g * 1.3; pc[i * 3 + 2] = c.b * 1.3; }
      else { pc[i * 3] = pc[i * 3 + 1] = pc[i * 3 + 2] = 0; }
      this.planetsNow.push({ name: nm, alt, pr });
    });
    this.pPts.geometry.attributes.position.needsUpdate = true; this.pPts.geometry.attributes.color.needsUpdate = true;
    { const d = this.dirRD(B.moon[0], B.moon[1], this.lstNow), pr = d[2] > 0 ? this.project(d) : null; this.moonNow = { pr, alt: Math.asin(d[2]) * 180 / Math.PI, phase: B.phase };
      if (!this.moonPh || Math.abs(this.moonPh - B.phase.el) > 1.5) { this.moonPh = B.phase.el; this.drawMoon(B.phase); }
      this.moonM.visible = !!pr && B.phase.lit > .02; if (pr) this.placeQuad(this.moonM, pr.p, pr.s, .17, .17, 0, .004); }
    for (const f of this.fuzz) { const d = this.dirRD(f.ra, f.dec, this.lstNow), pr = d[2] > 0 ? this.project(d) : null; f.m.visible = !!pr; if (pr) this.placeQuad(f.m, pr.p, pr.s, f.n.startsWith('Andromeda') ? .2 : .1, f.n.startsWith('Andromeda') ? .08 : .1, .6); }
    if (this.hl) this.showLabel(this.hl);
  },
  // the constellations you can see on the projection now, best placed first
  visible() {
    if (performance.now() - this.lastCalc > 15000) this.recompute();
    const out = [];
    for (const c of SKY_CONST) {
      const pts = [...c.stars].map(s => this.pos[s]).filter(Boolean), on = pts.filter(p => p.pr).length;
      if (on < Math.max(2, pts.length * .75)) continue;
      const cen = this.centre(c.k); if (!cen) continue;
      out.push({ k: c.k, n: c.n, s: cen.s, p: cen.p, alt: cen.alt, score: (cen.s === 'w' ? 2 : 1) + cen.alt / 90 });
    }
    return out.sort((a, b) => b.score - a.score);
  },
  centre(k) {
    const c = SKY_CONST.find(c => c.k === k); if (!c) return null; let v = [0, 0, 0];
    for (const s of c.stars) { const P = this.pos[s]; if (P) for (let q = 0; q < 3; q++) v[q] += P.d[q]; }
    const l = Math.hypot(...v); if (!l) return null; v = v.map(x => x / l); const pr = this.project(v);
    return pr ? { ...pr, alt: Math.asin(v[2]) * 180 / Math.PI, d: v } : null;
  },
  starAt(name) { const P = this.pos[name]; return P && P.pr ? P.pr : null; },
  // light up one constellation's lines and put its name beside it
  highlight(k) { this.hl = k; if (k) this.showLabel(k); },
  showLabel(k) {
    const c = SKY_CONST.find(c => c.k === k), cen = c && this.centre(k); if (!cen) { this.labM.visible = false; return; }
    const L = this.lab; if (L.txt !== c.n) { L.txt = c.n; const x = L.ctx; x.clearRect(0, 0, 512, 96); x.font = '600 54px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(190,210,255,.95)'; x.fillText(c.n, 256, 50); L.tex.needsUpdate = true; }
    // put the name just below the figure
    let lo = Infinity, best = null; for (const s of c.stars) { const P = this.pos[s]; if (P && P.pr && P.pr.s === cen.s) { const v = cen.s === 'w' ? P.pr.p[2] : P.pr.p[0]; if (v < lo) { lo = v; best = P.pr.p; } } }
    const p = [...cen.p]; if (best) { if (cen.s === 'w') p[2] = Math.max(this.WALL.z0 + .1, lo - .1); else p[0] = Math.max(this.CEIL.x0 + .1, lo - .1); }
    this.labM.visible = true; this.placeQuad(this.labM, p, cen.s, .5, .094, 0, .002);
  },
  labelPlanet(nm) {
    const P = this.planetsNow.find(p => p.name === nm); if (!P || !P.pr) return;
    const L = this.lab; if (L.txt !== nm) { L.txt = nm; const x = L.ctx; x.clearRect(0, 0, 512, 96); x.font = '600 54px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(255,225,190,.95)'; x.fillText(nm, 256, 50); L.tex.needsUpdate = true; }
    const p = [...P.pr.p]; if (P.pr.s === 'w') p[2] -= .14; else p[0] -= .14; this.labM.visible = true; this.placeQuad(this.labM, p, P.pr.s, .4, .075, 0, .002); this.hl = '@' + nm;
  },
  clear() { this.hl = null; this.laserOff(); },
  // ---- shooting stars ----
  shoot(wall) {
    const m = this.shootPool.find(m => !m.visible); if (!m) return;
    const onWall = wall || Math.random() < .65, W = this.WALL, Cl = this.CEIL;
    const p = onWall ? [W.x, W.y0 + .4 + Math.random() * (W.y1 - W.y0 - .8), 1.7 + Math.random() * .75] : [6.0 + Math.random() * 2.2, Cl.y0 + .5 + Math.random() * 2, Cl.z];
    const a = onWall ? (Math.random() < .5 ? -1 : 1) : 0, dir = onWall ? [0, a * (.7 + Math.random() * .4), -(.35 + Math.random() * .5)] : [Math.random() - .5, Math.random() - .5, 0];
    const l = Math.hypot(...dir); this.shoots.push({ m, s: onWall ? 'w' : 'c', p, dir: dir.map(x => x / l), age: 0, life: .65 + Math.random() * .35 }); m.visible = true;
  },
  shower(date = new Date()) {
    for (const s of SKY_SHOWERS) { const peak = new Date(date.getFullYear(), s[1] - 1, s[2]); const days = Math.abs(date - peak) / 864e5; if (days <= 2) return { name: s[0], from: s[3], busy: s[4], peak: days < 1 }; }
    return null;
  },
  // ---- the cartoon sheep (only ever when Gus sees one) ----
  flySheep() { this.sheep = { age: 0, life: 6.5, dir: Math.random() < .5 ? 1 : -1 }; this.sheepM.visible = true; },
  // ---- Wendell's laser pointer: from the tip of the pointer to a moving red dot ----
  laserTo(targets, from) { this.laser = { targets: targets.filter(Boolean), i: 0, t: 0, from, cur: null }; this.dotM.visible = this.beam.visible = this.laser.targets.length > 0; },
  laserOff() { this.laser = null; if (typeof WEN !== 'undefined' && WEN && WEN.eyeLook === this.eyeV) WEN.eyeLook = null; this.dotM.visible = this.beam.visible = false; },
  // ---- every frame ----
  update(dt, t, k) {
    this.k = k; const on = k > .01;
    for (const g of this.groups) { g.pts.visible = on; g.mat.opacity = k; }
    this.pPts.visible = on; this.pMat.opacity = k; this.lines.visible = on; this.labM.visible = on && !!this.hl;
    if (!on) { for (const m of this.shootPool) m.visible = false; this.shoots.length = 0; this.sheepM.visible = false; this.sheep = null; this.dotM.visible = this.beam.visible = false; return; }
    if (performance.now() - this.lastCalc > 20000) this.recompute();
    // twinkle: stars shimmer, more so near the horizon
    for (const g of this.groups) {
      const ca = g.pts.geometry.attributes.color.array;
      g.items.forEach((s, i) => {
        let b = 0; if (s.vis) { const low = 1 - Math.max(0, s.alt) / 90, tw = .16 + .42 * low * low, w = .5 + .25 * Math.sin(t * s.f + s.ph) + .25 * Math.sin(t * s.f2 * 1.7 + s.ph * 2.3); b = (s.name ? Math.max(.42, 1.25 - .17 * s.mag) : .2 + .1 * (5.2 - s.mag)) * (1 - tw * w); }
        ca[i * 3] = s.col.r * b; ca[i * 3 + 1] = s.col.g * b; ca[i * 3 + 2] = s.col.b * b;
      });
      g.pts.geometry.attributes.color.needsUpdate = true;
    }
    // lines: faint everywhere, bright for the one being talked about
    this.hlK += ((this.hl && !this.hl.startsWith('@') ? 1 : 0) - this.hlK) * (1 - Math.exp(-dt * 3)); this.lMat.opacity = k;
    const lc = this.lines.geometry.attributes.color.array;
    this.segs.forEach((sg, si) => { const hi = sg.c === this.hl, v = hi ? .2 + .8 * this.hlK : .2 * (1 - .55 * this.hlK); for (let q = 0; q < this.SUB; q++) { const vi = (si * this.SUB + q) * 6, on2 = this.lineOn[si * this.SUB + q]; for (let z = 0; z < 2; z++) { lc[vi + z * 3] = .45 * v * on2; lc[vi + z * 3 + 1] = .62 * v * on2; lc[vi + z * 3 + 2] = 1 * v * on2; } } });
    this.lines.geometry.attributes.color.needsUpdate = true;
    this.labM.material.opacity = k * (this.hl ? Math.max(.3, this.hlK) : 0); this.moonM.material.opacity = k; for (const f of this.fuzz) f.m.material.opacity = k * .7;
    // shooting stars: now and then, and lots during a meteor shower
    this.nextShoot -= dt;
    if (this.nextShoot <= 0) { const sh = this.shower(); this.shoot(); this.nextShoot = sh ? (sh.peak ? 4 : 8) / sh.busy * (.6 + Math.random()) : 25 + Math.random() * 40; }
    for (let i = this.shoots.length - 1; i >= 0; i--) {
      const s = this.shoots[i]; s.age += dt; const f = s.age / s.life;
      if (f >= 1) { s.m.visible = false; this.shoots.splice(i, 1); continue; }
      const len = Math.min(.55, s.age * 2.4), head = s.p.map((v, q) => v + s.dir[q] * s.age * 2.4), mid = head.map((v, q) => v - s.dir[q] * len / 2);
      const ang = s.s === 'w' ? Math.atan2(s.dir[2], -s.dir[1]) : Math.atan2(-s.dir[0], -s.dir[1]);
      this.placeQuad(s.m, mid, s.s, Math.max(.02, len), .02, ang, .003); s.m.material.opacity = k * Math.sin(Math.min(1, f * 1.2) * Math.PI);
    }
    // the sheep bounds gently across the back wall, as if jumping a fence
    if (this.sheep) {
      const S = this.sheep; S.age += dt; const f = S.age / S.life;
      if (f >= 1) { this.sheep = null; this.sheepM.visible = false; }
      else { const W = this.WALL, y = S.dir > 0 ? W.y1 - .2 - f * (W.y1 - W.y0 - .4) : W.y0 + .2 + f * (W.y1 - W.y0 - .4), z = 1.75 + Math.abs(Math.sin(f * Math.PI * 3)) * .35;
        this.placeQuad(this.sheepM, [W.x, y, z], 'w', .44 * S.dir, .33, Math.cos(f * Math.PI * 6) * .12, .005); this.sheepM.material.opacity = k * Math.min(1, f * 6, (1 - f) * 6) * .9; }
    }
    // the laser dot hops from star to star, with a tiny wobble from Wendell's hand
    if (this.laser && this.laser.targets.length) {
      const L = this.laser; L.t += dt; const T = L.targets, segT = .75;
      if (L.t > segT) { L.t = 0; L.i = (L.i + 1) % T.length; }
      const A = T[L.i], B = T[(L.i + 1) % T.length], e = Math.min(1, L.t / (segT * .6)), ee = e * e * (3 - 2 * e);
      let p, s = A.s; if (A.s === B.s && T.length > 1) p = A.p.map((v, q) => v + (B.p[q] - v) * ee); else p = (ee > .5 && T.length > 1 ? B : A).p, s = (ee > .5 && T.length > 1 ? B : A).s;
      const wob = [Math.sin(t * 7.3) * .006, Math.sin(t * 5.1 + 1) * .006];
      const pp = s === 'w' ? [p[0], p[1] + wob[0], p[2] + wob[1]] : [p[0] + wob[1], p[1] + wob[0], p[2]];
      this.placeQuad(this.dotM, pp, s, .07, .07, 0, .006); this.dotM.material.opacity = 1; this.dotM.visible = true;
      if (typeof WEN !== 'undefined' && WEN) WEN.eyeLook = (this.eyeV || (this.eyeV = new THREE.Vector3())).set(pp[0], pp[1], pp[2]);   // his eyes follow the dot
      const from = L.from && L.from(); if (from) { const ba = this.beam.geometry.attributes.position.array; ba.set([from.x, from.y, from.z, pp[0], pp[1], pp[2]]); this.beam.geometry.attributes.position.needsUpdate = true; this.beam.material.opacity = .22 + .06 * Math.sin(t * 9); this.beam.visible = true; }
    }
  }
};
