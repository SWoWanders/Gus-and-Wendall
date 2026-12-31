// ============================================================================
// THE VCR (vcr.js): records the show as a video file (MP4), picture and sound together, straight from the page.
// Nothing leaves the browser and nothing costs anything: the browser's own video recorder (MediaRecorder) films the
// 3D picture (with the captions drawn on, as they appear on screen) and takes the sound from the show's own mixer.
//   ⏺ button (top right) ..... start / stop a recording by hand; the file downloads when it stops
//   Settings > Save videos ... Off, Each episode, or Each skit (every story, mealtime and Puttering Time as its own file,
//                               named after it). The all-day show itself carries on exactly as before either way.
// Long recordings are written a few seconds at a time into the browser's private file storage (not kept in memory),
// so a whole episode is fine on a phone. Voices: the Kokoro voices are recorded; the phone's own voices are spoken by
// the phone itself, outside the page, so they can't be.
// ============================================================================
const VCR = { on: false, rec: null, cv: null, ctx: null, dest: null, sink: null, t0: 0, name: '', auto: null, mime: '', ext: 'mp4', timer: null };
function vcrMime() {
  if (typeof MediaRecorder === 'undefined') return null;
  for (const m of ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1.4D401F,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4;codecs=avc3,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'])
    try { if (MediaRecorder.isTypeSupported(m)) return m; } catch {}
  return null;
}
const vcrSlug = s => String(s || 'Wendell and Gus').replace(/[^\w\s'-]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 60) || 'Wendell and Gus';
function vcrStamp() { const o = ottawaNow(), hh = Math.floor(o.hf), mm = Math.round((o.hf - hh) * 60); return `${o.date.replace(/-(\w+)-/, (m, mo) => '-' + String(TR_MONTHS.indexOf(mo) + 1).padStart(2, '0') + '-').replace(/-(\d)$/, '-0$1')} ${String(hh).padStart(2, '0')}.${String(mm).padStart(2, '0')}`; }
// where the pieces go while recording: the browser's private file storage if it has one, otherwise memory
async function vcrSink(name) {
  try {
    const dir = await navigator.storage.getDirectory(), fh = await dir.getFileHandle(name, { create: true }), w = await fh.createWritable();
    let q = Promise.resolve();
    return { kind: 'disk', write: b => { q = q.then(() => w.write(b)).catch(e => diag('Recorder: ' + e.message)); }, close: async () => { await q; await w.close(); return fh.getFile(); } };
  } catch {
    const parts = []; return { kind: 'memory', write: b => parts.push(b), close: async () => new Blob(parts, { type: VCR.mime }) };
  }
}
// old recordings left in the private storage from earlier visits are cleared out (they were downloaded already)
async function vcrTidy() { try { const dir = await navigator.storage.getDirectory(); for await (const [n] of dir.entries()) if (/^vcr-/.test(n)) await dir.removeEntry(n).catch(() => {}); } catch {} }
async function vcrStart(name) {
  if (VCR.on) return; const mime = vcrMime();
  if (!mime) { toast('This browser can\'t record video. Chrome on a computer or an Android phone can.'); return; }
  initAudio(); if (AC.state === 'suspended') try { await AC.resume(); } catch {}
  VCR.mime = mime; VCR.ext = /mp4/.test(mime) ? 'mp4' : 'webm'; VCR.name = vcrSlug(name);
  // the picture: the 3D view copied onto a flat canvas each frame (with the caption drawn on), at most 1280 on its long side
  VCR.wide = store.get('vcrShape', 'wide') === 'wide';
  const src = renderer.domElement, k = Math.min(1, 1280 / Math.max(src.width, src.height)), w = VCR.wide ? 1280 : Math.round(src.width * k / 2) * 2, h = VCR.wide ? 720 : Math.round(src.height * k / 2) * 2;
  VCR.cv = VCR.cv || document.createElement('canvas'); VCR.cv.width = w; VCR.cv.height = h; VCR.ctx = VCR.cv.getContext('2d');
  if (!VCR.wide) VCR.frame(); else { VCR.ctx.fillStyle = '#000'; VCR.ctx.fillRect(0, 0, w, h); } const vs = VCR.cv.captureStream(30);
  // the sound: everything the show plays goes through its limiter; a copy of that goes to the recorder
  VCR.dest = VCR.dest || AC.createMediaStreamDestination(); try { masterLim.connect(VCR.dest); } catch {}
  const stream = new MediaStream([...vs.getVideoTracks(), ...VCR.dest.stream.getAudioTracks()]);
  VCR.sink = await vcrSink(`vcr-${Date.now()}.${VCR.ext}`);
  try { VCR.rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: w * h > 600000 ? 4500000 : 3000000, audioBitsPerSecond: 128000 }); }
  catch (e) { toast('The recorder could not start: ' + e.message); return; }
  VCR.rec.ondataavailable = e => { if (e.data && e.data.size) VCR.sink.write(e.data); };
  VCR.rec.start(2000); VCR.on = true; VCR.t0 = performance.now();
  vcrShow(); VCR.timer = setInterval(vcrShow, 1000);
  diag(`Recording "${VCR.name}" (${mime}, ${w}×${h}${VCR.sink.kind === 'memory' ? ', kept in memory' : ''})`);
  if (KOKO.engine() === 'phone') toast('Recording. Note: the phone\'s own voices can\'t go into a video. For voices, pick the Kokoro voices in Settings.', 7000);
  else toast(`Recording: ${VCR.name}`, 2200);
}
async function vcrStop(save = true) {
  if (!VCR.on || !VCR.rec) return; const rec = VCR.rec, name = VCR.name, secs = Math.round((performance.now() - VCR.t0) / 1000);
  VCR.on = false; clearInterval(VCR.timer); vcrShow();
  await new Promise(res => { rec.onstop = res; try { rec.requestData(); } catch {} rec.stop(); setTimeout(res, 4000); });
  try { masterLim.disconnect(VCR.dest); } catch {}
  const file = await VCR.sink.close(); VCR.rec = null; VCR.sink = null;
  if (!save || secs < 2) return;
  const blob = file.type ? file : new Blob([file], { type: VCR.mime }), url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = `${name} (${vcrStamp()}).${VCR.ext}`; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 120000);
  diag(`Saved the video "${a.download}" (${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}, ${(blob.size / 1048576).toFixed(1)} MB)`);
  toast(`Saved: ${a.download}`, 4000);
}
// each frame, right after the 3D picture is drawn: copy it, and draw the caption the way it looks on screen
VCR.frame = function (sr) {
  const c = VCR.ctx, cv = VCR.cv; if (!c) return; const W = cv.width, H = cv.height;
  if (sr) c.drawImage(renderer.domElement, sr[0], sr[1], sr[2], sr[3], 0, 0, W, H); else c.drawImage(renderer.domElement, 0, 0, W, H);
  const cap = $('#cap'); if (!cap || !cap.classList.contains('on') || !cap.textContent.trim()) return;
  const s = sr ? H / 620 : H / Math.max(1, innerHeight), fs = Math.round((sr ? 19 : Math.max(15, Math.min(20, innerWidth * .023))) * s), pad = 10 * s, maxW = Math.min(W * .92, 720 * s) - pad * 2;
  const b = cap.querySelector('b'), who = b ? b.textContent.trim() : '', said = cap.textContent.slice(who.length).trim();
  c.font = `${fs}px system-ui, sans-serif`; const words = said.split(/\s+/), lines = []; let line = '';
  const whoW = who ? (c.font = `700 ${fs}px system-ui, sans-serif`, c.measureText(who + ' ').width) : 0; c.font = `${fs}px system-ui, sans-serif`;
  for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (c.measureText(t).width + (lines.length ? 0 : whoW) > maxW && line) { lines.push(line); line = wd; } else line = t; }
  if (line) lines.push(line);
  const lh = fs * 1.3, bw = Math.min(maxW, Math.max(...lines.map((l, i) => c.measureText(l).width + (i ? 0 : whoW)))) + pad * 2, bh = lines.length * lh + pad * 1.6;
  const x = (W - bw) / 2, y = H - 16 * s - bh;
  c.fillStyle = 'rgba(20,16,12,.72)'; c.beginPath(); (c.roundRect ? c.roundRect(x, y, bw, bh, 12 * s) : c.rect(x, y, bw, bh)); c.fill();
  c.textBaseline = 'top'; c.fillStyle = '#fff';
  lines.forEach((l, i) => { let lx = x + pad + (bw - pad * 2 - c.measureText(l).width - (i ? 0 : whoW)) / 2; const ly = y + pad * .8 + i * lh;
    if (!i && who) { c.font = `700 ${fs}px system-ui, sans-serif`; c.fillText(who, lx, ly); lx += whoW; c.font = `${fs}px system-ui, sans-serif`; } c.fillText(l, lx, ly); });
};
// a wide (16:9) recording: each frame, before the screen's own picture, the same scene is drawn once more as a landscape
// shot into a strip of the canvas, copied off to the recording, and then drawn over by the normal picture (so the
// screen never shows it). The phone works a little harder while it records.
VCR.wideShot = function () {
  const cv = renderer.domElement, pr = renderer.getPixelRatio();
  let vw = cv.width, vh = Math.round(vw * 9 / 16); if (vh > cv.height) { vh = cv.height; vw = Math.round(vh * 16 / 9); }
  const fa = camera.aspect, ff = camera.fov;
  camera.aspect = 16 / 9; camera.fov = 45; camera.updateProjectionMatrix();
  renderer.setScissorTest(true); renderer.setViewport(0, 0, vw / pr, vh / pr); renderer.setScissor(0, 0, vw / pr, vh / pr);
  renderer.render(scene, camera);
  VCR.frame([0, cv.height - vh, vw, vh]);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, innerWidth, innerHeight); renderer.setScissor(0, 0, innerWidth, innerHeight);
  camera.aspect = fa; camera.fov = ff; camera.updateProjectionMatrix();
};
// while recording, the buttons get out of the way; a tap anywhere brings them back for a few seconds (to stop it)
function vcrPeek() { if (!VCR.on) return; document.body.classList.add('vcrPeek'); clearTimeout(VCR.peekT); VCR.peekT = setTimeout(() => document.body.classList.remove('vcrPeek'), 3500); }
function vcrShow() {
  document.body.classList.toggle('vcrRecording', VCR.on); if (!VCR.on) document.body.classList.remove('vcrPeek');
  const b = $('#bVcr'), r = $('#vcrRec'); if (!b) return;
  b.textContent = VCR.on ? '⏹' : '⏺'; b.title = VCR.on ? 'Stop recording (saves the video)' : 'Record a video';
  b.classList.toggle('vcrOn', VCR.on);
  if (r) { r.classList.toggle('on', VCR.on); const s = Math.round((performance.now() - VCR.t0) / 1000); r.textContent = `● REC ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
}
// automatic: a whole episode, or each skit, as its own file (Settings > Save videos)
function vcrAutoStart(kind, name) { if (store.get('vcrAuto', 'off') !== kind || VCR.on) return; VCR.auto = kind; vcrStart(name).catch(e => diag('Recorder: ' + e.message)); }
function vcrAutoStop(kind) { if (VCR.auto !== kind) return; VCR.auto = null; vcrStop(true).catch(e => diag('Recorder: ' + e.message)); }
async function vcrPart(name, fn) {
  try { stopAllDancing(); } catch {}      // (a dance from the skit before never carries on into this one)
  const mine = store.get('vcrAuto', 'off') === 'skit' && !VCR.on;
  if (mine) vcrAutoStart('skit', name);
  try { return await fn(); } finally { if (mine) vcrAutoStop('skit'); }
}
function vcrUI() {
  const css = document.createElement('style');
  css.textContent = `#vcrRec{position:fixed;top:calc(12px + env(safe-area-inset-top));left:12px;z-index:6;color:#fff;background:rgba(160,20,20,.85);font:700 13px system-ui;padding:4px 9px;border-radius:999px;display:none;pointer-events:none}
  #vcrRec.on{display:block;animation:vcrBlink 1.6s infinite} @keyframes vcrBlink{50%{opacity:.55}} .hb.vcrOn{background:#C8342C;color:#fff}
  #hud,#vcrRec{transition:opacity .4s} body.vcrRecording:not(.vcrPeek) #hud, body.vcrRecording:not(.vcrPeek) #vcrRec{opacity:0;pointer-events:none}`;
  document.addEventListener('pointerdown', vcrPeek, true);
  document.head.append(css);
  const r = document.createElement('div'); r.id = 'vcrRec'; document.body.append(r);
  const b = document.createElement('button'); b.className = 'hb'; b.id = 'bVcr'; b.type = 'button';
  b.onclick = () => { if (VCR.on) { VCR.auto = null; vcrStop(true); } else { VCR.auto = null; vcrStart((SHOW.story && SHOW.story.title) || 'Wendell and Gus'); } };
  const hud = $('#hud'); if (hud) hud.insertBefore(b, $('#bRec'));
  // the setting, under Watching
  const after = $('#bgjazz'); if (after) {
    const lab = document.createElement('label'); lab.htmlFor = 'vcrAuto'; lab.textContent = 'Save videos (MP4) automatically';
    const sel = document.createElement('select'); sel.id = 'vcrAuto'; sel.innerHTML = '<option value="off">Off (use the ⏺ button)</option><option value="episode">Each whole episode</option><option value="skit">Each skit, story and Puttering Time</option>';
    sel.value = store.get('vcrAuto', 'off'); sel.onchange = e => store.set('vcrAuto', e.target.value);
    const note = document.createElement('div'); note.className = 'note';
    note.textContent = vcrMime() ? `Videos save to your Downloads as ${/mp4/.test(vcrMime()) ? 'MP4' : 'WebM'} files, named after the episode or skit. The show itself keeps playing all day as usual. Voices are only recorded with the Kokoro voices (the phone's own voices can't be).` : 'This browser can\'t record video (Chrome on a computer or an Android phone can).';
    const lab2 = document.createElement('label'); lab2.htmlFor = 'vcrShape'; lab2.textContent = 'Video shape';
    const sel2 = document.createElement('select'); sel2.id = 'vcrShape'; sel2.innerHTML = '<option value="wide">Wide, 16:9 (1280×720), whichever way the phone is held</option><option value="screen">The same shape as the screen</option>';
    sel2.value = store.get('vcrShape', 'wide'); sel2.onchange = e => store.set('vcrShape', e.target.value);
    after.after(lab, sel, lab2, sel2, note);
  }
  vcrShow(); vcrTidy();
}
