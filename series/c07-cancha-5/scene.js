// CANCHA 5 — cancha de fútbol 5 sintética de barrio, de noche. POV de Seba (arquero). P1/P2/P3 son funciones puras del tiempo.
import { THREE, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, caps, sph, glowSprite, grp, hemi, makeChar, pose, walk, talk, hideAll, rig, phone, phoneScr, LI, ARMP, arms, path, evalPath, setCam, bg, init, overlay, run } from './core.js';
init({ tag: 'CANCHA 5', title: 'CANCHA 5', titleSize: 175, sleeve: 0xd89a1a, skin: 0x2f9a48,
  spk: { yo: ['#ffe14d', 'YO', 0], in: ['#8fe3ff', '', 1], cosa: ['#ff5a4a', 'EL DEL BUZO', 1], rub: ['#ffb347', 'RUBÉN · ENCARGADO', 0] } });
// ------------------------------------------------------------------ textures
T.grass = tex(256, 256, (g, w, h) => { g.fillStyle = '#2f7d36'; g.fillRect(0, 0, w, h); g.fillStyle = '#286c2e'; g.fillRect(0, 0, w, h / 2); speck(g, w, h, 5000, .18, '10,40,10'); speck(g, w, h, 1500, .12, '120,200,120'); blot(g, w, h, 8, .1, '20,30,10', 70) }, 1, 6);
T.conc = tex(256, 256, (g, w, h) => { g.fillStyle = '#3a3c40'; g.fillRect(0, 0, w, h); speck(g, w, h, 4000, .25); blot(g, w, h, 14, .2, '20,20,20', 60) }, 20, 20);
const fenceT = (rx, ry) => tex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(215,220,225,1)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.moveTo(w, 0); g.lineTo(0, h); g.stroke() }, rx, ry);
const netT = (rx, ry) => tex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(240,240,240,1)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h) }, rx, ry);
T.ball = tex(256, 128, (g, w, h) => { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#16161a'; for (let i = 0; i < 12; i++) { const x = (i % 6) * 43 + (i < 6 ? 0 : 21), y = i < 6 ? 36 : 92; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 2 * PI / 5 - PI / 2; g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14) } g.fill() } });
T.house = tex(256, 256, (g, w, h) => { g.fillStyle = '#1c1e24'; g.fillRect(0, 0, w, h); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { g.fillStyle = '#0c0d10'; g.fillRect(24 + x * 80, 30 + y * 80, 40, 46) } blot(g, w, h, 8, .2, '0,0,0', 60) });
T.hut = tex(256, 256, (g, w, h) => { g.fillStyle = '#b8b0a0'; g.fillRect(0, 0, w, h); blot(g, w, h, 18, .2, '70,60,50', 70); speck(g, w, h, 1500, .15) });
const boardT = rev => tex(512, 340, (g, w, h) => { g.fillStyle = '#1e2a24'; g.fillRect(0, 0, w, h); blot(g, w, h, 20, .18, '200,210,200', 80);
  g.fillStyle = 'rgba(240,240,232,.92)'; g.font = 'italic 700 40px Inter'; g.textAlign = 'center'; g.fillText('RESERVAS · CANCHA 5', w / 2, 52); g.fillRect(60, 64, w - 120, 3);
  g.textAlign = 'left'; g.font = 'italic 600 32px Inter'; g.fillText('MARTES  23:00   SEBA Y CÍA.', 30, 120); g.fillText('MIÉRC.   20:00   LOS DE SIEMPRE', 30, 170);
  if (rev) { g.fillStyle = 'rgba(255,120,110,.95)'; g.font = 'italic 800 38px Inter'; g.fillText('JUEVES  23:00   SEBA vs. ?', 26, 232); g.font = 'italic 900 50px Inter'; g.textAlign = 'center'; g.fillText('REVANCHA', w / 2, 300); g.fillRect(140, 310, w - 280, 4) }
  else { g.fillText('JUEVES  21:00   ——', 30, 220) } });
T.b0 = boardT(0); T.b1 = boardT(1);
T.chat = tex(140, 300, (g, w, h) => { g.fillStyle = '#0d1a16'; g.fillRect(0, 0, w, h); g.fillStyle = '#1e5a44'; g.fillRect(0, 0, w, 40); g.fillStyle = '#fff'; g.font = '800 13px Inter'; g.fillText('FÚTBOL MARTES', 10, 25);
  const bub = (y, txt, me) => { g.fillStyle = me ? '#2a7a5a' : '#2a3434'; g.fillRect(me ? 40 : 8, y, 92, 14 + txt.length * 12); g.fillStyle = '#fff'; g.font = '600 10px Inter'; txt.forEach((l, i) => g.fillText(l, (me ? 46 : 14), y + 14 + i * 12)) };
  bub(56, ['¿Vamos a las 23?', 'llevo pelota'], 0); bub(100, ['Ya estoy acá'], 1); bub(150, ['SUSPENDIDO', 'no hay luz en', 'todo el barrio'], 0); g.fillStyle = '#c8141f'; g.beginPath(); g.arc(120, 152, 6, 0, 7); g.fill() });
// ------------------------------------------------------------------ world: field x -9..9, z -15..15 ; my goal at z=-15
const W = grp(scene), FX = 9.6, FZ = 15.8, DZ0 = -10.4, DZ1 = -9.2;
{ const f = add(W, new THREE.PlaneGeometry(19.2, 31.6), new THREE.MeshLambertMaterial({ map: T.grass }), 0, .005, 0, 2); f.rotation.x = -PI / 2;
  const o = add(W, new THREE.PlaneGeometry(140, 140), new THREE.MeshLambertMaterial({ map: T.conc }), 0, -.01, 0, 2); o.rotation.x = -PI / 2 }
const lineM = new THREE.MeshLambertMaterial({ color: 0xf0f0ea, side: THREE.DoubleSide });
const ln = (x, z, w, d) => { const m = add(W, new THREE.PlaneGeometry(w, d), lineM, x, .012, z, 2); m.rotation.x = -PI / 2; return m };
ln(-8.9, 0, .1, 29.9); ln(8.9, 0, .1, 29.9); ln(0, -14.95, 17.9, .1); ln(0, 14.95, 17.9, .1); ln(0, 0, 17.9, .1);
{ const r = add(W, new THREE.RingGeometry(2.9, 3.0, 48), lineM, 0, .013, 0, 2); r.rotation.x = -PI / 2; for (const s of [-1, 1]) { const a = add(W, new THREE.RingGeometry(5.9, 6.0, 40, 1, 0, PI), lineM, 0, .013, s * 14.95, 2); a.rotation.x = s < 0 ? PI / 2 : -PI / 2; const p = add(W, new THREE.CircleGeometry(.11, 12), lineM, 0, .014, s * 7.9, 2); p.rotation.x = -PI / 2 } }
const postM = new THREE.MeshLambertMaterial({ color: 0xf4f4f4, emissive: 0x222222 });
for (const s of [-1, 1]) { const g = grp(W); g.position.z = s * 15; for (const x of [-1.6, 1.6]) { const p = add(g, G.cyl, postM, x, 1.05, 0, 1); p.scale.set(.055, 2.1, .055) } const cb = add(g, G.cyl, postM, 0, 2.1, 0, 1); cb.scale.set(.055, 3.25, .055); cb.rotation.z = PI / 2;
  const nm = (rx, ry) => new THREE.MeshLambertMaterial({ map: netT(rx, ry), transparent: true, alphaTest: .3, side: THREE.DoubleSide, color: 0xdddddd });
  add(g, new THREE.PlaneGeometry(3.2, 2.1), nm(16, 10), 0, 1.05, s * 1.0, 0); const tp = add(g, new THREE.PlaneGeometry(3.2, 1.0), nm(16, 5), 0, 2.1, s * .5, 0); tp.rotation.x = PI / 2;
  for (const x of [-1.6, 1.6]) { const sd = add(g, new THREE.PlaneGeometry(1.0, 2.1), nm(5, 10), x, 1.05, s * .5, 0); sd.rotation.y = PI / 2 } }
// fence
const fM = (len, h) => new THREE.MeshLambertMaterial({ map: fenceT(len / .45, h / .45), transparent: true, alphaTest: .3, side: THREE.DoubleSide, color: 0x9aa0a6 });
const FH = 5;
const fen = (x, z, len, ry) => { const m = add(W, new THREE.PlaneGeometry(len, FH), fM(len, FH), x, FH / 2, z, 0); m.rotation.y = ry; return m };
fen(-FX, 0, 2 * FZ, PI / 2); fen(0, FZ, 2 * FX, 0); fen(0, -FZ, 2 * FX, 0);
fen(FX, (-FZ + DZ0) / 2, DZ0 + FZ, PI / 2); fen(FX, (DZ1 + FZ) / 2, FZ - DZ1, PI / 2);
const pM = mat(0x3a3e44);
for (let z = -FZ; z <= FZ + .01; z += 3.95) for (const x of [-FX, FX]) { const p = add(W, G.cyl, pM, x, FH / 2, z, 0); p.scale.set(.05, FH, .05) }
for (let x = -FX; x <= FX + .01; x += 4.8) for (const z of [-FZ, FZ]) { const p = add(W, G.cyl, pM, x, FH / 2, z, 0); p.scale.set(.05, FH, .05) }
for (const x of [-FX, FX]) { const r = add(W, G.cyl, pM, x, FH, 0, 0); r.scale.set(.04, 2 * FZ, .04); r.rotation.x = PI / 2 }
for (const z of [-FZ, FZ]) { const r = add(W, G.cyl, pM, 0, FH, z, 0); r.scale.set(.04, 2 * FX, .04); r.rotation.z = PI / 2 }
const DOOR = grp(W); DOOR.position.set(FX, 0, DZ0); { const d = add(DOOR, new THREE.PlaneGeometry(1.2, 2.2), fM(1.2, 2.2), 0, 1.1, .6, 0); d.rotation.y = PI / 2; for (const y of [2.2, .05]) { const b = add(DOOR, G.cyl, pM, 0, y, .6, 0); b.scale.set(.035, 1.2, .035); b.rotation.x = PI / 2 } for (const z of [0, 1.2]) { const b = add(DOOR, G.cyl, pM, 0, 1.1, z, 0); b.scale.set(.035, 2.2, .035) } }
{ const b = add(W, G.cyl, pM, FX, 2.2, (DZ0 + DZ1) / 2, 0); b.scale.set(.04, 1.2, .04); b.rotation.x = PI / 2; const f2 = add(W, new THREE.PlaneGeometry(1.2, 2.8), fM(1.2, 2.8), FX, 3.6, (DZ0 + DZ1) / 2, 0); f2.rotation.y = PI / 2 }
const LOCK = grp(W); LOCK.position.set(FX + .07, 1.1, DZ1 - .03); { const ch = mat(0x9a9a9e); for (let i = 0; i < 5; i++) { const r = add(LOCK, new THREE.TorusGeometry(.03, .009, 6, 12), ch, 0, .05 - i * .03, (i % 2) * .01, 0); r.rotation.y = i % 2 ? PI / 2 : 0 } box(LOCK, .04, .09, .07, mat(0xb08a2a), .02, -.12, 0, 0); const sh = add(LOCK, new THREE.TorusGeometry(.025, .008, 6, 12, PI), ch, .02, -.07, 0, 0); sh.rotation.y = PI / 2 }
// towers 0:(+x,+z) 1:(-x,+z) 2:(-x,-z) 3:(+x,-z)
const TW = [[10.8, 12], [-10.8, 12], [-10.8, -12], [10.8, -12]].map(([x, z], i) => {
  const g = grp(W); g.position.set(x, 0, z); const p = add(g, G.cyl, mat(0x4a4e54), 0, 4.6, 0, 0); p.scale.set(.13, 9.2, .13);
  const tg = V(-Math.sign(x) * 1.5, 0, Math.sign(z) * 2.5);
  const hd = grp(g); hd.position.y = 9.2; hd.lookAt(new THREE.Vector3(tg.x, 2, tg.z)); box(hd, 1.9, 1.0, .3, mat(0x2a2c30), 0, 0, 0, 0);
  const lens = []; for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) lens.push(add(hd, new THREE.PlaneGeometry(.5, .38), basic(0xffffff), -.6 + b * .6, -.22 + a * .44, .16, 0));
  const gl = glowSprite(W, 0xfff0d0, 7, x, 9.2, z); gl.material.opacity = 0;
  const L = new THREE.SpotLight(0xfff2de, 0, 70, .62, .55, 1); L.position.set(x * .97, 9.2, z); L.target.position.copy(tg); W.add(L); W.add(L.target);
  L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -.0006; L.shadow.camera.near = 2; L.shadow.camera.far = 50;
  return { g, lens, gl, L } });
const moon = new THREE.DirectionalLight(0x7088c0, .25); moon.position.set(-20, 30, 40); scene.add(moon);
glowSprite(scene, 0xaabbee, 10, -40, 35, 70); sph(scene, 1.6, basic(0xdde4f0, { fog: false }), -40, 35, 70, 0);
// neighbourhood (dark: no power)
for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI, r = 34 + hash(i) * 8, w = 6 + hash(i + 3) * 6, h = 4 + hash(i + 7) * 7; const b = box(W, w, h, 6, new THREE.MeshLambertMaterial({ map: T.house }), Math.cos(a) * r, h / 2, Math.sin(a) * r * 1.2, 0); b.rotation.y = -a + PI / 2 }
// hut with booking board (front face x=12.6, facing -x)
const HUT = grp(W); HUT.position.set(14.2, 0, -3.5); box(HUT, 3.2, 2.7, 3.6, new THREE.MeshLambertMaterial({ map: T.hut }), 0, 1.35, 0, 3); box(HUT, 3.6, .15, 4.0, mat(0x5a3a2a), 0, 2.78, 0, 1);
box(HUT, .06, 2.0, .9, mat(0x5a4030), -1.62, 1.0, 1.25, 0); box(HUT, .06, .8, .9, mat(0x101418), -1.62, 1.6, -1.25, 0);
box(HUT, .05, 1.32, 1.9, mat(0x6a4a2a), -1.63, 1.55, 0, 0);
const BOARD = add(HUT, new THREE.PlaneGeometry(1.75, 1.16), new THREE.MeshLambertMaterial({ map: T.b0 }), -1.67, 1.55, 0, 0); BOARD.rotation.y = -PI / 2;
const hutB = sph(HUT, .07, basic(0xffd890), -1.75, 2.45, 0, 0); const hutG = glowSprite(HUT, 0xffb060, 1.2, -1.8, 2.45, 0); const hutL = new THREE.PointLight(0xffc070, 0, 9, 1.2); hutL.position.set(-2.1, 2.3, 0); HUT.add(hutL);
// ball
const BALL = sph(W, .11, new THREE.MeshLambertMaterial({ map: T.ball }), 0, .11, 0, 1);
// characters
const buzo = makeChar({ skin: 0x060608, shirt: 0x2c2c34, pants: 0x26262e, hair: 0x26262e, style: 'long', noface: 1, h: 1.03, seed: 71 });
const ruben = makeChar({ skin: 0xc89a78, shirt: 0x8a3a2a, pants: 0x2a2a30, hair: 0x2a3a5a, style: 'cap', stache: 1, h: .97, seed: 72 });
{ const f = add(ruben.A[0], G.cyl, mat(0x222222), 0, -.62, .08, 0); f.scale.set(.03, .2, .03); f.rotation.x = PI / 2 }
const torch = new THREE.SpotLight(0xfff4e0, 0, 30, .3, .5, 1); scene.add(torch); scene.add(torch.target); const torchG = glowSprite(scene, 0xfff0d0, .8, 0, 0, 0);
const _p = V(0, 0, 0);
const SCL = new THREE.PointLight(0xc8d8ff, 0, 7, 1.4); SCL.position.set(0, .35, -.1); rig.add(SCL);
const scareL = (t, on) => LI(SCL, on ? (hash(Math.floor(t * 18)) < .3 ? 1.5 : 8.0) : 0);
function torchOn(k, tgt) { if (k < .01 || !ruben.g.visible) { LI(torch, 0); torchG.visible = false; return } ruben.g.updateMatrixWorld(true); ruben.A[0].localToWorld(_p.set(0, -.62, .2)); torch.position.copy(_p); torch.target.position.copy(tgt); LI(torch, 22 * k); torchG.visible = true; torchG.position.copy(_p); torchG.material.opacity = .9 * k }
// ------------------------------------------------------------------ environment
const cN = new THREE.Color(0x05070d);
function env(o) {
  const t = o.t, tw = o.tw || [1, 1, 1, 1]; bg.copy(cN); scene.fog.color.copy(bg); scene.fog.density = o.fogD ?? .018;
  TW.forEach((w, i) => { let v = tw[i]; if (o.flick && v > 0 && hash(Math.floor(t * 14) + i * 5) < .4) v *= .1; LI(w.L, v * (o.I ?? 34)); w.gl.material.opacity = v * .85; for (const l of w.lens) l.material.color.setScalar(.12 + .88 * v) });
  hemi.intensity = o.hemi ?? .2; hemi.color.setHex(0x9ab0d8); hemi.groundColor.setHex(0x1a2a1a); R.toneMappingExposure = o.exp ?? 1.1;
  const hb = o.hut ?? 1; LI(hutL, 5 * hb); hutG.material.opacity = .8 * hb; hutB.material.color.setScalar(.2 + .8 * hb);
  BOARD.material.map = o.rev ? T.b1 : T.b0; DOOR.rotation.y = -(o.door ?? 0) * 1.5; LOCK.visible = o.lock ?? true; LI(torch, 0); torchG.visible = false;
}
ARMP.keeper = t => [[.115, -.2 + Math.sin(t * 2.3) * .01, -.5, -1.2, 0, -.35], [-.115, -.2 + Math.sin(t * 2.3 + 1) * .01, -.5, -1.2, 0, .35]];
ARMP.shake = t => [[.15, -.15 + Math.sin(t * 34) * .025, -.55, -1.1, 0, -.2], [-.15, -.15 - Math.sin(t * 34) * .025, -.55, -1.1, 0, .2]];
ARMP.dive = t => [[.02, -.02, -.62, -1.3, 0, -.4], [-.24, .02, -.6, -1.3, 0, .4]];
ARMP.hold = t => [[.12, -.3, -.72, -.2, 0, -1.3], [-.12, -.3, -.72, -.2, 0, 1.3]];
const ENDQ = (ek, a, b, nxt) => ek > 0 ? { k: ek, q: '¿VOS QUÉ<br>HARÍAS?', a, b, cta: 'COMENTÁ  A  o  B', nxt } : null;
const fr = (id, k) => lerp(Ln[id].start, Ln[id].end, k);
const GK = [0, 1.62, -14.3], SPOT = [.05, .11, -7.85];
function setBall(p) { BALL.position.set(p[0], p[1], p[2]) }
const bez = (a, b, h, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(PI * k) * h, lerp(a[2], b[2], k)];
// kicking leg (right = L[0]): swing back before kt, through after
function kickLeg(c, t, kt) { const d = t - kt; if (d < -.4 || d > .4) return; c.L[0].rotation.x = d < 0 ? .9 * sr(d, -.4, -.08) : .9 - 2.1 * sr(d, -.08, .12) + 1.2 * sr(d, .15, .4); c.b.rotation.x = .12 }
const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
let K1, K2, K3;
// ================================================================== PARTE 1
function P1(t) {
  const O = { tag: sr(t, 3.0, 3.6) * .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1, sh = M.shot;
  const BZ = [-7.25, 1.3, 5], FENCE = [-9.5, 1.15, 5.25], FOOT = [-7.6, .11, 5.05];
  K1 = K1 || path([[0, [6.4, 1.65, -12.6], [-6.5, 1.4, 4.5], 40], [M.on + .8, [6.3, 1.65, -12.4], [-6.5, 1.3, 4.5], 38], [Ln.h1.end, [5, 1.65, -9], [-7, 1.2, 4.8], 34], [Ln.h2.end, [1.5, 1.65, -3.5], [-7.2, 1.1, 5], 30],
    [Ln.b1.start + .4, [.5, 1.65, -2.4], [-7.0, 1.6, 4.9], 34], [Ln.b1.end, [.4, 1.65, -2.6], [-6.6, 1.5, 4.0], 36], [Ln.h3.start + .2, [.2, 1.65, -8], [-.5, 1.3, -15], 60], [Ln.h3.end + .3, GK, [0, 1.3, -2], 58], [sh - 1.6, GK, [0, 1.15, -4], 52],
    [sh, GK, [0, 1.15, -5], 54], [sh + .4, GK, [0, 1.15, -5], 56], [sh + .85, [0, 1.5, -14.1], [.5, .5, -15.8], 62], [Ln.h4.start + .2, [0, 1.5, -14.1], [.4, .4, -15.8], 58],
    [fr('h4', .55), [0, 1.6, -14.2], [-6, 5.5, 6], 54], [Ln.h4.end, [0, 1.6, -14.2], [-8, 7.5, 10], 50], [M.buzz + .2, GK, [0, .4, -8], 56], [Ln.h5.end, GK, [0, .4, -8], 56],
    [Ln.b2.start + .1, GK, [0, 1.25, -7.6], 46], [M.sting, GK, [0, 1.3, -7.6], 44], [M.sting + .2, GK, [0, 1.55, -12.9], 56], [C.dur, GK, [0, 1.55, -12.9], 52]]);
  const c = evalPath(K1, t);
  // towers: off -> on at M.on (staggered), tower 1 dies with the goal
  const tw = [0, 1, 2, 3].map(i => sr(t, M.on + i * .18, M.on + i * .18 + .1) * (i == 1 ? 1 - sr(t, sh + 1.0, sh + 1.15) : 1));
  env({ t, tw, flick: scare || (t > sh + .8 && t < sh + 1.1), exp: 1.1, hemi: .2 });
  // ball + buzo
  const kicks = [-.17]; for (let i = 0; i < 4; i++) kicks.push(M.kicks + i * 2.0);
  let ball = FOOT;
  if (t < Ln.b1.end + .3) { for (const k of kicks) { if (t >= k && t < k + .32) ball = bez(FOOT, FENCE, .15, ramp(t, k, k + .32)); else if (t >= k + .32 && t < k + 1.6) { const q = ramp(t, k + .32, k + 1.4); ball = bez(FENCE, FOOT, .5 * (1 - q), ss(q)); ball[1] = Math.max(.11, ball[1]) } }
    pose(buzo, { t, x: BZ[0], z: BZ[2], ry: t > Ln.b1.start - .3 ? lerp(-PI / 2, faceTo(BZ[0], BZ[2], c.p[0], c.p[2]), sr(t, Ln.b1.start - .3, Ln.b1.start + .4)) : -PI / 2, aL: [0, .05], aR: [0, .05] });
    for (const k of kicks) kickLeg(buzo, t, k) }
  else { const W1 = [[Ln.b1.end + .3, -7.25, 5], [sh - 1.7, .2, -7.4], [sh - 1.35, .3, -5.6]];
    if (t < sh - 1.35) walk(buzo, t, W1, { ry0: 0, ryEnd: PI });
    else if (t < sh) pose(buzo, { t, run: .7, phase: t * 12, x: lerp(.3, .15, ramp(t, sh - 1.35, sh - .05)), z: lerp(-5.6, -7.55, ramp(t, sh - 1.35, sh - .05)), ry: PI });
    else pose(buzo, { t, x: .15, z: -7.55, ry: PI, aR: t > Ln.b2.start ? [-2.7 * sr(t, Ln.b2.start, Ln.b2.start + .4), .15] : [0, .05], aL: [0, .05] });
    kickLeg(buzo, t, sh);
    if (t < sh - 1.7) { const k = ramp(t, Ln.b1.end + .3, sh - 1.7); ball = [lerp(-6.9, SPOT[0], k), .11, lerp(4.8, SPOT[2], k)] } else ball = SPOT;
    if (t >= sh) { const k = ramp(t, sh, sh + .38); ball = k < 1 ? bez(SPOT, [.5, 1.5, -15.7], .25, k) : [.5, Math.max(.11, 1.5 - (t - sh - .38) * 6), -15.75] } }
  if (scare) pose(buzo, { t, x: 0, z: -12.85, ry: PI, aL: [-.4, .1], aR: [-.4, .1], hp: .2 });
  setBall(ball); BALL.rotation.set(t * 9, t * 4, 0); scareL(t, scare);
  arms(t, { keeper: win(t, Ln.h3.end - .2, M.buzz, .4, .3) + win(t, Ln.h5.end + .2, C.dur, .4, .3), phone: win(t, M.buzz, Ln.h5.end + .2, .5, .5) }); phoneScr.material.map = T.chat; phoneScr.material.needsUpdate = true;
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.4 : 0)), t > Ln.h3.start && t < Ln.h3.end + .3 ? .5 : 0, (scare && t - M.sting < .3) || (t > sh + .38 && t < sh + .6) || (t > M.on && t < M.on + .2) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.6, .3, .25), titleY: 380, tint: 'rgba(120,170,140,.08)', black: 1 - ramp(t, 0, .3),
    white: (scare && t - M.sting < .09 ? .3 : 0) + (t > M.on && t < M.on + .12 ? .15 : 0), red: sr(t, M.sting - .1, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.4)) * .25,
    alert: { k: Math.min(ramp(t, M.buzz, M.buzz + .35), 1 - ramp(t, Ln.h5.end, Ln.h5.end + .4)), buzz: t < M.buzz + 1.3 ? 1 : 0, kk: 'FÚTBOL MARTES · 23:04', m: 'SUSPENDIDO', s: 'No hay luz en todo el barrio', col: ['#2a8a5a', '#145a34'] },
    end: ENDQ(t - M.endcard, 'SEGUÍS ATAJANDO', 'TE VAS DE LA CANCHA', 'Lo que pasó después: <i>PARTE 2</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 2
function P2(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  const DP = [8.75, 1.62, -9.75], LK = [9.67, 1.05, -9.25], RB = [11.2, -8.7], RH = [11.2, 1.55, -8.7], FEET = [8.35, .11, -9.55], GOAL = [.3, .11, -15.5];
  K2 = K2 || path([[0, [8.9, 1.62, -9.75], LK, 50], [Ln.h1.end, [8.9, 1.62, -9.75], LK, 46], [M.roll + .3, DP, [5, .5, -6], 56], [M.roll + 1.8, DP, [8.0, .1, -9.4], 62], [Ln.b1.start + .1, DP, [0, 1.1, 1], 38], [Ln.b1.end, DP, [0, 1.2, 1], 34],
    [M.torch + .6, DP, [11, 1.3, -6.5], 50], [Ln.r1.start + .3, DP, RH, 50], [Ln.r1.end, DP, RH, 46], [Ln.y1.start + .4, DP, [0, 1.1, 1], 42], [Ln.y1.end, DP, [0, 1.1, 1], 40], [Ln.r2.start + .3, DP, RH, 48], [Ln.r2.end - .2, DP, RH, 46],
    [M.sweep + .3, DP, [5, .6, -12], 58], [fr('h2', .6), DP, [1, .6, 2], 56], [Ln.h2.end, DP, [-4, .6, 4], 54], [M.cross + .2, DP, [7.6, .2, -9.6], 60], [M.cross + 1.3, DP, [4, .3, -12.5], 58], [M.cross + 2.6, DP, [.4, .5, -15.2], 50], [M.cross + 3.4, DP, [.4, .6, -15.2], 48],
    [Ln.b2.start, DP, [.4, .7, -15], 50], [M.sting, DP, [.6, .9, -15], 50], [M.sting + .2, DP, [8.0, 1.55, -8.7], 58], [C.dur, DP, [8.0, 1.55, -8.7], 54]]);
  const c = evalPath(K2, t);
  const tw = [1, 0, 1, 1 - sr(t, M.cross + 3.3, M.cross + 3.45)];
  env({ t, tw, flick: scare || (t > M.cross + 3.0 && t < M.cross + 3.35), exp: 1.12 });
  let ball;
  if (t < M.roll) ball = [0, .11, 1.3]; else if (t < M.cross) { const k = sr(t, M.roll, M.roll + 2.0); ball = [lerp(0, FEET[0], k), .11, lerp(1.3, FEET[2], k)] }
  else { const k = ramp(t, M.cross, M.cross + 2.6), kk = k * k * (3 - 2 * k) * .3 + k * .7; ball = [lerp(FEET[0], GOAL[0], kk) - Math.sin(PI * kk) * 1.2, .11, lerp(FEET[2], GOAL[2], kk) + Math.sin(PI * kk) * .6] }
  scareL(t, scare); setBall(ball); BALL.rotation.set(t < M.roll + 2 ? t * 6 : t > M.cross && t < M.cross + 2.6 ? t * 9 : 0, 0, 0);
  if (t < M.sweep - .2) pose(buzo, { t, x: 0, z: 1, ry: faceTo(0, 1, DP[0], DP[2]), aL: [0, .05], aR: [0, .05], hp: .1 });
  if (scare) pose(buzo, { t, x: 8.0, z: -8.7, ry: faceTo(8, -8.7, DP[0], DP[2]), aL: [-.3, .1], aR: [-.3, .1], hp: .15 });
  if (t > M.torch) { const k0 = sr(t, M.torch - .2, M.torch + 1.0), rx = lerp(13.5, RB[0], k0), rz = lerp(-5.0, RB[1], k0); const moving = t < M.torch + 1.0;
    pose(ruben, { t, x: rx, z: rz, ry: moving ? faceTo(13.5, -5, RB[0], RB[1]) : -PI / 2, run: moving ? .3 : 0, phase: t * 7.5, look: t < M.sweep ? cam.position : undefined, talk: talk('r1', t) + talk('r2', t), aR: [-1.3, .1], aL: [-.2, .1], brow: .3 });
    const sw = sr(t, M.sweep - .3, Ln.h2.end); const tg = t < M.sweep - .3 ? V(lerp(9.5, DP[0], sr(t, M.torch + .9, M.torch + 1.4)), lerp(.4, 1.2, sr(t, M.torch + .9, M.torch + 1.4)), -9.6) : V(lerp(5, -5, sw), 0, lerp(-12, 6, Math.sin(sw * PI * .7)));
    torchOn(sr(t, M.torch + .85, M.torch + .95), tg) }
  arms(t, { shake: win(t, 0, Ln.h1.end + .2, .01, .4) });
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.4 : 0)), 0, (scare && t - M.sting < .3) || (t < .5) || (t > 3.4 && t < 3.8) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: 'rgba(120,170,140,.08)', black: 1 - ramp(t, 0, .25), white: scare && t - M.sting < .09 ? .3 : 0, red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .25,
    end: ENDQ(t - M.endcard, 'VOLVÉS AL ARCO', 'TREPÁS EL ALAMBRADO', 'El final: <i>PARTE 3</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 3
function P3(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1, kk = M.kick, ca = M.catch, lo = M.lightson;
  const DP = [8.8, 1.62, -9.8], RB = [11.2, -9.0], BD = [12.55, 1.12, -3.5], DIVE = [-.95, .72, -14.35];
  K3 = K3 || path([[0, GK, [0, 1.15, -6], 56], [Ln.h1.end, GK, [0, 1.15, -6], 50], [kk - .2, GK, [0, 1.0, -7], 52], [kk + .3, [-.1, 1.55, -14.3], [-.2, .9, -9], 56], [ca, DIVE, [-.9, .7, -13.4], 64], [ca + .4, [-.95, .55, -14.4], [-.5, .8, -12], 60],
    [Ln.h2b.end, [-.95, .5, -14.4], [.1, 1.0, -7.6], 48], [Ln.b1.end, [-.95, .5, -14.4], [.1, 1.0, -5], 50], [lo + .4, [-.9, .6, -14.4], [0, 1.0, 0], 58], [lo + 1.2, [-.7, 1.62, -14.2], [0, 1.2, 0], 60],
    [lo + 1.9, [-.4, 1.62, -14], [9.6, 1.2, -9.8], 58], [Ln.r2.start - .2, DP, [11.2, 1.55, -9.0], 50], [Ln.r2.end, DP, [11.2, 1.55, -9.0], 46], [M.board + .8, [10.2, 1.62, -8.2], [12.5, 1.3, -4.5], 56],
    [Ln.h3.start, [9.85, 1.62, -3.9], [12.55, 1.18, -3.5], 62], [Ln.h3.end, [10.05, 1.62, -3.6], [12.55, 1.15, -3.5], 59], [M.sting, [10.05, 1.62, -3.6], [12.55, 1.15, -3.5], 58], [M.sting + .2, [10.05, 1.62, -3.6], [11.3, 1.55, -2.55], 60], [C.dur, [10.05, 1.62, -3.6], [11.3, 1.55, -2.55], 56]]);
  const c = evalPath(K3, t);
  const slow = t > kk && t < ca + .1, off = 1 - sr(t, M.sting, M.sting + .1);
  const t2 = [0, 1, 2, 3].map(i => sr(t, lo + i * .22, lo + i * .22 + .1));
  const tw = [off, t2[1] * off, (t < .6 ? 1 : t2[2]) * off, t2[3] * off];
  env({ t, tw, flick: (t > .1 && t < .6) || (t > lo && t < lo + 1) || scare, exp: t < lo ? 1.25 : 1.1, hemi: t < lo ? .26 : .2, hut: scare ? (hash(Math.floor(t * 16)) < .4 ? .5 : 1.3) : 1, rev: 1, door: sr(t, lo + 2.2, lo + 3.0), lock: t < lo + 2.0 });
  const BZ0 = [.2, -4.6];
  if (t < M.runup + .4) pose(buzo, { t, x: BZ0[0], z: BZ0[1], ry: PI, aL: [0, .05], aR: [0, .05], hp: .1 });
  else if (t < kk) { const k = ramp(t, M.runup + .4, kk - .05); pose(buzo, { t, run: .7, phase: t * 12, x: lerp(BZ0[0], .15, k), z: lerp(BZ0[1], -7.55, k), ry: PI }); kickLeg(buzo, t, kk) }
  else if (t < Ln.b1.end) { pose(buzo, { t, x: .15, z: -7.55, ry: PI, aL: [0, .05], aR: [0, .05] }); kickLeg(buzo, t, kk) }
  else if (t < lo + .15) walk(buzo, t, [[Ln.b1.end, .15, -7.55], [lo + .15, .5, -3.2]], { ryEnd: 0 });
  if (scare) pose(buzo, { t, x: 11.3, z: -2.55, ry: faceTo(11.3, -2.55, 10.05, -3.6), aL: [-.2, .1], aR: [-.2, .1], hp: .2 });
  pose(ruben, { t, x: RB[0], z: RB[1], ry: -PI / 2, look: t > lo ? cam.position : undefined, talk: talk('r1', t) + talk('r2', t), aR: [-1.25, .1], aL: t > lo + 1.4 && t < lo + 2.2 ? [-1.1, .2] : [-.2, .1], brow: .4 });
  torchOn(t < lo + 1 ? 1 : 1 - sr(t, lo + 1, lo + 1.5), t < lo ? V(.5, .3, -9) : V(9, .5, -9.6));
  let ball;
  if (t < kk) ball = SPOT; else if (t < ca) { const k = ramp(t, kk, ca); ball = bez(SPOT, [DIVE[0] - .02, DIVE[1] - .17, DIVE[2] + .45], .5, k) }
  arms(t, { keeper: t < kk ? 1 : 0, dive: win(t, kk, ca + .05, .5, .1), hold: t > ca ? (t < M.board + .6 ? 1 : 1 - sr(t, M.board + .6, M.board + 1)) : 0 });
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)) * (slow ? .3 : 1), (t > lo + 1.9 && t < Ln.r2.start - .2) || (t > M.board + .2 && t < Ln.h3.start) ? .6 : 0, (scare && t - M.sting < .3) || (t > ca && t < ca + .25) || (t > .55 && t < .75) ? 1 : 0);
  cam.rotation.z += -.55 * sr(t, kk + .4, ca) * (1 - sr(t, ca + .6, lo + 1.2)); cam.updateMatrixWorld(true);
  if (t >= ca) { if (t < M.board + .9) { _p.set(0, -.3, -.76); cam.localToWorld(_p); ball = [_p.x, _p.y, _p.z] } else ball = [10.0, .11, -8.6] }
  scareL(t, scare); setBall(ball); BALL.rotation.set(slow ? t * 3 : 0, 0, 0);
  const cold = sr(t, ca, ca + .4) * (1 - sr(t, lo, lo + 1));
  BALL.material.color.setRGB(1 - .35 * cold, 1 - .12 * cold, 1);
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: cold > .01 ? `rgba(120,180,255,${.22 * cold})` : 'rgba(120,170,140,.08)', grain: scare ? .17 : .11,
    black: 1 - ramp(t, 0, .2), white: (scare && t - M.sting < .09 ? .3 : 0) + (t > ca && t < ca + .08 ? .25 : 0), red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .22,
    end: t > M.endcard ? { k: t - M.endcard, q: '¿VOS IRÍAS<br>A LA<br>REVANCHA?', qs: 130, cta: 'COMENTÁ  SÍ  o  NO', nxt: '<i>FIN</i>  ·  Seguime para más historias' } : null });
  overlay(t, O);
}
run([null, P1, P2, P3]);
