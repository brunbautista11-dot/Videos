// EL ROLLO — baño usado como cuarto oscuro, POV de Lucía. P1/P2/P3 son funciones puras del tiempo.
import { THREE, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, caps, sph, glowSprite, grp, hemi, makeChar, pose, talk, hideAll, rig, phone, phoneScr, LI, ARMP, arms, path, evalPath, setCam, bg, init, overlay, flash, run } from './core.js';
import { Reflector } from './node_modules/three/examples/jsm/objects/Reflector.js';
init({ tag: 'EL ROLLO', title: 'EL ROLLO', titleSize: 190, sleeve: 0x7a2e5a, skin: 0xe2b392,
  spk: { yo: ['#ffe14d', 'LUCÍA', 0], in: ['#ffb3c8', '', 1], cosa: ['#ff4a3a', 'EL FOTÓGRAFO', 1], tel: ['#7dffb0', 'CARO · TELÉFONO', 1], fer: ['#ffd27a', 'EL FERIANTE', 0] } });
// ------------------------------------------------------------------ drawings (photos)
function person(g, x, y, s, col, hair, back = 0) {
  g.fillStyle = col; g.beginPath(); g.ellipse(x, y + s * 1.25, s * 1.05, s * .9, 0, PI, 0); g.fill(); g.fillRect(x - s * 1.05, y + s * 1.25, s * 2.1, s * 1.6);
  g.fillStyle = hair ? '#e0b896' : col; g.beginPath(); g.ellipse(x, y + s * .35, s * .5, s * .62, 0, 0, 7); g.fill();
  if (hair) { g.fillStyle = hair; g.beginPath(); g.ellipse(x, y + s * (back ? .4 : .1), s * .56, s * (back ? .75 : .45), 0, back ? 0 : PI, back ? 7 : 0); g.fill(); if (back) g.fillRect(x - s * .56, y + s * .4, s * 1.12, s * .9) }
}
function sepia(g, w, h, k = .25) { g.fillStyle = `rgba(90,60,30,${k})`; g.globalCompositeOperation = 'multiply'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; speck(g, w, h, 900, .18, '30,20,10'); const v = g.createRadialGradient(w / 2, h / 2, w * .2, w / 2, h / 2, w * .8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = v; g.fillRect(0, 0, w, h) }
const PH = {};
PH.sleep = tex(256, 320, (g, w, h) => { g.fillStyle = '#2a2a2e'; g.fillRect(0, 0, w, h); const f = g.createRadialGradient(128, 170, 10, 128, 170, 200); f.addColorStop(0, '#d8d8d8'); f.addColorStop(1, '#2a2a2a'); g.fillStyle = f; g.fillRect(20, 40, 216, 260);
  g.fillStyle = '#f2f2f0'; g.fillRect(50, 70, 156, 60); g.fillStyle = '#8a8a90'; g.fillRect(30, 140, 196, 150); g.fillStyle = '#9a9aa2'; for (let i = 0; i < 5; i++) g.fillRect(30, 150 + i * 28, 196, 8);
  g.fillStyle = '#e0c8b0'; g.beginPath(); g.ellipse(120, 112, 30, 36, .3, 0, 7); g.fill(); g.fillStyle = '#3a2418'; g.beginPath(); g.ellipse(112, 100, 40, 42, .3, 3.3, 6.6); g.fill(); g.fillRect(80, 92, 30, 60);
  g.strokeStyle = '#3a2a20'; g.lineWidth = 2; g.beginPath(); g.moveTo(122, 116); g.lineTo(134, 112); g.moveTo(108, 122); g.lineTo(118, 120); g.stroke(); g.fillStyle = '#c8b8a8'; g.fillRect(150, 150, 50, 22); sepia(g, w, h) });
PH.street = tex(256, 320, (g, w, h) => { g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a5a5a'; g.beginPath(); g.moveTo(0, 320); g.lineTo(110, 150); g.lineTo(146, 150); g.lineTo(256, 320); g.fill(); g.fillStyle = '#7a7a7a'; g.fillRect(0, 60, 100, 160); g.fillRect(160, 40, 96, 190); g.fillStyle = '#3a3a3a'; for (let i = 0; i < 6; i++) { g.fillRect(14 + (i % 2) * 44, 80 + Math.floor(i / 2) * 44, 26, 30); g.fillRect(176 + (i % 2) * 40, 64 + Math.floor(i / 2) * 50, 24, 34) } g.fillRect(70, 100, 4, 140); g.fillRect(190, 90, 4, 150); sepia(g, w, h) });
PH.bldg = tex(256, 320, (g, w, h) => { g.fillStyle = '#9a9894'; g.fillRect(0, 0, w, h); for (let y = 0; y < 320; y += 22) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, y, w, 2) } g.fillStyle = '#3a3630'; g.fillRect(70, 80, 116, 240); g.fillStyle = '#6a7a84'; g.fillRect(84, 96, 88, 120); g.fillStyle = '#ddd'; g.font = '900 30px Inter'; g.textAlign = 'center'; g.fillText('1450', 128, 60); g.fillStyle = '#c8a860'; g.fillRect(160, 230, 8, 30); sepia(g, w, h) });
PH.door = tex(256, 320, (g, w, h) => { g.fillStyle = '#b8b0a0'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a3a24'; g.fillRect(60, 30, 136, 290); g.strokeStyle = '#3a2414'; g.lineWidth = 6; g.strokeRect(78, 50, 100, 110); g.strokeRect(78, 180, 100, 120); g.fillStyle = '#d8c070'; g.beginPath(); g.arc(176, 190, 8, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(128, 40, 5, 0, 7); g.fill(); g.fillStyle = '#e8e0c8'; g.font = '900 34px Inter'; g.textAlign = 'center'; g.fillText('4B', 128, 120); sepia(g, w, h) });
PH.now = tex(256, 320, (g, w, h) => { g.fillStyle = '#e8b0a0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b88070'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 210); g.stroke(); g.beginPath(); g.moveTo(0, i * 26); g.lineTo(w, i * 26); g.stroke() } g.fillStyle = '#8a5040'; g.fillRect(0, 210, w, 110); g.fillStyle = '#c84a30'; g.beginPath(); g.arc(30, 40, 18, 0, 7); g.fill();
  g.fillStyle = '#0a0202'; g.beginPath(); g.ellipse(200, 60, 34, 42, 0, 0, 7); g.fill(); g.fillRect(150, 92, 106, 230);
  person(g, 118, 70, 70, '#4a1a2a', '#1a0a06', 1);
  g.fillStyle = '#050101'; g.save(); g.translate(170, 152); g.rotate(-.35); g.fillRect(-60, -10, 70, 22); for (let i = 0; i < 4; i++) g.fillRect(-82, -12 + i * 7, 26, 5); g.restore(); sepia(g, w, h, .1) });
PH.black = tex(64, 64, (g, w, h) => { g.fillStyle = '#0c0c0e'; g.fillRect(0, 0, w, h); blot(g, w, h, 4, .2, '60,60,70', 20) });
PH.blank = tex(64, 64, (g, w, h) => { g.fillStyle = '#f4f0ea'; g.fillRect(0, 0, w, h) });
// ------------------------------------------------------------------ dynamic phone screen + camera counter
const pc = document.createElement('canvas'); pc.width = 280; pc.height = 600; const px = pc.getContext('2d'); const PSCR = new THREE.CanvasTexture(pc); PSCR.colorSpace = THREE.SRGBColorSpace; let pLast = '';
function tile(g, x, y, w, h, k, me = 1) { // selfie with him behind, k = closeness 0..1
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const bgc = g.createLinearGradient(0, y, 0, y + h); bgc.addColorStop(0, '#8a9aa8'); bgc.addColorStop(1, '#3a4250'); g.fillStyle = bgc; g.fillRect(x, y, w, h);
  const s = w * (.12 + .22 * k); g.fillStyle = '#050608'; g.beginPath(); g.ellipse(x + w * (.78 - .2 * k), y + h * (.3 - .05 * k), s * .55, s * .7, 0, 0, 7); g.fill(); g.fillRect(x + w * (.78 - .2 * k) - s * .9, y + h * (.3 - .05 * k) + s * .5, s * 1.8, h);
  if (me) person(g, x + w * .42, y + h * .3, w * .26, '#7a2e5a', '#3a2014');
  if (me) { g.fillStyle = '#3a1a10'; g.beginPath(); g.arc(x + w * .38, y + h * .33, 2, 0, 7); g.arc(x + w * .46, y + h * .33, 2, 0, 7); g.fill(); g.strokeStyle = '#7a2a20'; g.lineWidth = 2; g.beginPath(); g.arc(x + w * .42, y + h * .36, w * .05, .2, PI - .2); g.stroke() }
  g.restore() }
function drawPhone(mode, k = 0) {
  const key = mode + '|' + k.toFixed(2); if (key == pLast) return; pLast = key; const g = px, w = 280, h = 600; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.textAlign = 'center';
  if (mode == 'photo') { // the photo: him pressed against the glass, filling the screen
    const bgc = g.createLinearGradient(0, 0, 0, h); bgc.addColorStop(0, '#c8ccd0'); bgc.addColorStop(1, '#6a7078'); g.fillStyle = bgc; g.fillRect(0, 40, w, 500);
    const s = 1 + k * .25; g.fillStyle = '#050608'; g.beginPath(); g.ellipse(w / 2, 250, 110 * s, 140 * s, 0, 0, 7); g.fill(); g.fillRect(w / 2 - 150 * s, 330, 300 * s, 300);
    for (const sx of [-1, 1]) { g.fillStyle = '#0a0b0e'; g.beginPath(); g.ellipse(w / 2 + sx * 120, 420, 34, 56, sx * .3, 0, 7); g.fill() }
    g.fillStyle = `rgba(255,255,255,${.5 * k})`; g.beginPath(); g.arc(w / 2 - 38, 230, 5, 0, 7); g.arc(w / 2 + 38, 230, 5, 0, 7); g.fill();
    g.fillStyle = '#111'; g.fillRect(0, 0, w, 40); g.fillStyle = '#fff'; g.font = '700 15px Inter'; g.fillText('IMG_0436', w / 2, 26) }
  else if (mode == 'gal') { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 22px Inter'; g.textAlign = 'left'; g.fillText('Galería', 14, 36);
    for (let i = 0; i < 12; i++) { const x = 4 + (i % 3) * 92, y = 52 + Math.floor(i / 3) * 132; tile(g, x, y, 88, 126, i / 11) } g.textAlign = 'center' }
  else if (mode == 'front') { tile(g, 0, 0, w, h, .55 + .45 * k); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, 0, w, 44); g.fillStyle = '#fff'; g.font = '700 16px Inter'; g.fillText('SELFIE', w / 2, 30) }
  else if (mode == 'call') { g.fillStyle = '#0f2a1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a6a5a'; g.beginPath(); g.arc(w / 2, 190, 60, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '900 60px Inter'; g.fillText('C', w / 2, 212); g.font = '900 40px Inter'; g.fillText('CARO', w / 2, 310); g.font = '700 22px Inter'; g.fillText('en llamada…', w / 2, 350); g.fillStyle = '#c8141f'; g.beginPath(); g.arc(w / 2, 500, 36, 0, 7); g.fill() }
  PSCR.needsUpdate = true }
phoneScr.material.map = PSCR; phoneScr.material.needsUpdate = true;
const cc = document.createElement('canvas'); cc.width = 128; cc.height = 128; const cx = cc.getContext('2d'); const CNT = new THREE.CanvasTexture(cc); CNT.colorSpace = THREE.SRGBColorSpace; let cLast = -1;
function drawCnt(n) { if (n == cLast) return; cLast = n; const g = cx; g.fillStyle = '#16161a'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#8a8a90'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.font = '900 56px Inter'; g.textAlign = 'center'; g.fillText(String(n), 64, 84); g.fillStyle = '#ff3a2a'; g.beginPath(); g.moveTo(64, 10); g.lineTo(56, 24); g.lineTo(72, 24); g.fill(); CNT.needsUpdate = true }
// ------------------------------------------------------------------ world: bathroom x -1.6..1.6, z -1.5..1.5, ceiling 2.6
T.tile = tex(256, 256, (g, w, h) => { g.fillStyle = '#e8e6e0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8a49a'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke() } blot(g, w, h, 10, .1, '80,70,50', 60); speck(g, w, h, 600, .08) }, 3, 3);
T.flr = tex(256, 256, (g, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#2a2a2e' : '#d8d4cc'; g.fillRect(x * 64, y * 64, 64, 64) } speck(g, w, h, 900, .15) }, 3, 3);
const B = grp(scene), BZ = -1.5, CY = .9;
{ const f = add(B, new THREE.PlaneGeometry(3.2, 3), new THREE.MeshLambertMaterial({ map: T.flr }), 0, 0, 0, 2); f.rotation.x = -PI / 2 }
const tileM = new THREE.MeshLambertMaterial({ map: T.tile });
box(B, 3.2, 2.6, .1, tileM, 0, 1.3, BZ - .05, 2); box(B, .1, 2.6, 3, tileM, -1.65, 1.3, 0, 2); box(B, .1, 2.6, 3, tileM, 1.65, 1.3, 0, 2); box(B, 3.2, 2.6, .1, tileM, 0, 1.3, 1.55, 2); box(B, 3.2, .1, 3, mat(0xd8d4cc), 0, 2.62, 0, 0);
box(B, .9, 2.05, .05, mat(0x6a4a34), .6, 1.02, 1.49, 0); // door
// counter with trays (left/back)
box(B, 2.0, CY, .6, mat(0x4a3a30), -.6, CY / 2, -1.2, 3); box(B, 2.04, .04, .64, mat(0xc8c4b8), -.6, CY + .02, -1.2, 3);
const TRAYS = []; [[-1.08, 0xe8e8e8], [-.55, 0xc83a2a], [-.02, 0x8a8a90]].forEach(([x, c]) => { const g = grp(B); g.position.set(x, CY + .04, -1.15); const m = mat(c); box(g, .4, .05, .02, m, 0, .025, .15, 0); box(g, .4, .05, .02, m, 0, .025, -.15, 0); box(g, .02, .05, .3, m, .2, .025, 0, 0); box(g, .02, .05, .3, m, -.2, .025, 0, 0); box(g, .4, .01, .3, m, 0, .005, 0, 0);
  const liq = add(g, new THREE.PlaneGeometry(.38, .28), new THREE.MeshPhongMaterial({ color: 0x3a2a20, transparent: true, opacity: .14, shininess: 120, specular: 0xffffff, depthWrite: false }), 0, .04, 0, 0); liq.rotation.x = -PI / 2; TRAYS.push({ g, liq }) });
// photo developing in middle tray
const devM = new THREE.MeshBasicMaterial({ map: PH.sleep, color: 0xffffff }); const DEV = add(TRAYS[1].g, new THREE.PlaneGeometry(.26, .32), devM, 0, .02, 0, 0); DEV.rotation.x = -PI / 2; DEV.rotation.z = .06;
const paperM = new THREE.MeshBasicMaterial({ color: 0xf4f0ea, transparent: true }); const PAP = add(TRAYS[1].g, new THREE.PlaneGeometry(.26, .32), paperM, 0, .021, 0, 0); PAP.rotation.x = -PI / 2; PAP.rotation.z = .06;
// enlarger (left back)
{ const g = grp(B); g.position.set(-1.45, CY + .04, -1.3); box(g, .3, .03, .3, mat(0x2a2a2a), 0, .015, 0, 1); const c = add(g, G.cyl, mat(0x3a3a3e), 0, .5, -.1, 1); c.scale.set(.025, 1, .025); box(g, .18, .22, .18, mat(0x1a1a1e), 0, .75, .02, 1); const l = add(g, G.cyl, mat(0x0a0a0a), 0, .6, .02, 0); l.scale.set(.05, .1, .05) }
[[-1.5, 0x6a3a18], [-1.38, 0x3a2a18], [-.3, 0x5a4a28]].forEach(([x, c]) => { const b = add(B, G.cyl, mat(c), x, CY + .14, -1.42, 1); b.scale.set(.04, .24, .04) });
// old camera on the counter
const CAM = grp(B); CAM.position.set(.28, CY + .04, -1.08); CAM.rotation.y = -.35;
{ box(CAM, .2, .11, .08, mat(0x141416), 0, .055, 0, 1); box(CAM, .2, .02, .08, mat(0xb8b8bc), 0, .12, 0, 0); const l = add(CAM, G.cyl, mat(0x0a0a0c), 0, .055, .07, 1); l.scale.set(.04, .07, .04); l.rotation.x = PI / 2; add(CAM, new THREE.CircleGeometry(.03, 20), new THREE.MeshPhongMaterial({ color: 0x223344, shininess: 140, specular: 0xffffff }), 0, .055, .106, 0);
  box(CAM, .07, .04, .05, mat(0x2a2a2e), -.05, .15, 0, 0); const cn = add(CAM, new THREE.CircleGeometry(.026, 20), new THREE.MeshBasicMaterial({ map: CNT }), .06, .131, 0, 0); cn.rotation.x = -PI / 2;
  const strap = mat(0xb81a1a); box(CAM, .015, .015, .3, strap, -.105, .07, .12, 0); box(CAM, .015, .015, .3, strap, .105, .07, .12, 0); box(CAM, .2, .012, .03, strap, 0, .07, .27, 0) }
const CAMFL = glowSprite(CAM, 0xffffff, .01, -.05, .15, .05); const camFlashL = new THREE.PointLight(0xffffff, 0, 6, 1); camFlashL.position.set(.28, CY + .3, -.9); B.add(camFlashL);
// sink + mirror (right back)
box(B, .9, .82, .55, mat(0xe8e6e0), 1.1, .41, -1.22, 3); { add(B, new THREE.CylinderGeometry(.24, .18, .1, 24), mat(0xf4f4f2), 1.1, .84, -1.18, 0); const f = add(B, G.cyl, mat(0xc8c8cc), 1.1, 1.0, -1.42, 0); f.scale.set(.02, .22, .02); box(B, .03, .03, .16, mat(0xc8c8cc), 1.1, 1.1, -1.35, 0) }
box(B, .78, .95, .03, mat(0x8a8a90), 1.1, 1.66, BZ + .015, 0);
const MIR = new Reflector(new THREE.PlaneGeometry(.72, .88), { textureWidth: 460, textureHeight: 560, color: 0xb0b4b8, clipBias: .003 }); MIR.position.set(1.1, 1.66, BZ + .04); B.add(MIR);
// clothesline with hanging photos
{ const l = add(B, G.cyl, mat(0xd8d0c0), 0, 2.05, -.5, 0); l.scale.set(.004, 3.2, .004); l.rotation.z = PI / 2 }
const LINEP = []; [[-1.2, PH.street], [-.75, PH.bldg], [-.3, PH.door], [.15, PH.blank], [.55, PH.blank]].forEach(([x, m], i) => { const g = grp(B); g.position.set(x, 2.05, -.5); g.rotation.z = (hash(i) - .5) * .08; const pm = new THREE.MeshBasicMaterial({ map: m, color: 0xffffff, side: THREE.DoubleSide }); add(g, new THREE.PlaneGeometry(.26, .32), pm, 0, -.19, 0, 0); box(g, .03, .05, .02, mat(0xc8a060), 0, -.02, .01, 0); LINEP.push({ g, pm, m }) });
// lights: red safelight (left wall), white ceiling bulb
const SAFE = grp(B); SAFE.position.set(-1.58, 2.1, -.2); box(SAFE, .06, .22, .3, mat(0x1a1a1a), 0, 0, 0, 0); const safeF = add(SAFE, new THREE.PlaneGeometry(.26, .18), basic(0xff2a14), .035, 0, 0, 0); safeF.rotation.y = PI / 2; const safeG = glowSprite(SAFE, 0xff2a14, 1.6, .15, 0, 0);
const redL = new THREE.PointLight(0xff3018, 0, 9, 1.1); redL.position.set(-1.3, 2.1, -.2); B.add(redL);
const redL2 = new THREE.PointLight(0xff2010, 0, 6, 1.2); redL2.position.set(.4, 1.6, .6); B.add(redL2);
const bulb = sph(B, .07, basic(0xffffff), 0, 2.45, -.2, 0); box(B, .02, .14, .02, mat(0x222222), 0, 2.56, -.2, 0); const whiteL = new THREE.PointLight(0xfff4e8, 0, 12, 1.0); whiteL.position.set(0, 2.35, -.2); B.add(whiteL); const bulbG = glowSprite(B, 0xfff0d8, 1.2, 0, 2.45, -.2);
const SAFEC = new THREE.Color(1, .2, .1);
const mirFill = new THREE.PointLight(0xff6a50, 0, 4, 1.2); mirFill.position.set(1.1, 1.5, -.9); B.add(mirFill);
// characters
const fig = makeChar({ skin: 0x0a0a0c, shirt: 0x15151a, pants: 0x0e0e12, hair: 0x08080a, style: 'short', noface: 1, h: 1.1, seed: 71 });
const me = makeChar({ skin: 0xe2b392, shirt: 0x7a2e5a, pants: 0x2a2a34, hair: 0x3a2014, style: 'long', h: .96, seed: 72 });
const feri = makeChar({ skin: 0xc8946a, shirt: 0x4a5a3a, pants: 0x3a3028, hair: 0x2a2a2a, style: 'cap', stache: 1, h: 1.0, seed: 73 });
const FCAM = grp(fig.A[1]); FCAM.position.set(-.06, -.62, .06); { box(FCAM, .2, .11, .08, mat(0x141416), 0, 0, 0, 0); const l = add(FCAM, G.cyl, mat(0x0a0a0c), 0, 0, .07, 0); l.scale.set(.04, .07, .04); l.rotation.x = PI / 2; box(FCAM, .015, .2, .015, mat(0xb81a1a), .1, .1, 0, 0) }
const FCFL = glowSprite(FCAM, 0xffffff, .01, 0, .08, .08);
let MSTATE = null;
const _mob = MIR.onBeforeRender; MIR.onBeforeRender = function (...a) { const s = MSTATE; if (s) { for (const o of s.show) o.visible = true; for (const o of s.hide || []) o.visible = false } _mob.apply(this, a); if (s) { for (const o of s.show) o.visible = false; for (const o of s.hide || []) o.visible = true } };
// shadow hand on my right shoulder (world space, placed each frame next to the camera)
const HAND = grp(scene); { sph(HAND, 1, mat(0x7a2e5a), .0, -.07, .02, 0).scale.set(.11, .07, .12); const hm = mat(0x141418); const p = sph(HAND, 1, hm, 0, 0, 0, 0); p.scale.set(.05, .022, .065); for (let i = 0; i < 4; i++) { const f = caps(HAND, .011, .12, hm, -.035 + i * .023, -.015, -.08, 0); f.rotation.x = PI / 2 + .7 } const th = caps(HAND, .012, .08, hm, -.06, -.01, -.02, 0); th.rotation.set(PI / 2, 0, .8); const s = caps(HAND, .042, .5, mat(0x111114), .01, .07, .23, 0); s.rotation.x = PI / 2 - .35 }
// feria (x = 60), daytime
const FE = grp(scene); FE.position.set(60, 0, 0);
{ const f = add(FE, new THREE.PlaneGeometry(40, 40), new THREE.MeshLambertMaterial({ map: tex(256, 256, (g, w, h) => { g.fillStyle = '#5a5652'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `rgb(${110 + hash(x * 9 + y) * 40 | 0},${105 + hash(x + y * 7) * 35 | 0},${98 + hash(x * 3 + y * 5) * 30 | 0})`; g.fillRect(x * 32 + 2, y * 32 + 2, 28, 28) } }, 12, 12) }), 0, 0, 0, 2); f.rotation.x = -PI / 2 }
const awT = tex(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#e8e4d8' : '#2a6a9a'; g.fillRect(i * 32, 0, 32, h) } });
function stall(p, x, z, ry, items) { const g = grp(p); g.position.set(x, 0, z); g.rotation.y = ry; box(g, 2.2, .06, .9, mat(0x7a5a3a), 0, .8, 0, 3); box(g, 2.2, .7, .02, mat(0x8a2a2a), 0, .45, .45, 1); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = add(g, G.cyl, mat(0x5a5a5a), sx * 1.05, 1.1, sz * .44, 0); l.scale.set(.025, 2.2, .025) } const aw = add(g, new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshLambertMaterial({ map: awT, side: THREE.DoubleSide }), 0, 2.2, 0, 0); aw.rotation.x = -PI / 2 + .15;
  for (let i = 0; i < items; i++) { const c = [0x3a3a3a, 0x8a6a3a, 0xc8c0a8, 0x5a2a2a, 0x2a4a6a][i % 5]; box(g, .1 + hash(i + x) * .16, .06 + hash(i * 3 + x) * .16, .1 + hash(i * 5) * .1, mat(c), -.9 + i * .2, .88, -.25 + hash(i * 7) * .3, 1) } return g }
const ST = stall(FE, 0, -1.6, 0, 9); for (const [x, z, r] of [[-3.5, -2.4, .3], [3.6, -2.2, -.3], [-6, 1, 1.2], [6.5, .5, -1.3]]) stall(FE, x, z, r, 7);
for (let i = 0; i < 6; i++) { const t2 = grp(FE); t2.position.set(-9 + i * 3.6, 0, -7 - hash(i) * 2); const tr = add(t2, G.cyl, mat(0x4a3a2a), 0, 1.5, 0, 0); tr.scale.set(.15, 3, .15); sph(t2, 1.4, mat(0x3a6a2a), 0, 3.6, 0, 1) }
const sun = new THREE.DirectionalLight(0xfff0d8, 0); sun.position.set(64, 9, 8); scene.add(sun); sun.target.position.set(60, 0, -1); scene.add(sun.target);
// bedroom (x = 120), night
const BR = grp(scene); BR.position.set(120, 0, 0);
{ const f = add(BR, new THREE.PlaneGeometry(5, 5), new THREE.MeshLambertMaterial({ color: 0x5a4030 }), 0, 0, 0, 2); f.rotation.x = -PI / 2 }
box(BR, 5, 2.8, .1, mat(0x4a5a7a), 0, 1.4, -2.5, 2); box(BR, .1, 2.8, 5, mat(0x4a5a7a), -2.5, 1.4, 0, 2); box(BR, .1, 2.8, 5, mat(0x4a5a7a), 2.5, 1.4, 0, 2); box(BR, 5, 2.8, .1, mat(0x4a5a7a), 0, 1.4, 2.5, 2);
box(BR, 2.0, .45, 1.5, mat(0x3a2a20), 0, .22, -1.4, 3); box(BR, 1.95, .14, 1.45, mat(0x6a4a7a), 0, .52, -1.4, 3); box(BR, .7, .14, .35, mat(0xe8e8e0), 0, .64, -1.95, 1);
box(BR, .5, .55, .45, mat(0x5a3a28), 1.4, .27, -2.1, 3); sph(BR, .12, basic(0xffd890), 1.4, .82, -2.1, 0); glowSprite(BR, 0xffc070, 1.2, 1.4, .85, -2.1);
const brL = new THREE.PointLight(0xffc888, 0, 8, 1.2); brL.position.set(1.3, 1.1, -1.9); BR.add(brL);
add(BR, new THREE.PlaneGeometry(1.0, 1.2), basic(0x1a2a44), -2.44, 1.6, -.6, 0).rotation.y = PI / 2;
const phL = new THREE.PointLight(0xbfd8ff, 0, 3, 1.5); phL.position.set(0, -.05, -.25); rig.add(phL);
// ------------------------------------------------------------------ environment
const cN = new THREE.Color(0x050203), cDay = new THREE.Color(0xa8c4dc), RED = new THREE.Color(0xff8a78), WH = new THREE.Color(0xffffff);
const CARRY = grp(rig); { box(CARRY, .2, .11, .08, mat(0x141416), 0, -.19, -.45, 0); const l = add(CARRY, G.cyl, mat(0x0a0a0c), 0, -.19, -.4, 0); l.scale.set(.04, .07, .04); l.rotation.x = PI / 2; box(CARRY, .2, .012, .02, mat(0xb81a1a), 0, -.14, -.43, 0) }
function env(o) {
  const t = o.t, loc = o.loc || 'bath'; bg.copy(loc == 'day' ? cDay : cN); scene.fog.color.copy(bg); scene.fog.density = loc == 'day' ? .012 : .02;
  const red = o.red ?? 1, white = o.white ?? 0, fl = o.flick ? (hash(Math.floor(t * 14)) < .45 ? .12 : 1) : 1;
  LI(redL, red * 7 * fl); LI(redL2, red * 1.8 * fl); safeF.material.color.copy(SAFEC).multiplyScalar(.1 + .9 * red * fl); safeG.material.opacity = red * fl * .7;
  LI(whiteL, white * 5); bulb.material.color.setScalar(.2 + .8 * white); bulbG.material.opacity = white * .6;
  hemi.color.setHex(loc == 'day' ? 0xfff4e8 : white > .5 ? 0xeef2ff : loc == 'night' ? 0x8aa0d0 : 0xff6a50); hemi.groundColor.setHex(loc == 'day' ? 0x6a6a5a : 0x3a1a14); hemi.intensity = o.hemi ?? (loc == 'day' ? 1.0 : .35);
  R.toneMappingExposure = o.exp ?? 1.25; LI(sun, loc == 'day' ? 2.8 : 0); LI(brL, loc == 'night' ? (o.br ?? 2.8) : 0); LI(flash, 0); LI(phL, o.phl ?? 0);
  const tint = white > .5 ? WH : RED; devM.color.copy(tint).multiplyScalar(fl < 1 ? .3 : 1); for (const p of LINEP) { p.pm.color.copy(tint).multiplyScalar(fl < 1 ? .3 : 1); p.pm.map = o.velo ? PH.black : p.m }
  devM.map = o.velo ? PH.black : (o.dev ?? PH.sleep); paperM.opacity = 1 - (o.devK ?? 1); paperM.color.copy(tint).multiplyScalar(.9); PAP.visible = paperM.opacity > .01;
  const cf = o.camFlash ?? 0; LI(camFlashL, cf * 14); CAMFL.scale.setScalar(.01 + cf * 1.8); CAMFL.material.opacity = cf;
  const ff = o.figFlash ?? 0; FCFL.scale.setScalar(.01 + ff * 1.2); FCFL.material.opacity = ff;
  drawCnt(o.cnt ?? 34); HAND.visible = !!o.hand; CAM.visible = o.cam ?? true; MSTATE = o.mirror || null; CARRY.visible = !!o.carry;
}
const ENDQ = (ek, a, b, nxt) => ek > 0 ? { k: ek, q: '¿VOS QUÉ<br>HARÍAS?', a, b, cta: 'COMENTÁ  A  o  B', nxt } : null;
const fr = (id, k) => lerp(Ln[id].start, Ln[id].end, k);
const LN = x => [x, 1.86, -.5], MIRC = [1.1, 1.6, BZ], CAMP = [.28, CY + .1, -1.08];
function meAt(c, t, p = {}) { pose(me, { t, x: c.p[0], z: c.p[2], ry: c.yaw, aR: [-1.2, .1], ...p }); me.g.visible = false }
function figAt(x, z, ry, t, p = {}) { pose(fig, { t, x, z, ry, aL: [-1.55, -.35], aR: [-1.55, .35], hp: .1, ...p }); fig.g.visible = false }
ARMP.hold = t => [[.04, -.25, -.42, .25, 0, 0], [-.2, -.62, -.3, 0, 0, 0]];
ARMP.aim = t => [[.05, -.16, -.56, .2, 0, 0], [-.05, -.17, -.57, .2, 0, 0]];
ARMP.carry = t => [[.12, -.24, -.42, -.3, 0, .3], [-.12, -.24, -.42, -.3, 0, -.3]];
function holdPhone(k) { phone.visible = true; phone.scale.setScalar(1); phone.position.set(lerp(.035, 0, k), lerp(-.2, .035, k), lerp(-.43, -.37, k)); phone.rotation.set(lerp(-.42, 0, k), 0, 0) }
let K1, K2, K3;
// ================================================================== PARTE 1
function P1(t) {
  const O = { tag: sr(t, 2.8, 3.4) * .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.2;
  const DEVT = [-.55, CY, -1.15];
  K1 = K1 || path([[0, [-.55, 1.3, -.62], DEVT, 42], [Ln.h1.end - .4, [-.55, 1.32, -.6], DEVT, 36], [Ln.h2.start + .6, [-.2, 1.6, .1], CAMP, 50], [Ln.h2.end - .5, [0, 1.5, -.3], CAMP, 44],
    [M.line, [-.9, 1.6, .7], LN(-1.2), 50], [fr('h3', .33), [-.95, 1.6, .7], LN(-1.2), 44], [fr('h3', .4), [-.7, 1.6, .7], LN(-.75), 46], [fr('h3', .66), [-.7, 1.6, .7], LN(-.75), 44], [fr('h3', .74), [-.35, 1.6, .7], LN(-.3), 46], [Ln.h3.end, [-.32, 1.6, .65], LN(-.3), 42],
    [M.last + .3, [-.55, 1.45, -.4], DEVT, 50], [Ln.h4.end, [-.55, 1.32, -.62], DEVT, 36], [Ln.h5.start + .2, [-.55, 1.32, -.62], DEVT, 34], [M.flick, [-.55, 1.45, -.45], DEVT, 44], [Ln.c1.end, [-.55, 1.5, -.35], [-.5, 1.3, -1.4], 48],
    [M.sting, [-.55, 1.5, -.35], { yaw: 50, pitch: 12 }, 66], [M.sting + .3, [-.55, 1.5, -.35], { yaw: 45, pitch: 15 }, 60], [C.dur, [-.55, 1.5, -.35], { yaw: 45, pitch: 15 }, 58]]);
  const c = evalPath(K1, t);
  const devA = t < M.last ? sr(t, 0, 4.5) : sr(t, Ln.h4.start, Ln.h4.end + .3);
  HAND.position.set(c.p[0] + .2, c.p[1] - .24, c.p[2] - .02); HAND.rotation.set(0, 0, 0);
  env({ t, dev: t < M.last - .3 ? PH.sleep : PH.now, devK: t > M.last - .3 && t < M.last ? 0 : devA, flick: (t > M.flick && t < Ln.c1.end) || scare, exp: 1.3 });
  if (t > M.sting - .1) { pose(fig, { t, x: -.55 + .78, z: -.35 + .78, ry: -2.36, aL: [-1.1, .5], aR: [-.2, .1], hp: .35, hr: .15 }) }
  TRAYS[1].liq.position.y = .04 + Math.sin(t * 3) * .002; DEV.position.x = Math.sin(t * 1.6) * .006;
  arms(t, { rest: 1 });
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.4 : 0)), t > M.line - .6 && t < M.line + .4 ? .4 : 0, scare && t - M.sting < .3 ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.6, .3, .25), titleY: 380, tint: 'rgba(255,60,40,.10)', black: 1 - ramp(t, 0, .3), white: scare && t - M.sting < .09 ? .25 : 0, red: sr(t, M.sting - .1, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.4)) * .25,
    end: ENDQ(t - M.endcard, 'PRENDÉS LA LUZ', 'TE QUEDÁS QUIETA', 'Lo que pasó después: <i>PARTE 2</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 2
function P2(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.2;
  const MP = [1.0, 1.62, .25];
  K2 = K2 || path([[0, [-.5, 1.62, .5], LN(-.7), 56], [Ln.h1.end, [-.4, 1.62, .55], LN(-.2), 50], [Ln.h2.start + .3, [0, 1.62, .6], [0, 1.2, -.5], 64], [Ln.h2.end - .8, [.1, 1.55, .2], CAMP, 50],
    [M.count, [.24, 1.35, -.65], CAMP, 40], [Ln.h3.end, [.26, 1.32, -.75], CAMP, 34], [M.call + .5, [.2, 1.6, .2], [0, 1.4, -1.5], 58], [Ln.c2.end, [.25, 1.6, .25], [.3, 1.35, -1.5], 56],
    [M.flash - .6, [.25, 1.6, .25], CAMP, 50], [Ln.h5.end, [.3, 1.6, .1], CAMP, 46], [M.mirror, MP, MIRC, 56], [Ln.h6.end, [1.05, 1.62, -.05], MIRC, 50], [M.sting, [1.08, 1.62, -.3], MIRC, 46], [M.sting + .25, [1.1, 1.62, -.5], [1.1, 1.66, BZ], 40], [C.dur, [1.1, 1.62, -.5], [1.1, 1.66, BZ], 38]]);
  const c = evalPath(K2, t);
  const fl1 = Math.max(0, 1 - Math.abs(t - M.flash) / .25), fl2 = Math.max(0, 1 - Math.abs(t - M.sting) / .25);
  // mirror: I'm not in it; he is (at my position), holding the camera up
  let mirror = null; if (t > M.flash) { const k = sr(t, M.sting - .05, M.sting + .15); figAt(c.p[0], c.p[2] - .05 - k * .35, c.yaw, t); meAt(c, t); mirror = { show: [fig.g], hide: [rig] } }
  env({ t, red: t < .1 ? 1 : 0, white: (t < .1 ? 0 : 1) * (scare ? (hash(Math.floor(t * 14)) < .4 ? .15 : 1) : 1), velo: t > .3, cnt: t < M.n35 ? 34 : t < M.n36 ? 35 : 36,
    camFlash: fl1, figFlash: fl2, mirror, hemi: .5, exp: 1.1 });
  arms(t, { phone: win(t, M.call - .1, Ln.c2.end + .5, .5, .5) }); drawPhone('call');
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.4 : 0)), 0, (scare && t - M.sting < .3) || (t > M.flash && t < M.flash + .2) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: 'rgba(200,220,255,.06)', black: 1 - ramp(t, 0, .1), white: Math.max(fl1, fl2) * .9 + (t < .15 ? .5 : 0),
    red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .22,
    alert: { k: Math.min(ramp(t, Ln.h4.end - .2, Ln.h4.end + .2), 1 - ramp(t, Ln.c2.end + .2, Ln.c2.end + .6)), buzz: t < Ln.c1.start ? 1 : 0, kk: 'LLAMANDO', m: 'CARO', s: t > Ln.c1.start ? 'En llamada…' : 'Llamando…', col: ['#2a8a5a', '#145a34'] },
    end: ENDQ(t - M.endcard, 'ROMPÉS LA CÁMARA', 'LE SACÁS UNA FOTO A ÉL', 'El final: <i>PARTE 3</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 3
function P3(t) {
  const O = { tag: .92 }; hideAll(); const day = t >= M.day && t < M.night, night = t >= M.night, scare = t > M.sting && t < M.sting + 1.2;
  const MP = [1.1, 1.62, -.45];
  let c;
  if (day) { const k = sr(t, M.day, Ln.r1.start + .5); c = { p: [60 + lerp(.5, .2, k), 1.6, lerp(1.4, -.2, k)], yaw: PI + lerp(.15, 0, k), pitch: lerp(-.12, -.2, k), fov: lerp(56, 50, k) } }
  else if (night) { c = { p: [120, 1.15, 0], yaw: PI, pitch: -.05, fov: 54 - (t > M.sting ? 6 * sr(t, M.sting, M.sting + .3) : 0) } }
  else { K3 = K3 || path([[0, MP, [1.1, 1.66, BZ], 46], [M.snap, [1.1, 1.62, -.4], [1.1, 1.66, BZ], 46], [Ln.h2.end, [1.05, 1.62, -.2], [1.1, 1.64, BZ], 52], [M.look, [1.05, 1.62, -.2], [1.05, 1.4, -1.2], 54], [M.day, [1.05, 1.62, -.2], [1.05, 1.4, -1.2], 50]]); c = evalPath(K3, t) }
  let mirror = null; const back = t > M.snap;
  if (!day && !night) { meAt(c, t, back ? { aR: [-1.0, .15], aL: [-.3, .1] } : {}); figAt(c.p[0], c.p[2] - .08, c.yaw, t); mirror = back ? { show: [me.g], hide: [rig] } : { show: [fig.g], hide: [rig] } }
  const snapF = Math.max(0, 1 - Math.abs(t - M.snap) / .2);
  if (day) { env({ t, loc: 'day', red: 0, white: 0, cam: false, carry: t < Ln.r1.start, exp: 1.0 }); pose(feri, { t, x: 60, z: -2.35, ry: 0, look: V(c.p[0], c.p[1], c.p[2]), talk: talk('r1', t), aL: t > Ln.r1.start + 1 ? [-.9, .2] : [-.3, .1], aR: [-.3, .1], brow: .2 }) }
  else if (night) env({ t, loc: 'night', red: 0, white: 0, cam: false, br: scare ? (hash(Math.floor(t * 16)) < .4 ? .3 : 2.6) : 2.6, phl: .5, exp: 1.3, hemi: .55 });
  else env({ t, red: 1, white: 0, velo: true, mirror, hemi: .45, exp: 1.35, phl: t > M.look ? .4 : 0 });
  LI(mirFill, !day && !night ? 3.5 : 0);
  const phoneK = night ? 1 : t > M.look - .3 ? sr(t, M.look - .3, M.look + .6) : 0;
  if (day) arms(t, { carry: t < Ln.r1.start ? 1 : 0 });
  else if (night || t > M.look - .3) arms(t, { hold: 1 });
  else arms(t, { rest: 1 });
  if (!day && !night && t < M.look - .3) { phone.visible = true; phone.position.set(.02, -.16, -.6); phone.rotation.set(-.1, PI, 0) } // aiming at the mirror: we see its back
  else if (!day) holdPhone(phoneK);
  if (night) drawPhone(t < M.cam ? 'gal' : 'front', sr(t, M.cam, M.sting + .2)); else drawPhone('photo', sr(t, M.look, Ln.f1.end));
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)), day && t < Ln.r1.start ? .4 : 0, (scare && t - M.sting < .3) || t < .2 ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: day ? 'rgba(255,220,180,.06)' : night ? 'rgba(120,140,200,.08)' : 'rgba(255,60,40,.10)', grain: scare ? .17 : .11,
    black: Math.max(1 - ramp(t, 0, .2), win(t, M.day - .3, M.day + .3, .25, .3), win(t, M.night - .3, M.night + .3, .25, .3)), white: snapF * .95 + (scare && t - M.sting < .09 ? .3 : 0), red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .2,
    end: t > M.endcard ? { k: t - M.endcard, q: '¿VOS<br>BORRARÍAS<br>LAS FOTOS?', qs: 128, cta: 'COMENTÁ  SÍ  o  NO', nxt: '<i>FIN</i>  ·  Seguime para más historias' } : null });
  overlay(t, O);
}
run([null, P1, P2, P3]);
