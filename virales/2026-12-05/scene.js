// Virales 05/12/2026 — 3 shorts originales, todo dibujado por código (sin material de terceros).
// p1: dos gorilas forman una escalera viviente · p2: águilas que cazan babuinos adultos · p3: el telescopio de cuatro lentes atribuido a Galileo
import { THREE, PART, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, sn, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, sph, glowSprite, grp, hemi, LI, path, evalPath, setCam, rig, init, overlay, run } from './core.js';
const P = PART;
const CFG = {
  1: { title: 'ESCALERA<br>VIVIENTE', ts: 130, tag: 'ANIMALES<b>NUEVO ESTUDIO</b>', sub: 'DOS GORILAS VS UN CERCO', spk: { n: ['#9aff8a', '', 0], q: ['#ffd95a', '', 0] } },
  2: { title: 'CAZADORAS<br>DEL CIELO', ts: 124, tag: 'ANIMALES<b>NUEVO ESTUDIO</b>', sub: 'ÁGUILAS VS BABUINOS', spk: { n: ['#ffb070', '', 0], q: ['#ffd95a', '', 0] } },
  3: { title: 'EL TELESCOPIO<br>OLVIDADO', ts: 112, tag: 'HISTORIA<b>NUEVA PISTA</b>', sub: '¿ERA DE GALILEO?', spk: { n: ['#ffd9a0', '', 0], q: ['#ffd95a', '', 0] } },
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

// ==================================================================================== PART 1 — GORILAS (recinto verde de día, árbol con cerco eléctrico, dos gorilas que forman una escalera)
if (P == 1) {
  scene.background = new THREE.Color(0x9ad4ff); scene.fog = new THREE.Fog(0xbfe4ff, 40, 140); hemi.color.setHex(0xeaf6ff); hemi.groundColor.setHex(0x4a6a2a); hemi.intensity = 1.3; R.toneMappingExposure = 1.1;
  skyDome('#4aa8ff', '#a8dcff', '#e8f4ff', 160);
  const sun = new THREE.DirectionalLight(0xfff0d0, 2.4); sun.position.set(20, 30, 15); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 }); scene.add(sun);
  const gT = tex(512, 512, (g, w, h) => { g.fillStyle = '#5a8a32'; g.fillRect(0, 0, w, h); blot(g, w, h, 60, .3, '120,160,60', 60); blot(g, w, h, 40, .25, '60,90,30', 60); speck(g, w, h, 3000, .3, '30,60,10') }, 12, 12);
  add(scene, new THREE.PlaneGeometry(300, 300).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: gT, roughness: 1 }), 0, 0, 0, 2);
  // the tree (Peltophorum: yellow flowers) at origin-ish
  const TR = grp(scene); TR.position.set(0, 0, -10); const bark = new THREE.MeshStandardMaterial({ color: 0x6a4a30, roughness: 1 });
  add(TR, new THREE.CylinderGeometry(.45, .7, 7, 12), bark, 0, 3.5, 0, 3);
  const leafM = new THREE.MeshStandardMaterial({ color: 0x4a8a2a, roughness: .9 }), leafM2 = new THREE.MeshStandardMaterial({ color: 0x6aa83a, roughness: .9 }), flM = new THREE.MeshStandardMaterial({ color: 0xf0c020, emissive: 0x403000, roughness: .7 });
  for (let i = 0; i < 16; i++) { const a = hash(i * 3) * 7, r = 1 + hash(i * 5) * 3; const c = sph(TR, 1.4 + hash(i) * 1, i % 2 ? leafM : leafM2, Math.cos(a) * r, 7.5 + hash(i * 7) * 2.2, Math.sin(a) * r); c.castShadow = true }
  for (let i = 0; i < 40; i++) { const a = hash(i * 11) * 7, r = 1 + hash(i * 13) * 4; sph(TR, .18, flM, Math.cos(a) * r, 7 + hash(i * 17) * 3.4, Math.sin(a) * r + .5, 0) }
  // low branch that gets broken (pivot at trunk)
  const BR = grp(TR); BR.position.set(.3, 4.6, .3); BR.rotation.z = -1.0; BR.rotation.y = -.7;
  add(BR, new THREE.CylinderGeometry(.08, .13, 3.2, 8), bark, 0, 1.6, 0, 1); for (let i = 0; i < 5; i++) sph(BR, .5 + hash(i) * .3, i % 2 ? leafM : leafM2, (hash(i * 3) - .5) * .8, 2.4 + i * .25, (hash(i * 5) - .5) * .8);
  // electric fence ring around the trunk
  const postM = new THREE.MeshStandardMaterial({ color: 0x8a8a90, metalness: .6, roughness: .4 }), wireM = new THREE.MeshBasicMaterial({ color: 0xffe060 });
  const FR = 1.6; for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; add(TR, new THREE.CylinderGeometry(.05, .05, 2.2, 6), postM, Math.cos(a) * FR, 1.1, Math.sin(a) * FR, 1) }
  const wires = []; for (let k = 0; k < 3; k++) { const w = add(TR, new THREE.TorusGeometry(FR, .02, 6, 60), wireM, 0, .6 + k * .6, 0, 0); w.rotation.x = PI / 2; wires.push(w) }
  const sparkS = glowSprite(TR, 0xffe060, 1.2, FR, 1.8, 0); sparkS.material.opacity = 0;
  // rock
  const rockM = new THREE.MeshStandardMaterial({ color: 0x8a8078, roughness: 1, flatShading: true });
  const ROCK = add(scene, rockGeo(3, 2), rockM, 2.6, .35, -8.2, 3); ROCK.scale.set(1.3, .8, 1.1);
  for (let i = 0; i < 9; i++) { const r = add(scene, rockGeo(10 + i, 1), rockM, (hash(i * 3) - .5) * 40, .3, -14 - hash(i * 5) * 20, 3); r.scale.setScalar(.6 + hash(i) * 1.4) }
  // background trees + far wall
  for (let i = 0; i < 26; i++) { const x = (hash(i * 7) - .5) * 90, z = -30 - hash(i * 9) * 30; add(scene, new THREE.CylinderGeometry(.3, .45, 5, 8), bark, x, 2.5, z, 0); for (let k = 0; k < 3; k++) sph(scene, 2 + hash(i + k) * 1.5, k % 2 ? leafM : leafM2, x + (k - 1) * 1.2, 6 + k * .6, z, 0) }
  for (let i = 0; i < 40; i++) { const x = (hash(i * 2.3) - .5) * 40, z = -2 - hash(i * 3.1) * 20; if ((Math.abs(x) < 4 && z < -5 && z > -12) || x > 4) continue; const b = sph(scene, .5 + hash(i) * .5, leafM2, x, .2, z, 0); b.scale.y = .5 }
  // gorillas
  const AM = gorilla3D(scene, 0x3a3a44), LI_ = gorilla3D(scene, 0x4a4650); AM.g.scale.setScalar(.95);
  makePanel(V(0, 9.4, 7), 0, 4.2, 0xbfff8a, 0x3aaa3a);
  function draw(t) {
    const gold = '#ffd95a', gc = '#9aff8a', bgA = '#0c2410', bgB = '#1e4a1a', gr_ = 'rgba(180,255,150,.06)';
    if (t < M.who) { bgS(t, bgA, bgB, gr_); txt('¿CÓMO LLEGARON?', 360, 80, 60, gold, { glow: '#ff9a00' }); leafTree2D(360, 680, 1.0, t); fence2D(260, 680, 200, 110, t); gor2D(160, 690, .7, 'stand', t); gor2D(560, 690, .7, 'stand', t) }
    else if (t < M.fence) { bgS(t, bgA, bgB, gr_); txt('AMELIA Y LISHA', 360, 70, 62, gc, { glow: '#3aff3a' }); gor2D(220, 600, .95, 'stand', t, '#24242a'); gor2D(500, 600, .95, 'stand', t, '#2e2c34');
      sg.globalAlpha = sr(t, M.who + 1.0, M.who + 1.6); pill('AMELIA', 220, 650, '#3a7a2a', '#fff', 36); pill('LISHA', 500, 650, '#6a5a2a', '#fff', 36); sg.globalAlpha = sr(t, M.who + 2.6, M.who + 3.2); txt('MEDIO HERMANAS', 360, 170, 46, '#fff'); sg.globalAlpha = 1 }
    else if (t < M.ladder) { bgS(t, '#1e1a08', '#3a3010', 'rgba(255,230,120,.06)'); txt('EL OBSTÁCULO', 360, 70, 60, '#fff'); leafTree2D(360, 700, 1.15, t); fence2D(200, 700, 320, 170, t);
      bolt(360, 520, 1.2 + .1 * Math.sin(t * 20), '#ffe050'); sg.globalAlpha = sr(t, M.fence + 2.4, M.fence + 3.0); pill('CERCO ELÉCTRICO', 360, 300, '#c8302a', '#fff', 40); sg.globalAlpha = 1; cross(360, 600, 90, '#ff3a4a', ramp(t, Ln.e2.end - 1.4, Ln.e2.end - .8)) }
    else if (t < M.reach) { bgS(t, bgA, bgB, gr_); txt('EL PLAN', 360, 70, 62, gold, { glow: '#ff9a00' }); rock2D(360, 640, 110, '#8a8078'); const k = ss(ramp(t, M.ladder + 2.4, M.ladder + 3.6));
      gor2D(330, 560, .9, 'four', t, '#2e2c34'); gor2D(lerp(560, 360, k), lerp(660, 480, k), .85, 'stand', t, '#24242a'); sg.globalAlpha = sr(t, M.ladder + .8, M.ladder + 1.3); txt('LISHA: BASE', 190, 180, 40, '#fff'); sg.globalAlpha = k; txt('AMELIA: ARRIBA', 520, 180, 40, gc); sg.globalAlpha = 1; stampMark('EQUIPO', 360, 300, ramp(t, Ln.e3.end - .9, Ln.e3.end - .4), '#ff4a5a', -.1, 60) }
    else if (t < M.cams) { bgS(t, bgA, bgB, gr_); const k = ss(ramp(t, M.reach + .6, M.reach + 2.6)); const hgt = 4.5 * k;
      rock2D(300, 690, 90, '#8a8078'); gor2D(280, 620, .62, 'four', t, '#2e2c34'); gor2D(300, 560, .6, 'reach', t, '#24242a');
      sg.strokeStyle = '#fff'; sg.lineWidth = 5; sg.beginPath(); sg.moveTo(520, 700); sg.lineTo(520, 700 - 540 * k); sg.stroke(); for (let i = 0; i <= 4; i++) { if (i / 4.5 > k) break; const yy = 700 - 540 * i / 4.5; sg.beginPath(); sg.moveTo(505, yy); sg.lineTo(535, yy); sg.stroke(); txt(i + ' m', 590, yy, 28, 'rgba(255,255,255,.7)', { w: 700 }) }
      txt(hgt.toFixed(1).replace('.', ',') + ' M', 360, 80, 84, gold, { glow: '#ff9a00' }); const br = ramp(t, Ln.e4.end - .8, Ln.e4.end + .4); sg.save(); sg.translate(340 + br * 60, 170 + br * 220); sg.rotate(br * 1.6); sg.strokeStyle = '#6a4a2a'; sg.lineWidth = 14; sg.beginPath(); sg.moveTo(-90, 0); sg.lineTo(90, 0); sg.stroke(); for (let i = 0; i < 6; i++) circ(-70 + i * 28, -12 + (i % 2) * 20, 22, '#5a9a3a'); sg.restore() }
    else if (t < M.twist) { bgS(t, '#0a0a12', '#1a1a2a', 'rgba(255,255,255,.05)'); txt('3 VECES EN CÁMARA', 360, 70, 56, '#fff'); if (Math.sin(t * 5) > 0) { circ(90, 150, 12, '#ff3a3a', '#ff0000'); txt('REC', 145, 150, 36, '#ff6a6a') } txt('CÁMARAS DEL PARQUE', 430, 150, 26, 'rgba(255,255,255,.6)', { w: 700 }); [['2021', 1.6], ['2024', 2.6], ['2025', 3.6]].forEach(([y, d], i) => { const k = sr(t, M.cams + d, M.cams + d + .4); sg.globalAlpha = k; const x = 150 + i * 210;
      sg.fillStyle = '#1e2a1e'; sg.fillRect(x - 90, 220, 180, 140); sg.strokeStyle = '#9aff8a'; sg.lineWidth = 4; sg.strokeRect(x - 90, 220, 180, 140); gor2D(x - 20, 350, .32, 'four', t); gor2D(x - 10, 320, .3, 'reach', t); circ(x + 70, 236, 7, Math.sin(t * 6) > 0 ? '#ff3a3a' : '#5a0a0a'); txt(y, x, 400, 44, gold) }); sg.globalAlpha = 1;
      sg.globalAlpha = sr(t, Ln.e5.end - 1.6, Ln.e5.end - 1.0); pill('SIN ENTRENAMIENTO', 360, 560, '#3a7a2a', '#fff', 44); sg.globalAlpha = 1 }
    else if (t < M.why) { bgS(t, '#1a0a14', '#2e1424', 'rgba(255,170,220,.06)'); txt('¿AMIGAS?', 360, 70, 70, '#fff'); gor2D(170, 520, .8, 'stand', t, '#24242a'); gor2D(550, 520, .8, 'stand', t, '#2e2c34');
      sg.globalAlpha = sr(t, M.twist + 2.0, M.twist + 2.5); txt('NI TANTO', 360, 170, 62, '#ff8ac0', { glow: '#ff4a9a' }); sg.globalAlpha = sr(t, M.twist + 3.2, M.twist + 3.7); sg.strokeStyle = 'rgba(255,255,255,.4)'; sg.setLineDash([12, 12]); sg.lineWidth = 5; sg.beginPath(); sg.moveTo(360, 260); sg.lineTo(360, 560); sg.stroke(); sg.setLineDash([]);
      sg.globalAlpha = sr(t, Ln.e6.end - 1.6, Ln.e6.end - 1.0); pill('DUERMEN SEPARADAS', 360, 640, '#5a2a4a', '#fff', 40); sg.globalAlpha = 1 }
    else { bgS(t, bgA, bgB, gr_); txt('¿POR QUÉ IMPORTA?', 360, 70, 56, gold, { glow: '#ff9a00' }); gor2D(240, 480, .6, 'four', t); gor2D(250, 420, .58, 'reach', t); sg.globalAlpha = sr(t, M.why + 2.0, M.why + 2.6); for (let i = 0; i < 4; i++) personIcon(460 + (i % 2) * 90, 420 + Math.floor(i / 2) * 0, 160, '#e8d8b0');
      txt('COOPERAR', 360, 560, 54, '#fff'); txt('SIN PALABRAS', 360, 620, 54, gc, { glow: '#3aff3a' }); sg.globalAlpha = sr(t, M.why + 4.0, M.why + 4.5); pill('UNIV. DE TEL AVIV · REVISTA PRIMATES', 360, 170, '#2a4a2a', '#fff', 28); sg.globalAlpha = 1 }
    scanlines(.03); frameEdge('rgba(191,255,138,.6)');
  }
  const K = autoK([[0, [6, 2.2, -1], [1.5, 2.2, -9], 58], [M.title - .3, [-6, 3, 0], [1, 2.5, -9], 56], [M.title + .9, [0, 7.9, 14.2], [0, 7.9, 7], 60]],
    [M.who, M.fence, M.ladder, M.reach, M.cams, M.twist, M.why],
    [[[[12, 6, 8], [0, 3, -10], 52], [[-8, 5, 6], [0, 3, -10], 54], 2.6], null, [[[8, 2.4, -2], [1.5, 1.8, -8], 54], [[7, 3.2, -3], [2, 2.2, -8], 50], 2.4], [[[9, 1.6, -2], [1.8, 3.6, -9], 58], [[7.5, 1.8, -2.5], [1.6, 4.0, -9], 56], 2.4], null, null, [[[-14, 9, 6], [0, 3, -10], 52], [[14, 8, 6], [0, 3, -10], 52], 2.2]],
    [[M.endcard, [-8, 4, 2], [1, 3, -9], 56], [C.dur, [8, 4, 2], [1, 3, -9], 56]]);
  const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  frame = function (t) {
    // gorilla choreography (world coords). Lisha: walks to rock, goes on all fours. Amelia: climbs on her back, stands, reaches.
    const kL = ss(ramp(t, M.ladder + .2, M.ladder + 2.0)), kA = ss(ramp(t, M.ladder + 2.2, M.ladder + 3.6)), kS = ss(ramp(t, M.reach + .2, M.reach + 1.4)), kB = ramp(t, Ln.e4.end - .8, Ln.e4.end + .6);
    const after = t > M.cams; // after: sitting and eating together
    const lp = after ? [3.6, .95, -6.8] : lerp3([-3.5, .95, -4.5], [2.5, 1.35, -8.2], kL); LI_.g.position.set(...lp); LI_.g.rotation.set(after ? 0 : kL * 1.3, after ? -.6 : lerp(2.2, -1.5, kL), 0); LI_.g.rotation.order = 'YXZ';
    LI_.aL.rotation.x = LI_.aR.rotation.x = -kL * 1.1 * !after; LI_.head.rotation.x = -kL * 1.1 * !after;
    const ap = after ? [1.6, .95, -6.4] : (kA < 1 ? lerp3([-1.5, .95, -5], [2.5, 2.7, -8.2], kA) : [2.5, lerp(2.7, 3.2, kS), -8.2]); AM.g.position.set(...ap); AM.g.rotation.set(0, after ? .6 : -.9, 0);
    AM.aR.rotation.z = (kS * 2.6) * !after; AM.aR.rotation.x = -kS * .3 * !after; AM.aL.rotation.z = -kS * .3; AM.head.rotation.x = -kS * .5 * !after;
    const walkA = t < M.ladder + 2.2 && !after ? Math.sin(t * 6) * .3 : 0; AM.lL.rotation.x = walkA; AM.lR.rotation.x = -walkA;
    BR.visible = true; if (kB > 0) { BR.rotation.z = -1.0 + kB * .2; BR.position.y = 4.6 - Math.max(0, kB - .5) * 6 } if (after) { BR.position.set(2.0, .3, 3.0); BR.rotation.set(PI / 2 - .2, 0, 1.2) }
    wires.forEach((w, k) => w.material.color.setHSL(.14, 1, .5 + .2 * Math.abs(Math.sin(t * 8 + k)))); sparkS.material.opacity = win(t, M.fence + 1.2, M.fence + 4.4, .1, .3) * (.5 + .5 * Math.abs(Math.sin(t * 25)));
    TR.rotation.y = Math.sin(t * .3) * .01;
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.who, 2.6], [M.ladder, 2.4], [M.reach, 2.4], [M.why, 2.2]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .14 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .35);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .03, tint: 'rgba(255,220,120,.03)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.fence, M.ladder, M.reach, M.cams, M.twist, M.why]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿LE PRESTARÍAS<br>LA ESPALDA?', qs: 104, a: 'SÍ, OBVIO', b: 'NI LOCO', cta: '¡COMENTÁ!', nxt: 'Seguime para más <i>animales</i>' } : null };
    overlay(t, O);
  };
}
// ---- helpers for P2
function eagle2D(x, y, s, t = 0, flap = 1, dir = 1) { sg.save(); sg.translate(x, y); sg.scale(s * dir, s); const f = Math.sin(t * 7) * .35 * flap; sg.fillStyle = '#16141a'; sg.shadowColor = 'rgba(255,200,140,.8)'; sg.shadowBlur = 18;
  for (const sy of [-1, 1]) { sg.save(); sg.scale(1, sy); sg.rotate(f * sy); sg.beginPath(); sg.moveTo(-20, -6); sg.quadraticCurveTo(-60, -120, -40, -190); for (let i = 0; i < 5; i++) { sg.lineTo(-30 + i * 16, -200 + i * 8); sg.lineTo(-20 + i * 16, -175 + i * 10) } sg.quadraticCurveTo(50, -60, 40, -6); sg.fill(); sg.restore() }
  sg.beginPath(); sg.ellipse(0, 0, 110, 30, 0, 0, 7); sg.fill(); sg.beginPath(); sg.moveTo(-100, 0); sg.lineTo(-170, -24); sg.lineTo(-170, 24); sg.fill(); sg.beginPath(); sg.arc(100, -4, 28, 0, 7); sg.fill(); sg.shadowBlur = 0;
  sg.fillStyle = '#f4f0e8'; sg.beginPath(); sg.moveTo(-30, -10); sg.lineTo(30, -2); sg.lineTo(-30, 10); sg.lineTo(-10, 0); sg.fill();
  sg.fillStyle = '#f0c030'; sg.beginPath(); sg.moveTo(122, -12); sg.lineTo(150, 2); sg.lineTo(122, 8); sg.fill(); circ(110, -12, 6, '#f0c030'); circ(111, -12, 3, '#111'); sg.restore() }
function baboon2D(x, y, s, t = 0, col = '#8a7a5a', dir = 1) { sg.save(); sg.translate(x, y); sg.scale(s * dir, s); sg.fillStyle = col; sg.strokeStyle = col; sg.lineCap = 'round';
  sg.lineWidth = 20; for (const [a, b] of [[-60, 0], [-40, 0], [40, 0], [60, 0]]) { sg.beginPath(); sg.moveTo(a, -50); sg.lineTo(b + a * .1, 0 + Math.sin(t * 6 + a) * 2); sg.stroke() }
  sg.lineWidth = 12; sg.beginPath(); sg.moveTo(-80, -70); sg.quadraticCurveTo(-130, -120, -110, -40); sg.stroke();
  sg.beginPath(); sg.ellipse(0, -70, 85, 38, -.08, 0, 7); sg.fill(); sg.beginPath(); sg.ellipse(50, -85, 50, 40, 0, 0, 7); sg.fill();
  sg.beginPath(); sg.ellipse(100, -92, 30, 26, 0, 0, 7); sg.fill(); sg.fillStyle = '#5a4a3a'; sg.beginPath(); sg.ellipse(130, -84, 26, 14, .2, 0, 7); sg.fill(); circ(104, -100, 4, '#111'); sg.lineCap = 'butt'; sg.restore() }
function bskull2D(x, y, s, holes = 0, scr = 0) { sg.save(); sg.translate(x, y); sg.scale(s, s); sg.fillStyle = '#e8dcc0'; sg.shadowColor = 'rgba(255,200,120,.6)'; sg.shadowBlur = 24;
  sg.beginPath(); sg.ellipse(-40, -20, 110, 90, 0, 0, 7); sg.fill(); sg.beginPath(); sg.moveTo(20, -60); sg.quadraticCurveTo(190, -50, 200, 10); sg.lineTo(190, 60); sg.quadraticCurveTo(80, 70, 0, 60); sg.fill(); sg.shadowBlur = 0;
  sg.fillStyle = '#3a2a1a'; sg.beginPath(); sg.ellipse(30, -30, 30, 24, 0, 0, 7); sg.fill(); sg.beginPath(); sg.ellipse(190, 0, 8, 14, 0, 0, 7); sg.fill();
  sg.fillStyle = '#fff8e0'; for (let i = 0; i < 7; i++) sg.fillRect(60 + i * 18, 56, 10, 16);
  if (holes > 0) { for (const [hx, hy] of [[-80, -70], [-30, -90], [-110, -10]]) { sg.globalAlpha = cl(holes * 3 - ([-80, -30, -110].indexOf(hx))); circ(hx, hy, 11, '#1a0e06'); sg.strokeStyle = '#ff4a3a'; sg.lineWidth = 4; sg.beginPath(); sg.arc(hx, hy, 24, 0, 7); sg.stroke(); sg.globalAlpha = 1 } }
  sg.restore() }
function scale2D(x, y, w, kL, kR) { // balance: left 13 kg, right >20 kg
  const tilt = (kR * 20 - kL * 13) / 60; sg.save(); sg.translate(x, y); sg.fillStyle = '#c8b090'; sg.fillRect(-10, 0, 20, 200); sg.fillRect(-80, 190, 160, 20); sg.rotate(tilt);
  sg.fillStyle = '#e0c8a0'; sg.fillRect(-w / 2, -8, w, 16); for (const sx of [-1, 1]) { sg.strokeStyle = '#e0c8a0'; sg.lineWidth = 3; sg.beginPath(); sg.moveTo(sx * w / 2, 0); sg.lineTo(sx * w / 2 - 60, 90); sg.moveTo(sx * w / 2, 0); sg.lineTo(sx * w / 2 + 60, 90); sg.stroke(); sg.fillStyle = '#a88a60'; sg.fillRect(sx * w / 2 - 70, 90, 140, 12) } sg.restore() }
function hominin2D(x, y, h, col) { personIcon(x, y, h, col) }

// ==================================================================================== PART 2 — ÁGUILAS (meseta del Sahara al atardecer, torres de arenisca, águila que planea en círculos)
if (P == 2) {
  scene.background = new THREE.Color(0xf0a060); scene.fog = new THREE.Fog(0xf0b080, 50, 200); hemi.color.setHex(0xffe0c0); hemi.groundColor.setHex(0x8a4a2a); hemi.intensity = 1.2; R.toneMappingExposure = 1.1;
  skyDome('#3a4a8a', '#f08a5a', '#ffd8a0', 220);
  const sun = new THREE.DirectionalLight(0xffc080, 2.6); sun.position.set(-40, 18, -60); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, far: 200 }); scene.add(sun);
  const sunS = glowSprite(scene, 0xffd080, 60, -80, 22, -160); sunS.material.opacity = .9; const sunC = glowSprite(scene, 0xffffff, 12, -80, 22, -160);
  const sT = tex(512, 512, (g, w, h) => { g.fillStyle = '#d89a5a'; g.fillRect(0, 0, w, h); blot(g, w, h, 60, .25, '240,190,120', 70); blot(g, w, h, 40, .2, '160,90,50', 60); speck(g, w, h, 4000, .25, '90,50,20') }, 14, 14);
  const gg = new THREE.PlaneGeometry(400, 400, 80, 80); gg.rotateX(-PI / 2); const gp = gg.attributes.position; for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i); gp.setY(i, Math.sin(x * .08) * .6 + Math.cos(z * .06 + x * .02) * .8) } gg.computeVertexNormals();
  add(scene, gg, new THREE.MeshStandardMaterial({ map: sT, roughness: 1 }), 0, 0, 0, 2);
  // sandstone towers & an arch
  const sM = new THREE.MeshStandardMaterial({ color: 0xb0603a, roughness: 1, flatShading: true }), sM2 = new THREE.MeshStandardMaterial({ color: 0x9a4a2e, roughness: 1, flatShading: true });
  const tower = (x, z, w, h, m) => { const g = grp(scene); g.position.set(x, 0, z); let y = 0; for (let k = 0; k < 4; k++) { const hh = h / 4, ww = w * (1 - k * .08); const r = add(g, rockGeo(x * 3 + z + k, 1), m, (hash(k + x) - .5) * .4, y + hh / 2, 0, 3); r.scale.set(ww, hh * .62, ww * .8); y += hh * .9 } return g };
  [[-14, -30, 5, 16], [12, -38, 6, 20], [-30, -60, 8, 26], [28, -70, 9, 24], [-6, -90, 10, 30], [45, -40, 6, 14], [-45, -35, 6, 12], [8, -20, 3, 7], [-20, -12, 2.5, 5]].forEach(([x, z, w, h], i) => tower(x, z, w, h, i % 2 ? sM : sM2));
  const ARCH = grp(scene); ARCH.position.set(0, 0, -50); for (const sx of [-1, 1]) { const r = add(ARCH, rockGeo(40 + sx, 1), sM, sx * 6, 6, 0, 3); r.scale.set(3, 7, 3) } const top = add(ARCH, rockGeo(44, 1), sM2, 0, 13, 0, 3); top.scale.set(10, 2.4, 3.2);
  // a flat ledge (where the baboons sit) and some baboons
  const LED = add(scene, rockGeo(70, 1), sM, 4, .6, -10, 3); LED.scale.set(5, 1.2, 3.5);
  const bm = new THREE.MeshStandardMaterial({ color: 0xb8a07a, roughness: 1 });
  const babs = []; for (let i = 0; i < 6; i++) { const b = grp(scene); const bd = sph(b, 1, bm, 0, .35, 0); bd.scale.set(.55, .35, .3); sph(b, .22, bm, .5, .55, 0); const mz = sph(b, .12, mat(0x4a3a2a), .7, .5, 0); mz.scale.set(1.3, .8, .8);
    for (const [lx, lz] of [[-.3, -.12], [-.3, .12], [.3, -.12], [.3, .12]]) add(b, new THREE.CylinderGeometry(.06, .06, .4, 6), bm, lx, .1, lz, 1); const tl_ = add(b, new THREE.TorusGeometry(.3, .04, 6, 12, PI), bm, -.6, .5, 0, 1); tl_.rotation.z = PI * .6;
    b.position.set(1.5 + (i % 3) * 1.6, 1.6 - (i > 2 ? .1 : 0), -10 + (i > 2 ? 1.2 : -1) ); b.rotation.y = hash(i * 3) * 6; babs.push(b) }
  // eagle 3D
  const EG = grp(scene); const em = new THREE.MeshStandardMaterial({ color: 0x141218, roughness: .7 }); const eb = sph(EG, 1, em, 0, 0, 0); eb.scale.set(.35, .3, 1.1); sph(EG, .3, em, 0, .1, 1.0); const bk = add(EG, new THREE.ConeGeometry(.1, .3, 8), mat(0xf0c030), 0, .05, 1.35, 0); bk.rotation.x = PI / 2;
  const wp = sph(EG, 1, basic(0xf4f0e8), 0, .25, -.1, 0); wp.scale.set(.18, .06, .5);
  const wingG = (sx) => { const w = grp(EG); w.position.set(sx * .3, .05, 0); const sh = new THREE.Shape(); sh.moveTo(0, -.4); sh.quadraticCurveTo(1.8, -.6, 3.2, -.2); for (let i = 0; i < 5; i++) { sh.lineTo(3.3 - i * .1, .1 + i * .12); sh.lineTo(3.0 - i * .15, .1 + i * .14) } sh.quadraticCurveTo(1.6, .7, 0, .5); const m_ = add(w, new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: 0x18161c, side: THREE.DoubleSide, roughness: .8 }), 0, 0, 0, 1); m_.rotation.x = -PI / 2; if (sx < 0) m_.scale.x = -1; return w };
  const WL = wingG(-1), WR = wingG(1); const tail = add(EG, new THREE.ConeGeometry(.35, .8, 4), em, 0, 0, -1.4, 1); tail.rotation.x = -PI / 2; tail.scale.y = .2;
  makePanel(V(0, 9.6, 6), 0, 4.2, 0xffc080, 0xff7a2a);
  function draw(t) {
    const gold = '#ffd95a', oc = '#ffb070', bgA = '#2a1208', bgB = '#5a2a10', gr_ = 'rgba(255,200,140,.06)';
    if (t < M.who) { bgS(t, '#ffb070', '#c85a3a', 'rgba(255,255,255,.08)'); txt('¡DEPREDADOR!', 360, 80, 64, '#fff', { glow: '#ff4a00' }); eagle2D(lerp(-100, 820, t / M.who), 260, .9, t); baboon2D(360, 640, 1.2, t, '#5a4a3a') }
    else if (t < M.skull) { bgS(t, '#ffb070', '#c86a3a', 'rgba(255,255,255,.08)'); sg.fillStyle = '#e8a060'; sg.beginPath(); sg.moveTo(0, 720); for (let i = 0; i <= 12; i++) sg.lineTo(i * 60, 520 + Math.sin(i * 1.3) * 40); sg.lineTo(720, 720); sg.fill();
      sg.fillStyle = '#9a4a2e'; for (const [x, w, h] of [[150, 70, 260], [520, 90, 300], [620, 50, 180]]) { sg.beginPath(); sg.roundRect(x - w / 2, 560 - h, w, h, 16); sg.fill() } txt('MESETA DE ENNEDI', 360, 80, 56, '#2a1208'); sg.globalAlpha = sr(t, M.who + 1.2, M.who + 1.8); pill('CHAD · SAHARA', 360, 170, '#8a2a10', '#fff', 42); sg.globalAlpha = 1 }
    else if (t < M.kg) { bgS(t, bgA, bgB, gr_); txt('LA EVIDENCIA', 360, 66, 60, gold, { glow: '#ff9a00' }); bskull2D(330, 360, 1.25, ramp(t, M.skull + 2.0, M.skull + 3.4));
      sg.globalAlpha = sr(t, M.skull + 2.6, M.skull + 3.2); pill('MARCAS DE GARRAS', 360, 560, '#c83a2a', '#fff', 40); sg.globalAlpha = sr(t, Ln.e2.end - 1.8, Ln.e2.end - 1.2); txt('+ RASGUÑOS EN LOS HOMBROS', 360, 640, 36, '#fff'); sg.globalAlpha = 1 }
    else if (t < M.eagle) { bgS(t, bgA, bgB, gr_); txt('¿CUÁNTO PESABAN?', 360, 66, 56, '#fff'); const k1 = ss(ramp(t, M.kg + .6, M.kg + 2.2)), k2 = ss(ramp(t, M.kg + 3.6, M.kg + 4.8));
      txt('MÁS DE ' + Math.round(20 * k1) + ' KG', 360, 170, 76, gold, { glow: '#ff9a00' }); baboon2D(220, 440, 1.25 * (.6 + .4 * k1), t, '#d8c09a'); sg.globalAlpha = k2; txt('RÉCORD ANTERIOR: 13 KG', 360, 560, 44, '#ffb0a0'); baboon2D(540, 450, .75, t, '#a08a6a'); sg.globalAlpha = 1;
      stampMark('MUCHO MÁS', 360, 300, ramp(t, Ln.e3.end - .9, Ln.e3.end - .4), '#ff4a5a', -.1, 58) }
    else if (t < M.evo) { bgS(t, '#ffb070', '#e06a3a', 'rgba(255,255,255,.08)'); txt('LA SOSPECHOSA', 360, 66, 56, '#2a1208'); eagle2D(360, 250, .95, t, 1); txt('ÁGUILA DE VERREAUX', 360, 430, 46, '#fff', { glow: '#ff4a00' });
      sg.globalAlpha = sr(t, M.eagle + 3.6, M.eagle + 4.2); pill('¡ALARMA!', 200, 560, '#c8302a', '#fff', 40); baboon2D(200, 680, .45, t); sg.globalAlpha = sr(t, Ln.e4.end - 2.4, Ln.e4.end - 1.8); txt('OTRAS RAPACES:', 490, 610, 32, '#2a1208'); txt('NI CASO', 490, 655, 38, '#fff'); sg.globalAlpha = 1 }
    else if (t < M.range) { bgS(t, '#0a0a1a', '#1a1430', 'rgba(200,200,255,.06)'); txt('LA IDEA DE ANTES', 360, 66, 56, '#fff'); const k = ss(ramp(t, M.evo + 1.4, M.evo + 4.0));
      sg.strokeStyle = 'rgba(255,255,255,.4)'; sg.lineWidth = 4; sg.beginPath(); sg.moveTo(80, 480); sg.lineTo(640, 480); sg.stroke(); txt('HACE 2,5 MILLONES DE AÑOS', 360, 540, 32, gold); for (let i = 0; i < 5; i++) { const x = 140 + i * 110; personIcon(x, 470, 90 + i * 22 * k, '#e8d8b0') }
      eagle2D(600, 200, .35, t, 1, -1); cross(600, 200, 70, '#ff3a4a', ramp(t, Ln.e5.end - 1.2, Ln.e5.end - .6)); sg.globalAlpha = sr(t, Ln.e5.end - 1.6, Ln.e5.end - 1.0); txt('"DEMASIADO PESADOS"', 300, 200, 40, '#ffb0a0'); sg.globalAlpha = 1 }
    else if (t < M.coop) { bgS(t, bgA, bgB, gr_); txt('PERO...', 360, 66, 60, gold, { glow: '#ff9a00' }); sg.fillStyle = 'rgba(255,200,120,.18)'; sg.fillRect(80, 200, 560, 320); txt('RANGO DE PESO', 360, 240, 34, '#fff');
      txt('HUMANOS PRIMITIVOS', 360, 500, 34, '#ffd0a0'); baboon2D(230, 450, .9, t, '#d8c09a'); personIcon(480, 470, 190, '#e8d8b0'); sg.globalAlpha = sr(t, M.range + 1.4, M.range + 2.0); check(600, 330, 40, '#5aff8a', ramp(t, M.range + 1.6, M.range + 2.2)); sg.globalAlpha = 1; stampMark('EN RANGO', 360, 620, ramp(t, Ln.e6.end - .9, Ln.e6.end - .4), '#ff4a5a', -.08, 54) }
    else { bgS(t, '#ffb070', '#c85a3a', 'rgba(255,255,255,.08)'); txt('PELIGRO DESDE EL CIELO', 360, 66, 46, '#2a1208'); eagle2D(360, 200, .5, t, 1); for (let i = 0; i < 5; i++) baboon2D(120 + i * 120, 560 + (i % 2) * 30, .5, t + i, '#7a6a4a', i % 2 ? -1 : 1);
      sg.globalAlpha = sr(t, M.coop + 2.2, M.coop + 2.8); txt('COOPERAR', 360, 360, 60, '#fff', { glow: '#ff4a00' }); txt('Y COMUNICARSE', 360, 425, 50, '#2a1208'); sg.globalAlpha = sr(t, M.coop + 4.0, M.coop + 4.5); pill('UNIV. DE ST ANDREWS · AM. J. BIOL. ANTHROPOLOGY', 360, 680, '#5a1a08', '#fff', 22); sg.globalAlpha = 1 }
    scanlines(.03); frameEdge('rgba(255,192,128,.6)');
  }
  const K = autoK([[0, [-6, 3, 2], [3, 2, -10], 58], [M.title - .3, [8, 2.4, -2], [3, 2.2, -10], 56], [M.title + .9, [0, 8.1, 13.2], [0, 8.1, 6], 60]],
    [M.who, M.skull, M.kg, M.eagle, M.evo, M.range, M.coop],
    [[[[0, 6, 20], [0, 10, -60], 56], [[-6, 9, 12], [0, 12, -60], 54], 2.8], null, null, [[[2, 4, 4], [0, 9, -12], 56], [[-3, 5, 2], [0, 9, -12], 54], 2.6], null, null, [[[10, 3, -2], [3, 2, -10], 54], [[-6, 4, -2], [3, 3, -10], 54], 2.2]],
    [[M.endcard, [-8, 3, -2], [3, 3, -10], 56], [C.dur, [8, 3, -2], [3, 3, -10], 56]]);
  frame = function (t) {
    const a = t * .45; EG.position.set(Math.cos(a) * 9, 9 + Math.sin(t * .7) * 1.2, -12 + Math.sin(a) * 6); EG.rotation.set(0, -a, 0); EG.rotation.order = 'YXZ'; EG.rotation.z = .35;
    const fl = Math.sin(t * 5) * .35 * (.5 + .5 * Math.max(0, Math.sin(t * .8))); WL.rotation.z = -fl; WR.rotation.z = fl;
    const alarm = t > M.eagle + 1.4 && t < M.eagle + 4.5; babs.forEach((b, i) => { b.position.y = (i > 2 ? 1.5 : 1.6) + (alarm ? Math.abs(Math.sin(t * 9 + i)) * .3 : 0) });
    sunS.material.opacity = .85 + .05 * Math.sin(t);
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.who, 2.8], [M.eagle, 2.6], [M.coop, 2.2]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .14 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .35);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .04, tint: 'rgba(255,140,60,.04)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.skull, M.kg, M.eagle, M.evo, M.range, M.coop]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿TE LO<br>IMAGINABAS?', qs: 120, a: 'PARA NADA', b: 'SÍ, SON ENORMES', cta: '¡COMENTÁ!', nxt: 'Seguime para más <i>animales</i>' } : null };
    overlay(t, O);
  };
}

// ---- helpers for P3
function scope2D(x, y, s, nl = 4, kl = 1, rot = 0) { sg.save(); sg.translate(x, y); sg.rotate(rot); sg.scale(s, s);
  const gr = sg.createLinearGradient(0, -40, 0, 40); gr.addColorStop(0, '#e0b060'); gr.addColorStop(.5, '#a8702a'); gr.addColorStop(1, '#6a4010'); sg.fillStyle = gr;
  sg.beginPath(); sg.moveTo(-260, -26); sg.lineTo(260, -40); sg.lineTo(260, 40); sg.lineTo(-260, 26); sg.closePath(); sg.fill(); sg.strokeStyle = '#4a2a08'; sg.lineWidth = 4; sg.stroke();
  for (const xx of [-180, -60, 60, 180]) { sg.fillStyle = '#5a3410'; sg.fillRect(xx - 6, -36 - xx * .02, 12, 72 + xx * .04) }
  const lx = [-250, -110, 40, 250].slice(0, nl); lx.forEach((xx, i) => { sg.globalAlpha = cl(kl * nl - i); sg.fillStyle = 'rgba(150,220,255,.85)'; sg.shadowColor = '#9ae0ff'; sg.shadowBlur = 20; sg.beginPath(); sg.ellipse(xx, 0, 10, 34 + i * 2, 0, 0, 7); sg.fill(); sg.shadowBlur = 0; sg.globalAlpha = 1 }); sg.restore() }
function parch(t) { bgS(t, '#f0e2c0', '#cdb084', 'rgba(120,80,30,.08)'); sg.fillStyle = 'rgba(120,70,20,.10)'; for (let i = 0; i < 10; i++) { sg.beginPath(); sg.arc(hash(i * 3) * 720, hash(i * 7) * 720, 40 + hash(i) * 80, 0, 7); sg.fill() } }
function upArrow2D(x, y, h, col, flip = 1) { sg.save(); sg.translate(x, y); sg.scale(1, flip); sg.fillStyle = col; sg.fillRect(-6, -h / 2 + 20, 12, h - 20); sg.beginPath(); sg.moveTo(-24, -h / 2 + 24); sg.lineTo(0, -h / 2 - 10); sg.lineTo(24, -h / 2 + 24); sg.fill(); sg.restore() }
function mountain2D(x, y, s, col = '#5a7a5a', flip = 1) { sg.save(); sg.translate(x, y); sg.scale(s, s * flip); sg.fillStyle = col; sg.beginPath(); sg.moveTo(-60, 40); sg.lineTo(-10, -40); sg.lineTo(15, -10); sg.lineTo(30, -30); sg.lineTo(60, 40); sg.fill(); sg.fillStyle = '#fff'; sg.beginPath(); sg.moveTo(-10, -40); sg.lineTo(-20, -24); sg.lineTo(0, -24); sg.fill(); sg.restore() }
function quill2D(x, y, s, t) { sg.save(); sg.translate(x, y); sg.rotate(-.7 + Math.sin(t * 6) * .05); sg.scale(s, s); sg.fillStyle = '#f8f4ec'; sg.beginPath(); sg.moveTo(0, 0); sg.quadraticCurveTo(30, -120, 10, -220); sg.quadraticCurveTo(-30, -120, 0, 0); sg.fill(); sg.strokeStyle = '#3a2410'; sg.lineWidth = 3; sg.beginPath(); sg.moveTo(0, 0); sg.lineTo(8, -200); sg.stroke(); sg.restore() }

// ==================================================================================== PART 3 — GALILEO (terraza de piedra de noche, velas, escritorio con manuscrito, telescopio de bronce, luna y estrellas)
if (P == 3) {
  scene.background = new THREE.Color(0x060a1a); scene.fog = new THREE.Fog(0x060a1a, 40, 160); hemi.color.setHex(0x8aa0ff); hemi.groundColor.setHex(0x2a1a10); hemi.intensity = .75; R.toneMappingExposure = 1.3;
  starField(3000, 300, .02, 2.4); starField(400, 290, .05, 4.5);
  const moonT = tex(256, 256, (g, w, h) => { g.fillStyle = '#e8e4d8'; g.fillRect(0, 0, w, h); blot(g, w, h, 30, .25, '120,120,110', 30) });
  const MOON = add(scene, new THREE.SphereGeometry(8, 32, 24), new THREE.MeshBasicMaterial({ map: moonT, fog: false }), 40, 55, -150, 0); glowSprite(scene, 0xcfe0ff, 50, 40, 55, -151).material.opacity = .5;
  const moonL = new THREE.DirectionalLight(0xaec4ff, 1.0); moonL.position.set(40, 55, -150); scene.add(moonL);
  // stone terrace
  const stT = tex(512, 512, (g, w, h) => { g.fillStyle = '#6a6258'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(30,25,20,.6)'; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke() } blot(g, w, h, 40, .2, '20,15,10', 40); speck(g, w, h, 2000, .3) }, 8, 8);
  add(scene, new THREE.PlaneGeometry(60, 60).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: stT, roughness: .95 }), 0, 0, -6, 2);
  const stoneM = new THREE.MeshStandardMaterial({ color: 0x7a7064, roughness: .95 });
  box(scene, 30, .3, .8, stoneM, 0, 1.3, -18, 3); for (let i = 0; i < 25; i++) { add(scene, new THREE.CylinderGeometry(.18, .26, 1.2, 10), stoneM, -12 + i, .6, -18, 3) } box(scene, 30, .25, .9, stoneM, 0, .1, -18, 3);
  for (const sx of [-1, 1]) { box(scene, 1.4, 9, 1.4, stoneM, sx * 15, 4.5, -18, 3); box(scene, .4, 9, 30, stoneM, sx * 15.5, 4.5, -3, 3) }
  // dark city/hills silhouette far away
  for (let i = 0; i < 30; i++) { const x = -90 + i * 6.3, h = 4 + hash(i * 3) * 10; box(scene, 5, h, 4, basic(0x0c1020), x, h / 2 - 6, -90 - hash(i) * 10, 0); if (hash(i * 7) > .5) glowSprite(scene, 0xffc070, 1.4, x + 1, h - 7, -87.5).material.opacity = .7 }
  // desk + manuscript + candles
  const wood = new THREE.MeshStandardMaterial({ color: 0x5a3a1e, roughness: .8 });
  const DESK = grp(scene); DESK.position.set(-3.5, 0, -6); box(DESK, 4, .15, 2.2, wood, 0, 1.6, 0, 3); for (const [lx, lz] of [[-1.8, -.9], [1.8, -.9], [-1.8, .9], [1.8, .9]]) box(DESK, .15, 1.6, .15, wood, lx, .8, lz, 1);
  const msT = tex(1024, 512, (g, w, h) => { g.fillStyle = '#ecdcb4'; g.fillRect(0, 0, w, h); blot(g, w, h, 30, .15, '140,90,30', 60); g.fillStyle = '#b8a070'; g.fillRect(w / 2 - 3, 0, 6, h);
    g.fillStyle = 'rgba(60,35,10,.75)'; for (let r = 0; r < 18; r++) for (let c = 0; c < 2; c++) { if (c == 1 && r > 3 && r < 13) continue; let x = 40 + c * 512; while (x < 470 + c * 512) { const l = 10 + Math.random() * 40; g.fillRect(x, 40 + r * 24, l, 5); x += l + 8 } }
    g.strokeStyle = 'rgba(60,35,10,.9)'; g.lineWidth = 4; g.beginPath(); g.moveTo(560, 210); g.lineTo(960, 190); g.lineTo(960, 250); g.lineTo(560, 230); g.closePath(); g.stroke(); for (const xx of [570, 680, 800, 950]) { g.beginPath(); g.ellipse(xx, 220, 6, 26, 0, 0, 7); g.stroke() }
    g.setLineDash([8, 8]); g.beginPath(); g.moveTo(560, 220); g.lineTo(960, 220); g.stroke(); g.setLineDash([]) });
  const MS = add(DESK, new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshStandardMaterial({ map: msT, roughness: .9 }), 0, 1.69, .1, 2); MS.rotation.x = -PI / 2;
  const candles = []; for (const [cx, cz] of [[-1.5, -.6], [1.5, -.7], [1.3, .6]]) { add(DESK, new THREE.CylinderGeometry(.07, .08, .5, 10), basic(0xf4ecd8), cx, 1.93, cz, 0); const fl = glowSprite(DESK, 0xffb050, .5, cx, 2.25, cz); const l = new THREE.PointLight(0xffa040, 2.0, 7, 1.5); l.position.set(cx, 2.4, cz); DESK.add(l); candles.push([fl, l]) }
  box(DESK, .8, .35, .6, new THREE.MeshStandardMaterial({ color: 0x5a1a14, roughness: .7 }), -1.2, 1.85, .5, 1); box(DESK, .75, .12, .55, new THREE.MeshStandardMaterial({ color: 0x2a3a5a, roughness: .7 }), -1.2, 2.08, .5, 1);
  // brass telescope on tripod
  const brass = new THREE.MeshStandardMaterial({ color: 0xc8902a, metalness: .85, roughness: .3 }), dark = new THREE.MeshStandardMaterial({ color: 0x3a2410, metalness: .3, roughness: .6 });
  const TS = grp(scene); TS.position.set(3.5, 0, -7); for (let i = 0; i < 3; i++) { const a = i / 3 * 2 * PI; const lg = add(TS, new THREE.CylinderGeometry(.04, .05, 2.8, 8), wood, Math.cos(a) * .5, 1.3, Math.sin(a) * .5, 1); lg.rotation.set(Math.sin(a) * .2, 0, -Math.cos(a) * .2) }
  const tsL = new THREE.PointLight(0xffb060, 3.0, 9, 1.4); tsL.position.set(1.5, 3.8, 1.5); TS.add(tsL); const TUBE = grp(TS); TUBE.position.set(0, 2.7, 0); TUBE.rotation.set(0, -.6, .55);
  const tb = add(TUBE, new THREE.CylinderGeometry(.13, .2, 3.4, 20), brass, 0, 0, 0, 1); tb.rotation.z = PI / 2;
  const lensM = new THREE.MeshBasicMaterial({ color: 0x9ae0ff, transparent: true, opacity: .0 }); const lensGl = [];
  for (const [xx, r] of [[-1.6, .13], [-.7, .16], [.4, .18], [1.7, .2]]) { const rg = add(TUBE, new THREE.TorusGeometry(r + .02, .025, 8, 24), dark, xx, 0, 0, 0); rg.rotation.y = PI / 2; const g = glowSprite(TUBE, 0x9ae0ff, .8, xx, 0, 0); g.material.opacity = 0; lensGl.push(g) }
  makePanel(V(0, 9.4, 6), 0, 4.2, 0xe0b060, 0xffa040);
  function draw(t) {
    const ink = '#3a2410', red = '#a0281a', gold = '#a8601a';
    parch(t);
    if (t < M.who) { txt('¿UN TELESCOPIO', 360, 90, 58, ink); txt('PERDIDO?', 360, 160, 74, red); scope2D(360, 420, .9 + .05 * Math.sin(t * 2), 4, 1, -.15); question(600, 300, 120, red, t) }
    else if (t < M.draw) { txt('1666', 360, 110, 130, red, { glow: 'rgba(255,200,120,.6)' }); sg.globalAlpha = sr(t, M.who + 1.6, M.who + 2.2); txt('FRAY IGNACIO MUÑOZ', 360, 250, 46, ink); txt('(FRAILE ESPAÑOL)', 360, 300, 32, gold);
      sg.globalAlpha = sr(t, M.who + 3.4, M.who + 4.0); sg.fillStyle = '#5a1a14'; sg.fillRect(180, 380, 360, 210); sg.fillStyle = '#ecdcb4'; sg.fillRect(196, 396, 328, 178); txt('BIBLIOTECA', 360, 460, 40, ink); txt('NACIONAL', 360, 505, 40, ink); txt('DE ESPAÑA', 360, 550, 34, gold); sg.globalAlpha = 1; txt('MADRID', 360, 650, 36, ink) }
    else if (t < M.lens) { txt('EL DIBUJO', 360, 80, 62, ink); const k = ramp(t, M.draw + .3, M.draw + 2.6); scope2D(360, 330, .95, 4, k, 0); quill2D(lerp(120, 600, k), 300, .6, t); sg.globalAlpha = sr(t, M.draw + 1.6, M.draw + 2.2); txt('4 LENTES', 360, 460, 64, red); sg.globalAlpha = 1;
      stampMark('"FABRICATUM A GALILAEO"', 360, 590, ramp(t, Ln.e2.end - 1.0, Ln.e2.end - .5), '#a0281a', -.06, 36) }
    else if (t < M.date) { txt('¿PARA QUÉ 4?', 360, 80, 62, ink); const k = ss(ramp(t, M.lens + 1.0, M.lens + 3.0)); mountain2D(110, 330, 1.2); scope2D(360, 330, .55, 4, 1, 0);
      mountain2D(610, 330, 1.2, '#5a7a5a', k < .5 ? -1 : 1); txt(k < .5 ? 'AL REVÉS' : '¡DERECHA!', 610, 450, 40, k < .5 ? red : '#2a7a2a'); sg.globalAlpha = sr(t, Ln.e3.end - 1.8, Ln.e3.end - 1.2); pill('PARA MIRAR EN LA TIERRA', 360, 590, '#5a3410', '#fff', 38); sg.globalAlpha = 1 }
    else if (t < M.early) { txt('LO QUE SE CREÍA', 360, 80, 56, ink); sg.strokeStyle = ink; sg.lineWidth = 6; sg.beginPath(); sg.moveTo(60, 400); sg.lineTo(660, 400); sg.stroke(); const X = y => 60 + (y - 1620) / 50 * 600;
      for (const y of [1620, 1630, 1640, 1650, 1660, 1670]) { sg.beginPath(); sg.moveTo(X(y), 385); sg.lineTo(X(y), 415); sg.stroke(); txt(y, X(y), 450, 26, ink, { w: 700 }) } const k = sr(t, M.date + 2.4, M.date + 3.0);
      sg.globalAlpha = k; sg.fillStyle = 'rgba(160,40,26,.35)'; sg.fillRect(X(1643), 300, X(1645) - X(1643), 100); txt('1643–1645', X(1644), 270, 44, red); txt('APARECEN', X(1644), 220, 32, ink); sg.globalAlpha = 1 }
    else if (t < M.eight) { txt('LA NUEVA PISTA', 360, 80, 56, ink); sg.strokeStyle = ink; sg.lineWidth = 6; sg.beginPath(); sg.moveTo(60, 400); sg.lineTo(660, 400); sg.stroke(); const X = y => 60 + (y - 1620) / 50 * 600;
      for (const y of [1620, 1630, 1640, 1650, 1660, 1670]) { sg.beginPath(); sg.moveTo(X(y), 385); sg.lineTo(X(y), 415); sg.stroke(); txt(y, X(y), 450, 26, ink, { w: 700 }) } sg.fillStyle = 'rgba(160,40,26,.25)'; sg.fillRect(X(1643), 300, X(1645) - X(1643), 100);
      const k = ss(ramp(t, M.early + .8, M.early + 2.2)); const xx = lerp(X(1644), X(1630), k); circ(xx, 400, 18, '#2a7a2a', '#5aff8a'); txt('1630', xx, 330, 54, '#2a7a2a'); if (k > .1) arrow(X(1643) - 10, 360, xx + 30, 360, '#2a7a2a', k, 6);
      sg.globalAlpha = sr(t, Ln.e5.end - 1.6, Ln.e5.end - 1.0); pill('+10 AÑOS ANTES', 360, 580, '#2a5a2a', '#fff', 44); sg.globalAlpha = 1 }
    else if (t < M.caveat) { txt('SIGLO XVII (1ª MITAD)', 360, 80, 48, ink); const k = ss(ramp(t, M.eight + .6, M.eight + 2.4)); const n = Math.round(8 * k);
      for (let i = 0; i < n; i++) scope2D(160 + (i % 4) * 135, 230 + Math.floor(i / 4) * 140, .22, 2, 1, -.2); txt(n + ' SOBREVIVEN', 360, 530, 60, red);
      sg.globalAlpha = sr(t, Ln.e6.end - 1.8, Ln.e6.end - 1.2); txt('¿DE GALILEO? SIN CERTEZA', 360, 620, 40, ink); sg.globalAlpha = 1 }
    else { txt('OJO', 360, 90, 90, red); txt('NO CONFIRMADO', 360, 190, 56, ink); scope2D(360, 340, .55, 4, 1, 0); question(360, 340, 160, 'rgba(160,40,26,.55)', t);
      sg.globalAlpha = sr(t, M.caveat + 2.2, M.caveat + 2.8); txt('J. M. MORENO MADRID', 360, 480, 40, ink); txt('UNIV. DE LIMERICK · ANNALS OF SCIENCE', 360, 530, 28, gold); sg.globalAlpha = sr(t, Ln.e7.end - 2.0, Ln.e7.end - 1.4); pill('"INVITA A CONSIDERARLO"', 360, 620, '#5a3410', '#fff', 36); sg.globalAlpha = 1 }
    frameEdge('rgba(120,70,20,.8)'); corners('rgba(120,70,20,.8)');
  }
  const K = autoK([[0, [-1, 2.6, -1.5], [-3.5, 1.7, -6], 50], [M.title - .3, [3, 3.2, -1], [-1, 2.2, -7], 54], [M.title + .9, [0, 7.9, 13.2], [0, 7.9, 6], 60]],
    [M.who, M.draw, M.lens, M.date, M.early, M.eight, M.caveat],
    [[[[-3.5, 4.2, -3.8], [-3.5, 1.7, -6], 50], [[-2.6, 3.6, -4.2], [-3.3, 1.7, -6], 46], 2.6], null, [[[5.4, 3.2, -4.6], [3.5, 2.8, -7], 52], [[1.8, 3.0, -4.8], [3.5, 2.9, -7], 50], 2.6], null, [[[0, 2, 2], [40, 55, -150], 30], [[0, 2.5, 1], [40, 55, -150], 22], 2.4], null, [[[-6, 3, -2], [-3.5, 2, -6], 52], [[-1.5, 3.2, -2.5], [-3.5, 2, -6], 50], 2.2]],
    [[M.endcard, [-5, 3, 0], [0, 2.5, -8], 54], [C.dur, [5, 3, 0], [0, 2.5, -8], 54]]);
  frame = function (t) {
    candles.forEach(([fl, l], i) => { const f = .85 + .15 * Math.sin(t * 13 + i * 2) * Math.sin(t * 7.3 + i); fl.scale.setScalar(.5 * f); l.intensity = 2.0 * f });
    TUBE.rotation.y = -.6 + Math.sin(t * .2) * .1; const kl = ramp(t, M.lens - .2, M.lens + 2.6); lensGl.forEach((g, i) => g.material.opacity = cl(kl * 4 - i) * (.6 + .2 * Math.sin(t * 4 + i)));
    MOON.rotation.y = t * .02;
    PANEL.g.visible = !(t < M.title + .75 || t > M.endcard || [[M.who, 2.6], [M.lens, 2.6], [M.early, 2.4], [M.caveat, 2.2]].some(([m, d]) => t > m && t < m + d + .12));
    draw(t); scrT.needsUpdate = true; PANEL.gl.material.opacity = .14 + .05 * Math.sin(t * 3);
    setCam(evalPath(K, t), t, .35);
    const O = { tag: .95, title: win(t, .45, M.who - .15, .3, .25), noSub: t > M.endcard + .1, titleY: 330, grain: .05, tint: 'rgba(255,170,80,.05)',
      black: 1 - ramp(t, 0, .25), white: flashW(t, [M.who, M.draw, M.lens, M.date, M.early, M.eight, M.caveat]),
      end: t > M.endcard ? { k: t - M.endcard, q: '¿ERA DE<br>GALILEO?', qs: 124, a: 'SÍ, SEGURO', b: 'NO CREO', cta: '¡COMENTÁ!', nxt: 'Seguime para más <i>historia</i>' } : null };
    overlay(t, O);
  };
}

run([null, frame, frame, frame]);
