// HABITACIÓN 214 — hotel viejo del centro, turno noche, POV de Sofía (recepcionista). P1/P2/P3 son funciones puras del tiempo.
import { THREE, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, caps, sph, glowSprite, grp, hemi, makeChar, pose, walk, talk, hideAll, rig, phone, phoneScr, LI, ARMP, arms, path, evalPath, setCam, bg, init, overlay, flash, run } from './core.js';
init({ tag: 'HABITACIÓN 214', title: 'HAB. 214', titleSize: 190, sleeve: 0x2a2a3a, skin: 0xe0b090,
  spk: { yo: ['#ffe14d', 'YO', 0], in: ['#8fe3ff', '', 1], cosa: ['#ff4558', 'LA SEÑORA DE LA 214', 1], yotel: ['#ffe14d', '¿YO? · TELÉFONO', 1], ger: ['#c8b0ff', 'EL GERENTE', 0] } });
// ------------------------------------------------------------------ textures
T.carpet = tex(256, 256, (g, w, h) => { g.fillStyle = '#5a1a1e'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(220,170,90,.35)'; g.lineWidth = 3; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(32 + i * 64, 32 + j * 64, 18, 0, 7); g.stroke(); g.strokeRect(20 + i * 64, 20 + j * 64, 24, 24) } speck(g, w, h, 2000, .15) }, 8, 8);
T.carpetD = tex(256, 256, (g, w, h) => { g.fillStyle = '#4a3a36'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(160,130,90,.2)'; g.lineWidth = 3; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(32 + i * 64, 32 + j * 64, 18, 0, 7); g.stroke() } blot(g, w, h, 30, .25, '200,190,170', 50); speck(g, w, h, 4000, .2, '220,210,190') }, 2, 8);
T.paper = tex(256, 256, (g, w, h) => { g.fillStyle = '#2e4a3a'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(220,190,120,.18)'; g.fillRect(x, 0, 6, h) } for (let y = 16; y < h; y += 64) for (let x = 16; x < w; x += 32) { g.fillStyle = 'rgba(220,190,120,.25)'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill() } blot(g, w, h, 12, .2, '0,0,0', 70) }, 4, 2);
T.paperD = tex(256, 256, (g, w, h) => { g.fillStyle = '#6a6250'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(40,30,20,.15)'; g.fillRect(x, 0, 6, h) } blot(g, w, h, 25, .35, '30,25,15', 80); speck(g, w, h, 1500, .2) }, 6, 1);
T.wood = tex(256, 256, (g, w, h) => { g.fillStyle = '#5a3418'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${Math.random() < .5 ? '30,15,5' : '120,70,30'},.3)`; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 8, w * 2 / 3, y - 8, w, y); g.stroke() } }, 2, 1);
T.door = tex(128, 256, (g, w, h) => { g.fillStyle = '#6a4a2a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.strokeRect(16, 16, 96, 100); g.strokeRect(16, 136, 96, 104); blot(g, w, h, 6, .2, '0,0,0', 40) });
T.book = tex(512, 340, (g, w, h) => { g.fillStyle = '#efe6cc'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(w / 2 - 3, 0, 6, h); g.strokeStyle = 'rgba(60,90,160,.35)'; for (let y = 40; y < h; y += 34) { g.beginPath(); g.moveTo(10, y); g.lineTo(w - 10, y); g.stroke() }
  g.fillStyle = '#26324a'; g.font = 'italic 600 20px serif'; const L = ['203 · Gómez · 2 noches', '108 · Pereira · salida', '205 · Silva', '112 · Rodríguez', '201 · Méndez · salida', '109 · Acosta'];
  L.forEach((l, i) => g.fillText(l, i < 3 ? 18 : w / 2 + 14, 34 + (i % 3) * 34));
  g.fillStyle = '#1a2a6a'; g.font = 'italic 700 26px serif'; g.fillText('214 · OCUPADA · 1/12', w / 2 + 14, 34 + 5 * 34); g.strokeStyle = '#b0141c'; g.lineWidth = 3; g.beginPath(); g.ellipse(w / 2 + 130, 34 + 5 * 34 - 8, 130, 24, 0, 0, 7); g.stroke() });
T.keys = tex(1024, 512, (g, w, h) => { g.fillStyle = '#3a2210'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1a0e06'; g.lineWidth = 8; for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { g.strokeRect(16 + c * 124, 16 + r * 122, 118, 116); g.fillStyle = '#e8d090'; g.font = '700 30px serif'; g.textAlign = 'center'; const n = (r < 2 ? 100 : 200) + (r % 2) * 8 + c + 1; g.fillText(String(n), 75 + c * 124, 50 + r * 122) } });
T.num = n => tex(128, 64, (g, w, h) => { g.fillStyle = '#c8a040'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1a08'; g.font = '900 44px serif'; g.textAlign = 'center'; g.fillText(n, w / 2, 48) });
T.dispH = tex(128, 48, (g, w, h) => { g.fillStyle = '#1a2a10'; g.fillRect(0, 0, w, h); g.fillStyle = '#b8ff70'; g.font = '700 26px monospace'; g.textAlign = 'center'; g.fillText('HAB 214', w / 2, 33) });
T.dispR = tex(128, 48, (g, w, h) => { g.fillStyle = '#1a2a10'; g.fillRect(0, 0, w, h); g.fillStyle = '#b8ff70'; g.font = '700 20px monospace'; g.textAlign = 'center'; g.fillText('RECEPCIÓN', w / 2, 31) });
T.two = tex(256, 256, (g, w, h) => { g.fillStyle = '#c8c0a8'; g.fillRect(0, 0, w, h); blot(g, w, h, 20, .2, '60,50,30', 60); g.fillStyle = '#8a1a14'; g.font = '900 200px Inter'; g.textAlign = 'center'; g.fillText('2', w / 2, 200) });
T.stairW = tex(256, 256, (g, w, h) => { g.fillStyle = '#b8b0a0'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a6a5a'; g.fillRect(0, h * .55, w, h * .45); blot(g, w, h, 20, .2, '40,30,20', 60); speck(g, w, h, 1500, .15) }, 3, 1);
T.sky = tex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9ac0e8'); gr.addColorStop(1, '#f8e0c0'); g.fillStyle = gr; g.fillRect(0, 0, w, h) });
const tvC = document.createElement('canvas'); tvC.width = 96; tvC.height = 72; const tvX = tvC.getContext('2d'); const TV = new THREE.CanvasTexture(tvC); TV.colorSpace = THREE.SRGBColorSpace; TV.magFilter = THREE.NearestFilter;
function drawTV(t) { const im = tvX.createImageData(96, 72); let s = Math.floor(t * 30) * 9973 + 1; for (let i = 0; i < im.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = 40 + (s % 200); im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255 } tvX.putImageData(im, 0, 0); TV.needsUpdate = true }
// ------------------------------------------------------------------ reception (origin): camera behind the desk facing -Z, key board behind (z = 1.5)
const RC = grp(scene), paperM = new THREE.MeshLambertMaterial({ map: T.paper }), woodM = new THREE.MeshLambertMaterial({ map: T.wood });
{ const f = add(RC, new THREE.PlaneGeometry(12, 14), new THREE.MeshLambertMaterial({ map: T.carpet }), 0, 0, -4.5, 2); f.rotation.x = -PI / 2 }
box(RC, 12, .1, 14, mat(0xd8ccb0), 0, 3.4, -4.5, 0); box(RC, .1, 3.4, 14, paperM, -5, 1.7, -4.5, 2); box(RC, .1, 3.4, 14, paperM, 5, 1.7, -4.5, 2); box(RC, 10, 3.4, .1, paperM, 0, 1.7, 1.6, 2);
box(RC, 3.4, 3.4, .1, paperM, -3.3, 1.7, -11, 2); box(RC, 3.4, 3.4, .1, paperM, 3.3, 1.7, -11, 2); box(RC, 3.2, 1.0, .1, paperM, 0, 2.9, -11, 2);
add(RC, new THREE.PlaneGeometry(3.2, 2.4), new THREE.MeshPhongMaterial({ color: 0x1a2a3a, transparent: true, opacity: .85, shininess: 100, specular: 0x8899aa }), 0, 1.2, -11, 0); glowSprite(RC, 0xffb070, 3, 2.2, 2.4, -13); box(RC, .08, 2.4, .12, mat(0xc8a040), 0, 1.2, -10.95, 0);
box(RC, 2.8, 1.0, .7, woodM, 0, .5, -.35, 3); box(RC, 3.0, .06, .82, mat(0x3a1e0c), 0, 1.03, -.35, 1);
const PH = grp(RC); PH.position.set(.55, 1.06, -.4); PH.rotation.y = -.35; box(PH, .26, .1, .2, mat(0x8a1a1a), 0, .05, 0, 1); { const hs = caps(PH, .035, .26, mat(0x8a1a1a), 0, .13, 0, 1); hs.rotation.z = PI / 2 }
add(PH, new THREE.PlaneGeometry(.12, .045), new THREE.MeshBasicMaterial({ map: T.dispH }), 0, .07, .101, 0); const phLamp = glowSprite(PH, 0xff3020, .25, .1, .1, .1);
const BOOK = add(RC, new THREE.PlaneGeometry(.56, .37), new THREE.MeshLambertMaterial({ map: T.book }), -.15, 1.065, -.38, 0); BOOK.rotation.x = -PI / 2;
const lampG = grp(RC); lampG.position.set(-.95, 1.06, -.5); { add(lampG, new THREE.CylinderGeometry(.06, .15, .14, 16, 1, true), new THREE.MeshLambertMaterial({ color: 0x1a6a3a, side: THREE.DoubleSide, emissive: 0x0a3a1a }), 0, .38, 0, 0); const p = add(lampG, G.cyl, mat(0xc8a040), 0, .18, 0, 0); p.scale.set(.015, .36, .015) }
const lampL = new THREE.PointLight(0xffc880, 0, 6, 1.3); lampL.position.set(-.95, 1.35, -.5); RC.add(lampL); const lampGl = glowSprite(RC, 0xffc070, .5, -.95, 1.38, -.5);
const TOWEL = box(RC, .34, .1, .26, mat(0xf2f0ea), .05, 1.11, -.45, 1);
const KB = add(RC, new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshLambertMaterial({ map: T.keys }), 0, 1.85, 1.54, 0); KB.rotation.y = PI;
for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { const n = (r < 2 ? 100 : 200) + (r % 2) * 8 + c + 1; const x = 1.2 - (75 + c * 124) / 1024 * 2.4, y = 1.85 + .6 - (68 + r * 122) / 512 * 1.2;
  const k = grp(RC); k.position.set(x, y, 1.5); add(k, G.cyl, mat(0x3a3a3a), 0, .02, 0, 0).scale.set(.006, .03, .006); if (n != 214) { add(k, G.cyl, mat(0xc8a040), 0, -.035, 0, 0).scale.set(.011, .06, .011); box(k, .05, .06, .012, mat(0x8a1a1a), 0, -.085, 0, 0) } }
const deskL = new THREE.PointLight(0xffd8a0, 0, 4, 1.4); deskL.position.set(0, 2.6, 1.0); RC.add(deskL);
const chand = new THREE.PointLight(0xffd0a0, 0, 14, 1.2); chand.position.set(0, 3.0, -5); RC.add(chand); glowSprite(RC, 0xffd8a0, 1.4, 0, 3.0, -5);
for (const x of [-3.2, 3.2]) { const a = grp(RC); a.position.set(x, 0, -6); box(a, .9, .45, .9, mat(0x6a1a20), 0, .25, 0, 3); box(a, .9, .7, .2, mat(0x6a1a20), 0, .75, -.35, 1); a.rotation.y = x < 0 ? PI / 2 : -PI / 2 }
{ const p = grp(RC); p.position.set(-4.3, 0, -9.8); add(p, G.cyl, mat(0x6a3a20), 0, .3, 0, 1).scale.set(.25, .6, .25); for (let i = 0; i < 7; i++) { const l = sph(p, .3, mat(0x2a5a2a), Math.sin(i * 2) * .25, .9 + hash(i) * .5, Math.cos(i * 2) * .25, 1); l.scale.set(.18, .32, .12) } }
// ------------------------------------------------------------------ 2nd floor corridor (x = 50): z +2 .. -14
const CO = grp(scene); CO.position.set(50, 0, 0); const paperDM = new THREE.MeshLambertMaterial({ map: T.paperD });
{ const f = add(CO, new THREE.PlaneGeometry(2.4, 17), new THREE.MeshLambertMaterial({ map: T.carpetD }), 0, 0, -6, 2); f.rotation.x = -PI / 2 }
box(CO, .1, 2.8, 17, paperDM, -1.2, 1.4, -6, 2); box(CO, .1, 2.8, 7.9, paperDM, 1.2, 1.4, -4.45, 2); box(CO, .1, 2.8, 7.9, paperDM, 1.2, 1.4, -13.45 + 2.0, 2); box(CO, .1, .6, 1.2, paperDM, 1.2, 2.5, -9, 2);
box(CO, 2.4, .1, 17, mat(0x8a8274), 0, 2.8, -6, 0); box(CO, 2.4, 2.8, .1, paperDM, 0, 1.4, -14.4, 2); box(CO, 2.4, 2.8, .1, paperDM, 0, 1.4, 2.4, 2);
for (const [s, z, n] of [[-1, -2, '209'], [1, -3, '210'], [-1, -5, '211'], [1, -6, '212'], [-1, -8, '213'], [-1, -11, '215'], [1, -12, '216']]) { const d = add(CO, new THREE.PlaneGeometry(.9, 2.1), new THREE.MeshLambertMaterial({ map: T.door }), s * 1.14, 1.05, z, 0); d.rotation.y = -s * PI / 2; const p = add(CO, new THREE.PlaneGeometry(.2, .1), basic(0xffffff, { map: T.num(n) }), s * 1.13, 1.65, z, 0); p.rotation.y = -s * PI / 2 }
const D214 = grp(CO); D214.position.set(1.2, 0, -8.55); { const d = add(D214, new THREE.PlaneGeometry(.9, 2.1), new THREE.MeshLambertMaterial({ map: T.door, side: THREE.DoubleSide }), 0, 1.05, -.45, 0); d.rotation.y = -PI / 2; const p = add(D214, new THREE.PlaneGeometry(.2, .1), basic(0xffffff, { map: T.num('214') }), -.01, 1.65, -.45, 0); p.rotation.y = -PI / 2 } D214.rotation.y = -.6;
const d214L = new THREE.PointLight(0xffc890, 0, 5, 1.2); d214L.position.set(1.9, 1.2, -9); CO.add(d214L); const d214G = glowSprite(CO, 0xb8c8ff, 2.2, 1.45, 1.1, -9);
{ const f = add(CO, new THREE.PlaneGeometry(1.6, 2.8), new THREE.MeshLambertMaterial({ color: 0x3a3a44 }), 2.0, 1.4, -9.0, 0); f.rotation.y = -PI / 2 }
const plM = new THREE.MeshPhongMaterial({ color: 0xd8e0e0, transparent: true, opacity: .28, side: THREE.DoubleSide, shininess: 80, depthWrite: false });
for (const [x, z] of [[-.5, -3.6], [.6, -6.8]]) { const p = add(CO, new THREE.PlaneGeometry(1.4, 2.6), plM, x, 1.4, z, 0); p.rotation.y = .1 }
const STEPS = []; for (let i = 0; i < 16; i++) { const s = add(CO, new THREE.CircleGeometry(.06, 10), basic(0x1a120c, { transparent: true, opacity: .7 }), (i % 2 ? .12 : -.12) + i * .045, .006, .5 - i * .6, 0); s.rotation.x = -PI / 2; s.scale.set(.85, 1.9, 1); STEPS.push(s) }
const coL = new THREE.PointLight(0xd8e0c0, 0, 7, 1.3); coL.position.set(0, 2.6, -5); CO.add(coL); const coB = glowSprite(CO, 0xe8f0d0, .6, 0, 2.7, -5);
{ const t2 = add(CO, new THREE.PlaneGeometry(.5, .5), new THREE.MeshLambertMaterial({ map: T.two }), -1.14, 1.8, 1.4, 0); t2.rotation.y = PI / 2 }
// ------------------------------------------------------------------ room 214 (x = 80): door at z = 2, TV at z = -2.8
const RM = grp(scene); RM.position.set(80, 0, 0);
{ const f = add(RM, new THREE.PlaneGeometry(4.4, 5.4), new THREE.MeshLambertMaterial({ map: T.carpetD }), 0, 0, -.5, 2); f.rotation.x = -PI / 2 }
box(RM, .1, 2.8, 5.4, paperDM, -2.2, 1.4, -.5, 2); box(RM, .1, 2.8, 5.4, paperDM, 2.2, 1.4, -.5, 2); box(RM, 4.4, 2.8, .1, paperDM, 0, 1.4, -3.2, 2); box(RM, 4.4, .1, 5.4, mat(0x8a8274), 0, 2.8, -.5, 0); box(RM, 4.4, 2.8, .1, paperDM, 0, 1.4, 2.2, 2);
const bed = grp(RM); bed.position.set(1.2, 0, -.4); box(bed, 1.5, .45, 2.1, woodM, 0, .23, 0, 3); box(bed, 1.45, .14, 2.0, mat(0xe8e2d8), 0, .52, 0, 3); box(bed, 1.5, .55, .1, woodM, 0, .4, -1.05, 1); box(bed, .5, .12, .3, mat(0xf2eee6), -.35, .64, -.75, 1); box(bed, .5, .12, .3, mat(0xf2eee6), .35, .64, -.75, 1);
const chair = grp(RM); chair.position.set(-.8, 0, -1.0); box(chair, .9, .45, .8, mat(0x5a2a30), 0, .23, 0, 3); box(chair, .9, .55, .2, mat(0x5a2a30), 0, .72, .35, 1); for (const s of [-1, 1]) box(chair, .15, .3, .8, mat(0x5a2a30), s * .45, .55, 0, 1);
box(RM, 1.2, .8, .5, woodM, -.8, .4, -2.9, 3); box(RM, .7, .55, .45, mat(0x2a2a2a), -.8, 1.08, -2.85, 1); add(RM, new THREE.PlaneGeometry(.58, .44), new THREE.MeshBasicMaterial({ map: TV }), -.8, 1.08, -2.62, 0);
const tvL = new THREE.PointLight(0xb8c8ff, 0, 6, 1.2); tvL.position.set(-.8, 1.1, -2.2); RM.add(tvL); const tvG = glowSprite(RM, 0xb8c8ff, 1.6, -.8, 1.08, -2.5);
const NS = grp(RM); NS.position.set(1.85, 0, -1.8); box(NS, .5, .55, .45, woodM, 0, .28, 0, 3); const PH2 = grp(NS); PH2.position.set(0, .56, .02); PH2.rotation.y = -PI / 2 + .5; box(PH2, .24, .09, .18, mat(0xd8cdb0), 0, .045, 0, 1); { const hs2 = caps(PH2, .032, .24, mat(0xd8cdb0), 0, .12, 0, 1); hs2.rotation.z = PI / 2 }
add(PH2, new THREE.PlaneGeometry(.12, .045), new THREE.MeshBasicMaterial({ map: T.dispR }), 0, .065, .091, 0); const ph2Lamp = glowSprite(PH2, 0xff3020, .22, .09, .09, .09);
box(RM, 1.4, 2.2, .06, mat(0x6a2a2a), -1.3, 1.5, -3.12, 0); const rmL = new THREE.PointLight(0xffb060, 0, 5, 1.4); rmL.position.set(1.85, 1.2, -1.8); RM.add(rmL);
const sra = makeChar({ skin: 0xd0c8c0, shirt: 0x6a4a5a, pants: 0x3a2a30, skirt: 0x3a2a30, hair: 0xdcdcdc, style: 'bun', h: .92, seed: 31 });
// ------------------------------------------------------------------ stairwell (x = 120): flight going down towards -Z, painted "2" on the lower landing wall
const ST = grp(scene); ST.position.set(120, 0, 0); const stairWM = new THREE.MeshLambertMaterial({ map: T.stairW });
for (let i = 0; i < 14; i++) box(ST, 1.4, .18, .3, mat(0x8a8478), 0, -i * .18 - .09, -i * .3, 3);
box(ST, 1.6, .2, 2, mat(0x8a8478), 0, -.1, 1.2, 3); box(ST, 1.6, .2, 2, mat(0x8a8478), 0, -14 * .18 - .1, -4.9, 3);
box(ST, .1, 7, 10, stairWM, -.8, .5, -2, 2); box(ST, .1, 7, 10, stairWM, .8, .5, -2, 2); box(ST, 1.6, 7, .1, stairWM, 0, .5, -5.9, 2); box(ST, 1.6, 7, .1, stairWM, 0, .5, 2.2, 2); box(ST, 1.6, .1, 10, mat(0x9a9488), 0, 3.0, -2, 0);
add(ST, new THREE.PlaneGeometry(.9, .9), new THREE.MeshLambertMaterial({ map: T.two }), 0, -1.0, -5.84, 0); { const t2 = add(ST, new THREE.PlaneGeometry(.6, .6), new THREE.MeshLambertMaterial({ map: T.two }), 0, 1.6, 2.14, 0); t2.rotation.y = PI }
{ const rail = add(ST, G.cyl, mat(0x3a2a1a), .65, -.4, -2.0, 0); rail.scale.set(.03, 4.8, .03); rail.rotation.x = PI / 2 - Math.atan2(.18, .3) }
const stL = new THREE.PointLight(0xd8e0c0, 0, 9, 1.2); stL.position.set(0, 1.4, -2.5); ST.add(stL); glowSprite(ST, 0xe8f0d0, .6, .7, 1.6, -2.5);
const exG = glowSprite(ST, 0x30ff80, 1.0, -.6, 1.0, -5.8);
const winS = add(ST, new THREE.PlaneGeometry(.9, 1.2), new THREE.MeshBasicMaterial({ map: T.sky }), .74, 1.3, 1.0, 0); winS.rotation.y = -PI / 2; const sunL = new THREE.DirectionalLight(0xffe8c8, 0); sunL.position.set(130, 6, 1); sunL.target.position.set(120, 0, -1); scene.add(sunL, sunL.target);
const ger = makeChar({ skin: 0xc89a78, shirt: 0x2a2a3a, pants: 0x2a2a3a, tie: 0x8a1a1a, hair: 0xbdbdbd, style: 'short', stache: 1, h: 1.0, seed: 32 });
// ------------------------------------------------------------------ environment
const cN = new THREE.Color(0x07060a), cDay = new THREE.Color(0x8a8070);
function env(o) {
  const t = o.t, day = o.day ?? 0; bg.copy(cN).lerp(cDay, day); scene.fog.color.copy(bg); scene.fog.density = o.fogD ?? .03;
  const fl = o.flick && hash(Math.floor(t * 14)) < .35 ? .15 : 1;
  LI(lampL, (o.lamp ?? 0) * 3 * fl); lampGl.material.opacity = (o.lamp ?? 0) * fl; LI(deskL, (o.desk ?? 0) * 2 * fl); LI(chand, (o.chand ?? 0) * 3 * fl);
  const rg = o.ring ? (Math.floor(t * 4) % 2) : 0; phLamp.material.opacity = o.ringR ? rg : 0; ph2Lamp.material.opacity = o.ring2 ? rg : 0;
  LI(coL, (o.co ?? 0) * 2.5 * (hash(Math.floor(t * 9)) < .2 ? .2 : 1)); coB.material.opacity = o.co ?? 0; LI(d214L, (o.co ?? 0) * 4); d214G.material.opacity = (o.co ?? 0) * (.6 + .25 * hash(Math.floor(t * 20)));
  STEPS.forEach((s, i) => s.visible = i < (o.steps ?? 0));
  const tvv = o.tv ?? 0; LI(tvL, tvv * (1.6 + .8 * hash(Math.floor(t * 20)))); tvG.material.opacity = tvv * .5; if (tvv) drawTV(t); LI(rmL, o.rm ?? 0);
  LI(stL, (o.st ?? 0) * 2.5 * fl); exG.material.opacity = (o.st ?? 0) > 0 ? .8 : 0; LI(sunL, day * 2.2);
  hemi.intensity = o.hemi ?? .3; hemi.color.setHex(day ? 0xfff0e0 : 0x9a90b0); R.toneMappingExposure = o.exp ?? 1.35; LI(flash, o.flash ?? 0);
  TOWEL.visible = !!o.towel;
}
const ENDQ = (ek, a, b, nxt) => ek > 0 ? { k: ek, q: '¿VOS QUÉ<br>HARÍAS?', a, b, cta: 'COMENTÁ  A  o  B', nxt } : null;
const E = 1.3; // seated behind the desk
const stairY = z => 1.6 + Math.min(0, z) * .6;
function sraChair(t, o = {}) { pose(sra, { t, x: 79.2, z: -.95, ry: PI, sit: 1, noblink: 1, aL: [-.5, .1], aR: [-.5, .1], ...o }); sra.g.position.y = .12 }
let K1, K2, K2b, K3;
// ================================================================== PARTE 1
function P1(t) {
  const O = { tag: sr(t, 3.2, 3.8) * .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  K1 = K1 || path([[0, [.1, E, .25], [.55, 1.08, -.4], 48], [3.0, [.15, E, .2], [.55, 1.1, -.4], 40], [Ln.h1.start + 5.5, [.25, E, .05], [.55, 1.12, -.3], 30],
    [Ln.h2.start + 1.5, [0, E + .1, .3], [0, 1.5, -8], 62], [Ln.h2.end - .5, [-.1, E + .1, .3], [-1.5, 1.4, -8], 60], [M.pick + .4, [0, E, .25], [.3, 1.2, -4], 54],
    [Ln.c1.end, [0, E, .25], [0, 1.4, -9], 50], [Ln.c2.end, [0, E, .2], [-.3, 1.4, -10], 44], [M.book + 1.0, [-.1, E + .1, .15], [-.15, 1.06, -.38], 40], [Ln.h3.start + 5, [-.05, E + .1, .1], [0, 1.06, -.4], 32],
    [Ln.h3.end - .3, [-.05, E + .1, .1], [0, 1.06, -.4], 30], [M.key + .9, [0, E + .2, -.2], [0, 1.9, 1.5], 56], [Ln.h4.end - .6, [-.2, E + .1, .5], [-.43, 1.33, 1.5], 34],
    [M.sting - .01, [-.2, E + .1, .5], [-.43, 1.33, 1.5], 30], [M.sting + .25, [0, E + .1, .1], [0, 1.45, -1.3], 48], [C.dur, [0, E + .1, .1], [0, 1.5, -1.3], 44]]);
  const c = evalPath(K1, t);
  env({ t, lamp: 1, desk: .7, chand: .35, ring: t < M.pick, ringR: 1, flick: scare, hemi: .3, exp: 1.4 });
  if (t > M.sting) pose(sra, { t, x: 0, z: -1.3, ry: 0, look: cam.position, glow: .9, eye: 1.15, pupil: .4, noblink: 1, aL: [-.2, .05], aR: [-.2, .05] });
  arms(t, {});
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.4 : 0)), 0, scare && t - M.sting < .3 ? 1 : 0);
  Object.assign(O, { title: win(t, M.title - .1, M.title + 2.4, .3, .25), titleY: 380, tint: 'rgba(160,110,60,.10)', black: 1 - ramp(t, 0, .35),
    white: scare && t - M.sting < .09 ? .3 : 0, red: sr(t, M.sting - .1, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.4)) * .25,
    alert: { k: Math.min(ramp(t, 1.0, 1.4), 1 - ramp(t, Ln.c2.end + .2, Ln.c2.end + .6)), buzz: t < M.pick ? 1 : 0, kk: t < M.pick ? 'LLAMADA INTERNA' : 'EN LLAMADA', m: 'HABITACIÓN 214', s: t < M.pick ? 'Segundo piso · clausurado' : '00:' + String(Math.floor(t - M.pick)).padStart(2, '0'), col: ['#8a5a1a', '#5a3408'] },
    end: ENDQ(t - M.endcard, 'SUBÍS CON LA TOALLA', 'DESCONECTÁS EL TEL.', 'Lo que pasó después: <i>PARTE 2</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 2
function P2(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  const stairs = t < M.corr, room = t >= Ln.h3.start + 2.6, X = 50, RX = 80;
  let c;
  if (stairs) { const z = lerp(-4.0, .9, ramp(t, 0, M.corr)); c = { p: [120, stairY(z), z], yaw: 0, pitch: .3, fov: 60 } }
  else if (!room) { K2 = K2 || path([[M.corr, [X, 1.6, 1.6], [X, .3, -6], 62], [Ln.h2.start + 4, [X - .05, 1.6, -.6], [X + .1, .4, -6], 60], [Ln.h2.end - 1.5, [X - .1, 1.6, -5.2], [X + .4, .8, -9.5], 58], [M.door + 1, [X - .2, 1.6, -7.4], [X + 1.2, 1.2, -9.1], 54], [Ln.h3.start + 2.6, [X + .3, 1.6, -8.4], [X + 1.6, 1.2, -9.1], 46]]); c = evalPath(K2, t) }
  else { K2b = K2b || path([[Ln.h3.start + 2.6, [RX + .7, 1.6, 1.8], [RX - .8, 1.1, -2.8], 56], [Ln.y1.start, [RX + .6, 1.6, 1.2], [RX - .8, 1.1, -1.5], 52], [Ln.c1.end, [RX + .5, 1.6, .6], [RX - .8, 1.15, -1.2], 46],
    [M.ring + .8, [RX + .9, 1.6, -.3], [RX + 1.85, .62, -1.8], 46], [Ln.h4.end - 1.5, [RX + 1.4, 1.5, -.9], [RX + 1.85, .62, -1.8], 34], [M.sting - .01, [RX + 1.4, 1.5, -.9], [RX + 1.85, .62, -1.8], 32],
    [M.sting + .25, [RX + .5, 1.6, 0], [RX - .8, 1.2, -1.0], 36], [C.dur, [RX + .5, 1.6, 0], [RX - .8, 1.2, -1.0], 32]]); c = evalPath(K2b, t) }
  env({ t, st: stairs ? .6 : 0, co: !stairs && !room ? 1 : 0, steps: Math.floor(ramp(t, Ln.h2.start + 3, Ln.h2.end - 1) * 16), tv: room ? 1 : 0, rm: room ? .6 : 0, ring: t > M.ring, ring2: 1, flash: room ? 0 : 1.6, flick: scare, hemi: .25 + .15 * (room ? 0 : sr(t, M.door - 1.5, M.door)), exp: 1.45 + .55 * (room ? 0 : sr(t, M.door - 1.5, M.door)), fogD: room ? .02 : .05 });
  if (room) sraChair(t, t > M.sting ? { hyAbs: 1.25, glow: .9, eye: 1.15, pupil: .4 } : { hyAbs: 0 });
  arms(t, room ? {} : { flash: 1 });
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.4 : 0)), stairs || (t > M.corr && t < M.door) ? .45 : 0, scare && t - M.sting < .3 ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: 'rgba(160,110,60,.10)', black: Math.max(1 - ramp(t, 0, .3), win(t, M.corr - .25, M.corr + .25, .2, .25), win(t, Ln.h3.start + 2.35, Ln.h3.start + 2.85, .2, .25)),
    white: scare && t - M.sting < .09 ? .3 : 0, red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .25,
    alert: { k: Math.min(ramp(t, M.ring + .3, M.ring + .7), 1 - ramp(t, M.sting - .2, M.sting)), buzz: 1, kk: 'LLAMADA INTERNA', m: 'RECEPCIÓN', s: 'Planta baja', col: ['#8a5a1a', '#5a3408'] },
    end: ENDQ(t - M.endcard, 'ATENDÉS', 'SALÍS CORRIENDO', 'El final: <i>PARTE 3</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 3
function P3(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  const room = t < M.run, runS = t >= M.run && t < M.day, day = t >= M.day && t < M.night, night = t >= M.night, RX = 80;
  let c;
  if (room) { K3 = K3 || path([[0, [RX + 1.4, 1.5, -.9], [RX + 1.85, .62, -1.8], 34], [Ln.h2.end, [RX + 1.0, 1.58, -.4], [RX + 1.7, .7, -1.8], 44], [Ln.t2.start + 2, [RX + .7, 1.6, 0], [RX + .2, 1.1, -1.8], 48], [M.turn, [RX + .5, 1.6, .1], [RX - .8, 1.2, -1.0], 40], [M.turn + 1.2, [RX + .3, 1.6, -.2], [RX - .8, 1.25, -1.0], 30], [M.run, [RX + .3, 1.6, -.2], [RX - .8, 1.25, -1.0], 26]]); c = evalPath(K3, t) }
  else if (runS) { const k = ((t - M.run) / 1.6) % 1, z = lerp(.9, -3.3, k); c = { p: [120, stairY(z), z], yaw: PI, pitch: -.3 + .06 * Math.sin(t * 3), fov: 64 } }
  else if (day) { const k = sr(t, M.day, M.day + 3); c = { p: [119.9, .05, -1.5], yaw: lerp(.25, .05, k), pitch: lerp(.15, .5, sr(t, Ln.g1.start - .8, Ln.g1.start + .6)), fov: 56 } }
  else { const k = sr(t, M.night, M.night + 5); c = { p: [.1, E, .25 - k * .1], yaw: lerp(PI - .75, PI - .45, k) + .5 * sr(t, Ln.h5.end, Ln.c2.start), pitch: lerp(-.25, -.34, sr(t, Ln.h5.end, Ln.c2.start)), fov: lerp(54, 44, k) };
    if (t > M.sting) { const k2 = sr(t, M.sting, M.sting + .25); c = { p: [0, E + .1, .1], yaw: PI, pitch: lerp(-.3, .08, k2), fov: 48 } } }
  if (room) { env({ t, tv: 1, rm: .6, hemi: .25, exp: 1.45, fogD: .02 }); const tk = sr(t, M.turn, M.turn + 1.6); sraChair(t, { hyAbs: lerp(1.25, PI, tk), glow: .9, eye: 1.15, pupil: .4, smile: t > Ln.c1.start ? .3 : 0 }) }
  else if (runS) env({ t, st: 1, hemi: .25, exp: 1.4, fogD: .05, flick: true });
  else if (day) { env({ t, day: 1, st: .3, hemi: .9, exp: 1.15, fogD: .01 }); pose(ger, { t, x: 120.1, y: 0, z: .8, ry: PI, look: cam.position, talk: talk('g1', t), brow: .4, aL: [-.4, .1], aR: [-.9, .2] }) }
  else { env({ t, lamp: 1, desk: .5, chand: .25, ring: t < Ln.c2.start - .3, ringR: 1, towel: t > Ln.c2.start, flick: scare, hemi: .25, exp: 1.4 });
    if (t > M.sting) pose(sra, { t, x: 0, z: -1.3, ry: 0, look: cam.position, glow: .9, eye: 1.15, pupil: .4, noblink: 1 }) }
  arms(t, {});
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)), runS ? 1 : 0, (scare && t - M.sting < .3) || (t > M.turn + 1 && t < M.turn + 1.25) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: day ? 'rgba(255,220,180,.08)' : 'rgba(160,110,60,.10)', grain: scare ? .17 : .11,
    black: Math.max(1 - ramp(t, 0, .3), win(t, M.run - .2, M.run + .2, .15, .2), win(t, M.day - .3, M.day + .3, .25, .3), win(t, M.night - .3, M.night + .3, .25, .3)), white: scare && t - M.sting < .09 ? .3 : 0,
    red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .22,
    alert: room ? { k: Math.min(ramp(t, .2, .5), 1 - ramp(t, M.turn - .3, M.turn)), kk: 'EN LLAMADA', m: 'RECEPCIÓN', s: 'Planta baja', col: ['#8a5a1a', '#5a3408'] } : night ? { k: Math.min(ramp(t, Ln.h5.end - .5, Ln.h5.end - .1), 1 - ramp(t, M.sting - .2, M.sting)), buzz: t < Ln.c2.start - .3 ? 1 : 0, kk: 'LLAMADA INTERNA', m: 'HABITACIÓN 214', s: '03:15', col: ['#8a5a1a', '#5a3408'] } : null,
    end: t > M.endcard ? { k: t - M.endcard, q: '¿VOS HUBIERAS<br>VUELTO ESA<br>NOCHE?', qs: 118, cta: 'COMENTÁ  SÍ  o  NO', nxt: '<i>FIN</i>  ·  Seguime para más historias' } : null });
  overlay(t, O);
}
run([null, P1, P2, P3]);
