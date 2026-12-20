// ============================================================================
// THEIR OWN ART, MADE FRESH EACH TIME. Instead of a dozen fixed pictures, each piece is put together from parts:
//   a KIND (Wendell: landscape, still life, portrait, building, flowers; Gus: shapes, splatter, feelings, dream
//   picture, pop art, paper cut-outs, simple scene, swirly night) x its own CHOICES (which place, season and time of day;
//   which things on the table; which feeling; which dream...) x a PALETTE x a WAY OF MAKING IT (washes, dots like Seurat,
//   bold outlines, crayon hatching, cut-paper edges).
// Wendell mostly paints what he sees, from life; Gus mostly makes fun, expressive, abstract and dreamlike things. Now and
// then each tries the other's kind, or borrows the other's way of making it: they learn from each other.
// Nothing is made twice: every piece has a signature, and a piece too like one already in the binders (same kind, same
// subject, same way of making it) is passed over for another idea.
// Paper is 384 x 512 (y downward). A piece is a list of strokes: pencil (the sketch), fill, line, dab, splat.
// ============================================================================
const AG = {};
AG.rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
AG.ell = (cx, cy, rx, ry, R, m = 0, n = 16, a0 = 0) => { const o = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283; o.push([cx + Math.cos(a) * (rx + wob(R, m)), cy + Math.sin(a) * (ry + wob(R, m))]); } return o; };
AG.blob = (cx, cy, r, R, k = .35, n = 14) => { const o = [], ph = R() * 6; for (let i = 0; i < n; i++) { const a = i / n * 6.283, rr = r * (1 + k * Math.sin(a * 3 + ph) * .6 + wob(R, k * .8)); o.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } return o; };
AG.star = (cx, cy, r, n = 5, k = .45) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r * k : r; o.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } return o; };
AG.hills = (y0, amp, ph, R, m, freq = 70) => { const p = [[0, 512]]; for (let x = 0; x <= 384; x += 24) p.push([x, y0 + Math.sin(x / freq + ph) * amp + wob(R, m)]); p.push([384, 512]); return p; };
AG.wave = (y, amp, ph, step = 32) => { const p = []; for (let x = -10; x <= 394; x += step) p.push([x, y + Math.sin(x / 40 + ph) * amp]); return p; };
AG.zig = (y, amp, step = 30) => { const p = []; for (let x = -10, k = 0; x <= 394; x += step, k++) p.push([x, y + (k % 2 ? amp : -amp)]); return p; };
AG.spiral = (cx, cy, r, turns = 3, n = 40) => { const p = []; for (let i = 0; i <= n; i++) { const t = i / n, a = t * turns * 6.283; p.push([cx + Math.cos(a) * r * t, cy + Math.sin(a) * r * t]); } return p; };
AG.mix = (a, b, k) => { const A = hexRGB(a), B = hexRGB(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
AG.pick = (R, a) => a[Math.floor(R() * a.length)];
AG.shuffle = (R, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const AF = (c, pts) => ({ t: 'fill', c, pts }), Ln = (c, w, pts) => ({ t: 'line', c, w, pts }), Pn = pts => ({ t: 'pencil', pts }), Dab = (c, x, y, w) => ({ t: 'dab', c, pts: [[x, y]], w });

// ---- things to draw (a few shapes each; sized by s, placed at x,y = the bottom middle unless said) ----
const THING = {
  apple: (x, y, s, R, m, c = '#D8333B') => [Pn(AG.ell(x, y - s * .45, s * .5, s * .45, R, m)), AF(c, AG.ell(x, y - s * .45, s * .5, s * .45, R, m)), Ln('#4A3324', 3, [[x, y - s * .85], [x + 3, y - s * 1.05]]), AF('#5E9E4A', [[x + 4, y - s * .95], [x + s * .35, y - s * 1.1], [x + s * .2, y - s * .9]])],
  pear: (x, y, s, R, m) => [Pn([...AG.ell(x, y - s * .35, s * .42, s * .36, R, m, 10)]), AF('#C9C24A', AG.ell(x, y - s * .35, s * .42, s * .36, R, m, 12)), AF('#C9C24A', AG.ell(x, y - s * .8, s * .25, s * .3, R, m, 10)), Ln('#4A3324', 3, [[x, y - s * 1.08], [x + 2, y - s * 1.25]])],
  banana: (x, y, s) => [Pn([[x - s, y - s * .3], [x, y], [x + s, y - s * .35]]), AF('#F2CE48', [[x - s, y - s * .35], [x - s * .4, y - s * .05], [x + s * .4, y - s * .05], [x + s, y - s * .4], [x + s * .4, y - s * .2], [x - s * .4, y - s * .2]])],
  lemon: (x, y, s, R, m) => [Pn(AG.ell(x, y - s * .3, s * .45, s * .3, R, m)), AF('#F6E04A', AG.ell(x, y - s * .3, s * .45, s * .3, R, m))],
  teapot: (x, y, s, R, m, c = '#3E7FB8') => [Pn(AG.ell(x, y - s * .55, s * .6, s * .5, R, m)), AF(c, AG.ell(x, y - s * .55, s * .6, s * .5, R, m)), AF(c, [[x - s * .55, y - s * .6], [x - s * 1.05, y - s * .95], [x - s * .95, y - s * .85], [x - s * .5, y - s * .4]]), Ln(c, 8, AG.ell(x + s * .7, y - s * .55, s * .2, s * .25, R, 0, 10).filter(p => p[0] > x + s * .6)), AF(AG.mix(c, '#000', .3), AG.ell(x, y - s * 1.08, s * .25, s * .08, R, 0, 10)), Dab('#FFFFFF', x - s * .25, y - s * .75, s * .09)],
  cup: (x, y, s, R, m, c = '#E8E1D0') => [Pn([[x - s * .4, y - s * .7], [x + s * .4, y - s * .7], [x + s * .3, y], [x - s * .3, y]]), AF(c, [[x - s * .4, y - s * .7], [x + s * .4, y - s * .7], [x + s * .3, y], [x - s * .3, y]]), Ln(c, 6, AG.ell(x + s * .45, y - s * .4, s * .15, s * .18, R, 0, 10).filter(p => p[0] > x + s * .35)), AF('#7A4A2A', AG.ell(x, y - s * .7, s * .38, s * .07, R, 0, 12))],
  vase: (x, y, s, R, m, c = '#2E6FD8') => [Pn([[x - s * .3, y], [x - s * .4, y - s * .6], [x - s * .15, y - s * 1.05], [x + s * .15, y - s * 1.05], [x + s * .4, y - s * .6], [x + s * .3, y]]), AF(c, [[x - s * .3, y], [x - s * .4, y - s * .6], [x - s * .15, y - s * 1.05], [x + s * .15, y - s * 1.05], [x + s * .4, y - s * .6], [x + s * .3, y]])],
  book: (x, y, s, R, m, c = '#8A2F3A') => [Pn(AG.rect(x - s * .7, y - s * .28, x + s * .7, y)), AF(c, AG.rect(x - s * .7, y - s * .28, x + s * .7, y)), AF('#F2EAD8', AG.rect(x - s * .62, y - s * .1, x + s * .66, y - s * .02))],
  candle: (x, y, s) => [Pn(AG.rect(x - s * .12, y - s, x + s * .12, y)), AF('#F7F0DC', AG.rect(x - s * .12, y - s, x + s * .12, y)), AF('#FFB43A', [[x, y - s * 1.35], [x + s * .1, y - s * 1.12], [x, y - s * 1.02], [x - s * .1, y - s * 1.12]])],
  toast: (x, y, s, R, m) => [Pn([[x - s * .5, y], [x - s * .5, y - s * .7], [x - s * .35, y - s * .95], [x + s * .35, y - s * .95], [x + s * .5, y - s * .7], [x + s * .5, y]]), AF('#C98A3B', [[x - s * .5, y], [x - s * .5, y - s * .7], [x - s * .35, y - s * .95], [x + s * .35, y - s * .95], [x + s * .5, y - s * .7], [x + s * .5, y]]), AF('#F2C97A', AG.rect(x - s * .38, y - s * .75, x + s * .38, y - s * .1))],
  jam: (x, y, s, R, m) => [Pn(AG.rect(x - s * .35, y - s * .8, x + s * .35, y)), AF('#B0202E', AG.rect(x - s * .35, y - s * .8, x + s * .35, y)), AF('#E8E1D0', AG.rect(x - s * .4, y - s * .95, x + s * .4, y - s * .8)), AF('#FFFFFF', AG.rect(x - s * .22, y - s * .55, x + s * .22, y - s * .3))],
  fish: (x, y, s, R, m, c = '#FF8C1A') => [Pn(AG.ell(x, y, s * .6, s * .35, R, m)), AF(c, AG.ell(x, y, s * .6, s * .35, R, m)), AF(c, [[x + s * .5, y], [x + s * 1, y - s * .35], [x + s * 1, y + s * .35]]), Dab('#222', x - s * .3, y - s * .08, s * .07)],
  carrot: (x, y, s) => [Pn([[x - s * .18, y - s], [x + s * .18, y - s], [x, y]]), AF('#F08A24', [[x - s * .18, y - s], [x + s * .18, y - s], [x, y]]), Ln('#4E9A3E', 6, [[x, y - s], [x - s * .15, y - s * 1.3]]), Ln('#4E9A3E', 6, [[x, y - s], [x + s * .15, y - s * 1.32]])],
  cloud: (x, y, s, R, m, c = '#FFFFFF') => [AF(c, AG.ell(x, y, s * .55, s * .3, R, m * .5)), AF(c, AG.ell(x - s * .35, y + s * .05, s * .35, s * .22, R, 0)), AF(c, AG.ell(x + s * .35, y + s * .05, s * .35, s * .22, R, 0))],
  moon: (x, y, s) => [AF('#FFF2C4', AG.ell(x, y, s * .5, s * .5, Math.random, 0, 18))],
  sun: (x, y, s, R) => { const o = [AF('#FFD23F', AG.ell(x, y, s * .45, s * .45, R, 0, 18))]; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; o.push(Ln('#FFB43A', 5, [[x + Math.cos(a) * s * .6, y + Math.sin(a) * s * .6], [x + Math.cos(a) * s * .85, y + Math.sin(a) * s * .85]])); } return o; },
  house: (x, y, s, R, m, c = '#F2C14E') => [Pn([[x - s * .5, y], [x - s * .5, y - s * .6], [x, y - s], [x + s * .5, y - s * .6], [x + s * .5, y]]), AF(c, AG.rect(x - s * .5, y - s * .6, x + s * .5, y)), AF('#C0392B', [[x - s * .6, y - s * .6], [x, y - s * 1.02], [x + s * .6, y - s * .6]]), AF('#7A4A2A', AG.rect(x - s * .1, y - s * .3, x + s * .1, y)), AF('#8FC7F2', AG.rect(x - s * .38, y - s * .48, x - s * .18, y - s * .3))],
  sprocket: (x, y, s, R, m) => [Pn(AG.rect(x - s * .4, y - s * .9, x + s * .4, y - s * .3)), AF('#2EA8A0', AG.rect(x - s * .4, y - s * .7, x + s * .4, y - s * .2)), AF('#E8C45A', AG.rect(x - s * .3, y - s * 1.15, x + s * .3, y - s * .72)), Dab('#222', x - s * .12, y - s * .95, s * .06), Dab('#222', x + s * .12, y - s * .95, s * .06), Ln('#888', 4, [[x, y - s * 1.15], [x, y - s * 1.35]]), AF('#E8343B', AG.ell(x, y - s * 1.4, s * .07, s * .07, R, 0, 8)), Ln('#2E6FD8', 9, [[x - s * .2, y - s * .2], [x - s * .2, y]]), Ln('#2E6FD8', 9, [[x + s * .2, y - s * .2], [x + s * .2, y]])],
  toque: (x, y, s, R, m) => [Pn(AG.ell(x, y - s * .3, s * .5, s * .4, R, m, 14).filter(p => p[1] <= y - s * .25)), AF('#2E8B3E', [...AG.ell(x, y - s * .3, s * .5, s * .45, R, m, 16).filter(p => p[1] <= y - s * .25)]), AF('#1F6B2E', AG.rect(x - s * .52, y - s * .3, x + s * .52, y - s * .1)), AF('#F2EAD8', AG.ell(x, y - s * .8, s * .14, s * .14, R, 0, 10))],
  umbrella: (x, y, s, R, m, c = '#E8343B') => [Pn([[x - s * .7, y - s * .6], [x, y - s * 1.05], [x + s * .7, y - s * .6]]), AF(c, [...AG.ell(x, y - s * .6, s * .7, s * .45, R, 0, 18).filter(p => p[1] <= y - s * .6)]), Ln('#333', 4, [[x, y - s * .6], [x, y - s * .05], [x - s * .1, y + s * .02]])],
  balloon: (x, y, s, R, m, c = '#FF6FAE') => [Pn(AG.ell(x, y - s * .7, s * .4, s * .5, R, m)), AF(c, AG.ell(x, y - s * .7, s * .4, s * .5, R, m)), Ln('#555', 2, [[x, y - s * .2], [x + s * .1, y + s * .5]]), Dab('#FFFFFF', x - s * .15, y - s * .95, s * .07)],
  clock: (x, y, s, R, m) => [Pn(AG.ell(x, y - s * .5, s * .5, s * .5, R, m)), AF('#F7F0DC', AG.ell(x, y - s * .5, s * .5, s * .5, R, m)), Ln('#333', 4, [[x, y - s * .5], [x, y - s * .85]]), Ln('#333', 4, [[x, y - s * .5], [x + s * .25, y - s * .45]])],
  pine: (x, y, s, R, m, c = '#2F6B45') => [AF(c, [[x, y - s * 1.2], [x - s * .4, y - s * .2], [x + s * .4, y - s * .2]]), AF('#5A3A22', AG.rect(x - s * .05, y - s * .2, x + s * .05, y))],
  maple: (x, y, s, R, m, c = '#D9772E') => [AF('#5A3A22', AG.rect(x - s * .06, y - s * .45, x + s * .06, y)), AF(c, AG.blob(x, y - s * .8, s * .45, R, .3))],
  birch: (x, y, s, R, m, c = '#D9C24A') => [AF('#F4F0E6', AG.rect(x - s * .05, y - s * 1.3, x + s * .05, y)), Ln('#333', 3, [[x - s * .05, y - s * .5], [x + s * .02, y - s * .5]]), Ln('#333', 3, [[x + s * .05, y - s * .9], [x - s * .01, y - s * .9]]), AF(c, AG.blob(x, y - s * 1.3, s * .3, R, .3))],
  canoe: (x, y, s) => [Pn([[x - s, y], [x + s, y], [x + s * .7, y + s * .18], [x - s * .7, y + s * .18]]), AF('#C0392B', [[x - s, y], [x + s, y], [x + s * .7, y + s * .18], [x - s * .7, y + s * .18]])],
  bird: (x, y, s) => [Ln('#333', 3, [[x - s, y], [x - s * .4, y - s * .4], [x, y], [x + s * .4, y - s * .4], [x + s, y]])],
  star: (x, y, s, R, m, c = '#FFE58A') => [AF(c, AG.star(x, y, s))]
};
const thing = (k, x, y, s, R, m, c) => THING[k](x, y, s, R, m, c);

// ---- palettes ----
const PAL = {
  happy: ['#FFD23F', '#FF8C1A', '#E8343B', '#FF6FAE', '#2E6FD8'], calm: ['#8FC7F2', '#2E6FD8', '#3E8F55', '#BFE3F7', '#7B4FD6'],
  excited: ['#E8343B', '#FF8C1A', '#FFD23F', '#222222', '#FF6FAE'], sleepy: ['#3B3A7A', '#7B4FD6', '#9C7BD8', '#FFF2C4', '#1B2350'],
  silly: ['#FF6FAE', '#3E8F55', '#FFD23F', '#2EA8A0', '#7B4FD6'], brave: ['#E8343B', '#222222', '#FFD23F', '#2E6FD8', '#FFFFFF'],
  primary: ['#E8343B', '#FFD23F', '#2E6FD8', '#222222'], ocean: ['#0E5A8A', '#2EA8A0', '#8FD3E8', '#F2EAD8', '#FF8C1A'],
  candy: ['#FF6FAE', '#9C7BD8', '#8FD3E8', '#FFE08A', '#7CC46A'], fire: ['#B0202E', '#E8343B', '#FF8C1A', '#FFD23F', '#3B1F1A'],
  forest: ['#2F6B45', '#7CC46A', '#C9C24A', '#5A3A22', '#F2EAD8'], dusk: ['#2B2D6E', '#7B4FD6', '#E86A92', '#FFB43A', '#FFF2C4']
};
const AG_SKY = {   // [top, bottom] of the sky for each time of day
  morning: ['#BFDDF2', '#FFF0C8'], noon: ['#7FB7E8', '#CFE7F7'], sunset: ['#7B4FD6', '#FF9A4A'], evening: ['#1B2350', '#3B3A7A'], grey: ['#AEB7C2', '#D9DEE3']
};
const SEASON = {   // [far hills, near land, trees, ground accent]
  spring: ['#9BB8A8', '#8CC46A', '#7CC46A', '#FF9AC8'], summer: ['#7FA3B8', '#4E9A3E', '#2F6B45', '#FFD23F'],
  fall: ['#9BB0C8', '#6E9E58', '#D9772E', '#E8343B'], winter: ['#C9D4E2', '#F4F6FA', '#2F4F45', '#FFFFFF']
};
// a sky as a few bands, top to bottom (paint and markers can't blend, so the change is done in steps)
function skyBands(top, bot, y1, n = 3) { const o = []; for (let i = 0; i < n; i++) o.push(AF(AG.mix(top, bot, i / (n - 1)), AG.rect(0, y1 * i / n, 384, y1 * (i + 1) / n + 2))); return o; }

// ---- WENDELL'S KINDS ----
const WEN_KINDS = {
  landscape(R, m) {
    const place = AG.pick(R, ['hills', 'lake', 'farm', 'river', 'birches', 'canal']), season = AG.pick(R, Object.keys(SEASON)), time = AG.pick(R, ['morning', 'noon', 'sunset', 'evening']);
    const [far, near, tree, acc] = SEASON[season], [st, sb] = AG_SKY[time], hz = 200 + R() * 110, o = [];
    o.push(Pn(AG.hills(hz, 22, R() * 6, R, m).slice(1, -1)), Pn(AG.hills(hz + 80, 18, R() * 6, R, m).slice(1, -1)));
    o.push(...skyBands(st, sb, hz + 30));
    if (time === 'sunset' || time === 'morning') o.push(AF(time === 'sunset' ? '#FFB43A' : '#FFF2A8', AG.ell(80 + R() * 220, hz - 20, 30, 30, R, 0, 16)));
    if (time === 'evening') o.push(AF('#FFF2C4', AG.ell(300, 70, 22, 22, R, 0, 14)), ...Array.from({ length: 8 }, () => Dab('#FFF2C4', R() * 384, R() * (hz - 40), 2.5)));
    o.push(AF(AG.mix(far, st, time === 'evening' ? .5 : .15), AG.hills(hz, 22, R() * 6, R, m)), AF(time === 'evening' ? AG.mix(near, '#1B2350', .5) : near, AG.hills(hz + 80, 18, R() * 6, R, m)));
    const water = place === 'lake' || place === 'river' || place === 'canal';
    if (water) { const wy = hz + 120 + R() * 40; o.push(AF(time === 'sunset' ? AG.mix('#5E9CD0', '#FF9A4A', .3) : time === 'evening' ? '#2B3A6E' : '#5E9CD0', [[0, wy], [384, wy - 10], [384, 512], [0, 512]]));
      for (let i = 0; i < 5; i++) o.push(Ln(AG.mix('#FFFFFF', '#5E9CD0', .4), 3, [[40 + R() * 260, wy + 20 + i * 14], [90 + R() * 260, wy + 20 + i * 14]]));
      if (place === 'lake') o.push(...thing('canoe', 150 + R() * 100, wy + 40, 55, R, m));
      if (place === 'canal' && season === 'winter') for (let i = 0; i < 3; i++) o.push(Ln('#333', 4, [[80 + i * 90, wy + 60], [80 + i * 90, wy + 30]]), Dab('#E8343B', 80 + i * 90, wy + 26, 7));
    } else o.push(AF(AG.mix(near, '#000', .15), [[0, 430], [384, 420], [384, 512], [0, 512]]));
    if (place === 'farm') o.push(AF('#B5452E', AG.rect(230, hz + 30, 310, hz + 100)), AF('#6B2A20', [[222, hz + 30], [270, hz - 5], [318, hz + 30]]), AF('#F2EAD8', AG.rect(258, hz + 60, 282, hz + 100)));
    const tk = place === 'birches' ? 'birch' : season === 'fall' ? 'maple' : AG.pick(R, ['pine', 'maple']), nt = place === 'birches' ? 6 : 2 + Math.floor(R() * 3);
    for (let i = 0; i < nt; i++) { const x = 30 + R() * 324, y = hz + 100 + R() * 60, s = 60 + R() * 50; o.push(...thing(tk, x, y, s, R, m, tk === 'pine' ? tree : season === 'winter' ? '#2F4F45' : AG.pick(R, [tree, acc]))); }
    if (season !== 'winter' && !water) for (let i = 0; i < 10; i++) o.push(Dab(acc, 20 + R() * 344, 440 + R() * 60, 6 + R() * 5));
    if (season === 'winter') for (let i = 0; i < 14; i++) o.push(Dab('#FFFFFF', R() * 384, R() * hz, 3));
    if (R() < .5 && time !== 'evening') o.push(...thing('bird', 90 + R() * 200, 60 + R() * 80, 12));
    const PL = { hills: 'the Gatineau Hills', lake: 'a lake in Algonquin Park, with a canoe', farm: 'a farm field with a red barn', river: 'the Ottawa River', birches: 'a birch wood', canal: 'the Rideau Canal' }[place];
    const TM = { morning: 'early in the morning', noon: 'at midday', sunset: 'at sunset', evening: 'in the evening' }[time];
    return { o, subject: place, vary: season + '/' + time, name: `${PL} in the ${season === 'fall' ? 'fall' : season}, ${TM}`, short: PL, style: 'landscape',
      where: pickR([`I sat by the window and remembered ${PL}. In the ${season}, ${TM}, the light is so particular.`, `${PL[0].toUpperCase() + PL.slice(1)}. I went there once ${TM}, in the ${season}, and I have wanted to paint it ever since.`]) };
  },
  stilllife(R, m) {
    const pool = ['apple', 'pear', 'banana', 'lemon', 'teapot', 'cup', 'vase', 'book', 'candle', 'toast', 'jam'], pick = AG.shuffle(R, pool).slice(0, 3 + (R() < .4 ? 1 : 0));
    const wall = AG.pick(R, ['#E9DCC4', '#C9D8E0', '#D8C7E3', '#E8D3B8', '#BFD4C0']), table = AG.pick(R, ['#9A6A44', '#7A4A2A', '#B58A5A']), cloth = R() < .5 ? AG.pick(R, ['#F2EAD8', '#C9DDF2', '#E8C3C3']) : null, ty = 320 + R() * 40;
    const o = [Pn([[0, ty], [384, ty]]), AF(wall, AG.rect(0, 0, 384, ty)), AF(table, AG.rect(0, ty, 384, 512))];
    if (cloth) o.push(AF(cloth, [[40, ty + 10], [344, ty + 4], [360, 500], [20, 505]]));
    const light = R() < .5 ? 'left' : 'right';
    pick.forEach((k, i) => { const x = 70 + i * (250 / Math.max(1, pick.length - 1)) + wob(R, 20), y = ty + 70 + wob(R, 30), s = /teapot|vase|book/.test(k) ? 95 : /candle/.test(k) ? 100 : 60;
      o.push(AF(AG.mix(table, '#000', .35), AG.ell(x + (light === 'left' ? 18 : -18), y + 4, s * .55, s * .12, R, 0, 12)));     // its shadow, away from the light
      o.push(...thing(k, x, y, s, R, m, k === 'vase' ? AG.pick(R, ['#2E6FD8', '#3E8F55', '#C0392B']) : undefined));
      if (k === 'vase') for (let f = 0; f < 3; f++) { const fx = x - 25 + f * 25, fy = y - s * 1.05 - 40 - R() * 30; o.push(Ln('#3E8F55', 4, [[x, y - s], [fx, fy]]), AF(AG.pick(R, ['#E8343B', '#FFD23F', '#FF6FAE']), AG.ell(fx, fy, 15, 15, R, 2, 10))); } });
    const names = pick.map(k => ({ apple: 'an apple', pear: 'a pear', banana: 'a banana', lemon: 'a lemon', teapot: 'the blue teapot', cup: 'a teacup', vase: 'a vase of flowers', book: 'a book', candle: 'a candle', toast: 'a slice of toast', jam: 'the jam jar' }[k]));
    const list = names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
    return { o, subject: pick.slice().sort().join('+'), vary: light, name: `a still life: ${list}`, short: 'a still life', style: 'still life',
      where: pickR([`I put ${list} on the table, with the light coming from the ${light}. Then I just looked for a long while.`, `Things that keep still are the best teachers. Today: ${list}.`]) };
  },
  portrait(R, m, who) {
    const sitter = AG.pick(R, ['Gus', 'Mr. Fennimore', 'Sprocket', 'myself, in the mirror']), bg = AG.pick(R, ['#E9DCC4', '#C9D8E0', '#3B3A7A', '#D8C7E3', '#BFD4C0', '#E8B07A']), o = [AF(bg, AG.rect(0, 0, 384, 512))];
    if (sitter === 'Gus') o.push(Pn(AG.ell(192, 250, 110, 105, R, m)), AF('#6BA7E0', AG.ell(192, 250, 108, 104, R, m)), AF('#2E8B3E', [...AG.ell(192, 200, 118, 80, R, 0, 16).filter(p => p[1] <= 205)]), AF('#FFFFFF', AG.ell(155, 245, 20, 20, R, 0, 10)), AF('#FFFFFF', AG.ell(229, 245, 20, 20, R, 0, 10)), Dab('#222', 158, 248, 8), Dab('#222', 226, 248, 8), AF('#2A4E8A', AG.ell(192, 275, 16, 13, R, 0, 10)), Ln('#B0202E', 6, [[145, 300], [192, 330], [239, 300]]), AF('#2E8B3E', [[120, 350], [264, 350], [300, 512], [84, 512]]));
    else if (sitter === 'Mr. Fennimore') o.push(Pn(AG.ell(192, 280, 130, 120, R, m)), AF('#9FD3F0', AG.ell(192, 285, 122, 110, R, m)), ...thing('fish', 180, 290, 90, R, m), Ln('#3E8F55', 8, [[120, 380], [130, 330]]), Ln('#3E8F55', 8, [[262, 385], [255, 335]]), Ln('#5FA8D8', 3, AG.ell(130, 210, 8, 8, R, 0, 8)));
    else if (sitter === 'Sprocket') o.push(AF(AG.mix(bg, '#000', .2), AG.rect(0, 420, 384, 512)), ...thing('sprocket', 192, 440, 300, R, m));
    else o.push(Pn(AG.ell(192, 240, 95, 120, R, m)), AF('#9A7BD0', AG.ell(192, 240, 92, 118, R, m)), AF('#F2EAD8', AG.ell(192, 130, 105, 40, R, 4, 14)), Ln('#999', 3, AG.ell(160, 235, 22, 22, R, 0, 12)), Ln('#999', 3, AG.ell(224, 235, 22, 22, R, 0, 12)), Dab('#222', 160, 237, 7), Dab('#222', 224, 237, 7), Ln('#6B2A40', 5, [[165, 305], [192, 315], [219, 305]]), AF('#C9A24A', [[110, 360], [274, 360], [300, 512], [84, 512]]), AF('#FFFFFF', [[175, 360], [209, 360], [192, 420]]));
    return { o, subject: sitter, vary: bg, name: `a portrait of ${sitter}`, short: 'a portrait', style: 'portrait',
      where: sitter.startsWith('myself') ? 'Rembrandt painted himself again and again, using a mirror. I thought I would try it too.' : pickR([`${sitter} is very dear to me. A portrait is a way of saying so.`, `I asked ${sitter} to sit very still. Well. Fairly still.`]) };
  },
  building(R, m) {
    const b = AG.pick(R, ['peace', 'lighthouse', 'barn', 'bridge', 'church', 'chateau', 'window']), time = AG.pick(R, ['morning', 'noon', 'sunset']), [st, sb] = AG_SKY[time], o = [...skyBands(st, sb, 420), AF(AG.pick(R, ['#5BAE4E', '#8CC46A', '#C9B88A']), AG.rect(0, 410, 384, 512))];
    if (b === 'peace') o.push(Pn(AG.rect(160, 160, 224, 420)), AF('#E8D9B0', AG.rect(160, 160, 224, 420)), AF('#3E8F6E', [[150, 160], [192, 80], [234, 160]]), AF('#FFFFFF', AG.ell(192, 200, 18, 18, R, 0, 12)), Ln('#E8343B', 4, [[192, 80], [192, 45]]), AF('#E8343B', [[192, 45], [226, 52], [192, 62]]), AF('#D9CBA0', AG.rect(40, 300, 344, 420)), ...[70, 110, 270, 310].map(x => AF('#8FA7C0', AG.rect(x, 330, x + 18, 360))));
    if (b === 'lighthouse') o.push(AF('#5E9CD0', AG.rect(0, 380, 384, 512)), Pn([[160, 380], [175, 150], [209, 150], [224, 380]]), AF('#F4F0E6', [[160, 380], [175, 150], [209, 150], [224, 380]]), AF('#E8343B', [[166, 300], [218, 300], [214, 260], [170, 260]]), AF('#E8343B', [[172, 200], [212, 200], [210, 175], [174, 175]]), AF('#333', AG.rect(170, 120, 214, 150)), AF('#FFE58A', AG.rect(178, 126, 206, 146)), AF('#8A7A66', [[100, 380], [300, 380], [330, 420], [70, 420]]));
    if (b === 'barn') o.push(Pn([[100, 410], [100, 260], [192, 190], [284, 260], [284, 410]]), AF('#B5452E', [[100, 410], [100, 260], [192, 190], [284, 260], [284, 410]]), AF('#F2EAD8', AG.rect(160, 320, 224, 410)), Ln('#F2EAD8', 4, [[160, 320], [224, 410]]), Ln('#F2EAD8', 4, [[224, 320], [160, 410]]), AF('#F2EAD8', AG.rect(175, 240, 209, 270)));
    if (b === 'bridge') o.push(AF('#5E9CD0', AG.rect(0, 400, 384, 512)), Pn(AG.rect(60, 280, 324, 360)), AF('#B5452E', AG.rect(60, 290, 324, 360)), AF('#6B2A20', [[50, 290], [192, 230], [334, 290]]), AF('#3B2A20', AG.rect(110, 310, 274, 360)), AF('#6B6B6B', AG.rect(50, 360, 90, 420)), AF('#6B6B6B', AG.rect(294, 360, 334, 420)));
    if (b === 'church') o.push(Pn([[140, 410], [140, 260], [244, 260], [244, 410]]), AF('#F4F0E6', AG.rect(140, 260, 244, 410)), AF('#6B6B6B', [[130, 260], [192, 210], [254, 260]]), AF('#F4F0E6', AG.rect(172, 150, 212, 215)), AF('#6B6B6B', [[166, 150], [192, 70], [218, 150]]), AF('#7A4A2A', [[178, 410], [178, 360], [192, 345], [206, 360], [206, 410]]), AF('#8FC7F2', AG.ell(192, 300, 14, 14, R, 0, 10)));
    if (b === 'chateau') o.push(Pn(AG.rect(70, 230, 314, 410)), AF('#C9B88A', AG.rect(70, 230, 314, 410)), AF('#5FA89A', [[60, 230], [100, 150], [140, 230]]), AF('#5FA89A', [[150, 230], [192, 130], [234, 230]]), AF('#5FA89A', [[244, 230], [284, 150], [324, 230]]), ...[100, 150, 200, 250].map(x => AF('#3B4A6A', AG.rect(x, 280, x + 22, 320))), ...[100, 150, 200, 250].map(x => AF('#3B4A6A', AG.rect(x, 345, x + 22, 385))));
    if (b === 'window') o.push(AF('#E9DCC4', AG.rect(0, 0, 384, 512)), Pn(AG.rect(70, 80, 314, 380)), AF(st, AG.rect(80, 90, 304, 230)), AF(sb, AG.rect(80, 230, 304, 370)), AF('#5BAE4E', [[80, 330], [150, 300], [230, 320], [304, 290], [304, 370], [80, 370]]), Ln('#FFFFFF', 10, [[192, 85], [192, 375]]), Ln('#FFFFFF', 10, [[75, 230], [309, 230]]), AF('#B5713A', AG.rect(60, 380, 324, 420)), AF('#E8343B', AG.ell(120, 370, 14, 14, R, 2, 10)), AF('#FFD23F', AG.ell(260, 368, 14, 14, R, 2, 10)));
    const NM = { peace: 'the Peace Tower in Ottawa', lighthouse: 'a lighthouse by the sea', barn: 'a red barn', bridge: 'a covered bridge', church: 'a little white church', chateau: 'a castle-like hotel with green copper roofs', window: 'the view from our front window' }[b];
    return { o, subject: b, vary: time, name: NM, short: NM, style: 'architecture',
      where: pickR([`I love how ${NM.replace(/^a |^the /, 'the ')} sits so straight and proud. Buildings are a good way to practise straight lines.`, `Every building has a shape that is all its own. Today, ${NM}.`]) };
  },
  flowers(R, m) {
    const kind = AG.pick(R, ['tulips', 'daisies', 'sunflowers', 'poppies', 'lilacs']), pot = AG.pick(R, ['vase', 'jug', 'box']), bg = AG.pick(R, ['#E9DCC4', '#C9D8E0', '#F2E2C4', '#D8C7E3']), o = [AF(bg, AG.rect(0, 0, 384, 390)), AF('#9A6A44', AG.rect(0, 390, 384, 512))];
    const fc = { tulips: ['#E8343B', '#FF6FAE', '#FFD23F'], daisies: ['#FFFFFF', '#FFFFFF'], sunflowers: ['#FFD23F', '#FFB43A'], poppies: ['#E8343B', '#FF8C1A'], lilacs: ['#9C7BD8', '#B79AE0'] }[kind], n = 4 + Math.floor(R() * 3);
    const px = 192, py = 400;
    for (let i = 0; i < n; i++) { const fx = px - 110 + i * 220 / (n - 1) + wob(R, 20), fy = 110 + R() * 110; o.push(Ln('#3E8F55', 6, [[px + wob(R, 20), py - 100], [fx, fy]]));
      if (kind === 'daisies') { for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; o.push(AF('#FFFFFF', AG.ell(fx + Math.cos(a) * 16, fy + Math.sin(a) * 16, 9, 6, R, 0, 8, a))); } o.push(AF('#FFD23F', AG.ell(fx, fy, 8, 8, R, 0, 8))); }
      else if (kind === 'sunflowers') { for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; o.push(AF('#FFD23F', AG.ell(fx + Math.cos(a) * 22, fy + Math.sin(a) * 22, 11, 7, R, 0, 8, a))); } o.push(AF('#5A3A22', AG.ell(fx, fy, 14, 14, R, 0, 10))); }
      else if (kind === 'lilacs') { for (let k = 0; k < 7; k++) o.push(Dab(AG.pick(R, fc), fx + wob(R, 24), fy + k * 7 - 20, 7)); }
      else o.push(AF(AG.pick(R, fc), kind === 'tulips' ? [[fx - 14, fy - 18], [fx - 7, fy - 6], [fx, fy - 20], [fx + 7, fy - 6], [fx + 14, fy - 18], [fx + 12, fy + 6], [fx - 12, fy + 6]] : AG.ell(fx, fy, 18, 16, R, 3, 10)), ...(kind === 'poppies' ? [Dab('#222', fx, fy, 5)] : [])); }
    if (pot === 'vase') o.push(...thing('vase', px, py + 20, 140, R, m, AG.pick(R, ['#2E6FD8', '#3E8F55', '#C0392B', '#E8C45A'])));
    else if (pot === 'jug') o.push(Pn([[px - 60, py + 20], [px - 50, py - 100], [px + 50, py - 100], [px + 60, py + 20]]), AF('#F2EAD8', [[px - 60, py + 20], [px - 50, py - 100], [px + 50, py - 100], [px + 60, py + 20]]), Ln('#2E6FD8', 6, [[px - 55, py - 40], [px + 55, py - 40]]), Ln('#F2EAD8', 10, AG.ell(px + 70, py - 40, 22, 30, R, 0, 10).filter(p => p[0] > px + 60)));
    else o.push(Pn(AG.rect(px - 140, py - 70, px + 140, py + 10)), AF('#B5713A', AG.rect(px - 140, py - 70, px + 140, py + 10)));
    return { o, subject: kind, vary: pot, name: `${kind} in ${pot === 'box' ? 'the flower box' : 'a ' + pot}`, short: 'flowers', style: 'still life',
      where: pickR([`The ${kind} were so cheerful, I simply had to paint them before they fade.`, `Monet grew a whole garden so he could paint flowers. I have ${kind}.`]) };
  }
};

// ---- GUS'S KINDS ----
const GUS_KINDS = {
  shapes(R, m) {
    const v = AG.pick(R, ['shapes', 'grid', 'circles', 'waves', 'dots', 'spiral']), pk = AG.pick(R, Object.keys(PAL)), P = PAL[pk], c = () => AG.pick(R, P), o = [];
    const bg = R() < .5 ? AG.pick(R, ['#FFF8E8', '#FFE8D0', '#E8F4FF', '#222222']) : null; if (bg) o.push(AF(bg, AG.rect(0, 0, 384, 512)));
    if (v === 'shapes') { for (let i = 0; i < 4; i++) { const p = AG.ell(60 + R() * 260, 60 + R() * 390, 35 + R() * 55, 35 + R() * 55, R, m, 16); o.push(Pn(p), AF(c(), p)); }
      for (let i = 0; i < 3; i++) { const x = 30 + R() * 250, y = 60 + R() * 330, z = 60 + R() * 70; o.push(AF(c(), [[x, y + z], [x + z * .6, y], [x + z * 1.2, y + z]])); } for (let i = 0; i < 2; i++) o.push(Ln(c(), 6, AG.wave(60 + R() * 400, 18, R() * 6))); }
    if (v === 'grid') { const xs = [0, 90 + R() * 60, 230 + R() * 60, 384], ys = [0, 120 + R() * 80, 300 + R() * 80, 512];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (R() < .55) o.push(AF(AG.pick(R, ['#E8343B', '#FFD23F', '#2E6FD8', '#FFFFFF', '#FFFFFF']), AG.rect(xs[i], ys[j], xs[i + 1], ys[j + 1])));
      for (const x of xs.slice(1, -1)) o.push(Ln('#222', 10, [[x, 0], [x, 512]])); for (const y of ys.slice(1, -1)) o.push(Ln('#222', 10, [[0, y], [384, y]])); }
    if (v === 'circles') { for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const cx = 96 + i * 192, cy = 85 + j * 170; o.push(AF(c(), AG.rect(cx - 90, cy - 80, cx + 90, cy + 80))); for (let k = 0; k < 3; k++) o.push(AF(c(), AG.ell(cx, cy, 64 - k * 20, 64 - k * 20, R, m * .3, 16))); } }
    if (v === 'waves') { const z = R() < .5; for (let i = 0; i < 9; i++) o.push(Ln(c(), 14, z ? AG.zig(30 + i * 55, 16 + R() * 14) : AG.wave(30 + i * 55, 18, i * .7))); }
    if (v === 'dots') { for (let i = 0; i < 40; i++) o.push(Dab(c(), 20 + R() * 344, 20 + R() * 472, 8 + R() * 18)); }
    if (v === 'spiral') { for (let i = 0; i < 3; i++) o.push(Ln(c(), 8, AG.spiral(80 + R() * 220, 90 + R() * 330, 70 + R() * 60, 2.5 + R() * 1.5))); }
    const NM = { shapes: 'an abstract picture of shapes', grid: 'a grid picture, black lines and coloured boxes', circles: 'circles inside squares', waves: 'a picture all made of wiggly lines', dots: 'a picture of dots, dots, dots', spiral: 'a swirly spiral picture' }[v];
    return { o, subject: v, vary: pk, name: NM, short: 'an abstract picture', style: 'abstract', facts: v === 'grid' ? ['Piet Mondrian made paintings with straight black lines and boxes of red, yellow and blue. Just those!'] : v === 'circles' ? ['Wassily Kandinsky painted squares with circles inside circles. Every square is a different colour party!'] : v === 'dots' ? ['Yayoi Kusama loves dots so much, she covers whole rooms in them!'] : null,
      where: pickR(["I just started with one shape, and then the next shape wanted to be next to it.", "No plan! I let the colours decide."]) };
  },
  splatter(R) {
    const pk = AG.pick(R, ['primary', 'fire', 'ocean', 'candy', 'brave', 'excited']), P = PAL[pk], bg = R() < .4 ? AG.pick(R, ['#222222', '#1B2350', '#FFF8E8']) : null, o = bg ? [AF(bg, AG.rect(0, 0, 384, 512))] : [];
    for (const col of P.filter(c => c !== bg).slice(0, 4)) {
      for (let k = 0; k < 2 + Math.floor(R() * 3); k++) { let x = 40 + R() * 300, y = 40 + R() * 430, a = R() * 6.28; const pts = [[x, y]]; for (let i = 0; i < 14; i++) { a += (R() - .5) * 1.8; x = Math.max(10, Math.min(374, x + Math.cos(a) * 26)); y = Math.max(10, Math.min(502, y + Math.sin(a) * 26)); pts.push([x, y]); } o.push(Ln(col, 2 + R() * 5, pts)); }
      for (let k = 0; k < 3; k++) { const x = 30 + R() * 324, y = 30 + R() * 452, drops = []; for (let i = 0; i < 14; i++) { const d = i ? R() * 46 : 0, an = R() * 6.28; drops.push([x + Math.cos(an) * d, y + Math.sin(an) * d * 1.3, i ? 1.2 + R() * 4 : 7 + R() * 5]); } o.push({ t: 'splat', c: col, pts: [[x, y]], drops }); }
    }
    return { o, subject: pk, vary: bg || 'paper', name: `a splatter painting${bg === '#222222' ? ' on black' : ''}, in ${pk === 'fire' ? 'fiery colours' : pk === 'ocean' ? 'sea colours' : pk === 'candy' ? 'candy colours' : 'bold colours'}`, short: 'a splatter painting', style: 'splatter', where: 'I wanted a painting that looks like it is dancing!' };
  },
  feelings(R, m) {
    const f = AG.pick(R, ['happy', 'calm', 'excited', 'sleepy', 'silly', 'brave']), P = PAL[f], o = [AF(P[f === 'sleepy' ? 4 : 0], AG.rect(0, 0, 384, 512))];
    if (f === 'happy') { o.push(...thing('sun', 300, 90, 110, R)); for (let k = 0; k < 4; k++) o.push(Ln(AG.pick(R, P.slice(1)), 8, AG.spiral(60 + R() * 220, 200 + R() * 260, 60, 2))); }
    if (f === 'calm') for (let i = 0; i < 8; i++) o.push(Ln(AG.pick(R, P.slice(1)), 14, AG.wave(80 + i * 55, 10, i)));
    if (f === 'excited') for (let i = 0; i < 8; i++) o.push(Ln(AG.pick(R, P.slice(1)), 9, AG.zig(40 + i * 60, 22 + R() * 14, 24)));
    if (f === 'sleepy') { o.push(...thing('moon', 290, 100, 110), ...Array.from({ length: 12 }, () => AF('#FFF2C4', AG.star(R() * 384, R() * 420, 6 + R() * 6)))); for (let i = 0; i < 4; i++) o.push(Ln(P[1], 10, AG.wave(380 + i * 30, 8, i))); }
    if (f === 'silly') { for (let i = 0; i < 25; i++) o.push(Dab(AG.pick(R, P), R() * 384, R() * 512, 10 + R() * 14)); for (let i = 0; i < 5; i++) o.push(Ln(AG.pick(R, P), 6, AG.wave(R() * 512, 30, R() * 6, 20))); }
    if (f === 'brave') { o.push(AF(P[0], AG.star(192, 250, 150, 5, .42)), AF(P[2], AG.star(192, 250, 70, 5, .42))); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; o.push(Ln(P[1], 6, [[192 + Math.cos(a) * 170, 250 + Math.sin(a) * 170], [192 + Math.cos(a) * 230, 250 + Math.sin(a) * 230]])); } }
    return { o, subject: f, vary: '', name: `a picture of how ${f} I feel`, short: `a ${f} picture`, style: 'expressionist', where: { happy: 'I felt so happy, it had to come out in yellow!', calm: 'I felt calm, like a quiet lake. So: wavy blue lines.', excited: 'I am SO excited. Zigzags are what excited looks like!', sleepy: 'I feel a bit sleepy. So: moon colours.', silly: 'Silly feels like polka dots and wiggles!', brave: 'Brave feels like a big bold star.' }[f] };
  },
  dream(R, m) {
    const obj = AG.pick(R, ['fish', 'toast', 'carrot', 'sprocket', 'teapot', 'apple', 'toque', 'clock', 'house', 'umbrella']), sit = AG.pick(R, ['floating', 'giant', 'flying', 'rain', 'moon', 'teacup']);
    const sky = AG.pick(R, [['#FFC79A', '#F7E19A'], ['#9C7BD8', '#FFC79A'], ['#8FD3E8', '#FFF2C4'], ['#2B2D6E', '#E86A92']]), o = [...skyBands(sky[0], sky[1], 420), AF(AG.pick(R, ['#9C7BD8', '#7CC46A', '#2EA8A0', '#E8C45A']), AG.rect(0, 410, 384, 512))];
    const N = { fish: 'a goldfish', toast: 'a slice of toast', carrot: 'a carrot', sprocket: 'Sprocket', teapot: 'a teapot', apple: 'an apple', toque: 'my toque', clock: 'a clock', house: 'a little house', umbrella: 'an umbrella' }[obj];
    if (sit === 'floating') { o.push(...thing('cloud', 120, 330, 120, R, m), ...thing('cloud', 280, 360, 100, R, m), ...thing(obj, 192, 300, 110, R, m)); }
    if (sit === 'giant') { o.push(...thing(obj, 192, 430, 300, R, m), ...thing('house', 330, 430, 60, R, m), ...thing('pine', 40, 430, 60, R, m)); }
    if (sit === 'flying') { o.push(...thing(obj, 192, 280, 120, R, m), AF('#FFFFFF', [[150, 220], [60, 170], [90, 240]]), AF('#FFFFFF', [[234, 220], [324, 170], [294, 240]])); }
    if (sit === 'rain') { o.push(...thing('cloud', 192, 90, 180, R, m, '#D9DEE3')); for (let i = 0; i < 7; i++) o.push(...thing(obj, 40 + i * 50, 170 + (i % 3) * 70, 40, R, m)); }
    if (sit === 'moon') { o.push(...thing('moon', 300, 100, 120), ...thing(obj, 120, 380, 120, R, m), Ln('#FFFFFF', 4, [[120, 300], [290, 120]])); }
    if (sit === 'teacup') { o.push(...thing('cup', 192, 360, 220, R, m, '#F7F0DC'), ...thing(obj === 'fish' ? 'fish' : obj, 192, obj === 'fish' ? 220 : 250, 90, R, m)); }
    const how = { floating: `${N} floating on the clouds`, giant: `a giant ${N.replace(/^(a|an|my) /, '')} as big as a house`, flying: `${N} with wings, flying`, rain: `a cloud raining ${obj === 'toast' ? 'toast' : N.replace(/^(a|an|my) /, '') + 's'}`, moon: `${N} going to the moon`, teacup: obj === 'fish' ? 'a goldfish swimming in a teacup' : `${N} sitting in a giant teacup` }[sit];
    return { o, subject: obj + '/' + sit, vary: sky.join(''), name: `a dream picture: ${how}`, short: 'a dream picture', style: 'surreal', where: pickR([`I dreamed about ${how}. So now it's real. On paper!`, "What if... and then I just kept saying 'what if'!"]) };
  },
  pop(R, m) {
    const obj = AG.pick(R, ['toast', 'apple', 'fish', 'carrot', 'teapot', 'sprocket', 'toque']), cols = AG.shuffle(R, ['#FF6FAE', '#FFD23F', '#2EA8A0', '#E8343B', '#7B4FD6', '#7CC46A', '#FF8C1A']), o = [];
    [[0, 0], [192, 0], [0, 256], [192, 256]].forEach(([x, y], i) => { o.push(AF(cols[i], AG.rect(x, y, x + 192, y + 256)), ...thing(obj, x + 96, y + 200, obj === 'fish' ? 70 : 120, R, m * .3, cols[(i + 2) % cols.length])); });
    return { o, subject: obj, vary: cols.slice(0, 4).join(''), name: `a pop art picture: four ${obj === 'toast' ? 'slices of toast' : obj + 's'} in four colours`, short: 'pop art', style: 'pop art', facts: ['Andy Warhol made the same picture again and again, each time in different colours. Soup cans! Bananas!'], where: 'The same thing four times, but every one is a different colour party!' };
  },
  cutouts(R) {
    const pk = AG.pick(R, ['happy', 'ocean', 'candy', 'primary', 'forest']), P = PAL[pk], bg = AG.pick(R, ['#2E6FD8', '#FFE08A', '#222222', '#F2EAD8']), o = [AF(bg, AG.rect(0, 0, 384, 512))];
    for (let i = 0; i < 9; i++) { const x = 40 + R() * 304, y = 40 + R() * 432, c = AG.pick(R, P.filter(c => c !== bg)); o.push(AF(c, R() < .3 ? AG.star(x, y, 30 + R() * 25, 5 + Math.floor(R() * 3), .5) : AG.blob(x, y, 30 + R() * 30, R, .6, 12))); }
    return { o, subject: pk, vary: bg, name: 'a paper cut-out picture, like leaves and stars', short: 'a cut-out picture', style: 'cut-outs', facts: ['When Henri Matisse got too old to stand and paint, he cut shapes out of painted paper with scissors. He called it drawing with scissors!'], where: 'Wiggly leaf shapes! I imagined I was cutting them out with scissors.' };
  },
  scene(R, m) {
    const v = AG.pick(R, ['flat', 'rainbow', 'train', 'garden', 'snowman', 'rocket']), o = [];
    o.push(AF(v === 'rocket' ? '#1B2350' : '#BFE3F7', AG.rect(0, 0, 384, 420)), AF(v === 'snowman' ? '#FFFFFF' : '#7CC46A', AG.rect(0, 410, 384, 512)));
    if (v === 'flat') o.push(...thing('house', 192, 420, 220, R, m), ...thing('sun', 60, 60, 80, R));
    if (v === 'rainbow') { ['#E8343B', '#FF8C1A', '#FFD23F', '#3E8F55', '#2E6FD8', '#7B4FD6'].forEach((c, i) => o.push(Ln(c, 16, circlePts(192, 400, 170 - i * 16, R, m * .4, 24).filter(p => p[1] <= 402)))); o.push(...thing('cloud', 60, 380, 90, R, m), ...thing('cloud', 324, 380, 90, R, m)); }
    if (v === 'train') { for (let i = 0; i < 3; i++) { const x = 40 + i * 110; o.push(AF(['#E8343B', '#2E6FD8', '#FFD23F'][i], AG.rect(x, 330, x + 95, 400)), Dab('#222', x + 20, 405, 14), Dab('#222', x + 75, 405, 14)); } o.push(AF('#E8343B', AG.rect(330, 300, 370, 400)), Ln('#888', 6, [[0, 418], [384, 418]]), ...thing('cloud', 340, 260, 60, R, m)); }
    if (v === 'garden') { for (let i = 0; i < 6; i++) { const x = 30 + i * 64, h = 80 + R() * 100; o.push(Ln('#3E8F55', 6, [[x, 430], [x, 430 - h]]), AF(AG.pick(R, ['#E8343B', '#FFD23F', '#FF6FAE', '#7B4FD6']), AG.ell(x, 430 - h, 18, 18, R, 3, 10))); } o.push(...thing('sun', 320, 70, 90, R)); }
    if (v === 'snowman') { o.push(AF('#F4F6FA', AG.ell(192, 380, 80, 70, R, m, 16)), AF('#F4F6FA', AG.ell(192, 260, 60, 55, R, m, 16)), AF('#F4F6FA', AG.ell(192, 170, 42, 40, R, m, 14)), ...thing('toque', 192, 150, 80, R, m), ...thing('carrot', 210, 175, 30, R, m), Dab('#222', 178, 162, 5), Dab('#222', 206, 162, 5)); for (let i = 0; i < 16; i++) o.push(Dab('#FFFFFF', R() * 384, R() * 380, 4)); }
    if (v === 'rocket') { o.push(AF('#E8343B', [[192, 90], [232, 180], [232, 330], [152, 330], [152, 180]]), AF('#FFFFFF', AG.ell(192, 210, 20, 20, R, 0, 12)), AF('#FF8C1A', [[160, 330], [192, 410], [224, 330]]), ...thing('moon', 70, 80, 70)); for (let i = 0; i < 14; i++) o.push(AF('#FFE58A', AG.star(R() * 384, R() * 400, 5 + R() * 5))); }
    const NM = { flat: 'our flat, the simple way', rainbow: 'a rainbow over Ottawa', train: 'a little train', garden: 'a garden of tall flowers', snowman: 'a snowman wearing my toque', rocket: 'a rocket going to the moon' }[v];
    return { o, subject: v, vary: '', name: NM, short: NM, style: 'naive', where: pickR(['Simple and bold! That is the best way.', `I just wanted to draw ${NM}. So I did!`]) };
  },
  night(R, m) {
    const sky = AG.pick(R, ['#1B2350', '#2B2D6E', '#0E2A4A']), o = [AF(sky, AG.rect(0, 0, 384, 512))], mx = 60 + R() * 260;
    o.push(AF('#FFF2C4', AG.ell(mx, 90, 38, 38, R, m, 14)));
    for (let i = 0; i < 5; i++) o.push(Ln(AG.pick(R, ['#5FA8D8', '#8FC7F2', '#FFFFFF', '#2E6FD8']), 7, AG.spiral(40 + R() * 300, 140 + R() * 160, 50 + R() * 30, 1.6)));
    for (let i = 0; i < 9; i++) { const x = 20 + R() * 344, y = 20 + R() * 300; o.push(AF('#FFE58A', AG.ell(x, y, 9, 9, R, 0, 10)), Ln('#FFE58A', 3, AG.ell(x, y, 16, 16, R, 0, 12))); }
    o.push(AF('#14202E', AG.hills(430, 20, R() * 6, R, m)), AF('#0B1620', [[60, 512], [80, 250], [100, 512]]));
    return { o, subject: 'swirls', vary: sky + Math.round(mx / 60), name: 'a swirly starry night', short: 'a swirly night', style: 'expressionist', facts: ['Vincent van Gogh painted a night sky full of swirls and glowing stars. It is called The Starry Night!'], where: 'The sky at night feels like it is spinning. So I made it spin!' };
  }
};
// the ways of making it, applied to the plan: each changes how the shapes go onto the paper
const METHODS = {
  wash: { name: '', fact: null, apply: o => o },
  dots: { name: 'made all of little dots', fact: 'Georges Seurat painted with thousands of tiny dots. Up close they are dots; step back, and they melt into a picture!',
    apply: (o, R) => { const out = []; let budget = 260; for (const s of o) { const bb = s.t === 'fill' && s.pts.length > 2 ? box(s.pts) : null;
      if (!bb || bb.area > 384 * 512 * .45 || bb.area < 1200) { out.push(s); continue; }                // big backgrounds stay a wash; little details stay as they are
      out.push(AF(AG.mix(s.c, '#FFFFFF', .55), s.pts));                                                   // a pale underlayer, so the shape still reads
      const n = Math.min(26, Math.max(4, Math.round(bb.area / 650)), budget); budget -= n;
      for (let i = 0, k = 0; i < n && k < n * 4; k++) { const x = bb.x0 + R() * bb.w, y = bb.y0 + R() * bb.h; if (pointIn(s.pts, x, y)) { out.push(Dab(s.c, x, y, 5 + R() * 4)); i++; } } } return out; } },
  outline: { name: 'with bold black outlines', fact: 'Some artists draw thick black outlines round everything, so every shape really pops. Like a comic book!',
    apply: o => [...o, ...o.filter(s => s.t === 'fill' && s.pts.length > 2 && s.pts.length < 30).filter(s => box(s.pts).w < 360).slice(0, 12).map(s => Ln('#222222', 4, [...s.pts, s.pts[0]]))] },
  hatch: { name: 'in crayon-like lines', fact: 'Instead of colouring a shape in, you can fill it with lots of little lines side by side. That is called hatching.',
    apply: (o, R) => { const out = []; for (const s of o) { const bb = s.t === 'fill' && s.pts.length > 2 ? box(s.pts) : null;
      if (!bb || bb.area > 384 * 512 * .45 || bb.area < 2500) { out.push(s); continue; }
      out.push(AF(AG.mix(s.c, '#FFFFFF', .6), s.pts));
      const step = Math.max(9, bb.h / 7); for (let y = bb.y0 + step / 2; y < bb.y1; y += step) { const seg = []; for (let x = bb.x0; x <= bb.x1; x += 3) { const yy = y + (x - bb.x0) * .25; if (pointIn(s.pts, x, yy)) seg.push([x, yy]); } if (seg.length > 3) out.push(Ln(s.c, 4, [seg[0], seg[seg.length - 1]])); } } return out; } }
};
function box(p) { const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.max(0, Math.min(...xs)), x1 = Math.min(384, Math.max(...xs)), y0 = Math.max(0, Math.min(...ys)), y1 = Math.min(512, Math.max(...ys)); return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0, area: (x1 - x0) * (y1 - y0) }; }
function pointIn(poly, x, y) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (((yi > y) !== (yj > y)) && x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi) c = !c; } return c; }
// which ways each of them likes (and borrows from the other now and then)
const METHOD_PREFS = { Wendell: ['wash', 'wash', 'wash', 'dots', 'hatch'], Gus: ['wash', 'wash', 'outline', 'outline', 'dots'] };
// everything ever made, by signature (kept with the memory, so a binder never gets the same picture twice)
function artSeen() {
  const sigs = new Set(MEM.artSigs || []), near = [];
  for (const g of (MEM.gallery || []).concat(MEM.drying ? [MEM.drying] : [])) { if (g.sig) sigs.add(g.sig); if (g.near) near.push(g.near); }
  return { sigs, near: new Set(near.slice(0, 40).concat((MEM.artNear || []).slice(-25))) };
}
// a new piece for this painter. stretch: trying the other one's kind on purpose.
function newArtPiece(painter, stretch) {
  const who = painter === WEN ? 'Wendell' : 'Gus', mine = who === 'Wendell' ? WEN_KINDS : GUS_KINDS, theirs = who === 'Wendell' ? GUS_KINDS : WEN_KINDS;
  const { sigs, near } = artSeen(), seed = (Date.now() ^ (Math.random() * 1e9)) >>> 0;
  for (let tries = 0; tries < 60; tries++) {
    const R = mulberry32((seed + tries * 7919) >>> 0), K = stretch ? theirs : mine, kind = AG.pick(R, Object.keys(K));
    // the way of making it: mostly their own favourites, sometimes the other one's
    const mp = R() < .2 ? METHOD_PREFS[who === 'Wendell' ? 'Gus' : 'Wendell'] : METHOD_PREFS[who], method = /splatter|cutouts|pop|shapes|night/.test(kind) ? 'wash' : AG.pick(R, mp);
    const mess = who === 'Wendell' ? 4 : 14, base = K[kind](R, mess, who);
    const nearKey = `${who === 'Wendell' && !stretch ? 'W' : 'G'}|${kind}|${base.subject}`, sig = `${nearKey}|${base.vary}|${method}`;
    if (sigs.has(sig) || near.has(nearKey)) continue;                     // made before, or too like something in the binders
    const strokes = METHODS[method].apply(base.o, R);
    const name = base.name + (METHODS[method].name ? ', ' + METHODS[method].name : '');
    return { key: 'gen:' + kind, kind, name, short: base.short, style: base.style, where: base.where, sig, near: nearKey, method,
      facts: [base.facts, METHODS[method].fact ? [METHODS[method].fact] : null].filter(Boolean).flat(),
      make: () => strokes.map(s => ({ ...s, pts: s.pts.map(p => [p[0], p[1]]) })) };
  }
  return null;
}
// once, on this device: pictures from before (the dozen fixed ones, made again and again) are thinned out, so no binder
// holds the same picture twice; what's left is renumbered page by page
function dedupeOldBinders() {
  if (MEM.binderDeduped || !MEM.gallery || !MEM.gallery.length) { MEM.binderDeduped = 1; return; }
  const seen = new Set(), keep = [];
  for (const g of MEM.gallery.slice().sort((a, b) => a.t - b.t)) { const k = g.sig ? g.sig : (g.key || g.subject) + '|' + (g.by || ''); if (seen.has(k)) { try { localStorage.removeItem(ART_IMG(g.t)); } catch {} continue; } seen.add(k); keep.push(g); }
  keep.forEach((g, i) => { g.vol = Math.floor(i / BINDER.per) + 1; g.slot = i % BINDER.per; });
  const removed = MEM.gallery.length - keep.length; MEM.gallery = keep.sort((a, b) => b.t - a.t); MEM.binderDeduped = 1;
  if (removed) diag(`Art binders: ${removed} repeated picture${removed === 1 ? '' : 's'} taken out, so every page is different`);
}
