// ============================================================================
// EPISODE TITLES — flat cut-out letters standing in the room, lined up with the opening couch shot so that,
// from the camera, they read like ordinary titles at the bottom of the screen. Every episode gets its own title.
// In "The Clockwork Dynamo", Gus notices them...
// ============================================================================
const TITLE = { on: false, letters: [], centre: null, shot: { P: [4.05, 2.0, 1.22], T: [1.75, 2.0, .8] }, reveal: { P: [3.92, 1.02, 1.38], T: [2.8, 2.5, .66] } };
const TITLE_PALETTES = [
  { fill: '#FFF1D2', line: '#5A2E14', shadow: '#E07A2E' },   // cream, brown, orange
  { fill: '#FFE07A', line: '#3D2A5C', shadow: '#D9485F' },   // sunshine, plum, raspberry
  { fill: '#E9F7F2', line: '#1F4F5A', shadow: '#3FA796' },   // mint, teal
  { fill: '#FFD9E2', line: '#5A1E3A', shadow: '#F08A4B' }    // rose, wine, tangerine
];
function titleShot() { SHOW.camLock = true; DIRECTOR.set(V(...TITLE.shot.P), V(...TITLE.shot.T), true); }
// one letter on its own little canvas (outline and a shadow baked in), on a flat cut-out card with see-through edges
function titleLetterTex(ch, pal, px) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), font = `900 ${px}px "Trebuchet MS","Avenir Next",system-ui,sans-serif`;
  x.font = font; const w = Math.ceil(x.measureText(ch).width) + px * .34, h = Math.ceil(px * 1.38);
  c.width = w; c.height = h; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  const cx = w / 2, cy = h / 2 + px * .04;
  x.fillStyle = pal.shadow; x.fillText(ch, cx + px * .06, cy + px * .07);
  x.lineWidth = px * .16; x.strokeStyle = pal.line; x.strokeText(ch, cx, cy);
  x.fillStyle = pal.fill; x.fillText(ch, cx, cy);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return { tex, aspect: w / h };
}
// lay the title out facing the camera, near the bottom of the frame, in front of the couch
function showTitle(text) {
  hideTitle(true);
  const pal = TITLE_PALETTES[[...text].reduce((a, ch) => a + ch.charCodeAt(0), 0) % TITLE_PALETTES.length];
  const P = V(...TITLE.shot.P), T = V(...TITLE.shot.T), fwd = T.clone().sub(P).normalize();
  const right = fwd.clone().cross(V(0, 0, 1)).normalize(), up = right.clone().cross(fwd).normalize();
  // the letters hang in the air just this side of the coffee table, low in the frame, in front of the couch
  const PLANE_X = 2.92, d = (P.x - PLANE_X) / Math.max(.2, -fwd.x);
  const tanV = Math.tan(camera.fov * DEG / 2), halfH = d * tanV, halfW = halfH * Math.max(.3, camera.aspect);
  // two lines when it would not fit across a narrow (phone) screen
  const words = text.split(' ');
  let lines = [text];
  const ratio = s => { let r = 0; for (const ch of s) r += ch === ' ' ? .34 : (ch.match(/[ilI.,'!]/) ? .42 : ch.match(/[mwMW]/) ? 1.02 : .74); return r; };
  let hLetter = Math.min(.1, halfW * 1.7 / ratio(text));
  if (hLetter < .085 && words.length > 1) {
    let best = null; for (let k = 1; k < words.length; k++) { const a = words.slice(0, k).join(' '), b = words.slice(k).join(' '), m = Math.max(ratio(a), ratio(b)); if (!best || m < best.m) best = { a, b, m }; }
    lines = [best.a, best.b]; hLetter = Math.min(.1, halfW * 1.7 / best.m);
  }
  const ndcY = lines.length > 1 ? -.52 : -.6, lineGap = hLetter * 1.2;
  const C = P.clone().addScaledVector(fwd, d).addScaledVector(up, ndcY * halfH);
  TITLE.centre = C.clone();
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, fwd.clone().negate()));
  TITLE.letters = [];
  lines.forEach((ln, li) => {
    const W = ratio(ln) * hLetter; let x = -W / 2;
    const off = (lines.length - 1) / 2 - li;
    for (const ch of ln) {
      const wch = (ch === ' ' ? .34 : (ch.match(/[ilI.,'!]/) ? .42 : ch.match(/[mwMW]/) ? 1.02 : .74)) * hLetter;
      if (ch !== ' ') {
        const { tex, aspect } = titleLetterTex(ch, pal, 140), hh = hLetter * 1.38, ww = hh * aspect;
        const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(ww, hh), m);
        mesh.position.copy(C).addScaledVector(right, x + wch / 2).addScaledVector(up, off * lineGap); mesh.quaternion.copy(q);
        mesh.renderOrder = 5; mesh.userData = { ch, home: { p: mesh.position.clone(), q: mesh.quaternion.clone() }, w: ww, h: hh };
        root.add(mesh); TITLE.letters.push(mesh);
      }
      x += wch;
    }
  });
  TITLE.on = true; titleFade(1, 1800);
  diag(`Title: "${text}" (${lines.length} line${lines.length > 1 ? 's' : ''})`);
}
function titleFade(to, ms) {
  const from = TITLE.letters.length ? TITLE.letters[0].material.opacity : 0, t0 = performance.now();
  return new Promise(res => { const step = () => { const k = Math.min(1, (performance.now() - t0) / ms), o = from + (to - from) * (k * k * (3 - 2 * k)); for (const L of TITLE.letters) L.material.opacity = o; if (k < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
}
async function hideTitle(now) {
  if (!TITLE.letters.length) return;
  if (!now) await titleFade(0, 1400);
  for (const L of TITLE.letters) { root.remove(L); L.geometry.dispose(); L.material.map.dispose(); L.material.dispose(); }
  TITLE.letters = []; TITLE.on = false;
}

// ---- the gag: Gus notices the title, climbs down and picks up a letter ----
async function titleGag() {
  const say = (who, s, g, e) => performLine({ who, say: s, g, e: e || 'happy', scripted: true });
  titleShot();
  await say('Wendell', 'What a peaceful start to the day.', 'nod', 'happy');
  await say('Gus', 'Wendell, guess what Sprocket did this morning? He went beep, and then...', 'point', 'excited');
  // he trails off. A long pause. His eyes drop to the letters, then his whole head follows.
  await sleep(1700);
  GUS.eyeRate = 18; GUS.eyeLook = TITLE.centre.clone(); await sleep(500);
  GUS.look = TITLE.centre.clone(); await sleep(1600);
  // back to Wendell, head turned three-quarters (halfway between Wendell and us)...
  const wh = WEN.headWorld ? WEN.headWorld() : V(1.62, 1.6, 1.0), cam = root.worldToLocal(camera.position.clone());
  GUS.eyeLook = null; GUS.look = wh.clone().lerp(cam, .45); await sleep(1100);
  // ...and, without moving his head, his eyes creep slowly round to the letters (with a creaky cello)...
  GUS.eyeRate = 2.2; GUS.eyeLook = TITLE.centre.clone(); SFX.celloSqueak(1.4); await sleep(1700);
  // ...and snap back to Wendell
  GUS.eyeRate = 40; GUS.eyeLook = WEN; await sleep(450);
  GUS.eyeLook = null; GUS.eyeRate = 0; GUS.look = WEN; await sleep(200);
  await say('Gus', 'What is that?', 'double_take', 'surprised');
  GUS.look = TITLE.centre.clone();
  await say('Gus', 'Do you see that, Wendell?', 'point', 'surprised');
  WEN.look = TITLE.centre.clone(); await sleep(500);
  await say('Gus', 'Those letters appeared out of nowhere!', null, 'surprised');
  // down off the couch and round the end of the coffee table to the right-hand end of the title.
  // As he gets up we cut to a wider angle: from here the "titles" are plainly little cut-outs hanging in the room.
  const near = TITLE.letters.filter(L => L.userData.ch.match(/[A-Za-z]/)).sort((a, b) => b.position.y - a.position.y)[0];
  if (near) {
    GUS.stand(); await sleep(300);
    DIRECTOR.set(V(...TITLE.reveal.P), V(...TITLE.reveal.T), true);
    const spot = [near.position.x + .07, near.position.y + .5];          // far enough back that his head never overlaps the letters
    await GUS.walkPath([[2.05, 2.8], [2.95, 2.98], spot]); GUS.faceToward(spot[0], spot[1] - 1); await sleep(350);
    GUS.look = near.position.clone(); await sleep(500);
    // pinch the near edge of the letter with the hand on the couch side
    const hw = near.userData.w / 2 - .01;
    holdOn(GUS, -1, near, [hw, 0, 0], { grip: .85 }); await handsReady(near);
    // lift it up close and turn it this way and that: it really is flat
    const H = near.userData.home, gp = GUS.root.position, lift = V(gp.x - .4, gp.y - .32, H.p.z + .1);      // held out beside his face (screen left), never in front of it
    const turn = (deg, axis, base) => (base || H.q).clone().multiply(new THREE.Quaternion().setFromAxisAngle(axis, deg * DEG));
    const toCam = turn(-55, V(0, 1, 0));            // swung round so we see its face from the wide angle
    await tweenTo(near, { p: lift, q: H.q.clone() }, 900);
    GUS.look = lift.clone();
    await tweenTo(near, { p: lift, q: turn(80, V(0, 1, 0)) }, 1100); await sleep(450);     // edge on: it's paper thin!
    await tweenTo(near, { p: lift, q: toCam }, 1200); await sleep(300);
    await tweenTo(near, { p: lift, q: turn(40, V(1, 0, 0), toCam) }, 900);
    await say('Gus', 'Huh!', 'thinking', 'surprised');
    await tweenTo(near, { p: lift, q: toCam }, 700);
    await say('Gus', 'What do you make of that, Wendell?', null, 'curious');
    // put it back exactly where it was
    await tweenTo(near, { p: lift, q: H.q.clone() }, 800); await tweenTo(near, { p: H.p.clone(), q: H.q.clone() }, 900, null, true);
    letGoAll(GUS); await sleep(350);
  }
  // the words fade. He stares blankly into space... then right at us... blink, blink.
  GUS.look = TITLE.centre.clone().add(V(.4, 0, .15)); await hideTitle(); await sleep(1300);
  GUS.look = root.worldToLocal(camera.position.clone()); GUS.blinkT = 99; await sleep(1800);
  GUS.blink = .16; SFX.blink(); await sleep(420); GUS.blink = .16; SFX.blink(); await sleep(1100);
  titleShot(); WEN.look = GUS; await sleep(250);
  await say('Wendell', "Now... that's something!", 'adjust_glasses', 'surprised');
  GUS.blinkT = 3;
  await sleep(600);
  await GUS.walkPath([[2.95, 2.98], [2.05, 2.8], [2.05, 2.4]]); GUS.faceToward(3, 2.4); await sleep(300); GUS.sit(1.62, 2.4, Math.PI / 2, .55);
  GUS.look = WEN; WEN.look = GUS; SHOW.camLock = false;
}
