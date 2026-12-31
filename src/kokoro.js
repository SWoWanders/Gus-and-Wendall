// ============================================================================
// KOKORO VOICES — free, open (Apache-2.0) neural voices that run inside this browser.
// The model downloads once from Hugging Face and is then kept on this device. No server, no account, no cost.
// It runs in a background worker so the 3D show stays smooth. Voices can be mixed (blended) into new ones.
// ============================================================================
const K_ENGLISH = [
  ['af_heart', 'American', 'female'], ['af_alloy', 'American', 'female'], ['af_aoede', 'American', 'female'], ['af_bella', 'American', 'female'],
  ['af_jessica', 'American', 'female'], ['af_kore', 'American', 'female'], ['af_nicole', 'American', 'female'], ['af_nova', 'American', 'female'],
  ['af_river', 'American', 'female'], ['af_sarah', 'American', 'female'], ['af_sky', 'American', 'female'],
  ['am_adam', 'American', 'male'], ['am_echo', 'American', 'male'], ['am_eric', 'American', 'male'], ['am_fenrir', 'American', 'male'],
  ['am_liam', 'American', 'male'], ['am_michael', 'American', 'male'], ['am_onyx', 'American', 'male'], ['am_puck', 'American', 'male'], ['am_santa', 'American', 'male'],
  ['bf_alice', 'British', 'female'], ['bf_emma', 'British', 'female'], ['bf_isabella', 'British', 'female'], ['bf_lily', 'British', 'female'],
  ['bm_daniel', 'British', 'male'], ['bm_fable', 'British', 'male'], ['bm_george', 'British', 'male'], ['bm_lewis', 'British', 'male']
];
const K_DEFAULTS = {
  Wendell: { parts: [{ id: 'bm_george', w: .6 }, { id: 'bm_fable', w: .4 }], pitch: 1.0, speed: .95 },
  Gus: { parts: [{ id: 'am_puck', w: .7 }, { id: 'am_echo', w: .3 }], pitch: 1.12, speed: 1.05 },
  family: { parts: [{ id: 'af_sky', w: 1 }], pitch: 1.3, speed: 1.05 }
};
const K_SAMPLES = { Wendell: 'Good morning, Gus. Shall we have a perfectly sensible breakfast? Plain toast, four squares.', Gus: 'Ooh! Can we add jam? Just one tiny dot? Pretty please, with crumbs on top!' };
const KOKO_WORKER = `
let tts = null, current = null, blendWorks = false, verdict = null;
const cache = new Map();
const VURL = id => 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/voices/' + id + '.bin';
function vdata(id) {
  if (!cache.has(id)) cache.set(id, fetch(VURL(id)).then(r => { if (!r.ok) throw new Error('voice ' + id + ' ' + r.status); return r.arrayBuffer(); }).then(b => new Float32Array(b)));
  return cache.get(id);
}
async function blend(parts) {
  const arrs = await Promise.all(parts.map(p => vdata(p.id))), n = Math.min(...arrs.map(a => a.length)), out = new Float32Array(n), tot = parts.reduce((s, p) => s + p.w, 0) || 1;
  parts.forEach((p, i) => { const a = arrs[i], k = p.w / tot; for (let j = 0; j < n; j++) out[j] += a[j] * k; });
  return out;
}
// does it sound like speech? Speech crosses zero fairly slowly and has pauses; screech and static cross it constantly
function check(x) {
  if (!x || x.length < 4000) return { ok: false, why: 'no sound' };
  let z = 0, e = 0, peak = 0; for (let i = 1; i < x.length; i++) { if ((x[i] >= 0) !== (x[i - 1] >= 0)) z++; e += x[i] * x[i]; peak = Math.max(peak, Math.abs(x[i])); }
  const zcr = z / x.length, rms = Math.sqrt(e / x.length);
  let quiet = 0, n = 0; for (let i = 0; i + 480 < x.length; i += 480) { let s = 0; for (let j = i; j < i + 480; j++) s += x[j] * x[j]; if (Math.sqrt(s / 480) < rms * .25) quiet++; n++; }
  const pauses = quiet / Math.max(1, n), sec = x.length / 24000;
  // a speaking voice has a pitch between about 70 and 450 Hz; squeals are far higher, static has none
  let loud = 0, voiced = 0;
  for (let i = 0; i + 1024 + 343 < x.length; i += 1024) {
    let s0 = 0; for (let j = i; j < i + 1024; j++) s0 += x[j] * x[j]; if (Math.sqrt(s0 / 1024) < rms * .6) continue; loud++;
    let best = 0; for (let lag = 53; lag <= 343; lag += 2) { let c = 0, s1 = 0; for (let j = i; j < i + 1024; j++) { c += x[j] * x[j + lag]; s1 += x[j + lag] * x[j + lag]; } const r = c / Math.sqrt(s0 * s1 + 1e-9); if (r > best) best = r; }
    if (best > .5) voiced++;
  }
  const vf = voiced / Math.max(1, loud);
  // most of a voice's strength sits low (below about 800 Hz); a squeal's sits high
  const k = 1 - Math.exp(-2 * Math.PI * 800 / 24000); let l1 = 0, l2 = 0, l3 = 0, l4 = 0, el = 0;
  for (let i = 0; i < x.length; i++) { l1 += k * (x[i] - l1); l2 += k * (l1 - l2); l3 += k * (l2 - l3); l4 += k * (l3 - l4); el += l4 * l4; }
  const low = Math.sqrt(el / x.length) / (rms + 1e-9);
  const ok = zcr < .3 && rms > .005 && vf > .1 && low > .05 && sec > .8 && sec < 15;
  return { ok, zcr: +zcr.toFixed(3), rms: +rms.toFixed(3), pauses: +pauses.toFixed(2), voiced: +vf.toFixed(2), low: +low.toFixed(2), sec: +sec.toFixed(1), why: ok ? '' : 'sounded like noise' };
}
// "putter", said /ˈpʌt̬.ɚ/ (PUT-er, with the t tapped like a quick d, and the r said): the word's sounds are
// set by hand, since the British voices drop the r and the American ones sometimes say "pooter"
let fixPutter = false;
// "toque" (sent as "tuke") said /tuːk/, rhyming with kook: the British voices would say "tyook", so its sounds are set by hand too
let fixToque = false;
let fixVeg = false;
let fixOnt = false;
let fixWound = false;
const WOUND_PS = /wˈ?(?:oʊ|aʊ|əʊ|ɑʊ|ʌʊ|ɔʊ|o|ɔ|u|uː)ʊ?n[d]/g;   // "wownd" (wound, as in wound the clock): said w-OW-nd, rhyming with round
// "one.", "turn.", "then." at the end of a sentence came out as "ones", "turnd", "thend": the voice made a little extra sound as it
// stopped on the n. Ending those on a comma (a softer stop) instead.
const END_N = /(wˈ?ʌn|tˈ?(?:ɜː|ɜɹ|ɝ)n|ðˈ?ɛn) *[.!?]/g;
// and any other word that ends on an n at a full stop ("string.", "again.", "down."): the same soft comma stop, so no "d" creeps in
const END_N2 = /n *[.](?= |$)/g;
const VEG_PS = /vˈ?ɛ(?:dʒ|ʤ)[^ ]*?b(?:ə|ᵊ|ɐ)?l/g;   // "vegetable": however it came out ("vej-i-tuh-bull", "vedge-ee-table"), it is vej-tuh-bull
const ONT_PS = /[ˈˌ]?[ɑɒaɔ]ː?n[ˈˌ]?t[ˈˌ]?[ɑɛeæaɔɜ]ː?(?:ɹ|r|ɚ)?[ɪi]?[əɪi]?oʊ/g;   // "Ontario": On-tare-ee-oh, whatever vowel it chose for the middle
const TOQUE_PS = /tˈ?j?ˈ?(?:uː|u|ʊ|ju)k/g;
const PUTTER_PS = /ˈ?pˈ?(?:ʌ|ʊ|uː|u)[tɾ](?:əɹ|ɚ|ə|ɜː?|ɐ)/g;   // whatever the voice made of it, the cup vowel or the 'foot' one ("pooter"), stress mark before or after the p
function patchPutter() {
  const t0 = tts.tokenizer; if (typeof t0 !== 'function' || t0.__putter) return;
  const px = new Proxy(t0, { apply(target, self, args) { if (typeof args[0] === 'string') { if (fixPutter) args[0] = args[0].replace(PUTTER_PS, 'pˈʌɾəɹ'); if (fixToque) args[0] = args[0].replace(TOQUE_PS, 'tˈuk'); if (fixVeg) args[0] = args[0].replace(VEG_PS, 'vˈɛʤ tʌbʊl'); if (fixOnt) args[0] = args[0].replace(ONT_PS, 'ɑntˈɛɹioʊ'); if (fixWound) args[0] = args[0].replace(WOUND_PS, 'wˈaʊnd'); args[0] = args[0].replace(END_N, '$1,').replace(END_N2, 'n,'); } return Reflect.apply(target, self, args); } });
  px.__putter = true; tts.tokenizer = px;
}
function patch() {
  try { patchPutter(); } catch (e) {}
  const orig = tts.generate_from_ids && tts.generate_from_ids.bind(tts); if (!orig) return;
  tts.generate_from_ids = async function (ids, opt = {}) {
    if (!current) return orig(ids, opt);
    const T = ids.constructor, n = Math.min(Math.max(ids.dims[ids.dims.length - 1] - 2, 0), 509), style = current.slice(n * 256, n * 256 + 256);
    const out = await this.model({ input_ids: ids, style: new T('float32', style, [1, 256]), speed: new T('float32', [opt.speed || 1], [1]) });
    blendWorks = true;
    return { audio: out.waveform.data, sampling_rate: 24000 };
  };
}
let line = Promise.resolve();
self.onmessage = e => { if (e.data.type === 'verdict') return handle(e.data); line = line.then(() => handle(e.data)); };
async function handle(m) {
  try {
    if (m.type === 'load') {
      let lib; try { lib = await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js'); } catch (err) { lib = await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm'); }
      // some phones and Chrome versions make screeching noise instead of speech with some set-ups:
      // try each set-up in turn, listen to a test sentence, and keep the first one that really sounds like speech
      for (const c of m.tries) {
        postMessage({ type: 'trying', cfg: c });
        try {
          const files = {};
          tts = await lib.KokoroTTS.from_pretrained(c.model, { dtype: c.dtype, device: c.device,
            progress_callback: p => { if (p && p.file && p.total) { files[p.file] = [p.loaded || 0, p.total]; let a = 0, b = 0; for (const k in files) { a += files[k][0]; b += files[k][1]; } postMessage({ type: 'progress', loaded: a, total: b }); } } });
          const t = await tts.generate('Hello there. This is a quick voice check, one, two, three.', { voice: 'af_heart' });
          const q = check(t.audio);
          if (q.ok) {   // not obviously noise: let the person listen and decide (unless this set-up already passed on this phone)
            if (!c.known) { const clip = new Float32Array(t.audio); postMessage({ type: 'listen', cfg: c, data: clip, sr: t.sampling_rate || 24000 }, [clip.buffer]); q.ok = await new Promise(r => { verdict = r; }); if (!q.ok) q.why = 'sounded like noise'; }
          }
          postMessage({ type: 'checked', cfg: c, q });
          if (q.ok) { patch(); let voices = null; try { voices = JSON.parse(JSON.stringify(tts.voices)); } catch {} postMessage({ type: 'ready', voices, cfg: c, iso: self.crossOriginIsolated, cores: navigator.hardwareConcurrency || 1 }); return; }
        } catch (err) { postMessage({ type: 'checked', cfg: c, q: { ok: false, why: String((err && err.message) || err) } }); }
        try { if (tts && tts.model && tts.model.dispose) await tts.model.dispose(); } catch {}
        tts = null;
      }
      postMessage({ type: 'failed', msg: 'none of the set-ups made clear speech on this phone' });
    } else if (m.type === 'verdict') { if (verdict) { const v = verdict; verdict = null; v(!!m.ok); }
    } else if (m.type === 'say') {
      const parts = m.parts.filter(p => p.w > 0), main = parts.slice().sort((a, b) => b.w - a.w)[0].id;
      current = parts.length > 1 ? await blend(parts) : null;
      fixPutter = /putter/i.test(m.text); fixToque = /\btukes?\b/i.test(m.text); fixVeg = /vegetable/i.test(m.text); fixOnt = /ontario/i.test(m.text); fixWound = /wownd/i.test(m.text);
      const a = await tts.generate(m.text, { voice: main, speed: m.speed }); fixPutter = fixToque = fixVeg = fixOnt = fixWound = false;
      current = null;
      const data = new Float32Array(a.audio);
      postMessage({ type: 'audio', id: m.id, data, sr: a.sampling_rate || 24000, blended: parts.length > 1 ? blendWorks : null }, [data.buffer]);
    }
  } catch (err) { current = null; postMessage({ type: m.type === 'load' ? 'failed' : 'error', id: m.id, msg: String((err && err.message) || err) }); }
}`;
const KOKO = {
  state: 'off', worker: null, voices: null, jobs: new Map(), nextId: 1, cache: new Map(), queue: Promise.resolve(), pct: 0, blendOK: null,
  // opened through the Kokoro helper (http://127.0.0.1:8880/): the voices are right here, so use them unless told otherwise
  atHelper: /^(127\.0\.0\.1|localhost):8880$/.test(location.host),
  engine() { return store.get('ttsEng', this.atHelper ? 'local' : 'phone'); },
  use() { return (this.engine() === 'kokoro' || this.engine() === 'local') && this.state === 'ready'; },
  LOCAL: /^(127\.0\.0\.1|localhost):8880$/.test(location.host) ? location.origin : 'http://127.0.0.1:8880',
  // the Kokoro helper on this computer (see the "Start Kokoro" file): quicker than the browser on most laptops
  async startLocal() {
    if (this.state === 'ready' && this.mode === 'local') return true;
    this.mode = 'local'; this.state = 'loading';
    try {
      const r = await fetch(this.LOCAL + '/health', { cache: 'no-store' }); const j = await r.json();
      if (!j.ok) throw new Error('not ready');
      this.voices = Object.fromEntries((j.voices || []).map(id => [id, {}])); this.state = 'ready'; this.cores = 'the Kokoro helper on this computer';
      this.status('Kokoro helper found on this computer. Wendell and Gus are using it.'); diag('Kokoro helper ready: ' + (j.voices || []).length + ' voices');
      KLAB.render(); this.pump(); setTimeout(() => this.warmLocal(), 3000); return true;
    } catch (e) {
      this.state = 'off'; this.mode = null;
      this.status(this.atHelper ? 'The Kokoro helper window was closed. Double-click "Start Kokoro" again; until then the phone voices are used.' : 'This page cannot reach the Kokoro helper (browsers often block a web page from talking to programs on the computer). Double-click "Start Kokoro" in Documents › Kokoro Helper: it opens the show at http://127.0.0.1:8880/, where the helper\'s voices work.');
      diag('Kokoro helper not found: ' + e.message);
      clearTimeout(this.retryT); if (this.engine() === 'local') this.retryT = setTimeout(() => { if (this.engine() === 'local' && this.state !== 'ready') this.startLocal(); }, 15000);
      return false;
    }
  },
  specFor(who) { const s = store.get('kVoice_' + who, null); return s && s.parts && s.parts.length ? s : K_DEFAULTS[who] || K_DEFAULTS.family; },
  label(spec) { const tot = spec.parts.reduce((s, p) => s + p.w, 0) || 1; return spec.parts.map(p => `${p.id} ${Math.round(p.w / tot * 100)}%`).join(' + ') + ` · pitch ${(+spec.pitch).toFixed(2)} · speed ${(+spec.speed).toFixed(2)}`; },
  status(msg) { this.msg = msg; if (this.state === 'loading') KASK.info(msg); for (const id of ['#kState', '#kLabState']) { const el = document.querySelector(id); if (el) el.textContent = msg; } },
  start() {
    if (this.engine() === 'local') { if (this.mode !== 'local' && this.worker) this.stop(); return this.startLocal(); }
    if (this.mode === 'local') { this.state = 'off'; this.mode = null; }
    if (this.state === 'loading' || this.state === 'ready') return;
    this.mode = 'worker';
    if (!window.Worker) { this.status('This browser cannot run Kokoro (no web workers).'); return; }
    const size = store.get('kSize', 'auto'), gpu = 'gpu' in navigator, M = 'onnx-community/Kokoro-82M-v1.0-ONNX', MT = M + '-timestamped';
    const all = [
      { model: M, device: 'webgpu', dtype: 'fp32', name: 'best, on the graphics chip', mb: 330, gpu: 1 },
      { model: M, device: 'wasm', dtype: 'q8', name: 'small and quick, on the processor', mb: 90 },
      { model: MT, device: 'wasm', dtype: 'q8', name: 'small (second version), on the processor', mb: 90 },
      { model: M, device: 'wasm', dtype: 'fp32', name: 'best, on the processor (slow on most phones)', mb: 330 },
      { model: MT, device: 'wasm', dtype: 'q4', name: 'smallest, on the processor', mb: 160 }
    ].filter(c => gpu || !c.gpu);
    let tries = size === 'small' ? all.filter(c => c.mb < 200) : all;
    if (store.get('kGood', null) === M + 'wasmfp32' && !store.get('kTriedQ8', false)) { const h = store.get('kHeard', []); if (!h.includes(M + 'wasmfp32')) store.set('kHeard', [...h, M + 'wasmfp32']); store.set('kGood', null); store.set('kTriedQ8', true); }   // the full model on the processor is too slow on phones: try the quick one first
    const good = store.get('kGood', null), bad = store.get('kBad', []);
    tries = tries.filter(c => !bad.includes(c.model + c.device + c.dtype));
    const heard = store.get('kHeard', []);
    if (good && !heard.includes(good)) heard.push(good);
    tries = tries.map(c => ({ ...c, known: heard.includes(c.model + c.device + c.dtype) }));
    // order: the one that worked last time; the graphics chip; the quick one; then anything already confirmed on this phone; then the rest
    const kk = c => c.model + c.device + c.dtype, rank = c => kk(c) === good ? 0 : c.device === 'webgpu' ? 1 : (c.model === M && c.dtype === 'q8') ? 2 : c.known ? 3 : 4;
    tries.sort((a, b) => rank(a) - rank(b));
    if (false) tries.sort((a, b) => (b.model + b.device + b.dtype === good) - (a.model + a.device + a.dtype === good));
    if (!tries.length) { store.set('kBad', []); tries = all; }
    this.state = 'loading'; this.status('Starting Kokoro. The first time it downloads its voice model (about 90 to 330 MB) and checks that it sounds right on this phone; after that it is kept on this device.');
    try { this.worker = new Worker(URL.createObjectURL(new Blob([KOKO_WORKER], { type: 'text/javascript' })), { type: 'module' }); }
    catch (e) { this.state = 'off'; this.status('Kokoro could not start: ' + e.message); return; }
    this.worker.onmessage = e => this.onMsg(e.data);
    this.worker.onerror = e => { this.state = 'off'; this.status('Kokoro stopped: ' + (e.message || 'worker error') + '. The phone voices are used.'); };
    this.worker.postMessage({ type: 'load', tries });
    // ask the phone to keep the downloaded model (so it is not cleared to save space), and check whether it is already here
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist().then(ok => diag('Kokoro: storage kept on this phone: ' + ok)); } catch {}
    this.fromPhone = false;
    try { caches.open('transformers-cache').then(c => c.keys()).then(ks => { this.fromPhone = ks.some(r => /Kokoro-82M/.test(r.url) && /onnx/.test(r.url)); diag('Kokoro model already on this phone: ' + this.fromPhone + ' (' + ks.length + ' files saved)'); }).catch(() => {}); } catch {}
    store.set('kWanted', true);
  },
  stop() { if (this.worker) this.worker.terminate(); this.worker = null; this.state = 'off'; for (const j of this.jobs.values()) j.rej(new Error('stopped')); for (const j of this.pending) j.rej(new Error('stopped')); this.pending = []; this.busy = null; this.jobs.clear(); this.cache.clear(); this.status('Kokoro is stopped. The phone voices are used.'); },
  onMsg(m) {
    if (m.type === 'progress') { const p = Math.round(m.loaded / m.total * 100); if (p !== this.pct) { this.pct = p; this.status(this.fromPhone ? `Loading Kokoro from this phone… ${p}%` : `Downloading Kokoro… ${p}% of ${(m.total / 1e6).toFixed(0)} MB (only the first time)`); } }
    else if (m.type === 'trying') { this.pct = -1; this.status(`Getting Kokoro ready (${m.cfg.name})…`); diag('Kokoro: trying ' + m.cfg.model + ' ' + m.cfg.device + ' ' + m.cfg.dtype); }
    else if (m.type === 'listen') {
      this.status('Listen: does this sound like a person speaking?');
      const ask = () => { KASK.show(`Kokoro sound check (${m.cfg.name}). Did that sound like a person saying "Hello there, this is a quick voice check"?`, ok => { try { if (this.playing) this.playing.stop(); } catch {} this.worker.postMessage({ type: 'verdict', ok }); }, () => this.play({ data: m.data, sr: m.sr, pitch: 1 })); };
      this.play({ data: m.data.slice(), sr: m.sr, pitch: 1 }).then(ask, ask);
    }
    else if (m.type === 'checked') {
      const k = m.cfg.model + m.cfg.device + m.cfg.dtype; diag('Kokoro check (' + m.cfg.device + ' ' + m.cfg.dtype + '): ' + JSON.stringify(m.q));
      if (m.q.ok) { const h = store.get('kHeard', []); if (!h.includes(k)) store.set('kHeard', [...h, k]); }
      if (!m.q.ok) { const bad = store.get('kBad', []); if (!bad.includes(k)) store.set('kBad', [...bad, k]); this.status(`That set-up ${m.q.why === 'sounded like noise' ? 'made noise instead of speech' : 'did not work'} on this phone; trying another…`); }
    }
    else if (m.type === 'ready') {
      this.state = 'ready'; this.voices = m.voices; this.device = m.cfg.device; store.set('kGood', m.cfg.model + m.cfg.device + m.cfg.dtype);
      this.cores = m.cfg.device === 'webgpu' ? 'graphics chip' : m.iso ? `${Math.min(4, Math.ceil(m.cores / 2))} processor cores` : '1 processor core';
      diag('Kokoro: cross-origin isolated ' + m.iso + ', cores ' + m.cores + ' → ' + this.cores);
      KASK.info(`✅ Kokoro is ready (${m.cfg.name}, using ${this.cores}). Open the 🎛 Voice Lab to try voices.`, true);
      this.status(`Kokoro is ready and passed its sound check (${m.cfg.name}). ${this.engine() === 'kokoro' ? 'Wendell and Gus are using it.' : 'Choose "Kokoro" above to use it in the show.'}`);
      diag('Kokoro ready: ' + m.cfg.model + ' ' + m.cfg.device + ' ' + m.cfg.dtype); KLAB.render(); this.pump();
    } else if (m.type === 'failed') { this.state = 'off'; KASK.info('Kokoro could not find a set-up that works on this phone: ' + m.msg + '. The phone voices carry on. Settings › Diagnostics has the details.', true); this.status('Kokoro could not load: ' + m.msg + '. The phone voices are used.'); diag('Kokoro failed: ' + m.msg); }
    else if (m.type === 'audio' || m.type === 'error') {
      const j = this.jobs.get(m.id); this.busy = null; setTimeout(() => this.pump(), 0); if (!j) return; this.jobs.delete(m.id);
      if (m.type === 'audio') { const sec = m.data.length / (m.sr || 24000), took = (performance.now() - j.t0) / 1000; this.lastMade = { sec, took }; if (sec > .3) this.stats.push(took / sec); if (this.stats.length > 20) this.stats.shift(); }
      if (m.type === 'audio') m.data = kTrim(m.data, m.sr || 24000);
      if (m.type === 'error') j.rej(new Error(m.msg)); else { if (m.blended != null && this.blendOK == null) { this.blendOK = m.blended; if (!m.blended) diag('Kokoro: voice mixing is not available in this version; the strongest voice in each mix is used'); } j.res({ data: m.data, sr: m.sr, pitch: j.pitch }); }
    }
  },
  // the worker makes one line at a time. Lab requests go first, then the line the show needs now, then lines made ahead.
  pending: [], busy: null, stats: [],
  make(text, spec, rateMul = 1, prio = 1) {
    text = sayNames(text);
    const pitch = clamp(+spec.pitch || 1, .6, 1.6), speed = clamp((+spec.speed || 1) * rateMul / pitch, .5, 2);
    const key = JSON.stringify([text, spec.parts, pitch.toFixed(3), speed.toFixed(3)]);
    const old = this.cache.get(key);
    if (old) { const j = this.pending.find(x => x.key === key); if (j && j.prio < prio) j.prio = prio; return old; }
    const pr = new Promise((res, rej) => { this.pending.push({ key, text, parts: spec.parts, speed, pitch, prio, res, rej, n: this.nextId++ }); });
    pr.catch(() => this.cache.delete(key));
    this.cache.set(key, pr); if (this.cache.size > 60) this.cache.delete(this.cache.keys().next().value);
    this.pump();
    return pr;
  },
  pump() {
    if (this.busy || this.state !== 'ready' || !this.pending.length) return;
    this.pending.sort((a, b) => b.prio - a.prio || a.n - b.n);
    const j = this.busy = this.pending.shift(); j.t0 = performance.now();
    this.jobs.set(j.n, j);
    if (this.mode === 'local') {
      fetch(this.LOCAL + '/speak', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: j.text, parts: j.parts, speed: j.speed }) })
        .then(async r => { if (!r.ok) throw new Error('helper error ' + r.status + ' ' + (await r.text()).slice(0, 120)); return { sr: +(r.headers.get('X-Sample-Rate') || 24000), buf: await r.arrayBuffer() }; })
        .then(x => this.onMsg({ type: 'audio', id: j.n, data: new Float32Array(x.buf), sr: x.sr }),
          e => { this.onMsg({ type: 'error', id: j.n, msg: e.message }); if (/fetch|network/i.test(e.message)) { this.state = 'off'; this.mode = null; this.startLocal(); } });
      return;
    }
    this.worker.postMessage({ type: 'say', id: j.n, text: j.text, parts: j.parts, speed: j.speed });
  },
  dropAhead() { this.pending = this.pending.filter(j => { if (j.prio > 0) return true; this.cache.delete(j.key); j.rej(new Error('cancelled')); return false; }); },
  // how many seconds it takes this phone to make one second of speech
  rtf() { const s = this.stats.slice(-6); return s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0; },
  // every written line in the show (skits, Map Time, the record skits...), found in the page's own script
  knownLines() {
    if (this._known) return this._known;
    const src = [...document.querySelectorAll('script[type=module]')].map(x => x.textContent).join('\n'), out = [], seen = new Set();
    const re = /(?:\bS\(|\bsay\(|\[)\s*'(Wendell|Gus)'\s*,\s*(['"])((?:\\.|(?!\2)[^\\\n])*?)\2/g;
    let m; while ((m = re.exec(src))) { const t = m[3].replace(/\\(.)/g, '$1'); if (t.length < 2 || /\$\{/.test(t) || seen.has(m[1] + t)) continue; seen.add(m[1] + t); out.push({ who: m[1], say: t }); }
    return (this._known = out);
  },
  // the helper makes all of them ahead of time while it is idle, and keeps them, so they play at once
  warmLocal() {
    if (this.mode !== 'local' || this.state !== 'ready') return;
    const items = [];
    for (const L of this.knownLines()) { const s = this.specForLine(L), pitch = clamp(+s.pitch || 1, .6, 1.6), speed = clamp((+s.speed || 1) * this.talkRate() / pitch, .5, 2);
      for (const t of kSplit(L.say)) items.push({ text: t, parts: s.parts, speed: +speed.toFixed(3) }); }
    fetch(this.LOCAL + '/warm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(items) }).then(() => diag('Kokoro helper: ' + items.length + ' written lines sent to be made ahead')).catch(() => {});
  },
  // the overall talking speed in the show (Settings › Sound), on top of each voice's own speed
  talkRate() { return clamp(+store.get('kRate', 1.1) || 1.1, .8, 1.5); },
  specForLine(L) { const who = L.who === 'Wendell' || L.who === 'Gus' ? L.who : 'family'; let s = this.specFor(who);
    if (who === 'family') { const f = typeof FAMILY !== 'undefined' && FAMILY.find(x => x.key === L.who); if (f && f.pitch) s = { ...s, pitch: s.pitch * (1 + (f.pitch - 1) * .35) }; }
    return s; },
  // make the coming lines ahead of time, while the current one is being performed
  // the whole lines of a song, made ahead (a sung line is made in one piece)
  // wait (a while, at most) until a sung line's voice is ready, so the tune and the voice start together
  async sungReady(L, ms = 20000) { if (!this.use() || !L || !L.say) return; const p = this.make(kSplit(L.say).join(' '), this.specForLine(L), this.talkRate(), 1).catch(() => {}); await Promise.race([p, sleep(ms)]); },
  prefetchSung(lines) { if (!this.use()) return; for (const L of (lines || []).slice(0, 8)) { if (!L || !L.say) continue; this.make(kSplit(L.say).join(' '), this.specForLine(L), this.talkRate(), 0).catch(() => {}); } },
  prefetch(lines) {
    if (!this.use() || !lines) return;
    lines.slice(0, 8).forEach((L, i) => { if (!L || !L.say) return; const s = this.specForLine(L); for (const t of kSplit(L.say)) this.make(t, s, this.talkRate(), i === 0 && lines.length === 1 ? 1 : 0).catch(() => {}); });
  },
  async play(clip, onStart) {
    initAudio(); if (AC.state === 'suspended') try { await AC.resume(); } catch {}
    const buf = AC.createBuffer(1, clip.data.length, clip.sr); buf.copyToChannel(clip.data, 0);
    const src = AC.createBufferSource(), an = AC.createAnalyser(), g = AC.createGain();
    if (!this.vGain) { this.vGain = AC.createGain(); this.vGain.gain.value = 1.15; this.vGain.connect(master); }
    src.buffer = buf; src.playbackRate.value = clip.pitch || 1; an.fftSize = 512; g.gain.value = 1;
    src.connect(an); an.connect(g); g.connect(this.vGain);
    return new Promise(res => { src.onended = () => res(); if (onStart) onStart(an); src.start(); this.playing = src; setTimeout(res, buf.duration / (clip.pitch || 1) * 1000 + 1500); });
  },
  async speakLine(text, who, opts = {}) {
    const spec = opts.spec || this.specFor(who);
    const s2 = who === 'family' && opts.pitchMul ? { ...spec, pitch: spec.pitch * (1 + (opts.pitchMul - 1) * .35) } : spec;
    const lab = who === 'lab' || opts.spec; if (lab) this.dropAhead();
    const rate = (opts.rateMul || 1) * (lab ? 1 : this.talkRate());
    // a line already sung and ready (sing.js): just play it
    if (opts.sungBuffer) { await this.play({ data: opts.sungBuffer.data, sr: opts.sungBuffer.sr, pitch: 1 }, opts.onStart); return; }
    // a sung line: made whole, then moved onto its tune (sing.js)
    if (opts.sing && SING.on && !lab) {
      const t = kSplit(text).join(' '), clip = await Promise.race([this.make(t, s2, rate, 1), new Promise((_, rej) => setTimeout(() => rej(new Error('took too long')), 45000))]);
      let data = clip.data; const pr = clip.pitch || 1, len = clip.data.length / clip.sr;
      const stretch = opts.singDur ? Math.max(.85, Math.min(2, opts.singDur * pr / len)) : (opts.singStretch || 1.25) * pr;
      try { data = singify(clip.data, clip.sr, opts.sing, { stretch, rate: pr }); } catch (e) { diag('Singing: ' + e.message + ' (said instead)'); }
      await this.play({ ...clip, data }, opts.onStart); return;
    }
    const parts = kSplit(text), made = parts.map((t, i) => this.make(t, s2, rate, lab ? 2 : i < 2 ? 3 : 2));   // this line's sentences jump the queue
    for (let i = 0; i < made.length; i++) {
      const clip = lab ? await made[i] : await Promise.race([made[i], new Promise((_, rej) => setTimeout(() => rej(new Error('took too long')), i ? 30000 : 45000))]);
      await this.play(clip, opts.onStart);
      if (i < made.length - 1) await sleep(/[!?]$/.test(parts[i]) ? 140 : 190);   // a breath between sentences, so they don't run together
    }
  }
};
// a line in sentence-sized pieces (very short ones stay with their neighbour), so speech starts sooner
function kSplit(text) {
  text = speechText(text);
  const bits = String(text).match(/[^.!?…]+[.!?…]+["')\]]*\s*|[^.!?…]+$/g) || [text], out = [];
  for (const b of bits.map(x => x.trim()).filter(Boolean)) { if (out.length && (out[out.length - 1].length < 16 || b.length < 10)) out[out.length - 1] += ' ' + b; else out.push(b); }
  return out.length ? out : [text];
}
// Kokoro puts a stretch of silence before and after every clip; between sentences and lines that adds up to
// long, unnatural pauses. Keep only a short breath at each end.
function kTrim(x, sr) {
  if (!x || x.length < sr * .3) return x;
  let peak = 0; for (let i = 0; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]));
  const th = Math.max(.004, peak * .04), win = Math.round(sr * .01);
  const loud = i => { let s = 0; for (let j = i; j < Math.min(x.length, i + win); j++) s = Math.max(s, Math.abs(x[j])); return s > th; };
  let a = 0; while (a < x.length - win && !loud(a)) a += win;
  let b = x.length - win; while (b > a && !loud(b)) b -= win;
  a = Math.max(0, a - Math.round(sr * .04)); b = Math.min(x.length, b + win + Math.round(sr * .09));
  const y = x.slice(a, b), f = Math.round(sr * .005);
  for (let i = 0; i < f && i < y.length; i++) { y[i] *= i / f; y[y.length - 1 - i] *= i / f; }   // tiny fades, so the cut never clicks
  return y;
}
// lip sync from the real sound: how loud the voice is right now (0..1)
const _kBuf = new Float32Array(512);
function kokoroLevel(an) { an.getFloatTimeDomainData(_kBuf); let s = 0; for (let i = 0; i < _kBuf.length; i++) s += _kBuf[i] * _kBuf[i]; return Math.min(1, Math.sqrt(s / _kBuf.length) * 7); }

// ---------------------------------------------------------------------------
// VOICE LAB: hear every English voice, mix your own, try it on a puppet, then lock it in
// ---------------------------------------------------------------------------
const KLAB = {
  mix: null, built: false,
  build() {
    if (this.built) return; this.built = true;
    const d = document.createElement('div'); d.className = 'panel hidden'; d.id = 'voiceLab';
    d.innerHTML = `<h3>🎛 Voice Lab <button class="btn" id="kLabClose" style="float:right">Close</button></h3>
      <div class="note" id="kLabState"></div>
      <div class="row" id="kLabGo"><button class="btn pri" id="kLabStart">Download and start Kokoro</button></div>
      <label for="kText">Test line</label><input type="text" id="kText">
      <div class="row"><button class="btn" id="kTW">Wendell's line</button><button class="btn" id="kTG">Gus's line</button></div>
      <h4>Your mix</h4>
      <div id="kMix"></div>
      <div class="row"><select id="kAdd" style="width:auto"></select><button class="btn" id="kAddB">＋ Add voice</button></div>
      <label for="kPitch">Pitch <span id="kPitchV"></span></label><input type="range" id="kPitch" min="0.7" max="1.45" step="0.01">
      <label for="kSpeed">Speed <span id="kSpeedV"></span></label><input type="range" id="kSpeed" min="0.7" max="1.4" step="0.01">
      <div class="row"><button class="btn pri" id="kHear">▶ Hear the mix</button><button class="btn" id="kOnW">🎭 Try on Wendell</button><button class="btn" id="kOnG">🎭 Try on Gus</button></div>
      <div class="row"><button class="btn" id="kLockW">🔒 Lock in for Wendell</button><button class="btn" id="kLockG">🔒 Lock in for Gus</button></div>
      <div class="note" id="kNow"></div>
      <div class="row"><button class="btn" id="kEditW">Edit Wendell's voice</button><button class="btn" id="kEditG">Edit Gus's voice</button></div>
      <h4>My saved mixes</h4>
      <div class="row"><input type="text" id="kName" placeholder="Name this mix" style="flex:1"><button class="btn" id="kSave">💾 Save</button></div>
      <div id="kSaved"></div>
      <h4>Every English voice</h4>
      <div class="note">▶ plays it on its own. ＋ adds it to your mix. American voices speak with an American accent, British with a British one; a mix uses the accent of its strongest voice.</div>
      <div id="kList"></div>`;
    document.body.appendChild(d);
    const $k = s => d.querySelector(s);
    $k('#kLabClose').onclick = () => d.classList.add('hidden');
    $k('#kLabStart').onclick = () => { initAudio(); KOKO.start(); this.render(); };
    $k('#kText').value = K_SAMPLES.Wendell;
    $k('#kTW').onclick = () => { $k('#kText').value = K_SAMPLES.Wendell; };
    $k('#kTG').onclick = () => { $k('#kText').value = K_SAMPLES.Gus; };
    $k('#kAddB').onclick = () => { const id = $k('#kAdd').value; if (id && !this.mix.parts.find(p => p.id === id) && this.mix.parts.length < 5) { this.mix.parts.push({ id, w: .5 }); this.render(); } };
    $k('#kPitch').oninput = e => { this.mix.pitch = +e.target.value; $k('#kPitchV').textContent = this.mix.pitch.toFixed(2); };
    $k('#kSpeed').oninput = e => { this.mix.speed = +e.target.value; $k('#kSpeedV').textContent = this.mix.speed.toFixed(2); };
    $k('#kHear').onclick = () => this.hear(this.mix);
    $k('#kOnW').onclick = () => this.tryOn('Wendell');
    $k('#kOnG').onclick = () => this.tryOn('Gus');
    $k('#kLockW').onclick = () => this.lock('Wendell');
    $k('#kLockG').onclick = () => this.lock('Gus');
    $k('#kEditW').onclick = () => { this.mix = JSON.parse(JSON.stringify(KOKO.specFor('Wendell'))); $k('#kText').value = K_SAMPLES.Wendell; this.render(); };
    $k('#kEditG').onclick = () => { this.mix = JSON.parse(JSON.stringify(KOKO.specFor('Gus'))); $k('#kText').value = K_SAMPLES.Gus; this.render(); };
    $k('#kSave').onclick = () => {
      const name = ($k('#kName').value || '').trim() || 'Mix ' + (store.get('kMixes', []).length + 1);
      const list = store.get('kMixes', []).filter(x => x.name !== name); list.unshift({ name, spec: JSON.parse(JSON.stringify(this.mix)) }); store.set('kMixes', list.slice(0, 40));
      $k('#kName').value = ''; toast('Saved "' + name + '"'); this.render();
    };
  },
  open() { this.build(); if (!this.mix) this.mix = JSON.parse(JSON.stringify(KOKO.specFor('Wendell'))); document.getElementById('voiceLab').classList.remove('hidden'); const s = document.getElementById('settings'); if (s) s.classList.add('hidden'); this.render(); },
  allVoices() {
    const v = KOKO.voices; if (v && typeof v === 'object') { const ids = Object.keys(v).filter(id => /^[ab][fm]_/.test(id)); if (ids.length) return ids.map(id => [id, id[0] === 'a' ? 'American' : 'British', id[1] === 'f' ? 'female' : 'male', v[id]]); }
    return K_ENGLISH.map(x => [...x, null]);
  },
  render() {
    if (!this.built) return; const d = document.getElementById('voiceLab'), $k = s => d.querySelector(s), ready = KOKO.state === 'ready';
    const r = KOKO.rtf(), speedNote = r ? ` Speed on this phone: ${r < 1 ? 'quicker than speaking (good for the show)' : 'about ' + r.toFixed(1) + ' seconds of work for each second of speech'}.` : '';
    $k('#kLabState').textContent = (KOKO.msg ? KOKO.msg + speedNote : '') || (ready ? 'Kokoro is ready.' : 'Kokoro is not started yet. It downloads once (about 90 MB, or about 330 MB for the best quality), then stays on this device.');
    $k('#kLabGo').style.display = KOKO.state === 'off' ? '' : 'none';
    for (const b of d.querySelectorAll('#kHear,#kOnW,#kOnG,.kPlay')) b.disabled = !ready;
    const m = this.mix, tot = m.parts.reduce((s, p) => s + p.w, 0) || 1;
    $k('#kMix').innerHTML = m.parts.map((p, i) => `<div class="row" style="align-items:center;gap:6px"><b style="min-width:92px;font-size:12px">${p.id}</b><input type="range" min="0" max="1" step="0.05" value="${p.w}" data-i="${i}" class="kW" style="flex:1"><span style="font-size:12px;min-width:36px">${Math.round(p.w / tot * 100)}%</span><button class="btn kDel" data-i="${i}" ${m.parts.length < 2 ? 'disabled' : ''}>✕</button></div>`).join('');
    d.querySelectorAll('.kW').forEach(r => r.oninput = e => { m.parts[+e.target.dataset.i].w = +e.target.value; const t2 = m.parts.reduce((s, p) => s + p.w, 0) || 1; d.querySelectorAll('.kW').forEach((rr, k) => rr.nextElementSibling.textContent = Math.round(m.parts[k].w / t2 * 100) + '%'); });
    d.querySelectorAll('.kDel').forEach(b => b.onclick = () => { m.parts.splice(+b.dataset.i, 1); this.render(); });
    const all = this.allVoices();
    $k('#kAdd').innerHTML = all.filter(v => !m.parts.find(p => p.id === v[0])).map(v => `<option value="${v[0]}">${v[0]} (${v[1]} ${v[2]})</option>`).join('');
    $k('#kPitch').value = m.pitch; $k('#kPitchV').textContent = (+m.pitch).toFixed(2); $k('#kSpeed').value = m.speed; $k('#kSpeedV').textContent = (+m.speed).toFixed(2);
    $k('#kNow').innerHTML = `<b>Wendell now:</b> ${KOKO.label(KOKO.specFor('Wendell'))}<br><b>Gus now:</b> ${KOKO.label(KOKO.specFor('Gus'))}` + (KOKO.blendOK === false ? '<br>⚠ Mixing did not work in this version of Kokoro, so each mix uses only its strongest voice.' : '');
    const saved = store.get('kMixes', []);
    $k('#kSaved').innerHTML = saved.length ? saved.map((x, i) => `<div class="row" style="align-items:center;gap:6px"><span style="flex:1;font-size:12px"><b>${x.name.replace(/</g, '&lt;')}</b><br>${KOKO.label(x.spec)}</span><button class="btn kPlay kSP" data-i="${i}">▶</button><button class="btn kSL" data-i="${i}">Load</button><button class="btn kSD" data-i="${i}">✕</button></div>`).join('') : '<div class="note">None yet.</div>';
    d.querySelectorAll('.kSP').forEach(b => b.onclick = () => this.hear(saved[+b.dataset.i].spec));
    d.querySelectorAll('.kSL').forEach(b => b.onclick = () => { this.mix = JSON.parse(JSON.stringify(saved[+b.dataset.i].spec)); this.render(); });
    d.querySelectorAll('.kSD').forEach(b => b.onclick = () => { const l = store.get('kMixes', []); l.splice(+b.dataset.i, 1); store.set('kMixes', l); this.render(); });
    $k('#kList').innerHTML = all.map(v => { const meta = v[3] || {}, grade = meta.overallGrade ? ' · grade ' + meta.overallGrade : '', traits = meta.traits ? ' ' + meta.traits : '';
      return `<div class="row" style="align-items:center;gap:6px"><span style="flex:1;font-size:12px"><b>${v[0]}</b>${traits}<br>${v[1]} ${v[2]}${grade}</span><button class="btn kPlay kOne" data-id="${v[0]}">▶</button><button class="btn kPlus" data-id="${v[0]}">＋</button></div>`; }).join('');
    d.querySelectorAll('.kOne').forEach(b => b.onclick = () => this.hear({ parts: [{ id: b.dataset.id, w: 1 }], pitch: 1, speed: 1 }));
    d.querySelectorAll('.kPlus').forEach(b => b.onclick = () => { if (!m.parts.find(p => p.id === b.dataset.id) && m.parts.length < 5) { m.parts.push({ id: b.dataset.id, w: .5 }); this.render(); toast(b.dataset.id + ' added to your mix'); } });
    for (const b of d.querySelectorAll('.kPlay')) b.disabled = !ready;
  },
  text() { return (document.getElementById('kText').value || '').trim() || K_SAMPLES.Wendell; },
  async hear(spec) {
    if (KOKO.state !== 'ready') { toast('Start Kokoro first'); return; }
    if (!spec.parts.some(p => p.w > 0)) { toast('Turn up at least one voice'); return; }
    try {
      toast('Making the voice… (a few seconds on a phone)', 4000); if (KOKO.playing) try { KOKO.playing.stop(); } catch {}
      await KOKO.speakLine(this.text(), 'lab', { spec, onStart: () => { const L = KOKO.lastMade; if (L) toast(`Made ${L.sec.toFixed(1)} s of speech in ${L.took.toFixed(1)} s`, 3500); } });
    }
    catch (e) { toast('Kokoro: ' + e.message, 5000); }
  },
  async tryOn(who) {
    if (KOKO.state !== 'ready') { toast('Start Kokoro first'); return; }
    const p = who === 'Wendell' ? WEN : GUS, say = this.text();
    caption({ who, say });
    try { if (store.get('cam', 'director') === 'director' && !SHOW.camLock) DIRECTOR.onLine({ say }, p, -1); } catch {}
    await speak(say, who, p, null, { kSpec: JSON.parse(JSON.stringify(this.mix)) });
    setTimeout(() => $('#cap').classList.remove('on'), 600);
  },
  lock(who) {
    if (!this.mix.parts.some(p => p.w > 0)) { toast('Turn up at least one voice'); return; }
    store.set('kVoice_' + who, JSON.parse(JSON.stringify(this.mix))); toast(`🔒 ${who}'s voice is locked in`); this.render(); renderVoiceNow(); KOKO.warmLocal();
  }
};
function renderVoiceNow() { const el = document.getElementById('kNowSet'); if (el) el.innerHTML = `Wendell: ${KOKO.label(KOKO.specFor('Wendell'))}<br>Gus: ${KOKO.label(KOKO.specFor('Gus'))}`; }

// a small question card for the sound check
const KASK = {
  el() { let d = document.getElementById('kAsk'); if (!d) { d = document.createElement('div'); d.id = 'kAsk'; d.className = 'panel'; d.style.cssText = 'z-index:60;top:auto;bottom:calc(20px + env(safe-area-inset-bottom));max-height:none'; document.body.appendChild(d); } return d; },
  // a progress card while Kokoro gets ready (closes itself a little after the last message)
  info(msg, last) {
    const d = this.el(); if (d.dataset.asking === '1') return;
    d.innerHTML = `<div style="font-size:14px">🎙 ${String(msg).replace(/</g, '&lt;')}</div><div class="row" style="margin-top:6px"><button class="btn" id="kHide">Hide</button></div>`;
    d.classList.remove('hidden'); d.querySelector('#kHide').onclick = () => d.classList.add('hidden');
    clearTimeout(this.t); if (last) this.t = setTimeout(() => d.classList.add('hidden'), 9000);
  },
  show(q, done, replay) {
    const d = this.el();
    d.dataset.asking = '1'; clearTimeout(this.t);
    d.innerHTML = `<div style="font-size:14px;margin-bottom:8px">${q}</div><div class="row"><button class="btn pri" id="kYes">✅ Yes, clear speech</button><button class="btn" id="kNo">❌ No, noise: try another</button><button class="btn" id="kAgain">🔁 Play again</button></div>`;
    d.classList.remove('hidden');
    d.querySelector('#kYes').onclick = () => { d.dataset.asking = ''; d.classList.add('hidden'); done(true); };
    d.querySelector('#kNo').onclick = () => { d.dataset.asking = ''; d.classList.add('hidden'); done(false); };
    d.querySelector('#kAgain').onclick = () => replay && replay();
  }
};
