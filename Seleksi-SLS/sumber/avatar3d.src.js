/* Avatar 3D SLS: tokoh Tuan dan Puti berbaju adat Minang, digambar dari bentuk dasar three.js (tanpa model dari luar).
   Rakit: npx esbuild avatar3d.src.js --bundle --minify --format=iife --outfile=../web/avatar3d.js */
import * as T from 'three';

const W = { kulit: 0xf0b98d, pipi: 0xe88a6c, rambut: 0x1d1512, merah: 0xa8161c, marun: 0x6b0f14, emas: 0xe9b43a, hitam: 0x1a1414, putih: 0xffffff, air: 0x6fc3f2 };
const lerp = (a, b, t) => a + (b - a) * t;
let gradasi;
function bahan(warna, o) {
  if (!gradasi) { gradasi = new T.DataTexture(new Uint8Array([150, 205, 255, 255]), 4, 1, T.RedFormat); gradasi.needsUpdate = true; gradasi.minFilter = gradasi.magFilter = T.NearestFilter; }
  return new T.MeshToonMaterial({ color: warna, gradientMap: gradasi, ...o });
}
function kain() { // songket: belah ketupat emas di atas merah
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'); x.fillStyle = '#8e1219'; x.fillRect(0, 0, 64, 64);
  x.fillStyle = '#e9b43a';
  [[32, 32, 17], [0, 0, 11], [64, 0, 11], [0, 64, 11], [64, 64, 11]].forEach(([a, b, r]) => { x.beginPath(); x.moveTo(a, b - r); x.lineTo(a + r, b); x.lineTo(a, b + r); x.lineTo(a - r, b); x.fill(); });
  x.fillStyle = '#8e1219'; x.beginPath(); x.moveTo(32, 23); x.lineTo(41, 32); x.lineTo(32, 41); x.lineTo(23, 32); x.fill();
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t;
}
const buat = (geo, mat, x = 0, y = 0, z = 0, induk) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (induk) induk.add(m); return m; };
const bola = (r, w = 32, h = 24) => new T.SphereGeometry(r, w, h);
// titik selalu diurutkan dari bawah ke atas supaya sisi luarnya yang terlihat
const putaran = (titik, n = 40) => new T.LatheGeometry((titik[0][1] > titik[titik.length - 1][1] ? titik.slice().reverse() : titik).map(p => new T.Vector2(p[0], p[1])), n);

function tokoh(jk) {
  const g = new T.Group(), b = {};
  const kulit = bahan(W.kulit), merah = bahan(W.merah), emas = bahan(W.emas), hitam = bahan(W.hitam), marun = bahan(W.marun);
  const s1 = kain(); s1.repeat.set(9, 3); const songket = bahan(0xffffff, { map: s1 });
  const perempuan = jk === 'P';
  b.badan = new T.Group(); g.add(b.badan);

  // kaki dan sepatu
  b.kaki = [-1, 1].map(s => {
    const k = new T.Group(); k.position.set(s * 0.2, 0.62, 0); g.add(k);
    if (!perempuan) buat(new T.CylinderGeometry(0.17, 0.2, 0.5, 20), hitam, 0, -0.25, 0, k);
    const sp = buat(bola(0.19, 20, 14), perempuan ? emas : hitam, 0, -0.52, 0.07, k); sp.scale.set(0.9, 0.55, 1.35);
    return k;
  });
  if (perempuan) {
    buat(putaran([[0.3, 1.0], [0.42, 0.7], [0.52, 0.35], [0.56, 0.12], [0.5, 0.12]]), songket, 0, 0, 0, b.badan);
    buat(new T.TorusGeometry(0.545, 0.03, 10, 40), emas, 0, 0.15, 0, b.badan).rotation.x = Math.PI / 2;
    buat(putaran([[0.14, 1.52], [0.3, 1.45], [0.38, 1.2], [0.43, 0.95], [0.49, 0.72], [0.45, 0.72]]), merah, 0, 0, 0, b.badan);
    buat(new T.TorusGeometry(0.475, 0.032, 10, 40), emas, 0, 0.73, 0, b.badan).rotation.x = Math.PI / 2;
  } else {
    buat(putaran([[0, 0.55], [0.36, 0.56], [0.39, 0.75], [0.37, 0.95], [0, 0.96]]), songket, 0, 0, 0, b.badan);
    buat(putaran([[0.12, 1.52], [0.3, 1.46], [0.38, 1.25], [0.39, 1.0], [0.41, 0.82], [0.36, 0.82]]), merah, 0, 0, 0, b.badan);
    buat(new T.TorusGeometry(0.4, 0.045, 10, 40), emas, 0, 0.86, 0, b.badan).rotation.x = Math.PI / 2;
    buat(new T.BoxGeometry(0.07, 0.56, 0.03), emas, 0, 1.13, 0.375, b.badan).rotation.x = -0.07;
  }
  // lengan: poros di bahu supaya mudah digerakkan
  b.lengan = [-1, 1].map(s => {
    const p = new T.Group(); p.position.set(s * 0.33, 1.38, 0); b.badan.add(p);
    const a = buat(new T.CapsuleGeometry(0.115, 0.34, 8, 18), merah, 0, -0.22, 0, p); a.scale.set(1, 1, 1);
    buat(new T.TorusGeometry(0.118, 0.026, 8, 24), emas, 0, -0.42, 0, p).rotation.x = Math.PI / 2;
    buat(bola(0.125, 20, 16), kulit, 0, -0.53, 0, p);
    return p;
  });

  // kepala
  const k = b.kepala = new T.Group(); k.position.y = 1.46; b.badan.add(k);
  const kep = buat(bola(0.6, 48, 36), kulit, 0, 0.55, 0, k); kep.scale.set(1.04, 0.95, 0.96);
  if (perempuan) {
    // kerudung: selubung dengan bukaan wajah, lalu tengkuluk bertanduk
    const h = buat(new T.SphereGeometry(0.67, 48, 36, Math.PI * 0.5 + 0.92, Math.PI * 2 - 1.84), merah, 0, 0.55, -0.02, k); h.scale.set(1.04, 1, 1); h.material = bahan(W.merah, { side: T.DoubleSide });
    const dahi = buat(new T.SphereGeometry(0.665, 40, 20, 0, Math.PI * 2, 0, 1.02), h.material, 0, 0.555, -0.015, k); dahi.scale.set(1.03, 1, 1);
    const dagu = buat(putaran([[0.53, 0.2], [0.55, 0.06], [0.52, -0.08], [0.42, -0.17], [0.3, -0.19]]), h.material, 0, 0, 0, k); dagu.scale.z = 0.95;
    const tepi = buat(new T.TorusGeometry(0.505, 0.026, 10, 60, Math.PI * 1.22), emas, 0, 0.5, 0.4, k); tepi.scale.set(1.04, 0.95, 0.5); tepi.rotation.z = -Math.PI * 0.11;
    const bentuk = new T.Shape(); bentuk.moveTo(-0.95, 0.52); bentuk.bezierCurveTo(-0.62, 0.2, -0.3, 0.24, 0, 0.26); bentuk.bezierCurveTo(0.3, 0.24, 0.62, 0.2, 0.95, 0.52); bentuk.bezierCurveTo(0.78, 0.02, 0.56, -0.16, 0.36, -0.2); bentuk.bezierCurveTo(0.14, -0.12, -0.14, -0.12, -0.36, -0.2); bentuk.bezierCurveTo(-0.56, -0.16, -0.78, 0.02, -0.95, 0.52);
    const tk = buat(new T.ExtrudeGeometry(bentuk, { depth: 0.3, bevelEnabled: true, bevelSize: 0.045, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 28 }), emas, 0, 1.12, -0.17, k);
    const garis = buat(new T.ExtrudeGeometry(bentuk, { depth: 0.02, bevelEnabled: false, curveSegments: 28 }), marun, 0, 1.135, 0.2, k); garis.scale.set(0.72, 0.62, 1);
    [-1, 1].forEach(s => { buat(new T.ConeGeometry(0.05, 0.2, 12), emas, s * 0.955, 1.52, -0.02, k).rotation.z = Math.PI + s * 0.1; buat(bola(0.05, 14, 10), merah, s * 0.955, 1.4, -0.02, k); });
    b.jambul = tk;
  } else {
    const r = buat(new T.SphereGeometry(0.625, 40, 24, 0, Math.PI * 2, 0, 1.75), bahan(W.rambut), 0, 0.57, -0.05, k); r.scale.set(1.04, 0.97, 0.97); r.rotation.x = -0.32;
    [-1, 1].forEach(s => { const t = buat(bola(0.11, 18, 14), kulit, s * 0.615, 0.5, 0.02, k); t.scale.z = 0.6; });
    // destar: ikat kepala dengan pucuk
    const d = buat(putaran([[0.6, 0.72], [0.66, 0.78], [0.67, 0.92], [0.6, 1.06], [0.42, 1.17], [0, 1.2]]), merah, 0, 0, -0.03, k); d.rotation.x = -0.1; d.scale.set(1, 1, 0.98);
    const p1 = buat(new T.TorusGeometry(0.655, 0.045, 12, 56), emas, 0, 0.78, 0.02, k); p1.rotation.x = Math.PI / 2 - 0.1; p1.scale.y = 0.98;
    const j = new T.Shape(); j.moveTo(-0.26, 0); j.quadraticCurveTo(-0.06, 0.12, 0.02, 0.52); j.quadraticCurveTo(0.1, 0.14, 0.28, 0);
    b.jambul = buat(new T.ExtrudeGeometry(j, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), merah, 0.02, 0.92, 0.46, k); b.jambul.rotation.x = -0.3;
    buat(bola(0.06, 16, 12), emas, 0.02, 0.96, 0.66, k);
  }

  // wajah
  const muka = b.muka = new T.Group(); muka.position.set(0, 0.5, 0); k.add(muka);
  const gelap = new T.MeshBasicMaterial({ color: 0x23130f }), putih = new T.MeshBasicMaterial({ color: W.putih });
  b.mata = [-1, 1].map(s => {
    const m = new T.Group(); m.position.set(s * 0.215, 0.05, 0.535); m.rotation.y = s * 0.33; muka.add(m);
    const o = buat(bola(0.085, 24, 18), gelap, 0, 0, 0, m); o.scale.set(0.82, 1.2, 0.35);
    buat(bola(0.028, 12, 10), putih, 0.022, 0.045, 0.03, m); buat(bola(0.014, 10, 8), putih, -0.02, -0.035, 0.03, m);
    return m;
  });
  b.alis = [-1, 1].map(s => { const a = buat(new T.CapsuleGeometry(0.017, 0.12, 4, 10), gelap, s * 0.225, 0.225, 0.53, muka); a.rotation.z = Math.PI / 2; return a; });
  b.pipi = [-1, 1].map(s => { const p = buat(new T.CircleGeometry(0.08, 24), new T.MeshBasicMaterial({ color: W.pipi, transparent: true, opacity: 0.55 }), s * 0.36, -0.1, 0.475, muka); p.rotation.y = s * 0.65; return p; });
  buat(bola(0.035, 14, 10), bahan(0xe5a578), 0, -0.03, 0.585, muka);
  const lengkung = (r, a, tebal) => new T.TorusGeometry(r, tebal, 8, 26, a);
  const mulut = b.mulut = {};
  mulut.senyum = buat(lengkung(0.1, Math.PI * 0.8, 0.016), gelap, 0, -0.1, 0.56, muka); mulut.senyum.rotation.z = Math.PI * 1.1;
  const tawa = mulut.tawa = new T.Group(); tawa.position.set(0, -0.12, 0.555); muka.add(tawa);
  buat(new T.CircleGeometry(0.115, 28, Math.PI, Math.PI), new T.MeshBasicMaterial({ color: 0x5b1212 }), 0, 0, 0.008, tawa);
  const lidah = buat(new T.CircleGeometry(0.062, 20, Math.PI, Math.PI), new T.MeshBasicMaterial({ color: 0xe8605c }), 0, -0.045, 0.012, tawa); lidah.scale.y = 0.9;
  buat(new T.PlaneGeometry(0.17, 0.026), putih, 0, -0.013, 0.014, tawa);
  mulut.murung = buat(lengkung(0.09, Math.PI * 0.7, 0.016), gelap, 0, -0.24, 0.535, muka); mulut.murung.rotation.z = Math.PI * 0.15;
  const geram = mulut.geram = new T.Group(); geram.position.set(0, -0.17, 0.56); muka.add(geram);
  buat(new T.CapsuleGeometry(0.045, 0.12, 6, 14), gelap, 0, 0, -0.02, geram).rotation.z = Math.PI / 2; buat(new T.PlaneGeometry(0.16, 0.05), putih, 0, 0, 0.028, geram);
  [-0.05, 0, 0.05].forEach(x => buat(new T.PlaneGeometry(0.008, 0.05), gelap, x, 0, 0.03, geram)); buat(new T.PlaneGeometry(0.16, 0.008), gelap, 0, 0, 0.03, geram);

  // efek suasana
  const fx = b.fx = new T.Group(); g.add(fx);
  b.air = [-1, 1].map(s => { const a = buat(bola(0.045, 14, 12), new T.MeshBasicMaterial({ color: W.air }), s * 0.27, 0, 0.62, k); a.scale.y = 1.4; return a; });
  b.kilau = Array.from({ length: 7 }, (_, i) => { const q = buat(new T.OctahedronGeometry(0.06), new T.MeshBasicMaterial({ color: i % 2 ? 0xffd45c : 0xd23a2a }), 0, 0, 0, fx); q.userData.f = i / 7 * Math.PI * 2; return q; });
  b.uap = [-1, 1].map(s => { const u = buat(bola(0.09, 14, 12), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true }), s * 0.72, 0, 0, k); u.userData.s = s; return u; });
  return { g, b, kulit };
}

const SUASANA = {
  semangat: { mulut: 'tawa', alis: 0.12, tinggi: 0.03, mata: 1, badan: 0, kepala: 0 },
  senang: { mulut: 'senyum', alis: 0.05, tinggi: 0.015, mata: 1, badan: 0, kepala: 0.05 },
  sedih: { mulut: 'murung', alis: 0.42, tinggi: 0.02, mata: 0.86, badan: 0.09, kepala: 0.24 },
  marah: { mulut: 'geram', alis: -0.5, tinggi: -0.055, mata: 0.82, badan: -0.04, kepala: 0.08 }
};
window.Avatar3D = function (kanvas, jk) {
  const r = new T.WebGLRenderer({ canvas: kanvas, alpha: true, antialias: true });
  const adegan = new T.Scene(), kamera = new T.PerspectiveCamera(26, 1, 0.1, 30);
  kamera.position.set(0, 1.72, 8.5); kamera.lookAt(0, 1.5, 0);
  adegan.add(new T.HemisphereLight(0xffffff, 0xd9a07a, 2.1));
  const l = new T.DirectionalLight(0xfff3df, 2.3); l.position.set(2.5, 5, 6); adegan.add(l);
  const bay = buat(new T.CircleGeometry(0.72, 36), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }), 0, 0.02, 0, adegan); bay.rotation.x = -Math.PI / 2; bay.scale.y = 0.55;
  let t = tokoh(jk), kini = 'senang', loncat = 0, putar = 0, tujuan = 0, jalan = true, mati = false, akhir = 0, waktu = 0;
  adegan.add(t.g);
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ukur() {
    const w = kanvas.clientWidth, h = kanvas.clientHeight; if (!w || !h) return false;
    const p = Math.min(devicePixelRatio || 1, 2);
    if (kanvas.width !== Math.round(w * p) || kanvas.height !== Math.round(h * p)) { r.setPixelRatio(p); r.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); }
    return true;
  }
  function pose(s, dt) {
    const b = t.b, m = SUASANA[kini], h = 1 - Math.pow(0.0015, dt), n = Math.sin;
    let naik = 0, l0 = [0.22, 0], l1 = [0.22, 0], goyang = 0, geleng = 0, kakiX = 0;
    if (kini === 'semangat') { naik = Math.abs(n(s * 4.2)) * 0.15; l0 = [0.5, -0.5 + n(s * 4.2) * 0.25]; l1 = [2.2 + n(s * 8.4) * 0.16, -0.5]; goyang = n(s * 2.1) * 0.05; }
    if (kini === 'senang') { naik = Math.abs(n(s * 1.7)) * 0.03; l0 = [0.32 + n(s * 1.7) * 0.05, 0]; l1 = [2.12 + n(s * 6) * 0.25, -0.35]; geleng = n(s * 1.7) * 0.09; goyang = n(s * 1.7) * 0.03; if (s % 9 > 4.5) l1 = [0.32 - n(s * 1.7) * 0.05, 0]; }
    if (kini === 'sedih') { l0 = [0.08, 0.05]; l1 = [0.08, 0.05]; geleng = n(s * 1.1) * 0.06; naik = n(s * 1.6) * 0.008; }
    if (kini === 'marah') { l0 = [0.85, 0.15]; l1 = [0.85, 0.15]; geleng = n(s * 2.4) * 0.12; kakiX = Math.max(0, n(s * 6)) * 0.55; goyang = n(s * 26) * 0.008; }
    if (tenang) { naik *= 0.2; kakiX = 0; goyang = 0; }
    if (loncat > 0) { loncat = Math.max(0, loncat - dt * 1.5); naik += n(loncat * Math.PI) * 0.42; }
    t.g.position.y = lerp(t.g.position.y, naik, loncat > 0 ? 1 : h * 1.4 > 1 ? 1 : h * 1.4);
    b.badan.rotation.x = lerp(b.badan.rotation.x, m.badan, h); b.badan.rotation.z = goyang;
    const nafas = 1 + n(s * 2) * 0.008; b.badan.scale.set(1, nafas, 1);
    b.kepala.rotation.x = lerp(b.kepala.rotation.x, m.kepala, h); b.kepala.rotation.z = lerp(b.kepala.rotation.z, geleng * 0.8, h); b.kepala.rotation.y = lerp(b.kepala.rotation.y, geleng, h);
    [l0, l1].forEach((p, i) => { const a = b.lengan[i], sisi = i ? 1 : -1; a.rotation.z = lerp(a.rotation.z, sisi * p[0], h * 1.3 > 1 ? 1 : h * 1.3); a.rotation.x = lerp(a.rotation.x, p[1], h); });
    b.kaki[1].rotation.x = lerp(b.kaki[1].rotation.x, -kakiX, 0.4);
    b.alis.forEach((a, i) => { const sisi = i ? 1 : -1; a.rotation.z = lerp(a.rotation.z, Math.PI / 2 - sisi * m.alis, h); a.position.y = lerp(a.position.y, 0.225 + m.tinggi, h); });
    const kedip = s % 3.7 < 0.13 ? 0.08 : m.mata; b.mata.forEach(x => { x.scale.y = lerp(x.scale.y, kedip, 0.55); });
    for (const k in b.mulut) b.mulut[k].visible = k === m.mulut;
    b.pipi.forEach(p => { p.material.opacity = kini === 'marah' ? 0.85 : kini === 'sedih' ? 0.35 : 0.55; });
    t.kulit.color.lerp(new T.Color(kini === 'marah' ? 0xf08a68 : W.kulit), h * 0.6);
    b.air.forEach((a, i) => { a.visible = kini === 'sedih'; const f = (s * 0.45 + i * 0.5) % 1; a.position.y = 0.42 - f * 0.42; a.position.z = 0.55 - f * 0.05; a.scale.setScalar(0.4 + Math.min(1, f * 3) * 0.6); });
    b.kilau.forEach((q, i) => { q.visible = kini === 'semangat' || loncat > 0; const a = q.userData.f + s * 0.9; q.position.set(Math.cos(a) * 1.05, 1.55 + n(s * 2 + i) * 0.55 + (i % 3) * 0.2, n(a) * 0.4 - 0.2); q.rotation.y = s * 3; q.scale.setScalar(0.7 + n(s * 5 + i) * 0.35); });
    b.uap.forEach((u, i) => { u.visible = kini === 'marah'; const f = (s * 1.1 + i * 0.5) % 1; u.position.x = u.userData.s * (0.72 + f * 0.35); u.position.y = 0.85 + f * 0.45; u.scale.setScalar(0.5 + f); u.material.opacity = 0.9 * (1 - f); });
    tujuan *= seret ? 1 : 0.985; putar = lerp(putar, tujuan, 0.18); t.g.rotation.y = putar;
    bay.scale.set(1 - t.g.position.y * 0.6, 0.55 * (1 - t.g.position.y * 0.6), 1);
  }
  function gambar(ms) {
    if (mati) return; requestAnimationFrame(gambar);
    if (!jalan || document.hidden || !kanvas.isConnected || ms - akhir < 30) return;
    const dt = Math.min(0.1, (ms - akhir) / 1000 || 0.03); akhir = ms;
    if (!ukur()) return; waktu += dt; pose(waktu, dt); r.render(adegan, kamera);
  }
  let seret = null, geser = 0;
  kanvas.addEventListener('pointerdown', e => { seret = { x: e.clientX, a: tujuan }; geser = 0; kanvas.setPointerCapture(e.pointerId); });
  kanvas.addEventListener('pointermove', e => { if (seret) { geser = Math.max(geser, Math.abs(e.clientX - seret.x)); tujuan = seret.a + (e.clientX - seret.x) * 0.012; } });
  const lepas = e => { if (seret && geser < 6 && e.type === 'pointerup') { loncat = 1; kanvas.dispatchEvent(new CustomEvent('sentuh')); } seret = null; };
  kanvas.addEventListener('pointerup', lepas); kanvas.addEventListener('pointercancel', lepas);
  requestAnimationFrame(gambar);
  return {
    suasana(s) { if (SUASANA[s]) kini = s; }, loncat() { loncat = 1; },
    ganti(j) { adegan.remove(t.g); t.g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); t = tokoh(j); adegan.add(t.g); },
    maju(d) { for (let i = 0; i < d * 30; i++) { waktu += 1 / 30; pose(waktu, 1 / 30); } if (ukur()) r.render(adegan, kamera); },
    buang() { mati = true; r.dispose(); }
  };
};
