// ============================================================================
// THE SOLAR SYSTEM chart (for the pull-down chart): drawn here from real numbers, nothing made up.
// Orbits: JPL "Approximate Positions of the Planets", Table 1 (Keplerian elements, J2000, valid 1800-2050):
//   a (AU), e, longitude of perihelion (deg), mean longitude L (deg) and its rate (deg per century).
// Sizes, distances and years: NASA Planetary Fact Sheet (mean diameter in km, mean distance from the Sun in
// millions of km, orbital period in days).
// The two orbit maps are each drawn to scale, as seen from above the Sun's north pole (planets go round
// anticlockwise), with every planet where it really is on the day the chart is printed.
// ============================================================================
const PLANETS = [
  //  name       a AU         e            peri deg       L deg          L rate/cy         diam km   dist Mkm  period days  type            colour     colour 2
  ['Mercury', 0.38709927, 0.20563593, 77.45779628, 252.25032350, 149472.67411175, 4879, 57.9, 88.0, 'rocky', '#A8A29A', '#77716B'],
  ['Venus', 0.72333566, 0.00677672, 131.60246718, 181.97909950, 58517.81538729, 12104, 108.2, 224.7, 'rocky', '#E9D6A2', '#C9AE6E'],
  ['Earth', 1.00000261, 0.01671123, 102.93768193, 100.46457166, 35999.37244981, 12756, 149.6, 365.2, 'rocky', '#3D7BD9', '#2E9E57'],
  ['Mars', 1.52371034, 0.09339410, -23.94362959, -4.55343205, 19140.30268499, 6792, 228.0, 687.0, 'rocky', '#D2603A', '#9C3D22'],
  ['Jupiter', 5.20288700, 0.04838624, 14.72847983, 34.39644051, 3034.74612775, 142984, 778.5, 4331, 'gas giant', '#D9B48A', '#A9774E'],
  ['Saturn', 9.53667594, 0.05386179, 92.59887831, 49.95424423, 1222.49362201, 120536, 1432.0, 10747, 'gas giant', '#E6CF95', '#C4A766'],
  ['Uranus', 19.18916464, 0.04725744, 170.95427630, 313.23810451, 428.48202785, 51118, 2867.0, 30589, 'ice giant', '#A6DDE3', '#7FC3CC'],
  ['Neptune', 30.06992276, 0.00859048, 44.96476227, -55.12002969, 218.45945325, 49528, 4515.0, 59800, 'ice giant', '#3E66D6', '#2A49A8']
];
const SUN_DIAM_KM = 1392700;
const SOLAR_SPOTS = {};      // where things are on the chart (u across, v down), for the pointer
// where a planet is on a given day: (x, y) in AU, x toward the March equinox direction, seen from the north
function planetXY(P, date) {
  const T = (date.getTime() / 86400000 + 2440587.5 - 2451545.0) / 36525, [, a, e, peri, L0, Lr] = P, rad = Math.PI / 180;
  let M = ((L0 + Lr * T - peri) % 360 + 540) % 360 - 180; M *= rad;
  let E = M + e * Math.sin(M); for (let i = 0; i < 8; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xv = a * (Math.cos(E) - e), yv = a * Math.sqrt(1 - e * e) * Math.sin(E), w = peri * rad;
  return [xv * Math.cos(w) - yv * Math.sin(w), xv * Math.sin(w) + yv * Math.cos(w)];
}
// the orbit itself: an ellipse with the Sun at one focus, as points in AU
function orbitPath(P, n = 240) {
  const [, a, e, peri] = P, w = peri * Math.PI / 180, b = a * Math.sqrt(1 - e * e), out = [];
  for (let i = 0; i <= n; i++) { const E = i / n * Math.PI * 2, xv = a * (Math.cos(E) - e), yv = b * Math.sin(E); out.push([xv * Math.cos(w) - yv * Math.sin(w), xv * Math.sin(w) + yv * Math.cos(w)]); }
  return out;
}
function drawPlanetBall(c, P, x, y, r) {
  const [name] = P, col = P[10], col2 = P[11];
  c.save();
  if (name === 'Saturn') {   // the rings behind
    c.strokeStyle = 'rgba(226,205,150,.85)'; c.lineWidth = Math.max(1, r * .28); c.beginPath(); c.ellipse(x, y, r * 2.15, r * .62, -.35, Math.PI, Math.PI * 2); c.stroke();
  }
  const g = c.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col2);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  if ((name === 'Jupiter' || name === 'Saturn') && r > 6) {     // cloud bands
    c.save(); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.clip(); c.globalAlpha = .35;
    for (let k = -3; k <= 3; k++) { c.fillStyle = k % 2 ? col2 : '#F3E7D0'; c.fillRect(x - r, y + k * r * .27 - r * .06, r * 2, r * .12); }
    if (name === 'Jupiter') { c.globalAlpha = .8; c.fillStyle = '#B5523A'; c.beginPath(); c.ellipse(x + r * .35, y + r * .32, r * .2, r * .11, 0, 0, Math.PI * 2); c.fill(); }
    c.restore();
  }
  if (name === 'Earth' && r > 5) { c.save(); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.clip(); c.fillStyle = '#2E9E57'; c.beginPath(); c.ellipse(x - r * .3, y - r * .1, r * .35, r * .5, .5, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(x + r * .4, y + r * .25, r * .3, r * .25, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
  if (name === 'Saturn') { c.strokeStyle = 'rgba(226,205,150,.9)'; c.lineWidth = Math.max(1, r * .28); c.beginPath(); c.ellipse(x, y, r * 2.15, r * .62, -.35, 0, Math.PI); c.stroke(); }
  if (name === 'Uranus' && r > 6) { c.strokeStyle = 'rgba(200,235,240,.5)'; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y, r * .45, r * 1.7, .1, 0, Math.PI * 2); c.stroke(); }
  c.restore();
}
function drawSolarChart(c, W, H, date = new Date()) {
  const font = (w, px, f = 'Georgia, "Times New Roman", serif') => `${w} ${px}px ${f}`, sans = 'system-ui, "Segoe UI", Arial, sans-serif';
  // the sheet: deep night blue with a soft glow, and a scatter of stars (stars only, nothing that looks like a planet)
  const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0B1530'); bg.addColorStop(1, '#101B3D'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 520; i++) { c.fillStyle = `rgba(255,255,255,${.15 + rnd() * .4})`; c.fillRect(rnd() * W, rnd() * H, rnd() < .9 ? 1.4 : 2.4, rnd() < .9 ? 1.4 : 2.4); }
  // title
  c.textAlign = 'center'; c.fillStyle = '#FFF4D6'; c.font = font('700', 88); c.fillText('THE SOLAR SYSTEM', W / 2, 104);
  c.fillStyle = '#C9D4F2'; c.font = font('italic 400', 34); c.fillText('The Sun and its eight planets', W / 2, 150);
  // ---- two orbit maps, each to scale ----
  const panels = [
    { x: 40, y: 182, w: 970, h: 760, title: 'The inner planets', scaleAU: 1.72, list: PLANETS.slice(0, 4), belt: false },
    { x: W - 1010, y: 182, w: 970, h: 760, title: 'The outer planets', scaleAU: 31.2, list: PLANETS.slice(4), belt: true }
  ];
  for (const pn of panels) {
    c.save(); c.fillStyle = 'rgba(255,255,255,.04)'; c.strokeStyle = 'rgba(201,212,242,.35)'; c.lineWidth = 2;
    c.beginPath(); c.roundRect(pn.x, pn.y, pn.w, pn.h, 18); c.fill(); c.stroke();
    c.fillStyle = '#FFF4D6'; c.font = font('700', 38); c.textAlign = 'left'; c.fillText(pn.title, pn.x + 26, pn.y + 52);
    c.fillStyle = '#AEB9DA'; c.font = font('400', 22, sans); c.fillText('orbits drawn to scale, seen from above', pn.x + 26, pn.y + 84);
    const cx = pn.x + pn.w / 2, cy = pn.y + pn.h / 2 + 34, R = Math.min(pn.w, pn.h - 90) / 2 - 18, k = R / pn.scaleAU, P2 = ([X, Y]) => [cx + X * k, cy - Y * k];
    const spot = (key, x, y) => { SOLAR_SPOTS[key] = [x / W, y / H]; };
    if (pn.belt) { spot('outer', cx, cy); const a = 2.7 * k * .7; spot('belt', cx - a, cy + a); } else { spot('inner', cx, cy); spot('sun', cx, cy); }
    c.beginPath(); c.rect(pn.x + 2, pn.y + 92, pn.w - 4, pn.h - 94); c.clip();
    if (pn.belt) {           // the asteroid belt, between Mars and Jupiter (about 2.2 to 3.2 AU)
      for (let i = 0; i < 900; i++) { const ang = rnd() * Math.PI * 2, rr = (2.2 + rnd() * 1.0) * k; c.fillStyle = `rgba(190,180,160,${.35 + rnd() * .4})`; c.fillRect(cx + Math.cos(ang) * rr, cy - Math.sin(ang) * rr, 1.6, 1.6); }
      // the four inner orbits, tiny at this scale
      for (const Pi of PLANETS.slice(0, 4)) { c.strokeStyle = 'rgba(201,212,242,.45)'; c.lineWidth = 1; c.beginPath(); orbitPath(Pi).forEach((q, i) => { const [x, y] = P2(q); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
    }
    // the Sun
    const sr = pn.belt ? 7 : 16, sg = c.createRadialGradient(cx, cy, 1, cx, cy, sr * 3); sg.addColorStop(0, '#FFF6C9'); sg.addColorStop(.35, '#FFD45A'); sg.addColorStop(1, 'rgba(255,170,40,0)');
    c.fillStyle = sg; c.beginPath(); c.arc(cx, cy, sr * 3, 0, Math.PI * 2); c.fill(); c.fillStyle = '#FFE27A'; c.beginPath(); c.arc(cx, cy, sr, 0, Math.PI * 2); c.fill();
    if (!pn.belt) { c.fillStyle = '#FFE9A8'; c.font = font('700', 24, sans); c.textAlign = 'left'; c.fillText('Sun', cx + sr + 6, cy - sr - 4); }
    for (const P of pn.list) {
      c.strokeStyle = P[10]; c.globalAlpha = .8; c.lineWidth = 2.5; c.beginPath(); orbitPath(P).forEach((q, i) => { const [x, y] = P2(q); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); c.globalAlpha = 1;
      const [x, y] = P2(planetXY(P, date)), r = pn.belt ? 13 : 11; spot(P[0].toLowerCase(), x, y);
      drawPlanetBall(c, P, x, y, r);
      // the label, pushed outward from the Sun so it never sits on an orbit line
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, lx = x + dx / d * (r + 30), ly = y + dy / d * (r + 30) + 10;
      c.font = font('700', 30, sans); c.textAlign = dx >= 0 ? 'left' : 'right'; c.lineWidth = 6; c.strokeStyle = 'rgba(11,21,48,.85)'; c.strokeText(P[0], lx - (dx >= 0 ? 6 : -6), ly); c.fillStyle = '#FFFFFF'; c.fillText(P[0], lx - (dx >= 0 ? 6 : -6), ly);
    }
    if (pn.belt) {        // little labels out in the corner, with lines to what they name
      const tag = (txt, tx, ty, px, py) => { c.strokeStyle = 'rgba(217,207,184,.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(tx + 4, ty - 8); c.lineTo(px, py); c.stroke();
        c.fillStyle = '#D9CFB8'; c.font = font('italic 400', 22, sans); c.textAlign = 'right'; c.fillText(txt, tx, ty); };
      tag('the Sun, and the inner planets', pn.x + 330, pn.y + pn.h - 70, cx - 1.6 * k * .7, cy + 1.6 * k * .7);
      tag('the asteroid belt', pn.x + 250, pn.y + pn.h - 30, cx - 2.7 * k * .7, cy + 2.7 * k * .7);
    }
    // which way they go round
    c.strokeStyle = '#C9D4F2'; c.fillStyle = '#C9D4F2'; c.lineWidth = 2.5; const ar = R * .96, a0 = -.95, a1 = -.62;
    c.beginPath(); c.arc(cx, cy, ar, -a0, -a1, true); c.stroke(); const ex = cx + Math.cos(a1) * ar, ey = cy - Math.sin(a1) * ar;
    c.save(); c.translate(ex, ey); c.rotate(-a1 - Math.PI); c.beginPath(); c.moveTo(0, 0); c.lineTo(14, -8); c.lineTo(14, 8); c.closePath(); c.fill(); c.restore();
    c.restore();
  }
  // ---- sizes, to scale ----
  const sy = 960, sh = 300, base = sy + 170;
  c.fillStyle = '#FFF4D6'; c.font = font('700', 34); c.textAlign = 'left'; c.fillText('Their sizes, to scale', 360, sy + 40);
  const pxPerKm = 120 / 142984;     // Jupiter 240 px across
  const sunR = SUN_DIAM_KM / 2 * pxPerKm, sg2 = c.createRadialGradient(-sunR + 300, base, sunR * .6, -sunR + 300, base, sunR);
  c.save(); c.beginPath(); c.rect(0, sy + 4, W, sh - 8); c.clip();
  sg2.addColorStop(0, '#FFD45A'); sg2.addColorStop(1, '#FFB52E'); c.fillStyle = sg2; c.beginPath(); c.arc(-sunR + 300, base, sunR, 0, Math.PI * 2); c.fill(); c.restore();
  c.fillStyle = '#5A3500'; c.font = font('700', 30, sans); c.textAlign = 'center'; c.fillText('Sun', 205, base - 6);
  c.font = font('400', 20, sans); c.fillText('(only its edge', 205, base + 22); c.fillText('fits here!)', 205, base + 46);
  const at = [390, 505, 615, 720, 900, 1260, 1580, 1740]; SOLAR_SPOTS.sizes = [600 / W, base / H]; SOLAR_SPOTS.size_sun = [200 / W, base / H];
  PLANETS.forEach((P, i) => {
    const r = Math.max(2, P[6] / 2 * pxPerKm), x = at[i];
    drawPlanetBall(c, P, x, base, r); SOLAR_SPOTS['size_' + P[0].toLowerCase()] = [x / W, base / H];
    c.fillStyle = '#FFFFFF'; c.font = font('700', 25, sans); c.textAlign = 'center'; c.fillText(P[0], x, base + Math.max(r, 20) + 34);
  });
  // ---- the facts table ----
  SOLAR_SPOTS.table = [.5, (sy + sh + 110) / H];
  const ty = sy + sh + 14, rows = ['Planet', 'Kind', 'Distance from the Sun', 'One trip around the Sun', 'Across'], cw = (W - 80 - 300) / 8;
  c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.roundRect(40, ty - 8, W - 80, 232, 14); c.fill();
  c.textAlign = 'left'; c.fillStyle = '#AEB9DA'; c.font = font('700', 21, sans);
  rows.slice(1).forEach((r, i) => c.fillText(r, 58, ty + 68 + i * 44));
  PLANETS.forEach((P, i) => {
    const cx = 340 + cw * i + cw / 2, yrs = P[8] / 365.25;
    c.textAlign = 'center'; c.fillStyle = P[10] === '#3E66D6' ? '#8FA9F2' : P[10]; c.font = font('700', 27, sans); c.fillText(P[0], cx, ty + 26);
    c.fillStyle = '#FFFFFF'; c.font = font('400', 22, sans);
    c.fillText(P[9], cx, ty + 68);
    c.fillText(`${P[7].toLocaleString('en-CA', { maximumFractionDigits: 1, minimumFractionDigits: P[7] < 1000 ? 1 : 0 })} million km`, cx, ty + 112);
    c.fillText(P[8] < 1000 ? `${Math.round(P[8])} days` : `${yrs.toFixed(1)} years`, cx, ty + 156);
    c.fillText(`${P[6].toLocaleString('en-CA')} km`, cx, ty + 200);
  });
  // footer: what the orbit maps show
  c.textAlign = 'center'; c.fillStyle = '#AEB9DA'; c.font = font('italic 400', 20, sans);
  const d = date.toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' });
  c.fillText(`The planets are shown where they are on ${d}.  The orbit maps and the size row each use their own scale.  Sources: NASA Planetary Fact Sheet; NASA JPL orbital elements.`, W / 2, H - 20); if (0) c.fillText(`  Sources: NASA Planetary Fact Sheet; NASA JPL orbital elements.  Distances are averages.`, W / 2, H - 34);
}
