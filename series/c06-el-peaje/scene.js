// EL PEAJE — cabina de peaje en la ruta 9, de madrugada, POV de Martín (cobrador). P1/P2/P3 son funciones puras del tiempo.
import { THREE, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, caps, sph, glowSprite, grp, hemi, makeChar, pose, walk, talk, hideAll, rig, phone, phoneScr, LI, ARMP, arms, path, evalPath, setCam, bg, init, overlay, flash, run } from './core.js';
init({ tag: 'EL PEAJE', title: 'EL PEAJE', titleSize: 190, sleeve: 0xe0661c, skin: 0xd8a47f,
  spk: { yo: ['#ffe14d', 'YO', 0], in: ['#8fe3ff', '', 1], cosa: ['#ff4558', 'EL CONDUCTOR', 1], doble: ['#ff8a3d', '¿YO?', 1], tel: ['#7dffb0', 'CENTRAL · RADIO', 1], ramon: ['#c8b0ff', 'DON RAMÓN', 0] } });
// ------------------------------------------------------------------ textures
T.road = tex(512, 128, (g, w, h) => { g.fillStyle = '#2a2c30'; g.fillRect(0, 0, w, h); speck(g, w, h, 4000, .25, '120,120,120'); blot(g, w, h, 10, .15, '0,0,0', 40); g.fillStyle = '#e8e0c0'; g.fillRect(0, 2, w, 4); g.fillRect(0, h - 6, w, 4) }, 40, 2);
T.roadV = tex(128, 512, (g, w, h) => { g.fillStyle = '#2a2c30'; g.fillRect(0, 0, w, h); speck(g, w, h, 4000, .25, '120,120,120'); g.fillStyle = '#e8e0c0'; g.fillRect(w / 2 - 3, 0, 6, h * .45); g.fillRect(4, 0, 4, h); g.fillRect(w - 8, 0, 4, h) }, 1, 30);
T.field = tex(256, 256, (g, w, h) => { g.fillStyle = '#1e2a18'; g.fillRect(0, 0, w, h); speck(g, w, h, 3000, .3, '60,80,40'); blot(g, w, h, 30, .2, '10,15,8', 60) }, 40, 40);
T.conc = tex(256, 256, (g, w, h) => { g.fillStyle = '#9a9a94'; g.fillRect(0, 0, w, h); blot(g, w, h, 20, .15, '40,40,40', 50); speck(g, w, h, 2000, .15) }, 2, 2);
T.stripe = tex(32, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f2f2f2' : '#d0201a'; g.fillRect(0, i * 32, w, 32) } });
T.sign = tex(512, 128, (g, w, h) => { g.fillStyle = '#1a4a8a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#fff'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.fillText('PEAJE · RUTA 9', w / 2, 86) });
T.lane2 = tex(128, 128, (g, w, h) => { g.fillStyle = '#0a8a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 90px Inter'; g.textAlign = 'center'; g.fillText('2', w / 2, 98) });
T.radio = tex(140, 300, (g, w, h) => { g.fillStyle = '#10241a'; g.fillRect(0, 0, w, h); g.fillStyle = '#7dffb0'; g.textAlign = 'center'; g.font = '900 22px Inter'; g.fillText('CENTRAL', w / 2, 90); g.font = '700 16px Inter'; g.fillText('canal 2', w / 2, 118); g.fillStyle = '#c8141f'; g.beginPath(); g.arc(w / 2, 220, 22, 0, 7); g.fill() });
// CCTV monitor (dynamic): the booth seen from above, always empty, no car
const monC = document.createElement('canvas'); monC.width = 320; monC.height = 240; const monX = monC.getContext('2d'); const MON = new THREE.CanvasTexture(monC); MON.colorSpace = THREE.SRGBColorSpace;
function drawMon(t) {
  const g = monX, w = 320, h = 240; g.fillStyle = '#2a302c'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3a403c'; g.beginPath(); g.moveTo(40, h); g.lineTo(130, 40); g.lineTo(230, 40); g.lineTo(300, h); g.fill();
  g.fillStyle = '#c8c8b0'; for (let i = 0; i < 6; i++) g.fillRect(178 + i * 4, 60 + i * 30, 4, 16);
  g.fillStyle = '#6a6a60'; g.fillRect(40, 70, 70, 120); g.fillStyle = '#d8c890'; g.fillRect(80, 92, 26, 50); g.fillStyle = '#4a4a40'; g.fillRect(40, 60, 76, 12);
  g.fillStyle = '#b02018'; g.fillRect(112, 120, 110, 6);
  for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(0,0,0,${.18 + .1 * hash(y + Math.floor(t * 12))})`; g.fillRect(0, y, w, 1) }
  const nb = (t * 40) % h; g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(0, nb, w, 14);
  g.fillStyle = '#e8e8e8'; g.font = '700 16px monospace'; g.fillText('CAM 02 · CARRIL 2', 10, 22); const s = Math.floor(t) % 60; g.fillText(`03:41:${String(s).padStart(2, '0')}`, 200, 230);
  if (Math.floor(t * 2) % 2) { g.fillStyle = '#ff2a2a'; g.beginPath(); g.arc(296, 17, 6, 0, 7); g.fill() }
  MON.needsUpdate = true;
}
// ------------------------------------------------------------------ world: road along X, our lane at z = .6, booth island at z -1.2..-3.4
const W = grp(scene), LZ = .6;
const fld = add(W, new THREE.PlaneGeometry(400, 400), new THREE.MeshLambertMaterial({ map: T.field }), 0, -.03, 0, 2); fld.rotation.x = -PI / 2;
const road = add(W, new THREE.PlaneGeometry(400, 18), new THREE.MeshLambertMaterial({ map: T.road }), 0, .005, 0, 2); road.rotation.x = -PI / 2;
const concM = new THREE.MeshLambertMaterial({ map: T.conc });
box(W, 9, .2, 2.4, concM, 0, .1, -2.3, 3); box(W, 9, .2, 2.4, concM, 0, .1, 4.0, 3);
for (const z of [-1.1, 2.8]) box(W, 9, .21, .12, mat(0xe8c020), 0, .105, z, 0);
// canopy
const CAN = grp(W); box(CAN, 22, .7, 16, mat(0xd8d8d4), 0, 6.2, .5, 1); box(CAN, 22.1, .4, 16.1, mat(0x1a4a8a), 0, 5.8, .5, 0);
const panM = basic(0xffffff); for (const x of [-7, -2.5, 2.5, 7]) for (const z of [-3, .6, 4.2]) box(CAN, 1.6, .03, .6, panM, x, 5.58, z, 0);
for (const x of [-4, 4]) for (const z of [-2.3, 4]) box(CAN, .4, 5.6, .4, mat(0xc8c8c4), x, 2.9, z, 3);
const canL = [[-5, LZ], [3, LZ], [-1, 4], [-1, -3]].map(([x, z]) => { const l = new THREE.PointLight(0xe8f0ff, 0, 18, 1.0); l.position.set(x, 5.3, z); W.add(l); return l });
// lane 3 booth across (dark), signs
{ const b = grp(W); b.position.set(0, .2, 4.0); box(b, 2, 2.6, 1.8, mat(0xc8c4bc), 0, 1.3, 0, 3); box(b, 1.1, .9, .02, basic(0x1a1e22), 0, 1.6, -.91, 0); box(b, 2.2, .15, 2, mat(0x1a4a8a), 0, 2.67, 0, 0) }
{ const sg = add(W, new THREE.PlaneGeometry(3.6, .9), basic(0xffffff, { map: T.sign }), 0, 4.9, 4.95, 0); sg.rotation.y = PI }
{ const p = add(W, new THREE.PlaneGeometry(.7, .7), basic(0xffffff, { map: T.lane2 }), 3.2, 5.0, LZ, 0); p.rotation.y = -PI / 2 }
// barrier ahead of the car (x = 2.6)
box(W, .35, 1.1, .35, mat(0xe8c020), 2.6, .75, -1.25, 1); const BAR = grp(W); BAR.position.set(2.6, 1.15, -1.2);
add(BAR, new THREE.BoxGeometry(.09, .09, 3.6), new THREE.MeshBasicMaterial({ map: T.stripe }), 0, 0, 1.8, 0); const barL = glowSprite(BAR, 0xff2020, .5, 0, .12, 0);
// booth (interior x -1..1, z -1.4..-3.2, floor y = .2)
const BO = grp(W), wallM = mat(0xd8d2c4), trimM = mat(0x1a4a8a);
box(BO, 2.0, .9, .08, wallM, 0, .65, -1.4, 3); box(BO, 2.0, .75, .08, wallM, 0, 2.425, -1.4, 3); for (const s of [-1, 1]) box(BO, .45, .95, .08, wallM, s * .775, 1.575, -1.4, 3);
for (const s of [-1, 1]) { box(BO, .08, .9, 1.8, wallM, s * 1.0, .65, -2.3, 3); box(BO, .08, .6, 1.8, wallM, s * 1.0, 2.5, -2.3, 3); box(BO, .08, 1.1, .12, wallM, s * 1.0, 1.65, -1.46, 3); box(BO, .08, 1.1, .12, wallM, s * 1.0, 1.65, -3.14, 3) }
box(BO, 1.2, 2.6, .08, wallM, -.4, 1.5, -3.2, 3); box(BO, .8, .6, .08, wallM, .6, 2.5, -3.2, 3);
box(BO, 2.2, .15, 2.0, trimM, 0, 2.86, -2.3, 1); box(BO, 2.05, .2, .1, trimM, 0, 1.12, -1.36, 0);
const glassM = new THREE.MeshPhongMaterial({ color: 0x9ab8c8, transparent: true, opacity: .16, specular: 0xffffff, shininess: 90, depthWrite: false });
for (const s of [-1, 1]) { const g = add(BO, new THREE.PlaneGeometry(1.6, 1.1), glassM, s * 1.0, 1.65, -2.3, 0); g.rotation.y = PI / 2 }
const PANE = add(BO, new THREE.PlaneGeometry(1.1, .95), new THREE.MeshPhongMaterial({ color: 0xa8c8d8, transparent: true, opacity: .22, specular: 0xffffff, shininess: 120, depthWrite: false }), 0, 1.575, -1.47, 0);
box(BO, 1.9, .06, .45, mat(0x5a4a3a), 0, 1.08, -1.68, 1); box(BO, .3, .05, .2, mat(0x8a8a8a), .2, 1.13, -1.55, 0);
const MONG = grp(BO); MONG.position.set(-.66, 1.32, -1.78); MONG.rotation.y = PI - .9; box(MONG, .44, .34, .26, mat(0x1a1a1c), 0, 0, -.14, 0); const monS = add(MONG, new THREE.PlaneGeometry(.38, .28), new THREE.MeshBasicMaterial({ map: MON }), 0, 0, .0, 0);
const RAD = grp(BO); RAD.position.set(.84, 1.2, -2.3); box(RAD, .22, .14, .14, mat(0x2a2a2a), 0, 0, 0, 0); { const a = add(RAD, G.cyl, mat(0x111111), .08, .2, 0, 0); a.scale.set(.008, .3, .008) } glowSprite(RAD, 0x40ff80, .12, -.06, .03, .075);
const boL = new THREE.PointLight(0xfff0d0, 0, 6, 1.4); boL.position.set(0, 2.6, -2.3); BO.add(boL); const tube = box(BO, .9, .04, .08, basic(0xffffff), 0, 2.76, -2.3, 0);
box(BO, .5, .06, .5, mat(0x2a2a2a), 0, .75, -2.4, 0); add(BO, new THREE.PlaneGeometry(.35, .45), mat(0xe8e0c8), -.5, 1.9, -3.15, 0);
// stars + dawn sky
const starG = new THREE.BufferGeometry(); { const a = new Float32Array(600 * 3); for (let i = 0; i < 600; i++) { const th = hash(i) * 2 * PI, ph = .1 + hash(i * 2.3) * 1.3; a[i * 3] = Math.cos(th) * Math.cos(ph) * 180; a[i * 3 + 1] = Math.sin(ph) * 180; a[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * 180 } starG.setAttribute('position', new THREE.BufferAttribute(a, 3)) }
const stars = new THREE.Points(starG, new THREE.PointsMaterial({ color: 0xcfe0ff, size: .9, transparent: true, fog: false, depthWrite: false })); scene.add(stars);
const sunG = glowSprite(scene, 0xffa860, 70, -40, 6, -150);
const sun = new THREE.DirectionalLight(0xffd0a0, 0); sun.position.set(-40, 15, -60); scene.add(sun, sun.target);
const moon = new THREE.DirectionalLight(0x8aa8ff, 0); moon.position.set(30, 25, 20); scene.add(moon, moon.target);
// ------------------------------------------------------------------ the grey car (faces +X, driver on the -Z side, towards the booth)
const CAR = grp(W), carM = new THREE.MeshPhongMaterial({ color: 0x6a6e74, shininess: 60, specular: 0x666666 }), chromeM = mat(0xb8bcc0);
box(CAR, 4.4, .62, 1.8, carM, 0, .62, 0, 3); box(CAR, 4.5, .12, 1.84, chromeM, 0, .36, 0, 0); box(CAR, 2.36, .07, 1.66, carM, -.3, 1.56, 0, 1); for (const x of [-1.42, -.3, .82]) for (const z of [-.8, .8]) box(CAR, .1, .62, .06, carM, x, 1.24, z, 0);
const cgM = new THREE.MeshPhongMaterial({ color: 0x5a6a74, transparent: true, opacity: .3, specular: 0xffffff, shininess: 100, depthWrite: false });
const WINF = add(CAR, new THREE.PlaneGeometry(1.0, .5), cgM, .26, 1.25, -.83, 0); WINF.rotation.y = PI; const WINB = add(CAR, new THREE.PlaneGeometry(1.0, .5), cgM, -.86, 1.25, -.83, 0); WINB.rotation.y = PI;
add(CAR, new THREE.PlaneGeometry(1.0, .5), cgM, .26, 1.25, .83, 0); add(CAR, new THREE.PlaneGeometry(1.0, .5), cgM, -.86, 1.25, .83, 0);
{ const ws = add(CAR, new THREE.PlaneGeometry(1.6, .52), cgM, .86, 1.25, 0, 0); ws.rotation.y = PI / 2; const rw = add(CAR, new THREE.PlaneGeometry(1.6, .52), cgM, -1.46, 1.25, 0, 0); rw.rotation.y = -PI / 2 }
box(CAR, 2.3, .05, 1.6, mat(0x1a1a1c), -.3, .93, 0, 0);
for (const x of [-1.4, 1.4]) for (const z of [-.86, .86]) { const w = add(CAR, G.cyl, mat(0x111111), x, .36, z, 1); w.scale.set(.36, .22, .36); w.rotation.x = PI / 2 }
for (const z of [-.6, .6]) box(CAR, .05, .18, .3, basic(0x2a2a24), 2.21, .7, z, 0); for (const z of [-.65, .65]) { box(CAR, .05, .14, .25, basic(0x5a0a0a), -2.21, .7, z, 0); glowSprite(CAR, 0xff2020, .7, -2.3, .7, z) }
const RDOOR = grp(CAR); RDOOR.position.set(-1.4, 0, -.9); box(RDOOR, 1.05, .6, .06, carM, .52, .64, 0, 0); box(RDOOR, .08, .05, .04, chromeM, .85, .8, -.05, 0);
const exhaust = Array.from({ length: 5 }, (_, i) => glowSprite(CAR, 0xb8c0c8, .5 + i * .25, -2.4 - i * .3, .35 + i * .06, .55));
const carIn = new THREE.PointLight(0xa8c0ff, 0, 3, 1.4); carIn.position.set(-.3, 1.3, -.3); CAR.add(carIn);
const driver = makeChar({ skin: 0x4a3c34, shirt: 0x1c1c22, pants: 0x1a1a1a, hair: 0x15151a, style: 'hat', noface: 1, h: .9, seed: 14 }); CAR.add(driver.g);
const COIN = add(driver.A[1].userData.hand, G.cyl, new THREE.MeshPhongMaterial({ color: 0xc8a040, shininess: 100, specular: 0xffe0a0, emissive: 0x302008 }), 0, -.9, 0, 0); COIN.scale.set(.6, .08, .6); COIN.rotation.x = PI / 2;
// the double: same toll-booth jacket as mine (orange with reflective stripes)
const doble = makeChar({ skin: 0xb8ae9c, shirt: 0xe0661c, pants: 0x2a2e38, hair: 0x1c1610, style: 'short', h: .95, seed: 15 });
box(doble.up, .43, .04, .32, basic(0xd8e0d0), 0, .2, 0, 0); box(doble.up, .43, .04, .32, basic(0xd8e0d0), 0, .42, 0, 0);
const ramon = makeChar({ skin: 0xc89a78, shirt: 0xe0661c, pants: 0x2a2e38, hair: 0x2a3a5a, style: 'cap', stache: 1, h: 1.0, seed: 16 });
box(ramon.up, .43, .04, .32, basic(0xd8e0d0), 0, .2, 0, 0);
// ------------------------------------------------------------------ my car, driving home at dawn (x = 300, forward = -Z)
const MC = grp(scene); MC.position.set(300, 0, 0); const inM = mat(0x2a2a2e), seatM = mat(0x3a3430);
const MROAD = add(MC, new THREE.PlaneGeometry(8, 400), new THREE.MeshLambertMaterial({ map: T.roadV }), 1.2, -.02, -150, 2); MROAD.rotation.x = -PI / 2;
for (const s of [-1, 1]) { const f = add(MC, new THREE.PlaneGeometry(200, 400), new THREE.MeshLambertMaterial({ map: T.field }), 1.2 + s * 104, -.04, -150, 2); f.rotation.x = -PI / 2 }
box(MC, 1.9, .35, .5, inM, .45, .72, -.98, 0); box(MC, 1.9, .06, 1.2, inM, .45, 1.66, -.1, 0); box(MC, 1.9, .06, 1.6, inM, .45, 1.66, 1.2, 0);
box(MC, 1.9, .08, .08, inM, .45, 1.6, -1.05, 0); for (const x of [-.48, 1.38]) { const p = box(MC, .07, .9, .07, inM, x, 1.2, -1.15, 0); p.rotation.x = -.45; box(MC, .07, .9, .07, inM, x, 1.2, .55, 0); box(MC, .06, .7, 2.6, mat(0x3a3a40), x, .72, .2, 0) }
box(MC, .55, .5, .12, seatM, .9, 1.05, .35, 0); box(MC, .55, .1, .5, seatM, .9, .7, .1, 0); box(MC, .55, .5, .12, seatM, 0, 1.05, .35, 0);
box(MC, 1.8, .4, .55, seatM, .45, .55, 1.2, 0); box(MC, 1.8, .75, .15, seatM, .45, .95, 1.5, 0); box(MC, 1.9, .5, .06, inM, .45, 1.35, 1.65, 0);
const wheel = add(MC, new THREE.TorusGeometry(.19, .025, 8, 24), mat(0x151515), 0, .85, -.5, 0); wheel.rotation.x = -.35;
box(MC, .24, .08, .03, mat(0x111111), .45, 1.52, -.95, 0);
const POSTS = []; for (let i = 0; i < 12; i++) POSTS.push(box(MC, .12, 1.0, .12, mat(0xe8e8e8), 5.6, .5, 0, 0));
const mcL = new THREE.PointLight(0xffd8b0, 0, 4, 1.5); mcL.position.set(.45, 1.5, .4); MC.add(mcL);
const dbl2 = makeChar({ skin: 0xb8ae9c, shirt: 0xe0661c, pants: 0x2a2e38, hair: 0x1c1610, style: 'short', h: .95, seed: 17 }); box(dbl2.up, .43, .04, .32, basic(0xd8e0d0), 0, .2, 0, 0);
// ------------------------------------------------------------------ environment
const cN = new THREE.Color(0x060910), cDay = new THREE.Color(0x8a90a0);
function env(o) {
  const t = o.t, day = o.day ?? 0; bg.copy(cN).lerp(cDay, day); scene.fog.color.copy(bg); scene.fog.density = o.fogD ?? .018;
  const cv = (o.can ?? 1) * (o.flick && hash(Math.floor(t * 14)) < .35 ? .15 : 1); canL.forEach(l => LI(l, cv * 14)); panM.color.setScalar(cl(.1 + cv, 0, 1));
  LI(boL, (o.booth ?? 1) * 2.2); tube.material.color.setScalar(cl(.1 + (o.booth ?? 1), 0, 1)); LI(carIn, o.carIn ?? 0);
  LI(moon, o.moon ?? .3); hemi.intensity = o.hemi ?? .35; hemi.color.setHex(day ? 0xfff0e0 : 0x8aa0c8); R.toneMappingExposure = o.exp ?? 1.3;
  LI(sun, day * (o.sun ?? 1.6)); sunG.visible = day > .05; sunG.material.opacity = day; stars.material.opacity = 1 - day;
  PANE.position.x = lerp(-1.05, 0, o.pane ?? 0); monS.material.color.setScalar(o.mon ?? 1); drawMon(t);
  barL.material.opacity = .5 + .5 * Math.sin(t * 4);
  const cr = o.car; CAR.visible = !!cr; if (cr) { CAR.position.set(cr.x, 0, LZ); WINF.position.y = 1.25 - (cr.win ?? 0) * .46; RDOOR.rotation.y = (cr.door ?? 0) * 1.1; exhaust.forEach((e, i) => { const k = (t * .6 + i / 5) % 1; e.position.set(-2.4 - k * 1.2, .35 + k * .3, .55); e.material.opacity = (1 - k) * .22 }) }
}
function inCar(t, o) {
  pose(driver, { t, x: .22, z: -.4, ry: PI / 2, sit: 1, ...(o.drv || {}) });
  if (o.dbl) { if (doble.g.parent !== CAR) CAR.add(doble.g); pose(doble, { t, x: -.9, z: -.4, ry: PI / 2, sit: 1, hp: .45, aL: [-.3, 0], aR: [-.3, 0], ...o.dbl }) }
}
const toScene = c => { if (c.g.parent !== scene) scene.add(c.g) };
const ENDQ = (ek, a, b, nxt) => ek > 0 ? { k: ek, q: '¿VOS QUÉ<br>HARÍAS?', a, b, cta: 'COMENTÁ  A  o  B', nxt } : null;
const E = 1.62, CX = -.22; // eye height in booth, car x when stopped (driver at x = 0)
ARMP.coin = t => [[.06, -.3, -.6, -.2, 0, -.3], [-.2, -.62, -.3, 0, 0, 0]];
let K1, K2, K3;
// ================================================================== PARTE 1
function P1(t) {
  const O = { tag: sr(t, 3.2, 3.8) * .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  K1 = K1 || path([[0, [0, E, -1.55], [-6, 1.0, LZ], 62], [3.2, [0, E, -1.6], [-1.2, 1.1, LZ], 60], [Ln.h1.end, [0, E, -2.3], [-.2, 1.1, LZ], 60],
    [Ln.h2.start + 1.5, [.15, E + .05, -2.75], [-.3, 1.0, LZ], 66], [Ln.h2.end - 1.5, [.1, E, -2.6], [-.2, 1.05, LZ], 62], [M.win - .2, [0, E, -2.1], [-.1, 1.2, LZ], 56],
    [M.win + 1.4, [0, E, -1.9], [0, 1.2, .2], 52], [Ln.h3.start + 2.2, [0, E, -1.9], [0, 1.0, -.9], 52], [Ln.h3.end - .5, [0, E, -1.9], [0, 1.0, -.9], 50],
    [Ln.y1.start + .3, [0, E, -1.9], [0, 1.25, .2], 50], [Ln.c1.end, [0, E, -1.85], [0, 1.28, .2], 42], [M.back + 1.2, [-.2, E, -1.6], [-1.15, 1.15, .2], 46],
    [M.sting - .1, [-.2, E, -1.58], [-1.15, 1.18, .2], 40], [M.sting + .25, [-.25, E - .05, -1.5], [-1.15, 1.22, .2], 30], [C.dur, [-.25, E - .05, -1.5], [-1.15, 1.22, .2], 28]]);
  const c = evalPath(K1, t);
  const carX = lerp(-11, CX, 1 - Math.pow(1 - ramp(t, 0, 3.6), 2));
  env({ t, car: { x: carX, win: sr(t, M.win, M.win + 1.3) }, flick: scare, mon: 1, carIn: .5 });
  const hand = win(t, Ln.h3.start + .6, Ln.h3.end + .2, .8, .6), look = t > M.win + .5 && t < M.back + .5;
  inCar(t, { drv: { look: look ? cam.position : null, aL: [-1.3 * hand, .25 + .6 * hand], aR: [-1.0, 0], talk: talk('c1', t) }, dbl: t > M.sting ? { hp: undefined, look: cam.position, glow: .9, eye: 1.15, pupil: .4, noblink: 1 } : { hp: .5 } });
  COIN.visible = hand > .3;
  arms(t, { coin: win(t, Ln.h3.start + 2.0, Ln.h3.end, .4, .5) });
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.4 : 0)), 0, scare && t - M.sting < .3 ? 1 : 0);
  Object.assign(O, { title: win(t, M.title - .1, M.title + 2.4, .3, .25), titleY: 380, tint: 'rgba(60,90,140,.12)', black: 1 - ramp(t, 0, .35),
    white: scare && t - M.sting < .09 ? .3 : 0, red: sr(t, M.sting - .1, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.4)) * .25,
    end: ENDQ(t - M.endcard, 'LEVANTÁS LA BARRERA', 'NO LA LEVANTÁS', 'Lo que pasó después: <i>PARTE 2</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 2
function P2(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  K2 = K2 || path([[0, [0, E, -2.3], [-.2, 1.2, LZ], 46], [Ln.h1.end, [.1, E, -2.4], [-.5, 1.2, LZ], 52], [Ln.g1.start, [.1, E, -2.4], [-.3, 1.15, LZ], 54],
    [Ln.g2.end, [0, E, -2.4], [-.3, 1.15, LZ], 54], [M.mon + .9, [-.15, E - .05, -2.25], [-.66, 1.32, -1.78], 40], [Ln.h3.end - .3, [-.2, E - .05, -2.15], [-.66, 1.32, -1.78], 34],
    [M.door + .8, [-.1, E, -2.3], [-1.3, 1.1, LZ], 52], [Ln.h4.end - 1.5, [0, E, -2.3], [-.4, 1.4, -.5], 50], [Ln.c1.start, [0, E, -2.25], [-.1, 1.5, -.9], 46],
    [M.sting, [0, E, -2.2], [-.1, 1.55, -.9], 40], [M.sting + .25, [0, E - .05, -2.0], [-.1, 1.6, -.9], 28], [C.dur, [0, E - .05, -2.0], [-.1, 1.6, -.9], 26]]);
  const c = evalPath(K2, t);
  const out = t > M.door + 1.2;
  env({ t, car: { x: CX, win: 1, door: sr(t, M.door, M.door + 1.0) * (1 - sr(t, M.door + 2.6, M.door + 3.4)) }, flick: scare, mon: 1 });
  inCar(t, { drv: { hyAbs: 0, aL: [-1.0, 0], aR: [-1.0, 0] }, dbl: out ? null : { hp: .5 } });
  COIN.visible = false;
  if (out) { toScene(doble); const pts = [[M.door + 1.2, -1.15 + CX, LZ - 1.2], [M.door + 2.6, -1.0 + CX, LZ - 1.25], [Ln.h4.end, -.1, LZ - 1.45]];
    walk(doble, t, pts, { ryEnd: PI, hp: .35, still: { look: cam.position, hp: undefined, glow: t > Ln.c1.start ? .8 : 0, eye: t > M.sting ? 1.2 : 1, pupil: t > M.sting ? .4 : 1, noblink: 1, smile: t > Ln.c1.start ? .4 : 0, talk: talk('c1', t) } }) }
  arms(t, { phone: win(t, M.call + .1, Ln.g2.end + .4, .5, .5) });
  phoneScr.material.map = T.radio; phoneScr.material.color.setHex(0xffffff); phoneScr.material.needsUpdate = true;
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.4 : 0)), 0, scare && t - M.sting < .3 ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: 'rgba(60,90,140,.12)', black: 1 - ramp(t, 0, .3), white: scare && t - M.sting < .09 ? .3 : 0,
    red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .25,
    alert: { k: Math.min(ramp(t, Ln.h2.start, Ln.h2.start + .4), 1 - ramp(t, Ln.g2.end + .2, Ln.g2.end + .6)), buzz: t < Ln.g1.start ? 1 : 0, kk: 'RADIO', m: 'CENTRAL PEAJES', s: t > Ln.g1.start ? 'Canal 2 · en línea' : 'Llamando…', col: ['#2a8a5a', '#145a34'] },
    end: ENDQ(t - M.endcard, 'TRABÁS LA PUERTA', 'SALÍS CORRIENDO', 'El final: <i>PARTE 3</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 3
function P3(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  const night = t < M.day, dark = t >= M.dark && t < M.back, day = t >= M.day && t < M.drive, drive = t >= M.drive;
  let c;
  if (night) { K3 = K3 || path([[0, [0, E, -2.2], [-.1, 1.5, -.9], 34], [Ln.h1.end, [0, E, -2.3], [-.1, 1.45, -.9], 40], [M.back, [0, E, -2.3], [-.1, 1.4, -.9], 44], [M.back + 1.5, [0, E, -2.35], [-.6, 1.2, LZ], 54], [M.day, [0, E, -2.35], [-1.2, 1.2, LZ], 56]]); c = evalPath(K3, t) }
  else if (day) { const k = sr(t, M.day, M.day + 2.5); c = { p: [lerp(0, -.1, k), E, lerp(-2.0, -2.1, k)], yaw: lerp(0, -.15, k), pitch: -.02, fov: lerp(56, 46, sr(t, Ln.r1.start, Ln.r1.end)) } }
  else { const tk = sr(t, M.turn - .2, M.turn + .9); c = { p: [300 + tk * .15, 1.15, lerp(0, .05, tk)], yaw: lerp(PI, PI + PI * .86, tk), pitch: lerp(-.04, -.12, tk), fov: lerp(62, 46, tk) - (t > M.sting ? 12 * sr(t, M.sting, M.sting + .3) : 0) } }
  if (night) {
    env({ t, can: dark ? 0 : 1, booth: dark ? 0 : 1, flick: t > M.back && t < M.back + .4, car: dark || t > M.back ? null : { x: CX, win: 1 }, pane: 1, mon: 1, moon: dark ? .05 : .3, hemi: dark ? .05 : .35, exp: dark ? 1.0 : 1.3 });
    if (t < M.back) { toScene(doble); const kn = [3.1, 3.7, 4.3].reduce((a, k) => Math.max(a, win(t, k - .12, k + .12, .1, .12)), 0);
      pose(doble, { t, x: -.1, z: LZ - 1.45, ry: PI, look: cam.position, glow: dark ? 1 : .5, eye: 1.15, pupil: .5, noblink: 1, aR: [-1.7 - kn * .25, -.1], smile: .3 }) }
    if (!dark && t < M.back) inCar(t, { drv: { hyAbs: 0 } });
  } else if (day) {
    env({ t, day: 1, can: 0, booth: .4, car: null, pane: 1, mon: 1, hemi: .9, moon: 0, exp: 1.1, fogD: .008 });
    pose(ramon, { t, x: .6, z: -3.35, y: .2, ry: 0, look: cam.position, talk: talk('r1', t), brow: .3, aL: [-.5, .1], aR: [-.2, .05], smile: t < Ln.r1.start + 3 ? .4 : 0 });
  } else {
    env({ t, day: .75, can: 0, booth: 0, car: null, hemi: .8, moon: 0, exp: 1.15, fogD: .01, sun: 1.4 });
    LI(mcL, t > M.turn ? .8 : .3); MROAD.material.map.offset.y = -t * 1.2;
    POSTS.forEach((p, i) => { p.position.z = ((i * 18 + t * 24) % 216) - 200 });
    pose(dbl2, { t, x: 300.45, y: -.12, z: 1.1, ry: PI, sit: 1, look: t > M.turn ? cam.position : null, hp: t > M.turn ? undefined : .5, glow: t > M.turn + .5 ? .9 : 0, eye: t > M.sting ? 1.2 : 1, pupil: .5, noblink: 1, smile: t > Ln.c1.start ? .35 : 0, aL: [-.6, 0], aR: [-.6, 0] });
  }
  arms(t, drive ? { wheel: 1 - sr(t, M.turn, M.turn + .5) } : {});
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)) * (drive ? 1.4 : 1), 0, (scare && t - M.sting < .3) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: day || drive ? 'rgba(255,200,160,.08)' : 'rgba(60,90,140,.12)', grain: scare ? .17 : .11,
    black: Math.max(1 - ramp(t, 0, .3), dark ? .55 : 0, win(t, M.day - .3, M.day + .3, .25, .3), win(t, M.drive - .3, M.drive + .3, .25, .3)), white: scare && t - M.sting < .09 ? .3 : 0,
    red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .22,
    end: t > M.endcard ? { k: t - M.endcard, q: '¿VOS LE<br>HUBIERAS LEVANTADO<br>LA BARRERA?', qs: 108, cta: 'COMENTÁ  SÍ  o  NO', nxt: '<i>FIN</i>  ·  Seguime para más historias' } : null });
  overlay(t, O);
}
run([null, P1, P2, P3]);
