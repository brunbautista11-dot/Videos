// Virales 29/11/2026 — 3 shorts originales, todo dibujado por código (sin material de terceros).
// p1: tortugas laúd en Ecuador · p2: caños de PVC → aceite de motor · p3: LAP1-B, la galaxia casi pura
import { THREE, PART, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, sn, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, sph, glowSprite, grp, hemi, LI, path, evalPath, setCam, rig, init, overlay, run } from './core.js';
const P = PART;
const CFG = {
  1: { title: 'LA TORTUGA<br>QUE SE MUDÓ', ts: 108, tag: 'ANIMALES<b>NUEVO ESTUDIO</b>', sub: 'A ECUADOR', spk: { n: ['#a8f0d8', '', 0], q: ['#ffd95a', '', 0] } },
  2: { title: 'DE CAÑO<br>A ACEITE', ts: 122, tag: 'CIENCIA<b>NATURE</b>', sub: 'PLÁSTICO RECICLADO', spk: { n: ['#ffd890', '', 0], q: ['#ffd95a', '', 0] } },
  3: { title: 'LA GALAXIA<br>CASI PURA', ts: 112, tag: 'ESPACIO<b>JAMES WEBB</b>', sub: 'UNIVERSO BEBÉ', spk: { n: ['#9ae8ff', '', 0], q: ['#ffd95a', '', 0] } },
}[P];
init({ tag: '', title: CFG.title, titleSize: CFG.ts, spk: CFG.spk });
document.getElementById('tag').innerHTML = CFG.tag;
document.querySelector('#title .p i').textContent = CFG.sub;
rig.visible = false;
document.getElementById('sub').style.top = '1400px'; document.getElementById('who').style.top = '1340px';
// ------------------------------------------------------------------ data panel (canvas texture on a plane)
const scr = document.createElement('canvas'); scr.width = 720; scr.height = 720; const sg = scr.getContext('2d');
const scrT = new THREE.CanvasTexture(scr); scrT.colorSpace = THREE.SRGBColorSpace; scrT.anisotropy = 8;
let PANEL = null;
function makePanel(pos, ry, W, frameCol, glowCol) {
  const g = grp(scene); g.position.copy(pos); g.rotation.y = ry;
  box(g, W + .3, W + .3, .12, mat(0x10141c), 0, 0, -.08, 0);
  add(g, new THREE.PlaneGeometry(W, W), new THREE.MeshBasicMaterial({ map: scrT, toneMapped: false, fog: false }), 0, 0, .0);
  const fm = basic(frameCol, { fog: false }); const e = W / 2 + .1;
  for (const [w, h, x, y] of [[W + .3, .06, 0, e], [W + .3, .06, 0, -e], [.06, W + .3, -e, 0], [.06, W + .3, e, 0]]) box(g, w, h, .06, fm, x, y, .01, 0);
  const gl = glowSprite(g, glowCol, W * 2.1, 0, 0, -.3); gl.material.opacity = .28;
  PANEL = { g, W, gl, n: V(Math.sin(ry), 0, Math.cos(ry)), c: pos.clone() }; return PANEL;
}
// camera key that frames the panel (panel sits in the upper part of the frame, above the subtitles)
function pv(t, d = 1.72, side = 0, fov = 60, dz = 0) {
  const { c, n, W } = PANEL; const r = V(n.z, 0, -n.x);
  const e = c.clone().addScaledVector(n, W * d + dz).addScaledVector(r, side); e.y -= W * .3;
  const tg = c.clone(); tg.y -= W * .3; return [t, [e.x, e.y, e.z], [tg.x, tg.y, tg.z], fov];
}
// ---- 2D drawing helpers
const F = (s, w = 900) => `${w} ${s}px Inter, sans-serif`;
function txt(s, x, y, size, col, o = {}) { sg.save(); sg.font = F(size, o.w || 900); sg.textAlign = o.a || 'center'; sg.textBaseline = 'middle'; if (o.glow) { sg.shadowColor = o.glow; sg.shadowBlur = o.blur || 30 } sg.fillStyle = col; sg.fillText(s, x, y); sg.restore() }
function bgS(t, c1, c2, grid = 'rgba(255,255,255,.07)') { const gr = sg.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, c1); gr.addColorStop(1, c2); sg.fillStyle = gr; sg.fillRect(0, 0, 720, 720);
  sg.strokeStyle = grid; sg.lineWidth = 2; for (let i = 0; i <= 12; i++) { sg.beginPath(); sg.moveTo(i * 60, 0); sg.lineTo(i * 60, 720); sg.stroke(); sg.beginPath(); sg.moveTo(0, i * 60); sg.lineTo(720, i * 60); sg.stroke() } }
function scanlines(a = .1) { sg.fillStyle = `rgba(0,0,0,${a})`; for (let y = 0; y < 720; y += 4) sg.fillRect(0, y, 720, 2) }
function pill(s, x, y, col, tc = '#fff', size = 40) { sg.font = F(size); const w = sg.measureText(s).width + 50; sg.fillStyle = col; sg.beginPath(); sg.roundRect(x - w / 2, y - size * .75, w, size * 1.5, 16); sg.fill(); txt(s, x, y + 2, size, tc) }
function bar(x, y, w, h, k, col) { sg.fillStyle = 'rgba(255,255,255,.13)'; sg.beginPath(); sg.roundRect(x, y, w, h, h / 2); sg.fill(); sg.fillStyle = col; sg.shadowColor = col; sg.shadowBlur = 20; sg.beginPath(); sg.roundRect(x, y, Math.max(h, w * cl(k)), h, h / 2); sg.fill(); sg.shadowBlur = 0 }
const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function stampMark(s, x, y, k, col = '#ff2a3a', rot = -.14, size = 60) { if (k <= 0) return; sg.save(); sg.translate(x, y); sg.rotate(rot); const sc = 1 + (1 - ss(cl(k * 3))) * 1.2; sg.scale(sc, sc); sg.globalAlpha = cl(k * 4); sg.strokeStyle = col; sg.lineWidth = 9; sg.font = F(size); const w = sg.measureText(s).width + 44; sg.strokeRect(-w / 2, -size * .78, w, size * 1.56); txt(s, 0, 4, size, col); sg.restore() }
function frameEdge(col) { sg.strokeStyle = col; sg.lineWidth = 8; sg.strokeRect(14, 14, 692, 692) }
function corners(col) { sg.strokeStyle = col; sg.lineWidth = 6; for (const [x, y, a, b] of [[30, 30, 1, 1], [690, 30, -1, 1], [30, 690, 1, -1], [690, 690, -1, -1]]) { sg.beginPath(); sg.moveTo(x, y + 60 * b); sg.lineTo(x, y); sg.lineTo(x + 60 * a, y); sg.stroke() } }
const radT = tex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64) });

let frame;
function skyDome(top, mid, bot, r = 150) {
  const t = tex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.62, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h) }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16, 0, 2 * PI, 0, PI * .6), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false })); scene.add(s);
  const uv = s.geometry.attributes.uv, pos = s.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setY(i, cl(pos.getY(i) / r * 1.4 + .02)); uv.needsUpdate = true; return s;
}
function starField(N, r, minY = .05, size = 1.0, band = 0) {
  const p = new Float32Array(N * 3), c = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const th = hash(i * 1.3) * 2 * PI; let y = minY + hash(i * 2.7) * (1 - minY); if (band && i < N * band) { y = cl(.25 + (hash(i * 5.1) - .5) * .25 + Math.sin(th * 1.0) * .5, minY, 1) }
    const rr = Math.sqrt(1 - y * y); p[i * 3] = Math.cos(th) * rr * r; p[i * 3 + 1] = y * r; p[i * 3 + 2] = Math.sin(th) * rr * r; const w = .5 + hash(i * 9) * .5; c[i * 3] = w * (.85 + hash(i) * .15); c[i * 3 + 1] = w * .92; c[i * 3 + 2] = w }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const m = new THREE.PointsMaterial({ size, map: radT, vertexColors: true, transparent: true, depthWrite: false, fog: false }); const pts = new THREE.Points(g, m); scene.add(pts); return pts;
}
const flashW = (t, ms, a = .3) => ms.reduce((acc, m) => Math.max(acc, win(t, m - .02, m + .16, .02, .14) * a), 0);
function cross(x, y, s, col = '#ff2a3a', k = 1) { if (k <= 0) return; sg.strokeStyle = col; sg.lineWidth = 12; sg.lineCap = 'round'; const d = s * ss(cl(k)); sg.beginPath(); sg.moveTo(x - s, y - s); sg.lineTo(x - s + 2 * d, y - s + 2 * d); sg.stroke(); if (k > .5) { const d2 = s * ss(cl((k - .5) * 2)); sg.beginPath(); sg.moveTo(x + s, y - s); sg.lineTo(x + s - 2 * d2, y - s + 2 * d2); sg.stroke() } sg.lineCap = 'butt' }
function bolt(x, y, s, col) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = col; sg.shadowColor = col; sg.shadowBlur = 30; sg.beginPath(); sg.moveTo(10, -60); sg.lineTo(-30, 8); sg.lineTo(-2, 8); sg.lineTo(-12, 60); sg.lineTo(30, -10); sg.lineTo(2, -10); sg.closePath(); sg.fill(); sg.restore() }
// camera sequence: for each mark → panel shot (optionally a short 3D cutaway first)
function autoK(head, marks, cuts, tail) {
  const K = [...head]; marks.forEach((m, i) => { const nx = i < marks.length - 1 ? marks[i + 1] : M.endcard, c = cuts[i], sd = i % 2 ? .35 : -.35;
    if (c) { K.push([m + .05, c[0][0], c[0][1], c[0][2]], [m + c[2], c[1][0], c[1][1], c[1][2]], pv(m + c[2] + .25, 1.85, sd, 60)) } else K.push(pv(m + .05, 1.88, sd, 60));
    K.push(pv(nx - .3, 1.72, 0, 60)) }); return path([...K, ...tail]);
}
function star(x, y, r, col, n = 5) { sg.fillStyle = col; sg.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * PI / n - PI / 2, rr = i % 2 ? r * .45 : r; sg.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) } sg.closePath(); sg.fill() }
function burst(x, y, r, col, t) { sg.save(); sg.translate(x, y); sg.strokeStyle = col; sg.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = i * PI / 8 + t * .2, l = r * (.6 + .4 * Math.abs(Math.sin(t * 3 + i))); sg.lineWidth = i % 2 ? 6 : 10; sg.beginPath(); sg.moveTo(Math.cos(a) * r * .35, Math.sin(a) * r * .35); sg.lineTo(Math.cos(a) * l, Math.sin(a) * l); sg.stroke() } sg.restore() }
const galT = tex(512, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.translate(256, 256); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 90); gr.addColorStop(0, 'rgba(255,240,210,1)'); gr.addColorStop(1, 'rgba(255,200,150,0)'); g.fillStyle = gr; g.fillRect(-256, -256, 512, 512);
  for (let i = 0; i < 9000; i++) { const arm = i % 2, k = Math.random(), a = k * 4.2 + arm * PI + (Math.random() - .5) * .5, r = 30 + k * 200; const x = Math.cos(a) * r, y = Math.sin(a) * r * .55; g.fillStyle = `rgba(${170 + Math.random() * 80 | 0},${180 + Math.random() * 60 | 0},255,${.15 + Math.random() * .35})`; g.fillRect(x, y, 2, 2) } });
galT.wrapS = galT.wrapT = THREE.ClampToEdgeWrapping;
function galaxy2D(x, y, s, t) { sg.save(); sg.translate(x, y); sg.rotate(t * .05); sg.scale(s, s); const gr = sg.createRadialGradient(0, 0, 0, 0, 0, 40); gr.addColorStop(0, 'rgba(255,240,210,1)'); gr.addColorStop(1, 'rgba(255,200,150,0)'); sg.fillStyle = gr; sg.fillRect(-60, -60, 120, 120);
  for (let i = 0; i < 700; i++) { const arm = i % 2, k = hash(i * 1.7), a = k * 4.2 + arm * PI + (hash(i * 3.3) - .5) * .5, r = 14 + k * 110; sg.fillStyle = `rgba(190,200,255,${.25 + hash(i) * .5})`; sg.fillRect(Math.cos(a) * r, Math.sin(a) * r * .55, 3, 3) } sg.restore() }

function rockGeo(seed, det = 2) { const g = new THREE.IcosahedronGeometry(1, det); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const k = 1 + .22 * Math.sin(v.x * 3.1 + seed) + .16 * Math.sin(v.y * 4.3 - seed * 2) + .1 * Math.sin(v.z * 6.7 + seed * 3); p.setXYZ(i, v.x * k, v.y * k * .85, v.z * k) } g.computeVertexNormals(); return g }
function personIcon(x, y, h, col) { sg.fillStyle = col; const s = h / 200; sg.beginPath(); sg.arc(x, y - 170 * s, 24 * s, 0, 7); sg.fill(); sg.beginPath(); sg.roundRect(x - 32 * s, y - 140 * s, 64 * s, 80 * s, 14 * s); sg.fill(); sg.fillRect(x - 28 * s, y - 70 * s, 22 * s, 70 * s); sg.fillRect(x + 6 * s, y - 70 * s, 22 * s, 70 * s) }
function rock2D(x, y, r, col = '#9a8a7a') { sg.save(); sg.translate(x, y); sg.fillStyle = col; sg.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI, rr = r * (1 + .14 * Math.sin(a * 3 + 1) + .08 * Math.sin(a * 7)); sg.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * .85) } sg.closePath(); sg.fill(); sg.fillStyle = 'rgba(0,0,0,.25)'; for (const [a, b, c] of [[-.3, -.2, .18], [.35, .2, .14], [.0, .35, .1]]) { sg.beginPath(); sg.arc(a * r, b * r, c * r, 0, 7); sg.fill() } sg.restore() }
function circ(x, y, r, col, glow) { sg.save(); if (glow) { sg.shadowColor = glow; sg.shadowBlur = r * .8 } sg.fillStyle = col; sg.beginPath(); sg.arc(x, y, r, 0, 7); sg.fill(); sg.restore() }
function check(x, y, s, col, k = 1) { if (k <= 0) return; sg.strokeStyle = col; sg.lineWidth = 12; sg.lineCap = 'round'; sg.beginPath(); sg.moveTo(x - s, y); sg.lineTo(x - s * .3, y + s * .7 * cl(k * 2)); if (k > .5) sg.lineTo(x - s * .3 + s * 1.3 * (k - .5) * 2, y + s * .7 - s * 1.5 * (k - .5) * 2); sg.stroke(); sg.lineCap = 'butt' }
const near = (p, o, fov) => [[p[0] + o[0], p[1] + o[1], p[2] + o[2]], p, fov];
function arrow(x1, y1, x2, y2, col, k = 1, w = 8) { if (k <= 0) return; const x = lerp(x1, x2, k), y = lerp(y1, y2, k); sg.strokeStyle = col; sg.fillStyle = col; sg.lineWidth = w; sg.lineCap = 'round'; sg.beginPath(); sg.moveTo(x1, y1); sg.lineTo(x, y); sg.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); sg.beginPath(); sg.moveTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18); sg.lineTo(x + Math.cos(a + 2.5) * 22, y + Math.sin(a + 2.5) * 22); sg.lineTo(x + Math.cos(a - 2.5) * 22, y + Math.sin(a - 2.5) * 22); sg.fill(); sg.lineCap = 'butt' }
function probe2D(x, y, s, t = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.rotate(Math.sin(t * .5) * .05);
  sg.strokeStyle = '#c8d0dc'; sg.lineWidth = 5; sg.beginPath(); sg.moveTo(0, 30); sg.lineTo(-150, 90); sg.moveTo(0, 30); sg.lineTo(140, 60); sg.moveTo(0, 10); sg.lineTo(30, -150); sg.stroke();
  sg.fillStyle = '#8a8070'; sg.fillRect(-170, 80, 40, 24); sg.fillStyle = '#d8b060'; sg.fillRect(-36, 10, 72, 40);
  const gr = sg.createLinearGradient(-90, -40, 90, 0); gr.addColorStop(0, '#f4f6fa'); gr.addColorStop(1, '#9aa4b4'); sg.fillStyle = gr; sg.beginPath(); sg.ellipse(0, -10, 100, 34, 0, PI, 0); sg.lineTo(100, -10); sg.quadraticCurveTo(0, 30, -100, -10); sg.fill();
  sg.strokeStyle = '#fff'; sg.lineWidth = 3; sg.beginPath(); sg.moveTo(0, -10); sg.lineTo(0, -60); sg.stroke(); circ(0, -62, 6, '#fff'); sg.restore() }
function tort2D(x, y, s, t = 0, col = '#7a6a3a') { sg.save(); sg.translate(x, y); sg.scale(s, s); const sk = '#8a8a6a';
  sg.fillStyle = sk; for (const [lx, ly] of [[-70, 40], [70, 40], [-40, 50], [40, 50]]) { sg.beginPath(); sg.roundRect(lx - 16, ly - 10, 32, 46, 12); sg.fill() }
  const hx = 120 + Math.sin(t * 1.2) * 6; sg.beginPath(); sg.ellipse(hx - 30, -6, 40, 18, -.2, 0, 7); sg.fill(); sg.beginPath(); sg.ellipse(hx, -18, 30, 22, 0, 0, 7); sg.fill(); circ(hx + 10, -26, 5, '#111');
  sg.fillStyle = col; sg.beginPath(); sg.ellipse(0, 10, 110, 80, 0, PI, 0); sg.lineTo(110, 26); sg.lineTo(-110, 26); sg.closePath(); sg.fill();
  sg.strokeStyle = 'rgba(40,30,10,.7)'; sg.lineWidth = 4; for (const [cx, cy] of [[0, -40], [-55, -20], [55, -20], [-30, 10], [30, 10], [-80, 12], [80, 12]]) { sg.beginPath(); for (let i = 0; i < 6; i++) { const a = i * PI / 3; sg.lineTo(cx + Math.cos(a) * 24, cy + Math.sin(a) * 18) } sg.closePath(); sg.stroke() }
  sg.fillStyle = '#5a4a2a'; sg.fillRect(-112, 20, 224, 10); sg.restore() }
function skull2D(x, y, s, col = '#e8d8b0', t = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = col; sg.shadowColor = 'rgba(255,200,120,.6)'; sg.shadowBlur = 30;
  sg.beginPath(); sg.ellipse(-10, -40, 100, 90, 0, 0, 7); sg.fill(); sg.beginPath(); sg.moveTo(30, -10); sg.quadraticCurveTo(110, 0, 96, 60); sg.lineTo(40, 80); sg.lineTo(-30, 70); sg.lineTo(-50, 20); sg.fill(); sg.shadowBlur = 0;
  sg.fillStyle = '#4a3a22'; sg.beginPath(); sg.ellipse(50, -10, 22, 18, 0, 0, 7); sg.fill(); sg.beginPath(); sg.ellipse(88, 20, 7, 11, 0, 0, 7); sg.fill();
  sg.fillStyle = '#fff8e0'; for (let i = 0; i < 6; i++) sg.fillRect(36 + i * 10, 60, 7, 12); sg.strokeStyle = 'rgba(90,70,40,.5)'; sg.lineWidth = 3; sg.beginPath(); sg.moveTo(-80, -70); sg.quadraticCurveTo(-30, -60, -20, -110); sg.stroke(); sg.restore() }
function disc2D(x, y, r, t) { const gr = sg.createRadialGradient(x - r * .3, y - r * .3, 10, x, y, r); gr.addColorStop(0, '#fff0a0'); gr.addColorStop(.6, '#e0a830'); gr.addColorStop(1, '#8a5a10'); circ(x, y, r, '#c89020', '#ffc040'); sg.fillStyle = gr; sg.beginPath(); sg.arc(x, y, r, 0, 7); sg.fill();
  sg.strokeStyle = 'rgba(90,50,0,.35)'; sg.lineWidth = 2; for (let rr = r * .3; rr < r * .96; rr += 7) { sg.beginPath(); sg.arc(x, y, rr, 0, 7); sg.stroke() } circ(x, y, r * .22, '#6a4a10'); const a = t * 1.5; sg.strokeStyle = 'rgba(255,255,255,.5)'; sg.lineWidth = 10; sg.beginPath(); sg.arc(x, y, r * .7, a, a + .5); sg.stroke() }
function helix(x0, x1, y, amp, t, c1, c2, n = 30) { for (let i = 0; i < n; i++) { const x = lerp(x0, x1, i / (n - 1)), a = Math.sin(i * .5 + t * 3) * amp; if (i % 2 == 0) { sg.strokeStyle = 'rgba(255,255,255,.25)'; sg.lineWidth = 3; sg.beginPath(); sg.moveTo(x, y + a); sg.lineTo(x, y - a); sg.stroke() } circ(x, y + a, 8, c1); circ(x, y - a, 8, c2) } }
function spider2D(x, y, s, t = 0, col = '#5a3a22') { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.strokeStyle = col; sg.lineCap = 'round'; sg.lineWidth = 9;
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const a = (-.7 + i * .45) + Math.sin(t * 6 + i) * .05; sg.beginPath(); sg.moveTo(sx * 20, 0); const kx = sx * (70 + i * 6), ky = -40 + i * 26; sg.lineTo(kx * Math.cos(a * .2), ky - 30); sg.lineTo(sx * (110 + i * 4), ky + 40 + i * 8); sg.stroke() }
  sg.fillStyle = col; sg.beginPath(); sg.ellipse(0, 50, 46, 58, 0, 0, 7); sg.fill(); sg.fillStyle = '#7a5434'; sg.beginPath(); sg.ellipse(0, -18, 36, 32, 0, 0, 7); sg.fill();
  sg.fillStyle = '#fff'; for (const ex of [-12, -4, 4, 12]) { sg.beginPath(); sg.arc(ex, -36, 4, 0, 7); sg.fill() } sg.lineCap = 'butt'; sg.restore() }
function brick2D(x, y, s, kind, col, rot = 0) { sg.save(); sg.translate(x, y); sg.rotate(rot); sg.scale(s, s); sg.fillStyle = col; sg.strokeStyle = 'rgba(0,0,0,.35)'; sg.lineWidth = 4;
  const R_ = kind == 'x' ? [[-20, -60, 40, 120], [-60, -20, 120, 40]] : [[-60, -60, 34, 120], [26, -60, 34, 120], [-26, -16, 52, 32]];
  sg.beginPath(); for (const [a, b, c, d] of R_) sg.rect(a, b, c, d); sg.fill(); for (const [a, b, c, d] of R_) sg.strokeRect(a, b, c, d);
  sg.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 14; i++) { sg.beginPath(); sg.arc((hash(i * 3 + s) - .5) * 80, (hash(i * 7 + s) - .5) * 80, 3, 0, 7); sg.fill() } sg.restore() }
function snowflake(x, y, r, col, t = 0) { sg.save(); sg.translate(x, y); sg.rotate(t * .3); sg.strokeStyle = col; sg.lineWidth = Math.max(3, r * .08); sg.lineCap = 'round'; for (let i = 0; i < 6; i++) { sg.rotate(PI / 3); sg.beginPath(); sg.moveTo(0, 0); sg.lineTo(0, -r); sg.moveTo(0, -r * .55); sg.lineTo(-r * .22, -r * .75); sg.moveTo(0, -r * .55); sg.lineTo(r * .22, -r * .75); sg.stroke() } sg.restore() }
function thermo(x, y, h, k, col) { sg.fillStyle = 'rgba(255,255,255,.18)'; sg.beginPath(); sg.roundRect(x - 18, y - h, 36, h, 18); sg.fill(); circ(x, y + 10, 34, col, col); sg.fillStyle = col; sg.beginPath(); sg.roundRect(x - 10, y - h * cl(k), 20, h * cl(k) + 10, 10); sg.fill() }
function plant2D(x, y, s, col = '#6a8a3a') { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.strokeStyle = col; sg.lineCap = 'round'; sg.lineWidth = 6; for (let i = -3; i <= 3; i++) { sg.beginPath(); sg.moveTo(0, 0); sg.quadraticCurveTo(i * 10, -40, i * 22, -70 + Math.abs(i) * 8); sg.stroke() } sg.fillStyle = '#5a4020'; sg.beginPath(); sg.ellipse(0, 4, 30, 10, 0, 0, 7); sg.fill(); sg.restore() }
function mapCanada(k, col) { sg.save(); sg.fillStyle = col; sg.beginPath(); const pts = [[120, 260], [190, 200], [300, 190], [380, 150], [470, 170], [560, 150], [620, 220], [600, 300], [530, 340], [470, 400], [400, 430], [320, 440], [240, 420], [170, 380], [120, 330]]; pts.forEach(([x, y], i) => { const cx = 370, cy = 300; const xx = cx + (x - cx) * k, yy = cy + (y - cy) * k; i ? sg.lineTo(xx, yy) : sg.moveTo(xx, yy) }); sg.closePath(); sg.fill(); sg.restore() }
// ---- helpers for today
function redGiant2D(x, y, r, t, hot = 0) { const gr = sg.createRadialGradient(x - r * .2, y - r * .2, r * .1, x, y, r); gr.addColorStop(0, '#ffd080'); gr.addColorStop(.5, '#ff6a2a'); gr.addColorStop(1, '#a01a1a'); sg.save(); sg.shadowColor = '#ff3a1a'; sg.shadowBlur = r * .6; sg.fillStyle = gr; sg.beginPath(); sg.arc(x, y, r, 0, 7); sg.fill(); sg.restore();
  for (let i = 0; i < 9; i++) { const a = hash(i * 3.1) * 7, rr = r * .7 * Math.sqrt(hash(i * 1.7)); sg.fillStyle = `rgba(120,20,10,${.25 + hash(i) * .2})`; sg.beginPath(); sg.arc(x + Math.cos(a) * rr, y + Math.sin(a) * rr, r * (.08 + hash(i * 5) * .1), 0, 7); sg.fill() }
  if (hot > 0) for (let i = 0; i < 4; i++) { const a = i * 1.7 + .4, rr = r * (.35 + .12 * i); circ(x + Math.cos(a) * rr, y + Math.sin(a) * rr, r * .07 * hot * (1 + .2 * Math.sin(t * 6 + i)), '#fff8d0', '#fff0a0') } }
function loop2D(x, y, r, h, k, col, w = 14) { if (k <= 0) return; sg.save(); sg.strokeStyle = col; sg.shadowColor = col; sg.shadowBlur = 30; sg.lineWidth = w; sg.lineCap = 'round'; sg.beginPath(); const N = 60; for (let i = 0; i <= N * k; i++) { const a = PI + i / N * PI; const xx = x + Math.cos(a) * r, yy = y + Math.sin(a) * h; i ? sg.lineTo(xx, yy) : sg.moveTo(xx, yy) } sg.stroke(); sg.restore() }
function saturn2D(x, y, r, t) { sg.save(); sg.translate(x, y); sg.rotate(-.3); sg.strokeStyle = 'rgba(230,210,160,.9)'; sg.lineWidth = r * .18; sg.beginPath(); sg.ellipse(0, 0, r * 2, r * .55, 0, PI, 2 * PI); sg.stroke(); circ(0, 0, r, '#e0c080'); sg.fillStyle = 'rgba(160,120,60,.4)'; sg.fillRect(-r, -r * .2, r * 2, r * .15); sg.beginPath(); sg.ellipse(0, 0, r * 2, r * .55, 0, 0, PI); sg.stroke(); sg.restore() }
function dish2D(x, y, s, col = '#e8eef8') { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = col; sg.beginPath(); sg.ellipse(0, -40, 60, 22, -.5, 0, 7); sg.fill(); sg.fillStyle = '#9aa8bc'; sg.fillRect(-8, -30, 16, 70); sg.fillRect(-30, 36, 60, 10); sg.strokeStyle = col; sg.lineWidth = 4; sg.beginPath(); sg.moveTo(0, -40); sg.lineTo(30, -90); sg.stroke(); sg.restore() }
// ---- helpers for today
function bricks2D(x, y, w, h, k = 1) { sg.save(); sg.beginPath(); sg.rect(x, y, w, h); sg.clip(); sg.fillStyle = '#5a2a1e'; sg.fillRect(x, y, w, h); const bw = 70, bh = 34;
  for (let r = 0; r * bh < h; r++) for (let c = -1; c * bw < w; c++) { const bx = x + c * bw + (r % 2 ? bw / 2 : 0), by = y + r * bh; sg.fillStyle = `rgb(${150 + hash(r * 13 + c) * 50 | 0},${60 + hash(r * 7 + c) * 25 | 0},${40 + hash(c * 3 + r) * 20 | 0})`; sg.fillRect(bx + 3, by + 3, bw - 6, bh - 6) } sg.restore() }
function gwave(x, y, r0, t, col, n = 4, sp = 1) { for (let i = 0; i < n; i++) { const w = (t * .6 * sp + i / n) % 1, r = r0 + w * 260; sg.strokeStyle = col; sg.globalAlpha = (1 - w) * .8; sg.lineWidth = 7; sg.beginPath(); sg.arc(x, y, r, -.9, .9); sg.stroke() } sg.globalAlpha = 1 }
function weight2D(x, y, s, col = '#c8ccd4') { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = col; sg.shadowColor = '#ffb040'; sg.shadowBlur = 24; sg.beginPath(); sg.roundRect(-60, -40, 120, 80, 10); sg.fill(); sg.shadowBlur = 0; sg.fillStyle = '#6a707c'; for (let i = 0; i < 3; i++) sg.fillRect(-56, -26 + i * 24, 112, 6); sg.strokeStyle = '#9aa0a8'; sg.lineWidth = 4; sg.beginPath(); sg.moveTo(0, -40); sg.lineTo(0, -400); sg.stroke(); sg.restore() }
function gravi2D(x, y, s, t) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#2a3a4a'; sg.beginPath(); sg.roundRect(-60, -90, 120, 150, 14); sg.fill(); sg.fillStyle = '#0a1420'; sg.fillRect(-44, -72, 88, 50); sg.strokeStyle = '#5affd0'; sg.lineWidth = 3; sg.beginPath(); for (let i = 0; i <= 40; i++) { const xx = -40 + i * 2, yy = -47 + Math.sin(i * .5 + t * 6) * 10 * (i % 10 < 5 ? 1 : .3); i ? sg.lineTo(xx, yy) : sg.moveTo(xx, yy) } sg.stroke(); circ(0, 20, 20, '#5affd0', '#5affd0'); sg.fillStyle = '#1a2430'; sg.fillRect(-50, 60, 20, 30); sg.fillRect(30, 60, 20, 30); sg.restore() }
function clock2D(x, y, r, a, col = '#fff') { sg.strokeStyle = col; sg.lineWidth = 10; sg.beginPath(); sg.arc(x, y, r, 0, 7); sg.stroke(); for (let i = 0; i < 12; i++) { const b = i * PI / 6; sg.lineWidth = 5; sg.beginPath(); sg.moveTo(x + Math.cos(b) * r * .8, y + Math.sin(b) * r * .8); sg.lineTo(x + Math.cos(b) * r * .92, y + Math.sin(b) * r * .92); sg.stroke() } sg.lineCap = 'round'; sg.lineWidth = 10; sg.beginPath(); sg.moveTo(x, y); sg.lineTo(x + Math.sin(a) * r * .75, y - Math.cos(a) * r * .75); sg.stroke(); sg.lineWidth = 7; sg.beginPath(); sg.moveTo(x, y); sg.lineTo(x + Math.sin(a / 12) * r * .5, y - Math.cos(a / 12) * r * .5); sg.stroke(); sg.lineCap = 'butt'; circ(x, y, 10, col) }
function radio2D(x, y, s, col) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.strokeStyle = col; sg.lineWidth = 8; sg.beginPath(); sg.moveTo(0, 60); sg.lineTo(0, -20); sg.stroke(); circ(0, -26, 10, col); for (let i = 1; i < 4; i++) { sg.beginPath(); sg.arc(0, -26, i * 26, -PI * .8, -PI * .2); sg.stroke() } sg.restore() }
function potato2D(x, y, s, rot = 0, col = '#c8a060') { sg.save(); sg.translate(x, y); sg.rotate(rot); sg.scale(s, s); const gr = sg.createRadialGradient(-20, -20, 10, 0, 0, 90); gr.addColorStop(0, '#e8c88a'); gr.addColorStop(1, col); sg.fillStyle = gr; sg.beginPath(); for (let i = 0; i < 30; i++) { const a = i / 30 * 2 * PI, r = 1 + .08 * Math.sin(a * 3 + 1) + .05 * Math.sin(a * 5); sg.lineTo(Math.cos(a) * 80 * r, Math.sin(a) * 56 * r) } sg.closePath(); sg.fill(); sg.fillStyle = 'rgba(110,70,30,.6)'; for (const [a, b] of [[-40, -14], [10, -26], [36, 10], [-14, 22], [52, -20]]) { sg.beginPath(); sg.ellipse(a, b, 5, 3, 0, 0, 7); sg.fill() } sg.restore() }
function sprout2D(x, y, h, col = '#5ac04a') { if (h <= 2) return; sg.strokeStyle = '#3a8a2a'; sg.lineWidth = Math.max(3, h * .05); sg.beginPath(); sg.moveTo(x, y); sg.lineTo(x, y - h); sg.stroke(); sg.fillStyle = col; for (let i = 0; i < 4; i++) { const yy = y - h * (.35 + i * .2), sx = i % 2 ? 1 : -1, l = h * .3 * (1 - i * .12); sg.beginPath(); sg.ellipse(x + sx * l * .6, yy, l * .6, l * .25, sx * -.5, 0, 7); sg.fill() } }
function worm2D(x, y, s, t) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.strokeStyle = '#e08a8a'; sg.lineCap = 'round'; sg.lineWidth = 26; sg.beginPath(); for (let i = 0; i <= 20; i++) { const xx = -120 + i * 12, yy = Math.sin(i * .6 + t * 4) * 18; i ? sg.lineTo(xx, yy) : sg.moveTo(xx, yy) } sg.stroke(); sg.strokeStyle = 'rgba(150,60,60,.5)'; sg.lineWidth = 3; for (let i = 2; i < 20; i += 2) { const xx = -120 + i * 12, yy = Math.sin(i * .6 + t * 4) * 18; sg.beginPath(); sg.moveTo(xx, yy - 12); sg.lineTo(xx, yy + 12); sg.stroke() } circ(124, Math.sin(20 * .6 + t * 4) * 18 - 4, 3, '#111'); sg.lineCap = 'butt'; sg.restore() }
function jar2D(x, y, s, col, fill = 1) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = col; sg.beginPath(); sg.roundRect(-40, 60 - 100 * fill, 80, 100 * fill, 10); sg.fill(); sg.strokeStyle = 'rgba(220,240,255,.8)'; sg.lineWidth = 5; sg.beginPath(); sg.roundRect(-44, -50, 88, 114, 14); sg.stroke(); sg.fillStyle = '#8a9aa8'; sg.fillRect(-36, -62, 72, 14); sg.restore() }
function moon2D(x, y, r, col = '#c8c8c0') { circ(x, y, r, col, 'rgba(255,255,255,.4)'); sg.fillStyle = 'rgba(80,80,80,.35)'; for (let i = 0; i < 9; i++) { const a = hash(i * 3) * 7, rr = r * .75 * Math.sqrt(hash(i * 5)); sg.beginPath(); sg.arc(x + Math.cos(a) * rr, y + Math.sin(a) * rr, r * (.06 + hash(i * 7) * .12), 0, 7); sg.fill() } }
function earth2D(x, y, r) { circ(x, y, r, '#2a6ac8', '#4a9aff'); sg.fillStyle = '#4a9a4a'; for (const [a, b, c] of [[-.3, -.2, .35], [.35, .25, .28], [.1, -.5, .2]]) { sg.beginPath(); sg.ellipse(x + a * r, y + b * r, c * r, c * r * .6, a, 0, 7); sg.fill() } sg.fillStyle = 'rgba(255,255,255,.55)'; sg.beginPath(); sg.ellipse(x + .1 * r, y + .5 * r, .5 * r, .1 * r, 0, 0, 7); sg.fill() }
function iceMap2D(k, t) { // simplified North America outline, ice sheet extent k (0..1)
  sg.fillStyle = '#3a6a3a'; sg.beginPath(); [[120, 180], [230, 120], [380, 110], [520, 150], [600, 220], [580, 300], [520, 360], [470, 460], [420, 560], [360, 640], [300, 600], [260, 500], [180, 420], [130, 330], [100, 250]].forEach(([a, b], i) => i ? sg.lineTo(a, b) : sg.moveTo(a, b)); sg.closePath(); sg.fill();
  if (k > 0) { sg.save(); sg.globalAlpha = .92; sg.fillStyle = '#eaf6ff'; sg.shadowColor = '#bfe6ff'; sg.shadowBlur = 30; sg.beginPath(); sg.ellipse(400, 210, 230 * k, 170 * k, -.1, 0, 7); sg.fill(); sg.restore() } }
function graph2D(t, k, cut, x0 = 70, y0 = 520, w = 580, h = 300) { sg.strokeStyle = 'rgba(255,255,255,.5)'; sg.lineWidth = 4; sg.beginPath(); sg.moveTo(x0, y0 - h); sg.lineTo(x0, y0); sg.lineTo(x0 + w, y0); sg.stroke();
  const f = u => u < .45 ? .8 - u / .45 * .55 : u < .62 ? .25 + (u - .45) * .2 : u < .93 ? .28 + (u - .62) * 1.2 : .65 - (u - .93) / .07 * .45 * cut;
  const seg = (u0, u1, col) => { if (u1 <= u0) return; sg.strokeStyle = col; sg.shadowColor = col; sg.shadowBlur = 16; sg.lineWidth = 9; sg.lineCap = 'round'; sg.beginPath(); for (let u = u0; u <= u1 + 1e-6; u += .01) { const xx = x0 + u * w, yy = y0 - f(Math.min(u, u1)) * h; u == u0 ? sg.moveTo(xx, yy) : sg.lineTo(xx, yy) } sg.stroke(); sg.shadowBlur = 0; sg.lineCap = 'butt' };
  seg(0, Math.min(k, .93), '#bfe6ff'); if (cut > 0 && k > .93) seg(.93, k, '#ff6a4a');
  return u => [x0 + u * w, y0 - f(u) * h] }
// ---- helpers for today
function bh2D(x, y, r, t, col = '#ff9a3a') { sg.save(); sg.translate(x, y); const gr = sg.createRadialGradient(0, 0, r * .6, 0, 0, r * 2.4); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(.25, col); gr.addColorStop(1, 'rgba(120,20,80,0)'); sg.fillStyle = gr; sg.beginPath(); sg.ellipse(0, 0, r * 2.4, r * .75, -.15, 0, 7); sg.fill();
  sg.strokeStyle = 'rgba(255,220,160,.8)'; sg.lineWidth = r * .12; sg.beginPath(); sg.arc(0, 0, r * 1.08, 0, 7); sg.stroke(); sg.fillStyle = '#000'; sg.beginPath(); sg.arc(0, 0, r, 0, 7); sg.fill();
  sg.fillStyle = 'rgba(255,230,180,.9)'; sg.beginPath(); sg.ellipse(0, r * .1, r * 2.4, r * .16, -.15, 0, PI); sg.fill(); for (let i = 0; i < 18; i++) { const a = t * 1.2 + i * .35, rr = r * (1.3 + (i % 4) * .25); circ(Math.cos(a) * rr, Math.sin(a) * rr * .3, 4, 'rgba(255,240,200,.9)') } sg.restore() }
function telescope2D(x, y, s, t) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.rotate(Math.sin(t * .4) * .04); sg.fillStyle = '#d8dce8'; sg.beginPath(); sg.roundRect(-40, -110, 80, 150, 16); sg.fill(); sg.fillStyle = '#1a1e2a'; sg.beginPath(); sg.ellipse(0, -110, 40, 12, 0, 0, 7); sg.fill();
  sg.fillStyle = '#c8a040'; sg.beginPath(); sg.moveTo(-90, 60); sg.lineTo(90, 60); sg.lineTo(60, 100); sg.lineTo(-60, 100); sg.fill(); sg.fillStyle = '#2a3a7a'; sg.fillRect(50, -40, 90, 50); sg.strokeStyle = 'rgba(255,255,255,.3)'; sg.lineWidth = 2; for (let i = 1; i < 4; i++) { sg.beginPath(); sg.moveTo(50 + i * 22, -40); sg.lineTo(50 + i * 22, 10); sg.stroke() } sg.restore() }
function sunsGrid(n, x0, y0, cols, sz, k) { const N = Math.floor(n * k); for (let i = 0; i < N; i++) circ(x0 + (i % cols) * sz, y0 + Math.floor(i / cols) * sz, sz * .36, '#ffd040', '#ffb000') }
function fort2D(x, y, s) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#2a4a2a'; sg.beginPath(); sg.moveTo(-200, 0); sg.lineTo(160, 0); sg.lineTo(170, 120); sg.lineTo(-200, 120); sg.fill(); sg.fillStyle = '#5a6a7a'; sg.fillRect(160, 0, 14, 120);
  sg.strokeStyle = '#a8a49a'; sg.lineWidth = 14; for (const r of [60, 110, 160]) { sg.beginPath(); sg.arc(150, 0, r, PI * .95, PI * 1.5); sg.stroke() } sg.fillStyle = '#2a6ab0'; sg.fillRect(175, 40, 60, 80); sg.restore() }
// ---- shared helpers for today
function seaPlane(col, op = .78, size = 300, seg = 120) { const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-PI / 2); const p = g.attributes.position; const W0 = Float32Array.from(p.array);
  const m = add(scene, g, new THREE.MeshStandardMaterial({ color: col, roughness: .25, metalness: .15, transparent: true, opacity: op, depthWrite: false }), 0, 0, 0, 2);
  return { m, upd(t, a = .14) { for (let i = 0; i < p.count; i++) { const x = W0[i * 3], z = W0[i * 3 + 2]; p.setY(i, a * Math.sin(x * .35 + t * 1.3) + a * .8 * Math.cos(z * .4 + t * 1.1)) } p.needsUpdate = true; g.computeVertexNormals() } } }
function leather2D(x, y, s, t = 0, rot = 0, col = '#2a3a4a') { sg.save(); sg.translate(x, y); sg.rotate(rot); sg.scale(s, s); const fl = Math.sin(t * 2.4) * .35;
  sg.fillStyle = '#34485a'; for (const sx of [-1, 1]) { sg.save(); sg.translate(sx * 50, -40); sg.rotate(sx * (.9 + fl)); sg.beginPath(); sg.ellipse(sx * 60, 0, 80, 22, 0, 0, 7); sg.fill(); sg.restore(); sg.save(); sg.translate(sx * 40, 90); sg.rotate(sx * (.5 - fl * .5)); sg.beginPath(); sg.ellipse(sx * 26, 0, 32, 14, 0, 0, 7); sg.fill(); sg.restore() }
  sg.fillStyle = '#3a4e60'; sg.beginPath(); sg.ellipse(0, -118, 34, 30, 0, 0, 7); sg.fill(); sg.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 12; i++) { sg.beginPath(); sg.arc(-20 + hash(i * 3) * 40, -130 + hash(i * 7) * 24, 2.5, 0, 7); sg.fill() }
  const gr = sg.createLinearGradient(-70, 0, 70, 0); gr.addColorStop(0, '#16222e'); gr.addColorStop(.5, col); gr.addColorStop(1, '#16222e'); sg.fillStyle = gr; sg.beginPath(); sg.moveTo(0, -95); sg.bezierCurveTo(80, -90, 80, 60, 0, 140); sg.bezierCurveTo(-80, 60, -80, -90, 0, -95); sg.fill();
  sg.strokeStyle = 'rgba(160,190,210,.5)'; sg.lineWidth = 4; for (const k of [-.66, -.33, 0, .33, .66]) { sg.beginPath(); sg.moveTo(k * 60, -82); sg.quadraticCurveTo(k * 70, 20, 0 + k * 8, 132); sg.stroke() }
  sg.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 26; i++) { sg.beginPath(); sg.arc((hash(i * 5) - .5) * 90, -70 + hash(i * 9) * 180, 2.5, 0, 7); sg.fill() } sg.restore() }
function hatch2D(x, y, s, t = 0, rot = 0) { leather2D(x, y, s, t * 2, rot, '#4a5a6a') }
function egg2D(x, y, r, k = 1, crack = 0) { if (k <= 0) return; sg.save(); sg.globalAlpha *= cl(k); const gr = sg.createRadialGradient(x - r * .3, y - r * .3, 1, x, y, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#d8d0bc'); sg.fillStyle = gr; sg.beginPath(); sg.arc(x, y, r, 0, 7); sg.fill();
  if (crack > 0) { sg.strokeStyle = '#7a6a4a'; sg.lineWidth = 2.5; sg.beginPath(); sg.moveTo(x - r * .8, y - r * .1); sg.lineTo(x - r * .3, y + r * .2); sg.lineTo(x, y - r * .2); sg.lineTo(x + r * .4, y + r * .15); sg.lineTo(x + r * .8, y - r * .1); sg.stroke() } sg.restore() }
function lamp2D(x, y, s, on = 1) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#5a6070'; sg.fillRect(-6, -200, 12, 200); sg.fillRect(-6, -200, 60, 10); if (on > 0) { const gr = sg.createRadialGradient(50, -186, 4, 50, -100, 160); gr.addColorStop(0, `rgba(255,200,110,${.9 * on})`); gr.addColorStop(1, 'rgba(255,170,60,0)'); sg.fillStyle = gr; sg.beginPath(); sg.moveTo(40, -186); sg.lineTo(-60, 0); sg.lineTo(160, 0); sg.lineTo(60, -186); sg.fill() } circ(50, -186, 12, on > 0 ? '#ffd890' : '#555', on > 0 ? '#ffb040' : null); sg.restore() }
function coastMap(k, t) { // abstract Pacific coast of the Americas: Mexico (top) to Ecuador (bottom)
  sg.fillStyle = '#0e2a44'; sg.fillRect(40, 110, 640, 560); sg.fillStyle = '#3a6a3a'; sg.beginPath(); const P = [[300, 110], [680, 110], [680, 670], [560, 670], [520, 600], [470, 560], [480, 500], [430, 440], [400, 380], [340, 330], [300, 270], [250, 200]]; P.forEach(([a, b], i) => i ? sg.lineTo(a, b) : sg.moveTo(a, b)); sg.closePath(); sg.fill();
  const pts = [['MÉXICO', 300, 240], ['COSTA RICA', 410, 400], ['ECUADOR', 500, 590]]; pts.forEach(([s, x, y], i) => { const on = i < 2 ? 1 : sr(t, 0, 1) * k; sg.globalAlpha = i < 2 ? 1 : cl(k * 2); circ(x, y, 16, i < 2 ? '#ff8a5a' : '#5affb0', i < 2 ? '#ff6a3a' : '#2aff90'); pill(s, x - 150, y, i < 2 ? '#6a2a14' : '#145a3a', '#fff', 28); sg.globalAlpha = 1 });
  if (k > 0) { arrow(420, 420, lerp(420, 490, k), lerp(420, 570, k), '#ffd95a', 1, 8) } }
function pipe2D(x, y, w, h, col = '#e8ecf0') { sg.save(); const gr = sg.createLinearGradient(0, y - h / 2, 0, y + h / 2); gr.addColorStop(0, '#9aa4b0'); gr.addColorStop(.35, col); gr.addColorStop(1, '#7a8490'); sg.fillStyle = gr; sg.beginPath(); sg.roundRect(x - w / 2, y - h / 2, w, h, 6); sg.fill(); sg.fillStyle = '#c8ccd4'; sg.fillRect(x + w / 2 - 30, y - h / 2 - 6, 30, h + 12); sg.restore() }
function card2D(x, y, s, rot = 0) { sg.save(); sg.translate(x, y); sg.rotate(rot); sg.scale(s, s); const gr = sg.createLinearGradient(-90, -55, 90, 55); gr.addColorStop(0, '#3a6ad8'); gr.addColorStop(1, '#1a2a6a'); sg.fillStyle = gr; sg.beginPath(); sg.roundRect(-90, -56, 180, 112, 12); sg.fill(); sg.fillStyle = '#e0c060'; sg.beginPath(); sg.roundRect(-66, -24, 34, 26, 4); sg.fill(); sg.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 4; i++) sg.fillRect(-66 + i * 36, 18, 28, 8); sg.strokeStyle = '#ff3a4a'; sg.lineWidth = 6; sg.beginPath(); sg.moveTo(-96, 60); sg.lineTo(96, -60); sg.stroke(); sg.restore() }
function window2D(x, y, s) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.strokeStyle = '#f0f2f4'; sg.lineWidth = 16; sg.strokeRect(-70, -90, 140, 180); sg.lineWidth = 10; sg.beginPath(); sg.moveTo(0, -90); sg.lineTo(0, 90); sg.moveTo(-70, 0); sg.lineTo(70, 0); sg.stroke(); sg.fillStyle = 'rgba(140,200,255,.25)'; sg.fillRect(-62, -82, 124, 164); sg.restore() }
function flask2D(x, y, s, lvl, col, t, heat = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); const fp = () => { sg.beginPath(); sg.moveTo(-30, -150); sg.lineTo(-30, -60); sg.lineTo(-110, 90); sg.quadraticCurveTo(-120, 120, -90, 120); sg.lineTo(90, 120); sg.quadraticCurveTo(120, 120, 110, 90); sg.lineTo(30, -60); sg.lineTo(30, -150); sg.closePath() }; fp(); sg.fillStyle = 'rgba(200,230,255,.12)'; sg.fill(); sg.save(); sg.clip(); const ly = lerp(120, -40, lvl); sg.fillStyle = col; sg.fillRect(-130, ly, 260, 200);
  for (let i = 0; i < 12; i++) { const w = (t * .7 + hash(i)) % 1; circ(-70 + hash(i * 3) * 140, lerp(115, ly + 10, w), 4 + hash(i) * 5, 'rgba(255,255,255,.5)') } sg.restore(); fp(); sg.strokeStyle = 'rgba(220,240,255,.9)'; sg.lineWidth = 7; sg.stroke();
  if (heat > 0) { for (let i = 0; i < 5; i++) { const f = 14 + 10 * Math.abs(Math.sin(t * 9 + i)); sg.fillStyle = `rgba(255,${120 + i * 20},40,${heat})`; sg.beginPath(); sg.ellipse(-60 + i * 30, 150, 10, f, 0, 0, 7); sg.fill() } } sg.restore() }
function drop2D(x, y, r, col = '#e8a020') { sg.save(); sg.fillStyle = col; sg.shadowColor = col; sg.shadowBlur = 30; sg.beginPath(); sg.moveTo(x, y - r * 1.6); sg.bezierCurveTo(x + r * 1.1, y - r * .3, x + r, y + r, x, y + r); sg.bezierCurveTo(x - r, y + r, x - r * 1.1, y - r * .3, x, y - r * 1.6); sg.fill(); sg.shadowBlur = 0; sg.fillStyle = 'rgba(255,255,255,.6)'; sg.beginPath(); sg.ellipse(x - r * .35, y - r * .1, r * .15, r * .3, -.4, 0, 7); sg.fill(); sg.restore() }
function chain2D(x0, y, n, gapEvery, k, t, col = '#5ac8ff') { const step = 28; let x = x0; for (let i = 0; i < n; i++) { const grpI = Math.floor(i / gapEvery), off = gapEvery < n ? grpI * 30 * k : 0; const xx = x0 + i * step + off - (gapEvery < n ? (Math.floor((n - 1) / gapEvery) * 30 * k) / 2 : 0), yy = y + Math.sin(i * .7 + t * 2) * 10;
    if (i > 0 && (gapEvery >= n || i % gapEvery != 0 || k < .05)) { const px = x0 + (i - 1) * step + (gapEvery < n ? Math.floor((i - 1) / gapEvery) * 30 * k : 0) - (gapEvery < n ? (Math.floor((n - 1) / gapEvery) * 30 * k) / 2 : 0); sg.strokeStyle = 'rgba(255,255,255,.5)'; sg.lineWidth = 4; sg.beginPath(); sg.moveTo(px, y + Math.sin((i - 1) * .7 + t * 2) * 10); sg.lineTo(xx, yy); sg.stroke() }
    circ(xx, yy, 10, i % 3 == 1 ? '#7affa0' : col, null) } }
function blob2D(x, y, r, t, col = '#c8b0e0') { sg.save(); sg.fillStyle = col; sg.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 2 * PI, rr = r * (1 + .12 * Math.sin(a * 4 + t * 2) + .06 * Math.sin(a * 7 - t * 3)); sg.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * .7) } sg.closePath(); sg.fill(); sg.fillStyle = 'rgba(255,255,255,.35)'; sg.beginPath(); sg.ellipse(x - r * .3, y - r * .25, r * .25, r * .1, -.3, 0, 7); sg.fill();
  sg.strokeStyle = col; sg.lineWidth = 6; for (let i = 0; i < 3; i++) { const xx = x - r * .5 + i * r * .5, l = 30 + 20 * Math.abs(Math.sin(t * 1.5 + i)); sg.beginPath(); sg.moveTo(xx, y + r * .5); sg.lineTo(xx, y + r * .5 + l); sg.stroke(); circ(xx, y + r * .5 + l, 7, col) } sg.restore() }
function lensDiag(t, k) { // faint galaxy -> cluster bends light -> telescope
  galaxy2D(100, 380, .32, t); circ(100, 380, 8, '#bfe0ff', '#9ad0ff'); for (let i = 0; i < 9; i++) circ(360 + (hash(i * 3) - .5) * 90, 380 + (hash(i * 7) - .5) * 120, 10 + hash(i) * 12, '#ffe0a0', '#ffc060');
  sg.strokeStyle = 'rgba(150,210,255,.85)'; sg.lineWidth = 5; for (const s of [-1, 1]) { sg.beginPath(); const N = 40; for (let i = 0; i <= N * k; i++) { const u = i / N, xx = lerp(110, 600, u), yy = 380 + s * Math.sin(u * PI) * 140; i ? sg.lineTo(xx, yy) : sg.moveTo(xx, yy) } sg.stroke() } if (k > .98) telescope2D(620, 400, .45, t) }
function oxyBars(k1, k2) { txt('SOL', 140, 250, 36, '#ffd95a'); bar(220, 230, 440, 40, k1, '#ffb040'); txt('LAP1-B', 140, 350, 34, '#9ae0ff'); bar(220, 330, 440, 40, k2 / 240, '#5ac8ff'); circ(222 + 440 * k2 / 240, 350, 8, '#fff', '#9ae0ff') }
// ==================================================================================== PART 1 — TORTUGAS LAÚD (playa de noche, luna, azul y verde)
if (P == 1) {
  skyDome('#040a1e', '#163a6a', '#2a5a7a'); scene.background = new THREE.Color(0x0a1a34); scene.fog = new THREE.Fog(0x14304e, 40, 170);
  hemi.color.setHex(0xbcd4ff); hemi.groundColor.setHex(0x2a2a3a); hemi.intensity = 1.9; R.toneMappingExposure = 1.35;
  const STARS = starField(1800, 140, .12, 1.0);
  const moon = new THREE.DirectionalLight(0xd8e4ff, 1.8); moon.position.set(30, 30, -40); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 140 }); scene.add(moon);
  add(scene, new THREE.CircleGeometry(5, 48), basic(0xf4f0e0, { fog: false }), 40, 34, -110).lookAt(0, 4, 0); glowSprite(scene, 0xd8e4ff, 40, 40, 34, -108).material.opacity = .6;
  const SEA = seaPlane(0x2a5a8a, .85); SEA.m.position.z = -60;
  const sT = tex(512, 512, (g, w, h) => { g.fillStyle = '#c8b898'; g.fillRect(0, 0, w, h); blot(g, w, h, 60, .3, '150,135,110', 60); speck(g, w, h, 9000, .35, '90,80,60') }, 10, 10);
  const sG = new THREE.PlaneGeometry(200, 80, 100, 40); sG.rotateX(-PI / 2); const sp = sG.attributes.position; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i); sp.setY(i, (z > -20 ? .3 : .3 + (z + 20) * .07) + .08 * Math.sin(x * .3) * Math.cos(z * .25)) } sG.computeVertexNormals();
  add(scene, sG, new THREE.MeshLambertMaterial({ map: sT }), 0, 0, 0, 2);
  // turtle (generic leatherback from primitives)
  const shellM = new THREE.MeshStandardMaterial({ color: 0x2a3a4a, roughness: .6, emissive: 0x0a1018 }), skinM = new THREE.MeshLambertMaterial({ color: 0x3a4e60, emissive: 0x0a1018 }), dotM = basic(0xdde6ee);
  function turtle(sc) { const g = grp(scene), b = grp(g); const sh = sph(b, 1, shellM, 0, .55, 0, 1); sh.scale.set(1.0, .45, 1.7);
    for (const k of [-.6, -.3, 0, .3, .6]) { const r = box(b, .06, .08, 3.0, mat(0x5a7088), k, .55 + .42 * Math.cos(k * 1.6), -.05, 0); r.rotation.x = 0 }
    const hd = sph(b, .42, skinM, 0, .5, 1.95, 1); hd.scale.set(1, .85, 1.1); for (let i = 0; i < 10; i++) sph(b, .04, dotM, (hash(i) - .5) * .5, .7, 1.8 + hash(i * 3) * .4, 0);
    const F = []; for (const s of [1, -1]) { const p = grp(b); p.position.set(s * .85, .4, .9); const f = sph(p, 1, skinM, s * 1.0, 0, 0, 1); f.scale.set(1.2, .1, .35); F.push(p); const q = grp(b); q.position.set(s * .6, .35, -1.4); const h = sph(q, .5, skinM, s * .3, 0, -.2, 1); h.scale.set(1, .15, .7); F.push(q) }
    g.scale.setScalar(sc); return { g, b, F } }
  const TU = turtle(1); TU.g.position.set(-1.5, .28, -14); TU.g.rotation.y = PI * .85;
  const NEST = grp(scene); NEST.position.set(3.5, .38, -11); add(NEST, new THREE.CircleGeometry(1.1, 24), basic(0x6a5a44), 0, .05, 0).rotation.x = -PI / 2; const eggM = new THREE.MeshStandardMaterial({ color: 0xf4f0e6, roughness: .5, emissive: 0x2a2a24 });
  const EGGS = []; for (let i = 0; i < 22; i++) { const a = hash(i * 3) * 7, r = Math.sqrt(hash(i * 5)) * .8; EGGS.push(sph(NEST, .16, eggM, Math.cos(a) * r, .16 + hash(i) * .12, Math.sin(a) * r, 1)) }
  const HATCH = []; for (let i = 0; i < 14; i++) { const h = turtle(.16); h.g.visible = false; h.u = { a: -.5 + hash(i) * 1, d: hash(i * 7) * 2 }; HATCH.push(h) }
  const LAMPS = []; for (let i = 0; i < 5; i++) { const g = grp(scene); g.position.set(-22 + i * 7, 0, -4 - i * .5); box(g, .18, 6, .18, mat(0x4a5060), 0, 3, 0, 1); box(g, 1.6, .14, .18, mat(0x4a5060), .7, 6, 0, 0); const gl = glowSprite(g, 0xff8a20, 3.5, 1.4, 5.8, 0); const pl = new THREE.PointLight(0xffa040, 6, 14, 1.5); pl.position.set(1.4, 5.6, 0); g.add(pl); LAMPS.push({ gl, pl }) }
  for (let i = 0; i < 14; i++) { const rk = add(scene, rockGeo(i + 40, 1), mat(0x3a3a44), -30 + hash(i) * 60, .4, -2 - hash(i * 3) * 16, 1); rk.scale.set(.4 + hash(i * 5), .3 + hash(i * 2) * .4, .5 + hash(i * 7)) }
  makePanel(V(0, 6.4, -1), 0, 4.2, 0xa8f0d8, 0x3affb0);
  function draw(t) {
    const gold = '#ffd95a', aq = '#a8f0d8';
    if (t < M.who) { bgS(t, '#04142a', '#0a2a44', 'rgba(168,240,216,.07)'); txt('UNA GIGANTE', 360, 76, 80, aq, { glow: '#2affb0' }); txt('EN PELIGRO', 360, 150, 50, '#fff'); leather2D(360, 440, 1.05 * (.6 + .4 * sr(t, .1, 2)), t, 0) }
    else if (t < M.where) { bgS(t, '#04142a', '#0a2a44', 'rgba(168,240,216,.07)'); txt('TORTUGA LAÚD', 360, 74, 72, '#fff', { glow: '#2affb0', blur: 30 }); leather2D(180, 330, .7, t, -.5); const k = ss(ramp(t, M.who + 3.2, Ln.q1.end - 1.4));
      txt('-' + Math.round(90 * k) + '%', 500, 300, 130, '#ff6a5a', { glow: '#ff2a2a' }); txt('POBLACIÓN', 500, 390, 34, '#fff'); sg.globalAlpha = sr(t, Ln.q1.end - 1.6, Ln.q1.end - 1.0); pill('PACÍFICO ESTE · DESDE LOS 80', 360, 600, '#1a4a5a', '#fff', 32); sg.globalAlpha = 1 }
    else if (t < M.study) { bgS(t, '#04142a', '#0a2a44', 'rgba(168,240,216,.07)'); coastMap(sr(t, M.where + 2.6, M.where + 4.2), t); txt('NUEVAS PLAYAS', 360, 66, 58, aq); sg.globalAlpha = sr(t, Ln.q2.end - 1.8, Ln.q2.end - 1.2); pill('+1.600 KM', 560, 480, '#8a6a10', '#fff', 40); sg.globalAlpha = 1 }
    else if (t < M.bella) { bgS(t, '#0a1020', '#141e36', 'rgba(200,220,255,.07)'); txt('EL ESTUDIO', 360, 66, 60, '#fff'); pill('UNIV. SIMON FRASER', 360, 160, '#8a1a2a', '#fff', 36); pill('CANADÁ', 360, 240, '#6a1a1a', '#fff', 30);
      const k = ss(ramp(t, M.study + 2.4, Ln.q3.end - .8)); txt('+' + Math.round(45 * k), 360, 410, 150, gold, { glow: '#ff9a00' }); txt('AÑOS DE DATOS', 360, 520, 44, '#fff'); sg.globalAlpha = sr(t, M.study + 3.4, M.study + 4.0); txt('COSTA DE ECUADOR', 360, 610, 34, aq); sg.globalAlpha = 1 }
    else if (t < M.eggs) { bgS(t, '#060a18', '#0e1428', 'rgba(255,220,160,.06)'); txt('BELLA', 360, 70, 90, gold, { glow: '#ff9a00' }); const off = sr(t, Ln.q4.end - 2.2, Ln.q4.end - 1.4);
      for (let i = 0; i < 3; i++) lamp2D(90 + i * 120, 560, .9, 1); sg.fillStyle = '#c8b898'; sg.fillRect(40, 560, 640, 110); const tx = lerp(520, 600, sr(t, M.bella + 2.4, Ln.q4.end - .4)); leather2D(tx, 600, .38, t, lerp(-1.2, 2.2, sr(t, M.bella + 3.0, Ln.q4.end - .6)));
      sg.globalAlpha = sr(t, M.bella + 2.0, M.bella + 2.6); pill('LUCES DE LA CALLE', 360, 190, '#7a4a0a', '#fff', 36); sg.globalAlpha = 1; stampMark('SE VOLVIÓ AL MAR', 360, 300, off, '#ff6a5a', -.05, 50); sg.globalAlpha = 1 }
    else if (t < M.why) { bgS(t, '#04101e', '#0a1e30', 'rgba(255,240,200,.06)'); txt('PLAYA OSCURA', 360, 66, 58, '#fff'); const k1 = ss(ramp(t, M.eggs + 3.0, M.eggs + 5.0)), k2 = ss(ramp(t, M.eggs + 5.4, Ln.q5.end - 1.0));
      for (let i = 0; i < 40; i++) { const r = i % 10, c = Math.floor(i / 10); egg2D(170 + r * 42, 190 + c * 42, 17, cl(k1 * 40 - i), k2 > (i + 1) / 40 ? 1 : 0) } txt(Math.round(146 * k1) + ' HUEVOS', 360, 400, 60, '#fff');
      sg.globalAlpha = cl(k2 * 3); txt(Math.round(134 * k2) + ' NACIERON', 360, 480, 60, '#5affb0', { glow: '#2aff90' }); for (let i = 0; i < 5; i++) hatch2D(140 + i * 110, 650 - ((t * 30 + i * 20) % 30), .16, t + i, PI * .9); stampMark('92% NACIÓ', 360, 565, ramp(t, Ln.q5.end - 1.0, Ln.q5.end - .5), gold, -.1, 50); sg.globalAlpha = 1 }
    else if (t < M.pub) { bgS(t, '#04142a', '#0a2a44', 'rgba(168,240,216,.07)'); txt('¿POR QUÉ ECUADOR?', 360, 66, 54, aq); thermo(180, 520, 300, .4 + .05 * Math.sin(t * 2), '#5ac8ff'); txt('COSTAS MÁS FRESCAS', 470, 300, 30, '#fff');
      sg.globalAlpha = sr(t, M.why + 3.0, M.why + 3.6); pill('LA NIÑA', 470, 420, '#1a4a8a', '#fff', 46); arrow(470, 470, 470, 560, gold, 1, 8); txt('MÁS NIDOS', 470, 610, 40, gold); sg.globalAlpha = 1 }
    else { bgS(t, '#1a0806', '#2e100a', 'rgba(255,190,160,.07)'); txt('PERO OJO', 360, 70, 80, '#ff8a6a', { glow: '#ff3a2a' }); leather2D(360, 330, .6, t, 0); const k = ss(ramp(t, M.pub + 2.2, M.pub + 3.6)); txt(Math.round(60 * k) + ' AÑOS', 360, 540, 80, '#fff');
      stampMark('SIN PROTECCIÓN', 360, 450, ramp(t, M.pub + 1.0, M.pub + 1.6), '#ff3a4a', -.05, 46); sg.globalAlpha = sr(t, Ln.q7.end - 1.4, Ln.q7.end - .8); txt('CHELONIAN CONSERVATION & BIOLOGY', 360, 640, 24, aq, { w: 700 }); sg.globalAlpha = 1 }
    scanlines(.04); frameEdge('rgba(168,240,216,.6)');
  }
  const tc = [-1.5, .6, -14], nc = [3.5, .3, -11], lc = [-10, 3, -4];
  const K = autoK([[0, [2.5, 2.2, -7.5], tc, 52], [M.title - .3, [-6, 3, -8], tc, 56], [M.title + .9, [0, 5.0, 6.8], [0, 5.2, -1], 60]],
    [M.who, M.where, M.study, M.bella, M.eggs, M.why, M.pub],
    [[[[-5, 1.6, -10], tc, 50], [[2, 1.8, -9.5], tc, 50], 2.6], [[[0, 22, 4], [0, 0, -40], 60], [[8, 20, 0], [0, 0, -40], 60], 2.4], null, [[[-4, 3.5, 6], lc, 54], [[2, 3, 5], lc, 54], 2.4], [[[5.2, 1.6, -8.2], nc, 46], [[2, 1.8, -8], nc, 46], 2.6], [[[0, 3, -6], [0, 1, -40], 54], [[-5, 3.5, -6], [0, 1, -40], 54], 2.2], null],
    [[M.endcard, [-6, 3, -6], tc, 56], [C.dur, [6, 3.5, -6], tc, 56]]);
  frame = function (t) {
    SEA.upd(t); STARS.rotation.y = t * .004;
    const cr = (t * .25) % 1; TU.F.forEach((f, i) => f.rotation.y = (i % 2 ? .3 : -.3) * Math.sin(t * 2.2 + (i > 1 ? PI : 0))); TU.b.position.y = .05 * Math.abs(Math.sin(t * 2.2)); TU.g.position.z = -14 - t * .03;
    const lampsOn = 1 - sr(t, M.eggs - .2, M.eggs + .6); LAMPS.forEach((l, i) => { l.gl.material.opacity = .9 * lampsOn * (.9 + .1 * Math.sin(t * 9 + i)); l.pl.intensity = 6 * lampsOn });
    const hk = t > M.eggs + 4; HATCH.forEach((h, i) => { h.g.visible = hk; if (!hk) return; const w = ((t - M.eggs - 4) * .25 + h.u.d * .2); h.g.position.set(3.5 + Math.sin(h.u.a) * w * 4, .32, -11 - Math.cos(h.u.a) * w * 4 - .2); h.g.rotation.y = PI + h.u.a; h.F.forEach((f, j) => f.rotation.y = (j % 2 ? .4 : -.4) * Math.sin(t * 8 + i)) });
    EGGS.forEach((e, i) => e.visible = !(hk && i % 3 == 0));
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.who, 2.6], [M.where, 2.4], [M.bella, 2.4], [M.eggs, 2.6], [M.why, 2.2]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .16 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .4);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .04, tint: 'rgba(60,200,160,.05)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.where, M.study, M.bella, M.eggs, M.why, M.pub]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿APAGARÍAS LAS LUCES<br>DE TU PLAYA?', qs: 92, a: 'SÍ', b: 'NO', cta: 'COMENTÁ  SÍ  o  NO', nxt: 'Seguime para más <i>animales</i>' } : null };
    overlay(t, O);
  };
}
// ==================================================================================== PART 2 — CAÑOS → ACEITE (patio de reciclaje de día, cielo celeste, ámbar)
if (P == 2) {
  skyDome('#3a7ad8', '#9acaf0', '#e8f4ff'); scene.background = new THREE.Color(0x9acaf0); scene.fog = new THREE.Fog(0xc8e0f4, 50, 180);
  hemi.color.setHex(0xffffff); hemi.groundColor.setHex(0x6a6a70); hemi.intensity = 1.5; R.toneMappingExposure = 1.1;
  const sun = new THREE.DirectionalLight(0xfff4e0, 2.6); sun.position.set(30, 40, 20); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 }); scene.add(sun);
  const gT = tex(512, 512, (g, w, h) => { g.fillStyle = '#9a9a9e'; g.fillRect(0, 0, w, h); blot(g, w, h, 50, .25, '120,120,126', 60); speck(g, w, h, 7000, .3, '60,60,66'); g.strokeStyle = 'rgba(60,60,66,.5)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke() } }, 14, 14);
  add(scene, new THREE.PlaneGeometry(300, 300).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: gT }), 0, 0, 0, 2);
  const pipeM = new THREE.MeshStandardMaterial({ color: 0xe8ecf0, roughness: .45 }), pipeG = new THREE.MeshStandardMaterial({ color: 0x8a9098, roughness: .5 }), pipeO = new THREE.MeshStandardMaterial({ color: 0xd87a3a, roughness: .5 });
  const PIPES = []; for (let h = 0; h < 3; h++) { const cx = [-9, 9, -2][h], cz = [-12, -14, -22][h]; for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) { const p = add(scene, new THREE.CylinderGeometry(.32, .32, 6, 20, 1, true), [pipeM, pipeG, pipeO][(i + r + h) % 3], cx + (i - (5 - r) / 2) * .68, .34 + r * .6, cz, 1); p.rotation.z = PI / 2; p.rotation.y = .4 * (h - 1); p.material.side = THREE.DoubleSide; PIPES.push(p) } }
  // reactor
  const RX = grp(scene); RX.position.set(0, 0, -16); add(RX, new THREE.CylinderGeometry(2.2, 2.4, .6, 32), mat(0x3a3e48), 0, .3, 0, 1);
  const glassM = new THREE.MeshStandardMaterial({ color: 0xd8f0ff, roughness: .05, metalness: .1, transparent: true, opacity: .25, depthWrite: false, side: THREE.DoubleSide }); add(RX, new THREE.CylinderGeometry(1.9, 1.9, 6, 40, 1, true), glassM, 0, 3.6, 0);
  const liqM = new THREE.MeshStandardMaterial({ color: 0xe8a020, roughness: .2, emissive: 0x6a3a00, transparent: true, opacity: .88 }); const LIQ = add(RX, new THREE.CylinderGeometry(1.8, 1.8, 1, 40), liqM, 0, 1.1, 0); 
  add(RX, new THREE.CylinderGeometry(2.0, 2.0, .3, 32), mat(0x5a606a), 0, 6.7, 0, 1); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .4; box(RX, .2, 6.4, .2, mat(0x5a606a), Math.cos(a) * 2.0, 3.6, Math.sin(a) * 2.0, 1) }
  const RG = glowSprite(RX, 0xffb040, 9, 0, 2, 0); RG.material.opacity = .35; const BUBS = []; for (let i = 0; i < 30; i++) { const b = glowSprite(RX, 0xfff0c0, .25, 0, 0, 0); BUBS.push(b) }
  const DROPS = []; for (let i = 0; i < 10; i++) { const d = add(scene, new THREE.SphereGeometry(.22, 16, 12), liqM, 0, 0, 0); d.scale.y = 1.4; DROPS.push(d) }
  // generic car (boxes) waiting for oil
  const CAR = grp(scene); CAR.position.set(8, 0, -6); CAR.rotation.y = -.8; box(CAR, 4.2, 1.0, 1.9, new THREE.MeshStandardMaterial({ color: 0xd83a3a, roughness: .35, metalness: .3 }), 0, .8, 0, 1); box(CAR, 2.4, .8, 1.7, new THREE.MeshStandardMaterial({ color: 0x1a2a3a, roughness: .1, metalness: .5 }), -.2, 1.6, 0, 1);
  for (const [x, z] of [[1.3, .95], [-1.3, .95], [1.3, -.95], [-1.3, -.95]]) { const w = add(CAR, new THREE.CylinderGeometry(.42, .42, .3, 20), mat(0x1a1a1a), x, .42, z, 1); w.rotation.x = PI / 2 }
  for (let i = 0; i < 10; i++) { const b = add(scene, new THREE.BoxGeometry(1.4, 1.4, 1.4), mat([0x3a6a9a, 0x7a8a3a, 0x9a5a3a][i % 3]), -24 + i * 5.2, .7, -30 - hash(i) * 8, 1); b.rotation.y = hash(i * 3) }
  makePanel(V(0, 6.2, -1), 0, 4.2, 0xffd890, 0xffa020);
  function draw(t) {
    const gold = '#ffd95a', am = '#ffd890';
    if (t < M.who) { bgS(t, '#14100a', '#2a1e0e', 'rgba(255,216,144,.07)'); txt('DE CAÑO', 360, 76, 86, '#fff'); txt('A ACEITE', 360, 160, 86, am, { glow: '#ffa020' }); pipe2D(360 - 120 * sr(t, .3, 2.2), 330, 320, 70); arrow(360, 390, 360, 470, gold, sr(t, .8, 1.8), 8); drop2D(360, 580, 52 * sr(t, 1.2, 2.6) + 1) }
    else if (t < M.pvc) { bgS(t, '#060e20', '#0e1a36', 'rgba(200,220,255,.07)'); txt('VIRGINIA TECH', 360, 80, 74, '#fff', { glow: '#ff8a3a', blur: 30 }); pill('ESTADOS UNIDOS', 360, 168, '#6a2a14', '#fff', 32); flask2D(360, 400, .9, .5, '#e8a020', t, 0);
      stampMark('NATURE', 360, 620, ramp(t, Ln.n1.end - 1.8, Ln.n1.end - 1.2), gold, -.05, 60); sg.globalAlpha = 1 }
    else if (t < M.how) { bgS(t, '#101418', '#1c2430', 'rgba(255,255,255,.07)'); txt('PVC', 360, 80, 110, '#fff', { glow: '#9ad0ff', blur: 30 }); const a = sr(t, M.pvc + 1.8, M.pvc + 2.4), b = sr(t, M.pvc + 2.8, M.pvc + 3.4), c = sr(t, M.pvc + 4.0, M.pvc + 4.6);
      sg.globalAlpha = a; pipe2D(360, 230, 420, 60); txt('CAÑOS', 360, 300, 32, am); sg.globalAlpha = b; window2D(200, 450, .7); txt('VENTANAS', 200, 560, 30, am); sg.globalAlpha = c; card2D(520, 450, .9, -.15); txt('TARJETAS VENCIDAS', 520, 560, 28, am); sg.globalAlpha = 1 }
    else if (t < M.oil) { bgS(t, '#0a0e1a', '#141c30', 'rgba(255,216,144,.07)'); txt('LA RECETA', 360, 66, 62, am); const k = sr(t, M.how + .5, M.how + 4.8); flask2D(200, 380, .9, .25 + .3 * k, k > .5 ? '#c8a050' : '#d8dce4', t, sr(t, Ln.n3.end - 3.4, Ln.n3.end - 2.8));
      ['PVC + SOLVENTE', 'CLORURO DE ALUMINIO', 'ALFA-OLEFINAS'].forEach((s, i) => { sg.globalAlpha = sr(t, M.how + 1.0 + i * 1.3, M.how + 1.5 + i * 1.3); pill(s, 480, 190 + i * 80, ['#2a4a6a', '#4a2a6a', '#2a6a4a'][i], '#fff', 24) }); sg.globalAlpha = sr(t, Ln.n3.end - 3.0, Ln.n3.end - 2.4);
      thermo(420, 640, 180, .55, '#ff6a3a'); txt('70 °C', 530, 520, 60, '#ff9a6a'); clock2D(560, 630, 44, (t - M.how) * 2.4); txt('3 H', 640, 630, 34, '#fff'); sg.globalAlpha = 1 }
    else if (t < M.fail) { bgS(t, '#1a1006', '#2e1c0a', 'rgba(255,216,144,.07)'); txt('ACEITE', 360, 76, 100, am, { glow: '#ffa020' }); for (let i = 0; i < 3; i++) drop2D(220 + i * 140, 250 + Math.sin(t * 2 + i) * 10, 40); pill('POLIALFAOLEFINA', 360, 400, '#6a3a0a', '#fff', 40);
      stampMark('BASE DE ACEITES SINTÉTICOS', 360, 560, ramp(t, Ln.n4.end - 1.4, Ln.n4.end - .8), gold, -.04, 36) }
    else if (t < M.trick) { bgS(t, '#140a1a', '#24102e', 'rgba(230,200,255,.07)'); txt('PRIMER INTENTO', 360, 70, 58, '#fff'); blob2D(360, 340, 130, t); cross(360, 340, 90, '#ff3a4a', sr(t, M.fail + 1.6, M.fail + 2.4)); sg.globalAlpha = sr(t, Ln.n5.end - 1.8, Ln.n5.end - 1.2); pill('BLANDO Y PEGAJOSO', 360, 600, '#5a1a3a', '#fff', 38); sg.globalAlpha = 1 }
    else if (t < M.pub) { bgS(t, '#04121e', '#0a2236', 'rgba(150,220,255,.07)'); txt('EL TRUCO', 360, 70, 80, '#9ae0ff', { glow: '#2ab0ff' }); txt('CADENA LARGA', 360, 170, 32, '#fff'); const k = sr(t, M.trick + 2.2, M.trick + 3.4);
      chain2D(80, 260, 20, k > 0 ? 4 : 99, k, t); zapIf(t, M.trick + 2.6); sg.globalAlpha = k; txt('PEDAZOS CHICOS', 360, 360, 32, gold); sg.globalAlpha = sr(t, Ln.n6.end - 1.6, Ln.n6.end - 1.0); drop2D(360, 520, 50); txt('LUBRICANTE', 360, 640, 46, am, { glow: '#ffa020' }); sg.globalAlpha = 1 }
    else { bgS(t, '#0a0e1a', '#141c30', 'rgba(255,216,144,.07)'); txt('LO PROBARON', 360, 70, 64, '#fff'); pill('TEXAS A&M', 220, 170, '#6a1a1a', '#fff', 32); pill('CALTECH', 500, 170, '#8a3a0a', '#fff', 32); const k = sr(t, M.pub + 3.0, M.pub + 4.0);
      sg.globalAlpha = k; pipe2D(170, 400, 180, 50); arrow(280, 400, 380, 400, gold, 1, 8); drop2D(480, 410, 46); stampMark('ALTO RENDIMIENTO', 360, 590, ramp(t, Ln.n7.end - 2.4, Ln.n7.end - 1.8), gold, -.04, 48); sg.globalAlpha = 1 }
    scanlines(.04); frameEdge('rgba(255,216,144,.6)');
  }
  function zapIf(t, m) { const k = win(t, m, m + .5, .05, .3); if (k > 0) { bolt(360, 260, 1.2, `rgba(255,240,120,${k})`) } }
  const rc = [0, 2.5, -16], pc = [-9, 1.5, -12], cc = [8, 1, -6];
  const K = autoK([[0, [5, 2.2, -5], pc, 52], [M.title - .3, [-14, 3.5, -4], pc, 56], [M.title + .9, [0, 4.8, 6.8], [0, 5.0, -1], 60]],
    [M.who, M.pvc, M.how, M.oil, M.fail, M.trick, M.pub],
    [null, [[[-2, 3.5, -3], pc, 50], [[-12, 4, -3], pc, 50], 2.4], [[[-3, 6, -4], rc, 54], [[4, 6.5, -5], rc, 54], 2.2], [[[-4, 2.2, -10], [0, 1.6, -16], 50], [[4, 2.4, -10.5], [0, 1.6, -16], 50], 2.6], null, null, [[[3, 2.2, -1], cc, 52], [[12, 2.6, -1], cc, 52], 2.4]],
    [[M.endcard, [-8, 4, -2], rc, 56], [C.dur, [8, 4.5, -2], rc, 56]]);
  frame = function (t) {
    const lv = .3 + .5 * ss(sr(t, M.how + 2, M.oil + 2)); LIQ.scale.y = lv * 5; LIQ.position.y = .6 + lv * 2.5; RG.material.opacity = .25 + .15 * Math.sin(t * 3) + .2 * sr(t, M.how + 3, M.oil);
    BUBS.forEach((b, i) => { const w = (t * .4 + hash(i)) % 1; b.position.set((hash(i * 3) - .5) * 3, .7 + w * lv * 5, (hash(i * 5) - .5) * 3); b.material.opacity = .7 * Math.sin(w * PI) });
    DROPS.forEach((d, i) => { const w = (t * .6 + i / 10) % 1; d.position.set(2.6 + w * 3.2, 3.2 - w * w * 3.0, -14 + w * 6); d.visible = t > M.oil });
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.pvc, 2.4], [M.how, 2.2], [M.oil, 2.6], [M.pub, 2.4]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .16 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .4);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .04, tint: 'rgba(255,170,60,.04)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.pvc, M.how, M.oil, M.fail, M.trick, M.pub]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿LE PONDRÍAS ESTE<br>ACEITE A TU AUTO?', qs: 96, a: 'SÍ', b: 'NO', cta: 'COMENTÁ  SÍ  o  NO', nxt: 'Seguime para más <i>ciencia</i>' } : null };
    overlay(t, O);
  };
}
// ==================================================================================== PART 3 — LAP1-B (espacio profundo turquesa, cúmulo-lupa dorado)
if (P == 3) {
  scene.background = new THREE.Color(0x020a12); scene.fog = null; const STARS = starField(3500, 160, -1, 1.1, .2);
  hemi.color.setHex(0xc8f0ff); hemi.groundColor.setHex(0x0a2a3a); hemi.intensity = 1.0; R.toneMappingExposure = 1.2;
  const CL = V(0, 7, -36); const CLU = grp(scene); CLU.position.copy(CL); const CG = [];
  for (let i = 0; i < 60; i++) { const r = 9 * Math.pow(hash(i * 3), .7), a = hash(i * 7) * 7, b = (hash(i * 11) - .5) * 2; const g = glowSprite(CLU, i % 4 ? 0xffd890 : 0xfff0d0, 1.0 + hash(i) * 2.6 * (i < 4 ? 2.5 : 1), Math.cos(a) * r, Math.sin(a) * r * .7 + b, Math.sin(a * 1.3) * 4); g.material.opacity = .42; CG.push(g) }
  glowSprite(CLU, 0xffc070, 34, 0, 0, -2).material.opacity = .25;
  const arcM = new THREE.MeshBasicMaterial({ color: 0x7ad8ff, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const ARCS = []; for (const [r, a0, len, w] of [[13, .3, 1.1, .18], [13.5, 3.5, .9, .14], [11, 2.0, .6, .1], [14.5, 5.0, .5, .1]]) { const m = add(CLU, new THREE.TorusGeometry(r, w, 8, 80, len), arcM.clone(), 0, 0, 1); m.rotation.z = a0; ARCS.push(m) }
  const TGT = V(14, 15, -95); const TG = glowSprite(scene, 0x8ae0ff, 3.0, TGT.x, TGT.y, TGT.z); TG.material.opacity = .7;
  const GAL = add(scene, new THREE.PlaneGeometry(70, 70), new THREE.MeshBasicMaterial({ map: galT, transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), -40, 20, -120); GAL.rotation.z = .8;
  // generic segmented-mirror telescope (hexagon tiles) built from primitives
  const SC = grp(scene); SC.position.set(-3, 3.2, -8); SC.rotation.y = .5; const goldM = new THREE.MeshStandardMaterial({ color: 0xf0c050, roughness: .35, metalness: .3, emissive: 0x6a4a10 });
  for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) { const s = -q - r; if (Math.abs(s) > 2 || (q == 0 && r == 0)) continue; const x = (q + r / 2) * .72, y = r * .62; const h = add(SC, new THREE.CylinderGeometry(.38, .38, .08, 6), goldM, x, y, 0, 0); h.rotation.x = PI / 2; h.rotation.y = PI / 6 }
  const shM = new THREE.MeshStandardMaterial({ color: 0xc8a8d8, roughness: .5, metalness: .3, side: THREE.DoubleSide, emissive: 0x2a1a3a }); for (let i = 0; i < 4; i++) { const l = add(SC, new THREE.PlaneGeometry(5.5, 2.6), shM, 0, -2.4 - i * .14, -1 - i * .05, 0); l.rotation.x = -PI / 2 + .05 }
  box(SC, .6, .6, .6, mat(0x2a2e3a), 0, -2.2, -1.6, 0); for (const s of [1, -1]) box(SC, .06, .06, 2.6, mat(0xb0b4c0), s * .9, .6, 1.1, 0).rotation.x = .3; box(SC, .3, .3, .3, mat(0x2a2e3a), 0, .3, 2.2, 0);
  const DUST = []; for (let i = 0; i < 60; i++) { const g = glowSprite(scene, 0x8ae0ff, .3 + hash(i) * .4, 0, 0, 0); g.userData = { u: hash(i), o: (hash(i * 3) - .5) * 4 }; DUST.push(g) }
  makePanel(V(0, 6.2, -1), 0, 4.2, 0x9ae8ff, 0x2ab8ff);
  function draw(t) {
    const gold = '#ffd95a', cy = '#9ae8ff';
    if (t < M.who) { bgS(t, '#02101a', '#06202e', 'rgba(154,232,255,.07)'); txt('UNA GALAXIA', 360, 76, 80, cy, { glow: '#2ab8ff' }); txt('CASI PURA', 360, 150, 56, '#fff'); galaxy2D(360, 420, 1.2 * (.6 + .4 * sr(t, .2, 2.2)), t); circ(360, 420, 14, '#dff6ff', '#9ae8ff') }
    else if (t < M.lens) { bgS(t, '#02101a', '#06202e', 'rgba(154,232,255,.07)'); txt('LAP1-B', 360, 90, 120, '#fff', { glow: '#2ab8ff', blur: 40 }); const k = ss(ramp(t, M.who + 2.2, Ln.g1.end - .8)); txt(fmt(800 * k) + ' M', 360, 280, 110, gold, { glow: '#ff9a00' }); txt('DE AÑOS DESPUÉS', 360, 360, 38, '#fff'); txt('DEL BIG BANG', 360, 410, 38, '#fff');
      const x0 = 80, x1 = 640; bar(x0, 500, x1 - x0, 26, 1, '#2a5a7a'); txt('BIG BANG', x0 + 50, 560, 24, '#fff', { w: 700 }); txt('HOY', x1 - 30, 560, 24, '#fff', { w: 700 }); sg.globalAlpha = sr(t, Ln.g1.end - 1.4, Ln.g1.end - .8); circ(x0 + (x1 - x0) * .058, 513, 18, gold, gold); sg.globalAlpha = 1 }
    else if (t < M.hours) { bgS(t, '#0a0c14', '#141a26', 'rgba(255,230,180,.07)'); txt('LUPA NATURAL', 360, 70, 66, gold, { glow: '#ff9a00' }); lensDiag(t, sr(t, M.lens + 2.8, M.lens + 4.6)); sg.globalAlpha = sr(t, M.lens + 1.8, M.lens + 2.4); pill('CÚMULO DE GALAXIAS', 360, 200, '#5a3a0a', '#fff', 30); sg.globalAlpha = 1;
      stampMark('×100', 360, 600, ramp(t, Ln.g2.end - 1.4, Ln.g2.end - .8), gold, -.06, 80) }
    else if (t < M.oxy) { bgS(t, '#02101a', '#06202e', 'rgba(154,232,255,.07)'); txt('MÁS DE', 360, 90, 50, '#fff'); const k = ss(ramp(t, M.hours + .4, Ln.g3.end - .4)); txt(Math.round(30 * k) + ' H', 360, 230, 150, cy, { glow: '#2ab8ff' }); clock2D(360, 490, 110, (t - M.hours) * 6, '#fff'); txt('DE OBSERVACIÓN', 360, 650, 36, gold) }
    else if (t < M.why) { bgS(t, '#04101e', '#0a1e30', 'rgba(154,232,255,.07)'); txt('OXÍGENO', 360, 76, 90, '#fff', { glow: '#2ab8ff' }); const k = ss(ramp(t, M.oxy + 1.8, M.oxy + 3.4)); oxyBars(k, k);
      stampMark('1/240', 360, 520, ramp(t, Ln.g4.end - 1.6, Ln.g4.end - 1.0), gold, -.06, 90); sg.globalAlpha = sr(t, Ln.g4.end - 1.0, Ln.g4.end - .4); txt('DEL QUE TIENE EL SOL', 360, 640, 36, '#fff'); sg.globalAlpha = 1 }
    else if (t < M.mass) { bgS(t, '#140a04', '#2a1608', 'rgba(255,220,160,.07)'); txt('LA MÁS PRIMITIVA', 360, 66, 56, gold, { glow: '#ff9a00' }); txt('ENCONTRADA HASTA AHORA', 360, 124, 32, '#fff'); circ(360, 360, 90 + 6 * Math.sin(t * 4), '#ffd070', '#ffb040'); txt('ESTRELLA', 360, 360, 32, '#4a2a00');
      const k = sr(t, M.why + 4.0, M.why + 5.0); ['O', 'C', 'Fe', 'Si'].forEach((s, i) => { const a = i * PI / 2 + t * .6, r = 150 + 30 * k; sg.globalAlpha = k; circ(360 + Math.cos(a) * r, 360 + Math.sin(a) * r, 36, '#2a4a6a'); txt(s, 360 + Math.cos(a) * r, 362 + Math.sin(a) * r, 34, '#fff') }); sg.globalAlpha = sr(t, Ln.g5.end - 1.8, Ln.g5.end - 1.2); pill('ACÁ CASI NO HAY', 360, 620, '#5a1a0a', '#fff', 38); sg.globalAlpha = 1 }
    else if (t < M.pub) { bgS(t, '#100a02', '#201406', 'rgba(255,220,160,.07)'); const k = ss(ramp(t, M.mass + 1.6, M.mass + 3.6)); txt('< ' + fmt(3300 * k), 360, 110, 120, '#fff', { glow: '#ff9a00' }); txt('SOLES', 360, 200, 48, gold); sunsGrid(33, 120, 290, 11, 44, k); sg.globalAlpha = sr(t, Ln.g6.end - 1.4, Ln.g6.end - .8); txt('1 BOLITA = 100 SOLES', 360, 480, 28, '#ffe8b0', { w: 700 }); stampMark('CASI NADA', 360, 590, ramp(t, Ln.g6.end - 1.4, Ln.g6.end - .8), '#ff6a3a', -.05, 60); sg.globalAlpha = 1 }
    else { bgS(t, '#06101a', '#0e1e2a', 'rgba(200,240,255,.07)'); txt('UNIV. DE KANAZAWA', 360, 80, 54, '#fff'); pill('JAPÓN', 360, 160, '#8a1a2a', '#fff', 34); telescope2D(360, 400, .9, t); stampMark('NATURE', 360, 600, ramp(t, Ln.g7.end - 1.8, Ln.g7.end - 1.2), gold, -.05, 64); sg.globalAlpha = 1 }
    scanlines(.04); frameEdge('rgba(154,232,255,.6)');
  }
  const cc = [CL.x, CL.y, CL.z], tg = [TGT.x, TGT.y, TGT.z], sc = [-3, 3.2, -8];
  const K = autoK([[0, [4, 9, -12], cc, 54], [M.title - .3, [-9, 6, -10], cc, 56], [M.title + .9, [0, 4.8, 6.8], [0, 5.0, -1], 60]],
    [M.who, M.lens, M.hours, M.oxy, M.why, M.mass, M.pub],
    [[[[6, 12, -48], tg, 40], [[10, 13, -52], tg, 36], 2.4], [[[-14, 8, -14], cc, 58], [[12, 7, -14], cc, 58], 2.8], [[[4, 5, 0], sc, 50], [[-4, 5.5, 1], sc, 50], 2.2], null, null, [[[0, 10, -18], cc, 56], [[5, 11, -16], cc, 56], 2.2], null],
    [[M.endcard, [-10, 6, -12], cc, 56], [C.dur, [10, 7, -12], cc, 56]]);
  frame = function (t) {
    STARS.rotation.y = t * .003; CLU.rotation.z = t * .01; ARCS.forEach((a, i) => a.material.opacity = .5 + .25 * Math.sin(t * 2 + i)); TG.material.opacity = .55 + .2 * Math.sin(t * 3); TG.scale.setScalar(6 + .8 * Math.sin(t * 2));
    SC.rotation.y = .5 + Math.sin(t * .2) * .08; SC.position.y = 3.2 + Math.sin(t * .6) * .15;
    DUST.forEach(g => { const u = g.userData, w = (t * .05 + u.u) % 1; g.position.set(lerp(TGT.x, CL.x, w) + u.o, lerp(TGT.y, CL.y, w) + u.o * .5 + Math.sin(w * PI) * 6 * Math.sign(u.o), lerp(TGT.z, CL.z, w)); g.material.opacity = .6 * Math.sin(w * PI) });
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.who, 2.4], [M.lens, 2.8], [M.hours, 2.2], [M.mass, 2.2]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .16 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .4);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .04, tint: 'rgba(60,200,255,.05)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.lens, M.hours, M.oxy, M.why, M.mass, M.pub]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿VIAJARÍAS AL<br>UNIVERSO BEBÉ?', qs: 100, a: 'SÍ', b: 'NO', cta: 'COMENTÁ  SÍ  o  NO', nxt: 'Seguime para más <i>espacio</i>' } : null };
    overlay(t, O);
  };
}
run([null, frame, frame, frame]);
