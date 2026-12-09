// NIVEL -3 — estacionamiento subterráneo de un shopping, de noche. POV de Sofía. P1/P2/P3 son funciones puras del tiempo.
import { THREE, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, caps, sph, glowSprite, grp, hemi, makeChar, pose, walk, talk, hideAll, rig, LI, ARMP, arms, path, evalPath, setCam, bg, init, overlay, run } from './core.js';
init({ tag: 'NIVEL -3', title: 'NIVEL -3', titleSize: 180, sleeve: 0x7a2e3a, skin: 0xe2b392,
  spk: { yo: ['#ffe14d', 'SOFÍA', 0], in: ['#ffb3c8', '', 1], hec: ['#7dd8ff', 'HÉCTOR · SEGURIDAD', 0], dob: ['#ff4a3a', '¿SOFÍA?', 1] } });
// ------------------------------------------------------------------ textures
T.flr = tex(256, 256, (g, w, h) => { g.fillStyle = '#4a4c50'; g.fillRect(0, 0, w, h); speck(g, w, h, 6000, .25); blot(g, w, h, 18, .25, '20,20,22', 70); blot(g, w, h, 6, .15, '60,40,20', 50) }, 8, 16);
T.wall = tex(256, 256, (g, w, h) => { g.fillStyle = '#8a8c88'; g.fillRect(0, 0, w, h); speck(g, w, h, 4000, .18); blot(g, w, h, 20, .2, '40,40,40', 80); g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 2) }, 6, 1.5);
T.col = tex(128, 512, (g, w, h) => { g.fillStyle = '#a8aaa4'; g.fillRect(0, 0, w, h); speck(g, w, h, 2000, .15); blot(g, w, h, 8, .15, '40,40,40', 40);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#111' : '#e8b818'; g.save(); g.beginPath(); g.rect(0, 430, w, 82); g.clip(); g.translate(i * 32 - 40, 430); g.transform(1, 0, -.6, 1, 0, 0); g.fillRect(0, 0, 32, 82); g.restore() }
  g.fillStyle = '#e8b818'; g.font = '900 88px Inter'; g.textAlign = 'center'; g.fillText('-3', w / 2, 200); g.fillStyle = '#d02020'; g.fillRect(14, 220, w - 28, 10) });
T.big3 = tex(512, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(232,184,24,.92)'; g.font = '900 200px Inter'; g.textAlign = 'center'; g.fillText('-3', w / 2, 190); g.font = '900 44px Inter'; g.fillText('NIVEL', w / 2, 236) });
T.salida = tex(256, 96, (g, w, h) => { g.fillStyle = '#0a8a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 50px Inter'; g.textAlign = 'center'; g.fillText('SALIDA', w / 2 + 20, 66); g.beginPath(); g.moveTo(30, 48); g.lineTo(58, 26); g.lineTo(58, 70); g.fill() });
T.sign3 = tex(256, 160, (g, w, h) => { g.fillStyle = '#e8b818'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; g.font = '900 110px Inter'; g.textAlign = 'center'; g.fillText('-3', w / 2, 118); g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12) });
T.seg = tex(256, 96, (g, w, h) => { g.fillStyle = '#20242a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8e8e0'; g.font = '800 30px Inter'; g.textAlign = 'center'; g.fillText('SEGURIDAD', w / 2, 40); g.font = '600 20px Inter'; g.fillText('presione y hable', w / 2, 72) });
T.tile = tex(256, 256, (g, w, h) => { g.fillStyle = '#c8c4bc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a8680'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke() } speck(g, w, h, 900, .1) }, 10, 10);
T.stair = tex(128, 128, (g, w, h) => { g.fillStyle = '#6a6c6a'; g.fillRect(0, 0, w, h); speck(g, w, h, 1500, .3); g.fillStyle = '#c8a818'; g.fillRect(0, 0, w, 10) });
// ------------------------------------------------------------------ car (nose toward local -z)
function makeCar(col, o = {}) {
  const g = grp(scene), bm = mat(col), dark = mat(0x0c0c0e), chrome = mat(0x9a9aa0);
  box(g, 1.8, .55, 4.3, bm, 0, .55, 0, 1); box(g, 1.76, .14, 1.2, bm, 0, .88, -1.45, 0); box(g, 1.76, .14, .9, bm, 0, .88, 1.7, 0);
  box(g, 1.62, .07, 2.0, bm, 0, 1.42, .15, 1);
  for (const x of [-.78, .78]) for (const z of [-.85, 1.15]) box(g, .06, .6, .06, bm, x, 1.12, z, 0);
  const gm = new THREE.MeshBasicMaterial({ color: 0x0a0e14, transparent: true, opacity: .18, depthWrite: false, side: THREE.DoubleSide });
  const ws = add(g, new THREE.PlaneGeometry(1.56, .72), gm, 0, 1.12, -.95, 0); ws.rotation.x = -.6; const rs = add(g, new THREE.PlaneGeometry(1.56, .66), gm, 0, 1.12, 1.25, 0); rs.rotation.x = .5;
  const side = [-1, 1].map(s => { const p = add(g, new THREE.PlaneGeometry(2.0, .58), gm, s * .79, 1.12, .15, 0); p.rotation.y = PI / 2; return p });
  const seat = mat(0x2a2422); for (const x of [-.4, .4]) { box(g, .55, .14, .55, seat, x, .62, .25, 0); box(g, .55, .62, .12, seat, x, .95, .55, 0) } box(g, 1.4, .14, .5, seat, 0, .62, 1.3, 0); box(g, 1.4, .55, .12, seat, 0, .92, 1.55, 0);
  box(g, 1.6, .25, .3, dark, 0, .9, -.75, 0); const sw = add(g, new THREE.TorusGeometry(.17, .025, 6, 18), dark, -.4, 1.05, -.48, 0); sw.rotation.x = -.5;
  for (const x of [-.86, .86]) for (const z of [-1.4, 1.4]) { const w = add(g, G.cyl, dark, x, .33, z, 0); w.scale.set(.33, .2, .33); w.rotation.z = PI / 2; const h = add(g, G.cyl, chrome, x * 1.03, .33, z, 0); h.scale.set(.16, .2, .16); h.rotation.z = PI / 2 }
  box(g, 1.84, .12, .1, chrome, 0, .42, -2.17, 0); box(g, 1.84, .12, .1, chrome, 0, .42, 2.17, 0);
  const hl = [-.6, .6].map(x => sph(g, .1, basic(0xfff4d8), x, .66, -2.16, 0)); const hg = [-.6, .6].map(x => glowSprite(g, 0xfff0d0, 1.6, x, .66, -2.3));
  const tl = [-.65, .65].map(x => box(g, .3, .12, .04, basic(0xff2a1a), x, .72, 2.18, 0)); const tg = [-.65, .65].map(x => glowSprite(g, 0xff3020, .9, x, .72, 2.3));
  const dash = new THREE.PointLight(0x9fe8c0, 0, 2.6, 1.2); dash.position.set(0, 1.15, -.3); g.add(dash);
  const sp = new THREE.SpotLight(0xfff0d8, 0, 40, .5, .55, 1); sp.position.set(0, .7, -2.2); sp.target.position.set(0, .2, -14); g.add(sp); g.add(sp.target);
  const car = { g, hl, hg, tl, tg, sp, side, lights(k, kt = k) { hl.forEach(m => m.material.color.setScalar(.15 + .85 * k)); hg.forEach(s => s.material.opacity = k); LI(sp, 30 * k); LI(dash, 1.6 * k); tl.forEach(m => m.material.color.setRGB(.25 + .75 * kt, .05 + .1 * kt, .05)); tg.forEach(s => s.material.opacity = .8 * kt) } };
  return car;
}
// ------------------------------------------------------------------ GARAGE (origin): x -9.5..9.5, z -24..12, ceiling 2.7
const GA = grp(scene), CH = 2.7;
{ const f = add(GA, new THREE.PlaneGeometry(19, 36), new THREE.MeshLambertMaterial({ map: T.flr }), 0, 0, -6, 2); f.rotation.x = -PI / 2;
  const c = add(GA, new THREE.PlaneGeometry(19, 36), mat(0x3a3c3e), 0, CH, -6, 0); c.rotation.x = PI / 2;
  const wm = new THREE.MeshLambertMaterial({ map: T.wall }); box(GA, 19, CH, .3, wm, 0, CH / 2, -24.15, 2); box(GA, 19, CH, .3, wm, 0, CH / 2, 12.15, 2); box(GA, .3, CH, 36, wm, -9.65, CH / 2, -6, 2); box(GA, .3, CH, 36, wm, 9.65, CH / 2, -6, 2);
  for (let z = -22; z <= 10; z += 6) box(GA, 19, .3, .4, mat(0x4a4c4e), 0, CH - .15, z, 0);
  const lm = basic(0xd8d8d0); for (const zc of [-7, -18.5]) for (let x = -6.4; x <= 6.41; x += 3.2) { const l = add(GA, new THREE.PlaneGeometry(.1, 5), lm, x, .006, zc, 0); l.rotation.x = -PI / 2 }
  for (const zc of [-4.5, -9.5]) { const l = add(GA, new THREE.PlaneGeometry(13, .1), lm, 0, .006, zc, 0); l.rotation.x = -PI / 2 }
  const b3 = add(GA, new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: T.big3, transparent: true, color: 0x9a9a9a }), 2.5, 1.5, -23.98, 0);
  box(GA, 1.1, 2.1, .1, mat(0x3a4a3a), -6, 1.05, -23.95, 0); const sa = add(GA, new THREE.PlaneGeometry(.9, .34), basic(0xffffff, { map: T.salida }), -6, 2.35, -23.93, 0); glowSprite(GA, 0x20ff60, 1.4, -6, 2.35, -23.8) }
for (const x of [-4.6, 4.6]) for (const z of [-18, -11, -2, 6]) { const c = box(GA, .5, CH, .5, new THREE.MeshLambertMaterial({ map: T.col }), x, CH / 2, z, 3) }
const IC = grp(GA); IC.position.set(4.33, 1.45, -2); { box(IC, .03, .34, .24, mat(0x30343a), 0, 0, 0, 0); const sg = add(IC, new THREE.PlaneGeometry(.22, .08), new THREE.MeshLambertMaterial({ map: T.seg }), -.02, .12, 0, 0); sg.rotation.y = -PI / 2;
  for (let i = 0; i < 4; i++) box(IC, .01, .012, .12, mat(0x0a0a0a), -.02, .02 - i * .03, -.03, 0); sph(IC, .025, mat(0xd0d0d0), -.02, -.11, .06, 0) }
const ICL = sph(IC, .014, basic(0xff2020), -.02, .03, .08, 0); const ICG = glowSprite(IC, 0xff3020, .12, -.04, .03, .08);
const TUBES = []; for (let i = 0; i < 9; i++) { const z = -22 + i * 4, ms = []; for (const x of [-2.3, 2.3]) { ms.push(box(GA, .14, .06, 1.3, basic(0xeef2ff), x, CH - .05, z, 0)) } const L = new THREE.PointLight(0xdde6ff, 0, 9, 1.5); L.position.set(0, CH - .3, z); GA.add(L); TUBES.push({ ms, L }) }
const carR = makeCar(0x9a1a22); carR.g.position.set(1.6, 0, -7);
const carG = makeCar(0x8a8c8a); carG.g.position.set(-1.6, 0, -7);
// ------------------------------------------------------------------ STAIRWELL at x=60: floor k at y=2.8k ; landing z 0..1.4, flight A (x>0) -z, mid z -3..-4.4, flight B (x<0) +z
const SX = 60, STW = grp(scene); STW.position.x = SX;
{ const sm = new THREE.MeshLambertMaterial({ map: T.stair }), lm = mat(0x6a6c6a), wm = new THREE.MeshLambertMaterial({ map: tex(256, 256, (g, w, h) => { g.fillStyle = '#9a9c96'; g.fillRect(0, 0, w, h); speck(g, w, h, 3000, .15); blot(g, w, h, 14, .2, '40,40,40', 70); g.fillStyle = '#5a6a5a'; g.fillRect(0, 150, w, 106) }, 2, 1) });
  for (let k = -6; k <= 4; k++) { const y0 = 2.8 * k;
    box(STW, 2.9, .2, 1.4, lm, 0, y0 - .1, .7, 2); box(STW, 2.9, .2, 1.4, lm, 0, y0 + 1.3, -3.7, 2);
    for (let i = 0; i < 9; i++) { const ya = y0 + (i + 1) * 1.4 / 9; box(STW, 1.1, .16, .34, sm, .8, ya - .08, -(i + .5) * 3 / 9, 2); box(STW, 1.1, .16, .34, sm, -.8, y0 + 1.4 + (i + 1) * 1.4 / 9 - .08, -3 + (i + .5) * 3 / 9, 2) }
    { const a = add(STW, new THREE.PlaneGeometry(1.1, 3.35), lm, .8, y0 + .62, -1.5, 0); a.rotation.x = PI / 2 - Math.atan2(1.4, 3) + PI; const b = add(STW, new THREE.PlaneGeometry(1.1, 3.35), lm, -.8, y0 + 2.02, -1.5, 0); b.rotation.x = PI / 2 + Math.atan2(1.4, 3) }
    for (const s of [-1, 1]) { const r = add(STW, G.cyl, mat(0x3a5a3a), s * .25, y0 + .7 + (s < 0 ? 1.4 : 0) + .9, -1.5, 0); r.scale.set(.025, 3.3, .025); r.rotation.x = PI / 2 + s * Math.atan2(1.4, 3) * -1;
      for (const z of [-.2, -1.5, -2.8]) { const yb = s > 0 ? y0 + 1.4 * (-z / 3) : y0 + 1.4 + 1.4 * ((z + 3) / 3); const p = add(STW, G.cyl, mat(0x3a5a3a), s * .25, yb + .45, z, 0); p.scale.set(.02, .9, .02) } }
    box(STW, 1.0, 2.1, .06, mat(0x5a6a5a), 1.42, y0 + 1.05, .7, 0).rotation.y = PI / 2; const sg = add(STW, new THREE.PlaneGeometry(.5, .32), new THREE.MeshLambertMaterial({ map: T.sign3 }), 1.42, y0 + 2.35, .7, 0); sg.rotation.y = -PI / 2;
    const b3 = add(STW, new THREE.PlaneGeometry(1.4, .7), new THREE.MeshBasicMaterial({ map: T.big3, transparent: true, color: 0x8a8a8a }), -.7, y0 + 1.9, 1.42, 0); b3.rotation.y = PI;
    const sa = add(STW, new THREE.PlaneGeometry(.5, .19), basic(0xffffff, { map: T.salida }), 1.42, y0 + 2.75, .7, 0); sa.rotation.y = -PI / 2;
    box(STW, .1, .1, .1, mat(0x222222), 0, y0 + 3.3, -4.38, 0) }
  box(STW, .1, 40, 6, wm, 1.5, -4, -1.5, 2); box(STW, .1, 40, 6, wm, -1.5, -4, -1.5, 2); box(STW, 3, 40, .1, wm, 0, -4, 1.48, 2); box(STW, 3, 40, .1, wm, 0, -4, -4.48, 2) }
const SICG = grp(STW); { box(SICG, .03, .34, .24, mat(0x30343a), 0, 0, 0, 0); const sg = add(SICG, new THREE.PlaneGeometry(.22, .08), new THREE.MeshLambertMaterial({ map: T.seg }), -.02, .12, 0, 0); sg.rotation.y = -PI / 2; for (let i = 0; i < 4; i++) box(SICG, .01, .012, .12, mat(0x0a0a0a), -.02, .02 - i * .03, -.03, 0) }
const SICL = sph(SICG, .014, basic(0xff2020), -.02, .03, .08, 0);
const SL = [0, 1, 2].map(() => { const L = new THREE.PointLight(0xe8f0d8, 0, 8, 1.4); STW.add(L); const b = sph(STW, .06, basic(0xfff4d0), 0, 0, 0, 0); return { L, b } });
const GRN = [0, 1].map(() => { const L = new THREE.PointLight(0x30ff70, 0, 8, 1.4); STW.add(L); return L });
function climb(u) { const k = Math.floor(u), f = u - k, y0 = 2.8 * k, b = 2 * PI * k; let p, yaw, pitch = .16;
  if (f < .42) { const s = ss(f / .42); p = [.8, y0 + 1.62 + 1.4 * s, lerp(.55, -3.3, s)]; yaw = PI + b }
  else if (f < .52) { const s = ss((f - .42) / .1); p = [lerp(.8, -.8, s), y0 + 3.02, -3.75]; yaw = PI + PI * s + b; pitch = .05 }
  else if (f < .92) { const s = ss((f - .52) / .4); p = [-.8, y0 + 3.02 + 1.4 * s, lerp(-3.3, .55, s)]; yaw = 2 * PI + b }
  else { const s = ss((f - .92) / .08); p = [lerp(-.8, .8, s), y0 + 4.42, .7]; yaw = 2 * PI + PI * s + b; pitch = .05 }
  return { p: [p[0] + SX, p[1], p[2]], yaw, pitch, fov: 62 } }
// ------------------------------------------------------------------ LOBBY at x=120 (planta baja): booth at x~115, ramp up at x=121 from z=-22
const LX = 120, LB = grp(scene); LB.position.x = LX;
{ const f = add(LB, new THREE.PlaneGeometry(24, 30), new THREE.MeshLambertMaterial({ map: T.tile }), 0, 0, 0, 2); f.rotation.x = -PI / 2;
  const wm = new THREE.MeshLambertMaterial({ map: T.wall }); box(LB, .3, 4, 30, wm, -8, 2, 0, 2); box(LB, 24, 4, .3, wm, 0, 2, 6.5, 2);
  const c = add(LB, new THREE.PlaneGeometry(24, 30), mat(0x2a2c2e), 0, 4, 0, 0); c.rotation.x = PI / 2;
  box(LB, 1.1, 2.1, .1, mat(0x5a6a5a), -2, 1.05, 6.35, 0); const sa = add(LB, new THREE.PlaneGeometry(.8, .3), basic(0xffffff, { map: T.salida }), -2, 2.4, 6.33, 0); sa.rotation.y = PI;
  // ramp (going down toward -z)
  const r = add(LB, new THREE.PlaneGeometry(4, 16), new THREE.MeshLambertMaterial({ map: T.flr }), 1.2, -1.6, -16, 2); r.rotation.x = -PI / 2 + Math.atan2(3.2, 16); for (const x of [-.9, 3.3]) box(LB, .2, 1.2, 16, mat(0x6a6c68), x, -1.0, -16, 0);
  box(LB, .15, 1.1, .15, mat(0x2a2a2a), 3.4, .55, -6, 0); const bar = box(LB, .08, .08, 3.6, mat(0xd8d8d0), 3.4, 1.05, -4.2, 0); for (let i = 0; i < 4; i++) box(LB, .085, .085, .45, mat(0xc8141f), 3.4, 1.05, -2.8 - i * .9, 0);
  // glass street front at x=+6 with street lamps outside
  box(LB, .05, 4, 12, new THREE.MeshBasicMaterial({ color: 0x1a2a3a, transparent: true, opacity: .25 }), 6, 2, 0, 0); for (const z of [-5, 0, 5]) box(LB, .12, 4, .12, mat(0x222428), 6, 2, z, 0);
  for (const z of [-6, 4]) { glowSprite(LB, 0xffb060, 3, 12, 5, z); const p = add(LB, G.cyl, mat(0x1a1a1a), 12, 2.5, z, 0); p.scale.set(.08, 5, .08) } }
const BOOTH = grp(LB); BOOTH.position.set(-4.6, 0, -2); { box(BOOTH, 1.8, .9, .05, mat(0x5a5e62), 0, .45, 1.2, 0); box(BOOTH, 1.8, .9, .05, mat(0x5a5e62), 0, .45, -1.2, 0); box(BOOTH, .05, .9, 2.4, mat(0x5a5e62), -.9, .45, 0, 0); box(BOOTH, 1.9, .1, 2.5, mat(0x3a3e42), 0, 2.4, 0, 0);
  for (const [x, z] of [[-.9, -1.2], [-.9, 1.2], [.9, -1.2], [.9, 1.2]]) box(BOOTH, .08, 2.4, .08, mat(0x3a3e42), x, 1.2, z, 0);
  box(BOOTH, .7, .06, 1.8, mat(0x6a5a4a), -.45, .85, 0, 0) }
const mcv = document.createElement('canvas'); mcv.width = 320; mcv.height = 240; const mg = mcv.getContext('2d'); const MON = new THREE.CanvasTexture(mcv); MON.colorSpace = THREE.SRGBColorSpace; let mLast = '';
function drawMon(mode, k, t) { const key = mode + (k * 20 | 0) + (Math.floor(t * 4) % 2); if (key == mLast) return; mLast = key; const g = mg, w = 320, h = 240;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a5e5a'); gr.addColorStop(1, '#2a2e2a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(200,210,200,.35)'; g.lineWidth = 2; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(w / 2 + i * 20, 70); g.lineTo(w / 2 + i * 90, h); g.stroke() }
  const s = 1 + k * 1.2, cx = mode == 'ramp' ? 150 : 115 - k * 40, cy = 150 + k * 30;
  const car = (x, y, sc, col, who) => { g.fillStyle = col; g.fillRect(x - 46 * sc, y - 24 * sc, 92 * sc, 40 * sc); g.fillStyle = '#2a2c2a'; g.fillRect(x - 36 * sc, y - 50 * sc, 72 * sc, 28 * sc); g.fillStyle = '#ddd'; g.fillRect(x - 40 * sc, y - 12 * sc, 14 * sc, 6 * sc); g.fillRect(x + 26 * sc, y - 12 * sc, 14 * sc, 6 * sc);
    if (who) { g.fillStyle = '#e8e2d8'; g.beginPath(); g.ellipse(x + 16 * sc, y - 36 * sc, 7 * sc, 9 * sc, 0, 0, 7); g.fill(); g.fillStyle = '#1a1210'; g.beginPath(); g.ellipse(x + 16 * sc, y - 40 * sc, 9 * sc, 8 * sc, 0, PI, 0); g.fill(); g.fillRect(x + 7 * sc, y - 40 * sc, 4 * sc, 14 * sc); g.fillRect(x + 21 * sc, y - 40 * sc, 4 * sc, 14 * sc) } };
  if (mode == 'g3') { car(cx, cy, s, '#8a8c8a', 1); car(cx + 110 * s, cy, s, '#4a4a4a', 0) } else { car(cx, cy - 20 + k * 60, s * (.7 + .6 * k), '#8a8c8a', 1) }
  g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1.5); g.fillStyle = 'rgba(255,255,255,.9)'; g.font = '700 15px Inter'; g.fillText(mode == 'g3' ? 'CAM 07 · NIVEL -3' : 'CAM 02 · RAMPA', 10, 22); g.fillText('00:21', w - 60, 22);
  if (Math.floor(t * 2) % 2) { g.fillStyle = '#e02020'; g.beginPath(); g.arc(w - 74, 16, 5, 0, 7); g.fill() } MON.needsUpdate = true }
const MONS = [-.6, .1].map((z, i) => { const m = grp(BOOTH); m.position.set(-.55, 1.12, z); box(m, .3, .34, .42, mat(0x1a1a1c), 0, 0, 0, 0); const s = add(m, new THREE.PlaneGeometry(.38, .28), i ? new THREE.MeshBasicMaterial({ map: MON }) : new THREE.MeshBasicMaterial({ color: 0x2a3a30 }), .16, 0, 0, 0); s.rotation.y = PI / 2; m.rotation.y = -.25 + .5 * i; return s });
const LL = [[0, -3], [-4, 2], [2, -10]].map(([x, z]) => { const L = new THREE.PointLight(0xe8eef8, 0, 14, 1.3); L.position.set(LX + x, 3.6, z); scene.add(L); const b = box(LB, 1.4, .06, .16, basic(0xeef2ff), x, 3.95, z, 0); return L });
const carL = makeCar(0x8a8c8a);
// ------------------------------------------------------------------ characters
const thing = makeChar({ skin: 0x050506, shirt: 0x15151a, pants: 0x101014, hair: 0x08080a, style: 'long', noface: 1, h: 1.02, seed: 71 });
const dob = makeChar({ skin: 0xe2b392, shirt: 0x7a2e3a, pants: 0x2a2a34, hair: 0x2a1610, style: 'long', h: .96, seed: 72 });
const hec = makeChar({ skin: 0xc89a78, shirt: 0x2a3a5a, pants: 0x22242a, hair: 0x2a2a2a, style: 'cap', stache: 1, h: 1.0, seed: 73 });
// a dark hand on the shoulder (camera space)
const HAND = grp(rig); HAND.scale.setScalar(1.25); { const hm = mat(0x7a8088, { emissive: 0x1a2a22 }); const pa = sph(HAND, 1, hm, 0, 0, 0, 0); pa.scale.set(.05, .022, .06); for (let i = 0; i < 4; i++) { const f = caps(HAND, .011, .1, hm, .035, -.005, -.035 + i * .024, 0); f.rotation.z = -1.25 } const th = caps(HAND, .012, .07, hm, -.02, 0, -.06, 0); th.rotation.x = 1; const wr = add(HAND, G.cyl, hm, -.12, -.02, .02, 0); wr.scale.set(.03, .2, .03); wr.rotation.z = PI / 2 + .3 }
const _p = V(0, 0, 0), _q = V(0, 0, 0);
const SCL = new THREE.PointLight(0xc8d8ff, 0, 7, 1.4); SCL.position.set(0, .35, -.1); rig.add(SCL);
const scareL = (t, on) => LI(SCL, on ? (hash(Math.floor(t * 18)) < .3 ? 1.2 : 6.0) : 0);
// ------------------------------------------------------------------ environment
const cN = new THREE.Color(0x05060a);
function env(o) {
  const t = o.t; bg.copy(cN); scene.fog.color.copy(bg); scene.fog.density = o.fogD ?? .03; R.toneMappingExposure = o.exp ?? 1.2;
  hemi.intensity = o.hemi ?? .22; hemi.color.setHex(0xb8c4d8); hemi.groundColor.setHex(0x2a2a2a);
  const tb = o.tubes || []; TUBES.forEach((u, i) => { let v = tb[i] ?? 0; if (o.flick && v > 0 && hash(Math.floor(t * 15) + i * 3) < .35) v *= .1; LI(u.L, 5.5 * v); u.ms.forEach(m => m.material.color.setRGB(.1 + .85 * v, .1 + .88 * v, .12 + .9 * v)) });
  const st = o.stair ?? 0, fl = o.fl ?? 0; SL.forEach((s, i) => { const y0 = 2.8 * (fl + i - 1); s.L.position.set(0, y0 + 3.2, -4.1); s.b.position.set(0, y0 + 3.25, -4.32); let v = st; if (o.sflick && hash(Math.floor(t * 13) + i) < .4) v *= .1; LI(s.L, 7 * v); s.b.material.color.setScalar(.1 + .9 * v) });
  GRN.forEach((L, i) => { L.position.set(1.1, 2.8 * (fl + i) + 2.75, .7); LI(L, o.grn ?? 0) });
  SICG.position.set(1.37, 2.8 * fl + 1.45, 1.25); SICL.material.color.setRGB(o.icled ? 1 : .2, .05, .05); ICL.material.color.setRGB(o.icled ? 1 : .2, .05, .05); ICG.material.opacity = o.icled ? .9 : 0;
  const lb = o.lobby ?? 0; LL.forEach(L => LI(L, 7 * lb));
  carG.lights(o.gl ?? 1); carR.lights(0, 0); carL.lights(o.cl ?? 0); carL.g.visible = !!o.carL; HAND.visible = false;
}
const ENDQ = (ek, a, b, nxt) => ek > 0 ? { k: ek, q: '¿VOS QUÉ<br>HARÍAS?', a, b, cta: 'COMENTÁ  A  o  B', nxt } : null;
const fr = (id, k) => lerp(Ln[id].start, Ln[id].end, k);
let K1, K2, K3;
// ================================================================== PARTE 1
function P1(t) {
  const O = { tag: sr(t, 3.2, 3.8) * .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  const AIS = [.2, 1.62, -1.2], WIN = [.2, 1.55, -10.4], ICP = [3.25, 1.62, -2.55], TH = [1.95, 0, -2.75];
  K1 = K1 || path([[0, [0, 1.62, 9], [0, 1.1, -20], 44], [1.3, [0, 1.62, 9], [0, 1.1, -20], 42], [Ln.h1.end, [0, 1.62, 5], [-.5, 1.2, -14], 56], [fr('h2', .3), AIS, [-1.6, .9, -9], 54], [fr('h2', .7), AIS, [-1.6, 1.0, -8], 50], [Ln.h2.end, AIS, [.4, 1.0, -8], 56],
    [M.peek + .9, WIN, [-1.7, 1.0, -7.0], 56], [Ln.h3.end, WIN, [-1.8, 1.0, -7.0], 48], [M.buzz + .5, [1.6, 1.62, -3.6], [4.33, 1.45, -2], 56], [Ln.r1.start + .4, ICP, [4.33, 1.42, -2], 48], [Ln.r2.end - .4, ICP, [4.33, 1.42, -2], 40],
    [M.sting, ICP, [4.33, 1.42, -2], 40], [M.sting + .18, ICP, [1.95, 1.5, -2.75], 62], [C.dur, ICP, [1.95, 1.5, -2.75], 58]]);
  const c = evalPath(K1, t);
  const tb = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => i < 3 ? 1 - sr(t, .15 + i * .45, .2 + i * .45) : 1);
  const talkH = talk('r1', t) + talk('r2', t) > .3;
  env({ t, tubes: tb, flick: scare || (t < 1.4 && t > .1), gl: 1, exp: 1.2, hemi: .22, icled: (t > M.buzz && t < M.buzz + 1.2 && Math.floor(t * 6) % 2) || talkH });
  if (t > M.sting - .05) pose(thing, { t, x: TH[0], z: TH[2], ry: PI / 2, look: cam.position, aL: [-.2, .1], aR: [-.2, .1], glow: 1, noblink: 1, hp: .15 });
  if (t > M.sting - .05) thing.eyes.forEach(e => e.visible = true);
  scareL(t, scare);
  arms(t, {});
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)), (t > 1.3 && t < fr('h2', .3)) || (t > Ln.h2.end && t < M.peek + .9) || (t > M.buzz && t < Ln.r1.start + .3) ? .45 : 0, (scare && t - M.sting < .3) || (t > .1 && t < .3) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.4, .3, .25), titleY: 380, tint: 'rgba(160,190,220,.08)', black: 1 - ramp(t, 0, .4), white: scare && t - M.sting < .09 ? .3 : 0,
    red: sr(t, M.sting - .1, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.4)) * .25, end: ENDQ(t - M.endcard, 'CORRÉS A LA ESCALERA', 'TE ENCERRÁS EN EL AUTO', 'Lo que pasó después: <i>PARTE 2</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 2 (stairwell)
function P2(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  const L1 = 2.8, LAND = [SX + .15, L1 + 1.62, .75];
  let c;
  const c1end = M.sign1 - .3, c2a = fr('h2', .42), c2b = Ln.h2.end - .9;
  if (t < c1end) c = climb(lerp(-1, 0, sr(t, .2, c1end)));
  else if (t > c2a && t < c2b) c = climb(lerp(0, 1, sr(t, c2a, c2b)));
  else { const base = t <= c2a ? 0 : 1, y0 = 2.8 * base;
    K2 = K2 || {};
    const key = base; if (!K2[key]) { const P = [SX + .15, y0 + 1.62, .75], SG = [SX + 1.42, y0 + 2.3, .7], E = climb(base);
      K2[key] = base == 0 ? path([[c1end, E.p, [SX + 1.42, y0 + 1.9, .7], 62], [M.sign1 + .5, P, SG, 52], [c2a - .25, P, SG, 46], [c2a, climb(0).p, [SX + .8, y0 + 2.5, -3.5], 60]])
        : path([[c2b, E.p, [SX + 1.42, y0 + 1.9, .7], 62], [c2b + .8, P, SG, 50], [Ln.h2.end + .3, P, SG, 44], [M.stop + .8, [SX + .05, y0 + 1.62, .3], [SX - .3, y0 - 1.6, -3.2], 60],
          [fr('h3', .5), [SX + .02, y0 + 1.66, .1], [SX - .35, y0 - 1.1, -3.6], 54], [M.look + .8, [SX + .02, y0 + 1.66, .1], [SX - .35, y0 - 1.0, -3.6], 42], [M.ic + .2, [SX + .02, y0 + 1.66, .1], [SX - .35, y0 - 1.0, -3.6], 42],
          [M.ic + 1.0, [SX + .9, y0 + 1.56, 1.0], [SX + 1.37, y0 + 1.45, 1.25], 52], [Ln.r1.end, [SX + .98, y0 + 1.54, 1.04], [SX + 1.37, y0 + 1.45, 1.25], 46], [M.dark + .6, [SX + .7, y0 + 1.62, .5], [SX + .8, y0 + 2.6, -3.5], 58], [M.hand + .6, [SX + .7, y0 + 1.62, .5], [SX + .8, y0 + 2.6, -3.5], 58],
          [M.hand + 1.4, [SX + .7, y0 + 1.62, .5], [SX + .4, y0 + 1.9, -3.5], 54], [M.sting, [SX + .7, y0 + 1.62, .5], [SX + .3, y0 + 1.8, -3.5], 50], [M.sting + .2, [SX + .7, y0 + 1.62, .5], [SX + .1, y0 + 1.7, -3.5], 62], [C.dur, [SX + .7, y0 + 1.62, .5], [SX + .1, y0 + 1.7, -3.5], 60]]) }
    c = evalPath(K2[key], t) }
  const fl = t < c2a || (t > M.stop - .5 && t < M.ic + .8) ? 0 : 1, dark = t > M.dark;
  env({ t, stair: dark ? 0 : 1, fl, sflick: t > M.dark - .4 && t < M.dark, grn: dark ? 5 : .6, exp: dark ? 1.7 : 1.25, hemi: dark ? .07 : .18, icled: talk('r1', t) > .3 || (t > M.ic && t < M.ic + 1.2 && Math.floor(t * 6) % 2), fogD: .02, gl: 0 });
  // the follower on floor 0 flight B, seen from above
  if (t > M.stop - .5 && t < M.ic + 1.5) { const z = lerp(-4.1, -3.6, sr(t, M.stop, Ln.h3.end - 1)); pose(thing, { t, x: SX - .35, y: 1.4, z, ry: 0, look: cam.position, aR: [-1.0, -.35], aL: [-.2, .1], run: t < Ln.h3.end - 1 ? .2 : 0, phase: t * 5, glow: sr(t, fr('h3', .7), fr('h3', .8)) }); thing.eyes.forEach(e => e.visible = t > fr('h3', .7)) }
  // her own double, at my shoulder (only at the sting)
  scareL(t, scare);
  arms(t, { run: win(t, 0, Ln.h2.end - .6, .3, .4) });
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0) + (dark ? .4 : 0)), (t < c1end) || (t > c2a && t < c2b) ? 1 : 0, (scare && t - M.sting < .3) || (t < .35) || (t > M.dark && t < M.dark + .2) ? 1 : 0);
  if (scare) { cam.updateMatrixWorld(true); _p.set(-.2, .02, -.85); cam.localToWorld(_p); pose(dob, { t, x: _p.x, y: _p.y - 1.55 * .96, z: _p.z, ry: Math.atan2(cam.position.x - _p.x, cam.position.z - _p.z), look: cam.position, glow: 1, noblink: 1, smile: .3, aL: [0, .05], aR: [0, .05] }) }
  // hand on the left shoulder
  const hk = sr(t, M.hand, M.hand + 1.2); if (hk > 0) { HAND.visible = true; HAND.position.set(lerp(-.55, -.2, hk), lerp(-.45, -.15, hk), -.45); HAND.rotation.set(.2, .4, -.35 + .25 * hk + Math.sin(t * 30) * .01 * hk) }
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: dark ? 'rgba(40,255,120,.10)' : 'rgba(160,190,220,.08)', black: 1 - ramp(t, 0, .25), white: scare && t - M.sting < .09 ? .3 : 0,
    red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .25, end: ENDQ(t - M.endcard, 'TE DAS VUELTA', 'SUBÍS CON LOS OJOS CERRADOS', 'El final: <i>PARTE 3</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 3
function P3(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1, lob = t > M.open;
  const ME = [LX - 2.1, 1.6, 1.0], HC = [LX - 3.6, -1.0], CARP = [LX + .6, 0, .3];
  let c;
  if (!lob) c = climb(lerp(-4, -.2, ramp(t, 0, M.open)));
  else { K3 = K3 || path([[M.open, [LX - 2, 1.62, 5.6], [LX - 2.5, 1.5, -3], 64], [M.open + 1.0, ME, [HC[0], 1.5, HC[1]], 56], [Ln.r1.end, ME, [HC[0], 1.55, HC[1]], 50], [M.mon + .9, [LX - 3.2, 1.55, -1.7], [LX - 4.55, 1.15, -1.7], 50],
      [fr('h3', .55), [LX - 3.6, 1.45, -1.75], [LX - 4.55, 1.13, -1.82], 38], [Ln.h3.end, [LX - 3.75, 1.42, -1.78], [LX - 4.55, 1.13, -1.82], 30], [M.car + .5, [LX - 2.4, 1.62, -.5], [LX + 1.5, .6, -14], 52],
      [fr('h4', .7), ME, [LX + .6, .8, -4], 54], [M.win - .3, ME, [LX + .3, 1.0, .2], 50], [Ln.d1.start + .2, [LX - 1.5, 1.3, .6], [LX + .2, 1.0, .1], 46], [M.sting, [LX - 1.5, 1.3, .6], [LX + .2, 1.0, .1], 44], [M.sting + .2, [LX - .9, 1.2, .4], [LX + .2, 1.0, .1], 40], [C.dur, [LX - .9, 1.2, .4], [LX + .2, 1.0, .1], 40]]);
    c = evalPath(K3, t) }
  // car comes up the ramp and stops beside me (moving +z, rotated PI so the passenger side faces -x)
  const ck = sr(t, M.car - .4, M.win - .6), cz = lerp(-24, CARP[2], ck), cy = cz < -8 ? -2.9 * cl((-8 - cz) / 16) : 0;
  env({ t, stair: lob ? 0 : .85, fl: Math.floor(lerp(-4, -.2, ramp(t, 0, M.open))), grn: .4, lobby: lob ? 1 : 0, exp: lob ? 1.35 : 1.3, hemi: lob ? .34 : .16, carL: lob && t > M.car - .5, cl: 1, gl: 0, fogD: lob ? .02 : .03 });
  if (lob && t > M.car - .5) { carL.g.position.set(CARP[0], cy, cz); carL.g.rotation.order = 'YXZ'; carL.g.rotation.set(cz < -8 && cz > -24 ? Math.atan2(2.9, 16) : 0, PI, 0); carL.side[1].visible = t < M.win; }
  if (lob && t < M.mon + 1.5) { pose(hec, { t, x: HC[0], z: HC[1], ry: Math.atan2(ME[0] - HC[0], ME[2] - HC[1]), look: cam.position, talk: talk('r1', t), aR: [-1.0 + Math.sin(t * 4) * .2, .2], aL: [-.3, .1], brow: .4 }) }
  if (lob && t > M.car - .5) { carL.g.updateMatrixWorld(true); _p.set(.4, -.14, .25); carL.g.localToWorld(_p); const tk = talk('d1', t);
    pose(dob, { t, x: _p.x, y: _p.y, z: _p.z, ry: 0, sit: 1, look: t > M.win - .2 ? cam.position : undefined, hyAbs: t > M.win - .2 ? undefined : 0, talk: tk, smile: sr(t, Ln.d1.start, Ln.d1.end) * .7, glow: scare ? 1 : 0, noblink: scare, aL: [-.5, .1], aR: [-.5, .1] }) }
  drawMon(t > fr('h3', .3) ? 'g3' : 'g3', sr(t, fr('h3', .45), Ln.h3.end), t);
  scareL(t, scare);
  arms(t, { run: lob ? 0 : .6 });
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)), lob ? (t < M.open + 1 ? .5 : 0) : .7, (scare && t - M.sting < .3) || (t > M.open && t < M.open + .2) ? 1 : 0);
  const eyes = lob ? 0 : .5 + .1 * Math.sin(t * 9.4) * Math.sin(t * 2.1) - .2 * Math.max(0, Math.sin(t * 1.3 + 1)) ** 6;
  Object.assign(O, { title: win(t, M.title, M.title + 2.4, .3, .25), titleY: 380, tint: lob ? 'rgba(200,210,230,.06)' : 'rgba(255,40,40,.12)', black: Math.max(1 - ramp(t, 0, .3), eyes),
    white: (scare && t - M.sting < .09 ? .3 : 0) + (lob ? .8 * (1 - sr(t, M.open, M.open + .7)) : 0), red: (lob ? 0 : .2 + .15 * Math.abs(Math.sin(t * 5.4))) + sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .22, grain: scare ? .17 : .11,
    end: t > M.endcard ? { k: t - M.endcard, q: '¿VOS TE<br>SUBIRÍAS AL<br>AUTO GRIS?', qs: 125, cta: 'COMENTÁ  SÍ  o  NO', nxt: '<i>FIN</i>  ·  Seguime para más historias' } : null });
  overlay(t, O);
}
run([null, P1, P2, P3]);
