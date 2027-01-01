
// ============================================================================
// THE ART CORNER (bedroom, against the living-room wall, between the dresser and the doorway)
// An easel with paper held by two bulldog clips, a little art cart (pencils, markers, paint palette, brushes,
// water jar), a drying line with clothes pegs, Wendell's labelled binder on the dresser, "The Big Book of Art"
// on the living-room bookcase, and the MAGIC FRAME: dark purple and gold, with a red button that brings up
// the next real artwork (public domain only).
// ============================================================================
const ART = {
  easel: [4.9, 2.0], easelRot: .93,                // canvas faces into the room, angled toward the front of the flat
  cart: [4.78, 2.52], frame: [4.565, 1.0, 1.58], line: { y0: 1.72, y1: 2.62, z: 1.98, x: 4.57 },
  binder: [4.86, .97, .85], painter: [5.24, 1.75], helper: [5.7, 2.05], frameSpot: [5.45, .82], hooks: [5.08, 5.38], hookY: 3.8,   // smock hooks: on the bedroom's north wall, behind the hat stand, between it and the bathroom door
  cur: null, queue: [], loading: false, history: [], paper: null, wet: null
};
const AIC_IDS = [27992, 111442, 90048, 28560, 16568, 20684, 64818];
// kid-sized facts about artists, checked against standard art history (used when the "art book" is looked up)
const ARTIST_FACTS = [
  [/monet/i, 'Claude Monet was a French painter. He was a leader of Impressionism, and he painted the same places again and again to catch how the light changed.'],
  [/van gogh/i, 'Vincent van Gogh was a Dutch painter. He used thick, swirly brushstrokes and bright colours, and he made hundreds of paintings in about ten years.'],
  [/seurat/i, 'Georges Seurat was a French painter. He painted with tiny dots of colour that mix together in your eyes. That way of painting is called pointillism.'],
  [/cassatt/i, 'Mary Cassatt was an American painter who lived in France. She showed her work with the Impressionists, and she often painted mothers and children.'],
  [/hokusai/i, 'Katsushika Hokusai was a Japanese artist. Many of his pictures are woodblock prints, made by carving wooden blocks, one for each colour.'],
  [/hiroshige/i, 'Utagawa Hiroshige was a Japanese artist famous for woodblock prints of landscapes, rain and snow, and travellers on the road.'],
  [/degas/i, 'Edgar Degas was a French artist who loved to paint and draw ballet dancers, often from unusual angles.'],
  [/renoir/i, 'Pierre-Auguste Renoir was a French Impressionist painter. He liked happy scenes of people together, full of soft light.'],
  [/c[eé]zanne/i, 'Paul Cézanne was a French painter. He looked for simple shapes in nature, like cylinders, spheres and cones.'],
  [/caillebotte/i, 'Gustave Caillebotte was a French painter who showed everyday life in the streets of Paris.'],
  [/homer/i, 'Winslow Homer was an American painter, famous for paintings of the sea, boats and stormy weather.'],
  [/morisot/i, 'Berthe Morisot was a French painter, one of the first women to show her work with the Impressionists.'],
  [/th[eé]odore rousseau/i, 'Théodore Rousseau was a French painter of forests and countryside. He led a group of painters who worked outdoors near the village of Barbizon.'],
  [/henri rousseau/i, 'Henri Rousseau was a French painter who taught himself to paint. He is famous for imaginary jungles full of leaves.'],
  [/rembrandt/i, 'Rembrandt was a Dutch artist, a master of light and shadow.'],
  [/gauguin/i, 'Paul Gauguin was a French artist known for bold, flat areas of bright colour.'],
  [/thomas cole/i, 'Thomas Cole was an American painter of big, wild landscapes. He started a group of painters called the Hudson River School.'],
  [/thomson/i, 'Tom Thomson was a Canadian painter who loved Algonquin Park in Ontario. His paintings inspired the Group of Seven.'],
  [/macdonald/i, 'J. E. H. MacDonald was a Canadian painter and a member of the Group of Seven, who painted the Canadian landscape.'],
  [/krieghoff/i, 'Cornelius Krieghoff painted everyday life in Quebec in the 1800s, especially snowy winter scenes.'],
  [/pot[eé]mont/i, 'Adolphe Martial Potémont was a French artist who made etchings, pictures printed from a metal plate scratched with fine lines.'],
  [/schreyer/i, 'Adolf Schreyer was a German painter who loved horses. He painted riders in snow, desert and storm.'],
  [/van de velde/i, 'Adriaen van de Velde was a Dutch painter of peaceful countryside, cows and sheep, and sunny beaches.'],
  [/van der spelt/i, 'Adriaen van der Spelt was a Dutch painter of flowers. He is famous for painting a curtain so real that people want to pull it back.'],
  [/alfred stevens/i, 'Alfred Stevens was a Belgian painter who worked in Paris. He painted fashionable people in beautiful clothes.'],
  [/legros/i, 'Alphonse Legros was a French artist who moved to England and taught art. He was a master of etching.'],
  [/anne allen/i, 'Anne Allen was an artist who designed flower prints in the 1700s, often for fabrics and wallpaper.'],
  [/hopper/i, 'Edward Hopper was an American painter. He loved quiet scenes of city life: empty streets, diners and windows, with strong light and deep shadows.'],
  [/munch/i, 'Edvard Munch was a painter from Norway. He painted feelings as much as things, and he made the famous picture The Scream.'],
  [/inness/i, 'George Inness was an American landscape painter. He loved soft, glowing light, especially at sunset and moonrise.'],
  [/bellows/i, 'George Bellows was an American painter of busy New York City life, from sports to snowy streets.'],
  [/piranesi/i, 'Giovanni Battista Piranesi was an Italian artist who made huge, dreamy prints of buildings, including imaginary prisons full of stairs that go nowhere.'],
  [/courbet/i, 'Gustave Courbet was a French painter who wanted to paint real life, just as he saw it, from rocky cliffs to working people.'],
  [/fantin/i, 'Henri Fantin-Latour was a French painter, famous for his flowers and still lifes, and for paintings of his artist friends.'],
  [/toulouse/i, 'Henri de Toulouse-Lautrec was a French artist who drew the lively nights of Paris and the circus. He also made famous posters.'],
  [/daumier/i, 'Honoré Daumier was a French artist who made funny drawings for newspapers, and paintings of everyday people.'],
  [/brueghel|bruegel/i, 'Jan Brueghel the Elder was a Flemish painter, famous for flower paintings so detailed you can almost smell them.'],
  [/corot/i, 'Camille Corot was a French painter of gentle, silvery landscapes. He liked to paint outdoors.'],
  [/cazin/i, 'Jean-Charles Cazin was a French painter of quiet countryside scenes. He also made pottery.'],
  [/oudry/i, 'Jean-Baptiste Oudry was a French painter of animals. He painted the king\'s hunting dogs and made pictures for fables.'],
  [/john f\.? francis/i, 'John F. Francis was an American painter who started with portraits and became famous for tables full of fruit and treats.'],
  [/twachtman/i, 'John Henry Twachtman was an American Impressionist. He especially loved painting snow.'],
  [/zurbar[aá]n/i, 'Juan de Zurbarán was a Spanish painter of still lifes, with bright fruit and flowers glowing out of dark backgrounds.'],
  [/utamaro/i, 'Kitagawa Utamaro was a Japanese woodblock print artist, famous for elegant portraits of people.'],
  [/moillon/i, 'Louise Moillon was a French painter of fruit and vegetables, in the 1600s, when very few women could become artists.'],
  [/hartley/i, 'Marsden Hartley was an American painter from Maine who painted mountains, the sea and bold, chunky shapes.'],
  [/heade/i, 'Martin Johnson Heade was an American painter of flowers, hummingbirds and marshes.'],
  [/redon/i, 'Odilon Redon was a French artist who drew dreamy, magical pictures, and later glowing flowers in bright pastels.'],
  [/roesen/i, 'Severin Roesen was a German painter who moved to America. He painted tables piled high with fruit and flowers.'],
  [/kandinsky/i, 'Vasily Kandinsky was a Russian painter, one of the first to make abstract art. He said colours could feel like music.'],
  [/hollar/i, 'Wenceslaus Hollar was an artist from Bohemia who made thousands of tiny, careful etchings, including insects and cities.'],
  [/bonnell/i, 'William Bonnell was an American painter of portraits in the early 1800s, before cameras were invented.'],
  [/trost richards|w\.? ?t\.? richards/i, 'William Trost Richards was an American painter of the sea and the seashore. He painted waves in great detail.'],
];
const stripHtml = s => String(s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
async function artFetchJSON(url, ms = 9000) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); } }
// ---- only art that has been chosen by hand ----
// 1) picks made in the Art Picker (art-picker.html, same site, so it shares this browser's storage)
// 2) the repo's art/art.json (picks exported from the Art Picker and added to the show for everyone)
// 3) until either exists: a small starter set of well-known paintings from the Art Institute of Chicago (CC0)
// Anything put on the "never show" list in the Art Picker is skipped, wherever it came from.
const ART_PICKS_KEY = 'wg_art_picks', ART_NEVER_KEY = 'wg_art_never';
function artLocal(k) { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } }
async function refillArtQueue() {
  if (ART.loading) return; ART.loading = true; const add = [];
  const norm = a => ({ url: a.url || ('art/' + a.file), title: a.title || 'Untitled', artist: a.artist || 'Unknown artist', date: a.date || '', medium: a.medium || '', place: a.place || '', about: a.about || '', source: a.source || 'our own art folder', key: a.key || a.url || a.file });
  for (const a of artLocal(ART_PICKS_KEY)) if (a.url) add.push(norm(a));
  let repoNever = [];
  try { const j = await artFetchJSON('art/art.json', 4000); repoNever = j.never || []; for (const a of (j.artworks || j || [])) if (a.file || a.url) add.push(norm(a)); } catch (e) { }
  if (!add.length) {
    const fields = 'id,title,artist_title,artist_display,date_display,image_id,medium_display,place_of_origin,is_public_domain,short_description';
    try { const j = await artFetchJSON(`https://api.artic.edu/api/v1/artworks?ids=${AIC_IDS.join(',')}&fields=${fields}`);
      for (const a of (j.data || [])) if (a.is_public_domain && a.image_id) add.push({ url: `https://www.artic.edu/iiif/2/${a.image_id}/full/843,/0/default.jpg`, title: a.title, artist: a.artist_title || (a.artist_display || '').split('\n')[0] || 'Unknown artist', date: a.date_display || '', medium: a.medium_display || '', place: a.place_of_origin || '', about: stripHtml(a.short_description), source: 'the Art Institute of Chicago', key: 'aic:' + a.id });
    } catch (e) { diag('Art (starter set): ' + e.message); }
  }
  const never = new Set([...artLocal(ART_NEVER_KEY).map(a => a.key || a.url), ...repoNever]), seen = new Set();
  const fresh = add.filter(a => !never.has(a.key) && !never.has(a.url) && !seen.has(a.url) && seen.add(a.url));
  // go round the whole collection before repeating anything
  const recent = new Set(ART.history.slice(-Math.max(0, fresh.length - 1)).map(a => a.url));
  ART.queue.push(...fresh.filter(a => !recent.has(a.url)).sort(() => Math.random() - .5));
  if (!ART.queue.length) ART.queue.push(...fresh.sort(() => Math.random() - .5));
  ART.loading = false;
}
// look at the picture itself: its main colours, how warm or cool, how bright
function colourName(r, g, b) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 510, s = mx === mn ? 0 : (mx - mn) / (255 - Math.abs(mx + mn - 255));
  if (l > .88) return 'white'; if (l < .13) return 'black'; if (s < .16) return 'grey';
  let h = 0; if (mx === r) h = ((g - b) / (mx - mn) + 6) % 6; else if (mx === g) h = (b - r) / (mx - mn) + 2; else h = (r - g) / (mx - mn) + 4; h *= 60;
  if (h < 15 || h >= 340) return l < .35 ? 'dark red' : 'red'; if (h < 40) return l < .4 ? 'brown' : 'orange'; if (h < 65) return l < .4 ? 'olive' : 'yellow';
  if (h < 160) return 'green'; if (h < 200) return 'turquoise'; if (h < 255) return 'blue'; if (h < 290) return 'purple'; return 'pink';
}
function analyseArt(img) {
  try { const c = document.createElement('canvas'); c.width = c.height = 40; const x = c.getContext('2d'); x.drawImage(img, 0, 0, 40, 40); const d = x.getImageData(0, 0, 40, 40).data;
    const counts = {}; let warm = 0, cool = 0, lum = 0, pal = [];
    for (let i = 0; i < d.length; i += 4) { const [r, g, b] = [d[i], d[i + 1], d[i + 2]], n = colourName(r, g, b); counts[n] = (counts[n] || 0) + 1; lum += (r + g + b) / 765; if (r > b + 20) warm++; else if (b > r + 20) cool++; if (i % 64 === 0) pal.push(`rgb(${r},${g},${b})`); }
    const names = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(e => e[0]).slice(0, 3);
    return { names, warm: warm > cool * 1.3, cool: cool > warm * 1.3, bright: lum / 1600 > .55, dark: lum / 1600 < .32, palette: pal.slice(0, 12) };
  } catch (e) { return null; }
}
// load a picture so it can go on the 3D frame (the museum has to allow that). If the museum won't, the free open-source
// image proxy wsrv.nl (no key, no account) fetches it for us. A museum whose pictures keep failing is skipped for today.
const ART_DEAD = { src: {}, url: new Set() };
const artSrc = a => String(a.key || '').split(':')[0] || a.source || '?';
const wsrv = u => 'https://wsrv.nl/?url=' + encodeURIComponent(u) + '&w=900&output=jpg';
function loadImgCORS(u, ms = 12000) { return new Promise(res => { const im = new Image(); im.crossOrigin = 'anonymous'; let done = false; const fin = v => { if (!done) { done = true; res(v); } };
  im.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = 2; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 2, 2); x.getImageData(0, 0, 1, 1); fin(im); } catch (e) { fin(null); } };
  im.onerror = () => fin(null); im.src = u; setTimeout(() => fin(null), ms); }); }
async function loadArtImg(a) {
  if (/^(data|blob):/.test(a.url)) return loadImgCORS(a.url);
  let img = await loadImgCORS(a.url); if (!img && !/^art\//.test(a.url)) img = await loadImgCORS(wsrv(a.url), 15000);
  if (!img) { ART_DEAD.url.add(a.url); const s = artSrc(a); if ((ART_DEAD.src[s] = (ART_DEAD.src[s] || 0) + 1) >= 2) diag(`Magic Frame: pictures from ${a.source || s} won't load today, so the frame skips them`); }
  return img;
}
// the spare collection: the National Gallery of Art's open-access paintings (CC0, art/nga.json), used when the
// hand-picked pictures can't be reached, so the frame always shows a real painting
let NGA_ROWS = null;
const FAMILY_SAFE = /\b(nude|nudes|naked|bather|bathers|bathing|toilette|venus|nymph|odalisque|leda|danae|susanna|bacchanal|satyr|lovers|crucifixion|crucified|martyrdom|massacre|execution|beheading|corpse|dead|death|skull|hell|torture|battle|war|judith|holofernes|lamentation|entombment|pieta|pietà|flaying|slaughter|wounded)\b/i;
async function ngaSpare(n = 6) {
  try { if (!NGA_ROWS) NGA_ROWS = (await artFetchJSON('art/nga.json', 20000)).filter(r => r[5] && !FAMILY_SAFE.test(r[1] + ' ' + (r[7] || ''))); } catch (e) { return []; }
  const out = []; for (let i = 0; i < n && NGA_ROWS.length; i++) { const r = NGA_ROWS[Math.floor(Math.random() * NGA_ROWS.length)];
    out.push({ key: 'nga:' + r[0], url: `https://api.nga.gov/iiif/${r[5]}/full/!843,843/0/default.jpg`, title: r[1] || 'Untitled', artist: (r[2] || 'Unknown artist').replace(/^(.*), (.*)$/, '$2 $1'), date: r[3] || '', medium: r[4] || '', place: '', about: r[7] || '', source: 'the National Gallery of Art, Washington' }); }
  return out;
}
// the last few pictures shown are kept on this device, so the frame still has real art when the internet is down
const ART_KEEP = 'wg-magic-frame';
async function keepArtOffline(a, img) {
  try { if (!self.caches) return; const c = document.createElement('canvas'), k = Math.min(1, 700 / Math.max(img.width, img.height)); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .85)); if (!blob) return; const cache = await caches.open(ART_KEEP), id = 'https://wg.local/art/' + encodeURIComponent(a.key || a.url);
    await cache.put(id, new Response(blob, { headers: { 'content-type': 'image/jpeg', 'x-art': encodeURIComponent(JSON.stringify({ ...a, look: undefined, aspect: undefined, imgEl: undefined, deep: undefined })) } }));
    const keys = await cache.keys(); for (const r of keys.slice(0, Math.max(0, keys.length - 12))) await cache.delete(r);
  } catch (e) { }
}
async function offlineArt() {
  try { if (!self.caches) return null; const cache = await caches.open(ART_KEEP), keys = (await cache.keys()).sort(() => Math.random() - .5);
    for (const k of keys) { const r = await cache.match(k); if (!r) continue; const a = JSON.parse(decodeURIComponent(r.headers.get('x-art') || '%7B%7D')); if (ART.cur && a.key === ART.cur.key && keys.length > 1) continue;
      const img = await loadImgCORS(URL.createObjectURL(await r.blob())); if (img) return { a, img }; }
  } catch (e) { } return null;
}
function showArt(a, img) {
  a.look = analyseArt(img); a.imgEl = img; try { a.deep = analyseDeep(img); } catch (e) {} a.aspect = img.width / img.height;
  const tex = new THREE.Texture(img); tex.colorSpace = THREE.SRGBColorSpace; tex.needsUpdate = true;
  ART.swapTo = { a, tex }; ART.history.push(a); if (ART.history.length > 40) ART.history.shift();
  return a;
}
async function nextArtwork() {
  for (let tries = 0; tries < 8; tries++) {
    if (ART.queue.length < 2) await refillArtQueue();
    let a = ART.queue.shift();
    while (a && (ART_DEAD.url.has(a.url) || (ART_DEAD.src[artSrc(a)] || 0) >= 2)) a = ART.queue.shift();   // skip what can't load today
    if (!a) { ART.queue.push(...await ngaSpare()); a = ART.queue.shift(); if (!a) break; }
    const img = await loadArtImg(a);
    if (!img) continue;
    keepArtOffline(a, img);
    return showArt(a, img);
  }
  for (let i = 0; i < 3; i++) { const a = (await ngaSpare(1))[0]; if (!a) break; const img = await loadArtImg(a); if (img) { keepArtOffline(a, img); return showArt(a, img); } }
  // no internet at all: one of the real paintings kept on this device, or else the picture already in the frame stays
  const off = await offlineArt(); if (off) return showArt(off.a, off.img);
  return ART.cur || null;
}
const PAPER_Z = .86, PAPER_W = .46, PAPER_H = .61, PAPER_Y = -.068;
function buildArtCorner() {
  const R = {}; ART.R = R;
  const wood = mat('EaselWood', '#C8975A', .7), dark = M.Walnut;
  // the easel: two front legs, a back leg, a ledge, a top bar; built facing +y then turned
  const [ex, ey] = ART.easel, e = new Part('Easel', .006);
  for (const s of [-1, 1]) e.rod([s * .26, .02, 0], [s * .06, -.04, 1.62], .016, wood, 8);
  e.rod([0, .3, 0], [0, -.02, 1.45], .014, wood, 8); e.box([0, -.01, .52], [.62, .07, .025], wood); e.box([0, -.035, .55], [.62, .015, .04], wood);
  e.box([0, -.03, 1.32], [.2, .05, .04], wood); e.rod([0, -.015, .4], [0, .2, .4], .01, wood, 6);
  e.build('bedroom', { loc: [ex, ey, 0], rotZ: ART.easelRot * 180 / Math.PI });
  const easelG = new THREE.Group(); easelG.position.set(ex, ey, 0); easelG.rotation.z = ART.easelRot; COLL.bedroom.add(easelG); R.easelG = easelG;
  // the paper, held at the top with two bulldog clips
  const { cv, ctx, tex } = canvasTex(384, 512); R.paperCv = cv; R.paperCtx = ctx; R.paperTex = tex;
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(.46, .61), new THREE.MeshStandardMaterial({ map: tex, roughness: .9 })); paper.rotation.set(Math.PI / 2, 0, 0);
  paper.position.set(0, -.068, PAPER_Z); easelG.add(paper); R.paper = paper;
  // a drawing board behind the paper, with a Steve's Art Channel sticker on it (the paper covers it while they work)
  const board = new THREE.Mesh(new THREE.BoxGeometry(.5, .012, .66), mat('EaselBoard', '#B88A55', .75)); board.position.set(0, -.054, PAPER_Z); easelG.add(board);
  { const t = new THREE.TextureLoader().load(ART_CHANNEL_STICKER); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const st = new THREE.Mesh(new THREE.CircleGeometry(.085, 48), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .45, polygonOffset: true, polygonOffsetFactor: -2 }));
    st.rotation.set(Math.PI / 2, 0, -.08); st.position.set(.02, -.0605, PAPER_Z + .04); easelG.add(st); }
  paper.visible = false;                                                   // no paper until someone clips some on
  const clipM = M.Black;
  for (const s of [-1, 1]) { const cl = new THREE.Mesh(new THREE.BoxGeometry(.045, .012, .03), clipM); cl.position.set(s * .14, -.078, PAPER_Z + .29); easelG.add(cl);
    const h = new THREE.Mesh(new THREE.TorusGeometry(.016, .0025, 4, 10, Math.PI), M.Chrome); h.rotation.x = Math.PI / 2; h.position.set(s * .14, -.08, PAPER_Z + .305); easelG.add(h); }
  // the art cart: two shelves on little wheels
  const [cx, cy] = ART.cart, c = new Part('Art_Cart', .008), red = mat('CartRed', '#C8423A', .45);
  c.box([cx, cy, .66], [.42, .32, .025], red); c.box([cx, cy, .3], [.42, .32, .025], red);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { c.rod([cx + a * .19, cy + b * .14, .06], [cx + a * .19, cy + b * .14, .66], .01, M.Chrome, 6); c.sphere([cx + a * .19, cy + b * .14, .035], .025, M.Black, { segs: 8, rings: 6 }); }
  for (const [px, py, col] of [[-.1, -.08, '#F7F4EC'], [-.06, -.08, '#F2EEE2'], [-.02, -.08, '#FBF8F0']]) c.box([cx + px + .08, cy + py + .14, .33], [.3, .22, .006], mat('ArtPaper' + col, col, .95));   // a stack of paper below
  c.cyl([cx - .12, cy + .09, .73], .035, .1, mat('MarkerCup', '#3E7CC9', .5), { segs: 14 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28, col = ['#E8343B', '#FF8C1A', '#FFD23F', '#3E8F55', '#2E6FD8', '#7B4FD6'][i]; c.cyl([cx - .12 + Math.cos(a) * .018, cy + .09 + Math.sin(a) * .018, .8], .006, .07, mat('Marker' + i, col, .4), { segs: 6 }); }
  c.cyl([cx + .13, cy + .09, .725], .04, .09, M.Glass, { segs: 14 }); c.cyl([cx + .13, cy + .09, .71], .037, .055, M.Water, { segs: 14 });       // water jar
  // a folded towel over the room-side edge of the cart, for blotting brushes
  const tw = mat('TowelStripe', '#F2EFE6', 1); c.box([cx + .2, cy - .05, .675], [.06, .14, .012], tw); c.box([cx + .232, cy - .05, .6], [.012, .14, .15], tw);
  c.box([cx + .2, cy - .05, .682], [.061, .02, .013], mat('TowelBlue', '#5B8FD1', 1));
  c.build('bedroom');
  ART.jar = [cx + .13, cy + .09, .735]; ART.towel = [cx + .2, cy - .05, .684]; ART.cartSpot = [cx + .42, cy - .02];
  // the smock hooks, on the wall behind the hat stand
  for (const hx of ART.hooks) new Part('Smock_Hook', .003).rod([hx, ART.hookY - .02, 1.32], [hx, ART.hookY - .1, 1.34], .009, M.Teak, 8).sphere([hx, ART.hookY - .1, 1.34], .014, M.Teak).build('bedroom');
  // tools on the cart, each its own item (one in each hand at most)
  const pencil = new Part('Pencil'); pencil.cyl([0, 0, .06], .004, .12, mat('PencilYellow', '#F2C14E', .5), { segs: 6 }); pencil.cyl([0, 0, .125], .004, .012, mat('PencilPink', '#E88AA0', .7), { segs: 6 }); pencil.cyl([0, 0, -.004], .0005, .012, M.Black, { segs: 6, r2: .004 });
  regItem('pencil', pencil.build('props', { loc: [cx + .02, cy - .1, .675] }), 'pencil');
  const marker = new Part('Marker'); marker.cyl([0, 0, .06], .007, .12, mat('MarkerBody', '#F5F5F0', .4), { segs: 8 }); marker.cyl([0, 0, .13], .0075, .03, mat('MarkerCapBlue', '#2E6FD8', .4), { segs: 8 });
  regItem('marker', marker.build('props', { loc: [cx + .06, cy - .1, .675] }), 'marker');
  for (const [k, w, len, y] of [['brush_big', .009, .2, .02], ['brush_small', .004, .17, .06]]) { const b = new Part(k); b.cyl([0, 0, len * .4], .004, len * .8, mat('BrushHandle', '#B5452E', .5), { segs: 6 }); b.cyl([0, 0, len * .82], w * .8, .02, M.Chrome, { segs: 6 }); b.cyl([0, 0, len * .9], w, len * .12, mat('Bristle', '#3A2A1E', .9), { segs: 6, r2: w * .4 });
    regItem(k, b.build('props', { loc: [cx + .14, cy + .09 + y - .04, .73] }), k === 'brush_big' ? 'big paintbrush' : 'small paintbrush'); }
  // the paint palette: six round wells of paint on a white tray
  const pal = new Part('Paint_Palette'); pal.box([0, 0, .006], [.2, .13, .012], mat('PaletteWhite', '#F4F2EC', .4));
  ['#E8343B', '#FFD23F', '#2E6FD8', '#3E8F55', '#FF8C1A', '#FFFFFF'].forEach((col, i) => pal.cyl([-.065 + (i % 3) * .065, (i < 3 ? -.03 : .03), .014], .022, .006, mat('Paint' + i, col, .2), { segs: 12 }));
  regItem('palette', pal.build('props', { loc: [cx - .02, cy + .02, .68] }), 'paint palette');
  // drying line: a string between two little hooks, with two wooden clothes pegs
  const L = ART.line, dl = new Part('Drying_Line'); dl.rod([L.x + .01, L.y0, L.z], [L.x + .01, L.y1, L.z], .0018, mat('String', '#E8E0D0', .9), 4);
  for (const y of [L.y0, L.y1]) dl.cyl([L.x + .005, y, L.z], .006, .02, M.Brass, { segs: 6 });
  for (const y of [L.y0 + .2, L.y0 + .55]) dl.box([L.x + .014, y, L.z - .01], [.008, .012, .05], wood);
  dl.build('bedroom');
  const dry = new THREE.Mesh(new THREE.PlaneGeometry(.46, .61), new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide })); dry.rotation.y = Math.PI / 2; dry.rotation.z = 0;
  dry.rotation.set(Math.PI / 2, Math.PI / 2, 0); dry.position.set(L.x + .02, (L.y0 + L.y1) / 2, L.z - .31); dry.visible = false; COLL.bedroom.add(dry); R.dry = dry;
  // the art binders: a little wooden rack of them on the dresser, one volume after another
  buildBinders();
  // "The Big Book of Art" on the living-room bookcase
  const bk = new Part('Art_Book'); bk.box([0, 0, .15], [.24, .045, .3], mat('ArtBookCover', '#7A2E5E', .55)); bk.box([0, .0235, .15], [.2, .002, .26], mat('ArtBookGold', '#D8B24A', .4, .6));
  regItem('art_book', bk.build('props', { loc: [4.22, 1.11, .935] }), 'The Big Book of Art');
  buildMagicFrame(); blankPaper();
}
function buildMagicFrame() {
  const R = ART.R, [fx, fy, fz] = ART.frame, W = .6, Hh = .74, purple = mat('FramePurple', '#3A1747', .45, .1), gold = mat('FrameGold', '#C9A23A', .28, .85), red = mat('FrameButton', '#D2232A', .3, .1);
  const f = new Part('Magic_Frame', .006), X = fx + .03;
  // the thick purple moulding, with gold lips inside and out
  f.box([X, fy, fz + Hh / 2 - .05], [.05, W, .1], purple); f.box([X, fy, fz - Hh / 2 + .05], [.05, W, .1], purple);
  f.box([X, fy - W / 2 + .05, fz], [.05, .1, Hh], purple); f.box([X, fy + W / 2 - .05, fz], [.05, .1, Hh], purple);
  for (const [dy, dz, sy, sz] of [[0, Hh / 2 - .004, W, .012], [0, -Hh / 2 + .004, W, .012], [-W / 2 + .004, 0, .012, Hh], [W / 2 - .004, 0, .012, Hh], [0, Hh / 2 - .1, W - .2, .012], [0, -Hh / 2 + .1, W - .2, .012], [-W / 2 + .1, 0, .012, Hh - .2], [W / 2 - .1, 0, .012, Hh - .2]]) f.box([X + .027, fy + dy, fz + dz], [.012, sy, sz], gold);
  // gold beading along the moulding, and rosettes at the corners
  for (let i = 0; i <= 10; i++) { const t = i / 10; f.sphere([X + .03, fy - W / 2 + .05 + t * (W - .1), fz + Hh / 2 - .05], .007, gold, { segs: 6, rings: 4 }); f.sphere([X + .03, fy - W / 2 + .05 + t * (W - .1), fz - Hh / 2 + .05], .007, gold, { segs: 6, rings: 4 }); }
  for (let i = 0; i <= 12; i++) { const t = i / 12; f.sphere([X + .03, fy - W / 2 + .05, fz - Hh / 2 + .05 + t * (Hh - .1)], .007, gold, { segs: 6, rings: 4 }); f.sphere([X + .03, fy + W / 2 - .05, fz - Hh / 2 + .05 + t * (Hh - .1)], .007, gold, { segs: 6, rings: 4 }); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) { f.sphere([X + .032, fy + a * (W / 2 - .05), fz + b * (Hh / 2 - .05)], .022, gold, { segs: 10, rings: 6, scale: [.6, 1, 1] }); for (let k = 0; k < 6; k++) { const an = k / 6 * 6.28; f.sphere([X + .036, fy + a * (W / 2 - .05) + Math.cos(an) * .028, fz + b * (Hh / 2 - .05) + Math.sin(an) * .028], .009, gold, { segs: 6, rings: 4 }); } }
  // a crest on top: a gold fan with a purple jewel
  for (let k = 0; k < 7; k++) { const an = Math.PI * (k / 6); f.rod([X + .02, fy, fz + Hh / 2], [X + .02, fy + Math.cos(an) * .1, fz + Hh / 2 + Math.sin(an) * .07], .006, gold, 6); }
  f.sphere([X + .03, fy, fz + Hh / 2 + .015], .022, mat('FrameJewel', '#7B2FBF', .15, .2), { segs: 12, rings: 8 });
  // the red button: on its own little purple-and-gold box on the dresser top below the frame, wired up to it in gold.
  // It sits at the front corner, low enough for Gus to reach, and you press it down from above.
  const bx = 4.985, by_ = .64, bz = .85;
  f.box([bx, by_, bz + .03], [.08, .08, .06], purple).box([bx, by_, bz + .062], [.07, .07, .004], gold);
  f.rod([bx - .04, by_, bz + .02], [fx + .006, by_, bz + .02], .004, gold, 6).rod([fx + .006, by_, bz + .02], [fx + .006, fy - W / 2 + .1, fz - Hh / 2], .004, gold, 6);
  f.build('bedroom');
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(.018, .02, .02, 18), red); btn.rotation.x = Math.PI / 2; btn.position.set(bx, by_, bz + .072); COLL.bedroom.add(btn); R.button = btn; R.btnZ = btn.position.z;
  // the picture inside, a dark velvet mat around it, and a shimmer for changing pictures
  const mat2 = new THREE.Mesh(new THREE.PlaneGeometry(W - .2, Hh - .2), mat('FrameVelvet', '#1A0F22', .95)); mat2.rotation.set(Math.PI / 2, Math.PI / 2, 0); mat2.position.set(fx + .012, fy, fz); COLL.bedroom.add(mat2);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); art.rotation.set(Math.PI / 2, Math.PI / 2, 0); art.position.set(fx + .015, fy, fz); COLL.bedroom.add(art); R.art = art;
  const { ctx: sc, tex: stex } = canvasTex(128, 128); for (let i = 0; i < 70; i++) { const x = Math.random() * 128, y = Math.random() * 128, r = 1 + Math.random() * 3; const g = sc.createRadialGradient(x, y, 0, x, y, r * 3); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(1, 'rgba(255,200,255,0)'); sc.fillStyle = g; sc.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); } stex.needsUpdate = true;
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(W - .2, Hh - .2), new THREE.MeshBasicMaterial({ map: stex, color: '#ffffff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); sh.rotation.set(Math.PI / 2, Math.PI / 2, 0); sh.position.set(fx + .018, fy, fz); COLL.bedroom.add(sh); R.shimmer = sh;
  // a little brass plaque underneath, with the title and the artist
  const { cv: pcv, ctx: pc, tex: ptex } = canvasTex(512, 96); R.plaque = { ctx: pc, tex: ptex };
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(.34, .064), new THREE.MeshStandardMaterial({ map: ptex, roughness: .35, metalness: .6 })); pl.rotation.set(Math.PI / 2, Math.PI / 2, 0); pl.position.set(fx + .01, fy, fz - Hh / 2 - .07); COLL.bedroom.add(pl);
  ART.fit = { W: W - .22, H: Hh - .22 }; setPlaque({ title: 'Press the red button', artist: 'for a real work of art', date: '' }); fitArt(.8);
  art.material.color.set('#2A1B33');
}
// fit a title in the space: a smaller size first, then two lines, so whole titles show (nothing cut off)
function fitTitle(c, text, maxW, font, big, small, lines2Small = small - 3) {
  for (let px = big; px >= small; px--) { c.font = font(px); if (c.measureText(text).width <= maxW) return { px, lines: [text] }; }
  const words = String(text).split(/\s+/);
  for (let px = Math.min(big, small + 2); px >= lines2Small; px--) { c.font = font(px); let best = null;
    for (let k = 1; k < words.length; k++) { const a = words.slice(0, k).join(' '), b = words.slice(k).join(' '), m = Math.max(c.measureText(a).width, c.measureText(b).width); if (m <= maxW && (!best || m < best.m)) best = { m, a, b }; }
    if (best) return { px, lines: [best.a, best.b] }; }
  c.font = font(lines2Small); let t = text; while (c.measureText(t + '…').width > maxW * 2 && t.length > 8) t = t.slice(0, -1);
  const r = fitTitle(c, t.trim() + '…', maxW, font, lines2Small, lines2Small, lines2Small); return r;
}
function setPlaque(a) {
  const { ctx: c, tex } = ART.R.plaque, g = c.createLinearGradient(0, 0, 0, 96); g.addColorStop(0, '#E8CF7A'); g.addColorStop(.5, '#C9A23A'); g.addColorStop(1, '#A8842A'); c.fillStyle = g; c.fillRect(0, 0, 512, 96);
  c.strokeStyle = '#6E5418'; c.lineWidth = 3; c.strokeRect(5, 5, 502, 86); c.fillStyle = '#2A1B0A'; c.textAlign = 'center';
  const T = fitTitle(c, a.title || '', 480, px => `italic 700 ${px}px Georgia, serif`, 30, 22, 17); c.font = `italic 700 ${T.px}px Georgia, serif`;
  if (T.lines.length === 1) c.fillText(T.lines[0], 256, 42); else { c.fillText(T.lines[0], 256, 27); c.fillText(T.lines[1], 256, 48); }
  const sub = [a.artist, a.date].filter(Boolean).join(', '), S2 = fitTitle(c, sub, 480, px => `${px}px Georgia, serif`, 20, 13, 13); c.font = `${S2.px}px Georgia, serif`; c.fillText(S2.lines.join(' '), 256, 76, 490); tex.needsUpdate = true;
}
function fitArt(aspect) { const F = ART.fit, art = ART.R.art; let w = F.W, h = F.W / aspect; if (h > F.H) { h = F.H; w = h * aspect; } art.scale.set(w, h, 1); }
// shimmer animation for the frame, and the button press
function updateArt(dt) {
  const R = ART.R; if (!R) return;
  if (ART.flash != null) { ART.flash += dt; const f = ART.flash; R.shimmer.material.opacity = Math.max(0, Math.sin(Math.min(1, f / 1.4) * Math.PI)) * .95; R.shimmer.rotation.x = Math.PI / 2 + f * .4;
    if (f > .6 && ART.swapTo) { const { a, tex } = ART.swapTo; ART.swapTo = null; const m = R.art.material; if (m.map && m.map !== tex) m.map.dispose(); m.map = tex; m.color.set('#ffffff'); m.needsUpdate = true; fitArt(a.aspect || .8); setPlaque(a); ART.cur = a; }
    if (f > 1.4) { ART.flash = null; R.shimmer.material.opacity = 0; } }
  if (R.button) { ART.press = Math.max(0, (ART.press || 0) - dt * 3); R.button.position.z = R.btnZ - ART.press * .008; }
}
async function pressMagicButton(p) {
  const [fx, fy, fz] = ART.frame, R = ART.R;
  if (p.held() && typeof putAwayHeld === 'function') await putAwayHeld(p);                  // hands free first
  // step up to the frame, reach out, and push the red button with one finger
  const b = R.button.getWorldPosition(new THREE.Vector3()), bl = root.worldToLocal(b.clone());
  if (Math.hypot(p.pos().x - (bl.x + .3), p.pos().y - (bl.y - .15)) > .2) await p.walkPath([[bl.x + .3, bl.y - .15]]);   // in front of the dresser
  p.faceToward(bl.x, bl.y); p.look = bl;
  const dirCam = store.get('cam', 'director') === 'director'; if (dirCam) { SHOW.camLock = true; DIRECTOR.set(V(5.5, 1.2, 1.8), V(4.95, .58, .95), true); }   // see the finger, the button and the frame
  await sleep(250);
  const out = new THREE.Vector3(0, 0, 1).transformDirection(root.matrixWorld);   // pressed down from above
  p.reach = { side: 1, on: true, grip: 0, point: true, target: b.clone().addScaledVector(out, .06), lean: .3 }; await sleep(650);
  p.reach.target.copy(b).addScaledVector(out, .012); await sleep(220);
  ART.press = 1; SFX.click(); await sleep(250);
  p.reach.target.copy(b).addScaledVector(out, .07); await sleep(300);
  p.reach.on = false; p.reach.point = false; p.look = null;                       // and the hand goes back down to the side
  if (dirCam) DIRECTOR.set(V(5.75, 1.55, 1.42), V(4.57, 1.0, 1.5), false);     // back to the frame for the picture
  const loading = nextArtwork(); [0, .12, .24, .36].forEach((d, i) => setTimeout(() => tone(880 * Math.pow(1.26, i), .35, 'sine', .05), d * 1000));
  const a = await loading; ART.flash = 0; await sleep(1500); return a;
}
// ---- drawing on the easel paper: child-style pictures made of pencil, marker and paint strokes ----
// WATERCOLOUR PAPER: a bumpy "cold-press" surface, made from layered noise (a height field). The same bumps
// decide where pencil catches (the tops of the bumps) and where watercolour pigment settles (the dips).
const PAPER = {};
function paperGrain() {
  if (PAPER.h) return PAPER;
  const W = 384, H = 512, h = new Float32Array(W * H);
  let k = 1234; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
  for (const [cell, amp] of [[14, .45], [6, .3], [3, .17], [1.5, .08]]) {            // value noise, coarse to fine
    const gw = Math.ceil(W / cell) + 2, gh = Math.ceil(H / cell) + 2, g = new Float32Array(gw * gh).map(() => rnd());
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const fx = x / cell, fy = y / cell, x0 = fx | 0, y0 = fy | 0, tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const a = g[y0 * gw + x0], b = g[y0 * gw + x0 + 1], c = g[(y0 + 1) * gw + x0], d = g[(y0 + 1) * gw + x0 + 1];
      h[y * W + x] += amp * ((a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy);
    }
  }
  const mk = f => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), im = c.createImageData(W, H);
    for (let i = 0; i < W * H; i++) { const [r, g, b, a] = f(h[i], i); im.data[i * 4] = r; im.data[i * 4 + 1] = g; im.data[i * 4 + 2] = b; im.data[i * 4 + 3] = a; } c.putImageData(im, 0, 0); return cv; };
  // the paper itself: warm white, lit from the top left so the bumps show
  PAPER.base = mk((v, i) => { const x = i % W, up = i >= W ? h[i - W] : v, lf = x ? h[i - 1] : v, sh = (v - up) * 1.2 + (v - lf) * 1.2; const l = 247 + sh * 60 + (v - .5) * 10; return [l + 2, l, l - 8, 255]; });
  PAPER.peaksOut = mk(v => [0, 0, 0, Math.max(0, Math.min(255, (v - .52) * 600))]);      // remove pigment on the bumps (granulation)
  PAPER.valleysOut = mk(v => [0, 0, 0, Math.max(0, Math.min(255, (.6 - v) * 520))]);    // remove graphite in the dips (pencil only touches the tops)
  PAPER.blotch = mk((v, i) => { const x = i % W, y = (i / W) | 0; const n = .5 + .5 * Math.sin(x * .021 + Math.sin(y * .017) * 2.1) * Math.cos(y * .019 + x * .007); return [0, 0, 0, n * 70]; });   // uneven pigment
  PAPER.bump = mk(v => { const l = v * 255; return [l, l, l, 255]; });
  PAPER.h = h; return PAPER;
}
function blankPaper() {
  const P = paperGrain(), c = ART.R.paperCtx; c.save(); c.globalCompositeOperation = 'copy'; c.drawImage(P.base, 0, 0); c.restore(); ART.R.paperTex.needsUpdate = true;
  if (!ART.R.paper.material.bumpMap) { const t = new THREE.CanvasTexture(P.bump); ART.R.paper.material.bumpMap = t; ART.R.paper.material.bumpScale = 1.2; ART.R.paper.material.roughness = 1; ART.R.paper.material.needsUpdate = true; }
}
const wob = (R, a) => (R() - .5) * a;
function circlePts(cx, cy, r, R, mess, n = 18) { const o = []; for (let i = 0; i <= n; i++) { const a = i / n * 6.283 + .2; o.push([cx + Math.cos(a) * (r + wob(R, mess)), cy + Math.sin(a) * (r + wob(R, mess))]); } return o; }
function ART_SUBJECTS() { return {
  fish: { name: 'Mr. Fennimore in his bowl', make(R, m, pal) { return [
    { t: 'pencil', pts: circlePts(192, 280, 130, R, m) }, { t: 'pencil', pts: [[100, 175], [284, 175]] }, { t: 'pencil', pts: circlePts(180, 290, 42, R, m, 12) },
    { t: 'fill', c: '#9FD3F0', pts: circlePts(192, 285, 122, R, m) }, { t: 'fill', c: '#FF8C1A', pts: circlePts(180, 290, 40, R, m, 12) }, { t: 'fill', c: '#FF8C1A', pts: [[220, 290], [262, 262], [262, 318], [220, 290]] },
    { t: 'line', c: '#222', w: 5, pts: circlePts(162, 280, 4, R, 0, 6) }, ...[0, 1, 2].map(i => ({ t: 'line', c: '#5FA8D8', w: 3, pts: circlePts(150 - i * 8, 220 - i * 30, 6 + i * 2, R, 0, 8) })),
    { t: 'line', c: '#3E8F55', w: 8, pts: [[110, 380], [120, 330], [112, 300]] }, { t: 'line', c: '#3E8F55', w: 8, pts: [[270, 385], [262, 340], [272, 310]] }]; } },
  peace: { name: 'the Peace Tower in Ottawa', make(R, m, pal) { return [
    { t: 'pencil', pts: [[160, 420], [160, 160], [224, 160], [224, 420]] }, { t: 'pencil', pts: [[150, 160], [192, 80], [234, 160]] }, { t: 'pencil', pts: circlePts(192, 200, 20, R, m, 10) },
    { t: 'fill', c: '#8FC7F2', pts: [[0, 0], [384, 0], [384, 420], [0, 420]] }, { t: 'fill', c: '#5BAE4E', pts: [[0, 420], [384, 420], [384, 512], [0, 512]] },
    { t: 'fill', c: '#E8D9B0', pts: [[160, 420], [160, 160], [224, 160], [224, 420]] }, { t: 'fill', c: '#3E8F6E', pts: [[150, 160], [192, 80], [234, 160]] },
    { t: 'fill', c: '#FFFFFF', pts: circlePts(192, 200, 18, R, m, 10) }, { t: 'line', c: '#222', w: 3, pts: [[192, 200], [192, 188]] }, { t: 'line', c: '#222', w: 3, pts: [[192, 200], [202, 204]] },
    { t: 'line', c: '#E8343B', w: 4, pts: [[192, 80], [192, 45]] }, { t: 'fill', c: '#E8343B', pts: [[192, 45], [226, 52], [192, 62]] },
    { t: 'fill', c: '#FFD23F', pts: circlePts(320, 70, 34, R, m, 12) }]; } },
  flowers: { name: 'the flower box', make(R, m, pal) { const o = [{ t: 'pencil', pts: [[30, 400], [354, 400], [354, 470], [30, 470], [30, 400]] }];
    o.push({ t: 'fill', c: '#B5713A', pts: [[30, 400], [354, 400], [354, 470], [30, 470]] });
    for (let i = 0; i < 4; i++) { const x = 70 + i * 82, top = 170 + R() * 120, col = ['#E8343B', '#FFD23F', '#FF6FAE', '#2E6FD8'][i];
      o.push({ t: 'pencil', pts: [[x, 400], [x + wob(R, 20), top]] }, { t: 'line', c: '#3E8F55', w: 7, pts: [[x, 400], [x + wob(R, m), (400 + top) / 2], [x, top]] });
      for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; o.push({ t: 'fill', c: col, pts: circlePts(x + Math.cos(a) * 22, top + Math.sin(a) * 22, 15, R, m, 10) }); } o.push({ t: 'fill', c: '#FFF2A8', pts: circlePts(x, top, 11, R, 0, 8) }); }
    o.push({ t: 'fill', c: '#FF8C1A', pts: [[180, 398], [192, 360], [204, 398]] }, { t: 'fill', c: '#F4D9B5', pts: circlePts(192, 356, 8, R, 0, 8) }, { t: 'line', c: '#E8343B', w: 3, pts: [[200, 345], [200, 315]] }, { t: 'fill', c: '#FF6FAE', pts: [[176, 318], [200, 300], [224, 318]] });
    return o; } },
  sprocket: { name: 'Sprocket the felt robot', make(R, m, pal) { return [
    { t: 'pencil', pts: [[120, 220], [264, 220], [264, 400], [120, 400], [120, 220]] }, { t: 'pencil', pts: [[145, 110], [240, 110], [240, 210], [145, 210], [145, 110]] },
    { t: 'fill', c: '#2EA8A0', pts: [[120, 220], [264, 220], [264, 400], [120, 400]] }, { t: 'fill', c: '#E8C45A', pts: [[145, 110], [240, 110], [240, 210], [145, 210]] },
    { t: 'fill', c: '#E8343B', pts: [[165, 270], [220, 270], [220, 330], [165, 330]] }, { t: 'fill', c: '#222', pts: circlePts(172, 150, 12, R, 0, 8) }, { t: 'fill', c: '#222', pts: circlePts(214, 150, 12, R, 0, 8) },
    { t: 'line', c: '#222', w: 4, pts: [[170, 185], [192, 195], [214, 185]] }, { t: 'line', c: '#888', w: 5, pts: [[192, 110], [192, 70]] }, { t: 'fill', c: '#E8343B', pts: circlePts(192, 64, 10, R, 0, 8) },
    { t: 'line', c: '#2EA8A0', w: 14, pts: [[120, 250], [80, 320]] }, { t: 'line', c: '#2EA8A0', w: 14, pts: [[264, 250], [304, 320]] }, { t: 'line', c: '#2E6FD8', w: 16, pts: [[150, 400], [150, 470]] }, { t: 'line', c: '#2E6FD8', w: 16, pts: [[234, 400], [234, 470]] }]; } },
  rainbow: { name: 'a rainbow over Ottawa', make(R, m, pal) { const o = [{ t: 'pencil', pts: circlePts(192, 360, 170, R, m, 24).filter(p => p[1] <= 362) }];
    ['#E8343B', '#FF8C1A', '#FFD23F', '#3E8F55', '#2E6FD8', '#7B4FD6'].forEach((col, i) => o.push({ t: 'line', c: col, w: 18, pts: circlePts(192, 360, 170 - i * 17, R, m * .5, 24).filter(p => p[1] <= 362) }));
    o.push({ t: 'fill', c: '#FFFFFF', pts: circlePts(70, 350, 40, R, m, 12) }, { t: 'fill', c: '#FFFFFF', pts: circlePts(314, 350, 40, R, m, 12) }, { t: 'fill', c: '#5BAE4E', pts: [[0, 420], [384, 420], [384, 512], [0, 512]] }); return o; } },
  night: { name: 'the night sky from our star projector', make(R, m, pal) { const o = [{ t: 'fill', c: '#1B2350', pts: [[0, 0], [384, 0], [384, 512], [0, 512]] }, { t: 'fill', c: '#FFF2C4', pts: circlePts(290, 100, 40, R, m, 14) }, { t: 'fill', c: '#1B2350', pts: circlePts(306, 90, 36, R, m, 14) }];
    for (let i = 0; i < 26; i++) { const x = 20 + R() * 340, y = 20 + R() * 460, s = 4 + R() * 6; o.push({ t: 'line', c: '#FFE58A', w: 3, pts: [[x - s, y], [x + s, y]] }, { t: 'line', c: '#FFE58A', w: 3, pts: [[x, y - s], [x, y + s]] }); }
    o.push({ t: 'line', c: '#FFFFFF', w: 3, pts: [[60, 120], [100, 160], [140, 150], [170, 190]] }); return o; } },
  frame: { name: 'our own version of the picture in the Magic Frame', make(R, m, pal) { const P = pal && pal.length ? pal : ['#3a6ea5', '#f2c14e', '#5BAE4E', '#e86a92'], o = [{ t: 'pencil', pts: [[0, 250 + wob(R, 30)], [384, 250 + wob(R, 30)]] }];
    o.push({ t: 'fill', c: P[0], pts: [[0, 0], [384, 0], [384, 260], [0, 260]] }, { t: 'fill', c: P[Math.min(P.length - 1, 6)], pts: [[0, 250], [384, 250], [384, 512], [0, 512]] });
    for (let i = 0; i < 70; i++) { const x = R() * 384, y = R() * 512, col = P[Math.floor(R() * P.length)]; o.push({ t: 'dab', c: col, pts: [[x, y]], w: 8 + R() * 10 }); } return o; } },
  // ---- Gus's kind of art: modern and contemporary ----
  splatter: { name: 'a splatter painting', make(R) { const o = [], cols = ['#2E6FD8', '#E8343B', '#FFD23F', '#222'].slice(0, R() < .5 ? 4 : 3);
    for (const col of cols) {
      for (let k = 0; k < 3; k++) { let x = 40 + R() * 300, y = 40 + R() * 430, a = R() * 6.28; const pts = [[x, y]];
        for (let i = 0; i < 16; i++) { a += (R() - .5) * 1.7; x = Math.max(10, Math.min(374, x + Math.cos(a) * 26)); y = Math.max(10, Math.min(502, y + Math.sin(a) * 26)); pts.push([x, y]); }
        o.push({ t: 'line', c: col, w: 2 + R() * 4, pts }); }
      for (let k = 0; k < 4; k++) { const x = 30 + R() * 324, y = 30 + R() * 452, drops = [];
        for (let i = 0; i < 16; i++) { const d = i ? R() * 46 : 0, an = R() * 6.28; drops.push([x + Math.cos(an) * d, y + Math.sin(an) * d * 1.3, i ? 1.2 + R() * 4 : 7 + R() * 5]); }
        o.push({ t: 'splat', c: col, pts: [[x, y]], drops }); }
    } return o; } },
  abstract: { name: 'an abstract picture, just shapes and colours', make(R, m) { const o = [], cols = ['#E8343B', '#FFD23F', '#2E6FD8', '#3E8F55', '#FF8C1A', '#7B4FD6'], pc = () => cols[Math.floor(R() * cols.length)];
    for (let i = 0; i < 3; i++) { const c = circlePts(70 + R() * 240, 70 + R() * 370, 40 + R() * 50, R, m, 16); o.push({ t: 'pencil', pts: c }, { t: 'fill', c: pc(), pts: c }); }
    for (let i = 0; i < 2; i++) { const x = 30 + R() * 230, y = 60 + R() * 330, z = 70 + R() * 60, tri = [[x, y + z], [x + z * .6, y], [x + z * 1.2, y + z]]; o.push({ t: 'pencil', pts: [...tri, tri[0]] }, { t: 'fill', c: pc(), pts: tri }); }
    for (let i = 0; i < 3; i++) { const y = 60 + R() * 400, pts = []; for (let k = 0; k <= 10; k++) pts.push([20 + k * 34, y + Math.sin(k * 1.3 + i) * 20]); o.push({ t: 'line', c: pc(), w: 6, pts }); }
    return o; } },
  surreal: { name: 'a dream picture: a goldfish swimming in a teacup, floating in the sky', make(R, m) { return [
    { t: 'pencil', pts: [[110, 250], [274, 250], [250, 350], [134, 350], [110, 250]] }, { t: 'pencil', pts: circlePts(192, 365, 95, R, m, 18).map(p => [p[0], 365 + (p[1] - 365) * .25]) },
    { t: 'fill', c: '#FFC79A', pts: [[0, 0], [384, 0], [384, 300], [0, 300]] }, { t: 'fill', c: '#F7E19A', pts: [[0, 300], [384, 300], [384, 440], [0, 440]] }, { t: 'fill', c: '#9C7BD8', pts: [[0, 440], [384, 440], [384, 512], [0, 512]] },
    { t: 'fill', c: '#5FA8D8', pts: [[110, 250], [274, 250], [250, 350], [134, 350]] }, { t: 'fill', c: '#5FA8D8', pts: circlePts(192, 365, 95, R, m, 18).map(p => [p[0], 365 + (p[1] - 365) * .25]) },
    { t: 'line', c: '#5FA8D8', w: 9, pts: circlePts(292, 290, 26, R, 0, 12).filter(p => p[0] > 280) },
    { t: 'fill', c: '#FF8C1A', pts: circlePts(185, 232, 26, R, m, 12).map(p => [p[0], 232 + (p[1] - 232) * .6]) }, { t: 'fill', c: '#FF8C1A', pts: [[208, 232], [232, 215], [232, 250]] },
    { t: 'line', c: '#222', w: 4, pts: circlePts(172, 228, 3, R, 0, 6) },
    { t: 'fill', c: '#FFF2A8', pts: [[290, 60], [350, 70], [355, 120], [335, 170], [325, 130], [300, 120]] }, { t: 'line', c: '#222', w: 3, pts: [[322, 95], [322, 78]] }, { t: 'line', c: '#222', w: 3, pts: [[322, 95], [336, 102]] }]; } },
  feelings: { name: 'a picture of how happy I feel today', make(R, m) { const o = [{ t: 'fill', c: '#FFE08A', pts: [[0, 0], [384, 0], [384, 512], [0, 512]] }];
    for (let k = 0; k < 4; k++) { const cx = 60 + R() * 260, cy = 60 + R() * 260, col = ['#2E6FD8', '#7B4FD6', '#FF8C1A', '#3E8F55'][k], pts = []; for (let i = 0; i < 26; i++) { const a = i * .55, r = 6 + i * 2.6; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } o.push({ t: 'line', c: col, w: 8, pts }); }
    o.push({ t: 'fill', c: '#E8343B', pts: circlePts(192, 330, 70, R, m * 2, 14) }, { t: 'line', c: '#7A3B1A', w: 16, pts: [[192, 395], [196, 512]] });
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; o.push({ t: 'line', c: '#FF8C1A', w: 6, pts: [[320 + Math.cos(a) * 30, 70 + Math.sin(a) * 30], [320 + Math.cos(a + .2) * 48, 70 + Math.sin(a + .2) * 48], [320 + Math.cos(a) * 62, 70 + Math.sin(a) * 62]] }); }
    return o; } },
  naive: { name: 'our flat, the simple way', make(R, m) { return [
    { t: 'pencil', pts: [[90, 260], [290, 260], [290, 420], [90, 420], [90, 260]] }, { t: 'pencil', pts: [[80, 260], [190, 170], [300, 260]] },
    { t: 'fill', c: '#BFE3F7', pts: [[0, 0], [384, 0], [384, 420], [0, 420]] }, { t: 'fill', c: '#7CC46A', pts: [[0, 420], [384, 420], [384, 512], [0, 512]] },
    { t: 'fill', c: '#F2C14E', pts: [[90, 260], [290, 260], [290, 420], [90, 420]] }, { t: 'fill', c: '#E8343B', pts: [[80, 260], [190, 170], [300, 260]] },
    { t: 'fill', c: '#7A4A2A', pts: [[170, 340], [210, 340], [210, 420], [170, 420]] }, { t: 'fill', c: '#5FA8D8', pts: [[110, 290], [150, 290], [150, 320], [110, 320]] }, { t: 'fill', c: '#5FA8D8', pts: [[230, 290], [270, 290], [270, 320], [230, 320]] },
    { t: 'fill', c: '#FFD23F', pts: circlePts(60, 60, 34, R, m, 12) }, { t: 'line', c: '#222', w: 3, pts: [[48, 55], [50, 57]] }, { t: 'line', c: '#222', w: 3, pts: [[70, 55], [72, 57]] }, { t: 'line', c: '#222', w: 3, pts: [[46, 70], [60, 78], [74, 70]] },
    { t: 'fill', c: '#5FA8D8', pts: circlePts(318, 400, 16, R, 0, 10) }, { t: 'line', c: '#5FA8D8', w: 4, pts: [[318, 416], [318, 460], [306, 490]] }, { t: 'line', c: '#5FA8D8', w: 4, pts: [[318, 460], [330, 490]] }, { t: 'line', c: '#5FA8D8', w: 4, pts: [[300, 435], [336, 435]] },
    { t: 'fill', c: '#9A7BD0', pts: circlePts(352, 392, 12, R, 0, 10).map(p => [p[0], 392 + (p[1] - 392) * 1.4]) }, { t: 'line', c: '#9A7BD0', w: 4, pts: [[352, 410], [352, 460], [342, 490]] }, { t: 'line', c: '#9A7BD0', w: 4, pts: [[352, 460], [362, 490]] }, { t: 'line', c: '#9A7BD0', w: 4, pts: [[336, 435], [368, 435]] }]; } },
  // ---- Wendell's kind of art: classical subjects, painted from life ----
  landscape: { name: 'the Gatineau Hills in the fall', make(R, m) { const hill = (y0, a, ph) => { const p = [[0, 512]]; for (let x = 0; x <= 384; x += 24) p.push([x, y0 + Math.sin(x / 70 + ph) * a + wob(R, m)]); p.push([384, 512]); return p; };
    const o = [{ t: 'pencil', pts: hill(250, 25, 0).slice(1, -1) }, { t: 'pencil', pts: hill(330, 20, 2).slice(1, -1) },
      { t: 'fill', c: '#BFDDF2', pts: [[0, 0], [384, 0], [384, 300], [0, 300]] }, { t: 'fill', c: '#9BB0C8', pts: hill(250, 25, 0) }, { t: 'fill', c: '#6E9E58', pts: hill(330, 20, 2) },
      { t: 'fill', c: '#D9772E', pts: hill(400, 15, 4) }, { t: 'fill', c: '#5E9CD0', pts: [[0, 470], [384, 455], [384, 512], [0, 512]] }];
    for (let i = 0; i < 16; i++) { const x = 15 + R() * 354, y = 340 + R() * 90; o.push({ t: 'dab', c: ['#E8343B', '#FF8C1A', '#FFD23F', '#B5452E'][i % 4], pts: [[x, y]], w: 10 + R() * 8 }); }
    return o; } },
  fruit: { name: 'a still life: a bowl of fruit', make(R, m) { return [
    { t: 'pencil', pts: circlePts(192, 330, 110, R, m, 18).filter(p => p[1] >= 330) }, { t: 'pencil', pts: circlePts(150, 318, 38, R, m, 12) }, { t: 'pencil', pts: circlePts(232, 314, 40, R, m, 12) },
    { t: 'fill', c: '#E9DCC4', pts: [[0, 0], [384, 0], [384, 360], [0, 360]] }, { t: 'fill', c: '#9A6A44', pts: [[0, 360], [384, 360], [384, 512], [0, 512]] },
    { t: 'fill', c: '#6EA06A', pts: circlePts(192, 285, 30, R, m, 12).map(p => [p[0], 285 + (p[1] - 285) * 1.3]) }, { t: 'fill', c: '#F2CE48', pts: [[105, 318], [150, 268], [232, 262], [278, 306], [232, 290], [150, 296]] },
    { t: 'fill', c: '#D8333B', pts: circlePts(150, 318, 38, R, m, 12) }, { t: 'fill', c: '#C8262E', pts: circlePts(232, 314, 40, R, m, 12) },
    { t: 'fill', c: '#5B7FB8', pts: circlePts(192, 330, 110, R, m, 18).filter(p => p[1] >= 330) }, { t: 'line', c: '#4A3324', w: 3, pts: [[150, 280], [154, 268]] }, { t: 'line', c: '#4A3324', w: 3, pts: [[232, 274], [228, 262]] }]; } },
  portrait: { name: 'a portrait of my best friend', make(R, m, pal, who) { const gus = who === 'Wendell', skin = gus ? '#6BA7E0' : '#9A7BD0'; return [
    { t: 'pencil', pts: circlePts(192, 230, 110, R, m) }, { t: 'pencil', pts: [[150, 340], [120, 500]] }, { t: 'pencil', pts: [[234, 340], [264, 500]] },
    { t: 'fill', c: skin, pts: circlePts(192, 232, 106, R, m) }, { t: 'fill', c: gus ? '#2E8B3E' : '#3B2A5A', pts: gus ? [[86, 200], [192, 90], [298, 200], [86, 200]] : [[96, 150], [288, 150], [288, 170], [96, 170]] },
    { t: 'fill', c: '#FFFFFF', pts: circlePts(155, 230, 20, R, 0, 10) }, { t: 'fill', c: '#FFFFFF', pts: circlePts(229, 230, 20, R, 0, 10) }, { t: 'fill', c: '#222', pts: circlePts(158, 233, 8, R, 0, 8) }, { t: 'fill', c: '#222', pts: circlePts(226, 233, 8, R, 0, 8) },
    { t: 'line', c: '#5A2230', w: 6, pts: [[150, 290], [192, 315], [234, 290]] }, { t: 'fill', c: gus ? '#2E8B3E' : '#F2C14E', pts: [[130, 340], [254, 340], [290, 512], [94, 512]] }]; } }
}; }
function strokeLen(s) { let L = 0; for (let i = 1; i < s.pts.length; i++) L += Math.hypot(s.pts[i][0] - s.pts[i - 1][0], s.pts[i][1] - s.pts[i - 1][1]); return Math.max(L, 30); }
// Each tool marks the paper the way the real one does:
// - PENCIL: graphite only catches the tops of the paper's bumps, so the line is grainy and soft grey.
// - MARKER: see-through ink. Where strokes overlap they get darker (streaks), and ink pools a little at the ends.
// - WATERCOLOUR: a see-through wash (it darkens what's under it, so colours glaze), uneven pigment, darker edges
//   where pigment collects as it dries, and granulation: pigment settles into the dips of the paper.
const LAYER = {};
function layerCtx() { if (!LAYER.c) { const cv = document.createElement('canvas'); cv.width = 384; cv.height = 512; LAYER.cv = cv; LAYER.c = cv.getContext('2d'); } LAYER.c.clearRect(0, 0, 384, 512); return LAYER.c; }
function drawStroke(c, s, f, neat) {
  const P = paperGrain();
  if (s.t === 'pencil') {
    const L = layerCtx(); drawStrokeA(L, { ...s, t: 'line', c: '#3A3A40', w: 2.2 }, f, neat, 1);
    L.globalCompositeOperation = 'destination-out'; L.drawImage(P.valleysOut, 0, 0); L.globalCompositeOperation = 'source-over';
    c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .62; c.drawImage(LAYER.cv, 0, 0); c.restore(); return;
  }
  if (s.marker || (!s.wc && s.t !== 'pencil' && PEN.key === 'marker')) {
    c.save(); c.globalCompositeOperation = 'multiply'; drawStrokeA(c, s, f, neat, s.t === 'fill' ? .42 : .8);
    if (s.t === 'line' && s.pts.length > 1) { c.fillStyle = s.c; c.globalAlpha = .35; const a = s.pts[0]; c.beginPath(); c.arc(a[0], a[1], (s.w || 6) * .55, 0, 7); c.fill();
      if (f >= 1) { const b = s.pts[s.pts.length - 1]; c.beginPath(); c.arc(b[0], b[1], (s.w || 6) * .55, 0, 7); c.fill(); } }
    c.restore(); return;
  }
  if (s.wc) {
    const L = layerCtx(); drawStrokeA(L, s, f, neat, 1);
    // darker edges: a soft rim of extra pigment just inside the shape
    if (s.t === 'fill' && s.pts.length > 2) { L.save(); L.globalCompositeOperation = 'source-atop'; L.strokeStyle = 'rgba(0,0,0,.28)'; L.lineWidth = 5; L.filter = 'blur(1.5px)';
      L.beginPath(); s.pts.forEach((p, i) => i ? L.lineTo(p[0], p[1]) : L.moveTo(p[0], p[1])); L.closePath(); L.stroke(); L.restore(); }
    // uneven pigment, and granulation (less pigment on the bumps); a dry brush skips the dips altogether
    L.globalCompositeOperation = 'destination-out'; L.drawImage(P.blotch, 0, 0); L.globalAlpha = s.dry ? 1 : .55; L.drawImage(s.dry ? P.valleysOut : P.peaksOut, 0, 0); L.globalAlpha = 1; L.globalCompositeOperation = 'source-over';
        // paint around the shapes that come later (like real watercolourists do), so colours stay clean instead of muddy
    if (s.holes) { L.globalCompositeOperation = 'destination-out'; L.fillStyle = '#000'; for (const h of s.holes) { L.beginPath(); h.forEach((p, i) => i ? L.lineTo(p[0], p[1]) : L.moveTo(p[0], p[1])); L.closePath(); L.fill(); } L.globalCompositeOperation = 'source-over'; }
    c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = s.alpha ?? .7; c.drawImage(LAYER.cv, 0, 0); c.restore(); return;
  }
  drawStrokeA(c, s, f, neat, null);
}
function drawStrokeA(c, s, f, neat, alpha) {
  const pts = s.pts, n = pts.length;
  if (s.t === 'fill') { c.save(); c.globalAlpha = alpha ?? (s.marker ? .85 : .9); c.fillStyle = s.c; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.clip();
    // scribble it in, a bit at a time, the way a brush or marker really fills a shape
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = s.marker ? 14 : 16, gap = s.marker ? .6 : .55;
    c.strokeStyle = s.c; c.lineWidth = w; c.lineCap = 'round'; const rows = Math.ceil((y1 - y0) / (w * gap)) + 1, upto = Math.ceil(rows * f);
    for (let r = 0; r < upto; r++) { const y = y0 + r * w * gap; c.beginPath(); c.moveTo(r % 2 ? x1 + 10 : x0 - 10, y); c.lineTo(r % 2 ? x0 - 10 : x1 + 10, y + w * .35); c.stroke(); }
    c.restore(); return; }
  if (s.t === 'splat') { c.save(); c.globalAlpha = alpha ?? .85; c.fillStyle = s.c; const n = Math.max(1, Math.ceil(s.drops.length * Math.min(1, f * 1.4)));
    for (let i = 0; i < n; i++) { const [x, y, r] = s.drops[i]; c.beginPath(); c.ellipse(x, y, r, r * (.8 + (i % 3) * .15), i, 0, 7); c.fill(); } c.restore(); return; }
  if (s.t === 'dab') { c.save(); c.globalAlpha = (alpha ?? .85) * Math.min(1, f * 2); c.fillStyle = s.c; c.beginPath(); c.ellipse(pts[0][0], pts[0][1], s.w, s.w * .7, .5, 0, 7); c.fill(); c.restore(); return; }
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.t === 'pencil') { c.strokeStyle = 'rgba(80,80,85,.6)'; c.lineWidth = 1.6; } else { c.strokeStyle = s.c; c.lineWidth = s.w || 6; if (alpha != null) c.globalAlpha = alpha; }
  const total = strokeLen(s) * f; let acc = 0; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < n; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc + l >= total) { const k = (total - acc) / l; c.lineTo(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); break; } c.lineTo(b[0], b[1]); acc += l; }
  c.stroke(); c.restore();
}
// THE HAND AT THE EASEL: the tool's tip touches the paper exactly where the line is being drawn. Between
// strokes the artist lifts the tool off the paper, moves to where the next stroke starts, and touches down again.
// (u, v) are paper pixels (384 x 512); lift is how far the tip is off the paper.
const PEN = { key: null, p: null, side: 1, u: 192, v: 256, lift: .05 };
function paperLocal(u, v, lift) { return new THREE.Vector3((u / 384 - .5) * PAPER_W, PAPER_Y - .0015 - lift, PAPER_Z + (.5 - v / 512) * PAPER_H); }
function penStart(p, key) {
  const it = ITEMS[key]; if (!it) return;
  PEN.side = p.holding[1] === key ? 1 : -1; p.dropRef(key); it.holder = null;
  // which end of the tool is the tip: the pencil's point and the marker's nib are at the bottom; a brush's bristles are at the top
  const g = it.obj; let lo = 1e9, hi = -1e9;
  g.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; lo = Math.min(lo, bb.min.z + o.position.z); hi = Math.max(hi, bb.max.z + o.position.z); } });
  const brush = /^brush/.test(key);
  PEN.tipZ = brush ? Math.max(lo, hi) : Math.min(lo, hi); PEN.backZ = brush ? Math.min(lo, hi) : Math.max(lo, hi); PEN.axis = brush ? 1 : -1;
  ART.R.easelG.attach(g); PEN.key = key; PEN.p = p; PEN.lift = .06; PEN.u = 192; PEN.v = 200; PEN.at = null;
  if (!PEN.atStart) p.faceToward(...ART.easel); else { PEN.at = easelPos(...PEN.atStart[0]); PEN.into = easelDir(PEN.atStart[1]); PEN.atStart = null; }
  placePen();
}
// where to stand: square on to the paper, far enough back that a big head stays clear of it, and shifted so the
// drawing hand's shoulder is in front of the middle of the paper
async function stepToPaper(p, side) {
  const [ex, ey] = ART.easel, r = ART.easelRot, n = [Math.sin(r), -Math.cos(r)], rt = [Math.cos(r), Math.sin(r)];
  const d = p === GUS ? .5 : .42, sh = (p.arm[side].sh.position.x || 0);        // the shoulder's offset across the body
  // facing the paper, the puppet's local +x points along -rt (it faces -n... into the paper)
  const spot = [ex + n[0] * d + rt[0] * sh, ey + n[1] * d + rt[1] * sh];
  easelPan(); await p.walkPath([spot]); p.faceToward(ex, ey); await sleep(250);
}
// off the paper, a spot given in the room's coordinates, turned into the easel's
const ZAX = new THREE.Vector3(0, 0, 1);
const easelPos = (x, y, z) => new THREE.Vector3(x - ART.easel[0], y - ART.easel[1], z).applyAxisAngle(ZAX, -ART.easelRot);
const easelDir = v => v.clone().applyAxisAngle(ZAX, -ART.easelRot).normalize();
function placePen() {
  const it = ITEMS[PEN.key], p = PEN.p; if (!it || !p) return;
  const g = it.obj, tip = PEN.at ? PEN.at : paperLocal(PEN.u, PEN.v, PEN.lift);
  // on the paper the tool points into it, tipped up at the back and a little to the side, like a real hand holds it
  const into = PEN.at ? PEN.into : new THREE.Vector3(-.15, 1, .22).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, PEN.axis), into);
  g.quaternion.copy(q); g.position.copy(tip).sub(new THREE.Vector3(0, 0, PEN.tipZ).applyQuaternion(q));
  g.updateMatrixWorld(true);
  // the fingers pinch the tool about a third of the way back from the tip
  const gripLocal = PEN.tipZ + (PEN.backZ - PEN.tipZ) * .3, grip = new THREE.Vector3(0, 0, gripLocal).applyMatrix4(g.matrixWorld);
  const want = into.clone().transformDirection(ART.R.easelG.matrixWorld);
  { const lp = ART.R.easelG.localToWorld(paperLocal(PEN.u, PEN.v, 0)); root.worldToLocal(lp); p.look = lp; }   // eyes on the tip
  if (!p.reach || !p.reach.on) p.reach = { side: PEN.side, on: true, grip: .8, target: grip, want, lean: .06 }; else { p.reach.target = grip; p.reach.want = want; }
}
function penEnd() {
  const p = PEN.p, key = PEN.key; if (!p || !key) return;
  if (p.reach) p.reach.on = false; PEN.at = null;
  const it = ITEMS[key]; it.holder = p; p.holding[PEN.side] = key; COLL.props.attach(it.obj);
  PEN.key = PEN.p = null;
}
// glide the tip to a spot off the paper (room coordinates), pointing along dir, over ms
async function penGo(x, y, z, dir, ms) {
  const a0 = PEN.at ? PEN.at.clone() : paperLocal(PEN.u, PEN.v, PEN.lift), d0 = PEN.at ? PEN.into.clone() : new THREE.Vector3(-.15, 1, .22).normalize();
  const a1 = easelPos(x, y, z), d1 = easelDir(dir), t0 = performance.now(); PEN.at = a0.clone(); PEN.into = d0.clone();
  await new Promise(res => { const step = () => { const k = Math.min(1, (performance.now() - t0) / ms), e = k * k * (3 - 2 * k);
    PEN.at.lerpVectors(a0, a1, e); PEN.into.lerpVectors(d0, d1, e).normalize(); placePen(); k < 1 ? requestAnimationFrame(step) : res(); }; step(); });
}
// glide the tip to (u, v) at a height of lift, over ms
async function penTo(u, v, lift, ms) {
  if (PEN.at) { const a = PEN.at.clone(), b = paperLocal(u, v, lift), t0 = performance.now();          // coming back onto the paper from somewhere else
    await new Promise(res => { const step = () => { const k = Math.min(1, (performance.now() - t0) / ms), e = k * k * (3 - 2 * k); PEN.at.lerpVectors(a, b, e); placePen(); k < 1 ? requestAnimationFrame(step) : res(); }; step(); });
    PEN.at = null; PEN.u = u; PEN.v = v; PEN.lift = lift; placePen(); return; }
  const u0 = PEN.u, v0 = PEN.v, l0 = PEN.lift, t0 = performance.now();
  await new Promise(res => { const step = () => { const k = Math.min(1, (performance.now() - t0) / ms), e = k * k * (3 - 2 * k);
    PEN.u = u0 + (u - u0) * e; PEN.v = v0 + (v - v0) * e; PEN.lift = l0 + (lift - l0) * e; placePen(); k < 1 ? requestAnimationFrame(step) : res(); }; step(); });
}
// where the tip is when stroke s is drawn up to fraction f
function strokePoint(s, f) {
  const pts = s.pts;
  if (s.t === 'dab' || pts.length < 2) return pts[0];
  if (s.t === 'fill') {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = s.marker ? 14 : 16, gap = s.marker ? .6 : .55;
    const rows = Math.ceil((y1 - y0) / (w * gap)) + 1, rf = f * rows, r = Math.min(rows - 1, Math.floor(rf)), a = rf - r, y = y0 + r * w * gap + w * .35 * a;
    const xa = r % 2 ? x1 : x0, xb = r % 2 ? x0 : x1; return [Math.max(x0, Math.min(x1, xa + (xb - xa) * a)), Math.min(y1, y)];
  }
  const total = strokeLen(s) * f; let acc = 0;
  for (let i = 1; i < pts.length; i++) { const A = pts[i - 1], B = pts[i], l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (acc + l >= total) { const k = l ? (total - acc) / l : 0; return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]; } acc += l; }
  return pts[pts.length - 1];
}
// play the strokes out: touch down, draw, lift off, move to the next one
async function drawOut(p, strokes, secsPer = .5, neat = true) {
  const c = ART.R.paperCtx, key = PEN.key;
  for (const s of strokes) {
    const dur = Math.max(.25, secsPer * (s.t === 'fill' ? 2.2 : s.t === 'dab' || s.t === 'splat' ? .12 : strokeLen(s) / 220));
    const [u0, v0] = strokePoint(s, 0);
    if (key && s.t === 'splat') { await penTo(u0 + 20, v0 - 50, .12, 200); await penTo(u0, v0, .05, 90); }     // a flick of the wrist
    else if (key) { await penTo(u0, v0, .035, 260 + Math.random() * 120); await penTo(u0, v0, 0, 110); }       // over to the start, then down onto the paper
    const penSnd = (s.t === 'pencil' || s.marker) && SFX.pencil ? SFX.pencil(dur + .05, s.t === 'pencil' ? .7 : .45, s.t === 'pencil' ? 1 : .85) : null;     // the pencil (or marker) on the paper
    const t0 = performance.now(), snap = ART.R.snap || (ART.R.snap = document.createElement('canvas'));
    snap.width = 384; snap.height = 512; snap.getContext('2d').drawImage(ART.R.paperCv, 0, 0);
    if (s.onStart) s.onStart();
    await new Promise(res => { const step = () => { const f = Math.min(1, (performance.now() - t0) / (dur * 1000));
      c.save(); c.globalCompositeOperation = 'copy'; c.drawImage(snap, 0, 0); c.restore(); c.save(); drawStroke(c, s, f, neat); c.restore(); ART.R.paperTex.needsUpdate = true;
      if (key) { const [u, v] = strokePoint(s, f); PEN.u = u; PEN.v = v; PEN.lift = s.t === 'splat' ? .05 : 0; placePen(); }
      if (f >= 1) res(); else requestAnimationFrame(step); }; step(); });
    if (penSnd) penSnd();
    if (key) await penTo(PEN.u, PEN.v, .03, 120);                                                          // lift off
  }
}
// pick up a tool and draw with it at the easel, then take it back in hand
async function drawWith(p, key, strokes, secsPer, neat, here) {
  if (!here) await stepToPaper(p, p.holding[1] === key ? 1 : -1);
  penStart(p, key); await sleep(450);
  try { await drawOut(p, strokes, secsPer, neat); } finally { await penTo(PEN.u, PEN.v, .08, 250); penEnd(); p.look = null; await sleep(300); }
}
function signArt(who) { const c = ART.R.paperCtx; c.save(); c.font = who === 'Wendell' ? 'italic 20px Georgia, serif' : '900 30px "Comic Sans MS", system-ui'; c.fillStyle = who === 'Wendell' ? '#3B2A5A' : '#2E6FD8'; c.textAlign = 'right'; c.fillText(who === 'Wendell' ? 'W. ' + new Date().getFullYear() : 'GUS!', 368, 498); c.restore(); ART.R.paperTex.needsUpdate = true; }
// ---- teachable lines ----
const ART_TIPS = {
  sketch: ["First, a light pencil sketch. It's a plan, so we know where everything goes.", "Pencil first, lightly. Light lines are easy to change.", "A sketch is like a map for your picture."],
  bigBrush: ["Big brush for the big parts, like the sky.", "Big areas first, with the big brush. Details come last."],
  smallBrush: ["Now the little brush, for the little details.", "Tiny brush, tiny bits. Careful..."],
  marker: ["Markers are bold. You don't need to press hard.", "Put the cap back on every marker, or it dries out!"],
  mix: ["Did you know? Red and yellow make orange!", "Blue and yellow mix to make green.", "Red and blue make purple. Like Wendell's face!"],
  warmCool: ["Reds, oranges and yellows are warm colours. Blues and greens are cool colours.", "Warm colours feel like sunshine. Cool colours feel like water and shade."],
  oops: ["Oops, a drip! ...I'll make it into a little bird.", "That line went wobbly. Now it's a hill!", "A mistake can turn into something new."],
  dry: ["Paint needs time to dry before it goes in the binder, or the pages stick together.", "It's still wet. We'll hang it on the line to dry.", "Patience. Wet paint and binders do not mix."]
};
const LOOK_Q = ["What's going on in this picture?", "What do you see that makes you say that?", "What more can we find?", "How does it make you feel?", "What's your favourite part?"];
// ---- what each of them likes to make ----
const GUS_ART = ['splatter', 'abstract', 'surreal', 'feelings', 'naive', 'sprocket', 'rainbow', 'night'];
const WEN_ART = ['landscape', 'fruit', 'portrait', 'peace', 'fish', 'flowers'];
const ART_STYLE = { splatter: 'splatter', abstract: 'abstract', frame: 'abstract', surreal: 'surreal', feelings: 'expressionist', night: 'expressionist', naive: 'naive', sprocket: 'naive', rainbow: 'naive',
  landscape: 'landscape', fruit: 'still life', flowers: 'still life', fish: 'portrait', portrait: 'portrait', peace: 'architecture' };
// short, true things to say about each kind of art
const STYLE_FACTS = {
  splatter: ['Jackson Pollock is my favourite artist! He laid his canvas on the floor and dripped and flung paint onto it. People called it action painting.', 'Jackson Pollock walked all around his paintings while he dripped the paint. The way he moved is part of the picture!'],
  abstract: ["Abstract art doesn't have to look like anything. It's about colours, shapes and lines.", 'Wassily Kandinsky thought colours were a bit like music. Some colours felt loud to him, and some felt quiet.'],
  surreal: ["Surreal art is like a dream, where strange things happen together. Salvador Dali painted clocks that look like they're melting!", 'René Magritte painted things like a train coming out of a fireplace. Surreal art makes you look twice.'],
  expressionist: ['Expressionist painters chose colours for how they felt, not for what things really look like.', "Vincent van Gogh painted swirly skies full of feeling. A sky doesn't have to be plain blue!"],
  naive: ['Simple pictures can be wonderful. Henri Rousseau painted jungles, and he never went to one. He used his imagination!', 'Lots of artists like simple, bold shapes. It looks easy, but you have to know what to leave out.'],
  landscape: ['The Group of Seven painted Canada\'s lakes, hills and forests. Tom Thomson painted in Algonquin Park.', 'A landscape painter looks at the land and sky, and paints the far-away hills paler. That makes them look far away.'],
  'still life': ['A still life is a painting of things that keep still, like fruit or flowers. Paul Cézanne painted apples again and again, to really learn to see them.', 'Painters have practised with bowls of fruit for hundreds of years. Fruit is very patient. It never moves.'],
  portrait: ['Artists have painted portraits for hundreds of years, to remember the faces of people they love.', 'Rembrandt painted lots of portraits. He was famous for how he painted light on faces.'],
  architecture: ['Drawing buildings teaches you to see straight lines, shapes and patterns.', 'Painting a building is a way of saying thank you to the people who built it.']
};
// they learn to see each other's kind of art: the watcher asks, the artist explains
const APPRECIATE = {
  wenLearns: [
    ["I must admit, I don't always know what I'm looking at in this kind of painting.", "That's the fun part! You don't look for a thing. You look for how it feels.", 'Then... it feels lively. Like the ByWard Market on a Saturday.', 'Yes! See? You get it!'],
    ['What is it meant to be, Gus?', "It doesn't have to be anything. It's how I feel, put on paper.", 'How you feel... I suppose I can see that. It does look very cheerful.', "Thanks, Wendell. You looked at it really carefully. That's the best thing you can do."],
    ["Why don't you paint things that look like real things?", "Because a camera can already do that! I like painting what's inside my head.", "Hmm. That's a good point. A camera can't take a picture of your imagination.", 'Exactly!']
  ],
  gusLearns: [
    ['Why do you always paint things that look like real things?', 'Because I like to look very carefully. Painting something real helps me really see it.', "Oh! So it's like saying thank you to the thing for being there.", "...That's a lovely way to put it, Gus."],
    ["Doesn't it get boring, painting exactly what you see?", "Never. Every time I look, I notice something new. A shadow, a reflection, a little speck of colour.", "Hmm. Like how the toaster looks a bit orange in the morning?", 'Exactly like that. You have a good eye, Gus.'],
    ['How do you make it look so real?', 'I look at the light. Where it is bright, and where the shadows are.', 'So you paint the light, not just the thing!', "Yes. That's the whole secret of classical painting, really."]
  ]
};
// ---- WATERCOLOUR: a brush that carries water and paint ----
// load: how much paint is on the brush (0 to 1). water: how wet it is. More water = lighter and more see-through
// (a "tea" wash); a brush blotted dry on the towel and then loaded with paint is strong (like "honey").
const BRUSH = { load: 0, water: 0, colour: null };
const wcAlpha = () => Math.max(.08, Math.min(.92, BRUSH.load * .95 / (1 + BRUSH.water * .65)));
const WELLS = ['#E8343B', '#FFD23F', '#2E6FD8', '#3E8F55', '#FF8C1A', '#FFFFFF'];
const hexRGB = h => { const n = parseInt(h.slice(1).padEnd(6, h.slice(1)), 16); return h.length === 4 ? [...h.slice(1)].map(ch => parseInt(ch + ch, 16)) : [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const lum = h => { const [r, g, b] = hexRGB(h); return (r * .3 + g * .59 + b * .11) / 255; };
const cname = h => colourName(...hexRGB(h));
// why this colour: a few honest, child-sized reasons
const COLOUR_WHY = {
  blue: ['Blue, for the sky. Blue is a cool, calm colour.', 'I picked blue. It makes me think of water and fresh air.'],
  turquoise: ['A bit of turquoise. Blue with a little green in it, like a lake.'],
  green: ['Green, for things that grow. Leaves, grass, garden.', 'Green is what you get from blue and yellow together.'],
  yellow: ['Yellow first, because it is the lightest colour. Light colours go first in watercolour.', 'Yellow, for sunshine. It makes the whole picture feel happy.'],
  orange: ['Orange is a warm colour, like a cozy fire.', 'Orange! Red and yellow, mixed together.'],
  red: ['Red, nice and bold, so it really stands out.', 'A little red. Red catches your eye first.'],
  'dark red': ['A deep red, for a strong, warm shadow.'],
  pink: ['Pink is just red with lots of water. See how light it goes?'],
  purple: ['Purple. Red and blue together. And Wendell\'s favourite.'],
  brown: ['Brown, for earth and wood. It feels solid and steady.'],
  olive: ['A soft olive green, for a shady leafy bit.'],
  grey: ['Grey, for something quiet in the background.'],
  black: ['Now the darkest bits, for the little details. Darks go last.']
};
const WC_TIPS = {
  lightToDark: ["In watercolour, we paint light colours first and dark colours last. You can always add more dark, but it's very hard to take it away.", 'Light to dark. That is the golden rule of watercolour.'],
  water: ['More water makes the colour lighter, like weak tea. Less water makes it strong, like honey.', 'See? A wetter brush makes a paler colour.'],
  rinse: ['I rinse my brush between colours, so they stay bright and don\'t get muddy.', 'Swish, swish. A clean brush for a new colour.'],
  towel: ['Dab on the towel to squeeze out the extra water. Then the colour will be strong.', 'A dry brush plus fresh paint makes a nice bold colour.'],
  white: ["In watercolour we don't need white paint. We just leave the paper white!"],
  glow: ['Watercolour is see-through, so the white paper shines through it and makes it glow.', 'Look, the colours underneath still show through. That is called glazing.'],
  dries: ['Watercolour dries a little lighter than it looks when it is wet.'],
  process: ["Hmm, I was going to make this part darker. But I like it light. I'll keep it.", "Sometimes I step back and look at the whole picture, to see what it needs next.", "My first idea was different. Ideas change as you go, and that's okay.", "I'm leaving a little white here, so it looks like it's shining.", "I wonder what this would look like with more water. Let's try!", "Every picture starts as an idea, then you try it, then you change things as you go."],
  calm: ["Just a gentle touch. Let the brush do the work.", "No hurry. Painting isn't a race.", "There are no mistakes here. Only happy surprises.", "This is your picture. You can make it any way you like.", "Isn't it lovely watching the colour spread out?", "Just a little wiggle of the brush, and there's a happy little bush."]
};
// the artist's smock: one each, hanging on the wall beside the cart
function smockMaterial(p) {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
  c.fillStyle = p === GUS ? '#E9DFC6' : '#DDE6EE'; c.fillRect(0, 0, S, S); if (typeof clothWeave === 'function') clothWeave(c, S);
  let k = p === GUS ? 41 : 9; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < (p === GUS ? 70 : 22); i++) { c.globalAlpha = .55 + rnd() * .3; c.fillStyle = WELLS[Math.floor(rnd() * 5)]; const x = rnd() * S, y = rnd() * S, r = 1.5 + rnd() * (p === GUS ? 6 : 3.5); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(x + (rnd() - .5) * r * 4, y + (rnd() - .5) * r * 4, r * .3, 0, 7); c.fill(); } }
  c.globalAlpha = 1;
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1.5);
  return new THREE.MeshStandardMaterial({ map: t, roughness: 1, side: THREE.DoubleSide });
}
function smockGeometry(s) {
  const R = s.torsoR, T = s.torso, top = T - R, prof = z => z > top ? Math.sqrt(Math.max(0, R * R - (z - top) ** 2)) : z < R ? Math.sqrt(Math.max(0, R * R - (R - z) ** 2)) : R;
  const pts = [new THREE.Vector2(prof(R * .4) * 1.07 + .035, R * .15)];
  for (let i = 0; i <= 18; i++) { const z = R * .4 + (T - .015 - R * .4) * i / 18; pts.push(new THREE.Vector2(Math.max(prof(z) * 1.06 + .01, s.neckR * 1.4), z)); }
  const g = new THREE.LatheGeometry(pts, 40); g.rotateX(Math.PI / 2); g.scale(s.torsoScale[0], s.torsoScale[1], 1); g.computeVertexNormals(); return g;
}
function makeSmock(p) {
  if (p.smock) return p.smock;
  const s = p.s, m = smockMaterial(p), geo = smockGeometry(s), wear = new THREE.Group();
  wear.add(new THREE.Mesh(geo, m));
  // a front pocket with a paintbrush peeking out
  const pz = s.torso * .42, py = -(s.torsoR * s.torsoScale[1] * 1.06 + .013);
  const pk = new THREE.Mesh(new THREE.BoxGeometry(s.torsoR * .8, .006, s.torso * .18), m); pk.position.set(s.torsoR * .25, py, pz); wear.add(pk);
  const br = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .1, 6), M.BrushHandle || M.Walnut); br.rotation.x = Math.PI / 2; br.rotation.y = .3; br.position.set(s.torsoR * .32, py + .002, pz + .08); wear.add(br);
  wear.traverse(o => { if (o.isMesh) o.castShadow = true; }); wear.visible = false; p.torso.add(wear);
  // short sleeves over the upper arms
  const sleeves = [-1, 1].map(side => { const sl = new THREE.Mesh(new THREE.CylinderGeometry(s.armR * 1.25, s.armR * 1.4, s.upper * .45, 16, 1, true), m); sl.rotation.x = Math.PI / 2; sl.position.z = -s.upper * .24; sl.visible = false; p.arm[side].sh.add(sl);
    // a rounded top over the shoulder, closing the sleeve
    const capG = new THREE.SphereGeometry(s.armR * 1.25, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2); capG.rotateX(Math.PI / 2);
    const cap = new THREE.Mesh(capG, m); cap.position.z = -s.upper * .24 + s.upper * .225; cap.scale.z = 1.1; cap.castShadow = true; sl.add(cap); cap.rotation.x = -Math.PI / 2; cap.position.set(0, s.upper * .225, 0);
    return sl; });
  // and the same smock, folded flat, hanging on its hook
  const hx = ART.hooks[p === WEN ? 0 : 1], hang = new THREE.Mesh(geo, m); hang.scale.set(1, .32, 1); hang.rotation.z = 0; hang.position.set(hx, ART.hookY - .1 - s.torsoR * .3, 1.36 - s.torso); hang.castShadow = true; COLL.bedroom.add(hang);
  return p.smock = { wear, sleeves, hang };
}
async function smockOn(p, on, say) {
  const S = makeSmock(p), hx = ART.hooks[p === WEN ? 0 : 1];
  await p.walkPath([[hx, 3.3]]); p.faceToward(hx, 3.9); await sleep(250);
  p.play('reach'); await sleep(450); SFX.click && SFX.click();
  if (on) {
    S.hang.visible = false; S.wear.visible = true; S.sleeves.forEach(x => x.visible = true); if (p.cravat) p.cravat.visible = false;
    const t0 = performance.now(); await new Promise(res => { const st = () => { const k = Math.min(1, (performance.now() - t0) / 600); S.wear.position.z = (1 - k) * (1 - k) * .35; k < 1 ? requestAnimationFrame(st) : res(); }; st(); });   // pulled on over the head
  } else {
    const t0 = performance.now(); await new Promise(res => { const st = () => { const k = Math.min(1, (performance.now() - t0) / 500); S.wear.position.z = k * k * .35; k < 1 ? requestAnimationFrame(st) : res(); }; st(); });
    S.wear.visible = false; S.wear.position.z = 0; S.sleeves.forEach(x => x.visible = false); if (p.cravat) p.cravat.visible = true; S.hang.visible = true;
  }
  await sleep(300);
}
// the camera follows the action round the Art Corner: to the cart for supplies, to the hooks for smocks, back to the paper
const ART_CAMS = { cart: [[5.0, 3.4, 1.45], [4.95, 2.45, .85]], hooks: [[5.45, 2.0, 1.8], [5.28, 3.55, 1.0]] };
function artPan(k) { SHOW.camLock = true; const c = ART_CAMS[k]; DIRECTOR.set(V(...c[0]), V(...c[1]), false); }
function easelPan() { const [ex, ey] = ART.easel; SHOW.camLock = true; DIRECTOR.set(V(5.65, 1.1, 1.3), V(ex, ey, 1.0), false); }
// take the brush to the cart, and use the water jar, the palette or the towel
async function atCart(p, key, jobs) {
  artPan('cart');
  const sp = ART.cartSpot; await p.walkPath([sp]); p.faceToward(ART.cart[0], ART.cart[1]); await sleep(200);
  const [jx, jy, jz] = ART.jar, [tx, ty, tz] = ART.towel, pal = ITEMS.palette.obj, down = new THREE.Vector3(-.25, 0, -1), V0 = (x, y, z) => new THREE.Vector3(x, y, z);
  PEN.atStart = [[jx, jy, jz + .12], down]; penStart(p, key); await sleep(300);
  for (const j of jobs) {
    if (j.do === 'rinse' || j.do === 'dip') {
      await penGo(jx, jy, jz + .06, down, 300); await penGo(jx, jy, jz - .025, down, 220); SFX.splash && SFX.splash();
      if (j.do === 'rinse') { for (let i = 0; i < 4; i++) await penGo(jx + (i % 2 ? .015 : -.015), jy + (i % 2 ? -.01 : .01), jz - .025, down, 140); BRUSH.load = 0; BRUSH.water = 2; BRUSH.colour = null; }
      else BRUSH.water += 1;
      await penGo(jx, jy, jz + .07, down, 220);
    } else if (j.do === 'towel') {
      await penGo(tx, ty + .03, tz + .05, down, 300); await penGo(tx, ty + .03, tz + .005, down, 160); await penGo(tx, ty - .03, tz + .005, down, 260);
      BRUSH.water = 0; BRUSH.load = 0; await penGo(tx, ty - .03, tz + .06, down, 200);
    } else if (j.do === 'paint') {
      pal.updateWorldMatrix(true, false); const w = pal.localToWorld(V0(-.065 + (j.well % 3) * .065, j.well < 3 ? -.03 : .03, .017)); root.worldToLocal(w);
      await penGo(w.x, w.y, w.z + .06, down, 320); await penGo(w.x, w.y, w.z + .004, down, 180);
      for (let i = 0; i < 3; i++) await penGo(w.x + (i % 2 ? .008 : -.008), w.y, w.z + .004, down, 120);              // swirl it in the paint
      BRUSH.load = 1; BRUSH.colour = j.colour; await penGo(w.x, w.y, w.z + .07, down, 220);
    }
    if (j.say) await j.say();
  }
  await penGo(jx - .05, jy - .1, jz + .2, down, 250); penEnd(); await sleep(150);
}
// the whole watercolour painting: light to dark, rinsing and loading as it goes, talking as it paints
async function paintWatercolour(painter, strokes, neat, say, helperName) {
  const pname = painter.name, talk = { busy: null };
  const chat = (text, e = 'happy') => { if (talk.busy) return; talk.busy = say(pname, text, { e }).finally(() => talk.busy = null); };
  const used = new Set(), once = (k, list) => { if (used.has(k)) return null; used.add(k); return pickR(list); };
  // each wash leaves room for the shapes that sit on top of it in the plan (painting around them)
  strokes.forEach((s, i) => { if (s.t === 'fill') s.holes = strokes.slice(i + 1).filter(o => o.t === 'fill' && o.pts.length > 2).map(o => o.pts); });
  // leave the white parts as white paper
  const whites = strokes.filter(s => lum(s.c) > .93), col = strokes.filter(s => lum(s.c) <= .93);
  if (whites.length) await say(pname, WC_TIPS.white[0], { e: 'thinking' });
  // group by colour, lightest first
  const groups = []; for (const s of col) { let g = groups.find(g => g.c === s.c); if (!g) groups.push(g = { c: s.c, list: [] }); g.list.push(s); }
  groups.sort((a, b) => lum(b.c) - lum(a.c));
  await say(pname, pickR(WC_TIPS.lightToDark), { e: 'thinking' });
  let brush = null; BRUSH.load = 0; BRUSH.water = 0; BRUSH.colour = null;
  for (const [gi, g] of groups.entries()) {
    const fills = g.list.filter(s => s.t !== 'line'), lines = g.list.filter(s => s.t === 'line');
    for (const [kind, list] of [['big', fills], ['small', lines]]) {
      if (!list.length) continue;
      const want = kind === 'big' ? 'brush_big' : 'brush_small', strong = kind === 'small' || lum(g.c) < .35 || list.some(s => s.t === 'splat');   // splatters want lots of paint
      const well = WELLS.slice(0, 5).map((w, i) => [i, hexRGB(w).reduce((t, v, k) => t + (v - hexRGB(g.c)[k]) ** 2, 0)]).sort((a, b) => a[1] - b[1])[0][0];
      // at the cart: swap brushes if needed, rinse, then towel (for strong colour) and paint, and a dip of water for a light wash
      if (brush !== want) { await stepAway(painter); if (brush) painter.putBack(brush); painter.take(want, 1); painter.toRight(want); brush = want; }
      const jobs = [];
      if (BRUSH.colour !== g.c) jobs.push({ do: 'rinse', say: () => once('rinse', WC_TIPS.rinse) ? say(pname, pickR(WC_TIPS.rinse), { e: 'happy' }) : null });
      if (strong) jobs.push({ do: 'towel', say: () => once('towel', WC_TIPS.towel) ? say(pname, pickR(WC_TIPS.towel), { e: 'thinking' }) : null });
      jobs.push({ do: 'paint', well, colour: g.c, say: () => BRUSH.colour === g.c && gi > 0 && kind === 'small' ? null : say(pname, pickR(COLOUR_WHY[cname(g.c)] || ['A colour I like the look of.']), { e: 'happy' }) });
      if (!strong) jobs.push({ do: 'dip', say: () => once('water', WC_TIPS.water) ? say(pname, pickR(WC_TIPS.water), { e: 'thinking' }) : null });
      await atCart(painter, brush, jobs);
      // to the paper: each stroke takes its strength from the brush right now, and uses up some paint
      await stepToPaper(painter, 1);
      const queue = [];
      for (const s of list) {
        if (BRUSH.load < (neat ? .3 : .12)) {                                      // out of paint: back to the palette
          if (queue.length) { await drawWith(painter, brush, queue.splice(0), .5, neat, true); }
          if (!neat) await say(pname, "It's getting so pale! Oh, I need more paint on my brush.", { e: 'silly' });
          await atCart(painter, brush, [{ do: 'paint', well, colour: g.c }, ...(strong ? [] : [{ do: 'dip' }])]); await stepToPaper(painter, 1);
        }
        s.wc = true; s.alpha = wcAlpha(); s.dry = s.t === 'line' && BRUSH.water === 0 && BRUSH.load < .5; BRUSH.load -= s.t === 'fill' ? .3 : .12; BRUSH.water = Math.max(0, BRUSH.water - .2);
        queue.push(s);
      }
      // talk while painting, now and then
      const n = queue.length; queue.forEach((s, i) => { if (i === Math.floor(n / 2)) s.onStart = () => { const r = Math.random(); chat(r < .3 ? pickR(WC_TIPS.calm) : r < .55 ? pickR(WC_TIPS.process) : r < .75 ? (once('glow', WC_TIPS.glow) || pickR(WC_TIPS.calm)) : (once('dries', WC_TIPS.dries) || pickR(WC_TIPS.calm))); }; });
      await drawWith(painter, brush, queue, .5, neat, true);
      if (talk.busy) await talk.busy;
    }
  }
  return brush;
}
async function stepAway(p) { artPan('cart'); await p.walkPath([ART.cartSpot]); }
// clean up: every brush gets rinsed and blotted, then laid back on the cart
async function cleanBrushes(p, held, say, helperName) {
  const pname = p.name;
  await say(pname, pickR(["Now the important part. Cleaning up!", "All done painting. Time to clean my brushes."]), { e: 'happy' });
  for (const key of ['brush_big', 'brush_small']) {
    if (held !== key) { if (held) p.putBack(held); p.take(key, 1); p.toRight(key); held = key; }
    await atCart(p, key, [{ do: 'rinse' }, { do: 'rinse' }, { do: 'towel' }]);
    p.play('reach'); await sleep(350); p.putBack(key); held = null;
    if (key === 'brush_big') await say(pname, pickR(["If paint dries in the bristles, the brush goes stiff and scratchy. So we wash it every time.", 'Rinse, blot, and lay it down to dry. Then it will be ready for next time.']), { e: 'thinking' });
  }
  await say(helperName, pickR(['Cleaning up is part of making art.', 'A tidy art corner is a happy art corner.', 'Well done. You remembered to clean up without being asked!']), { e: 'happy' });
}
// ---- the art session ----
async function artTime() {
  const S = SHOW, say = async (who, text, extra = {}) => { const L = guardLine({ who, say: text, ...extra }, null); if (L) await performLine(L); };
  const cam = (pos, look) => { S.camLock = true; DIRECTOR.set(V(...pos), V(...look), false); };
  const wideCam = () => cam([6.75, 2.95, 1.6], [4.85, 1.4, 1.05]), frameCam = () => cam([5.75, 1.55, 1.42], [4.57, 1.0, 1.5]), easelCam = () => { const [ex, ey] = ART.easel; cam([5.65, 1.1, 1.3], [ex, ey, 1.0]); };
  const walkTo = async (p, xy) => { await goTo(p, 'bMid'); await p.walkPath([xy]); };
  diag('Puttering Time: the Art Corner');
  SHOW.putterNote = { frame: false };                 // filled in as things really happen, for the song at the end
  await say('Gus', pickR(['Puttering at the Art Corner? Please?', "Wendell! I want to make something. Art Corner?", 'Let\'s make some art!']), { e: 'excited' });
  await say('Wendell', pickR(['Splendid. Smocks on, imaginations ready.', 'The Art Corner is open.', `Yes. I love a quiet ${partOfDay()} of art.`]), { e: 'happy' });
  // everything in its right place before any art begins
  if (WEN.held() || GUS.held()) await Promise.all([putAwayHeld(WEN), sleep(400).then(() => putAwayHeld(GUS))]);
  await Promise.all([walkTo(GUS, ART.helper), walkTo(WEN, ART.frameSpot)]);
  wideCam();
  // 1) a painting left to dry last time goes into the binder, if it's dry now
  if (MEM.drying) {
    const mins = (Date.now() - MEM.drying.t) / 60000;
    if (mins > 15) { await say('Wendell', 'First things first. Is our painting dry?', { e: 'thinking' }); await walkTo(WEN, [5.15, 2.45]); WEN.faceToward(ART.line.x, 2.2); WEN.play('reach'); await sleep(700);
      ART.R.dry.visible = false; await say('Wendell', 'Dry as toast. Into the binder it goes.', { e: 'happy' });
      const d = MEM.drying; MEM.drying = null; await fileInBinder(WEN, d, say, walkTo, cam); }
    else { await say('Gus', 'Is our painting dry yet?', { e: 'thinking' }); await say('Wendell', pickR(ART_TIPS.dry), { e: 'prim' }); }
  }
  // sometimes they look back through the binder together first
  if ((MEM.gallery || []).filter(g => g.img).length >= 2 && Math.random() < .35) { SHOW.putterNote.binder = true; await browseBinder(say, walkTo, cam); }
  // 2) the Magic Frame
  await walkTo(GUS, [5.25, 1.25]); frameCam();
  await say('Gus', pickR(["Can I press the red button? Please please please?", 'Magic Frame time! I get the button!', 'What will the Magic Frame show us today?']), { e: 'excited' });
  const a = await pressMagicButton(GUS);
  if (!a) {                                                    // nothing to show at all (no internet, nothing kept yet)
    await say('Gus', 'Huh. Nothing happened.', { e: 'confused' }); await say('Wendell', 'The Magic Frame must be having a little nap. We will try it again another day.', { e: 'happy' });
  }
  if (a) {
  SHOW.putterNote.frame = true;
  for (const p of [WEN, GUS]) p.look = V(...ART.frame);
  await say('Gus', pickR(['Ooooh!', 'Whoa. Look at that!', "It's a real painting!"]), { e: 'surprised' });
  await say('Wendell', `It says: ${a.title}${a.artist && a.artist !== 'the Magic Frame' ? `, by ${a.artist.split(/[,(]/)[0].trim()}` : ''}${a.date ? `, from ${a.date}` : ''}.`, { e: 'happy', g: 'read' });
  // looking together, the way museum educators help children look (see artlook.js): only things really in the picture
  for (const l of artTalk(a)) await say(l.who, l.text, { e: l.e });
  // 3) the art book
  { const entry = bookEntry(a);
    await say('Wendell', 'Let\'s look it up in The Big Book of Art.', { e: 'prim' });
    await say('Gus', pickR(["I'll come too!", 'Ooh, the big book! Wait for me!']), { e: 'excited' });
    // to the lounge chair: the book open on Wendell's lap, Gus at the arm of the chair, turned to the very page
    const L = artBookLayout(a), pic = L.length - 2;
    try {
      await refOpen('art', true);
      await say('Wendell', pickR(['Now. Let me find it.', 'The pictures are in order. Let me see...']), { e: 'thinking' });
      await refTurnTo(pic);
      sbCam('spread'); WEN.look = GUS.look = sbAtBook(V(-SBR.W / 2, 0, 0));
      await say('Wendell', pickR([`Here it is. Page ${L[pic].num}. "${(a.title || '').slice(0, 60)}".`, `Page ${L[pic].num}. There it is!`]), { e: 'happy' });
      await say('Gus', pickR(["It's the same picture as the Magic Frame!", 'There it is! In the book!']), { e: 'excited' });
      sbCam('page', 1); const look = sbAtBook(V(SBR.W / 2, 0, 0)); WEN.look = GUS.look = look;
      for (const t of entry) await performLine({ who: 'Wendell', say: t, e: 'happy', scripted: true, reading: true, lookAt: look });
      sbCam('two');
      await say('Gus', pickR(['I never knew that!', 'That book knows everything.', 'Now I like that picture even more.']), { e: 'happy' });
      await refClose();
    } catch (e) { diag('Big Book of Art: ' + e.message); refCleanup(); }
    GUS.look = null;
    S.camLock = false;                                           // follow them back to the Art Corner
    await Promise.all([walkTo(WEN, ART.helper), sleep(400).then(() => walkTo(GUS, [5.25, 1.25]))]);
  }
  }
  // 4) make something
  const painter = Math.random() < .5 ? GUS : WEN, helper = other(painter), pname = painter === WEN ? 'Wendell' : 'Gus', neat = painter === WEN;
  // Gus loves modern and contemporary art; Wendell loves classical art. Sometimes one of them tries the other's kind.
  const subjects = ART_SUBJECTS(), stretch = Math.random() < .28, mineK = painter === GUS ? GUS_ART : WEN_ART, theirK = painter === GUS ? WEN_ART : GUS_ART;
  // a fresh piece, put together from parts and never one already in the binders; now and then Gus borrows the Magic Frame's colours instead
  const frameSig = a ? 'frame|' + (a.title || '').toLowerCase() : '', gen = (!stretch && painter === GUS && a && a.look && Math.random() < .25 && !artSeen().sigs.has(frameSig)) ? null : newArtPiece(painter, stretch);
  let sk = gen ? gen.key : (a && a.look && !artSeen().sigs.has(frameSig)) ? 'frame' : pickR((stretch ? theirK : mineK).filter(k => subjects[k] && k !== (MEM.lastArt || '')));
  const subj = gen ? { name: gen.name, make: () => gen.make() } : subjects[sk], style = gen ? gen.style : ART_STYLE[sk] || 'picture', medium = (style === 'splatter' || Math.random() < .55) ? 'paint' : 'marker';
  MEM.lastArt = sk; Object.assign(SHOW.putterNote, { who: painter === WEN ? 'Wendell' : 'Gus', subj: gen ? gen.short : subj.name, frame: !!a });
  const hn0 = helper === WEN ? 'Wendell' : 'Gus';
  if (stretch) {                                                          // out of their comfort zone, on purpose
    if (painter === GUS) { await say('Gus', pickR(["Today I'm going to try a Wendell kind of picture. A real thing, looking like itself!", "I want to try something new. A classical picture, like Wendell paints."]), { e: 'excited' });
      await say('Wendell', 'Really? What made you want to try that?', { e: 'surprised' });
      await say('Gus', pickR(['You always look so calm when you paint. I want to know how that feels.', "You keep saying how much you learn by looking carefully. I want to learn too."]), { e: 'happy' });
      await say('Wendell', "Then the secret is: look more than you paint. Look, then paint a little, then look again.", { e: 'happy' });
    } else { await say('Wendell', pickR(['I have decided to try something rather daring. Modern art. In the style of Gus.', 'Today, I am going to step out of my comfort zone. Something modern.']), { e: 'prim' });
      await say('Gus', 'WHAT? Wendell! Really?', { e: 'surprised' });
      await say('Wendell', 'You make it look so joyful. I would like to understand it from the inside.', { e: 'happy' });
      await say('Gus', "Okay. Rule number one: there are no rules. Rule number two: have fun with it!", { e: 'excited' }); }
  }
  await say(pname, `I'm going to ${medium === 'paint' ? 'paint' : 'draw'} ${subj.name}!`, { e: 'excited' });
  // talking about the kind of art it is, and learning to see it through the other one's eyes
  const facts = (gen && gen.facts.length ? gen.facts : null) || SUBJECT_FACTS[sk] || STYLE_FACTS[style]; if (facts) await say(stretch ? hn0 : pname, pickR(facts), { e: 'happy' });
  if (!stretch && Math.random() < .7) { const ex = pickR(APPRECIATE[painter === GUS ? 'wenLearns' : 'gusLearns']).map(l => l.replace('{S}', style)); for (const [i, line] of ex.entries()) await say(i % 2 ? pname : hn0, line, { e: i % 2 ? 'happy' : 'thinking' }); }
  if (sk === 'frame') await say(helper === WEN ? 'Wendell' : 'Gus', 'Using the colours from the Magic Frame? Artists learn from other artists all the time.', { e: 'happy' });
  // the idea behind it: where it came from, and the plan
  { const hn = helper === WEN ? 'Wendell' : 'Gus', S0 = gen ? gen.short : subj.name;
    await say(hn, pickR(['Ooh. What gave you that idea?', 'How did you think of that?', 'What do you want it to look like?']), { e: 'thinking' });
    const where = gen ? gen.where : sk === 'frame' ? `I liked the colours in "${(a.title || 'that painting').slice(0, 40)}". I want to try them in my own picture.`
      : sk === 'peace' ? 'I love the Peace Tower. When I think of Ottawa, that is what I picture first.'
      : sk === 'fish' ? 'Mr. Fennimore looked so happy this morning. I want to remember that.'
      : sk === 'flowers' ? 'Every time we water the flower box, I notice new colours.'
      : sk === 'sprocket' ? 'Sprocket is the bravest robot I know. He deserves a portrait.'
      : pickR([`I keep thinking about ${S0}. When something sticks in your head, that's a good sign it wants to be a picture.`, `I just looked around and thought, ${S0} would make a lovely picture.`]);
    await say(pname, where, { e: 'happy' });
    await say(pname, pickR([`My plan: big shapes first, then the middle-sized ones, then the little details last.`, `I'm imagining where everything goes. ${S0[0].toUpperCase() + S0.slice(1)} in the middle, with lots of room around it.`, `I want it to feel ${pickR(['calm and sunny', 'cozy', 'bright and cheerful', 'peaceful'])}. So I'll choose colours that feel like that.`]), { e: 'thinking' });
  }
  // a smock first, to keep paint off nice clothes
  artPan('hooks'); await walkTo(painter, [ART.hooks[painter === WEN ? 0 : 1], 3.3]);
  await say(pname, painter === WEN ? pickR(["First, my smock. This cravat is staying perfectly white.", "Smock on. Over the cravat. Not one speck of paint is getting on it."]) : pickR(["Smock time! Paint goes on the smock, not on me.", "My painting smock! It's got paint spots already. That means it's working."]), { e: painter === WEN ? 'prim' : 'excited' });
  await smockOn(painter, true);
  if (painter === WEN) await say('Gus', pickR(['The cravat is safe!', 'Very fancy, Wendell. And very sensible.']), { e: 'happy' });
  await walkTo(painter, ART.painter); painter.faceToward(...ART.easel); easelCam();
  painter.play('reach'); await sleep(600); blankPaper(); ART.R.paper.visible = true; SFX.click();
  await say(pname, 'Fresh paper, clipped on tight.', { e: 'happy' });
  const R = mulberry32(Date.now() % 100000), strokes = subj.make(R, neat ? 4 : 14, a && a.look && a.look.palette, pname);
  // pencil sketch
  if (style === 'splatter') await say(pname, "No pencil sketch for a splatter painting. Splatter is all about moving!", { e: 'excited' });
  painter.take('pencil', 1); painter.toRight('pencil');
  if (style !== 'splatter') await say(pname, pickR(ART_TIPS.sketch), { e: 'thinking' });
  await drawWith(painter, 'pencil', strokes.filter(s => s.t === 'pencil'), .5, neat);
  painter.putBack('pencil');
  // colour: markers, or paint with a big brush then a small one (palette in the other hand)
  const col = strokes.filter(s => s.t !== 'pencil'), big = col.filter(s => s.t !== 'line'), small = col.filter(s => s.t === 'line');
  if (medium === 'marker') { painter.take('marker', 1); painter.toRight('marker'); await say(pname, pickR(ART_TIPS.marker), { e: 'happy' }); big.forEach(s => s.marker = true); await drawWith(painter, 'marker', [...big, ...small], .45, neat); painter.putBack('marker'); }
  else {
    const hn = helper === WEN ? 'Wendell' : 'Gus';
    await say(pname, pickR(['Now the watercolours! Water, paint, and a brush.', 'Watercolour time. The water does half the work.']), { e: 'happy' });
    const held = await paintWatercolour(painter, [...big, ...small], neat, say, hn);
    if (!neat && Math.random() < .5) await say(pname, pickR(ART_TIPS.oops), { e: 'silly', joke: true });
    if (Math.random() < .5) await say(hn, pickR(ART_TIPS.mix), { e: 'happy' });
    await cleanBrushes(painter, held, say, hn);
    await stepToPaper(painter, 1);
  }
  signArt(pname); await say(pname, pname === 'Gus' ? 'And I sign it. Big!' : 'And I sign it, neatly, in the corner.', { e: 'proud' });
  if (stretch) { if (painter === GUS) { await say('Gus', 'That was hard! I had to look SO carefully at everything.', { e: 'thinking' }); await say('Wendell', "And you did. I'm proud of you for trying something new.", { e: 'happy' }); await say('Gus', "I think I get why you like it now. You notice things nobody else notices.", { e: 'happy' }); }
    else { await say('Wendell', 'That was... surprisingly freeing. I may need a little sit-down.', { e: 'surprised' }); await say('Gus', 'Welcome to the modern art club!', { e: 'excited' }); await say('Wendell', "I still love a good landscape. But I understand your paintings better now. They're about how it felt to make them.", { e: 'happy' }); } }
  else await say(pname, pickR(["My favourite part is the colours. If I painted it again, I might try a different sky.", "It didn't turn out exactly like the picture in my head. It turned out like this. And I like this too.", "Next time I want to try more water, and see how soft I can make it.", "I learned something: the light colours really do need to go first."]), { e: 'thinking' });
  painter.__smockOffLater = true;
  await say(helper === WEN ? 'Wendell' : 'Gus', pickR(['I love the colours you chose.', 'Tell me about your picture.', "That's wonderful. I can tell what it is, too!", 'It looks like you had fun making it.']), { e: 'happy' });
  // 5) markers go straight in the binder; paint goes on the drying line first
  const piece = { subject: subj.name, key: sk, by: pname, medium, t: Date.now(), art: a ? a.title : "", style, sig: gen ? gen.sig : sk === 'frame' ? frameSig : sk + '|' + pname, near: gen ? gen.near : null };
  MEM.artSigs = [...(MEM.artSigs || []), piece.sig].slice(-400); if (piece.near) MEM.artNear = [...(MEM.artNear || []), piece.near].slice(-25);
  piece.img = saveArtImage(piece.t, ART.R.paperCv);                         // the picture itself is kept, not just its name
  if (medium === 'paint') {
    // only one painting fits on the line: the last one has had plenty of time, so it goes in the binder first
    if (MEM.drying) { const old = MEM.drying; await say('Wendell', pickR(['Our last painting is dry now. It goes in the binder before this one goes up.', 'First, the old painting comes down. It is dry, so into the binder it goes.']), { e: 'prim' });
      await walkTo(WEN, [5.15, 2.45]); WEN.faceToward(ART.line.x, 2.2); WEN.play('reach'); await sleep(600); ART.R.dry.visible = false; SFX.click();
      MEM.drying = null; await fileInBinder(WEN, old, say, walkTo, cam); }
    await say('Wendell', pickR(ART_TIPS.dry), { e: 'prim' });
    painter.play('reach'); await sleep(500); ART.R.dry.material.map = cloneCanvasTex(ART.R.paperCv); ART.R.dry.material.needsUpdate = true; blankPaper(); ART.R.paper.visible = false;
    await walkTo(painter, [5.15, 2.45]); painter.faceToward(ART.line.x, 2.2); painter.play('reach'); await sleep(600); ART.R.dry.visible = true; SFX.click();
    await say(pname, 'Hanging on the line. Dry soon, painting!', { e: 'happy' }); MEM.drying = piece;
  } else {
    painter.play('reach'); await sleep(500); blankPaper(); ART.R.paper.visible = false;
    await say('Wendell', 'Markers dry right away. Straight into the binder.', { e: 'prim' });
    await fileInBinder(WEN, piece, say, walkTo, cam);
  }
  if (painter.__smockOffLater) { painter.__smockOffLater = false; artPan('hooks'); await walkTo(painter, [ART.hooks[painter === WEN ? 0 : 1], 3.3]); await smockOn(painter, false);
    await say(pname, pickR(['And the smock goes back on its hook, ready for next time.', 'Smock off. Clean clothes underneath!']), { e: 'happy' }); }
  saveMem();
  MEM.log.push({ t: Date.now(), title: 'Puttering Time: the Art Corner', premise: `They ${a ? `looked at "${a.title}" in the Magic Frame and` : "found the Magic Frame napping, and"} ${pname} made a ${medium === 'paint' ? 'painting' : 'marker drawing'} of ${subj.name}` }); saveMem();
  S.camLock = false;
}
// ---- the art binder: every picture made at the easel is kept, image and all ----
const ART_IMG = k => 'wg_artimg_' + k, artImgCache = {};
function saveArtImage(id, cv) {
  const c = document.createElement('canvas'); c.width = 240; c.height = 320; c.getContext('2d').drawImage(cv, 0, 0, 240, 320);
  const url = c.toDataURL('image/jpeg', .72);
  for (let tries = 0; tries < 8; tries++) {
    try { localStorage.setItem(ART_IMG(id), url); return true; }
    catch { const old = (MEM.gallery || []).filter(g => g.img && g.t !== id); if (!old.length) break; const g = old[old.length - 1]; try { localStorage.removeItem(ART_IMG(g.t)); } catch {} g.img = false; }   // full: oldest pages make room
  }
  return false;
}
function artImage(id, onload) {
  if (artImgCache[id]) return artImgCache[id].complete ? artImgCache[id] : null;
  let url = null; try { url = localStorage.getItem(ART_IMG(id)); } catch {} if (!url) return null;
  const im = new Image(); im.onload = () => onload && onload(im); im.src = url; artImgCache[id] = im; return im.complete ? im : null;
}
function loadArtImage(id) { return new Promise(res => { const im = artImage(id, () => res(im2())); const im2 = () => artImgCache[id] || null; if (im) return res(im); if (!artImgCache[id]) return res(null); artImgCache[id].addEventListener('load', () => res(artImgCache[id]), { once: true }); setTimeout(() => res(artImgCache[id] && artImgCache[id].complete ? artImgCache[id] : null), 2000); }); }

// ============================================================================
// THE ART BINDERS. Each holds 20 pictures: 10 real sheets, a picture printed on each side. When one fills up, the next
// volume comes out of the drawer. They stand in a rack on the dresser; to read one, Wendell pulls it out, lays it flat,
// opens the cover and turns the sheets one at a time with his fingers.
// ============================================================================
const BINDER = { per: 20, sheets: 10, keep: 4, W: .31, D: .26, dz: .0018, books: [], rack: { x: 4.745, y0: .735, step: .06, z: .862 },
  read: [4.81, 1.354, .85], stand: [5.25, .95], lectern: [5.12, 1.74], gus: [5.5, 1.25], pool: [] };   // stand: by the rack; lectern: beside the open binder, out of the camera's way
ART.binder = BINDER.read;
const binderVol = () => Math.max(1, ...(MEM.gallery || []).map(g => g.vol || 1));
const volPages = v => (MEM.gallery || []).filter(g => (g.vol || 1) === v).sort((x, y) => x.slot - y.slot);
function binderLabel(ctx, W, H, vol, spine) {
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#2E6FD8'; ctx.lineWidth = 3; ctx.strokeRect(5, 5, W - 10, H - 10); ctx.fillStyle = '#1B2A44'; ctx.textAlign = 'center';
  if (spine) { ctx.font = '700 26px Georgia, serif'; ctx.fillText(`OUR ART  ·  ${vol}`, W / 2, H / 2 + 9); }
  else { ctx.font = '700 24px Georgia, serif'; ctx.fillText('OUR ART', W / 2, 32); ctx.font = 'italic 14px Georgia, serif'; ctx.fillText(`Wendell & Gus  ·  Vol. ${vol}`, W / 2, 52); }
  ctx.textAlign = 'left';
}
// a page with nothing on it yet (ring holes and faint lines)
let BLANK_PAGE = null;
function blankPageTex() {
  if (BLANK_PAGE) return BLANK_PAGE; const { ctx: c, tex } = canvasTex(192, 240); c.fillStyle = '#F6F1E4'; c.fillRect(0, 0, 192, 240);
  c.strokeStyle = '#D9CFB8'; c.lineWidth = 1.5; for (const y of [30, 120, 210]) { c.beginPath(); c.arc(11, y, 5, 0, 7); c.stroke(); }
  tex.needsUpdate = true; return (BLANK_PAGE = tex);
}
// one page side: the picture mounted with photo corners, and a neat label underneath
function drawPageSide(c, g) {
  const W = 384, H = 480; c.fillStyle = '#F6F1E4'; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#D9CFB8'; c.lineWidth = 2; for (const y of [60, 240, 420]) { c.beginPath(); c.arc(22, y, 9, 0, 7); c.stroke(); }
  if (!g) return;
  const im = artImgCache[g.t] && artImgCache[g.t].complete ? artImgCache[g.t] : null, x = 66, y = 28, w = 288, h = 384;
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x + 4, y + 5, w, h);
  if (im) c.drawImage(im, x, y, w, h); else { c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w, h); c.fillStyle = '#8A8170'; c.font = 'italic 20px Georgia, serif'; c.textAlign = 'center'; c.fillText(g.subject, x + w / 2, y + h / 2); c.textAlign = 'left'; }
  for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { c.fillStyle = '#E2D6B8'; c.beginPath(); c.moveTo(cx + (cx === x ? -8 : 8), cy); c.lineTo(cx, cy + (cy === y ? -8 : 8)); c.lineTo(cx + (cx === x ? 22 : -22), cy + (cy === y ? 22 : -22)); c.fill(); }
  const when = new Date(g.t).toLocaleDateString('en-CA', { month: 'long', day: 'numeric', year: 'numeric' });
  c.fillStyle = '#1B2A44'; const T = fitTitle(c, `${g.subject[0].toUpperCase() + g.subject.slice(1)}, by ${g.by}`, 308, px => `italic ${px}px Georgia, serif`, 19, 14, 12); c.font = `italic ${T.px}px Georgia, serif`;
  if (T.lines.length === 1) c.fillText(T.lines[0], x, 440); else { c.fillText(T.lines[0], x, 432); c.fillText(T.lines[1], x, 432 + T.px + 2); }
  c.font = `${T.lines.length === 1 ? 15 : 13}px Georgia, serif`; c.fillStyle = '#5A5446'; c.fillText(`${g.medium === 'paint' ? 'Watercolour' : 'Markers'} · ${when}  ·  page ${g.slot + 1}`, x, T.lines.length === 1 ? 463 : 470);
}
function buildBinders() {
  const blue = mat('BinderBlue', '#2E5FA8', .5), spineM = mat('BinderSpine', '#244C88', .5), paper = mat('BinderPaper', '#F3EEE2', .9);
  for (let i = 0; i < 4; i++) BINDER.pool.push(canvasTex(384, 480));
  // the wooden rack
  const R0 = BINDER.rack, rk = new Part('Binder_Rack', .003), wood = M.Teak || M.Walnut;
  rk.box([R0.x, R0.y0 + .09, R0.z - .006], [.27, .25, .012], wood);
  for (const y of [R0.y0 - .035, R0.y0 + .215]) rk.box([R0.x - .02, y, R0.z + .07], [.2, .012, .14], wood);
  rk.build('bedroom');
  const { W, D, sheets, dz } = BINDER;
  for (let i = 0; i < BINDER.keep; i++) {
    const g = new THREE.Group(); g.name = 'Art_Binder_' + (i + 1);
    const add = (geo, m, pos, parent = g) => { const me = new THREE.Mesh(geo, m); me.position.set(...pos); me.castShadow = true; me.receiveShadow = true; parent.add(me); return me; };
    add(new THREE.BoxGeometry(W, D, .006), blue, [0, 0, .003]);                                    // back cover
    const spine = new THREE.Group(); g.add(spine);                                                   // spine (folds flat when the binder lies open)
    add(new THREE.BoxGeometry(W, .012, .038), spineM, [0, -D / 2 + .006, .019], spine);
    for (const x of [-.09, 0, .09]) { const ring = add(new THREE.TorusGeometry(.012, .0022, 6, 14, Math.PI), M.Brass, [x, -.112, .02]); ring.rotation.set(Math.PI / 2, Math.PI / 2, 0); }
    const { ctx: sc, tex: stex } = canvasTex(256, 40), { ctx: cc, tex: ctex } = canvasTex(256, 64);
    const spineLabel = add(new THREE.PlaneGeometry(.2, .03), new THREE.MeshStandardMaterial({ map: stex, roughness: .6 }), [0, -D / 2 - .0005, .019], spine); spineLabel.rotation.x = Math.PI / 2;
    // the sheets: each one on its own hinge at the rings, a printed side on top and another underneath
    const sh = [];
    for (let k = 0; k < sheets; k++) {
      const h = new THREE.Group(); h.position.set(0, -.112, .008 + (sheets - 1 - k) * dz); g.add(h);
      const geo = new THREE.PlaneGeometry(.236, .29);
      const front = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: blankPageTex(), roughness: .92 })); front.rotation.z = Math.PI / 2; front.position.set(0, .124, .0004); h.add(front);
      const back = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: blankPageTex(), roughness: .92 })); back.rotation.set(Math.PI, 0, Math.PI / 2); back.position.set(0, .124, -.0004); h.add(back);
      const edge = add(new THREE.BoxGeometry(.29, .236, .0006), paper, [0, .124, 0], h); edge.castShadow = false;
      sh.push({ h, front, back, flipped: false });
    }
    // the front cover on its own hinge, with the label
    const ch = new THREE.Group(); ch.position.set(0, -.124, .03); g.add(ch);
    add(new THREE.BoxGeometry(W, D, .006), blue, [0, .128, .003], ch);
    const lab = add(new THREE.PlaneGeometry(.18, .045), new THREE.MeshStandardMaterial({ map: ctex, roughness: .6 }), [0, .128, .0062], ch); lab.rotation.z = Math.PI / 2;
    COLL.props.add(g);
    const b = { i, g, spine, sheets: sh, cover: ch, sc, stex, cc, ctex, vol: 0, spread: 0 };
    b.rackPose = rackPose(i); setPose(b, b.rackPose);
    BINDER.books.push(b);
  }
  regItem('binder', BINDER.books[0].g, "Wendell's labelled art binder");
}
// standing in the rack: spine out toward the room, page tops up
function rackPose(i) {
  const R0 = BINDER.rack, m = new THREE.Matrix4().makeBasis(V(0, 0, -1), V(-1, 0, 0), V(0, 1, 0));
  return { pos: V(R0.x, R0.y0 + i * R0.step - .0175, R0.z + BINDER.W / 2), q: new THREE.Quaternion().setFromRotationMatrix(m) };
}
const readPose = () => ({ pos: V(...BINDER.read), q: new THREE.Quaternion() });
function setPose(b, P) { b.g.position.copy(P.pos); b.g.quaternion.copy(P.q); }
// which binder shows which volume: the newest four volumes, in order along the rack; empty ones stay in the drawer
function syncBinders() {
  const cur = binderVol(), first = Math.max(1, cur - BINDER.keep + 1);
  for (const b of BINDER.books) {
    const vol = first + b.i, show = vol <= cur; b.g.visible = show;
    if (show && b.vol !== vol) { b.vol = vol; binderLabel(b.sc, 256, 40, vol, true); b.stex.needsUpdate = true; binderLabel(b.cc, 256, 64, vol, false); b.ctex.needsUpdate = true; }
  }
}
const bookFor = vol => BINDER.books.find(b => b.vol === vol && b.g.visible);
// put the right printed pages on the sheets around an open spread (s = how many sheets are turned)
function showSpread(b, s) {
  const pages = volPages(b.vol), at = slot => pages.find(g => g.slot === slot && !g.__hide) || null, pool = BINDER.pool, blank = blankPageTex();
  for (const S of b.sheets) { S.front.material.map = blank; S.back.material.map = blank; S.front.material.needsUpdate = S.back.material.needsUpdate = true; }
  const want = [[s - 1, 'back', 2 * (s - 1) + 1], [s, 'front', 2 * s], [s, 'back', 2 * s + 1], [s + 1, 'front', 2 * s + 2]];
  want.forEach(([k, side, slot], n) => { const S = b.sheets[k]; if (!S) return; const P = pool[n]; drawPageSide(P.ctx, at(slot)); P.tex.needsUpdate = true; S[side].material.map = P.tex; S[side].material.needsUpdate = true; });
}
const tween = (ms, f) => new Promise(res => { const t0 = performance.now(); const st = () => { const k = Math.min(1, (performance.now() - t0) / ms), e = k * k * (3 - 2 * k); f(e, k); k < 1 ? requestAnimationFrame(st) : res(); }; st(); });
const sheetZ = (b, k, flipped) => flipped ? .015 + k * BINDER.dz : .008 + (BINDER.sheets - 1 - k) * BINDER.dz;
// the hand follows something in the binder (in binder-local coordinates)
function handOn(p, b, local) { const w = b.g.localToWorld(local.clone()); root.localToWorld(w); if (!p.reach || !p.reach.on) p.reach = { side: 1, on: true, grip: 0, target: w }; else p.reach.target = w; }
function handAt(p, b, obj, local) { const w = obj.localToWorld(local.clone()); if (!p.reach || !p.reach.on) p.reach = { side: 1, on: true, grip: 0, target: w, lean: .12 }; else { p.reach.target = w; p.reach.lean = .12; } }   // barely leaning, so his head stays out of the shot
// out of the rack and flat on the dresser (or back again)
async function binderMove(p, b, out) {
  const A = out ? b.rackPose : readPose(), B = out ? readPose() : b.rackPose, lift = V(.2, 0, .06), mid = (out ? A : B).pos.clone().add(lift);
  handOn(p, b, V(0, -.12, .03)); await sleep(500); p.reach.grip = 1; SFX.click(); await sleep(200);
  await tween(1300, (e, k) => {
    if (out) { if (k < .35) b.g.position.lerpVectors(A.pos, mid, e / Math.max(.35, e)); }
    const u = out ? Math.max(0, (k - .3) / .7) : Math.min(1, k / .7), uu = u * u * (3 - 2 * u);
    if (out) { if (k >= .3) { b.g.position.lerpVectors(mid, B.pos, uu); b.g.position.z += Math.sin(uu * Math.PI) * .05; b.g.quaternion.slerpQuaternions(A.q, B.q, uu); } }
    else { if (k < .7) { b.g.position.lerpVectors(A.pos, mid, uu); b.g.position.z += Math.sin(uu * Math.PI) * .05; b.g.quaternion.slerpQuaternions(A.q, B.q, uu); } else b.g.position.lerpVectors(mid, B.pos, (k - .7) / .3); }
    handOn(p, b, V(0, -.12, .03));
  });
  setPose(b, B); SFX.click(); p.reach.grip = 0; await sleep(200);
}
async function coverOpen(p, b, open) {
  const ch = b.cover, a0 = ch.rotation.x, a1 = open ? Math.PI : 0, z0 = ch.position.z, z1 = open ? .009 : .03;
  if (!open) for (const S of b.sheets) if (S.flipped) { S.flipped = false; }
  const flips = b.sheets.map(S => ({ S, r0: S.h.rotation.x, z0: S.h.position.z }));
  await tween(open ? 750 : 900, e => {
    ch.rotation.x = a0 + (a1 - a0) * e; ch.position.z = z0 + (z1 - z0) * e; b.spine.scale.z = open ? 1 - .85 * e : .15 + .85 * e;
    if (!open) for (const [k, F] of flips.entries()) { F.S.h.rotation.x = F.r0 * (1 - e); F.S.h.position.z = F.z0 + (sheetZ(b, k, false) - F.z0) * e; }
    handAt(p, b, ch, V(.1, .24, .01));
  });
  if (!open) b.spread = 0; SFX.click();
}
// turn one sheet with the fingertips, from the right-hand pile to the left
async function flipSheet(p, b, ms = 900) {
  const k = b.spread, S = b.sheets[k]; if (!S) return false;
  showSpread(b, k);
  handAt(p, b, S.h, V(.06, .232, .004)); await sleep(ms * .35);
  p.reach.grip = 1; SFX.click();
  const z0 = S.h.position.z, z1 = sheetZ(b, k, true);
  await tween(ms, e => { S.h.rotation.x = Math.PI * e; S.h.position.z = z0 + (z1 - z0) * e + Math.sin(e * Math.PI) * .012; handAt(p, b, S.h, V(.06, .232, .004)); });
  S.flipped = true; p.reach.grip = 0; b.spread = k + 1; showSpread(b, b.spread);
  return true;
}
const binderCam = cam => cam([BINDER.read[0] + .17, BINDER.read[1] - .124, 1.33], [BINDER.read[0] - .005, BINDER.read[1] - .124, BINDER.read[2] + .03]);   // straight down onto the open pages
async function openBook(p, b, say, cam) {
  await Promise.all(volPages(b.vol).map(g => g.img ? loadArtImage(g.t) : null));
  p.faceToward(BINDER.rack.x, BINDER.rack.y0 + b.i * BINDER.rack.step); await sleep(250);
  await binderMove(p, b, true); p.reach.on = false;
  await p.walkPath([BINDER.lectern]); p.faceToward(BINDER.read[0], BINDER.read[1] - .05); await sleep(300);   // round to the side of the dresser, like a reading stand
  showSpread(b, 0); binderCam(cam); await coverOpen(p, b, true);
}
async function closeBook(p, b) {
  await coverOpen(p, b, false); p.reach && (p.reach.on = false);
  await p.walkPath([BINDER.stand]); p.faceToward(BINDER.rack.x, BINDER.rack.y0 + b.i * BINDER.rack.step); await sleep(250);
  await binderMove(p, b, false); p.reach && (p.reach.on = false); showSpread(b, 0);
}
function fileGallery(piece) {
  let vol = binderVol(), n = volPages(vol).length;
  if ((MEM.gallery || []).length && n >= BINDER.per) { vol++; n = 0; }
  const entry = { ...piece, filed: Date.now(), vol, slot: n };
  MEM.gallery = [entry, ...(MEM.gallery || []).filter(g => g.t !== piece.t)];
  // only the newest four binders are kept; the oldest goes into storage, pictures and all
  for (const g of MEM.gallery.filter(g => g.vol <= vol - BINDER.keep)) try { localStorage.removeItem(ART_IMG(g.t)); } catch {}
  MEM.gallery = MEM.gallery.filter(g => g.vol > vol - BINDER.keep);
  saveMem(); if (typeof LAPTOP !== 'undefined' && LAPTOP.page === 'binder') drawLaptopPage('binder');
  return entry;
}
// walk to the dresser, take out the binder, turn to the next empty page and put the new picture in
async function fileInBinder(p, piece, say, walkTo, cam) {
  const free = ITEMS.binder && ITEMS.binder.obj.parent === ITEMS.binder.home.parent;
  const before = binderVol(), entry = fileGallery(piece), full = entry.vol > before;
  await walkTo(p, BINDER.stand); p.look = V(...BINDER.read);
  if (full) {
    await say('Wendell', pickR([`Binder ${before} is full! Twenty pictures. Time to start binder ${entry.vol}.`, `That's the last page of binder ${before}. A brand new binder for us!`]), { e: 'excited' });
    p.faceToward(BINDER.rack.x + .1, 1.0); p.play('reach'); await sleep(700); SFX.click();
  }
  syncBinders();
  const b = bookFor(entry.vol);
  if (!free || !b) { p.play('reach'); SFX.click(); await sleep(500); return; }
  // hide the new picture until it goes in
  const hidden = { ...entry }; MEM.gallery = MEM.gallery.map(g => g.t === entry.t ? { ...g, __hide: true } : g);
  await openBook(p, b, say, cam);
  const target = Math.floor((entry.slot + 1) / 2);                 // even slots are a right-hand page, odd ones a left-hand page
  while (b.spread < target) await flipSheet(p, b, b.spread < target - 1 ? 420 : 800);
  MEM.gallery = MEM.gallery.map(g => g.t === entry.t ? hidden : g);
  await loadArtImage(entry.t); await sleep(300); p.play('reach'); SFX.click(); showSpread(b, b.spread);
  await say('Wendell', pickR([`Page ${entry.slot + 1}. A labelled binder, of course!`, 'Labelled, dated and filed. A labelled binder, of course!', 'Every picture we make gets a page. Even the wobbly ones. Especially the wobbly ones.']), { e: 'prim' });
  if (Math.random() < .5) await say(piece.by === 'Gus' ? 'Wendell' : 'Gus', pickR(['It looks even better in the binder.', entry.slot > 12 ? 'Our binder is getting full!' : 'Look how many pages we have already.', 'One day we will have a whole shelf of these.']), { e: 'happy' });
  await closeBook(p, b);
}
// after an interruption: every binder closed and back in the rack
function resetBinders() {
  try { stopBinderJazz(); } catch {}
  for (const b of BINDER.books) { if (ITEMS.binder && ITEMS.binder.obj === b.g && b.g.parent !== ITEMS.binder.home.parent) continue;
    b.cover.rotation.x = 0; b.cover.position.z = .03; b.spine.scale.z = 1; b.sheets.forEach((S, k) => { S.flipped = false; S.h.rotation.x = 0; S.h.position.z = sheetZ(b, k, false); }); b.spread = 0; setPose(b, b.rackPose); }
  MEM.gallery = (MEM.gallery || []).map(g => { if (g.__hide) { const { __hide, ...r } = g; return r; } return g; });
}
// what colour a picture mostly is (ignoring the white paper), for talking about it
function mainColour(im) {
  try { const c = document.createElement('canvas'); c.width = 24; c.height = 32; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 24, 32); const d = x.getImageData(0, 0, 24, 32).data, bins = {};
    for (let i = 0; i < d.length; i += 4) { const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), s = mx - mn; if (s < .18) continue;
      let h = mx === r ? ((g - b) / s) % 6 : mx === g ? (b - r) / s + 2 : (r - g) / s + 4; h = (h * 60 + 360) % 360;
      const n = h < 15 || h >= 340 ? 'red' : h < 40 ? 'orange' : h < 68 ? 'yellow' : h < 160 ? 'green' : h < 195 ? 'turquoise' : h < 255 ? 'blue' : h < 290 ? 'purple' : 'pink'; bins[n] = (bins[n] || 0) + s; }
    const top = Object.entries(bins).sort((p, q) => q[1] - p[1]); return top.length ? top[0][0] : null; } catch { return null; }
}
const pageY = side => BINDER.read[1] - .124 + side * .121;   // centre of the left (-1) or right (+1) page
const pageCam = (cam, side) => cam([BINDER.read[0] + .16, pageY(side), 1.27], [BINDER.read[0] + .01, pageY(side), BINDER.read[2] + .03]);   // the whole page, label and all
// a little conversation about one picture
// some subjects share a style with others but need their own words (a flower box is a still life, but has no apples in it)
const SUBJECT_FACTS = {
  flowers: ['A still life is a picture of things that keep still, like flowers in a vase or a flower box. Claude Monet loved flowers so much, he grew a whole garden to paint.', 'Vincent van Gogh painted sunflowers again and again. Flowers are a wonderful way to practise colour.'],
  fruit: STYLE_FACTS['still life'],
  fish: ['A portrait is a picture of someone special. Pets can have portraits too!', 'Long ago, people had portraits painted of their favourite animals, like dogs, horses and cats.']
};
const SUBJECT_TALK = {
  flowers: ['I looked at the flower box for a long time before I painted a thing.', 'Every petal is a slightly different shape. That is what makes them look alive.'],
  fish: ['Mr. Fennimore would not hold still, so I painted him partly from memory.', 'The bowl was the tricky part. Glass is see-through!']
};
async function talkAbout(g, say) {
  const mn = g.by, other = mn === 'Gus' ? 'Wendell' : 'Gus', S = g.subject, S1 = S[0].toUpperCase() + S.slice(1);
  const days = Math.floor((Date.now() - g.t) / 864e5), when = days < 1 ? 'today' : days < 2 ? 'yesterday' : days < 8 ? `${days} days ago` : 'a while ago';
  const col = artImgCache[g.t] ? mainColour(artImgCache[g.t]) : null;
  await say(other, pickR([`Ooh. ${S1}. You made this one ${when}.`, `Here's your picture of ${S}!`, `I remember this one. ${S1}!`, col ? `Look at all that ${col} in your ${S.replace(/^(the|a|an) /i, '')}.` : `Your ${S.replace(/^(the|a|an) /i, '')}! I like this one.`, `Page ${g.slot + 1}. ${S1}, by ${mn}.`]), { e: 'happy' });
  const ST = { splatter: ['I flicked the brush SO hard on this one. Paint went everywhere.', 'Every drip is where my arm was moving. It is like a dance you can see.'],
    abstract: ['It is not a thing. It is a feeling, made of shapes.', 'I just let the colours talk to each other.'],
    surreal: ['It is a dream picture. Things can be strange in a dream.', 'Everything is a little bit upside down, on purpose.'],
    expressionist: ['I painted how it FELT, not how it looked.', 'The wild colours are the feelings.'],
    naive: ['Simple shapes, bright colours. I like it when a picture smiles at you.', 'I drew it the way a little kid would. That is the fun of it.'],
    landscape: ['Far-away things lighter, close-up things darker. That is how you make a picture look deep.', 'I started with the sky and worked my way down to the ground.'],
    'still life': ['I looked at the fruit bowl for a long time before I painted a thing.', 'The shadows are what make the apples look round.'],
    portrait: ['Eyes go halfway down the head. People always think they go higher.', 'A portrait is about getting to know someone.'],
    architecture: ['Straight lines, careful lines. Buildings like to stand up properly.', 'I used my ruler for the tower. No shame in a ruler.'] };
  const mine = SUBJECT_TALK[g.key] || ST[g.style] || (g.medium === 'paint'
    ? ['I remember the water doing its own thing on that one. I let it.', 'Look how the colours blended where they touched.', 'If I painted it again, I would leave more white paper.']
    : ['Markers are so bright. I still like those colours.', 'I was very careful with the lines on that one.', 'I made that one fast. I like how it feels quick.']);
  await say(mn, pickR(mine), { e: 'thinking' });
  if (Math.random() < .35) await say(other, pickR(['You were really brave with that one.', 'I would hang that on a museum wall.', 'I can tell you had fun.', 'You have gotten so good at this.', 'Could you teach me how you did that?']), { e: 'happy' });
}
// pick a binder, any binder, and turn through the pages together, stopping to look at every picture
async function browseBinder(say, walkTo, cam) {
  syncBinders();
  const vols = [...new Set((MEM.gallery || []).filter(g => g.img).map(g => g.vol || 1))].filter(v => bookFor(v) && volPages(v).length >= 2);
  if (!vols.length || ITEMS.binder.obj.parent !== ITEMS.binder.home.parent) return;
  const vol = pickR(vols), b = bookFor(vol), count = BINDER.books.filter(x => x.g.visible).length;
  await say('Gus', pickR(['Can we look in the art binders first? I want to see our old pictures!', "Wendell, the binders! Let's look at everything we made!"]), { e: 'excited' });
  if (count > 1) { await say('Wendell', `Which one? We have ${count} binders now.`, { e: 'happy' }); await say('Gus', pickR([`Binder ${vol}!`, `Number ${vol}, please!`, `Let's look at binder ${vol}.`]), { e: 'excited' }); }
  else await say('Wendell', pickR(['A splendid idea. Looking back is how we see how much we have grown.', 'Of course. Gently, now. Those pages are precious.']), { e: 'happy' });
  await Promise.all([walkTo(WEN, BINDER.stand), walkTo(GUS, BINDER.gus)]); GUS.faceToward(BINDER.read[0], BINDER.read[1]);
  for (const p of [WEN, GUS]) p.look = V(...BINDER.read);
  try { playBinderJazz(); } catch {}
  try {
    await openBook(WEN, b, say, cam);
    const pages = volPages(vol), last = Math.max(...pages.map(g => g.slot)), MAX = 10; let seen = 0;
    for (let s = 0; 2 * s - 1 <= last; s++) {
      if (s > 0) { binderCam(cam); await sleep(400); if (!(await flipSheet(WEN, b))) break; }
      WEN.reach && (WEN.reach.on = false);
      for (const [slot, side] of [[2 * s - 1, -1], [2 * s, 1]]) {
        const g = pages.find(q => q.slot === slot); if (!g) continue;
        if (seen >= MAX) break;
        pageCam(cam, side); for (const p of [WEN, GUS]) p.look = V(BINDER.read[0], pageY(side), BINDER.read[2]);
        await sleep(2300);                                     // a quiet moment just to look
        await talkAbout(g, say); seen++; await sleep(900);    // and one more look before moving on
      }
      if (seen >= MAX) { binderCam(cam); await say('Wendell', pickR(["Let's save the rest of the pages for another day.", 'There are more, but we can come back to them. They are not going anywhere.']), { e: 'happy' }); break; }
    }
    binderCam(cam);
    await say('Wendell', pickR(['Every page shows us practising. That is how artists grow.', 'Look at all of that. Every picture is a little bit of a day we had.']), { e: 'happy' });
    await closeBook(WEN, b);
  } finally { try { stopBinderJazz(); } catch {} }
}
function restoreDrying() {   // after a reload, the painting on the line is still there
  if (!MEM.drying || !ART.R.dry) return; const im = artImage(MEM.drying.t, im2 => { ART.R.dry.material.map = imgTex(im2); ART.R.dry.material.needsUpdate = true; ART.R.dry.visible = true; });
  if (im) { ART.R.dry.material.map = imgTex(im); ART.R.dry.material.needsUpdate = true; ART.R.dry.visible = true; }
}
function imgTex(im) { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }
function cloneCanvasTex(cv) { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
