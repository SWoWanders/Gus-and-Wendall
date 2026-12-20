
// ============================================================================
// STORYBOOK ART. The pictures and pages in Wendell's three storybooks are painted right here, on canvases, in an
// old picture-book style: watercolour washes with brown ink lines on cream paper. Nothing is downloaded.
// Every picture is a little scene, 460 x 300, built from the characters below (each stands on y = 0, facing right).
// ============================================================================
const SB_INK = '#3B2A1E', SB_TAU = Math.PI * 2;
// Gus's crayon handwriting: the Candy Crayon font (fonts/CandyCrayon.ttf), loaded at the start so it is ready for the books
const SB_CRAYON = '"Candy Crayon", "Comic Sans MS", "Chalkboard", cursive';
try { const f = new FontFace('Candy Crayon', 'url(fonts/CandyCrayon.ttf)'); f.load().then(ff => document.fonts.add(ff)).catch(() => {}); } catch {}
let SB_GRAIN = null, sbK = 1;
function sbGrain() {
  if (SB_GRAIN) return SB_GRAIN; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), d = x.createImageData(128, 128); let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < d.data.length; i += 4) { const v = 185 + r() * 70; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); return (SB_GRAIN = c);
}
function sbRand(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
// a shape: a wash of colour (with a little paper grain and a darker edge where the paint pooled), then an ink line
function sbShape(c, path, fill, o = {}) {
  const lw = (o.lw || 2.3) / sbK;
  c.beginPath(); path(c);
  if (fill) {
    c.save(); c.globalAlpha = o.alpha ?? 1; c.fillStyle = fill; c.fill(); c.clip();
    c.globalAlpha = .24; c.globalCompositeOperation = 'multiply'; c.fillStyle = c.createPattern(sbGrain(), 'repeat'); c.fillRect(-3000, -3000, 6000, 6000);
    c.globalAlpha = .16; c.lineWidth = 7 / sbK; c.strokeStyle = '#000'; c.stroke();
    c.restore();
  }
  if (o.ink !== false) { c.save(); c.globalAlpha = o.inkA ?? 1; c.lineWidth = lw; c.strokeStyle = o.inkC || SB_INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); c.restore(); }
}
const sbE = (x, y, rx, ry, r = 0) => c => c.ellipse(x, y, Math.abs(rx), Math.abs(ry), r, 0, SB_TAU);
const sbC = (x, y, r) => c => c.arc(x, y, r, 0, SB_TAU);
const sbP = (pts, close = true) => c => { c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); if (close) c.closePath(); };
// a smooth closed (or open) curve through the points
const sbS = (pts, close = true) => c => {
  const n = pts.length, P = i => pts[close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  c.moveTo(P(0)[0], P(0)[1]);
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (close) c.closePath();
};
function sbLine(c, pts, w = 2.3, col = SB_INK, smooth = true) { c.save(); c.beginPath(); (smooth ? sbS(pts, false) : sbP(pts, false))(c); c.lineWidth = w / sbK; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.restore(); }
function sbDot(c, x, y, r, col = SB_INK) { c.beginPath(); c.arc(x, y, r, 0, SB_TAU); c.fillStyle = col; c.fill(); }
// draw a character: at (x, y) on the ground, scale s, facing right (or left with flip)
function sbAt(c, x, y, s, flip, f) { const k0 = sbK; c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); sbK = k0 * s; f(); c.restore(); sbK = k0; }
function sbEye(c, x, y, r = 2.6, shut = false) { if (shut) sbLine(c, [[x - r * 1.3, y - r * .2], [x, y + r * .6], [x + r * 1.3, y - r * .2]], 1.8); else { sbDot(c, x, y, r); sbDot(c, x + r * .35, y - r * .35, r * .32, '#fff'); } }
function sbZ(c, x, y, s = 1) { c.save(); c.fillStyle = SB_INK; c.font = `italic 700 ${16 * s}px Georgia, serif`; c.fillText('z', x, y); c.font = `italic 700 ${22 * s}px Georgia, serif`; c.fillText('z', x + 12 * s, y - 14 * s); c.font = `italic 700 ${28 * s}px Georgia, serif`; c.fillText('Z', x + 26 * s, y - 32 * s); c.restore(); }

// ---------------- backgrounds ----------------
function sbSky(c, kind = 'day') {
  const G = { day: ['#B9DCEF', '#F6F0DA'], dusk: ['#E9A46F', '#F6E1B4'], night: ['#18224A', '#3E4A7C'], winter: ['#CFDAE3', '#F1F1EC'], warm: ['#F2D9A8', '#F7EBCF'] }[kind] || ['#B9DCEF', '#F6F0DA'];
  const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, G[0]); g.addColorStop(1, G[1]); c.fillStyle = g; c.fillRect(0, 0, 460, 300);
  c.save(); c.globalAlpha = .2; c.globalCompositeOperation = 'multiply'; c.fillStyle = c.createPattern(sbGrain(), 'repeat'); c.fillRect(0, 0, 460, 300); c.restore();
}
function sbCloud(c, x, y, s = 1, col = '#FFFFFF') { sbAt(c, x, y, s, false, () => sbShape(c, sbS([[-40, 0], [-34, -16], [-14, -24], [4, -32], [26, -22], [42, -12], [44, 2]]), col, { lw: 1.6, inkA: .55 })); }
function sbStars(c, n, seed = 3, y1 = 170) { const r = sbRand(seed); for (let i = 0; i < n; i++) { const x = r() * 460, y = r() * y1, s = .5 + r() * 1.4; sbStar(c, x, y, 2.5 * s, '#FFF3B0', false); } }
function sbStar(c, x, y, r, col = '#F7D54A', ink = true) { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } sbShape(c, sbP(pts), col, { ink, lw: 1.4 }); }
function sbHills(c, col1 = '#9BBF6A', col2 = '#7FA956', y = 215) {
  sbShape(c, sbS([[-20, 320], [-20, y - 10], [90, y - 50], [220, y - 18], [330, y - 46], [480, y - 14], [480, 320]], false), col1, { lw: 1.6, inkA: .6 });
  sbShape(c, sbS([[-20, 320], [-20, y + 20], [120, y - 4], [260, y + 18], [380, y - 2], [480, y + 14], [480, 320]], false), col2, { lw: 1.6, inkA: .6 });
}
function sbGround(c, col = '#8DB25E', y = 238, tufts = 14, seed = 5) {
  sbShape(c, sbS([[-20, 320], [-20, y + 4], [150, y - 4], [310, y + 3], [480, y - 3], [480, 320]], false), col, { lw: 1.6, inkA: .6 });
  const r = sbRand(seed); for (let i = 0; i < tufts; i++) { const x = r() * 460, yy = y + 8 + r() * 50; sbLine(c, [[x - 4, yy], [x - 6, yy - 7]], 1.4, '#4C6B2E'); sbLine(c, [[x, yy], [x, yy - 9]], 1.4, '#4C6B2E'); sbLine(c, [[x + 4, yy], [x + 6, yy - 7]], 1.4, '#4C6B2E'); }
}
function sbRoad(c, y = 250) { sbShape(c, sbS([[-20, y + 10], [160, y - 6], [300, y - 2], [480, y - 14], [480, y + 20], [300, y + 22], [140, y + 26], [-20, y + 40]]), '#D8C08E', { lw: 1.4, inkA: .5 }); }
function sbSea(c, y = 215, night = false) {
  const g = c.createLinearGradient(0, y, 0, 300); g.addColorStop(0, night ? '#2B4A78' : '#5E9CC4'); g.addColorStop(1, night ? '#1A2D52' : '#3F7AA6');
  c.fillStyle = g; c.fillRect(0, y, 460, 300 - y);
  for (let row = 0; row < 5; row++) { const yy = y + 8 + row * 18, a = .5 - row * .05; c.save(); c.globalAlpha = a; for (let x = -20 + (row % 2) * 18; x < 470; x += 36) sbLine(c, [[x, yy], [x + 9, yy - 5], [x + 18, yy]], 1.6, night ? '#9DB6DA' : '#D8EEF8'); c.restore(); }
}
function sbRoom(c, wall = '#E9D7B0', floor = '#B07C4A', y = 230) {
  c.fillStyle = wall; c.fillRect(0, 0, 460, y);
  c.save(); c.globalAlpha = .25; for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) sbDot(c, 20 + i * 40 + (j % 2) * 20, 18 + j * 34, 3, '#B0896A'); c.restore();
  sbShape(c, sbP([[0, y], [460, y], [460, 300], [0, 300]]), floor, { lw: 1.4, inkA: .6 });
  for (let i = 1; i < 6; i++) sbLine(c, [[0, y + i * 14], [460, y + i * 14]], 1, 'rgba(70,40,20,.35)', false);
  sbShape(c, sbP([[0, y - 8], [460, y - 8], [460, y], [0, y]]), '#8C5A34', { lw: 1.2 });
}
function sbWindow(c, x, y, w, h, sky = 'night') {
  sbShape(c, sbP([[x - 6, y - 6], [x + w + 6, y - 6], [x + w + 6, y + h + 6], [x - 6, y + h + 6]]), '#8C5A34', { lw: 1.6 });
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); c.scale(w / 460, h / 300); sbSky(c, sky); if (sky === 'night') sbStars(c, 14, 11, 300); c.restore();
  sbLine(c, [[x + w / 2, y], [x + w / 2, y + h]], 3, '#8C5A34', false); sbLine(c, [[x, y + h / 2], [x + w, y + h / 2]], 3, '#8C5A34', false);
  // curtains
  sbShape(c, sbS([[x - 10, y - 10], [x + w * .22, y - 10], [x + w * .12, y + h * .5], [x + w * .2, y + h + 12], [x - 10, y + h + 12]]), '#C25B4E', { lw: 1.6 });
  sbShape(c, sbS([[x + w + 10, y - 10], [x + w * .78, y - 10], [x + w * .88, y + h * .5], [x + w * .8, y + h + 12], [x + w + 10, y + h + 12]]), '#C25B4E', { lw: 1.6 });
}

// ---------------- the cast ----------------
const SBC = {};
SBC.lion = (c, pose = 'stand') => {
  const B = '#E0AC4E', F = '#ECC06C', Mn = '#A8602A';
  if (pose === 'sleep') {
    sbLine(c, [[-52, -14], [-80, -10], [-90, -24]], 4, B); sbShape(c, sbE(-92, -27, 7, 9), Mn, { lw: 1.6 });
    sbShape(c, sbE(-2, -24, 58, 24), B);
    sbShape(c, sbE(-34, -6, 20, 7), B); sbShape(c, sbE(44, -5, 24, 7), B); sbShape(c, sbE(30, -3, 22, 6), B);
    for (let i = 0; i < 12; i++) { const a = i / 12 * SB_TAU; sbShape(c, sbC(52 + Math.cos(a) * 25, -40 + Math.sin(a) * 23, 11), Mn, { lw: 1.4 }); }
    sbShape(c, sbE(52, -40, 26, 24), Mn, { lw: 1.4 });
    sbShape(c, sbE(56, -37, 17, 18), F); sbShape(c, sbC(43, -54, 5.5), B, { lw: 1.4 }); sbShape(c, sbC(66, -54, 5.5), B, { lw: 1.4 });
    sbEye(c, 50, -42, 3, true); sbEye(c, 63, -42, 3, true);
    sbShape(c, sbE(58, -28, 9, 6), '#F6E7C8', { lw: 1.2 }); sbShape(c, sbP([[54, -34], [62, -34], [58, -29]]), '#5A3220', { lw: 1 });
    return;
  }
  const net = pose === 'net', roar = pose === 'roar';
  sbLine(c, [[-50, -48], [-74, -58], [-86, -40]], 4, B); sbShape(c, sbE(-88, -36, 7, 9), Mn, { lw: 1.6 });
  for (const [x, w] of [[-36, 0], [-20, 1]]) { sbShape(c, sbE(x, -18, 9, 20), w ? B : '#D29E45'); sbShape(c, sbE(x + 3, -3, 11, 5), B); }
  sbShape(c, sbE(0, -46, 52, 25), B);
  for (const [x, w] of [[26, 0], [40, 1]]) { sbShape(c, sbE(x, -18, 9, 20), w ? B : '#D29E45'); sbShape(c, sbE(x + 3, -3, 11, 5), B); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * SB_TAU; sbShape(c, sbC(48 + Math.cos(a) * 26, -70 + Math.sin(a) * 25, 12), Mn, { lw: 1.4 }); }
  sbShape(c, sbE(48, -70, 27, 26), Mn, { lw: 1.4 });
  sbShape(c, sbE(52, -67, 18, 20), F); sbShape(c, sbC(39, -86, 5.5), B, { lw: 1.4 }); sbShape(c, sbC(63, -86, 5.5), B, { lw: 1.4 });
  if (net) { sbShape(c, sbP([[41, -76], [50, -73], [44, -70]]), '#fff', { lw: 1 }); sbShape(c, sbP([[57, -73], [66, -76], [63, -70]]), '#fff', { lw: 1 }); sbLine(c, [[40, -81], [50, -76]], 1.8); sbLine(c, [[66, -81], [57, -76]], 1.8); }
  sbEye(c, 46, -71, 3); sbEye(c, 59, -71, 3);
  sbShape(c, sbE(54, -56, 10, 8), '#F6E7C8', { lw: 1.2 });
  if (roar) sbShape(c, sbE(55, -50, 8, 7), '#7A2A20', { lw: 1.4 });
  else if (pose === 'smile') sbLine(c, [[47, -54], [54, -49], [61, -54]], 1.8);
  else sbLine(c, [[50, -52], [54, -50], [58, -52]], 1.6);
  sbShape(c, sbP([[50, -62], [58, -62], [54, -57]]), '#5A3220', { lw: 1 });
};
SBC.mouse = (c, pose = 'run') => {
  const G = '#9C9AA0';
  if (pose === 'beg') {
    sbLine(c, [[-4, -4], [-18, -2], [-24, -10]], 1.5, '#D99A9A');
    sbShape(c, sbE(0, -14, 8, 13), G); sbShape(c, sbE(2, -30, 7, 6.5), G); sbShape(c, sbC(-3, -38, 4.5), '#E9B9B9', { lw: 1.2 }); sbShape(c, sbC(7, -38, 4.5), '#E9B9B9', { lw: 1.2 });
    sbEye(c, 0, -31, 1.4); sbEye(c, 6, -31, 1.4); sbDot(c, 3, -27, 1.5, '#D97A8A'); sbShape(c, sbE(4, -18, 4, 3), G, { lw: 1.2 }); return;
  }
  sbLine(c, [[-12, -6], [-26, -14], [-36, -4]], 1.5, '#D99A9A');
  sbShape(c, sbE(0, -9, 14, 9), G); sbShape(c, sbE(13, -12, 9, 6.5, -.25), G);
  sbShape(c, sbC(8, -19, 5), '#E9B9B9', { lw: 1.2 }); sbEye(c, 16, -14, 1.5); sbDot(c, 22, -11, 1.6, '#D97A8A');
  sbLine(c, [[-6, -1], [-7, 1]], 1.6); sbLine(c, [[7, -1], [8, 1]], 1.6);
  if (pose === 'chew') sbShape(c, sbE(23, -8, 3, 2), '#fff', { lw: 1 });
};
SBC.net = (c, w = 150, h = 110) => {     // a hunter's rope net, draped over whatever is under it (draw it after)
  c.save(); c.beginPath(); sbS([[-w / 2, 0], [-w / 2 + 10, -h * .7], [0, -h], [w / 2 - 10, -h * .7], [w / 2, 0]], false)(c); c.closePath(); c.clip();
  for (let x = -w; x < w; x += 16) { sbLine(c, [[x, 0], [x + h, -h]], 2, '#8A6A3A', false); sbLine(c, [[x, -h], [x + h, 0]], 2, '#8A6A3A', false); }
  c.restore(); sbLine(c, [[-w / 2, 0], [-w / 2 + 10, -h * .7], [0, -h], [w / 2 - 10, -h * .7], [w / 2, 0]], 3, '#7A5A2A');
};
SBC.hare = (c, pose = 'stand') => {
  const B = '#B98B5E', L = '#EAD7BB';
  if (pose === 'run' || pose === 'late') {
    sbShape(c, sbE(-26, -12, 18, 7, .5), B); sbShape(c, sbE(-36, -3, 13, 4), B);
    sbShape(c, sbE(0, -30, 32, 14, -.12), B); sbShape(c, sbE(4, -24, 20, 7, -.1), L, { ink: false });
    sbShape(c, sbE(-33, -32, 6, 6), '#fff', { lw: 1.2 });
    sbShape(c, sbE(36, -12, 16, 4, .4), B); sbShape(c, sbE(14, -16, 12, 4, -.6), B);
    sbShape(c, sbE(18, -60, 4.5, 17, -1.1), B); sbShape(c, sbE(14, -56, 4.5, 17, -1.25), B);
    sbShape(c, sbE(32, -44, 12, 10), B); sbEye(c, 37, -47, 2.2); sbDot(c, 44, -42, 1.8, '#7A4A3A');
    for (let i = 0; i < 3; i++) sbLine(c, [[-62 - i * 6, -40 + i * 12], [-90 - i * 6, -40 + i * 12]], 1.6, 'rgba(59,42,30,.6)', false);
    if (pose === 'late') for (const [x, y] of [[48, -58], [54, -50]]) sbShape(c, sbS([[x, y - 6], [x + 3, y], [x, y + 3], [x - 3, y]]), '#9FD0F0', { lw: 1 });
    return;
  }
  if (pose === 'sleep') {
    sbShape(c, sbE(-24, -8, 10, 4), B);
    sbShape(c, sbE(0, -17, 28, 17), B); sbShape(c, sbE(-22, -26, 6, 6), '#fff', { lw: 1.2 });
    sbShape(c, sbE(-2, -34, 4.5, 18, 1.45), B); sbShape(c, sbE(4, -38, 4.5, 18, 1.35), B);
    sbShape(c, sbE(24, -16, 12, 10), B); sbEye(c, 27, -18, 2.4, true); sbDot(c, 35, -14, 1.8, '#7A4A3A');
    sbShape(c, sbE(30, -4, 10, 4), B); return;
  }
  // standing up on his hind legs, pointing and laughing
  sbShape(c, sbE(-8, -4, 15, 5), B); sbShape(c, sbE(8, -4, 15, 5), B);
  sbShape(c, sbE(0, -34, 16, 26), B); sbShape(c, sbE(3, -30, 9, 18), L, { ink: false });
  sbShape(c, sbE(-15, -20, 6, 6), '#fff', { lw: 1.2 });
  sbShape(c, sbE(-2, -92, 4.5, 18, -.12), B); sbShape(c, sbE(9, -93, 4.5, 18, .2), B);
  sbShape(c, sbE(4, -68, 12, 11), B); sbEye(c, 3, -71, 2.2); sbEye(c, 11, -71, 2.2); sbDot(c, 12, -64, 2, '#7A4A3A');
  sbShape(c, sbE(10, -59, 5, 3.5), '#7A2A20', { lw: 1.2 });
  sbShape(c, sbE(24, -42, 14, 4, -.3), B); sbLine(c, [[37, -46], [44, -49]], 2);
};
SBC.tortoise = (c, pose = 'walk') => {
  sbShape(c, sbE(-26, -6, 9, 6), '#C3AE74'); sbShape(c, sbE(20, -6, 9, 6), '#C3AE74');
  sbShape(c, sbE(32, -16, 7, 6), '#C3AE74'); sbShape(c, sbE(42, -20, 11, 9), '#C3AE74');
  sbEye(c, 46, -23, 2); sbLine(c, [[45, -16], [48, -15], [51, -17]], 1.5);
  sbShape(c, sbS([[-36, -8], [-32, -28], [-12, -42], [14, -42], [32, -28], [36, -8]], false), '#7C8F45'); c.closePath && 0;
  sbShape(c, sbP([[-38, -8], [38, -8], [36, -4], [-36, -4]]), '#5B6B32', { lw: 1.4 });
  for (const [x, y] of [[-14, -26], [10, -26], [-1, -36], [-24, -14], [0, -14], [24, -14]]) sbShape(c, sbS([[x - 7, y], [x - 4, y - 6], [x + 4, y - 6], [x + 7, y], [x + 4, y + 5], [x - 4, y + 5]]), '#93A658', { lw: 1.2 });
  if (pose === 'win') { sbShape(c, sbE(56, -40, 7, 4, -.6), '#C3AE74'); }
};
SBC.tree = (c, s2 = 1, col = '#5E8C45') => {
  sbShape(c, sbS([[-10, 0], [-8, -40], [-6, -70], [-18, -92], [-6, -84], [0, -100], [6, -84], [18, -94], [6, -70], [8, -40], [12, 0]]), '#7A5230');
  for (const [x, y, r] of [[-30, -110, 30], [28, -112, 30], [0, -132, 34], [-40, -86, 22], [40, -88, 22], [0, -96, 26]]) sbShape(c, sbC(x, y, r), col, { lw: 1.6 });
  c.save(); c.globalAlpha = .35; for (const [x, y, r] of [[-20, -124, 10], [12, -140, 12], [34, -118, 8]]) sbDot(c, x, y, r, '#B9D98A'); c.restore();
};
SBC.crow = (c, pose = 'stand') => {
  const K = '#2E2E38';
  sbShape(c, sbP([[-16, -18], [-40, -6], [-36, -14], [-42, -16]]), K, { lw: 1.4 });
  sbLine(c, [[-2, -10], [-4, 0], [-8, 1]], 1.8); sbLine(c, [[6, -10], [6, 0], [2, 1]], 1.8);
  sbShape(c, sbE(0, -20, 20, 12, -.2), K);
  const hx = pose === 'peek' ? 22 : 18, hy = pose === 'peek' ? -26 : -36;
  sbShape(c, sbC(hx, hy, 9), K);
  sbShape(c, sbP(pose === 'peek' ? [[hx + 6, hy - 2], [hx + 22, hy + 10], [hx + 6, hy + 5]] : [[hx + 7, hy - 3], [hx + 22, hy + 1], [hx + 7, hy + 4]]), '#4A4A50', { lw: 1.3 });
  sbDot(c, hx + 3, hy - 3, 2.4, '#fff'); sbDot(c, hx + 3.5, hy - 3, 1.3);
  sbShape(c, sbE(-4, -21, 13, 7, -.35), '#45455A', { lw: 1.2 });
  if (pose === 'drop') sbShape(c, sbE(hx + 24, hy + 3, 4, 3), '#A9A39A', { lw: 1.2 });
};
SBC.pitcher = (c) => {
  sbShape(c, sbS([[-14, -68], [-24, -52], [-34, -40], [-30, -54], [-22, -70]], false), null, { lw: 4 });
  sbShape(c, sbS([[-18, 0], [-30, -22], [-28, -48], [-14, -66], [-16, -78], [16, -78], [14, -66], [28, -48], [30, -22], [18, 0]]), '#C9733F');
  sbShape(c, sbS([[-29, -34], [29, -34], [29, -28], [-30, -28]]), '#E9C27A', { lw: 1.2 });
  sbShape(c, sbE(0, -78, 16, 4), '#5A3220', { lw: 1.4 });
};
SBC.pebbles = (c, n = 6, seed = 2) => { const r = sbRand(seed); for (let i = 0; i < n; i++) sbShape(c, sbE((r() - .5) * 60, -4 - r() * 3, 5 + r() * 3, 3.5 + r() * 2), ['#A9A39A', '#8E8A84', '#C2BBAE'][i % 3], { lw: 1.2 }); };
SBC.sun = (c, pose = 'smile') => {
  for (let i = 0; i < 12; i++) { const a = i / 12 * SB_TAU, r0 = 38, r1 = pose === 'shine' ? 64 : 54; sbShape(c, sbP([[Math.cos(a - .12) * r0, Math.sin(a - .12) * r0], [Math.cos(a) * r1, Math.sin(a) * r1], [Math.cos(a + .12) * r0, Math.sin(a + .12) * r0]]), '#F3A93A', { lw: 1.4 }); }
  if (pose === 'shine') { const g = c.createRadialGradient(0, 0, 20, 0, 0, 110); g.addColorStop(0, 'rgba(255,230,140,.6)'); g.addColorStop(1, 'rgba(255,230,140,0)'); c.fillStyle = g; c.fillRect(-120, -120, 240, 240); }
  sbShape(c, sbC(0, 0, 36), '#F6CE4E');
  sbEye(c, -12, -6, 3, pose === 'shine'); sbEye(c, 12, -6, 3, pose === 'shine'); sbDot(c, -20, 6, 5, 'rgba(230,120,90,.45)'); sbDot(c, 20, 6, 5, 'rgba(230,120,90,.45)');
  sbLine(c, [[-10, 10], [0, 16], [10, 10]], 2);
};
SBC.wind = (c, pose = 'blow') => {
  const blow = pose === 'blow';
  sbShape(c, sbS([[-50, 10], [-60, -10], [-46, -32], [-20, -40], [4, -48], [30, -38], [50, -22], [56, 0], [40, 16], [10, 20], [-20, 18]]), '#B4C4D6');
  sbShape(c, sbC(-18, -6, blow ? 13 : 9), 'rgba(230,150,150,.5)', { lw: 1.2 }); sbShape(c, sbC(16, -6, blow ? 13 : 9), 'rgba(230,150,150,.5)', { lw: 1.2 });
  sbEye(c, -12, -22, 3); sbEye(c, 10, -22, 3); sbLine(c, [[-18, -30], [-8, -32]], 1.8); sbLine(c, [[4, -32], [16, -30]], 1.8);
  if (blow) { sbShape(c, sbE(0, -2, 6, 7), '#5A3A4A', { lw: 1.4 }); for (let i = 0; i < 4; i++) sbLine(c, [[8 + i * 4, 6 + i * 6], [60, 22 + i * 14], [110, 30 + i * 18], [150, 50 + i * 16]], 2.2, 'rgba(80,100,130,.7)'); }
  else sbLine(c, [[-8, 4], [0, 1], [8, 4]], 1.8);
};
SBC.traveller = (c, pose = 'walk') => {
  const cloak = '#B4443A', skin = '#F0C9A0', hat = '#6A4A2E';
  if (pose === 'sit') {
    sbShape(c, sbS([[-30, 0], [-20, -8], [10, -10], [34, -4], [36, 0]]), cloak, { lw: 1.8 });
    sbShape(c, sbE(18, -10, 22, 7), '#5C6E86'); sbShape(c, sbE(42, -6, 9, 5), '#3E2E22');
    sbShape(c, sbS([[-12, -6], [-14, -40], [-4, -56], [10, -54], [12, -30], [8, -6]]), '#E8DCC2');
    sbShape(c, sbC(0, -66, 12), skin); sbEye(c, 4, -68, 2, true); sbLine(c, [[1, -60], [5, -58], [9, -60]], 1.6);
    sbShape(c, sbE(24, -50, 13, 4, -.6), hat); sbShape(c, sbE(14, -44, 4, 9, .6), '#E8DCC2', { lw: 1.4 });
    return;
  }
  const wr = pose === 'wrapped';
  sbShape(c, sbE(-8, -2, 9, 4), '#3E2E22'); sbShape(c, sbE(12, -2, 9, 4), '#3E2E22');
  sbShape(c, sbP([[-10, -4], [-6, -36], [4, -36], [-2, -4]]), '#5C6E86', { lw: 1.6 }); sbShape(c, sbP([[8, -4], [0, -36], [10, -36], [16, -4]]), '#5C6E86', { lw: 1.6 });
  sbShape(c, sbS(wr ? [[-18, -26], [-12, -62], [4, -74], [16, -62], [20, -30], [6, -22]] : [[-30, -20], [-14, -66], [2, -74], [14, -62], [10, -28]]), cloak);
  if (!wr) { sbLine(c, [[30, -48], [40, 0]], 3, '#7A5230', false); sbShape(c, sbE(26, -46, 5, 5), skin, { lw: 1.3 }); }
  else sbShape(c, sbE(10, -50, 6, 5), skin, { lw: 1.3 });
  sbShape(c, sbC(6, -84, 11), skin); sbEye(c, 10, -86, 2, wr); sbLine(c, [[8, -78], [12, -77]], 1.6);
  sbShape(c, sbE(4, -94, 17, 4, wr ? .25 : 0), hat); sbShape(c, sbE(4, -100, 9, 7), hat);
  if (wr) for (const [x, y] of [[-30, -70], [-36, -50]]) sbLine(c, [[x, y], [x - 12, y + 2]], 1.6, 'rgba(80,100,130,.7)');
};
SBC.ant = (c, pose = 'carry') => {
  const A = '#6B2E1E';
  for (const sx of [-1, 0, 1]) { sbLine(c, [[sx * 8, -14], [sx * 12 - 4, -6], [sx * 14 - 2, 0]], 1.8); }
  sbShape(c, sbE(-16, -14, 12, 9), A); sbShape(c, sbE(0, -16, 7, 6), A); sbShape(c, sbC(13, -20, 7.5), A);
  sbLine(c, [[16, -26], [22, -36], [28, -38]], 1.5); sbLine(c, [[14, -27], [16, -38], [22, -42]], 1.5);
  sbEye(c, 16, -21, 1.6); sbLine(c, [[15, -16], [18, -15]], 1.3);
  if (pose === 'carry') sbShape(c, sbE(-6, -34, 13, 8, -.2), '#E2B85A');
  if (pose === 'bowl') { sbShape(c, sbS([[16, -14], [40, -14], [36, -4], [20, -4]]), '#C78B4E', { lw: 1.4 }); sbShape(c, sbE(28, -15, 11, 3), '#E2B85A', { lw: 1 }); }
};
SBC.grasshopper = (c, pose = 'fiddle') => {
  const G = '#7FB045', cold = pose === 'cold';
  sbLine(c, [[-6, -30], [-26, -18], [-16, 0], [-24, 2]], 3, G); sbLine(c, [[4, -30], [-8, -16], [4, 0], [-2, 2]], 3, G);
  sbShape(c, sbE(0, -46, 11, 22, .15), cold ? '#8FB89A' : G);
  sbShape(c, sbE(6, -76, 10, 9), cold ? '#8FB89A' : G); sbEye(c, 10, -79, 3);
  sbLine(c, [[4, -84], [0, -104], [-8, -110]], 1.4); sbLine(c, [[8, -84], [10, -104], [16, -112]], 1.4);
  if (cold) { sbShape(c, sbS([[-8, -66], [12, -66], [14, -60], [-10, -60]]), '#C25B4E', { lw: 1.3 }); sbShape(c, sbE(-8, -50, 4, 12, .5), '#C25B4E', { lw: 1.2 }); sbLine(c, [[6, -70], [10, -72], [14, -70]], 1.5); sbLine(c, [[-12, -48], [12, -48]], 3, G); return; }
  sbLine(c, [[10, -70], [13, -68], [16, -70]], 1.5);
  sbShape(c, sbS([[10, -56], [18, -64], [28, -58], [26, -48], [32, -42], [26, -34], [14, -36], [12, -46]]), '#9B5A2E', { lw: 1.6 });
  sbLine(c, [[22, -64], [40, -86]], 2, '#5A3220', false); sbLine(c, [[-2, -38], [44, -60]], 1.6, '#5A3220', false);
  sbLine(c, [[-6, -52], [-2, -40]], 3, G); sbLine(c, [[8, -56], [20, -58]], 3, G);
  for (const [x, y] of [[52, -76], [60, -64]]) { sbDot(c, x, y, 3); sbLine(c, [[x + 3, y], [x + 3, y - 12], [x + 8, y - 10]], 1.5); }
};
SBC.anthill = (c) => {
  sbShape(c, sbS([[-70, 0], [-50, -40], [-14, -62], [20, -60], [52, -36], [70, 0]], false), '#B08A5C');
  sbShape(c, sbS([[-16, 0], [-16, -26], [0, -36], [16, -26], [16, 0]], false), '#7A4A2A', { lw: 2 }); sbDot(c, 10, -14, 2, '#E9C27A');
  sbShape(c, sbC(-38, -24, 7), '#F7D98A', { lw: 1.4 }); sbShape(c, sbC(38, -24, 7), '#F7D98A', { lw: 1.4 });
};
SBC.snow = (c, n = 60, seed = 9) => { const r = sbRand(seed); for (let i = 0; i < n; i++) sbDot(c, r() * 460, r() * 300, 1.5 + r() * 2.5, 'rgba(255,255,255,.95)'); };
SBC.fire = (c) => {
  sbShape(c, sbP([[-50, 0], [-50, -80], [50, -80], [50, 0], [34, 0], [34, -52], [-34, -52], [-34, 0]]), '#B9754A');
  const g = c.createRadialGradient(0, -14, 4, 0, -14, 40); g.addColorStop(0, 'rgba(255,220,120,.9)'); g.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = g; c.fillRect(-40, -60, 80, 60);
  sbShape(c, sbS([[-16, 0], [-12, -20], [-4, -14], [0, -34], [6, -16], [12, -24], [16, 0]]), '#F39A3A', { lw: 1.6 });
  sbShape(c, sbS([[-8, 0], [-4, -12], [0, -20], [4, -10], [8, 0]]), '#FCE07A', { lw: 1 });
};
SBC.owl = (c, pose = 'sit') => {
  const B = '#8C6A45', L = '#D8C29A';
  sbShape(c, sbE(0, -32, 22, 30), B); sbShape(c, sbE(0, -24, 14, 20), L, { lw: 1.4 });
  for (let i = 0; i < 6; i++) sbLine(c, [[-6 + (i % 3) * 6, -30 + Math.floor(i / 3) * 10], [-3 + (i % 3) * 6, -26 + Math.floor(i / 3) * 10], [0 + (i % 3) * 6, -30 + Math.floor(i / 3) * 10]], 1.2, '#8C6A45');
  sbShape(c, sbP([[-18, -56], [-14, -72], [-6, -58]]), B, { lw: 1.4 }); sbShape(c, sbP([[18, -56], [14, -72], [6, -58]]), B, { lw: 1.4 });
  for (const x of [-9, 9]) { sbShape(c, sbC(x, -50, 9), '#F3E9D0', { lw: 1.4 }); sbShape(c, sbC(x, -50, 5.5), '#E8A33A', { lw: 1 }); sbDot(c, x, -50, 3); sbDot(c, x + 1.4, -51.5, 1, '#fff'); }
  sbShape(c, sbP([[-3, -44], [3, -44], [0, -38]]), '#E8A33A', { lw: 1.2 });
  sbLine(c, [[-6, -2], [-6, 2]], 2.4, '#E8A33A'); sbLine(c, [[6, -2], [6, 2]], 2.4, '#E8A33A');
  if (pose === 'guitar') {
    sbShape(c, sbS([[2, -22], [14, -30], [24, -24], [24, -14], [14, -10], [4, -14]]), '#D9963E', { lw: 1.4 }); sbDot(c, 15, -20, 3, '#5A3220');
    sbShape(c, sbP([[20, -27], [42, -50], [46, -46], [24, -23]]), '#7A4A2A', { lw: 1.2 });
    sbShape(c, sbE(-20, -30, 7, 15, .5), B, { lw: 1.4 }); sbShape(c, sbE(16, -26, 6, 11, -1.1), B, { lw: 1.4 });
  } else if (pose === 'dance') { sbShape(c, sbE(-22, -42, 6, 14, -.8), B, { lw: 1.4 }); sbShape(c, sbE(24, -40, 6, 14, .9), B, { lw: 1.4 }); }
  else { sbShape(c, sbE(-20, -30, 7, 16, .15), B, { lw: 1.4 }); sbShape(c, sbE(20, -30, 7, 16, -.15), B, { lw: 1.4 }); }
};
SBC.cat = (c, pose = 'sit', col = '#A7A29A') => {
  const st = col === '#A7A29A' ? '#7E7970' : '#B86A2A';
  if (pose === 'lie') {
    sbLine(c, [[-36, -8], [-54, -6], [-60, -16]], 4, col);
    sbShape(c, sbE(-6, -12, 34, 12), col); sbShape(c, sbE(30, -6, 12, 5), col);
    sbShape(c, sbC(30, -20, 12), col); sbShape(c, sbP([[21, -28], [22, -40], [29, -31]]), col, { lw: 1.4 }); sbShape(c, sbP([[33, -31], [40, -40], [40, -27]]), col, { lw: 1.4 });
    sbEye(c, 27, -21, 2, true); sbEye(c, 36, -21, 2, true); sbDot(c, 32, -16, 1.6, '#D97A8A');
    for (let i = 0; i < 3; i++) sbLine(c, [[-20 + i * 12, -22], [-16 + i * 12, -14]], 1.6, st);
    return;
  }
  const dance = pose === 'dance';
  sbLine(c, [[-14, -6], [-34, -10], [-36, -36], [-28, -42]], 4.5, col);
  if (dance) { sbShape(c, sbE(-6, -6, 6, 10), col); sbShape(c, sbE(8, -6, 6, 10), col); sbShape(c, sbE(0, -30, 14, 22), col); }
  else { sbShape(c, sbS([[-18, 0], [-20, -24], [-10, -42], [10, -42], [18, -22], [18, 0]]), col); sbShape(c, sbE(-8, -2, 7, 4), col, { lw: 1.4 }); sbShape(c, sbE(8, -2, 7, 4), col, { lw: 1.4 }); }
  for (let i = 0; i < 3; i++) sbLine(c, [[-14, -14 - i * 8], [-6, -12 - i * 8]], 1.6, st);
  const hy = dance ? -62 : -54;
  sbShape(c, sbC(2, hy, 15), col); sbShape(c, sbP([[-11, hy - 6], [-10, hy - 22], [-2, hy - 13]]), col, { lw: 1.4 }); sbShape(c, sbP([[6, hy - 13], [14, hy - 22], [15, hy - 6]]), col, { lw: 1.4 });
  sbShape(c, sbE(-3, hy - 1, 3, 3.6), '#B7D36A', { lw: 1 }); sbShape(c, sbE(8, hy - 1, 3, 3.6), '#B7D36A', { lw: 1 }); sbDot(c, -3, hy - 1, 1.4); sbDot(c, 8, hy - 1, 1.4);
  sbShape(c, sbP([[1, hy + 4], [5, hy + 4], [3, hy + 6.5]]), '#D97A8A', { lw: .8 }); sbLine(c, [[0, hy + 9], [3, hy + 7], [6, hy + 9]], 1.3);
  for (const s of [-1, 1]) { sbLine(c, [[3 + s * 6, hy + 6], [3 + s * 22, hy + 3]], .9); sbLine(c, [[3 + s * 6, hy + 7], [3 + s * 21, hy + 9]], .9); }
  if (dance) { sbShape(c, sbE(-16, -40, 5, 12, .7), col, { lw: 1.4 }); sbShape(c, sbE(16, -42, 5, 12, -.9), col, { lw: 1.4 }); }
};
SBC.boatBack = (c) => { sbShape(c, sbP([[-2, -50], [2, -50], [2, -120], [-2, -120]]), '#8C5A34', { lw: 1.4 }); sbShape(c, sbP([[4, -118], [52, -64], [4, -58]]), '#F4EAD0', { lw: 1.6 }); };
SBC.boat = (c) => {
  sbShape(c, sbS([[-78, -44], [-64, -10], [-30, 0], [30, 0], [64, -10], [80, -46], [40, -30], [-40, -30]]), '#9BC05A');
  sbShape(c, sbS([[-74, -36], [-40, -24], [40, -24], [76, -38], [74, -32], [40, -18], [-40, -18], [-72, -30]]), '#6E9A3A', { lw: 1.2 });
};
SBC.honey = (c) => { sbShape(c, sbS([[-10, 0], [-13, -12], [-10, -20], [10, -20], [13, -12], [10, 0]]), '#E7A93A', { lw: 1.6 }); sbShape(c, sbE(0, -21, 11, 3), '#F3E6C6', { lw: 1.2 }); c.save(); c.fillStyle = SB_INK; c.font = '700 6px Georgia'; c.textAlign = 'center'; c.fillText('HONEY', 0, -8); c.restore(); };
SBC.moon = (c, pose = 'full', r = 34) => {
  const g = c.createRadialGradient(0, 0, r * .6, 0, 0, r * 2.4); g.addColorStop(0, 'rgba(255,246,200,.55)'); g.addColorStop(1, 'rgba(255,246,200,0)'); c.fillStyle = g; c.fillRect(-r * 2.5, -r * 2.5, r * 5, r * 5);
  sbShape(c, sbC(0, 0, r), '#F6E9AE', { lw: 1.8 });
  c.save(); c.globalAlpha = .25; sbDot(c, -r * .35, r * .3, r * .16, '#C9B77A'); sbDot(c, r * .3, -r * .35, r * .12, '#C9B77A'); c.restore();
  if (pose === 'face') { sbEye(c, -r * .3, -r * .12, r * .08, true); sbEye(c, r * .3, -r * .12, r * .08, true); sbLine(c, [[-r * .25, r * .3], [0, r * .42], [r * .25, r * .3]], 1.8); sbDot(c, -r * .5, r * .18, r * .12, 'rgba(230,150,120,.35)'); sbDot(c, r * .5, r * .18, r * .12, 'rgba(230,150,120,.35)'); }
};
SBC.pig = (c, pose = 'stand') => {
  const P = '#F2A7B0';
  sbLine(c, [[-34, -30], [-42, -36], [-38, -42], [-44, -44]], 2, P);
  for (const x of [-22, -10, 16, 26]) sbShape(c, sbE(x, -8, 6, 10), P, { lw: 1.6 });
  sbShape(c, sbE(0, -28, 36, 22), P);
  sbShape(c, sbC(34, -38, 16), P); sbShape(c, sbP([[24, -50], [26, -62], [34, -52]]), P, { lw: 1.4 }); sbShape(c, sbP([[36, -52], [44, -62], [44, -48]]), P, { lw: 1.4 });
  sbEye(c, 34, -42, 2.2); sbShape(c, sbE(48, -34, 6, 7), '#F7C2C8', { lw: 1.4 }); sbDot(c, 47, -36, 1.3); sbDot(c, 49, -32, 1.3);
  sbLine(c, [[36, -30], [40, -28]], 1.4);
  if (pose === 'ring') { c.save(); c.lineWidth = 2.6 / sbK; c.strokeStyle = '#D9A52A'; c.beginPath(); c.arc(54, -28, 7, 0, SB_TAU); c.stroke(); c.restore(); sbDot(c, 52, -22, 2, '#FFF6C8'); }
};
SBC.turkey = (c) => {
  for (let i = 0; i < 9; i++) { const a = -Math.PI * (.15 + i * .09); sbShape(c, sbE(-12 + Math.cos(a) * 30, -40 + Math.sin(a) * 30, 9, 26, a + Math.PI / 2), i % 2 ? '#8C5A34' : '#C98A3A', { lw: 1.3 }); }
  sbLine(c, [[-2, -10], [-4, 0]], 2.4, '#D9A52A'); sbLine(c, [[8, -10], [10, 0]], 2.4, '#D9A52A');
  sbShape(c, sbE(0, -26, 18, 18), '#6A4A2E');
  sbShape(c, sbS([[8, -40], [14, -60], [24, -64], [26, -56], [18, -46]]), '#B9A08A', { lw: 1.6 });
  sbEye(c, 21, -60, 1.8); sbShape(c, sbP([[26, -60], [32, -58], [26, -56]]), '#E8A33A', { lw: 1 }); sbShape(c, sbE(27, -51, 3, 6), '#C2352E', { lw: 1.2 });
  // a little top hat: he is very important
  sbShape(c, sbP([[14, -66], [30, -66], [30, -68], [14, -68]]), '#2E2E38', { lw: 1.2 }); sbShape(c, sbP([[17, -68], [27, -68], [27, -80], [17, -80]]), '#2E2E38', { lw: 1.2 });
};
SBC.bongtree = (c) => {
  sbLine(c, [[0, 0], [-4, -60], [4, -110], [0, -150]], 5, '#7A5230');
  sbShape(c, sbC(0, -164, 22), '#E7748C', { lw: 1.6 }); sbShape(c, sbC(-14, -150, 12), '#F1A0B0', { lw: 1.4 }); sbShape(c, sbC(14, -152, 13), '#F1A0B0', { lw: 1.4 });
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .5; sbLine(c, [[0, -164], [Math.cos(a) * 34, -164 + Math.sin(a) * 34], [Math.cos(a) * 42, -164 + Math.sin(a) * 40]], 1.6, '#5E8C45'); }
};
SBC.child = (c, pose = 'stand', o = {}) => {
  const skin = o.skin || '#F0C9A0', gown = o.gown || '#F4F1EA', hair = o.hair || '#6B4224', shadow = o.shadow;
  const sh = (f) => shadow ? (path => sbShape(c, path, shadow, { ink: false, alpha: .7 })) : f;
  const S = (path, col, op) => shadow ? sbShape(c, path, shadow, { ink: false, alpha: .7 }) : sbShape(c, path, col, op);
  const jump = pose === 'jump', play = pose === 'play';
  const armA = jump ? [[-12, -46], [-24, -66]] : play ? [[-12, -46], [-22, -32]] : [[-12, -46], [-16, -28]];
  const armB = jump ? [[12, -46], [24, -66]] : play ? [[12, -46], [30, -54]] : [[12, -46], [16, -28]];
  if (jump) { S(sbE(-6, -6, 4, 8), skin, { lw: 1.4 }); S(sbE(8, -10, 4, 8, .6), skin, { lw: 1.4 }); }
  else { S(sbE(-6, -4, 4, 6), skin, { lw: 1.4 }); S(sbE(6, -4, 4, 6), skin, { lw: 1.4 }); }
  S(sbS([[-16, -8], [-12, -40], [-6, -50], [6, -50], [12, -40], [16, -8]]), gown);
  for (const a of [armA, armB]) { if (shadow) sbLine(c, [[a[0][0], a[0][1]], [a[1][0], a[1][1]]], 7, shadow); else { sbLine(c, [[a[0][0], a[0][1]], [a[1][0], a[1][1]]], 8, SB_INK); sbLine(c, [[a[0][0], a[0][1]], [a[1][0], a[1][1]]], 5, gown); } S(sbC(a[1][0], a[1][1], 4), skin, { lw: 1.3 }); }
  S(sbC(0, -64, 13), skin);
  if (!shadow) { sbShape(c, sbS([[-14, -64], [-12, -76], [0, -80], [12, -76], [14, -64], [8, -72], [-6, -72]]), hair, { lw: 1.6 }); sbEye(c, -4, -64, 1.8, pose === 'sleepy'); sbEye(c, 5, -64, 1.8, pose === 'sleepy'); sbDot(c, -8, -59, 3, 'rgba(230,120,90,.4)'); sbDot(c, 9, -59, 3, 'rgba(230,120,90,.4)'); sbLine(c, [[-3, -57], [0, -55], [3, -57]], 1.4); }
};
SBC.bed = (c, o = {}) => {
  sbShape(c, sbP([[-70, 0], [-70, -70], [-60, -70], [-60, -30], [70, -30], [70, -50], [80, -50], [80, 0], [72, 0], [72, -10], [-62, -10], [-62, 0]]), '#9B6B3E');
  sbShape(c, sbE(-40, -38, 20, 9), '#F4F1EA', { lw: 1.4 });
  if (o.child) { sbShape(c, sbC(-38, -48, 11), '#F0C9A0'); sbShape(c, sbS([[-50, -48], [-46, -60], [-34, -62], [-26, -54]], false), '#6B4224', { lw: 1.4 }); sbEye(c, -36, -48, 1.8, true); sbEye(c, -30, -49, 1.8, true); }
  sbShape(c, sbS([[-30, -50], [72, -48], [74, -22], [-34, -22]]), o.quilt || '#7B9BC8');
  for (let i = 0; i < 5; i++) sbLine(c, [[-20 + i * 20, -48], [-22 + i * 20, -22]], 1.2, 'rgba(59,42,30,.5)', false);
};
SBC.candle = (c) => {
  const g = c.createRadialGradient(0, -36, 2, 0, -36, 60); g.addColorStop(0, 'rgba(255,220,130,.7)'); g.addColorStop(1, 'rgba(255,220,130,0)'); c.fillStyle = g; c.fillRect(-60, -96, 120, 120);
  sbShape(c, sbE(0, -2, 16, 5), '#C9A23A', { lw: 1.4 }); sbShape(c, sbP([[-6, -4], [-6, -28], [6, -28], [6, -4]]), '#F4EED8', { lw: 1.4 });
  sbShape(c, sbS([[0, -44], [4, -34], [0, -30], [-4, -34]]), '#F7B43A', { lw: 1 });
};
SBC.buttercups = (c, n = 7, seed = 4) => { const r = sbRand(seed); for (let i = 0; i < n; i++) { const x = (r() - .5) * 160, h = 20 + r() * 26; sbLine(c, [[x, 0], [x + 2, -h]], 1.6, '#4C6B2E'); sbShape(c, sbS([[x - 7, -h - 2], [x - 5, -h - 10], [x + 2, -h - 12], [x + 9, -h - 10], [x + 11, -h - 2], [x + 2, -h + 2]]), '#F7D23A', { lw: 1.3 }); sbDot(c, x + 6, -h - 8, 2, 'rgba(200,235,255,.95)'); } };
SBC.wall = (c, w = 200, h = 60) => { sbShape(c, sbP([[0, 0], [0, -h], [w, -h], [w, 0]]), '#C27A5A'); for (let row = 0; row < h / 14; row++) { sbLine(c, [[0, -row * 14], [w, -row * 14]], 1, 'rgba(59,42,30,.5)', false); for (let x = (row % 2) * 14; x < w; x += 28) sbLine(c, [[x, -row * 14], [x, -row * 14 - 14]], 1, 'rgba(59,42,30,.5)', false); } sbShape(c, sbP([[-4, -h], [w + 4, -h], [w + 4, -h - 8], [-4, -h - 8]]), '#A8664A', { lw: 1.4 }); };
SBC.dog = (c, pose = 'howl', col = '#B07A48') => {
  if (pose === 'lie') {
    sbShape(c, sbE(-30, -6, 10, 5), col); sbShape(c, sbE(0, -12, 32, 12), col);
    sbShape(c, sbC(30, -16, 13), col); sbShape(c, sbE(22, -14, 6, 12, .4), '#7A4A2A', { lw: 1.4 }); sbEye(c, 34, -18, 2, true); sbDot(c, 42, -14, 2.4); sbShape(c, sbE(30, -4, 12, 4), col); return;
  }
  sbLine(c, [[-16, -12], [-30, -24], [-28, -34]], 4, col);
  sbShape(c, sbS([[-18, 0], [-20, -26], [-4, -40], [12, -36], [14, 0]]), col);
  sbShape(c, sbE(-8, -2, 7, 4), col, { lw: 1.4 }); sbShape(c, sbE(8, -2, 7, 4), col, { lw: 1.4 });
  sbShape(c, sbE(12, -52, 12, 10, -.7), col); sbShape(c, sbE(20, -66, 8, 6, -1.1), col, { lw: 1.4 }); sbDot(c, 25, -71, 2.4);
  sbShape(c, sbE(2, -50, 5, 11, .3), '#7A4A2A', { lw: 1.4 }); sbEye(c, 14, -56, 1.8, pose === 'howl');
  if (pose === 'howl') { sbShape(c, sbE(24, -61, 3, 4, -.6), '#5A2A20', { lw: 1 }); for (let i = 0; i < 3; i++) sbLine(c, [[34 + i * 5, -78 - i * 6], [38 + i * 5, -82 - i * 6], [42 + i * 5, -78 - i * 6]], 1.4); }
};
SBC.bat = (c) => { sbShape(c, sbS([[0, -6], [-14, -14], [-26, -10], [-36, -18], [-30, -4], [-18, -2], [-8, 2], [0, 6], [8, 2], [18, -2], [30, -4], [36, -18], [26, -10], [14, -14]]), '#2E2E38', { lw: 1.4 }); sbShape(c, sbP([[-4, -6], [-3, -12], [0, -8], [3, -12], [4, -6]]), '#2E2E38', { lw: 1 }); sbDot(c, -1.5, -5, .8, '#F7D54A'); sbDot(c, 1.5, -5, .8, '#F7D54A'); };
SBC.house = (c, lit = true) => {
  sbShape(c, sbP([[-50, 0], [-50, -60], [50, -60], [50, 0]]), '#E8D4AE'); sbShape(c, sbP([[-60, -58], [0, -100], [60, -58]]), '#A8503E');
  sbShape(c, sbP([[-12, 0], [-12, -36], [12, -36], [12, 0]]), '#7A4A2A', { lw: 1.6 });
  for (const x of [-34, 34]) sbShape(c, sbP([[x - 10, -26], [x - 10, -46], [x + 10, -46], [x + 10, -26]]), lit ? '#F7D98A' : '#5A6A8A', { lw: 1.4 });
  sbShape(c, sbP([[24, -82], [24, -104], [36, -104], [36, -74]]), '#A8503E', { lw: 1.4 });
};
SBC.tulip = (c, open = false) => { sbLine(c, [[0, 0], [0, -40]], 2, '#4C6B2E'); sbShape(c, sbE(-8, -16, 4, 12, -.5), '#6E9A3A', { lw: 1.2 }); sbShape(c, open ? sbS([[-9, -40], [-11, -56], [-4, -50], [0, -58], [4, -50], [11, -56], [9, -40]]) : sbS([[-7, -40], [-8, -52], [0, -60], [8, -52], [7, -40]]), '#E25A5A', { lw: 1.4 }); };
SBC.bird = (c) => { sbShape(c, sbE(0, -8, 10, 8), '#C77A5A', { lw: 1.4 }); sbShape(c, sbC(7, -14, 5), '#C77A5A', { lw: 1.4 }); sbEye(c, 9, -15, 1.3, true); sbShape(c, sbP([[11, -14], [15, -13], [11, -12]]), '#E8A33A', { lw: .8 }); };
SBC.goat = (c, pose = 'walk', col = '#ECE6DA') => {
  const hd = pose === 'butt' ? [34, -30] : pose === 'eat' ? [36, -12] : [32, -52];
  for (const [x, w] of [[-22, 0], [-12, 1], [14, 0], [24, 1]]) sbLine(c, [[x, -22], [x + (pose === 'walk' && w ? 4 : 0), -2]], 4.5, w ? col : '#D4CCBE');
  sbShape(c, sbE(0, -30, 30, 15), col); sbShape(c, sbE(-30, -34, 5, 4), col, { lw: 1.4 });
  sbShape(c, sbS([[16, -36], [hd[0] - 6, hd[1] - 4], [hd[0] + 2, hd[1] + 6], [20, -24]]), col);
  sbShape(c, sbE(hd[0], hd[1], 10, 8, pose === 'butt' ? .6 : -.3), col);
  sbLine(c, [[hd[0] - 2, hd[1] - 6], [hd[0] - 10, hd[1] - 18], [hd[0] - 18, hd[1] - 14]], 3.2, '#A89A80');
  sbShape(c, sbE(hd[0] - 8, hd[1] - 2, 6, 3, -.4), col, { lw: 1.3 });
  sbEye(c, hd[0] + 2, hd[1] - 3, 1.7); sbShape(c, sbP([[hd[0] + 4, hd[1] + 6], [hd[0] + 8, hd[1] + 6], [hd[0] + 6, hd[1] + 16]]), '#D4CCBE', { lw: 1.2 });
};
SBC.troll = (c, pose = 'peek') => {
  const T = '#8FA06A';
  if (pose === 'fall') {
    sbShape(c, sbE(0, -20, 40, 28, .5), T);
    sbShape(c, sbE(-30, 4, 14, 8, .4), T); sbShape(c, sbE(34, -46, 12, 7, -.8), T);
    sbShape(c, sbC(-26, -46, 22), T); sbShape(c, sbE(-48, -44, 14, 6, .3), '#7E8F58');
    for (const x of [-30, -18]) { sbShape(c, sbC(x, -54, 7), '#fff', { lw: 1.4 }); sbDot(c, x + 1, -53, 2.4); }
    sbShape(c, sbE(-24, -36, 6, 5), '#5A2A20', { lw: 1.2 });
    for (let i = 0; i < 7; i++) sbLine(c, [[-46 + i * 6, -66], [-48 + i * 6, -78]], 2.4, '#5A6A3A');
    return;
  }
  // peeking up over the edge of the bridge
  for (let i = 0; i < 9; i++) sbLine(c, [[-30 + i * 7, -54], [-34 + i * 7, -72]], 3, '#5A6A3A');
  sbShape(c, sbE(0, -24, 36, 32), T);
  sbShape(c, sbS([[6, -26], [34, -24], [44, -14], [30, -10], [6, -14]]), '#7E8F58');
  for (const x of [-12, 10]) { sbShape(c, sbC(x, -40, 10), '#fff', { lw: 1.6 }); sbDot(c, x + 2, -39, 3.6); }
  sbShape(c, sbE(-34, -30, 7, 11), T, { lw: 1.4 }); sbShape(c, sbE(34, -36, 6, 10), T, { lw: 1.4 });
  sbLine(c, [[-14, -6], [0, -2], [14, -6]], 2.2); sbShape(c, sbP([[-6, -4], [-4, 2], [-2, -3]]), '#fff', { lw: 1 });
  for (const x of [-40, 30]) { sbShape(c, sbE(x, 2, 10, 6), T, { lw: 1.4 }); for (let k = 0; k < 3; k++) sbLine(c, [[x - 6 + k * 6, -2], [x - 6 + k * 6, 6]], 1.2); }
};
SBC.bridge = (c, w = 300, h = 50) => {
  sbShape(c, sbS([[-w / 2, 0], [-w / 4, -h], [w / 4, -h], [w / 2, 0], [w / 2 - 10, 0], [w / 4 - 6, -h + 14], [-w / 4 + 6, -h + 14], [-w / 2 + 10, 0]]), '#A06A3E');
  for (let i = -5; i <= 5; i++) { const x = i * w / 12, y = -h * (1 - Math.pow(Math.abs(x) / (w / 2), 2)) - 2; sbLine(c, [[x, y], [x, y - 22]], 2.6, '#7A4A2A', false); }
  sbLine(c, [[-w / 2, -20], [-w / 4, -h - 22], [w / 4, -h - 22], [w / 2, -20]], 2.6, '#7A4A2A');
};
SBC.river = (c, y = 255, h = 45) => { sbShape(c, sbS([[-20, y], [140, y - 6], [320, y + 4], [480, y - 4], [480, y + h], [-20, y + h]]), '#6FA8CC', { lw: 1.4, inkA: .6 }); c.save(); c.globalAlpha = .6; for (let i = 0; i < 14; i++) { const x = (i * 37) % 460, yy = y + 10 + (i * 13) % (h - 14); sbLine(c, [[x, yy], [x + 8, yy - 3], [x + 16, yy]], 1.4, '#E4F2FA'); } c.restore(); };
SBC.splash = (c) => { for (let i = 0; i < 9; i++) { const a = -Math.PI * (.1 + i * .1); sbShape(c, sbE(Math.cos(a) * 30, -10 + Math.sin(a) * 30, 4, 8, a + Math.PI / 2), '#9FD0F0', { lw: 1.2 }); } };
SBC.hen = (c, pose = 'stand') => {
  const R = '#B5452E';
  sbLine(c, [[-4, -14], [-6, 0], [-10, 1]], 2.4, '#E0A52A'); sbLine(c, [[6, -14], [6, 0], [2, 1]], 2.4, '#E0A52A');
  sbShape(c, sbS([[-20, -34], [-34, -50], [-30, -34], [-36, -38], [-26, -24]]), '#7A2A1E', { lw: 1.4 });
  sbShape(c, sbE(0, -26, 22, 16), R); sbShape(c, sbE(-2, -26, 12, 8, -.2), '#962F22', { lw: 1.2 });
  sbShape(c, sbC(16, -44, 10), R); sbShape(c, sbS([[10, -52], [12, -60], [16, -55], [19, -61], [22, -53]]), '#E2342E', { lw: 1.2 });
  sbShape(c, sbP([[24, -46], [32, -43], [24, -40]]), '#E8A33A', { lw: 1 }); sbShape(c, sbE(23, -36, 3, 5), '#E2342E', { lw: 1 }); sbEye(c, 19, -46, 1.8);
  if (pose === 'scythe') { sbLine(c, [[14, -24], [28, -70]], 2.4, '#7A5230', false); sbShape(c, sbS([[28, -70], [46, -74], [60, -62], [44, -68]]), '#C9CDD2', { lw: 1.3 }); }
  if (pose === 'sack') sbShape(c, sbS([[-30, -30], [-26, -60], [-20, -64], [-12, -60], [-8, -30]]), '#E8DCC2');
  if (pose === 'loaf') SBC.loaf(c, 34, -26, .8);
  if (pose === 'seeds') for (let i = 0; i < 5; i++) sbDot(c, 30 + i * 5, -6 + (i % 2) * 3, 2, '#E2B85A');
};
SBC.chick = (c) => { sbLine(c, [[-2, -6], [-2, 0]], 1.6, '#E0A52A'); sbLine(c, [[3, -6], [3, 0]], 1.6, '#E0A52A'); sbShape(c, sbE(0, -10, 9, 7), '#F7D85A', { lw: 1.4 }); sbShape(c, sbC(6, -18, 6), '#F7D85A', { lw: 1.4 }); sbEye(c, 8, -19, 1.2); sbShape(c, sbP([[11, -18], [15, -17], [11, -16]]), '#E8A33A', { lw: .8 }); };
SBC.duck = (c, pose = 'stand') => {
  if (pose === 'lie') { sbShape(c, sbE(0, -12, 24, 12), '#F7F5EE'); sbShape(c, sbC(24, -20, 10), '#F7F5EE'); sbShape(c, sbE(36, -18, 8, 3.5), '#EE9A2E', { lw: 1.2 }); sbEye(c, 26, -22, 1.6, true); return; }
  sbLine(c, [[-2, -10], [-2, 0]], 2.4, '#EE9A2E'); sbLine(c, [[6, -10], [6, 0]], 2.4, '#EE9A2E');
  sbShape(c, sbS([[-26, -22], [-20, -32], [4, -30], [20, -22], [18, -10], [-10, -8]]), '#F7F5EE');
  sbShape(c, sbC(18, -40, 10), '#F7F5EE'); sbShape(c, sbE(30, -38, 9, 3.5), '#EE9A2E', { lw: 1.2 }); sbEye(c, 20, -42, 1.7);
};
SBC.wheat = (c, n = 9, h = 70, seed = 6) => { const r = sbRand(seed); for (let i = 0; i < n; i++) { const x = (i - n / 2) * 9 + r() * 4, hh = h * (.8 + r() * .3); sbLine(c, [[x, 0], [x + 3, -hh]], 1.6, '#B8962E'); for (let k = 0; k < 5; k++) { sbShape(c, sbE(x + 3 - 3, -hh + k * 6, 2.4, 4, -.5), '#E2B85A', { lw: .9 }); sbShape(c, sbE(x + 3 + 3, -hh + k * 6 + 2, 2.4, 4, .5), '#E2B85A', { lw: .9 }); } } };
SBC.windmill = (c) => {
  sbShape(c, sbP([[-24, 0], [-16, -90], [16, -90], [24, 0]]), '#E8D4AE'); sbShape(c, sbP([[-20, -88], [0, -112], [20, -88]]), '#A8503E');
  sbShape(c, sbS([[-8, 0], [-8, -18], [0, -24], [8, -18], [8, 0]]), '#7A4A2A', { lw: 1.4 });
  for (let i = 0; i < 4; i++) { const a = .5 + i * Math.PI / 2, x1 = Math.cos(a) * 70, y1 = -96 + Math.sin(a) * 70; sbShape(c, sbP([[0, -96], [x1 + Math.cos(a + 1.57) * 9, y1 + Math.sin(a + 1.57) * 9], [x1, y1], [Math.cos(a) * 14, -96 + Math.sin(a) * 14]]), '#F4EAD0', { lw: 1.4 }); }
  sbShape(c, sbC(0, -96, 5), '#7A4A2A', { lw: 1.2 });
};
SBC.loaf = (c, x = 0, y = 0, s = 1) => { sbAt(c, x, y, s, false, () => { sbShape(c, sbS([[-24, 0], [-26, -12], [-16, -22], [0, -26], [16, -22], [26, -12], [24, 0]]), '#C7893F'); for (const xx of [-10, 0, 10]) sbLine(c, [[xx - 4, -20], [xx + 4, -14]], 1.6, '#8C5A2A'); }); };
SBC.table = (c, w = 120) => { sbShape(c, sbP([[-w / 2, -44], [w / 2, -44], [w / 2, -36], [-w / 2, -36]]), '#9B6B3E'); for (const x of [-w / 2 + 8, w / 2 - 8]) sbShape(c, sbP([[x - 4, -36], [x + 4, -36], [x + 4, 0], [x - 4, 0]]), '#8A5A30', { lw: 1.4 }); };
SBC.bowl = (c) => { sbShape(c, sbS([[-20, -14], [20, -14], [14, 0], [-14, 0]]), '#C78B4E'); sbShape(c, sbE(0, -14, 20, 4), '#E2B85A', { lw: 1.2 }); };

// ---------------- decorations ----------------
function sbSprig(c, x, y, s = 1, col = '#7A9A5A') {   // a small leafy ornament for page corners and "The End"
  sbAt(c, x, y, s, false, () => {
    sbLine(c, [[-40, 0], [0, -4], [40, 0]], 1.6, col);
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const xx = sx * (10 + i * 10); sbShape(c, sbE(xx, -8, 5, 2.4, sx * -.6), col, { lw: .8, inkA: .6 }); sbShape(c, sbE(xx + sx * 3, 4, 5, 2.4, sx * .6), col, { lw: .8, inkA: .6 }); }
    sbShape(c, sbC(0, -4, 3.5), '#C25B4E', { lw: .8 });
  });
}
