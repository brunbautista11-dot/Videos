// Virales 01/12/2026 — 3 shorts originales, todo dibujado por código (sin material de terceros).
// p1: primer astronauta extranjero en la estación china · p2: computadora con neuronas vivas · p3: la banda de marcha más grande del mundo
import { THREE, PART, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, sn, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, sph, glowSprite, grp, hemi, LI, path, evalPath, setCam, rig, init, overlay, run } from './core.js';
const P = PART;
const CFG = {
  1: { title: 'PRIMER<br>VISITANTE', ts: 116, tag: 'ESPACIO<b>HISTÓRICO</b>', sub: 'ESTACIÓN ESPACIAL CHINA', spk: { n: ['#9ad8ff', '', 0], q: ['#ffd95a', '', 0] } },
  2: { title: 'NEURONAS<br>QUE PIENSAN', ts: 104, tag: 'TECNOLOGÍA<b>NUEVO ESTUDIO</b>', sub: 'COMPUTADORA VIVA', spk: { n: ['#ff9ae8', '', 0], q: ['#ffd95a', '', 0] } },
  3: { title: 'RÉCORD<br>MUNDIAL', ts: 124, tag: 'MÚSICA<b>RÉCORD</b>', sub: 'LA BANDA MÁS GRANDE', spk: { n: ['#ffc070', '', 0], q: ['#ffd95a', '', 0] } },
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
// ==================================================================================== PART 1 — ESTACIÓN ESPACIAL CHINA (órbita, Tierra azul, estación en T, cápsula)
if (P == 1) {
  scene.background = new THREE.Color(0x01030a); scene.fog = new THREE.Fog(0x01030a, 300, 600); R.toneMappingExposure = 1.1;
  hemi.color.setHex(0xbcd4ff); hemi.groundColor.setHex(0x0a1430); hemi.intensity = .55;
  starField(4000, 260, -1, 1.6); starField(600, 250, -1, 3.2);
  const sun = new THREE.DirectionalLight(0xfff4e6, 3.0); sun.position.set(60, 40, 30); scene.add(sun);
  add(scene, new THREE.CircleGeometry(5, 32), basic(0xfffbe8, { fog: false }), 150, 90, -160).lookAt(0, 0, 0); glowSprite(scene, 0xfff0c8, 70, 150, 90, -158).material.opacity = .8;
  const eT = tex(1024, 512, (g, w, h) => { g.fillStyle = '#1a4ea8'; g.fillRect(0, 0, w, h); blot(g, w, h, 70, .9, '60,130,60', 120); blot(g, w, h, 40, .7, '190,160,100', 90); blot(g, w, h, 50, .3, '255,255,255', 60); speck(g, w, h, 3000, .1, '255,255,255') });
  const EARTH = add(scene, new THREE.SphereGeometry(80, 64, 48), new THREE.MeshStandardMaterial({ map: eT, roughness: .8, emissive: 0x0c2a6a, emissiveIntensity: .6 }), 0, -92, -50); EARTH.rotation.x = PI / 2 - .35;
  const atm = glowSprite(scene, 0x5aaaff, 210, 0, -92, -50); atm.material.opacity = .55;
  // T-shaped station (generic, primitives): central module + two side modules + solar wings
  const ST = grp(scene); ST.position.set(0, 6, -26); const wM = new THREE.MeshStandardMaterial({ color: 0xe6e9ee, roughness: .45, metalness: .3 });
  const solT = tex(256, 128, (g, w, h) => { g.fillStyle = '#10265a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a8adf'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke() } for (let j = 0; j <= 4; j++) { g.beginPath(); g.moveTo(0, j * 32); g.lineTo(w, j * 32); g.stroke() } });
  const solM = new THREE.MeshStandardMaterial({ map: solT, roughness: .3, metalness: .6, emissive: 0x081440, side: THREE.DoubleSide });
  const core = add(ST, new THREE.CylinderGeometry(1.1, 1.1, 9, 24), wM, 0, 0, 0, 1); core.rotation.x = PI / 2;
  const cross_ = add(ST, new THREE.CylinderGeometry(.95, .95, 14, 24), wM, 0, 0, -4.6, 1); cross_.rotation.z = PI / 2;
  for (const sx of [-1, 1]) { const w = add(ST, new THREE.BoxGeometry(9, .06, 3.2), solM, sx * 12.5, 0, -4.6, 0); for (const sz of [-1, 1]) add(ST, new THREE.BoxGeometry(4, .06, 2.6), solM, sx * 2.6, 2.4, -1 + sz * .5 + 1, 0).rotation.x = .2 * sz }
  for (let i = 0; i < 5; i++) add(ST, new THREE.TorusGeometry(1.12, .06, 6, 24), mat(0xb0b6c0), 0, 0, -3.6 + i * 2, 0);
  const CAP = grp(ST); CAP.position.set(0, 0, 5.4); { const c1 = add(CAP, new THREE.CylinderGeometry(.5, .9, 1.3, 20), new THREE.MeshStandardMaterial({ color: 0x6a6258, roughness: .7 }), 0, 0, .6, 1); c1.rotation.x = -PI / 2; const c2 = add(CAP, new THREE.SphereGeometry(.75, 20, 12), wM, 0, 0, 1.6, 1); c2.scale.set(1, 1, .9) }
  const capGlow = glowSprite(CAP, 0xff8a3a, 4, 0, 0, 0); capGlow.material.opacity = 0;
  makePanel(V(0, 9.2, 7), 0, 4.2, 0x9ad8ff, 0x3a8aff);
  function draw(t) {
    const gold = '#ffd95a', ic = '#9ad8ff', bgA = '#040c1e', bgB = '#0a1a36', gr_ = 'rgba(154,216,255,.08)';
    if (t < M.who) { bgS(t, bgA, bgB, gr_); txt('ESTACIÓN', 360, 76, 70, '#fff'); txt('ESPACIAL CHINA', 360, 144, 50, ic, { glow: '#3a8aff' }); station2D(360, 470, .95, t); }
    else if (t < M.launch) { bgS(t, '#04140c', '#0a2a18', 'rgba(140,255,180,.07)'); txt('PAKISTÁN', 360, 74, 76, '#fff'); flagPK(360, 290, 300 * ss(ramp(t, M.who, M.who + .5)));
      txt('1er PAQUISTANÍ', 360, 480, 50, '#7aff9a', { glow: '#2aff6a' }); txt('EN ÓRBITA', 360, 540, 46, '#fff'); stampMark('HISTÓRICO', 360, 640, ramp(t, Ln.b1.end - .9, Ln.b1.end - .4), gold, -.06, 56) }
    else if (t < M.plan) { bgS(t, '#120a04', '#2a1608', 'rgba(255,200,140,.07)'); const k = ss(ramp(t, M.launch + 1.0, Ln.b2.end)); txt('24 NOV 2026', 360, 66, 62, gold, { glow: '#ff9a00' });
      rocket2D(220, 470 - k * 200, .95, t, k > .02 ? 1 : 0); sg.globalAlpha = sr(t, M.launch + 1.6, M.launch + 2.2); pill('SHENZHOU-24', 510, 300, '#2a4a8a', '#fff', 34); sg.globalAlpha = sr(t, M.launch + 3.4, M.launch + 4.0); pill('LARGA MARCHA 2F', 490, 420, '#8a2a2a', '#fff', 30); sg.globalAlpha = 1 }
    else if (t < M.station) { bgS(t, bgA, bgB, gr_); txt('LA PREPARACIÓN', 360, 66, 58, '#fff'); const k = ss(ramp(t, M.plan + .6, M.plan + 2.4)); sg.strokeStyle = 'rgba(255,255,255,.3)'; sg.lineWidth = 8; sg.beginPath(); sg.moveTo(110, 200); sg.lineTo(610, 200); sg.stroke(); sg.strokeStyle = gold; sg.beginPath(); sg.moveTo(110, 200); sg.lineTo(110 + 500 * k, 200); sg.stroke();
      circ(110, 200, 16, gold); circ(610, 200, 16, k > .98 ? gold : '#555'); txt('FEB 2025', 130, 260, 34, '#fff'); txt('NOV 2026', 590, 260, 34, '#fff');
      const k2 = sr(t, M.plan + 3.2, M.plan + 3.8), k3 = sr(t, Ln.b3.end - 1.4, Ln.b3.end - .7); sg.globalAlpha = k2; personIcon(250, 560, 190, '#9ad8ff'); sg.globalAlpha = k2 * (1 - .65 * k3); personIcon(470, 560, 190, '#9ad8ff'); sg.globalAlpha = k2; txt('2 CANDIDATOS', 360, 620, 40, '#fff'); sg.globalAlpha = 1; check(250, 360, 34, '#5aff8a', k3) }
    else if (t < M.days) { bgS(t, bgA, bgB, gr_); txt('TIANGONG', 360, 64, 74, ic, { glow: '#3a8aff' }); station2D(360, 290, .72, t, sr(t, M.station + 1.8, M.station + 2.4)); txt('3 MÓDULOS EN "T"', 360, 470, 38, '#fff');
      const k = sr(t, M.station + 3.6, M.station + 4.2); sg.globalAlpha = k; for (let i = 0; i < 4; i++) { const kk = sr(t, M.station + 4 + i * .35, M.station + 4.3 + i * .35); circ(150 + i * 140, 580, 46 * kk, i % 2 ? '#3a8aff' : '#7aff9a', 'rgba(150,220,255,.5)'); txt(String(i + 1), 150 + i * 140, 582, 44 * kk, '#04121e') }
      txt('EXPERIMENTOS', 360, 660, 36, gold); sg.globalAlpha = 1 }
    else if (t < M.back) { bgS(t, bgA, bgB, gr_); txt('¿CUÁNTO ESTUVO?', 360, 66, 58, '#fff'); const k = ss(ramp(t, M.days + .6, M.days + 1.6)), k2 = ss(ramp(t, Ln.b5.end - 2.6, Ln.b5.end - 1.0));
      calendar2D(190, 290, 1.0, '5', 'DÍAS', '#e84a3a'); txt('ESTA VISITA', 190, 420, 30, ic); sg.globalAlpha = cl(k2 * 2); calendar2D(530, 290, 1.0, '~6', 'MESES', '#3a6ae8'); txt('MISIÓN NORMAL', 530, 420, 30, ic); sg.globalAlpha = 1;
      bar(90, 500, 540, 34, .028 * k, '#ff6a4a'); bar(90, 560, 540, 34, k2, '#5a9aff'); txt('5 días', 90, 470, 26, '#fff', { a: 'left' }); txt('~180 días', 630, 620, 26, '#fff', { a: 'right' }) }
    else if (t < M.year) { bgS(t, '#140a04', '#2a1a0a', 'rgba(255,210,150,.07)'); txt('LA VUELTA', 360, 64, 74, '#fff'); const k = ss(ramp(t, M.back + 1.0, Ln.b6.end - .8)); earth2D(360, 760, 330);
      capsule2D(360, 160 + k * 300, .9, t, sr(t, M.back + 3.2, M.back + 3.8)); txt('29 NOV', 130, 170, 40, gold, { a: 'left' }); txt('SHENZHOU-23', 590, 170, 30, ic, { a: 'right' });
      const k2 = ss(ramp(t, M.back + 2.6, M.back + 4.0)); txt((5.5 * k2).toFixed(1).replace('.', ',') + ' H', 140, 330, 64, '#fff', { glow: '#ff7a2a' }); sg.globalAlpha = sr(t, Ln.b6.end - 1.8, Ln.b6.end - 1.2); pill('DESIERTO DE GOBI', 360, 650, '#8a5a1a', '#fff', 34); sg.globalAlpha = 1 }
    else { bgS(t, bgA, bgB, gr_); txt('SE QUEDÓ ARRIBA', 360, 64, 58, '#fff'); const k = ss(ramp(t, M.year + 1.2, Ln.b7.end - .4)); txt(fmt(365 * k), 360, 280, 160, gold, { glow: '#ff9a00' }); txt('DÍAS SEGUIDOS', 360, 390, 44, '#fff');
      station2D(360, 560, .45, t); stampMark('1 AÑO', 560, 470, ramp(t, Ln.b7.end - 1.2, Ln.b7.end - .7), '#ff4a4a', -.12, 64) }
    scanlines(.04); frameEdge('rgba(154,216,255,.6)');
  }
  const sc_ = [0, 6, -26];
  const K = autoK([[0, [16, 9, 0], sc_, 54], [M.title - .3, [-16, 5, -4], sc_, 56], [M.title + .9, [0, 7.9, 14.2], [0, 7.9, 7], 60]],
    [M.who, M.launch, M.plan, M.station, M.days, M.back, M.year],
    [null, null, null, [[[22, 10, -14], sc_, 50], [[14, 16, 2], sc_, 50], 2.6], null, [[[6, 4, -10], [0, 6, -21], 52], [[-4, -2, -8], [0, 2, -21], 56], 2.6], null],
    [[M.endcard, [-16, 12, -6], sc_, 56], [C.dur, [16, 10, -4], sc_, 56]]);
  frame = function (t) {
    EARTH.rotation.y = t * .015; ST.rotation.y = Math.sin(t * .1) * .08; ST.rotation.z = Math.sin(t * .07) * .03;
    const kb = ramp(t, M.back + .2, M.back + 2.8); CAP.position.set(0, -kb * 6, 5.4 + kb * 3); CAP.visible = kb < 1; capGlow.material.opacity = kb > 0 && kb < 1 ? .9 * Math.sin(kb * PI) : 0;
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.station, 2.6], [M.back, 2.6]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .16 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .35);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .04, tint: 'rgba(90,160,255,.04)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.launch, M.plan, M.station, M.days, M.back, M.year]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿AGUANTARÍAS<br>1 AÑO ARRIBA?', qs: 100, a: 'SÍ', b: 'NO', cta: 'COMENTÁ  SÍ  o  NO', nxt: 'Seguime para más <i>espacio</i>' } : null };
    overlay(t, O);
  };
}
function neuron2D(x, y, r, col, t = 0, i = 0) { sg.save(); sg.strokeStyle = col; sg.lineWidth = 3; sg.lineCap = 'round'; for (let k = 0; k < 5; k++) { const a = k * 1.26 + i, l = r * (2.2 + hash(i + k) * 1.2); sg.beginPath(); sg.moveTo(x, y); sg.quadraticCurveTo(x + Math.cos(a + .4) * l * .6, y + Math.sin(a + .4) * l * .6, x + Math.cos(a) * l, y + Math.sin(a) * l); sg.stroke() }
  circ(x, y, r * (1 + .08 * Math.sin(t * 4 + i)), col, col); sg.restore() }
function net2D(cx, cy, w, h, n, t, col, k = 1, seed = 0, flat = 0) { const pts = []; for (let i = 0; i < n; i++) pts.push([cx + (hash(i * 3.1 + seed) - .5) * w, cy + (hash(i * 5.7 + seed) - .5) * h * (flat ? .35 : 1)]);
  sg.lineWidth = 2; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); if (d < w * .28 && hash(i * 13 + j) < k) { const p = .5 + .5 * Math.sin(t * 5 + i + j); sg.strokeStyle = `rgba(255,150,230,${.25 + .5 * p})`; sg.beginPath(); sg.moveTo(...pts[i]); sg.lineTo(...pts[j]); sg.stroke() } }
  pts.forEach((p, i) => circ(p[0], p[1], 7 + 3 * Math.sin(t * 3 + i), col, col)); return pts }
function wave2D(x0, y, w, h, t, kind, col) { sg.strokeStyle = col; sg.lineWidth = 6; sg.lineJoin = 'round'; sg.shadowColor = col; sg.shadowBlur = 16; sg.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, ph = (u * 4 - t * .8) % 1; let v = 0;
    if (kind == 0) v = (ph + 1) % 1 < .15 ? 1 : 0; else v = ((ph + 1) % 1 < .08 || ((ph + 1) % 1 > .3 && (ph + 1) % 1 < .38)) ? 1 : 0; sg.lineTo(x0 + u * w, y - v * h) } sg.stroke(); sg.shadowBlur = 0 }
function chip2D(x, y, s, col = '#3a3a48', t = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#c8b060'; for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) { sg.fillRect(-70 + i * 26, sd * 80 - 6, 10, 22 * sd > 0 ? 22 : -22); sg.fillRect(sd * 80 - 6, -70 + i * 26, 22 * sd > 0 ? 22 : -22, 10) }
  sg.fillStyle = col; sg.beginPath(); sg.roundRect(-80, -80, 160, 160, 14); sg.fill(); sg.strokeStyle = 'rgba(255,255,255,.3)'; sg.lineWidth = 3; sg.strokeRect(-50, -50, 100, 100); sg.restore() }
// ==================================================================================== PART 2 — NEURONAS VIVAS (vacío violeta, malla 3D de cables, neuronas que brillan)
if (P == 2) {
  scene.background = new THREE.Color(0x0a0414); scene.fog = new THREE.FogExp2(0x0a0414, .018); R.toneMappingExposure = 1.15;
  hemi.color.setHex(0xe0c8ff); hemi.groundColor.setHex(0x1a0a2a); hemi.intensity = .8;
  const key = new THREE.PointLight(0xff8ae0, 60, 60, 1.6); key.position.set(6, 10, -8); scene.add(key); const key2 = new THREE.PointLight(0x5ad8ff, 50, 60, 1.6); key2.position.set(-8, 4, -18); scene.add(key2);
  // lab floor: dark glossy tiles
  const fT = tex(512, 512, (g, w, h) => { g.fillStyle = '#120a1e'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(200,140,255,.25)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke() } }, 20, 20);
  const fl = new THREE.PlaneGeometry(240, 240); fl.rotateX(-PI / 2); add(scene, fl, new THREE.MeshStandardMaterial({ map: fT, roughness: .35, metalness: .4 }), 0, 0, 0, 2);
  // the 3D wire mesh scaffold (generic) with neurons growing inside
  const MS = grp(scene); MS.position.set(0, 5, -16); const wireM = new THREE.MeshStandardMaterial({ color: 0xc8ccd8, roughness: .3, metalness: .9 }); const N = 5, S = 2.2, hw = (N - 1) * S / 2;
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { for (const ax of [0, 1, 2]) { const c = add(MS, new THREE.CylinderGeometry(.035, .035, hw * 2, 6), wireM, 0, 0, 0, 0); const u = -hw + a * S, v = -hw + b * S; if (ax == 0) { c.rotation.z = PI / 2; c.position.set(0, u, v) } else if (ax == 1) c.position.set(u, 0, v); else { c.rotation.x = PI / 2; c.position.set(u, v, 0) } } }
  const elM = new THREE.MeshStandardMaterial({ color: 0xffd070, emissive: 0xffa020, emissiveIntensity: .8, roughness: .3, metalness: .8 });
  for (let i = 0; i < 40; i++) { const e = add(MS, G.sph, elM, -hw + Math.floor(hash(i) * N) * S, -hw + Math.floor(hash(i * 3) * N) * S, -hw + Math.floor(hash(i * 7) * N) * S, 0); e.scale.setScalar(.12) }
  const NEU = []; const nM = new THREE.MeshStandardMaterial({ color: 0xff7ad8, emissive: 0xff2aa8, emissiveIntensity: 1.2, roughness: .4 });
  for (let i = 0; i < 70; i++) { const p = V((hash(i * 1.3) - .5) * hw * 2.1, (hash(i * 2.9) - .5) * hw * 2.1, (hash(i * 4.7) - .5) * hw * 2.1); const m = add(MS, G.sph, nM, p.x, p.y, p.z, 0); m.scale.setScalar(.16 + hash(i) * .1); NEU.push({ m, p, d: hash(i * 9) }) }
  const segs = []; for (let i = 0; i < NEU.length; i++) for (let j = i + 1; j < NEU.length; j++) if (NEU[i].p.distanceTo(NEU[j].p) < 2.6) segs.push([i, j]);
  const lp_ = new Float32Array(segs.length * 6); segs.forEach(([i, j], k) => { lp_.set([NEU[i].p.x, NEU[i].p.y, NEU[i].p.z, NEU[j].p.x, NEU[j].p.y, NEU[j].p.z], k * 6) });
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp_, 3)); lg.setDrawRange(0, 0);
  const LINES = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xff9ae8, transparent: true, opacity: .75, blending: THREE.AdditiveBlending })); MS.add(LINES);
  const PUL = []; for (let i = 0; i < 40; i++) { const g = glowSprite(MS, 0x9af0ff, .9, 0, 0, 0); PUL.push({ g, s: segs[Math.floor(hash(i * 7.7) * segs.length)], o: hash(i * 3.3) }) }
  const DUST = []; for (let i = 0; i < 90; i++) { const g = glowSprite(scene, i % 2 ? 0xff8ae0 : 0x8ad8ff, .2 + hash(i) * .3, (hash(i) - .5) * 40, .5 + hash(i * 3) * 14, -40 + hash(i * 5) * 40); g.material.opacity = .4; DUST.push(g) }
  makePanel(V(0, 9.2, 7), 0, 4.2, 0xff9ae8, 0xc84aff);
  function draw(t) {
    const gold = '#ffd95a', pk = '#ff9ae8', cy = '#8af0ff', bgA = '#12061e', bgB = '#220a34', gr_ = 'rgba(255,154,232,.07)';
    if (t < M.who) { bgS(t, bgA, bgB, gr_); txt('UNA COMPUTADORA', 360, 70, 56, '#fff'); txt('CON NEURONAS VIVAS', 360, 134, 46, pk, { glow: '#ff2aa8' }); brain2D(360, 440, 1.3, '#f0a0c8', t) }
    else if (t < M.flat) { bgS(t, '#060c1e', '#0e1a34', 'rgba(138,240,255,.07)'); txt('PRINCETON', 360, 80, 84, '#fff'); pill('EE.UU.', 360, 170, '#2a3a7a', '#fff', 32); chip2D(360, 380, .9 * ss(ramp(t, M.who, M.who + .6)), '#3a2a4a', t); neuron2D(360, 380, 14, pk, t);
      sg.globalAlpha = sr(t, Ln.c1.end - 2.6, Ln.c1.end - 2.0); pill('NATURE ELECTRONICS', 360, 610, '#6a1a5a', '#fff', 34); sg.globalAlpha = 1 }
    else if (t < M.mesh) { bgS(t, bgA, bgB, gr_); txt('ANTES:', 360, 66, 60, '#fff'); txt('TODO PLANO', 360, 130, 52, cy, { glow: '#2ad0ff' });
      sg.fillStyle = 'rgba(200,230,255,.15)'; sg.strokeStyle = 'rgba(200,230,255,.6)'; sg.lineWidth = 5; sg.beginPath(); sg.ellipse(360, 400, 260, 90, 0, 0, 7); sg.fill(); sg.stroke(); net2D(360, 400, 420, 240, 22, t, pk, 1, 3, 1);
      txt('PLACA DE LABORATORIO', 360, 540, 32, '#fff'); stampMark('2D', 360, 630, ramp(t, Ln.c2.end - .9, Ln.c2.end - .4), '#ff4a6a', -.08, 70) }
    else if (t < M.grow) { bgS(t, bgA, bgB, gr_); txt('AHORA: EN 3D', 360, 66, 66, gold, { glow: '#ff9a00' }); const k = ss(ramp(t, M.mesh + .4, M.mesh + 2.2));
      sg.save(); sg.translate(360, 380); sg.strokeStyle = 'rgba(220,225,240,.75)'; sg.lineWidth = 3; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const x = -160 + i * 80, y = -160 + j * 80; sg.beginPath(); sg.moveTo(x, y); sg.lineTo(x + 70 * k, y - 50 * k); sg.stroke(); if (i == 4 || j == 4) continue; sg.beginPath(); sg.moveTo(x, y); sg.lineTo(x + 80, y); sg.moveTo(x, y); sg.lineTo(x, y + 80); sg.stroke() } sg.restore();
      net2D(380, 360, 330, 300, 26, t, pk, sr(t, M.mesh + 2.4, M.mesh + 4.4), 7); txt('MALLA DE CABLES + ELECTRODOS', 360, 640, 30, '#fff') }
    else if (t < M.test) { bgS(t, bgA, bgB, gr_); const k = ss(ramp(t, M.grow + .2, M.grow + 2.0)); txt('DECENAS DE MILES', 360, 70, 56, pk, { glow: '#ff2aa8' }); txt('DE NEURONAS', 360, 130, 44, '#fff'); net2D(360, 330, 560, 260, Math.floor(10 + 40 * k), t, pk, k, 11);
      const k2 = ss(ramp(t, Ln.c4.end - 2.8, Ln.c4.end - .6)); clock2D(170, 580, 70, k2 * 12); txt('+6 MESES', 440, 560, 64, gold, { glow: '#ff9a00' }); txt('OBSERVÁNDOLAS', 440, 620, 30, '#fff') }
    else if (t < M.energy) { bgS(t, '#060c1e', '#0e1a34', 'rgba(138,240,255,.07)'); txt('LA PRUEBA', 360, 66, 70, '#fff'); txt('PATRÓN A', 150, 170, 30, cy); wave2D(260, 190, 380, 50, t, 0, cy); txt('PATRÓN B', 150, 290, 30, gold); wave2D(260, 310, 380, 50, t, 1, gold);
      net2D(360, 470, 420, 160, 18, t, pk, 1, 21); check(250, 620, 30, '#5aff8a', sr(t, Ln.c5.end - 1.4, Ln.c5.end - .9)); stampMark('LOS DISTINGUE', 420, 620, ramp(t, Ln.c5.end - 1.0, Ln.c5.end - .5), '#5aff8a', -.05, 44) }
    else if (t < M.future) { bgS(t, bgA, bgB, gr_); txt('¿CUÁNTA ENERGÍA?', 360, 64, 56, '#fff'); const k = ss(ramp(t, M.energy + 2.0, M.energy + 3.2)), k2 = ss(ramp(t, M.energy + 4.6, M.energy + 6.0));
      txt('IA', 110, 230, 52, cy, { a: 'left' }); bar(200, 205, 440, 50, k, '#5ad8ff'); txt('CEREBRO', 110, 360, 40, pk, { a: 'left' }); bar(310, 335, 330, 50, .02 * k2, '#ff5ac8');
      sg.globalAlpha = k2; txt('≈ 1/1.000.000', 360, 500, 74, gold, { glow: '#ff9a00' }); sg.globalAlpha = 1; txt('SEGÚN UNO DE LOS INVESTIGADORES', 360, 620, 26, 'rgba(255,255,255,.75)') }
    else { bgS(t, bgA, bgB, gr_); txt('¿COMPUTADORAS', 360, 70, 60, '#fff'); txt('VIVAS?', 360, 140, 70, pk, { glow: '#ff2aa8' }); chip2D(220, 420, .9, '#3a2a4a', t); brain2D(500, 410, .95, '#f0a0c8', t);
      txt('+', 360, 420, 90, gold); pill('TODAVÍA EXPERIMENTO', 360, 630, '#5a2a6a', '#fff', 32) }
    scanlines(.04); frameEdge('rgba(255,154,232,.6)');
  }
  const sc_ = [0, 5, -16];
  const K = autoK([[0, [14, 8, 0], sc_, 56], [M.title - .3, [-13, 8, -2], sc_, 54], [M.title + .9, [0, 7.9, 14.2], [0, 7.9, 7], 60]],
    [M.who, M.flat, M.mesh, M.grow, M.test, M.energy, M.future],
    [null, null, [[[9, 7, -4], sc_, 56], [[-7, 5, -5], sc_, 56], 2.6], null, [[[8, 9, -4], sc_, 58], [[-8, 3, -5], sc_, 58], 2.4], null, null],
    [[M.endcard, [-10, 7, -4], sc_, 54], [C.dur, [10, 6, -4], sc_, 54]]);
  frame = function (t) {
    const g = cl((t - M.mesh) / 12); lg.setDrawRange(0, Math.floor(segs.length * 2 * (.15 + .85 * g)));
    MS.rotation.y = t * .08; NEU.forEach((n, i) => n.m.scale.setScalar((.16 + n.d * .1) * (1 + .25 * Math.max(0, Math.sin(t * 3 + i)))));
    PUL.forEach((p, i) => { const [a, b] = p.s, u = (t * .6 + p.o) % 1; p.g.position.lerpVectors(NEU[a].p, NEU[b].p, u); p.g.material.opacity = .9 * Math.sin(u * PI) });
    DUST.forEach((d, i) => { d.position.y = .5 + ((hash(i * 3) * 14 + t * .3 * (.5 + hash(i))) % 14) });
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.mesh, 2.6], [M.test, 2.4]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .16 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .35);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .04, tint: 'rgba(255,90,200,.04)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.flat, M.mesh, M.grow, M.test, M.energy, M.future]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿USARÍAS UNA<br>COMPU VIVA?', qs: 104, a: 'SÍ', b: 'NO', cta: 'COMENTÁ  SÍ  o  NO', nxt: 'Seguime para más <i>ciencia</i>' } : null };
    overlay(t, O);
  };
}
function drum2D(x, y, s, t = 0, col = '#e84a3a') { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = col; sg.fillRect(-60, -30, 120, 70); sg.strokeStyle = '#ffd95a'; sg.lineWidth = 4; for (let i = 0; i < 6; i++) { sg.beginPath(); sg.moveTo(-60 + i * 24, -30); sg.lineTo(-48 + i * 24, 40); sg.stroke() }
  sg.fillStyle = '#f4f0e8'; sg.beginPath(); sg.ellipse(0, -30, 60, 16, 0, 0, 7); sg.fill(); sg.strokeStyle = '#c8a060'; sg.lineWidth = 6; sg.lineCap = 'round'; const h = Math.abs(Math.sin(t * 8)) * 20;
  sg.beginPath(); sg.moveTo(-20, -40 - h); sg.lineTo(-70, -100 - h); sg.moveTo(20, -40 - (20 - h)); sg.lineTo(70, -100 - (20 - h)); sg.stroke(); sg.restore() }
function trombone2D(x, y, s, t = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.strokeStyle = '#f0c040'; sg.lineWidth = 9; sg.lineCap = 'round'; const sl = 20 + Math.sin(t * 4) * 20;
  sg.beginPath(); sg.moveTo(-90, -20); sg.lineTo(70, -20); sg.moveTo(-90, 10); sg.lineTo(20 + sl, 10); sg.lineTo(20 + sl, -20); sg.moveTo(-90, -20); sg.lineTo(-90, 10); sg.stroke();
  sg.fillStyle = '#f0c040'; sg.beginPath(); sg.moveTo(70, -20); sg.lineTo(120, -50); sg.lineTo(120, 10); sg.closePath(); sg.fill(); sg.restore() }
function tuba2D(x, y, s, t = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.strokeStyle = '#e8b830'; sg.lineWidth = 16; sg.beginPath(); sg.arc(0, 20, 60, 0, 7); sg.stroke();
  sg.fillStyle = '#f4d060'; sg.beginPath(); sg.moveTo(30, -30); sg.lineTo(110, -110); sg.lineTo(150, -60); sg.closePath(); sg.fill(); sg.fillStyle = '#5a3a10'; sg.beginPath(); sg.ellipse(130, -85, 24, 34, -.8, 0, 7); sg.fill(); sg.restore() }
function tree2D(x, y, s, t = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#2a8a4a'; for (let i = 0; i < 3; i++) { sg.beginPath(); sg.moveTo(0, -120 + i * 50); sg.lineTo(-60 - i * 15, -40 + i * 50); sg.lineTo(60 + i * 15, -40 + i * 50); sg.fill() }
  sg.fillStyle = '#6a4a2a'; sg.fillRect(-12, 60, 24, 30); star(0, -125, 18, '#ffd95a'); for (let i = 0; i < 6; i++) circ((hash(i * 3) - .5) * 100, -60 + hash(i * 7) * 110, 7, ['#ff4a4a', '#5ad8ff', '#ffd95a'][i % 3], 'rgba(255,255,255,.6)'); sg.restore() }
function confetti2D(t, n = 40) { for (let i = 0; i < n; i++) { const x = hash(i * 3.3) * 720, y = ((hash(i * 7.1) * 720 + t * (80 + hash(i) * 120)) % 760) - 20; sg.save(); sg.translate(x, y); sg.rotate(t * 3 + i); sg.fillStyle = ['#ffd95a', '#ff5a5a', '#5ad8ff', '#7aff9a'][i % 4]; sg.fillRect(-7, -4, 14, 8); sg.restore() } }
// ==================================================================================== PART 3 — LA BANDA MÁS GRANDE (avenida al sol de la tarde, filas de músicos, monolitos, confeti)
if (P == 3) {
  skyDome('#2a6ad0', '#8ac0f0', '#f6e0b8'); scene.background = new THREE.Color(0x8ac0f0); scene.fog = new THREE.Fog(0xe8d8c0, 60, 190);
  hemi.color.setHex(0xfff4e0); hemi.groundColor.setHex(0x6a5a40); hemi.intensity = 1.4; R.toneMappingExposure = 1.0;
  const sun = new THREE.DirectionalLight(0xffe8c8, 2.6); sun.position.set(30, 40, 20); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 140 }); scene.add(sun);
  const gT = tex(256, 256, (g, w, h) => { g.fillStyle = '#7a9a4a'; g.fillRect(0, 0, w, h); speck(g, w, h, 3000, .25, '40,70,20') }, 40, 40);
  const gp = new THREE.PlaneGeometry(300, 300); gp.rotateX(-PI / 2); add(scene, gp, mat(0xffffff, { map: gT }), 0, -.02, 0, 2);
  const rT = tex(256, 256, (g, w, h) => { g.fillStyle = '#8a7c6a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,50,40,.35)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke() } speck(g, w, h, 2000, .15, '80,60,40') }, 6, 60);
  const rp = new THREE.PlaneGeometry(24, 240); rp.rotateX(-PI / 2); add(scene, rp, mat(0xffffff, { map: rT }), 0, 0, -80, 2);
  // trees lining the avenue
  const trunkG = new THREE.CylinderGeometry(.18, .26, 3, 8), crownG = new THREE.SphereGeometry(1.8, 12, 10);
  for (let i = 0; i < 26; i++) for (const sx of [-1, 1]) { const z = 20 - i * 8, x = sx * 15.5; add(scene, trunkG, mat(0x6a4a2a), x, 1.5, z, 1); const c = add(scene, crownG, mat(i % 2 ? 0x3a7a2a : 0x4a8a34), x, 4.2, z, 1); c.scale.set(1, .9 + hash(i) * .3, 1) }
  // two tall generic monoliths at the far end
  for (const sx of [-1, 1]) { const m = box(scene, 3, 34, 3, mat(0xe8e4dc), sx * 7, 17, -150, 1); m.castShadow = true; const tp = add(scene, new THREE.ConeGeometry(2.1, 3, 4), mat(0xe8e4dc), sx * 7, 35.5, -150, 1); tp.rotation.y = PI / 4 }
  // marching band: instanced bodies, heads, hats and brass instruments
  const ROWS = 60, COLS = 12, NB = ROWS * COLS; const bodyG = new THREE.CapsuleGeometry(.24, .7, 4, 10), headG = new THREE.SphereGeometry(.2, 10, 8), hatG = new THREE.CylinderGeometry(.18, .2, .42, 10), insG = new THREE.CylinderGeometry(.06, .22, .5, 8);
  const IB = new THREE.InstancedMesh(bodyG, new THREE.MeshLambertMaterial({ color: 0xffffff }), NB), IH = new THREE.InstancedMesh(headG, mat(0xc8946a), NB), IC = new THREE.InstancedMesh(hatG, new THREE.MeshLambertMaterial({ color: 0xffffff }), NB), II = new THREE.InstancedMesh(insG, new THREE.MeshStandardMaterial({ color: 0xf0c040, metalness: .8, roughness: .25 }), NB);
  for (const m of [IB, IH, IC, II]) { m.castShadow = true; scene.add(m) }
  const UNI = [0x1a3aa8, 0xc82a2a, 0xf0c020, 0xf4f4f4, 0x2a8a4a], HAT = [0xf4f4f4, 0x1a1a2a, 0xc82a2a];
  const _c = new THREE.Color(); for (let i = 0; i < NB; i++) { const r = Math.floor(i / COLS), blk = Math.floor(r / 6); IB.setColorAt(i, _c.setHex(UNI[blk % UNI.length])); IC.setColorAt(i, _c.setHex(HAT[blk % HAT.length])) }
  const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = V(1, 1, 1), _p = V(0, 0, 0);
  const CONF = []; for (let i = 0; i < 160; i++) { const c = add(scene, new THREE.PlaneGeometry(.14, .08), basic([0xffd95a, 0xff5a5a, 0x5ad8ff, 0x7aff9a][i % 4], { side: THREE.DoubleSide }), 0, 0, 0, 0); c.userData = { x: (hash(i) - .5) * 26, z: -40 + hash(i * 3) * 50, s: .6 + hash(i * 5) }; CONF.push(c) }
  makePanel(V(0, 9.6, 9), 0, 4.2, 0xffc070, 0xff8a2a);
  function draw(t) {
    const gold = '#ffd95a', or = '#ffc070', bgA = '#1a0c04', bgB = '#2e1606', gr_ = 'rgba(255,192,112,.07)';
    if (t < M.who) { bgS(t, bgA, bgB, gr_); txt('≈ 14.000', 360, 90, 100, gold, { glow: '#ff9a00' }); txt('MÚSICOS', 360, 180, 56, '#fff'); drum2D(220, 470, 1.2, t); tuba2D(440, 470, .9, t); confetti2D(t, 30) }
    else if (t < M.count) { bgS(t, '#04102a', '#0a2050', 'rgba(140,200,255,.07)'); txt('CARACAS', 360, 80, 88, '#fff'); pill('VENEZUELA · 29 NOV', 360, 170, '#2a4a8a', '#fff', 32); for (let i = 0; i < 7; i++) personIcon(120 + i * 80, 430 + (i % 2) * 20, 150, ['#ffd95a', '#ff6a5a', '#5ad8ff'][i % 3]);
      sg.globalAlpha = sr(t, M.who + 2.2, M.who + 2.8); txt('LA BANDA DE MARCHA', 360, 560, 40, or); txt('MÁS GRANDE DEL MUNDO', 360, 615, 40, '#fff'); sg.globalAlpha = 1 }
    else if (t < M.japan) { bgS(t, bgA, bgB, gr_); txt('CONTEO FINAL', 360, 70, 62, '#fff'); const k = ss(ramp(t, M.count + .5, M.count + 2.6)); txt(fmt(13919 * k), 360, 280, 150, gold, { glow: '#ff9a00' }); txt('MÚSICOS Y BAILARINES', 360, 390, 40, '#fff');
      stampMark('RÉCORD MUNDIAL', 360, 560, ramp(t, Ln.r2.end - .8, Ln.r2.end - .3), '#ff3a3a', -.08, 62); if (t > Ln.r2.end - .3) confetti2D(t, 40) }
    else if (t < M.chip) { bgS(t, '#140a14', '#2a1028', 'rgba(255,170,200,.07)'); txt('EL RÉCORD ANTERIOR', 360, 64, 52, '#fff'); circ(360, 200, 70, '#fff'); circ(360, 200, 38, '#d02a3a');
      const k = ss(ramp(t, M.japan + 1.6, M.japan + 3.4)); txt('JAPÓN', 360, 310, 50, '#ffb0c0'); txt(fmt(12269 * k), 360, 410, 100, '#fff', { glow: '#ff5a8a' }); txt('ESTUDIANTES', 360, 480, 34, '#ffb0c0');
      sg.globalAlpha = sr(t, M.japan + 4.0, M.japan + 4.6); pill('+300 ESCUELAS', 200, 580, '#6a1a3a', '#fff', 30); sg.globalAlpha = sr(t, M.japan + 5.6, M.japan + 6.2); pill('EXPO OSAKA · MAYO 2025', 360, 660, '#3a1a5a', '#fff', 28); sg.globalAlpha = 1 }
    else if (t < M.route) { bgS(t, '#04140e', '#0a2a1c', 'rgba(140,255,200,.07)'); txt('¿CÓMO LOS CONTARON?', 360, 66, 52, '#fff'); chip2D(360, 270, .85, '#1a3a2a', t); const bl = Math.floor(t * 3) % 2; circ(360, 270, 22, bl ? '#7aff9a' : '#2a6a4a', bl ? '#7aff9a' : null);
      for (let i = 0; i < 5; i++) { const x = 130 + i * 115; personIcon(x, 560, 140, '#cfe8da'); circ(x, 470, 10, sr(t, M.chip + 2.4 + i * .3, M.chip + 2.6 + i * .3) > .5 ? '#7aff9a' : '#3a4a40', '#7aff9a') } txt('UN CHIP POR PERSONA', 360, 640, 36, '#7aff9a') }
    else if (t < M.music) { bgS(t, bgA, bgB, gr_); txt('EL RECORRIDO', 360, 64, 62, '#fff'); const k = ss(ramp(t, M.route + 1.0, Ln.r5.end - .4));
      sg.strokeStyle = 'rgba(255,255,255,.25)'; sg.lineWidth = 30; sg.lineCap = 'round'; sg.beginPath(); sg.moveTo(110, 360); sg.lineTo(610, 360); sg.stroke(); sg.strokeStyle = or; sg.beginPath(); sg.moveTo(110, 360); sg.lineTo(110 + 500 * k, 360); sg.stroke();
      circ(110 + 500 * k, 360, 26, '#fff', or); txt('PASEO LOS PRÓCERES', 360, 210, 40, or); txt((1.5 * k).toFixed(1).replace('.', ',') + ' KM', 360, 520, 100, gold, { glow: '#ff9a00' }); txt('APROX.', 360, 610, 30, 'rgba(255,255,255,.7)') }
    else if (t < M.diff) { bgS(t, '#04102a', '#0a2050', 'rgba(140,200,255,.07)'); txt('¿QUÉ SONÓ?', 360, 64, 64, '#fff'); const a = sr(t, M.music + .2, M.music + .6), b = sr(t, M.music + .9, M.music + 1.3), c = sr(t, M.music + 1.7, M.music + 2.1);
      sg.globalAlpha = a; drum2D(150, 250, .9, t); txt('TAMBORES', 150, 340, 26, '#fff'); sg.globalAlpha = b; trombone2D(360, 240, .9, t); txt('TROMBONES', 360, 340, 26, '#fff'); sg.globalAlpha = c; tuba2D(540, 260, .65, t); txt('SOUSAFONES', 570, 340, 26, '#fff');
      sg.globalAlpha = sr(t, M.music + 2.6, M.music + 3.2); tree2D(360, 510, .85, t); pill('A MENOS DE 1 MES DE NAVIDAD', 360, 650, '#1a5a2a', '#fff', 28); sg.globalAlpha = 1 }
    else { bgS(t, bgA, bgB, gr_); txt('LA DIFERENCIA', 360, 64, 62, '#fff'); const k = ss(ramp(t, M.diff + .4, M.diff + 1.8));
      txt('CARACAS', 110, 200, 34, or, { a: 'left' }); bar(110, 225, 500, 44, k, '#ffb03a'); txt('13.919', 620, 300, 40, '#fff', { a: 'right' }); txt('JAPÓN', 110, 360, 34, '#ffb0c0', { a: 'left' }); bar(110, 385, 500, 44, k * 12269 / 13919, '#ff5a8a'); txt('12.269', 620, 460, 40, '#fff', { a: 'right' });
      stampMark('+1.650', 360, 590, ramp(t, Ln.r7.end - .8, Ln.r7.end - .3), gold, -.06, 96); if (t > Ln.r7.end - .3) confetti2D(t, 40) }
    scanlines(.03); frameEdge('rgba(255,192,112,.6)');
  }
  const sc_ = [0, 1.5, -12];
  const K = autoK([[0, [7, 4.2, 9], [0, 1.4, -10], 58], [M.title - .3, [-7, 4.6, 7], [0, 1.4, -14], 58], [M.title + .9, [0, 8.3, 16.2], [0, 8.3, 9], 60]],
    [M.who, M.count, M.japan, M.chip, M.route, M.music, M.diff],
    [[[[0, 14, 14], [0, 0, -20], 60], [[6, 10, 6], [0, 0, -30], 60], 2.4], null, null, null, [[[-10, 3, -2], [0, 2, -40], 56], [[9, 2.5, -6], [0, 6, -120], 52], 2.6], [[[5, 3.4, -2], [0, 1.4, -16], 54], [[-5, 3.6, -4], [0, 1.4, -18], 54], 2.4], null],
    [[M.endcard, [-8, 3.5, 4], sc_, 58], [C.dur, [8, 3.5, 3], sc_, 58]]);
  frame = function (t) {
    const sp = 1.1; for (let i = 0; i < NB; i++) { const r = Math.floor(i / COLS), c = i % COLS, ph = t * 7.7 + (c % 2) * PI; const z = 6 - r * 1.5 + ((t * sp) % 1.5) - 1.5 * Math.floor(t * sp / 1.5) * 0, x = -8.25 + c * 1.5;
      const zz = (((6 - r * 1.5 + t * sp) + 100) % 100) - 94 + 6; const by = Math.abs(Math.sin(ph)) * .08;
      _e.set(0, PI, Math.sin(ph) * .05); _q.setFromEuler(_e); _p.set(x, .6 + by, zz); _m4.compose(_p, _q, _s); IB.setMatrixAt(i, _m4);
      _p.set(x, 1.33 + by, zz); _m4.compose(_p, _q, _s); IH.setMatrixAt(i, _m4); _p.set(x, 1.65 + by, zz); _m4.compose(_p, _q, _s); IC.setMatrixAt(i, _m4);
      _e.set(-1.2 + Math.sin(ph) * .05, PI, 0); _q.setFromEuler(_e); _p.set(x + .12, 1.15 + by, zz + .35); _m4.compose(_p, _q, _s); II.setMatrixAt(i, _m4) }
    for (const m of [IB, IH, IC, II]) m.instanceMatrix.needsUpdate = true; if (IB.instanceColor) IB.instanceColor.needsUpdate = true;
    CONF.forEach((c, i) => { const u = c.userData; c.position.set(u.x + Math.sin(t + i) * .5, 9 - ((t * u.s * 1.2 + hash(i * 9) * 9) % 9), u.z); c.rotation.set(t * 3 * u.s, t * 2 + i, 0) });
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.who, 2.4], [M.route, 2.6], [M.music, 2.4]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .14 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .4);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .04, tint: 'rgba(255,190,110,.04)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.count, M.japan, M.chip, M.route, M.music, M.diff]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿QUÉ RÉCORD<br>ROMPERÍA URUGUAY?', qs: 92, cta: 'COMENTÁ TU IDEA', nxt: 'Seguime para más <i>récords</i>' } : null };
    overlay(t, O);
  };
}
run([null, frame, frame, frame]);
