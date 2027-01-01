"use strict";
/* Rekam lari dengan GPS: peta langsung, garis rute, jarak, waktu, pace, jeda, ringkasan per km, dan gambar untuk dibagikan.
   Rute hanya disimpan di perangkat ini. Yang dikirim ke panitia cuma jarak dan lamanya. */
const LR = { ctx: null, st: 'diam', seg: [], dist: 0, ms: 0, sejak: 0, splits: [], tLama: 0, last: null, tolak: 0, jendela: [], sinyal: 'cari', posisi: null,
  wid: null, wl: null, jam: null, peta: null, garis: [], titik: null, ikut: true, simpanPada: 0, foto: null, hapus: 0, sembunyi: 0, putus: 0, tahan: null };

function jarakM(a, b) {
  const r = Math.PI / 180, x = Math.sin((b.la - a.la) * r / 2) ** 2 + Math.cos(a.la * r) * Math.cos(b.la * r) * Math.sin((b.lo - a.lo) * r / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(x));
}
const lrAktif = () => LR.ms + (LR.st === 'rekam' ? Date.now() - LR.sejak : 0);
const lrKm = m => (m / 1000).toFixed(2).replace('.', ',');
function lrJam(ms) {
  const s = Math.floor(ms / 1000), j = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, d = String(s % 60).padStart(2, '0');
  return j ? `${j}:${String(m).padStart(2, '0')}:${d}` : `${m}:${d}`;
}
const lrPace = (ms, m) => { if (m < 30 || ms <= 0) return '–'; const s = Math.round(ms / m); return s > 3599 ? '–' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const lrLama = ms => { const s = Math.floor(ms / 1000), j = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return j ? `${j}j ${m}m` : `${m}m ${s % 60}s`; };

/* ---------- simpan di perangkat ---------- */
const lrKunci = id => `sls_lari_${id}`;
const lrCocok = c => !!c && !!S.d && !!S.am && c.id === S.d.me.id && c.kunci === S.am.kunci && c.form === S.am.form && c.contoh === !!S.am.contoh;
function lrKosongkan() { Object.assign(LR, { st: 'diam', seg: [], dist: 0, ms: 0, sejak: 0, splits: [], tLama: 0, last: null, tolak: 0, jendela: [], foto: null, hapus: 0, sembunyi: 0, putus: 0 }); }
function lrMuat() {
  if ($('#lari') || lrCocok(LR.ctx)) return;
  lrKosongkan();
  LR.ctx = { id: S.d.me.id, kunci: S.am.kunci, form: S.am.form, contoh: !!S.am.contoh };
  if (LR.ctx.contoh) return;
  try {
    const x = JSON.parse(simpan(lrKunci(S.d.me.id)) || 'null');
    if (x && x.kunci === S.am.kunci && x.form === S.am.form) Object.assign(LR, { st: x.st === 'selesai' ? 'selesai' : 'jeda', seg: x.seg, dist: x.dist, ms: x.ms, splits: x.splits, tLama: x.ms, putus: x.putus || 0 });
  } catch (e) { /* rekaman rusak diabaikan */ }
}
function lrSimpan() {
  LR.simpanPada = Date.now();
  if (!LR.ctx || LR.ctx.contoh || LR.st === 'diam') return;
  simpan(lrKunci(LR.ctx.id), JSON.stringify({ kunci: LR.ctx.kunci, form: LR.ctx.form, st: LR.st, seg: LR.seg, dist: LR.dist, ms: lrAktif(), splits: LR.splits, putus: LR.putus }));
}
// tombol di dalam kartu "Lari atau Jalan Kaki"
function lariRingkas() {
  lrMuat();
  const ada = LR.st !== 'diam' && LR.dist > 0;
  const label = !ada ? 'Rekam Lari' : LR.st === 'selesai' ? `Lihat Rute · ${lrKm(LR.dist)} km` : `Lanjutkan Lari · ${lrKm(LR.dist)} km`;
  return `<div class="am-alat"><button type="button" class="btn fill lr-buka" data-a="am-lari">${label}</button></div><p class="hint">Peta dan garis rute. Bisa juga diisi manual.</p>`;
}

/* ---------- GPS ---------- */
function lrPosisi(p) {
  const c = p.coords;
  LR.posisi = [c.latitude, c.longitude];
  LR.sinyal = c.accuracy > 35 ? 'lemah' : 'bagus';
  lrTitik();
  if (LR.st !== 'rekam' || c.accuracy > 35) return lrSegarkan();
  const baru = { la: c.latitude, lo: c.longitude, t: p.timestamp }, ttk = [+c.latitude.toFixed(6), +c.longitude.toFixed(6)];
  if (!LR.last) { LR.last = baru; LR.seg.push([ttk]); return lrSegarkan(); }
  const d = jarakM(LR.last, baru), dt = (baru.t - LR.last.t) / 1000;
  if (d < 4) return lrSegarkan(); // goyangan GPS saat diam
  if (dt > 0 && d / dt > 8) { // loncatan atau naik kendaraan: tidak dihitung
    if (++LR.tolak >= 3) { LR.last = baru; LR.tolak = 0; LR.seg.push([ttk]); }
    return lrSegarkan();
  }
  const lama = LR.dist, t = lrAktif();
  LR.tolak = 0; LR.dist += d; LR.last = baru; LR.seg[LR.seg.length - 1].push(ttk);
  while (LR.dist >= (LR.splits.length + 1) * 1000) {
    const batas = (LR.splits.length + 1) * 1000;
    LR.splits.push(Math.round(LR.tLama + (t - LR.tLama) * (batas - lama) / d));
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  }
  LR.tLama = t;
  LR.jendela.push([t, LR.dist]);
  lrGaris();
  if (Date.now() - LR.simpanPada > 5000) lrSimpan();
  lrSegarkan();
}
function lrGps(hidup) {
  if (!hidup) { if (LR.wid !== null) navigator.geolocation.clearWatch(LR.wid); LR.wid = null; return; }
  if (LR.wid !== null) return;
  if (!navigator.geolocation) { LR.sinyal = 'tidak'; return; }
  LR.sinyal = 'cari';
  LR.wid = navigator.geolocation.watchPosition(lrPosisi, e => {
    LR.sinyal = e.code === 1 ? 'ditolak' : 'cari';
    if (e.code !== 1) return lrSegarkan();
    if (LR.st === 'rekam') lrJeda();
    lrGps(false);
    // belum sempat merekam apa pun: kembali ke tombol Mulai, bukan Lanjut/Selesai
    if (!LR.dist && LR.st === 'jeda') { LR.st = 'diam'; LR.ms = 0; if (!LR.ctx.contoh) simpan(lrKunci(LR.ctx.id), null); }
    lrPanel();
  }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 30000 });
}
async function lrLayar(nyala) {
  if (!nyala) { if (LR.wl) LR.wl.release().catch(() => {}); LR.wl = null; return; }
  try { LR.wl = navigator.wakeLock ? await navigator.wakeLock.request('screen') : null; } catch (e) { LR.wl = null; }
}
function lrMulai() {
  if (LR.sinyal === 'ditolak') lrGps(false);
  lrGps(true);
  LR.st = 'rekam'; LR.sejak = Date.now(); LR.last = null; LR.tolak = 0; LR.jendela = []; LR.tLama = LR.ms; LR.ikut = true;
  lrLayar(true); lrPanel(); lrPusat();
}
function lrJeda() {
  if (LR.st !== 'rekam') return;
  LR.ms = lrAktif(); LR.st = 'jeda'; LR.last = null; LR.jendela = []; LR.sembunyi = 0;
  lrSaku(false); lrLayar(false); lrSimpan(); lrPanel();
}
function lrSelesai() {
  lrJeda(); LR.st = 'selesai'; lrSimpan(); lrGps(false); lrPanel(); lrSemua();
}

/* ---------- mode kantong ---------- */
// Browser berhenti membaca GPS begitu layar dikunci. Jadi layarnya dibuat hitam dan sentuhan dikunci, tapi tetap hidup.
const lrPutus = () => LR.putus ? `GPS sempat terputus ${lrLama(LR.putus)} karena layar mati atau pindah aplikasi. Jarak di bagian itu tidak utuh.` : '';
function lrSaku(buka) {
  const ov = $('#lari'), h = $('#lr-saku'); if (!ov || !h || h.hidden !== buka) return;
  h.hidden = !buka;
  clearTimeout(LR.tahan);
  if (buka) {
    h.focus(); lrSegarkan();
    if (ov.requestFullscreen) ov.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
  } else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}
function lrTahan(tekan) {
  const b = $('#lr-saku-buka'); if (!b) return;
  clearTimeout(LR.tahan); b.classList.toggle('tahan', tekan);
  if (tekan) LR.tahan = setTimeout(() => { b.classList.remove('tahan'); lrSaku(false); }, 1200);
}
// kembali dari layar mati: catat lamanya, lalu sambungkan ulang GPS (sebagian HP tidak menyambung sendiri)
function lrKembali() {
  const lama = LR.sembunyi ? Date.now() - LR.sembunyi : 0;
  LR.sembunyi = 0;
  lrLayar(true);
  if (lama < 8000) return;
  LR.putus += lama; LR.jendela = [];
  lrGps(false); lrGps(true); lrSimpan(); lrPanel();
}

/* ---------- peta ---------- */
let lrPustaka;
function lrMuatPeta() {
  return lrPustaka || (lrPustaka = new Promise((ok, gagal) => {
    if (window.L) return ok();
    document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'peta/leaflet.css' }));
    document.head.appendChild(Object.assign(document.createElement('script'), { src: 'peta/leaflet.js', onload: ok, onerror: () => { lrPustaka = null; gagal(); } }));
  }));
}
async function lrBuatPeta() {
  try { await lrMuatPeta(); } catch (e) { const el = $('#lr-map'); if (el) el.innerHTML = '<p class="lr-tanpa">Peta belum bisa dimuat. Rekaman tetap berjalan.</p>'; return; }
  const el = $('#lr-map'); if (!el || LR.peta) return;
  LR.peta = L.map(el, { zoomControl: false }).setView(LR.posisi || [-0.9471, 100.4172], LR.posisi ? 17 : 13);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap contributors' }).addTo(LR.peta);
  LR.garis = [L.polyline([], { color: '#fff', weight: 10, opacity: .95 }).addTo(LR.peta), L.polyline([], { color: '#fc5a14', weight: 6, opacity: 1 }).addTo(LR.peta)];
  LR.peta.on('dragstart', () => { LR.ikut = false; const b = $('#lari [data-l=ikut]'); if (b) b.hidden = false; });
  lrGaris(); lrTitik();
  if (LR.st === 'selesai') lrSemua();
}
function lrGaris() { LR.garis.forEach(g => g.setLatLngs(LR.seg)); }
function lrTitik() {
  if (!LR.peta || !LR.posisi || LR.st === 'selesai') return;
  if (!LR.titik) { LR.titik = L.circleMarker(LR.posisi, { radius: 9, color: '#fff', weight: 3, fillColor: '#1a73e8', fillOpacity: 1 }).addTo(LR.peta); LR.peta.setView(LR.posisi, 17); }
  LR.titik.setLatLng(LR.posisi);
  if (LR.ikut) LR.peta.panTo(LR.posisi, { animate: false });
}
function lrPusat() {
  LR.ikut = true; const b = $('#lari [data-l=ikut]'); if (b) b.hidden = true;
  if (LR.peta && LR.posisi) LR.peta.setView(LR.posisi, Math.max(LR.peta.getZoom(), 17), { animate: false });
}
// ringkasan: seluruh rute kelihatan, dengan titik awal dan akhir
function lrSemua() {
  if (!LR.peta) return;
  if (LR.titik) { LR.titik.remove(); LR.titik = null; }
  const semua = LR.seg.flat(); if (!semua.length) return;
  LR.peta.invalidateSize();
  [[semua[0], '#1f9d4c'], [semua[semua.length - 1], '#22100e']].forEach(([x, w]) => L.circleMarker(x, { radius: 8, color: '#fff', weight: 3, fillColor: w, fillOpacity: 1 }).addTo(LR.peta));
  LR.peta.fitBounds(L.latLngBounds(semua), { padding: [30, 30], maxZoom: 17, animate: false });
}

/* ---------- layar ---------- */
const lrIzin = () => /iPhone|iPad|iPod/.test(navigator.userAgent)
  ? 'Nyalakan Layanan Lokasi di Pengaturan > Privasi & Keamanan, izinkan untuk Safari, lalu muat ulang.'
  : 'Nyalakan GPS HP, ketuk ikon di kiri alamat web, pilih Izin > Lokasi > Izinkan, lalu muat ulang.';
function lrTarget() {
  const q = S.am && S.am.butir.find(x => x.id === 'lari'); if (!q) return null;
  const km = targetDari(q, S.am.jawab) || 0;
  return km ? { km, menit: q.batas ? q.batas.v : 0 } : null;
}
const lrAngka = (judul, id, isi, besar) => `<div${besar ? ' class="besar"' : ''}><small>${judul}</small><b id="${id}">${isi}</b></div>`;
function lrBagianKm() {
  const baris = LR.splits.map((t, i) => ({ nama: String(i + 1), ms: t - (i ? LR.splits[i - 1] : 0), m: 1000 }));
  const sisa = LR.dist - LR.splits.length * 1000;
  if (sisa >= 50) baris.push({ nama: lrKm(sisa), ms: LR.ms - (LR.splits.length ? LR.splits[LR.splits.length - 1] : 0), m: sisa });
  if (!baris.length) return '';
  const cepat = Math.min(...baris.map(b => b.ms / b.m));
  return `<table class="lr-km"><thead><tr><th>Km</th><th>Pace</th><th></th></tr></thead><tbody>${baris.map(b => `<tr><td>${b.nama}</td><td>${lrPace(b.ms, b.m)}</td><td><i style="width:${Math.round(cepat / (b.ms / b.m) * 100) || 0}%"></i></td></tr>`).join('')}</tbody></table>`;
}
function lrPanel() {
  const ov = $('#lari'), p = $('#lr-panel'); if (!ov || !p) return;
  ov.classList.toggle('selesai', LR.st === 'selesai');
  const t = lrTarget();
  if (LR.st === 'selesai') {
    p.innerHTML = `<div class="lr-angka">${lrAngka('Jarak (km)', 'lr-jarak', lrKm(LR.dist), true)}${lrAngka('Waktu', 'lr-waktu', lrJam(LR.ms))}${lrAngka('Pace /km', 'lr-pace', lrPace(LR.ms, LR.dist))}</div>
      ${t ? `<p class="lr-hasil${LR.dist >= t.km * 1000 && (!t.menit || LR.ms <= t.menit * 60000) ? ' ok' : ''}">${LR.dist < t.km * 1000 ? `Kurang ${lrKm(t.km * 1000 - LR.dist)} km dari target` : t.menit && LR.ms > t.menit * 60000 ? `Jarak tercapai, lewat ${t.menit} menit` : '✓ Sesuai target'}</p>` : ''}
      ${LR.putus ? `<p class="lr-putus">${lrPutus()}</p>` : ''}
      ${lrBagianKm()}
      <div class="lr-tombol"><button type="button" class="btn fill" data-l="pakai">Pakai Hasilnya</button><button type="button" class="btn" data-l="gambar">Buat Gambar</button></div>
      <button type="button" class="lr-ulang" data-l="ulang">Rekam Ulang</button>`;
  } else {
    p.innerHTML = `<div class="lr-angka">${lrAngka('Waktu', 'lr-waktu', lrJam(lrAktif()))}${lrAngka('Jarak (km)', 'lr-jarak', lrKm(LR.dist), true)}${lrAngka('Pace /km', 'lr-pace', '–')}</div>
      ${t ? `<div class="lr-target"><small>Target ${String(t.km).replace('.', ',')} km${t.menit ? ` dalam ${t.menit} menit` : ''}</small><span><i id="lr-bar"></i></span></div>` : ''}
      <div class="lr-tombol">${LR.st === 'rekam' ? '<button type="button" class="lr-bulat" data-l="jeda">Jeda</button><button type="button" class="lr-bulat gelap" data-l="saku">Mode<br>Kantong</button>'
        : LR.st === 'jeda' ? '<button type="button" class="lr-bulat" data-l="mulai">Lanjut</button><button type="button" class="lr-bulat gelap" data-l="selesai">Selesai</button>'
          : '<button type="button" class="lr-bulat" data-l="mulai">Mulai</button>'}</div>
      <p class="lr-cat${LR.sinyal === 'ditolak' ? ' tolak' : ''}">${LR.sinyal === 'ditolak' ? `<b>Lokasi belum diizinkan.</b> ${lrIzin()}` : LR.st === 'jeda' ? 'Dijeda. Waktu dan jarak tidak dihitung.' : LR.st === 'diam' ? 'Tombol Mode Kantong muncul setelah tekan Mulai.' : 'Sebelum masuk kantong, tekan Mode Kantong. Jangan tekan tombol daya.'}</p>
      ${LR.putus ? `<p class="lr-putus">${lrPutus()}</p>` : ''}`;
  }
  lrSegarkan();
  if (LR.peta) LR.peta.invalidateSize();
}
function lrSegarkan() {
  const s = $('#lr-sinyal'); if (!s) return;
  s.textContent = { cari: 'Mencari GPS...', bagus: 'GPS bagus', lemah: 'GPS lemah', ditolak: 'Lokasi ditolak', tidak: 'GPS tidak ada' }[LR.sinyal];
  s.className = LR.sinyal;
  s.hidden = LR.st === 'selesai';
  if (LR.st === 'selesai') return;
  if ($('#lr-saku') && !$('#lr-saku').hidden) {
    $('#lr-saku-jarak').textContent = lrKm(LR.dist); $('#lr-saku-waktu').textContent = lrJam(lrAktif());
    $('#lr-saku-cat').textContent = LR.sinyal === 'bagus' ? lrPutus() : 'Sinyal GPS lemah';
  }
  const ms = lrAktif(); while (LR.jendela.length > 2 && ms - LR.jendela[0][0] > 30000) LR.jendela.shift();
  const a = LR.jendela[0], b = LR.jendela[LR.jendela.length - 1];
  const kini = LR.st === 'rekam' && a && b && b[0] - a[0] > 8000 && ms - b[0] < 15000 ? lrPace(b[0] - a[0], b[1] - a[1]) : lrPace(ms, LR.dist);
  $('#lr-waktu').textContent = lrJam(ms); $('#lr-jarak').textContent = lrKm(LR.dist); $('#lr-pace').textContent = kini;
  const bar = $('#lr-bar'), t = lrTarget(); if (bar && t) bar.style.width = Math.min(100, LR.dist / t.km / 10) + '%';
}
function lariBuka() {
  if ($('#lari') || !S.am) return;
  lrMuat();
  const ov = Object.assign(document.createElement('div'), { id: 'lari' });
  ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Rekam Lari');
  ov.innerHTML = `<header><button type="button" data-l="tutup" aria-label="Tutup">✕</button><b>Rekam Lari${LR.ctx.contoh ? ' (Contoh)' : ''}</b><span id="lr-sinyal"></span></header>
    <div class="lr-peta"><div id="lr-map"></div><button type="button" class="lr-ikut" data-l="ikut" hidden>Ikuti Saya</button></div>
    <div id="lr-panel"></div><div id="lr-gambar" hidden></div>
    <div id="lr-saku" tabindex="-1" hidden><div><b id="lr-saku-jarak">0,00</b><small>km</small><span id="lr-saku-waktu">0:00</span></div>
      <p id="lr-saku-cat"></p><button type="button" id="lr-saku-buka">Tahan untuk Membuka</button></div>`;
  document.body.appendChild(ov); document.documentElement.classList.add('lr-kunci');
  history.pushState({ lari: 1 }, '');
  LR.ikut = true; lrPanel(); lrBuatPeta();
  if (LR.st !== 'selesai') lrGps(true);
  clearInterval(LR.jam);
  LR.jam = setInterval(() => { if (!S.d || !LR.ctx || S.d.me.id !== LR.ctx.id) return lariTutup(); if (LR.st === 'rekam') lrSegarkan(); }, 500);
}
function lariTutup() {
  const ov = $('#lari'); if (!ov) return;
  clearTimeout(LR.tahan); lrJeda(); lrSimpan(); lrGps(false); lrLayar(false); clearInterval(LR.jam);
  if (LR.peta) LR.peta.remove();
  Object.assign(LR, { peta: null, garis: [], titik: null, posisi: null, foto: null });
  ov.remove(); document.documentElement.classList.remove('lr-kunci');
  if (history.state && history.state.lari) history.back();
}

/* ---------- gambar untuk dibagikan ---------- */
function lrKanvas() {
  const k = $('#lr-kanvas'); if (!k) return;
  const g = k.getContext('2d'), W = k.width, H = k.height, f = LR.foto;
  g.clearRect(0, 0, W, H);
  if (f) {
    const s = Math.max(W / f.naturalWidth, H / f.naturalHeight), w = f.naturalWidth * s, h = f.naturalHeight * s;
    g.drawImage(f, (W - w) / 2, (H - h) / 2, w, h); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 0, W, H);
  }
  g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 18;
  const tulis = (s, y, px, tebal) => { g.font = `${tebal} ${px}px Poppins, system-ui, sans-serif`; g.fillText(s, W / 2, y); };
  [['Jarak', `${lrKm(LR.dist)} km`], ['Pace', `${lrPace(LR.ms, LR.dist)} /km`], ['Waktu', lrLama(LR.ms)]].forEach(([j, v], i) => { tulis(j, 260 + i * 230, 44, 600); tulis(v, 385 + i * 230, 112, 800); });
  const semua = LR.seg.flat();
  if (semua.length > 1) {
    const kos = Math.cos(semua[0][0] * Math.PI / 180), xs = semua.map(p => p[1] * kos), ys = semua.map(p => p[0]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), LB = 620, TG = 640, ATAS = 920;
    const s = Math.min(LB / (x1 - x0 || 1e-9), TG / (y1 - y0 || 1e-9)), dx = (W - (x1 - x0) * s) / 2, dy = ATAS + (TG - (y1 - y0) * s) / 2;
    g.strokeStyle = '#fc5a14'; g.lineWidth = 16; g.lineJoin = g.lineCap = 'round';
    LR.seg.forEach(seg => { g.beginPath(); seg.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](dx + (p[1] * kos - x0) * s, dy + (y1 - p[0]) * s)); g.stroke(); });
  }
  tulis('SLS 2027', 1720, 92, 800); tulis('LMD Chapter Padang', 1790, 40, 600);
  g.shadowBlur = 0;
}
function lrHalamanGambar(buka) {
  const ov = $('#lari'), h = $('#lr-gambar'); if (!ov || !h) return;
  ov.classList.toggle('gambar', buka); h.hidden = !buka;
  if (!buka) { h.innerHTML = ''; if (LR.peta) LR.peta.invalidateSize(); return; }
  h.innerHTML = `<canvas id="lr-kanvas" width="1080" height="1920" role="img" aria-label="Gambar hasil lari"></canvas>
    <div class="lr-tombol"><label class="btn fill">Pilih Foto<input type="file" accept="image/*" id="lr-foto" hidden></label><button type="button" class="btn gold" data-l="bagikan">Bagikan</button><button type="button" class="btn" data-l="kembali">Kembali</button></div>
    <p class="lr-cat">Fotomu tidak diunggah ke mana pun. Tanpa foto, latarnya transparan.</p>`;
  lrKanvas();
  if (document.fonts) Promise.all([document.fonts.load('800 100px Poppins'), document.fonts.load('600 40px Poppins')]).then(lrKanvas, () => {});
}
function lrBagikan() {
  const k = $('#lr-kanvas'); if (!k) return;
  k.toBlob(b => {
    if (!b) return toast('Gambar gagal dibuat.');
    const f = new File([b], 'Lari SLS 2027.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(e => { if (e.name !== 'AbortError') simpanBerkas(b, f.name); });
    else simpanBerkas(b, f.name);
  }, 'image/png');
}
function lrPakai() {
  if (!lrCocok(LR.ctx) || S.am.tutup) return toast('Batas pengisian hari itu sudah lewat.');
  catatAm('lari', (LR.dist / 1000).toFixed(2));
  catatAm('menit', (LR.ms / 60000).toFixed(1));
  lariTutup(); render(); toast('Jarak dan waktu sudah diisi. Jangan lupa dikirim.');
}

document.addEventListener('click', e => {
  if (e.target.closest('[data-a="am-lari"]')) return lariBuka();
  const b = e.target.closest('#lari [data-l]'); if (!b) return;
  const l = b.dataset.l;
  if (l === 'tutup') { lariTutup(); return render(); }
  if (l === 'ikut') return lrPusat();
  if (l === 'mulai') return lrMulai();
  if (l === 'jeda') return lrJeda();
  if (l === 'saku') return lrSaku(true);
  if (l === 'selesai') return lrSelesai();
  if (l === 'pakai') return lrPakai();
  if (l === 'gambar') return lrHalamanGambar(true);
  if (l === 'kembali') return lrHalamanGambar(false);
  if (l === 'bagikan') return lrBagikan();
  if (l === 'ulang') {
    // ketuk dua kali supaya rute tidak terhapus karena salah sentuh
    if (Date.now() - LR.hapus > 3000) { LR.hapus = Date.now(); b.textContent = 'Ketuk lagi untuk menghapus rute ini'; return; }
    if (!LR.ctx.contoh) simpan(lrKunci(LR.ctx.id), null);
    // layar tetap terbuka: rute dikosongkan lalu peta dibuat ulang
    lrKosongkan(); if (LR.peta) LR.peta.remove();
    Object.assign(LR, { peta: null, garis: [], titik: null, ikut: true });
    lrPanel(); lrBuatPeta(); lrGps(true);
  }
});
document.addEventListener('change', e => {
  if (e.target.id !== 'lr-foto' || !e.target.files[0]) return;
  const url = URL.createObjectURL(e.target.files[0]), img = new Image();
  img.onload = () => { LR.foto = img; lrKanvas(); URL.revokeObjectURL(url); };
  img.onerror = () => { URL.revokeObjectURL(url); toast('Foto itu tidak bisa dibuka. Pilih foto lain.'); };
  img.src = url;
});
addEventListener('popstate', () => {
  if (!$('#lari') || history.state && history.state.lari) return;
  // gesekan "kembali" tidak sengaja dari dalam kantong tidak boleh menghentikan rekaman
  if ($('#lr-saku') && !$('#lr-saku').hidden) return history.pushState({ lari: 1 }, '');
  lariTutup(); render();
});
['pointerdown', 'pointerup', 'pointercancel', 'pointerout'].forEach(j => document.addEventListener(j, e => { if (e.target.id === 'lr-saku-buka') lrTahan(j === 'pointerdown'); }));
document.addEventListener('keydown', e => { if (e.key === 'Escape') lrSaku(false); });
document.addEventListener('contextmenu', e => { if (e.target.closest('#lr-saku')) e.preventDefault(); });
document.addEventListener('visibilitychange', () => {
  if (!$('#lari')) return;
  if (document.visibilityState === 'hidden') { if (LR.st === 'rekam') LR.sembunyi = Date.now(); lrSimpan(); } else if (LR.st === 'rekam') lrKembali();
});
