// ============================================================================
// "A TEASPOON CHRISTMAS" by The Teaspoon Trio: Wendell's quiet jazz Christmas record. Eight tracks, four a side,
// taking turns between jazz versions of public-domain carols and tunes written for this record. Played live in the
// browser, like the trio's other record: electric piano, upright bass, brushes, with a vibraphone guest, and here and
// there sleigh bells, church bells, a celesta, and a soft choir of angels.
// Each track: an intro, the tune (the "head"), a chorus of made-up playing over the same chords, the tune again, and
// a little ending. Melodies are [midi note or null for a rest, beats]; chords are one or two per bar.
// The carols: Jingle Bells (J. L. Pierpont, 1857), Silent Night (F. X. Gruber, 1818), Deck the Hall (traditional
// Welsh), O Christmas Tree (traditional German). All public domain; these arrangements are original.
// ============================================================================
const XM_QUAL = { '': [0, 4, 7], m: [0, 3, 7], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 69: [0, 4, 7, 9, 14],
  maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14], 9: [0, 4, 7, 10, 14], 13: [0, 4, 10, 14, 21], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9], sus: [0, 5, 7, 10] };
const XM_ROOT = { C: 0, 'C#': 1, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const xmChord = s => { const m = /^([A-G](?:#|b)?)(.*)$/.exec(s); return XM_QUAL[m[2]].map(x => 48 + XM_ROOT[m[1]] + x); };   // root in the octave below middle C
const XM_TRACKS = [
  // ---------------- SIDE A ----------------
  { title: 'Jingle Bells', bpm: 104, beats: 4, swing: .3, lead: 'rhodes', solo: 'vib', bass: 'walk', bells: 'sleigh', rep: 'carol',
    prog: ['Fmaj7', 'F6', 'Fmaj7', 'F6', 'Bbmaj7', 'Fmaj7', 'G7', 'C7', 'Fmaj7', 'F6', 'Fmaj7', 'F6', 'Bbmaj7', 'Fmaj7 D7', 'Gm7 C7', 'F6'],
    mel: [[69, 1], [69, 1], [69, 2], [69, 1], [69, 1], [69, 2], [69, 1], [72, 1], [65, 1.5], [67, .5], [69, 4],
      [70, 1], [70, 1], [70, 1.5], [70, .5], [70, 1], [69, 1], [69, 1], [69, .5], [69, .5], [69, 1], [67, 1], [67, 1], [69, 1], [67, 2], [72, 2],
      [69, 1], [69, 1], [69, 2], [69, 1], [69, 1], [69, 2], [69, 1], [72, 1], [65, 1.5], [67, .5], [69, 4],
      [70, 1], [70, 1], [70, 1], [70, 1], [70, 1], [69, 1], [69, 1], [69, .5], [69, .5], [72, 1], [72, 1], [70, 1], [67, 1], [65, 4]] },
  { title: 'Frost on the Window', bpm: 66, beats: 4, swing: .15, lead: 'vib', solo: 'rhodes', bass: 'two', bells: 'church', ballad: true, rep: 'mine',   // written for this record
    prog: ['Cmaj7', 'Am7', 'Dm7', 'G7', 'Em7', 'A7', 'Dm9', 'G13', 'Cmaj7', 'C7', 'Fmaj7', 'Fm6', 'Em7', 'A7', 'Dm7 G7', 'C69'],
    mel: [[76, 1.5], [74, .5], [72, 2], [72, 1], [69, 1], [67, 2], [65, 1.5], [69, .5], [72, 2], [71, 4],
      [71, 1.5], [69, .5], [67, 2], [73, 1], [72, 1], [69, 2], [74, 1.5], [72, .5], [69, 2], [67, 4],
      [76, 1.5], [74, .5], [72, 2], [70, 1], [72, 1], [76, 2], [77, 1.5], [76, .5], [72, 2], [80, 1], [77, 1], [74, 2],
      [74, 1.5], [72, .5], [71, 2], [73, 1], [76, 1], [79, 2], [77, 1], [76, 1], [74, 1], [71, 1], [72, 4]] },
  { title: 'Silent Night', bpm: 78, beats: 3, swing: 0, lead: 'vib', solo: 'rhodes', bass: 'waltz', bells: 'angels', ballad: true, rep: 'carol',
    prog: ['Cmaj7', 'C6', 'Cmaj7', 'C6', 'G7', 'G7', 'Cmaj7', 'C6', 'Fmaj7', 'F6', 'Cmaj7', 'Am7', 'Fmaj7', 'F6', 'Cmaj7', 'Am7', 'G7', 'G7', 'C6', 'Am7', 'Dm7', 'G7', 'C69', 'C69'],
    mel: [[67, 1.5], [69, .5], [67, 1], [64, 3], [67, 1.5], [69, .5], [67, 1], [64, 3], [74, 2], [74, 1], [71, 3], [72, 2], [72, 1], [67, 3],
      [69, 2], [69, 1], [72, 1.5], [71, .5], [69, 1], [67, 1.5], [69, .5], [67, 1], [64, 3], [69, 2], [69, 1], [72, 1.5], [71, .5], [69, 1], [67, 1.5], [69, .5], [67, 1], [64, 3],
      [74, 2], [74, 1], [77, 1.5], [74, .5], [71, 1], [72, 3], [76, 3], [72, 1], [67, 1], [64, 1], [67, 1.5], [65, .5], [62, 1], [60, 3], [null, 3]] },
  { title: 'Byward Sleigh Ride', bpm: 138, beats: 4, swing: .34, lead: 'rhodes', solo: 'vib', bass: 'walk', bells: 'sleigh', rep: 'mine',   // written for this record
    prog: ['G6', 'Em7', 'Am7', 'D7', 'G6', 'Em7', 'Am7 D7', 'G6', 'Cmaj7', 'Cm6', 'Bm7', 'E7', 'Am7', 'D7', 'Am7 D7', 'G6'],
    mel: [[74, 1], [71, .5], [74, .5], [76, 2], [74, 1], [71, .5], [74, .5], [76, 2], [72, 1], [76, 1], [79, 1], [76, 1], [74, 3], [null, 1],
      [74, 1], [71, .5], [74, .5], [76, 2], [79, 1], [78, .5], [76, .5], [74, 2], [72, 1], [69, 1], [74, 1], [72, 1], [71, 3], [null, 1],
      [76, 1], [79, .5], [76, .5], [72, 2], [75, 1], [72, .5], [69, .5], [75, 2], [74, 1], [71, .5], [74, .5], [78, 1], [76, 1], [80, 3], [null, 1],
      [76, 1], [72, 1], [69, 1], [72, 1], [74, 1], [78, 1], [81, 2], [79, .5], [78, .5], [76, .5], [74, .5], [72, 1], [69, 1], [67, 4]] },
  // ---------------- SIDE B ----------------
  { title: 'Deck the Hall', bpm: 120, beats: 4, swing: .3, lead: 'rhodes', solo: 'vib', bass: 'walk', bells: 'sleigh', rep: 'carol',
    prog: ['Cmaj7', 'Dm7 G7', 'Dm7 G7', 'Cmaj7', 'Cmaj7', 'Dm7 G7', 'Dm7 G7', 'C6', 'Dm7 G7', 'Em7 A7', 'Dm7 D7', 'G7', 'Cmaj7', 'Dm7 G7', 'Fmaj7 G7', 'C69'],
    mel: [[67, 1.5], [65, .5], [64, 1], [62, 1], [60, 1], [62, 1], [64, 1], [60, 1], [62, .5], [64, .5], [65, .5], [62, .5], [64, 1.5], [62, .5], [60, 1], [59, 1], [60, 2],
      [67, 1.5], [65, .5], [64, 1], [62, 1], [60, 1], [62, 1], [64, 1], [60, 1], [62, .5], [64, .5], [65, .5], [62, .5], [64, 1.5], [62, .5], [60, 1], [59, 1], [60, 2],
      [62, 1.5], [64, .5], [65, 1], [62, 1], [64, 1.5], [65, .5], [67, 1], [62, 1], [64, .5], [66, .5], [67, 1], [69, .5], [71, .5], [72, 1], [71, 1], [69, 1], [67, 2],
      [67, 1.5], [65, .5], [64, 1], [62, 1], [60, 1], [62, 1], [64, 1], [60, 1], [69, .5], [69, .5], [69, .5], [69, .5], [67, 1.5], [65, .5], [64, 1], [62, 1], [60, 2]] },
  { title: 'Tinsel and Tea', bpm: 112, beats: 4, swing: 0, lead: 'celesta', solo: 'rhodes', bass: 'bossa', bells: 'celesta', bossa: true, rep: 'mine',   // written for this record
    prog: ['Fmaj9', 'Fmaj9', 'Gm9', 'C9', 'Am7', 'D7', 'Gm7', 'C7', 'Fmaj9', 'F7', 'Bbmaj7', 'Bbm6', 'Am7', 'D7', 'Gm7 C7', 'F69'],
    mel: [[72, 1.5], [69, .5], [72, 1], [74, 1], [76, 4], [74, 1.5], [70, .5], [74, 1], [76, 1], [77, 2], [74, 2], [76, 1.5], [72, .5], [69, 2], [null, 4], [74, 1.5], [70, .5], [74, 1], [72, 1], [70, 4],
      [72, 1.5], [69, .5], [72, 1], [74, 1], [76, 4], [75, 1.5], [72, .5], [75, 1], [76, 1], [77, 2], [74, 2], [73, 1.5], [70, .5], [73, 1], [74, 1], [76, 2], [72, 2], [74, 1], [72, 1], [70, 1], [67, 1], [65, 4]] },
  { title: 'O Christmas Tree', bpm: 92, beats: 3, swing: .25, lead: 'rhodes', solo: 'vib', bass: 'waltz', bells: 'none', rep: 'carol', pickup: [[60, 1]],
    prog: ['Fmaj7', 'F6', 'C7', 'F6', 'Fmaj7', 'F6', 'C7', 'F6', 'Fmaj7', 'C7', 'C7', 'Fmaj7', 'Fmaj7', 'F6', 'C7', 'F6'],
    mel: [[65, .75], [65, .25], [65, 1.5], [67, .5], [69, .75], [69, .25], [69, 1.5], [69, .5], [67, .5], [69, .5], [70, 1], [64, 1], [67, 1], [65, 1], [60, 1],
      [65, .75], [65, .25], [65, 1.5], [67, .5], [69, .75], [69, .25], [69, 1.5], [69, .5], [67, .5], [69, .5], [70, 1], [64, 1], [67, 1], [65, 2],
      [72, 1], [72, .5], [69, .5], [74, 1], [72, 1], [72, .5], [70, .5], [70, 1], [70, 1], [70, .5], [67, .5], [72, 1], [70, 1], [70, .5], [69, .5], [69, 1],
      [65, .75], [65, .25], [65, 1.5], [67, .5], [69, .75], [69, .25], [69, 1.5], [69, .5], [67, .5], [69, .5], [70, 1], [64, 1], [67, 1], [65, 2]] },
  { title: 'Candle in the Window', bpm: 60, beats: 4, swing: .12, lead: 'vib', solo: 'rhodes', bass: 'two', bells: 'midnight', ballad: true, rep: 'mine',   // written for this record; ends at midnight
    prog: ['Dmaj7', 'Bm7', 'Em7', 'A7', 'F#m7', 'B7', 'Em9', 'A13', 'Dmaj7', 'D7', 'Gmaj7', 'Gm6', 'F#m7', 'B7', 'Em7 A7', 'D69'],
    mel: [[78, 2], [76, 1], [74, 1], [73, 2], [71, 2], [74, 1.5], [71, .5], [67, 2], [69, 4], [null, 1], [73, 1], [76, 1], [78, 1], [80, 2], [78, 1], [75, 1], [78, 1.5], [76, .5], [74, 2], [73, 4],
      [78, 2], [76, 1], [74, 1], [72, 2], [78, 2], [79, 2], [76, 1], [74, 1], [79, 1.5], [77, .5], [74, 2], [78, 1.5], [76, .5], [74, 2], [75, 1], [78, 1], [81, 2], [79, 1], [78, 1], [76, 1], [73, 1], [74, 4]] }
];
XM_TRACKS.forEach((t, i) => t.side = i < 4 ? 'A' : 'B');

const xmLiveAC = () => AC;          // the show's own audio context (p5.js)
const XMAS = (() => {
  let AC = null, DEST = null;            // (the show's audio, or an offline one when a track is rendered to a file)
  const live = () => { AC = xmLiveAC(); DEST = musicGain; };
  const X = { on: false, out: null, bus: null, timer: null, ev: [], at: 0, t0: 0, track: 0, gap: null, album: null, tracks: XM_TRACKS, to: XM_TRACKS.length, onEnd: null, name: 'A Teaspoon Christmas', runout: false, sideT0: 0, sideLen: 1, click: 0 };
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function bus() {
    if (X.out && X.outCtx === AC) return; if (!AC) return; X.outCtx = AC;
    X.out = AC.createGain(); X.out.gain.value = 0;
    const hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 70;
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;      // off a record, across the room
    X.bus = AC.createGain(); X.bus.connect(hp); hp.connect(lp); lp.connect(X.out); X.out.connect(DEST);
    // a little room around it all: a short echo, low in the mix
    const dl = AC.createDelay(1), fb = AC.createGain(), wet = AC.createGain(); dl.delayTime.value = .19; fb.gain.value = .28; wet.gain.value = .16;
    X.bus.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(lp);
    X.vib = AC.createGain(); X.vib.connect(X.bus); const lfo = AC.createOscillator(), dep = AC.createGain(); lfo.frequency.value = 4.8; dep.gain.value = .18; lfo.connect(dep); dep.connect(X.vib.gain); lfo.start();
    X.nbuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = X.nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const env = (g, t, a, p, dec) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(p, t + a); g.gain.setTargetAtTime(.0001, t + a, dec); };
  function osc(type, f, t, d, p, a = .01, dec = .3, dest = X.bus, det = 0) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; o.detune.value = det; env(g, t, a, p, dec); o.connect(g); g.connect(dest); o.start(t); o.stop(t + d + dec * 5 + .1); }
  function noise(t, type, f, dec, p, q = 1, dest = X.bus) { const s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = X.nbuf; fl.type = type; fl.frequency.value = f; fl.Q.value = q; env(g, t, .002, p, dec); s.connect(fl); fl.connect(g); g.connect(dest); s.start(t, Math.random() * 1.5); s.stop(t + dec * 6 + .05); }
  const I = {
    rhodes(t, m, d, v) { const f = mtof(m); osc('sine', f, t, d, .1 * v, .006, Math.min(1.2, d * .9 + .2)); osc('triangle', f * 2, t, d, .018 * v, .002, .22); osc('sine', f * 3.01, t, d, .006 * v, .001, .08); },
    vib(t, m, d, v) { const f = mtof(m), ring = Math.max(d, .5);
      for (const [r, p, tc] of [[1, .14, .9], [4, .04, .2]]) { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f * r; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(p * v, t + .003); g.gain.setTargetAtTime(.0001, t + .003, tc); g.gain.setTargetAtTime(.0001, t + ring, .3); o.connect(g); g.connect(X.vib); o.start(t); o.stop(t + ring + 1.6); }
      noise(t, 'bandpass', Math.min(6000, f * 6), .012, .015 * v, 1.2); },
    celesta(t, m, d, v) { const f = mtof(m + 12); osc('sine', f, t, d, .07 * v, .002, .9); osc('sine', f * 4, t, d, .012 * v, .001, .15); osc('sine', f * 2.01, t, d, .015 * v, .001, .35); },
    bass(t, m, d, v) { osc('sine', mtof(m), t, d, .17 * v, .008, Math.min(.5, d * .7)); osc('triangle', mtof(m), t, d, .045 * v, .008, .14); },
    // a choir of angels: a few voices singing "aah", each a buzzy tone shaped by the mouth's resonances, with a slow swell and vibrato
    angels(t, ms, d, v) {
      const mix = AC.createGain(); mix.gain.value = 1; const fs = [[800, 8, 1], [1150, 9, .55], [2900, 12, .25]];
      for (const [f, q, gg] of fs) { const bp = AC.createBiquadFilter(), g = AC.createGain(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; g.gain.value = gg; mix.connect(bp); bp.connect(g); g.connect(X.bus); }
      for (const m of ms) for (const det of [-7, 6]) {
        const o = AC.createOscillator(), g = AC.createGain(), lfo = AC.createOscillator(), dg = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = det;
        lfo.frequency.value = 5 + Math.random(); dg.gain.value = 6; lfo.connect(dg); dg.connect(o.detune);
        g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.05 * v, t + d * .4); g.gain.setTargetAtTime(.0001, t + d * .8, .5);
        o.connect(g); g.connect(mix); o.start(t); lfo.start(t); o.stop(t + d + 2.5); lfo.stop(t + d + 2.5); }
    },
    // a church bell far off: a bell's out-of-tune overtones (the hum a whole octave down, the minor third), ringing a long time
    church(t, m, v) { const f = mtof(m); for (const [r, p, dec] of [[.5, .05, 4], [1, .07, 3], [1.19, .04, 2.4], [1.5, .03, 2], [2, .03, 1.6], [2.74, .015, 1], [3.76, .008, .6]]) osc('sine', f * r, t, .1, p * v, .003, dec); },
    // sleigh bells: a cluster of tiny jingles, shaken in time
    sleigh(t, v) { for (let k = 0; k < 4; k++) { const dt = k * .011 + Math.random() * .008; noise(t + dt, 'bandpass', 5200 + Math.random() * 3800, .05 + Math.random() * .04, .05 * v, 14); } noise(t, 'highpass', 8000, .06, .02 * v); }
  };
  const D = { brush(t, v) { noise(t, 'bandpass', 3000, .16, .06 * v, .5); }, ride(t, v) { noise(t, 'highpass', 5800, .2, .03 * v); },
    swish(t, dur, v) { const s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = X.nbuf; fl.type = 'bandpass'; fl.frequency.setValueAtTime(1800, t); fl.frequency.linearRampToValueAtTime(3200, t + dur); fl.Q.value = .6;
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.02 * v, t + dur * .35); g.gain.linearRampToValueAtTime(.0001, t + dur); s.connect(fl); fl.connect(g); g.connect(X.bus); s.start(t, Math.random()); s.stop(t + dur + .05); },
    rim(t, v) { noise(t, 'bandpass', 2400, .03, .06 * v, 2.5); } };

  // ---- one track, laid out as events in beats ----
  function build(T, seed) {
    let s = seed >>> 0 || 1; const R = () => ((s = (s ^ (s << 13)) >>> 0, s = (s ^ (s >>> 17)) >>> 0, s = (s ^ (s << 5)) >>> 0) / 4294967296);
    const ev = [], B = T.beats, bars = T.prog.length, add = (b, f) => ev.push([b, f]);
    const chordsAt = bar => { const parts = T.prog[bar % bars].split(' '); return parts.map((c, k) => ({ at: k * B / parts.length, len: B / parts.length, notes: xmChord(c) })); };
    // the rhythm section for one pass through the chords, starting at beat b0
    const section = (b0, nb, opt = {}) => { for (let bar = 0; bar < nb; bar++) for (const C of chordsAt(bar)) {
      const b = b0 + bar * B + C.at, cn = C.notes, root = cn[0] - 12, voic = cn.slice(1).map(m => m + 12);
      // comping on the electric piano
      if (T.ballad) add(b, t => voic.forEach((m, k) => I.rhodes(t + k * .02, m, C.len * T.spb * .9, .35)));
      else if (B === 3) { add(b + 1, t => voic.forEach(m => I.rhodes(t, m, T.spb * .8, .3))); add(b + 2, t => voic.forEach(m => I.rhodes(t, m, T.spb * .8, .25))); }
      else if (T.bossa) { for (const o of [0, 1.5, 3]) if (o < C.len) add(b + o, t => voic.forEach(m => I.rhodes(t, m, T.spb * .7, .26))); }
      else { add(b, t => voic.forEach(m => I.rhodes(t, m, T.spb * .9, .28))); if (C.len > 2) add(b + 1.5, t => voic.forEach(m => I.rhodes(t, m, T.spb * .5, .22))); }
      // the bass
      if (T.bass === 'walk') for (let k = 0; k < C.len; k++) { const nxt = chordsAt(bar + (C.at + C.len >= B ? 1 : 0))[C.at + C.len >= B ? 0 : 1] || chordsAt(bar + 1)[0], w = [root, root + (cn[1] - cn[0]), root + 7, nxt.notes[0] - 12 + (R() < .5 ? 1 : -1)];
        add(b + k, t => I.bass(t, w[(k + (C.at ? 2 : 0)) % 4], T.spb * .9, .85)); }
      if (T.bass === 'two') { add(b, t => I.bass(t, root, T.spb * 1.8, .8)); if (C.len > 2) add(b + 2, t => I.bass(t, root + 7, T.spb * 1.8, .7)); }
      if (T.bass === 'waltz') add(b, t => I.bass(t, root, T.spb * 2.6, .85));
      if (T.bass === 'bossa') { add(b, t => I.bass(t, root, T.spb * 1.3, .75)); if (C.len > 2) { add(b + 1.5, t => I.bass(t, root + 7, T.spb * .45, .6)); add(b + 2, t => I.bass(t, root + 7, T.spb * 1.3, .7)); add(b + 3.5, t => I.bass(t, root, T.spb * .45, .6)); } }
      // drums: brushes, very soft
      if (C.at === 0) {
        if (T.bossa) { for (const o of [0, 1.5, 3, 4 - .5]) add(b + o, t => D.rim(t, .8)); for (let o = 0; o < 4; o += .5) add(b + o, t => noise(t, 'highpass', 7500, .03, .025)); }
        else { add(b, t => D.swish(t, T.spb * (B === 3 ? 2.8 : 1.9), T.ballad ? .6 : 1)); if (B === 4) { add(b + 2, t => D.swish(t, T.spb * 1.9, T.ballad ? .6 : 1)); add(b + 1, t => D.brush(t, T.ballad ? .6 : 1)); add(b + 3, t => D.brush(t, T.ballad ? .6 : 1)); }
          for (let k = 0; k < B; k++) add(b + k, t => D.ride(t, (T.ballad ? .5 : .8) * (k ? .8 : 1))); if (!T.ballad && B === 4) { add(b + 1.5, t => D.ride(t, .45)); add(b + 3.5, t => D.ride(t, .45)); } }
        // the Christmas touches
        if (T.bells === 'sleigh' && !opt.quiet) for (let k = 0; k < B; k++) add(b + k, t => I.sleigh(t, k % 2 ? .6 : 1));
        if (T.bells === 'angels' && opt.angels) add(b, t => I.angels(t, cn.slice(1, 4).map(m => m + 12), T.spb * B * 1.1, .8));
        if (T.bells === 'celesta' && bar % 4 === 3) add(b + 2, t => I.celesta(t, cn[cn.length - 1] + 12, T.spb, .7));
      } } };
    const swingB = b => (Math.abs(b % 1 - .5) < .01 ? b + T.swing * .33 : b);
    const melody = (b0, lead, vol) => { let b = b0; for (const [m, d] of T.mel) { if (m != null) { const mm = m, dd = d; add(swingB(b), t => I[lead](t, mm, dd * T.spb, vol)); } b += d; } };
    // a chorus of made-up playing: chord tones and notes of the scale, mostly stepping, now and then a leap or a rest
    const solo = (b0, lead) => { let deg = 0, last = 72; for (let bar = 0; bar < bars; bar++) for (const C of chordsAt(bar)) {
      const tones = []; for (let o = 0; o < 3; o++) C.notes.forEach(n => tones.push(n + 12 * (o + 1))); const pool = tones.filter(n => n >= 64 && n <= 84).sort((a, b) => a - b);
      const step = T.ballad || B === 3 ? 1 : .5; for (let k = 0; k < C.len; k += step) { if (R() < (k ? (T.ballad ? .45 : .35) : .1)) continue;
        let i = pool.findIndex(n => n >= last); if (i < 0) i = pool.length - 1; i = Math.max(0, Math.min(pool.length - 1, i + Math.round((R() - .5) * 3))); last = pool[i];
        const nn = last, len = step * (R() < .3 ? 2 : 1); add(swingB(b0 + bar * B + C.at + k), t => I[lead](t, nn, len * T.spb, .8)); } } };
    // the form: 2-bar intro, the tune, a chorus of solo, the tune again, a little ending
    const pick = (T.pickup || []).reduce((a, [, d]) => a + d, 0), intro = 2 * B, head1 = intro + pick, len = bars * B;
    section(0, 2, { quiet: true });
    if (T.bells === 'church' || T.bells === 'midnight') { add(0, t => I.church(t, 55, .9)); add(B, t => I.church(t, 50, .8)); }
    if (T.bells === 'sleigh') for (let k = 0; k < 2 * B; k += .5) add(k, t => I.sleigh(t, k % 1 ? .4 : .8));
    let b = intro; for (const [m, d] of T.pickup || []) { add(b, t => I[T.lead](t, m, d * T.spb, .9)); b += d; }
    section(head1, bars); melody(head1, T.lead, 1);
    // one chorus of solo on a slow one; on a quicker one, the vibraphone takes a chorus and then the piano does
    const nSolo = T.ballad || T.bpm < 100 ? 1 : 2; for (let k = 0; k < nSolo; k++) { section(head1 + (1 + k) * len, bars, { angels: true }); solo(head1 + (1 + k) * len, k ? T.lead : T.solo); }
    section(head1 + (1 + nSolo) * len, bars, { angels: true }); melody(head1 + (1 + nSolo) * len, T.lead, 1);
    const end = head1 + (2 + nSolo) * len, last = xmChord(T.prog[bars - 1].split(' ').pop());
    add(end, t => { last.slice(1).forEach((m, k) => I.rhodes(t + k * .06, m + 12, T.spb * B * 2, .35)); I.bass(t, last[0] - 12, T.spb * B * 2, .8); D.swish(t, T.spb * B, .5); });
    add(end + .5, t => I[T.lead](t, last[last.length - 1] + 24, T.spb * B * 2, .7));
    if (T.bells === 'sleigh') for (let k = 0; k < 4; k++) add(end + k * .5, t => I.sleigh(t, 1 - k * .2));
    if (T.bells === 'angels' || T.bells === 'midnight') add(end, t => I.angels(t, last.slice(1, 4).map(m => m + 12), T.spb * B * 2.2, 1));
    if (T.bells === 'church') add(end + 1, t => I.church(t, 48, .9));
    if (T.bells === 'midnight') for (let k = 0; k < 12; k++) add(end + B * 2 + k * 2.2, t => I.church(t, 45, .9 - k * .03));   // the clock strikes twelve
    if (T.bells === 'celesta') add(end + 1, t => [last[0] + 24, last[1] + 24, last[2] + 24, last[0] + 36].forEach((m, k) => I.celesta(t + k * .14, m, T.spb, .7)));
    ev.sort((a, b) => a[0] - b[0]);
    return { ev, beats: end + B * 2 + (T.bells === 'midnight' ? 28 : 0) };
  }
  function crackle(t, n = 3) { for (let k = 0; k < n; k++) noise(t + Math.random() * .3, 'highpass', 2500 + Math.random() * 3000, .006, .02 + Math.random() * .03); }
  function startTrack(i) {
    const T = X.tracks[i];
    if (!T || i >= X.to) {
      // the end of what was asked for: a side played on its own keeps turning, the needle ticking round the run-out groove,
      // until someone lifts the arm (onEnd says so); otherwise the record simply stops
      if (X.onEnd) { const f = X.onEnd; X.onEnd = null; X.runout = true; X.click = 0; diag(`${X.name}: the end of side ${(X.tracks[i - 1] || {}).side}`); try { f(); } catch (e) {} return; }
      stop(); MUSIC.playing = null; diag(`${X.name}: the record is finished`); return;
    }
    T.spb = 60 / T.bpm; const L = build(T, (Math.random() * 1e9) | 0); X.track = i; X.ev = L.ev; X.at = 0; X.t0 = AC.currentTime + .2; X.endT = X.t0 + L.beats * T.spb; X.T = T;
    diag(`${X.name}, side ${T.side}, track ${X.tracks.filter((t, k) => k <= i && t.side === T.side).length}: "${T.title}"`);
  }
  // how long a run of tracks lasts (for the tone arm's slow creep across the record)
  function runLength(from, to) { let s = 0; for (let i = from; i < to; i++) { const T = X.tracks[i]; s += build(T, 1).beats * 60 / T.bpm + 3.4; } return s; }
  function tick() {
    if (!X.on || !AC) return;
    const now = AC.currentTime, T = X.T;
    if (X.runout) { if (now >= X.click) { X.click = now + 1.8; noise(now + .02, 'highpass', 1800, .02, .05); crackle(now + .05, 2); } return; }      // tick... tick... round the run-out groove
    if (X.gap) { if (now >= X.gap) { X.gap = null; startTrack(X.track + 1); } else if (Math.random() < .3) crackle(now + .1, 1); return; }
    while (X.at < X.ev.length && X.t0 + X.ev[X.at][0] * T.spb < now + .6) { const [b, f] = X.ev[X.at++]; const t = Math.max(now + .02, X.t0 + b * T.spb); try { f(t); } catch (e) {} }
    if (Math.random() < .12) crackle(now + .2, 1);
    if (X.at >= X.ev.length && now > X.endT) { const nx = X.tracks[X.track + 1]; X.gap = now + (X.track + 1 >= X.to ? 2.2 : nx && nx.side !== T.side ? 7 : 3.2); }      // a short pause between tracks (longer while the record is turned over)
  }
  function start(fromTrack = 0, opts = {}) {
    live(); if (!AC) return; bus(); stop(true); X.on = true; X.runout = false;
    X.tracks = opts.tracks || XM_TRACKS; X.to = Math.min(opts.to ?? X.tracks.length, X.tracks.length); X.onEnd = opts.onEnd || null; X.name = opts.name || 'A Teaspoon Christmas';
    X.sideT0 = AC.currentTime; X.sideLen = runLength(fromTrack, X.to);
    X.out.gain.cancelScheduledValues(AC.currentTime); X.out.gain.setTargetAtTime(+store.get('volJ', .5) * .9, AC.currentTime, .6);
    crackle(AC.currentTime, 6); startTrack(fromTrack); X.timer = setInterval(tick, 100);
  }
  function stop(quick) { if (!AC) live(); X.on = false; X.gap = null; X.runout = false; X.onEnd = null; clearInterval(X.timer); X.timer = null; if (X.out && AC) { X.out.gain.cancelScheduledValues(AC.currentTime); X.out.gain.setTargetAtTime(0, AC.currentTime, quick ? .05 : .3); } }
  function level(v) { if (X.out && AC && X.on) X.out.gain.setTargetAtTime(v * .9, AC.currentTime, .3); }
  // render one track to an AudioBuffer, faster than real time (for making a preview file)
  async function render(i, sr = 44100, tracks = XM_TRACKS) {
    const T = tracks[i]; T.spb = 60 / T.bpm; const L = build(T, 12345 + i), secs = L.beats * T.spb + 6;
    const off = new OfflineAudioContext(2, Math.ceil(secs * sr), sr), saved = [AC, DEST, X.out, X.outCtx];
    AC = off; DEST = off.destination; X.out = null; bus(); X.out.gain.value = .9;
    for (const [b, f] of L.ev) { try { f(.3 + b * T.spb); } catch (e) {} }
    for (let t = .2; t < secs; t += .3) if (Math.random() < .12) crackle(t, 1);
    const buf = await off.startRendering(); [AC, DEST, X.out, X.outCtx] = saved; return buf;
  }
  // how far through the side the needle is (0 to 1; 1 once it's in the run-out groove)
  function progress() { if (X.runout) return 1; if (!AC || !X.on) return 0; return Math.min(.97, (AC.currentTime - X.sideT0) / Math.max(1, X.sideLen)); }
  return { start, stop, level, render, progress, get on() { return X.on; }, get runout() { return X.runout; }, get track() { return X.tracks[X.track]; }, build };
})();
const XMAS_ALBUM = { title: 'A Teaspoon Christmas', band: 'The Teaspoon Trio' };
function playXmas(from = 0) { stopMusic(); SHOW.lastJazz = Date.now(); MUSIC.playing = { kind: 'jazz', piece: XMAS_ALBUM, prog: () => XMAS.progress() }; XMAS.start(from); return XMAS_ALBUM; }
// the Teaspoon Trio's Christmas records, by album: the tracks the engine plays for each
const XM_SETS = { j7: XM_TRACKS };
function xmSide(tracks, side) { const a = tracks.findIndex(t => t.side === side); let b = a; while (b < tracks.length && tracks[b].side === side) b++; return [a, b]; }
// play one of them: the whole record (both sides, a pause between to turn it over), or just one side (opts.side), which
// ends in the run-out groove and calls opts.onEnd
function playXmasAlbum(al, opts = {}) {
  const tracks = XM_SETS[al.key] || XM_TRACKS, [a, b] = opts.side ? xmSide(tracks, opts.side) : [0, tracks.length], piece = { title: al.title, band: al.artist };
  stopMusic(); SHOW.lastJazz = Date.now(); MUSIC.playing = { kind: 'jazz', piece, prog: () => XMAS.progress() };
  XMAS.start(a, { tracks, to: b, onEnd: opts.onEnd, name: al.title }); return piece;
}
