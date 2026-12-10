// EL SERENO — obra en construcción de 7 pisos, de noche. POV de Diego (sereno, primera noche). P1/P2/P3 son funciones puras del tiempo.
import { THREE, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, caps, sph, glowSprite, grp, hemi, makeChar, pose, walk, talk, hideAll, rig, LI, ARMP, arms, path, evalPath, setCam, bg, init, overlay, flash, run } from './core.js';
init({ tag: 'EL SERENO', title: 'EL SERENO', titleSize: 170, sleeve: 0x22304a, skin: 0xc8946c,
  spk: { yo: ['#ffe14d', 'DIEGO', 0], in: ['#8fe3ff', '', 1], rub: ['#7dffb0', 'RUBEN · WALKIE', 1], cen: ['#c8b0ff', 'CENTRAL · WALKIE', 1], cosa: ['#ff4a3a', 'RUBEN · WALKIE', 1] } });
// ------------------------------------------------------------------ textures
T.conc = tex(256, 256, (g, w, h) => { g.fillStyle = '#8e8c86'; g.fillRect(0, 0, w, h); blot(g, w, h, 24, .22, '40,38,34', 60); speck(g, w, h, 4000, .2, '30,30,30'); speck(g, w, h, 1500, .15, '200,200,190') }, 2, 1);
T.dirt = tex(256, 256, (g, w, h) => { g.fillStyle = '#4a3e32'; g.fillRect(0, 0, w, h); speck(g, w, h, 7000, .35, '20,15,10'); blot(g, w, h, 18, .25, '15,12,8', 70); speck(g, w, h, 1200, .2, '140,130,110') }, 12, 12);
T.grass = tex(256, 256, (g, w, h) => { g.fillStyle = '#2e3a22'; g.fillRect(0, 0, w, h); speck(g, w, h, 7000, .35, '15,22,8'); speck(g, w, h, 2500, .25, '90,110,60'); blot(g, w, h, 10, .2, '40,35,20', 70) }, 10, 10);
T.brick = tex(256, 256, (g, w, h) => { g.fillStyle = '#5a4a40'; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) { g.fillStyle = `rgb(${150 + Math.random() * 40},${70 + Math.random() * 25},${45 + Math.random() * 20})`; g.fillRect(c * 32 + (r % 2) * 16 + 1, r * 16 + 1, 30, 14) } speck(g, w, h, 1500, .2) }, 4, 2);
T.chapa = tex(128, 128, (g, w, h) => { for (let x = 0; x < w; x++) { const v = 70 + 40 * Math.sin(x / w * 16 * PI); g.fillStyle = `rgb(${v},${v + 4},${v + 8})`; g.fillRect(x, 0, 1, h) } blot(g, w, h, 8, .3, '90,50,20', 30) }, 8, 1);
T.medi = tex(256, 512, (g, w, h) => { g.fillStyle = '#6a6460'; g.fillRect(0, 0, w, h); blot(g, w, h, 40, .25, '30,28,26', 80); speck(g, w, h, 3000, .2); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(20,18,16,.3)'; g.fillRect(Math.random() * w, 0, 3 + Math.random() * 8, h) } }, 2, 1);
T.city = tex(256, 512, (g, w, h) => { g.fillStyle = '#10141c'; g.fillRect(0, 0, w, h); for (let y = 10; y < h; y += 22) for (let x = 8; x < w; x += 20) { const r = Math.random(); g.fillStyle = r < .22 ? `rgba(255,${190 + Math.random() * 40},${110 + Math.random() * 60},.95)` : r < .3 ? 'rgba(160,200,255,.8)' : 'rgba(40,46,60,1)'; g.fillRect(x, y, 11, 13) } }, 1, 1);
T.stripe = tex(256, 16, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#e8e8e0' : '#c8201a'; g.fillRect(i * 16, 0, 16, h) } }, 6, 1);
T.sign = tex(512, 320, (g, w, h) => { g.fillStyle = '#f2f0e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8141f'; g.fillRect(0, 0, w, 120); g.fillStyle = '#fff'; g.font = '900 96px Inter'; g.textAlign = 'center'; g.fillText('SE VENDE', w / 2, 96); g.fillStyle = '#222'; g.font = '900 54px Inter'; g.fillText('TERRENO', w / 2, 200); g.font = '700 40px Inter'; g.fillText('099 000 000', w / 2, 270); blot(g, w, h, 14, .25, '90,70,40', 60) });
T.obra = tex(512, 300, (g, w, h) => { g.fillStyle = '#1a3a6a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.fillText('OBRA EN CURSO', w / 2, 90); g.font = '700 34px Inter'; g.fillText('Permiso de construcción', w / 2, 150); g.fillText('Reinicio de obra: 2026', w / 2, 200); g.fillStyle = '#f2c020'; g.fillRect(40, 236, w - 80, 26); blot(g, w, h, 10, .2, '0,0,0', 60) });
T.book = tex(512, 640, (g, w, h) => { g.fillStyle = '#e8dfc8'; g.fillRect(0, 0, w, h); blot(g, w, h, 16, .18, '120,90,40', 90); g.strokeStyle = 'rgba(60,90,160,.35)'; for (let y = 120; y < h; y += 46) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20, y); g.stroke() } g.strokeStyle = 'rgba(200,40,40,.5)'; g.beginPath(); g.moveTo(130, 0); g.lineTo(130, h); g.stroke();
  g.fillStyle = '#222'; g.font = '900 40px Inter'; g.textAlign = 'center'; g.fillText('LIBRO DE GUARDIA', w / 2, 70); g.textAlign = 'left';
  const rows = [['14/03/06', 'Turno noche. Sin novedad.'], ['15/03/06', 'Turno noche. Sin novedad.'], ['16/03/06', 'Se paró la obra.'], ['17/03/06', 'Turno noche. Faltan 6.'], ['18/03/06', 'Turno noche. Faltan 6.']];
  g.font = 'italic 700 26px Inter'; rows.forEach((r, i) => { g.fillStyle = 'rgba(40,40,70,.75)'; g.fillText(r[0], 22, 112 + i * 46); g.fillText(r[1], 140, 112 + i * 46) });
  g.fillStyle = '#0a1a6a'; g.font = 'italic 900 30px Inter'; g.fillText('10/12/26', 14, 112 + 6 * 46 + 4); g.font = 'italic 900 40px Inter'; g.fillText('Turno noche.', 142, 112 + 6 * 46 + 6); g.fillStyle = '#b0101a'; g.font = 'italic 900 58px Inter'; g.fillText('FALTA UNO.', 140, 112 + 8 * 46 + 4) });
const concM = new THREE.MeshLambertMaterial({ map: T.conc }), steelM = mat(0x3a3e44), rustM = mat(0x6a4a30), woodM = mat(0x5a4030);
// ------------------------------------------------------------------ ground, lot, neighbours
{ const g = add(scene, new THREE.PlaneGeometry(60, 60), new THREE.MeshLambertMaterial({ map: T.dirt }), 0, 0, 6, 2); g.rotation.x = -PI / 2;
  const gr = add(scene, new THREE.PlaneGeometry(26, 44), new THREE.MeshLambertMaterial({ map: T.grass }), 23, .01, 4, 2); gr.rotation.x = -PI / 2;
  const st = add(scene, new THREE.PlaneGeometry(300, 14), mat(0x1c1e22), 0, .02, 34, 2); st.rotation.x = -PI / 2;
  const far = add(scene, new THREE.PlaneGeometry(400, 400), mat(0x14161a), 0, -.02, 0, 0); far.rotation.x = -PI / 2 }
// left: blind wall of a tall building (medianera)
box(scene, 1, 34, 40, new THREE.MeshLambertMaterial({ map: T.medi }), -11, 17, -2, 2);
// back: fence of corrugated sheets + right: wire fence to the vacant lot
for (let i = 0; i < 6; i++) box(scene, 4, 2.4, .05, new THREE.MeshLambertMaterial({ map: T.chapa }), -8 + i * 4, 1.2, -10, 2);
for (let z = -9; z <= 27; z += 2.5) { const p = add(scene, G.cyl, steelM, 10, .9, z, 0); p.scale.set(.04, 1.8, .04) }
for (const y of [.5, 1.1, 1.7]) box(scene, .015, .015, 36, steelM, 10, y, 9, 0);
// vacant lot: weeds, sign, rubble
for (let i = 0; i < 140; i++) { const x = 11 + hash(i) * 22, z = -12 + hash(i + 50) * 30, hh = .3 + hash(i + 9) * .9; const c = add(scene, new THREE.ConeGeometry(.12 + hash(i + 3) * .2, hh, 5), mat(hash(i + 7) > .5 ? 0x3a4a26 : 0x4a4a2a), x, hh / 2, z, 0); c.rotation.z = (hash(i + 11) - .5) * .4 }
{ const s = grp(scene); s.position.set(15.5, 0, 9); s.rotation.y = -PI / 2 - .25; add(s, new THREE.PlaneGeometry(2.4, 1.5), new THREE.MeshLambertMaterial({ map: T.sign, side: THREE.DoubleSide }), 0, 2.1, 0, 0); for (const x of [-.9, .9]) box(s, .08, 2.1, .08, woodM, x, 1.05, -.05, 0) }
for (let i = 0; i < 8; i++) box(scene, .5 + hash(i) * .8, .2 + hash(i + 1) * .3, .4 + hash(i + 2) * .6, mat(0x5a5650), 13 + hash(i + 3) * 8, .15, 2 + hash(i + 4) * 8, 0);
// far building beyond the vacant lot + city ring
box(scene, 14, 16, 18, new THREE.MeshLambertMaterial({ map: T.city, emissive: 0xffffff, emissiveMap: T.city, emissiveIntensity: .35 }), 72, 8, -10, 0);
const cityM = new THREE.MeshBasicMaterial({ map: T.city, fog: false });
for (let i = 0; i < 28; i++) { const a = PI * .15 + i / 28 * PI * 1.7 + hash(i) * .1, r = 95 + hash(i + 2) * 30, h = 16 + hash(i + 4) * 40, w = 10 + hash(i + 6) * 12; const b = add(scene, new THREE.BoxGeometry(w, h, w), cityM, Math.sin(a) * r, h / 2, -Math.cos(a) * r + 6, 0); b.rotation.y = -a }
// street lamps along the street (z = 25), sodium
for (const x of [-14, 6, 26]) { const p = add(scene, G.cyl, steelM, x, 3.5, 30, 0); p.scale.set(.08, 7, .08); box(scene, .3, .12, 1.4, steelM, x, 7, 29.4, 0); glowSprite(scene, 0xffa040, 2.2, x, 6.9, 28.8); const l = new THREE.PointLight(0xffa050, 6, 22, 1.2); l.position.set(x, 6.7, 28.8); scene.add(l) }
{ const l = new THREE.PointLight(0xffa050, 5, 20, 1.2); l.position.set(18, 6, 12); scene.add(l); glowSprite(scene, 0xffa040, 2.0, 18, 6.2, 12); const p = add(scene, G.cyl, steelM, 18, 3, 12.6, 0); p.scale.set(.08, 6.2, .08) }
// sky
const sky = add(scene, new THREE.SphereGeometry(170, 24, 12), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, vertexColors: true }), 0, 0, 10, 0);
{ const g = sky.geometry, n = g.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const y = cl(g.attributes.position.getY(i) / 170); const k = Math.pow(1 - y, 3); col[i * 3] = .02 + .16 * k; col[i * 3 + 1] = .03 + .08 * k; col[i * 3 + 2] = .07 + .07 * k } g.setAttribute('color', new THREE.BufferAttribute(col, 3)) }
const moon = new THREE.DirectionalLight(0x8aa0d0, .5); moon.position.set(-20, 40, 30); scene.add(moon);
// ------------------------------------------------------------------ the building: x -6..6, z -4..4, pisos 0..6, azotea at 7
const FH = 2.9, B = grp(scene), TOP = 7 * FH;
for (let n = 0; n <= 7; n++) box(B, 12.6, .26, 8.6, concM, 0, n * FH, 0, 3);
for (const x of [-6, -2, 2, 6]) for (const z of [-4, 0, 4]) { box(B, .4, TOP, .4, concM, x, TOP / 2, z, 3); for (const dx of [-.12, .12]) { const r = add(B, G.cyl, rustM, x + dx, TOP + .5, z, 0); r.scale.set(.015, 1.0, .015) } }
const brM = new THREE.MeshLambertMaterial({ map: T.brick });
for (let n = 0; n < 2; n++) { box(B, 12, FH - .26, .18, brM, 0, n * FH + FH / 2, -3.9, 2); box(B, .18, FH - .26, 7.6, brM, -5.9, n * FH + FH / 2, 0, 2) }
box(B, 4, 1.4, .18, brM, -3.9, 3 * FH + .7, -3.9, 2);
const railM = new THREE.MeshLambertMaterial({ map: T.stripe });
for (let n = 1; n <= 7; n++) { box(B, 12.4, .06, .06, railM, 0, n * FH + 1.05, 4.2, 0); for (const x of [-5.6, -2.5, .6, 3.6]) box(B, .04, 1.05, .04, steelM, x, n * FH + .55, 4.2, 0) }
for (let n = 1; n < 6; n++) { box(B, 1.2, .5, .8, mat(0x6a6660), -3 + hash(n) * 6, n * FH + .38, -2 + hash(n + 9) * 2, 0); box(B, .9, .25, 1.4, woodM, 1 + hash(n + 3) * 3, n * FH + .25, -1.5, 0) }
// work lamps: one per piso (0..6)
const LAMP = [];
for (let n = 0; n <= 6; n++) { const x = [-3.4, 2.6, -.8, 3.8, -2.2, 1.2, -4.0][n], z = .5 + hash(n + 20) * 2.2, y = n * FH + 2.25;
  const cbl = add(B, G.cyl, mat(0x111111), x, y + .3, z, 0); cbl.scale.set(.008, .6, .008);
  const bulb = sph(B, .07, basic(0xfff0c8), x, y, z, 0); const g = glowSprite(B, 0xffb860, 2.6, x, y, z); const l = new THREE.PointLight(0xffb060, 0, 11, 1.25); l.position.set(x, y - .1, z); B.add(l); LAMP.push({ bulb, g, l }) }
function lamps(v, flick = 0, t = 0) { LAMP.forEach((L, n) => { let k = v[n] ?? 0; if (flick && k > 0 && hash(Math.floor(t * 14) + n * 7) < .25) k *= .3; LI(L.l, 6.0 * k); L.bulb.visible = k > .05; L.g.material.opacity = .9 * k }) }
add(scene, new THREE.PlaneGeometry(3, 1.75), new THREE.MeshLambertMaterial({ map: T.obra }), -4, 2.6, -9.9, 0);
// ground props: sand pile, bricks, mixer, rebar
{ add(scene, new THREE.ConeGeometry(2.2, 1.3, 16), mat(0x8a7a5a), -5, .65, 9, 2); box(scene, 1.2, .9, 1.0, brM, -7.5, .45, 12, 3); box(scene, 1.2, .9, 1.0, brM, -7.5, .45, 13.3, 3);
  const mx = grp(scene); mx.position.set(-1.5, 0, 10.5); const dr = add(mx, new THREE.CylinderGeometry(.45, .7, 1.1, 16), mat(0xd85a1a), 0, 1.1, 0, 1); dr.rotation.z = .7; box(mx, 1.2, .5, .1, steelM, 0, .5, 0, 0);
  for (let i = 0; i < 9; i++) { const r = add(scene, G.cyl, rustM, 2 + i * .1, .08, 8, 0); r.scale.set(.012, 6, .012); r.rotation.z = PI / 2 } }
// ------------------------------------------------------------------ hoist (montacargas) at x=7.45, z=1.4
const HX = 8.3, HZ = 1.6;
for (const dx of [-.8, .8]) for (const dz of [-.8, .8]) { const p = add(scene, G.cyl, mat(0x6a6a30), HX + dx, TOP / 2 + .8, HZ + dz, 0); p.scale.set(.05, TOP + 1.6, .05) }
for (let y = 1; y < TOP + 1; y += 1.45) box(scene, .03, .03, 1.6, mat(0x6a6a30), HX + .8, y, HZ, 0);
const CAGE = grp(scene); CAGE.position.set(HX, 0, HZ);
{ const cm = mat(0x7a7a3a); box(CAGE, 1.5, .08, 1.5, mat(0x4a4a40), 0, .04, 0, 2); box(CAGE, 1.5, .08, 1.5, cm, 0, 2.2, 0, 0);
  for (const dx of [-.73, .73]) for (const dz of [-.73, .73]) box(CAGE, .05, 2.2, .05, cm, dx, 1.1, dz, 0);
  for (let i = 0; i < 9; i++) { box(CAGE, .02, 2.2, .02, cm, .73, 1.1, -.7 + i * .17, 0); box(CAGE, .02, 2.2, .02, cm, -.7 + i * .17, 1.1, -.73, 0) } }
const GATE = grp(CAGE); GATE.position.set(0, 0, .74); for (let i = 0; i < 9; i++) box(GATE, .02, 2.1, .02, mat(0x8a8a40), -.68 + i * .17, 1.1, 0, 0); box(GATE, 1.45, .05, .03, mat(0x8a8a40), 0, 1.1, 0, 0);
const BEAC = sph(CAGE, .06, basic(0xff2a1a), .6, 2.32, .6, 0), BEACG = glowSprite(CAGE, 0xff3020, 1.3, .6, 2.32, .6); const BEACL = new THREE.PointLight(0xff3020, 0, 6, 1.4); BEACL.position.set(0, 1.9, .4); CAGE.add(BEACL); const CGL = new THREE.PointLight(0xdfe8ff, 0, 5, 1.2); CGL.position.set(0, 2.0, 1.0); CAGE.add(CGL);
// inside the cage (P3): old helmet + log book on cement bags
const INS = grp(CAGE); { box(INS, .7, .36, .5, mat(0xc8c0a8), -.2, .26, -.25, 0); box(INS, .66, .2, .46, mat(0xbab29a), -.2, .54, -.25, 0);
  const bk = add(INS, new THREE.PlaneGeometry(.42, .52), new THREE.MeshLambertMaterial({ map: T.book, emissive: 0x302820 }), -.2, .665, -.25, 0); bk.rotation.x = -PI / 2; bk.rotation.z = .2; box(INS, .44, .03, .54, mat(0x3a2a1a), -.2, .645, -.25, 0);
  const hm = add(INS, new THREE.SphereGeometry(.17, 16, 8, 0, 2 * PI, 0, PI / 2), mat(0xc8a018), .35, .1, .2, 0); hm.scale.set(1, .85, 1.1); const hb = add(INS, G.cyl, mat(0xb08a10), .35, .1, .2, 0); hb.scale.set(.2, .015, .22) }
// ------------------------------------------------------------------ garita: x 1.9..4.1, z 16..18, window on the front (z=16)
const GA = grp(scene), GX = 3.4, GZ = 22;
{ const wm = mat(0xb8b4a8), th = .08;
  box(GA, 2.2, .1, 2.0, mat(0x5a5048), GX, .05, GZ, 2); box(GA, 2.36, .1, 2.2, mat(0x3a4048), GX, 2.62, GZ, 0);
  box(GA, 2.2, 2.6, th, wm, GX, 1.3, GZ + 1, 2); box(GA, th, 2.6, 2.0, wm, GX - 1.1, 1.3, GZ, 2); box(GA, th, 2.6, .9, wm, GX + 1.1, 1.3, GZ - .55, 2);
  box(GA, 2.2, .85, th, wm, GX, .425, GZ - 1, 2); box(GA, 2.2, .18, th, wm, GX, 2.5, GZ - 1, 0); box(GA, .1, 1.6, th, wm, GX - 1.05, 1.65, GZ - 1, 0); box(GA, .1, 1.6, th, wm, GX + 1.05, 1.65, GZ - 1, 0); 
  box(GA, 2.0, .05, .6, woodM, GX, .85, GZ - .65, 0);
  box(GA, .26, .14, .2, mat(0x1a1a1a), GX - .6, .94, GZ - .7, 0); const tm = add(GA, G.cyl, mat(0x2a5a3a), GX + .7, 1.02, GZ - .7, 0); tm.scale.set(.05, .3, .05);
  box(GA, .34, .03, .44, mat(0x2a2a5a), GX + .15, .89, GZ - .6, 0); box(GA, .16, .22, .08, mat(0x3a3a3a), GX + 1.05, 1.5, GZ - .2, 0) }
const GL = new THREE.PointLight(0xffc890, 0, 6, 1.4); GL.position.set(GX, 2.35, GZ - .1); scene.add(GL); const GLB = sph(scene, .05, basic(0xfff0d0), GX, 2.4, GZ - .1, 0);
// reflector on a pole next to the garita
const RX = 5.8, RY = 4.3, RZ = 20.2;
{ const p = add(scene, G.cyl, steelM, RX, RY / 2, RZ, 0); p.scale.set(.07, RY, .07) }
const RH = grp(scene); RH.position.set(RX, RY, RZ); box(RH, .5, .4, .25, mat(0x2a2a2a), 0, 0, 0, 0);
const RG = glowSprite(scene, 0xe8f0ff, 3.5, RX, RY, RZ - .2);
const RF = new THREE.SpotLight(0xf0f4ff, 0, 60, .3, .45, 1.0); RF.position.set(RX, RY, RZ - .2); scene.add(RF, RF.target);
const BEAM = add(scene, new THREE.CylinderGeometry(.18, 1, 1, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xcfdcff, transparent: true, opacity: .06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), 0, 0, 0, 0);
const _a = V(0, 0, 0), _b = V(0, 0, 0), _u = V(0, 1, 0);
function reflector(k, tgt, ang = .3) {
  LI(RF, 34 * k); RF.angle = ang; RF.target.position.set(...tgt); RG.material.opacity = k; RG.visible = k > .01; BEAM.visible = k > .01;
  _a.set(RX, RY, RZ - .2); _b.set(...tgt); const d = _b.clone().sub(_a), L = d.length() * .95; BEAM.position.copy(_a).addScaledVector(d, .475); BEAM.scale.set(Math.tan(ang) * L * .85, L, Math.tan(ang) * L * .85); BEAM.quaternion.setFromUnitVectors(_u, d.normalize().negate()); BEAM.material.opacity = .022 * k }
// ------------------------------------------------------------------ figures (cuadrilla) with helmets
const FIG = [], HELM = [0xd8b020, 0xe8e8e0, 0xd86a18, 0xd8b020, 0xe8e8e0, 0xd8b020, 0xd86a18];
for (let i = 0; i < 8; i++) { const c = makeChar({ skin: 0x2a241e, shirt: [0x2a3a50, 0x34383a, 0x3a4250, 0x2a3040][i % 4], pants: 0x22242a, hair: 0x1a1410, style: 'short', noface: 1, seed: 80 + i, h: .98 + hash(i) * .06 });
  const hm = add(c.head, new THREE.SphereGeometry(.235, 18, 9, 0, 2 * PI, 0, PI / 2), mat(HELM[i % 7]), 0, .22, -.01, 1); hm.scale.set(1, .9, 1.1); const br = add(c.head, G.cyl, mat(HELM[i % 7]), 0, .23, .04, 0); br.scale.set(.25, .012, .3); FIG.push(c) }
const FX = [null, -4.4, 1.6, -1.2, 4.2, -3.0, .4, 3.1];  // x of the figure on piso n (n = 1..7, 7 = azotea)
function crew(t, o = {}) { for (let n = 1; n <= 7; n++) { const c = FIG[n - 1]; if (o.skip && o.skip.includes(n)) { c.g.visible = false; continue }
  pose(c, { t, x: FX[n], y: n * FH + .13, z: 3.75, ry: o.face ? 0 : PI, hyAbs: o.face ? (o.lookCam ? cl(Math.atan2(cam.position.x - FX[n], cam.position.z - 3.75), -1, 1) : 0) : PI * (o.turn ?? 0) * (1 + .04 * Math.sin(n)), hp: o.face ? -.15 : 0, noblink: 1, glow: o.glow ?? 0, lean: .02 });
  c.eyes.forEach(e => { e.visible = !!o.eyes; e.userData.p.visible = !(o.glow > .5) }) } }
const cageFig = FIG[7];
// ------------------------------------------------------------------ walkie in hand
const WK = grp(rig); { box(WK, .055, .12, .03, mat(0x1a1c1e), 0, 0, 0, 0); const an = add(WK, G.cyl, mat(0x111111), .015, .1, 0, 0); an.scale.set(.006, .09, .006); box(WK, .04, .03, .004, basic(0x5aff9a), 0, .03, .017, 0) }
const WKL = glowSprite(WK, 0x5aff9a, .05, .0, .03, .02);
ARMP.walkie = t => [[.1, -.21, -.36, .55, 0, .15], [-.2, -.62, -.3, 0, 0, 0]];
ARMP.sw = t => [[.24, -.12, -.48, .1, 0, -.5], [-.2, -.62, -.3, 0, 0, 0]];
function walkie(w, t, talking = 0) { WK.visible = w > .3; WK.position.set(lerp(.2, .1, w), lerp(-.62, -.15, w), lerp(-.3, -.37, w)); WK.rotation.set(.15, -.15, .1); WKL.material.opacity = talking ? .9 : .25 }
// ------------------------------------------------------------------ environment
const cN = new THREE.Color(0x0b1220);
function env(o) {
  const t = o.t; bg.copy(cN); scene.fog.color.setHex(0x101824); scene.fog.density = o.fogD ?? .009; R.toneMappingExposure = o.exp ?? 1.45;
  hemi.intensity = o.hemi ?? .26; hemi.color.setHex(0x8aa2d8); hemi.groundColor.setHex(0x3a3028); moon.intensity = o.moon ?? .45;
  let g = o.garita ?? 1; if (o.gflick && hash(Math.floor(t * 16)) < .45) g *= .15; LI(GL, 2.2 * g); GLB.visible = g > .1;
  CAGE.position.y = o.cage ?? 0; GATE.position.x = o.gate ?? 0; INS.visible = !!o.ins;
  const bk = o.beacon ?? 1, bon = (Math.floor(t * 2.2) % 2) == 0; BEAC.visible = bon && bk > 0; BEACG.material.opacity = bon ? .9 * bk : 0; LI(BEACL, bon ? 1.5 * bk : 0); LI(CGL, (o.cgl ?? 0) * (hash(Math.floor(t * 18)) < .3 ? .3 : 1));
  lamps(o.lamps || [], o.lflick, t); reflector(o.ref ?? 0, o.refT || [0, 8, 4], o.refA ?? .3);
  LI(flash, o.flash ?? 0);
}
const ENDQ = (ek, a, b, nxt) => ek > 0 ? { k: ek, q: '¿VOS QUÉ<br>HARÍAS?', a, b, cta: 'COMENTÁ  A  o  B', nxt } : null;
const fr = (id, k) => lerp(Ln[id].start, Ln[id].end, k);
const GIN = [GX - .15, 1.6, GZ - .55];   // inside the garita, near the window
const pisoY = n => n * FH + 1.2;
let K1, K2, K3;
// ================================================================== PARTE 1
function P1(t) {
  const O = { tag: sr(t, 3.4, 4.0) * .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.2;
  const BC = [0, 10, 0], P6 = [-1, pisoY(6), 3], P5 = [-.5, pisoY(5) + .4, 3];
  const cageY = t < M.lift ? TOP : lerp(TOP, 2 * FH, ss(ramp(t, M.lift, M.sting)) * .15 + ramp(t, M.lift, M.sting) * .85);
  K1 = K1 || path([[0, GIN, P6, 50], [Ln.r1.end, GIN, [-.5, 14, 3], 60], [Ln.h1.start + .5, GIN, BC, 74], [Ln.h1.end, GIN, BC, 72],
    [Ln.h2.start + 1.0, GIN, P6, 40], [M.off5 - .2, GIN, [-.8, pisoY(5.5), 3], 36], [Ln.h3.end, GIN, P5, 40],
    [Ln.y1.start + .3, GIN, [1, 9, 3], 66], [Ln.r2.end, GIN, [0, 11, 2], 70], [M.off4, GIN, [0, pisoY(3.5), 3], 48], [M.off3 + .3, GIN, [0, pisoY(3.2), 3], 46],
    [M.lift + 1.2, GIN, [HX - .8, TOP - 1, HZ], 46], [fr('h4', .7), GIN, [HX - 1, lerp(TOP, 2 * FH, .5), HZ], 50], [Ln.h4.end, GIN, [3, 8, 2], 70], [M.off0 + .4, GIN, [2.5, 7.5, 2], 72],
    [Ln.h5.start + .6, GIN, [HX - .5, 2 * FH + 1.6, HZ], 34], [M.sting, GIN, [HX - .3, 2 * FH + 1.5, HZ], 28], [M.sting + .15, GIN, [HX - .1, 2 * FH + 1.65, HZ + .1], 9], [C.dur, GIN, [HX - .1, 2 * FH + 1.65, HZ + .1], 8.5]]);
  const c = evalPath(K1, t);
  const lv = [0, 1, 2, 3, 4, 5, 6].map(n => n == 6 ? 0 : t < M['off' + n] ? 1 : 1 - sr(t, M['off' + n], M['off' + n] + .12));
  env({ t, lamps: lv, lflick: t > M.off4 - .6, cage: cageY, beacon: 1, garita: 1, gflick: t > M.sting && t < M.sting + 1.4, cgl: t > M.sting ? 4 : 0, exp: 1.5 + .25 * sr(t, M.off2, M.off0 + .5), hemi: .24 + .1 * sr(t, M.off2, M.off0) });
  if (t > M.sting - .05) { pose(cageFig, { t, x: HX - .1, y: cageY + .08, z: HZ + .1, ry: -.35, noblink: 1, glow: 1, look: cam.position }); cageFig.eyes.forEach(e => { e.visible = true; e.userData.p.visible = false }) }
  const wk = win(t, -1, Ln.r1.end + .6, .1, .5) + win(t, Ln.y1.start - .5, Ln.r2.end + .5, .4, .5);
  arms(t, { walkie: wk }); walkie(wk, t, talk('r1', t) + talk('r2', t) + talk('y1', t));
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)), 0, (scare && t - M.sting < .3) || [M.off5, M.off4, M.off3, M.off2, M.off1, M.off0].some(m => t > m && t < m + .1) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.4, .3, .25), titleY: 330, tint: 'rgba(120,150,255,.05)', black: 1 - ramp(t, 0, .5), white: scare && t - M.sting < .09 ? .3 : 0,
    red: sr(t, M.sting - .05, M.sting + .2) * (1 - sr(t, M.sting + .7, M.sting + 1.4)) * .28, end: ENDQ(t - M.endcard, 'TE ENCERRÁS EN LA GARITA', 'PRENDÉS EL REFLECTOR', 'Lo que pasó después: <i>PARTE 2</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 2
function P2(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.2;
  const sweepK = sr(t, Ln.h2.start - .3, Ln.h2b.end - .5), sweepY = lerp(1.2, TOP - 1, sweepK);
  const wide = sr(t, Ln.h2b.end - .6, Ln.y1.start + .4);
  const refT = [lerp(-.5, 0, wide), lerp(sweepY, 10.5, wide), 3.8], refA = lerp(.2, .58, wide);
  const F3 = [FX[3], 3 * FH + 1.6, 3.75];
  K2 = K2 || path([[0, GIN, [2, 3, 4], 66], [M.on + .3, GIN, [0, 3, 4], 64], [Ln.h2.start, GIN, [-.5, 2.5, 3.8], 50],
    [fr('h2', .5), GIN, [-.5, lerp(1.2, TOP - 1, .25) + .3, 3.8], 28], [Ln.h2.end, GIN, [-.5, lerp(1.2, TOP - 1, .55), 3.8], 26], [Ln.h2b.end - .4, GIN, [-.5, TOP - 1.5, 3.8], 30],
    [Ln.y1.start + .5, GIN, [0, 10.5, 3], 74], [Ln.r1.start + 1.0, GIN, [0, 10.5, 3], 72], [Ln.r2.end, GIN, [-.5, 3.5 * FH + 1, 3.8], 34],
    [Ln.h3.start + .3, GIN, F3, 16], [Ln.h3.end, GIN, F3, 13], [Ln.h4.start + .4, GIN, [FX[3] + 1.2, 3 * FH + .2, 3.75], 30], [M.turn, GIN, [FX[3] + 1.2, 3 * FH + .2, 3.75], 30], [M.turn + 1.2, GIN, [FX[3] + 1.2, 3 * FH + .2, 3.75], 27],
    [M.sting, GIN, F3, 16], [M.sting + .15, GIN, [FX[3], 3 * FH + 1.68, 3.75], 6], [C.dur, GIN, [FX[3], 3 * FH + 1.68, 3.75], 5.5]]);
  const c = evalPath(K2, t);
  const on = t < M.on ? 0 : (t < M.on + .4 ? (hash(Math.floor(t * 20)) < .5 ? .3 : 1) : 1);
  env({ t, lamps: [], cage: 2 * FH, beacon: 1, garita: .8, gflick: scare, ref: on * (scare && hash(Math.floor(t * 18)) < .3 ? .3 : 1), refT, refA, exp: 1.45, hemi: .3 });
  crew(t, { turn: sr(t, M.turn, M.turn + 1.1), eyes: t > M.sting - .1, glow: t > M.sting - .1 ? 1 : 0 });
  const wk = win(t, Ln.y1.start - .5, Ln.r2.end + .4, .4, .5);
  arms(t, { sw: win(t, -1, M.on + .4, .1, .4), walkie: wk }); walkie(wk, t, talk('r1', t) + talk('r2', t) + talk('y1', t) + talk('y2', t));
  setCam(c, t, cl(c.fov / 55, .12, 1) * (1 + (scare ? 1.3 : 0)), 0, (scare && t - M.sting < .3) || (t > M.on && t < M.on + .15) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 330, tint: 'rgba(120,150,255,.05)', black: 1 - ramp(t, 0, .25), white: scare && t - M.sting < .09 ? .3 : 0,
    red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .7, M.sting + 1.4)) * .25, end: ENDQ(t - M.endcard, 'APAGÁS EL REFLECTOR', 'LES HABLÁS POR EL MEGÁFONO', 'El final: <i>PARTE 3</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 3
function P3(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.2;
  const cageY = t < M.bang - .5 ? 2 * FH : lerp(2 * FH, 0, ss(ramp(t, M.bang - .5, M.bang)));
  const OUT = [GX + .3, 1.65, 14.9], CAGEV = [HX - .2, 1.68, HZ + 2.4], BOOK = [HX - .2, .66, HZ - .3], BALD = [18, 1.6, 6], BACK = [5.2, 1.65, 12.5];
  K3 = K3 || path([[0, GIN, [0, 10.5, 3], 72], [M.off, GIN, [0, 10.5, 3], 72], [Ln.h2.start + .5, GIN, [0, 12, 3], 64], [Ln.h2.end, GIN, [3, 7, 3], 60],
    [M.bang - .6, GIN, [HX - .3, 2 * FH + 1, HZ], 30], [M.bang + .3, GIN, [HX - .3, 1.2, HZ], 24], [Ln.h3.end, GIN, [HX - .2, 1.1, HZ], 20],
    [M.walk + .2, OUT, [HX, 1.2, HZ], 60], [Ln.h4.start + 1.2, CAGEV, [HX - .2, .9, HZ], 62], [fr('h4', .55), CAGEV, [HX + .3, .4, HZ + .2], 50], [Ln.h4.end, [HX - .2, 1.5, HZ + 1.2], BOOK, 50], [Ln.h5.end, [HX - .2, 1.38, HZ + .38], BOOK, 46],
    [Ln.y1.start + .2, [HX - .5, 1.6, HZ + 1.6], [3, 8, 6], 66], [Ln.y1.end + .2, BACK, [2, 12, 3], 70], [Ln.c1.start + 1.5, BACK, BALD, 60], [Ln.c1.end, BACK, [17, 2.4, 9], 54],
    [M.up + .2, BACK, [1, 6, 3.5], 76], [M.up + 2.3, BACK, [0, 11, 3.5], 74], [Ln.r3.start + 1.4, BACK, [FX[6] + 1.2, pisoY(6), 3.8], 34], [M.sting, BACK, [FX[6] + 1.6, pisoY(6), 3.8], 30],
    [M.sting + .1, BACK, [HX - .15, 1.78, HZ + .15], 6], [C.dur, BACK, [HX - .15, 1.78, HZ + .15], 5.5]]);
  const c = evalPath(K3, t);
  const refK = t < M.off ? 1 : 0, dark = t > M.off;
  const upLamps = [0, 1, 2, 3, 4, 5, 6].map(n => sr(t, M.up + .32 * n, M.up + .32 * n + .1));
  env({ t, lamps: upLamps, cage: cageY, beacon: 1, garita: t > M.walk ? .5 : .8, gate: t < M.bang + .5 ? 0 : -1.3 * sr(t, Ln.h3.end - 1.5, Ln.h3.end - .3), ins: t > M.bang, ref: refK, refT: [0, 10.5, 3.8], refA: .58,
    flash: t > M.walk && t < Ln.y1.start ? 3.0 * sr(t, M.walk, M.walk + .4) : 0, exp: dark ? 1.5 + .35 * sr(t, M.off + .5, Ln.h2.end) : 1.45, hemi: .3 + .1 * sr(t, M.off, Ln.h2.end) });
  // crew: facing me while the reflector is on (then gone); on 'up' they stand facing me, piso 6 empty
  if (t < M.off + .25) crew(t, { turn: 1, eyes: 1, glow: .6 });
  else if (t > M.up) { crew(t, { face: 1, lookCam: 1, skip: [6], eyes: t > Ln.r3.start, glow: t > Ln.r3.start ? .8 : 0 }); for (let n = 1; n <= 7; n++) if (n != 6) FIG[n - 1].g.visible = upLamps[Math.min(6, n)] > .5 }
  if (t > M.sting - .02) { LI(CGL, 4); pose(cageFig, { t, x: HX - .15, y: .08, z: HZ + .15, ry: .2, look: cam.position, noblink: 1, glow: 1 }); cageFig.eyes.forEach(e => { e.visible = true; e.userData.p.visible = false }) }
  const wk = win(t, Ln.y1.start - .5, M.sting, .4, .2);
  arms(t, { sw: win(t, -1, M.off + .3, .1, .4), flash: t > M.walk && t < Ln.y1.start - .3 ? 1 : 0, walkie: wk }); walkie(wk, t, talk('y1', t) + talk('c1', t) + talk('r3', t));
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)), (t > M.walk && t < Ln.h4.start + 1.2) || (t > Ln.y1.start && t < Ln.y1.end + .1) ? .6 : 0, (scare && t - M.sting < .3) || (t > M.bang && t < M.bang + .3) || (t > M.off && t < M.off + .1) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 330, tint: 'rgba(120,150,255,.05)', black: 1 - ramp(t, 0, .2), white: scare && t - M.sting < .09 ? .3 : 0,
    red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .7, M.sting + 1.4)) * .25, grain: scare ? .17 : .11,
    end: t > M.endcard ? { k: t - M.endcard, q: '¿VOS TE<br>QUEDARÍAS A<br>TERMINAR<br>EL TURNO?', qs: 112, cta: 'COMENTÁ  SÍ  o  NO', nxt: '<i>FIN</i>  ·  Seguime para más historias' } : null });
  overlay(t, O);
}
run([null, P1, P2, P3]);
