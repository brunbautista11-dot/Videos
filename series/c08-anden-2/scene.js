// ANDÉN 2 — estación de tren de pueblo, de noche. POV de Martín. P1/P2/P3 son funciones puras del tiempo.
import { THREE, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, caps, sph, glowSprite, grp, hemi, makeChar, pose, walk, talk, hideAll, rig, LI, ARMP, arms, path, evalPath, setCam, bg, init, overlay, run } from './core.js';
init({ tag: 'ANDÉN 2', title: 'ANDÉN 2', titleSize: 190, sleeve: 0x2c4a7c, skin: 0xd8a47f,
  spk: { yo: ['#ffe14d', 'MARTÍN', 0], in: ['#8fe3ff', '', 1], sra: ['#ffb3d0', 'LA SEÑORA', 1], gua: ['#ff6a4a', 'EL GUARDA', 1], jefe: ['#ffc06a', 'JEFE DE ESTACIÓN', 0] } });
// ------------------------------------------------------------------ textures
T.conc = tex(256, 256, (g, w, h) => { g.fillStyle = '#6a6862'; g.fillRect(0, 0, w, h); speck(g, w, h, 5000, .22); blot(g, w, h, 16, .18, '30,28,24', 60); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke() } }, 3, 20);
T.grav = tex(256, 256, (g, w, h) => { g.fillStyle = '#3a3630'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, .4, '20,18,15'); speck(g, w, h, 3000, .25, '140,130,120') }, 60, 60);
T.sleep = tex(128, 256, (g, w, h) => { g.fillStyle = '#4a443c'; g.fillRect(0, 0, w, h); speck(g, w, h, 3000, .35, '20,18,15'); g.fillStyle = '#3a2a1e'; for (let y = 0; y < 256; y += 64) g.fillRect(0, y, w, 26); speck(g, w, h, 500, .2) }, 1, 240);
T.wall = tex(256, 256, (g, w, h) => { g.fillStyle = '#c8b898'; g.fillRect(0, 0, w, h); blot(g, w, h, 24, .22, '90,70,50', 70); speck(g, w, h, 2000, .12); g.fillStyle = 'rgba(120,40,30,.55)'; g.fillRect(0, 210, w, 46) }, 3, 1);
const sign = (txt, fs, bgc = '#1a2a4a', fg = '#f4efe0', w = 512, h = 128) => tex(w, h, (g) => { g.fillStyle = bgc; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = fg; g.font = `900 ${fs}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); blot(g, w, h, 8, .15, '0,0,0', 50) });
T.anden = sign('ANDÉN 2', 84); T.bol = sign('BOLETERÍA', 60, '#3a2a1e');
T.board = tex(256, 192, (g, w, h) => { g.fillStyle = '#1e2a24'; g.fillRect(0, 0, w, h); blot(g, w, h, 14, .15, '220,220,210', 60); g.fillStyle = 'rgba(240,240,230,.9)'; g.textAlign = 'center'; g.font = 'italic 800 26px Inter'; g.fillText('ÚLTIMO TREN', w / 2, 56); g.font = 'italic 900 58px Inter'; g.fillText('23:40', w / 2, 126); g.font = 'italic 600 18px Inter'; g.fillText('a la capital', w / 2, 162) });
T.shut = tex(128, 128, (g, w, h) => { g.fillStyle = '#5a5a5a'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y, w, 2) } blot(g, w, h, 6, .3, '80,40,20', 40); g.fillStyle = '#c8141f'; g.font = '900 20px Inter'; g.textAlign = 'center'; g.fillText('CERRADO', 64, 70) });
const clockT = m => tex(256, 256, (g, w, h) => { g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#f2ecd8'; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill(); g.fillStyle = '#1a1a1a';
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; g.save(); g.translate(128, 128); g.rotate(a); g.fillRect(-4, -104, 8, 20); g.restore() }
  const hand = (a, l, wd) => { g.save(); g.translate(128, 128); g.rotate(a); g.fillRect(-wd / 2, -l, wd, l + 12); g.restore() };
  hand((11 + m / 60) / 12 * 2 * PI, 62, 11); hand(m / 60 * 2 * PI, 92, 7); g.fillStyle = '#a01010'; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill(); blot(g, w, h, 6, .12, '90,70,40', 50) });
T.c40 = clockT(40); T.c41 = clockT(41);
T.tag = tex(256, 128, (g, w, h) => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a4a'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#2a1a10'; g.font = 'italic 700 54px Georgia'; g.textAlign = 'center'; g.fillText('Martín', w / 2, 84); g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(24, 64, 8, 0, 7); g.fill(); speck(g, w, h, 300, .15) });
T.wood = tex(128, 128, (g, w, h) => { g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { g.strokeStyle = `rgba(30,15,5,${Math.random() * .4})`; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); g.lineTo(w, y + Math.random() * 6); g.stroke() } }, 1, 4);
T.velvet = tex(64, 64, (g, w, h) => { g.fillStyle = '#5a1820'; g.fillRect(0, 0, w, h); speck(g, w, h, 600, .25, '20,0,0') });
// ------------------------------------------------------------------ world
scene.fog.color.setHex(0x05070c);
const gr = add(scene, new THREE.PlaneGeometry(600, 600), new THREE.MeshLambertMaterial({ map: T.grav }), 0, -1, 0, 2); gr.rotation.x = -PI / 2;
{ const s = add(scene, new THREE.PlaneGeometry(2.6, 600), new THREE.MeshLambertMaterial({ map: T.sleep }), -2, -.97, 0, 2); s.rotation.x = -PI / 2;
  for (const x of [-2.7, -1.3]) box(scene, .07, .12, 600, mat(0x8a8680, { emissive: 0x111111 }), x, -.88, 0, 0) }
for (let i = 0; i < 40; i++) { const a = hash(i) * 600 - 300, side = i % 2 ? -1 : 1, x = side < 0 ? -18 - hash(i + 5) * 30 : 22 + hash(i + 7) * 30, h = 5 + hash(i + 3) * 7; const tr = add(scene, new THREE.ConeGeometry(2 + hash(i + 9) * 2, h, 7), mat(0x0a100c), x, h / 2 - 1, a, 0) }
sph(scene, 2.4, basic(0xdfe6f2, { fog: false }), -60, 55, -140, 0); glowSprite(scene, 0xaabbee, 18, -60, 55, -140);
{ const n = 500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = hash(i) * 2 * PI, e = .15 + hash(i + 1e3) * 1.2, r = 180; p[i * 3] = Math.cos(a) * Math.cos(e) * r; p[i * 3 + 1] = Math.sin(e) * r; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r } const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(p, 3)); scene.add(new THREE.Points(gg, new THREE.PointsMaterial({ color: 0xcfd8ff, size: .7, fog: false }))) }
const moon = new THREE.DirectionalLight(0x7f95c8, .35); moon.position.set(-30, 40, -60); scene.add(moon);
// station group (moves in P2/P3 so the train can "arrive")
const ST = grp(scene);
box(ST, 5, 1, 60, new THREE.MeshLambertMaterial({ map: T.conc }), 2.5, -.5, 0, 2);
box(ST, .3, .02, 60, mat(0xd8b020), .2, .005, 0, 0);
box(ST, 4.2, 4.2, 18, new THREE.MeshLambertMaterial({ map: T.wall }), 7.3, 2.1, 0, 2);
box(ST, .08, 2.2, 1.1, mat(0x3a2414), 5.17, 1.1, -6, 0);
{ const b = add(ST, new THREE.PlaneGeometry(1.6, .4), new THREE.MeshLambertMaterial({ map: T.bol }), 5.17, 2.25, -3, 0); b.rotation.y = -PI / 2; const s = add(ST, new THREE.PlaneGeometry(1.2, 1.0), new THREE.MeshLambertMaterial({ map: T.shut }), 5.17, 1.45, -3, 0); s.rotation.y = -PI / 2;
  const bd = add(ST, new THREE.PlaneGeometry(1.2, .9), new THREE.MeshLambertMaterial({ map: T.board }), 5.17, 1.5, 3.4, 0); bd.rotation.y = -PI / 2 }
box(ST, 4.8, .12, 18, mat(0x3a2a22), 2.9, 3.35, 0, 1);
for (const z of [-8, -3, 3, 8]) { const p = add(ST, G.cyl, mat(0x2a2a2e), 4.95, 1.68, z, 0); p.scale.set(.07, 3.35, .07) }
const LAMPS = [-5.5, 0.8, 6].map(z => { const sh = add(ST, new THREE.ConeGeometry(.28, .22, 14, 1, true), mat(0x1a1a1a, { side: THREE.DoubleSide }), 2.6, 3.12, z, 0); const b = sph(ST, .07, basic(0xffe2a8), 2.6, 3.02, z, 0); const gl = glowSprite(ST, 0xffc070, 1.6, 2.6, 2.98, z); const L = new THREE.PointLight(0xffc888, 0, 11, 1.3); L.position.set(2.6, 2.9, z); ST.add(L); return { b, gl, L } });
const POSTS = [-20, 20].map(z => { const p = add(ST, G.cyl, mat(0x2a2a2e), 1.2, 2.2, z, 0); p.scale.set(.06, 4.4, .06); const gl = glowSprite(ST, 0xbfd4ff, 2.2, 1.2, 4.4, z); const L = new THREE.PointLight(0xbfd4ff, 0, 14, 1.3); L.position.set(1.2, 4.3, z); ST.add(L); return { gl, L } });
for (const z of [-10, 6.5]) { for (const r of [0, PI]) { const s = add(ST, new THREE.PlaneGeometry(1.6, .4), new THREE.MeshLambertMaterial({ map: T.anden }), 2.6, 2.75, z + (r ? -.01 : .01), 0); s.rotation.y = r } for (const x of [-.6, .6]) { const c = add(ST, G.cyl, mat(0x222222), 2.6 + x, 3.12, z, 0); c.scale.set(.01, .5, .01) } }
const CLK = grp(ST); CLK.position.set(2.0, 2.72, -3); { add(CLK, G.cyl, mat(0x1a1a1a), 0, .4, 0, 0).scale.set(.02, .3, .02); const f = add(CLK, G.cyl, mat(0x1a1a1a), 0, 0, 0, 0); f.scale.set(.36, .1, .36); f.rotation.x = PI / 2 }
const clkF = [1, -1].map(s => { const f = add(CLK, new THREE.CircleGeometry(.34, 32), new THREE.MeshBasicMaterial({ map: T.c40, color: 0xbbb6a8 }), 0, 0, s * .052, 0); if (s < 0) f.rotation.y = PI; return f });
// bench at x=3.9 facing -x (z -1..1)
const BEN = grp(ST); BEN.position.set(3.9, 0, 0); { const wm = new THREE.MeshLambertMaterial({ map: T.wood }); for (let i = 0; i < 3; i++) box(BEN, .14, .04, 2.0, wm, -.2 + i * .16, .45, 0, 3); for (let i = 0; i < 2; i++) box(BEN, .04, .14, 2.0, wm, .24, .62 + i * .18, 0, 3); for (const z of [-.85, .85]) { box(BEN, .5, .05, .05, mat(0x1a1a1a), 0, .43, z, 0); box(BEN, .05, .43, .05, mat(0x1a1a1a), -.2, .21, z, 0); box(BEN, .05, .85, .05, mat(0x1a1a1a), .24, .42, z, 0) } }
const VAL = grp(BEN); { box(VAL, .26, .42, .6, mat(0x6a3a22), 0, .21, 0, 1); box(VAL, .27, .03, .61, mat(0x3a2010), 0, .3, 0, 0); box(VAL, .04, .05, .2, mat(0x2a1a10), 0, .45, 0, 0); const tg = add(VAL, new THREE.PlaneGeometry(.2, .1), new THREE.MeshBasicMaterial({ map: T.tag, color: 0xc8c0b0, side: THREE.DoubleSide }), -.15, .3, .18, 0); tg.rotation.set(0, -PI / 2, -.35) }
// telegraph poles (moving in P2)
const POLES = grp(scene); for (let i = 0; i < 6; i++) { const p = add(POLES, G.cyl, mat(0x1a140e), 6.5, 2.5, i * 30, 0); p.scale.set(.1, 7, .1); box(POLES, .06, .06, 1.4, mat(0x1a140e), 6.5, 5.6, i * 30, 0) }
// ------------------------------------------------------------------ train (moves in +z). car 1 x -3.3..-0.7, z -7..7, floor y=.1, door at z=0 (platform side)
const TR = grp(scene);
const extM = mat(0x2a5a44), creamM = mat(0xd8caa0), inM = mat(0xb8a888), velM = new THREE.MeshLambertMaterial({ map: T.velvet });
const glassM = new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: .08, depthWrite: false, side: THREE.DoubleSide });
const WINS = [[-6.3, -4.7], [-3.8, -2.2], [2.2, 3.8], [4.7, 6.3]];
function side(x, door, o = 1) {
  const pc = (z0, z1, y0, y1, m = extM) => box(TR, .08, y1 - y0, z1 - z0, m, x, (y0 + y1) / 2, (z0 + z1) / 2, 0);
  if (door) { pc(-7, -.6, -.6, 1.0); pc(.6, 7, -.6, 1.0); pc(-7, -.6, 1.9, 2.2); pc(.6, 7, 1.9, 2.2) } else { pc(-7, 7, -.6, 1.0); pc(-7, 7, 1.9, 2.2) }
  pc(-7, 7, 2.2, 2.75); box(TR, .1, .07, 14, creamM, x + o * .05, 1.95, 0, 0);
  const fill = door ? [[-7, -6.3], [-4.7, -3.8], [-2.2, -.6], [.6, 2.2], [3.8, 4.7], [6.3, 7]] : [[-7, -6.3], [-4.7, -3.8], [-2.2, 2.2], [3.8, 4.7], [6.3, 7]];
  for (const [a, b] of fill) pc(a, b, 1.0, 1.9);
  for (const [a, b] of WINS) { const g = add(TR, new THREE.PlaneGeometry(b - a, .9), glassM, x, 1.45, (a + b) / 2, 0); g.rotation.y = PI / 2 }
  // inner skin
  const ix = x - o * .06; box(TR, .02, .9, 14, inM, ix, .55, 0, 0) }
side(-.66, 1, 1); side(-3.34, 0, -1);
box(TR, 2.7, .3, 14.2, extM, -2, 2.85, 0, 0); box(TR, 2.6, .02, 14, mat(0xe8dcc0), -2, 2.72, 0, 0);
box(TR, 2.7, .7, 14, mat(0x101010), -2, -.25, 0, 0); { const f = add(TR, new THREE.PlaneGeometry(2.6, 14), new THREE.MeshLambertMaterial({ map: T.wood }), -2, .11, 0, 2); f.rotation.x = -PI / 2 }
for (const z of [-7, 7]) { box(TR, 2.7, 3.4, .1, extM, -2, 1.1, z, 0); box(TR, .7, 1.0, .02, glassM, -2, 1.5, z - Math.sign(z) * .06, 0) }
for (const z of [-5, 5]) for (const x of [-2.9, -1.1]) { const w = add(TR, G.cyl, mat(0x0a0a0a), x, -.55, z, 0); w.scale.set(.42, .12, .42); w.rotation.z = PI / 2 }
{ const hb = box(TR, .06, .5, .06, mat(0xc8141f, { emissive: 0x400000 }), -.75, 2.35, 3.2, 0); box(TR, .06, .06, .3, mat(0xc8141f, { emissive: 0x400000 }), -.75, 2.1, 3.2, 0) }
const DOORS = [-1, 1].map(s => { const d = grp(TR); box(d, .05, 2.1, .6, mat(0x2a4a3a), 0, 0, 0, 0); box(d, .06, .6, .4, glassM, 0, .45, 0, 0); d.position.set(-.6, 1.15, s * .3); return d });
// seats: all face +z; rows at z, sides x=-2.85 / -1.15
const ROWS = [-5.9, -3.5, 2.6, 5.0];
for (const z of ROWS) for (const x of [-2.85, -1.15]) { box(TR, .85, .12, .5, velM, x, .55, z, 0); box(TR, .85, .7, .1, velM, x, .95, z - .28, 0); box(TR, .7, .45, .4, mat(0x1a1a1a), x, .3, z, 0) }
const CEIL = [-4.5, 0, 4.5].map(z => box(TR, .5, .04, .9, basic(0xffe0b0), -2, 2.7, z, 0));
const TL1 = [-3.5, 3.5].map(z => { const L = new THREE.PointLight(0xffc890, 0, 10, 1.2); L.position.set(-2, 2.4, z); TR.add(L); return L });
// locomotive (front, +z) and car 2 (behind)
box(TR, 2.8, 3.5, 10, mat(0x3a1414), -2, 1.15, 12.6, 0); box(TR, 2.2, 1.2, .1, mat(0x101010), -2, 2.4, 17.62, 0);
const HL = sph(TR, .22, basic(0xffffff), -2, 1.6, 17.65, 0); const HLG = glowSprite(TR, 0xfff2d8, 7, -2, 1.6, 17.9);
const HLS = new THREE.SpotLight(0xfff0d8, 0, 120, .3, .5, 1); HLS.position.set(-2, 1.6, 17.7); HLS.target.position.set(-2, -.5, 60); TR.add(HLS); TR.add(HLS.target);
box(TR, 2.7, 3.4, 13.6, extM, -2, 1.1, -14.4, 0); for (const z of [-19.5, -16.5, -12.3, -9.3]) for (const x of [-.64, -3.36]) box(TR, .02, .8, 1.6, basic(0xffb860), x, 1.45, z, 0);
// ------------------------------------------------------------------ characters
const sra = makeChar({ skin: 0xd8b8a0, shirt: 0x3a2e4a, pants: 0x2a2a30, hair: 0x9a9a9a, style: 'bun', skirt: 0x2e2438, h: .95, seed: 81 });
const pasM = { skin: 0x2a2a2a, shirt: 0x22222a, pants: 0x18181c, hair: 0x141418, style: 'hat', noface: 1 };
const PAS = [[-2.85, -5.9], [-1.15, -3.5], [-2.85, -3.5], [-1.15, 5.0], [-2.85, 5.0], [-1.15, -5.9]].map(([x, z], i) => { const c = makeChar({ ...pasM, seed: 90 + i }); TR.add(c.g); c.sx = x; c.sz = z; return c });
const SPAS = PAS[1]; // the one that turns (window side, row 3.8)
const REF = [[.15, 3.4], [1.4, 3.6], [.3, 5.5], [1.5, 5.8]].map(([x, z], i) => { const c = makeChar({ skin: 0x9a9088, shirt: 0x22222a, pants: 0x18181c, hair: 0x141418, style: 'hat', seed: 95 + i }); TR.add(c.g); c.sx = x; c.sz = z; return c });
const gua = makeChar({ skin: 0x9a968c, shirt: 0x1c2a44, pants: 0x1c2a44, hair: 0x1c2a44, style: 'cap', h: 1.03, seed: 85 }); TR.add(gua.g);
const yo2 = makeChar({ skin: 0xd8a47f, shirt: 0x2c4a7c, pants: 0x2a2a34, hair: 0x2a1a10, style: 'short', seed: 86 }); ST.add(yo2.g);
const jefe = makeChar({ skin: 0xc89a78, shirt: 0x2a3a5a, pants: 0x2a2a30, hair: 0x2a3a5a, style: 'cap', stache: 1, h: .97, seed: 87 }); ST.add(jefe.g);
const lan = new THREE.PointLight(0xffb060, 0, 7, 1.3); scene.add(lan); const lanG = glowSprite(scene, 0xffb060, .9, 0, 0, 0); const lanB = sph(scene, .06, basic(0xffd890), 0, 0, 0, 0);
const _p = V(0, 0, 0);
function lantern(c, k) { if (k < .01 || !c.g.visible) { LI(lan, 0); lanG.visible = lanB.visible = false; return } c.g.updateMatrixWorld(true); c.A[0].localToWorld(_p.set(0, -.66, .12)); lan.position.copy(_p); LI(lan, 6 * k * (.9 + .1 * Math.sin(_p.x * 9 + performance.now() * 0))); lanG.visible = lanB.visible = true; lanG.position.copy(_p); lanB.position.copy(_p); lanG.material.opacity = .9 * k }
const SCL = new THREE.PointLight(0xc8d8ff, 0, 7, 1.4); SCL.position.set(0, .35, -.1); rig.add(SCL);
const scareL = (t, on) => LI(SCL, on ? (hash(Math.floor(t * 18)) < .3 ? 1.2 : 6.0) : 0);
// ------------------------------------------------------------------ environment
const cN = new THREE.Color(0x05070d);
function env(o) {
  bg.copy(cN); scene.fog.color.copy(bg); scene.fog.density = o.fogD ?? .016; R.toneMappingExposure = o.exp ?? 1.2;
  hemi.intensity = o.hemi ?? .28; hemi.color.setHex(0x8aa0d0); hemi.groundColor.setHex(0x2a2620);
  const lp = o.lamps ?? 1; LAMPS.forEach((l, i) => { let v = lp; if (o.flick && hash(Math.floor(o.t * 13) + i * 7) < .35) v *= .15; LI(l.L, 10 * v); l.gl.material.opacity = .9 * v; l.b.material.color.setScalar(.2 + .8 * v) });
  POSTS.forEach(p => { LI(p.L, 5 * lp); p.gl.material.opacity = .7 * lp });
  ST.position.z = o.st ?? 0; TR.position.z = o.tr ?? -400; TR.visible = TR.position.z > -390;
  const ins = o.inside ?? 1; TL1.forEach(L => LI(L, (o.inI ?? 6) * ins)); CEIL.forEach(c => c.material.color.setRGB(ins, .88 * ins, .7 * ins));
  glassM.opacity = o.glass ?? .08; glassM.color.setHex(o.glass > .2 ? 0x101418 : 0xffd9a0);
  const hl = o.head ?? 1; LI(HLS, 60 * hl); HLG.material.opacity = hl; HL.material.color.setScalar(.15 + .85 * hl);
  const dk = o.doors ?? 0; DOORS[0].position.z = -.3 - .62 * dk; DOORS[1].position.z = .3 + .62 * dk;
  for (const f of clkF) f.material.map = o.min41 ? T.c41 : T.c40;
  POLES.position.z = o.poles ?? -400; POLES.visible = o.poles !== undefined; VAL.visible = !!o.val; if (o.val == 2) VAL.position.set(0, .47, .55); else VAL.position.set(-.45, 0, 1.4); LI(lan, 0); lanG.visible = lanB.visible = false;
}
function passengers(t, o = {}) { for (const c of PAS) pose(c, { t, x: c.sx, y: .1, z: c.sz + .1, ry: 0, sit: 1, aL: [-.5, .1], aR: [-.5, .1], hp: .05 }); if (o.turn !== undefined) { pose(SPAS, { t, x: SPAS.sx, y: .1, z: SPAS.sz + .1, ry: 0, sit: 1, aL: [-.5, .1], aR: [-.5, .1], hyAbs: 1.25 * o.turn, hp: .1 * o.turn, glow: o.glow || 0, noblink: 1 }); if (o.turn > .5) { SPAS.eyes.forEach(e => e.visible = true) } else SPAS.eyes.forEach(e => e.visible = false) } }
const ENDQ = (ek, a, b, nxt) => ek > 0 ? { k: ek, q: '¿VOS QUÉ<br>HARÍAS?', a, b, cta: 'COMENTÁ  A  o  B', nxt } : null;
const fr = (id, k) => lerp(Ln[id].start, Ln[id].end, k);
ARMP.knees = t => [[.16, -.5, -.42, -.6, 0, -.2], [-.16, -.5, -.42, -.6, 0, .2]];
ARMP.brake = t => [[.12, .12 + Math.sin(t * 30) * .004, -.5, .9, 0, -.2], [-.2, -.62, -.3, 0, 0, 0]];
let K1, K2, K3;
// ================================================================== PARTE 1
function P1(t) {
  const O = { tag: sr(t, 3.0, 3.6) * .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  const SEAT = [3.7, 1.18, -.72], SRA = [3.82, 1.1, .55], CLKP = [2.0, 2.72, -3], STAND = [2.5, 1.66, -1.3];
  K1 = K1 || path([[0, SEAT, [-2, .4, -60], 46], [Ln.h1.end, SEAT, [-2, .6, -60], 40], [M.clock + .4, SEAT, CLKP, 40], [Ln.h2.end - .3, SEAT, CLKP, 28],
    [M.sra + .05, SEAT, CLKP, 30], [M.sra + .45, SEAT, SRA, 60], [Ln.s1.end, SEAT, SRA, 58], [Ln.s2.end, SEAT, [3.8, 1.05, .55], 52],
    [M.light + .6, SEAT, [-2, 1.0, -80], 40], [fr('h4', .7), SEAT, [-2, 1.0, -60], 36], [M.stop - 1.0, SEAT, [-1.5, 1.2, -10], 48], [M.stop + .8, STAND, [-.7, .95, -3.0], 62],
    [fr('h5', .55), STAND, [-.7, 1.0, -5], 62], [Ln.h5.end, STAND, [-.7, 1.0, 4.5], 62], [M.door + .5, STAND, [-.7, 1.0, 0], 58], [Ln.s3.start + .2, STAND, [3.8, 1.05, .55], 50], [Ln.s3.end, STAND, [3.8, 1.05, .55], 44],
    [M.sting, STAND, [3.8, 1.05, .55], 44], [M.sting + .18, STAND, [-.95, 1.2, -3.4], 36], [C.dur, STAND, [-.95, 1.2, -3.4], 34]]);
  const c = evalPath(K1, t);
  // train: light appears at M.light far away, arrives decelerating at M.stop
  const ta = ramp(t, M.light, M.stop), tz = t < M.light ? -400 : -260 * Math.pow(1 - ta, 2.2);
  env({ t, tr: tz, lamps: 1, flick: scare || (t > M.light && t < M.light + .4), doors: sr(t, M.door, M.door + 1.0), exp: 1.25, hemi: .3, val: 1, inI: 11 });
  const sraOn = t > M.sra;
  if (sraOn) pose(sra, { t, x: 3.82, z: .55, ry: -PI / 2, sit: 1, look: t < M.light + .3 || t > Ln.s3.start - .3 ? cam.position : V(-2, 1, -40), talk: talk('s1', t) + talk('s2', t) + talk('s3', t), aL: [-.6, .1], aR: [-.6, .1], brow: .2, glow: 0 });
  passengers(t, { turn: sr(t, M.sting - .1, M.sting + .25), glow: scare ? 1 : 0 });
  scareL(t, scare);
  arms(t, { knees: win(t, 0, M.stop - .6, .01, .6) });
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)), t > M.stop - 1 && t < M.stop + .7 ? .3 : 0, (scare && t - M.sting < .3) || (t > M.sra && t < M.sra + .25) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.4, .3, .25), titleY: 380, tint: 'rgba(110,140,200,.08)', black: 1 - ramp(t, 0, .4), white: scare && t - M.sting < .09 ? .3 : 0,
    red: sr(t, M.sting - .1, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.4)) * .25, end: ENDQ(t - M.endcard, 'SUBÍS AL TREN', 'TE QUEDÁS CON ELLA', 'Lo que pasó después: <i>PARTE 2</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 2  (inside car 1; train at z=0, the world slides)
function P2(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  const DOORV = [-1.75, 1.66, .2], SEAT = [-1.15, 1.36, 2.65], WINP = [-.68, 1.4, 3.3], SRA = [-2.85, 1.2, 2.65];
  K2 = K2 || path([[0, DOORV, [-.6, 1.3, 0], 54], [Ln.h1.end - .6, DOORV, [-.6, 1.3, 0], 50], [M.sit + .2, [-1.9, 1.66, 1.0], [-2, 1.4, 7], 56], [M.sit + 1.4, SEAT, [-1.8, 1.0, 9], 60],
    [Ln.h2.end, SEAT, [-1.9, 1.0, 9], 56], [M.guard + .3, SEAT, [-2, 1.4, -4], 54], [Ln.g1.start, SEAT, [-2, 1.45, .4], 54], [Ln.g2.end, SEAT, [-2, 1.5, .4], 50],
    [M.win + .6, SEAT, WINP, 50], [fr('h3', .45), SEAT, [-.4, 1.25, 4.4], 38], [Ln.h3.end + .2, SEAT, [-.4, 1.25, 4.6], 32], [M.brake + .6, SEAT, [-1.6, 1.1, 7], 52],
    [fr('h4', .35), SEAT, [1.5, 1.2, 1.2], 52], [Ln.h4.end, [-1.0, 1.3, 2.75], [3.9, .95, 2.6], 34], [M.turn, [-1.0, 1.3, 2.75], [3.9, .95, 2.6], 32], [M.turn + .5, SEAT, SRA, 52], [Ln.s1.end, SEAT, SRA, 44],
    [M.sting, SEAT, SRA, 42], [M.sting + .2, [-1.4, 1.26, 2.65], SRA, 34], [C.dur, [-1.4, 1.26, 2.65], SRA, 34]]);
  const c = evalPath(K2, t);
  // station slides from far (+z) to stop at st=0.6 so the bench sits by the window
  const bk = ramp(t, M.brake, M.brake + 5.5), stz = t < M.brake ? 500 : 3.1 + 140 * Math.pow(1 - bk, 2.4);
  const moving = 1 - sr(t, M.brake, M.brake + 5.5), polez = t < M.brake + 2 ? -((t * 14) % 30) - 30 : undefined;
  env({ t, tr: 0, st: stz, lamps: 1, poles: polez, head: 0, glass: t > M.win && t < M.brake + 1 ? .55 : .14, inside: 1, inI: 5.5, exp: 1.15, hemi: .22, fogD: .02, doors: 1 - sr(t, .05, .45), flick: scare });
  passengers(t);
  if (t > M.win - .2 && t < M.brake + 1) REF.forEach((r, i) => pose(r, { t, x: r.sx, y: .1, z: r.sz, ry: -PI / 2, sit: 1, aL: [-.5, .1], aR: [-.5, .1], look: cam.position, glow: sr(t, fr('h3', .55), fr('h3', .75)), noblink: 1 }));
  // guard walks the aisle from -z, stops at z=.9, leaves back
  if (t > M.guard - 2.2 && t < M.win + 1) { const gz = t < Ln.g1.start - .2 ? lerp(-6.5, .4, sr(t, M.guard - 2.2, Ln.g1.start - .2)) : t < Ln.g2.end + .4 ? .4 : lerp(.4, -6.8, ramp(t, Ln.g2.end + .4, M.win + 1));
    const st = t > Ln.g1.start - .2 && t < Ln.g2.end + .4; pose(gua, { t, x: -2, y: .1, z: gz, ry: st ? .5 : (t < Ln.g1.start ? 0 : PI), run: st ? 0 : .3, phase: t * 7, look: st ? cam.position : undefined, talk: talk('g1', t) + talk('g2', t), aR: [-.9, .1], aL: st ? [-1.2, -.3] : [0, .05], brow: .3 }); lantern(gua, 1) }
  if (t > M.brake) pose(yo2, { t, x: 3.82, z: -.6, ry: -PI / 2, sit: 1, hp: .35, aR: [-.6, .1], aL: [-.6, .1] });
  const sraOn = t > M.turn;
  if (sraOn) pose(sra, { t, x: -2.85, y: .1, z: 2.7, ry: 0, sit: 1, look: cam.position, talk: talk('s1', t), aL: [-.5, .1], aR: [-.5, .1], smile: sr(t, Ln.s1.start, Ln.s1.end) * .6, glow: scare ? 1 : 0, noblink: scare });
  scareL(t, scare);
  arms(t, { knees: win(t, M.sit + 1.2, C.dur, .5, .2) });
  setCam(c, t, cl(c.fov / 55, .25, 1) * (.8 + .4 * moving + (scare ? 1.3 : 0)), 0, (scare && t - M.sting < .3) || (t < .35) || (t > M.brake && t < M.brake + .25) ? 1 : 0);
  cam.position.y += Math.sin(t * 6) * .004 * moving;
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: 'rgba(255,170,80,.07)', black: 1 - ramp(t, 0, .25), white: scare && t - M.sting < .09 ? .3 : 0,
    red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .25, end: ENDQ(t - M.endcard, 'TE BAJÁS DEL TREN', 'TE QUEDÁS SENTADO', 'El final: <i>PARTE 3</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 3
function P3(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  const SEAT = [-1.15, 1.28, 2.65], OUT = [1.3, 1.66, .3], JF = [3.0, -2.6];
  K3 = K3 || path([[0, SEAT, [-.75, 2.3, 3.2], 52], [.7, SEAT, [-.75, 2.3, 3.2], 50], [M.stop - .4, SEAT, [-1.6, 1.0, 7], 56], [M.door, [-1.6, 1.66, .7], [-.6, 1.3, 0], 54], [M.door + 1.0, [-1.4, 1.66, .2], [2, 1.2, 0], 56],
    [M.door + 2.4, OUT, [3.9, .7, .8], 52], [fr('h2', .45), OUT, [3.9, .7, .8], 48], [fr('h2', .62), OUT, [-1.5, 1.3, 4], 54], [Ln.h2.end, OUT, [-1.5, 1.4, 14], 50], [M.jefe, OUT, [-2, 1.3, 40], 46],
    [Ln.j1.start + .3, OUT, [JF[0], 1.4, JF[1] + .6], 52], [Ln.j2.end, OUT, [JF[0], 1.45, JF[1] + .6], 46], [M.bench + .9, [2.9, 1.45, 1.7], [3.8, .7, 1.2], 50], [fr('h3', .6), [3.0, 1.35, 1.75], [3.75, .77, 1.3], 44], [Ln.h3.end, [3.0, 1.35, 1.75], [3.75, .77, 1.3], 40],
    [M.tick - .2, [2.2, 1.55, 1.2], [2.0, 2.72, -2.4], 34], [Ln.h4.end, [2.2, 1.55, 1.2], [2.0, 2.72, -2.4], 28], [M.horn + .8, OUT, [-2, 1.2, -80], 42], [M.sting, OUT, [-2, 1.2, -60], 40], [M.sting + .2, OUT, [-.7, 1.3, .1], 48], [C.dur, OUT, [-.7, 1.3, .1], 46]]);
  const c = evalPath(K3, t);
  const stz = t < M.stop ? .6 + 40 * Math.pow(1 - ramp(t, 0, M.stop), 2) : .6;
  const lv = ramp(t, fr('h2', .55), M.jefe + 6), trz = t < fr('h2', .55) ? 0 : 260 * lv * lv;
  const back = t > M.horn + .2, sting = t > M.sting;
  env({ t, tr: sting ? 0 : back ? -400 + 0 * t : trz, st: stz, lamps: 1, head: sting ? 1 : 0, glass: .1, inside: 1, inI: 5, doors: sting ? 1 : sr(t, M.door, M.door + .8), exp: t < M.door ? 1.15 : 1.25, hemi: .28, val: t > M.bench - 1.5 ? 2 : 0, min41: t > M.tick, flick: scare || (t > M.tick && t < M.tick + .3), poles: undefined });
  if (back && !sting) { const k = ramp(t, M.horn + .2, M.sting); TR.position.z = -320 + 160 * k; TR.visible = true; LI(HLS, 60); HLG.material.opacity = 1; HL.material.color.setScalar(1) }
  if (t < M.jefe + 6 || sting) passengers(t);
  // la señora: in my seat, waving as the train leaves ; at the sting, standing at the open door
  if (!sting && t > M.door && t < M.jefe + 6) pose(sra, { t, x: -1.15, y: .1, z: 2.7, ry: 0, sit: 1, hyAbs: 1.1, aR: [-2.6 + Math.sin(t * 6) * .25, .3], aL: [-.5, .1], smile: .6 });
  if (sting) pose(sra, { t, x: -1.2, y: .1, z: 0, ry: PI / 2, look: cam.position, aL: [0, .05], aR: [0, .05], glow: 1, noblink: 1, smile: .4 });
  if (t > M.jefe - 2.5) { const jz = lerp(-6.0, JF[1], sr(t, M.jefe - 2.5, Ln.j1.start - .1)), jx = lerp(5.0, JF[0], sr(t, M.jefe - 2.5, Ln.j1.start - .1)); const mv = t < Ln.j1.start - .1;
    pose(jefe, { t, x: jx, z: jz, ry: mv ? Math.atan2(JF[0] - 5, JF[1] + 6) : Math.atan2(OUT[0] - JF[0], OUT[2] - .6 - JF[1]), run: mv ? .3 : 0, phase: t * 7, look: mv ? undefined : cam.position, talk: talk('j1', t) + talk('j2', t), aR: [-.9, .1], aL: [0, .05], brow: .35 }); lantern(jefe, 1) }
  scareL(t, scare);
  arms(t, { brake: win(t, 0, M.stop - .6, .2, .4) });
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)), (t > M.door && t < M.door + 2.4) || (t > M.bench && t < M.bench + .9) ? .5 : 0, (scare && t - M.sting < .3) || (t > .7 && t < 1.0) || (t > M.stop - .5 && t < M.stop - .2) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: t < M.door ? 'rgba(255,170,80,.07)' : 'rgba(110,140,200,.08)', black: 1 - ramp(t, 0, .2), white: (scare && t - M.sting < .12 ? .45 : 0),
    red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .22, grain: scare ? .17 : .11,
    end: t > M.endcard ? { k: t - M.endcard, q: '¿VOS TE<br>VOLVERÍAS<br>A SUBIR?', qs: 130, cta: 'COMENTÁ  SÍ  o  NO', nxt: '<i>FIN</i>  ·  Seguime para más historias' } : null });
  overlay(t, O);
}
run([null, P1, P2, P3]);
