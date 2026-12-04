// FILA 7 — cine de barrio, función de medianoche, POV de Mateo. P1/P2/P3 son funciones puras del tiempo.
import { THREE, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, caps, sph, glowSprite, grp, hemi, makeChar, pose, walk, talk, hideAll, rig, LI, ARMP, arms, path, evalPath, setCam, bg, init, overlay, flash, run } from './core.js';
init({ tag: 'FILA 7', title: 'FILA 7', titleSize: 230, sleeve: 0x3a3a46, skin: 0xd8a47f,
  spk: { yo: ['#ffe14d', 'YO', 0], in: ['#8fe3ff', '', 1], cosa: ['#ff5a5a', 'EL DE LA FILA 7', 1], anibal: ['#ffb45a', 'DON ANÍBAL', 0], anibalf: ['#ffb45a', 'DON ANÍBAL · PANTALLA', 1], bol: ['#ff9ad8', 'LA BOLETERA', 0] } });
// ------------------------------------------------------------------ textures
T.carpet = tex(256, 256, (g, w, h) => { g.fillStyle = '#3a1418'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(200,150,60,.25)'; g.lineWidth = 3; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.moveTo(x * 64 + 32, y * 64 + 6); g.lineTo(x * 64 + 58, y * 64 + 32); g.lineTo(x * 64 + 32, y * 64 + 58); g.lineTo(x * 64 + 6, y * 64 + 32); g.closePath(); g.stroke() } speck(g, w, h, 2500, .2); blot(g, w, h, 10, .15, '0,0,0', 60) }, 6, 8);
T.wall = tex(256, 256, (g, w, h) => { g.fillStyle = '#4a1c1e'; g.fillRect(0, 0, w, h); for (let x = 0; x < 4; x++) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x * 64, 0, 4, h); g.fillStyle = 'rgba(255,200,140,.06)'; g.fillRect(x * 64 + 6, 0, 2, h) } g.fillStyle = '#2a0e10'; g.fillRect(0, 200, w, 56); g.fillStyle = '#b08a3a'; g.fillRect(0, 196, w, 4); blot(g, w, h, 14, .15, '0,0,0', 70); speck(g, w, h, 900, .1) }, 6, 1);
T.curtain = tex(256, 64, (g, w, h) => { for (let x = 0; x < w; x++) { const v = 90 + 70 * Math.sin(x / 256 * PI * 16) ** 2; g.fillStyle = `rgb(${v},${v * .12 | 0},${v * .16 | 0})`; g.fillRect(x, 0, 1, h) } }, 2, 1);
T.plaster = tex(256, 256, (g, w, h) => { g.fillStyle = '#6a6a5a'; g.fillRect(0, 0, w, h); blot(g, w, h, 20, .2, '30,30,20', 80); speck(g, w, h, 1500, .12) }, 2, 1);
T.boards = tex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#4a3424' : '#3e2c1e'; g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, i * 32, w, 2) } speck(g, w, h, 1200, .2) }, 2, 2);
T.tiles = tex(256, 256, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#e8e0cc' : '#7a2a2a'; g.fillRect(x * 32, y * 32, 32, 32) } speck(g, w, h, 1500, .1) }, 3, 3);
T.exit = tex(256, 96, (g, w, h) => { g.fillStyle = '#0a4a1a'; g.fillRect(0, 0, w, h); g.fillStyle = '#7dffa0'; g.font = '900 60px Inter'; g.textAlign = 'center'; g.fillText('SALIDA', w / 2, 70) });
const numT = n => tex(128, 128, (g, w, h) => { g.fillStyle = '#b08a3a'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.fillStyle = '#2a1408'; g.font = '900 90px Inter'; g.textAlign = 'center'; g.fillText(n, 64, 96) });
T.six = numT('6'); T.seven = numT('7');
const posterT = (a, b, c1, c2) => tex(192, 288, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(96, 130, 60, 0, 7); g.fill(); g.fillStyle = '#f2e6c8'; g.textAlign = 'center'; g.font = '900 28px Inter'; g.fillText(a, 96, 236); g.font = '900 22px Inter'; g.fillText(b, 96, 266); g.strokeStyle = '#f2e6c8'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12); blot(g, w, h, 8, .2, '0,0,0', 40) });
T.po1 = posterT('LA NOCHE', 'MÁS LARGA', '#2a3a5a', '#0a0a14'); T.po2 = posterT('EL TREN', 'DE LAS DOCE', '#6a2a1a', '#140a08'); T.po3 = posterT('FUNCIÓN DE', 'MEDIANOCHE', '#3a3a3a', '#0a0a0a');
T.boleteria = tex(384, 96, (g, w, h) => { g.fillStyle = '#2a1408'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd27a'; g.font = '900 56px Inter'; g.textAlign = 'center'; g.fillText('BOLETERÍA', w / 2, 68) });
T.blank = tex(16, 16, (g, w, h) => { g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, h) });
T.beam = tex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,.25)'); g.fillStyle = gr; g.fillRect(0, 0, w, h) });
T.grain = tex(256, 256, (g, w, h) => { for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .5})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2) } for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(Math.random() * w, 0, 1, h) } });
// dynamic B&W film (invented) / leader countdown
const filmC = document.createElement('canvas'); filmC.width = 384; filmC.height = 216; const fX = filmC.getContext('2d'); const FILM = new THREE.CanvasTexture(filmC); FILM.colorSpace = THREE.SRGBColorSpace; let filmLast = '';
function drawFilm(t, mode) {
  const f = Math.floor(t * 24), key = mode + f; if (key == filmLast) return; filmLast = key; const g = fX, w = 384, h = 216;
  if (mode == 'leader') { g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#222'; g.lineWidth = 4; g.beginPath(); g.arc(w / 2, h / 2, 80, 0, 7); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 64, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    g.fillStyle = 'rgba(30,30,30,.55)'; g.beginPath(); g.moveTo(w / 2, h / 2); g.arc(w / 2, h / 2, 80, -PI / 2, -PI / 2 + (t * 2 % 1) * 2 * PI); g.fill(); g.fillStyle = '#111'; g.font = '900 120px Inter'; g.textAlign = 'center'; g.fillText('7', w / 2, h / 2 + 42) }
  else { const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#1c1c1c'); sky.addColorStop(.7, '#8a8a8a'); sky.addColorStop(1, '#5a5a5a'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e8e8e8'; g.beginPath(); g.arc(300, 50, 20, 0, 7); g.fill(); for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(60,60,60,.7)'; g.beginPath(); g.ellipse(((i * 160 + t * 12) % 520) - 80, 40 + i * 18, 70, 12, 0, 0, 7); g.fill() }
    g.fillStyle = '#2a2a2a'; g.beginPath(); g.moveTo(0, 150); for (let x = 0; x <= w; x += 16) g.lineTo(x, 140 + Math.sin(x / 50) * 10); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    g.fillStyle = '#111'; g.fillRect(150, 100, 70, 50); g.beginPath(); g.moveTo(140, 100); g.lineTo(185, 70); g.lineTo(230, 100); g.fill(); g.fillStyle = '#f0f0d0'; g.fillRect(170, 115, 14, 14);
    const cx = (t * 40) % 480 - 60; g.fillStyle = '#0a0a0a'; g.fillRect(cx, 168, 40, 14); const gr = g.createRadialGradient(cx + 44, 175, 0, cx + 44, 175, 40); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(cx, 135, 90, 80) }
  for (let i = 0; i < 260; i++) { const v = hash(f + i) > .5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${hash(f * 3 + i) * .35})`; g.fillRect(hash(f * 7 + i) * w, hash(f * 13 + i) * h, 2, 2) }
  for (let i = 0; i < 2; i++) { g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(hash(f + i * 9) * w, 0, 1.5, h) }
  const vg = g.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, 230); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, w, h); FILM.needsUpdate = true }
// ------------------------------------------------------------------ world: hall x -6..6, z -12..3.5, h 6.3 ; screen z=-11.3
const H = grp(scene), BZ = 3.5, SZ = -11.3, SC = [0, 3.3, SZ];
{ const f = add(H, new THREE.PlaneGeometry(12, 15.5), new THREE.MeshLambertMaterial({ map: T.carpet }), 0, 0, -4.25, 2); f.rotation.x = -PI / 2;
  const r = add(H, new THREE.PlaneGeometry(1.0, 15.5), mat(0x6a141c), 0, .005, -4.25, 2); r.rotation.x = -PI / 2 }
const wallM = new THREE.MeshLambertMaterial({ map: T.wall });
box(H, .2, 6.3, 15.5, wallM, -6, 3.15, -4.25); box(H, .2, 6.3, 15.5, wallM, 6, 3.15, -4.25); box(H, 12, 6.3, .2, mat(0x1a0a0c), 0, 3.15, -12); box(H, 12, .2, 15.5, mat(0x180c0c), 0, 6.3, -4.25, 0);
// back wall with projector port (x .1..0.7) and view port (x -1.3..-0.5), y 4.4..5.4
box(H, 12, 4.4, .2, wallM, 0, 2.2, BZ); box(H, 12, .9, .2, wallM, 0, 5.85, BZ); box(H, 4.7, 1, .2, wallM, -3.65, 4.9, BZ); box(H, .6, 1, .2, wallM, -.2, 4.9, BZ); box(H, 5.3, 1, .2, wallM, 3.35, 4.9, BZ);
// screen + curtains + stage
const scrMat = new THREE.MeshBasicMaterial({ map: FILM, color: 0xffffff }); const U = { bw: { value: 0 } };
scrMat.onBeforeCompile = sh => { sh.uniforms.bw = U.bw; sh.fragmentShader = 'uniform float bw;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float lu = dot(diffuseColor.rgb, vec3(.3,.59,.11)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lu) * vec3(.96,1.0,1.06), bw);') };
const SCR = add(H, new THREE.PlaneGeometry(8, 4.5), scrMat, 0, 3.3, SZ, 0);
const GRN = add(H, new THREE.PlaneGeometry(8, 4.5), new THREE.MeshBasicMaterial({ map: T.grain, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 3.3, SZ + .02, 0);
box(H, 8.4, .2, .1, mat(0x0a0a0a), 0, 1.0, SZ - .02, 0); box(H, 8.4, .2, .1, mat(0x0a0a0a), 0, 5.6, SZ - .02, 0);
const curM = new THREE.MeshLambertMaterial({ map: T.curtain }); for (const s of [-1, 1]) box(H, 1.9, 6.2, .15, curM, s * 5.0, 3.1, SZ + .15, 0); box(H, 12, .8, .2, curM, 0, 5.9, SZ + .2, 0);
box(H, 12, .9, 1.4, mat(0x2a1410), 0, .45, SZ + .6, 2);
// seats: rows 1..9, folding cushions
const RZ = r => -8 + (r - 1) * 1.05, SX = []; for (let i = 0; i < 5; i++) SX.push(-1.1 - i * .85, 1.1 + i * .85);
const velv = mat(0x7a1420), velvD = mat(0x4a0c14), arm = mat(0x24140c); const SEATS = {};
for (let r = 1; r <= 9; r++) for (const x of SX) { const g = grp(H); g.position.set(x, 0, RZ(r)); const bk = box(g, .66, .78, .1, velvD, 0, .82, .3, 0); bk.rotation.x = -.1; box(g, .6, .66, .04, velv, 0, .84, .245, 0).rotation.x = -.1;
  box(g, .08, .62, .5, arm, .37, .32, .08, 0); const pv = grp(g); pv.position.set(0, .44, .22); box(pv, .58, .1, .5, velv, 0, 0, -.25, 0); pv.rotation.x = 1.35; SEATS[r + '_' + x] = pv }
for (const r of [6, 7]) { const p = add(H, new THREE.PlaneGeometry(.18, .18), basic(0xffffff, { map: r == 6 ? T.six : T.seven }), -.62, .62, RZ(r) + .36, 0); p.rotation.y = PI }
const seat = (r, x, down) => { SEATS[r + '_' + x].rotation.x = lerp(1.35, 0, down) };
// sconces + exit signs
const SCON = []; for (const s of [-1, 1]) for (const z of [-8, -4, 0]) { box(H, .12, .4, .12, mat(0xb08a3a), s * 5.88, 3.2, z, 0); SCON.push(glowSprite(H, 0xff9a40, 1.3, s * 5.75, 3.35, z)) }
const sconL = [[-5.4, -6], [5.4, -6], [-5.4, 0], [5.4, 0]].map(([x, z]) => { const l = new THREE.PointLight(0xff8a40, 0, 7, 1.2); l.position.set(x, 3.3, z); H.add(l); return l });
for (const x of [-4.4, 4.4]) { const e = add(H, new THREE.PlaneGeometry(.8, .3), basic(0xffffff, { map: T.exit }), x, 2.6, BZ - .12, 0); e.rotation.y = PI; glowSprite(H, 0x40ff80, 1.0, x, 2.6, BZ - .2); box(H, 1.1, 2.2, .05, mat(0x2a1a14), x, 1.1, BZ - .12, 0) }
// work lights (day)
const CEIL = [[-3, -7], [3, -7], [-3, -1], [3, -1]].map(([x, z]) => { const l = new THREE.PointLight(0xfff0d8, 0, 12, 1.1); l.position.set(x, 6.0, z); H.add(l); const b = box(H, .8, .05, .3, basic(0x333333), x, 6.18, z, 0); return { l, b } });
// screen light + beam
const scrL = new THREE.PointLight(0xdfe8ff, 0, 30, 1.0); scrL.position.set(0, 3.0, -9.6); H.add(scrL);
const PORT = V(.4, 4.9, BZ), _bd = V(...SC).sub(PORT), BL = _bd.length();
const beamM = new THREE.MeshBasicMaterial({ map: T.beam, color: 0xcfdcff, transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
const BEAM = new THREE.Mesh(new THREE.ConeGeometry(2.9, BL, 32, 1, true), beamM); BEAM.position.copy(PORT).addScaledVector(_bd, .5); BEAM.quaternion.setFromUnitVectors(V(0, -1, 0), _bd.clone().normalize()); H.add(BEAM);
const BEAM2 = new THREE.Mesh(new THREE.ConeGeometry(1.2, BL, 24, 1, true), beamM.clone()); BEAM2.position.copy(BEAM.position); BEAM2.quaternion.copy(BEAM.quaternion); H.add(BEAM2);
const DUST = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xffffff, size: .035, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
{ const a = []; for (let i = 0; i < 700; i++) { const k = hash(i), r = hash(i + 3) * 2.6 * k, an = hash(i + 7) * 7; const p = PORT.clone().addScaledVector(_bd, k); a.push(p.x + Math.cos(an) * r, p.y + Math.sin(an) * r * .6, p.z) } DUST.geometry.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)) } H.add(DUST);
const projL = new THREE.SpotLight(0xe8eeff, 0, 16, .4, .6, 1.0); projL.position.copy(PORT).add(V(0, 0, -.3)); projL.target.position.set(-1.4, 1.0, -2.3); H.add(projL, projL.target);
const portG = glowSprite(H, 0xeef2ff, 1.6, .4, 4.9, BZ - .15);
// ------------------------------------------------------------------ booth (behind back wall): x -2.5..2.5, z 3.6..6.5, floor y 3.8
const B = grp(scene), FY = 3.8; const plM = new THREE.MeshLambertMaterial({ map: T.plaster });
{ const f = add(B, new THREE.PlaneGeometry(5, 3), new THREE.MeshLambertMaterial({ map: T.boards }), 0, FY, 5.05, 2); f.rotation.x = -PI / 2 }
box(B, 5, .1, 3, mat(0x1a1a18), 0, FY - .06, 5.05); box(B, 5, 2.5, .1, plM, 0, FY + 1.25, 6.55); box(B, .1, 2.5, 3, plM, -2.55, FY + 1.25, 5.05); box(B, 5, .1, 3, mat(0x4a4a40), 0, 6.3, 5.05, 0);
box(B, .1, 2.5, 1.0, plM, 2.55, FY + 1.25, 4.1); box(B, .1, 2.5, 1.0, plM, 2.55, FY + 1.25, 6.05); box(B, .1, .4, 1.0, plM, 2.55, FY + 2.3, 5.1);
// booth inner face of the back wall (with the two ports)
box(B, 5, .6, .06, plM, 0, FY + .3, BZ + .12); box(B, 5, .9, .06, plM, 0, 5.85, BZ + .12); box(B, 1.2, 1, .06, plM, -1.9, 4.9, BZ + .12); box(B, .6, 1, .06, plM, -.2, 4.9, BZ + .12); box(B, 1.8, 1, .06, plM, 1.6, 4.9, BZ + .12);
const BDOOR = grp(B); BDOOR.position.set(2.55, FY, 4.6); { box(BDOOR, .06, 2.05, .98, mat(0x5a4030), 0, 1.02, .49, 0); sph(BDOOR, .04, mat(0xb08a3a), -.06, 1.0, .85, 0) }
// projector
const PJ = grp(B); PJ.position.set(.4, FY, 4.45); const pjM = mat(0x2a3a34), pjD = mat(0x15181a);
box(PJ, .5, .95, .6, pjD, 0, .47, .1, 0); box(PJ, .46, .5, .85, pjM, 0, 1.12, .05, 0); box(PJ, .4, .55, .45, pjM, 0, 1.15, .65, 0); { const l = add(PJ, G.cyl, mat(0x0a0a0a), 0, 1.1, -.52, 0); l.scale.set(.09, .3, .09); l.rotation.x = PI / 2 }
const REELS = []; for (const [z, y] of [[-.15, 1.75], [.55, 1.72]]) { const r = grp(PJ); r.position.set(0, y, z); const d = add(r, G.cyl, mat(0x6a6a70), 0, 0, 0, 0); d.scale.set(.36, .05, .36); d.rotation.z = PI / 2; const fl = add(r, G.cyl, mat(0x1a1410), 0, 0, 0, 0); fl.scale.set(.25, .06, .25); fl.rotation.z = PI / 2; for (let i = 0; i < 3; i++) { const s = box(r, .07, .6, .06, mat(0x8a8a90), 0, 0, 0, 0); s.rotation.x = i * PI / 3 } REELS.push(r) }
const lensG = glowSprite(B, 0xeef2ff, .9, .4, 4.9, 3.85);
// shelf, cans, poster, bulb
box(B, 1.6, .05, .35, mat(0x4a3424), -1.4, FY + 1.3, 6.3, 0); for (let i = 0; i < 5; i++) { const c = add(B, G.cyl, mat(i % 2 ? 0x6a6a5a : 0x5a4a3a), -2.0 + i * .3, FY + 1.36, 6.3, 0); c.scale.set(.14, .06, .14) }
box(B, .9, .5, .6, mat(0x3a2a1c), -1.6, FY + .25, 6.1, 0);
{ const p = add(B, new THREE.PlaneGeometry(.6, .9), new THREE.MeshLambertMaterial({ map: T.po3 }), -2.49, FY + 1.5, 4.6, 0); p.rotation.y = PI / 2 }
sph(B, .05, basic(0xffd890), -.2, 6.0, 5.4, 0); const bulbG = glowSprite(B, 0xffb060, .8, -.2, 6.0, 5.4); const boothL = new THREE.PointLight(0xffb870, 0, 7, 1.2); boothL.position.set(-.2, 5.9, 5.4); B.add(boothL);
// stairs outside the door
{ for (let i = 0; i < 6; i++) box(B, 1.2, .2, .3, mat(0x3a2a20), 3.2 + i * .3, FY - .1 - i * .2, 5.1, 0); box(B, .1, 3, 2, mat(0x5a4a3a), 4.3, FY + .5, 5.1, 0) }
const stairL = new THREE.PointLight(0xffa860, 0, 6, 1.2); stairL.position.set(3.4, FY + 1.9, 5.1); B.add(stairL);
// ------------------------------------------------------------------ lobby (x=60) for P3 day
const LB = grp(scene); LB.position.set(60, 0, 0);
{ const f = add(LB, new THREE.PlaneGeometry(10, 10), new THREE.MeshLambertMaterial({ map: T.tiles }), 0, 0, 0, 2); f.rotation.x = -PI / 2 }
box(LB, 10, 4, .2, mat(0x8a5a3a), 0, 2, -4); box(LB, .2, 4, 10, mat(0x8a5a3a), -5, 2, 0); box(LB, .2, 4, 10, mat(0x8a5a3a), 5, 2, 0); box(LB, 10, .2, 10, mat(0xe8dcc0), 0, 4, 0, 0);
box(LB, 2.4, 1.05, 1.2, mat(0x5a2a14), 0, .52, -2.7); box(LB, 2.4, .08, 1.3, mat(0xb08a3a), 0, 1.08, -2.6, 0); box(LB, 2.4, .5, 1.2, mat(0x5a2a14), 0, 2.6, -2.7);
add(LB, new THREE.PlaneGeometry(2.3, 1.3), new THREE.MeshPhongMaterial({ color: 0xa8c8d8, transparent: true, opacity: .15, shininess: 100, specular: 0xffffff, depthWrite: false }), 0, 1.75, -2.1, 0);
add(LB, new THREE.PlaneGeometry(1.4, .35), basic(0xffffff, { map: T.boleteria }), 0, 2.62, -2.08, 0);
for (const [x, tx] of [[-3.2, T.po1], [3.2, T.po2]]) add(LB, new THREE.PlaneGeometry(1.1, 1.65), new THREE.MeshLambertMaterial({ map: tx }), x, 1.9, -3.88, 0);
const lobL = new THREE.PointLight(0xfff0d8, 0, 12, 1.0); lobL.position.set(0, 3.6, 0); LB.add(lobL);
const sun = new THREE.DirectionalLight(0xfff0d8, 0); sun.position.set(63, 8, 10); scene.add(sun); sun.target.position.set(60, 0, -2); scene.add(sun.target);
// ------------------------------------------------------------------ characters
const fig = makeChar({ skin: 0x0a0a0c, shirt: 0x141418, pants: 0x101014, hair: 0x18181c, style: 'hat', noface: 1, h: 1.04, seed: 71 });
const me = makeChar({ skin: 0xd8a47f, shirt: 0x3a3a46, pants: 0x2a3040, hair: 0x2a1a12, style: 'short', h: 1.0, seed: 72 });
const anib = makeChar({ skin: 0xd0a080, shirt: 0x6a5a48, pants: 0x3a3a3a, hair: 0xf2f2f2, style: 'short', stache: 1, h: .97, lean: .06, seed: 73 });
const bol = makeChar({ skin: 0xe0b898, shirt: 0x8a2a3a, pants: 0x2a2a30, hair: 0x3a2418, style: 'bun', h: .94, seed: 74 });
// ------------------------------------------------------------------ screen render-to-texture (the hall seen from the projector)
const RT = new THREE.WebGLRenderTarget(512, 288); RT.texture.colorSpace = THREE.SRGBColorSpace;
const ccam = new THREE.PerspectiveCamera(36, 16 / 9, .05, 80); scene.add(ccam);
for (const e of me.eyes) e.visible = false;
function screenCam(meOn, pos = [1.4, 3.5, 1.6], look = [-1.15, 1.0, -2.45], fov = 30) {
  ccam.position.set(...pos); ccam.lookAt(...look); ccam.fov = fov; ccam.updateProjectionMatrix(); rig.visible = false; me.g.visible = !!meOn; scrMat.map = T.blank;
  R.setRenderTarget(RT); R.render(scene, ccam); R.setRenderTarget(null); scrMat.map = RT.texture; rig.visible = true; me.g.visible = false }
// ------------------------------------------------------------------ environment
const cN = new THREE.Color(0x040203), cDay = new THREE.Color(0x8a8070);
function env(o) {
  const t = o.t; bg.copy(cN).lerp(cDay, o.day ?? 0); scene.fog.color.copy(bg); scene.fog.density = o.fogD ?? .025;
  const sb = o.scr ?? 0; scrMat.color.setScalar(.05 + .95 * sb); GRN.material.opacity = sb * (o.grain ?? .12); GRN.material.map.offset.set(hash(Math.floor(t * 24)), hash(Math.floor(t * 24) + 5));
  LI(scrL, sb * (o.scrL ?? 45)); const bm = o.beam ?? sb; beamM.opacity = .09 * bm; BEAM2.material.opacity = .08 * bm; DUST.material.opacity = .6 * bm; BEAM.visible = BEAM2.visible = DUST.visible = bm > .01; portG.material.opacity = bm * .9;
  const sc = o.scon ?? 1; SCON.forEach(s => s.material.opacity = .55 * sc); sconL.forEach(l => LI(l, sc * 5));
  CEIL.forEach(c => { LI(c.l, (o.ceil ?? 0) * 6); c.b.material.color.setScalar(.2 + .8 * (o.ceil ?? 0)) });
  hemi.intensity = o.hemi ?? .35; hemi.color.setHex(o.day ? 0xfff4e8 : 0xc8b8d8); hemi.groundColor.setHex(0x3a2a24); R.toneMappingExposure = o.exp ?? 1.2; LI(flash, 0);
  LI(boothL, o.booth ?? 0); bulbG.material.opacity = (o.booth ?? 0) * .3; lensG.material.opacity = o.lens ?? 0; LI(stairL, o.stair ?? 0); BDOOR.rotation.y = (o.bdoor ?? 0) * 1.5;
  LI(lobL, o.lobby ?? 0); LI(sun, o.sun ?? 0); REELS.forEach((r, i) => r.rotation.x = (o.reel ?? 0) * (i ? -1 : 1));
  U.bw.value = o.bw ?? 0; LI(projL, o.proj ?? 0);
}
const ENDQ = (ek, a, b, nxt) => ek > 0 ? { k: ek, q: '¿VOS QUÉ<br>HARÍAS?', a, b, cta: 'COMENTÁ  A  o  B', nxt } : null;
const fr = (id, k) => lerp(Ln[id].start, Ln[id].end, k);
const S6 = [-1.1, 1.25, RZ(6) - .05], X7 = -1.1;
function allSeats(o = {}) { for (let r = 1; r <= 9; r++) for (const x of SX) seat(r, x, 0); seat(6, -1.1, o.s6 ?? 1); seat(7, -1.1, o.s7 ?? 0); if (o.s7b != null) seat(7, SX[2], o.s7b) }
const meSeat = t => pose(me, { t, x: -1.1, z: RZ(6) - .12, ry: PI, sit: 1, hp: -.05 });
ARMP.crouch = t => [[.2, -.5, -.4, -.3, 0, .2], [-.22, -.48, -.42, -.3, 0, -.2]];
let K1, K2, K3;
// ================================================================== PARTE 1
function P1(t) {
  const O = { tag: sr(t, 3.0, 3.6) * .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  K1 = K1 || path([[0, S6, [-.2, 3.9, SZ], 64], [fr('h1', .45), S6, [-.2, 3.2, SZ], 58], [Ln.h2.start, S6, [-.2, 3.2, SZ], 58], [fr('h2', .45), S6, [-5, 1.2, -6], 64], [Ln.h2.end, S6, [4.5, 1.2, -6.5], 64],
    [M.creak, S6, [-.2, 3.2, SZ], 58], [M.creak + .9, S6, [2.6, 1.3, -1.6], 66], [Ln.h3.end - .6, S6, [2.4, 1.25, -1.8], 64], [M.cut, S6, [-.2, 3.2, SZ], 56],
    [fr('h4', .5), [-1.05, 1.3, -2.9], [-.3, 3.2, SZ], 34], [M.lean, [-1.05, 1.3, -2.9], [-.3, 3.2, SZ], 30], [M.sting, [-1.05, 1.3, -2.95], [-.3, 3.2, SZ], 26], [M.sting + .25, [-1.05, 1.28, -2.85], [-.3, 3.2, SZ], 38], [C.dur, [-1.05, 1.28, -2.85], [-.3, 3.2, SZ], 38]]);
  const c = evalPath(K1, t);
  allSeats({ s7: sr(t, M.creak + .9, M.creak + 1.2) });
  const mode = t < M.cut ? 'film' : t < M.cut + .9 ? 'leader' : 'rt';
  if (t > M.creak + 1.0) { const k = sr(t, M.lean, Ln.c1.end - .2), k2 = sr(t, M.sting - .05, M.sting + .15);
    if (k < .25) pose(fig, { t, x: X7, z: RZ(7) - .12, ry: PI, sit: 1, aL: [-.25, .05], aR: [-.25, .05] });
    else pose(fig, { t, x: X7 + .05, z: lerp(RZ(7) + .05, RZ(7) - .25, k) - k2 * .25, ry: PI, lean: lerp(.1, .5, k) + k2 * .1, aL: [-.6, .1], aR: [-.9 * k, .2], hp: .2 }) }
  const flick = mode == 'leader' ? (hash(Math.floor(t * 18)) < .4 ? .3 : 1) : 1;
  env({ t, scr: (scare ? (hash(Math.floor(t * 20)) < .5 ? .2 : 1) : 1) * flick, bw: mode == 'rt' ? 1 : 0, grain: mode == 'rt' ? .25 : .12, exp: 1.25, proj: mode == 'rt' ? 30 : 0 });
  if (mode == 'rt') { meSeat(t); screenCam(1) } else { drawFilm(t, mode); scrMat.map = FILM }
  arms(t, {});
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.4 : 0)), 0, scare && t - M.sting < .3 ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.6, .3, .25), titleY: 380, tint: 'rgba(160,90,90,.10)', black: 1 - ramp(t, 0, .35),
    white: scare && t - M.sting < .09 ? .3 : 0, red: sr(t, M.sting - .1, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.4)) * .25,
    end: ENDQ(t - M.endcard, 'MIRÁS PARA ATRÁS', 'CORRÉS A LA CABINA', 'Lo que pasó después: <i>PARTE 2</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 2
function P2(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1, inB = t >= M.booth;
  const AN = [1.4, FY + 1.5, 6.0];
  K2 = K2 || path([[0, [-.2, 1.6, -2.4], [.3, 4.4, BZ], 64], [M.booth - .1, [0, 1.6, 2.2], [.3, 4.6, BZ], 58],
    [M.booth, [-1.7, 5.35, 6.15], [.4, 4.95, 3.8], 58], [Ln.h2.end, [-1.1, 5.3, 5.7], [.4, 4.9, 3.8], 50], [M.anibal + .5, [-1.0, 5.3, 6.0], [2.5, 5.3, 5.1], 58],
    [Ln.a1.start + .3, [-1.0, 5.32, 6.05], AN, 50], [Ln.a2.end, [-.7, 5.32, 6.05], AN, 44], [M.window + 1.2, [-.9, 5.05, 3.85], [-1.1, 1.4, RZ(7)], 30], [Ln.h3.end, [-.9, 5.05, 3.8], [-1.1, 1.5, RZ(7)], 22],
    [M.beam + .3, [-.9, 5.05, 3.85], [-1.1, 1.6, RZ(7)], 24], [M.sting, [-.9, 5.05, 4.05], [-.9, 4.85, BZ - .4], 46], [M.sting + .3, [-.9, 5.05, 4.2], [-.9, 4.9, BZ - .4], 52], [C.dur, [-.9, 5.05, 4.2], [-.9, 4.9, BZ - .4], 52]]);
  const c = evalPath(K2, t);
  allSeats({ s6: 0, s7: 1 });
  // the man in row 7: standing, turning to the booth; at the sting he is right outside the view port
  if (t > M.sting - .05) pose(fig, { t, x: -.9, y: 3.15, z: BZ - .45, ry: 0, aL: [-.2, .1], aR: [-.2, .1], hp: .1 });
  else { const k = sr(t, fr('h3', .4), Ln.h3.end); pose(fig, { t, x: X7, z: RZ(7) - .05, ry: PI - k * 2.6, hyAbs: k * .5, hp: -k * .3 }) }
  if (inB) walk(anib, t, [[M.anibal + .4, 3.3, 5.1], [M.anibal + 1.8, 1.4, 6.0], [M.window, 1.4, 6.0], [M.window + 1.2, .3, 5.9]], { y: FY, ryEnd: t < M.window ? -PI / 2 - .3 : PI - .4, still: { look: t < M.window ? cam.position : undefined, talk: talk('a1', t) + talk('a2', t), aR: [-.3, .1], brow: .3 } });
  const glare = sr(t, M.beam - .2, M.beam + .5) * (1 - sr(t, M.sting - .1, M.sting + .1)) * .6;
  env({ t, scr: t < M.booth ? 1 : .8, bw: 1, scon: inB ? .6 : 1, booth: inB ? (scare ? (hash(Math.floor(t * 16)) < .4 ? .1 : 3) : 3) : 0, proj: t > M.window ? 40 : 0, lens: inB ? .8 : 0, stair: inB && t > M.anibal && t < M.anibal + 2 ? 2 : 0, bdoor: sr(t, M.anibal, M.anibal + .6) * (1 - sr(t, M.anibal + 2.0, M.anibal + 2.6)) * .8, exp: inB ? 1.35 : 1.25, hemi: inB ? .25 : .12 });
  drawFilm(t, 'film'); scrMat.map = FILM;
  arms(t, { run: t < M.booth ? 1 : 0 });
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.4 : 0)), t < M.booth - .2 ? .8 : 0, (scare && t - M.sting < .3) || Math.abs(t - M.booth) < .15 ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: 'rgba(160,90,90,.10)', black: Math.max(1 - ramp(t, 0, .3), win(t, M.booth - .3, M.booth + .2, .2, .25)), white: Math.max(glare * .55, scare && t - M.sting < .09 ? .4 : 0), red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .25,
    end: ENDQ(t - M.endcard, 'TE ESCONDÉS EN LA CABINA', 'SALÍS POR EMERGENCIA', 'El final: <i>PARTE 3</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 3
function P3(t) {
  const O = { tag: .92 }; hideAll(); const lobby = t >= M.day && t < M.screen, hallD = t >= M.screen, scare = t > M.sting && t < M.sting + 1.1;
  const CR = [-1.25, 4.6, 5.95], DOORV = [2.55, 5.0, 5.1], ANH = [-.1, 4.95, 5.2];
  K3 = K3 || path([[0, CR, [1.5, 4.7, 4.6], 58], [Ln.h1.end, CR, [1.6, 4.8, 4.8], 56], [Ln.a1.start + .3, [-1.3, 4.6, 6.0], ANH, 52], [Ln.a1.end, [-1.3, 4.6, 6.0], ANH, 48],
    [M.steps + .4, CR, DOORV, 54], [M.open + 1.4, CR, [2.6, 5.1, 5.1], 46], [Ln.a2.start, CR, [1.6, 5.0, 5.1], 54], [M.leave + 1.2, CR, [2.6, 5.2, 5.1], 50], [C.dur, CR, DOORV, 50]]);
  let c;
  if (lobby) { const k = sr(t, M.day, Ln.b1.end); c = { p: [60 + lerp(.4, .1, k), 1.6, lerp(1.2, -.4, k)] }; const tg = [60, 1.55, -2.6]; c.yaw = Math.atan2(tg[0] - c.p[0], tg[2] - c.p[2]); c.pitch = Math.atan2(tg[1] - c.p[1], Math.hypot(tg[0] - c.p[0], tg[2] - c.p[2])); c.fov = lerp(56, 46, k) }
  else if (hallD) { const k = sr(t, M.screen, M.point + .5), k2 = sr(t, M.sting - .05, M.sting + .25), tgA = [lerp(0, -.3, k), lerp(3.3, 3.1, k), SZ], tgB = [-1.1, .5, RZ(6)];
    const p = [lerp(lerp(3.0, 1.4, k), -.4, k2), lerp(1.6, 1.55, k2), lerp(lerp(2.4, -.5, k), RZ(7) - .2, k2)]; const tg = tgA.map((v, i) => lerp(v, tgB[i], k2));
    c = { p, yaw: Math.atan2(tg[0] - p[0], tg[2] - p[2]), pitch: Math.atan2(tg[1] - p[1], Math.hypot(tg[0] - p[0], tg[2] - p[2])), fov: lerp(lerp(58, 40, k), 56, k2) } }
  else c = evalPath(K3, t);
  if (!lobby && !hallD) {
    const up = t > Ln.a2.start - .3; if (!up) pose(anib, { t, x: -.1, y: FY - .05, z: 5.2, ry: -.98, sit: 1, lean: .2, hp: .1, look: t < M.steps ? cam.position : undefined, hyAbs: t > M.steps ? .5 : undefined, talk: talk('a1', t), aR: [-.6, .2], aL: [-.4, .1] });
    else walk(anib, t, [[Ln.a2.start - .3, -.1, 5.2], [Ln.a2.start + .2, .1, 5.75], [Ln.a2.start + 1.0, 1.7, 5.4], [Ln.a2.start + 1.1, 1.7, 5.15], [M.leave, 1.7, 5.15], [M.leave + 2.2, 3.6, 5.1]], { y: FY, ryEnd: PI / 2, still: { talk: talk('a2', t), look: t < M.leave ? V(2.8, 5.4, 5.1) : undefined } });
    if (t > M.open) walk(fig, t, [[M.leave + .3, 2.85, 5.1], [M.leave + 2.0, 3.9, 5.1]], { y: FY, ry0: -PI / 2, ryEnd: PI / 2 });
    allSeats({ s6: 0, s7: 1 });
    env({ t, scr: .8, bw: 1, scon: .6, booth: 5, lens: .7, stair: t > M.open - .2 && t < M.leave + 2.5 ? 7 : 0, bdoor: sr(t, M.open, M.open + 1.8) * .85 * (1 - sr(t, M.leave + 2.2, M.leave + 2.5)), exp: 1.5, hemi: .3 });
    drawFilm(t, 'film'); scrMat.map = FILM;
  } else if (lobby) {
    pose(bol, { t, x: 60, z: -2.75, ry: 0, look: cam.position, talk: talk('b1', t), aL: [-.5, .1], aR: [-.5, .1], brow: .2 });
    env({ t, day: 1, scr: 0, beam: 0, scon: 0, lobby: 3, sun: 2.2, hemi: 1.0, exp: 1.05, fogD: .005 });
  } else {
    allSeats({ s6: sr(t, M.sting - .05, M.sting + .08), s7: 1, s7b: 1 });
    const k = sr(t, M.point, M.point + 1.0);
    pose(fig, { t, x: SX[2], z: RZ(7) - .12, ry: PI, sit: 1, aL: [-.25, .05], aR: [-.25, .05] });
    pose(anib, { t, x: X7, z: RZ(7) - .12, ry: PI - k * 1.2, sit: 1, hyAbs: -k * 1.2, hp: k * .15, aR: [-1.25 * k, .1], aL: [-.25, .05], talk: talk('a3', t) * .6 });
    const on = sr(t, M.screen + .3, M.screen + .9) * (hash(Math.floor(t * 14)) < .15 && t < M.screen + 1.6 ? .3 : 1);
    env({ t, scr: on * (scare ? (hash(Math.floor(t * 20)) < .5 ? .2 : 1) : 1), beam: on, bw: 1, grain: .25, ceil: .35, scon: .5, hemi: .3, exp: 1.25, reel: t, proj: 30 * on });
    if (on > .02) screenCam(0, [1.4, 3.5, 1.6], [-1.5, 1.0, -2.35], 32); else scrMat.map = T.blank;
  }
  arms(t, { crouch: !lobby && !hallD ? 1 : 0 });
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)), 0, (scare && t - M.sting < .3) || t < .25 ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: lobby ? 'rgba(255,220,180,.06)' : 'rgba(160,90,90,.10)', grain: scare ? .17 : .11,
    black: Math.max(1 - ramp(t, 0, .2), win(t, M.day - .4, M.day + .3, .3, .3), win(t, M.screen - .3, M.screen + .3, .25, .3)), white: scare && t - M.sting < .09 ? .3 : 0, red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .2,
    end: t > M.endcard ? { k: t - M.endcard, q: '¿VOS VOLVERÍAS<br>A ESE CINE?', qs: 128, cta: 'COMENTÁ  SÍ  o  NO', nxt: '<i>FIN</i>  ·  Seguime para más historias' } : null });
  overlay(t, O);
}
run([null, P1, P2, P3]);
