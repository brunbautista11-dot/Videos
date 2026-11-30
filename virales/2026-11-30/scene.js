// Virales 30/11/2026 — 3 shorts originales, todo dibujado por código (sin material de terceros).
// p1: mirlos de alas rojas vs cascabel · p2: hielo limpio del polo norte de Marte · p3: souvenirs de piedra de hace 500.000 años
import { THREE, PART, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, sn, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, sph, glowSprite, grp, hemi, LI, path, evalPath, setCam, rig, init, overlay, run } from './core.js';
const P = PART;
const CFG = {
  1: { title: 'LA VÍBORA<br>INTOCABLE', ts: 112, tag: 'ANIMALES<b>NUEVO ESTUDIO</b>', sub: 'MIRLO VS CASCABEL', spk: { n: ['#ffb0a0', '', 0], q: ['#ffd95a', '', 0] } },
  2: { title: 'MARTE MÁS<br>LIMPIO', ts: 116, tag: 'ESPACIO<b>NUEVO ESTUDIO</b>', sub: 'HIELO DEL POLO NORTE', spk: { n: ['#ffd0b0', '', 0], q: ['#ffd95a', '', 0] } },
  3: { title: 'SOUVENIRS<br>DE PIEDRA', ts: 112, tag: 'HISTORIA<b>NUEVA TEORÍA</b>', sub: 'HACE 500.000 AÑOS', spk: { n: ['#ffe0a0', '', 0], q: ['#ffd95a', '', 0] } },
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
// ==================================================================================== PART 1 — MIRLO VS CASCABEL (humedal al atardecer, juncos, rojo y dorado)
if (P == 1) {
  skyDome('#3a5aa8', '#f0a870', '#ffd8a8'); scene.background = new THREE.Color(0xf0b888); scene.fog = new THREE.Fog(0xf0c098, 40, 160);
  hemi.color.setHex(0xfff0e0); hemi.groundColor.setHex(0x5a5a3a); hemi.intensity = 1.6; R.toneMappingExposure = 1.15;
  const sun = new THREE.DirectionalLight(0xffc890, 2.6); sun.position.set(-30, 18, -30); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 140 }); scene.add(sun);
  add(scene, new THREE.CircleGeometry(6, 40), basic(0xffe0a0, { fog: false }), -60, 22, -110).lookAt(0, 4, 0); glowSprite(scene, 0xffa040, 60, -60, 22, -108).material.opacity = .7;
  const gT = tex(512, 512, (g, w, h) => { g.fillStyle = '#6a7a3a'; g.fillRect(0, 0, w, h); blot(g, w, h, 60, .3, '90,100,40', 60); speck(g, w, h, 9000, .35, '40,50,20') }, 12, 12);
  add(scene, new THREE.PlaneGeometry(300, 300).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: gT }), 0, 0, 0, 2);
  const SEA = seaPlane(0x4a7a9a, .82, 60, 60); SEA.m.position.set(0, .12, -20);
  const stemM = new THREE.MeshLambertMaterial({ color: 0x5a7a2a, side: THREE.DoubleSide }), headM = new THREE.MeshLambertMaterial({ color: 0x6a3a1a });
  const REEDS = []; for (let i = 0; i < 160; i++) { const a = hash(i * 1.3) * 2 * PI, r = 6 + hash(i * 2.1) * 26; const x = Math.cos(a) * r, z = -20 + Math.sin(a) * r * .7; if (Math.abs(x) < 5 && z > -14 && z < -6) continue; REEDS.push(cattail3D(scene, x, z, 2.2 + hash(i * 4) * 1.8, stemM, headM)) }
  for (let i = 0; i < 18; i++) REEDS.push(cattail3D(scene, -5.5 + hash(i * 9) * 2.5, -13 + hash(i * 5) * 2.5, 2.6 + hash(i) * 1.2, stemM, headM));
  // nest among the reeds
  const NEST = grp(scene); NEST.position.set(-4.2, 1.7, -11.8); add(NEST, new THREE.TorusGeometry(.42, .18, 8, 20), mat(0x7a5a30), 0, 0, 0, 1).rotation.x = PI / 2; add(NEST, new THREE.CircleGeometry(.4, 16), mat(0x5a4020), 0, -.08, 0).rotation.x = -PI / 2;
  const eggM = new THREE.MeshStandardMaterial({ color: 0xa8d0e0, roughness: .4 }); for (let i = 0; i < 3; i++) sph(NEST, .1, eggM, Math.cos(i * 2.1) * .16, .04, Math.sin(i * 2.1) * .16, 1).scale.y *= 1.3;
  // generic blackbird from primitives
  const blk = new THREE.MeshStandardMaterial({ color: 0x15151a, roughness: .45, metalness: .2 }), red = new THREE.MeshStandardMaterial({ color: 0xff2a1a, emissive: 0x6a0a00, roughness: .5 }), yel = new THREE.MeshStandardMaterial({ color: 0xffd040, roughness: .5 });
  function bird(sc) { const g = grp(scene), b = grp(g); const bd = sph(b, .5, blk, 0, 0, 0, 1); bd.scale.multiply(V(1, .7, 1.4)); sph(b, .3, blk, 0, .28, .6, 1); const bk = add(b, new THREE.ConeGeometry(.08, .32, 8), mat(0x3a3a40), 0, .26, .95); bk.rotation.x = PI / 2;
    const tl_ = box(b, .32, .06, .7, blk, 0, .05, -.9, 1); tl_.rotation.x = -.2; const W = []; for (const s of [1, -1]) { const p = grp(b); p.position.set(s * .38, .12, .1); const w = box(p, 1.1, .06, .55, blk, s * .55, 0, 0, 1); const ep = sph(p, .16, red, s * .25, .05, .12, 0); ep.scale.multiply(V(1.3, .5, 1)); const ey = box(p, .3, .04, .06, yel, s * .25, .05, -.05, 0); W.push(p) }
    g.scale.setScalar(sc); return { g, b, W } }
  const BD = bird(.75); 
  // platform + snake models
  function snake3D(col, rattle) { const g = grp(scene); const pts = []; for (let i = 0; i <= 30; i++) pts.push(V(-1.6 + i * .11, .12, Math.sin(i * .45) * .35)); const cu = new THREE.CatmullRomCurve3(pts);
    const sm = new THREE.MeshStandardMaterial({ color: col, roughness: .6 }); add(g, new THREE.TubeGeometry(cu, 80, .11, 10), sm, 0, 0, 0, 1); const hd = sph(g, .17, sm, 1.75, .14, Math.sin(30 * .45) * .35, 1); hd.scale.multiply(V(1.4, .7, rattle ? 1.3 : 1));
    for (let i = 2; i < 30; i += 3) sph(g, .09, mat(0x4a3018), pts[i].x, .2, pts[i].z, 0).scale.multiply(V(1, .4, 1.4));
    const R_ = []; if (rattle) for (let i = 0; i < 4; i++) R_.push(sph(g, .1 - i * .012, mat(0xd8c090), -1.7 - i * .13, .12, 0, 1)); return { g, R_ } }
  const PLAT = grp(scene); PLAT.position.set(2.6, 0, -11); box(PLAT, 2.0, .1, 1.2, mat(0x8a6a4a), 0, 1.0, 0, 1); for (const [x, z] of [[-.9, -.5], [.9, -.5], [-.9, .5], [.9, .5]]) box(PLAT, .08, 1.0, .08, mat(0x6a5038), x, .5, z, 1);
  const RS = snake3D(0xb89a5a, true); RS.g.position.set(2.6, 1.05, -11); RS.g.scale.setScalar(.55);
  const GS = snake3D(0xc8a868, false); GS.g.position.set(-1.2, .05, -7.8); GS.g.scale.setScalar(.5); GS.g.rotation.y = .6;
  makePanel(V(0, 6.2, -1), 0, 4.2, 0xffb0a0, 0xff5a3a);
  function draw(t) {
    const gold = '#ffd95a', rd = '#ff8a6a';
    if (t < M.who) { bgS(t, '#1a0a08', '#2e140e', 'rgba(255,176,160,.07)'); txt('+80 GOLPES', 360, 90, 76, '#fff'); txt('1 GOLPE', 360, 600, 76, rd, { glow: '#ff2a1a' }); snake2D(360, 340, .9, t, '#b89a5a', true) }
    else if (t < M.models) { bgS(t, '#1a0a08', '#2e140e', 'rgba(255,176,160,.07)'); txt('MIRLO DE', 360, 70, 56, '#fff'); txt('ALAS ROJAS', 360, 134, 72, rd, { glow: '#ff2a1a' }); bird2D(340, 380, 1.1, t, .3 * sr(t, M.who + 2, M.who + 3)); sg.globalAlpha = sr(t, Ln.b1.end - 2.2, Ln.b1.end - 1.6); pill('DEFIENDE SU NIDO', 360, 620, '#7a1a10', '#fff', 40); sg.globalAlpha = 1 }
    else if (t < M.preds) { bgS(t, '#0a1020', '#141e36', 'rgba(200,220,255,.07)'); txt('EL EXPERIMENTO', 360, 66, 60, '#fff'); pill('UNIV. ESTATAL DE OREGÓN', 360, 150, '#1a3a6a', '#fff', 32); pill('EE.UU.', 360, 220, '#14284a', '#fff', 28);
      nest2D(200, 470, .9, 3, 0, t); sg.fillStyle = '#8a6a4a'; sg.fillRect(420, 470, 220, 16); sg.fillRect(440, 486, 10, 90); sg.fillRect(610, 486, 10, 90); snake2D(530, 440, .4, t, '#c8a868', false); arrow(290, 520, 410, 520, gold, sr(t, M.models + 3.2, M.models + 4.2), 6); txt('POCOS METROS', 350, 560, 26, gold, { w: 700 });
      sg.globalAlpha = sr(t, Ln.b2.end - 1.8, Ln.b2.end - 1.2); pill('DECENAS DE NIDOS', 360, 650, '#8a5a10', '#fff', 36); sg.globalAlpha = 1 }
    else if (t < M.hits) { bgS(t, '#100a06', '#20140a', 'rgba(255,220,160,.07)'); txt('LOS MODELOS', 360, 66, 62, gold, { glow: '#ff9a00' }); ['ARRENDAJO', 'ARDILLA DE TIERRA', 'SERPIENTE INOFENSIVA'].forEach((s, i) => { sg.globalAlpha = sr(t, M.preds + .2 + i * 1.0, M.preds + .7 + i * 1.0); pill(s, 360, 170 + i * 90, ['#2a4a6a', '#5a3a1a', '#3a5a2a'][i], '#fff', 36) });
      const k = sr(t, Ln.b3.end - 1.8, Ln.b3.end - 1.2); sg.globalAlpha = k; pill('SERPIENTE DE CASCABEL', 360, 450, '#a01a10', '#fff', 40); snake2D(360, 600, .55, t, '#b89a5a', true); sg.globalAlpha = 1 }
    else if (t < M.never) { bgS(t, '#1a0a08', '#2e140e', 'rgba(255,176,160,.07)'); txt('GOLPES', 360, 60, 58, '#fff'); const k = ss(ramp(t, M.hits + 1.4, M.hits + 3.0));
      txt('INOFENSIVA', 190, 515, 30, '#c8e8a0'); txt('CASCABEL', 530, 515, 30, rd); const h1 = 260 * k, h2 = 260 * (1 / 80) * sr(t, M.hits + 3.6, M.hits + 4.2) + 4;
      sg.fillStyle = '#7ac85a'; sg.shadowColor = '#7ac85a'; sg.shadowBlur = 20; sg.fillRect(130, 480 - h1, 120, h1); sg.fillStyle = '#ff5a3a'; sg.shadowColor = '#ff5a3a'; sg.fillRect(470, 480 - h2, 120, h2); sg.shadowBlur = 0; sg.fillStyle = 'rgba(255,255,255,.5)'; sg.fillRect(100, 480, 520, 4);
      txt('+' + Math.round(80 * k), 190, 450 - h1, 64, '#fff'); sg.globalAlpha = sr(t, M.hits + 3.6, M.hits + 4.2); txt('1', 530, 420, 90, rd, { glow: '#ff2a1a' }); sg.globalAlpha = 1;
      sg.globalAlpha = sr(t, Ln.b4.end - 2.4, Ln.b4.end - 1.8); nest2D(360, 670, .5, 3, 1, t); txt('SOLO CON PICHONES', 360, 585, 30, gold); sg.globalAlpha = 1 }
    else if (t < M.swoop) { bgS(t, '#0a1410', '#14241a', 'rgba(200,255,200,.06)'); txt('OESTE DE OREGÓN', 360, 66, 56, '#fff'); const k = sr(t, M.never + 2.0, M.never + 3.6); sg.globalAlpha = 1 - k * .75; snake2D(360, 270, .55, t, '#b89a5a', true); sg.globalAlpha = 1; cross(360, 270, 110, '#ff3a4a', k);
      sg.globalAlpha = sr(t, M.never + 1.4, M.never + 2.0); pill('SIGLO XIX', 360, 440, '#5a3a1a', '#fff', 40); sg.globalAlpha = 1; stampMark('NUNCA VIERON UNA', 360, 580, ramp(t, Ln.b5.end - 2.0, Ln.b5.end - 1.4), gold, -.05, 48) }
    else if (t < M.pub) { bgS(t, '#140a1a', '#24102e', 'rgba(255,200,230,.07)'); txt('EN PICADA', 360, 70, 80, rd, { glow: '#ff2a1a' }); snake2D(360, 520, .6, t, '#b89a5a', true); const u = ((t - M.swoop) * .45) % 1; const bx = lerp(80, 640, u), by = 380 - Math.sin(u * PI) * -90 - 40;
      bird2D(bx, 260 + Math.sin(u * PI) * 120, .45, t, .5, 1); sg.setLineDash([10, 12]); sg.strokeStyle = 'rgba(255,255,255,.4)'; sg.lineWidth = 4; sg.beginPath(); for (let i = 0; i <= 30; i++) { const uu = i / 30; sg.lineTo(lerp(80, 640, uu), 260 + Math.sin(uu * PI) * 120) } sg.stroke(); sg.setLineDash([]);
      sg.globalAlpha = sr(t, Ln.b6.end - 1.6, Ln.b6.end - 1.0); pill('SIN TOCARLA', 360, 650, '#7a1a10', '#fff', 40); sg.globalAlpha = 1 }
    else { bgS(t, '#0a0e1a', '#141c30', 'rgba(255,216,144,.07)'); txt('¿PELIGRO', 360, 70, 70, '#fff'); txt('O DUDA?', 360, 145, 70, gold, { glow: '#ff9a00' }); bird2D(220, 360, .6, t, 0); question(470, 360, 160, '#ffd95a', t); snake2D(560, 470, .3, t, '#b89a5a', true);
      stampMark('BEHAVIORAL ECOLOGY', 360, 610, ramp(t, Ln.b7.end - 2.4, Ln.b7.end - 1.8), gold, -.04, 42) }
    scanlines(.04); frameEdge('rgba(255,176,160,.6)');
  }
  const nc = [-4.2, 1.8, -11.8], sc = [2.6, 1.2, -11], gc = [-1.2, .3, -7.8];
  const K = autoK([[0, [5, 2.4, -6], sc, 50], [M.title - .3, [-2, 3.2, -6], nc, 54], [M.title + .9, [0, 4.8, 6.8], [0, 5.0, -1], 60]],
    [M.who, M.models, M.preds, M.hits, M.never, M.swoop, M.pub],
    [[[[-1.5, 2.6, -8.5], nc, 46], [[-6.5, 2.8, -8.8], nc, 46], 1.8], [[[6, 3, -6], sc, 50], [[0, 3.5, -5.5], sc, 50], 2.4], null, [[[1.5, 1.4, -5], gc, 46], [[-3.5, 1.6, -5], gc, 46], 2.2], [[[0, 14, 8], [0, 0, -24], 60], [[8, 12, 6], [0, 0, -24], 60], 2.4], [[[5.5, 2.2, -7.5], sc, 50], [[0, 2.6, -7], sc, 50], 2.6], null],
    [[M.endcard, [-6, 3.5, -4], nc, 56], [C.dur, [6, 4, -4], sc, 56]]);
  frame = function (t) {
    SEA.upd(t, .05); REEDS.forEach((r, i) => r.rotation.x = Math.sin(t * 1.3 + i * .7) * .04);
    const u = (t * .12) % 1, a = u * 2 * PI + PI; const near_ = t > M.swoop && t < M.pub;
    const cx = near_ ? 2.6 : -1, cz = near_ ? -11 : -10, rr = near_ ? 2.2 : 4.5; BD.g.position.set(cx + Math.cos(a) * rr, (near_ ? 2.2 : 3) + Math.sin(a * 2) * (near_ ? .8 : .4), cz + Math.sin(a) * rr * .6);
    BD.g.rotation.y = -a + (near_ ? 0 : 0); BD.W.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * Math.sin(t * 16) * .7);
    RS.R_.forEach((r, i) => r.position.z = Math.sin(t * 50 + i) * .02);
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.who, 1.8], [M.models, 2.4], [M.hits, 2.2], [M.never, 2.4], [M.swoop, 2.6]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .16 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .4);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .04, tint: 'rgba(255,120,80,.04)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.models, M.preds, M.hits, M.never, M.swoop, M.pub]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿TOCARÍAS<br>UNA VÍBORA?', qs: 104, a: 'SÍ', b: 'NO', cta: 'COMENTÁ  SÍ  o  NO', nxt: 'Seguime para más <i>animales</i>' } : null };
    overlay(t, O);
  };
}
// ==================================================================================== PART 2 — POLO NORTE DE MARTE (hielo blanco, cielo caramelo, acantilado en capas)
if (P == 2) {
  skyDome('#3a2018', '#c07a50', '#e0a878'); scene.background = new THREE.Color(0xc07a50); scene.fog = new THREE.Fog(0xd09a70, 50, 170);
  hemi.color.setHex(0xfff0e0); hemi.groundColor.setHex(0x8a5a40); hemi.intensity = 1.5; R.toneMappingExposure = 1.05;
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.4); sun.position.set(40, 14, 10); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 }); scene.add(sun);
  add(scene, new THREE.CircleGeometry(3, 32), basic(0xfff8ea, { fog: false }), 80, 24, -60).lookAt(0, 4, 0); glowSprite(scene, 0xffe8c8, 30, 80, 24, -58).material.opacity = .6;
  const iT = tex(512, 512, (g, w, h) => { g.fillStyle = '#eef4fa'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(170,120,100,${.04 + hash(i) * .05})`; g.lineWidth = 6 + hash(i * 3) * 10; g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, i * 60 + 20 + Math.sin(x * .02 + i) * 20); g.stroke() } speck(g, w, h, 4000, .2, '150,110,90') }, 24, 24);
  const iG = new THREE.PlaneGeometry(300, 300, 120, 120); iG.rotateX(-PI / 2); const ip = iG.attributes.position; for (let i = 0; i < ip.count; i++) { const x = ip.getX(i), z = ip.getZ(i); ip.setY(i, .4 * Math.sin(x * .12 + z * .05) + .3 * Math.cos(z * .2) + (z < -30 ? 0 : 0)) } iG.computeVertexNormals();
  add(scene, iG, new THREE.MeshStandardMaterial({ map: iT, roughness: .5, metalness: 0 }), 0, 0, 0, 2);
  // layered scarp ("sándwich helado"): alternating clean / dusty slabs
  const SCARP = grp(scene); SCARP.position.set(-6, 0, -42); SCARP.rotation.y = .35; const LAY = [];
  const lT = tex(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); blot(g, w, h, 40, .25, '190,180,175', 30); speck(g, w, h, 3000, .3, '120,110,105') }, 6, 1);
  for (let i = 0; i < 12; i++) { const dirty = i % 2 == 1; const m = new THREE.MeshStandardMaterial({ map: lT, color: dirty ? new THREE.Color().setHSL(.04, .55, .28 + hash(i) * .08) : new THREE.Color(0xf2f6fb), roughness: .8 }); const b = box(SCARP, 34 - i * .6, dirty ? .45 : .85, 6, m, 0, 0, 0, 1); LAY.push(b) }
  let yy = 0; LAY.forEach((b, i) => { const h = b.geometry.parameters.height; b.position.set((hash(i) - .5) * .6, yy + h / 2, -i * .25); yy += h });
  // reddish ground beyond the ice + rocks
  for (let i = 0; i < 24; i++) { const rk = add(scene, rockGeo(i + 70, 1), mat(0x8a4a2a), -40 + hash(i) * 80, .3, -6 - hash(i * 3) * 40, 1); rk.scale.set(.4 + hash(i * 5) * .8, .3 + hash(i * 2) * .4, .5 + hash(i * 7) * .8) }
  // generic lander built from primitives
  const LD = grp(scene); LD.position.set(5, 0, -10); LD.rotation.y = -.5; box(LD, 1.4, .6, 1.4, mat(0xd8d4cc), 0, 1.2, 0, 1); box(LD, 1.45, .12, 1.45, mat(0xc89a40), 0, .92, 0, 1);
  for (let i = 0; i < 3; i++) { const a = i * 2.09; const l = box(LD, .08, 1.2, .08, mat(0xb0b4bc), Math.cos(a) * .9, .5, Math.sin(a) * .9, 1); l.rotation.z = Math.cos(a) * .5; l.rotation.x = -Math.sin(a) * .5; add(LD, new THREE.CylinderGeometry(.22, .22, .06, 12), mat(0x8a8e96), Math.cos(a) * 1.15, .03, Math.sin(a) * 1.15, 1) }
  const solM = new THREE.MeshStandardMaterial({ color: 0x2a4aa8, roughness: .3, metalness: .5, emissive: 0x0a1440 }); for (const s of [1, -1]) { const p = add(LD, new THREE.CylinderGeometry(.75, .75, .05, 10), solM, s * 1.6, 1.4, 0, 1) }
  const arm = box(LD, .06, 1.4, .06, mat(0xe8e8e8), .4, 2.0, .3, 1); arm.rotation.z = -.5;
  // drifting dust and thin frost haze
  const DUST = []; for (let i = 0; i < 80; i++) { const g = glowSprite(scene, 0xe8b890, .25 + hash(i) * .3, 0, 0, 0); g.userData = { x: -30 + hash(i) * 60, y: .3 + hash(i * 3) * 6, z: -40 + hash(i * 5) * 40, s: .5 + hash(i * 7) }; DUST.push(g) }
  makePanel(V(0, 6.2, -1), 0, 4.2, 0xffd0b0, 0xff8a4a);
  function draw(t) {
    const gold = '#ffd95a', pk = '#ffd0b0', ic = '#bfe6ff';
    if (t < M.who) { bgS(t, '#1a0c08', '#2e160e', 'rgba(255,208,176,.07)'); txt('POLO NORTE', 360, 76, 72, '#fff'); txt('DE MARTE', 360, 146, 58, pk, { glow: '#ff6a3a' }); mars2D(360, 430, 170, t) }
    else if (t < M.now) { bgS(t, '#1a0c08', '#2e160e', 'rgba(255,208,176,.07)'); txt('ANTES SE CREÍA', 360, 70, 54, '#fff'); iceCube2D(200, 360, .95, 25 * ss(ramp(t, M.who + 1.4, Ln.g1.end - .6)), t); const k = ss(ramp(t, M.who + 1.4, Ln.g1.end - .6));
      txt(Math.round(25 * k) + '%', 500, 330, 130, '#ff8a5a', { glow: '#ff3a1a' }); txt('DE POLVO', 500, 420, 40, '#fff'); sg.globalAlpha = sr(t, M.who + 1.0, M.who + 1.6); pill('CAPA DE ARRIBA', 360, 600, '#5a2a14', '#fff', 34); sg.globalAlpha = 1 }
    else if (t < M.team) { bgS(t, '#06121e', '#0e2234', 'rgba(191,230,255,.08)'); txt('NUEVO ESTUDIO', 360, 70, 58, ic, { glow: '#5ac8ff' }); iceCube2D(200, 360, .95, 3, t); const k = ss(ramp(t, M.now + .3, M.now + 1.6)); txt('~' + Math.max(3, Math.round(lerp(25, 3, k))) + '%', 500, 330, 130, '#fff', { glow: '#5ac8ff' }); txt('DE POLVO', 500, 420, 40, ic);
      stampMark('MÁS LIMPIO', 360, 600, ramp(t, Ln.g2.end - .9, Ln.g2.end - .4), gold, -.05, 60) }
    else if (t < M.trick) { bgS(t, '#0a0e1a', '#141c30', 'rgba(255,216,144,.07)'); txt('UNIV. DE WASHINGTON', 360, 70, 50, '#fff'); pill('EE.UU.', 360, 140, '#1a3a6a', '#fff', 30); lander2D(220, 420, 1.0, t); txt('PHOENIX', 220, 520, 34, gold);
      sg.globalAlpha = sr(t, M.team + 3.4, M.team + 4.2); probe2D(530, 300, .55, t); txt('ORBITADORES', 530, 420, 32, gold); sg.globalAlpha = 1; mars2D(360, 860, 260, t) }
    else if (t < M.korolev) { bgS(t, '#04101e', '#0a1e30', 'rgba(191,230,255,.08)'); txt('EL TRUCO', 360, 70, 80, ic, { glow: '#5ac8ff' }); snowflake(200, 300, 90, '#fff', t); txt('NIEVE DE', 200, 440, 32, '#fff'); txt('LA TIERRA', 200, 480, 32, '#fff'); check(200, 580, 40, '#5aff8a', sr(t, M.trick + 2.0, M.trick + 2.8));
      sg.globalAlpha = sr(t, M.trick + 3.4, M.trick + 4.0); moon2D(520, 300, 90); txt('SUELO DE', 520, 440, 32, '#fff'); txt('LA LUNA', 520, 480, 32, '#fff'); cross(520, 580, 36, '#ff3a4a', sr(t, Ln.g4.end - 1.2, Ln.g4.end - .6)); sg.globalAlpha = 1 }
    else if (t < M.sandwich) { bgS(t, '#140a06', '#26140a', 'rgba(255,208,176,.07)'); txt('CRÁTER KOROLEV', 360, 66, 58, '#fff'); const k = ss(ramp(t, M.korolev + 2.0, M.korolev + 3.6)), k2 = ss(ramp(t, M.korolev + 5.0, Ln.g5.end - .6));
      txt('ANTES', 140, 200, 36, '#ff8a5a'); bar(230, 180, 420, 40, .22 * k * 3.2, '#ff6a3a'); txt('15-22%', 440, 260, 44, '#fff'); sg.globalAlpha = cl(k2 * 3); txt('AHORA', 140, 360, 36, ic); bar(230, 340, 420, 40, .004 * 3.2 * k2 + .01, '#5ac8ff'); txt('0,2-0,4%', 440, 420, 44, '#fff'); sg.globalAlpha = 1;
      stampMark('< 0,5%', 360, 570, ramp(t, Ln.g5.end - .9, Ln.g5.end - .4), gold, -.06, 90) }
    else if (t < M.pub) { bgS(t, '#0a0e1a', '#141c30', 'rgba(191,230,255,.07)'); txt('SÁNDWICH', 360, 64, 74, '#fff'); txt('HELADO', 360, 130, 54, ic, { glow: '#5ac8ff' }); layers2D(110, 220, 500, 280, 7, t, sr(t, M.sandwich + 6.0, M.sandwich + 7.0));
      sg.globalAlpha = sr(t, M.sandwich + 2.6, M.sandwich + 3.2); pill('LIMPIO', 200, 560, '#2a5a8a', '#fff', 30); pill('CON POLVO', 500, 560, '#6a3a1a', '#fff', 30); sg.globalAlpha = sr(t, M.sandwich + 6.0, M.sandwich + 6.6); txt('MÁS CALOR → SE EVAPORA', 360, 650, 32, gold); sg.globalAlpha = 1 }
    else { bgS(t, '#100a06', '#20140a', 'rgba(255,216,144,.07)'); txt('LA HISTORIA', 360, 66, 62, '#fff'); txt('DEL CLIMA', 360, 130, 54, gold, { glow: '#ff9a00' }); layers2D(140, 200, 300, 300, 9, t, 0); clock2D(560, 350, 80, (t - M.pub) * 3);
      stampMark('NPJ SPACE EXPLORATION', 360, 600, ramp(t, Ln.g7.end - 2.4, Ln.g7.end - 1.8), gold, -.04, 38) }
    scanlines(.04); frameEdge('rgba(255,208,176,.6)');
  }
  const sc_ = [-6, 4, -42], lc = [5, 1.2, -10];
  const K = autoK([[0, [8, 3, -2], sc_, 54], [M.title - .3, [-14, 4, -8], sc_, 56], [M.title + .9, [0, 4.8, 6.8], [0, 5.0, -1], 60]],
    [M.who, M.now, M.team, M.trick, M.korolev, M.sandwich, M.pub],
    [[[[0, 20, 6], [0, 0, -30], 60], [[10, 18, 2], [0, 0, -30], 60], 2.4], null, [[[9, 2.2, -5.5], lc, 48], [[1.5, 2.6, -5], lc, 48], 2.6], null, [[[12, 2, -6], sc_, 56], [[-12, 2.5, -5], sc_, 56], 2.4], [[[6, 1.4, -11], [-6, 3.5, -42], 52], [[-15, 1.8, -10], [-6, 3.5, -42], 52], 2.6], null],
    [[M.endcard, [-10, 4, -6], sc_, 56], [C.dur, [8, 4.5, -6], sc_, 56]]);
  frame = function (t) {
    DUST.forEach((g, i) => { const u = g.userData; g.position.set(((u.x + t * 1.6 * u.s + 30) % 60) - 30, u.y + Math.sin(t + i) * .2, u.z); g.material.opacity = .35 });
    LD.rotation.y = -.5; arm.rotation.z = -.5 + Math.sin(t * .8) * .15;
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.who, 2.4], [M.team, 2.6], [M.korolev, 2.4], [M.sandwich, 2.6]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .16 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .4);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .04, tint: 'rgba(255,150,90,.04)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.now, M.team, M.trick, M.korolev, M.sandwich, M.pub]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿VIVIRÍAS EN EL<br>POLO DE MARTE?', qs: 96, a: 'SÍ', b: 'NO', cta: 'COMENTÁ  SÍ  o  NO', nxt: 'Seguime para más <i>espacio</i>' } : null };
    overlay(t, O);
  };
}
// ==================================================================================== PART 3 — SOUVENIRS DE PIEDRA (cueva con fogata, piedritas de colores, hachas)
if (P == 3) {
  scene.background = new THREE.Color(0x1a0e08); scene.fog = new THREE.Fog(0x2a1a10, 20, 70);
  hemi.color.setHex(0xffe0c0); hemi.groundColor.setHex(0x4a3020); hemi.intensity = 2.2; R.toneMappingExposure = 1.5;
  const rT = tex(512, 512, (g, w, h) => { g.fillStyle = '#8a6a4e'; g.fillRect(0, 0, w, h); blot(g, w, h, 70, .35, '110,80,56', 70); speck(g, w, h, 9000, .35, '50,36,26'); g.strokeStyle = 'rgba(60,40,26,.14)'; g.lineWidth = 2; for (let i = 0; i < 30; i++) { g.beginPath(); g.moveTo(hash(i) * w, hash(i * 3) * h); g.lineTo(hash(i * 5) * w, hash(i * 7) * h); g.stroke() } }, 4, 4);
  const cG = rockGeo(3, 4); const cave = add(scene, cG, new THREE.MeshStandardMaterial({ map: rT, roughness: .95, side: THREE.BackSide }), 0, 4, -12); cave.scale.set(18, 10, 18);
  const fT = tex(512, 512, (g, w, h) => { g.fillStyle = '#9a7a5a'; g.fillRect(0, 0, w, h); blot(g, w, h, 60, .3, '120,96,70', 60); speck(g, w, h, 12000, .3, '60,44,30') }, 8, 8);
  add(scene, new THREE.PlaneGeometry(60, 60).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: fT }), 0, 0, -12, 2);
  // cave mouth: daylight glow
  const mouth = glowSprite(scene, 0xfff0d0, 22, 10, 4, -28); mouth.material.opacity = .55; const dl = new THREE.PointLight(0xfff0d8, 30, 40, 1.2); dl.position.set(8, 5, -24); scene.add(dl);
  // fire
  const FIRE = grp(scene); FIRE.position.set(0, 0, -10); for (let i = 0; i < 7; i++) { const l = box(FIRE, .14, .14, 1.4, mat(0x3a2414), 0, .12, 0, 1); l.rotation.y = i * .9; l.rotation.x = .15 }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; const s = add(FIRE, rockGeo(i + 90, 1), mat(0x6a5a50), Math.cos(a) * 1.0, .12, Math.sin(a) * 1.0, 1); s.scale.setScalar(.22) }
  const FL = []; for (let i = 0; i < 8; i++) { const g = glowSprite(FIRE, i % 2 ? 0xff8a20 : 0xffd060, 1.2 + hash(i) * .8, 0, .5, 0); FL.push(g) } const fGlow = glowSprite(FIRE, 0xff7a20, 9, 0, 1, 0); fGlow.material.opacity = .4;
  const fireL = new THREE.PointLight(0xff9a40, 40, 30, 1.3); fireL.position.set(0, 1.6, -10); fireL.castShadow = true; scene.add(fireL);
  const SPARK = []; for (let i = 0; i < 30; i++) { const g = glowSprite(scene, 0xffb040, .14, 0, 0, 0); g.userData = { u: hash(i), o: hash(i * 3) }; SPARK.push(g) }
  // colorful pebbles (collection) on a flat stone
  const SLAB = add(scene, rockGeo(12, 2), mat(0x7a6a5a), 3.2, .15, -7.5, 1); SLAB.scale.set(1.6, .3, 1.1);
  const PEB = []; const pcs = [0xe05a3a, 0xe8b040, 0x5ab06a, 0x4a8ad0, 0xc86ad0, 0xf0e0c0, 0xa03a2a, 0x3ac0b0];
  for (let i = 0; i < 16; i++) { const m = new THREE.MeshStandardMaterial({ color: pcs[i % 8], roughness: .35, metalness: .05 }); const p = add(scene, rockGeo(i * 3 + 1, 2), m, 3.2 + (hash(i * 3) - .5) * 2.2, .42, -7.5 + (hash(i * 5) - .5) * 1.4, 1); p.scale.set(.15 + hash(i) * .08, .1, .13 + hash(i * 7) * .07); PEB.push(p) }
  // handaxes (flattened teardrops)
  const axM = new THREE.MeshStandardMaterial({ color: 0x8a7a68, roughness: .7, flatShading: true }); const AX = [];
  for (let i = 0; i < 4; i++) { const g = new THREE.SphereGeometry(.5, 8, 6); const pa = g.attributes.position; for (let k = 0; k < pa.count; k++) { const y = pa.getY(k); pa.setX(k, pa.getX(k) * (1 - (y + .5) * .6)); pa.setZ(k, pa.getZ(k) * .3) } g.computeVertexNormals(); const a = add(scene, g, axM, -3.2 + i * .9, .2, -7 + (i % 2) * .5, 1); a.rotation.set(-PI / 2 + .1, 0, hash(i) * 2); a.scale.set(1, 1.6, 1); AX.push(a) }
  const fos = add(scene, new THREE.TorusGeometry(.12, .03, 6, 20), basic(0xf4e8c8), -3.2, .37, -7, 0); fos.rotation.x = -PI / 2;
  makePanel(V(0, 6.0, -1), 0, 4.2, 0xffe0a0, 0xffa030);
  function draw(t) {
    const gold = '#ffd95a', am = '#ffe0a0';
    if (t < M.who) { bgS(t, '#140a04', '#26140a', 'rgba(255,224,160,.07)'); txt('HACE 500.000', 360, 76, 72, '#fff'); txt('AÑOS', 360, 146, 56, am, { glow: '#ffa030' }); for (let i = 0; i < 8; i++) pebble2D(150 + (i % 4) * 140, 340 + Math.floor(i / 4) * 140, 46, PCOL[i], hash(i) * 3, i) }
    else if (t < M.time) { bgS(t, '#140a04', '#26140a', 'rgba(255,224,160,.07)'); txt('CUEVA DE QESEM', 360, 66, 60, '#fff'); pill('ISRAEL', 360, 140, '#1a3a6a', '#fff', 30); const k = ss(ramp(t, M.who + 2.4, M.who + 4.4));
      for (let i = 0; i < 12; i++) { sg.globalAlpha = cl(k * 12 - i); const x = 130 + (i % 4) * 150, y = 260 + Math.floor(i / 4) * 110 - (1 - cl(k * 12 - i)) * 40; pebble2D(x, y, 38, PCOL[i % 8], hash(i * 3) * 3, i) } sg.globalAlpha = 1;
      stampMark('SIN USO PRÁCTICO', 360, 620, ramp(t, Ln.k1.end - 1.4, Ln.k1.end - .8), '#ff8a5a', -.05, 46) }
    else if (t < M.axes) { bgS(t, '#0a0e1a', '#141c30', 'rgba(255,216,144,.07)'); txt('JUNTÁNDOLAS', 360, 66, 62, '#fff'); const k = ss(ramp(t, M.time + .6, Ln.k2.end - .6)); txt(fmt(200000 * k), 360, 210, 110, gold, { glow: '#ff9a00' }); txt('AÑOS', 360, 300, 44, '#fff');
      const x0 = 90, x1 = 630; bar(x0, 400, x1 - x0, 26, 1, '#3a2a1a'); sg.fillStyle = '#ffb040'; sg.fillRect(x0, 400, (x1 - x0) * .4 * k, 26); txt('400.000', x0 + 40, 470, 26, '#fff', { w: 700 }); txt('200.000', x0 + (x1 - x0) * .4, 470, 26, '#fff', { w: 700 }); txt('HOY', x1 - 20, 470, 26, '#fff', { w: 700 }); for (let i = 0; i < Math.floor(8 * k); i++) pebble2D(x0 + 10 + i * 26, 380 - (i % 2) * 14, 12, PCOL[i % 8], i, i);
      sg.globalAlpha = sr(t, Ln.k2.end - 1.8, Ln.k2.end - 1.2); pill('AÑOS ATRÁS', 360, 560, '#5a3a1a', '#fff', 32); sg.globalAlpha = 1 }
    else if (t < M.old) { bgS(t, '#140a04', '#26140a', 'rgba(255,224,160,.07)'); txt('VALLE DE SAKHNIN', 360, 66, 54, '#fff'); handaxe2D(220, 380, 1.15, -.1, true, 0, 0); const k = ss(ramp(t, M.axes + 4.0, Ln.k3.end - .8));
      sg.globalAlpha = sr(t, M.axes + 2.4, M.axes + 3.0); pill('FÓSIL', 220, 180, '#8a6a10', '#fff', 30); sg.globalAlpha = 1; txt(Math.round(10 * k), 520, 320, 140, gold, { glow: '#ff9a00' }); txt('DE MÁS DE', 520, 420, 34, '#fff'); txt(Math.round(200 * k), 520, 500, 80, '#fff'); txt('HACHAS', 520, 570, 34, am) }
    else if (t < M.idea) { bgS(t, '#0a0e1a', '#141c30', 'rgba(255,216,144,.07)'); txt('HERRAMIENTAS', 360, 66, 62, '#fff'); txt('VIEJÍSIMAS', 360, 130, 48, am); handaxe2D(360, 400, 1.15, .1, false, 1, sr(t, M.old + 2.6, M.old + 3.6));
      sg.globalAlpha = sr(t, M.old + 2.6, M.old + 3.2); pill('BORDE REAFILADO', 360, 610, '#2a4a6a', '#fff', 34); sg.globalAlpha = 1 }
    else if (t < M.mem) { bgS(t, '#1a0c06', '#2e180a', 'rgba(255,224,160,.07)'); txt('UNIV. DE TEL AVIV', 360, 66, 54, '#fff'); txt('PROPONE:', 360, 130, 40, am); pebble2D(360, 340, 90 + 4 * Math.sin(t * 3), '#e05a3a', .3, 2); burst(360, 340, 170, 'rgba(255,217,90,.5)', t);
      stampMark('SOUVENIRS', 360, 560, ramp(t, M.idea + 2.6, M.idea + 3.2), gold, -.06, 80); sg.globalAlpha = sr(t, Ln.k5.end - 1.6, Ln.k5.end - 1.0); txt('PARA ACORDARSE', 360, 660, 36, '#fff'); sg.globalAlpha = 1 }
    else if (t < M.pub) { bgS(t, '#140a1a', '#24102e', 'rgba(255,200,230,.07)'); txt('MEMORIA EXTERNA', 360, 66, 58, '#fff'); pebble2D(150, 300, 56, '#4a8ad0', .2, 3); arrow(230, 300, 330, 300, gold, sr(t, M.mem + 1.0, M.mem + 1.8), 8); brain2D(480, 300, .9, '#f0a0c0', t);
      sg.globalAlpha = sr(t, M.mem + 2.4, M.mem + 3.0); pill('REAL', 220, 480, '#1a5a3a', '#fff', 38); check(220, 560, 30, '#5aff8a', sr(t, M.mem + 2.8, M.mem + 3.4)); pill('IMAGINADO', 500, 480, '#5a1a3a', '#fff', 38); cross(500, 560, 26, '#ff3a4a', sr(t, M.mem + 3.4, M.mem + 4.0)); sg.globalAlpha = 1 }
    else { bgS(t, '#100a06', '#20140a', 'rgba(255,216,144,.07)'); txt('OJO', 360, 76, 90, '#ff8a6a', { glow: '#ff3a2a' }); pill('HIPÓTESIS', 360, 200, '#5a3a1a', '#fff', 46); question(360, 360, 150, gold, t);
      stampMark('FALTA PROBARLA', 360, 500, ramp(t, M.pub + 1.4, M.pub + 2.0), '#ff3a4a', -.05, 52); sg.globalAlpha = sr(t, Ln.k7.end - 2.2, Ln.k7.end - 1.6); txt('EVOLUTIONARY ANTHROPOLOGY', 360, 640, 30, am, { w: 800 }); sg.globalAlpha = 1 }
    scanlines(.04); frameEdge('rgba(255,224,160,.6)');
  }
  const pc = [3.2, .4, -7.5], ac = [-2, .3, -7], fc = [0, 1, -10];
  const K = autoK([[0, [5.5, 1.6, -4.5], pc, 50], [M.title - .3, [-3, 2.6, -3], fc, 56], [M.title + .9, [0, 4.6, 6.8], [0, 4.8, -1], 60]],
    [M.who, M.time, M.axes, M.old, M.idea, M.mem, M.pub],
    [[[[5.2, 1.4, -5.2], pc, 44], [[1.6, 1.5, -5], pc, 44], 2.6], null, [[[-1, 1.4, -4.6], ac, 46], [[-4.6, 1.5, -4.8], ac, 46], 2.4], null, [[[3, 2.6, -3], fc, 54], [[-3, 2.8, -3.5], fc, 54], 2.4], [[[-0.5, 1.8, -4], pc, 50], [[5.5, 2, -4.5], pc, 50], 2.4], null],
    [[M.endcard, [-5, 2.8, -3], fc, 56], [C.dur, [5, 3, -3], pc, 56]]);
  frame = function (t) {
    const fl = .8 + .2 * Math.sin(t * 11) * Math.sin(t * 7.3); fireL.intensity = 40 * fl; fGlow.material.opacity = .35 * fl + .05;
    FL.forEach((g, i) => { const w = (t * 1.4 + i / 8) % 1; g.position.set(Math.sin(i * 2 + t * 3) * .25, .3 + w * 1.6, Math.cos(i * 3 + t * 2) * .25); g.material.opacity = .9 * (1 - w); g.scale.setScalar((1.6 - w) * (1 + hash(i) * .5)) });
    SPARK.forEach(g => { const u = g.userData, w = (t * .35 + u.u) % 1; g.position.set(Math.sin(u.o * 9 + t) * .8 * w, .5 + w * 6, -10 + Math.cos(u.o * 7 + t) * .8 * w); g.material.opacity = .9 * (1 - w) });
    PEB.forEach((p, i) => p.rotation.y = Math.sin(t * .3 + i) * .05);
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.who, 2.6], [M.axes, 2.4], [M.idea, 2.4], [M.mem, 2.4]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .16 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .4);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .04, tint: 'rgba(255,150,60,.05)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.time, M.axes, M.old, M.idea, M.mem, M.pub]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿GUARDÁS PIEDRITAS<br>DE TUS VIAJES?', qs: 88, a: 'SÍ', b: 'NO', cta: 'COMENTÁ  SÍ  o  NO', nxt: 'Seguime para más <i>historia</i>' } : null };
    overlay(t, O);
  };
}
run([null, frame, frame, frame]);
