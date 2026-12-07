// EL MOLINO — rancho de una estancia, en el campo, de noche. POV de Facundo. P1/P2/P3 son funciones puras del tiempo.
import { THREE, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, caps, sph, glowSprite, grp, hemi, makeChar, pose, walk, talk, hideAll, rig, LI, ARMP, arms, path, evalPath, setCam, bg, init, overlay, run } from './core.js';
init({ tag: 'EL MOLINO', title: 'EL MOLINO', titleSize: 165, sleeve: 0x4a5a3a, skin: 0xd8a47f,
  spk: { yo: ['#ffe14d', 'FACUNDO', 0], in: ['#8fe3ff', '', 1], cirm: ['#ffd27a', 'CIRILO · ESA TARDE', 1], cir: ['#ffc06a', 'CIRILO', 0], cird: ['#ffc06a', '¿CIRILO?', 1], cosa: ['#ff4a3a', '¿CIRILO?', 1] } });
// ------------------------------------------------------------------ textures
T.adobe = tex(256, 256, (g, w, h) => { g.fillStyle = '#d8d0c0'; g.fillRect(0, 0, w, h); blot(g, w, h, 30, .25, '120,100,80', 70); speck(g, w, h, 3000, .15, '80,60,40'); g.strokeStyle = 'rgba(70,50,30,.35)'; g.lineWidth = 1.5; for (let i = 0; i < 7; i++) { g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (Math.random() - .5) * 40; y += Math.random() * 30; g.lineTo(x, y) } g.stroke() } g.fillStyle = 'rgba(90,70,50,.4)'; g.fillRect(0, 220, w, 36) }, 2, 1);
T.dirt = tex(256, 256, (g, w, h) => { g.fillStyle = '#5a4634'; g.fillRect(0, 0, w, h); speck(g, w, h, 6000, .3, '30,20,10'); blot(g, w, h, 14, .2, '20,14,8', 60) }, 3, 3);
T.straw = tex(256, 256, (g, w, h) => { g.fillStyle = '#7a6436'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(${30 + Math.random() * 80},${25 + Math.random() * 60},10,.5)`; g.beginPath(); const x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); g.lineTo(x + (Math.random() - .5) * 6, y + 20 + Math.random() * 20); g.stroke() } }, 3, 2);
T.grass = tex(256, 256, (g, w, h) => { g.fillStyle = '#3a4a26'; g.fillRect(0, 0, w, h); speck(g, w, h, 7000, .3, '20,30,10'); speck(g, w, h, 2500, .2, '120,130,70'); blot(g, w, h, 10, .15, '60,50,20', 80) }, 50, 50);
T.wood = tex(128, 128, (g, w, h) => { g.fillStyle = '#5a3c24'; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { g.strokeStyle = `rgba(25,12,4,${Math.random() * .5})`; g.beginPath(); const x = Math.random() * w; g.moveTo(x, 0); g.lineTo(x + Math.random() * 6, h); g.stroke() } });
T.poncho = tex(256, 128, (g, w, h) => { g.fillStyle = '#7a1a1a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#1a1414' : '#c8a060'; g.fillRect(0, 14 + i * 18, w, 6) } speck(g, w, h, 1500, .2) });
T.wool = tex(64, 64, (g, w, h) => { g.fillStyle = '#c8bca0'; g.fillRect(0, 0, w, h); speck(g, w, h, 900, .35, '90,80,60') });
const woodM = new THREE.MeshLambertMaterial({ map: T.wood });
// ------------------------------------------------------------------ rancho: x -2.5..2.5, z -2..2, walls 2.3
const RA = grp(scene);
{ const f = add(RA, new THREE.PlaneGeometry(5, 4), new THREE.MeshLambertMaterial({ map: T.dirt }), 0, .01, 0, 2); f.rotation.x = -PI / 2;
  const am = new THREE.MeshLambertMaterial({ map: T.adobe }), H = 2.3, th = .22;
  box(RA, 5.4, H, th, am, 0, H / 2, -2.1, 2); box(RA, th, H, 4.4, am, -2.6, H / 2, 0, 2); box(RA, th, H, 4.4, am, 2.6, H / 2, 0, 2);
  // front wall with door (x .8..1.8, h 2.0) and window (x -1.25..-.55, y 1.0..1.6)
  const fw = (x0, x1, y0, y1) => box(RA, x1 - x0, y1 - y0, th, am, (x0 + x1) / 2, (y0 + y1) / 2, 2.1, 2);
  fw(-2.7, -1.25, 0, H); fw(-1.25, -.55, 0, 1.0); fw(-1.25, -.55, 1.6, H); fw(-.55, .8, 0, H); fw(.8, 1.8, 2.0, H); fw(1.8, 2.7, 0, H);
  const sh = new THREE.Shape(); sh.moveTo(-2.3, H); sh.lineTo(2.3, H); sh.lineTo(0, 3.25); sh.lineTo(-2.3, H);
  for (const x of [-2.6, 2.6]) { const gm = add(RA, new THREE.ShapeGeometry(sh), new THREE.MeshLambertMaterial({ map: T.adobe, side: THREE.DoubleSide }), x, 0, 0, 0); gm.rotation.y = PI / 2 }
  const sm = new THREE.MeshLambertMaterial({ map: T.straw, side: THREE.DoubleSide }), sl = Math.hypot(2.5, .95);
  { const a = Math.atan2(.95, 2.3), L = Math.hypot(2.3, .95) + .45; for (const s of [-1, 1]) { const r = add(RA, new THREE.BoxGeometry(5.9, .1, L), sm, 0, H + .475, s * 1.1, 0); r.rotation.x = s * a } }
  box(RA, 5.6, .14, .14, woodM, 0, 3.2, 0, 0); for (const x of [-1.6, 0, 1.6]) { box(RA, .1, .1, 4.4, woodM, x, H + .05, 0, 0) }
  box(RA, .9, .1, .12, woodM, -.9, 1.62, 2.0, 0); box(RA, .9, .08, .3, woodM, -.9, .98, 2.0, 0) }
// window shutter (open, hinged on the left) + glass-less opening
const SHUT = grp(RA); SHUT.position.set(-1.25, 1.3, 2.22); box(SHUT, .7, .62, .04, woodM, .35, 0, 0, 0); SHUT.visible = false;
// door: hinge at x=1.8, panel toward -x; opens outward (+z) with +rotation
const DOOR = grp(RA); DOOR.position.set(1.8, 0, 2.08); { box(DOOR, 1.0, 2.0, .07, woodM, -.5, 1.0, 0, 0); for (const y of [.4, 1.0, 1.6]) box(DOOR, .96, .1, .03, mat(0x3a2414), -.5, y, -.05, 0); sph(DOOR, .04, mat(0x222222), -.9, 1.05, -.06, 0) }
const BAR = grp(RA); BAR.position.set(1.3, 1.0, 1.92); box(BAR, 1.25, .1, .08, mat(0x6a4a2a), 0, 0, 0, 0); for (const x of [.75, 1.85]) box(RA, .06, .14, .14, mat(0x2a2a2a), x, 1.0, 1.95, 0);
// table + candle + kerosene lamp under the window
box(RA, .9, .05, .6, woodM, -.9, .76, 1.4, 3); for (const [x, z] of [[-1.3, 1.15], [-.5, 1.15], [-1.3, 1.65], [-.5, 1.65]]) box(RA, .05, .76, .05, woodM, x, .38, z, 0);
{ const c = add(RA, G.cyl, mat(0xf2ead8), -.7, .86, 1.3, 0); c.scale.set(.025, .17, .025) }
const FLM = add(RA, new THREE.ConeGeometry(.018, .06, 10), basic(0xffd890), -.7, .97, 1.3, 0); const FLG = glowSprite(RA, 0xffa040, .55, -.7, .98, 1.3);
const CNL = new THREE.PointLight(0xffb060, 0, 6, 1.4); CNL.position.set(-.7, 1.05, 1.25); RA.add(CNL);
{ box(RA, .14, .03, .14, mat(0x3a3a3a), -1.12, .8, 1.45, 0); const gl = add(RA, G.cyl, new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: .5 }), -1.12, .93, 1.45, 0); gl.scale.set(.06, .2, .06); box(RA, .12, .05, .12, mat(0x3a3a3a), -1.12, 1.06, 1.45, 0) }
const FAR = new THREE.PointLight(0xffa050, 0, 7, 1.3); FAR.position.set(-1.12, 1.0, 1.3); RA.add(FAR); const FARG = glowSprite(RA, 0xffa050, .7, -1.12, .93, 1.45);
// my catre (along x=2.2) and Cirilo's (along back wall)
const catre = (x, z, w, d) => { box(RA, w, .08, d, woodM, x, .4, z, 3); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(RA, .05, .4, .05, woodM, x + sx * (w / 2 - .05), .2, z + sz * (d / 2 - .05), 0); box(RA, w - .05, .1, d - .05, mat(0x8a8470), x, .48, z, 0) };
catre(1.9, -.8, .75, 2.0); box(RA, .7, .06, 1.2, mat(0x4a5a6a), 1.9, .55, -.4, 0); box(RA, .5, .1, .3, mat(0xd8d0c0), 1.9, .57, -1.6, 0);
catre(-1.3, -1.6, 1.95, .75); box(RA, .3, .1, .5, mat(0xd8d0c0), -2.1, .57, -1.6, 0);
const PON = add(RA, new THREE.BoxGeometry(1.55, .22, .72), new THREE.MeshLambertMaterial({ map: T.poncho }), -1.15, .66, -1.6, 0);
const REC = grp(RA); REC.position.set(-1.15, .53, -1.6); { box(REC, .9, .14, .5, new THREE.MeshLambertMaterial({ map: T.wool, emissive: 0x201a10 }), 0, .07, 0, 0); box(REC, .55, .12, .42, mat(0x8a5428), -.1, .2, 0, 0); box(REC, .2, .18, .3, mat(0x7a4a20), .25, .2, 0, 0) }
const HAT = grp(RA); HAT.position.set(-1.95, .62, -1.6); { const b = add(HAT, G.cyl, mat(0x5a3a1e), 0, 0, 0, 0); b.scale.set(.36, .02, .36); const c = add(HAT, G.cyl, mat(0x5a3a1e), 0, .08, 0, 0); c.scale.set(.2, .16, .2) }
// stove (cocina económica) against x=-2.5, corner behind it
box(RA, .6, .8, .7, mat(0x1a1a1c), -2.2, .4, .45, 0); box(RA, .62, .04, .72, mat(0x2a2a2a), -2.2, .82, .45, 0); { const p = add(RA, G.cyl, mat(0x1a1a1c), -2.35, 1.8, .25, 0); p.scale.set(.07, 2.0, .07); const pv = add(RA, G.cyl, mat(0x6a6a6a), -2.1, .92, .6, 0); pv.scale.set(.1, .14, .1) }
box(RA, .35, .45, .35, woodM, -2.2, .225, 1.55, 0);
// ------------------------------------------------------------------ outside: field, windmill, tank, trees, galpón
{ const g = add(scene, new THREE.PlaneGeometry(400, 400), new THREE.MeshLambertMaterial({ map: T.grass }), 0, 0, 0, 2); g.rotation.x = -PI / 2 }
const WM = grp(scene); WM.position.set(-7, 0, 17); const WMH = 9.5;
{ const lm = mat(0x3a3a3e); for (const [x, z] of [[-1.3, -1.3], [1.3, -1.3], [1.3, 1.3], [-1.3, 1.3]]) { const a = V(x, 0, z), b = V(x * .18, WMH, z * .18), d = b.clone().sub(a); const c = add(WM, G.cyl, lm, 0, 0, 0, 0); c.position.copy(a).addScaledVector(d, .5); c.scale.set(.06, d.length(), .06); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()) }
  for (let i = 1; i < 5; i++) { const y = i * WMH / 5, s = 1.3 * (1 - .82 * y / WMH); for (const r of [0, PI / 2, PI, PI * 1.5]) { const b = add(WM, G.cyl, lm, Math.cos(r) * s, y, Math.sin(r) * s, 0); b.scale.set(.03, 2 * s, .03); b.rotation.set(PI / 2, 0, 0); b.rotation.order = 'YXZ'; b.rotation.y = r } }
  box(WM, .8, .1, .8, lm, 0, WMH, 0, 0) }
const HUB = grp(WM); HUB.position.set(0, WMH + .4, 0); WM.updateMatrixWorld(true); HUB.lookAt(new THREE.Vector3(0, WMH + .4, 0));
const ROT = grp(HUB); ROT.position.z = .5; { const bm = mat(0x6a6c70); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI, bl = grp(ROT); bl.rotation.z = a; const p = box(bl, .38, 1.5, .02, bm, 0, 1.1, 0, 0); p.rotation.y = .35 } const r = add(ROT, new THREE.TorusGeometry(1.75, .03, 6, 40), bm, 0, 0, 0, 0); sph(ROT, .2, mat(0x3a3a3e), 0, 0, 0, 0) }
{ const tail = add(HUB, new THREE.PlaneGeometry(1.8, 1.0), mat(0x6a6c70, { side: THREE.DoubleSide }), 0, .2, -2.0, 0); tail.rotation.y = PI / 2; const bm2 = add(HUB, G.cyl, mat(0x3a3a3e), 0, 0, -1.1, 0); bm2.scale.set(.04, 2.2, .04); bm2.rotation.x = PI / 2 }
{ const tk = add(scene, new THREE.CylinderGeometry(3, 3, 1.2, 32, 1, true), mat(0x6a6a62, { side: THREE.DoubleSide }), -3.2, .6, 20.5, 0); const w = add(scene, new THREE.CircleGeometry(2.95, 32), mat(0x1a2a38), -3.2, .95, 20.5, 0); w.rotation.x = -PI / 2 }
for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * PI + hash(i) * .2, r = 60 + hash(i + 3) * 40, h = 10 + hash(i + 5) * 8; add(scene, new THREE.ConeGeometry(2.5 + hash(i + 7) * 2, h, 7), mat(0x10160e), Math.cos(a) * r, h / 2, Math.sin(a) * r, 0) }
box(scene, 10, 4.5, 6, mat(0x3a3a40), 22, 2.25, 26, 0);
for (let i = 0; i < 30; i++) { const p = add(scene, G.cyl, woodM, -30 + i * 2.2, .6, 30, 0); p.scale.set(.06, 1.2, .06) }
const MOONS = sph(scene, 3, basic(0xdfe6f2, { fog: false }), -60, 40, 90, 0); const MOONG = glowSprite(scene, 0xaabbee, 26, -60, 40, 90);
const STARS = (() => { const n = 600, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = hash(i) * 2 * PI, e = .12 + hash(i + 1e3) * 1.3, r = 180; p[i * 3] = Math.cos(a) * Math.cos(e) * r; p[i * 3 + 1] = Math.sin(e) * r; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r } const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.PointsMaterial({ color: 0xcfd8ff, size: .8, fog: false, transparent: true }); scene.add(new THREE.Points(gg, m)); return m })();
const SUNG = glowSprite(scene, 0xff9a50, 60, 150, 4, 60); const sky = add(scene, new THREE.SphereGeometry(190, 24, 12), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, vertexColors: true }), 0, 0, 0, 0);
{ const g = sky.geometry, n = g.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const y = g.attributes.position.getY(i) / 190, x = g.attributes.position.getX(i) / 190; const k = cl(1 - y * 2.2) * cl(.4 + .6 * x); col[i * 3] = k; col[i * 3 + 1] = k * .55; col[i * 3 + 2] = k * .3 } g.setAttribute('color', new THREE.BufferAttribute(col, 3)) }
const moon = new THREE.DirectionalLight(0x7f95c8, .3); moon.position.set(-30, 30, 50); scene.add(moon);
const sun = new THREE.DirectionalLight(0xffb080, 0); sun.position.set(60, 12, 30); scene.add(sun);
// ------------------------------------------------------------------ characters
const cirM = { skin: 0xb88a68, shirt: 0x8a7a5a, pants: 0x3a3026, hair: 0x5a3a1e, style: 'hat', stache: 1 };
const cir = makeChar({ ...cirM, h: 1.0, seed: 61 });
const sleeper = makeChar({ ...cirM, skin: 0x8a6a50, noface: 1, h: 1.0, seed: 62 });
const corner = makeChar({ ...cirM, skin: 0x16110c, shirt: 0x17140e, pants: 0x100d0a, hair: 0x1a120a, noface: 1, h: 1.0, seed: 63 });
const twin = makeChar({ skin: 0xa88466, shirt: 0x4a5a3a, pants: 0x2a2a30, hair: 0x2a1a10, style: 'short', noface: 1, seed: 64 });
const lan = new THREE.PointLight(0xffb060, 0, 9, 1.3); scene.add(lan); const lanG = glowSprite(scene, 0xffb060, 1.0, 0, 0, 0); const lanB = sph(scene, .06, basic(0xffd890), 0, 0, 0, 0);
const _p = V(0, 0, 0);
function lantern(c, k) { if (k < .01 || !c.g.visible) { LI(lan, 0); lanG.visible = lanB.visible = false; return } c.g.updateMatrixWorld(true); c.A[0].localToWorld(_p.set(0, -.66, .12)); lan.position.copy(_p); LI(lan, 7 * k); lanG.visible = lanB.visible = true; lanG.position.copy(_p); lanB.position.copy(_p); lanG.material.opacity = .9 * k }
const SCL = new THREE.PointLight(0xc8d8ff, 0, 7, 1.4); SCL.position.set(0, .35, -.1); rig.add(SCL);
const scareL = (t, on) => LI(SCL, on ? (hash(Math.floor(t * 18)) < .3 ? 1.2 : 5.0) : 0);
function lying(c, t, o = {}) { pose(c, { t, x: -.4, y: .66, z: -1.6, ry: 0, aL: [0, .05], aR: [0, .05], ...o }); c.g.rotation.order = 'YXZ'; c.g.rotation.set(-PI / 2, PI / 2, 0); c.b.position.y = 0 }
// ------------------------------------------------------------------ environment
const cN = new THREE.Color(0x060810), cD = new THREE.Color(0x8a90a8);
function env(o) {
  const t = o.t, dawn = o.dawn ?? 0; bg.copy(cN).lerp(cD, dawn); scene.fog.color.copy(bg); scene.fog.density = o.fogD ?? .012; R.toneMappingExposure = o.exp ?? 1.3;
  hemi.intensity = (o.hemi ?? .18) + .5 * dawn; hemi.color.setHex(0x9ab0e0).lerp(new THREE.Color(0xffd8b0), dawn); hemi.groundColor.setHex(0x2a2418);
  moon.intensity = .3 * (1 - dawn); LI(sun, 1.6 * dawn); SUNG.material.opacity = dawn; sky.material.opacity = 1; sky.visible = dawn > .01; sky.material.color.setScalar(dawn); STARS.opacity = 1 - dawn; MOONS.material.color.setScalar(.15 + .85 * (1 - dawn)); MOONG.material.opacity = 1 - dawn;
  const cf = o.cflick ? .75 + .25 * Math.sin(t * 23) * Math.sin(t * 7.3) : 1, cn = o.candle ?? 1; LI(CNL, 2.4 * cn * cf); FLM.visible = cn > .05; FLG.material.opacity = .9 * cn * cf; FLM.scale.set(1, cf, 1);
  let fv = o.farol ?? 1; if (o.fflick && hash(Math.floor(t * 11)) < .4) fv *= .25; LI(FAR, 3.2 * fv); FARG.material.opacity = .8 * fv;
  ROT.rotation.z = o.rot ?? t * 2.2; DOOR.rotation.y = (o.door ?? 0) * 1.55 + (o.rattle ? Math.sin(t * 60) * .012 * o.rattle : 0);
  BAR.position.set(1.3, 1.0 + (o.bar ?? 0) * .35, 1.92 - (o.bar ?? 0) * .2); BAR.rotation.z = (o.bar ?? 0) * .4;
  PON.visible = o.pon !== false; REC.visible = !!o.rec; HAT.visible = !!o.rec; LI(lan, 0); lanG.visible = lanB.visible = false;
}
ARMP.pull = t => [[.12, -.28, -.5, -.4, 0, -.3], [-.12, -.3, -.5, -.4, 0, .3]];
ARMP.bar = t => [[.15, -.08, -.55, .2, 0, -.3], [-.15, -.08, -.55, .2, 0, .3]];
const ENDQ = (ek, a, b, nxt) => ek > 0 ? { k: ek, q: '¿VOS QUÉ<br>HARÍAS?', a, b, cta: 'COMENTÁ  A  o  B', nxt } : null;
const fr = (id, k) => lerp(Ln[id].start, Ln[id].end, k);
let K1, K2, K3;
const WMHEAD = [-7, WMH + .4, 17], WMMID = [-7, 6.2, 17];
// ================================================================== PARTE 1
function P1(t) {
  const O = { tag: sr(t, 3.4, 4.0) * .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  const SIT = [1.85, 1.08, -.75], WINV = [-.9, 1.25, 1.72], MID = [.1, 1.6, .1], SLP = [-1.9, .72, -1.6];
  K1 = K1 || path([[0, SIT, [-.9, 1.3, 2.0], 52], [Ln.h1.end, SIT, [-.9, 1.3, 2.0], 46], [Ln.m1.start + .8, WINV, WMMID, 50], [Ln.m1.end, WINV, WMMID, 46], [fr('h2', .45), WINV, WMMID, 42],
    [fr('h2', .62), [-.45, 1.4, .75], [-.7, .92, 1.3], 40], [Ln.h2.end, [-.45, 1.4, .75], [-.7, .95, 1.3], 30], [Ln.h3.start + .7, MID, SLP, 50], [Ln.h3.end, MID, SLP, 44],
    [M.knock + .3, MID, [1.3, 1.1, 2.0], 52], [Ln.d1.end, [.4, 1.62, .7], [1.3, 1.1, 2.0], 46], [Ln.h4.start + .6, MID, SLP, 48], [Ln.h4.end, MID, SLP, 42], [M.bang + .2, [.5, 1.62, .9], [1.3, 1.1, 2.0], 54], [Ln.d2.end, [.6, 1.62, 1.1], [1.3, 1.1, 2.0], 48],
    [M.sting, [.6, 1.62, 1.1], [1.3, 1.1, 2.0], 48], [M.sting + .2, [-.6, 1.5, -.5], [-1.95, .8, -1.6], 44], [C.dur, [-.7, 1.45, -.6], [-1.95, .8, -1.6], 40]]);
  const c = evalPath(K1, t);
  env({ t, candle: 1, farol: .35, rattle: (t > M.knock && t < M.knock + 1.4 ? 1 : 0) + (t > M.bang && t < M.bang + .8 ? 3 : 0), exp: 1.35, hemi: .2, pon: true });
  const br = Math.sin(t * 2 * PI / 3.2);
  lying(sleeper, t, { hyAbs: scare || t > M.sting - .2 ? -1.1 * sr(t, M.sting - .2, M.sting + .2) : 0, glow: scare ? 1 : 0, noblink: 1 });
  sleeper.eyes.forEach(e => e.visible = t > M.sting - .1); PON.scale.y = 1 + .08 * br * (t < M.sting ? 1 : 0);
  scareL(t, scare);
  arms(t, {});
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)), (t > Ln.h1.end && t < Ln.m1.start + .8) || (t > Ln.h3.start && t < Ln.h3.start + .7) ? .4 : 0, (scare && t - M.sting < .3) || (t > M.bang && t < M.bang + .25) || (t > M.knock && t < M.knock + .15) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.4, .3, .25), titleY: 380, tint: 'rgba(255,170,90,.06)', black: 1 - ramp(t, 0, .6), white: scare && t - M.sting < .09 ? .3 : 0,
    red: sr(t, M.sting - .1, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.4)) * .25, end: ENDQ(t - M.endcard, 'ABRÍS LA PUERTA', 'DESPERTÁS A CIRILO', 'Lo que pasó después: <i>PARTE 2</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 2
function P2(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  const BED = [-.55, 1.65, -.2], CRN = [-2.15, .95, 1.55], MID = [-.2, 1.6, .2];
  K2 = K2 || path([[0, [.6, 1.62, .1], [-1.3, .6, -1.6], 54], [M.pull - .4, BED, [-1.2, .6, -1.6], 54], [M.pull + .4, BED, [-1.1, .5, -1.4], 56], [Ln.h2.end, [-.6, 1.6, -.4], [-1.4, .6, -1.6], 50], [Ln.h2b.end, [-.65, 1.55, -.5], [-1.2, .58, -1.6], 46],
    [M.knock + .3, MID, [1.3, 1.1, 2.0], 52], [Ln.d1.end, MID, [1.3, 1.1, 2.0], 46], [M.corner + .2, MID, CRN, 48], [fr('h3', .4), [-.3, 1.55, .35], CRN, 48], [Ln.c2.end, [-.5, 1.5, .45], CRN, 44],
    [fr('h4', .25), [-.8, 1.55, .65], [1.3, 1.1, 2.0], 48], [fr('h4', .6), [-.8, 1.55, .65], [1.3, 1.1, 2.0], 46], [Ln.h4.end, [-.8, 1.5, .65], CRN, 46], [M.sting, [-.8, 1.5, .65], CRN, 46], [M.sting + .2, [-.9, 1.4, .8], [-2.0, 1.25, 1.5], 52], [C.dur, [-.9, 1.4, .8], [-2.0, 1.25, 1.5], 50]]);
  const c = evalPath(K2, t);
  const pk = sr(t, M.pull, M.pull + .6);
  env({ t, candle: 1, cflick: 1, farol: .8, fflick: t > M.corner && t < M.corner + 1.5 || scare, rattle: t > M.knock && t < M.knock + 1.4 ? 1.5 : 0, exp: 1.4, hemi: .2, pon: true, rec: true });
  PON.position.set(lerp(-1.15, -.6, pk), lerp(.66, .08, pk), lerp(-1.6, -.6, pk)); PON.rotation.set(0, pk * .5, pk * .25);
  // the one in the corner (sitting on the stool, facing +x)
  const lean = sr(t, M.sting - .1, M.sting + .25);
  pose(corner, { t, x: -2.15 + .2 * lean, z: 1.55, ry: PI / 2 - .3, sit: 1, look: t > M.corner ? cam.position : undefined, talk: talk('c1', t) + talk('c2', t), aL: [-.6, .1], aR: [-.6, .1], lean: .25 * lean, glow: scare ? 1 : .0, noblink: 1 });
  corner.eyes.forEach(e => e.visible = scare);
  scareL(t, scare);
  arms(t, { pull: win(t, M.pull - .6, M.pull + .7, .4, .4) });
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)), t < M.pull - .4 ? .4 : 0, (scare && t - M.sting < .3) || (t > M.corner && t < M.corner + .25) || (t > M.pull + .3 && t < M.pull + .5) ? 1 : 0);
  if (t > M.sting + .05) { corner.g.updateMatrixWorld(true); corner.head.getWorldPosition(_p); const k = sr(t, M.sting + .05, M.sting + .3); cam.position.set(lerp(-.8, _p.x + .75, k), lerp(1.5, _p.y + .2, k), lerp(.6, _p.z - .45, k)); cam.lookAt(_p.x, _p.y + .18, _p.z); cam.rotation.z += Math.sin(t * 40) * .01; cam.fov = 50; cam.updateProjectionMatrix() }
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: 'rgba(255,170,90,.06)', black: 1 - ramp(t, 0, .25), white: scare && t - M.sting < .09 ? .3 : 0,
    red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .25, end: ENDQ(t - M.endcard, 'LE ABRÍS AL DE AFUERA', 'TE QUEDÁS CON EL DE ADENTRO', 'El final: <i>PARTE 3</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 3
function P3(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  const IN = [1.3, 1.62, 1.0], CP = [1.25, 3.4], STOP = [-3.6, 1.62, 12.6], CS = [-2.3, 13.3], RAN = [-.9, 1.35, 2.1];
  K3 = K3 || path([[0, IN, [1.3, 1.05, 2.1], 52], [1.0, IN, [1.3, 1.05, 2.1], 50], [2.2, [1.3, 1.62, 1.2], [1.25, 1.35, 3.4], 60], [Ln.c1.end, [1.3, 1.62, 1.25], [1.25, 1.4, 3.4], 56],
    [M.run + 1.2, [.6, 1.62, 4.6], [-4, 2.5, 14], 58], [fr('h2', .45), [-1.5, 1.62, 7.5], [-7, 5, 17], 58], [fr('h2', .62), [-2.2, 1.62, 8.6], [.5, 1.3, 2], 54], [Ln.h2.end, [-3.0, 1.62, 10.5], [.8, 1.3, 2], 50],
    [M.stop, STOP, WMHEAD, 48], [Ln.h3.end, STOP, WMHEAD, 40], [Ln.c2.start + .5, STOP, [CS[0], 1.35, CS[1]], 56], [Ln.c3.end, STOP, [CS[0], 1.35, CS[1]], 52],
    [M.fac + .9, STOP, [0, 1.2, 2], 34], [fr('f1', .8), STOP, RAN, 16], [M.sting, STOP, RAN, 15], [M.sting + .2, STOP, RAN, 9], [C.dur, STOP, RAN, 9]]);
  const c = evalPath(K3, t);
  const dawn = sr(t, M.stop - 1.5, Ln.h3.end + 1.5);
  const rotA = t < M.stop ? t * 2.6 : M.stop * 2.6 + .15 * sr(t, M.stop, M.stop + .3);
  env({ t, candle: 1, farol: .6, door: t < fr('h2', .5) ? sr(t, 1.0, 2.0) : 1 - sr(t, fr('h2', .55), fr('h2', .75)), bar: sr(t, .2, .9), rot: rotA, dawn, exp: 1.3 - .2 * dawn, hemi: .22, pon: true, fogD: .012 - .006 * dawn });
  // Cirilo: at the door with the lantern, then runs with me, then beside me at the windmill
  if (t < M.run + .3) pose(cir, { t, x: CP[0], z: CP[1], ry: PI, look: cam.position, talk: talk('c1', t), aR: [-.9, .1], aL: [-1.3 + Math.sin(t * 8) * .3, .2], brow: .5 });
  else if (t < M.stop) { const k = ramp(t, M.run + .3, M.stop - .3); pose(cir, { t, run: .7, phase: t * 11, x: lerp(CP[0] - .8, CS[0], k), z: lerp(CP[1] + .4, CS[1], k), ry: Math.atan2(CS[0] - CP[0], CS[1] - CP[1]), aR: [-.9, .1] }) }
  else pose(cir, { t, x: CS[0], z: CS[1], ry: Math.atan2(STOP[0] - CS[0], STOP[2] - CS[1]), look: cam.position, talk: talk('c2', t) + talk('c3', t), aR: [-.8, .1], aL: [0, .05], brow: .3, lean: .08 });
  lantern(cir, 1 - .7 * dawn);
  // in the rancho window: someone in my jacket
  if (t > M.fac - .3) { pose(twin, { t, x: -.9, y: -.28, z: 1.55, ry: 0, look: cam.position, glow: scare ? 1 : .3, noblink: 1, aL: [-.3, .1], aR: [-.3, .1] }); twin.eyes.forEach(e => e.visible = t > fr('f1', .5)) }
  scareL(t, scare);
  arms(t, { bar: win(t, 0, 1.6, .2, .5), run: win(t, M.run + .4, M.stop - .2, .3, .4) });
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)), t > M.run && t < M.stop - .2 ? 1 : 0, (scare && t - M.sting < .3) || (t > M.stop && t < M.stop + .2) || (t > .9 && t < 1.1) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: dawn > .05 ? `rgba(255,150,90,${.1 * dawn})` : 'rgba(255,170,90,.06)', black: 1 - ramp(t, 0, .2), white: scare && t - M.sting < .09 ? .3 : 0,
    red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .22, grain: scare ? .17 : .11,
    end: t > M.endcard ? { k: t - M.endcard, q: '¿VOS VOLVERÍAS<br>A DORMIR EN<br>EL RANCHO?', qs: 115, cta: 'COMENTÁ  SÍ  o  NO', nxt: '<i>FIN</i>  ·  Seguime para más historias' } : null });
  overlay(t, O);
}
run([null, P1, P2, P3]);
