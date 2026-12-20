// ============================================================================
// STAGING MODE — open the show with ?stage (…/Gus-and-Wendall/?stage). The flat stands still; a floor plan of it slides up
// from the bottom. Tap a tool, then tap the plan:
//   Wendell / Gus  — put him there (he turns to face the camera)
//   Camera         — put the camera there; Look at — where it points (heights on the two sliders)
// The ring round each puppet's mark says whether he fits: green, fine; orange, tight (something brushes); red, inside
// something. The red puffs of the bump check work here too. Above the plan is the camera's picture, shaped like an upright
// phone or like a wide screen (the 📱/🖥 button), exactly as the show would frame it. "Hide plan" makes the picture bigger. Each arrangement can be saved under a name ("setups");
// "Copy all" copies them as text to paste to Claude, who builds them into the show, where a skit line can use one with
// the action stage_<name> (both walk to their marks, turn, and the camera cuts to the saved shot).
// ============================================================================
const STAGE_ON = new URLSearchParams(location.search).has('stage');
let STAGE_FOV = 0;                       // the camera's field of view while the phone frame is shown (0: the usual)
// setups built into the show (made in staging mode, then copied here)
const STAGE_SETUPS = {
  'record-corner': { title: 'Record corner: the closer look', Wendell: [.88, .64, Math.PI / 2], Gus: [1.62, .5, -Math.PI / 2], cam: [[1.0, 2.0, 2.0], [1.3, .58, .88]] },
  'dance-floor': { title: 'Dance floor (phone shot)', Wendell: [3.55, 2.95, null], Gus: [2.75, 3.6, null], cam: [[2.3, .3, 2.1], [3.2, 3.2, .95]] }
};
const STAGE = { tool: 'Wendell', view: 'living', plan: true, shape: 'phone', more: false, marks: { Wendell: null, Gus: null }, cam: null, look: null, camZ: 1.6, lookZ: .8 };
const STAGE_VIEWS = { flat: [-.25, 8.75, -.25, 6.75], living: [-.25, 4.65, -.25, 4.5], kitchen: [-.25, 4.65, 3.6, 6.75], bedroom: [4.3, 8.75, -.25, 6.75] };
function stageSaved() { try { return JSON.parse(localStorage.getItem('wg_stage') || '{}'); } catch { return {}; } }
function stageSlug(s) { return String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'setup'; }
// how well a puppet fits at a spot: 2 fits, 1 tight, 0 inside something
function stageFit(name, x, y) {
  if (!OCC.dist) return 2; const i = Math.floor((x - OCC.x0) / OCC.cell), j = Math.floor((y - OCC.y0) / OCC.cell);
  if (i < 0 || j < 0 || i >= OCC.nx || j >= OCC.ny) return 0; const k = j * OCC.nx + i, b = BODY[name];
  const f = OCC.fit && OCC.fit[name] ? OCC.fit[name][k] : OCC.dist[k];
  return f >= b.lo ? 2 : OCC.dist[k] >= .05 ? 1 : 0;
}
// heading that faces a point (as faceToward works it out)
const stageFace = (x, y, tx, ty) => Math.atan2(tx - x, -(ty - y));
function stagePlace(name, x, y, h) {
  const p = name === 'Gus' ? GUS : WEN; if (p.posture !== 'stand') p.stand(); p.endMove();
  if (h == null) h = STAGE.cam ? stageFace(x, y, STAGE.cam[0], STAGE.cam[1]) : p.heading;
  p.setPlace(x, y, h); STAGE.marks[name] = [x, y, h];
}
function stageCam() {
  if (!STAGE.cam) return; const look = STAGE.look || [2.2, 2.2];
  SHOW.camLock = true; DIRECTOR.set(V(STAGE.cam[0], STAGE.cam[1], STAGE.camZ), V(look[0], look[1], STAGE.lookZ), true);
}
// the setup as it is now
function stageNow() {
  const r = v => +v.toFixed(3);
  return { Wendell: STAGE.marks.Wendell && STAGE.marks.Wendell.map(r), Gus: STAGE.marks.Gus && STAGE.marks.Gus.map(r),
    cam: STAGE.cam && [[r(STAGE.cam[0]), r(STAGE.cam[1]), r(STAGE.camZ)], [r((STAGE.look || [2.2, 2.2])[0]), r((STAGE.look || [2.2, 2.2])[1]), r(STAGE.lookZ)]] };
}
function stageLoad(s) {
  if (!s) return;
  if (s.cam) { STAGE.cam = [s.cam[0][0], s.cam[0][1]]; STAGE.camZ = s.cam[0][2]; STAGE.look = [s.cam[1][0], s.cam[1][1]]; STAGE.lookZ = s.cam[1][2]; }
  for (const n of ['Wendell', 'Gus']) if (s[n]) stagePlace(n, s[n][0], s[n][1], s[n][2]);
  stageCam(); stageSync();
}
// used by the show: both walk to their marks (by the route planner), turn, and the camera takes the saved shot
async function stageGo(key, walk = true) {
  const s = STAGE_SETUPS[key] || stageSaved()[key]; if (!s) { diag('No staging setup called ' + key); return; }
  const look = s.cam ? s.cam[0] : null;
  await Promise.all(['Wendell', 'Gus'].map(async (n, i) => {
    const m = s[n]; if (!m) return; const p = n === 'Gus' ? GUS : WEN;
    if (walk) { if (i) await sleep(900); await putAwayHeld(p); if (p.posture !== 'stand') p.stand(); await p.walkPath([[m[0], m[1]]]); await stepTo(p, [m[0], m[1]], look || [m[0], m[1] + 1]); }
    else p.setPlace(m[0], m[1], p.heading);
    if (m[2] != null) p.headingTarget = m[2]; else if (look) p.faceToward(look[0], look[1]);
  }));
  if (s.cam && store.get('cam', 'director') === 'director') { SHOW.camLock = true; DIRECTOR.set(V(...s.cam[0]), V(...s.cam[1]), true); }
}

// ---- the panel ----
function stageUI() {
  const css = document.createElement('style');
  css.textContent = `#stage{position:fixed;left:0;right:0;bottom:0;height:52vh;background:#1d1a17ee;color:#f3ead8;font:13px system-ui;z-index:60;display:flex;flex-direction:column;border-top:2px solid #6b5a43}
  #stage.small{height:auto} #stage.small #stPlanWrap,#stage.small #stMore{display:none} #stMore.hid{display:none}
  #stage .r{display:flex;flex-wrap:wrap;gap:4px;padding:4px 6px;align-items:center}
  #stage button,#stage select,#stage input[type=text]{font:inherit;background:#3a332b;color:#f3ead8;border:1px solid #6b5a43;border-radius:6px;padding:5px 7px}
  #stage button.on{background:#c98a2b;color:#1d1a17;border-color:#c98a2b} #stage input[type=range]{width:90px}
  #stPlanWrap{flex:1;position:relative;min-height:0} #stPlan{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
  #stInfo{font-size:11px;opacity:.8;padding:0 6px 4px}`;
  document.head.append(css);
  const d = document.createElement('div'); d.id = 'stage';
  d.innerHTML = `<div class="r"><b>🎬 Staging</b>
    <button data-t="Wendell" class="on">Wendell</button><button data-t="Gus">Gus</button><button data-t="cam">📷 Camera</button><button data-t="look">✚ Look at</button>
    <button id="stShape">📱</button><button id="stMoreB">⋯</button><button id="stHide">Hide plan</button></div>
  <div id="stMore" class="hid"><div class="r">cam height <input type="range" id="stCamZ" min=".4" max="2.4" step=".05"> look height <input type="range" id="stLookZ" min=".1" max="1.6" step=".05">
    <select id="stView"><option value="living">Living room</option><option value="kitchen">Kitchen</option><option value="bedroom">Bedroom & bath</option><option value="flat">Whole flat</option></select></div>
  <div class="r"><button id="stFaceCam">Face the camera</button><button id="stFaceEach">Face each other</button><button id="stWalk">Walk them in</button></div>
  <div class="r"><input type="text" id="stName" placeholder="setup name" size="12"><button id="stSave">Save</button>
    <select id="stList"></select><button id="stLoad">Load</button><button id="stDel">Delete</button><button id="stCopy">📋 Copy all</button></div></div>
  <div id="stPlanWrap"><canvas id="stPlan"></canvas></div><div id="stInfo"></div>`;
  document.body.append(d);
  d.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { STAGE.tool = b.dataset.t; d.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x === b)); stageInfo(); });
  $('#stHide').onclick = () => { STAGE.plan = !STAGE.plan; d.classList.toggle('small', !STAGE.plan); $('#stHide').textContent = STAGE.plan ? 'Hide plan' : 'Show plan'; stageDraw(); };
  $('#stCamZ').value = STAGE.camZ; $('#stLookZ').value = STAGE.lookZ;
  $('#stCamZ').oninput = e => { STAGE.camZ = +e.target.value; stageCam(); stageInfo(); };
  $('#stLookZ').oninput = e => { STAGE.lookZ = +e.target.value; stageCam(); stageInfo(); };
  $('#stView').onchange = e => { STAGE.view = e.target.value; stageDraw(); };
  $('#stFaceCam').onclick = () => { if (!STAGE.cam) return; for (const n of ['Wendell', 'Gus']) { const m = STAGE.marks[n]; if (m) stagePlace(n, m[0], m[1], stageFace(m[0], m[1], STAGE.cam[0], STAGE.cam[1])); } stageDraw(); };
  $('#stFaceEach').onclick = () => { const a = STAGE.marks.Wendell, b = STAGE.marks.Gus; if (!a || !b) return; stagePlace('Wendell', a[0], a[1], stageFace(a[0], a[1], b[0], b[1])); stagePlace('Gus', b[0], b[1], stageFace(b[0], b[1], a[0], a[1])); stageDraw(); };
  $('#stWalk').onclick = async () => {    // try the walk in: from a spot near the sofa to the marks, the way the show would
    const s = stageNow(); WEN.setPlace(2.05, 1.6, 0); GUS.setPlace(2.05, 2.4, 0); STAGE_SETUPS.__try = s; SHOW.camLock = false;
    await stageGo('__try', true); delete STAGE_SETUPS.__try; stageSync();
  };
  $('#stShape').onclick = () => { STAGE.shape = STAGE.shape === 'phone' ? 'wide' : 'phone'; $('#stShape').textContent = STAGE.shape === 'phone' ? '📱' : '🖥'; STAGE_FOV = STAGE.shape === 'phone' ? 62 : 45; stageDraw(); };
  $('#stMoreB').onclick = () => { STAGE.more = !STAGE.more; $('#stMore').classList.toggle('hid', !STAGE.more); $('#stMoreB').classList.toggle('on', STAGE.more); setTimeout(stageDraw, 30); };
  $('#stSave').onclick = () => { const name = $('#stName').value.trim() || 'setup ' + (Object.keys(stageSaved()).length + 1), all = stageSaved(); all[stageSlug(name)] = { title: name, ...stageNow() };
    try { localStorage.setItem('wg_stage', JSON.stringify(all)); } catch {} stageList(stageSlug(name)); };
  $('#stLoad').onclick = () => { const k = $('#stList').value; stageLoad(STAGE_SETUPS[k] || stageSaved()[k]); };
  $('#stDel').onclick = () => { const k = $('#stList').value, all = stageSaved(); if (!all[k]) return; delete all[k]; try { localStorage.setItem('wg_stage', JSON.stringify(all)); } catch {} stageList(); };
  $('#stCopy').onclick = () => { const t = JSON.stringify(stageSaved(), null, 1);
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { $('#stCopy').textContent = '✓ Copied'; setTimeout(() => $('#stCopy').textContent = '📋 Copy all', 1500); }).catch(() => prompt('Copy this:', t)); };
  const cv = $('#stPlan');
  cv.addEventListener('pointerdown', e => {
    const r = cv.getBoundingClientRect(), [x, y] = stageToRoom(e.clientX - r.left, e.clientY - r.top);
    if (STAGE.tool === 'cam') { STAGE.cam = [x, y]; if (!STAGE.look) STAGE.look = [2.2, 2.2]; stageCam(); }
    else if (STAGE.tool === 'look') { STAGE.look = [x, y]; stageCam(); }
    else stagePlace(STAGE.tool, x, y, null);
    stageSync();
  });
  addEventListener('resize', () => stageDraw()); STAGE.ui = true; STAGE_FOV = 62;
  stageList(); stageSync();
}
function stageList(sel) {
  const el = $('#stList'); el.innerHTML = '';
  for (const [k, s] of Object.entries(STAGE_SETUPS)) if (!k.startsWith('__')) el.add(new Option('★ ' + (s.title || k), k));
  for (const [k, s] of Object.entries(stageSaved())) el.add(new Option(s.title || k, k));
  if (sel) el.value = sel;
}
// the camera's picture, in the space above the panel, shaped like the screen it's for (called instead of the usual render)
function stageRender() {
  if (!STAGE_ON || !STAGE.ui) return false;
  const W2 = innerWidth, H2 = innerHeight, panel = $('#stage').offsetHeight, areaH = Math.max(80, H2 - panel), aspect = STAGE.shape === 'phone' ? 412 / 915 : 16 / 9;
  let w = W2, h = w / aspect; if (h > areaH) { h = areaH; w = h * aspect; }
  const x = (W2 - w) / 2, y = panel + (areaH - h) / 2;
  renderer.setScissorTest(true); renderer.setViewport(0, 0, W2, H2); renderer.setScissor(0, 0, W2, H2);
  const cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(); renderer.setClearColor(0x14110e, 1); renderer.clear(); renderer.setClearColor(cc, ca);
  renderer.setViewport(x, y, w, h); renderer.setScissor(x, y, w, h);
  if (Math.abs(camera.aspect - w / h) > 1e-3) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
  renderer.render(scene, camera); renderer.setScissorTest(false); renderer.setViewport(0, 0, W2, H2);
  return true;
}
function stageInfo() {
  const m = STAGE.marks, f = v => v ? v.slice(0, 2).map(n => n.toFixed(2)).join(', ') : '–', fitTxt = n => m[n] ? ['inside something', 'tight', 'fits'][stageFit(n, m[n][0], m[n][1])] : '';
  $('#stInfo').textContent = `Tool: ${STAGE.tool === 'cam' ? 'camera' : STAGE.tool === 'look' ? 'look at' : STAGE.tool}.  Wendell ${f(m.Wendell)} ${fitTxt('Wendell')}  ·  Gus ${f(m.Gus)} ${fitTxt('Gus')}  ·  camera ${f(STAGE.cam)} h ${STAGE.camZ}  ·  looks at ${f(STAGE.look)} h ${STAGE.lookZ}`;
}
// plan <-> room coordinates
function stageBox() {
  const cv = $('#stPlan'), [x0, x1, y0, y1] = STAGE_VIEWS[STAGE.view], W2 = cv.clientWidth, H2 = cv.clientHeight, sc = Math.min(W2 / (x1 - x0), H2 / (y1 - y0));
  return { x0, x1, y0, y1, sc, ox: (W2 - (x1 - x0) * sc) / 2, oy: (H2 - (y1 - y0) * sc) / 2, W2, H2 };
}
function stageToRoom(px, py) { const b = stageBox(); return [b.x0 + (px - b.ox) / b.sc, b.y1 - (py - b.oy) / b.sc]; }
function stageDraw() {
  const cv = $('#stPlan'); if (!cv || !STAGE.plan) return; const dpr = devicePixelRatio || 1;
  cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr; const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const b = stageBox(), P = (x, y) => [b.ox + (x - b.x0) * b.sc, b.oy + (b.y1 - y) * b.sc];
  g.fillStyle = '#efe6d2'; g.fillRect(0, 0, b.W2, b.H2);
  if (OCC.g) for (let j = 0; j < OCC.ny; j++) for (let i = 0; i < OCC.nx; i++) {
    const k = j * OCC.nx + i; if (!OCC.g[k]) continue; const x = OCC.x0 + i * OCC.cell, y = OCC.y0 + j * OCC.cell;
    if (x < b.x0 - .1 || x > b.x1 || y < b.y0 - .1 || y > b.y1) continue;
    const top = OCC.zhi[k]; g.fillStyle = top > 1.0 ? '#4a4038' : top > .62 ? '#8a7a66' : '#c2b49b';      // walls and tall things dark, low things light
    const [px, py] = P(x, y + OCC.cell); g.fillRect(px, py, OCC.cell * b.sc + .6, OCC.cell * b.sc + .6);
  }
  g.font = '10px system-ui'; g.fillStyle = '#0006';
  for (let x = Math.ceil(b.x0); x <= b.x1; x++) { const [px] = P(x, 0); g.fillText(x + 'm', px + 2, b.H2 - 3); }
  // marks
  for (const n of ['Wendell', 'Gus']) {
    const m = STAGE.marks[n]; if (!m) continue; const [px, py] = P(m[0], m[1]), r = BODY[n].bands[1][2] * b.sc, fit = stageFit(n, m[0], m[1]);
    g.lineWidth = 3; g.strokeStyle = ['#e02020', '#e09020', '#20a040'][fit]; g.fillStyle = n === 'Gus' ? '#7fc6ee' : '#b469a4';
    g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.stroke();
    const hx = Math.sin(m[2]), hy = -Math.cos(m[2]); g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + hx * r * 1.7, py - hy * r * 1.7); g.stroke();
    g.fillStyle = '#000'; g.fillText(n[0], px - 3, py + 4);
  }
  if (STAGE.cam) {
    const [cx, cy] = P(...STAGE.cam), L = STAGE.look || [2.2, 2.2], [lx, ly] = P(...L);
    g.strokeStyle = '#000a'; g.setLineDash([5, 4]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(lx, ly); g.stroke(); g.setLineDash([]);
    // the field of view, as seen from above
    const a = Math.atan2(ly - cy, lx - cx), vh = Math.tan((STAGE.shape === 'phone' ? 62 : 45) * Math.PI / 360), half = Math.atan(vh * (STAGE.shape === 'phone' ? 412 / 915 : 16 / 9)), R = 4 * b.sc;
    g.fillStyle = '#ffd23a33'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, a - half, a + half); g.closePath(); g.fill();
    g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill(); g.fillText('📷', cx - 7, cy - 9);
    g.strokeStyle = '#c00'; g.lineWidth = 2; g.beginPath(); g.moveTo(lx - 5, ly); g.lineTo(lx + 5, ly); g.moveTo(lx, ly - 5); g.lineTo(lx, ly + 5); g.stroke();
  }
}
function stageSync() { stageInfo(); stageDraw(); }
async function stageLoop() {
  previewWake(); diag('Staging mode'); store.set('bumpOn', 'on');
  STAGE.marks.Wendell = [WEN.pos().x, WEN.pos().y, WEN.heading]; STAGE.marks.Gus = [GUS.pos().x, GUS.pos().y, GUS.heading];
  STAGE.cam = [2.2, -1.2]; STAGE.look = [2.3, 2.3]; STAGE.camZ = 1.9; STAGE.lookZ = .9;
  stageUI(); stageCam(); stageSync();
  for (;;) { await sleep(500); for (const n of ['Wendell', 'Gus']) { const p = n === 'Gus' ? GUS : WEN, m = STAGE.marks[n]; if (m && !p.move) { m[0] = p.pos().x; m[1] = p.pos().y; m[2] = p.heading; } } stageInfo(); }
}
