
// ============================================================================
// THE LAPTOP on the kitchen counter, between the two stools. It opens toward the stool side, so Wendell and
// Gus can sit side by side and look at it together. The screen shows a few simple, true "pages".
// ============================================================================
const LAPTOP = { x: 1.5, y: 4.36, z: .8, k: 0, target: 0, page: null };
const OTTAWA_FACTS = [
  ['The Rideau Canal', 'It opened in 1832, and it is a UNESCO World Heritage Site.'],
  ['The Skateway', 'In winter, the Rideau Canal becomes a skating rink almost 8 kilometres long.'],
  ['The Peace Tower', 'Its carillon has 53 bells, and they play music over Parliament Hill.'],
  ['Our city\'s name', 'Ottawa comes from the Algonquin word "adawe", which means "to trade".'],
  ['Tulip time', 'Every May, the Canadian Tulip Festival fills Ottawa with tulips, a tradition that began with a gift from the Netherlands.'],
  ['Capital city', 'Queen Victoria chose Ottawa to be the capital in 1857.'],
  ['Three rivers', 'Ottawa is where three rivers meet: the Ottawa, the Rideau and the Gatineau.']
];
const PLANT_TIPS = ['Water the soil, not the leaves.', 'Check the soil with a finger: dry means water.', 'Morning is a good time to water.', 'Too much water is as bad as too little.', 'Pull off dead flowers so new ones grow.'];
function buildLaptop() {
  const { x, y, z } = LAPTOP, silver = mat('LaptopSilver', '#B9BEC6', .35, .6), dark = mat('LaptopDark', '#2A2D33', .5, .2);
  const g = new THREE.Group(); g.position.set(x, y, z); COLL.kitchen.add(g); LAPTOP.g = g;
  // base, with a keyboard and a trackpad drawn on top
  const base = new THREE.Mesh(new THREE.BoxGeometry(.32, .22, .016), silver); base.position.z = .008; g.add(base);
  const { ctx: kc, tex: ktex } = canvasTex(256, 176); kc.fillStyle = '#AEB3BB'; kc.fillRect(0, 0, 256, 176);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) { const w = r === 4 && c > 3 && c < 9 ? 0 : 1; if (!w) continue; kc.fillStyle = '#2E3138'; kc.fillRect(10 + c * 18.2, 12 + r * 17, 15, 14); }
  kc.fillStyle = '#2E3138'; kc.fillRect(10 + 4 * 18.2, 12 + 4 * 17, 5 * 18.2 - 3, 14);                       // space bar
  kc.fillStyle = '#C3C8CF'; kc.fillRect(88, 112, 80, 52); kc.strokeStyle = '#9AA0A8'; kc.strokeRect(88, 112, 80, 52); ktex.needsUpdate = true;
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(.3, .2), new THREE.MeshStandardMaterial({ map: ktex, roughness: .6 })); kb.position.z = .0165; g.add(kb);
  // the lid, hinged at the back edge; closed it lies flat on the base, open it faces the stools
  const lid = new THREE.Group(); lid.position.set(0, .11, .016); g.add(lid); LAPTOP.lid = lid;
  const shell = new THREE.Mesh(new THREE.BoxGeometry(.32, .22, .008), silver); shell.position.set(0, -.11, .006); lid.add(shell);
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(.31, .21), dark); bezel.rotation.x = Math.PI; bezel.position.set(0, -.11, .0015); lid.add(bezel);
  const { cv, ctx, tex } = canvasTex(512, 320); LAPTOP.ctx = ctx; LAPTOP.tex = tex;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.285, .178), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.rotation.x = Math.PI; scr.position.set(0, -.115, .001); lid.add(scr); LAPTOP.screen = scr;
  // a round Steve's World of Wanders sticker on the top of the lid, just a little askew
  { const st = new THREE.TextureLoader().load(SWOW_LOGO); st.colorSpace = THREE.SRGBColorSpace; st.anisotropy = 4;
    const s = new THREE.Mesh(new THREE.CircleGeometry(.05, 48), new THREE.MeshStandardMaterial({ map: st, transparent: true, roughness: .4, polygonOffset: true, polygonOffsetFactor: -2 })); s.position.set(.02, -.105, .0102); s.rotation.z = Math.PI + .12; lid.add(s); }
  drawLaptopPage('home'); setLid(0, true);
}
function setLid(k, now) { LAPTOP.target = k; if (now) LAPTOP.k = k; }
function updateLaptop(dt) {
  if (!LAPTOP.lid) return;
  LAPTOP.k += (LAPTOP.target - LAPTOP.k) * (1 - Math.exp(-dt * 4));
  LAPTOP.lid.rotation.x = -1.86 * LAPTOP.k;                    // 0 = closed flat, about 107 degrees = open toward the stools
  LAPTOP.screen.visible = LAPTOP.k > .3;
}
function drawLaptopPage(kind) {
  const c = LAPTOP.ctx, W = 512, H = 320; LAPTOP.page = kind;
  const head = (title, col) => { c.fillStyle = '#F4F6FA'; c.fillRect(0, 0, W, H); c.fillStyle = col; c.fillRect(0, 0, W, 54); c.fillStyle = '#fff'; c.font = '700 26px system-ui'; c.textAlign = 'left'; c.fillText(title, 18, 36); c.fillStyle = '#DDE2EA'; c.fillRect(0, 54, W, 3); };
  const wrap = (t, x, y, w, lh, font, col) => { c.font = font; c.fillStyle = col; c.textAlign = 'left'; let line = ''; for (const word of t.split(' ')) { const tt = line ? line + ' ' + word : word; if (c.measureText(tt).width > w) { c.fillText(line, x, y); y += lh; line = word; } else line = tt; } if (line) c.fillText(line, x, y); return y + lh; };
  if (kind === 'weather') {
    head('Ottawa Weather', '#2E6FD8');
    const t = WX.temp == null ? '--' : Math.round(WX.temp) + '°C', k = WX.kind || 'clear';
    c.fillStyle = '#1B2A44'; c.font = '700 84px system-ui'; c.fillText(t, 30, 160);
    c.font = '28px system-ui'; c.fillText((WX.words || k).replace(/^./, s => s.toUpperCase()), 30, 205);
    // a little icon
    if (/rain|drizzle|storm/.test(k)) { c.fillStyle = '#9AA7B8'; c.beginPath(); c.arc(380, 120, 42, 0, 7); c.arc(430, 130, 34, 0, 7); c.fill(); c.strokeStyle = '#2E6FD8'; c.lineWidth = 4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(360 + i * 22, 175); c.lineTo(352 + i * 22, 200); c.stroke(); } }
    else if (/snow/.test(k)) { c.fillStyle = '#B8C4D4'; c.beginPath(); c.arc(380, 120, 42, 0, 7); c.arc(430, 130, 34, 0, 7); c.fill(); c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(355 + i * 18, 190 + (i % 2) * 10, 5, 0, 7); c.fill(); } }
    else if (/cloud|overcast|fog/.test(k)) { c.fillStyle = '#B8C2CF'; c.beginPath(); c.arc(380, 130, 44, 0, 7); c.arc(432, 140, 36, 0, 7); c.arc(340, 145, 30, 0, 7); c.fill(); }
    else { c.fillStyle = '#FFC93C'; c.beginPath(); c.arc(400, 130, 46, 0, 7); c.fill(); c.strokeStyle = '#FFC93C'; c.lineWidth = 6; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; c.beginPath(); c.moveTo(400 + Math.cos(a) * 58, 130 + Math.sin(a) * 58); c.lineTo(400 + Math.cos(a) * 76, 130 + Math.sin(a) * 76); c.stroke(); } }
    const hm = h => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return `${(hh + 11) % 12 + 1}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'a.m.' : 'p.m.'}`; };
    c.fillStyle = '#4A5568'; c.font = '22px system-ui'; c.fillText(`Sunrise ${hm(WX.sunrise)}   ·   Sunset ${hm(WX.sunset)}`, 30, 270);
  } else if (kind === 'fact') {
    const [t, f] = pickR(OTTAWA_FACTS); LAPTOP.fact = [t, f];
    head('Ottawa Facts', '#C8262E');
    c.fillStyle = '#C8262E'; c.font = '700 34px Georgia, serif'; c.fillText(t, 30, 110);
    wrap(f, 30, 160, 450, 36, '28px Georgia, serif', '#1B2A44');
    // a tiny maple leaf
    c.fillStyle = '#C8262E'; c.beginPath(); c.moveTo(470, 270); for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI * 2, r = i % 2 ? 12 : 26; c.lineTo(470 + Math.cos(a) * r, 262 + Math.sin(a) * r); } c.fill();
  } else if (kind === 'plants') {
    head('Looking After a Flower Box', '#3E8F55');
    let y = 100; for (const tip of PLANT_TIPS) { c.fillStyle = '#3E8F55'; c.beginPath(); c.arc(38, y - 8, 6, 0, 7); c.fill(); y = wrap(tip, 56, y, 430, 32, '24px system-ui', '#1B2A44') + 6; }
  } else if (kind === 'art') {
    const a = ART.cur; head('Art of the Day', '#7B4FD6');
    if (a) { c.fillStyle = '#7B4FD6'; c.font = 'italic 700 30px Georgia, serif'; let t = a.title; while (c.measureText(t).width > 460 && t.length > 6) t = t.slice(0, -2); c.fillText(t, 30, 110); wrap([a.artist, a.date].filter(Boolean).join(', '), 30, 155, 450, 32, '26px Georgia, serif', '#1B2A44'); if (a.medium) wrap(a.medium, 30, 215, 450, 30, '22px system-ui', '#4A5568'); }
    else wrap('Press the red button on the Magic Frame to see today\'s artwork!', 30, 120, 450, 36, '28px Georgia, serif', '#1B2A44');
  } else if (kind === 'binder') {
    head('Our Art Binder', '#2E5FA8'); const g = (MEM.gallery || []).slice(0, 4);
    if (!g.length) wrap('No pictures yet. Time to make some art!', 30, 120, 450, 34, '26px system-ui', '#1B2A44');
    // the newest four pages as little pictures
    g.forEach((it, i) => { const x = 20 + i * 122, y = 70, w = 108, h = 144;
      c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x + 3, y + 4, w, h);
      const im = it.img ? artImage(it.t, () => { if (LAPTOP.page === 'binder') drawLaptopPage('binder'); }) : null;
      if (im) c.drawImage(im, x, y, w, h); else { c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w, h); }
      c.fillStyle = '#1B2A44'; c.font = '600 15px system-ui'; let t = it.subject; while (c.measureText(t).width > 112 && t.length > 4) t = t.slice(0, -2); c.fillText(t, x, y + h + 20);
      c.fillStyle = '#5A6A84'; c.font = '13px system-ui'; c.fillText(`by ${it.by}`, x, y + h + 37); });
  } else {
    // the home screen: a calm picture and the time
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7FB8E6'); g.addColorStop(1, '#F4D9A8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#3E8F55'; c.beginPath(); c.moveTo(0, 250); c.quadraticCurveTo(200, 200, 512, 240); c.lineTo(512, 320); c.lineTo(0, 320); c.fill();
    c.fillStyle = '#fff'; c.font = '700 56px system-ui'; c.textAlign = 'center'; const o = ottawaNow(); c.fillText(`${(Math.floor(o.hf) + 11) % 12 + 1}:${String(Math.floor((o.hf % 1) * 60)).padStart(2, '0')}`, 256, 140); c.textAlign = 'left';
  }
  LAPTOP.tex.needsUpdate = true;
}
// sit at the counter and use the laptop together
async function useLaptop(p, page) {
  const sp = sitSpots.stool[p === WEN ? 0 : 1];
  await goTo(p, 'stoolsBack'); await p.walkPath([[sp[0], sp[1] - .45]]); p.faceToward(sp[0], 5); await sleep(350); p.sit(sp[0], sp[1], Math.PI, .53, [sp[0], sp[1] - .45]);
  p.look = V(LAPTOP.x, LAPTOP.y + .05, LAPTOP.z + .12);
  if (LAPTOP.target < 1) { p.play('reach'); await sleep(400); setLid(1); SFX.click(); await sleep(700); }
  if (!page || page !== LAPTOP.page) drawLaptopPage(page || pickR(['weather', 'fact', 'plants', 'art', 'binder']));
  for (let i = 0; i < 5; i++) setTimeout(() => SFX.click(), i * 110 + Math.random() * 60);
  return LAPTOP.page;
}
function closeLaptop() { drawLaptopPage('home'); setLid(0); SFX.click(); }
function laptopWords() {
  if (LAPTOP.target < .5) return 'the laptop on the kitchen counter is closed';
  const p = LAPTOP.page, f = LAPTOP.fact;
  return 'the laptop on the kitchen counter is open, showing ' + ({ weather: `the Ottawa weather (${WX.temp == null ? 'unknown' : Math.round(WX.temp) + ' degrees'}, ${WX.words})`, fact: f ? `an Ottawa fact: "${f[0]}: ${f[1]}"` : 'an Ottawa fact', plants: 'tips for looking after a flower box: ' + PLANT_TIPS.slice(0, 3).join(' '), art: ART.cur ? `"${ART.cur.title}" by ${ART.cur.artist}` : 'the art page', binder: 'their art binder' }[p] || 'its home screen');
}
