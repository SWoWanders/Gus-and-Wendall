// ============================================================================
// SINGING: Kokoro only speaks, so a sung line is made by taking the spoken line and moving it onto a tune.
// 1) find the pitch of the voice, every 5 ms (a small autocorrelation pitch finder)
// 2) find the syllables (the loud voiced bumps), one note of the tune for each
// 3) rebuild the sound grain by grain (pitch-synchronous overlap-add, "PSOLA"): each grain is one cycle of the
//    voice, laid down at the spacing of the note's pitch instead of the speaking pitch, so the words stay the
//    same but the pitch is the tune's. The tune is moved by octaves to sit in each puppet's own voice range,
//    the vowels are held a little longer, and a little vibrato is added.
// All of it runs on the phone; nothing is sent anywhere.
// ============================================================================
const SING = { on: true };
function singPitchTrack(x, sr) {
  const hop = Math.round(sr * .005), win = Math.round(sr * .04), minL = Math.floor(sr / 420), maxL = Math.ceil(sr / 70), out = [];
  let peak = 0; for (let i = 0; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]));
  for (let s = 0; s + win + maxL < x.length; s += hop) {
    let e = 0; for (let i = s; i < s + win; i++) e += x[i] * x[i]; const rms = Math.sqrt(e / win);
    if (rms < peak * .035) { out.push({ t: s + win / 2, f: 0, rms }); continue; }
    // normalised autocorrelation, best lag in the voice range (coarse step, then refined)
    let best = 0, bl = 0;
    const corr = L => { let c = 0, a = 0, b = 0; for (let i = s; i < s + win; i += 2) { c += x[i] * x[i + L]; a += x[i] * x[i]; b += x[i + L] * x[i + L]; } return c / Math.sqrt(a * b + 1e-12); };
    for (let L = minL; L <= maxL; L += 2) { const c = corr(L); if (c > best) { best = c; bl = L; } }
    for (let L = Math.max(minL, bl - 2); L <= Math.min(maxL, bl + 2); L++) { const c = corr(L); if (c > best) { best = c; bl = L; } }
    // prefer the shortest lag that is nearly as good (avoids octave-low mistakes)
    for (const d of [2, 3]) { const L = Math.round(bl / d); if (L >= minL) { const c = corr(L); if (c > best * .9) { bl = L; best = c; break; } } }
    out.push({ t: s + win / 2, f: best > .55 ? sr / bl : 0, rms });
  }
  // tidy: fill one-frame gaps, drop one-frame blips
  for (let i = 1; i < out.length - 1; i++) { if (!out[i].f && out[i - 1].f && out[i + 1].f) out[i].f = (out[i - 1].f + out[i + 1].f) / 2; if (out[i].f && !out[i - 1].f && !out[i + 1].f) out[i].f = 0; }
  return { frames: out, hop };
}
// the syllables: split the voiced stretches at the quietest points until there are n pieces (or as many as fit)
function singSyllables(frames, n) {
  const sm = frames.map((f, i) => { let s = 0, k = 0; for (let j = Math.max(0, i - 3); j <= Math.min(frames.length - 1, i + 3); j++) { s += frames[j].rms; k++; } return s / k; });
  let segs = []; let a = -1;
  for (let i = 0; i <= frames.length; i++) { const v = i < frames.length && frames[i].f > 0; if (v && a < 0) a = i; if (!v && a >= 0) { if (i - a >= 4) segs.push([a, i]); a = -1; } }
  while (segs.length < n) {        // split the longest piece at its quietest inner point
    let bi = -1, bl = 0; segs.forEach((s, i) => { if (s[1] - s[0] > bl) { bl = s[1] - s[0]; bi = i; } }); if (bi < 0 || bl < 16) break;
    const [s0, s1] = segs[bi]; let m = s0 + 6, mv = 1e9; for (let i = s0 + 6; i < s1 - 6; i++) if (sm[i] < mv) { mv = sm[i]; m = i; }
    segs.splice(bi, 1, [s0, m], [m, s1]);
  }
  while (segs.length > n && segs.length > 1) {   // too many: join the closest neighbours
    let bi = 0, bg = 1e9; for (let i = 0; i < segs.length - 1; i++) { const g = segs[i + 1][0] - segs[i][1]; if (g < bg) { bg = g; bi = i; } }
    segs.splice(bi, 2, [segs[bi][0], segs[bi + 1][1]]);
  }
  return segs;
}
// x: the spoken line; notes: MIDI notes, one per syllable; stretch: how much longer the sung line is
function singify(x, sr, notes, opt = {}) {
  if (!x || x.length < sr * (opt.hz ? .04 : .3) || !notes || !notes.length) return x;
  const { frames, hop } = singPitchTrack(x, sr), voiced = frames.filter(f => f.f > 0);
  if (voiced.length < (opt.hz ? 3 : 10)) return opt.hz && opt.stretch ? resampleBy(x, 1 / opt.stretch) : x;     // (no voice in it: a consonant, just made longer)
  const segs = opt.hz ? [[0, frames.length]] : singSyllables(frames, notes.length);
  // the tune in this voice's range: octaves moved so its middle sits on the speaking voice's middle
  const fs = voiced.map(f => f.f).sort((a, b) => a - b), f0 = fs[fs.length >> 1] * (opt.lift || 1.12);
  const lo = Math.min(...notes), hi = Math.max(...notes), hz = m => 440 * Math.pow(2, (m - 69) / 12), mid = (lo + hi) / 2;
  const rate = opt.rate || 1; let oct = 0, bd = 1e9; if (opt.hz) notes = [Math.round(69 + 12 * Math.log2(opt.hz))]; for (let o = -4; o <= 3; o++) { const d = Math.abs(Math.log(hz(mid + o * 12) / rate / (f0 * 1.15))); if (d < bd) { bd = d; oct = o; } }
  const target = new Float32Array(frames.length);     // the wanted pitch for each frame (0 = leave it alone)
  segs.forEach((s, k) => { const m = notes[Math.min(k, notes.length - 1)] + oct * 12; for (let i = s[0]; i < s[1]; i++) if (frames[i].f) target[i] = (opt.hz || hz(m)) / rate; });   // (played back a little faster or slower later for the voice's own colour: allowed for here)
  // glide a little into each note, as singers do
  for (let i = 1; i < target.length; i++) if (target[i] && target[i - 1] && target[i] !== target[i - 1]) { const a = target[i - 1], b = target[i]; for (let k = 0; k < 4 && i + k < target.length; k++) if (target[i + k] === b) target[i + k] = a + (b - a) * (k + 1) / 5; }
  // analysis marks: one per voice cycle in voiced parts (on the waveform peak), every 5 ms elsewhere
  const fAt = t => { const i = Math.max(0, Math.min(frames.length - 1, Math.round((t - frames[0].t) / hop))); return [frames[i].f, target[i], i]; };
  const marks = []; let t = 0;
  while (t < x.length) {
    const [f] = fAt(t);
    if (f) { const P = sr / f; let bi = Math.round(t), bv = -1; for (let i = Math.round(t - P * .3); i <= Math.round(t + P * .3); i++) if (i >= 0 && i < x.length && Math.abs(x[i]) > bv) { bv = Math.abs(x[i]); bi = i; }
      marks.push({ t: bi, P }); t = bi + P; }
    else { marks.push({ t: Math.round(t), P: hop }); t += hop; }
  }
  const stretch = Math.max(.5, Math.min(opt.hz ? 8 : 2.2, opt.stretch || 1.25)), N = Math.ceil(x.length * stretch) + sr * .1, y = new Float32Array(N), w = new Float32Array(N);
  let ts = 0, mi = 0, vib = 0, rs = 12345;
  const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  while (ts < N - 1) {
    const ta = ts / stretch; while (mi < marks.length - 1 && Math.abs(marks[mi + 1].t - ta) <= Math.abs(marks[mi].t - ta)) mi++;
    let m = marks[mi]; const [f, ft] = fAt(m.t);
    // the breathy and hissy parts (s, sh, f, h), when made longer, were the same little grain of noise laid down again and
    // again every 5 ms: a buzz, heard as crackle. Each one now comes from a slightly different nearby spot, so it stays a hiss.
    if (!(f > 0)) { const j = Math.round((rnd() * 2 - 1) * 4); m = marks[Math.max(0, Math.min(marks.length - 1, mi + j))]; if (fAt(m.t)[0] > 0) m = marks[mi]; }
    const voicedHere = f > 0, P = voicedHere ? m.P : m.P;
    let Pout = P;
    if (voicedHere && ft) { vib += 1; const v = 1 + .012 * Math.sin(ts / sr * 2 * Math.PI * 5.5) * Math.min(1, vib / 40); Pout = sr / (ft * v); } else vib = 0;
    const half = Math.round(voicedHere ? m.P : hop * 1.5);
    for (let k = -half; k <= half; k++) { const si = m.t + k, oi = Math.round(ts) + k; if (si < 0 || si >= x.length || oi < 0 || oi >= N) continue; const g = .5 + .5 * Math.cos(Math.PI * k / (half + 1)); y[oi] += x[si] * g; w[oi] += g; }
    ts += voicedHere ? Pout : hop;
  }
  let pk = 0; for (let i = 0; i < N; i++) { y[i] /= Math.max(w[i], .7); pk = Math.max(pk, Math.abs(y[i])); }   // (a smooth level: the old switch at .25 jumped the level four times over, which crackled)
  let pk0 = 0; for (let i = 0; i < x.length; i++) pk0 = Math.max(pk0, Math.abs(x[i]));
  if (pk > 0) { const g = Math.min(2, pk0 / pk); for (let i = 0; i < N; i++) y[i] *= g; }
  return y;
}
// a tune for a line that has none: notes from the C-major pentatonic, rising and falling, landing home at the end
// (it goes with the backing chords C, G, Am, F)
function singTuneFor(text, lineNo) {
  const n = Math.max(1, String(text).split(/\s+/).filter(Boolean).reduce((a, w) => a + syllables(w), 0));
  const shapes = [[64, 67, 69, 67, 64, 62, 64, 67], [67, 69, 72, 69, 67, 64, 62, 64], [69, 67, 64, 67, 69, 72, 69, 67], [64, 62, 60, 62, 64, 67, 64, 62]];
  const sh = shapes[lineNo % shapes.length], out = [];
  for (let i = 0; i < n; i++) out.push(sh[i % sh.length]);
  out[n - 1] = lineNo % 2 ? 60 : 67; if (n > 2) out[n - 2] = lineNo % 2 ? 62 : 69;
  return out;
}
// spread a written melody (one note per eighth, 0 = hold) over a line's syllables
function singTuneFromMelody(text, mel) {
  const n = Math.max(1, String(text).split(/\s+/).filter(Boolean).reduce((a, w) => a + syllables(w), 0)), ns = mel.filter(Boolean);
  if (!ns.length) return singTuneFor(text, 0);
  return Array.from({ length: n }, (_, i) => ns[Math.min(ns.length - 1, Math.floor(i * ns.length / n))]);
}

// ============================================================================
// SUNG SONGS, word by word (a talkbox puppet choir): each word is spoken on its own by Kokoro, cut into its
// syllables, and every syllable is retuned to its note and stretched to that note's length, then laid down at the
// exact moment its note is played. So the words land on the beat, in tune with the ukulele.
// lyric: lines split by '/', words by spaces, syllables by '-' ("Twin-kle twin-kle lit-tle star, / how I ...")
// ============================================================================
function songEvents(slots, eighth) {      // one event per note: start, length (holds and rests count toward it), MIDI
  const ev = []; slots.forEach((n, i) => { if (n) ev.push({ t: i * eighth, d: eighth, m: n }); else if (ev.length) ev[ev.length - 1].d += eighth; });
  for (const e of ev) e.d = Math.min(e.d, 1.4);
  return ev;
}
function alignSyllables(ev, n) {            // as many events as syllables: join short notes, or split long ones
  ev = ev.map(e => ({ ...e }));
  while (ev.length > n && ev.length > 1) { let bi = 0, bd = 1e9; for (let i = 0; i < ev.length - 1; i++) { const d = ev[i].d + ev[i + 1].d; if (d < bd) { bd = d; bi = i; } } ev.splice(bi, 2, { t: ev[bi].t, d: ev[bi + 1].t + ev[bi + 1].d - ev[bi].t, m: ev[bi].m }); }
  while (ev.length < n) { let bi = 0; ev.forEach((e, i) => { if (e.d > ev[bi].d) bi = i; }); const e = ev[bi], h = e.d / 2; ev.splice(bi, 1, { t: e.t, d: h, m: e.m }, { t: e.t + h, d: h, m: e.m }); }
  return ev;
}
// drop the near-silence at the ends of a piece, so the stretched note is all voice
function trimQuiet(x, sr) {
  let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v)); if (!pk) return x;
  const w = Math.round(sr * .005), loud = i => { let s = 0; for (let j = i; j < i + w && j < x.length; j++) s = Math.max(s, Math.abs(x[j])); return s > pk * .06; };
  let a = 0; while (a + w < x.length && !loud(a)) a += w; let b = x.length - w; while (b > a && !loud(b)) b -= w;
  return x.subarray(Math.max(0, a - w), Math.min(x.length, b + 2 * w));
}
function resampleBy(x, k) { if (Math.abs(k - 1) < .01) return x; const n = Math.floor(x.length / k), y = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * k, j = Math.floor(p), f = p - j; y[i] = (x[j] || 0) * (1 - f) + (x[j + 1] || 0) * f; } return y; }
// cut a spoken word into k pieces at the quiet points between its voiced parts
function splitWord(x, sr, k) {
  if (k <= 1) return [x];
  const { frames, hop } = singPitchTrack(x, sr), segs = singSyllables(frames, k);
  if (segs.length < k) { const L = Math.floor(x.length / k); return Array.from({ length: k }, (_, i) => x.subarray(i * L, i === k - 1 ? x.length : (i + 1) * L)); }
  const at = i => Math.round(frames[Math.min(frames.length - 1, i)].t);
  const cuts = [0]; for (let i = 1; i < segs.length; i++) cuts.push(Math.round((at(segs[i - 1][1]) + at(segs[i][0])) / 2)); cuts.push(x.length);
  return cuts.slice(0, -1).map((c, i) => x.subarray(c, cuts[i + 1]));
}
// make the sung version of a song. Returns { sr, lines: [{ t, text, data }] }, each line's sound starting at t
async function renderSung(who, lyric, slots, eighth, { timeout = 240000 } = {}) {
  if (!KOKO.use()) return null;
  const L = { who, say: '' }, spec = KOKO.specForLine(L), rate = KOKO.talkRate(), t0 = performance.now();
  // hyphens mark the syllables; a word without them is counted (and later cut) by ear
  const lines = lyric.split('/').map(l => l.trim()).filter(Boolean).map(l => l.split(/\s+/).filter(w => /[A-Za-zÀ-ÿ]/.test(w)).map(w => { const h = w.split('-').filter(Boolean), n = h.length > 1 ? 1 : Math.max(1, syllables(w)); return { w, syl: h.length > 1 ? h : [w, ...Array(n - 1).fill('')] }; }));
  const nSyl = lines.flat().reduce((a, w) => a + w.syl.length, 0), ev = alignSyllables(songEvents(slots, eighth), nSyl);
  // every word spoken (at once, in parallel; the helper or the browser voice makes them)
  // (one time limit for the whole song: the words are made one after another, so a long song's last words wait their turn)
  const words = lines.flat(), clips = await Promise.race([Promise.all(words.map(w => KOKO.make(speechText(w.syl.join('').replace(/[^A-Za-zÀ-ÿ']/g, '')), spec, rate * .9, 2))), sleep(timeout).then(() => null)]) || [null];
  if (clips.some(c => !c)) { diag('Singing: the voice took too long, so this song is played without words'); return null; }
  const sr = clips[0].sr, pr = spec.pitch || 1, datas = clips.map(c => resampleBy(c.data, pr));
  // the tune, moved by octaves to sit in this singer's range
  const f = []; for (const d of datas.slice(0, 12)) for (const fr of singPitchTrack(d, sr).frames) if (fr.f) f.push(fr.f);
  f.sort((a, b) => a - b); const f0 = (f[f.length >> 1] || 140) * 1.12, ms = ev.map(e => e.m), mid = (Math.min(...ms) + Math.max(...ms)) / 2;
  let oct = 0, bd = 1e9; for (let o = -4; o <= 3; o++) { const d = Math.abs(Math.log(440 * Math.pow(2, (mid + o * 12 - 69) / 12) / f0)); if (d < bd) { bd = d; oct = o; } }
  const out = []; let k = 0, wi = 0;
  for (const line of lines) {
    const tLine = ev[k].t, last = ev[Math.min(ev.length - 1, k + line.reduce((a, w) => a + w.syl.length, 0) - 1)], len = Math.ceil((last.t + last.d - tLine + .25) * sr), buf = new Float32Array(len);
    for (const w of line) {
      const pieces = splitWord(datas[wi++], sr, w.syl.length);
      for (const piece0 of pieces) {
        const piece = trimQuiet(piece0, sr);
        const e = ev[k++], hz = 440 * Math.pow(2, (e.m + oct * 12 - 69) / 12), want = Math.max(.08, e.d * .94) * sr;
        let y = piece.length > sr * .03 ? singify(piece, sr, [e.m], { hz, stretch: Math.max(.5, Math.min(6, want / piece.length)) }) : piece;
        const n = Math.min(y.length, Math.round(want)), at = Math.round((e.t - tLine) * sr), fade = Math.min(Math.round(sr * .012), n >> 2);
        for (let i = 0; i < n && at + i < len; i++) { const g = Math.min(1, i / fade, (n - i) / fade); buf[at + i] += y[i] * g; }
      }
    }
    // every line to the same comfortable level, well under full scale: with the band playing underneath, a louder voice ran the
    // two together past the top, which crackles
    let pk = 0; for (const v of buf) pk = Math.max(pk, Math.abs(v)); if (pk > 0) { const g = Math.min(1.6, .7 / pk); for (let i = 0; i < len; i++) buf[i] *= g; }
    out.push({ t: tLine, text: line.map(w => w.syl.join('')).join(' '), data: buf });
  }
  diag(`Singing ready (${((performance.now() - t0) / 1000).toFixed(1)} s): ${who}, ${words.length} words`);
  return { sr, lines: out };
}
// one singer per line, never both at once: a line written for both goes to whoever did not sing the line before
function soloWho(whos) { let prev = 'Wendell'; return whos.map(w => { const s = w === 'Wendell' || w === 'Gus' ? w : (prev === 'Gus' ? 'Wendell' : 'Gus'); prev = s; return s; }); }
// sing it: each line starts right on its note, while the ukuleles play (started at the same moment by the caller)
async function singAlong(sung, who, p, startAt = performance.now()) {
  if (!sung) return;
  for (const ln of sung.lines) {
    const wait = startAt + ln.t * 1000 - performance.now() - 30; if (wait > 0) await sleep(wait);
    if (SHOW.mode !== 'day' && SHOW.mode !== 'preview') return;
    await speak(ln.text, who, p, null, { keepMusic: true, sungBuffer: { data: ln.data, sr: sung.sr } });
  }
}
// the words for the songs in the book (all old enough to be free for anyone: public domain)
const SUNG = {
  row: 'Row row row your boat, / gent-ly down the stream. / Mer-ri-ly mer-ri-ly mer-ri-ly mer-ri-ly / life is but a dream.',
  frere: 'Are you sleep-ing, are you sleep-ing, / Bro-ther John, Bro-ther John? / Morn-ing bells are ring-ing, morn-ing bells are ring-ing, / ding dang dong, ding dang dong.',
  mary: 'Ma-ry had a lit-tle lamb, / lit-tle lamb, lit-tle lamb, / Ma-ry had a lit-tle lamb, its / fleece was white as snow.',
  london: 'Lon-don Bridge is fall-ing down, / fall-ing down, fall-ing down, / Lon-don Bridge is fall-ing down, / my fair la-dy.',
  oldmac: 'Old Mac-Don-ald had a farm, / E I E I O! / And on that farm he had a cow, / E I E I O!',
  hotcross: 'Hot cross buns! / Hot cross buns! / One a pen-ny, two a pen-ny, / hot cross buns!',
  baa: 'Baa baa black sheep, have you an-y wool? / Yes sir, yes sir, three bags full. / One for the mas-ter, one for the dame, / and one for the lit-tle boy who lives down the lane. / Baa baa black sheep, have you an-y wool? / Yes sir, yes sir, three bags full.',
  oldman: 'This old man, / he played one, / he played knick-knack on my thumb, / with a knick-knack pad-dy-whack, give a dog a bone, / this old man came roll-ing home.',
  twinkle: 'Twin-kle twin-kle lit-tle star, / how I won-der what you are. / Up a-bove the world so high, / like a dia-mond in the sky. / Twin-kle twin-kle lit-tle star, / how I won-der what you are.',
};

// a written-out tune for a sung line that came without one (the story songs): its syllables spread over two bars
// of the backing band (four if it is a long line), on the notes singTuneFor picks
function lineSlots(text, k) {
  const notes = singTuneFor(text, k), n = notes.length, bars = n <= 14 ? 2 : 4, use = bars * 8 - 2, slots = new Array(bars * 8).fill(0);
  for (let i = 0; i < n; i++) slots[Math.min(use - 1, Math.round(i * use / n))] = notes[i];
  return slots;
}
