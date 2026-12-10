// LA AZOTEA — azotea de un edificio de apartamentos, de noche, con tormenta. POV de Lucía. P1/P2/P3 son funciones puras del tiempo.
import { THREE, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, caps, sph, glowSprite, grp, hemi, makeChar, pose, walk, talk, hideAll, rig, LI, ARMP, arms, path, evalPath, setCam, bg, init, overlay, run } from './core.js';
init({ tag: 'LA AZOTEA', title: 'LA AZOTEA', titleSize: 165, sleeve: 0x6a4a7a, skin: 0xe0b090,
  spk: { yo: ['#ffe14d', 'LUCÍA', 0], in: ['#8fe3ff', '', 1], elv: ['#d8b4ff', 'DOÑA ELVIRA', 1], elvn: ['#d8b4ff', 'LA NOTA', 1], hecd: ['#ffc06a', 'HÉCTOR · PORTERO', 1], hec: ['#ffc06a', 'HÉCTOR', 0] } });
// ------------------------------------------------------------------ textures
T.tile = tex(256, 256, (g, w, h) => { g.fillStyle = '#6a4a3e'; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `rgba(${90 + Math.random() * 30},${60 + Math.random() * 20},${50 + Math.random() * 15},1)`; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60) } speck(g, w, h, 4000, .2); blot(g, w, h, 12, .25, '20,15,10', 60) }, 6, 6);
T.conc = tex(256, 256, (g, w, h) => { g.fillStyle = '#8a8680'; g.fillRect(0, 0, w, h); speck(g, w, h, 5000, .2); blot(g, w, h, 20, .25, '40,40,40', 70); g.fillStyle = 'rgba(30,30,30,.25)'; g.fillRect(0, 0, w, 10) }, 3, 1);
T.door = tex(128, 256, (g, w, h) => { g.fillStyle = '#4a5560'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.strokeRect(14, 14, w - 28, 100); g.strokeRect(14, 136, w - 28, 104); speck(g, w, h, 1500, .25); blot(g, w, h, 8, .3, '90,60,30', 30) });
T.cloud = tex(512, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); blot(g, w, h, 90, .55, '255,255,255', 90); blot(g, w, h, 60, .5, '0,0,0', 70) }, 3, 1);
T.note = tex(256, 192, (g, w, h) => { g.fillStyle = '#f2ecd8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,110,160,.35)'; for (let y = 40; y < h; y += 30) { g.beginPath(); g.moveTo(10, y); g.lineTo(w - 10, y); g.stroke() } g.fillStyle = '#1a2a5a'; g.font = 'italic 26px serif'; g.fillText('Gracias por subir.', 18, 62); g.fillText('Ahora te toca', 18, 120); g.fillText('tender a vos.', 18, 150); g.font = 'italic 20px serif'; g.fillText('— E.', 180, 180) });
function cityTex(seed) { return tex(256, 512, (g, w, h) => { g.fillStyle = '#121418'; g.fillRect(0, 0, w, h); for (let y = 0; y < 26; y++) for (let x = 0; x < 8; x++) { const r = hash(seed * 97 + y * 13 + x * 7.3); g.fillStyle = r > .78 ? `rgba(255,${190 + r * 50 | 0},${110 + r * 60 | 0},1)` : r > .7 ? 'rgba(150,180,255,.8)' : 'rgba(30,34,40,1)'; g.fillRect(8 + x * 31, 8 + y * 19.4, 18, 11) } }) }
// ------------------------------------------------------------------ roof: x -6..6, z -8..6, floor y=0
const tileM = new THREE.MeshLambertMaterial({ map: T.tile }), concM = new THREE.MeshLambertMaterial({ map: T.conc });
{ const f = add(scene, new THREE.PlaneGeometry(12.4, 14.4), tileM, 0, 0, -1, 2); f.rotation.x = -PI / 2;
  box(scene, 12.6, 1.05, .25, concM, 0, .52, 6.2, 2); box(scene, .25, 1.05, 14.6, concM, -6.2, .52, -1, 2); box(scene, .25, 1.05, 14.6, concM, 6.2, .52, -1, 2); box(scene, 12.6, 1.05, .25, concM, 0, .52, -8.2, 2);
  box(scene, 12.4, 30, 14.4, mat(0x2a2724), 0, -15.02, -1, 0) }
// stairwell hut (caseta): x -1.6..1.6, z -8..-5.5, door opening x -.5..+.5 h 2.1, walls 2.7
const HUT = grp(scene);
{ const H = 2.7, th = .14; box(HUT, 3.2, H, th, concM, 0, H / 2, -8, 2); box(HUT, th, H, 2.5, concM, -1.6, H / 2, -6.75, 2); box(HUT, th, H, 2.5, concM, 1.6, H / 2, -6.75, 2); box(HUT, 3.4, .14, 2.7, concM, 0, H + .07, -6.75, 2);
  box(HUT, 1.1, H, th, concM, -1.05, H / 2, -5.5, 2); box(HUT, 1.1, H, th, concM, 1.05, H / 2, -5.5, 2); box(HUT, 1.0, H - 2.1, th, concM, 0, 2.1 + (H - 2.1) / 2, -5.5, 2);
  const sf = add(HUT, new THREE.PlaneGeometry(3.1, 2.4), mat(0x5a5048), 0, .005, -6.75, 2); sf.rotation.x = -PI / 2 }
const DOOR = grp(HUT); DOOR.position.set(-.5, 0, -5.47); { box(DOOR, 1.0, 2.1, .06, new THREE.MeshLambertMaterial({ map: T.door }), .5, 1.05, 0, 0); sph(DOOR, .04, mat(0xb0a070), .9, 1.0, .06, 0) }
const UNDER = add(HUT, new THREE.PlaneGeometry(.95, .03), basic(0xffc070), 0, .02, -5.43, 0);
const BULB = new THREE.PointLight(0xffc080, 0, 16, 1.2); BULB.position.set(0, 2.45, -5.25); scene.add(BULB);
const BULBG = glowSprite(scene, 0xffb060, .9, 0, 2.42, -5.36); sph(scene, .05, basic(0xfff0c0), 0, 2.42, -5.36, 0); box(scene, .3, .06, .12, mat(0x333333), 0, 2.5, -5.42, 0);
const STAIRL = new THREE.PointLight(0xffc080, 0, 6, 1.3); STAIRL.position.set(0, 2.3, -6.9); scene.add(STAIRL);
// tanks, antennas
{ const tk = add(scene, G.cyl, mat(0x7a7a7a), 4.4, 1.1, -6.4, 0); tk.scale.set(.75, 1.6, .75); box(scene, 1.8, .3, 1.8, concM, 4.4, .15, -6.4, 0);
  const tk2 = add(scene, G.cyl, mat(0x6a6e72), -4.3, 1.0, -6.6, 0); tk2.scale.set(.6, 1.4, .6);
  for (const [x, z, h] of [[5.4, 4.8, 4.5], [-5.3, 5.0, 3.2]]) { const a = add(scene, G.cyl, mat(0x444444), x, h / 2, z, 0); a.scale.set(.03, h, .03); for (let i = 0; i < 4; i++) { const b = add(scene, G.cyl, mat(0x444444), x, h - .3 - i * .35, z, 0); b.scale.set(.015, .9 - i * .15, .015); b.rotation.z = PI / 2 } } }
// neighbour roof (x 6.5..16, a bit lower)
box(scene, 10, 30, 14, mat(0x24221f), 11.6, -16.1, -1, 0); { const f = add(scene, new THREE.PlaneGeometry(9.6, 13.6), tileM, 11.6, -1.08, -1, 2); f.rotation.x = -PI / 2; box(scene, .2, .9, 13.6, concM, 16.5, -.65, -1, 0); box(scene, 9.6, .9, .2, concM, 11.6, -.65, 5.9, 0) }
// city
for (let i = 0; i < 46; i++) { const a = hash(i * 3.1) * 2 * PI, r = 24 + hash(i + 11) * 60, w = 6 + hash(i + 5) * 10, d = 6 + hash(i + 9) * 10, top = -10 + hash(i + 17) * 26, h = top + 40;
  const m = new THREE.MeshLambertMaterial({ color: 0x0c0d10, emissive: 0xffffff, emissiveMap: cityTex(i) }); m.emissiveMap.repeat.set(w / 8, h / 18); const b = box(scene, w, h, d, m, Math.cos(a) * r, top - h / 2, Math.sin(a) * r, 0); b.rotation.y = hash(i + 2) * .6 }
{ const g = add(scene, new THREE.PlaneGeometry(600, 600), mat(0x0a0a0c), 0, -40, 0, 0); g.rotation.x = -PI / 2 }
const sky = add(scene, new THREE.SphereGeometry(180, 24, 12), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, color: 0x1a1e2a }), 0, 0, 0, 0);
const clouds = add(scene, new THREE.SphereGeometry(170, 24, 12, 0, 2 * PI, 0, PI * .45), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: T.cloud, transparent: true, opacity: .5, color: 0x4a5068 }), 0, 0, 0, 0);
const BOLT = (() => { const p = []; let x = 0, y = 70; for (let i = 0; i < 16; i++) { p.push(new THREE.Vector3(x, y, 0)); x += (hash(i * 7) - .5) * 9; y -= 5 } const g = new THREE.BufferGeometry().setFromPoints(p); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xeef0ff, fog: false })); l.position.set(-40, 0, 110); scene.add(l); const gl = glowSprite(scene, 0xaab8ff, 60, -40, 40, 110); return { l, gl } })();
const amb = new THREE.DirectionalLight(0x8090c0, .3); amb.position.set(10, 30, -10); scene.add(amb);
const LTN = new THREE.DirectionalLight(0xdde4ff, 0); LTN.position.set(-8, 25, -30); scene.add(LTN);
const sun = new THREE.DirectionalLight(0xffc090, 0); sun.position.set(30, 10, 40); scene.add(sun);
// ------------------------------------------------------------------ clotheslines
const wireM = mat(0x8a8a8a), postM = mat(0x3a3a3a), clipM = [mat(0xd04040), mat(0x40a0d0), mat(0xe0c040)];
const LINES = [-2.6, 0, 2.6], LINEG = grp(scene);
for (const z of LINES) { const w = add(LINEG, G.cyl, wireM, 0, 2.12, z, 0); w.scale.set(.008, 9.4, .008); w.rotation.z = PI / 2; for (const x of [-4.7, 4.7]) { const p = add(LINEG, G.cyl, postM, x, 1.1, z, 0); p.scale.set(.04, 2.2, .04); box(LINEG, .04, .04, .4, postM, x, 2.15, z, 0) } }
const SH = [];
function makeSheet(parent, x, z, ry, col, o = {}) {
  const g = grp(parent); g.position.set(x, 0, z); g.rotation.y = ry;
  const geo = new THREE.PlaneGeometry(1.5, 1.75, 20, 24), n = geo.attributes.position.count; geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const me = add(g, geo, new THREE.MeshLambertMaterial({ color: col, vertexColors: true, side: THREE.DoubleSide }), 0, 1.225, 0, 0);
  for (const s of [-1, 1]) box(g, .03, .07, .03, clipM[(SH.length + (s > 0)) % 3], s * .52, 2.1, 0, 0);
  if (o.posts) { const w = add(g, G.cyl, wireM, 0, 2.12, 0, 0); w.scale.set(.008, 1.7, .008); w.rotation.z = PI / 2; for (const s of [-1, 1]) { const p = add(g, G.cyl, postM, s * .84, 1.08, 0, 0); p.scale.set(.03, 2.16, .03) } }
  const eyes = [-1, 1].map(s => { const e = glowSprite(g, 0xff3a2a, .14, 0, 0, 0); e.visible = false; return e });
  const s = { g, me, geo, base: Float32Array.from(geo.attributes.position.array), ph: hash(SH.length * 5.7) * 6, wind: 1, fig: null, drop: 0, eyes };
  SH.push(s); return s;
}
const fmask = (u, y, f) => {
  const dx = u - f.u; let m = 0;
  { const d = Math.hypot(dx / .12, (y - f.hy) / .15); m = Math.max(m, 1 - ss((d - .8) / .35)) }
  const yy = f.hy - .12 - y; if (yy > 0 && y > .35) { const w = yy < .18 ? lerp(.06, .26, yy / .18) : .26 + .02 * (yy - .18); m = Math.max(m, 1 - ss((Math.abs(dx) - w + .03) / .06)) }
  if (f.hair && y < f.hy + .08 && y > f.hy - .42) m = Math.max(m, 1 - ss((Math.abs(dx) - .16) / .05));
  return m;
};
function updSheet(s, t, o = {}) {
  const p = s.geo.attributes.position.array, c = s.geo.attributes.color.array, b = s.base, f = s.fig, W = s.wind * (o.wind ?? 1), dk = s.drop;
  for (let i = 0, n = p.length / 3; i < n; i++) {
    const u = b[i * 3], v = b[i * 3 + 1], y = v + 1.225, d = (.875 - v) / 1.75, dd = Math.pow(d, 1.25);
    let z = W * dd * (.32 * Math.sin(u * 3.1 + t * 5.3 + s.ph) + .22 * Math.sin(v * 2.7 - t * 3.7 + s.ph * 2) + .12 * Math.sin(t * 9.1 + u * 6 + s.ph)) + W * dd * .25 * (1 + Math.sin(t * .9 + s.ph));
    let x = u + W * dd * .05 * Math.sin(t * 4.1 + v * 3 + s.ph), sil = 0;
    if (f && f.k > .001) { const dx = u - f.u; z += f.k * (.21 * Math.exp(-(dx * dx) / (2 * .095 * .095) - ((y - f.hy) ** 2) / (2 * .11 * .11)) + (y < f.hy - .15 ? .09 * Math.exp(-(dx * dx) / (2 * .2 * .2)) * cl((f.hy - .15 - y) / .2) * cl((y - .35) / .4) : 0)); sil = f.sil * fmask(u, y, f) }
    if (dk > 0) z += dk * .25 * Math.sin(u * 4 + v * 3);
    p[i * 3] = x; p[i * 3 + 2] = z;
    const k = (.82 + .18 * (1 - d)) * (1 - sil);
    c[i * 3] = k; c[i * 3 + 1] = k; c[i * 3 + 2] = k * (1 - sil * .15);
  }
  s.geo.attributes.position.needsUpdate = true; s.geo.attributes.color.needsUpdate = true; s.geo.computeVertexNormals();
  s.me.position.set(0, lerp(1.225, .05, dk), dk * .35); s.me.scale.set(1, lerp(1, .04, dk), 1); s.me.rotation.x = -dk * .2;
  const ek = f ? (f.eyes || 0) : 0; s.eyes.forEach((e, j) => { e.visible = ek > .01; if (e.visible) { e.position.set(f.u + (j ? .055 : -.055), f.hy + .03, f.k * .15 + .03); e.material.opacity = ek; e.scale.setScalar(.07 + .05 * ek) } });
}
const COLS = [0xf4f2ec, 0xeef0f4, 0xd8e4f0, 0xf0e6d0, 0xf6f6f6, 0xe4d8e8];
const LS = []; // line sheets
for (const x of [-3.5, -1.8, 1.8, 3.5]) LS.push(makeSheet(LINEG, x, -2.6, PI, COLS[LS.length % 6]));
for (const x of [-3.5, -1.8, 1.8, 3.5]) LS.push(makeSheet(LINEG, x, 0, PI, COLS[(LS.length + 2) % 6]));
for (const x of [-2.6, -.9, .9, 2.6]) LS.push(makeSheet(LINEG, x, 2.6, PI, COLS[(LS.length + 1) % 6]));
const ELS = makeSheet(LINEG, 0, 0, PI, 0xf6f3ea); ELS.wind = 0; // the one that doesn't move
// ring of sheets (P2/P3) around RC
const RC = [0, -4.4], RING = grp(scene), IN = [], OUT = [];
const ringAt = (a, r) => [RC[0] + r * Math.sin(a), RC[1] + r * Math.cos(a)];
for (const ad of [-100, -66, -33, 0, 33, 66, 100]) { const a = ad * PI / 180, [x, z] = ringAt(a, 2.4); IN.push(makeSheet(RING, x, z, a + PI, COLS[IN.length % 6], { posts: 1 })) }
for (const ad of [-98, -70, -42, -14, 14, 42, 70, 98]) { const a = ad * PI / 180, [x, z] = ringAt(a, 3.9); OUT.push(makeSheet(RING, x, z, a + PI, COLS[(OUT.length + 3) % 6], { posts: 1 })) }
// basket + note (behind the centre ring sheet)
const BASK = grp(scene); BASK.position.set(0, 0, -1.65);
{ add(BASK, new THREE.CylinderGeometry(.34, .26, .32, 20, 1, true), mat(0x9a7448, { side: THREE.DoubleSide }), 0, .16, 0, 0); const bt = add(BASK, new THREE.CircleGeometry(.26, 20), mat(0x7a5838), 0, .01, 0, 0); bt.rotation.x = -PI / 2;
  const cl2 = [0x6a4a7a, 0x3a5a8a, 0xd0c0a0, 0x8a2a3a]; for (let i = 0; i < 4; i++) { const f = box(BASK, .42 - i * .03, .06, .34 - i * .02, mat(cl2[i]), 0, .08 + i * .065, 0, 0); f.rotation.y = (hash(i) - .5) * .3 }
  const n = add(BASK, new THREE.PlaneGeometry(.3, .22), new THREE.MeshLambertMaterial({ map: T.note, emissive: 0x222018 }), .02, .36, -.02, 0); n.rotation.set(-PI / 2 + .25, 0, PI + .12) }
// ------------------------------------------------------------------ characters
const elv = makeChar({ skin: 0xa8a098, shirt: 0x3a3440, pants: 0x3a3040, skirt: 0x4a3a5a, hair: 0xf2f2f2, style: 'bun', h: .95, seed: 91 });
const hec = makeChar({ skin: 0xc49a78, shirt: 0x4a5a6a, pants: 0x2a2a30, hair: 0x6a6a6a, style: 'short', stache: 1, h: 1.0, seed: 92 });
const SCL = new THREE.PointLight(0xc8d8ff, 0, 7, 1.4); SCL.position.set(0, .35, -.1); rig.add(SCL);
const FILL = new THREE.PointLight(0xffd8b0, 0, 5, 1.5); FILL.position.set(.2, .3, .2); rig.add(FILL);
const scareL = (t, on) => LI(SCL, on ? (hash(Math.floor(t * 18)) < .3 ? .6 : 2.2) : 0);
// ------------------------------------------------------------------ environment
const flashV = (t, list) => { let v = 0; for (const [tf, s] of list) { const d = t - tf; if (d < 0 || d > .9) continue; v = Math.max(v, s * (d < .06 ? 1 : d < .12 ? .25 : d < .2 ? .85 : Math.exp(-(d - .2) * 7))) } return v };
const cN = new THREE.Color(0x0a0d16), cF = new THREE.Color(0x7a80a0), cD = new THREE.Color(0x9aa2b8);
function env(o) {
  const t = o.t, dawn = o.dawn ?? 0, fl = o.flash ?? 0;
  bg.copy(cN).lerp(cD, dawn).lerp(cF, fl * .8); scene.fog.color.copy(bg); scene.fog.density = .011 - .004 * dawn; R.toneMappingExposure = (o.exp ?? 1.35) + .3 * fl;
  hemi.intensity = (o.hemi ?? .32) + .55 * dawn + .6 * fl; hemi.color.setHex(0x8a9ac8).lerp(new THREE.Color(0xffd8b8), dawn); hemi.groundColor.setHex(0x3a2a22);
  sky.material.color.setHex(0x1a1e2a).lerp(new THREE.Color(0xc8a8a0), dawn).lerp(new THREE.Color(0x8890b8), fl); clouds.material.color.setHex(0x4a5068).lerp(new THREE.Color(0xd8c0b8), dawn).lerp(new THREE.Color(0xdde4ff), fl);
  clouds.rotation.y = t * .004; amb.intensity = .3 + .2 * dawn; LI(LTN, 3.2 * fl); LI(sun, 1.4 * dawn);
  BOLT.l.visible = fl > .5 && !!o.bolt; BOLT.gl.visible = BOLT.l.visible; BOLT.l.position.x = BOLT.gl.position.x = o.boltX ?? -40;
  const bv = (o.bulb ?? 1) * (o.bflick && hash(Math.floor(t * 13)) < .35 ? .2 : 1); LI(BULB, 4.2 * bv); BULBG.material.opacity = .9 * bv; LI(STAIRL, o.stair ?? 1.5);
  DOOR.rotation.y = -(o.door ?? 0) * 1.7 + (o.rattle ? Math.sin(t * 50) * .01 * o.rattle : 0); UNDER.visible = (o.door ?? 0) < .05;
  LINEG.visible = o.lines !== false; RING.visible = !!o.ring; BASK.visible = !!o.bask;
}
ARMP.pull = t => [[.12, -.28, -.5, -.4, 0, -.3], [-.12, -.3, -.5, -.4, 0, .3]];
ARMP.grab = t => [[.16, .1, -.55, .7, 0, -.3], [-.16, .1, -.55, .7, 0, .3]];
ARMP.knob = t => [[.08, -.25 + Math.sin(t * 40) * .012, -.55, .2, 0, -.9], [-.2, -.62, -.3, 0, 0, 0]];
ARMP.bang = t => [[.1, -.16 + Math.abs(Math.sin(t * 9)) * .04, -.42 - Math.abs(Math.sin(t * 9)) * .07, .3, 0, -.2], [-.1, -.18 + Math.abs(Math.sin(t * 9 + 1.5)) * .04, -.42 - Math.abs(Math.sin(t * 9 + 1.5)) * .07, .3, 0, .2]];
const ENDQ = (ek, a, b, nxt) => ek > 0 ? { k: ek, q: '¿VOS QUÉ<br>HARÍAS?', a, b, cta: 'COMENTÁ  A  o  B', nxt } : null;
const fr = (id, k) => lerp(Ln[id].start, Ln[id].end, k);
const allSheets = (t, o) => { for (const s of SH) if (s.g.parent.visible) updSheet(s, t, o) };
let K1, K2, K3;
// ================================================================== PARTE 1
function P1(t) {
  const O = { tag: sr(t, 3.4, 4.0) * .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.2;
  const IN0 = [0, 1.6, -7.25], DOORP = [0, 1.6, -6.0], OUTP = [.25, 1.6, -4.7], ELH = [0, 1.45, 0];
  K1 = K1 || path([[0, IN0, [0, 1.4, -4], 52], [Ln.h1.end, DOORP, [0, 1.45, -2], 50], [Ln.h2.start + .8, DOORP, [0, 1.45, -2], 50], [Ln.h2.end, OUTP, [-2.6, 1.3, -2.6], 52],
    [Ln.h3.start + .3, OUTP, [-3.2, 1.3, -2.4], 54], [Ln.h3.end, OUTP, [3.2, 1.3, -2.4], 54], [Ln.h4.start + .2, OUTP, [2.5, 1.3, -2.4], 52], [Ln.h4.end, [.1, 1.6, -4.4], ELH, 36], [Ln.h5.end, [0, 1.6, -2.3], ELH, 44],
    [Ln.e1.start, [0, 1.6, -2.0], ELH, 50], [Ln.e1.end, [0, 1.6, -2.2], [0, 1.3, 0], 60], [Ln.h6.end, [0, 1.6, -2.3], [0, 1.3, 0], 58], [M.sting, [0, 1.6, -2.0], [0, 1.4, 0], 46],
    [M.sting + .25, [-.15, 1.6, -2.1], [-.9, 1.45, .15], 44], [C.dur, [-.15, 1.6, -2.15], [-.9, 1.45, .15], 42]]);
  const c = evalPath(K1, t);
  const fl = flashV(t, [[M.ltn1, .7], [M.ltn1 + .35, .45], [fr('h6', .3), .35], [M.sting, .6], [M.sting + .3, .35]]);
  env({ t, door: sr(t, .2, 1.6), flash: fl, bolt: 1, boltX: t > M.sting - 1 ? 30 : -40, exp: 1.35, bflick: t > Ln.h7.start && t < M.sting + 1 });
  // Elvira behind her sheet (local +z of ELS faces the camera; she stands at world z=.35)
  const pk = sr(t, M.sting - .05, M.sting + .25);
  const eu = .98 * pk; // local u of her head (world x = -u)
  pose(elv, { t, x: -eu, z: .38 - .15 * pk, ry: PI, aL: [-.1 - pk * 1.2, .1], aR: [-.1, .1], look: t > M.sting ? cam.position : undefined, glow: scare || t > M.sting ? 1 : 0, smile: .35 * pk, noblink: 1, hr: .25 * pk, lean: .05 });
  ELS.fig = { u: eu, hy: 1.46, k: (.75 + .35 * sr(t, Ln.e1.start, Ln.e1.end)) * (1 - pk * .7), sil: .38 + .12 * sr(t, Ln.e1.start, Ln.e1.end) + .45 * fl, eyes: 0 };
  allSheets(t, {});
  scareL(t, scare);
  arms(t, {});
  const walking = (t > Ln.h2.start + .8 && t < Ln.h2.end) || (t > Ln.h4.end && t < Ln.h5.end);
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)), walking ? .35 : 0, (scare && t - M.sting < .3) || (t > M.ltn1 && t < M.ltn1 + .12) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.3, .3, .25), titleY: 380, tint: 'rgba(120,150,255,.06)', black: 1 - ramp(t, 0, .6), white: fl * .12 + (scare && t - M.sting < .09 ? .3 : 0),
    red: sr(t, M.sting - .05, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.4)) * .25, end: ENDQ(t - M.endcard, 'CORRÉS LA SÁBANA', 'VOLVÉS A LA ESCALERA', 'Lo que pasó después: <i>PARTE 2</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 2
function P2(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.2; const ring = t > M.turn;
  const AT = [0, 1.6, -4.75], DR = [0, 1.25, -5.5], CEN = [0, 1.6, -4.5];
  K2 = K2 || path([[0, [.8, 1.6, -1.6], DR, 58], [1.8, [.1, 1.6, -4.3], [0, 1.6, -5.5], 58], [Ln.h1.end, [0, 1.6, -4.4], [0, 1.65, -5.5], 58], [Ln.d1.start, [0, 1.6, -4.6], [0, 1.55, -5.5], 52], [M.turn, [0, 1.6, -4.7], [0, 1.5, -5.5], 48],
    [M.turn + .5, [0, 1.75, -4.9], [-1.2, 1.3, -2.4], 84], [Ln.h3.start + .8, [0, 1.75, -4.9], [-1.8, 1.3, -3.0], 84], [Ln.h3.end, [0, 1.75, -4.9], [1.8, 1.3, -3.0], 84], [Ln.h4.start, [0, 1.7, -4.8], [.6, 1.35, -2.4], 74], [Ln.h4.end, [0, 1.6, -4.4], [0, 1.45, -2.0], 58],
    [Ln.e1.end, [0, 1.6, -3.7], [0, 1.45, -2.0], 50], [M.sting, [0, 1.6, -3.7], [0, 1.45, -2.0], 50], [M.sting + .25, [0, 1.75, -4.9], [0, 1.35, -2.4], 86], [C.dur, [0, 1.75, -4.9], [0, 1.35, -2.4], 84]]);
  const c = evalPath(K2, t);
  const fl = flashV(t, [[M.ltn1, .9], [M.ltn1 + .3, .5], [M.sting, 1.0], [M.sting + .35, .7]]);
  env({ t, flash: fl, bolt: 1, boltX: 20, exp: 1.4, rattle: (t > M.handle && t < M.handle + 1.2 ? 2 : 0) + (t > M.handle + 1.0 && t < M.handle + 2.4 ? 3 : 0), lines: !ring, ring, stair: 2.0 }); LI(FILL, ring ? 0 : 1.6);
  const lean = sr(t, M.sting - .05, M.sting + .2);
  const figK = 1 + .6 * lean;
  [...IN, ...OUT].forEach((s, i) => { s.wind = ring ? .12 : 1; s.fig = { u: (hash(i * 3.3) - .5) * .2, hy: 1.44 + (hash(i * 1.7) - .5) * .12, k: figK * (.8 + .3 * hash(i)), sil: .25 + .55 * fl, eyes: lean, hair: i == 3 ? 0 : hash(i * 9) > .6 } });
  allSheets(t, {});
  scareL(t, scare);
  arms(t, { run: win(t, 0, 1.9, .1, .4), knob: win(t, M.handle - .1, M.handle + 1.0, .2, .2), bang: win(t, M.handle + 1.0, M.handle + 2.5, .15, .3) });
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)), t < 1.9 ? 1 : 0, (scare && t - M.sting < .3) || (t > M.ltn1 && t < M.ltn1 + .12) || (t > M.turn && t < M.turn + .15) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: 'rgba(120,150,255,.06)', black: 1 - ramp(t, 0, .25), white: fl * .12 + (scare && t - M.sting < .09 ? .3 : 0),
    red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .25, end: ENDQ(t - M.endcard, 'BAJÁS LAS SÁBANAS', 'SALTÁS A LA AZOTEA DE AL LADO', 'El final: <i>PARTE 3</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 3
function P3(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.2;
  const CEN = [0, 1.6, -4.4], sp = i => { const s = IN[i].g.position; return [s.x, 1.45, s.z] };
  const near = (i, k) => { const s = IN[i].g.position; return [lerp(CEN[0], s.x, k), 1.6, lerp(CEN[2], s.z, k)] };
  K3 = K3 || path([[0, CEN, sp(1), 54], [M.p1 - .5, near(1, .42), sp(1), 50], [M.p1 + .6, near(1, .38), [sp(1)[0], 1.0, sp(1)[2]], 54], [Ln.h2.start + .6, near(1, .3), sp(5), 56],
    [M.p2 - .4, near(5, .42), sp(5), 50], [M.p2 + .5, near(5, .38), [sp(5)[0], 1.0, sp(5)[2]], 54], [Ln.h2b.start + .5, near(5, .3), sp(2), 56], [M.p3 - .4, near(2, .42), sp(2), 50], [M.p3 + .5, near(2, .38), [sp(2)[0], 1.0, sp(2)[2]], 54],
    [M.cut, [0, 1.7, -4.6], [0, 1.0, -2.0], 70], [Ln.h3.end, [0, 1.6, -3.5], sp(3), 52], [M.p4 + .5, [0, 1.6, -3.3], [0, .9, -1.9], 56], [Ln.h4.start + 1.2, [0, 1.5, -2.7], [0, .25, -1.7], 50], [Ln.h4.end, [0, 1.3, -2.35], [0, .3, -1.67], 40],
    [Ln.n1.end, [0, 1.25, -2.3], [0, .32, -1.67], 36], [M.dawn + .9, [0, 1.6, -3.0], [0, 1.6, -1.0], 54], [M.dawn + 1.5, [0, 1.6, -3.1], [0, 1.45, -5.6], 54], [Ln.c1.end, [0, 1.6, -3.4], [0, 1.5, -5.6], 48],
    [Ln.c2.end, [0, 1.6, -3.5], [0, 1.55, -5.6], 44], [Ln.h5.start + .2, [0, 1.6, -3.5], [0, 1.55, -5.6], 44], [Ln.h5.end + .1, [0, 1.6, -3.6], [0, 1.4, -2.0], 56], [M.sting, [0, 1.6, -3.9], [0, 1.35, -2.0], 56], [M.sting + .2, [0, 1.6, -3.6], [0, 1.4, -2.0], 50], [C.dur, [0, 1.6, -3.55], [0, 1.4, -2.0], 49]]);
  const c = evalPath(K3, t);
  const dawn = sr(t, M.dawn, M.dawn + 2.5);
  const fl = flashV(t, [[M.p4 + .1, .5]]);
  env({ t, flash: fl, bolt: 0, dawn, exp: 1.4 - .25 * dawn - (scare ? .2 : 0), lines: false, ring: true, bask: t > M.p4 - .2, door: sr(t, M.dawn + 1.2, M.dawn + 2.2), bulb: 1 - dawn * .8, stair: 1.5 });
  // pulls
  const pulls = [[1, M.p1], [5, M.p2], [2, M.p3], [3, M.p4]];
  IN.forEach((s, i) => { s.wind = .15; s.drop = t > M.cut && i != 3 ? 1 : 0; s.fig = { u: 0, hy: 1.44, k: t < M.cut ? .9 : 0, sil: .2, eyes: 0 } });
  for (const [i, tm] of pulls) { const k = sr(t, tm, tm + .45); IN[i].drop = Math.max(IN[i].drop, k); IN[i].fig.k *= 1 - sr(t, tm - .05, tm + .1) }
  OUT.forEach(s => { s.wind = .15; s.drop = t > M.cut ? 1 : 0; s.fig = t < M.cut ? { u: 0, hy: 1.44, k: .9, sil: .2, eyes: 0 } : null });
  // centre sheet: after I look back it is hanging again, with my shape
  if (t > Ln.c2.end) { IN[3].drop = 0; IN[3].wind = 0; IN[3].fig = { u: 0, hy: 1.48, k: 1 + .5 * sr(t, M.sting, M.sting + .2), sil: .35, hair: 1, eyes: sr(t, M.sting - .05, M.sting + .1) } }
  allSheets(t, {});
  // Héctor at the door
  if (t > M.dawn + 1.0) pose(hec, { t, x: .15, z: -5.75 + .4 * sr(t, M.dawn + 1.6, M.dawn + 2.6), ry: 0, look: cam.position, talk: talk('c1', t) + talk('c2', t), brow: .4, aR: [-.3, .1], aL: [-1.2, .2] });
  scareL(t, scare);
  arms(t, { grab: Math.max(win(t, M.p1 - .7, M.p1 + .05, .3, .1), win(t, M.p2 - .6, M.p2 + .05, .3, .1), win(t, M.p3 - .6, M.p3 + .05, .3, .1), win(t, M.p4 - .8, M.p4 + .05, .3, .1)),
    pull: Math.max(win(t, M.p1, M.p1 + .7, .1, .3), win(t, M.p2, M.p2 + .7, .1, .3), win(t, M.p3, M.p3 + .7, .1, .3), win(t, M.p4, M.p4 + .8, .1, .3)) });
  setCam(c, t, cl(c.fov / 55, .25, 1) * (1 + (scare ? 1.3 : 0)), 0, (scare && t - M.sting < .3) || [M.p1, M.p2, M.p3, M.p4].some(m => t > m + .05 && t < m + .2) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.0, .3, .25), titleY: 380, tint: dawn > .05 ? `rgba(255,150,110,${.1 * dawn})` : 'rgba(120,150,255,.06)', black: Math.max(1 - ramp(t, 0, .2), win(t, M.cut - .25, M.cut + .25, .2, .25)), white: scare && t - M.sting < .09 ? .3 : 0,
    red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .25, grain: scare ? .17 : .11,
    end: t > M.endcard ? { k: t - M.endcard, q: '¿VOS SUBIRÍAS<br>A LA AZOTEA<br>DE NOCHE?', qs: 120, cta: 'COMENTÁ  SÍ  o  NO', nxt: '<i>FIN</i>  ·  Seguime para más historias' } : null });
  overlay(t, O);
}
run([null, P1, P2, P3]);
