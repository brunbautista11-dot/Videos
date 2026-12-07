// Virales 07/12/2026 — 3 shorts originales, todo dibujado por código (sin material de terceros, sin logos ni personas reales en imagen).
// p1: el candado de 400 años y su clave ANCE · p2: el pez blue sucker de 130 años · p3: 20 min de bici vs siesta tras una noche sin dormir
import { THREE, PART, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, sn, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, sph, glowSprite, grp, hemi, LI, path, evalPath, setCam, rig, init, overlay, run } from './core.js';
const P = PART;
const CFG = {
  1: { title: 'CERRADO<br>400 AÑOS', ts: 140, tag: 'MISTERIO<b>NAUFRAGIO 1583</b>', sub: 'Y LO ABRIERON', spk: { n: ['#ffb860', '', 0], q: ['#ffd95a', '', 0] } },
  2: { title: 'EL PEZ DE<br>130 AÑOS', ts: 140, tag: 'NATURALEZA<b>NUEVO ESTUDIO</b>', sub: 'Y SIGUE NADANDO', spk: { n: ['#7ad0ff', '', 0], q: ['#ffd95a', '', 0] } },
  3: { title: 'BICI O<br>SIESTA', ts: 160, tag: 'CIENCIA<b>TU CEREBRO</b>', sub: 'DESPUÉS DE UNA MALA NOCHE', spk: { n: ['#ff9a5a', '', 0], q: ['#ffd95a', '', 0] } },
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


// ---- helpers for today
function jupiter2D(x, y, r, t = 0) { sg.save(); sg.beginPath(); sg.arc(x, y, r, 0, 7); sg.clip(); const bands = ['#e8d8c0', '#c89a6a', '#f0e4cc', '#b8845a', '#e6d0b0', '#a87650', '#efe0c8', '#c09068']; for (let i = 0; i < 8; i++) { sg.fillStyle = bands[i]; sg.fillRect(x - r, y - r + i * r / 4, 2 * r, r / 4 + 1) } sg.fillStyle = '#c8603a'; sg.beginPath(); sg.ellipse(x + r * .3 + Math.sin(t * .3) * r * .05, y + r * .3, r * .2, r * .11, 0, 0, 7); sg.fill(); const gr = sg.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r * 1.05); gr.addColorStop(0, 'rgba(255,255,255,.15)'); gr.addColorStop(.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); sg.fillStyle = gr; sg.fillRect(x - r, y - r, 2 * r, 2 * r); sg.restore() }
function europa2D(x, y, r, t = 0) { const gr = sg.createRadialGradient(x - r * .3, y - r * .3, 2, x, y, r); gr.addColorStop(0, '#fbfaf4'); gr.addColorStop(.7, '#d8ccb4'); gr.addColorStop(1, '#8a7a68'); sg.save(); sg.shadowColor = '#cfe8ff'; sg.shadowBlur = r * .4; sg.fillStyle = gr; sg.beginPath(); sg.arc(x, y, r, 0, 7); sg.fill(); sg.restore(); sg.save(); sg.beginPath(); sg.arc(x, y, r, 0, 7); sg.clip(); sg.strokeStyle = 'rgba(150,80,50,.7)'; sg.lineWidth = Math.max(2, r * .025); for (let i = 0; i < 9; i++) { const a = hash(i * 3.1) * PI, ox = (hash(i * 5.3) - .5) * r, oy = (hash(i * 7.7) - .5) * r; sg.beginPath(); sg.moveTo(x + ox - Math.cos(a) * r * 1.2, y + oy - Math.sin(a) * r * 1.2); sg.quadraticCurveTo(x + ox + r * .2, y + oy - r * .1, x + ox + Math.cos(a) * r * 1.2, y + oy + Math.sin(a) * r * 1.2); sg.stroke() } sg.restore() }
function craft2D(x, y, s, t = 0, rot = 0) { sg.save(); sg.translate(x, y); sg.rotate(rot); sg.scale(s, s); for (const sx of [-1, 1]) { const gr = sg.createLinearGradient(0, -24, 0, 24); gr.addColorStop(0, '#2a4aa8'); gr.addColorStop(1, '#16246a'); sg.fillStyle = gr; sg.fillRect(sx > 0 ? 30 : -250, -24, 220, 48); sg.strokeStyle = 'rgba(160,200,255,.45)'; sg.lineWidth = 2; for (let i = 1; i < 5; i++) { const xx = (sx > 0 ? 30 : -250) + i * 44; sg.beginPath(); sg.moveTo(xx, -24); sg.lineTo(xx, 24); sg.stroke() } sg.beginPath(); sg.moveTo(sx > 0 ? 30 : -250, 0); sg.lineTo(sx > 0 ? 250 : -30, 0); sg.stroke() }
  sg.fillStyle = '#d8dce4'; sg.beginPath(); sg.roundRect(-32, -60, 64, 120, 10); sg.fill(); sg.fillStyle = '#e8c070'; sg.fillRect(-26, -10, 52, 40); sg.fillStyle = '#f4f6fa'; sg.beginPath(); sg.ellipse(0, -62, 46, 14, 0, 0, 7); sg.fill(); sg.restore() }
function lanes2D(x0, y0, w, h, n, col = '#1a7ad8') { sg.fillStyle = col; sg.fillRect(x0, y0, w, h); const lh = h / n; for (let i = 1; i < n; i++) { for (let k = 0; k < w; k += 18) { sg.fillStyle = (Math.floor(k / 18) % 3 == 0) ? '#ff3a4a' : (Math.floor(k / 18) % 3 == 1 ? '#fff' : '#2a5aff'); sg.beginPath(); sg.arc(x0 + k + 9, y0 + i * lh, 6, 0, 7); sg.fill() } } sg.fillStyle = 'rgba(0,30,80,.5)'; for (let i = 0; i < n; i++) sg.fillRect(x0 + 20, y0 + i * lh + lh / 2 - 3, w - 40, 6) }
function trail2D(x, y, len, col, k = 1) { if (k <= 0) return; const gr = sg.createLinearGradient(x - len * k, 0, x, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, col); sg.save(); sg.fillStyle = gr; sg.shadowColor = col; sg.shadowBlur = 20; sg.beginPath(); sg.roundRect(x - len * k, y - 10, len * k, 20, 10); sg.fill(); sg.restore(); circ(x, y, 14, '#fff', col) }
function wr2D(x, y, s = 1, col = '#ffd95a') { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = col; sg.shadowColor = col; sg.shadowBlur = 24; sg.beginPath(); sg.roundRect(-58, -36, 116, 72, 14); sg.fill(); sg.shadowBlur = 0; txt('WR', 0, 3, 52, '#1a1200'); sg.restore() }
function timer2D(x, y, s, str, col = '#ffd95a', bg = '#0a0f1c') { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = bg; sg.strokeStyle = col; sg.lineWidth = 5; sg.beginPath(); sg.roundRect(-230, -62, 460, 124, 18); sg.fill(); sg.stroke(); txt(str, 0, 6, 92, col, { glow: col, blur: 18 }); sg.restore() }
function mri2D(x, y, s, t = 0, on = 1) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#e8ecf2'; sg.beginPath(); sg.arc(0, 0, 150, 0, 7); sg.fill(); sg.fillStyle = '#1a1e2a'; sg.beginPath(); sg.arc(0, 0, 82, 0, 7); sg.fill(); sg.strokeStyle = `rgba(90,220,255,${.4 + .4 * on * Math.abs(Math.sin(t * 3))})`; sg.lineWidth = 8; sg.beginPath(); sg.arc(0, 0, 116, 0, 7); sg.stroke(); sg.fillStyle = '#c8ccd4'; sg.fillRect(-230, 40, 460, 30); sg.fillStyle = '#9aa0aa'; sg.fillRect(-180, 70, 30, 80); sg.fillRect(150, 70, 30, 80); sg.restore() }
function joy2D(x, y, s, t = 0, ang = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#2a2e3a'; sg.beginPath(); sg.roundRect(-90, 10, 180, 60, 20); sg.fill(); sg.save(); sg.rotate(ang); sg.fillStyle = '#5a5e6a'; sg.fillRect(-10, -90, 20, 100); circ(0, -96, 30, '#ff4a6a', '#ff4a6a'); sg.restore(); circ(56, 40, 12, '#5ad8ff'); circ(-56, 40, 12, '#ffd95a'); sg.restore() }
function arena2D(x, y, w, h, t, px, py, col = '#5affd0') { sg.save(); sg.fillStyle = '#0a1020'; sg.fillRect(x, y, w, h); sg.strokeStyle = 'rgba(90,255,208,.25)'; sg.lineWidth = 2; for (let i = 0; i <= 8; i++) { sg.beginPath(); sg.moveTo(x + i * w / 8, y); sg.lineTo(x + i * w / 8, y + h); sg.stroke(); sg.beginPath(); sg.moveTo(x, y + i * h / 8); sg.lineTo(x + w, y + i * h / 8); sg.stroke() } sg.strokeStyle = col; sg.lineWidth = 6; sg.strokeRect(x, y, w, h); circ(x + px * w, y + py * h, 20, '#fff', col); sg.restore() }
function waveSig(x0, y, w, t, col, amp = 30, f = 1) { sg.save(); sg.strokeStyle = col; sg.lineWidth = 5; sg.shadowColor = col; sg.shadowBlur = 14; sg.beginPath(); for (let i = 0; i <= 60; i++) { const xx = x0 + i * w / 60, yy = y + Math.sin(i * .5 * f + t * 5) * amp * (.5 + .5 * Math.sin(i * .21 + t)); i ? sg.lineTo(xx, yy) : sg.moveTo(xx, yy) } sg.stroke(); sg.restore() }

// ---- helpers for today
function gor2D(x, y, s, pose = 'stand', t = 0, col = '#2a2a32', face = '#6a6570') { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = col; sg.shadowColor = 'rgba(210,255,190,.95)'; sg.shadowBlur = 22;
  if (pose == 'four') {
    for (const [lx, w] of [[-60, 30], [-30, 30], [40, 34], [70, 34]]) { sg.beginPath(); sg.roundRect(lx - w / 2, -60, w, 60, 12); sg.fill() }
    sg.beginPath(); sg.ellipse(0, -80, 100, 52, -.12, 0, 7); sg.fill(); sg.beginPath(); sg.ellipse(-40, -110, 60, 40, 0, 0, 7); sg.fill();
    sg.beginPath(); sg.arc(98, -92, 32, 0, 7); sg.fill(); sg.shadowBlur = 0; sg.fillStyle = face; sg.beginPath(); sg.ellipse(110, -86, 18, 16, 0, 0, 7); sg.fill(); circ(106, -100, 4, '#111');
  } else {
    const up = pose == 'reach' ? 1 : 0;
    sg.beginPath(); sg.roundRect(-38, -80, 30, 80, 12); sg.fill(); sg.beginPath(); sg.roundRect(8, -80, 30, 80, 12); sg.fill();
    sg.beginPath(); sg.ellipse(0, -140, 58, 82, 0, 0, 7); sg.fill(); sg.beginPath(); sg.ellipse(0, -205, 66, 34, 0, 0, 7); sg.fill();
    sg.lineCap = 'round'; sg.strokeStyle = col; sg.lineWidth = 30;
    sg.beginPath(); sg.moveTo(-50, -200); sg.lineTo(-74, -120); sg.lineTo(-70, -50); sg.stroke();
    sg.beginPath(); sg.moveTo(50, -200); if (up) { sg.lineTo(70, -280); sg.lineTo(80, -360 + Math.sin(t * 6) * 6) } else { sg.lineTo(74, -120); sg.lineTo(70, -50) } sg.stroke(); sg.lineCap = 'butt';
    sg.beginPath(); sg.arc(0, -250, 34, 0, 7); sg.fill(); sg.beginPath(); sg.ellipse(0, -276, 24, 18, 0, 0, 7); sg.fill(); sg.shadowBlur = 0;
    sg.fillStyle = face; sg.beginPath(); sg.ellipse(0, -240, 22, 20, 0, 0, 7); sg.fill(); circ(-9, -254, 4, '#111'); circ(9, -254, 4, '#111');
  } sg.restore() }
function leafTree2D(x, y, s, t = 0, col = '#5a9a3a', fl = '#f0c030') { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#6a4a2a'; sg.beginPath(); sg.moveTo(-26, 0); sg.lineTo(-14, -260); sg.lineTo(14, -260); sg.lineTo(26, 0); sg.fill();
  sg.strokeStyle = '#6a4a2a'; sg.lineWidth = 14; sg.lineCap = 'round'; sg.beginPath(); sg.moveTo(0, -200); sg.lineTo(110, -280); sg.moveTo(0, -230); sg.lineTo(-100, -300); sg.stroke(); sg.lineCap = 'butt';
  for (let i = 0; i < 14; i++) { const a = hash(i * 3) * 7, r = 60 + hash(i * 5) * 90; circ(Math.cos(a) * r * 1.3, -330 + Math.sin(a) * r * .6, 60 + hash(i) * 30, i % 3 ? col : '#4a8a30') }
  for (let i = 0; i < 18; i++) circ((hash(i * 7) - .5) * 280, -330 + (hash(i * 9) - .5) * 140, 7, fl); sg.restore() }
function fence2D(x, y, w, h, t, on = 1) { for (let i = 0; i <= 5; i++) { sg.fillStyle = '#8a8a90'; sg.fillRect(x + i * w / 5 - 5, y - h, 10, h) }
  for (let k = 0; k < 3; k++) { const yy = y - h * (.3 + k * .3); sg.strokeStyle = on ? `rgba(255,230,80,${.6 + .4 * Math.abs(Math.sin(t * 9 + k))})` : '#aaa'; sg.shadowColor = '#ffe050'; sg.shadowBlur = on ? 18 : 0; sg.lineWidth = 4; sg.beginPath(); sg.moveTo(x, yy); sg.lineTo(x + w, yy); sg.stroke() } sg.shadowBlur = 0 }
function gorilla3D(par, col = 0x26262c) { const g = grp(par); const m = new THREE.MeshStandardMaterial({ color: col, roughness: .95 }), fm = new THREE.MeshStandardMaterial({ color: 0x4a4650, roughness: .8 });
  const body = sph(g, 1, m, 0, 0, 0); body.scale.set(.75, .95, .6);
  const chest = sph(g, 1, m, 0, .55, .08); chest.scale.set(.85, .55, .6);
  const head = grp(g); head.position.set(0, 1.25, .15); sph(head, .38, m, 0, 0, 0); const cr = sph(head, .3, m, 0, .22, -.05); cr.scale.set(1, .9, 1.2); const fc = sph(head, .26, fm, 0, -.04, .22); fc.scale.set(1, .9, .6);
  sph(head, .05, basic(0x111111), -.1, .05, .38); sph(head, .05, basic(0x111111), .1, .05, .38);
  const arm = (sx) => { const a = grp(g); a.position.set(sx * .72, .75, 0); const u = add(a, new THREE.CapsuleGeometry(.2, .9, 4, 8), m, 0, -.55, 0, 1); return a };
  const leg = (sx) => { const a = grp(g); a.position.set(sx * .35, -.7, 0); add(a, new THREE.CapsuleGeometry(.22, .5, 4, 8), m, 0, -.35, 0, 1); return a };
  return { g, head, aL: arm(-1), aR: arm(1), lL: leg(-1), lR: leg(1) } }


// ---- helpers for today
function xtree2D(x, y, s, t = 0, lit = 1, col = '#2a8a4a') { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#6a4424'; sg.fillRect(-12, -10, 24, 30);
  for (let k = 0; k < 3; k++) { const w = 90 - k * 22, yy = -10 - k * 50; sg.fillStyle = k % 2 ? '#2f9a52' : col; sg.beginPath(); sg.moveTo(-w, yy); sg.lineTo(0, yy - 90); sg.lineTo(w, yy); sg.closePath(); sg.fill() }
  star(0, -168, 20, '#ffd95a'); if (lit) { const cols = ['#ff4a4a', '#ffd95a', '#5ac8ff', '#ff8ae0', '#fff']; for (let i = 0; i < 10; i++) { const yy = -30 - hash(i * 3.1) * 120, w = (90 - (-yy - 10) * .45) * .8; circ((hash(i * 7.7) - .5) * 2 * w, yy, 7, cols[i % 5], (Math.sin(t * 4 + i) > 0) ? cols[i % 5] : null) } } sg.restore() }
function house2D(x, y, s, col = '#c84a3a') { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#f0e6d8'; sg.fillRect(-110, -120, 220, 120); sg.fillStyle = col; sg.beginPath(); sg.moveTo(-135, -115); sg.lineTo(0, -210); sg.lineTo(135, -115); sg.closePath(); sg.fill();
  sg.fillStyle = '#ffd27a'; for (const wx of [-70, 40]) sg.fillRect(wx, -95, 40, 40); sg.fillStyle = '#6a3a22'; sg.fillRect(-15, -60, 34, 60); sg.restore() }
function globe2D(x, y, r, t, k = 0) { circ(x, y, r, '#1a2a6a', '#5a7aff'); sg.save(); sg.beginPath(); sg.arc(x, y, r, 0, 7); sg.clip(); sg.strokeStyle = 'rgba(160,190,255,.35)'; sg.lineWidth = 3;
  for (let i = -2; i <= 2; i++) { sg.beginPath(); sg.ellipse(x + Math.sin(t * .4) * 10, y, Math.abs(r * Math.cos(i * .5 + t * .3)), r, 0, 0, 7); sg.stroke(); sg.beginPath(); sg.moveTo(x - r, y + i * r * .38); sg.lineTo(x + r, y + i * r * .38); sg.stroke() }
  sg.fillStyle = '#3a6a9a'; for (const [a, b, c] of [[-.35, -.25, .32], [.3, .1, .28], [.05, .5, .2], [-.2, .35, .16]]) { sg.beginPath(); sg.ellipse(x + a * r, y + b * r, c * r, c * r * .7, a, 0, 7); sg.fill() } sg.restore();
  for (let i = 0; i < Math.floor(21 * k); i++) { const a = hash(i * 4.1) * 7, rr = r * .85 * Math.sqrt(hash(i * 2.9)); circ(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 9, '#ff7af0', '#ff3ae0') } }
function xvinyl2D(x, y, r, t, lab = '#ff7af0') { circ(x, y, r, '#0c0c12', 'rgba(255,122,240,.5)'); sg.strokeStyle = 'rgba(255,255,255,.08)'; sg.lineWidth = 2; for (let rr = r * .4; rr < r * .97; rr += 6) { sg.beginPath(); sg.arc(x, y, rr, 0, 7); sg.stroke() }
  const a = t * 2; sg.strokeStyle = 'rgba(255,255,255,.35)'; sg.lineWidth = 12; sg.beginPath(); sg.arc(x, y, r * .75, a, a + .4); sg.stroke(); circ(x, y, r * .34, lab); circ(x, y, 8, '#000') }
function eqBars2D(x, y, w, h, t, n = 16, col = '#ff7af0') { for (let i = 0; i < n; i++) { const v = .25 + .75 * Math.abs(Math.sin(t * (3 + hash(i) * 4) + i)); sg.fillStyle = i % 2 ? col : '#7a9aff'; sg.fillRect(x + i * w / n + 3, y - h * v, w / n - 6, h * v) } }
function warn2D(x, y, s, col = '#ffc030') { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = col; sg.beginPath(); sg.moveTo(0, -80); sg.lineTo(90, 70); sg.lineTo(-90, 70); sg.closePath(); sg.fill(); sg.fillStyle = '#1a1206'; sg.fillRect(-9, -30, 18, 60); sg.beginPath(); sg.arc(0, 50, 11, 0, 7); sg.fill(); sg.restore() }
function merc2D(x, y, r, core = 0) { const gr = sg.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); gr.addColorStop(0, '#d8cfc4'); gr.addColorStop(1, '#6a625a'); sg.fillStyle = gr; sg.beginPath(); sg.arc(x, y, r, 0, 7); sg.fill();
  sg.fillStyle = 'rgba(60,55,50,.45)'; for (let i = 0; i < 14; i++) { const a = hash(i * 3.3) * 7, rr = r * .8 * Math.sqrt(hash(i * 5.7)); sg.beginPath(); sg.arc(x + Math.cos(a) * rr, y + Math.sin(a) * rr, r * (.04 + hash(i * 1.9) * .09), 0, 7); sg.fill() }
  if (core > 0) { sg.save(); sg.globalAlpha = cl(core); circ(x, y, r * .97, '#3a2a1a'); circ(x, y, r * .85 * ss(cl(core)), '#ff8a3a', '#ff6a1a'); circ(x, y, r * .5 * ss(cl(core)), '#ffc070'); sg.restore() } }
function xsun2D(x, y, r, t) { const gr = sg.createRadialGradient(x, y, r * .2, x, y, r * 1.8); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(.4, 'rgba(255,190,80,.9)'); gr.addColorStop(1, 'rgba(255,120,20,0)'); sg.fillStyle = gr; sg.beginPath(); sg.arc(x, y, r * 1.8, 0, 7); sg.fill(); circ(x, y, r, '#fff4c0', '#ffb030') }
function count(t, a, b, v) { return Math.round(v * ss(ramp(t, a, b))) }
function sprite2(col, s, x, y, z, op = .6) { const g = glowSprite(scene, col, s, x, y, z); g.material.opacity = op; return g }

// ---- helpers for 07/12
function lock2D(x, y, s, open = 0, letters = 'ANCE', glow = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s);
  sg.strokeStyle = '#c8a040'; sg.lineWidth = 26; sg.lineCap = 'round'; const lift = open * 60; sg.beginPath(); sg.moveTo(-90, -40 - lift); sg.lineTo(-90, -120 - lift); sg.arc(0, -120 - lift, 90, PI, 0); sg.lineTo(90, -40 - lift * (open > .5 ? 1 : 1)); sg.stroke(); sg.lineCap = 'butt';
  const gr = sg.createLinearGradient(0, -60, 0, 120); gr.addColorStop(0, '#f0c860'); gr.addColorStop(1, '#8a5a1a'); sg.fillStyle = gr; if (glow) { sg.shadowColor = '#ffd060'; sg.shadowBlur = 40 * glow } sg.beginPath(); sg.roundRect(-170, -60, 340, 180, 30); sg.fill(); sg.shadowBlur = 0;
  for (let i = 0; i < 4; i++) { const xx = -120 + i * 80; sg.fillStyle = '#2a1a08'; sg.beginPath(); sg.roundRect(xx - 32, -10, 64, 90, 10); sg.fill(); sg.fillStyle = '#f8e8c0'; sg.beginPath(); sg.roundRect(xx - 26, -4, 52, 78, 8); sg.fill(); txt(letters[i] || '', xx, 36, 52, '#3a2408') }
  sg.restore() }
function detector2D(x, y, s, t = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.rotate(-.5 + Math.sin(t * 2) * .15); sg.strokeStyle = '#d8dce4'; sg.lineWidth = 10; sg.beginPath(); sg.moveTo(0, -160); sg.lineTo(0, 120); sg.stroke(); sg.fillStyle = '#2a2a30'; sg.fillRect(-14, -120, 28, 50);
  sg.strokeStyle = '#ffd95a'; sg.lineWidth = 9; sg.beginPath(); sg.ellipse(0, 140, 60, 20, 0, 0, 7); sg.stroke(); sg.restore() }
function shipB2D(x, y, s, t = 0, tilt = 0) { sg.save(); sg.translate(x, y); sg.rotate(Math.sin(t * 1.6) * .08 + tilt); sg.scale(s, s); sg.fillStyle = '#5a3a1e'; sg.beginPath(); sg.moveTo(-170, -10); sg.lineTo(170, -30); sg.lineTo(120, 50); sg.lineTo(-130, 50); sg.closePath(); sg.fill(); sg.fillStyle = '#7a4a26'; sg.fillRect(-150, -30, 80, 22);
  sg.strokeStyle = '#3a2a1a'; sg.lineWidth = 8; for (const mx of [-60, 50]) { sg.beginPath(); sg.moveTo(mx, -15); sg.lineTo(mx, -230); sg.stroke() } sg.fillStyle = '#efe4cc'; for (const [mx, h] of [[-60, 1], [50, .85]]) { sg.beginPath(); sg.moveTo(mx + 6, -220 * h); sg.quadraticCurveTo(mx + 90, -150 * h, mx + 6, -40); sg.fill() } sg.restore() }
function waves2D(y, t, col = '#1a4a6a', amp = 18) { sg.fillStyle = col; sg.beginPath(); sg.moveTo(0, 720); for (let x = 0; x <= 720; x += 12) sg.lineTo(x, y + Math.sin(x * .03 + t * 2.4) * amp + Math.sin(x * .07 - t * 1.6) * amp * .4); sg.lineTo(720, 720); sg.closePath(); sg.fill() }
function lightning(x, y, k) { if (k <= 0) return; sg.save(); sg.globalAlpha = k; sg.strokeStyle = '#eaf4ff'; sg.shadowColor = '#9ad0ff'; sg.shadowBlur = 30; sg.lineWidth = 7; sg.beginPath(); sg.moveTo(x, y); sg.lineTo(x - 30, y + 90); sg.lineTo(x + 10, y + 100); sg.lineTo(x - 20, y + 200); sg.stroke(); sg.restore() }
function museum2D(x, y, s) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#e8e2d4'; sg.beginPath(); sg.moveTo(-160, -60); sg.lineTo(0, -140); sg.lineTo(160, -60); sg.closePath(); sg.fill(); sg.fillRect(-170, -60, 340, 22); for (let i = 0; i < 5; i++) sg.fillRect(-140 + i * 66, -30, 24, 130); sg.fillRect(-180, 100, 360, 26); sg.restore() }
function fish2D(x, y, s, t = 0, col = '#4a6a9a', dir = 1) { sg.save(); sg.translate(x, y); sg.scale(s * dir, s); const w = Math.sin(t * 6) * .25; const gr = sg.createLinearGradient(0, -50, 0, 50); gr.addColorStop(0, '#2a3a5a'); gr.addColorStop(.5, col); gr.addColorStop(1, '#b8c8dc'); sg.fillStyle = gr;
  sg.beginPath(); sg.moveTo(140, 0); sg.quadraticCurveTo(80, -48, -60, -30); sg.quadraticCurveTo(-120, -14, -130, 0); sg.quadraticCurveTo(-120, 14, -60, 26); sg.quadraticCurveTo(80, 44, 140, 0); sg.fill();
  sg.save(); sg.translate(-128, 0); sg.rotate(w); sg.beginPath(); sg.moveTo(0, 0); sg.lineTo(-60, -46); sg.lineTo(-44, 0); sg.lineTo(-60, 46); sg.closePath(); sg.fill(); sg.restore();
  sg.fillStyle = '#2a3a5a'; sg.beginPath(); sg.moveTo(-10, -34); sg.quadraticCurveTo(40, -110, 70, -38); sg.closePath(); sg.fill(); circ(108, -8, 7, '#0a0a10'); circ(110, -10, 2.5, '#fff'); sg.restore() }
function otolith2D(x, y, r, n, t = 0) { sg.save(); sg.translate(x, y); const gr = sg.createRadialGradient(0, 0, 4, 0, 0, r); gr.addColorStop(0, '#fff6e0'); gr.addColorStop(1, '#c8b08a'); sg.fillStyle = gr; sg.beginPath(); sg.ellipse(0, 0, r, r * .62, 0, 0, 7); sg.fill();
  sg.strokeStyle = 'rgba(110,80,40,.6)'; sg.lineWidth = 2; for (let i = 1; i <= n; i++) { const k = i / (n + 1); sg.beginPath(); sg.ellipse(0, 0, r * k, r * .62 * k, 0, 0, 7); sg.stroke() } sg.restore() }
function dam2D(x, y, s, t = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#9aa0a8'; sg.beginPath(); sg.moveTo(-200, -120); sg.lineTo(200, -120); sg.lineTo(230, 100); sg.lineTo(-230, 100); sg.closePath(); sg.fill(); sg.fillStyle = '#7a8088'; for (let i = 0; i < 5; i++) sg.fillRect(-150 + i * 75, -100, 20, 190);
  sg.fillStyle = 'rgba(140,200,255,.8)'; for (let i = 0; i < 3; i++) { const xx = -80 + i * 80; sg.fillRect(xx, 100, 26, 40 + 10 * Math.sin(t * 8 + i)) } sg.restore() }
function atom2D(x, y, r, t, col = '#ffd95a') { sg.save(); sg.translate(x, y); sg.strokeStyle = col; sg.lineWidth = 6; for (let i = 0; i < 3; i++) { sg.save(); sg.rotate(i * PI / 3 + t * .4); sg.beginPath(); sg.ellipse(0, 0, r, r * .35, 0, 0, 7); sg.stroke(); sg.restore() } circ(0, 0, r * .16, col, col); sg.restore() }
function car2D(x, y, s, col = '#5a6a7a') { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = col; sg.beginPath(); sg.roundRect(-110, -40, 220, 50, 14); sg.fill(); sg.beginPath(); sg.roundRect(-60, -80, 110, 50, 14); sg.fill(); circ(-60, 14, 24, '#1a1a1a'); circ(60, 14, 24, '#1a1a1a'); sg.restore() }
function bike2D(x, y, s, t = 0, pedal = 1, col = '#ff7a3a') { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#3a3a44'; sg.fillRect(-120, 90, 240, 18); sg.strokeStyle = col; sg.lineWidth = 14; sg.lineCap = 'round';
  sg.beginPath(); sg.moveTo(-80, 90); sg.lineTo(-40, -40); sg.lineTo(70, -40); sg.lineTo(90, 90); sg.moveTo(-40, -40); sg.lineTo(10, 40); sg.lineTo(70, -40); sg.moveTo(70, -40); sg.lineTo(80, -90); sg.lineTo(120, -96); sg.stroke(); sg.fillStyle = '#2a2a30'; sg.beginPath(); sg.ellipse(-46, -52, 40, 12, 0, 0, 7); sg.fill();
  circ(10, 40, 46, 'rgba(255,255,255,.12)'); const a = t * 6 * pedal; sg.strokeStyle = '#e8e8f0'; sg.lineWidth = 8; for (const k of [0, PI]) { sg.beginPath(); sg.moveTo(10, 40); sg.lineTo(10 + Math.cos(a + k) * 40, 40 + Math.sin(a + k) * 40); sg.stroke() } sg.lineCap = 'butt'; sg.restore() }
function bed2D(x, y, s, t = 0, z = 1) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#7a5a3a'; sg.fillRect(-150, -60, 22, 160); sg.fillRect(130, 0, 20, 100); sg.fillStyle = '#e8ecf4'; sg.beginPath(); sg.roundRect(-128, 0, 270, 50, 12); sg.fill(); sg.fillStyle = '#5a7ad8'; sg.beginPath(); sg.roundRect(-40, -14, 182, 60, 14); sg.fill(); sg.fillStyle = '#fff'; sg.beginPath(); sg.roundRect(-120, -24, 76, 36, 14); sg.fill();
  if (z) { for (let i = 0; i < 3; i++) { const w = (t * .5 + i / 3) % 1; sg.globalAlpha = (1 - w) * z; txt('Z', -60 + w * 90, -60 - w * 120, 30 + w * 30, '#9ad0ff'); } sg.globalAlpha = 1 } sg.restore() }
function brainB2D(x, y, r, t, c1 = '#ff9ab8', c2 = '#ff6a9a') { sg.save(); sg.translate(x, y); circ(0, 0, r, c1, c2); sg.strokeStyle = 'rgba(160,40,80,.55)'; sg.lineWidth = r * .06; sg.lineCap = 'round';
  for (let i = 0; i < 7; i++) { sg.beginPath(); const yy = -r * .7 + i * r * .23; for (let k = 0; k <= 12; k++) { const xx = -r * .85 + k * r * .14; sg.lineTo(xx * Math.sqrt(1 - (yy / r) ** 2), yy + Math.sin(k * 1.4 + i) * r * .07) } sg.stroke() }
  sg.beginPath(); sg.moveTo(0, -r); sg.lineTo(0, r); sg.stroke(); sg.lineCap = 'butt'; sg.restore() }
function imgTile(x, y, w, i) { const c = ['#ff7a5a', '#5ac8ff', '#ffd95a', '#7aff9a', '#c89aff'][i % 5]; sg.fillStyle = c; sg.fillRect(x, y, w, w); sg.fillStyle = 'rgba(0,0,0,.25)'; sg.beginPath(); sg.moveTo(x, y + w); sg.lineTo(x + w * .4, y + w * .45); sg.lineTo(x + w * .7, y + w * .7); sg.lineTo(x + w, y + w * .4); sg.lineTo(x + w, y + w); sg.fill() }

// ==================================================================================== PART 1 — EL CANDADO (playa de Gales al atardecer tras la tormenta, candado de bronce gigante con 4 ruedas de letras)
if (P == 1) {
  scene.background = new THREE.Color(0x2a1a2a); scene.fog = new THREE.Fog(0x5a3a4a, 40, 140); hemi.color.setHex(0xffc8a0); hemi.groundColor.setHex(0x3a2a3a); hemi.intensity = 1.25; R.toneMappingExposure = 1.25;
  skyDome('#1a1a3a', '#a04a5a', '#ffb060', 160);
  const sunS = sprite2(0xffb050, 70, -10, 14, -120, .9); sprite2(0xfff0c0, 18, -10, 14, -119, 1.0);
  const sunL = new THREE.DirectionalLight(0xffc080, 2.2); sunL.position.set(-10, 14, -40); sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); Object.assign(sunL.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 }); scene.add(sunL);
  const frontL = new THREE.DirectionalLight(0xffe0c8, 1.1); frontL.position.set(10, 12, 30); scene.add(frontL);
  const sandT = tex(512, 512, (g, w, h) => { g.fillStyle = '#c8a878'; g.fillRect(0, 0, w, h); blot(g, w, h, 50, .2, '150,120,80', 70); speck(g, w, h, 4000, .25, '90,70,50') }, 12, 12);
  add(scene, new THREE.PlaneGeometry(300, 300).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: sandT, roughness: .95 }), 0, 0, 0, 2);
  const SEA = seaPlane(0x2a5a7a, .85, 300, 100); SEA.m.position.set(0, .15, -175);
  // old wreck ribs sticking out of the sand
  const wood = new THREE.MeshStandardMaterial({ color: 0x4a3420, roughness: .95 });
  for (let i = 0; i < 7; i++) { const r = add(scene, new THREE.TorusGeometry(3.2, .22, 6, 16, PI * .8), wood, -18 + i * 1.8, 0, -26 - i * .3, 1); r.rotation.y = PI / 2; r.rotation.z = PI * .1 }
  box(scene, 13, .4, .5, wood, -12.6, .2, -27, 1);
  for (let i = 0; i < 10; i++) { const rk = add(scene, rockGeo(i), new THREE.MeshStandardMaterial({ color: 0x5a5048, roughness: 1 }), 12 + hash(i * 3) * 16, .3, -20 - hash(i * 7) * 20, 1); rk.scale.setScalar(.8 + hash(i) * 1.6) }
  // the giant combination lock (brass), 4 rotating letter rings
  const brass = new THREE.MeshStandardMaterial({ color: 0xc89a40, metalness: .85, roughness: .32 });
  const LK = grp(scene); LK.position.set(0, 3.2, -10);
  const bodyC = add(LK, new THREE.CylinderGeometry(1.9, 1.9, 10, 40), brass, 0, 0, 0, 1); bodyC.rotation.z = PI / 2;
  for (const sx of [-1, 1]) { const cap = add(LK, new THREE.CylinderGeometry(2.1, 2.1, .5, 40), brass, sx * 5.2, 0, 0, 1); cap.rotation.z = PI / 2 }
  const RINGS = ['ANCEXQ', 'MNOPRS', 'BCDFGH', 'EIKLTV'], TGT = [0, 1, 1, 0]; const DIAL = [];
  RINGS.forEach((lt, i) => { const tx = tex(768, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8a5a1a'); gr.addColorStop(.5, '#e8c060'); gr.addColorStop(1, '#8a5a1a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 6; k++) { const cx = (k + .5) * w / 6; g.fillStyle = 'rgba(40,20,0,.35)'; g.fillRect(k * w / 6, 0, 4, h); g.save(); g.translate(cx, h / 2); g.rotate(PI / 2); g.font = '900 96px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a1404'; g.fillText(lt[k], 0, 4); g.restore() } });
    tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping;
    const pg = grp(LK); pg.rotation.order = 'ZYX'; pg.position.x = -3.3 + i * 2.2; pg.rotation.z = PI / 2;
    const d = add(pg, new THREE.CylinderGeometry(2.25, 2.25, 1.8, 48, 1, true), new THREE.MeshStandardMaterial({ map: tx, metalness: .55, roughness: .4 }), 0, 0, 0, 1);
    for (const sy of [-1, 1]) add(pg, new THREE.TorusGeometry(2.25, .1, 8, 48), brass, 0, sy * .9, 0, 0).rotation.x = PI / 2;
    DIAL.push({ d, i, tg: -(TGT[i] + .5) / 6 * 2 * PI + (lt.indexOf('ANCE'[i]) - TGT[i]) * 0 });
  });
  // fix targets: index of the letter in each ring
  DIAL.forEach((o, i) => { const k = RINGS[i].indexOf('ANCE'[i]); o.tg = -(k + .5) / 6 * 2 * PI });
  const SH = grp(LK); const shk = add(SH, new THREE.TorusGeometry(3.0, .45, 16, 40, PI), new THREE.MeshStandardMaterial({ color: 0xd8dce4, metalness: .9, roughness: .25 }), 0, 1.8, 0, 1);
  for (const sx of [-3, 3]) add(SH, new THREE.CylinderGeometry(.45, .45, 1.8, 16), shk.material, sx, .9, 0, 1);
  const lkGlow = sprite2(0xffc060, 22, 0, 3, -12, 0);
  // seagull-free sky: drifting clouds
  const clT = tex(256, 128, (g, w, h) => { blot(g, w, h, 14, .7, '255,210,200', 40) }); const CL = []; for (let i = 0; i < 8; i++) { const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: clT, transparent: true, depthWrite: false, fog: false, opacity: .55 })); c.scale.set(40, 14, 1); c.position.set(-80 + i * 22, 30 + hash(i) * 20, -110); scene.add(c); CL.push(c) }
  makePanel(V(0, 9.4, 7), 0, 4.2, 0xffc060, 0xff8a3a);
  function draw(t) {
    const gold = '#ffd95a', am = '#ffb860', cy = '#7ad0ff', bgA = '#1a0e1a', bgB = '#3a1e22', gr_ = 'rgba(255,184,96,.05)';
    bgS(t, bgA, bgB, gr_);
    if (t < M.who) { txt('+' + count(t, .2, 2.6, 400) + ' AÑOS', 360, 100, 104, gold, { glow: '#ff9a00' }); txt('CERRADO', 360, 200, 56, '#fff'); lock2D(360, 500, 1.15, 0, '????', .5 + .5 * Math.sin(t * 4)) }
    else if (t < M.ship) { txt('1999', 360, 90, 110, gold, { glow: '#ff9a00' }); waves2D(560, t, '#1a4a6a', 12); sg.fillStyle = '#c8a878'; sg.fillRect(0, 590, 720, 130); detector2D(250, 420, .9, t); for (let i = 0; i < 3; i++) { const w = (t * .8 + i / 3) % 1; sg.globalAlpha = 1 - w; sg.strokeStyle = gold; sg.lineWidth = 5; sg.beginPath(); sg.arc(440, 600, 20 + w * 90, PI, 0); sg.stroke() } sg.globalAlpha = 1;
      sg.globalAlpha = sr(t, M.who + 2.8, M.who + 3.4); pill('PLAYA MARGAM, GALES', 360, 230, '#6a2a1a', '#fff', 40); sg.globalAlpha = 1 }
    else if (t < M.dials) { const fl = Math.max(0, Math.sin(t * 7)) * win(t, M.ship + 1.2, M.ship + 2.6, .1, .3); sg.fillStyle = `rgba(200,220,255,${fl * .25})`; sg.fillRect(0, 0, 720, 720); lightning(520, 120, fl);
      txt('NAUFRAGIO', 360, 80, 66, '#fff'); shipB2D(360, 440, .8, t, ramp(t, Ln.e2.end - 2.0, Ln.e2.end) * .35); waves2D(470, t, '#1a3a5a', 22); waves2D(520, t + 1, '#0e2a44', 16);
      sg.globalAlpha = sr(t, M.ship + 1.4, M.ship + 2.0); txt('«ANN FRANCIS»', 360, 170, 50, am); sg.globalAlpha = sr(t, Ln.e2.end - 1.4, Ln.e2.end - .8); pill('AÑO 1583', 360, 640, '#8a2a1a', '#fff', 54); sg.globalAlpha = 1 }
    else if (t < M.ct) { txt('4 RUEDAS × 6 LETRAS', 360, 80, 50, '#fff'); const sp = t < M.dials + 3.6; const L4 = sp ? [0, 1, 2, 3].map(i => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(hash(Math.floor(t * 10) + i * 7) * 26)]).join('') : '????'; lock2D(360, 300, .9, 0, L4);
      sg.globalAlpha = sr(t, M.dials + 3.6, M.dials + 4.2); txt(fmt(count(t, M.dials + 3.8, Ln.e3.end - 1.0, 1296)), 360, 520, 110, gold, { glow: '#ff9a00' }); txt('COMBINACIONES', 360, 610, 40, '#fff'); sg.globalAlpha = 1;
      stampMark('SOLO 1 ABRE', 360, 470, ramp(t, Ln.e3.end - .7, Ln.e3.end - .2), '#ff3a4a', -.12, 54) }
    else if (t < M.scans) { txt('MICROTOMÓGRAFO', 360, 80, 56, cy, { glow: '#2a9aff' }); sg.save(); sg.globalAlpha = .9; lock2D(360, 360, .9, 0, '    '); sg.restore(); const sy = 200 + ((t - M.ct) * 140) % 330; sg.fillStyle = 'rgba(90,200,255,.25)'; sg.fillRect(60, 160, 600, sy - 160); sg.strokeStyle = cy; sg.shadowColor = cy; sg.shadowBlur = 20; sg.lineWidth = 6; sg.beginPath(); sg.moveTo(50, sy); sg.lineTo(670, sy); sg.stroke(); sg.shadowBlur = 0;
      sg.globalAlpha = sr(t, M.ct + 1.0, M.ct + 1.6); pill('UNIVERSIDAD DE CARDIFF', 360, 600, '#1a3a6a', '#fff', 38); sg.globalAlpha = sr(t, Ln.e4.end - 2.4, Ln.e4.end - 1.8); txt('RAYOS X EN 3D', 360, 670, 40, '#fff'); sg.globalAlpha = 1 }
    else if (t < M.code) { txt('3 ESCANEOS', 360, 80, 62, '#fff'); [['1', 'ESPERANZA', '#3aaa6a', .6], ['2', 'NADA', '#8a2a2a', 2.0], ['3', '¡LA CLAVE!', '#c89a20', 3.6]].forEach(([n, s_, c, d], i) => { const k = sr(t, M.scans + d, M.scans + d + .4); sg.globalAlpha = .2 + .8 * k; sg.fillStyle = c; sg.beginPath(); sg.roundRect(80, 180 + i * 150, 560, 120, 20); sg.fill(); txt(n, 150, 240 + i * 150, 70, '#fff'); txt(s_, 400, 240 + i * 150, 50, '#fff'); sg.globalAlpha = 1 });
      check(570, 230, 22, '#fff', sr(t, M.scans + .8, M.scans + 1.2)); cross(570, 390, 22, '#fff', sr(t, M.scans + 2.2, M.scans + 2.6)) }
    else if (t < M.museum) { txt('LA CLAVE', 360, 80, 62, '#fff'); const L4 = 'ANCE'.split('').map((c, i) => t > M.code + 2.3 + i * .45 ? c : ' ').join(''); const op = sr(t, Ln.e6.end - .8, Ln.e6.end - .2); lock2D(360, 380, 1.0, op, L4, op);
      stampMark('¡ABIERTO!', 360, 630, ramp(t, Ln.e6.end - .4, Ln.e6.end + .1), '#3aff7a', -.1, 60) }
    else { museum2D(360, 260, 1.1); txt('SWANSEA, GALES', 360, 470, 50, am); sg.globalAlpha = sr(t, Ln.e7.end - 3.2, Ln.e7.end - 2.6); txt('¿QUÉ SIGNIFICA', 360, 570, 56, '#fff'); txt('«ANCE»?', 360, 650, 72, gold, { glow: '#ff9a00' }); sg.globalAlpha = 1 }
    scanlines(.04); frameEdge('rgba(255,184,96,.65)'); corners('rgba(122,208,255,.6)');
  }
  const K = autoK([[0, [0, 4.6, 8], [0, 3.2, -10], 52], [M.title - .3, [8, 6, 2], [0, 3.2, -10], 52], [M.title + .9, [0, 7.9, 14.2], [0, 7.9, 7], 60]],
    [M.who, M.ship, M.dials, M.ct, M.scans, M.code, M.museum],
    [[[[-14, 5, 14], [-6, 2, -20], 56], [[-8, 4, 8], [-12, 1, -26], 54], 2.6], [[[-6, 3, 6], [-10, 1, -80], 56], [[-1, 3.5, 2], [-6, 1, -80], 54], 2.2], null, [[[-3, 4, 1], [0, 3.2, -10], 44], [[3, 4, 1], [0, 3.2, -10], 44], 2.8], null, [[[0, 3.8, 1.5], [0, 3.2, -10], 46], [[0, 5.2, 3], [0, 4, -10], 48], 3.0], null],
    [[M.endcard, [-10, 5, 6], [0, 3.2, -10], 54], [C.dur, [10, 5, 6], [0, 3.2, -10], 54]]);
  frame = function (t) {
    SEA.upd(t, .2); CL.forEach((c, i) => c.position.x = -80 + i * 22 + t * .5);
    const set = ramp(t, M.code + 1.0, M.code + 3.6);
    DIAL.forEach((o, i) => { const spin = o.tg + (1 - ss(cl((t - (M.code + 1.8 + i * .45)) / .5))) * (t * (1.2 + i * .3) + i * 2) * (t < M.code + 1.8 + i * .45 ? 1 : 1); const k = t > M.code + 1.8 + i * .45 ? 1 : 0;
      o.d.parent.rotation.y = k ? o.tg : o.tg + t * (.7 + i * .25) + i * 1.7 });
    const op = ss(ramp(t, Ln.e6.end - .6, Ln.e6.end + .4)); SH.position.y = op * 1.6; SH.rotation.y = op * .5; lkGlow.material.opacity = .5 * op + .15 * Math.sin(t * 2) ** 2;
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.who, 2.6], [M.ship, 2.2], [M.ct, 2.8], [M.code, 3.0]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .14 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .35);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .03, tint: 'rgba(255,170,90,.03)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.ship, M.dials, M.ct, M.scans, M.code, M.museum]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿QUÉ CLAVE<br>LE PONÉS?', qs: 124, a: 'UNA PALABRA', b: 'UN NÚMERO', cta: '¡COMENTÁ!', nxt: 'Seguime para más <i>misterios</i>' } : null };
    overlay(t, O);
  };
}

// ==================================================================================== PART 2 — EL PEZ DE 130 AÑOS (río de las praderas de Montana al anochecer, peces nadando bajo el agua, represa a lo lejos)
if (P == 2) {
  scene.background = new THREE.Color(0x1a2a4a); scene.fog = new THREE.Fog(0x6a5a7a, 35, 150); hemi.color.setHex(0xffd8c0); hemi.groundColor.setHex(0x3a4a3a); hemi.intensity = 1.3; R.toneMappingExposure = 1.25;
  skyDome('#1a2a5a', '#c86a5a', '#ffc070', 170); sprite2(0xffa050, 60, 30, 8, -130, .85);
  const sunL = new THREE.DirectionalLight(0xffc890, 2.0); sunL.position.set(30, 14, -40); sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); Object.assign(sunL.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 }); scene.add(sunL);
  const frontL = new THREE.DirectionalLight(0xd8e0ff, 1.0); frontL.position.set(-10, 12, 30); scene.add(frontL);
  const grT = tex(512, 512, (g, w, h) => { g.fillStyle = '#8a8a4a'; g.fillRect(0, 0, w, h); blot(g, w, h, 60, .25, '60,80,30', 70); blot(g, w, h, 30, .2, '200,170,90', 60); speck(g, w, h, 5000, .25, '40,50,20') }, 14, 14);
  const gm = new THREE.MeshStandardMaterial({ map: grT, roughness: 1 });
  for (const sx of [-1, 1]) add(scene, new THREE.BoxGeometry(140, 2, 300), gm, sx * 80, -.5, -60, 2);
  const bedT = tex(256, 256, (g, w, h) => { g.fillStyle = '#9a9070'; g.fillRect(0, 0, w, h); speck(g, w, h, 3000, .4, '60,50,30'); blot(g, w, h, 20, .3, '120,110,80', 30) }, 10, 40);
  add(scene, new THREE.PlaneGeometry(20, 300).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: bedT, roughness: 1 }), 0, -3.0, -60, 2);
  const RIV = seaPlane(0x6aaad0, .4, 300, 100); RIV.m.position.set(0, -.25, -60); RIV.m.scale.set(20 / 300, 1, 1);
  // hills and a far dam
  for (let i = 0; i < 9; i++) { const h = add(scene, new THREE.SphereGeometry(1, 20, 10), new THREE.MeshStandardMaterial({ color: 0x6a6a4a, roughness: 1 }), (i % 2 ? 1 : -1) * (60 + hash(i) * 40), -2, -90 - hash(i * 3) * 40, 0); h.scale.set(30 + hash(i * 5) * 20, 10 + hash(i * 7) * 12, 20) }
  const DAM = box(scene, 34, 7, 4, new THREE.MeshStandardMaterial({ color: 0xd8dce0, roughness: .8 }), 0, 2.5, -95, 1);
  // cottonwood-like trees on the banks
  for (let i = 0; i < 16; i++) { const x = (i % 2 ? 1 : -1) * (13 + hash(i) * 10), z = -10 - i * 6; add(scene, new THREE.CylinderGeometry(.25, .35, 3, 8), new THREE.MeshStandardMaterial({ color: 0x5a4030 }), x, 1.5, z, 1); const c = add(scene, new THREE.SphereGeometry(2, 14, 10), new THREE.MeshStandardMaterial({ color: hash(i * 9) > .5 ? 0x5a7a3a : 0x8a8a3a, roughness: 1 }), x, 4, z, 1); c.scale.set(1, 1.2, 1) }
  // fish (generic elongated body, blue-grey)
  const fishM = new THREE.MeshStandardMaterial({ color: 0x7aa0d0, roughness: .45, metalness: .2, emissive: 0x10203a }), finM = new THREE.MeshStandardMaterial({ color: 0x2a3a5a, roughness: .6, side: THREE.DoubleSide });
  const FISH = []; for (let i = 0; i < 9; i++) { const g = grp(scene); const b = add(g, new THREE.SphereGeometry(1, 20, 12), fishM, 0, 0, 0, 1); b.scale.set(1.8, .45, .38);
    const tail = grp(g); tail.position.x = -1.7; const tm = add(tail, new THREE.ConeGeometry(.5, 1.0, 4), finM, -.4, 0, 0, 0); tm.rotation.z = PI / 2; tm.scale.set(1, 1, .15);
    const df = add(g, new THREE.ConeGeometry(.35, 1.0, 4), finM, -.2, .55, 0, 0); df.scale.set(1, 1, .1); df.rotation.z = .5;
    const s = i == 0 ? 1.1 : .7 + hash(i) * .4; g.scale.setScalar(s); FISH.push({ g, tail, s, ph: hash(i * 3) * 7, z0: -8 - hash(i * 5) * 40, x0: (hash(i * 7) - .5) * 12 }) }
  const NS = 300, bp = new Float32Array(NS * 3); for (let i = 0; i < NS; i++) { bp[i * 3] = (hash(i * 1.1) - .5) * 18; bp[i * 3 + 1] = -2.4 + hash(i * 2.3) * 2.2; bp[i * 3 + 2] = -60 + (hash(i * 3.7) - .5) * 100 }
  const bG = new THREE.BufferGeometry(); bG.setAttribute('position', new THREE.BufferAttribute(bp, 3)); scene.add(new THREE.Points(bG, new THREE.PointsMaterial({ size: .12, map: radT, color: 0xcfe8ff, transparent: true, opacity: .6, depthWrite: false })));
  makePanel(V(0, 9.4, 7), 0, 4.2, 0x7ad0ff, 0x3a8aff);
  function draw(t) {
    const gold = '#ffd95a', cy = '#7ad0ff', bgA = '#081a2a', bgB = '#0e2a3a', gr_ = 'rgba(122,208,255,.05)';
    bgS(t, bgA, bgB, gr_); for (let i = 0; i < 14; i++) { const w = (t * .3 + hash(i)) % 1; circ(hash(i * 3) * 720, 720 - w * 720, 3 + hash(i) * 4, 'rgba(200,230,255,.35)') }
    if (t < M.who) { txt(count(t, .2, 2.6, 130) + ' AÑOS', 360, 110, 120, gold, { glow: '#ff9a00' }); fish2D(360 + Math.sin(t) * 30, 420, 1.3, t); txt('Y SIGUE NADANDO', 360, 620, 50, '#fff') }
    else if (t < M.age) { txt('«BLUE SUCKER»', 360, 90, 72, cy, { glow: '#2a9aff' }); fish2D(360, 330, 1.4, t); sg.globalAlpha = sr(t, M.who + 1.8, M.who + 2.4); pill('RÍO MISURI', 360, 520, '#1a4a6a', '#fff', 44); pill('MONTANA, EE.UU.', 360, 620, '#6a3a1a', '#fff', 40); sg.globalAlpha = 1 }
    else if (t < M.born) { txt('EDAD MÁXIMA', 360, 80, 58, '#fff'); txt('ANTES', 140, 230, 40, '#fff'); bar(240, 210, 420, 44, sr(t, M.age + .4, M.age + 1.4) * 40 / 130, '#7a9aff'); txt('40', 600, 300, 50, '#9ab0ff');
      sg.globalAlpha = sr(t, M.age + 3.0, M.age + 3.4); txt('AHORA', 140, 400, 40, gold); bar(240, 380, 420, 44, sr(t, M.age + 3.2, Ln.e2.end - .6) * 1, gold); txt(count(t, M.age + 3.2, Ln.e2.end - .6, 130), 600, 470, 60, gold, { glow: '#ff9a00' }); sg.globalAlpha = 1;
      stampMark('¡MÁS DEL TRIPLE!', 360, 610, ramp(t, Ln.e2.end - .6, Ln.e2.end - .1), '#ff3a4a', -.1, 50) }
    else if (t < M.how) { txt('NACIÓ CERCA DE', 360, 80, 52, '#fff'); txt('1891', 360, 200, 130, gold, { glow: '#ff9a00' }); sg.strokeStyle = 'rgba(255,255,255,.6)'; sg.lineWidth = 6; sg.beginPath(); sg.moveTo(80, 380); sg.lineTo(640, 380); sg.stroke();
      [['1889', 100, 'MONTANA ES ESTADO', 1.0], ['1891', 160, 'NACE EL PEZ', .2], ['2026', 620, 'SIGUE VIVO', 3.4]].forEach(([y, x, s_, d], i) => { const k = sr(t, M.born + d, M.born + d + .4); sg.globalAlpha = k; circ(x, 380, 14, i == 1 ? gold : cy); txt(y, x, i == 0 ? 330 : 430, 34, '#fff'); sg.globalAlpha = 1 });
      sg.globalAlpha = sr(t, M.born + 1.0, M.born + 1.5); pill('MONTANA: ESTADO EN 1889', 360, 520, '#1a4a6a', '#fff', 34); sg.globalAlpha = sr(t, M.born + 3.4, M.born + 3.9); car2D(180, 640, .55, '#8a7a6a'); fish2D(520, 630, .5, t); txt('<', 360, 640, 60, gold); sg.globalAlpha = 1 }
    else if (t < M.bomb) { txt('OTOLITOS', 360, 80, 70, cy, { glow: '#2a9aff' }); const n = count(t, M.how + 2.4, Ln.e4.end - .3, 30); otolith2D(360, 330, 230, Math.max(3, n), t); txt('1 CAPA = 1 AÑO', 360, 560, 54, gold); sg.globalAlpha = sr(t, M.how + 1.0, M.how + 1.6); txt('PIEDRITAS DEL OÍDO', 360, 640, 40, '#fff'); sg.globalAlpha = 1 }
    else if (t < M.old) { txt('PRUEBA EXTRA', 360, 80, 62, '#fff'); atom2D(150, 230, 80, t); txt('CARBONO DE LAS', 450, 210, 36, '#fff'); txt('PRUEBAS NUCLEARES', 450, 260, 36, gold);
      const x0 = 80, y0 = 620, w = 560, h = 240, k = sr(t, M.bomb + 1.4, Ln.e5.end - .3); sg.strokeStyle = 'rgba(255,255,255,.5)'; sg.lineWidth = 4; sg.beginPath(); sg.moveTo(x0, y0 - h); sg.lineTo(x0, y0); sg.lineTo(x0 + w, y0); sg.stroke();
      sg.strokeStyle = '#ff8a4a'; sg.shadowColor = '#ff8a4a'; sg.shadowBlur = 16; sg.lineWidth = 8; sg.beginPath(); for (let u = 0; u <= k; u += .01) { const yr = 1940 + u * 80, v = yr < 1955 ? .05 : yr < 1964 ? .05 + (yr - 1955) / 9 * .9 : .05 + .9 * Math.exp(-(yr - 1964) / 16); const xx = x0 + u * w, yy = y0 - v * h; u ? sg.lineTo(xx, yy) : sg.moveTo(xx, yy) } sg.stroke(); sg.shadowBlur = 0;
      txt('1940', x0 + 20, y0 + 30, 26, '#fff'); txt('1964', x0 + w * .3, y0 + 30, 26, gold); txt('2020', x0 + w - 20, y0 + 30, 26, '#fff') }
    else if (t < M.young) { txt('CASI 50 PECES', 360, 80, 58, '#fff'); const n = count(t, M.old + .4, M.old + 2.4, 48); for (let i = 0; i < n; i++) { const old = i < 30; fish2D(110 + (i % 6) * 100, 190 + Math.floor(i / 6) * 50, .22, t + i, old && t > M.old + 2.8 ? '#c8a040' : '#4a6a9a') }
      sg.globalAlpha = sr(t, M.old + 2.8, M.old + 3.4); txt('+60%', 200, 640, 80, gold, { glow: '#ff9a00' }); txt('MÁS DE 90 AÑOS', 480, 640, 40, '#fff'); sg.globalAlpha = 1 }
    else { txt('¿Y LOS JÓVENES?', 360, 80, 60, '#ff8a6a'); fish2D(200, 230, .6, t); fish2D(500, 230, .6, t + 1); sg.globalAlpha = .35; fish2D(360, 320, .3, t, '#888'); sg.globalAlpha = 1; cross(360, 320, 40, '#ff3a4a', sr(t, M.young + 1.4, M.young + 2.0));
      sg.globalAlpha = sr(t, Ln.e7.end - 3.0, Ln.e7.end - 2.4); dam2D(360, 520, .8, t); pill('¿LAS REPRESAS?', 360, 660, '#6a2a1a', '#fff', 42); sg.globalAlpha = 1 }
    scanlines(.03); frameEdge('rgba(122,208,255,.6)'); corners('rgba(255,217,90,.7)');
  }
  const K = autoK([[0, [0, 1.2, 3.5], [0, -1.6, -9], 54], [M.title - .3, [5, 2, 1], [0, -1.4, -9], 54], [M.title + .9, [0, 7.9, 14.2], [0, 7.9, 7], 60]],
    [M.who, M.age, M.born, M.how, M.bomb, M.old, M.young],
    [[[[7, .4, -1], [0, -1.6, -9], 50], [[-6, .6, -2], [0, -1.6, -9], 48], 2.6], null, [[[-18, 8, 6], [0, 0, -40], 56], [[18, 8, 0], [0, 0, -40], 56], 2.4], null, null, [[[0, 1.0, -3], [0, -1.4, -22], 50], [[3, .6, -10], [0, -1.6, -26], 48], 2.4], [[[0, 6, -35], [0, 2.5, -95], 44], [[0, 7, -45], [0, 2.5, -95], 42], 2.4]],
    [[M.endcard, [-6, 3, 4], [0, -1, -16], 54], [C.dur, [6, 3, 4], [0, -1, -16], 54]]);
  frame = function (t) {
    RIV.upd(t, .08);
    FISH.forEach((f, i) => { const z = f.z0 + ((t * (1.0 + hash(i) * .6) + f.ph * 6) % 50) - 25; f.g.position.set(i == 0 ? Math.sin(t * .5) * 1.5 : f.x0 + Math.sin(t * .6 + f.ph) * 2, -1.6 + Math.sin(t * .8 + i) * .2, i == 0 ? -9 + Math.sin(t * .4) * 2 : z); f.g.rotation.y = i == 0 ? Math.cos(t * .5) * .25 : -PI / 2 + Math.sin(t * .6 + f.ph) * .2; f.tail.rotation.y = Math.sin(t * 7 + i) * .4 });
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.who, 2.6], [M.born, 2.4], [M.old, 2.4], [M.young, 2.4]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .14 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .35);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .03, tint: 'rgba(120,200,255,.03)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.age, M.born, M.how, M.bomb, M.old, M.young]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿QUÉ ANIMAL<br>VIVE MÁS?', qs: 124, a: 'TORTUGA', b: 'OTRO', cta: '¡COMENTÁ!', nxt: 'Seguime para más <i>récords</i>' } : null };
    overlay(t, O);
  };
}

// ==================================================================================== PART 3 — BICI vs SIESTA (parque al amanecer: bici fija y cama sobre dos podios, cerebro gigante flotando)
if (P == 3) {
  scene.background = new THREE.Color(0x8ab0e0); scene.fog = new THREE.Fog(0xf0d0c0, 40, 140); hemi.color.setHex(0xfff0e0); hemi.groundColor.setHex(0x6a8a5a); hemi.intensity = 1.5; R.toneMappingExposure = 1.2;
  skyDome('#5a8ad0', '#f0b0a0', '#ffe0a0', 160); sprite2(0xffd080, 50, -30, 10, -120, .9);
  const sunL = new THREE.DirectionalLight(0xffe0b0, 2.2); sunL.position.set(-30, 25, 10); sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); Object.assign(sunL.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 }); scene.add(sunL);
  const grT = tex(512, 512, (g, w, h) => { g.fillStyle = '#6aa04a'; g.fillRect(0, 0, w, h); blot(g, w, h, 60, .25, '40,90,30', 70); speck(g, w, h, 5000, .25, '30,60,20') }, 14, 14);
  add(scene, new THREE.PlaneGeometry(300, 300).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: grT, roughness: 1 }), 0, 0, 0, 2);
  for (let i = 0; i < 26; i++) { const a = hash(i * 3) * 2 * PI, r = 22 + hash(i * 5) * 30, x = Math.cos(a) * r, z = -12 + Math.sin(a) * r; if (z > 4) continue; add(scene, new THREE.CylinderGeometry(.3, .4, 3, 8), new THREE.MeshStandardMaterial({ color: 0x5a4030 }), x, 1.5, z, 1); add(scene, new THREE.ConeGeometry(2.2, 5, 10), new THREE.MeshStandardMaterial({ color: hash(i) > .5 ? 0x2a7a3a : 0x3a8a4a }), x, 5, z, 1) }
  // two podiums
  const podM = new THREE.MeshStandardMaterial({ color: 0xf0ece4, roughness: .6 });
  for (const sx of [-1, 1]) add(scene, new THREE.CylinderGeometry(4, 4.3, 1, 40), podM, sx * 6, .5, -12, 3);
  // stationary bike (left)
  const BK = grp(scene); BK.position.set(-6, 1, -12); const red = new THREE.MeshStandardMaterial({ color: 0xff6a3a, metalness: .3, roughness: .4 }), dark = new THREE.MeshStandardMaterial({ color: 0x2a2a30, roughness: .5 });
  box(BK, 4.2, .3, 1.4, dark, 0, .15, 0, 1); const tube = (a, b, r = .14, m = red) => { const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const c = add(BK, new THREE.CylinderGeometry(r, r, d.length(), 10), m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 1); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return c };
  tube([-1.4, .3, 0], [-.8, 2.6, 0]); tube([1.4, .3, 0], [1.0, 3.2, 0]); tube([-.8, 2.6, 0], [1.0, 2.8, 0]); tube([1.0, 3.2, 0], [1.6, 3.4, 0], .1, dark); tube([1.6, 3.4, -.6], [1.6, 3.4, .6], .1, dark);
  const seat = box(BK, 1.0, .25, .6, dark, -.85, 2.8, 0, 1);
  const FW = add(BK, new THREE.TorusGeometry(.9, .18, 10, 30), dark, 1.0, 1.3, 0, 1);
  const CR = grp(BK); CR.position.set(.1, 1.2, 0); for (const s of [-1, 1]) { const arm = box(CR, .12, .9, .1, dark, 0, -.45 * s, s * .35, 1); box(CR, .4, .1, .3, dark, 0, -.9 * s, s * .55, 1) }
  // bed (right)
  const BD = grp(scene); BD.position.set(6, 1, -12); const wd = new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: .7 });
  box(BD, 5, .6, 3, wd, 0, .4, 0, 1); box(BD, 4.8, .5, 2.8, new THREE.MeshStandardMaterial({ color: 0xf4f6fa, roughness: .9 }), 0, .95, 0, 1); box(BD, .3, 2.0, 3, wd, -2.5, 1.2, 0, 1); box(BD, 3.2, .3, 2.9, new THREE.MeshStandardMaterial({ color: 0x5a7ad8, roughness: .9 }), .7, 1.3, 0, 1); box(BD, 1.0, .4, 1.6, new THREE.MeshStandardMaterial({ color: 0xffffff }), -1.6, 1.4, 0, 1);
  const zT = tex(128, 128, (g) => { g.font = '900 100px Inter, sans-serif'; g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Z', 64, 70) });
  const ZS = []; for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zT, color: 0x5a8aff, transparent: true, depthWrite: false })); scene.add(s); ZS.push(s) }
  // floating brain
  const BR = grp(scene); BR.position.set(0, 7, -18); const brM = new THREE.MeshStandardMaterial({ color: 0xff9ab8, roughness: .5, emissive: 0x401020 });
  for (let i = 0; i < 46; i++) { const a = hash(i * 3.3) * 2 * PI, b = (hash(i * 5.1) - .5) * PI * .8, sx = i % 2 ? 1 : -1; const s = sph(BR, .9 + hash(i) * .5, brM, sx * (.25 + Math.abs(Math.cos(a)) * 1.6) , Math.sin(b) * 1.6, Math.sin(a) * 1.9, 1) }
  const brG = sprite2(0xff7ab0, 12, 0, 7, -19, .35);
  makePanel(V(0, 9.4, 7), 0, 4.2, 0xff9a5a, 0xff7a3a);
  function draw(t) {
    const gold = '#ffd95a', or = '#ff9a5a', bl = '#7ab0ff', bgA = '#1a1430', bgB = '#2a1a3a', gr_ = 'rgba(255,154,90,.05)';
    bgS(t, bgA, bgB, gr_);
    if (t < M.who) { bike2D(180, 300, .85, t); txt('20 MIN', 180, 480, 64, or, { glow: '#ff6a1a' }); txt('=', 360, 320, 110, '#fff'); bed2D(540, 300, .7, t); txt('90 MIN', 540, 480, 64, bl, { glow: '#2a6aff' }); sg.globalAlpha = sr(t, 2.2, 2.8); txt('PARA TU MEMORIA', 360, 620, 50, gold); sg.globalAlpha = 1 }
    else if (t < M.awake) { pill('UNIVERSIDAD McGILL', 360, 80, '#8a1a2a', '#fff', 42); txt('CANADÁ', 360, 160, 40, '#fff'); const n = count(t, M.who + 1.6, Ln.e1.end - .4, 53); for (let i = 0; i < n; i++) personIcon(90 + (i % 9) * 68, 290 + Math.floor(i / 9) * 62, 50, i % 2 ? or : bl); sg.globalAlpha = sr(t, M.who + 2.4, M.who + 3.0); txt(n + ' JÓVENES', 360, 690, 50, gold); sg.globalAlpha = 1 }
    else if (t < M.groups) { txt('SIN DORMIR', 360, 80, 64, '#ff8a6a'); clock2D(360, 330, 150, (t - M.awake) * 14, '#fff'); txt(count(t, M.awake + .3, Ln.e2.end - .2, 30) + ' HORAS', 360, 580, 90, gold, { glow: '#ff9a00' }) }
    else if (t < M.test) { txt('3 GRUPOS', 360, 70, 60, '#fff'); [[1.0, 'BICI', '20 MIN', or, 0], [3.6, 'SIESTA', '90 MIN', bl, 1], [6.4, 'SIN PEDALEAR', '20 MIN', '#aaa', 2]].forEach(([d, a, b, c, i]) => { const k = sr(t, M.groups + d - .2, M.groups + d + .3); sg.globalAlpha = .15 + .85 * k; const y = 200 + i * 170;
        if (i == 1) bed2D(150, y, .4, t); else bike2D(150, y, .45, t, i == 0 ? 1 : 0, c); txt(a, 450, y - 20, 46, c); txt(b, 450, y + 34, 36, '#fff'); sg.globalAlpha = 1 }) }
    else if (t < M.res) { txt(count(t, M.test + .3, M.test + 1.8, 150) + ' IMÁGENES', 360, 80, 58, '#fff'); const n = count(t, M.test + .3, M.test + 1.8, 60); for (let i = 0; i < n; i++) imgTile(75 + (i % 10) * 58, 140 + Math.floor(i / 10) * 58, 50, i);
      sg.globalAlpha = sr(t, Ln.e4.end - 1.8, Ln.e4.end - 1.2); sg.fillStyle = 'rgba(10,8,20,.85)'; sg.fillRect(40, 480, 640, 200); txt('3 DÍAS DESPUÉS', 360, 530, 46, gold); txt('EXAMEN SORPRESA', 360, 610, 58, '#fff'); sg.globalAlpha = 1 }
    else if (t < M.brain) { txt('¿CUÁNTAS RECORDARON?', 360, 70, 46, '#fff'); [['BICI', 56, or, 1.6], ['SIESTA', 57, bl, 4.0], ['NADA', 46, '#999', 6.0]].forEach(([s_, v, c, d], i) => { const k = sr(t, M.res + d, M.res + d + .8); const x = 150 + i * 210, h = 380 * (v / 60) * k; sg.fillStyle = c; sg.shadowColor = c; sg.shadowBlur = 16; sg.fillRect(x - 70, 600 - h, 140, h); sg.shadowBlur = 0; txt(s_, x, 640, 36, '#fff'); sg.globalAlpha = k; txt(Math.round(v * k) + '%', x, 570 - h, 54, i == 2 ? '#ccc' : gold); sg.globalAlpha = 1 });
      stampMark('¡CASI IGUAL!', 360, 170, ramp(t, Ln.e5.end - .6, Ln.e5.end - .1), '#3aff7a', -.1, 50) }
    else if (t < M.care) { txt('CAMINOS DISTINTOS', 360, 70, 52, '#fff'); brainB2D(360, 290, 130, t); sg.globalAlpha = sr(t, M.brain + .8, M.brain + 1.4); bed2D(150, 520, .4, t); txt('MENOS', 150, 610, 36, bl); txt('CANSANCIO', 150, 655, 36, bl); sg.globalAlpha = sr(t, M.brain + 3.0, M.brain + 3.6); bike2D(560, 520, .42, t); txt('MÁS', 560, 610, 36, or); txt('ATENCIÓN', 560, 655, 36, or); sg.globalAlpha = 1;
      if (t > M.brain + 3.0) for (let i = 0; i < 6; i++) { const a = i * PI / 3 + t; circ(360 + Math.cos(a) * 160, 290 + Math.sin(a) * 160, 8, gold, gold) } }
    else { warn2D(360, 230, 1.1); txt('OJO', 360, 400, 70, '#ffc030'); sg.globalAlpha = sr(t, M.care + .6, M.care + 1.2); pill('EN LABORATORIO', 360, 500, '#3a2a6a', '#fff', 40); sg.globalAlpha = sr(t, M.care + 1.8, M.care + 2.4); pill('1 SOLA NOCHE SIN DORMIR', 360, 590, '#3a2a6a', '#fff', 36); sg.globalAlpha = sr(t, Ln.e7.end - 2.0, Ln.e7.end - 1.4); txt('FALTA PROBAR EN LA VIDA REAL', 360, 670, 32, gold, { w: 800 }); sg.globalAlpha = 1 }
    scanlines(.03); frameEdge('rgba(255,154,90,.65)'); corners('rgba(122,176,255,.7)');
  }
  const K = autoK([[0, [0, 4, 8], [0, 2.5, -12], 56], [M.title - .3, [-6, 5, 4], [0, 2.5, -12], 54], [M.title + .9, [0, 7.9, 14.2], [0, 7.9, 7], 60]],
    [M.who, M.awake, M.groups, M.test, M.res, M.brain, M.care],
    [[[[-14, 6, 6], [0, 3, -14], 54], [[-6, 4, 2], [0, 3, -14], 52], 2.4], null, [[[-9, 3.5, -4], [-6, 2.5, -12], 48], [[9, 3.5, -4], [6, 2, -12], 48], 3.0], null, null, [[[0, 8, 0], [0, 7, -18], 50], [[6, 9, -3], [0, 7, -18], 50], 2.8], null],
    [[M.endcard, [-10, 6, 6], [0, 3, -14], 56], [C.dur, [10, 6, 6], [0, 3, -14], 56]]);
  frame = function (t) {
    CR.rotation.z = -t * 5; FW.rotation.z = -t * 9; BR.rotation.y = t * .3; BR.position.y = 7 + Math.sin(t * 1.2) * .3; brG.material.opacity = .25 + .15 * Math.sin(t * 3);
    ZS.forEach((s, i) => { const w = (t * .4 + i / 3) % 1; s.position.set(4.6 + w * 1.5, 3 + w * 3, -12); s.scale.setScalar(.6 + w * .8); s.material.opacity = 1 - w });
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.who, 2.4], [M.groups, 3.0], [M.brain, 2.8]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .14 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .35);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .03, tint: 'rgba(255,200,150,.03)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.awake, M.groups, M.test, M.res, M.brain, M.care]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿SIESTA<br>O BICI?', qs: 130, a: 'SIESTA', b: 'BICI', cta: '¡COMENTÁ!', nxt: 'Seguime para más <i>ciencia</i>' } : null };
    overlay(t, O);
  };
}

run([null, frame, frame, frame]);
