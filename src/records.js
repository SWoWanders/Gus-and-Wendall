
// ============================================================================
// THE RECORD CORNER: a real shelf of records and a turntable that works
// Every album is a cardboard jacket (cover art on the front, tracklist on the back), a white paper inner sleeve
// with a round hole for the label, and the vinyl record itself. The turntable has a spinning platter, a spindle,
// a tonearm that swings and lifts, a cue lever and a start/stop button.
// The shelf: the console's front is two open cubbies. Wendell's records stand upright, tight, in alphabetical
// order by artist (of course). Gus's lean against the divider, a little higher-spirited.
// ============================================================================
const REC = { faceWork: new Map(), atWork: new Set(), stall: new Map(), albums: [], byKey: {}, tweens: [], hands: [], pile: [], lookAt: new Map(), onPlatter: null, busy: false, spin: 0, spinT: 0, needle: false, progress: 0, autoReturn: 0 };
// layout (root-local, metres, Z up): console x .06-.52, y .12-.98, top at .62
const RC = {
  top: .62, front: .52, cubbyFloor: .13, cubbyTop: .58, divider: [.54, .56],
  platter: [.34, .75, .69], pivot: [.22, .93, .735], armLen: .245, cue: [.45, .962, .69], startBtn: [.475, .585, .69],
  free: [.375, .31],            // the clear space on top, left of the turntable, for sleeves set down while playing
  gusAt: { shelf: [.92, .36], deck: [.88, .64] }, wenWatch: [.9, 1.3]
};
const ALBUM_LIST = [
  // Wendell's: alphabetical by artist
  { key: 'j3', kind: 'jazz', i: 3, owner: 'W', artist: 'The Be-bop Polyrythms', title: 'Bop Bop Bop!', look: 'image', img: BOP_COVER, src: 'sounds/bop-bop-bop.m4a', pal: ['#141414', '#F3E3B0', '#F3E3B0', '#2A2A2A'],
    tracks: [['Bop Bop Bop!', '2:45']], skipAt: [25.9, 26.92] },   // the punchy "bop" hits where the needle catches, in the Secret Message
  { key: 'c0', kind: 'classical', i: 0, owner: 'W', artist: 'Beethoven', title: 'Ode to Joy', by: 'The Rideau Chamber Orchestra', look: 'classical', pal: ['#F1E6CF', '#7A1F2B', '#C9A227', '#E9D9B8'],
    tracks: [['Ode to Joy', '4:12'], ['Turkish March', '2:05'], ['Minuet in G', '3:20'], ['Moonlight Sonata (Adagio)', '5:58'], ['Pathétique (Adagio)', '5:10'], ['Écossaise in E-flat', '1:12']] },
  { key: 'c1', kind: 'classical', i: 1, owner: 'W', artist: 'Beethoven', title: 'Für Elise', by: 'Margaret Ashdown, piano', look: 'classical', pal: ['#E8EEF0', '#24456B', '#B8892E', '#D7E2E8'],
    tracks: [['Für Elise', '3:05'], ['Bagatelle No. 1', '2:48'], ['Rage Over a Lost Penny', '6:02'], ['Sonatina in G', '3:15'], ['Écossaises', '2:10'], ['Bagatelle No. 4', '2:21']] },
  { key: 'j4', kind: 'jazz', i: 3, owner: 'W', artist: 'The Bytown Bossa Club', title: 'Canal Skates', look: 'bossa', pal: ['#E9F1F4', '#1F4E79', '#E86A4A', '#BFD8E6'],
    tracks: [['Canal Skates', '4:48'], ['Beavertail Bossa', '3:52'], ['Winterlude', '5:10'], ['Hot Chocolate Samba', '3:30'], ['Dows Lake Drift', '4:40'], ['Bridge to the Market', '4:05']] },
  { key: 'c5', kind: 'classical', i: 50, owner: 'W', artist: 'Holst', title: 'The Planets', by: 'The Bytown Concert Band', look: 'holst', holst: true, pal: ['#16204A', '#F2E6C2', '#C9A227', '#F1E6CF'],
    tracks: [['Mars', '7:58'], ['Venus', '8:21'], ['Mercury', '4:23'], ['Jupiter', '8:00'], ['Saturn', '9:12'], ['Uranus', '5:19'], ['Neptune', '7:50']] },
  { key: 'j5', kind: 'jazz', i: 4, owner: 'W', artist: 'The Library Cats', title: 'Quiet, Please', look: 'cats', pal: ['#F2C21B', '#17140F', '#EE5A24', '#F6EEDB'],
    tracks: [['Quiet, Please', '5:40'], ['Overdue Blues', '4:30'], ['Card Catalogue', '3:48'], ['Reading Lamp', '6:05'], ['Bookmark Ballad', '4:22'], ['Whisper Stacks', '5:15']] },
  { key: 'j6', kind: 'jazz', i: 5, owner: 'W', artist: 'The Maple Leaf Five', title: 'Sugar Shack Shuffle', look: 'maple', pal: ['#F6E7C8', '#8C2F1E', '#D9772E', '#EBD3A6'],
    tracks: [['Sugar Shack Shuffle', '3:50'], ['Taffy on the Snow', '3:12'], ['Sap Bucket Strut', '4:05'], ['Pancake Stack', '3:40'], ['Spring Thaw', '4:30'], ['Last Run of the Season', '5:02']] },
  { key: 'c2', kind: 'classical', i: 2, owner: 'W', artist: 'Mozart', title: 'A Little Night Music', by: 'The Bytown Strings', look: 'night', pal: ['#1C2340', '#E9D8A6', '#C9A227', '#2B3557'],
    tracks: [['I. Allegro', '5:46'], ['II. Romanze', '5:30'], ['III. Menuetto', '2:05'], ['IV. Rondo', '3:02'], ['Divertimento in D', '4:12'], ['Serenade No. 6', '4:40']] },
  { key: 'c4', kind: 'classical', i: 4, owner: 'W', artist: 'Mozart', title: 'Twelve Variations', by: 'Margaret Ashdown, piano', look: 'twinkle', pal: ['#F4E9E1', '#9C3D54', '#E0B44C', '#F0DDD3'],
    tracks: [['Theme', '0:48'], ['Variations I-IV', '4:10'], ['Variations V-VIII', '4:40'], ['Variations IX-XII', '5:02'], ['Rondo in D', '5:20'], ['Minuet in F', '1:30']] },
  { key: 'j2', kind: 'jazz', i: 2, owner: 'W', artist: 'Ottawa Valley Nocturne', title: 'Moonlit Window', look: 'moon', pal: ['#18243A', '#F2E6C2', '#7FA6C9', '#22324F'],
    tracks: [['Moonlit Window', '5:10'], ['Rideau Canal at Midnight', '4:44'], ['Snow on the Sill', '3:58'], ['Gatineau Hills', '5:31'], ['Lantern Light', '4:02'], ['Goodnight, Bytown', '6:15']] },
  { key: 'c3', kind: 'classical', i: 3, owner: 'W', artist: 'Petzold', title: 'Minuet in G', by: 'The Parlour Players', look: 'classical', pal: ['#EFE3D3', '#3E6B48', '#B8892E', '#E3D6C2'],
    tracks: [['Minuet in G', '1:50'], ['Minuet in G minor', '1:58'], ['Musette in D', '1:15'], ['March in D', '1:40'], ['Polonaise in G minor', '1:55'], ['Aria', '3:10']] },
  { key: 'j1', kind: 'jazz', i: 1, owner: 'W', artist: 'The Quiet Corner Quartet', title: 'Cardigan Swing', look: 'swing', pal: ['#D9A441', '#5B3A1E', '#F3E6C8', '#E5BA62'],
    tracks: [['Cardigan Swing', '4:30'], ['Elbow Patches', '3:52'], ['Library Hours', '5:05'], ['Slippers On', '4:18'], ['Teatime Bossa', '3:40'], ['Last Bus Home', '5:22']] },
  { key: 'j7', kind: 'jazz', i: 0, xmas: true, owner: 'W', artist: 'The Teaspoon Trio', title: 'A Teaspoon Christmas', look: 'xmas', pal: ['#1E4B3A', '#F4ECD8', '#C8473B', '#2F6B50'],
    tracks: [['Jingle Bells', '2:37'], ['Frost on the Window', '3:09'], ['Silent Night', '2:55'], ['Byward Sleigh Ride', '1:58'], ['Deck the Hall', '2:16'], ['Tinsel and Tea', '2:26'], ['O Christmas Tree', '1:42'], ['Candle in the Window', '3:56']] },
  { key: 'j8', kind: 'jazz', i: 0, seasonal: true, owner: 'W', artist: 'The Teaspoon Trio', title: 'Evergreen & Earl Grey', look: 'evergreen', pal: ['#7E2A2A', '#F4ECD8', '#2F6B50', '#E2B33C'],
    tracks: [['God Rest Ye Merry, Gentlemen', '2:31'], ['The Knock-Down Tree', '2:09'], ["Lo, How a Rose E'er Blooming", '3:43'], ["Rideau Skaters' Waltz", '1:27'], ['Good King Wenceslas', '2:48'],
      ['Snowfall on Sparks Street', '2:26'], ['We Wish You a Merry Christmas', '1:35'], ['Hot Chocolate Hop', '1:20'], ['Joy to the World', '2:06'], ['Lamplight on Christmas Eve', '3:27']] },
  { key: 'j0', kind: 'jazz', i: 0, owner: 'W', artist: 'The Teaspoon Trio', title: 'Rainy Typewriter', look: 'typewriter', pal: ['#2F5D7C', '#F08A3C', '#F3E6C8', '#3C6E8F'],
    tracks: [['Rainy Typewriter', '9:02'], ['Carriage Return', '4:15'], ['Ink Ribbon Blues', '5:40'], ['Margin Notes', '3:58'], ['Lowercase Waltz', '4:44'], ['Ding!', '1:30']] },
  // Gus's: leaning on the divider, the favourite on the outside where he can grab it
  { key: 'r1', kind: 'rock', i: 1, owner: 'G', artist: 'Danny Dynamo & the Sparkplugs', title: 'Super-spark!', look: 'spark', pal: ['#1F1F1F', '#F5D33A', '#E2463A', '#2A2A2A'],
    tracks: [['Super-spark!', '3:12'], ['Jumper Cables', '2:58'], ['High Voltage Hamster', '3:30'], ['Fuse Box Twist', '2:44'], ['Static Cling', '3:05'], ['Live Wire Lullaby', '4:10']] },
  { key: 'r0', kind: 'rock', i: 0, owner: 'G', artist: 'The Gravel Kings', title: 'Rumble Road', look: 'road', pal: ['#C8553D', '#1E1A17', '#F2E3C6', '#D66A52'],
    tracks: [['Rumble Road', '3:48'], ['Pothole Stomp', '2:55'], ['Gravel in My Boots', '3:20'], ['Dust Devil', '3:02'], ['Four-Wheel Heart', '4:01'], ['Last Exit Boogie', '3:33']] },
  { key: 'r2', kind: 'rock', i: 2, owner: 'G', artist: 'Lightning Biscuit', title: 'Crumbs of Thunder', look: 'image', pal: ['#3B2457', '#F2A23A', '#F7E3B5', '#4A2E6C'],
    tracks: [['Crumbs of Thunder', '5:52'], ['Oven Mitt Overdrive', '3:41'], ['Flour Power', '3:15'], ['Buttermilk Boogie', '3:58'], ['Golden on the Outside', '4:20'], ["Don't Sweep Me Away", '4:47']] }
];
// ---- artwork: drawn once, on canvases ----
function wrapText(c, s, x, y, maxW, lh) { const words = s.split(' '); let line = '', yy = y; for (const w of words) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { c.fillText(line, x, yy); line = w; yy += lh; } else line = t; } c.fillText(line, x, yy); return yy; }
// "Quiet, Please" by The Library Cats: a honeycomb of seven little open rooms seen from above (one wall in halftone,
// one plain, an orange floor), a cartoon cat reading in each, in the manner of a 1950s budget-label jacket
function catsCover(c, S, A) {
  const Y = '#F2C21B', INK = '#17140F', OR = '#EE5A24', CR = '#F6EEDB', GR = '#B9B4AA';
  c.fillStyle = Y; c.fillRect(0, 0, S, S);
  const u = S / 1000, R = 112 * u, a = R * Math.sqrt(3) / 2;
  const P = (x, y) => [x, y];
  const poly = (pts, fill) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } };
  const ell = (x, y, rx, ry, rot = 0, fill = INK) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fill(); };
  const line = (pts, w, col = INK) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  const curve = (x0, y0, cx1, cy1, cx2, cy2, x1, y1, w, col = INK) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(cx1, cy1, cx2, cy2, x1, y1); c.stroke(); };
  // a cat's head: round, two pointed ears, a pale face with big eyes, a nose and whiskers; optional reading glasses
  const head = (x, y, r, o = {}) => {
    const tilt = o.tilt || 0; c.save(); c.translate(x, y); c.rotate(tilt);
    for (const s of [-1, 1]) poly([P(s * r * .95, -r * .2), P(s * r * .75, -r * 1.35), P(s * r * .2, -r * .8)], INK);
    for (const s of [-1, 1]) poly([P(s * r * .78, -r * .45), P(s * r * .7, -r * 1.05), P(s * r * .38, -r * .78)], OR);
    ell(0, 0, r, r * .92);
    ell(0, r * .18, r * .72, r * .6, 0, CR);                                                          // pale face
    const ey = o.down ? r * .08 : 0;
    for (const s of [-1, 1]) { ell(s * r * .3, -r * .02 + ey * .2, r * .17, o.down ? r * .1 : r * .2, 0, '#fff'); ell(s * r * .3, ey, r * .09, r * .1); }
    if (o.down) for (const s of [-1, 1]) line([P(s * r * .47, -r * .1), P(s * r * .13, -r * .1)], r * .08);   // (lids lowered: reading)
    poly([P(-r * .1, r * .26), P(r * .1, r * .26), P(0, r * .38)], OR);
    line([P(0, r * .38), P(0, r * .48)], r * .05); 
    for (const s of [-1, 1]) for (const k of [-1, 1]) line([P(s * r * .3, r * .42 + k * r * .04), P(s * r * 1.05, r * .36 + k * r * .12)], r * .035);
    if (o.glasses) { c.strokeStyle = INK; c.lineWidth = r * .07; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * .3, -r * .02, r * .24, 0, Math.PI * 2); c.stroke(); } line([P(-r * .06, -r * .04), P(r * .06, -r * .04)], r * .07); }
    c.restore();
  };
  // an open book, held up: two pale pages in a shallow V with lines of print
  const book = (x, y, w, h, tilt = 0, cover = OR) => {
    c.save(); c.translate(x, y); c.rotate(tilt);
    poly([P(-w * .54, -h * .44), P(0, -h * .5), P(w * .54, -h * .44), P(w * .54, h * .56), P(0, h * .5), P(-w * .54, h * .56)], cover);
    poly([P(-w * .5, -h * .5), P(0, -h * .42), P(0, h * .44), P(-w * .5, h * .5)], '#fff');
    poly([P(w * .5, -h * .5), P(0, -h * .42), P(0, h * .44), P(w * .5, h * .5)], '#fff');
    line([P(0, -h * .42), P(0, h * .44)], w * .02);
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) line([P(s * w * .1, -h * .22 + k * h * .17), P(s * w * .4, -h * .26 + k * h * .17)], w * .025, GR);
    c.restore();
  };
  const paw = (x, y, r) => ell(x, y, r, r * .8);
  const tail = (x, y, d, s) => curve(x, y, x + d * s * .9, y + s * .1, x + d * s * 1.2, y - s * .5, x + d * s * .75, y - s * .85, s * .16);
  // little wire café chair, as in the old jacket drawings
  const chair = (x, y, s) => { line([P(x - s * .4, y), P(x + s * .4, y)], s * .08);
    for (const k of [-1, 1]) curve(x + k * s * .34, y, x + k * s * .4, y + s * .3, x + k * s * .22, y + s * .45, x + k * s * .36, y + s * .62, s * .05);
    c.strokeStyle = INK; c.lineWidth = s * .05; c.beginPath(); c.arc(x - s * .3, y - s * .45, s * .22, Math.PI * .5, Math.PI * 2.4); c.stroke(); line([P(x - s * .38, y - s * .25), P(x - s * .36, y)], s * .05); };
  const rooms = [];
  // the seven rooms: two, three, two
  [[-1, 0], [1, 0], [-2, 1], [0, 1], [2, 1], [-1, 2], [1, 2]].forEach(([i, j], n) => rooms.push({ x: S * .5 + i * a, y: 400 * u + j * R * 1.5, n }));
  for (const { x, y, n } of rooms) {
    const top = P(x, y - R), ur = P(x + a, y - R / 2), lr = P(x + a, y + R / 2), bot = P(x, y + R), ll = P(x - a, y + R / 2), ul = P(x - a, y - R / 2), C = P(x, y);
    // left wall: halftone grey (a grid of dots on cream)
    c.save(); poly([ul, top, C, ll], CR); c.clip(); c.fillStyle = INK; const st = 7 * u;
    for (let yy = y - R; yy < y + R; yy += st) for (let xx = x - a; xx < x; xx += st) { c.beginPath(); c.arc(xx + ((yy / st) % 2 ? st / 2 : 0), yy, st * .26, 0, Math.PI * 2); c.fill(); }
    c.restore();
    poly([top, ur, lr, C], CR);                                                                           // right wall, plain
    poly([ll, C, lr, bot], OR);                                                                           // orange floor
    line([top, C], 2 * u); 
    const fx = x, fy = y + R * .52, s = R * 1.22;                                                                 // the middle of the floor
    c.save(); poly([ul, top, ur, lr, bot, ll]); c.clip();
    if (n === 0) {            // sitting up on a chair, reading, glasses on
      chair(fx - s * .08, fy + s * .05, s * .5); ell(fx, fy - s * .1, s * .2, s * .26); tail(fx + s * .14, fy + s * .08, 1, s * .4);
      head(fx, fy - s * .48, s * .19, { glasses: true, down: true }); book(fx + s * .02, fy - s * .14, s * .36, s * .22, -.08); paw(fx - s * .16, fy - s * .12, s * .05); paw(fx + s * .2, fy - s * .15, s * .05);
    } else if (n === 1) {     // lying on its tummy, chin up, book open on the floor
      ell(fx + s * .14, fy + s * .05, s * .32, s * .13); tail(fx + s * .42, fy + s * .02, 1, s * .34);
      book(fx - s * .3, fy + s * .14, s * .32, s * .15, 0, INK); head(fx - s * .18, fy - s * .16, s * .19, { down: true, tilt: -.1 });
      paw(fx - s * .42, fy + s * .2, s * .05); paw(fx - s * .14, fy + s * .22, s * .05);
    } else if (n === 2) {     // two kittens sharing one book
      for (const k of [-1, 1]) { ell(fx + k * s * .17, fy - s * .02, s * .14, s * .18); head(fx + k * s * .17, fy - s * .3, s * .14, { down: true, tilt: k * -.18 }); }
      tail(fx - s * .3, fy + s * .08, -1, s * .26); tail(fx + s * .3, fy + s * .08, 1, s * .26);
      book(fx, fy - s * .02, s * .34, s * .2, 0); paw(fx - s * .15, fy - s * .04, s * .045); paw(fx + s * .15, fy - s * .04, s * .045);
    } else if (n === 3) {     // the middle: the librarian at her desk, finger to her lips, a "SHH" sign
      c.fillStyle = INK; c.fillRect(fx - s * .42, fy - s * .02, s * .84, s * .1);
      for (const k of [-1, 1]) line([P(fx + k * s * .36, fy + s * .08), P(fx + k * s * .38, fy + s * .45)], s * .05);
      ell(fx, fy - s * .22, s * .2, s * .24); head(fx, fy - s * .58, s * .2, { glasses: true });
      line([P(fx + s * .16, fy - s * .2), P(fx + s * .06, fy - s * .44)], s * .09); paw(fx + s * .05, fy - s * .47, s * .045);       // paw to her lips
      for (let k = 0; k < 3; k++) { c.fillStyle = [OR, CR, INK][k]; c.fillRect(fx - s * .4 + k * s * .07, fy - s * .3, s * .06, s * .28); }   // books on the desk
      c.fillStyle = '#fff'; c.fillRect(fx + s * .2, fy - s * .26, s * .26, s * .13); c.strokeStyle = INK; c.lineWidth = s * .02; c.strokeRect(fx + s * .2, fy - s * .26, s * .26, s * .13);
      c.fillStyle = INK; c.font = `bold ${s * .095}px "Helvetica Neue", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SHHH', fx + s * .33, fy - s * .195);
    } else if (n === 4) {     // perched on a stack of books
      [[OR, .5], [CR, .44], [INK, .38]].forEach(([col, w], k) => { c.fillStyle = col; c.fillRect(fx - s * w / 2, fy + s * .12 - k * s * .1, s * w, s * .09); if (col === CR) { c.strokeStyle = INK; c.lineWidth = s * .015; c.strokeRect(fx - s * w / 2, fy + s * .12 - k * s * .1, s * w, s * .09); } });
      ell(fx, fy - s * .18, s * .17, s * .2); tail(fx - s * .12, fy - s * .04, -1, s * .32);
      head(fx, fy - s * .48, s * .17, { down: true }); book(fx, fy - s * .2, s * .3, s * .18, .1, INK); paw(fx - s * .14, fy - s * .22, s * .045); paw(fx + s * .15, fy - s * .17, s * .045);
    } else if (n === 5) {     // up on its hind legs, pulling a book from the shelf on the wall
      c.fillStyle = INK; c.fillRect(x + a * .1, y - R * .35, a * .8, s * .04);
      for (let k = 0; k < 5; k++) { c.fillStyle = [OR, INK, '#fff', OR, INK][k]; c.fillRect(x + a * (.16 + k * .14), y - R * .35 - s * (.2 + (k % 2) * .04), a * .11, s * (.2 + (k % 2) * .04)); }
      ell(fx - s * .02, fy - s * .14, s * .14, s * .26, .15); tail(fx - s * .1, fy + s * .06, -1, s * .32);
      head(fx - s * .08, fy - s * .5, s * .17, { tilt: .25 }); line([P(fx + s * .06, fy - s * .28), P(fx + s * .3, fy - s * .52)], s * .08); paw(fx + s * .31, fy - s * .54, s * .045);
      for (const k of [-1, 1]) paw(fx + k * s * .08, fy + s * .12, s * .06);
    } else {                  // curled in an armchair, tea at its side
      c.fillStyle = INK; c.beginPath(); c.roundRect(fx - s * .36, fy - s * .3, s * .72, s * .48, s * .12); c.fill();
      c.fillStyle = OR; c.beginPath(); c.roundRect(fx - s * .27, fy - s * .22, s * .54, s * .3, s * .08); c.fill();
      ell(fx, fy - s * .06, s * .18, s * .16, 0, CR); ell(fx, fy - s * .06, s * .16, s * .14);
      head(fx - s * .02, fy - s * .3, s * .17, { down: true, glasses: true }); book(fx + s * .02, fy - s * .04, s * .3, s * .18, -.12);
      paw(fx - s * .13, fy - s * .05, s * .045); paw(fx + s * .17, fy - s * .08, s * .045);
      c.fillStyle = '#fff'; c.fillRect(fx + s * .4, fy - s * .02, s * .09, s * .1); c.strokeStyle = INK; c.lineWidth = s * .02; c.strokeRect(fx + s * .4, fy - s * .02, s * .09, s * .1);
      for (const k of [0, 1]) curve(fx + s * (.43 + k * .04), fy - s * .05, fx + s * (.41 + k * .04), fy - s * .1, fx + s * (.47 + k * .04), fy - s * .13, fx + s * (.44 + k * .04), fy - s * .18, s * .012, '#fff');
    }
    c.restore();
  }
  // the lettering: a tall, condensed title along the top, the band along the bottom
  const sans = '"Helvetica Neue", "Arial Narrow", Arial, sans-serif';
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.save(); c.translate(S * .5, 235 * u); c.scale(.78, 1); c.font = `900 ${118 * u}px ${sans}`; c.fillText('QUIET, PLEASE', 0, 0); c.restore();
  c.save(); c.translate(S * .5, 945 * u); c.scale(.82, 1); c.font = `900 ${64 * u}px ${sans}`; c.fillText('THE LIBRARY CATS', 0, 0); c.restore();
  // a little badge at the top left (a reading lamp over an open book), and the catalogue number at the top right
  { const bx = 95 * u, by = 95 * u; ell(bx, by, 52 * u, 52 * u); ell(bx, by, 44 * u, 44 * u, 0, Y);
    poly([P(bx - 16 * u, by - 26 * u), P(bx + 16 * u, by - 26 * u), P(bx + 24 * u, by - 10 * u), P(bx - 24 * u, by - 10 * u)], INK);
    poly([P(bx - 26 * u, by + 6 * u), P(bx, by + 12 * u), P(bx + 26 * u, by + 6 * u), P(bx + 26 * u, by + 26 * u), P(bx, by + 30 * u), P(bx - 26 * u, by + 26 * u)], INK);
    line([P(bx, by + 12 * u), P(bx, by + 30 * u)], 3 * u, Y); }
  c.textAlign = 'right'; c.font = `bold ${30 * u}px ${sans}`; c.fillText('LC-33', S - 60 * u, 80 * u); c.fillText('LONG PLAY', S - 60 * u, 116 * u);
  c.textAlign = 'center'; c.textBaseline = 'middle';
}
function drawCover(c, S, A) {
  if (A.holst) return holstCover(c, S, A);
  const [bg, ink, acc, soft] = A.pal, r = mulberry32(A.key.charCodeAt(0) * 31 + A.key.charCodeAt(1));
  c.fillStyle = bg; c.fillRect(0, 0, S, S); c.textAlign = 'center'; c.textBaseline = 'middle';
  const serif = 'Georgia, "Times New Roman", serif', sans = '"Helvetica Neue", Arial, sans-serif';
  if (A.look === 'classical') {
    c.fillStyle = ink; c.fillRect(0, S * .62, S, S * .38); c.strokeStyle = acc; c.lineWidth = S * .012; c.strokeRect(S * .06, S * .06, S * .88, S * .88);
    for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(S / 2, S * .36, S * (.05 + k * .025), Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = k % 2 ? acc : ink; c.lineWidth = S * .006; c.stroke(); }
    c.fillStyle = ink; c.font = `italic ${S * .065}px ${serif}`; c.fillText(A.artist, S / 2, S * .5);
    c.fillStyle = bg; c.font = `bold ${S * .085}px ${serif}`; wrapText(c, A.title.toUpperCase(), S / 2, S * .74, S * .8, S * .09);
    c.fillStyle = acc; c.font = `${S * .036}px ${serif}`; c.fillText(A.by, S / 2, S * .88);
  } else if (A.look === 'night' || A.look === 'twinkle') {
    for (let k = 0; k < 70; k++) { c.fillStyle = k % 5 ? acc : ink; const x = r() * S, y = r() * S * .6, s = (r() * 2 + .6) * S / 300; c.beginPath(); c.arc(x, y, s, 0, Math.PI * 2); c.fill(); }
    if (A.look === 'twinkle') { c.fillStyle = ink; for (let k = 0; k < 5; k++) { const x = S * (.18 + k * .16), y = S * (.2 + (k % 2) * .12), R = S * .035; c.beginPath(); for (let a = 0; a < 10; a++) { const rr = a % 2 ? R * .45 : R, an = a * Math.PI / 5 - Math.PI / 2; c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } c.fill(); } }
    else { c.fillStyle = ink; c.beginPath(); c.arc(S * .72, S * .24, S * .1, 0, Math.PI * 2); c.fill(); c.fillStyle = bg; c.beginPath(); c.arc(S * .76, S * .21, S * .09, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = soft; c.fillRect(0, S * .66, S, S * .34);
    c.fillStyle = ink; c.font = `bold ${S * .08}px ${serif}`; wrapText(c, A.title, S / 2, S * .76, S * .86, S * .085);
    c.fillStyle = acc; c.font = `italic ${S * .05}px ${serif}`; c.fillText(A.artist + ' · ' + A.by, S / 2, S * .92);
  } else if (A.look === 'moon') {
    c.fillStyle = acc; c.globalAlpha = .25; c.fillRect(S * .12, S * .1, S * .5, S * .56); c.globalAlpha = 1;
    c.strokeStyle = ink; c.lineWidth = S * .018; c.strokeRect(S * .12, S * .1, S * .5, S * .56); c.beginPath(); c.moveTo(S * .37, S * .1); c.lineTo(S * .37, S * .66); c.moveTo(S * .12, S * .38); c.lineTo(S * .62, S * .38); c.stroke();
    c.fillStyle = ink; c.beginPath(); c.arc(S * .5, S * .25, S * .07, 0, Math.PI * 2); c.fill();
    c.fillStyle = ink; c.textAlign = 'left'; c.font = `300 ${S * .1}px ${sans}`; c.fillText('moonlit', S * .1, S * .76); c.fillText('window', S * .1, S * .86);
    c.font = `bold ${S * .034}px ${sans}`; c.fillStyle = acc; c.fillText(A.artist.toUpperCase(), S * .1, S * .945);
  } else if (A.look === 'swing') {
    for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? ink : acc; c.beginPath(); c.arc(S * (.2 + (k % 3) * .3), S * (.22 + Math.floor(k / 3) * .26), S * (.11 - (k % 2) * .03), 0, Math.PI * 2); c.fill(); }
    c.fillStyle = ink; c.textAlign = 'left'; c.font = `bold ${S * .12}px ${sans}`; c.fillText('cardigan', S * .07, S * .76); c.fillText('swing', S * .07, S * .87);
    c.font = `${S * .034}px ${sans}`; c.fillText(A.artist.toUpperCase(), S * .07, S * .95);
  } else if (A.look === 'typewriter') {
    for (let k = 0; k < 12; k++) { const x = S * (.14 + (k % 4) * .24), y = S * (.16 + Math.floor(k / 4) * .17); c.fillStyle = soft; c.beginPath(); c.arc(x, y, S * .08, 0, Math.PI * 2); c.fill(); c.fillStyle = k === 5 ? ink : acc; c.beginPath(); c.arc(x, y, S * .062, 0, Math.PI * 2); c.fill(); c.fillStyle = bg; c.font = `bold ${S * .055}px ${sans}`; c.fillText('RAINYTYPEWRI'[k], x, y + S * .004); }
    c.strokeStyle = acc; c.lineWidth = S * .006; for (let k = 0; k < 14; k++) { const x = r() * S; c.beginPath(); c.moveTo(x, S * .62); c.lineTo(x - S * .04, S * .7); c.stroke(); }
    c.fillStyle = acc; c.textAlign = 'left'; c.font = `bold ${S * .085}px ${sans}`; c.fillText('rainy typewriter', S * .06, S * .82);
    c.font = `${S * .036}px ${sans}`; c.fillText(A.artist.toUpperCase(), S * .06, S * .92);
  } else if (A.look === 'evergreen') {      // a little knock-down tree, its five rows dotted black, blue, yellow, red and white, a teapot steaming beside it
    const R = mulberry32(11); c.fillStyle = '#F4ECD8'; for (let k = 0; k < 34; k++) { c.globalAlpha = .25 + R() * .45; c.beginPath(); c.arc(R() * S, R() * S * .62, S * (.003 + R() * .007), 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1;
    c.fillStyle = soft; c.beginPath(); c.arc(S * .5, S * .36, S * .3, 0, Math.PI * 2); c.globalAlpha = .18; c.fill(); c.globalAlpha = 1;
    const tx = S * .42, rows = [['#151515', .26, .56], ['#2D5DB8', .21, .47], ['#E9C234', .16, .38], ['#C4302A', .115, .3], ['#F4F0E4', .075, .22]];
    c.fillStyle = '#C99E6A'; c.fillRect(tx - S * .008, S * .14, S * .016, S * .5);
    for (const [col, w, y] of rows) { c.fillStyle = acc; c.beginPath(); c.moveTo(tx, S * (y - .07)); c.lineTo(tx - S * w, S * (y + .035)); c.lineTo(tx + S * w, S * (y + .035)); c.fill();
      c.fillStyle = col; for (const sx of [-1, 1]) { c.beginPath(); c.arc(tx + sx * S * w * .72, S * (y + .02), S * .014, 0, Math.PI * 2); c.fill(); } }
    c.fillStyle = soft; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? S * .018 : S * .042; c.lineTo(tx + Math.cos(a) * r, S * .11 + Math.sin(a) * r); } c.fill();
    c.fillStyle = '#B23A2E'; c.fillRect(tx - S * .09, S * .6, S * .18, S * .015); c.fillRect(tx - S * .012, S * .57, S * .024, S * .04);
    // the teapot
    c.fillStyle = ink; c.beginPath(); c.ellipse(S * .76, S * .54, S * .1, S * .075, 0, 0, Math.PI * 2); c.fill(); c.fillRect(S * .69, S * .6, S * .14, S * .015);
    c.beginPath(); c.moveTo(S * .84, S * .53); c.quadraticCurveTo(S * .92, S * .5, S * .93, S * .43); c.lineTo(S * .91, S * .43); c.quadraticCurveTo(S * .89, S * .49, S * .83, S * .56); c.fill();
    c.strokeStyle = ink; c.lineWidth = S * .016; c.beginPath(); c.arc(S * .66, S * .54, S * .04, Math.PI * .5, Math.PI * 1.5); c.stroke();
    c.fillStyle = ink; c.beginPath(); c.ellipse(S * .76, S * .465, S * .045, S * .014, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(S * .76, S * .44, S * .014, 0, Math.PI * 2); c.fill();
    c.strokeStyle = ink; c.lineWidth = S * .007; c.beginPath(); c.moveTo(S * .93, S * .41); c.bezierCurveTo(S * .97, S * .35, S * .88, S * .32, S * .93, S * .24); c.stroke();
    c.fillStyle = ink; c.textAlign = 'left'; c.font = `bold ${S * .085}px ${serif}`; c.fillText('Evergreen', S * .07, S * .76); c.font = `italic ${S * .06}px ${serif}`; c.fillText('& Earl Grey', S * .07, S * .845);
    c.fillStyle = soft; c.font = `${S * .032}px ${sans}`; c.fillText(A.artist.toUpperCase() + '  ·  CHRISTMAS', S * .07, S * .93);
  } else if (A.look === 'xmas') {           // a teacup whose steam curls up into a star, three teaspoons, and falling snow
    const R = mulberry32(7); c.fillStyle = ink; for (let k = 0; k < 40; k++) { c.globalAlpha = .35 + R() * .5; c.beginPath(); c.arc(R() * S, R() * S * .7, S * (.004 + R() * .008), 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1;
    c.fillStyle = ink; c.beginPath(); c.moveTo(S * .3, S * .42); c.lineTo(S * .62, S * .42); c.quadraticCurveTo(S * .6, S * .62, S * .46, S * .63); c.quadraticCurveTo(S * .32, S * .62, S * .3, S * .42); c.fill();
    c.strokeStyle = ink; c.lineWidth = S * .018; c.beginPath(); c.arc(S * .64, S * .49, S * .045, -1.4, 1.4); c.stroke(); c.fillRect(S * .27, S * .635, S * .38, S * .012);
    c.strokeStyle = ink; c.lineWidth = S * .008; c.beginPath(); c.moveTo(S * .44, S * .4); c.bezierCurveTo(S * .38, S * .33, S * .52, S * .3, S * .46, S * .22); c.stroke();
    c.fillStyle = acc; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? S * .025 : S * .06; c.lineTo(S * .47 + Math.cos(a) * r, S * .16 + Math.sin(a) * r); } c.fill();
    c.fillStyle = acc; c.fillRect(S * .3, S * .5, S * .32, S * .02);
    for (const [x, a] of [[.74, -.25], [.8, 0], [.86, .25]]) { c.save(); c.translate(S * x, S * .58); c.rotate(a); c.fillStyle = '#C9CED4'; c.beginPath(); c.ellipse(0, -S * .1, S * .022, S * .032, 0, 0, Math.PI * 2); c.fill(); c.fillRect(-S * .006, -S * .07, S * .012, S * .12); c.restore(); }
    c.fillStyle = ink; c.textAlign = 'left'; c.font = `italic ${S * .045}px ${serif}`; c.fillText('A', S * .07, S * .76); c.font = `bold ${S * .085}px ${serif}`; c.fillText('Teaspoon', S * .07, S * .84); c.fillText('Christmas', S * .07, S * .92);
    c.fillStyle = acc; c.font = `${S * .032}px ${sans}`; c.fillText(A.artist.toUpperCase(), S * .07, S * .965);
  } else if (A.look === 'bossa') {          // skaters' curves on the frozen canal, a little sun
    c.fillStyle = soft; c.fillRect(0, S * .38, S, S * .3);
    c.strokeStyle = ink; c.lineWidth = S * .012; for (let k = 0; k < 5; k++) { c.beginPath(); for (let x = 0; x <= S; x += S / 40) { const y = S * (.44 + k * .045) + Math.sin(x / S * 9 + k) * S * .018; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    c.fillStyle = acc; c.beginPath(); c.arc(S * .76, S * .2, S * .1, 0, Math.PI * 2); c.fill();
    c.fillStyle = ink; c.textAlign = 'left'; c.font = `italic bold ${S * .11}px ${serif}`; c.fillText('Canal', S * .07, S * .78); c.fillText('Skates', S * .07, S * .88);
    c.font = `${S * .034}px ${sans}`; c.fillText(A.artist.toUpperCase(), S * .07, S * .955);
  } else if (A.look === 'cats') { catsCover(c, S, A);
  } else if (A.look === 'maple') {          // a big maple leaf, and a sap bucket
    const leaf = (cx, cy, R, col) => { c.fillStyle = col; c.beginPath(); const P = [[0, -1], [.18, -.62], [.42, -.78], [.36, -.42], [.82, -.48], [.62, -.2], [.9, 0], [.5, .1], [.56, .32], [.1, .22], [.06, .62], [-.06, .62], [-.1, .22], [-.56, .32], [-.5, .1], [-.9, 0], [-.62, -.2], [-.82, -.48], [-.36, -.42], [-.42, -.78], [-.18, -.62]];
      P.forEach(([x, y], k) => k ? c.lineTo(cx + x * R, cy + y * R) : c.moveTo(cx + x * R, cy + y * R)); c.closePath(); c.fill(); };
    leaf(S * .5, S * .38, S * .3, ink); leaf(S * .5, S * .38, S * .2, acc);
    c.fillStyle = '#9AA3A8'; c.fillRect(S * .78, S * .5, S * .12, S * .14); c.fillStyle = ink; c.font = `900 ${S * .085}px ${sans}`; c.fillText('SUGAR SHACK', S / 2, S * .8); c.fillText('SHUFFLE', S / 2, S * .88);
    c.font = `${S * .032}px ${sans}`; c.fillText(A.artist.toUpperCase(), S / 2, S * .955);
  } else if (A.look === 'road') {
    c.fillStyle = ink; c.beginPath(); c.moveTo(S * .42, S * .42); c.lineTo(S * .58, S * .42); c.lineTo(S * .95, S); c.lineTo(S * .05, S); c.fill();
    c.fillStyle = acc; for (let k = 0; k < 5; k++) { const t0 = .45 + k * .11, t1 = t0 + .06; const w0 = .006 + (t0 - .42) * .04, w1 = .006 + (t1 - .42) * .04; c.beginPath(); c.moveTo(S * (.5 - w0), S * t0); c.lineTo(S * (.5 + w0), S * t0); c.lineTo(S * (.5 + w1), S * t1); c.lineTo(S * (.5 - w1), S * t1); c.fill(); }
    c.fillStyle = acc; c.beginPath(); c.arc(S * .5, S * .42, S * .12, Math.PI, 0); c.fill();
    c.fillStyle = ink; c.font = `900 ${S * .1}px Impact, ${sans}`; c.fillText('RUMBLE ROAD', S / 2, S * .14); c.font = `bold ${S * .045}px ${sans}`; c.fillText(A.artist.toUpperCase(), S / 2, S * .24);
  } else if (A.look === 'spark') {
    for (let k = 0; k < 24; k++) { const an = k / 24 * Math.PI * 2; c.strokeStyle = k % 2 ? ink : acc; c.lineWidth = S * .02; c.beginPath(); c.moveTo(S / 2 + Math.cos(an) * S * .1, S * .45 + Math.sin(an) * S * .1); c.lineTo(S / 2 + Math.cos(an) * S * .3, S * .45 + Math.sin(an) * S * .3); c.stroke(); }
    c.fillStyle = ink; c.beginPath(); [[.52, .26], [.42, .48], [.5, .48], [.44, .66], [.6, .42], [.52, .42], [.58, .26]].forEach(([x, y], k) => k ? c.lineTo(S * x, S * y) : c.moveTo(S * x, S * y)); c.fill();
    c.fillStyle = ink; c.font = `900 ${S * .1}px Impact, ${sans}`; c.fillText('SUPER-SPARK!', S / 2, S * .84); c.fillStyle = acc; c.font = `bold ${S * .036}px ${sans}`; c.fillText(A.artist.toUpperCase(), S / 2, S * .93);
  }
}
function drawBack(c, S, A) {
  if (A.holst) return holstBack(c, S, A);
  const [bg, ink, acc, soft] = A.pal, light = A.look === 'night' || A.look === 'moon' || A.look === 'spark' || A.look === 'image';
  c.fillStyle = light ? soft : soft; c.fillRect(0, 0, S, S);
  const txtC = light ? '#F7EEDC' : ink;
  c.fillStyle = acc; c.fillRect(0, 0, S, S * .17);
  c.fillStyle = light ? bg : '#FFFDF6'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `bold ${S * .06}px Georgia, serif`; c.fillText(A.title, S / 2, S * .07); c.font = `${S * .038}px Georgia, serif`; c.fillText(A.artist, S / 2, S * .13);
  c.textAlign = 'left'; c.fillStyle = txtC;
  for (const [side, x0, list] of [['SIDE A', S * .08, A.tracks.slice(0, Math.ceil(A.tracks.length / 2))], ['SIDE B', S * .54, A.tracks.slice(Math.ceil(A.tracks.length / 2))]]) {
    c.font = `bold ${S * .04}px Arial, sans-serif`; c.fillText(side, x0, S * .25);
    list.forEach(([t, d], k) => { c.font = `${S * .032}px Georgia, serif`; const yy = wrapText(c, `${k + 1}. ${t}`, x0, S * (.33 + k * .1), S * .3, S * .036); c.font = `italic ${S * .028}px Georgia, serif`; c.fillText(d, x0 + S * .02, yy + S * .036); });
  }
  c.font = `italic ${S * .03}px Georgia, serif`; c.fillStyle = txtC; c.globalAlpha = .8;
  wrapText(c, A.kind === 'rock' ? 'Recorded loud, in one take, in a garage that smelled of toast. Play it LOUD.' : A.kind === 'jazz' ? 'Recorded late one evening, with the windows open and the kettle on.' : 'Recorded in the warm hall of the Bytown Music Society.', S * .08, S * .74, S * .84, S * .04);
  c.globalAlpha = 1; c.fillStyle = acc; c.fillRect(S * .08, S * .86, S * .84, S * .004);
  c.fillStyle = txtC; c.font = `bold ${S * .03}px Arial, sans-serif`; c.fillText('BYTOWN RECORDS', S * .08, S * .91); c.textAlign = 'right'; c.font = `${S * .028}px Arial, sans-serif`; c.fillText(`BR-${100 + ALBUM_LIST.indexOf(A) * 7}  ·  33⅓ RPM  ·  STEREO`, S * .92, S * .91);
}
function drawLabel(c, S, A, side = 'A') {
  const [bg, ink, acc] = A.pal, col = A.img ? A.pal[1] : A.look === 'image' ? '#F2A23A' : A.kind === 'rock' ? acc : ink;
  c.clearRect(0, 0, S, S); c.fillStyle = col; c.beginPath(); c.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = S * .01; c.beginPath(); c.arc(S / 2, S / 2, S * .46, 0, Math.PI * 2); c.stroke();
  const tc = A.img ? A.pal[0] : A.look === 'image' ? '#3B2457' : (A.kind === 'rock' ? '#1E1A17' : (A.look === 'night' || A.look === 'moon' ? '#1C2340' : '#FFF8E8'));
  c.fillStyle = tc; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `bold ${S * .075}px Arial, sans-serif`; c.fillText('BYTOWN RECORDS', S / 2, S * .2);
  c.font = `bold ${S * .085}px Georgia, serif`; wrapText(c, A.title, S / 2, S * .67, S * .7, S * .09);
  c.font = `${S * .065}px Georgia, serif`; c.fillText(A.artist.length > 22 ? A.artist.slice(0, 20) + '…' : A.artist, S / 2, S * .85);
  c.font = `bold ${S * .06}px Arial, sans-serif`; c.fillText('SIDE ' + side, S * .26, S * .44); c.fillText('33⅓', S * .74, S * .44);
  c.fillStyle = '#222'; c.beginPath(); c.arc(S / 2, S / 2, S * .03, 0, Math.PI * 2); c.fill();
}
let GROOVE_TEX = null, SLEEVE_TEX = null;
function grooveTex() {
  if (GROOVE_TEX) return GROOVE_TEX;
  const { ctx: c, tex } = canvasTex(512, 512), S = 512; c.fillStyle = '#0d0d0d'; c.fillRect(0, 0, S, S);
  for (let r = S * .17; r < S * .5; r += 1.6) { c.strokeStyle = `rgba(${40 + (r * 7 % 30)},${40 + (r * 7 % 30)},${44 + (r * 7 % 30)},.55)`; c.lineWidth = .7; c.beginPath(); c.arc(S / 2, S / 2, r, 0, Math.PI * 2); c.stroke(); }
  for (const rr of [.27, .35, .42]) { c.strokeStyle = 'rgba(0,0,0,.9)'; c.lineWidth = 3; c.beginPath(); c.arc(S / 2, S / 2, S * rr, 0, Math.PI * 2); c.stroke(); }   // the gaps between songs
  const g = c.createLinearGradient(0, 0, S, S); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.48, 'rgba(255,255,255,.12)'); g.addColorStop(.52, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, S, S);
  return GROOVE_TEX = tex;
}
function sleeveTex() {
  if (SLEEVE_TEX) return SLEEVE_TEX;
  const { ctx: c, tex } = canvasTex(512, 512), S = 512, k = S * .07;
  c.clearRect(0, 0, S, S); c.fillStyle = '#F7F5EF';
  c.beginPath(); c.moveTo(k, 0); c.lineTo(S - k, 0); c.lineTo(S, k); c.lineTo(S, S - k); c.lineTo(S - k, S); c.lineTo(k, S); c.lineTo(0, S - k); c.lineTo(0, k); c.closePath(); c.fill();
  c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(S / 2, S / 2, S * .175, 0, Math.PI * 2); c.fill(); c.globalCompositeOperation = 'source-over';
  c.strokeStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 40; i++) { c.beginPath(); const y = Math.random() * S; c.moveTo(0, y); c.lineTo(S, y + Math.random() * 6 - 3); c.stroke(); }
  return SLEEVE_TEX = tex;
}
// ---- the physical pieces of one album ----
const JACKET = [.30, .30, .009], DISC_R = .145;
function makeAlbum(A) {
  const front = canvasTex(512, 512), back = A.holst ? canvasTex(1024, 1024) : canvasTex(512, 512), label = canvasTex(256, 256);
  if (A.look === 'image') { const im = new Image(); im.onload = () => { front.ctx.drawImage(im, 0, 0, 512, 512); front.tex.needsUpdate = true; }; im.src = A.img || LB_COVER; front.ctx.fillStyle = A.pal[0]; front.ctx.fillRect(0, 0, 512, 512); }
  else drawCover(front.ctx, 512, A);
  drawBack(back.ctx, A.holst ? 1024 : 512, A); drawLabel(label.ctx, 256, A); const labelB = canvasTex(256, 256); drawLabel(labelB.ctx, 256, A, 'B'); labelB.tex.anisotropy = 4; labelB.tex.needsUpdate = true;
  for (const t of [front.tex, back.tex, label.tex]) { t.anisotropy = 4; t.needsUpdate = true; }
  const card = new THREE.MeshStandardMaterial({ color: new THREE.Color(A.pal[0]).lerp(new THREE.Color('#d8c8a8'), .35), roughness: .85 });
  const jm = [card, card, card, card, new THREE.MeshStandardMaterial({ map: front.tex, roughness: .6 }), new THREE.MeshStandardMaterial({ map: back.tex, roughness: .75 })];
  const jacket = new THREE.Mesh(new THREE.BoxGeometry(...JACKET), jm); jacket.castShadow = jacket.receiveShadow = true; jacket.name = 'Jacket_' + A.key;
  // the white inner sleeve: two thin paper faces, corners clipped, a hole to show the label; its opening is along its top (+Y)
  const sm = new THREE.MeshStandardMaterial({ map: sleeveTex(), alphaTest: .5, side: THREE.DoubleSide, roughness: .9 });
  const inner = new THREE.Group(); inner.name = 'Inner_' + A.key;
  for (const z of [-.0022, .0022]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(.292, .292), sm); pl.position.z = z; pl.castShadow = true; inner.add(pl); }
  // the record: a thin black disc with grooves, a label on both sides; its axis is local Z
  const disc = new THREE.Group(); disc.name = 'Disc_' + A.key;
  const vm = new THREE.MeshStandardMaterial({ map: grooveTex(), roughness: .32, metalness: .15, color: '#ffffff' }), edge = new THREE.MeshStandardMaterial({ color: '#0b0b0b', roughness: .4 });
  const dg = new THREE.CylinderGeometry(DISC_R, DISC_R, .0018, 64); dg.rotateX(Math.PI / 2);
  const dm = new THREE.Mesh(dg, [edge, vm, vm]); dm.castShadow = true; disc.add(dm);
  const lm = new THREE.MeshStandardMaterial({ map: label.tex, transparent: true, roughness: .6 }), lmB = new THREE.MeshStandardMaterial({ map: labelB.tex, transparent: true, roughness: .6 });
  for (const s of [1, -1]) { const l = new THREE.Mesh(new THREE.CircleGeometry(.046, 40), s > 0 ? lm : lmB);      // side A on top, side B underneath
    l.position.z = s * .00095; if (s < 0) l.rotation.y = Math.PI; disc.add(l); }
  for (const o of [jacket, inner, disc]) { o.matrixAutoUpdate = true; COLL.props.add(o); }
  inner.visible = disc.visible = false;
  jacket.userData.thick = JACKET[2]; inner.userData.thick = .0048; disc.userData.thick = .0019;
  const al = { ...A, jacket, inner, disc, frontTex: front.tex, state: 'shelf' }; al.holds = al; disc.userData.al = al;
  REC.albums.push(al); REC.byKey[A.key] = al; if (A.holst) holstDressDisc(al); return al;
}
// ---- poses: a position and an orientation from two axes (local X and local Y), Z completes the set ----
function qAxes(x, y) { const X = V(...x).normalize(), Y0 = V(...y), Z = X.clone().cross(Y0).normalize(), Y = Z.clone().cross(X); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); }
const P_ = (p, q) => ({ p: Array.isArray(p) ? V(...p) : p.clone(), q: q.clone() });
function applyPose(o, P) { o.position.copy(P.p); o.quaternion.copy(P.q); }
function poseOf(o) { return { p: o.position.clone(), q: o.quaternion.clone() }; }
function offsetPose(P, local) { return { p: P.p.clone().add(V(...local).applyQuaternion(P.q)), q: P.q.clone() }; }
// shelf slots
function shelfPose(al) {
  const w = REC.albums.filter(a => a.owner === 'W'), g = REC.albums.filter(a => a.owner === 'G');
  const x = RC.front - .005 - JACKET[0] / 2, z = RC.cubbyFloor + JACKET[1] / 2 + .001;
  if (al.owner === 'W') { const k = w.indexOf(al); return P_([x, .158 + JACKET[2] / 2 + k * .0105, z], qAxes([-1, 0, 0], [0, 0, 1])); }
  const k = g.indexOf(al), a = .2, up = [0, -Math.sin(a), Math.cos(a)], th = [0, Math.cos(a), Math.sin(a)];
  // leaning on the divider: the bottom edge on the cubby floor, the top resting on the record before
  const cy = RC.divider[1] + JACKET[1] / 2 * Math.sin(a) + JACKET[2] / 2 * Math.cos(a) + k * .0107 / Math.cos(a), cz = RC.cubbyFloor + JACKET[1] / 2 * Math.cos(a) + JACKET[2] / 2 * Math.sin(a) + .001;
  return P_([x, cy, cz], qAxes([-1, 0, 0], up));
}
const Q_UPRIGHT_FACING = qAxes([0, 1, 0], [0, 0, 1]);            // held up facing +x (toward someone standing at the console), spine to their left
const Q_FLAT = qAxes([0, 1, 0], [-1, 0, 0]);                     // lying flat, front up, top of the art toward the wall
const Q_DISC_FLAT = qAxes([1, 0, 0], [0, 1, 0]);                 // a record lying flat, label up
REC.Q_UP = Q_UPRIGHT_FACING; REC.hold = (...a) => holdOn(...a); REC.qAxes = qAxes; REC.steps = () => ({ recTakeOut, recSleeveOut, recJacketDown, recDiscOut, recOntoPlatter, recPress, recCue, recSwing, yawForRadius });
// ---- tweens: props move, and hands follow the spots they are holding ----
const easeIO = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
// a prop never moves until the hands holding it have actually arrived on it (no telekinesis)
function engaged(h) { const k = h.p[h.key + 'K'] || 0, e = h.p[h.key + 'Err']; return k > .93 && e != null && e < (h.p === GUS ? .045 : .03); }
async function handsReady(o) { const t0 = performance.now(); while (performance.now() - t0 < 3500) { const hs = REC.hands.filter(h => h.o === o); if (!hs.length || hs.every(engaged)) return; await sleep(40); } }
// place: the move ends by setting the thing down exactly where it belongs (the fingers follow it rather than it them)
async function tweenTo(o, B, ms, via, place) {
  await handsReady(o);
  const A = poseOf(o);
  return new Promise(res => { REC.tweens = REC.tweens.filter(t => t.o !== o); REC.tweens.push({ o, A, B, via, place, t: 0, dur: Math.max(.05, ms / 1000), res }); });
}
// SET DOWN PROPERLY: when something is put down, measure the surface right under it and sit it exactly on top, so it
// never sinks into a cushion or a counter, or hangs a little above the shelf, because a height was typed in a touch wrong.
// It looks straight down at four points under the thing (not its middle, so a record's spindle doesn't count), keeps the
// height most of them agree on, and only nudges by a few centimetres: anything put somewhere on purpose stays put.
// (userData.noSettle: leave this one exactly where the scene puts it)
const SETTLE = { ray: new THREE.Raycaster(), solids: null, log: [] };
function settleSolids() {
  if (SETTLE.solids) return SETTLE.solids;
  const out = [];
  for (const k of ['arch', 'living', 'kitchen', 'bedroom', 'bath', 'props']) if (COLL[k]) COLL[k].traverse(o => { if (o.isMesh && !(o.material && o.material.transparent)) out.push(o); });
  return SETTLE.solids = out;
}
function settleOnSurface(o) {
  if (!o || o.userData.noSettle || !o.visible) return;
  for (let q = o.parent; q; q = q.parent) if (q === WEN.root || q === GUS.root) return;    // (still in someone's hand)
  root.updateMatrixWorld(true); o.updateMatrixWorld(true);
  const wb = new THREE.Box3().setFromObject(o); if (wb.isEmpty()) return;
  // its box in the house's own frame (z up): the room's turn is a quarter turn, so the corners give the box exactly
  const lb = new THREE.Box3(); for (let i = 0; i < 8; i++) lb.expandByPoint(root.worldToLocal(V(i & 1 ? wb.max.x : wb.min.x, i & 2 ? wb.max.y : wb.min.y, i & 4 ? wb.max.z : wb.min.z)));
  const sx = (lb.max.x - lb.min.x) * .3, sy = (lb.max.y - lb.min.y) * .3, cx = (lb.min.x + lb.max.x) / 2, cy = (lb.min.y + lb.max.y) / 2, bot = lb.min.z;
  if (bot < .02) return;                                                                  // on the floor already
  const mine = new Set(); o.traverse(m => mine.add(m));
  const down = V(0, 0, -1).transformDirection(root.matrixWorld), hits = [];
  // (not the tree: an ornament hung in the branches is meant to hang there, and a branch is no shelf)
  const tree = new Set(typeof TREE !== 'undefined' ? [TREE.poleA, TREE.poleB, TREE.spike, ...(TREE.branches || [])].filter(Boolean) : []);
  const inTree = m => { for (let q = m; q; q = q.parent) if (tree.has(q)) return true; return false; };
  for (let q = o; q; q = q.parent) if (tree.has(q)) return;
  const solids = settleSolids().filter(m => !mine.has(m) && m.visible && !inTree(m));
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    SETTLE.ray.set(root.localToWorld(V(cx + dx * sx, cy + dy * sy, bot + .09)), down); SETTLE.ray.far = .2 * (root.scale.z || 1);
    const h = SETTLE.ray.intersectObjects(solids, false).find(h => { let v = h.object; while (v) { if (!v.visible) return false; v = v.parent; } return true; });
    if (h) hits.push(root.worldToLocal(h.point.clone()).z);
  }
  if (hits.length < 2) return;
  hits.sort((a, b) => a - b); const top = hits[Math.floor(hits.length / 2)];            // (the median: one odd point doesn't decide)
  const d = top - bot;
  if (d < .003 && d > -.006) return;                                                     // sitting fine already
  if (d > .08 || d < -.04) return;                                                       // too far off to be a slip: meant to be there
  const w0 = o.getWorldPosition(V()), w1 = root.localToWorld(root.worldToLocal(w0.clone()).add(V(0, 0, d)));
  o.position.add(o.parent.worldToLocal(w1.clone()).sub(o.parent.worldToLocal(w0.clone()))); o.updateMatrixWorld(true);
  SETTLE.log.push({ what: o.name || '?', cm: +(d * 100).toFixed(1) }); if (SETTLE.log.length > 60) SETTLE.log.shift();
}
function holdOn(p, side, o, local, opt = {}) {
  const key = side === 1 ? 'reach' : 'reach2';
  REC.hands = REC.hands.filter(h => !(h.p === p && h.side === side));
  REC.hands.push({ p, side, key, o, local: V(...local), want: opt.want ? V(...opt.want) : null, lean: opt.lean });
  p[key] = { side, on: true, grip: opt.grip ?? .85, target: V(), want: null, lean: opt.lean };
  handTargets();
  // nobody reaches behind himself: if what he's taking hold of is round behind him, he turns to face it first
  // (not for something he's carrying along with him, which stays at his side)
  try {
    const own = typeof TREE !== 'undefined' && TREE.follow && TREE.follow.some(F => F.o === o && F.p === p);
    if (!own && p.posture === 'stand' && !p.walking) {
      const t = root.worldToLocal(o.localToWorld(V(...local))), c = p.root.position, dx = t.x - c.x, dy = t.y - c.y;
      if (Math.hypot(dx, dy) > .12) { let d = Math.atan2(dx, -dy) - p.heading; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) > 1.75) p.faceToward(t.x, t.y); }
    }
  } catch (e) {}
}
function letGo(p, side) { const key = side === 1 ? 'reach' : 'reach2'; REC.hands = REC.hands.filter(h => !(h.p === p && h.side === side)); if (p[key]) p[key].on = false; }
function letGoAll(p) { letGo(p, -1); letGo(p, 1); }
const _hv = new THREE.Vector3();
function handTargets() {
  for (const h of REC.hands) {
    const R = h.p[h.key]; if (!R) continue; h.o.updateMatrixWorld(true);
    R.target = h.o.localToWorld(h.local.clone());
    R.want = h.want ? h.want.clone().transformDirection(h.o.matrixWorld) : null;
    if (h.lean != null) R.lean = h.lean;
  }
}
function recPre(dt) {
  recSnapUndo();
  for (const T of REC.tweens) {
    if (T.o.userData.lastSnap) T.o.userData.lastSnap = null;
    // no telekinesis: while a hand on it has slipped off, the move waits for the hand (never more than 2.5 s)
    const hs = REC.hands.filter(h => h.o === T.o), off = hs.length && hs.some(h => (h.p[h.key + 'K'] || 0) < .8 || (h.p[h.key + 'Err'] ?? 1) > .06) && !(T.place && T.t / T.dur > .6);
    T.stall = off ? (T.stall || 0) + dt : 0; if (off && T.stall < 2.5) continue;
    T.t += dt; const k = Math.min(1, T.t / T.dur), e = easeIO(k);
    if (T.via) { const m = T.via, u = 1 - e; T.o.position.set(0, 0, 0).addScaledVector(T.A.p, u * u).addScaledVector(m.p, 2 * u * e).addScaledVector(T.B.p, e * e); T.o.quaternion.copy(e < .5 ? T.A.q.clone().slerp(m.q, e * 2) : m.q.clone().slerp(T.B.q, e * 2 - 1)); }
    else { T.o.position.lerpVectors(T.A.p, T.B.p, e); T.o.quaternion.slerpQuaternions(T.A.q, T.B.q, e); }
    if (k >= 1) { T.done = true; T.o.userData.lifted = !T.place; if (T.place) try { settleOnSurface(T.o); } catch (e) {} T.res(); }
  }
  REC.tweens = REC.tweens.filter(t => !t.done);
  recPost();
  handTargets();
  turntableTick(dt);
}
// after the arms are solved: whatever is being carried sits against the real fingertips that carry it. That goes for a
// thing being moved (a tween), a thing being carried along (TREE.follow), and a thing simply held up in the air between
// moves: there the nudge is only for this frame (it's undone at the start of the next, so nothing creeps).
const _tipL = new THREE.Vector3();
REC.snapB = new Map();
function recSnapUndo() { for (const [o, b] of REC.snapB) o.position.copy(b); REC.snapB.clear(); }
// SMOOTH: the little corrections that keep a held thing in the fingers (recSnap) and out of a body (clipGuard) are eased, each
// object remembering how far it was moved last frame and gliding toward this frame's amount, instead of jumping the whole way
// (or not at all) every frame. Jumping made things in the hands flicker back and forth whenever the two corrections disagreed.
const EASE_OFF = new Map();
function easeOff(o, kind, want, dt, rate = 14) {
  let E = EASE_OFF.get(o); if (!E) EASE_OFF.set(o, E = { snap: V(), push: V() });
  return E[kind].lerp(want, 1 - Math.exp(-Math.min(.1, dt) * rate));
}
const SNAP_T = { t: 0 };
function recSnap() {
  const now = performance.now(), dt = SNAP_T.t ? (now - SNAP_T.t) / 1000 : .016; SNAP_T.t = now;
  const acc = new Map(), carried = o => typeof TREE !== 'undefined' && TREE.follow && TREE.follow.some(F => F.o === o);
  for (const h of REC.hands) {
    const o = h.o; if (o.userData.noSnap || (typeof TREE !== 'undefined' && o === TREE.g)) continue;
    const p = h.p, K = p[h.key + 'K'] || 0; if (K < .5) continue;
    const T = REC.tweens.find(t => t.o === o), fol = !T && carried(o), held = !T && !fol && o.userData.lifted;
    if (!T && !fol && !held) continue;
    const w = (T && T.place ? 1 - Math.pow(Math.min(1, T.t / T.dur), 3) : 1) * Math.min(1, (K - .5) * 2.5); if (w < .02) continue;
    const A = p.arm[h.side]; A.wr.updateMatrixWorld(true);
    const tip = _tipL.set(0, 0, -p.s.palm[2] - p.s.finger * .75).applyMatrix4(A.wr.matrixWorld).clone();
    o.updateMatrixWorld(true); const d = tip.sub(o.localToWorld(h.local.clone())), dl = d.length();
    const f = dl <= .06 ? 1 : dl >= .14 ? 0 : 1 - (dl - .06) / .08;          // (fading out toward the edge of its reach, not cut off there)
    const e = acc.get(o) || { d: V(), n: 0, w, held }; e.d.addScaledVector(d, f); e.n++; acc.set(o, e);
  }
  // (and anything that was being pulled last frame but isn't now eases back, so letting go never makes it jump)
  for (const [o, E] of EASE_OFF) if (!acc.has(o) && E.snap.lengthSq() > 1e-8) { if (REC.hands.some(h => h.o === o)) acc.set(o, { d: V(), n: 1, w: 1, held: !!o.userData.lifted }); else E.snap.set(0, 0, 0); }
  for (const [o, e] of acc) {
    const off = easeOff(o, 'snap', e.d.multiplyScalar(e.w / e.n), dt, 16); if (off.lengthSq() < 1e-10) continue;
    if (e.held && !REC.snapB.has(o)) REC.snapB.set(o, o.position.clone());
    const wp = o.getWorldPosition(V()), a = o.parent.worldToLocal(wp.clone()), b = o.parent.worldToLocal(wp.add(off));
    o.position.add(b.sub(a)); o.updateMatrixWorld(true);
  }
  if (REC.discIn) applyPose(REC.discIn.d, poseOf(REC.discIn.o));
}
// things set down flat on the console top stack up: each new one lies on whatever is already there
function pileTop() { return RC.top + REC.pile.reduce((s, o) => s + (o.userData.thick || .004), 0); }
function pileAdd(o) { REC.pile = REC.pile.filter(x => x !== o); REC.pile.push(o); }
function pileTake(o) { REC.pile = REC.pile.filter(x => x !== o); }
// ---- the turntable ----
function buildRecordCorner() {
  const rc = new Part('Record_Console', .006), T = M.Teak, Wn = M.Walnut;
  const [x0, x1, y0, y1] = [.06, .52, .12, .98], xc = (x0 + x1) / 2, yc = (y0 + y1) / 2, d = x1 - x0, w = y1 - y0;
  rc.box([xc, yc, RC.top - .02], [d, w, .04], T);                                         // top
  rc.box([xc, yc, RC.cubbyFloor - .02], [d, w, .04], T);                                  // floor of the cubbies
  rc.box([x0 + .015, yc, (RC.cubbyFloor + RC.cubbyTop) / 2], [.03, w, RC.cubbyTop - RC.cubbyFloor], T);   // back
  for (const y of [y0 + .015, y1 - .015]) rc.box([xc, y, (RC.cubbyFloor - .04 + RC.top) / 2], [d, .03, RC.top - RC.cubbyFloor + .04], T);   // sides
  rc.box([xc + .005, (RC.divider[0] + RC.divider[1]) / 2, (RC.cubbyFloor + RC.cubbyTop) / 2], [d - .01, RC.divider[1] - RC.divider[0], RC.cubbyTop - RC.cubbyFloor], Wn);   // divider
  rc.box([x1 - .004, yc, RC.top - .045], [.012, w, .012], Wn); rc.box([x1 - .004, yc, RC.cubbyFloor - .035], [.012, w, .012], Wn);   // walnut edging
  for (const a of [-1, 1]) for (const b of [-1, 1]) rc.cyl([xc + a * .18, yc + b * .38, .045], .015, .09, Wn, { segs: 10 });
  // a small wooden bookend after Wendell's records
  const nW = ALBUM_LIST.filter(a => a.owner === 'W').length;
  rc.box([.37, .158 + nW * .0105 + .012, RC.cubbyFloor + .09], [.2, .012, .18], Wn); rc.box([.37, .158 + nW * .0105 + .05, RC.cubbyFloor + .006], [.2, .08, .012], Wn);
  rc.build('living');
  // the turntable: walnut plinth, platter, spindle, tonearm, cue lever, start/stop button
  const [px, py, pz] = RC.platter, tp = new Part('Turntable_Plinth', .01);
  tp.box([.32, .75, RC.top + .035], [.36, .42, .07], Wn); tp.box([.32, .75, RC.top + .0705], [.34, .40, .002], M.Black);
  tp.cyl([RC.pivot[0], RC.pivot[1], RC.top + .085], .022, .03, M.Chrome, { segs: 20 });                     // tonearm base
  tp.cyl([.395, .93, RC.top + .09], .004, .04, M.Chrome, { segs: 8 }); tp.box([.395, .93, RC.top + .11], [.012, .02, .004], M.Black);   // arm rest post
  tp.cyl([RC.cue[0], RC.cue[1], RC.top + .078], .009, .012, M.Black, { segs: 12 });                         // cue lever base
  tp.cyl([RC.startBtn[0], RC.startBtn[1], RC.top + .072], .016, .004, M.Chrome, { segs: 20 });
  tp.cyl([RC.startBtn[0] - .045, RC.startBtn[1], RC.top + .072], .011, .004, M.Chrome, { segs: 16 });          // 33 / 45
  tp.build('living');
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, .008, 18), new THREE.MeshStandardMaterial({ color: '#C2362B', roughness: .4 })); btn.rotation.x = Math.PI / 2; btn.position.set(RC.startBtn[0], RC.startBtn[1], RC.top + .078); COLL.living.add(btn);
  const platter = new THREE.Group(); platter.position.set(px, py, pz + .0005); COLL.living.add(platter);
  const pg = new THREE.CylinderGeometry(.15, .15, .018, 64); pg.rotateX(Math.PI / 2); const pmesh = new THREE.Mesh(pg, M.Chrome); pmesh.position.z = .009; platter.add(pmesh);
  const mg = new THREE.CylinderGeometry(.146, .146, .003, 64); mg.rotateX(Math.PI / 2); const mat_ = new THREE.Mesh(mg, new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: .95 })); mat_.position.z = .0195; platter.add(mat_);
  for (let k = 0; k < 4; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(.004, .03, .0005), M.Chrome); const a = k * Math.PI / 2; st.position.set(Math.cos(a) * .135, Math.sin(a) * .135, .0213); st.rotation.z = a; platter.add(st); }   // strobe marks (show it turning)
  const sg = new THREE.CylinderGeometry(.0035, .0035, .028, 10); sg.rotateX(Math.PI / 2); const spindle = new THREE.Mesh(sg, M.Chrome); spindle.position.set(px, py, pz + .03); COLL.living.add(spindle);
  REF.platter = platter; REC.platterTop = pz + .0215;
  // tonearm: yaw about the pivot; a gentle lift raises the headshell
  const yawG = new THREE.Group(); yawG.position.set(...RC.pivot); COLL.living.add(yawG);
  const liftG = new THREE.Group(); yawG.add(liftG);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.0042, .0042, RC.armLen - .03, 10), M.Chrome); tube.rotation.z = Math.PI / 2; tube.position.x = (RC.armLen - .03) / 2; liftG.add(tube);
  const cw = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .03, 16), M.Black); cw.rotation.z = Math.PI / 2; cw.position.x = -.045; liftG.add(cw);
  const head = new THREE.Mesh(new THREE.BoxGeometry(.04, .016, .007), M.Black); head.position.set(RC.armLen - .012, 0, -.012); liftG.add(head);
  const lift = new THREE.Mesh(new THREE.BoxGeometry(.014, .004, .002), M.Chrome); lift.position.set(RC.armLen + .012, .008, -.01); liftG.add(lift);
  const cart = new THREE.Mesh(new THREE.BoxGeometry(.016, .012, .012), new THREE.MeshStandardMaterial({ color: '#B8892E', roughness: .4, metalness: .6 })); cart.position.set(RC.armLen - .003, 0, -.021); liftG.add(cart);
  const cueG = new THREE.Group(); cueG.position.set(RC.cue[0], RC.cue[1], RC.top + .084); COLL.living.add(cueG);
  const cueH = new THREE.Mesh(new THREE.BoxGeometry(.028, .006, .005), M.Chrome); cueH.position.x = .012; cueG.add(cueH);
  REC.arm = { yawG, liftG, yaw: 0, lift: 0, cueG, cue: 0, btn, btnPress: 0 };
  // a round SWoW Music sticker on the back wall of Gus's cubby, where the records don't cover it
  const stTex = new THREE.TextureLoader().load(SWOW_SHELF_STICKER); stTex.colorSpace = THREE.SRGBColorSpace; stTex.anisotropy = 4;
  const sticker = new THREE.Mesh(new THREE.CircleGeometry(.085, 48), new THREE.MeshStandardMaterial({ map: stTex, roughness: .45, polygonOffset: true, polygonOffsetFactor: -2 }));
  sticker.position.set(.0915, .79, .39); sticker.quaternion.copy(qAxes([0, 1, 0], [0, 0, 1])); sticker.receiveShadow = true; sticker.name = 'SWoW_Sticker'; COLL.living.add(sticker);
  // the records
  for (const A of ALBUM_LIST) { const al = makeAlbum(A); applyPose(al.jacket, shelfPose(al)); }
  buildRecordBrush();
}
// the stylus tip in root-local coordinates, for a given arm yaw and lift
function stylusAt(yaw, lift = 0) { const L = RC.armLen - .003; return V(RC.pivot[0] + Math.cos(yaw) * L, RC.pivot[1] + Math.sin(yaw) * L, RC.pivot[2] - .027 + lift * .014); }
// the arm angle that puts the stylus at a given distance from the centre of the record
function yawForRadius(r) {
  let best = 0, be = 1e9; const C = RC.platter;
  for (let a = 0; a > -1.6; a -= .002) { const s = stylusAt(a), e = Math.abs(Math.hypot(s.x - C[0], s.y - C[1]) - r); if (e < be) { be = e; best = a; } if (Math.hypot(s.x - C[0], s.y - C[1]) < r - .02) break; }
  return best;
}
function fingerLift() { const A = REC.arm; A.liftG.updateMatrixWorld(true); return V(RC.armLen + .016, .008, -.008); }
function turntableTick(dt) {
  const A = REC.arm; if (!A) return;
  // the platter: up to 33⅓ (about 3.5 rad/s) when switched on, slowing gently when switched off
  const want = REC.spinT || (MUSIC.playing && MUSIC.playing.kind !== 'binder' && !REC.busy && !REC.manual ? 3.5 : 0) || (REF.platterBoost > 0 ? 14 : 0);
  REC.spin += (want - REC.spin) * (1 - Math.exp(-dt * (want > REC.spin ? 3 : 1.2)));
  REF.platter.rotation.z -= dt * REC.spin;
  if (REF.platterBoost > 0) REF.platterBoost -= dt;
  // while a record plays, the arm creeps inward through the grooves
  if (REC.needle && MUSIC.playing && !REC.manual) { REC.progress = recProgress(); A.yaw = yawForRadius(MUSIC.playing.radius ? MUSIC.playing.radius(REC.progress) : .14 - REC.progress * .075); }
  // the surface crackle of the vinyl (a real recording, looped quietly) for as long as the needle is down on a turning record
  recCrackle(REC.needle && A.curLift < .5);
  // whoever is handling a record keeps facing the shelf and the turntable until the job is done, whatever else is going on
  for (const [p, f] of REC.faceWork) if (!p.move) { p.faceToward(f[0], f[1]); p.look = recWorkFocus(p); }
  // auto-return: music stopped on its own with the needle still down
  if (REC.needle && !MUSIC.playing && !REC.busy && !REC.manual) { REC.autoReturn += dt; if (REC.autoReturn > 1.2) { REC.needle = false; A.lift = 1; setTimeout(() => { if (!REC.busy && !REC.needle) { A.yaw = 0; setTimeout(() => { if (!REC.needle) A.lift = 0; }, 900); } }, 700); } } else REC.autoReturn = 0;
  A.curYaw = (A.curYaw ?? 0) + (A.yaw - (A.curYaw ?? 0)) * (1 - Math.exp(-dt * (REC.manual ? 30 : 2.5)));
  A.curLift = (A.curLift ?? 0) + (A.lift - (A.curLift ?? 0)) * (1 - Math.exp(-dt * 4));
  A.curCue = (A.curCue ?? 0) + (A.cue - (A.curCue ?? 0)) * (1 - Math.exp(-dt * 10));
  A.yawG.rotation.z = A.curYaw; A.liftG.rotation.y = -A.curLift * .06; A.cueG.rotation.y = -A.curCue * .6;
  A.btnPress = Math.max(0, A.btnPress - dt * 4); A.btn.position.z = RC.top + .078 - A.btnPress * .003;
}
function recProgress() { const P = MUSIC.playing; if (!P) return 0; if (P.prog) return P.prog(); if (P.real && REAL.el && REAL.el.duration) return Math.min(1, REAL.el.currentTime / REAL.el.duration); P.t0 = P.t0 || performance.now(); return Math.min(.95, (performance.now() - P.t0) / 240000); }
// ---- handling, the careful way (as Wendell taught Gus) ----
// p stands at the console; quick < 1 speeds everything up (Wendell, who has done this a thousand times)
const ms = (n, quick) => n * (quick || 1);
// a short shuffle sideways along the console, still facing it (hands stay where they are working); longer trips walk
async function stepTo(p, xy, face = [.3, xy[1]]) {
  const x0 = p.root.position.x, y0 = p.root.position.y, d = Math.hypot(xy[0] - x0, xy[1] - y0);
  if (d > .6) await p.walkPath([xy]);
  else if (d > .02) { const dur = 400 + d / .3 * 1000, t0 = performance.now(); let k = 0;
    while (k < 1) { k = Math.min(1, (performance.now() - t0) / dur); const e = easeIO(k); p.root.position.x = x0 + (xy[0] - x0) * e; p.root.position.y = y0 + (xy[1] - y0) * e; p.root.position.z = Math.abs(Math.sin(k * Math.PI * Math.max(1, Math.round(d / .12)))) * .012; await sleep(20); }
    p.root.position.z = 0; }
  p.faceToward(...face); if (REC.faceWork.has(p)) REC.faceWork.set(p, face); await sleep(200);
}
// held up in front, leaning back a little (top toward the wall) so both the one holding it and the camera can see it
const Q_HELD = qAxes([0, 1, 0], [-.42, 0, .91]);
const HELD = () => P_([.6, .38, .76], Q_HELD);
// the inner sleeve turned in the hand so its opening faces the other hand (to the right, +y), in the same leaning plane
const Q_INNER_SIDE = qAxes([.42, 0, -.91], [0, 1, 0]);
async function recTakeOut(p, al, quick) {
  const J = al.jacket, S = shelfPose(al);
  await stepTo(p, RC.gusAt.shelf);
  await sleep(ms(1600, quick));      // a quick look along the shelf for the right one (no flipping sound)
  // a hand on the top of the spine; slide the album straight out of the shelf
  const sh = S.p.y > p.pos().y ? -1 : 1;
  holdOn(p, sh, J, [-JACKET[0] / 2 + .012, JACKET[1] / 2 - .025, 0], { want: [1, -.5, 0] });
  if (al.owner === 'G') { const up = P_(S.p, qAxes([-1, 0, 0], [0, 0, 1])); up.p.y += .028; up.p.z = RC.cubbyFloor + JACKET[1] / 2 + .001; await tweenTo(J, up, ms(600, quick)); }
  const slid = poseOf(J); slid.p.x += .24; genShelfSlide(ms(1400, quick) / 1000 * .85); await tweenTo(J, slid, ms(1400, quick));
  // turn it to face him, then lift it up in front; the other hand takes the spine, near the bottom
  genCover(); await tweenTo(J, P_([.6, Math.max(.3, Math.min(.5, slid.p.y)), .3], Q_UPRIGHT_FACING), ms(1100, quick));
  await tweenTo(J, HELD(), ms(1300, quick)); al.state = 'out';
  holdOn(p, 1, J, [-JACKET[0] / 2 + .012, -.1, 0], { want: [1, .3, 0] }); await handsReady(J);
  if (sh === -1) letGo(p, -1); await sleep(ms(300, quick));
}
async function recSleeveOut(p, al, quick) {
  // the inner sleeve slides out of the jacket's open side (its own opening faces up, as it should); whatever record is in it comes too
  const J = al.jacket, I = al.inner, holds = al.holds;
  applyPose(I, poseOf(J)); I.visible = true;
  if (holds) { const D = holds.disc; if (D.parent !== COLL.props) COLL.props.attach(D); applyPose(D, poseOf(J)); D.visible = true; REC.discIn = { d: D, o: I, al: holds }; }
  al.holds = null; I.userData.holds = holds;
  holdOn(p, -1, I, [JACKET[0] / 2 - .035, .02, 0], { want: [-1, 0, 0] });
  recHandle('rec-sleeve-cover', .4); await tweenTo(I, offsetPose(poseOf(J), [.32, .015, 0]), ms(1700, quick));
}
async function recJacketDown(p, al, quick, at = RC.free) {
  const J = al.jacket, flat = P_([at[0], at[1], pileTop() + JACKET[2] / 2 + .0005], Q_FLAT), up = P_([.47, at[1] + .02, .84], qAxes([0, 1, 0], [-1, 0, 1]));
  await tweenTo(J, flat, ms(1800, quick), up, true); pileAdd(J); letGo(p, 1); al.state = 'down'; await sleep(ms(300, quick));
}
// out of the inner sleeve: whatever record is really in there comes out (returns that record's album)
async function recDiscOut(p, al, quick, keepSleeve) {
  const I = al.inner, owner = I.userData.holds, D = owner.disc;
  // the sleeve comes round in front, turned so its opening faces the other hand; one hand holds its closed end
  await tweenTo(I, P_([.6, .36, .76], Q_INNER_SIDE), ms(1200, quick));
  holdOn(p, 1, I, [0, -.13, 0], { want: [0, 1, 0] }); await handsReady(I); letGo(p, -1); await sleep(ms(300, quick));
  // the other slides in: fingers on the label, thumb on the edge; the record comes out sideways, touching nothing else
  holdOn(p, -1, D, [0, .1, .008], { want: [0, -1, 0], grip: .5 });
  await handsReady(D); REC.discIn = null; I.userData.holds = null;
  setTimeout(() => recHandle('rec-disc-sleeve', .4), 250); await tweenTo(D, offsetPose(poseOf(I), [0, .31, 0]), ms(1900, quick));
  holdOn(p, -1, D, [0, DISC_R - .004, 0], { want: [0, -1, 0], grip: .6 });
  if (!keepSleeve) {
    // the sleeve goes down on top of the pile; that hand comes back to the record's other edge
    await sleeveDown(p, I, quick);
    holdOn(p, 1, D, [0, -DISC_R + .004, 0], { want: [0, 1, 0], grip: .6 }); await handsReady(D);
  }
  REC.inHand = owner; return owner;
}
async function sleeveDown(p, I, quick) {
  const at = P_([RC.free[0] + .012, RC.free[1] + .015, pileTop() + .0026], Q_FLAT), lift = P_([.5, .3, .86], qAxes([0, 1, 0], [-1, 0, 1]));
  await tweenTo(I, at, ms(1500, quick), lift, true); pileAdd(I); letGo(p, 1); await sleep(ms(300, quick));
}
// grips on a flat record's edge, on the side nearest whoever is holding it (local -Y points toward them)
const NEAR_EDGE = s => [s * DISC_R * Math.sin(.9), -DISC_R * Math.cos(.9), 0];
// the same, for a record that has been spinning: the point on its edge toward p (turned by ang), in the record's own frame
function edgeToward(D, p, ang = 0) {
  D.updateMatrixWorld(true); const c = D.getWorldPosition(V()), pr = root.localToWorld(V(p.pos().x, p.pos().y, 0));
  const dir = pr.sub(c); const up = V(0, 0, 1).transformDirection(D.matrixWorld); dir.addScaledVector(up, -dir.dot(up)).normalize();
  dir.applyAxisAngle(up, ang); const w = c.addScaledVector(dir, DISC_R - .006); return D.worldToLocal(w).toArray();
}
const FLAT_DISC = () => qAxes([0, 1, 0], [-1, 0, 0]);
// a record held up by its edges, tipped flat and carried, both hands on the near edge
async function discFlat(p, D, at, quick) {
  await tweenTo(D, P_(at, FLAT_DISC()), ms(1000, quick));
  holdOn(p, 1, D, NEAR_EDGE(-1), { want: [.5, 1, 0], grip: .6 }); holdOn(p, -1, D, NEAR_EDGE(1), { want: [-.5, 1, 0], grip: .6 }); await handsReady(D);
}
async function recOntoPlatter(p, owner, quick) {
  owner = owner || REC.inHand; const D = owner.disc, [cx, cy] = RC.platter;
  // tip it flat, still held by the edges, and carry it over the spindle while stepping across
  await discFlat(p, D, [.62, .52, .8], quick);
  await Promise.all([stepTo(p, RC.gusAt.deck), tweenTo(D, P_([.6, .74, .8], FLAT_DISC()), ms(1300, quick))]);
  await tweenTo(D, P_([cx, cy, REC.platterTop + .06], FLAT_DISC()), ms(1400, quick));
  await tweenTo(D, P_([cx, cy, REC.platterTop + .0011], FLAT_DISC()), ms(1500, quick), null, true); SFX.thunk();
  letGoAll(p); REF.platter.attach(D); REC.onPlatter = owner; REC.inHand = null; owner.state = 'platter'; owner.sideUp = 'A'; await sleep(ms(500, quick));
}
// set a record (held by the edges) down flat on the console top for a moment
async function recDiscDown(p, owner, quick) {
  const D = owner.disc; await discFlat(p, D, [.62, .4, .8], quick);
  await tweenTo(D, P_([RC.free[0] + .03, RC.free[1] + .02, pileTop() + .0011], FLAT_DISC()), ms(1600, quick), null, true); SFX.thunk();
  pileAdd(D); letGoAll(p); REC.inHand = null; await sleep(ms(400, quick));
}
// pick an inner sleeve up off the pile, held upright in front, opening toward the other hand
async function sleeveUp(p, I, quick) {
  holdOn(p, 1, I, [-.12, -.12, 0], { want: [1, 0, 0] });
  await tweenTo(I, P_([.6, .38, .76], Q_INNER_SIDE), ms(1500, quick), P_([.5, .32, .86], qAxes([0, 1, 0], [-1, 0, 1]))); pileTake(I);
  holdOn(p, 1, I, [0, -.13, 0], { want: [0, 1, 0] }); await handsReady(I);
}
// a record (lying flat, on the platter or the pile) lifted by edge and label and slid into the sleeve held in the other hand
async function discIntoSleeve(p, owner, I, quick) {
  const D = owner.disc; if (D.parent !== COLL.props) COLL.props.attach(D);
  holdOn(p, -1, D, edgeToward(D, p, .5), { grip: .5 });
  await tweenTo(D, P_([D.position.x, D.position.y, D.position.z + .07], D.quaternion), ms(1000, quick)); pileTake(D);
  await tweenTo(D, offsetPose(poseOf(I), [0, .32, 0]), ms(1700, quick), P_([(D.position.x + I.position.x) / 2 + .05, (D.position.y + I.position.y) / 2 + .1, .9], qAxes([0, 1, 0], [-.6, 0, 1])));
  holdOn(p, -1, D, [0, .1, .008], { want: [0, -1, 0], grip: .5 }); await handsReady(D);
  setTimeout(() => recHandle('rec-disc-sleeve', .4), 300); await tweenTo(D, poseOf(I), ms(1500, quick), null, true); REC.discIn = { d: D, o: I, al: owner }; I.userData.holds = owner; letGo(p, -1);
}
// the sleeve (record inside) into a jacket lying on the pile: in from the open side, the sleeve's own opening facing up
async function sleeveIntoFlatJacket(p, al, quick) {
  const I = al.inner, J = al.jacket, jP = poseOf(J);
  await Promise.all([stepTo(p, RC.gusAt.shelf), tweenTo(I, P_([.6, .42, .76], Q_INNER_SIDE), ms(1200, quick))]);
  holdOn(p, -1, I, [-.1, .1, 0], { want: [0, -1, 0] }); await handsReady(I); letGo(p, 1);
  const beside = offsetPose(jP, [.3, 0, .03]); beside.q = jP.q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), .12));
  await tweenTo(I, beside, ms(1600, quick), P_([.5, .45, .84], qAxes([0, 1, 0], [-1, 0, 1])));
  holdOn(p, -1, I, [.12, -.08, 0], { want: [-1, 0, 0] });
  recHandle('rec-sleeve-cover', .4); await tweenTo(I, offsetPose(jP, [0, 0, 0]), ms(1700, quick), null, true);
  al.holds = I.userData.holds; I.userData.holds = null; I.visible = false; if (REC.discIn) REC.discIn.d.visible = false; REC.discIn = null; letGo(p, -1);
}
// an album (in hand, at the HELD pose) slid back onto the shelf: spine out, standing straight
async function recShelve(p, al, quick) {
  const J = al.jacket;
  holdOn(p, 1, J, [-JACKET[0] / 2 + .012, -.1, 0], { want: [1, .3, 0] }); await handsReady(J);
  const S = shelfPose(al), sh = S.p.y > p.pos().y ? -1 : 1;
  holdOn(p, sh, J, [-JACKET[0] / 2 + .012, JACKET[1] / 2 - .025, 0], { want: [1, -.5, 0] }); await handsReady(J); if (sh === -1) letGo(p, 1);
  const straight = P_(S.p, qAxes([-1, 0, 0], [0, 0, 1])); if (al.owner === 'G') { straight.p.y += .028; straight.p.z = RC.cubbyFloor + JACKET[1] / 2 + .001; }
  const outP = P_([straight.p.x + .24, straight.p.y, straight.p.z], straight.q);
  await tweenTo(J, P_([.6, Math.max(.3, Math.min(.5, outP.p.y)), .3], Q_UPRIGHT_FACING), ms(1400, quick));
  await tweenTo(J, outP, ms(1100, quick)); genShelfSlide(ms(1400, quick) / 1000 * .85, true); await tweenTo(J, straight, ms(1400, quick), null, true);
  if (al.owner === 'G') await tweenTo(J, S, ms(500, quick), null, true);
  al.state = 'shelf'; letGoAll(p);
}
async function recPress(p, quick) {
  const b = REC.arm.btn; holdOn(p, 1, b, [0, 0, .012], { want: [0, -1, 0] }); p.reach.point = true; await handsReady(b); await sleep(ms(250, quick));
  REC.arm.btnPress = 1; SFX.click(); await sleep(ms(250, quick)); letGo(p, 1); await sleep(ms(300, quick));
}
async function recCue(p, up, quick) {
  const c = REC.arm.cueG; holdOn(p, -1, c, [.024, 0, .006], { want: [0, -1, 0] }); await handsReady(c); await sleep(ms(250, quick));
  REC.arm.cue = up ? 1 : 0; REC.arm.lift = up ? 1 : 0; SFX.click(); await sleep(ms(600, quick)); letGo(p, -1); await sleep(ms(300, quick));
}
async function recSwing(p, toYaw, quick) {
  // a finger under the little lift tab on the headshell; the arm swings gently, held up off the record
  const A = REC.arm; REC.manual = true; holdOn(p, -1, A.liftG, [RC.armLen + .016, .01, -.004], { want: [0, -1, 0], grip: .5 }); await handsReady(A.liftG); await sleep(ms(250, quick));
  const y0 = A.yaw, t0 = performance.now(), dur = ms(1500, quick);
  while (performance.now() - t0 < dur) { const k = easeIO((performance.now() - t0) / dur); A.yaw = y0 + (toYaw - y0) * k; await sleep(30); }
  A.yaw = toYaw; await sleep(ms(300, quick)); letGo(p, -1); await sleep(ms(300, quick)); REC.manual = false;
}
// the whole careful routine: shelf -> sleeves -> platter -> start -> cue -> needle down. Returns when the needle lands.
// while handling records, he faces the console and keeps his eyes on his hands until the job is done
function recWorkFocus(p) { const f = REC.lookAt.get(p); if (f) { try { return f(); } catch {} } const y = p.pos().y; return V(.42, y, .82); }
function recAtWork(p) { const had = REC.atWork.has(p); REC.atWork.add(p); p.look = recWorkFocus(p); REC.faceWork.set(p, [.3, p.pos().y]); return () => { REC.faceWork.delete(p); if (!had) REC.atWork.delete(p); }; }
async function playRecordCareful(p, key, opts = {}) {
  const al = REC.byKey[key]; if (!al) return false; const q = opts.quick;
  await handsFreeForRecords(p);
  REC.busy = true; REC.manual = true; const off = recAtWork(p);
  try {
    if (REC.onPlatter && REC.onPlatter !== al) await putRecordAway(p, { quick: q });
    if (REC.onPlatter !== al) {
      await (opts.beat || (() => {}))('takeOut');
      await recTakeOut(p, al, q); await (opts.beat || (() => {}))('sleeveOut');
      await recSleeveOut(p, al, q); await (opts.beat || (() => {}))('jacketDown');
      await recJacketDown(p, al, q); await (opts.beat || (() => {}))('discOut');
      const got = await recDiscOut(p, al, q); await (opts.beat || (() => {}))('platter', got);
      await recOntoPlatter(p, got, q);
    } else await stepTo(p, RC.gusAt.deck);
    await (opts.beat || (() => {}))('start');
    await recPress(p, q); REC.spinT = 3.5; await (opts.beat || (() => {}))('cue');
    await recCue(p, true, q); await recSwing(p, yawForRadius(opts.radius || .14), q); await (opts.beat || (() => {}))('lower');
    await recCue(p, false, q); REC.needle = true; REC.spinT = 0;
    SFX.needle && SFX.needle();
  } finally { REC.busy = false; REC.manual = false; letGoAll(p); off(); }
  return true;
}
// lift the arm with the cue lever, back to its rest, stop the platter (the record stays on, ready for later)
// hands free before handling records: whatever they're holding goes back where it lives first (a record is a two-hand job),
// then back to the record corner
async function handsFreeForRecords(p) {
  if (!p.holding || (!p.holding[1] && !p.holding[-1])) return;
  try { await putAwayHeld(p); await goTo(p, 'records'); } catch (e) { diag('Hands free for the records: ' + e.message); }
}
async function stopRecordCareful(p, opts = {}) {
  const q = opts.quick; if (!REC.needle && REC.arm.yaw === 0) { stopMusic(); return; }
  if (!opts.handsFree) await handsFreeForRecords(p);
  REC.busy = true; const off = recAtWork(p);
  try {
    await stepTo(p, RC.gusAt.deck);
    await recCue(p, true, q); REC.needle = false; stopMusic(); REC.spinT = 3.5;
    await recSwing(p, 0, q); await recCue(p, false, q);
    await recPress(p, q); REC.spinT = 0;
  } finally { REC.busy = false; letGoAll(p); off(); }
}
// turn the record over, to play its other side: hands on opposite edges, lifted off the spindle and toward him, turned over
// between the hands (about the line joining them, so the hands stay where they are), and lowered back on. Platter still.
async function recFlip(p, quick) {
  const al = REC.onPlatter; if (!al) return; const D = al.disc, [cx, cy] = RC.platter;
  REC.busy = true; const off = recAtWork(p);
  try {
    await stepTo(p, RC.gusAt.deck); while (REC.spin > .15) await sleep(150);
    COLL.props.attach(D);
    const e1 = edgeToward(D, p, -Math.PI / 2), e2 = edgeToward(D, p, Math.PI / 2);
    holdOn(p, 1, D, e1, { grip: .6 }); holdOn(p, -1, D, e2, { grip: .6 }); await handsReady(D);
    const q0 = D.quaternion.clone(), to = V(p.pos().x - cx, p.pos().y - cy, 0).normalize();
    await tweenTo(D, P_([cx, cy, REC.platterTop + .07], q0), ms(900, quick));
    await tweenTo(D, P_([cx + to.x * .14, cy + to.y * .14, REC.platterTop + .14], q0), ms(900, quick));
    // the turn: about the line between the two hands (a diameter, so it turns over in place)
    D.updateMatrixWorld(true); const h1 = COLL.props.worldToLocal(D.localToWorld(V(...e1))), h2 = COLL.props.worldToLocal(D.localToWorld(V(...e2)));
    const axL = h2.clone().sub(h1).normalize(), cL = D.position.clone();
    const turned = a => P_(cL, new THREE.Quaternion().setFromAxisAngle(axL, a).multiply(q0));
    await tweenTo(D, turned(Math.PI), ms(1600, quick), turned(Math.PI / 2));
    const q1 = D.quaternion.clone();
    await tweenTo(D, P_([cx, cy, REC.platterTop + .05], q1), ms(1100, quick));
    await tweenTo(D, P_([cx, cy, REC.platterTop + .0011], q1), ms(1100, quick), null, true); SFX.thunk();
    letGoAll(p); REF.platter.attach(D); al.sideUp = al.sideUp === 'B' ? 'A' : 'B'; await sleep(ms(400, quick));
  } finally { REC.busy = false; letGoAll(p); off(); }
}
// take the record off (edges and label) into its own inner sleeve; the sleeve into its own jacket with its opening facing up; back on the shelf
async function putRecordAway(p, opts = {}) {
  const al = REC.onPlatter; if (!al) return; const q = opts.quick, D = al.disc, I = al.inner, J = al.jacket;
  await handsFreeForRecords(p);
  REC.busy = true; const off = recAtWork(p);
  try {
    if (REC.needle || MUSIC.playing) await stopRecordCareful(p, { ...opts, handsFree: true });
    while (REC.spin > .15) await sleep(150);                      // wait for the platter to stop turning
    // its own inner sleeve first: picked up off the pile and held open
    await stepTo(p, RC.gusAt.shelf); await sleeveUp(p, I, q);
    await Promise.all([stepTo(p, RC.gusAt.deck), tweenTo(I, P_([.56, .58, .76], Q_INNER_SIDE), ms(1200, q))]);
    // the record: thumb on the edge, fingers on the label, lifted straight up off the spindle and lowered into the sleeve
    REC.onPlatter = null; await discIntoSleeve(p, al, I, q);
    await sleeveIntoFlatJacket(p, al, q); pileTake(J);
    // the album, right hand near its bottom corner: lifted up in front, then back on the shelf
    holdOn(p, -1, J, [JACKET[0] / 2 - .03, -JACKET[1] / 2 + .03, .005], { want: [-1, 0, 0] });
    await tweenTo(J, HELD(), ms(1700, q), P_([.47, .36, .86], qAxes([0, 1, 0], [-1, 0, 1])));
    await recShelve(p, al, q);
  } finally { REC.busy = false; letGoAll(p); off(); }
}
// ---- "The Secret Message": the dusty record, held up for a close look, then brushed clean ----
// a soft black record brush lives on the console top, between the sleeves and the turntable
const BRUSH_HOME = [.462, .508];
function buildRecordBrush() {
  const g = new THREE.Group(); g.name = 'Record_Brush';
  const pad = new THREE.Mesh(new THREE.BoxGeometry(.09, .026, .008), new THREE.MeshStandardMaterial({ color: '#101010', roughness: 1 })); pad.position.z = .004; g.add(pad);
  const body = new THREE.Mesh(new RoundedBoxGeometry(.11, .034, .022, 2, .008), new THREE.MeshStandardMaterial({ color: '#1b1b1b', roughness: .55 })); body.position.z = .019; g.add(body);
  const badge = new THREE.Mesh(new THREE.BoxGeometry(.03, .012, .001), M.Chrome); badge.position.set(0, 0, .0302); g.add(badge);
  for (const m of [pad, body]) { m.castShadow = true; m.receiveShadow = true; }
  g.position.set(BRUSH_HOME[0], BRUSH_HOME[1], RC.top + .0005); g.quaternion.copy(qAxes([1, 0, 0], [0, 1, 0]));
  COLL.props.add(g); REC.brush = g;
}
// a tiny fluffy bit of dust in the grooves (on the label side facing up), only while the record is dusty
function recDust(al, on) {
  if (!al) return;
  if (!al.dust) {
    const g = new THREE.Group(); g.name = 'Dust_' + al.key;
    const fm = new THREE.MeshStandardMaterial({ color: '#EEE8DC', roughness: 1, emissive: '#4a463e' });
    const r = mulberry32(67);
    for (let k = 0; k < 9; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.0011 + r() * .0012, 7, 5), fm); s.position.set((r() - .5) * .006, (r() - .5) * .0045, .0004 + r() * .0007); s.scale.z = .6; g.add(s); }
    for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(.00025, .00025, .005 + r() * .006, 4), fm); f.position.set((r() - .5) * .005, (r() - .5) * .005, .0006); f.rotation.set(Math.PI / 2 + (r() - .5) * .5, 0, r() * Math.PI); f.rotation.order = 'ZXY'; g.add(f); }
    g.position.set(.06, .05, .0009); al.disc.add(g); al.dust = g;
  }
  if (on && al.dust.parent !== al.disc) { al.disc.add(al.dust); al.dust.position.set(.06, .05, .0009); al.dust.quaternion.identity(); }
  al.dust.visible = !!on; al.dusty = !!on;
}
// THE CLOSER LOOK, staged in the record corner. The corner is tight: the console against the wall, the sofa's end a step
// away, the low window wall in front, and the gap beside the console only one puppet wide. So Gus comes round the far end
// of the sofa and stands along the window wall, facing Wendell across the corner; Wendell turns from the deck to talk to
// him and to show him the record, held out between them. One camera, high over the corridor by the sofa's back, sees
// them both from above and to the side, high enough to see past the sofa's end, the record in the middle: it suits a tall
// phone screen as well as a wide one.
const GUS_DUST_SPOT = [1.62, .5], DUST_SHOW = [1.14, .62, .82], WEN_SHOW_FACE = [2.0, .62], WEN_NORTH = [.88, 1.8];
const CORNER_SHOTS = { Gus: [[1.0, 2.0, 2.0], [1.3, .58, .88]], Wendell: [[1.0, 2.0, 2.0], [1.3, .58, .88]] };
function cornerCam(who = 'Wendell') {
  SHOW.sceneCam = p => { const s = CORNER_SHOTS[p.name]; return s && [V(...s[0]), V(...s[1])]; };
  if (store.get('cam', 'director') === 'director') { SHOW.camLock = false; const s = CORNER_SHOTS[who]; DIRECTOR.set(V(...s[0]), V(...s[1]), true); }
}
function recGather() {
  REC.gusWalk = (async () => {
    await putAwayHeld(GUS); if (GUS.posture !== 'stand') GUS.stand();
    // round the far end of the sofa and along under the window (the gap by the console is Wendell's)
    if (Math.hypot(GUS.pos().x - GUS_DUST_SPOT[0], GUS.pos().y - GUS_DUST_SPOT[1]) > .3) { await goTo(GUS, 'sofa1'); await GUS.walkPath([[2.14, 1.0], [1.98, .52], GUS_DUST_SPOT]); }
    await stepTo(GUS, GUS_DUST_SPOT, RC.gusAt.deck);
    // Wendell turns from the record player to talk to him, and the camera finds them both
    if (!REC.busy && Math.hypot(WEN.pos().x - RC.gusAt.deck[0], WEN.pos().y - RC.gusAt.deck[1]) < .5) WEN.faceToward(...GUS_DUST_SPOT);
    cornerCam('Gus');
  })().catch(() => {});
}
function dustLook(p, fn) { REC.lookAt.set(p, fn); REC.atWork.add(p); REC.faceWork.set(p, p === GUS ? [DUST_SHOW[0], DUST_SHOW[1]] : [.3, p.pos().y]); }
function dustLookOff() { for (const p of [WEN, GUS]) { REC.lookAt.delete(p); REC.atWork.delete(p); REC.faceWork.delete(p); } }
// the record, flat on the platter, turned so its near edges face whoever stands at the deck (+x)
const Q_DISC_GRIP = () => qAxes([-.71, .71, 0], [-.71, -.71, 0]);
// held up to look at: the same grip turned right round with Wendell (he turns from the deck to face Gus), then tipped so its
// face leans up toward the camera and a little toward Gus. Turning the grip with him keeps each hand on its own side.
const qTurned = a => Q_DISC_GRIP().premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a));
function qDiscShow() {
  return qTurned(Math.PI).premultiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -.55)).premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), .2));
}
// he turns the long way round, by the open side (not through himself), the record coming round in front of him
async function turnWithDisc(p, D, toShow) {
  p.faceToward(...WEN_NORTH); REC.faceWork.set(p, WEN_NORTH);
  await tweenTo(D, P_([.88, .96, .86], qTurned(-Math.PI / 2)), 900, toShow ? P_([.5, .88, .86], qTurned(-Math.PI / 4)) : P_([1.04, .76, .84], qTurned(-Math.PI * .75)));
  const face = toShow ? WEN_SHOW_FACE : [.3, p.pos().y]; p.faceToward(...face); REC.faceWork.set(p, face);
}
async function recDustLift(p) {
  const al = REC.onPlatter; if (!al || REC.needle) return; const D = al.disc, [cx, cy] = RC.platter, E = DISC_R - .004;
  if (REC.gusWalk) await Promise.race([REC.gusWalk, sleep(9000)]);
  REC.busy = true; REC.spinT = 0;
  await stepTo(p, RC.gusAt.deck); dustLook(p, () => root.worldToLocal(D.getWorldPosition(V())));
  dustLook(GUS, () => root.worldToLocal(D.localToWorld(V(.06, .05, 0))));
  const t0 = performance.now(); while (REC.spin > .12 && performance.now() - t0 < 6000) await sleep(120);
  COLL.props.attach(D); D.quaternion.copy(Q_DISC_GRIP()); D.position.set(cx, cy, REC.platterTop + .0011);
  // each hand takes the near edge on its own side (whichever of the two grip points is nearer its own shoulder), so the arms never cross
  D.updateMatrixWorld(true);
  const pts = [[-E, 0, 0], [0, -E, 0]], shp = s => p.arm[s].sh.getWorldPosition(V()), ep = l => D.localToWorld(V(...l));
  const crossed = shp(-1).distanceTo(ep(pts[1])) + shp(1).distanceTo(ep(pts[0])) < shp(-1).distanceTo(ep(pts[0])) + shp(1).distanceTo(ep(pts[1]));
  const [lm, lp] = crossed ? [pts[1], pts[0]] : pts, inward = l => l.map(v => v ? -Math.sign(v) : 0);
  holdOn(p, -1, D, lm, { want: inward(lm), grip: .6, lean: .4 }); holdOn(p, 1, D, lp, { want: inward(lp), grip: .6, lean: .4 }); await handsReady(D);
  await tweenTo(D, P_([cx, cy, REC.platterTop + .075], Q_DISC_GRIP()), 900); al.state = 'hand'; REC.inHand = al; REC.dustHeld = al;
  // he turns round to Gus with it, bringing it up in front of him
  for (const h of REC.hands) if (h.p === p) { h.lean = .1; if (p[h.key]) p[h.key].lean = .1; }    // stands up straighter, arms out
  await turnWithDisc(p, D, true);
  await tweenTo(D, P_(DUST_SHOW, qDiscShow()), 900, P_([1.04, .76, .84], qTurned(-Math.PI * .75)));
  cornerCam('Wendell'); await sleep(300);
}
// Gus points at the dust; a close-up of the record shows it, right there in the grooves
async function recDustPoint() {
  const al = REC.dustHeld; if (!al) return; const D = al.disc;
  D.updateMatrixWorld(true);
  GUS.reach2 = { side: -1, on: true, grip: 0, point: true, target: D.localToWorld(V(.06, .05, .055)), lean: .08 };
  if (store.get('cam', 'director') === 'director') {
    // close in above the record, from over Wendell's arm, looking down into the grooves at the dust, Gus's finger coming in
    const look = root.worldToLocal(D.localToWorld(V(.05, .04, 0))), dir = V(-.25, .6, .76).normalize();
    SHOW.camLock = true; DIRECTOR.set(look.clone().addScaledVector(dir, .4), look, true);
  }
  await sleep(500);
}
// back down on the platter; the brush from beside the turntable; round and round as the platter turns slowly under it
async function recDustBrush(p) {
  const al = REC.dustHeld; if (!al) return; const D = al.disc, B = REC.brush, [cx, cy] = RC.platter;
  if (GUS.reach2) { GUS.reach2.on = false; GUS.reach2.point = false; }
  REC.lookAt.set(GUS, () => root.worldToLocal(D.getWorldPosition(V())));
  // back round to the deck, the same way he came
  // above the far end of the console, looking down at the platter: the brush going round the record, Wendell's hand coming in
  if (store.get('cam', 'director') === 'director') { SHOW.camLock = true; DIRECTOR.set(V(.24, 1.26, 1.5), V(.36, .74, .69), true); }
  await tweenTo(D, P_([1.04, .76, .84], qTurned(-Math.PI * .75)), 700); await turnWithDisc(p, D, false);
  await tweenTo(D, P_([cx, cy, REC.platterTop + .06], Q_DISC_GRIP()), 1200, P_([.5, .82, .86], qTurned(-Math.PI / 4)));
  await tweenTo(D, P_([cx, cy, REC.platterTop + .0011], Q_DISC_GRIP()), 1100, null, true); SFX.thunk();
  letGoAll(p); REF.platter.attach(D); REC.onPlatter = al; al.state = 'platter'; REC.inHand = null; REC.dustHeld = null; await sleep(350);
  if (!B) { recDust(al, false); return; }
  REC.lookAt.set(p, () => root.worldToLocal(B.getWorldPosition(V()))); REC.lookAt.set(GUS, () => V(cx + .09, cy, REC.platterTop));
  holdOn(p, 1, B, [0, 0, .03], { want: [0, 0, -1], grip: .8, lean: .45 }); await handsReady(B);
  const qB = qAxes([1, 0, 0], [0, 1, 0]), on = [cx + .095, cy, REC.platterTop + .0019];
  await tweenTo(B, P_([on[0] + .02, on[1] - .05, on[2] + .09], qB), 1100, P_([BRUSH_HOME[0] + .03, BRUSH_HOME[1] + .06, RC.top + .12], qB));
  await tweenTo(B, P_(on, qB), 700, null, true);
  REC.spinT = 1.7;                 // the platter turns, slowly; the record goes round under the soft bristles
  REC.brushJob = (async () => {
    const t0 = performance.now(), dw = V(); let picked = !al.dusty;
    while (performance.now() - t0 < 9000) {
      const k = (performance.now() - t0) / 1000;
      B.position.set(on[0] + Math.sin(k * 2.4) * .008, on[1] + Math.sin(k * 1.3) * .004, on[2]);
      if (!picked && k > 2.5 && al.dust) {
        al.dust.getWorldPosition(dw); const a = root.worldToLocal(dw), ang = Math.atan2(a.y - cy, a.x - cx);
        if (Math.abs(ang) < .22) { B.attach(al.dust); al.dusty = false; picked = true; }
      }
      if (picked && k > 6.5) break;
      await sleep(30);
    }
    if (!picked) recDust(al, false);
    REC.spinT = 0; await sleep(400);
    await tweenTo(B, P_([on[0] + .02, on[1] - .06, on[2] + .1], qB), 900);
    await tweenTo(B, P_([BRUSH_HOME[0], BRUSH_HOME[1], RC.top + .0005], qB), 1300, P_([BRUSH_HOME[0] + .03, BRUSH_HOME[1] + .06, RC.top + .12], qB), true);
    letGo(p, 1); if (al.dust) al.dust.visible = false;     // the fluff is in the bristles now
    const t1 = performance.now(); while (REC.spin > .12 && performance.now() - t1 < 5000) await sleep(120);
  })().catch(e => diag('Brush: ' + e.message)).finally(() => { REC.busy = false; letGoAll(p); dustLookOff(); SHOW.camLock = false; REC.brushJob = null; });
}
async function recDustDone() { if (REC.brushJob) await REC.brushJob; WEN.faceToward(GUS.pos().x, GUS.pos().y); cornerCam('Gus'); }
// while the record is inside its inner sleeve, it rides along with the sleeve
function recPost() { if (REC.discIn) applyPose(REC.discIn.d, poseOf(REC.discIn.o)); }
// which album a line of dialogue is talking about: by composer, band or title (the latest line wins)
const ALBUM_WORDS = { c0: ['ode to joy'], c1: ['elise'], c2: ['night music', 'nachtmusik', 'mozart'], c4: ['twelve variations', 'variations', 'mozart'], c3: ['petzold', 'minuet'],
  j0: ['teaspoon', 'typewriter'], j1: ['quiet corner', 'cardigan'], j2: ['nocturne', 'moonlit'], j7: ['christmas', 'teaspoon christmas'], j8: ['evergreen', 'earl grey'], j4: ['bossa', 'canal skates'], j5: ['library cats', 'quiet, please'], j6: ['maple leaf five', 'sugar shack'], r0: ['gravel', 'rumble road'], r1: ['dynamo', 'sparkplug', 'super-spark', 'super spark', 'spark it up'], r2: ['lightning biscuit', 'crumbs of thunder', 'biscuit'], c5: ['holst', 'the planets record'], beet: ['beethoven'] };
function albumNamed(lines, kind) {
  for (const raw of [...(lines || [])].reverse()) {
    const t = String(raw || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); if (!t) continue;
    let hits = REC.albums.filter(a => (ALBUM_WORDS[a.key] || []).some(w => t.includes(w)));
    if (t.includes('beethoven')) hits = hits.concat(REC.albums.filter(a => a.artist === 'Beethoven'));
    if (kind && hits.some(a => a.kind === kind)) hits = hits.filter(a => a.kind === kind);
    if (hits.length) { const exact = hits.filter(a => (ALBUM_WORDS[a.key] || [])[0] && t.includes(ALBUM_WORDS[a.key][0])); return pickR(exact.length ? exact : hits); }
  }
  return null;
}
function albumFor(kind, i) { return REC.albums.find(a => a.kind === kind && a.i === i) || null; }
// start the music of the album now on the platter
function startAlbumMusic(al, opts = {}) {
  if (!al) return null;
  if (al.holst) return playHolst('mars');
  if (al.src) { stopMusic(); SHOW.lastJazz = Date.now(); REAL.play({ src: al.src, title: al.title, onFail: () => playJazz(0) }, opts.skip ? opts.skip[0] - 4.5 : 0); if (opts.skip) REAL.skip(opts.skip[0], opts.skip[1]); MUSIC.playing = { kind: 'jazz', piece: al, real: true, at: () => [REAL.el ? REAL.el.currentTime : 0] }; return al; }
  if (typeof XM_SETS !== 'undefined' && XM_SETS[al.key]) return playXmasAlbum(al);      // the Teaspoon Trio's Christmas records (xmas.js)
  if (al.kind === 'classical') return playClassical(al.i); if (al.kind === 'jazz') { SHOW.lastJazz = Date.now(); return playJazz(al.i); }
  return playRock(al.i);
}

// little sounds of handling records
Object.assign(SFX, {
  // a sleeve or jacket sliding (mtjohnson's CC0 sliding envelope), a little higher or lower each time
  paper() { if (!AC) return; recBuf('rec-slide').then(b => { if (!b) { noise(.35, .05, 0, 3200, 'bandpass'); return; }
    const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.playbackRate.value = .88 + Math.random() * .26; g.gain.value = .8; s.connect(g); g.connect(sfxGain); s.start(); }); },
  thunk() { tone(140, .08, 'sine', .08); noise(.05, .03, 0, 900, 'lowpass'); },
  // the needle dropping into the groove (one of two CC0 recordings: Breviceps' or musicvision31's, picked at random), with the old made-up crackle as a fallback
  needle() { RECSND.v = Math.random() < .5 ? '' : '-2'; recClip('rec-needle' + RECSND.v, 1).then(ok => { if (!ok) { tone(90, .05, 'sine', .07); for (let k = 0; k < 14; k++) noise(.02, .04 + Math.random() * .05, .05 + k * .09 + Math.random() * .05, 5000, 'highpass', musicGain || sfxGain); } }); }
});
const RECSND = { bufs: {}, crackle: null, want: false, v: '' };      // v: which of the two recordings (each drop has its own matching crackle)
function recBuf(name) { if (!RECSND.bufs[name]) RECSND.bufs[name] = fetch(`sounds/${name}.m4a`).then(r => r.arrayBuffer()).then(a => AC.decodeAudioData(a)).catch(() => null); return RECSND.bufs[name]; }
async function recClip(name, vol) {
  if (!AC) return false; const b = await recBuf(name); if (!b) return false;
  const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g); g.connect(musicGain || sfxGain); s.start(); return true;
}
// handling sounds from naticalachica's CC0 "Handling vinyl records": flipping through the shelf, a jacket turned, a disc turned in the hands;
// the sleeve sliding in and out of the cover is mtjohnson's CC0 "sliding envelope" (rec-sleeve-cover), the record sliding in and out
// of its sleeve is korczu's CC0 "slide paper on paper" (rec-disc-sleeve). `dur` plays only part of a longer clip (from a random spot)
function recHandle(name, vol = .9, dur = 0) {
  if (!AC) return; recBuf(name).then(b => { if (!b) return; const s = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime;
    s.buffer = b; s.playbackRate.value = .94 + Math.random() * .12; s.connect(g); g.connect(sfxGain); g.gain.setValueAtTime(vol, t);
    if (dur && dur < b.duration) { const off = Math.random() * (b.duration - dur); g.gain.setValueAtTime(vol, t + dur - .2); g.gain.linearRampToValueAtTime(0, t + dur); s.start(t, off, dur); } else s.start(t); });
}
// ---- made-up handling sounds (stand-ins until real recordings are found): all filtered noise, shaped to the motion ----
const GENSND = { buf: null, boost: 8 };   // boost: the band filters take out most of the noise's energy
function genNoise() {   // one second of pink-ish noise, shared by every generated sound
  if (GENSND.buf) return GENSND.buf; const n = AC.sampleRate, b = AC.createBuffer(1, n, n), d = b.getChannelData(0); let l = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l = .97 * l + .03 * w; d[i] = w * .5 + l * 3; } return GENSND.buf = b;
}
// one burst of rubbing card: `env` is a list of [time, level] points; the band slides from f0 to f1 over the burst
function genRub(when, dur, vol, f0, f1, q = .9, env = null, rate = 1) {
  const t = AC.currentTime + when, s = AC.createBufferSource(), bp = AC.createBiquadFilter(), hp = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = genNoise(); s.loop = true; s.playbackRate.value = rate; bp.type = 'bandpass'; bp.Q.value = q; hp.type = 'highpass'; hp.frequency.value = 250;
  bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); for (const [a, v] of env || [[.08, 1], [.75, .8], [1, 0]]) g.gain.linearRampToValueAtTime(vol * v * GENSND.boost, t + dur * a);
  s.connect(bp); bp.connect(hp); hp.connect(g); g.connect(sfxGain); s.start(t, Math.random() * .8); s.stop(t + dur + .05);
}
function genTap(when, vol, f = 2600, len = .018) { genRub(when, len, vol, f, f * .8, 1.6, [[.1, 1], [1, 0]]); }
// flipping through the shelf: a run of card edges flicking past, quick then slowing as the right one is found
function genBrowse(dur = 2.6) {
  if (!AC) return; let t = .05; const n = Math.round(dur * 3.4);
  for (let k = 0; k < n && t < dur - .15; k++) { const v = .09 * (1 - k / n * .45) * (.75 + Math.random() * .5);
    genRub(t, .07 + Math.random() * .04, v, 3200 + Math.random() * 900, 1500, 1.1, [[.15, 1], [1, 0]]); genTap(t + .06, v * .55, 900 + Math.random() * 300, .025);
    t += .14 + k / n * .2 + Math.random() * .08; }
  genRub(0, dur, .022, 1400, 1100, .7, [[.2, 1], [.8, 1], [1, 0]]);   // the soft rustle underneath
}
// the jacket turned over in the hands: a broad card swish rising then falling, and a light touch as it settles
function genCover() { if (!AC) return; genRub(0, .55, .09, 700, 1800, .7, [[.35, 1], [.7, .6], [1, 0]]); genRub(.3, .4, .05, 1900, 900, .8); genTap(.75, .05, 1100, .03); }
// the record turned in the hands: very quiet, just fingertips at the edge and the faintest air off the disc
function genDisc(dur = 1.6) { if (!AC) return; genTap(.05, .07, 3400, .014); genRub(.2, Math.min(.9, dur * .5), .035, 2400, 1600, .9, [[.4, 1], [1, 0]]); genTap(dur * .6, .06, 3000, .014); }
// an album sliding off (or back onto) the shelf between its neighbours: a long, slightly uneven card-on-card drag
// an album sliding off the shelf, or back in: "Cardboard_Slide_02" by BenDrain on Freesound (freesound.org/s/487853, CC0), in
// sounds/album-slide.m4a, sped or slowed to last as long as the slide. Going in it's played backwards (the rub building up as the
// album goes home) with a soft knock as it bottoms out. If it can't load, the made-up rub below plays instead.
function genShelfSlide(dur = 1.1, into = false) {
  if (!AC) return;
  sndBuf('album-slide').then(b => {
    if (!b) return genShelfSlideSynth(dur, into);
    let buf = b;
    if (into) { buf = REC_SLIDE_REV || (REC_SLIDE_REV = (() => { const r = AC.createBuffer(b.numberOfChannels, b.length, b.sampleRate); for (let c = 0; c < b.numberOfChannels; c++) r.getChannelData(c).set(b.getChannelData(c).slice().reverse()); return r; })()); }
    const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = buf; s.playbackRate.value = Math.min(1.4, Math.max(.75, b.duration / Math.max(.3, dur)));
    g.gain.value = .28; s.connect(g); g.connect(sfxGain); s.start();      // (quiet: a soft card rub, well under the talking)
    if (into) genTap(buf.duration / s.playbackRate.value - .03, .008, 700, .04);
  });
}
let REC_SLIDE_REV = null;
function genShelfSlideSynth(dur = 1.1, into = false) {
  if (!AC) return; const env = []; for (let k = 1; k <= 8; k++) env.push([k / 9, (k < 2 ? .7 : 1) * (.75 + Math.random() * .35)]); env.push([1, 0]);
  genRub(0, dur, .025, into ? 1300 : 1700, into ? 1800 : 1200, .8, env); genTap(into ? dur - .03 : .02, .015, 700, .04);   // the knock as it clears the shelf, or bottoms out going in
}
// the surface crackle: heard once, just after the needle settles into the groove, then fading quickly away under the music
function recCrackle(on) {
  if (on === RECSND.want || !AC) return; RECSND.want = on;
  if (on) recBuf('rec-crackle' + RECSND.v).then(b => {
    if (!b || !RECSND.want || RECSND.crackle) return;
    const s = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime; s.buffer = b;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.11, t + .25); g.gain.setValueAtTime(.11, t + 1.1); g.gain.exponentialRampToValueAtTime(.001, t + 3.6);
    s.connect(g); g.connect(musicGain || sfxGain); s.start(t, .2); s.stop(t + 3.7); RECSND.crackle = { s, g }; s.onended = () => { if (RECSND.crackle && RECSND.crackle.s === s) RECSND.crackle = null; };
  });
  else if (RECSND.crackle) { const { s, g } = RECSND.crackle; RECSND.crackle = null; const t = AC.currentTime;
    try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .2); s.stop(t + .25); } catch {} }
}
// ============================================================================
// SKIT: "Gus Plays His Biscuits of Thunder Record for Wendell"
// Gus asks to play his Lightning Biscuit album; Wendell teaches him to handle records the careful way, step by step.
// The needle drops, the song plays, and the two of them drift off into space on a giant biscuit (fantasy.js).
// ============================================================================
const REC_SHOTS = {
  wide: [[1.65, 1.05, 1.7], [.75, .62, .8]], hands: [[1.2, 1.25, 1.75], [.6, .4, .74]], side: [[1.65, 1.05, 1.5], [.6, .45, .75]], deck: [[.45, 1.6, 1.4], [.4, .7, .72]], shelf: [[1.25, .95, .8], [.48, .52, .4]], hands2: [[1.35, .7, 1.75], [.6, .45, .74]]
};
function recShot(k) { const s = REC_SHOTS[k]; SHOW.camLock = true; DIRECTOR.set(V(...s[0]), V(...s[1]), true); }
async function biscuitRecordSkit() {
  const say = async (who, line, e, g) => { const lock = SHOW.camLock; SHOW.camLock = false; await performLine({ who, say: line, e: e || 'happy', g, scripted: true }); SHOW.camLock = lock; };
  fantLoad();
  await Promise.all([putAwayHeld(WEN), sleep(300).then(() => putAwayHeld(GUS))]);
  SHOW.camLock = false;
  await Promise.all([
    (async () => { await goTo(GUS, 'records'); await GUS.walkPath([RC.gusAt.shelf]); GUS.faceToward(.3, RC.gusAt.shelf[1]); })(),
    (async () => { await sleep(900); await goTo(WEN, 'records'); await WEN.walkPath([RC.wenWatch]); WEN.faceToward(...RC.gusAt.shelf); })()]);
  recShot('wide'); WEN.look = GUS; GUS.look = WEN;
  await say('Gus', 'Wendell! Can I play you my Lightning Biscuit record? Pretty please, with crumbs on top?', 'excited', 'jump');
  await say('Wendell', "Of course you may. But records are delicate, Gus. Let's do it the careful way. I'll tell you each step.", 'happy', 'nod');
  await say('Gus', "The careful way. I'm ready!", 'excited');
  REC.atWork.add(GUS);                 // from here he stays facing his work, even while they talk
  const beat = async stage => {
    GUS.look = null; SHOW.camLock = false;
    if (stage === 'takeOut') { await say('Wendell', "First, slide the album out by its spine. Slowly, and straight out, so the corners don't get bent.", 'thinking'); recShot('shelf'); }
    if (stage === 'sleeveOut') {
      // he turns the cover to show it off
      const J = REC.byKey.r2.jacket; recShot('hands'); await tweenTo(J, P_([.57, .44, .8], qAxes([-.79, .61, 0], [0, 0, 1])), 900);
      await say('Gus', 'Look at this cover! A biscuit, struck by lightning!', 'excited');
      await tweenTo(J, HELD(), 800);
      await say('Wendell', 'Very dramatic. Now hold the cover in one hand, and draw out the white inner sleeve with the other.', 'happy'); recShot('hands');
    }
    if (stage === 'jacketDown') { await say('Gus', 'The record has its own little paper jacket!', 'happy'); await say('Wendell', "That's the inner sleeve. It keeps the dust off. Now set the cover down, nice and flat, somewhere clean.", 'happy'); }
    if (stage === 'discOut') {
      await say('Wendell', "Here's the tricky part. Fingers on the label in the middle, thumb on the edge. Never on the shiny grooves.", 'thinking');
      await say('Gus', 'Why not the grooves?', 'thinking'); await say('Wendell', 'The music lives in the grooves. Fingers leave greasy smudges, and smudges make crackles and pops.', 'prim');
      await say('Gus', 'Label and edges. Label and edges.', 'happy');
    }
    if (stage === 'platter') { await say('Wendell', 'Lovely. Hold it flat, by the edges, and lower it gently, down over the spindle.', 'happy'); recShot('deck'); }
    if (stage === 'start') { await say('Gus', 'Landed! Like a spaceship on a pancake!', 'excited', 'cheer'); await say('Wendell', 'Now press start, so the platter is already turning before the needle goes down.', 'thinking'); }
    if (stage === 'cue') { await say('Wendell', 'Lift the cue lever, then guide the arm over the very edge of the record.', 'thinking'); await say('Gus', 'Up... and over...', 'thinking'); }
    if (stage === 'lower') { await say('Wendell', "And let the lever lower it for you. Never drop the needle with your fingers.", 'prim'); await say('Gus', 'Lowering... lowering... gently...', 'happy'); }
    recShot({ takeOut: 'shelf', sleeveOut: 'hands', jacketDown: 'hands', discOut: 'hands' }[stage] || 'deck');
  };
  await playRecordCareful(GUS, 'r2', { beat });
  await sleep(700); startAlbumMusic(REC.byKey.r2); GUS.emotion = WEN.emotion = 'happy';
  GUS.look = WEN; WEN.look = GUS; await sleep(1500);
  // the needle is down and the song begins: off they go
  await biscuitDream({ duration: SHOW.testDreamDur || (REAL.el && REAL.el.duration && isFinite(REAL.el.duration) ? REAL.el.duration : (MUSIC.playing && MUSIC.playing.real ? 352 : 60)), endShot: [V(...REC_SHOTS.deck[0]), V(...REC_SHOTS.deck[1])] });
  REC.atWork.delete(GUS); recShot('deck'); GUS.faceToward(...RC.wenWatch); WEN.faceToward(...RC.gusAt.deck); GUS.look = WEN; WEN.look = GUS;
  await say('Gus', 'What did you think of that?', 'excited');
  await say('Wendell', 'That was... something!', 'surprised');
  await say('Gus', 'Something good?', 'happy'); await say('Wendell', 'Something loud. And... rather wonderful.', 'happy', 'nod');
  await say('Wendell', 'Now, putting a record away is just as important as playing it. Lift the arm with the cue lever, and bring it home to its rest.', 'thinking');
  REC.atWork.add(GUS); GUS.faceToward(.3, GUS.pos().y); recShot('deck'); await stopRecordCareful(GUS);
  await say('Gus', 'Arm home. Platter off.', 'happy');
  await say('Wendell', "Wait for it to stop turning. Then label and edges, into the inner sleeve, and into the cover with the sleeve's opening facing up, so the record can't slip out.", 'thinking');
  recShot('hands'); await putRecordAway(GUS); REC.atWork.delete(GUS);
  SHOW.camLock = false; await say('Gus', 'And back on the shelf, standing up straight!', 'excited');
  await say('Wendell', 'Standing straight, so it never warps. You handled that like a true record collector, Gus.', 'happy', 'nod');
  await say('Gus', 'Thanks for teaching me, Wendell. My biscuit is safe and sound.', 'happy', 'hug');
  SHOW.camLock = false; GUS.look = WEN.look = null;
}
// ============================================================================
// PREVIEW: ?preview=biscuit plays the whole record skit over and over; ?preview=dream jumps straight to the
// needle drop and the trip into space, over and over. Nothing else of the show runs in between.
// ============================================================================
const PREVIEW = new URLSearchParams(location.search).get('preview');
function previewWake() {
  for (const p of [WEN, GUS]) { p.trans = null; p.fit = null; if (p.posture !== 'stand') { p.stand(); p.root.quaternion.identity(); p.posture = 'stand'; } capsOn && capsOn(p, false); p.asleep = false; }
  WEN.setPlace(2.05, 1.6, Math.PI / 2); GUS.setPlace(2.05, 2.4, Math.PI / 2);
  if (REF.quilts) { quilt('Gus', 1, 0); quilt('Wendell', 1, 0); } if (REF.sky) REF.sky.target = 0; WEN.putOnGlasses && WEN.putOnGlasses();
  SHOW.mode = 'day'; SHOW.camLock = false; applyLight();
}
function recResetInstant() {
  REC.tweens = []; REC.hands = []; REC.atWork.clear(); REC.faceWork.clear(); letGoAll(WEN); letGoAll(GUS); REC.discIn = null; REC.needle = false; REC.busy = false; REC.manual = false; REC.spinT = 0;
  if (REC.arm) { REC.arm.yaw = 0; REC.arm.lift = 0; REC.arm.cue = 0; }
  for (const al of REC.albums) { if (al.disc.parent !== COLL.props) COLL.props.attach(al.disc); al.inner.visible = al.disc.visible = false; applyPose(al.jacket, shelfPose(al)); al.state = 'shelf'; al.holds = al; al.inner.userData.holds = null; }
  REC.onPlatter = null; REC.inHand = null; REC.pile = []; REC.lookAt.clear(); REC.dustHeld = null; REC.gusWalk = null;
  for (const al of REC.albums) if (al.dust) recDust(al, false);
  if (REC.brush) { REC.brush.position.set(BRUSH_HOME[0], BRUSH_HOME[1], RC.top + .0005); REC.brush.quaternion.copy(qAxes([1, 0, 0], [0, 1, 0])); }
}
async function previewDreamOnly() {
  const al = REC.byKey.r2; recResetInstant();
  // the record already out and on the platter, the sleeves set down, the needle on the lead-in
  applyPose(al.jacket, P_([RC.free[0], RC.free[1], RC.top + JACKET[2] / 2 + .001], Q_FLAT));
  al.inner.visible = true; applyPose(al.inner, P_([RC.free[0] + .012, RC.free[1] + .015, RC.top + JACKET[2] + .004], Q_FLAT)); REC.pile = [al.jacket, al.inner]; al.holds = null;
  al.disc.visible = true; applyPose(al.disc, P_([RC.platter[0], RC.platter[1], REC.platterTop + .0011], qAxes([0, 1, 0], [-1, 0, 0]))); REF.platter.attach(al.disc); REC.onPlatter = al;
  GUS.setPlace(...RC.gusAt.deck, -Math.PI / 2); WEN.setPlace(...RC.wenWatch, Math.PI * .6); WEN.faceToward(...RC.gusAt.deck); GUS.faceToward(...RC.wenWatch);
  recShot('deck'); REC.arm.yaw = yawForRadius(.14); REC.needle = true; SFX.needle(); await sleep(900);
  startAlbumMusic(al); await sleep(1500);
  await biscuitDream({ duration: REAL.el && REAL.el.duration && isFinite(REAL.el.duration) ? REAL.el.duration : (MUSIC.playing && MUSIC.playing.real ? 352 : 60), endShot: [V(...REC_SHOTS.deck[0]), V(...REC_SHOTS.deck[1])] });
  await performLine({ who: 'Gus', say: 'What did you think of that?', e: 'excited', scripted: true });
  await performLine({ who: 'Wendell', say: 'That was... something!', e: 'surprised', scripted: true });
  stopMusic(); await sleep(1500); recResetInstant();
}
// ?preview=title: just the opening, Gus noticing the title letters, over and over.
// ?preview=dynamo: the whole "Clockwork Dynamo" episode opener and story (title gag, then the skit), over and over.
async function previewDynamo(withSkit) {
  await couchSit(); titleShot(); showTitle('The Clockwork Dynamo'); SHOW.titleHold = true;
  await sleep(2500); await titleGag(); SHOW.titleHold = false; SHOW.camLock = false;
  if (withSkit) { const st = scriptPlan('dynamo', true); if (st) { st.rosterId = 's:dynamo'; st.noSong = true; couchStand(); SHOW.noWarmup = true; try { await runStoryline(st); } finally { SHOW.noWarmup = false; } } else diag('Preview: the dynamo script is missing'); }
  putterCleanup && putterCleanup();
}
async function previewLoop(kind) {
  if (['tree', 'treedown', 'gift', 'decorate', 'morning'].includes(kind)) return treePreview(kind);      // the Christmas tree (tree.js)
  if (kind && kind.startsWith('skit:')) {   // ?preview=skit:sallybowl : any written skit, over and over
    const id = kind.slice(5); previewWake(); diag('Preview: the "' + id + '" skit, over and over'); await sleep(1500);
    for (;;) { try { const st = scriptPlan(id, true); if (!st) { diag('No skit called ' + id); return; } st.rosterId = 's:' + id; st.noSong = true; couchStand(); SHOW.noWarmup = true; await runStoryline(st); } catch (e) { diag('Preview recovered from: ' + (e && e.message)); } SHOW.noWarmup = false; putterCleanup && putterCleanup(); await sleep(3000); }
  }
  if (kind === 'song') {   // ?preview=song: an end-of-story song, over and over (the pocket autotune microphone)
    previewWake(); diag('Preview: a story song, over and over'); await sleep(1500);
    for (;;) { try { await emptyHandsToCouch(); await sleep(1500); await singSong([{ who: 'Gus', say: 'We planted seeds out in the sun,' }, { who: 'Wendell', say: 'and watered them till day was done.' }, { who: 'Both', say: 'Now little sprouts are peeking through,' }, { who: 'Both', say: 'and we will grow up tall, like you!' }]); } catch (e) { diag('Preview recovered from: ' + (e && e.message)); } micPocket(); await sleep(3000); }
  }
  if (kind === 'uke') {   // ?preview=uke (&ukesong=N): Ukulele Time, over and over
    previewWake(); diag('Preview: Ukulele Time, over and over'); await sleep(1500);
    const n = new URLSearchParams(location.search).get('ukesong'); if (n !== null) store.set('ukeSongN', +n);
    for (;;) { try { await ukuleleTime(); } catch (e) { diag('Preview recovered from: ' + (e && e.message)); } if (MIC.out || MIC.pocket) micHome(); await sleep(3000); }
  }
  if (kind === 'teeth') {   // ?preview=teeth: the bedtime tooth-brushing, over and over
    previewWake(); diag('Preview: brushing teeth, over and over'); await sleep(1500);
    for (;;) { try { await settleActs(); for (const p of [WEN, GUS]) { for (const sd of [-1, 1]) { const h = p.holding[sd]; if (h) p.putBack(h); } if (p.posture !== 'stand') p.stand(); }
        await performLine({ who: 'Wendell', say: "Look at the time. Teeth, then bed.", g: 'point', e: 'prim' });
        await performLine({ who: 'Gus', say: 'Teeth time! Top, bottom, round and round.', g: 'nod', e: 'happy' });
        await Promise.all([doAction(WEN, 'brush_teeth'), sleep(900).then(() => doAction(GUS, 'brush_teeth'))]);
        await performLine({ who: 'Gus', say: 'Minty!', e: 'excited' });
        await Promise.all([goTo(GUS, 'sofa2'), sleep(600).then(() => goTo(WEN, 'sofa1'))]); } catch (e) { diag('Preview recovered from: ' + (e && e.message)); } await sleep(3000); }
  }
  if (kind === 'reading') {   // ?preview=reading (&book=aesop|rhymes|fairy &story=lion): Reading Time, over and over
    previewWake(); diag('Preview: Reading Time, over and over'); await sleep(1500);
    const q = new URLSearchParams(location.search), bq = q.get('book'), sq = q.get('story');
    for (;;) { try { if (bq) SBR.force = { book: bq, story: sq };
        await readingTime(); } catch (e) { diag('Preview recovered from: ' + (e && e.message)); } putterCleanup(); await sleep(3000); }
  }
  if (kind === 'idle') { previewWake(); for (;;) await sleep(60000); }      // ?preview=idle: the flat, awake, nothing scheduled (for trying things out)
  if (kind === 'handshake') {   // ?preview=handshake: the end of a chess game (both stand up from their seats, then shake hands), over and over
    previewWake(); await sleep(1500);
    for (;;) { try { for (const p of [WEN, GUS]) { letGoAll(p); for (const s of [1, -1]) if (p.holding[s]) p.putBack(p.holding[s]); const c = CHESS_SPOT[p.name]; p.stand(); p.setPlace(c.stand[0], c.stand[1], c.seat[2]);
        p.sit(c.seat[0], c.seat[1], c.seat[2], c.seat[3], c.off); } await sleep(2500); WEN.stand(); GUS.stand(); await chessHandshake(); } catch (e) { diag('Preview: ' + e.message); } await sleep(3000); }
  }
  if (kind === 'chess') {   // ?preview=chess: a game of chess, over and over
    previewWake(); diag('Preview: chess, over and over'); await sleep(1500);
    for (;;) { try { await playChess(); } catch (e) { diag('Preview recovered from: ' + (e && e.message)); } await sleep(3000); }
  }
  if (kind === 'title' || kind === 'dynamo') {
    previewWake(); diag(kind === 'title' ? 'Preview: the title gag, over and over' : 'Preview: The Clockwork Dynamo, over and over'); await sleep(1500);
    for (;;) { try { await previewDynamo(kind === 'dynamo'); } catch (e) { diag('Preview recovered from: ' + (e && e.message)); } hideTitle(true); SHOW.camLock = false; await sleep(3000); }
  }
  previewWake(); diag(`Preview: ${kind === 'dream' ? 'the trip into space' : 'the whole record skit'}, over and over`);
  await sleep(1500);
  for (;;) {
    try { if (kind === 'dream') await previewDreamOnly(); else { recResetInstant(); await biscuitRecordSkit(); } }
    catch (e) { diag('Preview recovered from: ' + (e && e.message)); recResetInstant(); }
    await sleep(3000);
    if (kind !== 'dream') { try { await Promise.all([goTo(GUS, 'sofa2'), sleep(600).then(() => goTo(WEN, 'sofa1'))]); } catch {} await sleep(1500); }
  }
}
// ============================================================================
// SKIT: "The Wrong Sleeve". Wendell goes to play Mozart; out of the Mozart sleeve comes... Lightning Biscuit.
// He sets Gus's record down for a moment, finds Gus's album (Gus holds its cover steady), takes his Mozart out of
// it, puts Mozart on the turntable, puts Lightning Biscuit back in its own sleeve and cover and back on Gus's
// shelf, and only then starts Mozart.
// ============================================================================
const GUS_HOLD = [.70, 1.12];
const Q_FOR_W = () => qAxes([0, -1, 0], [0, 0, 1]);          // a cover held up with its opening toward Wendell (at the shelf spot)
async function wrongSleeveSkit() {
  const say = async (who, line, e, g) => { const lock = SHOW.camLock; SHOW.camLock = false; await performLine({ who, say: line, e: e || 'happy', g, scripted: true }); SHOW.camLock = lock; };
  const MZ = REC.byKey.c2, LB = REC.byKey.r2, q = .85;
  if (REC.onPlatter) await putRecordAway(WEN, { quick: .6 });
  // the mix-up: each record asleep in the other one's sleeve
  MZ.holds = LB; LB.holds = MZ;
  await Promise.all([putAwayHeld(WEN), sleep(300).then(() => putAwayHeld(GUS))]);
  await say('Wendell', 'Time for some Mozart. Very calming.', 'happy', 'conduct');
  await Promise.all([
    (async () => { await goTo(WEN, 'records'); await WEN.walkPath([RC.gusAt.shelf]); WEN.faceToward(.3, RC.gusAt.shelf[1]); })(),
    (async () => { await sleep(900); await goTo(GUS, 'records'); await GUS.walkPath([RC.wenWatch]); GUS.faceToward(...RC.gusAt.shelf); })()]);
  REC.busy = true; REC.atWork.add(WEN);
  try {
    recShot('shelf'); await recTakeOut(WEN, MZ, q);
    recShot('hands'); await recSleeveOut(WEN, MZ, q); await recJacketDown(WEN, MZ, q);
    const got = await recDiscOut(WEN, MZ, q);                       // it is Lightning Biscuit
    await tweenTo(got.disc, P_([.6, .44, .86], Q_HELD), 800);
    SHOW.camLock = false;
    await say('Wendell', 'That is not Mozart.', 'surprised');
    await say('Gus', 'Ooh! Lightning Biscuit! My favourite!', 'excited', 'air_guitar');
    await say('Wendell', 'Gus, why is your band in my Mozart sleeve?', 'cross');
    await say('Gus', 'Um. They were having a sleepover?', 'silly', 'shrug');
    await say('Wendell', "Records should sleep in their own beds. I'll set this down for a moment.", 'prim');
    recShot('hands'); await recDiscDown(WEN, got, q);
    await say('Gus', "Then where's Mozart?", 'thinking');
    await say('Wendell', 'I have a hunch. Gus, come and hold your album for me, please.', 'thinking');
    // Gus comes to hold his own cover steady while Wendell draws the sleeve out of it
    const gusComes = (async () => { REC.atWork.add(GUS); await GUS.walkPath([GUS_HOLD]); GUS.faceToward(GUS_HOLD[0], .5); })();
    recShot('shelf'); await recTakeOut(WEN, LB, q); await gusComes;
    recShot('hands2');
    const J = LB.jacket, JG = P_([.6, .7, .82], Q_FOR_W());
    holdOn(WEN, -1, J, [JACKET[0] / 2 - .03, .1, 0], { want: [-1, 0, 0] }); await handsReady(J); letGo(WEN, 1);
    await tweenTo(J, JG, 1500, P_([.62, .52, .9], qAxes([.7, .7, 0], [0, 0, 1])));
    holdOn(GUS, -1, J, [-JACKET[0] / 2 + .015, 0, 0], { want: [1, 0, 0] }); await handsReady(J); letGo(WEN, -1);
    await say('Gus', 'Holding! Very carefully.', 'happy');
    await recSleeveOut(WEN, LB, q);
    await tweenTo(J, P_([.62, .98, .82], Q_FOR_W()), 1200);                       // Gus steps the cover back out of the way
    const mozart = await recDiscOut(WEN, LB, q);
    await say('Wendell', 'Aha. There you are, Mozart. Fast asleep in the Biscuit bed.', 'happy');
    await say('Gus', 'A sleepover swap!', 'silly', 'jump');
    recShot('wide'); await recOntoPlatter(WEN, mozart, q);
    await say('Wendell', 'Mozart goes on the turntable. And Lightning Biscuit goes home.', 'happy');
    // Lightning Biscuit back into its own sleeve, then into its own cover, which Gus holds steady
    recShot('hands2'); await stepTo(WEN, RC.gusAt.shelf);
    await sleeveUp(WEN, LB.inner, q); await discIntoSleeve(WEN, LB, LB.inner, q);
    await tweenTo(J, JG, 1200);
    await say('Wendell', "Into its own sleeve, and into its own cover. The sleeve's opening faces up, so it can't slip out.", 'prim');
    const I = LB.inner, start = offsetPose(JG, [.32, 0, 0]);
    await tweenTo(I, start, 1400, P_([.6, .3, .9], qAxes([0, -1, 0], [0, 0, 1])));
    holdOn(WEN, 1, I, [.12, -.06, 0], { want: [-1, 0, 0] }); await handsReady(I); letGo(WEN, -1);
    recHandle('rec-sleeve-cover', .4); await tweenTo(I, poseOf(J), 1700, null, true);
    LB.holds = I.userData.holds; I.userData.holds = null; I.visible = false; if (REC.discIn) REC.discIn.d.visible = false; REC.discIn = null; letGo(WEN, 1);
    // Wendell takes the album back from Gus, and it goes back on Gus's shelf
    holdOn(WEN, -1, J, [JACKET[0] / 2 - .03, .1, 0], { want: [-1, 0, 0] }); await handsReady(J); letGo(GUS, -1);
    const back = (async () => { await GUS.walkPath([RC.wenWatch]); GUS.faceToward(...RC.gusAt.shelf); })();
    await say('Gus', 'Back on my shelf, where it belongs.', 'happy');
    await tweenTo(J, HELD(), 1500, P_([.62, .52, .9], qAxes([.7, .7, 0], [0, 0, 1])));
    recShot('shelf'); await recShelve(WEN, LB, q); await back;
    await say('Gus', 'Your records, your shelf. My records, my shelf.', 'happy');
    await say('Wendell', 'Alphabetical, please.', 'prim', 'nod');
    await say('Gus', "Lightning goes with the... L's?", 'thinking');
    await say('Wendell', 'Exactly. Now... Mozart.', 'happy');
    recShot('wide'); await stepTo(WEN, RC.gusAt.deck);
    await recPress(WEN, q); REC.spinT = 3.5; await recCue(WEN, true, q); await recSwing(WEN, yawForRadius(.14), q); await recCue(WEN, false, q);
    REC.needle = true; REC.spinT = 0; SFX.needle();
  } finally { REC.busy = false; REC.manual = false; REC.atWork.clear(); letGoAll(WEN); letGoAll(GUS); }
  await sleep(700); startAlbumMusic(MZ); SHOW.camLock = false;
  WEN.faceToward(...GUS.pos().toArray().slice(0, 2)); GUS.faceToward(...WEN.pos().toArray().slice(0, 2));
  await say('Gus', "It's kind of nice. Fancy, but nice.", 'happy', 'nod');
  await say('Wendell', 'Thank you, Gus. Even the mix-ups go better with two.', 'happy');
}

// ---- Settings > Record sounds: each handling sound on its own, numbered, so a wrong one can be named ----
const REC_SND_TEST = [
  ['1. Album off the shelf', () => genShelfSlide(1.2)],
  ['2. Album back onto the shelf', () => genShelfSlide(1.2, true)],
  ['3. Cover turned over in the hands', () => genCover()],
  ['4. Sleeve out of / into the cover', () => recHandle('rec-sleeve-cover', .4)],
  ['5. Record out of / into its sleeve', () => recHandle('rec-disc-sleeve', .4)],
  ['6. Needle drop', () => SFX.needle()],
  ['7. Record set on the platter', () => SFX.thunk()],
  ['8. Surface crackle', () => { recCrackle(false); recCrackle(true); setTimeout(() => recCrackle(false), 4000); }],
];
(() => { const box = document.getElementById('recSndTest'); if (!box) return;
  for (const [name, fn] of REC_SND_TEST) { const b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.textContent = name;
    b.onclick = () => { if (typeof initAudio === 'function') initAudio(); if (AC && AC.state === 'suspended') AC.resume(); try { fn(); } catch (e) { console.warn(e); } }; box.appendChild(b); } })();
