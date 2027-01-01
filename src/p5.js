
// ============================================================================
// LIGHT, WEATHER, CLOCK
// ============================================================================
let hemi, sun; const lampLights = [], fills = [];
function buildLighting() {
  hemi = new THREE.HemisphereLight('#fff4e0', '#5a4636', .6); hemi.position.set(0, 0, 10); COLL.light.add(hemi);
  sun = new THREE.DirectionalLight('#fff1da', 2.2); sun.position.set(W / 2 + 4, -3, 11); sun.target.position.set(W / 2, D / 2, 0);
  COLL.light.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: .5, far: 40 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
  for (const p of LAMPS) { const l = new THREE.PointLight('#ffc977', 1.2, 6, 2); l.position.set(...p); COLL.light.add(l); lampLights.push(l); }
  for (const p of [[2.4, 2, 2.4], [2, 5.4, 2.3], [6.4, 1.9, 2.4], [5.8, 5, 2.3], [7.75, 5, 2.2]]) { const l = new THREE.PointLight('#ffe4bf', 2.4, 7, 2); l.position.set(...p); COLL.light.add(l); fills.push(l); }
}
const WX = { code: 0, temp: null, isDay: 1, wind: 0, sunrise: 7, sunset: 17, kind: 'clear', words: 'clear', fetched: 0 };
function wxKind(c) {
  if (c === 0) return ['clear', 'clear and sunny'];
  if (c <= 2) return ['partly', 'partly cloudy'];
  if (c === 3) return ['cloudy', 'cloudy and grey'];
  if (c === 45 || c === 48) return ['fog', 'foggy'];
  if (c >= 51 && c <= 57) return ['drizzle', 'drizzly'];
  if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) return ['rain', 'rainy'];
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return ['snow', 'snowy'];
  if (c >= 95) return ['storm', 'stormy with thunder'];
  return ['cloudy', 'cloudy'];
}
async function fetchWeather() {
  try {
    const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=45.4215&longitude=-75.6972&current=temperature_2m,weather_code,is_day,wind_speed_10m&daily=sunrise,sunset&timezone=America%2FToronto&forecast_days=1');
    const j = await r.json();
    WX.code = j.current.weather_code; WX.temp = Math.round(j.current.temperature_2m); WX.isDay = j.current.is_day; WX.wind = j.current.wind_speed_10m;
    const hh = s => { const m = /T(\d+):(\d+)/.exec(s || ''); return m ? +m[1] + m[2] / 60 : null; };
    WX.sunrise = hh(j.daily.sunrise[0]) ?? 7; WX.sunset = hh(j.daily.sunset[0]) ?? 17;
    [WX.kind, WX.words] = wxKind(WX.code); WX.fetched = Date.now(); forceWeather();
    diag(`Weather: ${WX.words}, ${WX.temp}°C`);
  } catch (e) { diag('Weather lookup failed: ' + e.message); }
}
// for testing: add ?wx=storm (or rain, drizzle, snow, clear) to the address to see that weather
function forceWeather() { const f = new URLSearchParams(location.search).get('wx'); const m = { storm: 95, rain: 63, drizzle: 53, snow: 73, clear: 0, cloudy: 3 }; if (f && m[f] != null) { WX.code = m[f]; [WX.kind, WX.words] = wxKind(m[f]); if (WX.temp == null) WX.temp = f === 'snow' ? -4 : 12; } }
const weatherWords = () => WX.temp == null ? 'unknown weather' : `${WX.words}, ${WX.temp}°C outside`;
// rain / snow outside the flat
let precip, rainLines;
const RAIN_N = 2200;
function buildPrecip() {
  forceWeather();
  // snow: soft flakes
  const N = 1400, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) respawn(pos, i, true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  precip = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: .06, transparent: true, opacity: .8, depthWrite: false }));
  precip.visible = false; COLL.ext.add(precip);
  // rain: thin falling streaks all round the house
  const rp = new Float32Array(RAIN_N * 6), tmp = new Float32Array(3);
  for (let i = 0; i < RAIN_N; i++) { respawn(tmp, 0, true); rp.set([tmp[0], tmp[1], tmp[2], tmp[0], tmp[1], tmp[2] - .3], i * 6); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  rainLines = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#e4edf6', transparent: true, opacity: .85, depthWrite: false }));
  rainLines.visible = false; rainLines.frustumCulled = false; COLL.ext.add(rainLines);
}
function respawn(pos, i, anyZ) {
  let x, y;
  do { x = -3 + Math.random() * 14.5; y = -2 + Math.random() * 11; } while (x > -.3 && x < W + .3 && y > -.3 && y < D + .3);
  pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = anyZ ? Math.random() * 6 : 6;
}
const WET = { drizzle: .3, rain: .75, storm: 1 };
function updatePrecip(dt) {
  const k = WX.kind, snow = k === 'snow', wet = WET[k] || 0;
  precip.visible = snow; rainLines.visible = wet > 0;
  if (snow) {
    const a = precip.geometry.attributes.position, pos = a.array;
    for (let i = 0; i < pos.length / 3; i++) { pos[i * 3 + 2] -= .8 * dt; pos[i * 3] += Math.sin(clock.elapsedTime + i) * .004; if (pos[i * 3 + 2] < GRADE * (pos[i * 3] < 0 || pos[i * 3 + 1] > D || pos[i * 3] > W ? 1 : 0)) respawn(pos, i, false); }
    a.needsUpdate = true;
  }
  if (wet) {
    const n = Math.floor(RAIN_N * wet), a = rainLines.geometry.attributes.position, p = a.array, v = (k === 'drizzle' ? 4 : 7.5) * dt, slant = k === 'storm' ? .06 : .02, len = k === 'drizzle' ? .15 : .32, tmp = new Float32Array(3);
    rainLines.geometry.setDrawRange(0, n * 2);
    for (let i = 0; i < n; i++) {
      const o = i * 6; p[o + 2] -= v; p[o] += slant * v;
      const floor = GRADE * (p[o] < 0 || p[o + 1] > D || p[o] > W ? 1 : 0);
      if (p[o + 2] < floor) { respawn(tmp, 0, false); p[o] = tmp[0]; p[o + 1] = tmp[1]; p[o + 2] = tmp[2] - Math.random() * .5; }
      p[o + 3] = p[o] - slant * len; p[o + 4] = p[o + 1]; p[o + 5] = p[o + 2] + len;
    }
    a.needsUpdate = true;
  }
  updateStorm(dt);
}
// ---- the sound of rain, and lightning with thunder in a storm ----
const STORM = { src: null, gain: null, next: 6, flash: 0, light: null };
// the rain: "Medium Rain Ambience" by visionear on Freesound (freesound.org/s/573336, CC0). A minute of steady rain
// (sounds/rain-loop, its loudness evened out and its ends crossfaded), with a second, quieter 24-second stretch of the
// same recording (rain-loop2) layered under it: the two loops are different lengths, so together they only line up again
// after a very long while, and each starts at a random point. Thunder: "Rain and Thunders" by humanoide9000
// (freesound.org/s/324588, CC0), thunder-1..4, one at random.
function rainSound() {
  if (!AC || STORM.src || STORM.loading) return;
  STORM.loading = true;
  Promise.all([sndBuf('rain-loop'), sndBuf('rain-loop2')]).then(([b, b2]) => {
    if (!b) { STORM.loading = false; STORM.synth = true; return rainSynth(); }
    const g = AC.createGain(); g.gain.value = 0; g.connect(sfxGain);
    const src = AC.createBufferSource(); src.buffer = b; src.loop = true; src.connect(g); src.start(0, Math.random() * b.duration);
    if (b2) { const s2 = AC.createBufferSource(), g2 = AC.createGain(), lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; g2.gain.value = .45; s2.buffer = b2; s2.loop = true; s2.playbackRate.value = .97; s2.connect(lp).connect(g2).connect(g); s2.start(0, Math.random() * b2.duration); }
    STORM.src = src; STORM.gain = g; STORM.loading = false;
  });
}
function rainSynth() {
  if (!AC || STORM.src) return;
  const len = AC.sampleRate * 3, b = AC.createBuffer(2, len, AC.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = last * .55 + w * .45; d[i] = last + (Math.random() < .0009 ? (Math.random() - .5) * 1.6 : 0); } }
  const src = AC.createBufferSource(); src.buffer = b; src.loop = true;
  const hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 400;
  const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
  const g = AC.createGain(); g.gain.value = 0;
  src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(sfxGain); src.start();
  STORM.src = src; STORM.gain = g;
}
function lightning(force, secs) {
  if (!STORM.light) { STORM.light = new THREE.AmbientLight('#dfe8ff', 0); scene.add(STORM.light); STORM.dir = new THREE.DirectionalLight('#e6eeff', 0); STORM.dir.position.set(-6, 8, 4); scene.add(STORM.dir); }
  STORM.flash = 1; STORM.flashT = 0;
  const far = secs || (force ? .9 : 1 + Math.random() * 3);                 // seconds until the thunder arrives
  setTimeout(() => { if (SFX.thunder) SFX.thunder(); }, far * 1000);
}
function updateStorm(dt) {
  const k = WX.kind, wet = WET[k] || 0;
  rainSound();
  const away = typeof FANT !== 'undefined' && FANT.on;      // off in space (or any dream): the rain on the apartment fades right away to nothing
  if (STORM.gain) STORM.gain.gain.setTargetAtTime(wet && !away ? (STORM.synth ? (k === 'drizzle' ? .025 : k === 'rain' ? .055 : .08) : (k === 'drizzle' ? .4 : k === 'rain' ? .8 : 1.15)) : 0, AC.currentTime, .8);
  if (k === 'storm' && !away) { STORM.next -= dt; if (STORM.next <= 0) { lightning(false); STORM.next = 9 + Math.random() * 22; } }
  if (STORM.light) {
    if (STORM.flash > 0) {
      STORM.flashT += dt; const t = STORM.flashT;
      const f = t < .08 ? 1 : t < .16 ? .12 : t < .26 ? .75 : Math.max(0, .75 * (1 - (t - .26) / .35)); STORM.light.intensity = f * 6; if (STORM.dir) STORM.dir.intensity = f * 5;   // a double flicker
      if (t > .7) { STORM.flash = 0; STORM.light.intensity = 0; if (STORM.dir) STORM.dir.intensity = 0; }
    } else { STORM.light.intensity = 0; if (STORM.dir) STORM.dir.intensity = 0; }
  }
}
function dayAmount(o = ottawaNow()) {
  const h = o.hf, sr = WX.sunrise || 7, ss = WX.sunset || 17;
  if (h < sr - .5 || h > ss + .5) return 0;
  if (h < sr + .5) return (h - (sr - .5));
  if (h > ss - .5) return ((ss + .5) - h);
  return 1;
}
function applyLight() {
  if (typeof LAIR !== 'undefined' && LAIR.saved) return;      // down in the lair (or the lift shaft): the flat's lights stay off
  const d = dayAmount(), cloud = { clear: 1, partly: .85, cloudy: .6, fog: .5, drizzle: .55, rain: .45, snow: .6, storm: .35 }[WX.kind] ?? .8;
  const night = 1 - d, o = ottawaNow(), lampsOn = night > .3 || ['rain', 'storm', 'cloudy'].includes(WX.kind) && o.h >= 15;
  sun.intensity = .2 + 2.2 * d * cloud; sun.color.set(d > .5 ? '#fff1da' : '#9fb3ff');
  hemi.intensity = .12 + .5 * d;
  scene.environmentIntensity = .12 + .45 * d;
  const sky = new THREE.Color().lerpColors(new THREE.Color('#141a2e'), new THREE.Color(WX.kind === 'clear' || WX.kind === 'partly' ? '#9FD1F0' : '#B7C3CC'), d);
  M.Sky.color.copy(sky); M.Sky.emissive.copy(sky); scene.background.copy(sky);
  const sleeping = SHOW.mode === 'night';
  const dim = typeof DEC !== 'undefined' ? 1 - .82 * DEC.dim : 1;      // (the living-room lights switched off, to see the tree)
  for (const l of lampLights) l.intensity = lampsOn && !sleeping ? 2.2 * dim : 0;
  M.LampGlow.emissiveIntensity = lampsOn && !sleeping ? 2.2 : .1;
  for (const l of fills) l.intensity = (sleeping ? .15 : (lampsOn ? 1.4 : 2.2 * (.5 + .5 * d))) * dim;
}

// ============================================================================
// SOUND — speech, effects and music (all generated in the browser)
// ============================================================================
let AC, master, masterLim, musicGain, sfxGain;
function initAudio() {
  if (AC) return;
  // 'balanced' gives the audio a slightly bigger buffer, so the phone's speech voice and the music can run together without crackling
  try { AC = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'balanced' }); } catch { AC = new (window.AudioContext || window.webkitAudioContext)(); }
  // a gentle limiter at the very end, so loud moments squash softly instead of clipping
  const lim = AC.createDynamicsCompressor(); lim.threshold.value = -10; lim.knee.value = 8; lim.ratio.value = 6; lim.attack.value = .004; lim.release.value = .2;
  master = AC.createGain(); master.connect(lim); lim.connect(AC.destination); masterLim = lim;
  musicGain = AC.createGain(); musicGain.gain.value = store.get('volM', .35); musicGain.connect(master);
  sfxGain = AC.createGain(); sfxGain.gain.value = store.get('volS', .6); sfxGain.connect(master);
  setTimeout(() => { try { SFX.loadClick(); ['pencil', 'sheets-throw', 'sheets-slide', 'bite-1', 'bite-2', 'bite-3', 'faucet-on', 'faucet-run', 'faucet-off', 'fridge-open-1', 'fridge-open-2', 'fridge-close-1', 'fridge-close-2', 'light-switch', 'kettle-whistle-start', 'kettle-whistle', 'kettle-off'].forEach(sndBuf); } catch {} }, 0);      // (the click is the sound used most: have it ready)
  setTimeout(() => LAUGH.load(), 1500);
  setTimeout(() => SNORE.load(), 2500);
}
function tone(freq, dur, type = 'sine', vol = .2, when = 0, dest = sfxGain, glide) {
  if (!AC) return; const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + .05);
}
function noise(dur, vol = .2, when = 0, filt = 2000, type = 'lowpass', dest = sfxGain) {
  if (!AC) return; const t = AC.currentTime + when, n = AC.createBufferSource(), b = AC.createBuffer(1, Math.ceil(AC.sampleRate * dur), AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  n.buffer = b; const f = AC.createBiquadFilter(); f.type = type; f.frequency.value = filt; const g = AC.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  n.connect(f); f.connect(g); g.connect(dest); n.start(t);
}
// a chess piece set down: "chess move on alabaster" by mh2o, freesound.org/s/351518 (supplied by Stephen)
const CHESS_WAV = 'data:audio/wav;base64,UklGRnwFAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YYgEAAANAG4A5AAmAO4ANAHfAM0AsACXAOMAQwEDAVUAzwC8AP0A0gClAPwA/QBxAFsAXADEAC4BtQDrAC4BNgEbAhUEfQjzEMQcQSzAOrpEOEeNPXYdmerdxeG0uqearpSzbLRfvMjRZPUpJrNTF3Izbw9dsDnNFxjy3doAzTrQU9IW12HTpdhu30brKPVm/+QMWBjJHh0bZBQADoYGRvy+9ATvROs76Lvgitcg08DV49+u8xwLoyD+Lm0xaC1VI30ZsRQeDcj/oO7B2A7IM776vv3Kp+BL9d4LNBoPIzAmNy61Mjc2RzawMgQnrxiQCDf37Omb4ararNZW1zPbu+Ii7Mr4AgcpFt0j0i0mMEUqNB2oDHH9Tu2X4rnYHtKizCvM09K23p7wWQVRGDIlEyiHJd0dYRAoB74At/q294/10/E38BLvCfCm9C79MAX0C2QPmRCKD8kObwxuCNYD3v1g+LryKuzF5+jlFObN6ATwA/et/i4FmAi0DE0PZBEPEi4SUg9tCpIELv+b+db08/EW8avxSvKz8lTzh/Rs9uT4Ovud/ab/igDPARICXgJCAocBYQG6AL//Sf+//2cBhQNoBpwJkAw3DtEO9Q2HDL4J/QR7/3v6UPUg8A3tcOr+6T/rHu7A8mv5pv8uBpwKlgzTDaINBAzMCXAGhAKo/9v8qvo8+f74K/mr+f/5Kvr/+c75GPk3+Lr3i/cL+OX4P/p5+139wv/9AUUEOQbRB3YIFQjxBtYFiQR7A2ICAAH+/s78PPp49wH10fIP8eTvOu9d77TwVfLQ9A33evnt+3D+rgE4BHoFbAYUBhwGPgXCBFQD3wAj/1z9DPyc+yX8Bv5D/xYA8f+n/nr9E/zt+gj6w/nf+fP5hfo6+7/86v5wAbEDqAWMBuYGPQczB8IGIgYFBSQDbQFPAKP/gP6f/Y79Of38/Qr/RAAoAUECAgPqAgcD+QJ+A/wCigL7AToB8QC7AFsBRwLlAiQD9QLRApsCOQLlAfgAGwD7/iP+xv2n/ev9y/6S/vr9Q/1w/Hf8p/xQ/Mr8Pf3q/T3/IAFAAzYEGQTyA9oDbwO0AqoBrQBD/6f9evy3++L6AftO+9j79/t9+7/63/m8+LL3HPfu9uX2U/fC9xz5LPsg/cH+BwAxAf0BGgI7An8CRAKxAqMCGQJaAY8Ae/9T/nX9SPxC+5f6JPrp+av5afm7+RT6WPoS+7z7nPyI/aL+yf+zAJEBgwJVA9YD+wOTA1sDqQJoAqQB+QCFAOH/Fv/3/Rb9avzs+/L7Gvxf/J/8jPx8/Jz8C/1F/eb9zf51/2kAcgEZAmMCowJyAhkCygEsAVUAj//i/mP+x/1u/XH9wf00/oD+Pf7G/c/97f0L/lT+nP70/uH+nf65/h3/uv/k/7X/Zf8F/1P++P2k/TH9wvxL/Mf7Yftb+4n77vsy/D78rPxD/Xf90/1l/qP+GP9m//L/sgAoAUUBZgG2AZIB0QE3AqUC1wLFAtcCmwL5Ad0B1AGAAd4BDwI3Am0CnAKsAmkC4AFaAYsAFQBi/2j/IP+8/kxJU1RUAAAASU5GT0lOQU0YAAAAY2hlc3NfbW92ZV9vbl9hbGFiYXN0ZXIASUFSVAYAAABtaDJvAABJQ1JEBgAAADIwMTYAAElHTlIMAAAAU291bmQgQ2xpcAAAaWQzIGwAAABJRDMEAEAAAABhAAAADAEgBQsuT0NfVENPTgAAAAsAAABTb3VuZCBDbGlwVElUMgAAABgAAABjaGVzc19tb3ZlX29uX2FsYWJhc3RlclREUkMAAAAFAAAAMjAxNlRQRTEAAAAFAAAAbWgybwA=';
const CREAK_OGG = 'data:audio/ogg;base64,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';
const SFX = {
  pop() { noise(.08, .25, 0, 3000); tone(500, .12, 'square', .08, .02, sfxGain, 900); },
  fridge() { tone(60, .5, 'sine', .15); noise(.2, .1, 0, 400); },
  // the fridge and freezer doors: "Fridge door1.wav" by babuhr on Freesound (freesound.org/s/513340, CC0), which opens and shuts
  // the door twice: sounds/fridge-open-1/-2 (the seal letting go) and fridge-close-1/-2 (the thump shut), one of each pair at random.
  // The freezer's are a touch higher. Played by fridgeSounds (p6.js), which watches the doors themselves.
  fridgeDoor(open, freezer) {
    if (!AC) return; const name = `fridge-${open ? 'open' : 'close'}-${1 + (Math.random() < .5 ? 1 : 0)}`;
    sndBuf(name).then(b => { if (!b) return SFX.fridge(); const s = AC.createBufferSource(); s.buffer = b; s.playbackRate.value = (freezer ? 1.12 : 1) * (.97 + Math.random() * .06); s.connect(sfxGain); s.start(); });
  },
  // the digital alarm clock beeping: "Digital Alarm Clock Sound Effect" by israra on Freesound (freesound.org/s/434055, CC0),
  // seven beeps (sounds/alarm-clock.m4a); the made-up beeps if it can't load
  alarm() { if (!AC) return; sndBuf('alarm-clock').then(b => { if (!b) { for (let i = 0; i < 14; i++) tone(i % 2 ? 1900 : 2100, .09, 'square', .07, i * .11); return; } const s = AC.createBufferSource(); s.buffer = b; s.connect(sfxGain); s.start(); }); },
  splash() { noise(.5, .25, 0, 1200); },
  // a far-off roll of thunder: low rumbles that swell and fade
  thunder() {
    const synth = () => { noise(2.8, .45, 0, 140); noise(1.6, .3, .25, 260); noise(2.2, .22, .6, 90); };
    if (!AC) return; sndBuf('thunder-' + (1 + Math.floor(Math.random() * 4))).then(b => { if (!b) return synth(); const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.playbackRate.value = .9 + Math.random() * .15; g.gain.value = .8 + Math.random() * .3; s.connect(g).connect(sfxGain); s.start(); });
  },
  bubble() { tone(600 + Math.random() * 600, .08, 'sine', .07, 0, sfxGain, 1400); },
  // a proper cartoon snore: a long rumbly breath in, then a soft whistle out
  snore() { if (SNORE.play()) return; this.snoreSynth(); },
  snoreSynth() { noise(1.4, .3, 0, 260, 'lowpass'); tone(62, 1.3, 'sawtooth', .06, 0, sfxGain, 48); tone(55, 1.2, 'square', .025, .05); tone(900, .7, 'sine', .035, 1.6, sfxGain, 1500); noise(.6, .06, 1.6, 2500, 'bandpass'); },
  hum() { const notes = [392, 440, 494, 440, 392, 330]; notes.forEach((f, i) => tone(f, .25, 'sine', .05, i * .26)); },
  // Sprocket coming to life: squeaky robot beeps (hz37, freesound.org, CC0), a different stretch of the recording each time
  sprocketBeeps(len = 2.4, vol = .7) {
    if (!AC) return;
    const go = buf => { const s = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime, st = Math.random() * Math.max(0, buf.duration - len);
      s.buffer = buf; s.playbackRate.value = .97 + Math.random() * .08; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .03);
      g.gain.setValueAtTime(vol, t + len - .25); g.gain.linearRampToValueAtTime(0, t + len);
      const an = AC.createAnalyser(); an.fftSize = 256; s.connect(an); an.connect(g); g.connect(sfxGain); s.start(t, st, len);
      // his red antenna ball glows with each beep
      const m = M.Rob_antenna, d = new Float32Array(256), end = performance.now() + len * 1000 + 100;
      const tick = () => { if (!m) return; if (performance.now() > end) { m.emissiveIntensity = 0; return; }
        an.getFloatTimeDomainData(d); let e = 0; for (const v of d) e = Math.max(e, Math.abs(v)); const want = Math.min(3, e / (buf._peak || (buf._peak = Math.max(.01, ...buf.getChannelData(0).filter((_, i) => i % 64 === 0).map(Math.abs)))) * 3.2), cur = m.emissiveIntensity; m.emissiveIntensity = want > cur ? cur + (want - cur) * .7 : cur * .82; requestAnimationFrame(tick); };
      requestAnimationFrame(tick); };
    if (SFX._beepBuf) return go(SFX._beepBuf);
    fetch('sounds/sprocket-beeps.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(a => AC.decodeAudioData(a)).then(buf => { SFX._beepBuf = buf; go(buf); }).catch(() => {});
  },
  // Gus winding Sprocket's key: a real wind-up ratchet (timgormly, freesound.org, CC0), one click-turn per twist of his wrist
  wind(turns = 4) {
    if (!AC) return;
    const go = buf => { for (let i = 0; i < turns; i++) { const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = buf; s.playbackRate.value = .96 + Math.random() * .08; g.gain.value = .85; s.connect(g); g.connect(sfxGain); s.start(AC.currentTime + .3 + i * .45); } };
    if (SFX._windBuf) return go(SFX._windBuf);
    fetch('sounds/wind-up.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(a => AC.decodeAudioData(a)).then(buf => { SFX._windBuf = buf; go(buf); })
      .catch(() => { for (let i = 0; i < 10; i++) tone(2200 + Math.random() * 400, .03, 'square', .03, i * .07); });
  },
  sigh() { noise(.7, .07, 0, 700, 'bandpass'); },
  crunch() { for (let i = 0; i < 4; i++) noise(.05, .12, i * .12, 2500, 'highpass'); },
  // the click: one flick of "Flip light switch" by Keegan_Miner on Freesound (freesound.org/s/474582, CC0), at half volume,
  // in sounds/click.m4a (the glass clink it replaced is kept as click-glass.m4a). Until it has loaded, the old synth beep plays.
  click() {
    const b = SFX._clickBuf;
    if (b && AC) { const s = AC.createBufferSource(); s.buffer = b; s.playbackRate.value = .96 + Math.random() * .08; s.connect(sfxGain); s.start(); return; }
    SFX.loadClick(); tone(1200, .03, 'square', .06);
  },
  // a hinge or a sash: the creak of "Closing Cabinet" by FaKexxChaos on Freesound (freesound.org/s/700419, CC0), just the creak,
  // before the door shuts (sounds/creak.m4a). A little higher or lower each time; slower and lower for the big window sash.
  hinge(kind = 'door') {
    const b = SFX._hingeBuf;
    if (b && AC) { const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.playbackRate.value = (kind === 'sash' ? .8 : 1) * (.94 + Math.random() * .12);
      g.gain.value = kind === 'sash' ? .9 : .8; s.connect(g); g.connect(sfxGain); s.start(); return; }
    SFX.loadClick(); SFX.creak();
  },
  // a crunchy bite of toast: "toast spread chomp" by spanrucker on Freesound (freesound.org/s/272231, CC0),
  // sounds/bite-1..3 (one picked at random, pitched a touch differently each time). Falls back to the made-up crunch.
  bite() {
    if (!AC) return;
    const k = 1 + Math.floor(Math.random() * 3);
    sndBuf('bite-' + k).then(b => { if (!b) { SFX.crunch(); return; } const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.playbackRate.value = .94 + Math.random() * .12; g.gain.value = .8; s.connect(g).connect(sfxGain); s.start(); });
  },
  // bedsheets and blankets: "Bedsheets (Getting Out of Bed)" by Ultra-Edward on Freesound (freesound.org/s/815472, CC0).
  // throw: the covers thrown back (or pulled back to get in); slide: a soft slide (covers pulled up, or straightened)
  sheets(big = false) {
    if (!AC) return;
    sndBuf(big ? 'sheets-throw' : 'sheets-slide').then(b => { if (!b) { noise(big ? .5 : .8, big ? .06 : .03, 0, 2500, 'bandpass'); return; } const s = AC.createBufferSource(); s.buffer = b; s.playbackRate.value = .93 + Math.random() * .14; s.connect(sfxGain); s.start(); });
  },
  // the potato masher pressing down into soft potato: "Mac&cheese" by wmaresco on Freesound (freesound.org/s/459552, CC0),
  // six single squishes (sounds/mash-1..6), one at random each press
  mash() {
    if (!AC) return;
    sndBuf('mash-' + (1 + Math.floor(Math.random() * 6))).then(b => { if (!b) { noise(.12, .05, 0, 500, 'lowpass'); return; } const s = AC.createBufferSource(); s.buffer = b; s.playbackRate.value = .9 + Math.random() * .2; s.connect(sfxGain); s.start(); });
  },
  // a pencil (or marker) on paper for as long as the writing or drawing lasts: "Pencil write words" by Trtle.T on Freesound
  // (freesound.org/s/809941, CC0), sounds/pencil (nine seconds of writing), played from a random point so no two strokes
  // sound alike. rate: a touch higher for a marker on the whiteboard. Returns a stop() for when the pen lifts.
  pencil(secs = 1, vol = .7, rate = 1) {
    if (!AC) return () => {};
    let s = null, g = null, stopped = false;
    sndBuf('pencil').then(b => {
      if (!b || stopped) return; const d = Math.min(secs, b.duration - .2), off = Math.random() * Math.max(0, b.duration - d - .1), t = AC.currentTime;
      s = AC.createBufferSource(); g = AC.createGain(); s.buffer = b; s.playbackRate.value = rate * (.94 + Math.random() * .12); s.connect(g).connect(sfxGain);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .03); g.gain.setValueAtTime(vol, t + Math.max(.04, d - .05)); g.gain.linearRampToValueAtTime(0, t + d);
      s.start(t, off); s.stop(t + d + .05);
    });
    return () => { stopped = true; if (s && g) { const t = AC.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .04); try { s.stop(t + .06); } catch {} } };
  },
  // a jar lid twisted off or back on: "Opening & closing the lid on a glass jar 3" by randbsoundbites on Freesound
  // (freesound.org/s/829781, CC0), sounds/jar-open and jar-close. Returns how long it lasts (0 if it couldn't play).
  jar(open = true) {
    if (!AC) return Promise.resolve(0);
    return sndBuf(open ? 'jar-open' : 'jar-close').then(b => { if (!b) { SFX.click(); return 0; } const s = AC.createBufferSource(); s.buffer = b; s.playbackRate.value = .97 + Math.random() * .06; s.connect(sfxGain); s.start(); return b.duration; });
  },
  // a light switch (or a lamp's switch): another flick from the same recording, at its own level (sounds/light-switch.m4a)
  lightSwitch() {
    if (!AC) return; sndBuf('light-switch').then(b => { if (!b) return SFX.click(); const s = AC.createBufferSource(); s.buffer = b; s.playbackRate.value = .97 + Math.random() * .06; s.connect(sfxGain); s.start(); });
  },
  loadClick() { if (SFX._clickP || !AC) return;
    fetch('sounds/creak.m4a').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(a => AC.decodeAudioData(a)).then(b => SFX._hingeBuf = b).catch(() => {});
    SFX._clickP = fetch('sounds/click.m4a').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(a => AC.decodeAudioData(a)).then(b => SFX._clickBuf = b).catch(() => {}); },
  // a cartoon blink: a tiny bright "plink" for each blink
  blink(when = 0) { tone(1700, .07, 'sine', .09, when, sfxGain, 2600); tone(3400, .04, 'sine', .025, when, sfxGain, 4200); },
  // the classic cartoon side-glance: a slow bowed cello note that creaks upward
  celloSqueak(dur = 1.3) {
    if (!AC) return; const t = AC.currentTime, o = AC.createOscillator(), o2 = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(), lfo = AC.createOscillator(), lg = AC.createGain();
    o.type = 'sawtooth'; o2.type = 'sawtooth'; o2.detune.value = 9;
    o.frequency.setValueAtTime(196, t); o.frequency.exponentialRampToValueAtTime(262, t + dur * .85);
    o2.frequency.setValueAtTime(196, t); o2.frequency.exponentialRampToValueAtTime(262, t + dur * .85);
    lfo.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(5, t + dur * .6); lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    f.type = 'bandpass'; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1100, t + dur); f.Q.value = 2.2;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .18); g.gain.setValueAtTime(.16, t + dur * .7); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(f); o2.connect(f); f.connect(g); g.connect(sfxGain);
    for (const x of [o, o2, lfo]) { x.start(t); x.stop(t + dur + .05); }
    noise(dur * .9, .03, .05, 3000, 'bandpass');      // a little rosin scratch
  },
  ding() { tone(1568, .6, 'sine', .08); tone(2093, .8, 'sine', .05, .05); },
  boom() { noise(.6, .3, 0, 250); tone(80, .5, 'sine', .2, 0, sfxGain, 40); },
  scratch() { noise(.35, .25, 0, 2500, 'bandpass'); tone(900, .3, 'sawtooth', .05, 0, sfxGain, 200); },
  creak() { tone(140, .5, 'sawtooth', .03, 0, sfxGain, 90); noise(.4, .04, 0, 600, 'bandpass'); },
  // the star trunk's hinge: a real recording ("Creaky Door Hinge Spooky", OpenGameArt, CC0). Opening plays it all; closing, a quicker part
  trunkCreak(open) {
    if (!AC) return;
    const go = buf => { const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = buf; s.playbackRate.value = open ? 1.1 : 1.35; g.gain.value = .5; s.connect(g); g.connect(sfxGain);
      if (open) s.start(); else s.start(0, 1.3, 1.3); };
    if (SFX._creakBuf) return go(SFX._creakBuf);
    fetch(CREAK_OGG).then(r => r.arrayBuffer()).then(a => AC.decodeAudioData(a)).then(buf => { SFX._creakBuf = buf; go(buf); }).catch(() => SFX.creak());
  },
  // a real chess piece set down on the board; a touch of pitch change each time so no two moves sound identical
  chessPiece(vol = 1) {
    if (!AC) return;
    const go = buf => { const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = buf; s.playbackRate.value = .94 + Math.random() * .12; g.gain.value = .8 * vol; s.connect(g); g.connect(sfxGain); s.start(); };
    if (SFX._chessBuf) return go(SFX._chessBuf);
    fetch(CHESS_WAV).then(r => r.arrayBuffer()).then(a => AC.decodeAudioData(a)).then(buf => { SFX._chessBuf = buf; go(buf); }).catch(() => SFX.click());
  },
  brush() { for (let i = 0; i < 16; i++) noise(.07, .035, i * .2, 3500, 'highpass'); },
  drum() { for (let i = 0; i < 6; i++) noise(.05, .1, i * .13, 1800, 'bandpass'); }
};
// ---- Gus's snore: a real recording, "Man snoring" by Joseph Sardin, BigSoundBank #0170 (CC0 public domain) ----
// bigsoundbank.com/man-snoring-s0170.html. A copy in the repo at sounds/snore.mp3 is used first;
// otherwise it's streamed from BigSoundBank. The clip is cut into single snores, played one at a time,
// a little faster and higher so it suits a small puppet. If nothing loads, the synthesized snore is used.
const SNORE = {
  SRC: ['sounds/snore.mp3', 'https://bigsoundbank.com/UPLOAD/mp3/0170.mp3?v=d', 'https://bigsoundbank.com/UPLOAD/mp3/0170.mp3'],
  buf: null, segs: [], el: null, mode: 'none', last: -1, pos: 0, loading: false,
  findSegs(buf) {
    const d = buf.getChannelData(0), sr = buf.sampleRate, hop = Math.floor(sr * .04), env = [];
    for (let i = 0; i + hop <= d.length; i += hop) { let s = 0; for (let j = i; j < i + hop; j++) s += d[j] * d[j]; env.push(Math.sqrt(s / hop)); }
    const sm = env.map((_, i) => { let s = 0, n = 0; for (let k = -4; k <= 4; k++) { const v = env[i + k]; if (v != null) { s += v; n++; } } return s / n; });
    const srt = [...sm].sort((a, b) => a - b), lo = srt[Math.floor(srt.length * .08)], hi = srt[Math.floor(srt.length * .97)], th = lo + (hi - lo) * .14;
    const segs = []; let st = -1, q = 0;
    const close = en => { const len = (en - st) * .04; if (len >= .5 && len <= 6) segs.push([Math.max(0, (st - 4) * .04), Math.min(buf.duration, (en + 6) * .04)]); st = -1; q = 0; };
    for (let i = 0; i < sm.length; i++) { if (sm[i] > th) { if (st < 0) st = i; q = 0; } else if (st >= 0 && ++q >= 10) close(i - q); }
    if (st >= 0) close(sm.length);
    if (segs.length < 4) { segs.length = 0; for (let t = 0; t + 3 < buf.duration; t += 3.8) segs.push([t, t + 3.6]); }
    return segs;
  },
  async load() {
    if (this.loading || !AC) return; this.loading = true;
    for (const u of this.SRC) {
      try { const r = await fetch(u, { mode: 'cors' }); if (!r.ok) continue; const b = await AC.decodeAudioData(await r.arrayBuffer());
        this.buf = b; this.segs = this.findSegs(b); this.mode = 'buffer';
        diag(`Snore ready: ${this.segs.length} snores (${u.startsWith('sounds/') ? 'from the repo' : 'from BigSoundBank'})`); return;
      } catch (e) { /* try the next copy */ }
    }
    // the site wouldn't share the raw audio: a plain audio element still works, played in short stretches
    try { const el = new Audio(this.SRC[1]); el.preload = 'auto'; el.preservesPitch = false; el.mozPreservesPitch = false; el.webkitPreservesPitch = false;
      el.addEventListener('loadedmetadata', () => { this.mode = 'element'; diag('Snore ready (simple mode)'); }); el.addEventListener('error', () => { this.mode = 'none'; }); this.el = el;
    } catch (e) { diag('Real snore unavailable, using the made-up one'); }
  },
  // hush any snore still going (on waking up)
  stop() { this.endAt = null; clearTimeout(this.stopT); try { if (this.el) this.el.pause(); } catch (e) { } },
  // plays one snore; returns false if there's no recording (so the made-up snore plays instead)
  play() {
    if (!AC) return false;
    const vol = Math.min(1.2, (+store.get('volS', .6)) * 1.1), rate = 1.12 + Math.random() * .1;
    if (this.mode === 'buffer' && this.segs.length) {
      let i = Math.floor(Math.random() * this.segs.length); if (i === this.last && this.segs.length > 1) i = (i + 1) % this.segs.length; this.last = i;
      const [a, b] = this.segs[i], dur = (b - a) / rate, src = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime;
      src.buffer = this.buf; src.playbackRate.value = rate;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .08); g.gain.setValueAtTime(vol, t + Math.max(.1, dur - .25)); g.gain.linearRampToValueAtTime(0, t + dur);
      src.connect(g); g.connect(master); src.start(t, a, (b - a) + .05); return true;
    }
    if (this.mode === 'element' && this.el && this.el.duration) {
      const el = this.el; if (this.pos + 3.6 > el.duration) this.pos = 0;
      // one snore only: stop it 3.4 s of recording after it really starts, however late the phone starts playing it
      const from = this.pos, endAt = from + 3.4;
      try { el.pause(); el.currentTime = from; el.playbackRate = rate; el.volume = Math.min(1, vol); el.play().catch(() => {}); } catch (e) { return false; }
      if (!el.__snoreGuard) { el.__snoreGuard = true; el.addEventListener('timeupdate', () => { if (SNORE.endAt != null && el.currentTime >= SNORE.endAt) { el.pause(); SNORE.endAt = null; } }); }
      this.endAt = endAt; this.pos += 3.8; clearTimeout(this.stopT); this.stopT = setTimeout(() => { if (el.currentTime >= endAt - .2 || el.paused) el.pause(); }, 3.4 / rate * 1000 + 400); return true;
    }
    return false;
  }
};
// ---- laugh track: real CC0 studio-audience laughter by Kinoton on Freesound ----
// "Sitcom Laughter 9x, Small Audience" (freesound.org/s/383207) and
// "Sitcom Laughter with Applause, Small Audience" (freesound.org/s/371562), both Creative Commons 0.
// Copies in the repo's laughs/ folder are used first; otherwise the Freesound previews are streamed.
const LAUGH = {
  SRC: {
    nine: ['laughs/laughs.mp3', 'https://cdn.freesound.org/previews/383/383207_2247456-hq.mp3', 'https://cdn.freesound.org/previews/383/383207_2247456-lq.mp3'],
    big: ['laughs/laugh-applause.mp3', 'https://cdn.freesound.org/previews/371/371562_2247456-hq.mp3', 'https://cdn.freesound.org/previews/371/371562_2247456-lq.mp3']
  },
  bufs: {}, segs: [], els: {}, last: -1, lastT: 0, cur: null, mode: 'none', loading: false,
  vol() { return +store.get('volL', .5); },
  async fetchBuf(urls) {
    for (const u of urls) {
      try { const r = await fetch(u, { mode: 'cors' }); if (!r.ok) continue; const ab = await r.arrayBuffer(); const b = await AC.decodeAudioData(ab); return { b, u }; } catch (e) { /* try the next copy */ }
    }
    return null;
  },
  findSegs(buf) {
    const d = buf.getChannelData(0), sr = buf.sampleRate, hop = Math.floor(sr * .05), env = [];
    for (let i = 0; i + hop <= d.length; i += hop) { let s = 0; for (let j = i; j < i + hop; j++) s += d[j] * d[j]; env.push(Math.sqrt(s / hop)); }
    const sm = env.map((_, i) => { let s = 0, n = 0; for (let k = -3; k <= 3; k++) { const v = env[i + k]; if (v != null) { s += v; n++; } } return s / n; });
    const srt = [...sm].sort((a, b) => a - b), lo = srt[Math.floor(srt.length * .1)], hi = srt[Math.floor(srt.length * .98)], th = lo + (hi - lo) * .18;
    const segs = []; let st = -1, q = 0;
    const close = en => { if ((en - st) * .05 >= .8) segs.push([Math.max(0, (st - 2) * .05), Math.min(buf.duration, (en + 4) * .05)]); st = -1; q = 0; };
    for (let i = 0; i < sm.length; i++) { if (sm[i] > th) { if (st < 0) st = i; q = 0; } else if (st >= 0 && ++q >= 8) close(i - q); }
    if (st >= 0) close(sm.length);
    if (segs.length < 3) { segs.length = 0; for (let t = 0; t + 2.5 < buf.duration; t += 4.5) segs.push([t, Math.min(buf.duration, t + 4)]); }
    return segs;
  },
  async load() {
    if (this.loading || !AC) return; this.loading = true;
    const [nine, big] = await Promise.all([this.fetchBuf(this.SRC.nine), this.fetchBuf(this.SRC.big)]);
    if (nine) { this.bufs.nine = nine.b; this.segs = this.findSegs(nine.b); }
    if (big) this.bufs.big = big.b;
    if (nine || big) { this.mode = 'buffer'; diag(`Laugh track ready: ${this.segs.length} laughs${big ? ' + a big one' : ''} (${(nine || big).u.startsWith('laughs/') ? 'from the repo' : 'from Freesound'})`); return; }
    // the CDN wouldn't share the raw audio: fall back to plain audio elements (they don't need permission)
    try { for (const k of ['big', 'nine']) { const el = new Audio(this.SRC[k][1]); el.preload = 'auto'; this.els[k] = el; } this.mode = 'element'; diag('Laugh track ready (simple mode)'); }
    catch (e) { diag('Laugh track unavailable: ' + e.message); }
  },
  // how likely the audience is to laugh at a line
  chance(L) {
    if (this.vol() <= 0 || this.mode === 'none' || !L || !L.say) return 0;
    const e = L.e || emoFor(L.say);
    if (e === 'sorry' || e === 'worried' || L.lesson || L.reading) return 0;
    const since = performance.now() - this.lastT;
    if (since < 12000) return 0;
    if (L.joke) return since < 20000 ? .5 : .9;
    if (L.maybe) return since < 25000 ? .2 : .45;
    const s = L.say, w = s.split(/\s+/).length;
    const punchy = w <= 9 && (/[!?]$/.test(s) || /\.\.\.|…/.test(s) || /^gus\.$|^wendell\.$/i.test(s.trim()));
    return punchy && since > 30000 ? .22 : 0;
  },
  // plays a laugh; returns how long (in seconds) to hold before the next line
  play(big) {
    const v = this.vol(); if (!AC || v <= 0) return 0;
    this.lastT = performance.now();
    if (this.mode === 'buffer') {
      let buf, a, dur;
      if (big && this.bufs.big) { buf = this.bufs.big; a = 0; dur = Math.min(buf.duration, 4.2); }
      else if (this.bufs.nine && this.segs.length) {
        let i = Math.floor(Math.random() * this.segs.length); if (i === this.last && this.segs.length > 1) i = (i + 1) % this.segs.length; this.last = i;
        buf = this.bufs.nine; [a] = this.segs[i]; dur = Math.min(this.segs[i][1] - a, 2.4 + Math.random() * 1.4);
      } else if (this.bufs.big) { buf = this.bufs.big; a = 0; dur = 3; }
      else return 0;
      const src = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime, vv = v * (big ? 1 : .85);
      src.buffer = buf; src.playbackRate.value = .96 + Math.random() * .08;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vv, t + .07); g.gain.setValueAtTime(vv, t + Math.max(.1, dur - .7)); g.gain.linearRampToValueAtTime(0, t + dur);
      src.connect(g); g.connect(master); src.start(t, a, dur + .1);
      this.cur = { g, end: t + dur, src }; return dur;
    }
    if (this.mode === 'element') {
      const el = this.els.big; if (!el) return 0;
      try { el.pause(); el.currentTime = 0; el.volume = Math.min(1, v); el.play().catch(() => {}); } catch (e) { return 0; }
      const dur = 3; clearInterval(this.fade);
      setTimeout(() => { this.fade = setInterval(() => { el.volume = Math.max(0, el.volume - .08); if (el.volume <= 0) { el.pause(); clearInterval(this.fade); } }, 50); }, (dur - .6) * 1000);
      this.cur = { el, end: performance.now() / 1000 + dur }; return dur;
    }
    return 0;
  },
  // let the laugh fall away as the next line starts, the way a studio audience settles
  duck() {
    const c = this.cur; if (!c) return;
    if (c.g && AC.currentTime < c.end) { const g = c.g.gain, t = AC.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + .45); }
    if (c.el && !c.el.paused) { clearInterval(this.fade); this.fade = setInterval(() => { c.el.volume = Math.max(0, c.el.volume - .1); if (c.el.volume <= 0) { c.el.pause(); clearInterval(this.fade); } }, 45); }
    this.cur = null;
  }
};
// ---- music: Wendell's classical records (public-domain melodies) and Gus's made-up rock bands ----
const MIDI = n => 440 * Math.pow(2, (n - 69) / 12);
const CLASSICAL = [
  { title: 'Ode to Joy', composer: 'Beethoven', bpm: 104, notes: [[64, 1], [64, 1], [65, 1], [67, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 1], [60, 1], [62, 1], [64, 1], [64, 1.5], [62, .5], [62, 2], [64, 1], [64, 1], [65, 1], [67, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 1], [60, 1], [62, 1], [64, 1], [62, 1.5], [60, .5], [60, 2]] },
  { title: 'Für Elise', composer: 'Beethoven', bpm: 150, notes: [[76, .5], [75, .5], [76, .5], [75, .5], [76, .5], [71, .5], [74, .5], [72, .5], [69, 1.5], [60, .5], [64, .5], [69, .5], [71, 1.5], [64, .5], [68, .5], [71, .5], [72, 1.5], [64, .5], [76, .5], [75, .5], [76, .5], [75, .5], [76, .5], [71, .5], [74, .5], [72, .5], [69, 1.5], [60, .5], [64, .5], [69, .5], [71, 1.5], [64, .5], [72, .5], [71, .5], [69, 2]] },
  { title: 'A Little Night Music', composer: 'Mozart', bpm: 128, notes: [[67, 1], [0, .5], [62, .5], [67, 1], [0, .5], [62, .5], [67, .5], [62, .5], [67, .5], [71, .5], [74, 2], [72, 1], [0, .5], [69, .5], [72, 1], [0, .5], [69, .5], [72, .5], [69, .5], [66, .5], [69, .5], [62, 2]] },
  { title: 'Minuet in G', composer: 'Petzold', bpm: 132, notes: [[74, 1], [67, .5], [69, .5], [71, .5], [72, .5], [74, 1], [67, 1], [67, 1], [76, 1], [72, .5], [74, .5], [76, .5], [78, .5], [79, 1], [67, 1], [67, 1], [72, 1], [74, .5], [72, .5], [71, .5], [69, .5], [71, 1], [72, .5], [71, .5], [69, .5], [67, .5], [66, 1], [67, .5], [69, .5], [71, .5], [67, .5], [69, 3]] },
  { title: 'Twelve Variations (theme)', composer: 'Mozart', bpm: 112, notes: [[60, 1], [60, 1], [67, 1], [67, 1], [69, 1], [69, 1], [67, 2], [65, 1], [65, 1], [64, 1], [64, 1], [62, 1], [62, 1], [60, 2]] }
];
const ROCK = [
  { title: 'Rumble Road', band: 'The Gravel Kings', bpm: 138, root: 40, seed: 3 },
  { title: 'Super-spark!', band: 'Danny Dynamo & the Sparkplugs', bpm: 152, root: 45, seed: 7 },
  { title: 'Crumbs of Thunder', band: 'Lightning Biscuit', bpm: 126, root: 43, seed: 11, src: 'sounds/crumbs-of-thunder.m4a' }   // the real song, by Stephen
];
// a real recorded song (streamed from a file in the repository), played through the music volume, with a beat detector
const REAL = { el: null, node: null, an: null,
  play(al, from = 0) {
    if (!this.el) {
      this.el = new Audio(); this.el.preload = 'auto';
      if (AC) { try { this.node = AC.createMediaElementSource(this.el); this.an = AC.createAnalyser(); this.an.fftSize = 512; this.node.connect(this.an); this.an.connect(musicGain); } catch (e) { diag('Song routing: ' + e.message); } }
    }
    const el = this.el;
    if (el.getAttribute('src') !== al.src) el.src = al.src;
    el.onerror = () => { if (al.onFail) return al.onFail(); diag(`"${al.title}" could not load; the record plays the old way`); al.srcFailed = true; if (MUSIC.playing && MUSIC.playing.piece === al) playRock(ROCK.indexOf(al)); };
    el.onended = () => { if (MUSIC.playing && MUSIC.playing.piece === al) MUSIC.playing = null; };
    const go = () => { try { el.currentTime = from || 0; } catch {} const pr = el.play(); if (pr && pr.catch) pr.catch(e => diag('The song could not start: ' + e.message)); };
    if (el.readyState >= 1) go(); else el.addEventListener('loadedmetadata', go, { once: true });
    if (el.readyState < 1) { el.load(); }
  },
  stop() { this.unskip(); if (this.el) this.el.pause(); },
  // a skipping record: the needle keeps jumping back to `from` when it reaches `to`, with a little skip click each time
  skip(from, to) {
    this.unskip(); const el = this.el; if (!el) return;
    if (!this.skipBuf && AC) fetch('sounds/record-skip.m4a').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).then(b => this.skipBuf = b).catch(() => {});
    this.skipT = setInterval(() => { if (!el.paused && el.currentTime >= to) { el.currentTime = from; this.click(); } }, 15);
  },
  unskip() { clearInterval(this.skipT); this.skipT = null; },
  click() { if (!AC) return; if (this.skipBuf) { const s = AC.createBufferSource(), g = AC.createGain(); g.gain.value = .9; s.buffer = this.skipBuf; s.connect(g); g.connect(musicGain); s.start(); } else noise(.04, .25, 0, 3000, 'highpass', musicGain); }
};
const MUSIC = { playing: null, timer: null, until: 0 };
function stopMusic() { clearTimeout(MUSIC.timer); MUSIC.playing = null; if (typeof JAZZ !== 'undefined') JAZZ.stop(); if (typeof XMAS !== 'undefined') XMAS.stop(); REAL.stop(); }
function playClassical(i, n = 0, loops = 0) {
  stopMusic(); const piece = typeof i === 'number' ? CLASSICAL[i % CLASSICAL.length] : pickR(CLASSICAL);
  MUSIC.playing = { kind: 'classical', piece, at: () => [n, loops] };
  const step = () => {
    if (!MUSIC.playing || MUSIC.playing.piece !== piece) return;
    const [m, beats] = piece.notes[n], dur = beats * 60 / piece.bpm;
    if (m) { tone(MIDI(m), dur * 1.4, 'triangle', .16, 0, musicGain); tone(MIDI(m + 12), dur * 1.1, 'sine', .04, 0, musicGain); if (n % 4 === 0) tone(MIDI(m - 24), dur * 2, 'sine', .07, 0, musicGain); }
    n++; if (n >= piece.notes.length) { n = 0; loops++; if (loops > 3) { stopMusic(); return; } }
    MUSIC.timer = setTimeout(step, dur * 1000);
  };
  step(); return piece;
}
function playRock(i, from = 0) {
  stopMusic(); const al = typeof i === 'number' ? ROCK[i % ROCK.length] : pickR(ROCK);
  if (al.src && !al.srcFailed) { REAL.play(al, from); MUSIC.playing = { kind: 'rock', piece: al, real: true, at: () => [REAL.el ? REAL.el.currentTime : 0] }; return al; }
  MUSIC.playing = { kind: 'rock', piece: al, at: () => [n] };
  const r = mulberry32(al.seed), pent = [0, 3, 5, 7, 10, 12], riff = Array.from({ length: 8 }, () => pent[Math.floor(r() * pent.length)]);
  const beat = 60 / al.bpm / 2; let n = from;
  const step = () => {
    if (!MUSIC.playing || MUSIC.playing.piece !== al) return;
    const t8 = n % 8;
    if (t8 === 0 || t8 === 4) tone(60, .18, 'sine', .35, 0, musicGain, 40);
    if (t8 === 2 || t8 === 6) noise(.12, .18, 0, 1800, 'bandpass', musicGain);
    noise(.03, .05, 0, 8000, 'highpass', musicGain);
    tone(MIDI(al.root + riff[t8]), beat * .9, 'sawtooth', .06, 0, musicGain);
    if (Math.floor(n / 8) % 4 === 3) tone(MIDI(al.root + 24 + riff[(t8 + 3) % 8]), beat * .8, 'square', .04, 0, musicGain);
    n++; if (n > 8 * 32) { stopMusic(); return; }
    MUSIC.timer = setTimeout(step, beat * 1000);
  };
  step(); return al;
}
// ---- Wendell's jazz records: generative jazz, built like the "Rainy Typewriter Jazz" station in Pip and Moss ----
// Never the same twice. Played through its own soft bus into the music volume, so it sits low under voices and laughs.
const JAZZ_RECORDS = [
  { title: 'Rainy Typewriter', band: 'The Teaspoon Trio', fav: true, minutes: 9,
    bpm: 76, beats: 4, key: 51, scale: 'maj', swing: .22, prog: [[2, 'm9'], [7, 'd7'], [0, 'M9'], [9, 'm7'], [2, 'm9'], [7, 'd7'], [0, 'M9'], [0, 'M9']], lead: 'rhodes', pad: 0, comp: 'rhodes', bass: 'lofi', drums: 'lofi' },
  { title: 'Cardigan Swing', band: 'The Quiet Corner Quartet', minutes: 5,
    bpm: 120, beats: 4, key: 58, scale: 'maj', swing: .33, prog: [[0, 'M7'], [9, 'm7'], [2, 'm7'], [7, 'd7'], [4, 'm7'], [9, 'd7'], [2, 'm7'], [7, 'd7']], lead: 'vib', pad: .25, bass: 'walk', drums: 'brush' },
  { title: 'Moonlit Window', band: 'Ottawa Valley Nocturne', minutes: 5,
    bpm: 58, beats: 4, key: 50, scale: 'dor', swing: 0, prog: [[0, 'm9'], [0, 'm9'], [10, 'M7'], [10, 'M7'], [8, 'M7'], [8, 'M7'], [10, 'M'], [7, 'm7']], lead: 'bell', pad: 1, bass: 'drone', drums: null },
  // three more of Wendell's records (all original, made right here in the browser)
  { title: 'Canal Skates', band: 'The Bytown Bossa Club', minutes: 6,          // a gentle bossa nova: rim clicks, a soft shaker, the bass on one and the "and" of two
    bpm: 132, beats: 4, key: 55, scale: 'maj', swing: 0, prog: [[0, 'M9'], [0, 'M9'], [2, 'm9'], [7, 'd7'], [4, 'm7'], [9, 'd7'], [2, 'm9'], [7, 'd7']], lead: 'rhodes', comp: 'rhodes', pad: .2, bass: 'bossa', drums: 'bossa' },
  { title: 'Quiet, Please', band: 'The Library Cats', minutes: 6,                  // a slow, cool ballad on vibraphone, brushes barely touching
    bpm: 66, beats: 4, key: 48, scale: 'dor', swing: .2, prog: [[0, 'm9'], [5, 'd7'], [0, 'm9'], [5, 'd7'], [10, 'M7'], [3, 'M7'], [8, 'M7'], [7, 'd7']], lead: 'vib', pad: .45, bass: 'walk', drums: 'brush' },
  { title: 'Sugar Shack Shuffle', band: 'The Maple Leaf Five', minutes: 5,         // a bouncy, happy shuffle for spring, when the maple sap runs
    bpm: 112, beats: 4, key: 53, scale: 'maj', swing: .38, prog: [[0, 'M7'], [5, 'd7'], [0, 'M7'], [0, 'd7'], [5, 'M7'], [5, 'd7'], [0, 'M7'], [7, 'd7']], lead: 'vib', comp: 'rhodes', pad: 0, bass: 'walk', drums: 'shuffle' }
];
// "Turning Pages": breezy mid-century jazz for looking back through the art binders. Bright vibraphone theme,
// upright bass walking in quarter notes, brushes on the snare. Theme in F; numbers are scale steps (0 = F, 7 = the F above).
const BINDER_TUNE = { title: 'Turning Pages', band: 'The Art Corner Trio', minutes: 12, bright: true, level: .8,
  bpm: 138, beats: 4, key: 53, scale: 'maj', swing: .32,
  prog: [[0, 'M7'], [9, 'm7'], [2, 'm7'], [7, 'd7'], [4, 'm7'], [9, 'd7'], [2, 'm7'], [7, 'd7']],
  tune: [[4, 2], [6, 2], [7, 4], [6, 2], [4, 2], [2, 4],   [5, 4], [4, 2], [2, 2], [0, 8],
         [null, 2], [1, 2], [3, 2], [5, 2], [7, 4], [5, 4],   [6, 2], [5, 2], [4, 2], [3, 2], [1, 8],
         [6, 2], [8, 2], [9, 4], [8, 2], [6, 2], [4, 4],   [2, 4], [5, 2], [4, 2], [2, 8],
         [3, 2], [5, 2], [7, 2], [8, 2], [7, 4], [5, 4],   [6, 4], [4, 4], [7, 8]] };
// a record that was playing waits, paused, while the binder music plays, then carries on from where it was
function pauseRecord() {
  const P = MUSIC.playing; if (!P || P.piece === BINDER_TUNE) return null;
  const list = { classical: CLASSICAL, rock: ROCK, jazz: JAZZ_RECORDS }[P.kind], saved = { kind: P.kind, i: list ? list.indexOf(P.piece) : -1, at: P.at ? P.at() : [] };
  stopMusic(); return saved.i < 0 ? null : saved;
}
function resumeRecord(s) {
  if (!s || MUSIC.playing) return;
  if (s.kind === 'classical') playClassical(s.i, ...s.at); else if (s.kind === 'rock') playRock(s.i, ...s.at); else if (s.kind === 'jazz') playJazz(s.i);
  diag('The record carries on where it left off');
}
// "Slow Afternoon": quiet, mellow ballad that fills the flat when nothing else is making sound. Electric piano over
// brushes and a walking bass, soft and slow. Theme in F (0 = F, 7 = the F above).
const BG_TUNE = { title: 'Slow Afternoon', band: 'The Art Corner Trio', minutes: 60, bright: false, level: .32, soft: true, inst: 'rhodes',
  bpm: 72, beats: 4, key: 53, scale: 'maj', swing: .25,
  prog: [[2, 'm7'], [7, 'd7'], [0, 'M7'], [9, 'm7'], [2, 'm7'], [7, 'd7'], [4, 'm7'], [9, 'd7']],
  tune: [[null, 4], [5, 4], [4, 4], [3, 4],   [2, 8], [1, 8],   [2, 4], [4, 4], [6, 8],   [5, 12], [null, 4],
         [null, 4], [3, 4], [5, 4], [7, 4],   [6, 8], [5, 4], [4, 4],   [4, 8], [2, 8],   [2, 16]] };
const BG = { on: false, quietSince: 0 };
// every few seconds: if the flat is quiet (no record, no TV, no ukuleles, no singing), the soft background jazz fades in;
// the moment anything else makes music, it fades out again
function bgMusicTick() {
  if (!AC || typeof SHOW === 'undefined') return;
  const quiet = store.get('bgjazz', 'on') === 'on' && SHOW.mode === 'day' && !MUSIC.playing && TVS.show === 'off' && !(WEN && WEN.ukePlay) && !(GUS && GUS.ukePlay) && !SHOW.singing && !document.hidden;
  const mine = JAZZ.piece === BG_TUNE;
  if (!quiet) { BG.quietSince = 0; if (mine) JAZZ.stop(); BG.on = false; return; }
  if (!BG.quietSince) BG.quietSince = Date.now();
  if (!mine && !JAZZ.on && Date.now() - BG.quietSince > 8000) { JAZZ.start(BG_TUNE); BG.on = true; }
}
function playBinderJazz() { if (!AC) return; MUSIC.paused = pauseRecord(); if (MUSIC.paused) diag('The record is paused for looking back together'); stopMusic(); MUSIC.playing = { kind: 'binder', piece: BINDER_TUNE }; JAZZ.start(BINDER_TUNE); }   // background music for the scene, not a record
function stopBinderJazz() { if (MUSIC.playing && MUSIC.playing.piece === BINDER_TUNE) { stopMusic(); const s = MUSIC.paused; MUSIC.paused = null; if (s) setTimeout(() => resumeRecord(s), 1600); } }
const JAZZ = (() => {
  const QUAL = { M: [0, 4, 7], m: [0, 3, 7], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], d7: [0, 4, 7, 10], m9: [0, 3, 7, 10, 14], M9: [0, 4, 7, 11, 14] };
  const SCALE = { maj: [0, 2, 4, 5, 7, 9, 11], dor: [0, 2, 3, 5, 7, 9, 10] };
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const J = { on: false, S: null, out: null, bus: null, timer: null, t: 0, step: 0, seed: 1, deg: null, ends: 0, nbuf: null };
  const rng = n => { let s = (n * 2654435761) >>> 0 || 1; return () => ((s = (s ^ (s << 13)) >>> 0, s = (s ^ (s >>> 17)) >>> 0, s = (s ^ (s << 5)) >>> 0) / 4294967296); };
  function bus() {
    if (J.out || !AC) return;
    J.out = AC.createGain(); J.out.gain.value = 0;
    const hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 110;
    const pk = AC.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 1400; pk.gain.value = 3; pk.Q.value = .7;
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200; J.lp = lp;   // a little duller: it's coming off a record across the room
    J.bus = AC.createGain(); J.bus.connect(hp); hp.connect(pk); pk.connect(lp); lp.connect(J.out); J.out.connect(musicGain);
    // one shared vibraphone motor for every note (far fewer sound nodes than one per note, so it runs smoothly on a phone)
    J.vibBus = AC.createGain(); J.vibBus.gain.value = 1; J.vibBus.connect(J.bus);
    const lfo = AC.createOscillator(), depth = AC.createGain(); lfo.frequency.value = 5.2; depth.gain.value = .2; lfo.connect(depth); depth.connect(J.vibBus.gain); lfo.start();
  }
  const env = (g, t, atk, peak, dec) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + atk); g.gain.setTargetAtTime(.0001, t + atk, dec); };
  function osc(type, f, t, d, peak, atk = .01, dec = .3, dest = J.bus) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); env(g, t, atk, peak, dec); o.connect(g); g.connect(dest); o.start(t); o.stop(t + d + dec * 5); }
  function nsrc() { if (!J.nbuf) { J.nbuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = J.nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = AC.createBufferSource(); s.buffer = J.nbuf; return s; }
  function hit(t, type, f, dec, peak, q = 1) { const s = nsrc(), fl = AC.createBiquadFilter(), g = AC.createGain(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; env(g, t, .002, peak, dec); s.connect(fl); fl.connect(g); g.connect(J.bus); s.start(t, Math.random() * 1.5); s.stop(t + dec * 6); }
  const I = {
    // a vibraphone: struck aluminium bars. A clean sine with the bar's tuned overtones (2 octaves up, and a faint 10th
    // partial) that die away much faster than the note itself, a soft mallet tick at the start, a long ringing decay,
    // and the motor's gentle tremolo riding on top of that decay (it never sustains on its own, so no organ drone).
    vib(t, m, d, v) {
      const f = mtof(m), ring = Math.max(d, .45), end = t + ring + 1.4, soft = v < .5;   // soft = quiet chord notes under the tune: lighter to play
      for (const [r, peak, tc] of soft ? [[1, .15, .8], [4, .035, .2]] : [[1, .15, .9], [4, .045, .22], [10, .01, .05]]) {
        const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f * r;
        g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak * v, t + .003); g.gain.setTargetAtTime(.0001, t + .003, tc);
        g.gain.setTargetAtTime(.0001, t + ring, Math.min(tc, .35));                           // the player damps the bar at the end of the note
        o.connect(g); g.connect(J.vibBus); o.start(t); o.stop(end);
      }
      if (!soft) hit(t, 'bandpass', Math.min(6000, f * 6), .012, .018 * v, 1.2);              // the mallet touching the bar
    },
    bell(t, m, d, v) { osc('sine', mtof(m), t, d, .09 * v, .004, 1.4); osc('sine', mtof(m) * 2.76, t, d, .025 * v, .002, .5); },
    rhodes(t, m, d, v) { osc('sine', mtof(m), t, d, .1 * v, .006, .9); osc('triangle', mtof(m) * 2, t, d, .02 * v, .002, .25); },
    pad(t, ms, d, v) { const fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 900; fl.connect(J.bus);
      for (const m of ms) for (const dt of [-8, 8]) { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = dt;
        g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.012 * v, t + d * .3); g.gain.setTargetAtTime(.0001, t + d * .85, .4); o.connect(g); g.connect(fl); o.start(t); o.stop(t + d + 2); } },
    bass(t, m, d, v, soft) { osc('sine', mtof(m), t, d, (soft ? .12 : .17) * v, .008, soft ? d * .8 : .28); osc('triangle', mtof(m), t, d, .05 * v, .008, .15); }
  };
  const D = {
    kick(t, v) { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); env(g, t, .002, .3 * v, .12); o.connect(g); g.connect(J.bus); o.start(t); o.stop(t + .6); },
    snare(t, v) { hit(t, 'bandpass', 1800, .09, .12 * v, .8); },
    brush(t, v) { hit(t, 'bandpass', 3000, .16, .06 * v, .5); },
    hat(t, v) { hit(t, 'highpass', 7000, .03, .05 * v); },
    ride(t, v) { hit(t, 'highpass', 5500, .18, .035 * v); }
  };
  const chord = (S, bar) => { const [r, q] = S.prog[bar % S.prog.length]; return QUAL[q].map(x => S.key + r + x); };
  const sn = (S, deg) => { const sc = SCALE[S.scale], o = Math.floor(deg / 7), k = ((deg % 7) + 7) % 7; return S.key + 12 + sc[k] + 12 * o; };
  const near = (S, deg, cn) => { for (let d = 0; d < 4; d++) for (const s of [deg + d, deg - d]) { const m = sn(S, s); if (cn.some(c => (m - c) % 12 === 0)) return s; } return deg; };
  // a written tune (vibraphone theme over walking bass and brushes), with an improvised chorus now and then
  function tuneEvents(S) { if (S._ev) return S._ev; const ev = {}; let at = 0; for (const [d, n] of S.tune) { if (d != null) ev[at] = [d, n]; at += n; } S._len = at; return (S._ev = ev); }
  function swish(t, dur, v) { const s = nsrc(), fl = AC.createBiquadFilter(), g = AC.createGain(); fl.type = 'bandpass'; fl.frequency.setValueAtTime(1800, t); fl.frequency.linearRampToValueAtTime(3200, t + dur); fl.Q.value = .6;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.022 * v, t + dur * .35); g.gain.linearRampToValueAtTime(.0001, t + dur); s.connect(fl); fl.connect(g); g.connect(J.bus); s.start(t, Math.random()); s.stop(t + dur + .05); }
  function tuneStep(S, t, i, bar, pos, cn, spb) {
    const sw = pos % 4 === 2 ? S.swing * spb * .5 : 0, T = t + sw, root = cn[0] - 12, Rn = rng(J.seed * 77 + i);
    // upright bass: four to the bar, walking toward the next chord
    if (pos % 4 === 0) { const k = pos / 4, q = QUAL[S.prog[bar % S.prog.length][1]], nxt = chord(S, bar + 1)[0] - 12, w = [root, root + q[1], root + 7, nxt + (Rn() < .5 ? 1 : -1)]; I.bass(T, w[k], spb * .9, .85); }
    // brushes: a sweep through each half bar, a tap on 2 and 4, the ride's ding, ding-a ding
    const sv = S.soft ? .55 : 1, lead = I[S.inst || 'vib'];
    if (pos === 0 || pos === 8) swish(T, spb * 1.9, sv);
    if (pos === 4 || pos === 12) { D.brush(T, 1.1 * sv); if (!S.soft) hit(T, 'highpass', 6500, .02, .03); }
    if (pos % 4 === 0) D.ride(T, (pos % 8 ? .8 : 1) * sv); if (!S.soft && (pos === 6 || pos === 14)) D.ride(T, .55);
    // comping chords under the tune (Charleston rhythm; a slow ballad just holds them)
    if (S.soft ? pos === 0 : (pos === 0 || pos === 6)) cn.slice(1, 4).forEach((m, k) => lead(T + k * .015, m, spb * (S.soft ? 3.6 : .9), S.soft ? .3 : .22));
    const chorus = Math.floor(bar / 8), ev = tuneEvents(S), at = (bar % 8) * 16 + pos;
    if (chorus % 3 !== 1) { const e = ev[at % S._len]; if (e) lead(T, sn(S, e[0]), e[1] * spb / 4, S.soft ? .8 : 1.05); }
    else if (pos % 2 === 0) { const Rm = rng(J.seed * 31 + at); if (Rm() < (S.soft ? .3 : .55) || pos === 0) { J.deg = J.deg == null ? 4 : Math.max(0, Math.min(10, J.deg + Math.round((Rm() - .5) * 4))); if (pos % 4 === 0) J.deg = near(S, J.deg, cn); lead(T, sn(S, J.deg), spb * (.5 + Math.floor(Rm() * 2) * .5) * (S.soft ? 2 : 1), (S.soft ? .65 : .9) + Rm() * .25); } }
  }
  function step(t) {
    if (J.S.tune) { const S = J.S, spb = 60 / S.bpm, per = S.beats * 4, i = J.step, bar = Math.floor(i / per), pos = i % per; tuneStep(S, t, i, bar, pos, chord(S, bar), spb); J.step++; return; }
    const S = J.S, spb = 60 / S.bpm, per = S.beats * 4, i = J.step, bar = Math.floor(i / per), pos = i % per;
    const loop = Math.floor(bar / S.prog.length), R = rng(J.seed * 1000 + loop * 17 + (bar % 2)), Rn = rng(J.seed * 77 + i);
    const cn = chord(S, bar), T = t + ((pos % 2 === 1) ? S.swing * spb / 2 : 0), six = spb / 4;
    if (pos === 0) { if (S.pad) I.pad(T, cn.slice(0, 4), spb * S.beats, S.pad); if (S.comp === 'rhodes') cn.forEach(m => I.rhodes(T, m, spb, .45)); }
    if (S.comp === 'rhodes' && pos === 6) cn.slice(1).forEach(m => I.rhodes(T, m, spb, .3));
    const root = cn[0] - 12;
    if (S.bass === 'drone' && pos === 0 && bar % 2 === 0) I.bass(T, root, spb * S.beats * 2, .7, true);
    if (S.bass === 'walk' && pos % 4 === 0) { const k = pos / 4, nxt = chord(S, bar + 1)[0] - 12, w = [root, root + QUAL[S.prog[bar % S.prog.length][1]][1], root + 7, nxt + (Rn() < .5 ? 1 : -1)]; I.bass(T, w[k], spb, .8); }
    if (S.bass === 'lofi' && (pos === 0 || pos === 10)) I.bass(T, pos ? root + 7 : root, spb * 1.5, .8, true);
    if (S.bass === 'bossa' && (pos === 0 || pos === 6 || pos === 8 || pos === 14)) I.bass(T, pos === 6 || pos === 14 ? root + 7 : root, spb * .9, .75);
    if (S.drums === 'bossa') { if ([0, 6, 12].includes(pos) || (bar % 2 && [4, 10].includes(pos)) || (!(bar % 2) && [3, 10].includes(pos))) hit(T, 'bandpass', 2400, .03, .07, 2.5); if (pos % 2 === 0) D.hat(T, pos % 4 ? .35 : .55); }
    if (S.drums === 'shuffle') { if (pos === 0 || pos === 8) D.kick(T, .55); if (pos === 4 || pos === 12) D.brush(T, 1.1); if (pos % 2 === 0) D.ride(T, pos % 4 ? .55 : .9); }
    if (S.drums === 'brush') { if (pos === 4 || pos === 12) D.brush(T, 1); if (pos % 2 === 0) D.ride(T, pos % 4 ? .6 : 1); }
    if (S.drums === 'lofi') { if (pos === 0 || pos === 7 || pos === 10) D.kick(T, .8); if (pos === 4 || pos === 12) D.snare(T, .8); if (pos % 2 === 0) D.hat(T, pos % 4 ? .5 : .9); }
    const lead = I[S.lead], dens = { vib: .45, bell: .3, rhodes: .28 }[S.lead], grid = S.lead === 'bell' ? 4 : 2;
    if (pos % grid === 0) {
      const Rm = rng(J.seed * 31 + (bar % 4) * 7 + pos + (bar >= 4 && Rn() < .25 ? loop * 5 : 0));
      if (Rm() < dens || pos === 0) {
        J.deg = J.deg == null ? 2 : Math.max(-2, Math.min(9, J.deg + Math.round((Rm() - .5) * 4)));
        if (pos % 4 === 0) J.deg = near(S, J.deg, cn);
        lead(T, sn(S, J.deg), six * grid * (1 + Math.floor(Rm() * 2)), .8 + Rm() * .3);
      }
    }
    if (Math.random() < .05) hit(T, 'highpass', 2500 + Math.random() * 3000, .006, .02 + Math.random() * .03);   // vinyl crackle
    J.step++;
  }
  function tick() {
    if (!J.on || !AC) return;
    if (performance.now() > J.ends) { stop(); MUSIC.playing = null; diag('The jazz record finished'); return; }
    const six = 60 / J.S.bpm / 4;
    if (J.t < AC.currentTime - .1) J.t = AC.currentTime + .05;
    while (J.t < AC.currentTime + .8) { step(J.t); J.t += six; }
  }
  function start(S) {
    if (!AC) return; bus(); stop(true);
    J.S = S; J.on = true; J.step = 0; J.deg = null; J.seed = (Math.random() * 1e6) | 0; J.t = AC.currentTime + .15; J.ends = performance.now() + S.minutes * 60e3;
    if (J.lp) J.lp.frequency.value = S.bright ? 9000 : 4200;
    J.out.gain.cancelScheduledValues(AC.currentTime); J.out.gain.setTargetAtTime(+store.get('volJ', .5) * (S.level || 1), AC.currentTime, .8);
    J.timer = setInterval(tick, 100);
  }
  function stop(quick) {
    J.on = false; clearInterval(J.timer); J.timer = null;
    if (J.out && AC) { J.out.gain.cancelScheduledValues(AC.currentTime); J.out.gain.setTargetAtTime(0, AC.currentTime, quick ? .05 : .3); }
  }
  function level(v) { if (J.out && AC && J.on) J.out.gain.setTargetAtTime(v, AC.currentTime, .3); }
  return { start, stop, level, get on() { return J.on; }, get piece() { return J.on ? J.S : null; } };
})();
function playJazz(i) {
  stopMusic();
  const rec = typeof i === 'number' ? JAZZ_RECORDS[i % JAZZ_RECORDS.length] : (Math.random() < .7 ? JAZZ_RECORDS[0] : pickR(JAZZ_RECORDS));
  MUSIC.playing = { kind: 'jazz', piece: rec }; JAZZ.start(rec); return rec;
}
// ---- the recap song's backing: a soft, simple ukulele-style strum and bass (generated, original) ----
const SONGBAND = { on: false, timer: null };
// the spoken-word version's backing: finger snaps on two and four and a slow walking bass, like a coffee-house poetry night
function beatnikBacking(on) {
  clearTimeout(SONGBAND.btimer); SONGBAND.bon = on; if (!on || !AC) return;
  const walk = [43, 47, 50, 52, 45, 48, 52, 50, 41, 45, 48, 50, 43, 47, 50, 49], beat = 60 / 84; let n = 0;
  const step = () => { if (!SONGBAND.bon) return;
    tone(MIDI(walk[n % walk.length]), beat * .9, 'sine', .11, 0, musicGain); tone(MIDI(walk[n % walk.length] + 12), beat * .5, 'triangle', .012, 0, musicGain);
    if (n % 2 === 1) { noise(.035, .16, 0, 2600, 'bandpass', musicGain); noise(.02, .08, .012, 5200, 'highpass', musicGain); }
    n++; SONGBAND.btimer = setTimeout(step, beat * 1000); };
  step();
}
function songBacking(on) {
  clearTimeout(SONGBAND.timer); SONGBAND.on = on; if (!on || !AC) return;
  SONGBAND.t0 = performance.now() + 30; SONGBAND.bar = 4 * 60 / 96;        // (so sung lines can start on a bar line)
  const prog = [[60, 64, 67], [55, 59, 62, 67], [57, 60, 64], [53, 57, 60, 65]], bpm = 96, beat = 60 / bpm; let n = 0;
  const step = () => {
    if (!SONGBAND.on) return;
    const ch = prog[Math.floor(n / 4) % 4], b = n % 4;
    if (b === 0 || b === 2) ch.forEach((m, i) => tone(MIDI(m + 12), beat * 1.6, 'triangle', .035, i * .018, musicGain));
    else ch.forEach((m, i) => tone(MIDI(m + 12), beat * .5, 'triangle', .02, i * .012, musicGain));
    if (b === 0) tone(MIDI(ch[0] - 12), beat * 1.8, 'sine', .09, 0, musicGain);
    if (b === 2) tone(MIDI(ch[0] - 5), beat * 1.4, 'sine', .07, 0, musicGain);
    n++; SONGBAND.timer = setTimeout(step, beat * 1000);
  };
  step();
}
// ---- ukuleles: real plucked strings (Karplus-Strong), tuned G C E A ----
const UKE = {
  OPEN: [67, 60, 64, 69], cache: {},
  CHORDS: { C: [0, 0, 0, 3], Am: [2, 0, 0, 0], F: [2, 0, 1, 0], G7: [0, 2, 1, 2], G: [0, 2, 3, 2], Dm: [2, 2, 1, 0], Em: [0, 4, 3, 2], Gm: [0, 2, 3, 1], C7: [0, 0, 0, 1], Bb: [3, 2, 1, 1] },
  tune: { uke_w: [0, 0, 0, 0], uke_g: [0, 0, 0, 0] },        // cents off, per string
  buf(midi) {
    if (this.cache[midi]) return this.cache[midi];
    const sr = AC.sampleRate, f = 440 * Math.pow(2, (midi - 69) / 12), N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * 1.8), b = AC.createBuffer(1, len, sr), d = b.getChannelData(0);
    const ring = new Float32Array(N); for (let i = 0; i < N; i++) ring[i] = (Math.random() * 2 - 1) * .8;
    let idx = 0; const damp = .996 - (midi - 60) * .0004;
    for (let i = 0; i < len; i++) { const nx = (idx + 1) % N, v = (ring[idx] + ring[nx]) * .5 * damp; d[i] = ring[idx]; ring[idx] = v; idx = nx; }
    for (let i = 0; i < 64; i++) d[i] *= i / 64;
    return (this.cache[midi] = b);
  },
  // pluck one note; cents lets an out-of-tune string sound sour
  pluck(midi, when = 0, vol = .35, cents = 0, mute = false) {
    if (!AC) return; const t = AC.currentTime + when, src = AC.createBufferSource(), g = AC.createGain(), lp = AC.createBiquadFilter();
    src.buffer = this.buf(midi); src.playbackRate.value = Math.pow(2, cents / 1200);
    lp.type = 'lowpass'; lp.frequency.value = mute ? 900 : 4200;
    g.gain.setValueAtTime(vol, t); g.gain.setTargetAtTime(0, t + (mute ? .05 : 1.1), mute ? .04 : .35);
    src.connect(lp); lp.connect(g); g.connect(sfxGain); src.start(t); src.stop(t + 2);
  },
  // a strum across all four strings (down = G to A, up = A to G); 'buzz' is a fumbled chord
  strum(uke, chord, down = true, vol = .3, buzz = false) {
    const frets = this.CHORDS[chord] || [0, 0, 0, 0], order = down ? [0, 1, 2, 3] : [3, 2, 1, 0], tn = this.tune[uke] || [0, 0, 0, 0];
    for (const p of [WEN, GUS]) if (p.ukePlay === uke && !(p.fretShape && p.fretShape.buzz && p.fretShape.chord === chord)) p.fretShape = chord;
    order.forEach((s, k) => this.pluck(this.OPEN[s] + frets[s], k * (down ? .018 : .014), vol * (down ? 1 : .75), tn[s], buzz && (s === 1 || s === 2)));
  },
  // the melody: play a note on whichever string reaches it with the smallest fret
  note(uke, midi, vol = .4) { let best = null; this.OPEN.forEach((o, s) => { const fr = midi - o; if (fr >= 0 && fr <= 12 && (!best || fr < best.fr)) best = { s, fr }; }); if (best) { this.pluck(midi, 0, vol, (this.tune[uke] || [])[best.s] || 0); this.show(uke, best); } },
  // show it on the player's fretting hand
  show(uke, shape) { for (const p of [WEN, GUS]) if (p.ukePlay === uke) p.fretShape = shape; }
};
// ---- voices ----
let VOICES = [];
function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  VOICES = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
  for (const [id, who] of [['#vW', 'Wendell'], ['#vG', 'Gus']]) {
    const sel = $(id), saved = store.get('voice_' + who, '');
    sel.innerHTML = '<option value="">Automatic</option>' + VOICES.map(v => `<option value="${v.name.replace(/"/g, '&quot;')}">${v.name} (${v.lang})</option>`).join('');
    sel.value = saved;
  }
}
function voiceFor(who) {
  const saved = store.get('voice_' + who, ''); if (saved) { const v = VOICES.find(x => x.name === saved); if (v) return v; }
  if (!VOICES.length) return null;
  const en = VOICES.filter(v => /en[-_](GB|CA|US|AU)/i.test(v.lang)), list = en.length ? en : VOICES;
  if (who === 'Wendell') return list.find(v => /male|daniel|george|arthur|david|uk/i.test(v.name)) || list[0];
  if (who === 'Gus') return list.find(v => /fred|alex|guy|us/i.test(v.name) && v !== voiceFor('Wendell')) || list[Math.min(1, list.length - 1)];
  return list[Math.min(2, list.length - 1)];
}
const syllables = w => Math.max(1, (w.toLowerCase().replace(/[^a-z]/g, '').replace(/e$/, '').match(/[aeiouy]+/g) || []).length);
// speak a line; drives the speaking puppet's jaw syllable by syllable
// the speech engine can break on phones (after switching apps, or when Chrome blocks speech that
// wasn't started by a tap). If it fails, keep the natural pace silently and ask for one tap to fix it.
const SPEECH = { fails: 0, warned: false };
// called straight from a tap: a real, audible word with the phone's default voice, and a report of what happened
function primeSpeech(report) {
  if (!('speechSynthesis' in window)) { if (report) toast('This browser has no speech voices.'); return; }
  try {
    if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
    speechSynthesis.resume();
    const u = new SpeechSynthesisUtterance(report ? 'Hello! Voices are on.' : '.');      // a silent wake-up for the speech engine
    u.volume = report ? 1 : 0; u.rate = 1.05;
    u.onstart = () => { SPEECH.fails = 0; SPEECH.warned = false; if (report) toast('🔊 Voices are working'); };
    u.onerror = e => { const err = (e && e.error) || 'unknown'; diag('Voice test error: ' + err); if (report || SPEECH.warned) toast('Voice error: ' + err + '. Check the phone volume, and Settings › Text-to-speech.', 9000); };
    speechSynthesis.speak(u);
  } catch (e) { toast('Voice error: ' + e.message); }
  SPEECH.fails = 0; SPEECH.warned = false; const b = document.getElementById('voiceFix'); if (b) b.classList.add('hidden');
}
function speechTrouble(why) {
  SPEECH.fails++;
  if (SPEECH.fails >= 2 && !SPEECH.warned) {
    SPEECH.warned = true; diag('Voices stopped (' + why + '). Waiting for a tap to turn them back on.');
    const b = document.getElementById('voiceFix'); if (b) b.classList.remove('hidden');
  }
}
// music dips under the voices with a smooth glide (a sudden jump in volume is heard as a click)
function duckMusic(k) { if (!musicGain || !AC) return; const g = musicGain.gain, t = AC.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.setTargetAtTime(store.get('volM', .35) * k, t, .08); }
// ---- what the voices actually say (the captions keep the written form) ----
// Titles like "Mr." are not the end of a sentence, a dash between years means "to", and years are said the way people
// say them ("eighteen eighty-seven", not "one thousand eight hundred eighty-seven").
const NUM_ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const NUM_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function twoDigits(n) { return n < 20 ? NUM_ONES[n] : NUM_TENS[Math.floor(n / 10)] + (n % 10 ? '-' + NUM_ONES[n % 10] : ''); }
// the time right now in Ottawa, the way a clock shows it (4:07)
function clockNow() { const o = ottawaNow(); return `${(Math.floor(o.hf) + 11) % 12 + 1}:${String(Math.floor((o.hf % 1) * 60 + 1e-6)).padStart(2, '0')}`; }
function yearWords(y) {
  if (y >= 2000 && y < 2010) return 'two thousand' + (y % 10 ? ' and ' + NUM_ONES[y % 10] : '');
  const hi = Math.floor(y / 100), lo = y % 100;
  return twoDigits(hi) + ' ' + (lo === 0 ? 'hundred' : lo < 10 ? 'oh ' + NUM_ONES[lo] : twoDigits(lo));
}
function decadeWords(y) {   // 1880s -> eighteen eighties
  const w = yearWords(y); return w.replace(/(\w+)$/, m => m === 'hundred' ? 'hundreds' : m.replace(/y$/, 'ie') + 's').replace(/oh tens$/, 'tens');
}
const isYear = n => n >= 1100 && n <= 2099;
// lines as said and shown: no "hmm"/"mmm"/"hmph" (the voices stumble on them), and "puttering", never "pottering"
const HUM_RE = /(^|[\s(\-–—"'])(?:hu?m+p+h+|h+m+|m{2,}|mm-?h+m+|uh-?h+u+h|hm+-?hm+)(?:\s+(?:h+m+|m{2,}))*\b[.!?,…:;]*/gi;
function tidySay(text) {
  let t = String(text || '');
  t = t.replace(/\bpotter(ing|ed|s)\b/gi, (m, e) => (m[0] === 'P' ? 'Putter' : 'putter') + e.toLowerCase());
  // Gus's hat is a toque, the Canadian word, never a beanie (said "took" with a long oo, rhyming with Luke)
  t = t.replace(/\b([Bb])eanie(s?)\b/g, (m, b, s) => (b === 'B' ? 'Toque' : 'toque') + s);
  t = t.replace(HUM_RE, '$1\u0001').replace(/([.!?…]\s*)\u0001\s*([a-z])/g, (m, a, c) => a + c.toUpperCase()).replace(/[,;:]?\s*\u0001\s*$/, '.').replace(/\u0001/g, '').replace(/\s{2,}/g, ' ').replace(/^[\s,.…!?:;\-–—]+/, '').replace(/\s+([,.!?…])/g, '$1').trim();
  if (t && !/[a-z0-9]/i.test(t)) t = '';
  return t ? t.replace(/^(["'(]?)([a-z])/, (m, q, c) => q + c.toUpperCase()) : '';
}

// ---- Gus's real hums and whistles (CC0 recordings from Freesound), because the voices can't hum or whistle ----
// a line of Gus's is split into pieces; a piece made only of hum sounds ("Doo doo dee dum", "Hmm hmm hmmm") or whistle
// sounds ("Fweet, fweet", "Fwee...") is played from a recording, and the words around it are spoken as usual
const NOISE = { bufs: {} };
const NOISE_CLIPS = { hm: ['gus-hm'], hum: ['gus-hum-1', 'gus-hum-2'], fail: ['gus-whistle-fail'], whistle: ['gus-whistle-short'], tune: ['gus-whistle-tune'] };
async function noiseBuf(name) {
  if (!NOISE.bufs[name]) NOISE.bufs[name] = fetch(`sounds/${name}.m4a`).then(r => r.arrayBuffer()).then(a => AC.decodeAudioData(a)).catch(() => null);
  return NOISE.bufs[name];
}
const HUM_W = /^(?:h?m+|hm+|hmm+|mm+|doo+|dum+|dee+|di+|bum+|hmhm+|mhm)$/i, WHISTLE_W = /^(?:fwee+t*|fweet+|tweet+|wheet+|phwee+t*|fwoo+t*)$/i;
function noiseKind(chunk, line) {
  const w = chunk.toLowerCase().replace(/[^a-z\s-]/g, ' ').split(/[\s-]+/).filter(Boolean);
  if (!w.length) return null;
  if (w.every(x => WHISTLE_W.test(x))) {
    if (/squeak|whistle a whole|song/i.test(line) && !w.some(x => /t$/.test(x))) return 'fail';      // "Fwee... squeak!": it doesn't come out right
    if (w.every(x => !/t$/.test(x))) return 'fail';                                                         // no "t" on the end: not quite a whistle yet
    return w.length >= 3 ? 'tune' : 'whistle';
  }
  if (w.every(x => HUM_W.test(x))) return w.length <= 1 && /^h?m+$|^hm+$/i.test(w[0]) ? 'hm' : 'hum';
  return null;
}
// [{text, kind}] in order; kind null = spoken
function noiseSplit(text) {
  const parts = String(text).split(/(?<=[.!?,…;:])\s+|\s*\.{3}\s*/).filter(x => x.trim());
  const out = [];
  for (const p of parts) { const k = noiseKind(p, text); const last = out[out.length - 1];
    if (last && last.kind === k) last.text += ' ' + p; else out.push({ text: p, kind: k }); }
  return out;
}
function noiseLine(who, text) { return who === 'Gus' && AC && noiseSplit(text).some(x => x.kind); }
async function playNoise(kind, p) {
  const list = NOISE_CLIPS[kind] || NOISE_CLIPS.hum, buf = await noiseBuf(list[Math.floor(Math.random() * list.length)]);
  if (!buf) return false;
  const src = AC.createBufferSource(), g = AC.createGain(); src.buffer = buf; g.gain.value = 1; src.connect(g); g.connect(master);
  if (musicGain && MUSIC.playing) duckMusic(.45);
  const t0 = performance.now(), ms = buf.duration * 1000;
  // the mouth: a small round "o" for a whistle, nearly closed and humming for a hum
  p.speaking = true; const tick = setInterval(() => { const t = (performance.now() - t0) / 1000;
    p.jawOpen = kind === 'hum' || kind === 'hm' ? .05 + .04 * Math.abs(Math.sin(t * 7)) : .16 + .03 * Math.sin(t * 11); }, 30);
  src.start(); await sleep(ms + 60); clearInterval(tick); p.speaking = false; p.jawOpen = 0;
  if (musicGain && MUSIC.playing) duckMusic(1);
  return true;
}
// speak a line that has hums or whistles in it: words spoken, sounds played, in order
async function speakWithNoises(text, who, p, famIdx) {
  for (const seg of noiseSplit(text)) {
    if (seg.kind) { if (await playNoise(seg.kind, p)) { await sleep(120); continue; } }
    const t = seg.text.trim(); if (t && /[a-z]/i.test(t)) await speak(t, who, p, famIdx);
  }
}
// a recorded sound effect from sounds/, optionally only part of it (from a given or random spot), faded at the ends
const SND = {};
function sndBuf(name) { return (SND[name] = SND[name] || fetch(`sounds/${name}.m4a`).then(r => r.arrayBuffer()).then(a => AC.decodeAudioData(a)).catch(() => null)); }
async function sndClip(name, { vol = 1, dur = 0, off = null, rate = 1 } = {}) {
  if (!AC) return false; const b = await sndBuf(name); if (!b) return false;
  const s = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime; s.buffer = b; s.playbackRate.value = rate; s.connect(g); g.connect(sfxGain);
  const len = dur && dur < b.duration ? dur : b.duration, o = off != null ? off : (dur && dur < b.duration ? Math.random() * (b.duration - dur) : 0);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .08); g.gain.setValueAtTime(vol, t + Math.max(.1, len - .3)); g.gain.linearRampToValueAtTime(0, t + len);
  s.start(t, o, len); return true;
}
// ---- the taps: "Faucet high to low" by jdh2024 on Freesound (freesound.org/s/706384, CC0), cut in three in sounds/:
// faucet-on (the handle and the first gush), faucet-run (the running water, a seamless loop) and faucet-off (down to the last drips).
// Each tap ('kitchen', 'tub', 'sink') has its own. The kitchen and bath taps are heard whenever their water shows (REF.kTapOn,
// REF.tapOn), however they were turned on; the bathroom sink is turned on and off by faucetSet. If the sounds can't load: a splash.
const FAUCET = { taps: {}, vol: { kitchen: .75, tub: .8, sink: .7 } };
function faucetSet(key, on) {
  const T = FAUCET.taps[key] = FAUCET.taps[key] || { want: false, n: 0 };
  T.n = Math.max(0, T.n + (on ? 1 : -1)); const want = T.n > 0;      // (counted: two at the sink, the water runs till both are done)
  if (want !== T.want) { T.want = want; faucetGo(key); }
}
function faucetWatch(key, on) { const T = FAUCET.taps[key] = FAUCET.taps[key] || { want: false, n: 0 }; if (on !== T.want) { T.n = on ? 1 : 0; T.want = on; faucetGo(key); } }
async function faucetGo(key) {
  const T = FAUCET.taps[key]; if (!AC) return;
  const [bOn, bRun, bOff] = await Promise.all([sndBuf('faucet-on'), sndBuf('faucet-run'), sndBuf('faucet-off')]);
  if (!bOn || !bRun || !bOff) { if (T.want) SFX.splash && SFX.splash(); return; }
  const t = AC.currentTime, X = .4, join = bOn.duration - X;          // (faucet-on's last .4 s is the same water faucet-run starts with)
  if (T.want && !T.playing) {
    const g = AC.createGain(); g.gain.value = FAUCET.vol[key] || .7; g.connect(sfxGain);
    const a = AC.createBufferSource(), ag = AC.createGain(); a.buffer = bOn; a.connect(ag); ag.connect(g);
    ag.gain.setValueAtTime(1, t + join); ag.gain.linearRampToValueAtTime(0, t + bOn.duration); a.start(t);
    const r = AC.createBufferSource(), rg = AC.createGain(); r.buffer = bRun; r.loop = true; r.connect(rg); rg.connect(g);
    rg.gain.setValueAtTime(0, t); rg.gain.setValueAtTime(0, t + join); rg.gain.linearRampToValueAtTime(1, t + bOn.duration); r.start(t + join);
    T.playing = { g, a, r, rg, ag, t0: t };
  } else if (!T.want && T.playing) {
    const P = T.playing; T.playing = null; const F = .3;
    for (const n of [P.ag, P.rg]) { n.gain.cancelScheduledValues(t); n.gain.setValueAtTime(n.gain.value, t); n.gain.linearRampToValueAtTime(0, t + F); }
    try { P.a.stop(t + F + .05); } catch {} try { P.r.stop(t + F + .05); } catch {}
    const o = AC.createBufferSource(), og = AC.createGain(); o.buffer = bOff; o.connect(og); og.connect(P.g);
    og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(1, t + F); o.start(t);
    o.onended = () => { try { P.g.disconnect(); } catch {} };
  }
}
// the watering can pouring onto the flower box: "Watering Plants" by Ultra-Edward on Freesound (freesound.org/s/839096,
// CC0), sounds/watering (two pours joined into a seamless loop), heard for as long as the can is tipped (WATER.pour)
const WATERSND = { src: null, g: null };
function wateringWatch() {
  const on = typeof WATER !== 'undefined' && WATER.pour > 0;
  if (on && !WATERSND.src && !WATERSND.loading) { WATERSND.loading = true; sndBuf('watering').then(b => { WATERSND.loading = false; if (!b) return; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.loop = true; g.gain.setValueAtTime(0, AC.currentTime); g.gain.linearRampToValueAtTime(.9, AC.currentTime + .25); s.connect(g).connect(sfxGain); s.start(0, Math.random() * b.duration); WATERSND.src = s; WATERSND.g = g; }); }
  if (!on && WATERSND.src) { const { src, g } = WATERSND, t = AC.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .35); src.stop(t + .4); WATERSND.src = null; }
}
setInterval(() => { if (!AC) return; try { wateringWatch(); } catch {} }, 100);
setInterval(() => { if (!AC) return; faucetWatch('kitchen', (REF.kTapOn || 0) > 0); faucetWatch('tub', (REF.tapOn || 0) > 0); }, 100);
// names the voices get wrong, spelled the way they are said (every voice, every path: lines, songs, prefetching)
// Regina, Saskatchewan: rej-EYE-na (rhymes with vagina), never re-JEE-na
// toque (and tuque, touque): /tuːk/, rhyming with Luke, never "toke"
function sayNames(t) { return String(t).replace(/\bRegina\b/gi, 'Rej-eye-nuh').replace(/\bRideau\b/gi, 'Ree-doh').replace(/\blatkes\b/gi, 'lot-kuhz').replace(/\bcupboard(s?)\b/gi, (m, x) => 'cubberd' + x).replace(/\bplease\b/gi, 'pleeze').replace(/\bOntario\b/gi, 'On-terry-oh').replace(/\breason(s?)\b/gi, (m, x) => 'reezen' + x).replace(/\bneed(s|ed)?\b/gi, (m, x) => 'kneed' + (x || '')).replace(/\b(?:toque|tuque|touque)(s?)\b/gi, (m, s) => 'tuke' + s); }   // toque rhymes with kook: spelled like 'nuke' for the voices (Kokoro also gets the exact sounds, kokoro.js)
function speechText(text) {
  let t = tidySay(text);
  // "putter" is /ˈpʌt̬.ɚ/: Kokoro (in the browser, or the helper on the computer) gets the word's sounds set by hand;
  // the phone's own voices get it spelled the way it sounds
  if (!(typeof KOKO !== 'undefined' && KOKO.use())) t = t.replace(/\b([Pp])utter(ing|ed|s)?\b/g, (m, p, e) => p + 'udder' + (e || ''));
  // clock times: 4:07 -> four oh seven, 4:00 -> four o'clock, 4:15 -> four fifteen
  t = t.replace(/\b(1[0-2]|[1-9]):([0-5]\d)\b/g, (m, h, mm) => { const n = +mm; return NUM_ONES[+h] + (n === 0 ? " o'clock" : n < 10 ? ' oh ' + NUM_ONES[n] : ' ' + twoDigits(n)); });
  t = sayNames(t);
  // "wound" as in winding a clock (rhymes with round), not a wound that hurts (rhymes with moon): the voices pick the hurt one,
  // so it's sent as "wownd", and Kokoro gets its sounds set by hand (kokoro.js). Only "a/the/his... wound" (the hurt) is left alone.
  t = t.replace(/\b(a|an|the|his|her|my|your|our|their|its|this|that|no|old|deep|fresh|open|nasty|little|bad)\s+wound\b/gi, '$1 \u0001')
       .replace(/\b([Ww])ound\b/g, '$1ownd').replace(/\u0001/g, 'wound');
  t = t.replace(/pâté chinois/gi, 'pah-tay sheen-wah');
  t = t.replace(/\b([Bb])rr+\b/g, '$1urr');
  t = t.replace(/\bclock\.\.\. ?work\.\.\. ?dino-mo\?/gi, 'clock... work, dye-no-mo?');   // Gus's try at "clockwork dynamo": a plain pause after "work", so it isn't heard as "works"
  t = t.replace(/\b([Vv])egetable(s?)\b/g, '$1edgtable$2');
  t = t.replace(/\b([Hh])ooray\b/g, '$1oo-ray');
  t = t.replace(/\bPolyrythms\b/g, 'Polyrhythms').replace(/\bBe-bop\b/g, 'Bee-bop');   // the band's name, said right
  t = t.replace(/\bLOT\b/g, 'lot').replace(/\b([A-Z]{2,})\b/g, (m, w) => /^(TV|OK|CN|DJ|BBQ|USA|UK|ABC|UFO|DNA|VIP)$/.test(w) ? w : w.charAt(0) + w.slice(1).toLowerCase());   // shouted words in capitals ("a LOT") are read as words, not spelled out letter by letter
  // "lives" as in "he lives here" (rhymes with gives), not "nine lives" (rhymes with hives): the voices guess wrong after a noun
  t = t.replace(/\b([Ll])ives(?=\s+(?:in|on|at|here|there|with|inside|under|near|by|up|down|beside|behind|over|deep|far|happily|forever|alone|next|and|where)\b)/g, '$1ivs')
       .replace(/\b(it|he|she|who|that|which|one|music)\s+([Ll])ives\b/gi, (m, a, l) => a + ' ' + l + 'ivs');   // two clear parts: hoo-ray   // "vegetable" spelled so every voice says vej-tuh-bull (the voices read the real spelling as "vejirble")   // "Brrr" (cold!) is said "burr", as in burger
  t = t.replace(/\bMrs\./g, 'Missus').replace(/\bMr\./g, 'Mister').replace(/\bMs\./g, 'Miz').replace(/\bDr\./g, 'Doctor').replace(/\bSt\.(?=\s+[A-Z])/g, 'Saint')
       .replace(/\bJr\./g, 'Junior').replace(/\bSr\./g, 'Senior').replace(/\bProf\./g, 'Professor').replace(/\be\.g\./gi, 'for example').replace(/\bi\.e\./gi, 'that is')
       .replace(/\bvs\./gi, 'versus').replace(/\betc\./gi, 'et cetera');
  // "c. 1866" / "ca. 1866" / "circa 1866": around
  t = t.replace(/\b(?:c|ca)\.\s*(?=\d)/g, 'around ');
  // year ranges: 1887-1889, 1884–86, 1830/33, 1850s–60s  ->  "to"
  t = t.replace(/\b(\d{4})(s?)\s*[-–—\/]\s*(\d{2,4})(s?)\b/g, (m, a, as, b, bs) => {
    const A = +a; if (!isYear(A)) return m;
    let B = +b; if (b.length === 2) B = Math.floor(A / 100) * 100 + B; if (b.length === 4 && !isYear(B)) return m;
    return `${as ? decadeWords(A) : yearWords(A)} to ${b.length === 2 && !bs ? twoDigits(+b) : bs ? decadeWords(B) : yearWords(B)}`;
  });
  // other number ranges: 5-10 -> 5 to 10
  t = t.replace(/\b(\d+)\s*[–—]\s*(\d+)\b/g, '$1 to $2').replace(/\b(\d+)-(\d+)\b/g, '$1 to $2');
  // decades and single years
  t = t.replace(/\b(\d{4})s\b/g, (m, a) => isYear(+a) ? decadeWords(+a) : m);
  t = t.replace(/(^|[^\d.,:$])(\d{4})(?![\d,.:]\d)/g, (m, pre, a) => isYear(+a) ? pre + yearWords(+a) : m);
  return t;
}
function speak(text, who, puppet, famIdx, opts = {}) {
  return new Promise(resolve => {
    const words = text.split(/\s+/).filter(Boolean), syl = words.reduce((a, w) => a + syllables(w), 0);
    const fam = famIdx != null ? FAMILY[famIdx] : null;
    const pitch = (fam ? fam.pitch : SPEC[who] ? SPEC[who].voicePitch : 1) * (opts.pitchMul || 1), rate = (fam ? fam.rate : SPEC[who] ? SPEC[who].voiceRate : 1) * (opts.rateMul || 1);
    const estMs = Math.max(900, syl / (4.2 * rate) * 1000 + 250);
    let done = false, t0 = performance.now(), tries = 0;
    const finish = () => { if (done) return; done = true; if (puppet) { puppet.speaking = false; puppet.jawOpen = 0; } TALK.active = null; if (musicGain && MUSIC.playing) duckMusic(1); resolve(); };
    // never let a line rush by: if the engine ends far too soon, the puppet keeps "talking" for the natural length
    const settle = (why) => { const el = performance.now() - t0; if (el < estMs * .45) { if (why) speechTrouble(why); setTimeout(finish, estMs - el); } else { SPEECH.fails = 0; finish(); } };
    TALK.active = { puppet, fam, syl, rate, t0: performance.now(), est: estMs, emph: 0 };
    if (puppet) puppet.speaking = true;
    if (musicGain && MUSIC.playing && !opts.keepMusic) duckMusic(MUSIC.playing.kind === 'binder' ? .55 : .35);
    const say = (useVoice) => {
      const u = new SpeechSynthesisUtterance(speechText(text));
      const v = useVoice && !SPEECH.noVoice ? voiceFor(fam ? 'family' : who) : null; if (v) u.voice = v; else u.lang = 'en-US';
      u.pitch = clamp(pitch, 0, 2); u.rate = clamp(rate, .5, 2); u.volume = 1;
      u.onstart = () => { t0 = performance.now(); if (TALK.active) TALK.active.t0 = t0; };
      u.onboundary = e => { if (TALK.active && e.name === 'word') { const w = text.slice(e.charIndex).match(/^[\w']+[!?]?/); TALK.active.emph = w && (w[0].length >= 6 || /[!?]$/.test(w[0]) || /^[A-Z]{2,}/.test(w[0])) ? 1 : .5; } };
      u.onend = () => settle(performance.now() - t0 < 150 ? 'ended instantly' : '');
      u.onerror = e => {
        const err = (e && e.error) || 'error';
        if ((err === 'voice-unavailable' || err === 'synthesis-failed' || err === 'language-unavailable') && tries++ < 1) { SPEECH.noVoice = true; diag('Chosen voice failed (' + err + '); using the phone\'s default voice'); try { say(false); return; } catch {} }   // fall back to the default voice
        settle(err === 'interrupted' || err === 'canceled' ? '' : err);
      };
      if (speechSynthesis.paused) speechSynthesis.resume();
      speechSynthesis.speak(u);
    };
    // Kokoro voices (free, on this device) when chosen and ready; the phone's own voices otherwise, or if Kokoro stumbles
    if (typeof KOKO !== 'undefined' && (KOKO.use() || (opts.kSpec && KOKO.state === 'ready')) && !SHOW.muted) {
      const backup = setTimeout(finish, estMs * 3 + 30000);
      if (TALK.active) TALK.active.waiting = true;          // mouth stays shut until the voice actually starts
      KOKO.speakLine(text, fam ? 'family' : who, { spec: opts.kSpec, pitchMul: fam ? fam.pitch : 1, rateMul: opts.rateMul || 1, sing: opts.sing, singStretch: opts.singStretch, singDur: opts.singDur, sungBuffer: opts.sungBuffer,
        onStart: an => { t0 = performance.now(); if (TALK.active) { TALK.active.t0 = t0; TALK.active.an = an; TALK.active.waiting = false; } } })
        .then(() => { clearTimeout(backup); finish(); }, err => {
          clearTimeout(backup); diag('Kokoro: ' + err.message + ' (the phone voice says this line)'); if (TALK.active) TALK.active.waiting = false;
          if ('speechSynthesis' in window) { try { say(true); setTimeout(finish, estMs * 2.2 + 4000); return; } catch {} }
          setTimeout(finish, estMs);
        });
      return;
    }
    if ('speechSynthesis' in window && !SHOW.muted && !(SPEECH.warned && SPEECH.fails > 6)) {
      try { say(true); setTimeout(finish, estMs * 2.2 + 4000); }   // never hang on a silent engine
      catch { setTimeout(finish, estMs); }
    } else setTimeout(finish, estMs);
  });
}
const TALK = { active: null };
function updateTalk(dt) {
  const a = TALK.active; if (!a) return;
  if (a.waiting) { if (a.puppet) a.puppet.jawOpen = 0; return; }
  const t = (performance.now() - a.t0) / 1000, sylRate = 4.2 * a.rate;
  const ph = t * sylRate * Math.PI * 2;
  let open = Math.max(0, Math.sin(ph)) * (.55 + .45 * Math.abs(Math.sin(t * 1.7 + 1))) + a.emph * .25;
  if (a.an) { const lv = kokoroLevel(a.an); a.lv = (a.lv || 0) + (lv - (a.lv || 0)) * Math.min(1, dt * 18); open = a.lv > .04 ? Math.min(1.1, a.lv * 1.4) * (.75 + .25 * Math.max(0, Math.sin(ph))) : 0; }   // Kokoro: the mouth follows the real sound
  a.emph = Math.max(0, a.emph - dt * 4);
  if (a.puppet) { a.puppet.jawOpen = open; if (a.emph > .9) a.puppet.punch = Math.max(a.puppet.punch || 0, a.emph * (a.puppet.name === 'Gus' ? 1 : .7)); }
  if (a.fam) { const g = a.fam.g; g.position.z = a.fam.base.z + Math.max(0, Math.sin(ph)) * .01; g.rotation.y = Math.sin(t * 6) * .1; }
}

// ============================================================================
// TV — two rival shows, plus the weather, drawn live
// ============================================================================
const TVS = { show: 'off', t0: 0 };
function drawTV(t) {
  const { ctx: c, cv, tex } = REF.tv, w = cv.width, h = cv.height, s = TVS.show, k = t - TVS.t0;
  c.save();
  if (s === 'off') { c.fillStyle = '#1b2422'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.ellipse(w * .3, h * .3, 60, 30, -.4, 0, Math.PI * 2); c.fill(); }
  else if (s === 'plinth') {
    c.fillStyle = '#5a6670'; c.fillRect(0, 0, w, h); c.fillStyle = '#3d474f'; c.fillRect(0, h * .7, w, h * .3);
    c.fillStyle = '#7c6a58'; c.fillRect(w * .32, h * .55, w * .36, h * .2);
    c.translate(w / 2, h * .48); c.rotate(Math.sin(k * .2) * .15);
    c.fillStyle = '#8b8a84'; c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = 32 + 8 * Math.sin(i * 2.3); c.lineTo(Math.cos(a) * r, Math.sin(a) * r * .75); } c.closePath(); c.fill();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#f4ecd8'; c.font = 'bold 15px Georgia'; c.textAlign = 'center'; c.fillText('THE QUIET HOUR', w / 2, 22); c.font = '11px Georgia'; c.fillText('with Professor Plinth', w / 2, 38);
  } else if (s === 'kaboom') {
    c.fillStyle = '#ff8a1e'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd23f'; for (let i = 0; i < 12; i++) { const a = k * 2 + i; c.fillRect((i * 37 + k * 60) % w, (i * 23) % h, 4, 4); }
    const rx = w / 2 + Math.sin(k * 3) * 70, ry = h * .55 - Math.abs(Math.sin(k * 2.4)) * 50;
    c.fillStyle = '#e9e9f0'; c.beginPath(); c.ellipse(rx, ry, 14, 30, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(rx - 14, ry - 10); c.lineTo(rx, ry - 42); c.lineTo(rx + 14, ry - 10); c.fill();
    c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(rx - 9, ry + 26); c.lineTo(rx, ry + 44 + Math.random() * 12); c.lineTo(rx + 9, ry + 26); c.fill();
    c.fillStyle = '#2b2118'; c.font = 'bold 14px Trebuchet MS'; c.textAlign = 'center'; c.fillText("CAPTAIN KABOOM'S", w / 2, 20); c.fillText('ROCKET GARAGE', w / 2, 36);
  } else if (s === 'news') {
    c.fillStyle = '#1f3a6b'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 16px Trebuchet MS'; c.textAlign = 'center';
    c.fillText('OTTAWA WEATHER', w / 2, 30); c.font = 'bold 40px Trebuchet MS'; c.fillText(WX.temp == null ? '--' : WX.temp + '°', w / 2, 96); c.font = '15px Trebuchet MS'; c.fillText(WX.words, w / 2, 130);
  }
  // scanlines
  c.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);
  c.restore(); tex.needsUpdate = true;
}
