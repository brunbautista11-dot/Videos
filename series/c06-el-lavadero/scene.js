// EL LAVADERO — lavadero de barrio "24 horas", de madrugada, POV de Facundo. P1/P2/P3 son funciones puras del tiempo.
import { THREE, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, caps, sph, glowSprite, grp, hemi, makeChar, pose, walk, talk, hideAll, rig, phone, phoneScr, LI, ARMP, arms, path, evalPath, setCam, bg, init, overlay, flash, run } from './core.js';
import { Reflector } from './node_modules/three/examples/jsm/objects/Reflector.js';
init({ tag: 'EL LAVADERO', title: 'EL LAVADERO', titleSize: 150, sleeve: 0x4a5a2a, skin: 0xd8a47f,
  spk: { yo: ['#ffe14d', 'YO', 0], in: ['#8fe3ff', '', 1], cosa: ['#ffd21f', 'EL PILOTO', 1], tel: ['#7dffb0', 'MARTA · TELÉFONO', 1], marta: ['#7dffb0', 'MARTA', 0] } });
// ------------------------------------------------------------------ textures
T.floor = tex(256, 256, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#d8d4c8' : '#5a6a6e'; g.fillRect(x * 32, y * 32, 32, 32) } speck(g, w, h, 1500, .12); blot(g, w, h, 12, .12, '30,30,30', 60) }, 3, 3);
T.wall = tex(256, 256, (g, w, h) => { g.fillStyle = '#c9d8cf'; g.fillRect(0, 0, w, h); g.fillStyle = '#9ab8ac'; g.fillRect(0, 150, w, 106); g.fillStyle = '#7a9a8e'; g.fillRect(0, 146, w, 6); blot(g, w, h, 14, .12, '60,70,60', 70); speck(g, w, h, 900, .08) }, 3, 1);
const drumT = kind => tex(256, 256, (g, w, h) => {
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, '#9a9aa0'); gr.addColorStop(.7, '#4a4a50'); gr.addColorStop(1, '#141416'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,.45)'; for (let r = 30; r < 128; r += 16) for (let a = 0; a < 2 * PI; a += 12 / r) { g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 2.2, 0, 7); g.fill() }
  if (kind == 'C') { const P = ['#2a4a8a', '#e8e8e8', '#5a5a62', '#8a2a2a', '#1a1a1e', '#c8c0a8']; for (let i = 0; i < 22; i++) { g.fillStyle = P[i % 6]; g.beginPath(); g.ellipse(70 + Math.random() * 120, 120 + Math.random() * 100, 20 + Math.random() * 40, 12 + Math.random() * 20, Math.random() * 3, 0, 7); g.fill() } }
  if (kind == 'P') { g.fillStyle = '#f2c414'; g.beginPath(); g.ellipse(128, 150, 95, 70, .3, 0, 7); g.fill(); g.fillStyle = '#d8a80a'; g.beginPath(); g.ellipse(70, 100, 46, 40, 0, 0, 7); g.fill(); g.fillStyle = '#1a1406'; g.beginPath(); g.ellipse(70, 104, 24, 22, 0, 0, 7); g.fill();
    g.fillStyle = '#e0b410'; g.save(); g.translate(190, 90); g.rotate(-.7); g.fillRect(-18, -60, 36, 120); g.restore(); g.strokeStyle = 'rgba(80,60,0,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(110, 90); g.lineTo(150, 215); g.stroke(); g.fillStyle = '#3a2a08'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(122 + i * 9, 120 + i * 26, 5, 0, 7); g.fill() } }
  blot(g, w, h, 6, .25, '0,0,0', 50) });
T.dE = drumT('E'); T.dC = drumT('C'); T.dP = drumT('P');
T.dark = tex(64, 64, (g, w, h) => { g.fillStyle = '#060608'; g.fillRect(0, 0, w, h) });
const numT = n => tex(96, 96, (g, w, h) => { g.fillStyle = '#1a3a6a'; g.beginPath(); g.arc(48, 48, 46, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.fillText(n, 48, 70) });
T.neon = tex(512, 160, (g, w, h) => { g.fillStyle = '#0a0a10'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff3a5a'; g.shadowColor = '#ff3a5a'; g.shadowBlur = 18; g.font = '900 54px Inter'; g.textAlign = 'center'; g.fillText('ABIERTO', w / 2, 66); g.fillStyle = '#4ad8ff'; g.shadowColor = '#4ad8ff'; g.fillText('24 HORAS', w / 2, 132) });
T.emer = tex(384, 256, (g, w, h) => { g.fillStyle = '#f2ecd8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8141f'; g.fillRect(0, 0, w, 70); g.fillStyle = '#fff'; g.font = '900 40px Inter'; g.textAlign = 'center'; g.fillText('EMERGENCIAS', w / 2, 50); g.fillStyle = '#1a1a1a'; g.font = '900 64px Inter'; g.fillText('MARTA', w / 2, 150); g.font = '700 30px Inter'; g.fillText('(encargada)', w / 2, 200); blot(g, w, h, 8, .15, '120,100,60', 50) });
T.rules = tex(256, 320, (g, w, h) => { g.fillStyle = '#fff8e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#222'; g.font = '900 30px Inter'; g.fillText('NORMAS', 20, 44); g.font = '600 18px Inter'; ['• No dejar ropa', '  en las máquinas', '• No sentarse', '  sobre la ropa', '• No abrir máquinas', '  ajenas'].forEach((l, i) => g.fillText(l, 20, 90 + i * 34)); blot(g, w, h, 8, .12, '140,120,60', 50) });
T.oos = tex(256, 128, (g, w, h) => { g.fillStyle = '#f4f0e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8141f'; g.font = '900 40px Inter'; g.textAlign = 'center'; g.fillText('FUERA DE', w / 2, 52); g.fillText('SERVICIO', w / 2, 100) });
T.facade = tex(512, 128, (g, w, h) => { g.fillStyle = '#1a3a6a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 72px Inter'; g.textAlign = 'center'; g.fillText('LAVADERO', w / 2, 92) });
T.street = tex(256, 256, (g, w, h) => { g.fillStyle = '#24262a'; g.fillRect(0, 0, w, h); speck(g, w, h, 4000, .3, '10,10,12'); blot(g, w, h, 12, .25, '120,130,150', 50) }, 10, 6);
T.bldg = tex(256, 256, (g, w, h) => { g.fillStyle = '#2a2c34'; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = hash(x * 7 + y * 3) < .25 ? '#e8b060' : '#14161c'; g.fillRect(16 + x * 60, 16 + y * 60, 34, 40) } }, 4, 2);
T.scr = tex(140, 300, (g, w, h) => { g.fillStyle = '#101418'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 30px Inter'; g.textAlign = 'center'; g.fillText('02:07', w / 2, 50); for (let i = 0; i < 4; i++) { g.fillStyle = ['#3a6aa8', '#a83a5a', '#3aa86a', '#a8883a'][i]; g.fillRect(12, 72 + i * 56, 116, 44) } });
T.call = tex(140, 300, (g, w, h) => { g.fillStyle = '#0f2a1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a6a5a'; g.beginPath(); g.arc(w / 2, 100, 34, 0, 7); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 34px Inter'; g.fillText('M', w / 2, 112); g.font = '900 22px Inter'; g.fillText('MARTA', w / 2, 170); g.font = '700 13px Inter'; g.fillText('en llamada…', w / 2, 192); g.fillStyle = '#c8141f'; g.beginPath(); g.arc(w / 2, 255, 20, 0, 7); g.fill() });
// dynamic fogged glass of machine 6 (letters written from inside, mirrored)
const fogC = document.createElement('canvas'); fogC.width = fogC.height = 256; const fogX = fogC.getContext('2d'); const FOG = new THREE.CanvasTexture(fogC); FOG.colorSpace = THREE.SRGBColorSpace; let fogLast = '';
function drawFog(a, k) {
  const key = a.toFixed(2) + '|' + k.toFixed(3); if (key == fogLast) return; fogLast = key; const g = fogX; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 256, 256);
  if (a > .01) { const gr = g.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, `rgba(170,180,185,${.72 * a})`); gr.addColorStop(1, `rgba(140,150,155,${.85 * a})`); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(220,230,235,${.2 * a})`; g.beginPath(); g.arc(hash(i) * 256, hash(i + 9) * 256, 2 + hash(i + 3) * 5, 0, 7); g.fill() } }
  if (k > 0) { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.rect(256 - 256 * k, 0, 256 * k, 256); g.clip(); g.translate(256, 0); g.scale(-1, 1); g.font = '900 64px Inter'; g.textAlign = 'center'; g.fillStyle = '#000'; g.save(); g.translate(128, 150); g.rotate(-.06); g.fillText('SACAME', 0, 0); g.restore();
    for (let i = 0; i < 6; i++) { const x = 60 + i * 27; g.fillRect(x, 160, 3, 18 + hash(i) * 40 * k) } g.restore() }
  FOG.needsUpdate = true }
// ------------------------------------------------------------------ world: room x -4.6..4.6, z -3.5..3.2 (front glass), ceiling 3.0
const W = grp(scene), FZ = 3.2, MZ = -2.9, WY = .74;
{ const f = add(W, new THREE.PlaneGeometry(9.2, 6.7), new THREE.MeshPhongMaterial({ map: T.floor, shininess: 40, specular: 0x222222 }), 0, 0, -.15, 2); f.rotation.x = -PI / 2 }
const wallM = new THREE.MeshLambertMaterial({ map: T.wall });
box(W, 9.2, 3, .1, wallM, 0, 1.5, -3.55, 2); box(W, .1, 3, 6.8, wallM, -4.6, 1.5, -.15, 2); box(W, .1, 3, 6.8, wallM, 4.6, 1.5, -.15, 2); box(W, 9.2, .1, 6.8, mat(0xd8dcd8), 0, 3.0, -.15, 0);
box(W, 9.2, .4, .12, mat(0x3a4a4a), 0, 2.8, FZ, 0); box(W, 1.1, 3, .12, mat(0x3a4a4a), 4.05, 1.5, FZ, 0); box(W, 9.2, .2, .12, mat(0x3a4a4a), 0, .1, FZ, 0);
// front: big window (mirror at night) x -4.6..1.4, glass door x 1.5..3.5
const MIR = new Reflector(new THREE.PlaneGeometry(6.0, 2.4), { textureWidth: 900, textureHeight: 360, color: 0x8a9298, clipBias: .003 }); MIR.position.set(-1.6, 1.4, FZ - .02); MIR.rotation.y = PI; W.add(MIR);
const glassM = new THREE.MeshPhongMaterial({ color: 0x9ab8c8, transparent: true, opacity: .16, specular: 0xffffff, shininess: 90, depthWrite: false });
T.streak = tex(512, 256, (g, w, h) => { for (let i = 0; i < 160; i++) { const x = Math.random() * w, y = Math.random() * h, l = 10 + Math.random() * 60; g.strokeStyle = `rgba(200,220,235,${.15 + Math.random() * .35})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.random() * 3, y + l); g.stroke(); g.fillStyle = 'rgba(220,235,245,.5)'; g.beginPath(); g.arc(x, y + l, 2, 0, 7); g.fill() } blot(g, w, h, 10, .12, '160,190,210', 120) });
const STK = add(W, new THREE.PlaneGeometry(6.0, 2.4), new THREE.MeshBasicMaterial({ map: T.streak, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }), -1.6, 1.4, FZ - .05, 0); STK.rotation.y = PI;
const WGL = add(W, new THREE.PlaneGeometry(6.0, 2.4), glassM, -1.6, 1.4, FZ, 0); WGL.rotation.y = PI;
const outM = new THREE.MeshPhongMaterial({ color: 0x2a3438, transparent: true, opacity: .55, specular: 0xffffff, shininess: 90, depthWrite: false }); add(W, new THREE.PlaneGeometry(6.0, 2.4), outM, -1.6, 1.4, FZ + .04, 0);
box(W, .12, 2.6, .14, mat(0x3a4a4a), 1.45, 1.3, FZ, 0);
const DOOR = grp(W); DOOR.position.set(1.5, 0, FZ); { box(DOOR, .08, 2.55, .06, mat(0x6a7478), .04, 1.3, 0, 0); box(DOOR, .08, 2.55, .06, mat(0x6a7478), 1.96, 1.3, 0, 0); box(DOOR, 2, .08, .06, mat(0x6a7478), 1, 2.55, 0, 0); box(DOOR, 2, .1, .06, mat(0x6a7478), 1, .08, 0, 0); add(DOOR, new THREE.PlaneGeometry(1.9, 2.4), glassM, 1, 1.3, 0, 0); box(DOOR, .05, .5, .08, mat(0xc0c4c8), 1.75, 1.15, -.06, 0) }
const LOCK = grp(W); LOCK.position.set(3.25, 1.12, FZ + .1); { const ch = mat(0x8a8a8e); for (let i = 0; i < 6; i++) { const r = add(LOCK, new THREE.TorusGeometry(.035, .01, 6, 12), ch, -.06 + i * .03, (i % 2) * .01, 0, 0); r.rotation.y = i % 2 ? PI / 2 : 0 } box(LOCK, .08, .1, .04, mat(0xb08a2a), -.02, -.08, .02, 0) }
const BELL = grp(W); BELL.position.set(3.2, 2.62, FZ - .1); { add(BELL, new THREE.ConeGeometry(.06, .1, 12, 1, true), mat(0xd8b040, { side: THREE.DoubleSide }), 0, -.08, 0, 0) }
// machines 1..8 along the back wall
const MAC = []; for (let i = 1; i <= 8; i++) { const x = -3.85 + (i - 1) * 1.1, g = grp(W); g.position.set(x, 0, MZ - .4);
  box(g, .95, .2, .85, mat(0x5a5e62), 0, .1, 0, 3); box(g, .9, 1.05, .8, mat(0xeceee8), 0, .72, 0, 3); box(g, .9, .16, .8, mat(0xd8dad4), 0, 1.17, 0, 0);
  const led = add(g, new THREE.PlaneGeometry(.16, .06), basic(0x102010), .25, 1.17, .405, 0); const lamp = sph(g, .015, basic(0x400000), -.3, 1.17, .41, 0);
  add(g, new THREE.PlaneGeometry(.16, .16), basic(0xffffff, { map: numT(String(i)) }), 0, 1.17, .406, 0);
  const dm = new THREE.MeshBasicMaterial({ map: T.dE, color: 0x666666 }); const drum = add(g, new THREE.CircleGeometry(.29, 32), dm, 0, WY, .405, 0); add(g, new THREE.RingGeometry(.29, .33, 32), mat(0x1a1a1e), 0, WY, .404, 0);
  const door = grp(g); door.position.set(-.36, WY, .45); add(door, new THREE.TorusGeometry(.32, .045, 10, 32), mat(0xb8bcc2), .36, 0, 0, 1);
  add(door, new THREE.CircleGeometry(.3, 32), new THREE.MeshPhongMaterial({ color: 0xa8c0c8, transparent: true, opacity: .22, specular: 0xffffff, shininess: 120, depthWrite: false }), .36, 0, .01, 0);
  box(door, .05, .14, .04, mat(0x8a8e92), .7, 0, .02, 0);
  const glow = glowSprite(g, 0xffb060, .9, 0, WY, .47);
  MAC.push({ g, drum, dm, door, led, lamp, glow }) }
const fog6 = add(MAC[5].door, new THREE.CircleGeometry(.3, 32), new THREE.MeshBasicMaterial({ map: FOG, transparent: true, depthWrite: false }), .36, 0, .015, 0);
const OOS = add(MAC[5].door, new THREE.PlaneGeometry(.34, .17), new THREE.MeshLambertMaterial({ map: T.oos }), .36, .08, .03, 0); OOS.rotation.z = .08;
const SLEEVE = grp(MAC[5].g); SLEEVE.position.set(0, WY - .1, .45); { const s = caps(SLEEVE, .06, .45, mat(0xf2c414), 0, -.2, .05, 0); s.rotation.x = .3; sph(SLEEVE, .055, mat(0xe0b410), 0, -.43, .12, 0) }
// counter, bottles, signs
box(W, 9.0, .06, .5, mat(0x8a6a4a), 0, 1.98, -3.25, 0); [[-3.6, 0xd83a3a], [-3.3, 0x3a8ad8], [-1.2, 0xf2f2f2], [.8, 0x3ad87a], [2.9, 0xd8a83a], [3.2, 0x8a3ad8]].forEach(([x, c]) => box(W, .14, .3, .12, mat(c), x, 2.16, -3.25, 1));
const clock = grp(W); clock.position.set(0, 2.5, -3.48); { const f = add(clock, G.cyl, mat(0xf2f2f2), 0, 0, 0, 0); f.scale.set(.25, .03, .25); f.rotation.x = PI / 2; box(clock, .02, .14, .01, mat(0x111111), 0, .06, .03, 0); const h2 = box(clock, .015, .2, .01, mat(0x111111), .06, .05, .03, 0); h2.rotation.z = -1.1 }
const NEON = add(W, new THREE.PlaneGeometry(1.6, .5), new THREE.MeshBasicMaterial({ map: T.neon }), 4.54, 2.2, .6, 0); NEON.rotation.y = -PI / 2; const neonG = glowSprite(W, 0xff5a8a, 2.2, 4.4, 2.2, .6);
const EMS = add(W, new THREE.PlaneGeometry(.75, .5), new THREE.MeshLambertMaterial({ map: T.emer }), 4.54, 2.2, -.62, 0); EMS.rotation.y = -PI / 2;
const RUL = add(W, new THREE.PlaneGeometry(.5, .62), new THREE.MeshLambertMaterial({ map: T.rules }), -4.54, 1.6, -.5, 0); RUL.rotation.y = PI / 2;
// bench (plastic, orange) facing machines
const BEN = grp(W); BEN.position.set(-.6, 0, .9); box(BEN, 2.6, .07, .5, mat(0xe0702a), 0, .46, 0, 3); box(BEN, 2.6, .5, .06, mat(0xe0702a), 0, .78, .25, 3); for (const x of [-1.15, 1.15]) box(BEN, .06, .45, .45, mat(0x2a2a2a), x, .22, 0, 1);
const BAG = grp(W); BAG.position.set(.4, .5, .85); box(BAG, .36, .42, .2, mat(0x2a3a5a), 0, .2, 0, 1); box(BAG, .3, .2, .06, mat(0x22304a), 0, .12, -.12, 0);
const coatM = new THREE.MeshPhongMaterial({ color: 0xf2c414, shininess: 120, specular: 0x887744 });
const COAT = grp(W); COAT.position.set(-.3, .5, .85); { box(COAT, .55, .08, .38, coatM, 0, .04, 0, 1); box(COAT, .5, .04, .3, coatM, 0, .1, 0, 1); const hd = add(COAT, new THREE.SphereGeometry(.12, 12, 8, 0, 2 * PI, 0, PI / 2), coatM, .05, .1, -.08, 0); hd.scale.y = .5; for (let i = 0; i < 4; i++) { const d = add(COAT, new THREE.CircleGeometry(.05 + hash(i) * .04, 12), new THREE.MeshPhongMaterial({ color: 0x40505a, transparent: true, opacity: .6, shininess: 140 }), -.3 + hash(i + 2) * .6, -.49, (hash(i + 5) - .5) * .5, 0); d.rotation.x = -PI / 2 } }
// lights
const CEIL = []; for (const [x, z] of [[-2.6, -1.6], [2.6, -1.6], [-2.6, 1.3], [2.6, 1.3]]) { const l = new THREE.PointLight(0xe8f4ff, 0, 11, 1.1); l.position.set(x, 2.85, z); W.add(l); const b = box(W, 1.5, .05, .14, basic(0xffffff), x, 2.96, z, 0); CEIL.push({ l, b }) }
// street outside (z > FZ)
{ const s = add(W, new THREE.PlaneGeometry(40, 3), new THREE.MeshLambertMaterial({ color: 0x5a5a5c }), 0, .1, FZ + 1.5, 2); s.rotation.x = -PI / 2; const r = add(W, new THREE.PlaneGeometry(40, 10), new THREE.MeshPhongMaterial({ map: T.street, shininess: 90, specular: 0x556677 }), 0, 0, FZ + 8, 2); r.rotation.x = -PI / 2 }
box(W, 40, 9, 1, new THREE.MeshLambertMaterial({ map: T.bldg }), 0, 4.5, FZ + 14, 0); box(W, 9.4, 1, .3, mat(0x3a4a4a), 0, 3.5, FZ + .2, 0);
add(W, new THREE.PlaneGeometry(3, .6), basic(0xffffff, { map: T.facade }), -1.5, 3.3, FZ + .36, 0);
for (const x of [-1, 1]) box(W, 6, 4, 1, mat(0x4a4440), x * 7.6, 2, FZ + .5, 0);
const lampG = grp(W); lampG.position.set(4.5, 0, FZ + 2.7); { const p = add(lampG, G.cyl, mat(0x2a2a2a), 0, 2.5, 0, 0); p.scale.set(.06, 5, .06) } sph(lampG, .14, basic(0xffd8a0), 0, 5, 0, 0); glowSprite(lampG, 0xffa060, 3.4, 0, 5, 0); const stL = new THREE.PointLight(0xffa860, 0, 18, 1.1); stL.position.set(0, 4.6, 0); lampG.add(stL);
const RAIN = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xaabbcc, transparent: true, opacity: .5 })); { const a = []; for (let i = 0; i < 1200; i++) { const x = (hash(i) - .5) * 20, y = hash(i + 1) * 7, z = FZ + .5 + hash(i + 2) * 12; a.push(x, y, z, x - .05, y - .4, z) } RAIN.geometry.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)) } W.add(RAIN);
const sun = new THREE.DirectionalLight(0xfff0d8, 0); sun.position.set(3, 8, 12); scene.add(sun); sun.target.position.set(0, 0, -2); scene.add(sun.target);
// characters
const LOOK = { skin: 0x0a0a0c, shirt: 0xf2c414, pants: 0xd8a80a, hair: 0xf2c414, style: 'long', noface: 1, h: .98 };
const fig = makeChar({ ...LOOK, seed: 61 });
const me = makeChar({ skin: 0xd8a47f, shirt: 0x4a5a2a, pants: 0x2a3040, hair: 0x2a1a12, style: 'short', h: 1.0, seed: 62 });
const marta = makeChar({ skin: 0xd8b090, shirt: 0x7a3a5a, pants: 0x2a2a30, hair: 0xbdbdbd, style: 'bun', apron: 0x5a8aa8, h: .95, seed: 63 });
let MSTATE = null;
const _mob = MIR.onBeforeRender; MIR.onBeforeRender = function (...a) { const s = MSTATE; if (s) { for (const o of s.show) o.visible = true } _mob.apply(this, a); if (s) { for (const o of s.show) o.visible = false } };
function meAt(c, t, p = {}) { pose(me, { t, x: c.p[0], z: c.p[2], ry: c.yaw, ...p }); me.g.visible = false }
// bedroom (x = 60)
const BR = grp(scene); BR.position.set(60, 0, 0);
{ const f = add(BR, new THREE.PlaneGeometry(5, 5), new THREE.MeshLambertMaterial({ color: 0x6a4a34 }), 0, 0, 0, 2); f.rotation.x = -PI / 2 }
box(BR, 5, 2.8, .1, mat(0x5a6a8a), 0, 1.4, -2.5, 2); box(BR, .1, 2.8, 5, mat(0x5a6a8a), -2.5, 1.4, 0, 2); box(BR, .1, 2.8, 5, mat(0x5a6a8a), 2.5, 1.4, 0, 2); box(BR, 5, .1, 5, mat(0xd8d4cc), 0, 2.8, 0, 0);
box(BR, 2.0, .45, 1.5, mat(0x3a2a20), 0, .22, -1.4, 3); box(BR, 1.95, .14, 1.45, mat(0x8a3a3a), 0, .52, -1.4, 3); box(BR, .7, .14, .35, mat(0xe8e8e0), 0, .64, -1.95, 1);
box(BR, .5, .55, .45, mat(0x5a3a28), 1.4, .27, -2.1, 3); { sph(BR, .14, basic(0xffd890), 1.4, .82, -2.1, 0); glowSprite(BR, 0xffc070, 1.4, 1.4, .85, -2.1) }
const brL = new THREE.PointLight(0xffc888, 0, 8, 1.2); brL.position.set(1.3, 1.1, -1.9); BR.add(brL);
add(BR, new THREE.PlaneGeometry(1.0, 1.2), basic(0x1a2a44), -2.44, 1.6, -.6, 0).rotation.y = PI / 2; const brW = new THREE.PointLight(0x6a8acc, 0, 5, 1.2); brW.position.set(-2, 1.6, -.6); BR.add(brW);
const PACK = grp(BR); PACK.position.set(-.1, .59, -1.2); { box(PACK, .6, .14, .42, mat(0x2a3a5a), 0, .07, 0, 1); [[0xe8e8e8, .17], [0x2a4a8a, .21], [0x5a5a62, .25]].forEach(([c, y]) => box(PACK, .44, .045, .3, mat(c), 0, y, 0, 1));
  box(PACK, .42, .06, .3, coatM, 0, .3, 0, 1); const hd = add(PACK, new THREE.SphereGeometry(.09, 12, 8, 0, 2 * PI, 0, PI / 2), coatM, 0, .32, -.08, 0); hd.scale.y = .5 }
// ------------------------------------------------------------------ environment
const cN = new THREE.Color(0x05070c), cDay = new THREE.Color(0x8a9aa8), _d = V(0, 0, 0), WARM = new THREE.Color(1, .9, .75);
// mach(i,{on,ang,c,door}) i=1..8; c: 'E' empty, 'C' clothes, 'P' raincoat, 'X' no drum
function mach(i, o) { const m = MAC[i - 1]; const on = o.on ?? 0; m.dm.map = o.c == 'P' ? T.dP : o.c == 'C' ? T.dC : o.c == 'X' ? T.dark : T.dE; m.dm.color.setScalar(.16 + .62 * on); if (on > .05) m.dm.color.multiply(WARM); m.drum.rotation.z = o.ang ?? 0;
  m.glow.material.opacity = on * .3; m.door.rotation.y = -(o.door ?? 0) * 1.7; m.led.material.color.setHex(on > .05 ? 0x60ff70 : 0x102010); m.lamp.material.color.setHex(on > .05 ? 0x20ff40 : 0x400000) }
function env(o) {
  const t = o.t, day = o.day ?? 0; bg.copy(cN).lerp(cDay, day); scene.fog.color.copy(bg); scene.fog.density = o.fogD ?? .02;
  CEIL.forEach((c, i) => { const dead = i == 2 && !o.day ? (hash(Math.floor(t * 9)) < .55 ? .1 : .7) : 1; const v = (o.ceil ?? 1) * dead * (i >= 2 && !o.day ? .55 : 1) * (o.flick && hash(Math.floor(t * 13) + i * 3) < (o.flickP ?? .35) ? .08 : 1); LI(c.l, v * 3.0); c.b.material.color.setScalar(cl(.15 + v, 0, 1)) });
  hemi.intensity = o.hemi ?? .22; hemi.color.setHex(day ? 0xfff4e8 : 0xa8c0d8); R.toneMappingExposure = o.exp ?? 1.05; LI(sun, day ? 2.6 : 0); LI(flash, 0);
  const nm = o.neon ?? 1; NEON.material.color.setScalar(.15 + .85 * nm); neonG.material.opacity = nm * .5;
  RAIN.visible = !day; RAIN.position.y = -((t * 9) % 2.5); LI(stL, day ? 0 : 10);
  MIR.visible = !day && !o.noMir; WGL.visible = !!day; DOOR.rotation.y = (o.door ?? 0) * 1.4; LOCK.visible = !!o.lock; BELL.rotation.z = Math.sin(t * 16) * .5 * (o.bell ?? 0);
  OOS.visible = !!o.oos; SLEEVE.visible = !!o.sleeve; COAT.visible = !!o.coat; BAG.visible = o.bag ?? true; drawFog(o.fog6 ?? 0, o.write ?? 0); fog6.visible = (o.fog6 ?? 0) > .01;
  CARRY.visible = false; LI(brL, o.br ?? 0); LI(brW, o.br ? .8 : 0); MSTATE = o.mirror || null;
}
const ENDQ = (ek, a, b, nxt) => ek > 0 ? { k: ek, q: '¿VOS QUÉ<br>HARÍAS?', a, b, cta: 'COMENTÁ  A  o  B', nxt } : null;
const MW = i => [-3.85 + (i - 1) * 1.1, WY, MZ];            // window centre of machine i
const fr = (id, k) => lerp(Ln[id].start, Ln[id].end, k);
function mirCheck() { cam.getWorldDirection(_d); if (MIR.visible && (_d.z < -.25 || cam.position.z > FZ)) MIR.visible = false }
ARMP.carry = t => [[.17, -.36, -.42, -.4, 0, .4], [-.17, -.36, -.42, -.4, 0, -.4]];
const CARRY = grp(rig); box(CARRY, .38, .1, .22, coatM, 0, -.3, -.44, 0);
let K1, K2, K3;
// ================================================================== PARTE 1
function P1(t) {
  const O = { tag: sr(t, 3.2, 3.8) * .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  const S1 = [-.6, 1.15, 1.0], w6 = MW(6), w2 = MW(2), DR = [2.6, 1.3, FZ];
  K1 = K1 || path([[0, S1, w6, 58], [Ln.h1.end, [-.3, 1.17, .7], w6, 44], [Ln.h2.start, S1, [-.5, .2, -.6], 60], [fr('h2', .45), S1, [-.5, .2, -.6], 60], [fr('h2', .6), S1, w2, 52], [M.approach, [-.6, 1.25, .9], w6, 52],
    [M.approach + 1.8, [1.6, 1.5, -1.2], w6, 52], [Ln.h3.end, [1.64, 1.25, -1.55], w6, 48], [M.write + .3, [1.65, 1.2, -1.65], w6, 46], [Ln.h5.end, [1.65, 1.2, -1.72], w6, 43], [M.stop + 1.6, [1.65, 1.25, -1.6], w6, 48],
    [M.bell, [1.6, 1.4, -1.4], w6, 50], [M.bell + .5, [1.6, 1.5, -1.4], DR, 56], [Ln.c1.end - .5, [1.6, 1.5, -1.4], DR, 52], [Ln.c1.end + .1, [1.62, 1.35, -1.5], w6, 48], [M.sting, [1.6, 1.35, -1.4], [1.65, .55, MZ], 52], [M.sting + .25, [1.6, 1.3, -1.5], [1.65, .5, MZ], 46], [C.dur, [1.6, 1.3, -1.5], [1.65, .5, MZ], 44]]);
  const c = evalPath(K1, t);
  const on6 = sr(t, M.start6, M.start6 + .5) * (1 - sr(t, M.stop, M.stop + 1.2) * .75), spin6 = t < M.stop ? t * 5 : M.stop * 5 + (1 - Math.exp(-(t - M.stop) * 1.5)) * 3.3;
  for (let i = 1; i <= 8; i++) mach(i, { on: 0, c: 'E' });
  mach(2, { on: .8, ang: t * 3.2, c: 'C' });
  mach(6, { on: on6 * (t > M.write && t < M.stop ? .7 : 1), ang: spin6, c: 'P', door: t > M.stop + 1.3 ? .07 + sr(t, M.sting, M.sting + .3) * .35 : 0 });
  env({ t, fog6: sr(t, M.write - .6, M.write + .6), write: sr(t, M.write + .2, Ln.h4.end + .3) * .5 + sr(t, Ln.h5.start, Ln.h5.end) * .5, bell: Math.max(0, 1 - Math.abs(t - M.bell - .6) / 1.2), sleeve: t > M.sting, flick: scare, exp: 1.05 });
  arms(t, { phone: win(t, Ln.h2.start - .3, fr('h2', .5), .5, .5) }); phoneScr.material.map = T.scr; phoneScr.material.needsUpdate = true;
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.4 : 0)), t > M.approach + .1 && t < M.approach + 1.8 ? .5 : 0, scare && t - M.sting < .3 ? 1 : 0); mirCheck();
  Object.assign(O, { title: win(t, M.title, M.title + 2.6, .3, .25), titleY: 380, tint: 'rgba(120,160,140,.10)', black: 1 - ramp(t, 0, .35),
    white: scare && t - M.sting < .09 ? .3 : 0, red: sr(t, M.sting - .1, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.4)) * .25,
    end: ENDQ(t - M.endcard, 'ABRÍS EL SEIS', 'TE VAS SIN TU ROPA', 'Lo que pasó después: <i>PARTE 2</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 2
function P2(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1, refl = t > M.refl - .8;
  const DR = [2.6, 1.2, FZ + .2], SIGN = [4.5, 2.0, -.3];
  K2 = K2 || path([[0, [-.6, 1.6, .6], DR, 58], [Ln.h1.end, [2.4, 1.6, 2.3], DR, 54], [M.door + .6, [2.5, 1.55, 2.55], [3.2, 1.05, FZ + .1], 46], [Ln.h2.end + .2, [2.5, 1.55, 2.55], [3.2, 1.05, FZ + .1], 42],
    [M.all - .1, [2.4, 1.6, 2.5], DR, 52], [M.all + .5, [2.2, 1.6, 2.4], [0, .9, MZ], 66], [fr('h3', .55), [1.4, 1.6, .6], [0, .9, MZ], 60], [Ln.h3.end, [.75, 1.35, -1.6], MW(4), 46],
    [M.call + .6, [1.3, 1.6, .2], SIGN, 52], [Ln.m1.end, [1.6, 1.6, .3], [4.5, 1.95, .45], 48], [Ln.m2.start + .5, [1.5, 1.6, .3], [4.5, 2.0, .6], 50], [Ln.m2.end, [1.5, 1.6, .3], [4.5, 2.0, .6], 46],
    [M.refl - .2, [-.2, 1.6, 2.3], [-.7, 1.4, FZ], 58], [Ln.h5.end, [-.2, 1.6, 2.35], [-.65, 1.3, FZ], 50], [M.sting, [-.2, 1.6, 2.4], [-.45, 1.4, FZ], 48], [M.sting + .25, [-.2, 1.6, 2.45], [-.38, 1.5, FZ], 44], [C.dur, [-.2, 1.6, 2.45], [-.38, 1.5, FZ], 42]]);
  const c = evalPath(K2, t);
  for (let i = 1; i <= 8; i++) { const st = M.all + .5 + (i - 1) * .4, on = sr(t, st, st + .3); mach(i, { on, ang: t > st ? (t - st) * (4 + i * .3) : 0, c: on > .01 ? 'P' : (i == 2 ? 'C' : 'E') }) }
  const nm = t < Ln.m2.start + 1 ? 1 : (t < Ln.m2.end + .5 ? (hash(Math.floor(t * 12)) < .5 ? .1 : 1) : 0);
  // figure sits on the bench (only in the reflection); at the sting it is right behind me
  const mir = { show: [fig.g, me.g] };
  if (refl) { const k = sr(t, M.sting - .05, M.sting + .2); pose(fig, { t, x: lerp(-1.4, -.7, k), z: lerp(.9, 1.5, k), ry: lerp(0, .2, k), sit: k < .5 ? 1 : 0, aL: [-.2, .1], aR: [-.2, .1], hp: .25 }); fig.g.visible = false; meAt(c, t) }
  env({ t, flick: (t > M.all - .4 && t < M.all + .6) || scare, neon: nm, lock: 1, bag: false, mirror: refl ? mir : null, exp: 1.05 });
  arms(t, { reach: win(t, M.door - .2, M.door + 1.4, .3, .4), phone: win(t, M.call + .2, Ln.m2.end + .4, .6, .5) }); phoneScr.material.map = T.call; phoneScr.material.needsUpdate = true;
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.4 : 0)), t < Ln.h1.end - .3 ? .5 : 0, scare && t - M.sting < .3 ? 1 : 0); mirCheck();
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: 'rgba(120,160,140,.10)', black: 1 - ramp(t, 0, .3), white: scare && t - M.sting < .09 ? .3 : 0, red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .25,
    alert: { k: Math.min(ramp(t, Ln.h4.end - .2, Ln.h4.end + .2), 1 - ramp(t, Ln.m2.end + .2, Ln.m2.end + .6)), buzz: t < Ln.m1.start ? 1 : 0, kk: 'LLAMANDO', m: 'MARTA (ENCARGADA)', s: t > Ln.m1.start ? 'En llamada…' : 'Llamando…', col: ['#2a8a5a', '#145a34'] },
    end: ENDQ(t - M.endcard, 'TE DAS VUELTA', 'ROMPÉS EL VIDRIO', 'El final: <i>PARTE 3</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 3
function P3(t) {
  const O = { tag: .92 }; hideAll(); const day = t >= M.day && t < M.night, night = t >= M.night, scare = t > M.sting && t < M.sting + 1.1;
  const CO = [-.3, .5, .75], w6 = MW(6), DR = [2.5, 1.4, FZ + 2];
  K3 = K3 || path([[0, [-1.9, 1.6, 2.6], [-1.4, 1.4, FZ], 40], [.7, [-.6, 1.72, 1.6], CO, 58], [Ln.h1.end, [-.35, 1.7, 1.45], CO, 50],
    [M.stopall + .3, [0, 1.65, 1.6], [0, .8, MZ], 64], [Ln.h2.end, [0, 1.6, 1.2], [0, .8, MZ], 60], [Ln.c1.start + .3, [-.3, 1.7, 1.45], CO, 52], [M.putin + .2, [-.3, 1.68, 1.45], CO, 50],
    [M.putin + 2.0, [1.6, 1.45, -1.7], w6, 52], [M.putin + 3.6, [1.62, 1.4, -1.9], w6, 48], [M.unlock + .1, [1.6, 1.5, -1.6], w6, 50], [M.unlock + .7, [1.8, 1.6, 1.2], DR, 56],
    [M.unlock + 2.4, [2.5, 1.6, 2.7], [2.5, 1.5, FZ + 3], 60], [M.out, [2.6, 1.6, FZ + 1.4], [8, 1.5, FZ + 1.6], 60], [M.day - .1, [6, 1.6, FZ + 1.5], [14, 1.4, FZ + 1.6], 58]]);
  let c;
  if (day) { const k = sr(t, Ln.m1.start + 1.5, Ln.m1.end); c = { p: [lerp(.6, .9, k), 1.6, lerp(.6, -.4, k)] }; const tg = [lerp(2.6, 1.65, k), lerp(1.5, 1.2, k), lerp(-1.5, MZ, k)]; c.yaw = Math.atan2(tg[0] - c.p[0], tg[2] - c.p[2]); c.pitch = Math.atan2(tg[1] - c.p[1], Math.hypot(tg[0] - c.p[0], tg[2] - c.p[2])); c.fov = lerp(52, 42, k) }
  else if (night) { const k = sr(t, M.night, M.reveal), k2 = sr(t, M.reveal - .3, M.reveal + 1.2); c = { p: [60 + lerp(.6, -.1, k), lerp(1.55, 1.45, k2), lerp(.6, -.55, k)], yaw: PI + lerp(-.35, 0, k), pitch: lerp(-.45, -.85, k2), fov: lerp(60, 46, k2) - (t > M.sting ? 8 * sr(t, M.sting, M.sting + .3) : 0) } }
  else c = evalPath(K3, t);
  if (!night) {
    const runAll = t < M.stopall, slow = 1 - Math.exp(-(t - M.stopall) * 1.5);
    for (let i = 1; i <= 8; i++) { const op = sr(t, M.stopall + 1.4 + (i - 1) * .32, M.stopall + 1.7 + (i - 1) * .32) * .55;
      if (day) mach(i, { on: 0, c: i == 6 ? 'X' : (i == 3 || i == 7 ? 'C' : 'E'), door: i == 6 ? .25 : 0, ang: i });
      else if (i == 6 && t > M.putin) { const cls = sr(t, M.putin + 2.3, M.putin + 2.7), go = t > M.putin + 3.4; mach(6, { on: go ? sr(t, M.putin + 3.4, M.putin + 3.8) : 0, ang: go ? (t - M.putin - 3.4) * 5 : 0, c: go || cls > .5 ? 'P' : 'E', door: .55 * (1 - cls) }) }
      else mach(i, { on: runAll ? 1 : 1 - sr(t, M.stopall, M.stopall + 1.2) * .7, ang: runAll ? t * (4 + i * .3) : M.stopall * (4 + i * .3) + slow * 3, c: runAll ? 'P' : 'E', door: op }) }
    env({ t, day: day ? 1 : 0, ceil: day ? .55 : 1, hemi: day ? 1.0 : (t > M.unlock + 1 ? .7 : .22), exp: day ? 1.0 : (t > M.unlock + 1 ? 1.5 : 1.05), coat: !day && t < M.putin + .4, bag: !day && t < M.unlock + 1, lock: !day && t < M.unlock, door: day ? 0 : sr(t, M.unlock + .6, M.unlock + 1.4) * (1 - sr(t, M.out + .8, M.out + 1.4)), bell: t > M.unlock + .6 && t < M.unlock + 2.6 ? 1 : 0, oos: day, neon: day ? 0 : .9, flick: t > Ln.c1.start && t < Ln.c1.start + .6, fogD: t > M.out - .5 && !day ? .05 : .02 });
    if (day) pose(marta, { t, x: 2.6, z: -1.5, ry: -.9, look: cam.position, talk: talk('m1', t), aL: [-.5, .1], aR: [-.2, .1], brow: .3 });
  } else env({ t, br: 3.2 * (scare ? (hash(Math.floor(t * 16)) < .4 ? .15 : 1) : 1), ceil: 0, hemi: .35, exp: 1.25, neon: 0 });
  arms(t, { reach: win(t, Ln.c1.end, M.putin + .4, .4, .3), carry: day || night ? 0 : win(t, M.putin + .4, M.putin + 2.4, .2, .3) }); CARRY.visible = !day && !night && t > M.putin + .3 && t < M.putin + 2.35;
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)), (t > M.putin + .4 && t < M.putin + 2.0) || (t > M.unlock + 1.2 && t < M.day) ? .7 : 0, (scare && t - M.sting < .3) || t < .25 ? 1 : 0); mirCheck();
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: day ? 'rgba(255,220,180,.06)' : 'rgba(120,160,140,.10)', grain: scare ? .17 : .11,
    black: Math.max(1 - ramp(t, 0, .2), win(t, M.day - .3, M.day + .3, .25, .3), win(t, M.night - .3, M.night + .3, .25, .3)), white: scare && t - M.sting < .09 ? .3 : 0, red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .2,
    end: t > M.endcard ? { k: t - M.endcard, q: '¿VOS HUBIERAS<br>VUELTO POR<br>TU ROPA?', qs: 118, cta: 'COMENTÁ  SÍ  o  NO', nxt: '<i>FIN</i>  ·  Seguime para más historias' } : null });
  overlay(t, O);
}
run([null, P1, P2, P3]);
