// SILENCIO — biblioteca municipal antigua, de noche. POV de Martín (bibliotecario). P1/P2/P3 son funciones puras del tiempo.
import { THREE, PART, C, M, Ln, cl, lerp, ss, ramp, sr, win, hash, V, PI, R, scene, cam, tex, speck, blot, T, mat, basic, add, box, G, caps, sph, glowSprite, grp, hemi, makeChar, pose, walk, talk, hideAll, rig, phone, phoneScr, phoneL, LI, ARMP, arms, path, evalPath, setCam, bg, init, overlay, run } from './core.js';
init({ tag: 'SILENCIO', title: 'SILENCIO', titleSize: 175, sleeve: 0x3a3f4a, skin: 0xd8a47f,
  spk: { yo: ['#ffe14d', 'MARTÍN', 0], in: ['#8fe3ff', '', 1], lec: ['#ff8a6a', 'EL LECTOR', 1], cosa: ['#ff4a3a', 'EL LECTOR', 1], gra: ['#ffc06a', 'GRACIELA · DIRECTORA', 0] } });
// ------------------------------------------------------------------ textures
T.parquet = tex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { const v = 70 + Math.random() * 30; g.fillStyle = `rgb(${v + 30},${v},${v * .6})`; g.fillRect(i * 32, j * 64 - (i % 2) * 32, 32, 64); g.strokeStyle = 'rgba(20,10,4,.6)'; g.strokeRect(i * 32, j * 64 - (i % 2) * 32, 32, 64) } speck(g, w, h, 2500, .15, '20,10,0') }, 6, 8);
T.plaster = tex(256, 256, (g, w, h) => { g.fillStyle = '#c9bca2'; g.fillRect(0, 0, w, h); blot(g, w, h, 25, .15, '110,90,60', 80); speck(g, w, h, 2500, .08, '80,60,40') }, 3, 2);
T.wood = tex(128, 128, (g, w, h) => { g.fillStyle = '#4a2c18'; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { g.strokeStyle = `rgba(20,8,2,${Math.random() * .5})`; g.beginPath(); const x = Math.random() * w; g.moveTo(x, 0); g.lineTo(x + Math.random() * 6, h); g.stroke() } });
const woodM = new THREE.MeshLambertMaterial({ map: T.wood }), darkWood = mat(0x2a180c);
function labelTex(txt, bgc, fg, w = 512, h = 160, font = 'bold 96px "Inter Display",sans-serif') { return tex(w, h, (g) => { g.fillStyle = bgc; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4) }) }
// register pages (handwritten)
const OLD = [['3-IV-1921', 'Ernesto Vidal'], ['12-IX-1928', 'Rosa Ibarra'], ['7-VI-1934', 'Julio Ferrando'], ['20-II-1941', 'Amelia Sosa'], ['9-XI-1947', 'Tomás Garay'], ['15-V-1953', 'Hilda Barreiro'], ['2-VIII-1958', 'Raúl Etcheverry'], ['28-X-1963', 'Nélida Píriz'], ['11-III-1969', 'Óscar Larrañaga'], ['6-VII-1974', 'Celia Montes']];
const NEW = [['19-IV-1979', 'Alberto Cardozo'], ['3-XII-1984', 'Mirta Echenique'], ['22-VI-1990', 'Walter Rosso'], ['14-IX-1995', 'Susana Bentancor'], ['8-I-2001', 'Carlos Olivera'], ['30-V-2007', 'Beatriz Lemos'], ['17-X-2013', 'Gustavo Pereyra'], ['25-III-2019', 'Laura Techera']];
function page(rows, last, lastName) {
  return tex(512, 700, (g, w, h) => {
    g.fillStyle = '#e9dcb8'; g.fillRect(0, 0, w, h); blot(g, w, h, 20, .18, '150,110,50', 90); speck(g, w, h, 1500, .08, '90,60,20');
    g.fillStyle = '#3a2a1a'; g.font = 'bold 30px "Inter Display",sans-serif'; g.textAlign = 'center'; g.fillText('REGISTRO DE LECTORES', w / 2, 52);
    g.font = 'bold 20px "Inter",sans-serif'; g.textAlign = 'left'; g.fillText('FECHA', 26, 96); g.fillText('NOMBRE', 200, 96);
    g.strokeStyle = 'rgba(90,60,30,.55)'; g.lineWidth = 2; for (let i = 0; i < 11; i++) { g.beginPath(); g.moveTo(18, 112 + i * 54); g.lineTo(w - 18, 112 + i * 54); g.stroke() } g.beginPath(); g.moveTo(186, 76); g.lineTo(186, 680); g.stroke();
    rows.forEach((r, i) => { const y = 154 + i * 54; g.fillStyle = `rgba(${30 + i * 4},${25 + i * 3},${60 - i * 3},.85)`; g.font = 'italic 26px "DejaVu Serif",serif'; g.fillText(r[0], 22, y); g.font = 'italic 34px "DejaVu Serif",serif'; g.fillText(r[1], 198, y) });
    if (last) { const y = 154 + rows.length * 54; g.fillStyle = 'rgba(170,20,20,.12)'; g.fillRect(18, y - 42, w - 36, 54); g.fillStyle = '#1a1438'; g.font = 'italic 26px "DejaVu Serif",serif'; g.fillText(last, 22, y);
      if (lastName) { g.fillStyle = '#10204a'; g.font = 'italic 38px "DejaVu Serif",serif'; g.fillText(lastName, 198, y + 2); g.strokeStyle = '#10204a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(198, y + 12); g.bezierCurveTo(300, y + 22, 380, y - 6, 470, y + 10); g.stroke() } }
  })
}
const PL = page(OLD), PR = page(NEW, '10-XII-2026', PART == 3 ? 'Martín Suárez' : ''), PG = page([]);
for (const p of [PL, PR, PG]) p.wrapS = p.wrapT = THREE.ClampToEdgeWrapping;
// ------------------------------------------------------------------ reading room: x -5.5..5.5, z -9..4, h 5.5
const RM = grp(scene);
{ const f = add(RM, new THREE.PlaneGeometry(11, 13), new THREE.MeshLambertMaterial({ map: T.parquet }), 0, 0, -2.5, 2); f.rotation.x = -PI / 2;
  const c = add(RM, new THREE.PlaneGeometry(11, 13), mat(0x2a2018), 0, 5.5, -2.5, 0); c.rotation.x = PI / 2;
  for (let z = -8; z < 4; z += 2.2) box(RM, 11, .25, .3, darkWood, 0, 5.38, z, 0);
  const pm = new THREE.MeshLambertMaterial({ map: T.plaster });
  const bw = (x0, x1, y0, y1) => box(RM, x1 - x0, y1 - y0, .3, pm, (x0 + x1) / 2, (y0 + y1) / 2, -9, 2);
  bw(-5.5, -3.7, 0, 5.5); bw(-2.3, -.7, 0, 5.5); bw(.7, 2.3, 0, 5.5); bw(3.7, 5.5, 0, 5.5); for (const x of [-3, 0, 3]) { bw(x - .7, x + .7, 0, 2.0); bw(x - .7, x + .7, 4.9, 5.5) }
  box(RM, 11, 1.1, .1, woodM, 0, .55, -8.8, 0);
  box(RM, 11, 5.5, .3, pm, 0, 2.75, 4.1, 2); box(RM, 11, 1.1, .1, woodM, 0, .55, 3.92, 0);
  for (const s of [-1, 1]) box(RM, .3, 5.5, 13, pm, s * 5.6, 2.75, -2.5, 2);
}
const WIN = [], SHAFT = [];
const shaftTex = tex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h) });
for (const x of [-3, 0, 3]) { const gm = new THREE.MeshBasicMaterial({ color: 0x3a5a8a, fog: false }); WIN.push(add(RM, new THREE.PlaneGeometry(1.4, 2.9), gm, x, 3.45, -9.02, 0));
  box(RM, .06, 2.9, .08, darkWood, x, 3.45, -8.95, 0); for (const y of [2.7, 3.45, 4.2]) box(RM, 1.4, .06, .08, darkWood, x, y, -8.95, 0);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 7), new THREE.MeshBasicMaterial({ map: shaftTex, color: 0x5a78b8, transparent: true, opacity: .18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  sh.position.set(x, 2.0, -6.2); sh.rotation.x = -.95; RM.add(sh); SHAFT.push(sh) }
add(RM, new THREE.PlaneGeometry(1.5, .42), new THREE.MeshLambertMaterial({ map: labelTex('SILENCIO', '#3a2410', '#e8c070', 512, 144, 'bold 84px "Inter Display",sans-serif'), emissive: 0x1a1006 }), 0, 1.55, -8.84, 0);
const exitTex = labelTex('SALIDA  →', '#0c7a3a', '#eaffef', 512, 160);
{ const e = add(RM, new THREE.PlaneGeometry(.9, .28), new THREE.MeshBasicMaterial({ map: exitTex }), 0, 2.85, 3.94, 0); e.rotation.y = PI; glowSprite(RM, 0x22ff77, 1.6, 0, 2.85, 3.8) }
box(RM, 1.3, 2.5, .12, darkWood, 0, 1.25, 3.95, 0);
// shelves along side walls: 4 sections per side (z 1.5,-1.5,-4.5,-7.5), each with a light strip
const STRIP = [[], [], [], []], SHL = [];
const bookGeo = new THREE.BoxGeometry(1, 1, 1);
const PAL = [0x8a2a20, 0x2e5a34, 0x3a3a6a, 0x9a6a2a, 0x5a2a3a, 0x6a5a3a, 0xa89a6a, 0x2a4a5a];
function shelfUnit(p, x, z, len, dir, h = 4.3, nb = 6, seed = 1) {
  const u = grp(p); u.position.set(x, 0, z); u.rotation.y = dir > 0 ? 0 : PI;
  box(u, .08, h, len, darkWood, -.22, h / 2, 0, 0); for (const s of [-1, 1]) box(u, .45, h, .06, darkWood, 0, h / 2, s * len / 2, 0);
  const sh = h / nb; for (let i = 0; i <= nb; i++) box(u, .45, .04, len, woodM, 0, .1 + i * (sh - .02), 0, 0);
  const n = Math.ceil(len / .035) * nb, im = new THREE.InstancedMesh(bookGeo, new THREE.MeshLambertMaterial(), n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); let k = 0;
  for (let i = 0; i < nb; i++) { let zz = -len / 2 + .05; while (zz < len / 2 - .08 && k < n) { const bw = .035 + hash(seed * 31 + k) * .04, bh = sh * (.62 + hash(seed * 17 + k * 3) * .28), bd = .26 + hash(k + seed) * .1; if (hash(seed * 7 + k * 11 + i * 3.7 + zz * 13.1) < .03) { zz += .1; continue }
      m4.compose(V(-.18 + bd / 2, .12 + i * (sh - .02) + bh / 2, zz + bw / 2), q, V(bd, bh, bw)); im.setMatrixAt(k, m4);
      col.setHex(PAL[Math.floor(hash(seed * 13 + k * 5) * 8)]).multiplyScalar(.7 + hash(k * 9 + seed) * .5); im.setColorAt(k, col); zz += bw + .004; k++ } }
  im.count = k; u.add(im); return u }
for (const s of [-1, 1]) [1.5, -1.5, -4.5, -7.5].forEach((z, i) => { shelfUnit(RM, s * 5.2, z, 2.9, -s, 4.3, 6, i * 7 + (s > 0 ? 50 : 0));
  STRIP[i].push(add(RM, new THREE.BoxGeometry(.06, .05, 2.6), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }), s * 4.95, 4.45, z, 0)) });
for (const s of [-1, 1]) for (const z of [0, -6]) { const l = new THREE.PointLight(0xffc888, 0, 7, 1.3); l.position.set(s * 4.3, 4.0, z); RM.add(l); SHL.push(l) }
// tables + chairs + green lamps; mesa N at: 1(-1.9,-1) 2(1.9,-1) 3(-1.9,-5) 4(1.9,-5)
const TBL = [[-1.9, -1], [1.9, -1], [-1.9, -5], [1.9, -5]], LAMPS = [];
function chair(p, x, z, ry) { const c = grp(p); c.position.set(x, 0, z); c.rotation.y = ry; box(c, .44, .05, .42, woodM, 0, .45, 0, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(c, .04, .45, .04, woodM, sx * .19, .225, sz * .18, 0); box(c, .44, .5, .04, woodM, 0, .72, .2, 0); return c }
TBL.forEach(([x, z], i) => { box(RM, 2.4, .06, 1.0, woodM, x, .76, z, 3); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(RM, .07, .76, .07, darkWood, x + sx * 1.1, .38, z + sz * .42, 0);
  add(RM, new THREE.PlaneGeometry(.16, .1), new THREE.MeshLambertMaterial({ map: labelTex(String(i + 1), '#b08a3a', '#2a1a0a', 160, 100, 'bold 80px "Inter Display",sans-serif'), emissive: 0x2a2010 }), x, .7, z + .505, 0);
  for (const dx of [-.6, .6]) { if (!(i == 3 && dx > 0)) chair(RM, x + dx, z + .78, 0); chair(RM, x + dx, z - .78, PI) }
  const L = grp(RM); L.position.set(x + .45, .79, z - .2); add(L, G.cyl, mat(0x8a6a2a), 0, .01, 0, 0).scale.set(.09, .02, .09); add(L, G.cyl, mat(0x8a6a2a), 0, .2, 0, 0).scale.set(.012, .38, .012);
  const shM = new THREE.MeshLambertMaterial({ color: 0x0e5a2a, emissive: 0x0a4a1e, emissiveIntensity: 0, side: THREE.DoubleSide }); const sh = add(L, new THREE.CylinderGeometry(.11, .11, .36, 16, 1, true, 0, PI), shM, 0, .4, 0, 0); sh.rotation.set(0, 0, PI / 2);
  const bulb = sph(L, .035, basic(0xfff0c0), 0, .35, 0, 0); const gl = glowSprite(L, 0xffd890, .7, 0, .33, .04); LAMPS.push({ L, shM, bulb, gl }) });
chair(RM, 1.9 + .6, -5 + .78, 0); // mesa 4: the reader's chair
const LAMP4 = new THREE.PointLight(0xffd29a, 0, 7, 1.25); LAMP4.position.set(2.35, 1.05, -5.0); RM.add(LAMP4);
// open book (spine along z) with flipping pages
function makeBook(p, pw, ph) { const b = grp(p); const cov = mat(0x4a1410);
  box(b, pw * 2 + .02, .025, ph + .02, cov, 0, -.014, 0, 0);
  const l = add(b, new THREE.PlaneGeometry(pw, ph), new THREE.MeshLambertMaterial({ map: PL, emissive: 0x241c10 }), -pw / 2, .001, 0, 0); l.rotation.x = -PI / 2;
  const r = add(b, new THREE.PlaneGeometry(pw, ph), new THREE.MeshLambertMaterial({ map: PR, emissive: 0x241c10 }), pw / 2, .001, 0, 0); r.rotation.x = -PI / 2;
  b.userData.flip = []; for (let i = 0; i < 4; i++) { const pv = grp(b); const pg = add(pv, new THREE.PlaneGeometry(pw, ph), new THREE.MeshLambertMaterial({ map: PG, side: THREE.DoubleSide, emissive: 0x241c10 }), pw / 2, .003 + i * .001, 0, 0); pg.rotation.x = -PI / 2; pv.visible = false; b.userData.flip.push(pv) }
  return b }
const BOOK = makeBook(RM, .16, .23); BOOK.position.set(1.9, .805, -4.72);
const HBOOK = makeBook(rig, .11, .155); HBOOK.rotation.set(PI / 2 - .3, 0, 0);
function flipPages(b, t, rate) { b.userData.flip.forEach((pv, i) => { if (rate <= 0) { pv.visible = false; return } const ph = (t * rate + i / 4) % 1; pv.visible = true; pv.rotation.z = ss(ph) * PI * .995; pv.children[0].position.y = .003 + Math.sin(ph * PI) * .01 }) }
// ------------------------------------------------------------------ stacks (P3): rows along z at x = X0 ± 1.05, ± 3.05; segments 3 m, 1 m gaps every 4 m
const X0 = 40, STK = grp(scene); STK.visible = false;
{ const pq = T.parquet.clone(); pq.repeat.set(5, 30); pq.needsUpdate = true;
  const f = add(STK, new THREE.PlaneGeometry(12, 90), new THREE.MeshLambertMaterial({ map: pq }), X0, 0, -25, 2); f.rotation.x = -PI / 2;
  const c = add(STK, new THREE.PlaneGeometry(12, 90), mat(0x1e1812), X0, 4.2, -25, 0); c.rotation.x = PI / 2;
  for (const dx of [-3.05, -1.05, 1.05, 3.05]) for (let k = -3; k < 17; k++) { const z = -4 * k - 2; shelfUnit(STK, X0 + dx - .22, z, 3.0, -1, 3.4, 5, k * 4 + dx * 10 + 200); shelfUnit(STK, X0 + dx + .22, z, 3.0, 1, 3.4, 5, k * 4 + dx * 10 + 300) }
  for (const s of [-1, 1]) box(STK, .3, 4.2, 90, mat(0x3a3028), X0 + s * 4.4, 2.1, -25, 0);
  for (let k = -3; k < 17; k++) { const z = -4 * k - 2; box(STK, .02, .5, .02, mat(0x222222), X0, 3.95, z, 0); sph(STK, .14, basic(0xffe0b0), X0, 3.65, z, 0); glowSprite(STK, 0xffc880, 1.2, X0, 3.65, z) } }
const STL = []; for (let i = 0; i < 5; i++) { const l = new THREE.PointLight(0xffc888, 0, 8, 1.4); l.position.set(X0, 3.4, -2 - 4 * i); scene.add(l); STL.push(l) }
const EXIT2 = grp(scene); { add(EXIT2, new THREE.PlaneGeometry(.9, .28), new THREE.MeshBasicMaterial({ map: exitTex, fog: false }), 0, 0, 0, 0); const g = glowSprite(EXIT2, 0x22ff77, 2.0, 0, 0, .05); g.material.fog = false; box(EXIT2, .02, .6, .02, mat(0x222222), 0, .45, 0, 0) }
// ------------------------------------------------------------------ characters
const lec = makeChar({ skin: 0x2e2a26, shirt: 0x2c3036, pants: 0x1a1a1e, skirt: 0x24272c, hair: 0x18181c, style: 'hat', noface: 1, h: 1.05, seed: 91 });
{ const hb = add(lec.head, new THREE.SphereGeometry(.215, 20, 12, 0, PI * 2, 0, PI * .62), mat(0x1a1714), 0, .19, -.025, 0); hb.rotation.x = -.9 }
const gra = makeChar({ skin: 0xd8a888, shirt: 0x6a3a4a, pants: 0x2a2a30, skirt: 0x3a3a48, hair: 0xa8a8a8, style: 'bun', h: .97, seed: 92 });
const moon = new THREE.DirectionalLight(0x8fa8e0, .5); moon.position.set(-2, 10, -25); scene.add(moon);
const sun = new THREE.DirectionalLight(0xffd8a8, 0); sun.position.set(6, 12, -20); scene.add(sun);
const FILL = new THREE.PointLight(0xb8c4e0, 0, 7, 1.2); FILL.position.set(.2, .3, .3); rig.add(FILL);
const SCL = new THREE.PointLight(0xc8d8ff, 0, 6, 1.4); SCL.position.set(0, .35, -.1); rig.add(SCL);
const scareL = (t, on) => LI(SCL, on ? (hash(Math.floor(t * 18)) < .3 ? 1.0 : 4.0) : 0);
const eyesOn = (c, on) => c.eyes.forEach(e => e.visible = on);
// ------------------------------------------------------------------ environment
const cN = new THREE.Color(0x05070c), cD = new THREE.Color(0x8a8070);
function env(o) {
  const t = o.t, day = o.day ?? 0, stacks = !!o.stacks; RM.visible = !stacks; STK.visible = stacks;
  bg.copy(cN).lerp(cD, day); scene.fog.color.copy(bg); scene.fog.density = o.fogD ?? (stacks ? .045 : .02); R.toneMappingExposure = o.exp ?? 1.4;
  hemi.intensity = (o.hemi ?? .22) + .9 * day; hemi.color.setHex(0x8aa0d8).lerp(new THREE.Color(0xfff0d8), day); hemi.groundColor.setHex(0x2a2018).lerp(new THREE.Color(0x6a5a48), day);
  moon.intensity = (o.moon ?? 1.0) * (1 - day); LI(sun, 1.4 * day); LI(FILL, (o.fill ?? .9) * (1 - .6 * day));
  for (const w of WIN) w.material.color.setHex(0x3a5a8a).lerp(new THREE.Color(0xfff0d0), day); for (const s of SHAFT) { s.material.color.setHex(0x5a78b8).lerp(new THREE.Color(0xffd8a0), day); s.material.opacity = .16 + .12 * day }
  // shelf strips: o.shelf = number of sections lit, counted from the door (4 = all on)
  const sl = o.shelf ?? 0; STRIP.forEach((arr, i) => { const on = cl(sl - (3 - i)); arr.forEach(s => { s.visible = on > .05; s.material.color.setRGB(1 * on, .85 * on, .62 * on) }) });
  SHL.forEach(l => { const on = l.position.z > -3 ? cl(sl - 2.5) : cl(sl - .5); LI(l, stacks ? 0 : 2.2 * on + (o.night ?? 0)) });
  let lv = o.lamp4 ?? 0; if (o.lflick && hash(Math.floor(t * 14)) < .35) lv *= .3;
  LAMPS.forEach((L, i) => { const v = i == 3 ? lv : 0; L.shM.emissiveIntensity = .5 * v; L.bulb.visible = v > .05; L.gl.visible = v > .05; L.gl.material.opacity = .9 * v }); LI(LAMP4, stacks ? 0 : 3.2 * lv);
  STL.forEach(l => LI(l, stacks ? (o.stl ?? 2.4) * (o.sflick && hash(Math.floor(t * 9) + l.position.z) < .25 ? .3 : 1) : 0)); EXIT2.visible = stacks && !!o.exit2;
  BOOK.visible = o.book !== false && !stacks; HBOOK.visible = !!o.hbook; flipPages(BOOK, t, o.flip ?? 0); flipPages(HBOOK, t, 0);
}
ARMP.hold = t => [[.11, -.03, -.43, -.2, 0, .5], [-.11, -.03, -.43, -.2, 0, -.5]];
ARMP.take = t => [[.08, -.3, -.6, -.6, 0, .3], [-.2, -.62, -.3, 0, 0, 0]];
ARMP.chest = t => [[.04, -.42, -.24, .4, 0, .9], [-.06, -.45, -.26, .3, 0, -.8]];
ARMP.phone = t => [[.02, -.17, -.36, .5, -.1, .05], [-.2, -.6, -.3, 0, 0, 0]];
const ENDQ = (ek, a, b, nxt) => ek > 0 ? { k: ek, q: '¿VOS QUÉ<br>HARÍAS?', a, b, cta: 'COMENTÁ  A  o  B', nxt } : null;
const fr = (id, k) => lerp(Ln[id].start, Ln[id].end, k);
const LECP = [2.5, 0, -4.12], LECH = [2.5, 1.32, -4.12], BK = [2.5, .8, -4.72];
BOOK.position.set(BK[0], .805, BK[2]);
const seated = (t, o = {}) => pose(lec, { t, x: LECP[0], z: LECP[2], ry: PI, sit: 1, aL: [-1.05, .12], aR: [-1.05, .12], hp: .35, noblink: 1, ...o });
let K1, K2, K3;
// ================================================================== PARTE 1
function P1(t) {
  const O = { tag: sr(t, 3.0, 3.6) * .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  const DOOR = [-.4, 1.65, 3.0];
  K1 = K1 || path([[0, DOOR, [2.4, 1.0, -5], 50], [M.lamp - .3, [-.3, 1.65, 2.6], [2.4, 1.0, -5], 46], [M.lamp + .6, [-.3, 1.65, 2.5], [2.4, 1.1, -4.6], 40], [Ln.h2.start + .4, [-.2, 1.65, 2.3], LECH, 40],
    [Ln.h2.end, [.8, 1.65, .2], LECH, 46], [fr('h3', .35), [.8, 1.65, -.4], [4.8, 2.4, -2.0], 58], [fr('h3', .7), [.9, 1.65, -.8], [4.6, 2.2, -7.0], 58], [Ln.h3.end, [1.4, 1.65, -1.4], LECH, 48],
    [Ln.y1.end, [2.0, 1.65, -2.3], LECH, 46], [Ln.l1.end, [2.1, 1.65, -2.6], LECH, 38], [M.pages + .9, [2.9, 1.62, -3.75], BK, 46], [M.sting - .35, [2.85, 1.6, -3.85], BK, 40],
    [M.sting, [2.15, 1.6, -1.85], [2.15, 1.55, -3.2], 62], [C.dur, [2.15, 1.6, -1.8], [2.15, 1.55, -3.2], 60]]);
  const c = evalPath(K1, t);
  const lamp = t < M.lamp ? 0 : t < M.lamp + .5 ? (hash(Math.floor(t * 20)) < .5 ? .3 : 1) : 1;
  const off = t > M.sting - .35 && t < M.sting;
  env({ t, lamp4: off ? 0 : lamp, lflick: t > M.pages && t < M.sting - .4, shelf: 0, flip: t > M.pages ? 1.6 : (t > M.wait + .4 && t < M.wait + .8 ? 1 : 0), exp: 1.55, hemi: .42, night: .9 });
  if (t < M.sting) seated(t, { hp: t > M.pages ? .45 : .35, hy: 0 }); else pose(lec, { t, x: 2.15, z: -3.05, ry: PI, aL: [0, .05], aR: [0, .05], hr: .25 * sr(t, M.sting, M.sting + .6), hp: -.05, noblink: 1 });
  eyesOn(lec, false);
  scareL(t, scare);
  arms(t, {});
  setCam(c, t, cl(c.fov / 55, .3, 1) * (1 + (scare ? 1.3 : 0)), (t > M.lamp + .8 && t < Ln.y1.end) ? .25 : 0, (scare && t - M.sting < .3) || (t > M.lamp && t < M.lamp + .15) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.4, .3, .25), titleY: 380, tint: 'rgba(255,190,110,.05)', black: Math.max(1 - ramp(t, 0, .6), off ? .85 : 0), white: scare && t - M.sting < .09 ? .3 : 0,
    red: sr(t, M.sting - .05, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.4)) * .25, end: ENDQ(t - M.endcard, 'LE SACÁS EL LIBRO', 'APAGÁS Y TE VAS', 'Lo que pasó después: <i>PARTE 2</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 2
function P2(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  const ST = [3.25, 1.65, -3.3], LW = [-5.0, 2.6, -4.0];
  K2 = K2 || path([[0, [3.3, 1.65, -2.8], BK, 48], [M.pull, ST, BK, 46], [M.pull + .6, ST, [2.6, 1.0, -5.4], 50], [Ln.h3.end, [3.25, 1.65, -3.25], [2.6, 1.05, -5.4], 50],
    [fr('l1', .4), [3.5, 1.65, -2.6], LECH, 50], [Ln.l1.end, [3.5, 1.65, -2.6], LECH, 46], [M.off + .5, [3.4, 1.65, -2.5], LW, 60], [Ln.h4.end, [3.4, 1.65, -2.5], [-5.0, 2.6, -1.0], 58],
    [M.shh + .6, [3.4, 1.65, -2.5], [-5.0, 2.0, -6.5], 56], [Ln.h5.end, [3.4, 1.65, -2.5], [5.0, 2.2, -6.0], 60], [Ln.l2.start + .3, [3.5, 1.65, -2.6], LECH, 50], [M.sting - .05, [3.5, 1.65, -2.6], LECH, 46],
    [M.sting + .15, [3.3, 1.65, -2.4], [3.0, 1.8, -3.5], 54], [C.dur, [3.3, 1.65, -2.35], [3.0, 1.8, -3.5], 52]]);
  const c = evalPath(K2, t);
  const shelf = t < M.off ? 4 : 4 - cl((t - M.off) / .85 + 1, 0, 4);
  const held = t > M.pull + .15 && t < Ln.l1.start;
  env({ t, lamp4: 1, lflick: (t > M.shh && t < M.shh + 1.5) || t > Ln.l2.start, shelf, book: !(t > M.pull + .15), hbook: held, exp: 1.55, hemi: .42 - .12 * sr(t, M.off, M.off + 3), night: .5 });
  HBOOK.position.set(0, lerp(.055, .06, sr(t, Ln.h3.start, Ln.h3.start + 1)), lerp(-.44, -.4, sr(t, Ln.h3.start, Ln.h3.start + 1)));
  if (t < M.sting) seated(t, { aL: [-.75, .15], aR: [-.75, .15], hp: .3, hy: t > Ln.l1.start ? .25 * sr(t, Ln.l1.start, Ln.l1.end) : 0 });
  else pose(lec, { t, x: 3.0, z: -3.35, ry: 0, aL: [-.25, .1], aR: [-.25, .1], look: cam.position, glow: 1, noblink: 1, eye: .75, pupil: .4 });
  eyesOn(lec, t > M.sting);
  scareL(t, scare);
  arms(t, { take: win(t, M.pull - .7, M.pull + .3, .4, .2), hold: held ? 1 : 0 });
  setCam(c, t, cl(c.fov / 55, .3, 1) * (1 + (scare ? 1.3 : 0) + (t > M.shh && t < M.sting ? .5 : 0)), 0, (scare && t - M.sting < .3) || (t > M.pull && t < M.pull + .15) || [0, 1, 2, 3].some(i => t > M.off + i * .85 && t < M.off + i * .85 + .1) ? 1 : 0);
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 260, tint: 'rgba(255,190,110,.05)', black: 1 - ramp(t, 0, .25), white: scare && t - M.sting < .09 ? .3 : 0,
    red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .25, end: ENDQ(t - M.endcard, 'FIRMÁS', 'CORRÉS A LA SALIDA', 'El final: <i>PARTE 3</i>') });
  overlay(t, O);
}
// ================================================================== PARTE 3
function P3(t) {
  const O = { tag: .92 }; hideAll(); const scare = t > M.sting && t < M.sting + 1.1;
  const runEnd = 12.2, walkEnd = M.hide - .35;
  const s = Math.min(t, runEnd) * 3.2 + (t > runEnd ? (Math.min(t, walkEnd) - runEnd) * 1.0 * (1 - .5 * ramp(t, runEnd, walkEnd)) : 0);
  const zc = -(s % 12) + 1.0;
  const HIDE = [X0 - .42, 1.0, -7.8], inHide = t >= M.hide - .1 && t < M.table - .15, inTable = t >= M.table - .15;
  let c;
  if (t < M.hide - .1) { const look = t < Ln.h2.start + 1 ? 0 : t < Ln.h2.end ? sr(t, Ln.h2.start + 1, Ln.h2.start + 2) : 1 - sr(t, Ln.h3.start, Ln.h3.start + 1);
    c = { p: [X0 + Math.sin(t * 1.7) * .08, 1.62, zc], yaw: PI, pitch: .02 + .03 * look, fov: lerp(58, 46, look) } }
  else if (inHide) { K3 = K3 || path([[M.hide, HIDE, [X0 + .2, 1.2, -14], 62], [Ln.l1.start, HIDE, [X0 + .3, 1.3, -16], 58], [M.buzz - .6, HIDE, [X0 + .3, 1.4, -11], 58], [M.buzz + .3, HIDE, [X0 + .4, 1.5, -9.0], 60], [Ln.h5.end, HIDE, [X0 + .4, 1.55, -8.7], 60], [M.dawn - .2, HIDE, [X0 + .3, 1.4, -4], 60], [M.dawn + 1, HIDE, [X0 + .15, 1.4, -9.8], 60], [Ln.g1.end, [X0 - .45, 1.62, -7.6], [X0 + .15, 1.45, -9.8], 56], [M.table, [X0 - .45, 1.62, -7.5], [X0 + .15, 1.45, -9.8], 52]]); c = evalPath(K3, t) }
  else { const k = sr(t, M.table, Ln.h6.end); c = { p: [BK[0], lerp(1.6, 1.3, k), lerp(-3.75, -4.0, k)], yaw: 0, pitch: 0, fov: lerp(52, 38, k) };
    const AIM = [BK[0] + .001, .79, BK[2] + lerp(.2, .14, k)], dx = AIM[0] - c.p[0], dz = AIM[2] - c.p[2]; c.yaw = Math.atan2(dx, dz); c.pitch = Math.atan2(AIM[1] - c.p[1], Math.hypot(dx, dz));
    if (t > M.sting) { const q = sr(t, M.sting, M.sting + .2); c.pitch = lerp(c.pitch, -.12, q); c.fov = lerp(c.fov, 54, q) } }
  const day = t > M.dawn ? sr(t, M.dawn, M.dawn + 1.2) : 0;
  env({ t, stacks: !inTable, day, exit2: t < M.hide - .1, stl: lerp(2.6, 1.0, day), sflick: t > Ln.l1.start - 1 && t < M.dawn, lamp4: inTable && t > M.sting - .1 ? 1 : 0, exp: lerp(1.55, 1.15, day), hemi: .4, fogD: inTable ? .01 : lerp(.045, .02, day), shelf: 0 });
  EXIT2.position.set(X0, 2.7, zc - 9 - 1.3 * Math.min(t, walkEnd));
  if (inHide && t < M.dawn) {
    const wk = [[Ln.l1.start - 1.5, X0 + .35, -19], [M.buzz - .2, X0 + .35, -9.3], [M.buzz + 2.6, X0 + .35, -8.9], [M.dawn - .2, X0 + .35, -2.0]];
    walk(lec, t, wk, { ry0: 0, ryEnd: 0, still: { look: cam.position }, look: t > M.buzz - .4 && t < M.buzz + 2.4 ? cam.position : undefined, talk: talk('l1', t), aL: [0, .05], aR: [0, .05], noblink: 1 });
    eyesOn(lec, false) }
  if (inHide && t > M.dawn) pose(gra, { t, x: X0 + .15, z: -9.8, ry: -PI / 2, look: cam.position, talk: talk('g1', t) + talk('g2', t), aL: [-.2, .1], aR: [-.6, .2], brow: .4 });
  if (inTable && t > M.sting) { pose(lec, { t, x: BK[0], z: -5.85, ry: 0, sit: 1, aL: [-.9, .12], aR: [-.9, .12], look: cam.position, glow: 1, noblink: 1 }); eyesOn(lec, true) }
  scareL(t, scare);
  const phw = win(t, M.buzz, M.buzz + 1.6, .2, .4), chw = win(t, M.buzz + 1.4, M.dawn - .4, .4, .5);
  arms(t, { run: t < M.hide - .3 ? (t < runEnd ? 1 : .4) : 0, phone: phw, chest: chw });
  phoneScr.material.color.setHex(0xbfe0ff); LI(phoneL, .6 * phw);
  setCam(c, t, (1 + (scare ? 1.3 : 0) + (inHide && t < M.dawn ? .35 : 0)), t < runEnd ? 1 : t < walkEnd ? .35 : 0, (scare && t - M.sting < .3) || (t > M.buzz && t < M.buzz + .15) ? 1 : 0);
  const dip = Math.max(win(t, M.hide - .45, M.hide + .2, .25, .25), win(t, M.dawn - .3, M.dawn + .3, .2, .3) * .9, win(t, M.table - .4, M.table + .15, .25, .15));
  Object.assign(O, { title: win(t, M.title, M.title + 2.2, .3, .25), titleY: 380, tint: day > .05 ? `rgba(255,190,120,${.08 * day})` : 'rgba(255,190,110,.05)', black: Math.max(1 - ramp(t, 0, .2), dip), white: scare && t - M.sting < .09 ? .3 : 0,
    red: sr(t, M.sting, M.sting + .2) * (1 - sr(t, M.sting + .6, M.sting + 1.3)) * .22, grain: scare ? .17 : .11,
    end: t > M.endcard ? { k: t - M.endcard, q: '¿VOS VOLVERÍAS<br>A LA<br>BIBLIOTECA?', qs: 118, cta: 'COMENTÁ  SÍ  o  NO', nxt: '<i>FIN</i>  ·  Seguime para más historias' } : null });
  overlay(t, O);
}
run([null, P1, P2, P3]);
