// ============================================================================
// A REAL CHRISTMAS BOOK: "Christmas in Ritual and Tradition, Christian and Pagan" by Clement A. Miles (London:
// T. Fisher Unwin, 1912). Public domain (Miles died in 1918); text and plates from Project Gutenberg eBook #19098.
// It stands on the shelf beside the rock book, and opens on Wendell's lap like the others (refbooks.js).
// Every quotation on these pages is Miles's own words; the plates are the book's own illustrations (xmasbook/).
// ============================================================================
REF_BOOKS.xmas = { id: 'xmasbook', item: 'xmas_book', title: 'Christmas in Ritual and Tradition', sub: 'Christian and Pagan', cloth: '#2F4A33', gold: '#D9B65A', spine: 'CHRISTMAS · MILES' };
const XB = { imgs: {}, ready: null };
const XB_PLATES = {
  magi: ['image01', 'The Adoration of the Magi (detail). Gentile da Fabriano.'],
  shepherds: ['image05', 'The Adoration of the Shepherds. By Fouquet.'],
  nativity: ['image08', 'The Nativity. French, fifteenth century.'],
  mummers: ['image18', 'Christmas Eve in Devonshire: the mummers coming in.'],
  tree: ['image19', 'The German Christmas-tree in the eighteenth century. From an engraving by Joseph Kellner.'],
  morning: ['image20', 'Christmas morning in Lower Austria. By Ferdinand Waldmüller.']
};
function xbLoad() {
  if (XB.ready) return XB.ready;
  XB.ready = Promise.all(Object.entries(XB_PLATES).map(([k, [f]]) => new Promise(res => { const im = new Image(); im.onload = () => { XB.imgs[k] = im; res(); }; im.onerror = () => res(); im.src = 'xmasbook/' + f + '.jpg'; })));
  return XB.ready;
}
// the passages, word for word
const XB_TEXT = {
  names: ['The Names of the Festival', 'The names given to the feast by different European peoples throw a certain amount of light on its history. Let us take five of them: Christmas, Weihnacht, Noël, Calendas, and Yule, and see what they suggest.\n\nThe English Christmas and its Dutch equivalent Kerstmisse, plainly point to the ecclesiastical side of the festival.\n\nWhen and where did the keeping of Christmas begin? Many details of its early history remain in uncertainty, but it is fairly clear that the earliest celebration of the Birth of Christ on December 25 took place at Rome about the middle of the fourth century.', 20],
  sun: ['December 25 and the Birthday of the Sun', 'The Dies Natalis Invicti was probably first celebrated in Rome by order of the Emperor Aurelian (270-5).\n\nWhat more natural than that the Church should choose this day to celebrate the rising of her Sun of Righteousness?\n\nThere is no direct evidence of deliberate substitution, but at all events ecclesiastical writers soon after the foundation of Christmas made good use of the idea that the birthday of the Saviour had replaced the birthday of the sun.', 23],
  saturn: ['The Saturnalia', 'It was preceded, moreover, by the Saturnalia (December 17 to 23) which had many like features, and must have formed practically one festive season with it.', 25],
  tree: ['The Christmas-tree', 'The most widespread, and to children the most delightful, of all festal institutions is the Christmas-tree. As most people know, it is a German creation.\n\nThe first historical mention of the Christmas-tree is found in the notes of a certain Strasburg citizen of unknown name, written in the year 1605. "At Christmas," he writes, "they set up fir-trees in the parlours at Strasburg and hang thereon roses cut out of many-coloured paper, apples, wafers, gold-foil, sweets, &c."', 265],
  nicholas: ['St. Nicholas', 'It is not easy either to get at the historic facts about St. Nicholas, the fourth-century bishop of Myra in Asia Minor, or to ascertain why he became the patron saint of boys.\n\nIn western and southern Germany, however, and in Austria, Switzerland, and the Low Countries, it is still a day of joy for children.', 220]
};
function xbPlate(k) { return { kind: 'custom', plate: k, draw: (c, P, side) => {
  const { L: l, R } = refPageFrame(c, side), im = XB.imgs[k], cap = XB_PLATES[k][1], maxH = 450;
  if (im) { const s = Math.min((R - l) / im.width, maxH / im.height), w = im.width * s, h = im.height * s, x = l + (R - l - w) / 2, y = 70 + (maxH - h) / 2;
    c.fillStyle = 'rgba(60,45,25,.18)'; c.fillRect(x + 4, y + 5, w, h); c.drawImage(im, x, y, w, h); c.strokeStyle = '#5A4A30'; c.lineWidth = 1.5; c.strokeRect(x, y, w, h);
    // (a tissue guard's faint shadow, like the plates in old books)
  } else { c.fillStyle = '#E4D9C0'; c.fillRect(l, 70, R - l, maxH); }
  c.fillStyle = '#3B2A1E'; c.textAlign = 'center'; c.font = 'italic 17px Georgia, serif'; sbWrap(c, cap.toUpperCase(), R - l - 20).forEach((t, i) => c.fillText(t.trim(), (l + R) / 2, 560 + i * 22)); c.textAlign = 'left'; } }; }
function xbText(key, extra) { const [head, body, num] = XB_TEXT[key]; return { kind: 'custom', num, topic: key, draw: (c, P, side) => {
  const { L: l, R } = refPageFrame(c, side); c.fillStyle = REF_BOOKS.xmas.cloth; c.textAlign = 'center'; c.font = '700 26px Georgia, serif'; c.fillText(head, (l + R) / 2, 70);
  c.strokeStyle = '#8A7A5A'; c.lineWidth = 1; c.beginPath(); c.moveTo((l + R) / 2 - 60, 88); c.lineTo((l + R) / 2 + 60, 88); c.stroke(); c.textAlign = 'left';
  c.fillStyle = '#2E2216'; let y = refText(c, body, l, R, 122, extra ? 420 : SBP.H - 70, 21, 15);
  if (extra) { const [h2, b2] = XB_TEXT[extra]; c.fillStyle = REF_BOOKS.xmas.cloth; c.font = '700 21px Georgia, serif'; c.fillText(h2, l, y + 30); c.fillStyle = '#2E2216'; refText(c, b2, l, R, y + 62, SBP.H - 70, 19, 14); }
  refFoot(c, P, side); } }; }
function xmasBookLayout() {
  const bk = REF_BOOKS.xmas; if (bk.layout) return bk.layout;
  const title = { kind: 'custom', draw: (c, P, side) => { const { L: l, R } = refPageFrame(c, side), cx = (l + R) / 2; c.textAlign = 'center';
    c.fillStyle = '#2E2216'; c.font = '700 40px Georgia, serif'; ['CHRISTMAS', 'IN RITUAL AND', 'TRADITION'].forEach((t, i) => c.fillText(t, cx, 150 + i * 48));
    c.font = 'italic 24px Georgia, serif'; c.fillText('Christian and Pagan', cx, 318); c.font = '20px Georgia, serif'; c.fillText('BY', cx, 380); c.font = '700 26px Georgia, serif'; c.fillText('CLEMENT A. MILES', cx, 414);
    c.font = 'italic 16px Georgia, serif'; c.fillText('With four coloured plates and seventeen other illustrations', cx, 460);
    c.font = '18px Georgia, serif'; c.fillText('T. FISHER UNWIN', cx, SBP.H - 100); c.fillText('LONDON: ADELPHI TERRACE', cx, SBP.H - 76); c.fillText('1912', cx, SBP.H - 52); c.textAlign = 'left'; } };
  const L = [{ kind: 'endpaper' }, title, xbPlate('magi'), xbText('names'), xbPlate('shepherds'), xbPlate('nativity'), xbText('sun'), xbPlate('mummers'), xbPlate('tree'), xbText('tree'), xbPlate('morning'), xbText('nicholas')];
  // (the Saturnalia passage goes under the mummers plate's facing page: the Dec 25 page carries it as a second section)
  L[6] = xbText('sun', 'saturn');
  if (L.length % 2) L.push({ kind: 'blank' });
  L.forEach((p, i) => { p.n = i; p.book = bk; }); return (bk.layout = L);
}
const XB_PAGE = { names: 3, nativity: 5, sun: 6, tree: 9, nicholas: 11 };
// the cover: dark green cloth, gilt title and rules, and a gilt holly sprig
function xbCover(c, W = 512, H = 640) {
  const bk = REF_BOOKS.xmas; c.fillStyle = bk.cloth; c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = .2; c.globalCompositeOperation = 'multiply'; c.fillStyle = c.createPattern(sbGrain(), 'repeat'); c.fillRect(0, 0, W, H); c.restore();
  c.strokeStyle = bk.gold; c.lineWidth = 5; c.strokeRect(28, 28, W - 56, H - 56); c.lineWidth = 1.5; c.strokeRect(40, 40, W - 80, H - 80);
  c.fillStyle = bk.gold; c.textAlign = 'center'; c.font = '700 50px Georgia, serif'; c.fillText('CHRISTMAS', W / 2, 130);
  c.font = '700 28px Georgia, serif'; c.fillText('IN RITUAL AND TRADITION', W / 2, 176); c.font = 'italic 24px Georgia, serif'; c.fillText('Christian and Pagan', W / 2, 214);
  // holly: three leaves and berries, in gilt
  const leaf = (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-60, 0); for (let k = 0; k <= 6; k++) { const t = k / 6, xx = -60 + 120 * t; c.lineTo(xx, -(k % 2 ? 26 : 16) * Math.sin(Math.PI * t) - 2); } for (let k = 6; k >= 0; k--) { const t = k / 6, xx = -60 + 120 * t; c.lineTo(xx, (k % 2 ? 26 : 16) * Math.sin(Math.PI * t) + 2); } c.closePath(); c.fill(); c.restore(); };
  leaf(W / 2 - 62, 360, -.5); leaf(W / 2 + 62, 360, .5); leaf(W / 2, 318, Math.PI / 2);
  c.fillStyle = '#B5322E'; for (const [x, y] of [[-14, 372], [14, 374], [0, 392]]) { c.beginPath(); c.arc(W / 2 + x, y, 13, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = bk.gold; c.font = '700 26px Georgia, serif'; c.fillText('CLEMENT A. MILES', W / 2, H - 92); c.textAlign = 'left';
}
// on the shelf, next to the rock book
function buildXmasBook() {
  const bk = REF_BOOKS.xmas, D = .2, Tk = .045, Hh = .26;
  const g = new THREE.Group(); g.name = 'Xmas_Book';
  const cloth = new THREE.MeshStandardMaterial({ color: bk.cloth, roughness: .8 }), paper = new THREE.MeshStandardMaterial({ color: '#ECE2C8', roughness: .92 });
  const add = (geo, m, x, y, z) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; g.add(me); return me; };
  add(new THREE.BoxGeometry(D, .004, Hh), cloth, 0, -Tk / 2 + .002, Hh / 2); add(new THREE.BoxGeometry(D, .004, Hh), cloth, 0, Tk / 2 - .002, Hh / 2);
  add(new THREE.BoxGeometry(.006, Tk, Hh), cloth, -D / 2 + .003, 0, Hh / 2); add(new THREE.BoxGeometry(D - .008, Tk - .008, Hh - .012), paper, .002, 0, Hh / 2);
  const { ctx: sc, tex: st } = canvasTex(64, 512); refSpine(sc, bk, 64, 512); st.needsUpdate = true;
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(Tk, Hh), new THREE.MeshStandardMaterial({ map: st, roughness: .7 })); sp.rotation.set(Math.PI / 2, 0, -Math.PI / 2, 'ZYX'); sp.position.set(-D / 2 - .0006, 0, Hh / 2); g.add(sp);
  const { ctx: cc, tex: ct } = canvasTex(512, 640); xbCover(cc); ct.needsUpdate = true; ct.anisotropy = 8;
  const cm = new THREE.MeshStandardMaterial({ map: ct, roughness: .72 }), cv = new THREE.Mesh(new THREE.PlaneGeometry(D, Hh), cm); cv.rotation.x = Math.PI / 2; cv.position.set(0, -Tk / 2 - .0006, Hh / 2); g.add(cv);
  const rb = SBR.items[REF_BOOKS.rocks.id], p0 = rb ? rb.g.position : V(4.2, 1.2, 1.0);
  g.position.set(p0.x, p0.y + .047, p0.z); COLL.props.add(g);
  regItem('xmas_book', g, "Wendell's Christmas book"); GRIP_AT.xmas_book = .45;
  SBR.items[bk.id] = { g, bk, coverMat: cm };
}
