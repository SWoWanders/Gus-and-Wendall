// ============================================================================
// REAL BOOKS WITH PAGES: The Big Book of Art, and Wendell's rock book ("Rocks and Minerals").
// Both open on Wendell's lap in the lounge chair, the same way the storybooks do at Reading Time (storyread.js):
// a cover that swings open, page piles, and real pages turned by hand. Their pages are drawn here.
//  - The Big Book of Art: Wendell turns to the page for whatever the Magic Frame is showing: the picture itself on the
//    left, and its entry (who made it, what it is made of, what to notice, where it lives) on the right.
//  - Rocks and Minerals: a field guide with a drawn picture and true facts for each rock.
// ============================================================================
const REF_BOOKS = {
  art: { id: 'artbook', item: 'art_book', title: 'The Big Book of Art', sub: 'Pictures from all over the world', cloth: '#7A2E5E', gold: '#D8B24A', spine: 'THE BIG BOOK OF ART' },
  rocks: { id: 'rockbook', item: 'rock_book', title: 'Rocks and Minerals', sub: 'A field guide for curious people', cloth: '#4E5B3A', gold: '#E0C878', spine: 'ROCKS AND MINERALS' }
};
// ---- covers ----
function refCover(c, bk, W = 512, H = 640) {
  c.fillStyle = bk.cloth; c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = .18; c.globalCompositeOperation = 'multiply'; c.fillStyle = c.createPattern(sbGrain(), 'repeat'); c.fillRect(0, 0, W, H); c.restore();
  c.strokeStyle = bk.gold; c.lineWidth = 6; c.strokeRect(30, 30, W - 60, H - 60); c.lineWidth = 2; c.strokeRect(44, 44, W - 88, H - 88);
  c.fillStyle = bk.gold; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '700 54px Georgia, serif';
  sbWrap(c, bk.title, W - 120).forEach((l, i) => c.fillText(l.trim(), W / 2, 140 + i * 62));
  c.font = 'italic 24px Georgia, serif'; c.fillText(bk.sub, W / 2, H - 80);
  if (bk.id === 'artbook') {        // an easel with a little painting
    c.lineWidth = 7; c.beginPath(); c.moveTo(W / 2 - 80, 520); c.lineTo(W / 2, 290); c.lineTo(W / 2 + 80, 520); c.moveTo(W / 2, 290); c.lineTo(W / 2, 520); c.stroke();
    c.fillStyle = '#F4EBD3'; c.fillRect(W / 2 - 75, 320, 150, 115); for (const [x, y, r, col] of [[-30, 360, 18, '#E8343B'], [10, 380, 22, '#2E6FD8'], [40, 355, 14, '#FFD23F'], [-5, 410, 12, '#3E8F55']]) { c.fillStyle = col; c.beginPath(); c.arc(W / 2 + x, y, r, 0, 7); c.fill(); }
  } else { drawRock(c, 'geode', W / 2 - 110, 300, 220, 200, true); }
}
function refSpine(c, bk, w, h) { sbDrawSpine(c, { ...bk, spine: bk.spine }, w, h); }

// ---- the rocks: pictures drawn here, facts checked against standard geology references ----
const ROCKS = [
  { k: 'granite', name: 'Granite', kind: 'igneous', facts: 'Granite is made when melted rock cools very slowly, deep underground. Because it cools so slowly, its crystals grow big enough to see: pink or white feldspar, glassy grey quartz, and little black specks.' },
  { k: 'obsidian', name: 'Obsidian', kind: 'igneous', facts: 'Obsidian is volcano glass. The lava cooled so fast that no crystals had time to grow. Its broken edges are so sharp that, long ago, people made knives and arrowheads from it.' },
  { k: 'pumice', name: 'Pumice', kind: 'igneous', facts: 'Pumice comes from a volcano too, from lava full of gas bubbles. It is so full of tiny holes that it is light enough to float on water!' },
  { k: 'geode', name: 'Geode', kind: 'a rock surprise', facts: 'From the outside, a geode looks like a plain, lumpy rock. But it is hollow inside, and lined with sparkling crystals that grew there, very slowly, over a very long time.' },
  { k: 'amethyst', name: 'Amethyst', kind: 'mineral', facts: 'Amethyst is quartz that grew purple. It is the official mineral of Ontario, and there is a lot of it near Thunder Bay.' },
  { k: 'sandstone', name: 'Sandstone', kind: 'sedimentary', facts: 'Sandstone is made of grains of sand, pressed and stuck together over a very long time. The Parliament Buildings in Ottawa are built from sandstone dug near Nepean.' },
  { k: 'limestone', name: 'Limestone', kind: 'sedimentary', facts: 'Much limestone is made from the shells of tiny sea creatures. Ottawa sits on limestone from a sea that was here long, long ago, and you can still find fossil shells in it.' },
  { k: 'marble', name: 'Marble', kind: 'metamorphic', facts: 'Marble starts as limestone. Heat and squeezing, deep underground, change it into a smooth stone with swirly lines. Sculptors love to carve it.' },
  { k: 'slate', name: 'Slate', kind: 'metamorphic', facts: 'Slate was once mud. Heat and pressure turned it to stone that splits into flat sheets. Long ago it was used for roofs, and for children\'s writing boards at school.' },
  { k: 'quartz', name: 'Quartz', kind: 'mineral', facts: 'Quartz is one of the most common minerals on Earth. Its crystals have six sides and a pointy end, and it is hard enough to scratch glass.' },
  { k: 'mica', name: 'Mica', kind: 'mineral', facts: 'Mica peels apart into thin, shiny sheets you can almost see through. Long ago, it was used for the little windows in wood stoves.' },
  { k: 'sodalite', name: 'Sodalite', kind: 'mineral', facts: 'Sodalite is a deep blue stone, often with white streaks. Some of the bluest in the world comes from near Bancroft, here in Ontario.' }
];
const ROCK_KINDS = 'There are three big families of rocks. Igneous rocks were once melted, like lava. Sedimentary rocks are made of little bits, pressed together in layers. Metamorphic rocks were changed by heat and squeezing.';
// a rock's picture, drawn on a page
function drawRock(c, k, x, y, w, h, cover = false) {
  const R = mulberry32([...k].reduce((a, ch) => a + ch.charCodeAt(0), 0) * 99), cx = x + w / 2, cy = y + h / 2, rr = Math.min(w, h) * .42;
  const blob = (r, lump = .18) => { c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.283, q = r * (1 + (Math.sin(a * 3 + 1) + Math.sin(a * 5 + 2) * .5) * lump * .5); const px = cx + Math.cos(a) * q * 1.15, py = cy + Math.sin(a) * q * .85; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); };
  const speck = (cols, n, sz) => { c.save(); blob(rr); c.clip(); for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; c.beginPath(); c.ellipse(x + R() * w, y + R() * h, sz * (.5 + R()), sz * (.4 + R() * .7), R() * 3, 0, 7); c.fill(); } c.restore(); };
  const outline = () => { blob(rr); c.strokeStyle = 'rgba(40,30,20,.6)'; c.lineWidth = 3; c.stroke(); };
  const shine = (a = .35) => { c.save(); blob(rr); c.clip(); const g = c.createRadialGradient(cx - rr * .4, cy - rr * .4, 2, cx - rr * .4, cy - rr * .4, rr * 1.1); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x, y, w, h); c.restore(); };
  const fill = col => { blob(rr); c.fillStyle = col; c.fill(); };
  const crystal = (bx, by, s, ang, col, edge) => { c.save(); c.translate(bx, by); c.rotate(ang); c.beginPath(); c.moveTo(-s * .22, 0); c.lineTo(-s * .22, -s * .7); c.lineTo(0, -s); c.lineTo(s * .22, -s * .7); c.lineTo(s * .22, 0); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = edge; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s); c.stroke(); c.restore(); };
  if (k === 'granite') { fill('#C9B8AE'); speck(['#E8A8A0', '#F2E6DA', '#8C8C8C', '#2A2A2A', '#D98E85'], 220, 7); outline(); }
  else if (k === 'obsidian') { fill('#16141A'); c.save(); blob(rr); c.clip(); c.strokeStyle = 'rgba(160,170,190,.35)'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(cx - rr * .3, cy + rr * .2, rr * (.3 + i * .18), -1.9, -.4); c.stroke(); } c.restore(); shine(.5); outline(); }
  else if (k === 'pumice') { fill('#D8D2C4'); c.save(); blob(rr); c.clip(); for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(110,100,90,.55)'; c.beginPath(); c.arc(x + R() * w, y + R() * h, 1.5 + R() * 4, 0, 7); c.fill(); } c.restore(); outline();
    if (!cover) { c.strokeStyle = '#5E9CD0'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 20; i++) { const px = x + i * w / 20, py = cy + rr * .6 + Math.sin(i) * 4; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); } }
  else if (k === 'geode') {           // the plain outside (a potato!) and, beside it, the other half, cut open
    const ox = cx - w * .22, gx = cx + w * .22, r2 = rr * .72;
    c.fillStyle = '#9C8264'; c.beginPath(); c.ellipse(ox, cy, r2 * 1.1, r2 * .85, .2, 0, 7); c.fill(); c.fillStyle = 'rgba(60,40,20,.35)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(ox - r2 + R() * r2 * 2, cy - r2 * .7 + R() * r2 * 1.4, 2 + R() * 3, 0, 7); c.fill(); }
    c.fillStyle = '#9C8264'; c.beginPath(); c.ellipse(gx, cy, r2 * 1.1, r2 * .85, -.2, 0, 7); c.fill(); c.fillStyle = '#E8E0F0'; c.beginPath(); c.ellipse(gx, cy, r2 * .9, r2 * .66, -.2, 0, 7); c.fill();
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, px = gx + Math.cos(a) * r2 * .72, py = cy + Math.sin(a) * r2 * .5; crystal(px, py, r2 * .4, a - Math.PI / 2 + Math.PI, i % 3 ? '#9B6FD0' : '#C9A8EC', '#6A4596'); }
    c.fillStyle = '#5A3F86'; c.beginPath(); c.ellipse(gx, cy, r2 * .28, r2 * .18, -.2, 0, 7); c.fill(); }
  else if (k === 'amethyst') { c.fillStyle = '#8A7A66'; c.beginPath(); c.ellipse(cx, cy + rr * .55, rr * 1.1, rr * .3, 0, 0, 7); c.fill(); for (let i = 0; i < 9; i++) crystal(cx - rr * .8 + i * rr * .2, cy + rr * .5, rr * (.6 + R() * .6), (R() - .5) * .8, ['#7B4FB6', '#9B6FD0', '#B794E0'][i % 3], '#4A2E7A'); }
  else if (k === 'sandstone') { fill('#D9B27A'); c.save(); blob(rr); c.clip(); for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? 'rgba(160,100,50,.25)' : 'rgba(255,240,200,.25)'; c.fillRect(x, cy - rr + i * rr * .3, w, rr * .15); } speck(['#B8864A', '#EED3A0'], 160, 2.5); c.restore(); outline(); }
  else if (k === 'limestone') { fill('#BDB9AE'); speck(['#A8A398', '#D2CEC4'], 120, 4); c.save(); c.strokeStyle = '#6E6A60'; c.lineWidth = 3; c.translate(cx + rr * .1, cy); c.beginPath(); for (let a = 0; a < 14; a += .3) { const r = 3 + a * 2.6; const px = Math.cos(a) * r, py = Math.sin(a) * r; a ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore(); outline(); }
  else if (k === 'marble') { fill('#F2F0EA'); c.save(); blob(rr); c.clip(); c.strokeStyle = 'rgba(120,120,130,.6)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); let px = x, py = y + R() * h; c.moveTo(px, py); for (let j = 0; j < 12; j++) { px += w / 12; py += (R() - .5) * 30; c.lineTo(px, py); } c.stroke(); } c.restore(); shine(.4); outline(); }
  else if (k === 'slate') { for (let i = 0; i < 4; i++) { c.fillStyle = ['#3E4650', '#4A535E', '#353C45', '#525B66'][i]; c.beginPath(); c.moveTo(cx - rr * 1.2 + i * 8, cy - rr * .3 + i * 12); c.lineTo(cx + rr * 1.1 + i * 6, cy - rr * .45 + i * 12); c.lineTo(cx + rr * 1.15, cy - rr * .2 + i * 12); c.lineTo(cx - rr * 1.1, cy - rr * .05 + i * 12); c.closePath(); c.fill(); } }
  else if (k === 'quartz') { c.fillStyle = '#B8AFA4'; c.beginPath(); c.ellipse(cx, cy + rr * .55, rr * 1.05, rr * .28, 0, 0, 7); c.fill(); for (let i = 0; i < 5; i++) crystal(cx - rr * .55 + i * rr * .28, cy + rr * .5, rr * (.8 + R() * .5), (i - 2) * .2, 'rgba(235,240,245,.9)', '#8A9AAA'); }
  else if (k === 'mica') { for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(${200 - i * 12},${170 - i * 10},${100 - i * 6},.85)`; c.beginPath(); c.moveTo(cx - rr + i * 3, cy - rr * .5 + i * 7); c.lineTo(cx + rr * .9 + i * 2, cy - rr * .62 + i * 7); c.lineTo(cx + rr + i * 2, cy + rr * .2 + i * 7); c.lineTo(cx - rr * .9 + i * 3, cy + rr * .3 + i * 7); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,250,220,.7)'; c.lineWidth = 1.5; c.stroke(); }
    c.save(); c.translate(cx + rr * .7, cy - rr * .9); c.rotate(-.5); c.fillStyle = 'rgba(230,215,160,.6)'; c.fillRect(0, 0, rr * .7, rr * .35); c.restore(); }
  else if (k === 'sodalite') { fill('#24419A'); c.save(); blob(rr); c.clip(); c.strokeStyle = 'rgba(240,240,255,.8)'; c.lineWidth = 4; for (let i = 0; i < 4; i++) { c.beginPath(); let px = x + R() * w, py = y; c.moveTo(px, py); for (let j = 0; j < 10; j++) { px += (R() - .5) * 30; py += h / 10; c.lineTo(px, py); } c.stroke(); } c.restore(); shine(.3); outline(); }
}
// one page of a reference book (P.kind: 'custom', with P.draw)
function refPageFrame(c, side) { const { W } = SBP, outer = side > 0 ? 34 : 48, inner = side > 0 ? 48 : 34; return { L: side > 0 ? inner : outer, R: W - (side > 0 ? outer : inner) }; }
function refText(c, text, L, R, y, maxY, big = 22, small = 15, font = 'Georgia, serif') {
  for (let px = big; px >= small; px--) { c.font = `${px}px ${font}`; const lines = sbWrap(c, text, R - L); if (y + lines.length * px * 1.32 <= maxY || px === small) { lines.forEach((l, i) => c.fillText(l.trim(), L, y + i * px * 1.32)); return y + lines.length * px * 1.32; } }
}
function refFoot(c, P, side) { const { W, H } = SBP; c.fillStyle = '#7A6A50'; c.font = '16px Georgia, serif'; c.textAlign = 'center'; c.fillText(String(P.num || P.n + 1), side > 0 ? W - 60 : 60, H - 28); c.textAlign = 'left'; }

const refTitle = bk => ({ kind: 'custom', draw: (c, P, side) => { const { L: l, R } = refPageFrame(c, side); c.textAlign = 'center'; c.fillStyle = bk.cloth; c.font = '700 46px Georgia, serif';
  const tl = sbWrap(c, bk.title, R - l); tl.forEach((t, i) => c.fillText(t.trim(), (l + R) / 2, 150 + i * 54)); c.fillStyle = '#5A4A3A'; c.font = 'italic 22px Georgia, serif'; c.fillText(bk.sub, (l + R) / 2, 170 + tl.length * 54);
  sbSprig(c, (l + R) / 2, 240 + tl.length * 54, 1.4, '#8A7A5A'); c.font = '18px Georgia, serif'; c.fillText('The Bytown Press', (l + R) / 2, SBP.H - 60); c.textAlign = 'left'; } });
// ---- Rocks and Minerals: endpaper, title, the three families, then a rock on every page ----
function rockLayout() {
  const bk = REF_BOOKS.rocks; if (bk.layout) return bk.layout;
  const L = [{ kind: 'endpaper' }, refTitle(bk), { kind: 'custom', draw: (c, P, side) => {
    const { L: l, R } = refPageFrame(c, side); c.fillStyle = bk.cloth; c.font = '700 34px Georgia, serif'; c.fillText('Three Families of Rocks', l, 80);
    c.fillStyle = '#3B2A1E'; let y = refText(c, ROCK_KINDS, l, R, 130, 360, 24, 18);
    [['granite', 'Igneous'], ['sandstone', 'Sedimentary'], ['marble', 'Metamorphic']].forEach(([k, n], i) => { const x = l + i * (R - l) / 3; drawRock(c, k, x + 4, y + 30, (R - l) / 3 - 8, 140); c.fillStyle = '#3B2A1E'; c.font = 'italic 17px Georgia, serif'; c.textAlign = 'center'; c.fillText(n, x + (R - l) / 6, y + 196); c.textAlign = 'left'; });
    refFoot(c, P, side); } }];
  for (const r of ROCKS) L.push({ kind: 'custom', rock: r.k, draw: (c, P, side) => {
    const { L: l, R } = refPageFrame(c, side); c.fillStyle = bk.cloth; c.font = '700 40px Georgia, serif'; c.fillText(r.name, l, 78);
    c.fillStyle = '#7A6A50'; c.font = 'italic 19px Georgia, serif'; c.fillText(r.kind === 'mineral' ? 'a mineral' : r.kind === 'a rock surprise' ? 'a rock surprise' : `an ${r.kind === 'igneous' ? 'igneous' : r.kind} rock`.replace('an sedimentary', 'a sedimentary').replace('an metamorphic', 'a metamorphic'), l, 106);
    c.fillStyle = '#FBF6EA'; c.fillRect(l, 126, R - l, 250); c.strokeStyle = '#C9BFA6'; c.lineWidth = 2; c.strokeRect(l, 126, R - l, 250); drawRock(c, r.k, l + 10, 136, R - l - 20, 230);
    c.fillStyle = '#3B2A1E'; refText(c, r.facts, l, R, 418, SBP.H - 60, 22, 16); refFoot(c, P, side); } });
  if (L.length % 2) L.push({ kind: 'blank' });
  L.forEach((p, i) => { p.n = i; p.book = bk; }); return (bk.layout = L);
}
const rockPage = k => rockLayout().findIndex(p => p.rock === k);

// ---- The Big Book of Art: some other entries to turn past, then the one for this picture ----
function artBookLayout(a) {
  const bk = REF_BOOKS.art, others = (ART.history || []).filter(o => o !== a && o.title).slice(-6).reverse(), num = 40 + Math.floor(Math.random() * 300);
  const otherPage = (o, k) => ({ kind: 'custom', num: num - 4 + k, draw: (c, P, side) => {
    const { L: l, R } = refPageFrame(c, side); c.fillStyle = bk.cloth; c.font = '700 26px Georgia, serif'; const tl = sbWrap(c, o ? o.title : 'Looking at Pictures', R - l); tl.slice(0, 2).forEach((t, i) => c.fillText(t.trim(), l, 70 + i * 30));
    if (o && o.imgEl) { const im = o.imgEl, k2 = Math.min((R - l) / im.width, 240 / im.height), w = im.width * k2, h = im.height * k2; c.drawImage(im, l + (R - l - w) / 2, 140, w, h); }
    else { c.fillStyle = '#E9DFC8'; c.fillRect(l, 140, R - l, 240); }
    c.fillStyle = '#3B2A1E'; refText(c, o ? (bookEntry(o)[0] || '') : GENRE_FACTS.picture, l, R, 420, SBP.H - 60, 19, 14); refFoot(c, P, side); } });
  const L = [{ kind: 'endpaper' }, refTitle(bk), otherPage(others[0], 0), otherPage(others[1], 1), otherPage(others[2], 2), otherPage(others[3], 3),
    { kind: 'custom', num, draw: (c, P, side) => {           // the picture
      const { L: l, R } = refPageFrame(c, side), im = a.imgEl, maxH0 = 420, ih = im ? Math.min(maxH0, im.height * Math.min((R - l) / im.width, maxH0 / im.height)) : maxH0, top = Math.max(60, (SBP.H - ih - 120) / 2), maxH = ih;
      if (im) { const k = Math.min((R - l) / im.width, maxH / im.height), w = im.width * k, h = im.height * k, x = l + (R - l - w) / 2; c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x + 5, top + 6, w, h); c.drawImage(im, x, top, w, h); c.strokeStyle = '#6E5418'; c.lineWidth = 3; c.strokeRect(x, top, w, h); }
      c.fillStyle = bk.cloth; c.textAlign = 'center'; const T = fitTitle(c, a.title || '', R - l, px => `italic 700 ${px}px Georgia, serif`, 26, 18, 15); c.font = `italic 700 ${T.px}px Georgia, serif`;
      T.lines.forEach((t, i) => c.fillText(t, (l + R) / 2, top + maxH + 40 + i * (T.px + 4)));
      c.fillStyle = '#5A4A3A'; c.font = '18px Georgia, serif'; c.fillText([String(a.artist || '').split(/[,(]/)[0].trim(), a.date].filter(Boolean).join(', ').slice(0, 60), (l + R) / 2, top + maxH + 48 + T.lines.length * (T.px + 4)); c.textAlign = 'left'; refFoot(c, P, side); } },
    { kind: 'custom', num: num + 1, draw: (c, P, side) => {   // the entry
      const { L: l, R } = refPageFrame(c, side), md = mediumOf(a), mu = museumOf(a);
      c.fillStyle = bk.cloth; c.font = '700 24px Georgia, serif'; c.fillText('About this picture', l, 62);
      c.fillStyle = '#3B2A1E'; const text = bookEntry(a).join('\n\n'); refText(c, text, l, R, 104, SBP.H - 90, 20, 13);
      c.fillStyle = '#7A6A50'; c.font = 'italic 15px Georgia, serif'; c.fillText([md && md.name.replace(/^an? /, ''), mu].filter(Boolean).join('  ·  ').slice(0, 64), l, SBP.H - 60); refFoot(c, P, side); } }];
  L.forEach((p, i) => { p.n = i; p.book = bk; }); bk.layout = L; return L;
}

// ---- on the shelf ----
function buildRefBooks() {
  const bk = REF_BOOKS.rocks, D = .19, Tk = .04, Hh = .25;
  const g = new THREE.Group(); g.name = 'Rock_Book';
  const cloth = new THREE.MeshStandardMaterial({ color: bk.cloth, roughness: .78 }), paper = new THREE.MeshStandardMaterial({ color: '#EFE6CF', roughness: .92 });
  const add = (geo, m, x, y, z) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; g.add(me); return me; };
  add(new THREE.BoxGeometry(D, .004, Hh), cloth, 0, -Tk / 2 + .002, Hh / 2); add(new THREE.BoxGeometry(D, .004, Hh), cloth, 0, Tk / 2 - .002, Hh / 2);
  add(new THREE.BoxGeometry(.006, Tk, Hh), cloth, -D / 2 + .003, 0, Hh / 2); add(new THREE.BoxGeometry(D - .008, Tk - .008, Hh - .012), paper, .002, 0, Hh / 2);
  const { ctx: sc, tex: st } = canvasTex(64, 512); refSpine(sc, bk, 64, 512); st.needsUpdate = true;
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(Tk, Hh), new THREE.MeshStandardMaterial({ map: st, roughness: .7 })); sp.rotation.set(Math.PI / 2, 0, -Math.PI / 2, 'ZYX'); sp.position.set(-D / 2 - .0006, 0, Hh / 2); g.add(sp);
  const { ctx: cc, tex: ct } = canvasTex(512, 640); refCover(cc, bk); ct.needsUpdate = true; ct.anisotropy = 8;
  const cm = new THREE.MeshStandardMaterial({ map: ct, roughness: .72 }), cv = new THREE.Mesh(new THREE.PlaneGeometry(D, Hh), cm); cv.rotation.x = Math.PI / 2; cv.position.set(0, -Tk / 2 - .0006, Hh / 2); g.add(cv);
  const first = Object.values(SBR.items)[0], p0 = first ? first.g.position : V(4.2, 1.2, 1.0);
  g.position.set(p0.x, p0.y + SB_BOOKS.length * .046 + .004, p0.z); COLL.props.add(g);
  regItem('rock_book', g, "Wendell's rock book"); GRIP_AT.rock_book = .45;
  SBR.items[bk.id] = { g, bk, coverMat: cm };
}
// the Big Book of Art (a box on the shelf) gets its proper cover the first time it is opened
function artBookCover() { if (SBR.items[REF_BOOKS.art.id]) return; const { ctx: ac, tex: at } = canvasTex(512, 640); refCover(ac, REF_BOOKS.art); at.needsUpdate = true; at.anisotropy = 8;
  SBR.items[REF_BOOKS.art.id] = { g: null, bk: REF_BOOKS.art, coverMat: new THREE.MeshStandardMaterial({ map: at, roughness: .72 }) }; }

// ---- reading one: to the chair, open it on the lap, and (optionally) Gus at the arm of the chair ----
const REFR = { on: null };
async function refOpen(which, gus = true, say = null) {
  const bk = REF_BOOKS[which], key = bk.item; REFR.on = which;
  for (const p of [WEN]) { if (p.posture !== 'stand') p.stand(); }
  if (which === 'rocks') rockLayout(); else if (which === 'xmas') { xmasBookLayout(); await xbLoad(); } else artBookCover();
  SHOW.camLock = false;
  await goTo(WEN, 'shelf'); await WEN.walkPath([SBR.stand]); WEN.faceToward(4.4, SBR.stand[1]); sbCam('shelf'); await sleep(300);
  await takeWithHand(WEN, key);
  await WEN.walkPath([...SBR.toChair, sbChair(0, -.62)]);
  const f = [Math.sin(SBR.chair.h), -Math.cos(SBR.chair.h)]; WEN.faceToward(WEN.pos().x + f[0], WEN.pos().y + f[1]); await sleep(400);
  const [sx, sy] = sbChair(0, -.2); WEN.sit(sx, sy, SBR.chair.h, .55, sbChair(0, -.62)); await sleep(300);
  ITEMS[key].obj.visible = false; WEN.dropRef(key); ITEMS[key].holder = null;
  const gusIn = gus ? (async () => { if (GUS.posture !== 'stand') GUS.stand(); await goTo(GUS, 'tvSide'); await GUS.walkPath([SBR.gusWait, ...SBR.gusVia, SBR.gusSpot]); const c = sbAtBook(V(0, 0, 0)); GUS.faceToward(c.x, c.y); await sleep(300); sbGusLean(true); GUS.look = c; })() : null;
  await sbOpen(bk, async () => { sbCam('cover'); await sleep(1100); });
  WEN.look = sbAtBook(V(0, 0, 0)); if (gusIn) { sbCam('two'); await gusIn; }
}
// turn to page n (fast through the ones in between)
async function refTurnTo(n) { const want = Math.floor(n / 2); sbCam('spread'); while (SBR.spread < want) if (!(await sbTurn(SBR.spread < want - 1 ? 600 : 1150))) break; await sleep(400); }
async function refClose() {
  const which = REFR.on; if (!which) return; const key = REF_BOOKS[which].item;
  sbGusLean(false); GUS.look = null; sbPov(false);
  await Promise.all([sbClose(), GUS.posture === 'stand' ? GUS.walkPath([SBR.gusVia[1], SBR.gusVia[0], SBR.gusWait]).catch(() => {}) : null]);
  sbCam('shelf');      // (cut away before he stands: rising out of the chair, his head would fill the reading close-up)
  sbPutAway(); WEN.look = null; ITEMS[key].obj.visible = true; WEN.take(key, 1); WEN.stand(); await sleep(300);
  await WEN.walkPath([...SBR.toChair.slice().reverse(), SBR.stand]); WEN.faceToward(4.4, SBR.stand[1]); await sleep(300); sbCam('shelf');
  await putWithHand(WEN, key, homeLocal(key), () => WEN.putBack(key));
  REFR.on = null; SHOW.camLock = false; if (which === 'art') REF_BOOKS.art.layout = null;
}
// after an interruption: the book back on its shelf
function refCleanup() {
  const which = REFR.on; if (!which) return; REFR.on = null; const key = REF_BOOKS[which].item, it = ITEMS[key];
  sbGusLean(false); sbPutAway(); if (SBR.pov) sbPov(false);
  if (it) { it.obj.visible = true; for (const p of [WEN, GUS]) if (p.holding[1] === key || p.holding[-1] === key) p.putBack(key); }
  if (WEN.posture === 'sit' && Math.hypot(WEN.pos().x - SBR.chair.x, WEN.pos().y - SBR.chair.y) < .5) WEN.stand();
}
// ---- the rock book in a skit: rocks_open, rocks_gus, rocks_<rock> (turn to that rock), rocks_close ----
async function rockStep(step) {
  if (step === 'open') { await refOpen('rocks', false); sbCam('page', 1); WEN.look = sbAtBook(V(SBR.W / 2, 0, 0)); return; }
  if (step === 'gus') { if (GUS.posture !== 'stand') GUS.stand(); await goTo(GUS, 'tvSide'); await GUS.walkPath([SBR.gusWait, ...SBR.gusVia, SBR.gusSpot]).catch(() => {}); const c = sbAtBook(V(0, 0, 0)); GUS.faceToward(c.x, c.y); await sleep(300); sbGusLean(true); GUS.look = c; sbCam('two'); return; }
  if (step === 'close') { await refClose(); return; }
  const n = rockPage(step); if (n < 0) return;
  await refTurnTo(n); const side = n % 2 ? 1 : -1; sbCam('page', side); const look = sbAtBook(V(side * SBR.W / 2, 0, 0)); WEN.look = look; GUS.look = look;
  if (GUS.sbLeanSide && Math.random() < .6) await sbGusPoint(side);
}
