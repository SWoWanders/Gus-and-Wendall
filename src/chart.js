// ============================================================================
// THE PULL-DOWN CHART on the kitchen wall (where the map of Canada lives): a classroom roll-down chart.
// A metal roller case up top, a vinyl sheet with a wooden dowel and a ring at the bottom. The picture is printed
// on the sheet, so when it rolls up the picture goes up into the roller with it. It only rolls up when Wendell
// needs a different chart: a little tug on the ring, then he lets it ride up gently (still holding the ring as far
// as he can reach), and pulls the new chart down with the hook on the end of his wooden pointer.
// Charts: 'canada' (the map), 'solar' (the solar system, drawn in solar_chart.js).
// ============================================================================
const CHART = { frac: 1, key: 'canada', tex: {}, spots: {} };
function chartTop() { return MAPW.z + MAPW.h / 2; }
function buildChart() {
  const { x: wallX, y: cy, w, h } = MAPW, top = chartTop();
  // the charts
  const ct = new THREE.TextureLoader().load(CANADA_MAP); ct.colorSpace = THREE.SRGBColorSpace; ct.anisotropy = 8; CHART.tex.canada = ct;
  const st = canvasTex(2048, 1536); CHART.solar = st; CHART.tex.solar = st.tex; st.tex.anisotropy = 8;
  // the sheet (a plane we shorten as it rolls up; the picture slides with it)
  CHART.mat = new THREE.MeshBasicMaterial({ map: ct, toneMapped: false });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(w, 1), CHART.mat); sheet.rotation.copy(eul(FACE_NEG_X)); sheet.position.set(wallX - .03, cy, top - h / 2);
  COLL.kitchen.add(sheet); CHART.sheet = sheet;
  // a thin white border strip behind it, so the edge of the vinyl shows
  // the roller case: a grey metal tube with end caps, hung from two little hooks
  const steel = mat('ChartSteel', '#9AA0A6', .35), steelD = mat('ChartSteelD', '#6E747A', .4);
  new Part('Chart_Roller', .003).rod([wallX - .036, cy - w / 2 - .055, top + .026], [wallX - .036, cy + w / 2 + .055, top + .026], .028, steel, 20)
    .box([wallX - .036, cy - w / 2 - .06, top + .026], [.064, .012, .064], steelD).box([wallX - .036, cy + w / 2 + .06, top + .026], [.064, .012, .064], steelD)
    .box([wallX - .03, cy, top + .006], [.006, w + .06, .012], steelD)
    .rod([wallX - .004, cy - w / 2 + .05, top + .1], [wallX - .03, cy - w / 2 + .05, top + .056], .003, M.Chrome, 6).rod([wallX - .004, cy + w / 2 - .05, top + .1], [wallX - .03, cy + w / 2 - .05, top + .056], .003, M.Chrome, 6)
    .build('kitchen');
  // the dowel and its ring (one group, moved up and down with the sheet)
  const g = new THREE.Group(); COLL.kitchen.add(g); CHART.dowel = g;
  const wood = mat('ChartDowel', '#D8C3A0', .6);
  new Part('Chart_Dowel', .002).rod([0, -w / 2 - .02, 0], [0, w / 2 + .02, 0], .011, wood, 14).cyl([0, 0, -.014], .003, .012, M.Chrome, { segs: 8 }).build('kitchen', { parent: g });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.019, .0032, 8, 24), M.Chrome); ring.rotation.y = Math.PI / 2; ring.position.set(0, 0, -.038); g.add(ring); CHART.ring = ring;
  // the wooden pointer: hangs on a little hook on the wall beside the chart; a brass hook at its tip catches the ring
  const hookAt = V(wallX - .006, cy - w / 2 - .19, 1.34);
  new Part('Pointer_Hook', .002).rod([hookAt.x, hookAt.y, hookAt.z], [hookAt.x - .03, hookAt.y, hookAt.z + .012], .003, M.Brass, 6).build('kitchen');
  const pointer = new Part('Pointer', .002).cyl([0, 0, .27], .0055, .5, mat('PointerWood', '#B07A45', .55), { segs: 10, r2: .0042 }).cyl([0, 0, .016], .0045, .02, M.Black, { segs: 8 })
    .rod([0, 0, .008], [0, 0, -.008], .0018, M.Brass, 6).rod([0, 0, -.008], [0, -.012, -.016], .0018, M.Brass, 6).rod([0, -.012, -.016], [0, -.016, -.004], .0018, M.Brass, 6)
    .sphere([0, 0, .52], .007, M.Brass, { segs: 8, rings: 6 }).build('kitchen');
  // hung by the knob at its top end, tip down
  pointer.position.set(hookAt.x - .03, hookAt.y, hookAt.z - .53); regItem('pointer', pointer, 'the pointer');
  chartApply();
}
// draw the sheet as it is: how far down it is, and which picture
function chartApply() {
  const f = clamp(CHART.frac, 0, 1.08), h = MAPW.h, top = chartTop(), t = CHART.tex[CHART.key];
  if (CHART.mat.map !== t) { CHART.mat.map = t; CHART.mat.needsUpdate = true; }
  // the picture is printed on the material: only its lower part is out of the roller
  t.repeat.set(1, Math.min(1, f)); t.offset.set(0, 0); t.needsUpdate = t.needsUpdate || false;
  CHART.sheet.scale.y = Math.max(f * h, 1e-4); CHART.sheet.position.z = top - f * h / 2; CHART.sheet.visible = f > .004;   // all the way up: nothing of the picture shows
  CHART.dowel.position.set(MAPW.x - .03, MAPW.y, top - f * h - .006);
  if (REF.ottawaPin) REF.ottawaPin.visible = CHART.key === 'canada' && f > .97;
}
function chartSet(key) {
  if (key === 'solar') { drawSolarChart(CHART.solar.ctx, 2048, 1536, new Date()); CHART.spots = SOLAR_SPOTS; CHART.solar.tex.needsUpdate = true; }
  CHART.key = key; chartApply();
}
const chartRing = () => CHART.ring.getWorldPosition(V());
async function chartTo(f, ms, ease = true) {
  const f0 = CHART.frac, t0 = performance.now();
  while (performance.now() - t0 < ms) { const k = Math.min(1, (performance.now() - t0) / ms), e = ease ? k * k * (3 - 2 * k) : k; CHART.frac = f0 + (f - f0) * e; chartApply(); await sleep(16); }
  CHART.frac = f; chartApply();
}
// Wendell, to the front of the chart, with his pointer in hand
async function toChart(p) {
  const here = p.pos(); if (Math.hypot(here.x - (MAPW.x - .45), here.y - MAPW.y) > .9) { await goTo(p, 'kIn'); }
  await p.walkPath([[MAPW.x - .47, MAPW.y - .12]]); p.faceToward(MAPW.x, MAPW.y - .05); await sleep(150);
}
async function takePointer(p) {
  if (p.holding[1] === 'pointer' || p.holding[-1] === 'pointer') { if (p.holding[-1] === 'pointer') p.toRight('pointer'); return; }
  if (p.holding[1] && typeof putAwayHeld === 'function') await putAwayHeld(p);
  const it = ITEMS.pointer, at = root.worldToLocal(it.obj.getWorldPosition(V()));
  p.hurry = 1.4;
  await goTo(p, 'kIn'); p.hurry = 1; await p.walkPath([[MAPW.x - .42, at.y + .1]]); p.faceToward(MAPW.x, at.y);
  p.reach = { side: 1, on: true, grip: 0, target: it.obj.localToWorld(V(0, 0, .45)), lean: .2 }; await sleep(750);
  p.take('pointer', 1); p.reach.grip = 1; await sleep(200); p.reach.on = false; SFX.click && SFX.click();
}
async function putPointerBack(p) {
  if (p.holding[1] !== 'pointer' && p.holding[-1] !== 'pointer') return;
  const it = ITEMS.pointer; it.tilt = 0;
  await goTo(p, 'kIn'); await p.walkPath([[MAPW.x - .42, it.home.pos.y + .1]]); p.faceToward(MAPW.x, it.home.pos.y);
  p.play('reach'); await sleep(450); p.putBack('pointer'); SFX.click && SFX.click(); await sleep(200);
}
// the pointer's tip, steered onto a spot (a point in the house), tilted up toward it
function pointerAim(p, wantFn, tilt = -1.75) {
  const it = ITEMS.pointer; it.tilt = tilt;
  const stop = steerHeld(p, 'pointer', V(0, 0, -.004), wantFn, .55, .12);
  // keep the stick lined up from the hand to the spot (tipped up for high spots, level for low ones)
  const iv = setInterval(() => { if (it.holder !== p) return; const hand = root.worldToLocal(p.arm[p.holding[1] === 'pointer' ? 1 : -1].grip.getWorldPosition(V())), w = wantFn();
    const dz = w.z - hand.z, dh = Math.hypot(w.x - hand.x, w.y - hand.y); it.tilt += (-(Math.PI / 2 + Math.atan2(dz, Math.max(.05, dh))) - it.tilt) * .3;
    // and turned (left or right) toward it
    let yaw = Math.atan2(w.x - hand.x, -(w.y - hand.y)) - p.heading; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw)); yaw = clamp(yaw, -1, 1);
    GRIP_YAW.pointer = (GRIP_YAW.pointer || 0) + (yaw - (GRIP_YAW.pointer || 0)) * .3; }, 40);
  return () => { clearInterval(iv); stop(); it.tilt = 0; GRIP_YAW.pointer = 0; };
}
// change the chart: tug the ring, let it roll up (guiding it as far as he can reach), then hook the ring with
// the pointer and pull the new chart down
async function chartChange(p, key, force = false) {
  if (CHART.key === key && CHART.frac > .95 && !force) return;
  await takePointer(p); await toChart(p);
  const cam = store.get('cam', 'director') === 'director';
  if (cam) { DIRECTOR.set(V(MAPW.x - 2.0, MAPW.y - .25, 1.35), V(MAPW.x, MAPW.y, 1.25), true); SHOW.camLock = true; }
  p.look = chartRing();
  if (CHART.frac > .1) {
    // hand on the ring, a little tug down... then let it ride up, hand following
    holdOn(p, -1, CHART.ring, [0, 0, -.012], { grip: .95, lean: .15 }); await handsReady(CHART.ring); await sleep(150);
    await chartTo(Math.min(1.06, CHART.frac + .06), 380); await sleep(120);
    SFX.click && SFX.click(); SFX.whoosh && SFX.whoosh();
    const reachTop = 1.4, t0 = performance.now(); let let_go = false;
    const f0 = CHART.frac;
    while (CHART.frac > .03) {
      const k = Math.min(1, (performance.now() - t0) / 1500); CHART.frac = f0 + (.02 - f0) * (1 - Math.pow(1 - k, 2)); chartApply();
      if (!let_go && root.worldToLocal(chartRing()).z > reachTop) { let_go = true; letGo(p, -1); }
      p.look = chartRing(); if (k >= 1) break; await sleep(16);
    }
    if (!let_go) letGo(p, -1);
    // the last little bounce, and all the way into the roller: none of the picture left showing, so the change of chart can't be seen
    await chartTo(.05, 120, false); await chartTo(0, 200);
    await sleep(300);
  }
  // the new picture, rolled up inside
  chartSet(key);
  // the pointer's hook catches the ring, and down it comes
  const stop = pointerAim(p, () => root.worldToLocal(chartRing()).add(V(-.004, 0, -.02)), -2.25);
  await sleep(1100);
  SFX.click && SFX.click();
  await chartTo(1.04, 1700); await sleep(150); await chartTo(1.0, 260); SFX.click && SFX.click();
  stop(); await sleep(300);
  p.look = mapPoint([.5, .4]);
  if (cam) { DIRECTOR.set(V(MAPW.x - 2.1, MAPW.y, MAPW.z + .1), V(MAPW.x, MAPW.y, MAPW.z), true); }
}
// point at something on the chart with the pointer: uv across and down on the picture
async function chartPoint(p, uv, ms = 1600) {
  await takePointer(p);
  const q = mapPoint(uv), side = -1;
  const y = Math.max(MAPW.y - .75, Math.min(5.72 - .22, q.y + side * .5));
  await p.walkPath([[MAPW.x - .5, y]]); p.faceToward(q.x, q.y); p.look = q.clone();
  const stop = pointerAim(p, () => mapPoint(uv, .006), q.z > 1.3 ? -2.0 : -1.6);
  CHART.stopAim = stop; await sleep(ms);
}
function chartPointDone() { if (CHART.stopAim) { CHART.stopAim(); CHART.stopAim = null; } }
// both of them to the chart: Wendell by the pointer's hook, Gus on the other side where he can see
async function chartGather() {
  WEN.hurry = GUS.hurry = 1.3;
  // a little chatter on the way, if the walk is a long one
  const far = Math.hypot(WEN.pos().x - MAPW.x, WEN.pos().y - MAPW.y) > 2 || WEN.held();
  if (far) (async () => { await sleep(2500); if (WEN.held()) await performLine({ who: 'Wendell', say: pickR(['Just putting this back where it lives first.', 'Everything in its right place, then the planets.']), e: 'prim' }).catch(() => {});
    await sleep(4000); await performLine({ who: 'Gus', say: pickR(['Planets, planets, planets...', 'I bet Jupiter is the biggest. Or Earth. Earth is pretty big.']), e: 'excited' }).catch(() => {}); })().catch(() => {});
  await Promise.all([(WEN.held() && !(WEN.holding[1] === 'pointer') ? putAwayHeld(WEN) : Promise.resolve()).then(() => goTo(WEN, 'kIn')).then(() => WEN.walkPath([[MAPW.x - .5, MAPW.y - .55]])), sleep(500).then(() => goTo(GUS, 'kIn')).then(() => GUS.walkPath([[MAPW.x - .95, MAPW.y + .32]]))]);
  WEN.hurry = GUS.hurry = 1; for (const q of [WEN, GUS]) { q.faceToward(MAPW.x, MAPW.y); q.look = mapPoint([.5, .45]); }
}
// for scripts: @chart_gather, @chart_solar, @chart_canada, @chart_point:<what>, @chart_pointer_back
async function chartAction(p, arg) {
  const a = String(arg || '');
  if (a === 'solar' && CHART.key === 'solar') { const d = new Date().toDateString(); if (CHART.solarDay !== d) { chartSet('solar'); CHART.solarDay = d; } return; }   // already up: just keep the planets where they are today
  if (a === 'solar') CHART.solarDay = new Date().toDateString();
  if (a === 'solar' || a === 'canada') return chartChange(WEN, a);     // rolled up and changed only if it shows something else
  if (a === 'pointer_back') { chartPointDone(); return putPointerBack(WEN); }
  if (a === 'pointer') return takePointer(WEN);
  if (a === 'gather') return chartGather();
  if (a.startsWith('point:')) {
    const k = a.slice(6), uv = CHART.key === 'solar' ? CHART.spots[k] || CHART.spots[k.toLowerCase()] : null;
    if (!uv) { if (CHART.key === 'canada') return mapPointAt(WEN, k); return; }
    chartPointDone(); await chartPoint(WEN, uv, 1000);
    if (store.get('cam', 'director') === 'director') { const q = mapPoint(uv); DIRECTOR.set(V(q.x - 1.0, clamp(q.y + .35, 4.3, 5.5), q.z + .1), V(q.x, q.y, q.z), true); SHOW.camLock = true; }
  }
}

// ============================================================================
// THE PLANETS: one stop on the chart each time, in turn: the Sun, the four rocky planets, the asteroid belt,
// the four giants, then the size row. At the chart, the solar system pulled down if it isn't already, the pointer
// from its hook, and Wendell tells Gus about today's stop. Each stop has a pool of facts; a few are picked each
// time, so the same planet comes back with different things to say. Numbers are NASA's (rounded the way NASA's
// own pages for children round them). Moon counts are left out on purpose: they keep changing.
// ============================================================================
const PLANET_ORDER = ['sun', 'mercury', 'venus', 'earth', 'mars', 'belt', 'jupiter', 'saturn', 'uranus', 'neptune', 'sizes'];
const W_ = 'Wendell', G_ = 'Gus';
const PLANET_TALKS = {
  sun: { today: 'Today, our very own star. The Sun.', open: [[W_, 'Right in the middle of everything. The Sun.', 'point:sun'], [G_, 'The Sun is a star? I thought stars were little and twinkly!'], [W_, 'Every star you see at night is a sun too. They only look little because they are so very far away.'], [G_, 'So the Sun is a star that lives close to us. Like a neighbour!']],
    facts: [
      [[W_, 'The Sun is enormous. About 109 Earths could sit side by side across it.'], [G_, '109 Earths in a row! That is a long line for the bus.']],
      [[W_, 'And more than a million Earths could fit inside it.'], [G_, 'A million! I can only count to... a lot. Not that much.']],
      [[W_, 'Sunlight takes about eight minutes to travel from the Sun to us.'], [G_, 'So the sunshine on my nose left the Sun eight minutes ago? Hello, old sunshine!']],
      [[W_, 'The Sun is a giant ball of very hot gas. Its surface is about 5,500 degrees.'], [G_, 'Nobody toast marshmallows on it. They would vanish!']],
      [[W_, 'One very important rule. Never, ever look straight at the Sun. Not even with sunglasses. It can hurt your eyes.'], [G_, 'Got it. I look at pictures of the Sun. Not the real one.']],
      [[W_, 'The Sun is about four and a half billion years old. A middle-aged star.'], [G_, 'Middle-aged? Like a grown-up who says their back hurts?'], [W_, 'Rather like that. And it will keep shining for billions of years more.']],
      [[W_, 'The Sun is so big and heavy that its pull keeps all the planets going around it.'], [G_, 'The Sun is the boss of the solar system!']]],
    close: [[W_, 'It is too big to fit in the size row. See? Only its edge fits on the chart.', 'point:size_sun'], [G_, 'The Sun is so big it ran off the chart!']] },
  mercury: { today: "Today's planet is Mercury.", open: [[W_, 'Mercury is the closest planet to the Sun. And the smallest planet of all.', 'point:mercury'], [G_, 'Small and close to the Sun? Like a little marshmallow at a campfire!']],
    facts: [
      [[W_, 'In the daytime, Mercury gets hot enough to melt lead. About 430 degrees!'], [G_, 'Ow, ow, ow! Hot feet!']],
      [[W_, 'But at night it gets colder than anywhere on Earth. About 180 degrees below zero.'], [G_, 'Hot feet AND frozen feet? Mercury needs a blanket.']],
      [[W_, 'Mercury zooms around the Sun faster than any other planet. One trip takes just 88 days.'], [G_, 'So on Mercury, I would have four birthdays every year!']],
      [[W_, 'Mercury is covered in craters, from space rocks bumping into it. It looks a lot like our Moon.'], [G_, 'Bonk, bonk, bonk. Poor Mercury needs a helmet.']],
      [[W_, 'Mercury has hardly any air at all. You could not breathe there.'], [G_, 'Then I would hold my breath. For a very, very short visit.']],
      [[W_, 'Mercury is only a little bit bigger than our Moon.'], [G_, 'A planet the size of a moon! It is a pocket planet.']],
      [[W_, 'A spacecraft called MESSENGER found ice hiding in deep, shady craters near Mercury\'s poles.'], [G_, 'Ice on the planet closest to the Sun? Mercury is full of surprises!']]],
    close: [[W_, 'Here it is, to scale. The tiny grey one.', 'point:size_mercury'], [G_, 'Aww. Hello, little Mercury. You are speedy and very brave.']] },
  venus: { today: "Today's planet is Venus.", open: [[W_, 'Venus is the second planet from the Sun. It is almost the same size as Earth.', 'point:venus'], [G_, 'A twin planet! Does it have a Gus on it?'], [W_, 'Definitely not.']],
    facts: [
      [[W_, 'Venus is the hottest planet of all. Even hotter than Mercury. About 465 degrees.'], [G_, 'Hotter than Mercury? But Mercury is closer to the Sun!'], [W_, 'Good thinking. Venus is wrapped in thick clouds that trap the heat, like a big, puffy blanket.'], [G_, 'Somebody open a window on Venus!']],
      [[W_, 'Venus spins backwards. On Venus, the Sun comes up in the west.'], [G_, 'Backwards? Does it say good morning at bedtime?']],
      [[W_, 'And it spins so slowly that one day on Venus is longer than its whole year.'], [G_, 'A day longer than a year? That is the longest Tuesday ever.']],
      [[W_, 'You can see Venus from Ottawa. It is the brightest planet in our sky, often just after sunset or before sunrise.'], [G_, 'I am going to wave at it tonight. Hello, Venus!']],
      [[W_, 'The air on Venus is so heavy, it would squash you like being deep, deep under the ocean.'], [G_, 'Squashed AND cooked? No thank you, Venus.']],
      [[W_, 'Venus has no moon at all. Not even a little one.'], [G_, 'No moon? Who does Venus say goodnight to?']],
      [[W_, 'Venus is named after the Roman goddess of love and beauty.'], [G_, 'A lovely name for a very grumpy, very hot planet.']]],
    close: [[W_, 'Here it is, to scale. See? Nearly as big as Earth.', 'point:size_venus'], [G_, 'Twins! But I would rather live on the not-boiling one.']] },
  earth: { today: 'Today, the third planet from the Sun. Our home.', open: [[W_, 'Earth. Right here.', 'point:earth'], [G_, 'Hey! That is where we live! Hello, us!']],
    facts: [
      [[W_, 'Earth is the only planet we know of with living things on it. Plants, animals, and people.'], [G_, 'And puppets.'], [W_, 'And puppets.']],
      [[W_, 'Most of Earth is covered in water. Oceans cover about seven tenths of it.'], [G_, 'So Earth is mostly a big puddle. With bits of land in it.']],
      [[W_, 'Earth is always moving. It goes around the Sun at about 30 kilometres every second.'], [G_, 'Every second? Then why is my hair not blowing?'], [W_, 'Because the air, the house, and all of us are moving right along with it.']],
      [[W_, 'One trip around the Sun takes about 365 days. That is one year.'], [G_, 'One trip around the Sun... and then I get a birthday cake!']],
      [[W_, 'Earth spins all the way around once a day. When our side faces the Sun, it is daytime.'], [G_, 'And when we face away, it is bedtime. Goodnight, Sun!']],
      [[W_, 'Earth is tilted a little. That tilt is why we have seasons. Summer, and winter.'], [G_, 'So the tilt is why Ottawa gets so much snow? Tilt it back!']],
      [[W_, 'Earth has one big Moon. It goes around us about once a month.'], [G_, 'Our Moon is the best moon. I have met it. Well, I have waved at it.']]],
    close: [[W_, 'Here is Earth, to scale. That little blue dot.', 'point:size_earth'], [G_, 'Little? It is the biggest thing I have ever stood on!']] },
  mars: { today: "Today's planet is Mars.", open: [[W_, 'Mars is the fourth planet from the Sun. People call it the red planet.', 'point:mars'], [G_, 'Is it red because it is embarrassed?'], [W_, 'No. Its dust is full of iron that has gone rusty. Rust is reddish.'], [G_, 'A rusty planet! Like an old nail!']],
    facts: [
      [[W_, 'Mars has the tallest volcano in the whole solar system. Olympus Mons. About two and a half times as tall as Mount Everest.'], [G_, 'Whoa. You would need a really long ladder.']],
      [[W_, 'Mars has two little moons, called Phobos and Deimos.'], [G_, 'Two moons! Twice the moonlight!']],
      [[W_, 'Robots called rovers are driving around on Mars, taking pictures and studying the rocks.'], [G_, 'Robots on Mars! Sprocket, you could be an astronaut!']],
      [[W_, 'A day on Mars is only a little longer than a day on Earth. About 24 and a half hours.'], [G_, 'Half an hour extra every day? That is extra play time!']],
      [[W_, 'Mars has a much weaker pull than Earth. You could jump about three times as high there.'], [G_, 'Boing! I would be the best jumper on Mars!']],
      [[W_, 'Sometimes dust storms on Mars grow so big they cover the whole planet.'], [G_, 'The whole planet? Somebody get a really big broom.']],
      [[W_, 'Mars has ice caps at its north and south poles, a bit like Earth.'], [G_, 'Mars has a North Pole too! Does Santa have a summer house there?']]],
    close: [[W_, 'Here it is, to scale. About half as wide as Earth.', 'point:size_mars'], [G_, 'A little red planet with a giant volcano. I like Mars.']] },
  belt: { today: 'Today, something between the planets. The asteroid belt.', open: [[W_, 'See this band of dots between Mars and Jupiter? That is the asteroid belt.', 'point:belt'], [G_, 'A belt? Whose pants is it holding up?'], [W_, 'Ha. Nobody\'s. It is a giant ring of rocky pieces going around the Sun. Asteroids.'], [G_, 'Space rocks! Millions of them?'], [W_, 'Millions, yes. Most are quite small.']],
    facts: [
      [[W_, 'The biggest one is called Ceres. It is round, and it is called a dwarf planet.'], [G_, 'A dwarf planet. A planet that is still growing, like me!']],
      [[W_, 'If you squished every asteroid in the belt together, it would still be smaller than our Moon.'], [G_, 'All those rocks, and they would only make a little moon-ball.']],
      [[W_, 'In films, spaceships have to dodge asteroids. But really, they are very far apart. Spacecraft have flown through safely.'], [G_, 'No bumping? I will not need my space helmet. Maybe just a hat.']],
      [[W_, 'A spacecraft called Dawn visited the two biggest asteroids, Vesta and Ceres.'], [G_, 'A spaceship that visits rocks. Hello, rocks! Nice to meet you!']],
      [[W_, 'Asteroids are leftovers from when the planets were made, a very, very long time ago.'], [G_, 'Leftovers! Like the cookie crumbs at the bottom of the jar.']]],
    close: [[W_, 'Rocky planets on the inside, then the belt, then the giants on the outside.', 'point:inner'], [G_, 'The belt is in the middle. Like the belt on my middle!']] },
  jupiter: { today: "Today's planet is Jupiter.", open: [[W_, 'Jupiter is the fifth planet from the Sun, and the biggest planet of all.', 'point:jupiter'], [G_, 'How big? Bigger than our fridge?'], [W_, 'More than a thousand Earths could fit inside it.'], [G_, 'A thousand Earths! That is a lot of Ottawas.']],
    facts: [
      [[W_, 'Jupiter is a gas giant. It is made mostly of gas, so there is no ground to stand on.'], [G_, 'No ground? Then where do you put your feet?'], [W_, 'You don\'t.']],
      [[W_, 'See the red spot? That is a giant storm, bigger than the whole Earth.'], [G_, 'A storm bigger than Earth! Everybody bring an umbrella!']],
      [[W_, 'Jupiter spins faster than any other planet. One day there lasts less than ten hours.'], [G_, 'Ten-hour days? Breakfast, lunch, supper, bed, really fast!']],
      [[W_, 'Jupiter has the biggest moon in the solar system, Ganymede. It is even bigger than the planet Mercury.'], [G_, 'A moon bigger than a planet! Jupiter does everything big.']],
      [[W_, 'In 1610, Galileo looked at Jupiter with a telescope and saw four moons going around it.'], [G_, 'Four moons! Galileo must have said wowee.']],
      [[W_, 'Jupiter has rings too. They are just very faint, so they are hard to see.'], [G_, 'Shy rings! They are hiding from Saturn.']]],
    close: [[W_, 'Here it is, to scale. Look how big it is next to Earth.', 'point:size_jupiter'], [G_, 'Earth looks like a pea next to a pumpkin!']] },
  saturn: { today: "Today's planet is Saturn.", open: [[W_, 'Saturn is the sixth planet from the Sun. The one with the beautiful rings.', 'point:saturn'], [G_, 'The fancy one! It is wearing a hula hoop!']],
    facts: [
      [[W_, 'The rings are made of pieces of ice and rock. Some are as small as a speck of dust, and some are as big as a house.'], [G_, 'House-sized ice cubes! For a really big glass of lemonade.']],
      [[W_, 'Saturn is a gas giant, like Jupiter. And it is so light for its size that it would float in water.'], [G_, 'Saturn could take a bubble bath!'], [W_, 'If you could find a bathtub big enough. Which you could not.'], [G_, 'Not even if we let SOME of the water out first?']],
      [[W_, 'Saturn has a big moon called Titan, with thick air and lakes. Not of water, but of a very, very cold liquid called methane.'], [G_, 'Brrr. Not a good lake for swimming.']],
      [[W_, 'One trip around the Sun takes Saturn about 29 of our years.'], [G_, 'So a Saturn birthday only comes every 29 years. Better make the cake extra big.']],
      [[W_, 'The rings are very, very wide, but very thin. In most places, only about as thick as a house is tall.'], [G_, 'Wide and thin. Like a pancake! A space pancake!']],
      [[W_, 'At Saturn\'s north pole there is a storm shaped like a hexagon. A shape with six sides.'], [G_, 'A six-sided storm! Saturn is good at shapes.']],
      [[W_, 'A spacecraft called Cassini went around Saturn for thirteen years, taking pictures of it.'], [G_, 'Thirteen years! That is longer than I have been alive. Almost.']]],
    close: [[W_, 'Here it is, to scale, with its rings.', 'point:size_saturn'], [G_, 'Still the fanciest planet on the chart.']] },
  uranus: { today: "Today's planet is Uranus.", open: [[W_, 'Uranus is the seventh planet from the Sun. It is an ice giant.', 'point:uranus'], [G_, 'An ice giant! Is it a big snowman?'], [W_, 'Not quite. It is mostly gas and icy stuff. The gas makes it look blue-green.']],
    facts: [
      [[W_, 'Here is the funny part. Uranus is tipped right over on its side. It rolls around the Sun like a ball.'], [G_, 'It fell over! Somebody help it up!']],
      [[W_, 'One trip around the Sun takes Uranus 84 of our years. Because it is on its side, each end gets about 42 years of sunshine, then 42 years of darkness.'], [G_, '42 years of night? That is a very long bedtime.']],
      [[W_, 'Uranus has the coldest air of any planet. Colder than 200 degrees below zero.'], [G_, 'Colder than an Ottawa winter? I didn\'t know anything could be colder than an Ottawa winter.']],
      [[W_, 'Uranus was the first planet ever found with a telescope. By William Herschel, in England, in 1781.'], [G_, 'In England! Like you, big brother!'], [W_, 'Indeed. Though I was born a little bit later than 1781.']],
      [[W_, 'Uranus has thin, dark rings too, going around it the wrong way up, because it is on its side.'], [G_, 'Sideways rings on a sideways planet. Uranus is silly.']],
      [[W_, 'Many of its moons are named after characters from Shakespeare\'s plays.'], [G_, 'A moon named after a play? I would like a moon called Gus.']],
      [[W_, 'Only one spacecraft has ever visited Uranus. Voyager 2, in 1986.'], [G_, 'Only one visitor? Uranus must be lonely. We should send a postcard.']]],
    close: [[W_, 'Here it is, to scale. About four times as wide as Earth.', 'point:size_uranus'], [G_, 'A big, blue-green, sideways ball. I like it.']] },
  neptune: { today: "Today's planet is Neptune.", open: [[W_, 'Neptune is the eighth planet, the farthest one from the Sun.', 'point:neptune'], [G_, 'The last one! The caboose!']],
    facts: [
      [[W_, 'Neptune is an ice giant, and it is a deep, beautiful blue.'], [G_, 'Blue like the ocean! But much, much colder.']],
      [[W_, 'Neptune has the fastest winds in the solar system. More than two thousand kilometres an hour.'], [G_, 'Hold on to your hat! Especially if your hat is a toque!']],
      [[W_, 'Neptune is so far away that you need a telescope to see it. Scientists found it with arithmetic first, in 1846, and then looked exactly where the numbers said.'], [G_, 'Math found a planet? I am going to do my math homework extra nice now.']],
      [[W_, 'One trip around the Sun takes Neptune about 165 of our years.'], [G_, 'So nobody has ever had a Neptune birthday!'], [W_, 'Not even Neptune. Since it was found in 1846, it has gone around the Sun just once. It finished in 2011.'], [G_, 'Happy first birthday, Neptune! You took your time.']],
      [[W_, 'Neptune\'s biggest moon, Triton, goes around it backwards.'], [G_, 'Backwards! Triton must be walking home the long way.']],
      [[W_, 'Only one spacecraft has ever visited Neptune. Voyager 2, in 1989. It took twelve years to get there.'], [G_, 'Twelve years in the car? Are we there yet? Are we there yet?']],
      [[W_, 'Sunlight on Neptune is very dim. Midday there would look a lot like dusk here.'], [G_, 'Always nearly bedtime on Neptune. No wonder it is so sleepy and blue.']]],
    close: [[W_, 'Here it is, to scale. Almost the same size as Uranus.', 'point:size_neptune'], [G_, 'The blue twins of the outside!']] },
  sizes: { today: 'Today, the size row. All the planets, drawn to the right size.', open: [[W_, 'Along the bottom, every planet drawn to scale. Small ones, big ones.', 'point:sizes'], [G_, 'Like a family photo, from shortest to tallest! Well, sort of.']],
    facts: [
      [[W_, 'Here is Earth. That little blue dot.', 'point:size_earth'], [G_, 'Our whole house is on that little dot? And Ottawa? And Mr. Fennimore?'], [W_, 'All of it.']],
      [[W_, 'Mercury is the smallest. Hardly more than a speck here.', 'point:size_mercury'], [G_, 'Tiny Mercury! I need my squinting eyes.']],
      [[W_, 'Jupiter is the biggest planet. About eleven Earths could line up across it.', 'point:size_jupiter'], [G_, 'Eleven Earths! Jupiter is the big brother of the planets.'], [W_, 'Hm. I suppose it is.']],
      [[W_, 'Saturn is the second biggest. Its rings are wider than the planet itself.', 'point:size_saturn'], [G_, 'Its hula hoop is bigger than it is!']],
      [[W_, 'Uranus and Neptune are almost the same size. Both about four times as wide as Earth.', 'point:size_neptune'], [G_, 'Medium-giant twins!']],
      [[W_, 'And the Sun is so huge, only its edge fits on the chart. About 109 Earths across.', 'point:size_sun'], [G_, 'The Sun would not even fit in our kitchen. Or our house. Or Ottawa!']],
      [[W_, 'Venus and Earth are nearly the same size.', 'point:size_venus'], [G_, 'Earth and Venus could share clothes!']]],
    close: [[W_, 'Four small rocky planets, then four big giants.', 'point:size_mars'], [G_, 'Small, small, small, small, BIG, BIG, BIG, BIG!']] }
};
function planetLines() {
  const n = +store.get('planetNext', 0), forced = new URLSearchParams(location.search).get('planet'), k = PLANET_TALKS[forced] ? forced : PLANET_ORDER[n % PLANET_ORDER.length]; if (!forced) store.set('planetNext', n + 1);   // ?planet=mars for testing
  const P = PLANET_TALKS[k]; planetLines.last = P.name || k[0].toUpperCase() + k.slice(1); const S2 = (who, say, a = null, e = null) => ({ who, say, a: a ? 'chart_' + a : null, e: e || (who === 'Gus' ? pickR(['excited', 'silly', 'happy', 'surprised']) : 'happy'), g: a && a.startsWith('point') ? 'point' : null });
  const facts = P.facts.map((f, i) => [Math.random(), i, f]).sort((a, b) => a[0] - b[0]).slice(0, 3 + (Math.random() < .5 ? 1 : 0)).sort((a, b) => a[1] - b[1]).map(x => x[2]);   // 3 or 4 facts, kept in their order
  const out = [
    S2('Gus', pickR(['Big brother, can we do The Planets?', 'Space time! Where are we visiting today?', 'Wendell! Tell me about space! Please, please, please?'])),
    S2('Wendell', pickR(['Splendid idea. To the chart.', 'The Planets it is. Come along, to the chart.']), 'gather'),
    CHART.key !== 'solar' ? S2('Wendell', 'First, the solar system. Up goes this one, and down comes the new one.', 'solar') : S2('Wendell', 'The solar system is already on the chart. Good.', 'solar'),
    S2('Wendell', pickR(['Now, my pointer.', 'And my trusty pointer.']), 'pointer'),
    S2('Wendell', P.today)];
  for (const block of [P.open, ...facts, P.close]) for (const [who, say, at] of block) out.push(S2(who, say, at || null));
  if (HOLST_PLAYS.includes(k)) {      // Holst wrote music for this one: off to the record player, and up into space
    out.push(S2('Wendell', 'Now, a treat.', 'pointer_back'));
    out.push(S2('Wendell', 'With the help of some music, we can use our imaginations to see the planets in our solar system up close!'));
    out.push(S2('Gus', pickR(['Space music? Yes, please!', 'Ooh! Up close! Let\'s go!'])));
    out.push({ who: 'Wendell', say: 'That was something!', a: 'holst_go:' + k, e: 'surprised', g: null });
    out.push({ who: 'Gus', say: pickR([`We sat on ${P.today.match(/planet is (\w+)/) ? P.today.match(/planet is (\w+)/)[1] : 'a planet'}! Thank you, big brother!`, 'That was out of this world! Thank you, big brother!']), a: 'holst_away', e: 'excited', g: 'hug' });
    return out;
  }
  out.push(S2('Wendell', pickR(['Next time, somewhere else in the solar system.', 'And next time, another stop on the chart.']), 'pointer_back'));
  out.push(S2('Gus', pickR(['I can\'t wait! Thank you, big brother!', 'Space is the best. Thank you, big brother!', 'That was out of this world!'])));
  return out;
}
