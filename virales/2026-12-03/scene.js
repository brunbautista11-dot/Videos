// Virales 03/12/2026 — 3 shorts originales, todo dibujado por código (sin material de terceros).
// p1: Gemínidas 2026 · p2: Pa 30, la estrella que sobrevivió a su supernova · p3: la canción navideña del récord
import { THREE, PART, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, sn, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, sph, glowSprite, grp, hemi, LI, path, evalPath, setCam, rig, init, overlay, run } from './core.js';
const P = PART;
const CFG = {
  1: { title: 'LLUVIA DE<br>ESTRELLAS', ts: 128, tag: 'CIELO<b>DICIEMBRE</b>', sub: 'GEMÍNIDAS 2026', spk: { n: ['#a8d8ff', '', 0], q: ['#ffd95a', '', 0] } },
  2: { title: 'LA ESTRELLA<br>ZOMBI', ts: 118, tag: 'ESPACIO<b>NUEVO ESTUDIO</b>', sub: 'EXPLOTÓ EN 1181', spk: { n: ['#ffb0e8', '', 0], q: ['#ffd95a', '', 0] } },
  3: { title: 'EL RÉCORD<br>NAVIDEÑO', ts: 116, tag: 'MÚSICA<b>RÉCORD</b>', sub: 'UNA CANCIÓN DE 1994', spk: { n: ['#ffc8a0', '', 0], q: ['#ffd95a', '', 0] } },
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
// ---- helpers for today
function bird2D(x, y, s, t = 0, flap = 0, dir = 1) { sg.save(); sg.translate(x, y); sg.scale(s * dir, s); const f = Math.sin(t * 14) * flap;
  sg.fillStyle = '#141418'; sg.beginPath(); sg.moveTo(-90, 10); sg.lineTo(-170, 40); sg.lineTo(-160, 0); sg.closePath(); sg.fill();
  sg.beginPath(); sg.ellipse(0, 0, 100, 52, -.1, 0, 7); sg.fill(); sg.beginPath(); sg.arc(88, -40, 40, 0, 7); sg.fill();
  sg.fillStyle = '#3a3a40'; sg.beginPath(); sg.moveTo(120, -48); sg.lineTo(178, -34); sg.lineTo(120, -26); sg.closePath(); sg.fill(); circ(100, -50, 7, '#fff'); circ(102, -50, 4, '#111');
  sg.save(); sg.rotate(-.2 - f * .9); sg.fillStyle = '#1e1e24'; sg.beginPath(); sg.ellipse(-20, -20, 80, 30, -.2, 0, 7); sg.fill(); sg.fillStyle = '#ff2a1a'; sg.shadowColor = '#ff2a1a'; sg.shadowBlur = 20; sg.beginPath(); sg.ellipse(30, -30, 34, 16, -.3, 0, 7); sg.fill(); sg.shadowBlur = 0; sg.fillStyle = '#ffd040'; sg.beginPath(); sg.ellipse(18, -14, 34, 6, -.3, 0, 7); sg.fill(); sg.restore();
  sg.strokeStyle = '#6a5a40'; sg.lineWidth = 6; sg.beginPath(); sg.moveTo(10, 48); sg.lineTo(0, 90); sg.moveTo(30, 46); sg.lineTo(30, 90); sg.stroke(); sg.restore() }
function snake2D(x, y, s, t = 0, col = '#a88a4a', rattle = false, pat = '#5a4020') { sg.save(); sg.translate(x, y); sg.scale(s, s); const N = 40, pt = i => [-220 + i * 11, Math.sin(i * .35 + t * 2) * 34 * (1 - i / N * .3)];
  sg.lineCap = 'round'; sg.lineJoin = 'round'; sg.strokeStyle = col; sg.lineWidth = 40; sg.beginPath(); for (let i = 0; i <= N; i++) { const [a, b] = pt(i); i ? sg.lineTo(a, b) : sg.moveTo(a, b) } sg.stroke();
  sg.strokeStyle = pat; sg.lineWidth = 16; for (let i = 2; i < N - 1; i += 3) { const [a, b] = pt(i), [c, d] = pt(i + 1); sg.beginPath(); sg.moveTo(a, b); sg.lineTo(c, d); sg.stroke() }
  const [hx, hy] = pt(N); sg.fillStyle = col; sg.beginPath(); sg.ellipse(hx + 16, hy, rattle ? 40 : 32, rattle ? 30 : 22, 0, 0, 7); sg.fill(); circ(hx + 30, hy - 10, 6, '#111');
  sg.strokeStyle = '#d02a2a'; sg.lineWidth = 4; const tk = Math.sin(t * 9) > 0 ? 1 : 0; if (tk) { sg.beginPath(); sg.moveTo(hx + 54, hy); sg.lineTo(hx + 76, hy); sg.lineTo(hx + 84, hy - 6); sg.moveTo(hx + 76, hy); sg.lineTo(hx + 84, hy + 6); sg.stroke() }
  if (rattle) { const [rx, ry] = pt(0); for (let i = 0; i < 5; i++) { sg.fillStyle = i % 2 ? '#d8c090' : '#b89a60'; sg.beginPath(); sg.ellipse(rx - 14 - i * 18 + Math.sin(t * 40) * 2, ry, 12, 18 - i * 1.5, 0, 0, 7); sg.fill() } }
  sg.lineCap = 'butt'; sg.lineJoin = 'miter'; sg.restore() }
function nest2D(x, y, s, n = 3, chicks = 0, t = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); for (let i = 0; i < n; i++) { if (chicks) { circ(-40 + i * 40, -20 + Math.sin(t * 8 + i) * 4, 22, '#8a7a6a'); sg.fillStyle = '#ffb030'; sg.beginPath(); sg.moveTo(-40 + i * 40 - 10, -42); sg.lineTo(-40 + i * 40 + 10, -42); sg.lineTo(-40 + i * 40, -64 - 6 * Math.abs(Math.sin(t * 6 + i))); sg.fill() } else { sg.fillStyle = '#a8d0e0'; sg.beginPath(); sg.ellipse(-40 + i * 40, -14, 18, 24, 0, 0, 7); sg.fill() } }
  sg.fillStyle = '#7a5a30'; sg.beginPath(); sg.ellipse(0, 0, 100, 40, 0, 0, PI); sg.fill(); sg.strokeStyle = '#a88a50'; sg.lineWidth = 4; for (let i = 0; i < 9; i++) { sg.beginPath(); sg.arc(0, -30, 90 + i * 2, .3 + i * .05, PI - .3 - i * .04); sg.stroke() } sg.restore() }
function question(x, y, s, col, t = 0) { txt('?', x, y + Math.sin(t * 3) * 6, s, col, { glow: col }) }
function lander2D(x, y, s, t = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); for (const sx of [-1, 1]) { sg.save(); sg.translate(sx * 120, -40); const gr = sg.createLinearGradient(-60, 0, 60, 0); gr.addColorStop(0, '#2a3a8a'); gr.addColorStop(1, '#5a7ad8'); sg.fillStyle = gr; sg.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; sg.lineTo(Math.cos(a) * 70, Math.sin(a) * 26) } sg.closePath(); sg.fill(); sg.strokeStyle = 'rgba(255,255,255,.4)'; sg.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = i / 5 * PI; sg.beginPath(); sg.moveTo(-Math.cos(a) * 70, -Math.sin(a) * 26); sg.lineTo(Math.cos(a) * 70, Math.sin(a) * 26); sg.stroke() } sg.restore() }
  sg.fillStyle = '#d8d4cc'; sg.beginPath(); sg.roundRect(-50, -70, 100, 50, 8); sg.fill(); sg.fillStyle = '#c89a40'; sg.fillRect(-46, -26, 92, 10); sg.strokeStyle = '#b0b4bc'; sg.lineWidth = 7; for (const sx of [-1, 0, 1]) { sg.beginPath(); sg.moveTo(sx * 30, -20); sg.lineTo(sx * 60, 40); sg.stroke(); sg.fillStyle = '#8a8e96'; sg.fillRect(sx * 60 - 14, 38, 28, 6) }
  sg.strokeStyle = '#e8e8e8'; sg.lineWidth = 5; sg.beginPath(); sg.moveTo(30, -70); sg.lineTo(70, -130 + Math.sin(t) * 6); sg.stroke(); circ(70, -130 + Math.sin(t) * 6, 9, '#fff'); sg.restore() }
function iceCube2D(x, y, s, dust, t = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); const gr = sg.createLinearGradient(-90, -90, 90, 90); gr.addColorStop(0, '#f4fbff'); gr.addColorStop(1, '#a8d4ec'); sg.fillStyle = gr; sg.shadowColor = '#bfe6ff'; sg.shadowBlur = 30; sg.beginPath(); sg.roundRect(-100, -100, 200, 200, 22); sg.fill(); sg.shadowBlur = 0;
  const N = Math.round(dust * 6); for (let i = 0; i < N; i++) { sg.fillStyle = `rgba(${150 + hash(i) * 40 | 0},${70 + hash(i * 3) * 30 | 0},40,.9)`; sg.beginPath(); sg.arc(-90 + hash(i * 7) * 180, -90 + hash(i * 11) * 180, 4 + hash(i * 13) * 5, 0, 7); sg.fill() }
  sg.fillStyle = 'rgba(255,255,255,.7)'; sg.beginPath(); sg.ellipse(-50, -60, 30, 10, -.6, 0, 7); sg.fill(); sg.restore() }
function layers2D(x, y, w, h, n, t = 0, hot = 0) { const lh = h / n; for (let i = 0; i < n; i++) { const dirty = i % 2 == 1; sg.fillStyle = dirty ? `rgb(${170 - i * 3},${110 - i * 2},${80 - i})` : `rgb(${236 - i * 2},${246 - i * 2},255)`; sg.beginPath(); sg.moveTo(x, y + i * lh); for (let k = 0; k <= 20; k++) sg.lineTo(x + k / 20 * w, y + i * lh + Math.sin(k * .8 + i) * 5); sg.lineTo(x + w, y + (i + 1) * lh + 6); sg.lineTo(x, y + (i + 1) * lh + 6); sg.closePath(); sg.fill() }
  if (hot > 0) for (let i = 0; i < 8; i++) { const w_ = (t * .6 + hash(i)) % 1; sg.globalAlpha = (1 - w_) * hot * .8; circ(x + 30 + hash(i * 3) * (w - 60), y - w_ * 80, 8 + w_ * 10, 'rgba(255,255,255,.8)'); sg.globalAlpha = 1 } }
function mars2D(x, y, r, t = 0) { const gr = sg.createRadialGradient(x - r * .3, y - r * .3, 4, x, y, r); gr.addColorStop(0, '#f0a070'); gr.addColorStop(.7, '#c0502a'); gr.addColorStop(1, '#6a2410'); sg.save(); sg.shadowColor = '#ff6a3a'; sg.shadowBlur = r * .4; sg.fillStyle = gr; sg.beginPath(); sg.arc(x, y, r, 0, 7); sg.fill(); sg.restore();
  sg.save(); sg.beginPath(); sg.arc(x, y, r, 0, 7); sg.clip(); sg.fillStyle = '#f4f8ff'; sg.beginPath(); sg.ellipse(x, y - r * .9, r * .5, r * .22, 0, 0, 7); sg.fill(); sg.fillStyle = 'rgba(90,30,10,.35)'; for (let i = 0; i < 6; i++) { sg.beginPath(); sg.ellipse(x + (hash(i * 3) - .5) * r * 1.4, y + (hash(i * 5) - .3) * r, r * .2, r * .08, hash(i) * 3, 0, 7); sg.fill() } sg.restore() }
function pebble2D(x, y, r, col, rot = 0, seed = 0) { sg.save(); sg.translate(x, y); sg.rotate(rot); const gr = sg.createRadialGradient(-r * .3, -r * .3, 1, 0, 0, r * 1.1); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(.35, col); gr.addColorStop(1, 'rgba(0,0,0,.4)'); sg.fillStyle = col; sg.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI, rr = r * (1 + .1 * Math.sin(a * 3 + seed) + .05 * Math.sin(a * 5 + seed * 2)); sg.lineTo(Math.cos(a) * rr * 1.2, Math.sin(a) * rr * .85) } sg.closePath(); sg.fill(); sg.fillStyle = gr; sg.fill(); sg.restore() }
const PCOL = ['#e05a3a', '#e8b040', '#5ab06a', '#4a8ad0', '#c86ad0', '#f0e0c0', '#a03a2a', '#3ac0b0'];
function handaxe2D(x, y, s, rot = 0, fossil = false, patina = 0, edge = 0) { sg.save(); sg.translate(x, y); sg.rotate(rot); sg.scale(s, s); const shape = () => { sg.beginPath(); sg.moveTo(0, -150); sg.bezierCurveTo(60, -100, 90, 40, 70, 100); sg.quadraticCurveTo(0, 140, -70, 100); sg.bezierCurveTo(-90, 40, -60, -100, 0, -150); sg.closePath() };
  shape(); const gr = sg.createLinearGradient(-80, -150, 80, 130); gr.addColorStop(0, patina ? '#d8c8a0' : '#9a8a78'); gr.addColorStop(1, patina ? '#a89060' : '#5a4e44'); sg.fillStyle = gr; sg.fill();
  sg.save(); shape(); sg.clip(); sg.strokeStyle = 'rgba(0,0,0,.18)'; sg.lineWidth = 3; for (let i = 0; i < 14; i++) { const a = hash(i * 3) * 7; sg.beginPath(); sg.arc((hash(i * 5) - .5) * 120, (hash(i * 7) - .5) * 220, 30 + hash(i) * 30, a, a + 1.6); sg.stroke() } sg.restore();
  if (fossil) { sg.save(); sg.translate(0, 10); sg.strokeStyle = '#f4e8c8'; sg.lineWidth = 5; sg.beginPath(); for (let i = 0; i < 80; i++) { const a = i * .2, r = 3 + i * .55; sg.lineTo(Math.cos(a) * r, Math.sin(a) * r) } sg.stroke(); for (let i = 0; i < 10; i++) { const a = i * .62; sg.beginPath(); sg.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); sg.lineTo(Math.cos(a) * 46, Math.sin(a) * 46); sg.stroke() } sg.restore() }
  if (edge > 0) { sg.save(); shape(); sg.clip(); sg.strokeStyle = '#4a4a5a'; sg.lineWidth = 22; sg.beginPath(); sg.moveTo(-70, 100); sg.bezierCurveTo(-90, 40, -60, -100, 0, -150); sg.stroke(); sg.restore(); sg.globalAlpha = edge; sg.strokeStyle = '#ffe9a0'; sg.shadowColor = '#ffd040'; sg.shadowBlur = 24; sg.lineWidth = 6; sg.beginPath(); sg.moveTo(-70, 100); sg.bezierCurveTo(-90, 40, -60, -100, 0, -150); sg.stroke(); sg.globalAlpha = 1; sg.shadowBlur = 0 } sg.restore() }
function brain2D(x, y, s, col = '#f0a0c0', t = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = col; sg.shadowColor = col; sg.shadowBlur = 24; for (const [a, b, r] of [[-50, -20, 60], [10, -40, 64], [60, -10, 56], [-20, 30, 58], [40, 34, 52]]) { sg.beginPath(); sg.arc(a, b, r, 0, 7); sg.fill() } sg.shadowBlur = 0; sg.strokeStyle = 'rgba(120,40,80,.5)'; sg.lineWidth = 5; for (let i = 0; i < 6; i++) { sg.beginPath(); sg.arc(-60 + i * 26, -10 + (i % 2) * 20, 22, .3, 2.6); sg.stroke() } sg.restore() }
function cattail3D(par, x, z, h, sm, hm) { const g = grp(par); g.position.set(x, 0, z); g.rotation.z = (hash(x * 3 + z) - .5) * .15; add(g, new THREE.CylinderGeometry(.03, .04, h, 5), sm, 0, h / 2, 0); const hd = add(g, new THREE.CapsuleGeometry(.09, .5, 4, 8), hm, 0, h - .2, 0); for (let i = 0; i < 2; i++) { const l = add(g, new THREE.PlaneGeometry(.12, h * .8), sm, (i - .5) * .1, h * .4, 0); l.rotation.y = i * 1.5; l.rotation.z = (i - .5) * .3 } return g }
// ---- helpers for today
function station2D(x, y, s, t = 0, lab = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s);
  const pan = (px, py, w, h) => { sg.fillStyle = '#1a3a8a'; sg.fillRect(px, py, w, h); sg.strokeStyle = '#6ab0ff'; sg.lineWidth = 2; for (let i = 1; i < 6; i++) { sg.beginPath(); sg.moveTo(px + w * i / 6, py); sg.lineTo(px + w * i / 6, py + h); sg.stroke() } sg.strokeRect(px, py, w, h) };
  pan(-260, -40, 120, 50); pan(140, -40, 120, 50); pan(-50, 110, 100, 120);
  sg.fillStyle = '#dfe4ec'; sg.beginPath(); sg.roundRect(-150, -32, 300, 46, 20); sg.fill(); sg.beginPath(); sg.roundRect(-24, -10, 48, 140, 20); sg.fill();
  sg.fillStyle = '#b8c0cc'; for (const xx of [-100, 0, 100]) sg.fillRect(xx - 3, -32, 6, 46);
  sg.fillStyle = '#f0c040'; sg.beginPath(); sg.arc(0, -9, 10, 0, 7); sg.fill();
  if (lab) { sg.globalAlpha = lab; txt('MÓDULO', -110, -80, 22, '#fff'); txt('MÓDULO', 110, -80, 22, '#fff'); txt('CENTRAL', 0, 250, 22, '#fff'); sg.globalAlpha = 1 }
  sg.restore() }
function rocket2D(x, y, s, t = 0, fl = 1) { sg.save(); sg.translate(x, y); sg.scale(s, s);
  if (fl > 0) { for (let i = 0; i < 3; i++) { const h = (120 + 40 * Math.sin(t * 30 + i)) * fl; const gr = sg.createLinearGradient(0, 120, 0, 120 + h); gr.addColorStop(0, i ? 'rgba(255,160,40,.9)' : '#fff8d0'); gr.addColorStop(1, 'rgba(255,80,0,0)'); sg.fillStyle = gr; sg.beginPath(); sg.moveTo(-22 + i * 6, 120); sg.lineTo(0, 120 + h); sg.lineTo(22 - i * 6, 120); sg.fill() } }
  sg.fillStyle = '#eef0f4'; sg.beginPath(); sg.roundRect(-26, -120, 52, 240, 10); sg.fill(); sg.fillStyle = '#c8ccd4'; sg.beginPath(); sg.moveTo(-26, -120); sg.lineTo(0, -190); sg.lineTo(26, -120); sg.fill();
  for (const sx of [-1, 1]) { sg.fillStyle = '#dde0e6'; sg.beginPath(); sg.roundRect(sx * 44 - 13, -10, 26, 130, 8); sg.fill(); sg.beginPath(); sg.moveTo(sx * 44 - 13, -10); sg.lineTo(sx * 44, -50); sg.lineTo(sx * 44 + 13, -10); sg.fill() }
  sg.fillStyle = '#c83030'; sg.fillRect(-26, -40, 52, 10); sg.fillRect(-26, 60, 52, 6); sg.restore() }
function capsule2D(x, y, s, t = 0, chute = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s);
  if (chute > 0) { sg.globalAlpha = chute; sg.strokeStyle = '#fff'; sg.lineWidth = 2; for (const sx of [-1, -.4, .4, 1]) { sg.beginPath(); sg.moveTo(0, -30); sg.lineTo(sx * 90, -160); sg.stroke() }
    for (let i = 0; i < 6; i++) { sg.fillStyle = i % 2 ? '#fff' : '#e84a2a'; sg.beginPath(); sg.moveTo(0, -150); sg.arc(0, -150, 100, PI + i * PI / 6, PI + (i + 1) * PI / 6); sg.fill() } sg.globalAlpha = 1 }
  sg.fillStyle = '#5a5248'; sg.beginPath(); sg.moveTo(-40, 30); sg.lineTo(-24, -30); sg.lineTo(24, -30); sg.lineTo(40, 30); sg.closePath(); sg.fill(); sg.fillStyle = '#3a342c'; sg.fillRect(-42, 28, 84, 10); sg.restore() }
function flagPK(x, y, w) { const h = w * .66; sg.fillStyle = '#fff'; sg.fillRect(x - w / 2, y - h / 2, w * .25, h); sg.fillStyle = '#0a6a30'; sg.fillRect(x - w / 2 + w * .25, y - h / 2, w * .75, h);
  const cx = x + w * .12, cy = y; sg.fillStyle = '#fff'; sg.beginPath(); sg.arc(cx, cy, h * .3, 0, 7); sg.fill(); sg.fillStyle = '#0a6a30'; sg.beginPath(); sg.arc(cx + h * .09, cy - h * .06, h * .26, 0, 7); sg.fill(); star(cx + h * .2, cy - h * .12, h * .09, '#fff') }
function calendar2D(x, y, s, num, lab, col) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#fff'; sg.beginPath(); sg.roundRect(-90, -80, 180, 170, 18); sg.fill(); sg.fillStyle = col; sg.beginPath(); sg.roundRect(-90, -80, 180, 50, [18, 18, 0, 0]); sg.fill();
  txt(lab, 0, -55, 26, '#fff'); txt(num, 0, 30, 76, '#1a1a2a'); sg.restore() }
// ---- helpers for today
function coral2D(x, y, s, col = '#ff8a6a', t = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.strokeStyle = col; sg.lineCap = 'round';
  const br = (x0, y0, a, l, w, d) => { if (d > 5 || l < 8) return; const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; sg.lineWidth = w; sg.beginPath(); sg.moveTo(x0, y0); sg.lineTo(x1, y1); sg.stroke(); br(x1, y1, a - .45 + Math.sin(t + d) * .03, l * .74, w * .72, d + 1); br(x1, y1, a + .4, l * .7, w * .72, d + 1) };
  br(0, 0, -PI / 2, 90, 22, 0); sg.lineCap = 'butt'; sg.restore() }
function samerica(x, y, s, col = '#3a7a3a') { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = col; sg.beginPath();
  [[0, 0], [60, -10], [120, 20], [180, 60], [200, 110], [170, 170], [130, 230], [100, 300], [70, 380], [40, 430], [20, 400], [30, 320], [20, 240], [-10, 160], [-40, 90], [-30, 40]].forEach(([a, b], i) => i ? sg.lineTo(a, b) : sg.moveTo(a, b)); sg.closePath(); sg.fill(); sg.restore() }
function sun2D(x, y, r, col = '#ffc040', t = 0) { sg.save(); sg.strokeStyle = col; sg.lineWidth = r * .14; sg.lineCap = 'round'; for (let i = 0; i < 10; i++) { const a = i * PI / 5 + t * .4; sg.beginPath(); sg.moveTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3); sg.lineTo(x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.7); sg.stroke() } sg.restore(); circ(x, y, r, col, col) }
function cloudRain2D(x, y, s, t = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#8a9ab0'; for (const [a, b, r] of [[-40, 0, 40], [10, -20, 50], [55, 5, 38], [0, 15, 42]]) { sg.beginPath(); sg.arc(a, b, r, 0, 7); sg.fill() } sg.strokeStyle = '#6ac8ff'; sg.lineWidth = 6; sg.lineCap = 'round'; for (let i = 0; i < 6; i++) { const yy = 60 + ((t * 120 + i * 37) % 80); sg.beginPath(); sg.moveTo(-60 + i * 25, yy); sg.lineTo(-66 + i * 25, yy + 18); sg.stroke() } sg.lineCap = 'butt'; sg.restore() }
function ship2D(x, y, s, col = '#cfeaff') { sg.save(); sg.translate(x, y); sg.scale(s, s); const gr = sg.createLinearGradient(0, -40, 0, 60); gr.addColorStop(0, '#f4fbff'); gr.addColorStop(1, '#8ac0e0'); sg.fillStyle = gr; sg.beginPath(); sg.moveTo(-300, -20); sg.lineTo(300, -20); sg.lineTo(250, 50); sg.lineTo(-260, 50); sg.closePath(); sg.fill();
  sg.fillStyle = '#e0f2ff'; sg.fillRect(150, -70, 50, 50); sg.fillRect(165, -100, 20, 30); sg.strokeStyle = 'rgba(80,140,180,.6)'; sg.lineWidth = 3; for (let i = -5; i <= 5; i++) { sg.beginPath(); sg.moveTo(i * 50, -20); sg.lineTo(i * 48, 50); sg.stroke() }
  sg.fillStyle = 'rgba(255,255,255,.7)'; sg.fillRect(-280, -26, 400, 6); sg.restore() }
function gaia2D(x, y, s, t = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.rotate(Math.sin(t * .4) * .04);
  sg.fillStyle = '#1a2a6a'; sg.beginPath(); sg.ellipse(0, 40, 200, 46, 0, 0, 7); sg.fill(); sg.strokeStyle = '#6a9aff'; sg.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI + t * .3; sg.beginPath(); sg.moveTo(0, 40); sg.lineTo(Math.cos(a) * 200, 40 + Math.sin(a) * 46); sg.stroke() }
  sg.fillStyle = '#c8ccd4'; sg.beginPath(); sg.ellipse(0, 28, 90, 22, 0, 0, 7); sg.fill(); const gr = sg.createLinearGradient(-70, 0, 70, 0); gr.addColorStop(0, '#d8b060'); gr.addColorStop(.5, '#ffe0a0'); gr.addColorStop(1, '#a8803a'); sg.fillStyle = gr; sg.fillRect(-70, -60, 140, 88); sg.beginPath(); sg.ellipse(0, -60, 70, 18, 0, 0, 7); sg.fillStyle = '#f0d090'; sg.fill(); sg.restore() }
function power2D(x, y, r, col, k = 1) { sg.save(); sg.strokeStyle = col; sg.lineWidth = r * .16; sg.lineCap = 'round'; sg.globalAlpha *= k; sg.beginPath(); sg.arc(x, y, r, -PI / 2 + .55, -PI / 2 - .55 + 2 * PI); sg.stroke(); sg.beginPath(); sg.moveTo(x, y - r * 1.1); sg.lineTo(x, y - r * .2); sg.stroke(); sg.restore() }
function igloo2D(x, y, s) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#eaf6ff'; sg.beginPath(); sg.arc(0, 0, 120, PI, 0); sg.fill(); sg.strokeStyle = '#9ac8e0'; sg.lineWidth = 4; for (const r of [40, 80]) { sg.beginPath(); sg.arc(0, 0, 120, PI + Math.asin(r / 120) * 0, 0); } for (let j = 1; j < 4; j++) { const yy = -j * 30, w = Math.sqrt(120 * 120 - yy * yy); sg.beginPath(); sg.moveTo(-w, yy); sg.lineTo(w, yy); sg.stroke() } sg.fillStyle = '#2a4a6a'; sg.beginPath(); sg.arc(0, 0, 38, PI, 0); sg.fill(); sg.restore() }
// ---- helpers for today
function meteor2D(x, y, len, a, k, col = '#ffffff') { if (k <= 0 || k >= 1) return; const hx = x + Math.cos(a) * len * k, hy = y + Math.sin(a) * len * k, tl = len * .45 * Math.min(1, k * 3);
  const gr = sg.createLinearGradient(hx - Math.cos(a) * tl, hy - Math.sin(a) * tl, hx, hy); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, col);
  sg.save(); sg.globalAlpha *= Math.sin(k * PI); sg.strokeStyle = gr; sg.lineWidth = 6; sg.lineCap = 'round'; sg.beginPath(); sg.moveTo(hx - Math.cos(a) * tl, hy - Math.sin(a) * tl); sg.lineTo(hx, hy); sg.stroke(); circ(hx, hy, 6, '#fff', col); sg.restore() }
function shower2D(t, n = 10, x0 = 0, y0 = 0, w = 720, h = 500, sp = .7) { for (let i = 0; i < n; i++) { const per = 1.6 + hash(i * 3.3) * 1.4, ph = (t * sp + hash(i * 7.1) * per) % per; meteor2D(x0 + hash(i * 1.9) * w, y0 + hash(i * 4.7) * h * .6, 160 + hash(i) * 120, .5 + hash(i * 2.2) * .5, ph / .8, i % 3 ? '#cfe8ff' : '#ffe8a0') } }
function comet2D(x, y, s, col = '#9ad8ff') { sg.save(); sg.translate(x, y); sg.scale(s, s); const gr = sg.createLinearGradient(-200, -60, 0, 0); gr.addColorStop(0, 'rgba(150,220,255,0)'); gr.addColorStop(1, 'rgba(180,230,255,.9)'); sg.fillStyle = gr; sg.beginPath(); sg.moveTo(-220, -90); sg.lineTo(10, -22); sg.lineTo(10, 22); sg.lineTo(-220, -20); sg.closePath(); sg.fill(); circ(0, 0, 26, '#eaf8ff', col); sg.restore() }
function crescent2D(x, y, r, k = .18) { circ(x, y, r, 'rgba(255,255,255,.08)'); sg.save(); sg.beginPath(); sg.arc(x, y, r, 0, 7); sg.clip(); circ(x, y, r, '#f4f0d8', '#fff8d0'); circ(x - r * (2 * k + .05) * 1.0 - r * .02, y - r * .08, r * 1.02, '#0a1030'); sg.restore() }
function dandelion2D(x, y, r, t, k = 1, c1 = '#ff7ad8', c2 = '#7af0ff') { sg.save(); sg.translate(x, y); sg.lineCap = 'round'; const N = 90;
  for (let i = 0; i < N; i++) { const a = i / N * 2 * PI + hash(i) * .05, l = r * k * (.75 + hash(i * 3.1) * .25); const gr = sg.createLinearGradient(0, 0, Math.cos(a) * l, Math.sin(a) * l); gr.addColorStop(0, 'rgba(255,255,255,.0)'); gr.addColorStop(.4, i % 2 ? c1 : c2); gr.addColorStop(1, 'rgba(255,255,255,.9)'); sg.strokeStyle = gr; sg.globalAlpha = .55 + .25 * Math.sin(t * 2 + i); sg.lineWidth = 2.5; sg.beginPath(); sg.moveTo(Math.cos(a) * r * .12, Math.sin(a) * r * .12); sg.lineTo(Math.cos(a) * l, Math.sin(a) * l); sg.stroke(); circ(Math.cos(a) * l, Math.sin(a) * l, 3.5, '#fff', i % 2 ? c1 : c2) }
  sg.globalAlpha = 1; circ(0, 0, 14 + 3 * Math.sin(t * 5), '#ffffff', '#bfe8ff'); sg.restore() }
function vinyl2D(x, y, r, t, lab = '#d8283a') { circ(x, y, r, '#111', 'rgba(255,200,120,.5)'); sg.strokeStyle = 'rgba(255,255,255,.08)'; sg.lineWidth = 2; for (let rr = r * .4; rr < r * .97; rr += 6) { sg.beginPath(); sg.arc(x, y, rr, 0, 7); sg.stroke() }
  circ(x, y, r * .34, lab); circ(x, y, r * .05, '#111'); sg.strokeStyle = 'rgba(255,255,255,.35)'; sg.lineWidth = 8; const a = t * 2.4; sg.beginPath(); sg.arc(x, y, r * .7, a, a + .6); sg.stroke(); sg.beginPath(); sg.arc(x, y, r * .7, a + PI, a + PI + .6); sg.stroke() }
function note2D(x, y, s, col = '#ffd95a') { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = col; sg.shadowColor = col; sg.shadowBlur = 20; sg.beginPath(); sg.ellipse(-30, 40, 26, 18, -.4, 0, 7); sg.fill(); sg.beginPath(); sg.ellipse(50, 26, 26, 18, -.4, 0, 7); sg.fill(); sg.fillRect(-10, -60, 9, 100); sg.fillRect(70, -74, 9, 100); sg.beginPath(); sg.moveTo(-10, -60); sg.lineTo(79, -74); sg.lineTo(79, -50); sg.lineTo(-10, -36); sg.fill(); sg.restore() }
function tree2D(x, y, s, t = 0, lit = 1) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#5a3a1a'; sg.fillRect(-12, 0, 24, 30); for (const [w, yy] of [[110, 0], [86, -55], [60, -105]]) { sg.fillStyle = '#1e8a3e'; sg.beginPath(); sg.moveTo(-w, yy); sg.lineTo(w, yy); sg.lineTo(0, yy - 90); sg.closePath(); sg.fill() }
  star(0, -200, 26, '#ffd95a'); const cs = ['#ff4a4a', '#ffd95a', '#5ab0ff', '#ff8ae0']; for (let i = 0; i < 14; i++) { const yy = -hash(i * 3) * 180, w = 100 * (1 + yy / 200) * .8; if (lit * 14 > i) circ((hash(i * 7) - .5) * 2 * w, yy, 7, cs[i % 4], Math.sin(t * 5 + i) > 0 ? cs[i % 4] : null) } sg.restore() }
function gift2D(x, y, s, col, rib = '#ffd95a') { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = col; sg.fillRect(-50, -40, 100, 80); sg.fillStyle = rib; sg.fillRect(-8, -40, 16, 80); sg.fillRect(-50, -8, 100, 16); sg.beginPath(); sg.ellipse(-16, -48, 18, 10, -.4, 0, 7); sg.ellipse(16, -48, 18, 10, .4, 0, 7); sg.fill(); sg.restore() }
function play2D(x, y, r, col = '#ff4a5a') { circ(x, y, r, col, col); sg.fillStyle = '#fff'; sg.beginPath(); sg.moveTo(x - r * .3, y - r * .45); sg.lineTo(x + r * .5, y); sg.lineTo(x - r * .3, y + r * .45); sg.closePath(); sg.fill() }
// meteors in 3D: stretched additive planes with a gradient
const metT = tex(256, 16, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.85, 'rgba(200,230,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 4, w, 8) });
function meteors3D(N, area, seed = 1) { const L_ = []; for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: metT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide, color: i % 3 ? 0xcfe8ff : 0xffe8a0 })); scene.add(m); L_.push({ m, s: hash(i * 3.7 + seed), a: -.55 - hash(i * 1.3 + seed) * .5, per: 2.2 + hash(i * 5.3 + seed) * 2.4, x: area[0] + hash(i * 2.1 + seed) * area[1], y: area[2] + hash(i * 6.1 + seed) * area[3], z: area[4] + hash(i * 8.3 + seed) * area[5] }) }
  return t => L_.forEach((o, i) => { const u = ((t + o.s * o.per) % o.per) / .9; const m = o.m; if (u > 1) { m.visible = false; return } m.visible = true; const len = 14 * Math.min(1, u * 3), d = u * 26; m.scale.set(len, .35, 1); m.rotation.z = o.a; m.position.set(o.x + Math.cos(o.a) * d, o.y + Math.sin(o.a) * d, o.z); m.material.opacity = Math.sin(u * PI) }) }

// ==================================================================================== PART 1 — GEMÍNIDAS (campo de noche, cerros, árbol, rancho con luz, meteoros)
if (P == 1) {
  skyDome('#02041a', '#0c1a4a', '#2a2a5a', 220); scene.background = new THREE.Color(0x050a22); scene.fog = new THREE.Fog(0x0a1230, 60, 260);
  hemi.color.setHex(0x8aa8ff); hemi.groundColor.setHex(0x0a1020); hemi.intensity = 1.0; R.toneMappingExposure = 1.2; cam.far = 600; cam.updateProjectionMatrix();
  starField(5000, 200, .02, 2.6, .4); starField(500, 195, .05, 5.0);
  const moonL = new THREE.DirectionalLight(0xbcd0ff, 1.4); moonL.position.set(-30, 40, 20); scene.add(moonL);
  // rolling hills
  const hg = new THREE.PlaneGeometry(400, 400, 120, 120); hg.rotateX(-PI / 2); const hp = hg.attributes.position;
  for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), z = hp.getZ(i); hp.setY(i, 2.2 * Math.sin(x * .03) * Math.cos(z * .025) + 4 * Math.max(0, -z - 40) / 160 * (1 + Math.sin(x * .02))) } hg.computeVertexNormals();
  add(scene, hg, new THREE.MeshStandardMaterial({ color: 0x1a3a2a, roughness: 1 }), 0, -1.5, 0, 0);
  // lone tree + small house with lit window
  const TR = grp(scene); TR.position.set(-9, -1, -16); add(TR, new THREE.CylinderGeometry(.35, .5, 5, 8), mat(0x2a1a10), 0, 2.5, 0, 1); for (const [x, y, z, r] of [[0, 6, 0, 2.6], [1.6, 5.2, .4, 1.8], [-1.5, 5.4, -.3, 1.9], [.3, 7.4, 0, 1.7]]) add(TR, new THREE.IcosahedronGeometry(r, 1), mat(0x12301e), x, y, z, 1);
  const HO = grp(scene); HO.position.set(11, -1, -26); box(HO, 5, 3, 4, mat(0xd8d0c0), 0, 1.5, 0); const roof = add(HO, new THREE.ConeGeometry(4, 2, 4), mat(0x6a3a2a), 0, 4, 0, 1); roof.rotation.y = PI / 4;
  add(HO, new THREE.PlaneGeometry(1, .8), basic(0xffc860), 0, 1.6, 2.01, 0); glowSprite(HO, 0xffb040, 4, 0, 1.6, 2.2).material.opacity = .6;
  // telescope on tripod (generic)
  const TS = grp(scene); TS.position.set(-3, -1, -8); for (let i = 0; i < 3; i++) { const l = add(TS, new THREE.CylinderGeometry(.05, .05, 2.4, 6), mat(0x8a8a90), Math.cos(i * 2.1) * .5, 1.1, Math.sin(i * 2.1) * .5, 1); l.rotation.set(Math.sin(i * 2.1) * .2, 0, -Math.cos(i * 2.1) * .2) }
  const tube = add(TS, new THREE.CylinderGeometry(.22, .28, 2.2, 16), mat(0xe8e8f0), 0, 2.5, 0, 1); tube.rotation.z = -.9;
  // asteroid Phaethon (generic rock, glowing a bit) high in the sky
  const AST = add(scene, rockGeo(3.2, 3), new THREE.MeshStandardMaterial({ color: 0x6a5a50, roughness: .95, emissive: 0x1a0a04 }), 26, 40, -90, 0); AST.scale.setScalar(5); glowSprite(scene, 0xffb070, 22, 26, 40, -91).material.opacity = .25;
  const dust = []; for (let i = 0; i < 60; i++) { const g = glowSprite(scene, 0xffd8a0, .8 + hash(i) * 1.2, 26 - i * 1.1 - hash(i * 3) * 2, 40 - i * .35 + (hash(i * 5) - .5) * 3, -90 + (hash(i * 7) - .5) * 4); g.material.opacity = .5 * (1 - i / 60); dust.push(g) }
  const MET = meteors3D(16, [-60, 120, 20, 50, -150, 60], 1);
  makePanel(V(0, 9.2, 7), 0, 4.2, 0xa8d8ff, 0x3a6aff);
  function draw(t) {
    const gold = '#ffd95a', ic = '#a8d8ff', bgA = '#030620', bgB = '#0c1840', gr_ = 'rgba(168,216,255,.06)';
    const dots = n => { for (let i = 0; i < n; i++) circ(hash(i * 1.7) * 720, hash(i * 2.9) * 720, 1 + hash(i) * 2, `rgba(220,230,255,${.3 + hash(i * 7) * .6})`) };
    if (t < M.who) { bgS(t, bgA, bgB, gr_); dots(140); shower2D(t, 9, 0, 160, 720, 420); txt('LLUVIA DE ESTRELLAS', 360, 76, 50, '#fff'); txt('LA MÁS FUERTE', 360, 140, 60, gold, { glow: '#ff9a00' }); comet2D(380, 470, .9); cross(330, 450, 90, '#ff3a4a', ramp(t, .8, 1.6)); txt('NO ES DE UN COMETA', 360, 640, 38, '#ff8a8a') }
    else if (t < M.rate) { bgS(t, bgA, bgB, gr_); dots(120); txt('GEMÍNIDAS', 360, 80, 96, ic, { glow: '#3a7aff' }); const k = ss(ramp(t, M.who + .8, M.who + 1.4));
      sg.globalAlpha = k; calendar2D(200, 330, 1.05, '4', 'DIC', '#3a5adf'); arrow(310, 330, 410, 330, '#fff', k); calendar2D(520, 330, 1.05, '17', 'DIC', '#3a5adf'); sg.globalAlpha = sr(t, Ln.e1.end - 3.2, Ln.e1.end - 2.6); pill('PICO: NOCHE DEL 13 AL 14', 360, 560, '#c83a6a', '#fff', 40); sg.globalAlpha = 1; shower2D(t, 3, 0, 440, 720, 200) }
    else if (t < M.rock) { bgS(t, bgA, bgB, gr_); dots(160); shower2D(t, 14, 0, 0, 720, 720, 1.1); const k = ss(ramp(t, M.rate + 2.4, M.rate + 4.2));
      txt('HASTA', 360, 150, 48, '#fff'); txt(Math.round(120 * k), 360, 300, 200, gold, { glow: '#ff9a00' }); txt('METEOROS POR HORA', 360, 440, 44, '#fff'); sg.globalAlpha = sr(t, M.rate + 1.0, M.rate + 1.6); pill('HEMISFERIO NORTE · CIELO OSCURO', 360, 590, '#1a2a6a', ic, 30); sg.globalAlpha = 1 }
    else if (t < M.orbit) { bgS(t, '#100a10', '#2a1810', 'rgba(255,200,150,.06)'); txt('¿DE DÓNDE VIENEN?', 360, 70, 54, '#fff'); comet2D(230, 230, .7); txt('COMETA', 150, 330, 34, ic); cross(190, 230, 70, '#ff3a4a', ramp(t, M.rock + 2.0, M.rock + 2.8));
      const k = ss(ramp(t, M.rock + 3.6, M.rock + 4.4)); sg.globalAlpha = k; rock2D(500, 270, 90 * k, '#8a7a6a'); txt('ASTEROIDE', 500, 400, 40, gold); sg.globalAlpha = 1; stampMark('3200 FAETÓN', 360, 560, ramp(t, Ln.e3.end - 1.2, Ln.e3.end - .7), '#ffb040', -.06, 60) }
    else if (t < M.burn) { bgS(t, '#100a10', '#2a1810', 'rgba(255,200,150,.06)'); txt('FAETÓN', 360, 66, 70, gold); sun2D(360, 380, 40, '#ffd040', t); sg.strokeStyle = 'rgba(255,220,160,.5)'; sg.lineWidth = 3; sg.beginPath(); sg.ellipse(440, 380, 230, 150, 0, 0, 7); sg.stroke();
      const a = t * 1.2; rock2D(440 + Math.cos(a) * 230, 380 + Math.sin(a) * 150, 18, '#9a8a7a'); sg.globalAlpha = sr(t, M.orbit + .6, M.orbit + 1.2); pill('≈ 5,5 KM', 140, 170, '#5a3a1a', '#fff', 36);
      sg.globalAlpha = sr(t, M.orbit + 2.4, M.orbit + 3.0); const k = ss(ramp(t, M.orbit + 2.6, M.orbit + 4.2)); txt('1 VUELTA = ' + Math.round(524 * k) + ' DÍAS', 360, 620, 48, '#fff'); sg.globalAlpha = 1 }
    else if (t < M.moon) { bgS(t, bgA, bgB, gr_); txt('LA TIERRA CRUZA SU POLVO', 360, 66, 44, '#fff'); for (let i = 0; i < 160; i++) { const u = hash(i * 1.3); circ(u * 720, 330 + (hash(i * 2.7) - .5) * 90 + Math.sin(u * 6) * 20, 2 + hash(i) * 2, 'rgba(255,210,160,.7)') }
      const ex = lerp(-60, 360, ss(ramp(t, M.burn + .3, M.burn + 3.0))); earth2D(ex, 340, 70); const k = ss(ramp(t, M.burn + 4.4, M.burn + 6.0));
      sg.globalAlpha = sr(t, M.burn + 4.2, M.burn + 4.8); txt(Math.round(35 * k) + ' KM POR SEGUNDO', 360, 520, 52, gold, { glow: '#ff9a00' }); sg.globalAlpha = 1; shower2D(t, 6, 200, 380, 320, 300, 1.4); stampMark('SE QUEMA EN EL AIRE', 360, 630, ramp(t, Ln.e5.end - 1.6, Ln.e5.end - 1.1), '#ff6a3a', -.05, 40) }
    else if (t < M.tip) { bgS(t, bgA, bgB, gr_); dots(200); txt('LA LUNA AYUDA', 360, 70, 62, '#fff'); crescent2D(360, 330, 150, .18); sg.globalAlpha = sr(t, M.moon + 2.0, M.moon + 2.6); pill('MEDIALUNA FINITA', 360, 570, '#1a3a6a', '#fff', 40); sg.globalAlpha = 1; check(560, 180, 50, '#5aff8a', ramp(t, Ln.e6.end - 1.2, Ln.e6.end - .6)) }
    else { bgS(t, '#04140c', '#0a2a1a', 'rgba(150,255,190,.06)'); txt('DESDE URUGUAY', 360, 70, 58, '#fff'); dots(80); shower2D(t, 4, 300, 100, 400, 200);
      sg.globalAlpha = sr(t, M.tip + 1.8, M.tip + 2.4); clock2D(160, 300, 90, t * .3 + 6.3, '#fff'); txt('DESPUÉS DE', 160, 440, 30, ic); txt('MEDIANOCHE', 160, 480, 34, '#fff');
      sg.globalAlpha = sr(t, M.tip + 3.2, M.tip + 3.8); arrow(500, 440, 500, 200, gold, ramp(t, M.tip + 3.2, M.tip + 3.9), 14); txt('NORTE', 500, 480, 48, gold);
      sg.globalAlpha = sr(t, M.tip + 4.6, M.tip + 5.2); pill('LEJOS DE LAS LUCES', 360, 610, '#1a5a3a', '#fff', 38); sg.globalAlpha = 1 }
    scanlines(.04); frameEdge('rgba(168,216,255,.6)');
  }
  const sc_ = [0, 12, -40];
  const K = autoK([[0, [6, 2, 10], [0, 14, -60], 62], [M.title - .3, [-6, 2.5, 8], [0, 16, -60], 60], [M.title + .9, [0, 7.9, 14.2], [0, 7.9, 7], 60]],
    [M.who, M.rate, M.rock, M.orbit, M.burn, M.moon, M.tip],
    [[[[-14, 2, 6], [-9, 6, -16], 56], [[-2, 3, 10], [10, 14, -60], 62], 2.4], null, [[[14, 30, -50], [26, 40, -90], 52], [[4, 36, -56], [26, 40, -90], 46], 2.4], null, [[[0, 3, 4], [-10, 20, -80], 66], [[4, 2, 2], [10, 22, -80], 66], 2.4], null, [[[6, 1.5, -2], [-3, 2, -8], 50], [[-2, 2.2, -2], [-30, 22, -80], 56], 2.4]],
    [[M.endcard, [-6, 2.5, 8], [0, 16, -60], 60], [C.dur, [6, 2.5, 8], [0, 16, -60], 60]]);
  frame = function (t) {
    MET(t); AST.rotation.y = t * .3; AST.rotation.x = t * .17; dust.forEach((g, i) => g.material.opacity = (.35 + .15 * Math.sin(t * 2 + i)) * (1 - i / 60));
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.who, 2.4], [M.rock, 2.4], [M.burn, 2.4], [M.tip, 2.4]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .16 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .35);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .04, tint: 'rgba(90,140,255,.04)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.rate, M.rock, M.orbit, M.burn, M.moon, M.tip]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿VAS A SALIR<br>A MIRARLAS?', qs: 96, cta: 'COMENTÁ DESDE DÓNDE', nxt: 'Seguime para más <i>cielo</i>' } : null };
    overlay(t, O);
  };
}
// ==================================================================================== PART 2 — PA 30 (espacio magenta/turquesa, nebulosa "flor de panadero", estrella al centro)
if (P == 2) {
  scene.background = new THREE.Color(0x07020e); scene.fog = new THREE.Fog(0x07020e, 300, 700); R.toneMappingExposure = 1.15; cam.far = 900; cam.updateProjectionMatrix();
  hemi.color.setHex(0xffc8f0); hemi.groundColor.setHex(0x101830); hemi.intensity = .7;
  starField(6000, 300, -1, 3.0, .5); starField(700, 290, -1, 6.0); for (let i = 0; i < 12; i++) { const g = glowSprite(scene, i % 2 ? 0xff5ac8 : 0x3ae0ff, 80 + hash(i) * 70, -160 + i * 28, -50 + hash(i * 3) * 100, -260); g.material.opacity = .08 }
  // dandelion nebula: radial filaments (line segments) + knots at tips
  const NB = grp(scene); NB.position.set(0, 5, -26); const NF = 900, pos = new Float32Array(NF * 6), col = new Float32Array(NF * 6), KN = [];
  for (let i = 0; i < NF; i++) { const u = hash(i * 1.37), v = hash(i * 2.71), th = u * 2 * PI, ph = Math.acos(2 * v - 1); const d = V(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)); const r0 = 1.2, r1 = 8 + hash(i * 5.3) * 3.5;
    pos.set([d.x * r0, d.y * r0, d.z * r0, d.x * r1, d.y * r1, d.z * r1], i * 6); const c = i % 2 ? [1, .35, .85] : [.3, .9, 1]; col.set([.2, .2, .3, ...c], i * 6); if (i % 6 == 0) KN.push(d.clone().multiplyScalar(r1)) }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); lg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const LS = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); NB.add(LS);
  const KS = KN.map((p, i) => { const g = glowSprite(NB, i % 2 ? 0xff7ad8 : 0x7af0ff, .9 + hash(i) * .8, p.x, p.y, p.z); g.material.opacity = .8; return g });
  const shell = glowSprite(NB, 0xff5ac8, 30, 0, 0, -2); shell.material.opacity = .25; const core = glowSprite(NB, 0xdff4ff, 5, 0, 0, 0); const core2 = glowSprite(NB, 0xffffff, 1.6, 0, 0, .2);
  // ancient observer's hill far below (silhouette) — tiny, generic
  const sunL = new THREE.DirectionalLight(0xffe0f0, 2.0); sunL.position.set(30, 20, 30); scene.add(sunL);
  const EARTH = add(scene, new THREE.SphereGeometry(3, 40, 30), new THREE.MeshStandardMaterial({ map: tex(512, 256, (g, w, h) => { g.fillStyle = '#1a4ea8'; g.fillRect(0, 0, w, h); blot(g, w, h, 40, .9, '60,130,60', 60); blot(g, w, h, 30, .4, '255,255,255', 40) }), emissive: 0x0c2a6a, emissiveIntensity: .5 }), -30, -10, -60);
  makePanel(V(0, 9.2, 7), 0, 4.2, 0xffb0e8, 0xff3ac8);
  function draw(t) {
    const gold = '#ffd95a', ic = '#ffb0e8', cy = '#7af0ff', bgA = '#0c0216', bgB = '#200a30', gr_ = 'rgba(255,176,232,.06)';
    const dots = n => { for (let i = 0; i < n; i++) circ(hash(i * 1.7) * 720, hash(i * 2.9) * 720, 1 + hash(i) * 2, `rgba(255,220,255,${.3 + hash(i * 7) * .6})`) };
    if (t < M.who) { bgS(t, bgA, bgB, gr_); dots(160); txt('EXPLOTÓ EN 1181', 360, 80, 58, '#fff'); burst(360, 360, 160, '#ffb040', t); circ(360, 360, 40, '#fff', '#ffd0a0'); txt('Y SIGUE VIVA', 360, 620, 60, gold, { glow: '#ff9a00' }) }
    else if (t < M.found) { bgS(t, '#1a1008', '#2a1a0a', 'rgba(255,220,160,.06)'); txt('AÑO 1181', 360, 80, 84, gold, { glow: '#ff9a00' }); dots(60); const k = ss(ramp(t, M.who + .4, M.who + 1.2)); circ(360, 250, 22 + 8 * Math.sin(t * 4), '#fff8e0', '#ffd080'); burst(360, 250, 70 * k, 'rgba(255,220,150,.8)', t);
      const L3 = [['JAPÓN', 1.2], ['CHINA', 1.8], ['MUNDO ÁRABE', 2.4]]; L3.forEach(([s, d], i) => { sg.globalAlpha = sr(t, M.who + d, M.who + d + .5); pill(s, 140 + i * 220, 420, '#5a3a1a', '#fff', 30) }); sg.globalAlpha = sr(t, Ln.s1.end - 2.2, Ln.s1.end - 1.6);
      txt('+6 MESES EN EL CIELO', 360, 580, 48, '#fff'); bar(110, 620, 500, 30, ss(ramp(t, Ln.s1.end - 2.0, Ln.s1.end - .5)), '#ffb040'); sg.globalAlpha = 1 }
    else if (t < M.dist) { bgS(t, bgA, bgB, gr_); txt('2013: LA ENCONTRARON', 360, 70, 50, '#fff'); dandelion2D(360, 330, 190, t, ss(ramp(t, M.found + 1.6, M.found + 3.2))); stampMark('PA 30', 360, 610, ramp(t, Ln.s2.end - 1.2, Ln.s2.end - .7), cy, -.06, 80) }
    else if (t < M.type) { bgS(t, bgA, bgB, gr_); dots(200); txt('DISTANCIA', 360, 66, 54, '#fff'); const k = ss(ramp(t, M.dist + .5, M.dist + 2.4)); txt('≈ ' + fmt(7500 * k), 360, 200, 120, gold, { glow: '#ff9a00' }); txt('AÑOS LUZ', 360, 290, 44, '#fff');
      sg.globalAlpha = sr(t, M.dist + 3.4, M.dist + 4.0); dandelion2D(360, 470, 110, t, 1); txt('¿Y ESTO EN EL CENTRO?', 360, 640, 40, cy); sg.globalAlpha = 1; if (t > M.dist + 4.4) { sg.strokeStyle = '#ff4a6a'; sg.lineWidth = 6; sg.beginPath(); sg.arc(360, 470, 40 + 6 * Math.sin(t * 6), 0, 7); sg.stroke() } }
    else if (t < M.knots) { bgS(t, '#140208', '#2a0a14', 'rgba(255,150,180,.06)'); txt('SUPERNOVA RARA', 360, 66, 62, '#fff'); const k = ramp(t, M.type + .8, M.type + 2.2);
      circ(360, 330, 70 * (1 - .3 * k), '#fff0d0', '#ffb070'); burst(360, 330, 90 + 120 * k, `rgba(255,160,90,${1 - k * .5})`, t); txt('EXPLOSIÓN INCOMPLETA', 360, 530, 44, '#ffb0a0'); sg.globalAlpha = sr(t, Ln.s4.end - 1.6, Ln.s4.end - 1.0); pill('LA ESTRELLA SOBREVIVIÓ', 360, 620, '#1a6a4a', '#fff', 38); sg.globalAlpha = 1 }
    else if (t < M.mystery) { bgS(t, bgA, bgB, gr_); txt('TELESCOPIO EN HAWÁI', 360, 66, 50, '#fff'); const k = ss(ramp(t, M.knots + 3.0, M.knots + 4.6));
      txt('ANTES', 90, 190, 32, ic, { a: 'left' }); bar(90, 210, 540, 40, .1, '#8a5aff'); txt('AHORA', 90, 300, 32, gold, { a: 'left' }); bar(90, 320, 540, 40, .1 + .9 * k, '#ffb040'); dandelion2D(360, 520, 100, t, 1); stampMark('x10 FILAMENTOS', 360, 640, ramp(t, Ln.s5.end - 1.4, Ln.s5.end - .9), gold, -.05, 52) }
    else if (t < M.only) { bgS(t, bgA, bgB, gr_); txt('EL MISTERIO', 360, 66, 64, '#fff'); dandelion2D(360, 330, 170, t, 1); const k = ss(ramp(t, M.mystery + 3.2, M.mystery + 4.4));
      sg.setLineDash([14, 12]); arrow(380, 330, 380 + 230 * k, 330 - 120 * k, '#ff8a8a', k, 7); sg.setLineDash([]); txt('DEBERÍA MOVERSE', 560, 170, 30, '#ff8a8a'); sg.globalAlpha = sr(t, M.mystery + 5.0, M.mystery + 5.6); txt('?', 360, 600, 130, gold, { glow: '#ff9a00' }); sg.globalAlpha = 1 }
    else { bgS(t, bgA, bgB, gr_); txt('ÚNICA CONOCIDA', 360, 66, 60, gold, { glow: '#ff9a00' }); galaxy2D(360, 330, 1.25, t * 4); const px = 300, py = 290; circ(px, py, 10 + 3 * Math.sin(t * 6), '#ff7ad8', '#ff7ad8');
      sg.strokeStyle = '#ff7ad8'; sg.lineWidth = 4; sg.beginPath(); sg.arc(px, py, 30, 0, 7); sg.stroke(); txt('EN NUESTRA GALAXIA', 360, 520, 40, '#fff'); sg.globalAlpha = sr(t, Ln.s7.end - 2.0, Ln.s7.end - 1.4); pill('BUSCANDO OTRAS', 360, 620, '#5a1a6a', '#fff', 38); sg.globalAlpha = 1 }
    scanlines(.04); frameEdge('rgba(255,176,232,.6)');
  }
  const sc_ = [0, 5, -26];
  const K = autoK([[0, [14, 8, 2], sc_, 56], [M.title - .3, [-14, 6, 0], sc_, 58], [M.title + .9, [0, 7.9, 14.2], [0, 7.9, 7], 60]],
    [M.who, M.found, M.dist, M.type, M.knots, M.mystery, M.only],
    [null, [[[18, 10, -10], sc_, 50], [[-16, 2, -12], sc_, 54], 2.4], [[[-36, -8, -68], [0, 5, -26], 54], [[-22, -2, -48], [0, 5, -26], 54], 2.4], null, [[[12, 9, -8], [0, 5, -26], 52], [[-10, 6, -9], [0, 5, -26], 52], 2.4], [[[4, 7, -14], [0, 5, -26], 46], [[-3, 5.5, -15], [0, 5, -26], 42], 2.4], null],
    [[M.endcard, [-14, 7, 2], sc_, 56], [C.dur, [14, 7, 2], sc_, 56]]);
  frame = function (t) {
    NB.rotation.y = t * .08; NB.rotation.x = Math.sin(t * .1) * .15; LS.material.opacity = .65 + .15 * Math.sin(t * 2); KS.forEach((g, i) => g.material.opacity = .55 + .35 * Math.sin(t * 2.5 + i));
    core.scale.setScalar(Math.min(5, cam.position.distanceTo(V(0, 5, -26)) * .22) * (1 + .12 * Math.sin(t * 5))); EARTH.rotation.y = t * .05;
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.found, 2.4], [M.dist, 2.4], [M.knots, 2.4], [M.mystery, 2.4]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .16 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .35);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .04, tint: 'rgba(255,90,200,.04)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.found, M.dist, M.type, M.knots, M.mystery, M.only]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿TE GUSTARÍA VER<br>UNA SUPERNOVA?', qs: 84, a: 'SÍ', b: 'NO', cta: 'COMENTÁ  SÍ  o  NO', nxt: 'Seguime para más <i>espacio</i>' } : null };
    overlay(t, O);
  };
}
// ==================================================================================== PART 3 — RÉCORD NAVIDEÑO (noche cálida, árbol gigante con luces, regalos, disco que gira, nieve de papel)
if (P == 3) {
  skyDome('#14041a', '#3a0a2a', '#6a1a2a', 200); scene.background = new THREE.Color(0x1a0612); scene.fog = new THREE.Fog(0x2a0a18, 50, 220);
  hemi.color.setHex(0xffd8c0); hemi.groundColor.setHex(0x2a0a14); hemi.intensity = 1.1; R.toneMappingExposure = 1.1;
  starField(1500, 190, .1, 2.4);
  const key = new THREE.DirectionalLight(0xffc890, 2.2); key.position.set(20, 30, 20); scene.add(key);
  add(scene, new THREE.CircleGeometry(120, 64).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: 0x3a1018, roughness: .5, metalness: .2 }), 0, -1, 0, 0);
  // giant tree
  const TRE = grp(scene); TRE.position.set(-8, -1, -22); add(TRE, new THREE.CylinderGeometry(.8, 1, 3, 10), mat(0x4a2a14), 0, 1.5, 0, 1);
  for (const [r, h, y] of [[7, 7, 6], [5.6, 6, 10], [4, 5, 13.5], [2.6, 4, 16.5]]) add(TRE, new THREE.ConeGeometry(r, h, 24), new THREE.MeshStandardMaterial({ color: 0x1a7a3a, roughness: .8 }), 0, y, 0, 1);
  const topStar = glowSprite(TRE, 0xffd95a, 5, 0, 19.2, 0); add(TRE, new THREE.OctahedronGeometry(.9), basic(0xffe080), 0, 19.2, 0, 0);
  const LIGHTS = []; const lc = [0xff4a4a, 0xffd95a, 0x5ab0ff, 0xff8ae0]; for (let i = 0; i < 90; i++) { const y = 3 + hash(i * 1.3) * 14, rr = 7 * (1 - (y - 3) / 16) + .3, a = hash(i * 2.9) * 2 * PI; const g = glowSprite(TRE, lc[i % 4], 1.1, Math.cos(a) * rr, y, Math.sin(a) * rr); LIGHTS.push(g) }
  // gifts
  const gcol = [0xd8283a, 0x2a6ad8, 0xffd95a, 0x2aa85a, 0xd84ab0]; for (let i = 0; i < 9; i++) { const s = 1.2 + hash(i * 3) * 1.6, x = -14 + hash(i * 5) * 14, z = -16 + hash(i * 7) * 8; const g = grp(scene); g.position.set(x, -1 + s / 2, z); g.rotation.y = hash(i) * PI; box(g, s, s, s, mat(gcol[i % 5]), 0, 0, 0); box(g, s * 1.02, s * 1.02, s * .18, mat(0xfff0c0), 0, 0, 0); box(g, s * .18, s * 1.02, s * 1.02, mat(0xfff0c0), 0, 0, 0) }
  // giant spinning record on a stand
  const REC = grp(scene); REC.position.set(12, 6, -24); const disc = grp(REC); disc.rotation.x = PI / 2 - .25;
  add(disc, new THREE.CylinderGeometry(7, 7, .25, 64), new THREE.MeshStandardMaterial({ color: 0x0c0c10, roughness: .25, metalness: .5 }), 0, 0, 0, 0); add(disc, new THREE.CylinderGeometry(2.4, 2.4, .27, 48), basic(0xd8283a), 0, 0, 0, 0);
  const shine = add(disc, new THREE.PlaneGeometry(6, .3).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .25 }), 3.5, .14, 0, 0);
  box(REC, .6, 8, .6, mat(0x8a6a40), 0, -3.5, -.8); glowSprite(REC, 0xff6a6a, 22, 0, 0, -1).material.opacity = .25;
  // podium "1"
  const POD = grp(scene); POD.position.set(2, -1, -12); const numT = tex(256, 256, (g, w, h) => { g.fillStyle = '#ffd95a'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a1a1a'; g.font = '900 200px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1', w / 2, h / 2 + 10) });
  add(POD, new THREE.BoxGeometry(4, 4, 4), new THREE.MeshStandardMaterial({ map: numT, roughness: .4, metalness: .3 }), 0, 2, 0, 1);
  // paper snow / confetti
  const SN = []; for (let i = 0; i < 120; i++) { const g = glowSprite(scene, i % 5 ? 0xffffff : 0xffd95a, .25 + hash(i) * .3, (hash(i * 3) - .5) * 60, hash(i * 5) * 30, -40 + hash(i * 7) * 50); g.material.opacity = .7; SN.push(g) }
  makePanel(V(0, 9.2, 7), 0, 4.2, 0xffc8a0, 0xff4a3a);
  function draw(t) {
    const gold = '#ffd95a', ic = '#ffc8a0', bgA = '#1a0410', bgB = '#3a0a1a', gr_ = 'rgba(255,200,160,.06)';
    const snow = n => { for (let i = 0; i < n; i++) { const y = (hash(i * 2.9) * 720 + t * (30 + hash(i) * 40)) % 720; circ(hash(i * 1.7) * 720 + Math.sin(t + i) * 8, y, 2 + hash(i) * 2.5, 'rgba(255,255,255,.7)') } };
    if (t < M.who) { bgS(t, bgA, bgB, gr_); snow(60); txt('LA CANCIÓN DEL', 360, 70, 50, '#fff'); txt('RÉCORD', 360, 140, 80, gold, { glow: '#ff9a00' }); vinyl2D(360, 390, 170, t); txt('1994', 360, 390, 52, '#fff') }
    else if (t < M.late) { bgS(t, bgA, bgB, gr_); snow(50); note2D(150, 210, .9); txt('ALL I WANT FOR', 430, 170, 44, '#fff'); txt('CHRISTMAS IS YOU', 430, 225, 44, '#fff'); txt('MARIAH CAREY · 1994', 360, 340, 38, ic);
      sg.globalAlpha = sr(t, Ln.m1.end - 3.0, Ln.m1.end - 2.4); clock2D(220, 520, 80, t * 6, gold); txt('CADA', 470, 490, 40, '#fff'); txt('DICIEMBRE', 470, 545, 52, gold); sg.globalAlpha = 1 }
    else if (t < M.stream) { bgS(t, bgA, bgB, gr_); txt('Nº 1 EN BILLBOARD', 360, 66, 52, '#fff'); const k = ss(ramp(t, M.late + 2.2, M.late + 4.6)); sg.strokeStyle = 'rgba(255,255,255,.4)'; sg.lineWidth = 6; sg.beginPath(); sg.moveTo(100, 300); sg.lineTo(620, 300); sg.stroke();
      circ(100, 300, 16, ic); txt('1994', 100, 250, 36, ic); const x = lerp(100, 620, k); sg.strokeStyle = gold; sg.lineWidth = 10; sg.beginPath(); sg.moveTo(100, 300); sg.lineTo(x, 300); sg.stroke(); circ(x, 300, 18, gold, gold); txt(String(Math.round(1994 + 25 * k)), x, 360, 40, gold);
      txt(Math.round(25 * k) + ' AÑOS', 360, 470, 84, '#fff'); stampMark('RECIÉN EN 2019', 360, 620, ramp(t, Ln.m2.end - 1.4, Ln.m2.end - .9), '#ff4a5a', -.06, 50) }
    else if (t < M.record) { bgS(t, bgA, bgB, gr_); txt('¿QUÉ CAMBIÓ?', 360, 66, 60, '#fff'); txt('STREAMING', 360, 150, 80, gold, { glow: '#ff9a00' }); const k = ramp(t, M.stream + 1.4, M.stream + 4);
      for (let i = 0; i < 24 * k; i++) play2D(90 + (i % 6) * 108, 270 + Math.floor(i / 6) * 100, 34, i % 3 ? '#d8283a' : '#2aa85a'); }
    else if (t < M.seven) { bgS(t, bgA, bgB, gr_); txt('SEMANAS EN EL Nº 1', 360, 66, 50, '#fff'); const k = ss(ramp(t, M.record + 3.0, M.record + 4.4)), k2 = ss(ramp(t, M.record + 6.0, M.record + 8.0));
      txt('OTRAS 2 CANCIONES', 90, 180, 30, ic, { a: 'left' }); bar(90, 200, 540, 40, 19 / 22 * k, '#8a6aff'); txt(String(Math.round(19 * k)), 630, 260, 30, '#fff', { a: 'right' });
      txt('ESTA', 90, 320, 30, gold, { a: 'left' }); bar(90, 340, 540, 40, 19 / 22 * k + 3 / 22 * k2, '#ffb040'); txt(String(Math.round(19 * k + 3 * k2)), 630, 400, 30, '#fff', { a: 'right' });
      stampMark('RÉCORD: 22', 360, 510, ramp(t, M.record + 8.0, M.record + 8.5), gold, -.06, 70); sg.globalAlpha = sr(t, Ln.m4.end - 2.0, Ln.m4.end - 1.4); txt('DESDE 1958', 360, 630, 44, ic); sg.globalAlpha = 1 }
    else if (t < M.plays) { bgS(t, bgA, bgB, gr_); snow(40); txt('7 NAVIDADES EN EL Nº 1', 360, 66, 48, '#fff'); for (let i = 0; i < 7; i++) { const k = ramp(t, M.seven + .4 + i * .25, M.seven + .7 + i * .25), x = 90 + (i % 4) * 180, y = 260 + Math.floor(i / 4) * 230 + (i >= 4 ? 0 : 0);
      sg.globalAlpha = k; tree2D(i >= 4 ? x + 90 : x, y, .55, t, 1); txt(String(2019 + i), i >= 4 ? x + 90 : x, y + 60, 30, gold); sg.globalAlpha = 1 } }
    else if (t < M.next) { bgS(t, bgA, bgB, gr_); txt('EN UNA SOLA SEMANA', 360, 66, 50, '#fff'); const k = ss(ramp(t, M.plays + 1.8, M.plays + 4.0)); txt('+' + fmt(43000000 * k), 360, 250, 92, gold, { glow: '#ff9a00' }); txt('REPRODUCCIONES', 360, 340, 44, '#fff');
      for (let i = 0; i < 5; i++) play2D(160 + i * 100, 450, 30, '#d8283a'); sg.globalAlpha = sr(t, Ln.m6.end - 1.8, Ln.m6.end - 1.2); pill('SOLO EN ESTADOS UNIDOS', 360, 600, '#2a3a8a', '#fff', 36); sg.globalAlpha = 1 }
    else { bgS(t, bgA, bgB, gr_); snow(80); txt('ESTE DICIEMBRE', 360, 66, 56, '#fff'); tree2D(240, 470, 1.1, t, 1); gift2D(470, 560, .9, '#2a6ad8'); gift2D(570, 580, .7, '#d8283a');
      sg.globalAlpha = sr(t, M.next + 2.2, M.next + 2.8); txt('¿8ª NAVIDAD', 500, 230, 52, gold, { glow: '#ff9a00' }); txt('EN EL Nº 1?', 500, 300, 52, gold, { glow: '#ff9a00' }); sg.globalAlpha = 1 }
    scanlines(.04); frameEdge('rgba(255,200,160,.6)');
  }
  const sc_ = [0, 6, -22];
  const K = autoK([[0, [10, 4, 8], sc_, 58], [M.title - .3, [-10, 5, 8], sc_, 60], [M.title + .9, [0, 7.9, 14.2], [0, 7.9, 7], 60]],
    [M.who, M.late, M.stream, M.record, M.seven, M.plays, M.next],
    [[[[2, 3, -6], [-8, 10, -22], 58], [[-16, 4, -4], [-8, 12, -22], 60], 2.4], null, [[[0, 7, -2], [12, 6, -24], 54], [[20, 8, -4], [12, 6, -24], 52], 2.4], null, [[[10, 4, 4], [0, 4, -16], 56], [[-8, 5, 4], [0, 5, -16], 56], 2.4], null, [[[-4, 2, -6], [-8, 14, -22], 62], [[4, 2.4, -6], [-8, 16, -22], 62], 2.4]],
    [[M.endcard, [-10, 5, 8], sc_, 58], [C.dur, [10, 5, 8], sc_, 58]]);
  frame = function (t) {
    disc.rotation.y = t * 2.2; LIGHTS.forEach((g, i) => g.material.opacity = .45 + .55 * (Math.sin(t * 4 + i * 1.7) > 0 ? 1 : .2)); topStar.material.opacity = .7 + .3 * Math.sin(t * 3);
    SN.forEach((g, i) => { g.position.y = 30 - ((t * (1.2 + hash(i) * .8) + hash(i * 5) * 30) % 31); g.position.x = (hash(i * 3) - .5) * 60 + Math.sin(t + i) * .6 });
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.who, 2.4], [M.stream, 2.4], [M.seven, 2.4], [M.next, 2.4]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .16 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .35);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .04, tint: 'rgba(255,120,90,.04)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.late, M.stream, M.record, M.seven, M.plays, M.next]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿CUÁL ES TU CANCIÓN<br>NAVIDEÑA FAVORITA?', qs: 80, cta: 'COMENTÁ ABAJO', nxt: 'Seguime para más <i>curiosidades</i>' } : null };
    overlay(t, O);
  };
}
run([null, frame, frame, frame]);
