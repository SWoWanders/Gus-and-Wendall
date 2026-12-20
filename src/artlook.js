// ============================================================================
// LOOKING AT ART TOGETHER, the way museum educators help children look:
//  - Visual Thinking Strategies (Yenawine & Housen): "What's going on in this picture?" "What do you see that makes you
//    say that?" "What more can we find?" No wrong answers; every idea is backed up by something you can point to.
//  - Project Zero thinking routines (Harvard): See / Think / Wonder; "Looking: Ten Times Two" (look quietly first);
//    "Colours, Shapes, Lines"; "Step Inside" (imagine being in the picture or being the person in it).
//  - The elements and principles of art, in kid words: colour (warm, cool, bright, soft), light and dark (value),
//    line (calm flat lines, tall standing lines, slanting lines that move, curvy lines that flow), shape, texture,
//    space (near and far, the horizon), balance, contrast, emphasis (the focal point, where your eye goes first),
//    pattern, and movement.
// Everything they say about a picture comes from the picture itself: the computer looks at its colours, its light
// and dark, its lines and where things are, and they only talk about what is really there.
// ============================================================================
const GRID9 = ['top left corner', 'top middle', 'top right corner', 'left side', 'middle', 'right side', 'bottom left corner', 'bottom middle', 'bottom right corner'];
function analyseDeep(img) {
  try {
    const W = 72, H = Math.max(24, Math.min(144, Math.round(72 * img.height / img.width))), c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data, N = W * H;
    const L = new Float32Array(N), sat = new Float32Array(N), names = new Array(N);
    let warm = 0, cool = 0, sSum = 0;
    for (let i = 0; i < N; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      L[i] = (.299 * r + .587 * g + .114 * b) / 255; sat[i] = mx ? (mx - mn) / mx : 0; sSum += sat[i]; names[i] = colourName(r, g, b);
      if (sat[i] > .15) { if (r > b + 18) warm++; else if (b > r + 18) cool++; } }
    // how much of each colour, and an accent: a small, strong colour that isn't one of the main ones
    const share = {}; names.forEach(n => share[n] = (share[n] || 0) + 1 / N);
    const ranked = Object.entries(share).sort((a, b) => b[1] - a[1]);
    const main = ranked.slice(0, 3).map(e => e[0]);
    const strong = {}; for (let i = 0; i < N; i++) if (sat[i] > .45 && L[i] > .18 && L[i] < .9) strong[names[i]] = (strong[names[i]] || 0) + 1 / N;
    const accent = Object.entries(strong).filter(([n, s]) => !main.includes(n) && s > .006 && s < .14 && !/grey|black|white|brown|olive/.test(n)).sort((a, b) => b[1] - a[1])[0];
    // light and dark: average, contrast, and where the brightest and darkest parts are
    let mean = 0; for (let i = 0; i < N; i++) mean += L[i]; mean /= N; let v = 0; for (let i = 0; i < N; i++) v += (L[i] - mean) ** 2; const contrast = Math.sqrt(v / N);
    const cell = Array.from({ length: 9 }, () => [0, 0]); for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) { const k = Math.min(2, Math.floor(y / H * 3)) * 3 + Math.min(2, Math.floor(xx / W * 3)); cell[k][0] += L[y * W + xx]; cell[k][1]++; }
    const cl = cell.map(q => q[0] / q[1]), bi = cl.indexOf(Math.max(...cl)), di = cl.indexOf(Math.min(...cl));
    // lines: which way the edges run, and how busy the picture is
    let hz = 0, vt = 0, dg = 0, edges = 0; const rowE = new Float32Array(H), rowCols = new Float32Array(H);
    for (let y = 1; y < H - 1; y++) for (let xx = 1; xx < W - 1; xx++) { const i = y * W + xx;
      const gx = L[i + 1] - L[i - 1] + .5 * (L[i - W + 1] - L[i - W - 1] + L[i + W + 1] - L[i + W - 1]), gy = L[i + W] - L[i - W] + .5 * (L[i + W - 1] - L[i - W - 1] + L[i + W + 1] - L[i - W + 1]);
      const m = Math.hypot(gx, gy); if (m < .12) continue; edges++; const a = Math.abs(Math.atan2(gy, gx)) * 180 / Math.PI;    // a = direction of change; a line runs across it
      if (a > 67 && a < 113) { hz += m; rowE[y] += m; if (Math.abs(gy) > .15) rowCols[y]++; } else if (a < 23 || a > 157) vt += m; else dg += m; }
    const tot = hz + vt + dg + 1e-6, busy = edges / N;
    const lines = hz / tot > .45 ? 'flat' : vt / tot > .45 ? 'tall' : dg / tot > .45 ? 'slanting' : 'curvy';
    // a horizon: one row where light changes right across the picture
    let hy = -1, best = 0; for (let y = Math.floor(H * .15); y < H * .85; y++) { const f = (rowCols[y] + (rowCols[y - 1] || 0) + (rowCols[y + 1] || 0)) / W; if (f > best) { best = f; hy = y; } }
    const horizon = best > .45 ? hy / H : null;
    // balance: is one side the mirror of the other? which side is darker ("heavier")?
    let sym = 0, lw = 0, rw = 0; for (let y = 0; y < H; y++) for (let xx = 0; xx < W / 2; xx++) { const a = L[y * W + xx], b = L[y * W + W - 1 - xx]; sym += Math.abs(a - b); lw += 1 - a; rw += 1 - b; }
    sym = 1 - sym / (N / 2) * 2.5;
    // the colours at the top and at the bottom
    const band = (y0, y1) => { const s = {}; for (let y = Math.floor(y0 * H); y < y1 * H; y++) for (let xx = 0; xx < W; xx++) { const n = names[y * W + xx]; s[n] = (s[n] || 0) + 1; } return Object.entries(s).sort((a, b) => b[1] - a[1])[0][0]; };
    return { share: Object.fromEntries(ranked.slice(0, 6)), main, accent: accent ? accent[0] : null, warm: warm > cool * 1.3 && warm > N * .12, cool: cool > warm * 1.3 && cool > N * .12,
      vivid: sSum / N > .42, soft: sSum / N < .2, mean, contrast, bright: GRID9[bi], dark: GRID9[di], brightCell: bi, darkCell: di, lines, hz: hz / tot, vt: vt / tot, dg: dg / tot,
      busy: busy > .3 ? 'busy' : busy < .1 ? 'simple' : 'medium', horizon, sym, heavy: lw > rw * 1.12 ? 'left' : rw > lw * 1.12 ? 'right' : null, top: band(0, .25), bottom: band(.75, 1), portrait: img.height > img.width * 1.15, wide: img.width > img.height * 1.35 };
  } catch (e) { return null; }
}
// what kind of picture it is, from its title, its medium and what the museum says about it
const GENRES = [
  ['portrait', /portrait|self-portrait|\bmadame\b|\bmrs?\.?\b|\bmiss\b|\bboy\b|\bgirl\b|\bwoman\b|\bman\b|\bchild\b|\bhead\b|\blady\b|\bmother\b|\bsister\b|\bdaughter\b|\bson\b|\bfather\b|\bwife\b|actor|dancer|young|\bold\b/i],
  ['interior', /bedroom|room|interior|kitchen|studio|parlou?r|salon|library|corridor/i],
  ['still life', /still life|flowers|bouquet|vase|fruit|apples|peaches|pears|grapes|lemons|roses|lilies|peonies|chrysanthemums|basket|table|teapot|jug/i],
  ['animals', /horse|dog|cat|cow|sheep|bird|birds|duck|owl|deer|lion|tiger|rabbit|hare|goat|fish|insect|butterfly|parrot|heron|crane|monkey|elephant/i],
  ['water', /sea|ocean|beach|shore|coast|harbou?r|river|lake|pond|wave|waves|boat|boats|ship|sail|canal|bridge|water|seine|thames|venice|bay|cove/i],
  ['night', /night|moon|moonlight|evening|dusk|nocturne|stars|twilight/i],
  ['weather', /snow|winter|rain|rainy|storm|fog|mist|wind|frost|ice/i],
  ['city', /street|city|paris|london|new york|square|boulevard|church|cathedral|tower|house|houses|village|town|building|palace|castle|temple|market|cafe|rooftops|ruins/i],
  ['landscape', /landscape|field|fields|hill|hills|mountain|mountains|valley|forest|wood|woods|trees|garden|meadow|path|road|countryside|farm|haystack|wheat|view|sunset|sunrise|spring|summer|autumn|fall/i],
  ['abstract', /composition|improvisation|abstract|untitled|study in|rhythm|shapes|lines/i]
];
function guessGenres(a) { const g = GENRES.filter(([, re]) => re.test(a.title || '')).map(e => e[0]); if (g.length) return g;
  // nothing in the title: count the clues in what the museum says about it (an animal mentioned once doesn't make it an animal picture)
  const t = (a.about || '').slice(0, 400), sc = GENRES.map(([k, re]) => [k, (t.match(new RegExp(re.source, 'gi')) || []).length * (k === 'animals' ? .5 : 1)]).filter(e => e[1] >= 1).sort((p, q) => q[1] - p[1]);
  return sc.length ? sc.map(e => e[0]) : ['picture']; }
// the medium, explained the way you'd explain it to a child
const MEDIA = [
  [/woodblock|woodcut|wood engraving/i, 'a woodblock print', 'The artist carved a picture into a block of wood, rolled ink onto it, and pressed paper on top. For a colour print, there is a different block for every colour!'],
  [/etching|engraving|drypoint|aquatint/i, 'an etching', 'An etching starts as a metal plate. The artist scratches lines into it, ink fills the lines, and a big press squeezes the picture onto paper. So the lines are tiny grooves of ink.'],
  [/lithograph/i, 'a lithograph', 'A lithograph is a print made by drawing with a greasy crayon on a flat stone. The ink sticks to the greasy drawing and nowhere else. Clever!'],
  [/screenprint|silkscreen/i, 'a screen print', 'A screen print is made by pushing ink through a fine mesh screen, one colour at a time.'],
  [/photograph|gelatin silver|albumen|daguerreotype|platinum print/i, 'a photograph', 'This is a photograph, made with a camera and light, not with paint at all.'],
  [/^oil|oil on|in oil/i, 'an oil painting', 'Oil paint is colour mixed with oil. It dries slowly, so the painter can blend it and go back over it for days. It can be thick enough to leave bumps you could see from the side.'],
  [/tempera/i, 'a tempera painting', 'Tempera is paint made with egg yolk! It dries fast, so painters build it up with lots of tiny, careful strokes.'],
  [/gouache|opaque watercolou?r/i, 'a gouache painting', 'Gouache is like watercolour, but thicker, so you cannot see the paper through it. It dries flat and smooth, like a poster.'],
  [/watercolou?r/i, 'a watercolour', 'Watercolour is see-through paint, a bit like ours! The white parts are often just the paper, left unpainted on purpose.'],
  [/pastel/i, 'a pastel drawing', 'Pastels are sticks of pure colour, a bit like soft chalk. You can smudge them with a finger to blend them.'],
  [/charcoal/i, 'a charcoal drawing', 'Charcoal is burnt wood! It makes soft, dark, smudgy marks, so it is wonderful for shadows.'],
  [/graphite|pencil/i, 'a pencil drawing', 'This was drawn with graphite, the same stuff that is inside a pencil.'],
  [/ink|brush and/i, 'an ink drawing', 'Ink can be drawn with a pen for thin lines, or a brush for thick ones. Once it is down, it is down: no rubbing out!'],
  [/acrylic/i, 'an acrylic painting', 'Acrylic paint is a kind of plastic paint. It dries quickly and stays bright.'],
  [/mosaic/i, 'a mosaic', 'A mosaic is a picture made of lots of little coloured pieces of stone or glass, fitted together like a puzzle.'],
  [/textile|silk|embroider|tapestry|cotton|wool/i, 'a textile', 'This picture is made of cloth and thread. Someone wove or stitched every bit of it!']
];
const mediumOf = a => { const m = String(a.medium || ''); for (const [re, name, how] of MEDIA) if (re.test(m)) return { name, how }; return null; };
const MUSEUM_BY_KEY = { aic: 'the Art Institute of Chicago', nga: 'the National Gallery of Art in Washington', met: 'the Metropolitan Museum of Art in New York', cma: 'the Cleveland Museum of Art', rijks: 'the Rijksmuseum in Amsterdam', smk: 'the National Gallery of Denmark', yale: 'the Yale Center for British Art', harvard: 'the Harvard Art Museums', smith: 'the Smithsonian' };
const museumOf = a => { const k = String(a.key || '').split(':')[0]; return MUSEUM_BY_KEY[k] || (a.source && !/our own|folder|picker/i.test(a.source) ? a.source : null); };
const GENRE_FACTS = {
  portrait: 'A portrait is a picture of a person. Before cameras, a painted portrait was the only way to remember what someone looked like.',
  'still life': 'A still life is a picture of things that keep still, like flowers, fruit and dishes. Painters set them up and look and look.',
  animals: 'Artists have been drawing animals for a very, very long time. The oldest pictures ever found, painted on cave walls, are of animals!',
  water: 'Water is one of the hardest things to paint. It has no colour of its own: it shows the sky above it and the things around it.',
  night: 'To paint the night, artists use lots of dark blues and purples, and make the few lights really count.',
  weather: 'Some painters stood out in the cold and the rain to paint the weather just as it was.',
  city: 'Painters of cities love the straight lines of buildings, and all the busy little people in the streets.',
  interior: 'A picture of the inside of a room is called an interior. You can learn a lot about people from their rooms!',
  landscape: 'A landscape is a picture of the land and the sky. Things far away are painted paler and bluer, so they look far away.',
  abstract: "Abstract art doesn't try to look like a thing. It is about colours, shapes and lines, and how they make you feel.",
  picture: 'Every picture is made of the same building blocks: colours, lines, shapes, light and dark.'
};
// the entry in The Big Book of Art: every picture the Magic Frame shows has one
function bookEntry(a) {
  const out = [], name = (a.artist || '').split(/[,(]/)[0].trim(), unknown = !name || /unknown|anonymous|magic frame/i.test(name);
  const fact = (ARTIST_FACTS.find(([re]) => re.test(a.artist || '')) || [])[1];
  out.push(fact || (unknown ? `Nobody knows who made "${a.title}". Lots of old art was made by people whose names were never written down.` : `"${a.title}" was made by ${name}${a.place ? `, in ${a.place}` : ''}${a.date ? `, in ${String(a.date).replace(/^c\.\s*/, 'about ')}` : ''}.`));
  const md = mediumOf(a); if (md) out.push(`It is ${md.name}. ${md.how}`);
  if (a.about && !BANNED.test(a.about)) { const ss = stripHtml(a.about).split(/(?<=[.!?])\s+/); let t = ''; for (const x of ss) { if ((t + ' ' + x).length > 230) break; t = (t + ' ' + x).trim(); } if (t) out.push(t); }
  else { const g = guessGenres(a)[0]; out.push(GENRE_FACTS[g] || GENRE_FACTS.picture); }
  const mu = museumOf(a); if (mu) out.push(`Today it lives at ${mu}, where anybody can go and see it.`);
  return out;
}
// ---- the conversation in front of the Magic Frame ----
const cn = n => n.replace('dark red', 'deep red');
function artTalk(a) {
  const D = a.deep || {}, G = guessGenres(a), g = G[0], T = (a.title || '').replace(/[“”"]/g, ''), L = [], say = (who, text, e = 'happy', g2) => L.push({ who, text, e, g: g2 });
  const share = D.share || {}, colours = (D.main || []).filter(n => !/^(grey|black|white)$/.test(n)), top = colours[0];
  const used = new Set((MEM.lookMoves || []).slice(-6));
  // 1) a slow, quiet look first (Looking: Ten Times Two)
  if (Math.random() < .5) { say('Wendell', pickR(["Before anybody says anything, let's just look. Quietly. Count to ten in your head.", "Let's take a slow look first. Eyes everywhere: the middle, the edges, even the corners."]), 'thinking');
    say('Gus', pickR(['...eight, nine, ten! I looked in all four corners.', "...ten! I think I saw something new at about number seven."]), 'happy'); }
  // 2) What's going on? What makes you say that?
  say('Wendell', pickR(["What's going on in this picture?", 'So, what do you think is happening here?']), 'thinking');
  const idea = {
    portrait: "I think it's a person. They're just being still so the artist can paint them.", 'still life': "It's things on a table! Somebody set them up nicely.",
    animals: "There's an animal in it! Maybe it lives there.", water: "I think it's somewhere with water. Maybe by the sea, or a river.", night: "It's night time. Everybody should be asleep!",
    weather: "It's about the weather. Brrr. Or splash!", interior: "It's inside! Somebody's room.", city: "It's a town, with buildings. People live there.", landscape: "It's outside. A big wide place with sky.",
    abstract: "I don't think it's a thing. I think it's colours and shapes having a party.", picture: "Hmm. Something is happening, but I'm not sure what yet." }[g];
  say('Gus', idea, 'thinking');
  say('Wendell', pickR(['What do you see that makes you say that?', 'Ooh. What makes you say that?', 'Show me. What do you see that tells you that?']), 'happy');
  const ev = [];
  if (D.horizon != null && /landscape|water|weather|city/.test(g)) ev.push(`There's a long line going right across, ${D.horizon < .4 ? 'quite high up' : D.horizon > .62 ? 'quite low down' : 'about halfway down'}. I think that's where the ground meets the sky.`);
  if (D.top === 'blue' || D.top === 'turquoise') ev.push(D.bottom === 'green' ? 'The top is blue like sky, and the bottom is green like grass.' : 'The top part is blue, like sky.');
  if (D.top === 'black' || (D.mean < .3 && g === 'night')) ev.push("It's mostly dark, especially at the top.");
  const w = T.match(new RegExp((GENRES.find(e => e[0] === g) || [, /$^/])[1].source, 'i')); if (w) ev.push(`And the title says "${w[0].toLowerCase()}"! The title is a clue.`);
  if (!ev.length) ev.push(colours.length ? `All the ${cn(colours[0])}${colours[1] ? ' and ' + cn(colours[1]) : ''}. And the shapes.` : 'The light parts and the dark parts.');
  say('Gus', ev.slice(0, 2).join(' '), 'thinking');
  say('Wendell', pickR(['Good looking. You found clues in the picture.', 'I see that too. What more can we find?', 'Clever. You backed it up with something you can point to. That is what real art detectives do.']), 'happy');
  // 3) a few things to notice, chosen from what is really there
  const moves = [];
  if (top) moves.push(['colour', 3, () => { const pct = share[top] || 0, how = pct > .45 ? 'Almost half of it is' : pct > .25 ? 'Lots of it is' : 'There is quite a bit of';
    say('Gus', `${how} ${cn(top)}.${colours[1] ? ` And some ${cn(colours[1])}.` : ''}`, 'happy');
    if (D.warm) say('Wendell', "Those are warm colours, like sunshine and fire. Warm colours make a picture feel cosy, or lively.", 'happy');
    else if (D.cool) say('Wendell', 'Those are cool colours, like water and shade. Cool colours often feel calm and quiet.', 'happy');
    else say('Wendell', 'Warm colours and cool colours, all together. The artist chose them carefully.', 'happy');
    if (D.vivid) say('Gus', 'The colours are so strong! Like they turned the colour knob all the way up.', 'excited'); else if (D.soft) say('Gus', 'The colours are soft and gentle. Like they had a bit of milk stirred in.', 'happy'); }]);
  if (D.accent) moves.push(['accent', 4, () => { say('Gus', `Ooh, look! A little bit of ${cn(D.accent)}. It really pops out!`, 'excited');
    say('Wendell', `It does. A small bright colour among calmer ones is called an accent. It's like the cherry on top. Your eye goes straight to it.`, 'happy'); }]);
  if (D.contrast > .19 || D.bright) moves.push(['light', D.contrast > .22 ? 4 : 2, () => { say('Wendell', 'Where do your eyes go first?', 'thinking');
    say('Gus', `The ${D.bright}! It's the brightest part.`, 'happy');
    say('Wendell', D.contrast > .22 ? `Me too. And see how dark the ${D.dark} is? Very light right next to very dark is called contrast. Artists use it to say "look here!"` : 'Artists call the place your eye goes first the focal point. They often put the most important part there.', 'happy'); }]);
  moves.push(['lines', 2, () => { say('Wendell', 'Let\'s look at the lines. Trace them in the air with your finger.', 'happy');
    const t = { flat: ['Lots of flat lines, going side to side. Like lying down.', 'Flat lines feel calm and restful. Like the sea on a still day, or someone having a nap.'],
      tall: ['Lots of tall lines, going up and down. Standing up straight!', 'Tall lines feel strong and proud, like trees and towers.'],
      slanting: ['Lots of slanty lines! Like a slide.', 'Slanting lines feel like movement. Things leaning, falling, rushing. They make a picture feel busy and exciting.'],
      curvy: ['Wiggly, curvy lines, going every which way!', 'Curvy lines feel soft and flowing, like water, or wind, or hair.'] }[D.lines || 'curvy'];
    say('Gus', t[0], 'excited'); say('Wendell', t[1], 'happy'); }]);
  if (D.busy === 'busy') moves.push(['ispy', 3, () => { say('Gus', 'There are SO many little bits in this one. Can we play I Spy?', 'excited');
    say('Wendell', `I spy, with my little eye, something ${cn(D.accent || colours[1] || colours[0] || 'dark')}.`, 'happy');
    say('Gus', pickR(['Found it! Ooh, and there is more over there.', "There! No wait... there! It's in more than one place!"]), 'excited');
    say('Wendell', 'When colours and shapes come back again and again around a picture, it helps your eye travel all over it. That is called repetition.', 'happy'); }]);
  if (D.busy === 'simple') moves.push(['simple', 2, () => { say('Gus', "This one isn't busy at all. Just big, simple shapes.", 'happy'); say('Wendell', 'Leaving things out is a choice too. Simple can be very strong.', 'prim'); }]);
  if (D.horizon != null && /landscape|water|weather/.test(g)) moves.push(['space', 3, () => {
    say('Gus', D.horizon < .4 ? 'There is SO much ground in this one, and only a little bit of sky.' : D.horizon > .62 ? 'Look how much sky there is! The ground is just a thin bit at the bottom.' : 'Half sky, half ground.', 'thinking');
    say('Wendell', D.horizon > .62 ? 'A low horizon makes the sky the star of the show. It makes the world feel very big.' : 'Things far away look smaller and paler, so the land seems to go back and back. That is how a flat picture can look deep.', 'happy'); }]);
  if (D.sym > .8) moves.push(['balance', 2, () => { say('Gus', 'The two sides are almost the same! Like a butterfly.', 'excited'); say('Wendell', 'That is called symmetry. It makes a picture feel calm, and steady.', 'happy'); }]);
  else if (D.heavy) moves.push(['balance', 1, () => { say('Wendell', `The ${D.heavy} side is darker. Dark parts look heavy. Does it feel like a see-saw to you?`, 'thinking'); say('Gus', D.heavy === 'left' ? 'A bit! Like the picture is leaning that way.' : "A bit! The right side is sitting down, and the left side is up in the air.", 'happy'); }]);
  // step inside: imagine being there, or being the person
  const inside = { portrait: [['Wendell', 'If this person could talk, what do you think they would say?', 'thinking'], ['Gus', pickR(['"Are you finished yet? My nose is itchy."', '"I am thinking about lunch."', '"I like my clothes today."']), 'silly'], ['Wendell', 'Ha! Look at their face. How do you think they feel?', 'happy'], ['Gus', D.mean < .4 ? 'A bit serious. Thinking hard about something.' : 'Calm. Maybe a little bit proud.', 'thinking']],
    'still life': [['Wendell', 'If you could reach in and pick one thing up, what would it be?', 'thinking'], ['Gus', `The ${D.accent ? cn(D.accent) : cn(top || 'bright')} one! I'd want to know if it's smooth or bumpy.`, 'happy'], ['Wendell', 'Painters make things look smooth or bumpy or shiny with just paint. That is called texture.', 'happy']],
    water: [['Wendell', "Let's step inside the picture. Close your eyes. What can you hear?", 'thinking'], ['Gus', pickR(['Splish, splash. Little waves. And a bird, somewhere.', 'Water going slap, slap against something. And wind.']), 'happy']],
    night: [['Wendell', 'If we stepped inside this one, what would it feel like?', 'thinking'], ['Gus', 'Cool and quiet. I would whisper.', 'happy']],
    weather: [['Wendell', 'If we were standing in this picture, what would we need to wear?', 'thinking'], ['Gus', /rain|storm|shower|wet/i.test(T) ? 'An umbrella. Definitely an umbrella.' : /snow|winter|frost|ice/i.test(T) || D.cool ? 'My toque! And mittens!' : 'A coat, in case the wind blows.', 'excited']],
    interior: [['Wendell', 'If you could walk into this room, what would you touch first?', 'thinking'], ['Gus', `The ${cn(D.accent || top || 'bright')} thing! And then I would sit down and see what it feels like to live there.`, 'happy'], ['Wendell', "Rooms tell stories about the people who live in them. What do you think this person likes?", 'thinking'], ['Gus', pickR(['Tidy things. And a comfy place to sit.', 'Colours! Lots of colours.', 'Quiet. Like you, Wendell.']), 'happy']],
    city: [['Wendell', 'If we walked into this picture, where would you go first?', 'thinking'], ['Gus', 'Down the street, to see what is around the corner!', 'excited']],
    landscape: [['Wendell', "Let's step inside it. What can you hear, and smell?", 'thinking'], ['Gus', D.warm ? 'Warm grass. Bees. Somebody far away having a picnic.' : 'Wind in the trees. Cool air. Maybe a stream.', 'happy']],
    animals: [['Wendell', 'What do you think the animal is thinking?', 'thinking'], ['Gus', pickR(['"When is dinner?"', '"Who are you two looking at?"', '"I am having a very nice day."']), 'silly']],
    abstract: [['Wendell', 'What does it remind you of?', 'thinking'], ['Gus', `A ${pickR(['party', 'song', 'fireworks show', 'dream I had'])}! And the ${cn(top || 'bright')} bits are the loud parts.`, 'excited'], ['Wendell', 'Some artists said that colours are like music. Loud ones and quiet ones.', 'happy']] }[g];
  if (inside) moves.push(['inside', 3, () => inside.forEach(([w2, t, e]) => say(w2, t, e))]);
  const chosen = moves.filter(m => !used.has(m[0]) || moves.length < 4).map(m => [m, m[1] * (.5 + Math.random())]).sort((p, q) => q[1] - p[1]).slice(0, 3).map(e => e[0]);
  chosen.forEach(m => m[2]());
  MEM.lookMoves = [...(MEM.lookMoves || []), ...chosen.map(m => m[0])].slice(-12);
  // 4) wonder, and a title of our own
  say('Gus', pickR([`I wonder what happened just before the artist painted it.`, `I wonder what happens next, after this picture.`, g === 'portrait' ? 'I wonder who they were, and what their name was.' : `I wonder why the artist chose so much ${cn(top || 'colour')}.`, 'I wonder how long it took to make.']), 'thinking');
  if (Math.random() < .55) { say('Wendell', 'If we gave it a new title, what would you call it?', 'happy');
    const bits = { interior: ['Somebody Lives Here', 'The Comfy Room'], portrait: ['The Person Who Sat Very Still', 'Thinking About Lunch'], 'still life': ['Do Not Eat the Painting', 'Things on a Table, Being Quiet'], water: ['The Splashy Place', 'Wet Feet'], night: ['Shhh', 'The Sleepy Sky'], weather: ['Brrr', 'Bring a Coat'], city: ['Around the Corner', 'Busy Busy'], landscape: ['Far, Far Away', 'The Big Outside'], animals: ['Who Are You Looking At?', 'A Friend in a Field'], abstract: ['Colour Party', 'The Loud Song'], picture: ['The Mystery', 'Look Again'] }[g];
    say('Gus', `"${pickR([...bits, `The Big ${(top || 'Bright').replace(/^\w/, c => c.toUpperCase())} ${pickR(['Day', 'Feeling', 'Surprise'])}`])}"!`, 'silly');
    say('Wendell', `I like it. The artist called it "${T.length > 50 ? T.slice(0, 50).replace(/\s\S*$/, '') + '...' : T}". Both are good names for it.`, 'happy'); }
  // 5) how it makes us feel (no wrong answers)
  say('Wendell', 'How does it make you feel?', 'thinking');
  say('Gus', D.warm && !D.soft ? 'Warm and happy, like sunshine on my face.' : D.cool && D.mean < .45 ? 'Calm. A bit quiet. Like a whisper.' : D.mean < .3 ? 'A bit mysterious. Like a secret.' : D.vivid ? 'Excited! It makes me want to jump.' : D.mean > .62 ? 'Light and cheerful!' : 'Kind of thoughtful.', 'happy');
  say('Wendell', pickR(['Me too, a little. And there are no wrong answers when we talk about how art makes us feel.', 'Art can make different people feel different things. That is part of the fun.', 'Interesting. It makes me feel a bit peaceful.']), 'happy');
  return L;
}
