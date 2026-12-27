"use strict";
/* Ibadah: waktu salat seluruh kabupaten/kota, arah kiblat, dzikir pagi petang, dan musik.
   Waktu salat dan kiblat dihitung di perangkat. */

/* ---------- waktu salat (kriteria Kemenag RI: Subuh -20, Isya -18, ihtiyat 2 menit) ---------- */
const rd = Math.PI / 180, sinD = x => Math.sin(x * rd), cosD = x => Math.cos(x * rd), tanD = x => Math.tan(x * rd);
const lipat = (a, b) => a - b * Math.floor(a / b);
function matahari(jd) {
  const D = jd - 2451545, g = lipat(357.529 + 0.98560028 * D, 360), q = lipat(280.459 + 0.98564736 * D, 360);
  const L = lipat(q + 1.915 * sinD(g) + 0.02 * sinD(2 * g), 360), e = 23.439 - 0.00000036 * D;
  return { dek: Math.asin(sinD(e) * sinD(L)) / rd, eq: q / 15 - lipat(Math.atan2(cosD(e) * sinD(L), cosD(L)) / rd / 15, 24) };
}
// hasil dalam menit sejak 00.00 waktu setempat
function waktuSalat(iso, lat, lng, tz) {
  const jd = Date.parse(iso + 'T00:00:00Z') / 864e5 + 2440587.5 - lng / 360;
  const tengah = t => lipat(12 - matahari(jd + t / 24).eq, 24);
  const sudut = (a, t) => { const d = matahari(jd + t / 24).dek; return Math.acos((-sinD(a) - sinD(d) * sinD(lat)) / (cosD(d) * cosD(lat))) / rd / 15; };
  let T = { subuh: 5, terbit: 6, dzuhur: 12, ashar: 15, maghrib: 18, isya: 19 };
  for (let i = 0; i < 2; i++) {
    const dA = matahari(jd + T.ashar / 24).dek, tinggi = Math.atan(1 / (1 + tanD(Math.abs(lat - dA)))) / rd;
    T = { subuh: tengah(T.subuh) - sudut(20, T.subuh), terbit: tengah(T.terbit) - sudut(0.833, T.terbit), dzuhur: tengah(T.dzuhur), ashar: tengah(T.ashar) + sudut(-tinggi, T.ashar), maghrib: tengah(T.maghrib) + sudut(0.833, T.maghrib), isya: tengah(T.isya) + sudut(18, T.isya) };
  }
  const o = {};
  for (const k in T) { const m = (T[k] + tz - lng / 15) * 60; o[k] = k === 'terbit' ? Math.floor(m) - 3 : Math.ceil(m - 1e-9) + 2; }
  o.imsak = o.subuh - 10;
  return o;
}
const URUT_SALAT = [['imsak', 'Imsak'], ['subuh', 'Subuh'], ['terbit', 'Terbit'], ['dzuhur', 'Dzuhur'], ['ashar', 'Ashar'], ['maghrib', 'Maghrib'], ['isya', 'Isya']];
const LIMA = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'];
const ZONA = { 7: 'WIB', 8: 'WITA', 9: 'WIT' };
const jamMenit = m => { m = lipat(m, 1440); return `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`; };
const isoZona = (ms, tz) => new Date(ms + tz * 3600e3).toISOString().slice(0, 10);

const IB = { sub: 'salat', wil: null, geser: 0, dz: '', set: 'hadits', data: null, arah: null, memuat: false, gps: null };
async function muatWilayah() {
  if (IB.wil || IB.memuat) return;
  IB.memuat = true;
  try { IB.wil = (await (await fetch('data/wilayah.json')).json()).prov; } catch (e) { toast('Daftar kota gagal dimuat.'); }
  IB.memuat = false;
  if (IB.wil && S.d) render();
}
// Kota terpilih disimpan di perangkat beserta koordinatnya, jadi beranda tidak perlu memuat daftar kota.
function kotaku() {
  try { const k = JSON.parse(simpan('sls_kota') || 'null'); if (k && k.lat !== undefined) return k; } catch (e) { /* pakai bawaan */ }
  return { id: '13.71', n: 'Kota Padang', p: 'Sumatera Barat', lat: -0.8759, lng: 100.3873, tz: 7 };
}
function salatBerikut() {
  const k = kotaku(), t = Date.now();
  for (let h = 0; h < 2; h++) {
    const iso = isoZona(t + h * 864e5, k.tz), w = waktuSalat(iso, k.lat, k.lng, k.tz), nol = Date.parse(iso + 'T00:00:00Z') - k.tz * 3600e3;
    for (const s of LIMA) if (nol + w[s] * 6e4 > t) return { id: s, nama: URUT_SALAT.find(x => x[0] === s)[1], jam: jamMenit(w[s]), ms: nol + w[s] * 6e4, k };
  }
}
const sisaTeksSalat = ms => { const m = Math.max(0, Math.ceil((ms - Date.now()) / 6e4)); return m >= 60 ? `${Math.floor(m / 60)} jam ${m % 60} menit lagi` : `${m} menit lagi`; };
function vSalat() {
  const k = kotaku(), iso = isoZona(Date.now() + IB.geser * 864e5, k.tz), w = waktuSalat(iso, k.lat, k.lng, k.tz), b = salatBerikut();
  const prov = IB.wil && IB.wil.find(p => p[0] === (IB.prov || k.p));
  if (!IB.wil) setTimeout(muatWilayah);
  return `<div class="ds-dua"><section class="ds-card"><div class="ds-judul"><h3>${esc(k.n)}</h3><small>${esc(k.p)} · ${ZONA[k.tz]}</small></div>
    <div class="ib-hari"><button class="btn sm" data-ib="hari" data-v="-1" aria-label="Hari sebelumnya">‹</button><b>${tgl(iso)}</b><button class="btn sm" data-ib="hari" data-v="1" aria-label="Hari berikutnya">›</button></div>
    ${URUT_SALAT.map(([id, n]) => `<div class="ib-baris${LIMA.includes(id) ? '' : ' kecil'}${!IB.geser && b.id === id && iso === isoZona(b.ms, k.tz) ? ' kini' : ''}"><span>${n}</span><b>${jamMenit(w[id])}</b></div>`).join('')}
    <p class="hint">Perhitungan memakai kriteria Kemenag RI. Utamakan jadwal masjid setempat.</p></section>
  <div class="ds-tumpuk"><section class="ds-card ds-gelap"><small>Salat Berikutnya</small><h3>${b.nama} ${b.jam}</h3><p id="ib-sisa">${sisaTeksSalat(b.ms)}</p></section>
    <section class="ds-card isian"><h3>Ganti Kota</h3>${IB.wil ? `<label>Provinsi<select id="ib-prov">${IB.wil.map(p => `<option${p === prov ? ' selected' : ''}>${esc(p[0])}</option>`).join('')}</select></label>
      <label>Kabupaten / Kota<select id="ib-kota">${prov && prov[0] !== k.p ? '<option value="">Pilih</option>' : ''}${(prov ? prov[2] : []).map(x => `<option value="${x[0]}"${x[0] === k.id ? ' selected' : ''}>${esc(x[1])}</option>`).join('')}</select></label>` : '<p class="hint">Memuat daftar kota...</p>'}
      <button class="btn sm" data-ib="lokasi">Pakai Lokasiku</button></section></div></div>`;
}

/* ---------- kiblat ---------- */
const KAKBAH = [21.42248, 39.82621];
function arahKiblat(lat, lng) {
  const d = KAKBAH[1] - lng;
  return lipat(Math.atan2(sinD(d), cosD(lat) * tanD(KAKBAH[0]) - sinD(lat) * cosD(d)) / rd, 360);
}
function vKiblat() {
  const k = kotaku(), a = arahKiblat(k.lat, k.lng), h = IB.arah;
  return `<div class="ds-dua"><section class="ds-card ds-tengah"><h3>${esc(k.n)}</h3>
    <div class="kb-dial" id="kb-dial" style="transform:rotate(${h === null ? 0 : -h}deg)"><i>U</i><i>T</i><i>S</i><i>B</i><span style="transform:rotate(${a}deg)"><b></b></span></div>
    <p class="kb-angka"><b>${a.toFixed(1)}°</b> dari utara, searah jarum jam</p><p id="kb-pesan" class="hint">${h === null ? 'Panah menunjuk kiblat kalau U menghadap utara.' : ''}</p>
    ${h === null ? '<button class="btn fill" data-ib="kompas">Nyalakan Kompas</button>' : ''}</section>
  <section class="ds-card"><h3>Rujukan</h3><p>Fatwa MUI Nomor 5 Tahun 2010: kiblat umat Islam Indonesia menghadap barat laut, dengan posisi yang berbeda menurut letak daerahnya.</p>
    <p style="margin-top:8px"><a href="https://fatwamui.com/storage/63/5.-Fatwa-Arah-Kiblatttt.pdf" target="_blank" rel="noopener">Baca fatwanya</a></p>
    <p class="hint">Jauhkan HP dari magnet dan logam. Putar HP membentuk angka 8 kalau arahnya meleset.</p><button class="btn sm" data-ib="lokasi">Pakai Lokasiku</button></section></div>`;
}
let kompasNyala = false;
function gerakKompas(e) {
  let h = null;
  if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
  else if (e.absolute && e.alpha !== null) h = 360 - e.alpha;
  if (h === null) return;
  h = lipat(h + ((screen.orientation && screen.orientation.angle) || 0), 360);
  const baru = IB.arah === null; IB.arah = h;
  if (S.tab !== 'ibadah' || IB.sub !== 'kiblat') return;
  if (baru) return render();
  const d = $('#kb-dial'), p = $('#kb-pesan'), k = kotaku(), beda = Math.abs(lipat(arahKiblat(k.lat, k.lng) - h + 180, 360) - 180);
  if (d) { d.style.transform = `rotate(${-h}deg)`; d.classList.toggle('pas', beda < 4); }
  if (p) p.textContent = beda < 4 ? 'Sudah menghadap kiblat.' : 'Putar badan sampai panah lurus ke atas.';
}
async function nyalakanKompas() {
  const D = window.DeviceOrientationEvent;
  if (!D) return toast('Perangkat ini tidak punya kompas.');
  if (D.requestPermission && await D.requestPermission() !== 'granted') return toast('Izin kompas ditolak.');
  if (!kompasNyala) { kompasNyala = true; addEventListener('deviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', gerakKompas); }
  setTimeout(() => { if (IB.arah === null) toast('Kompas tidak terbaca. Pakai sudut derajatnya dengan kompas biasa.'); }, 2500);
}

/* ---------- dzikir ---------- */
async function muatDzikir() {
  if (IB.data || IB.memuatDz) return;
  IB.memuatDz = true;
  try { IB.data = await (await fetch('data/dzikir.json')).json(); } catch (e) { toast('Dzikir gagal dimuat.'); }
  IB.memuatDz = false; if (IB.data && S.tab === 'ibadah') render();
}
const kunciDz = () => `sls_dz_${isoZona(Date.now(), 7)}_${IB.set}_${IB.dz}`;
const hitungDz = () => { try { return JSON.parse(simpan(kunciDz()) || '{}'); } catch (e) { return {}; } };
function vDzikir() {
  if (!IB.dz) { const k = kotaku(), iso = isoZona(Date.now(), k.tz), w = waktuSalat(iso, k.lat, k.lng, k.tz), m = Math.floor((Date.now() + k.tz * 3600e3) % 864e5 / 6e4); IB.dz = m < w.dzuhur ? 'pagi' : 'petang'; }
  if (!IB.data) { setTimeout(muatDzikir); return '<p class="lgnote">Memuat dzikir...</p>'; }
  const list = IB.data[IB.set][IB.dz], c = hitungDz(), latin = simpan('sls_dz_latin') === '1';
  const pil = (n, v, t, kini) => `<button class="chip" aria-pressed="${v === kini}" data-ib="${n}" data-v="${v}">${t}</button>`;
  return `<div class="chips">${pil('dz', 'pagi', 'Pagi', IB.dz)}${pil('dz', 'petang', 'Petang', IB.dz)}${pil('set', 'hadits', 'Dari hadis', IB.set)}${pil('set', 'matsurat', 'Al-Ma\'tsurat', IB.set)}<button class="chip" aria-pressed="${latin}" data-ib="latin">Latin</button></div>
  <p class="hint">${list.filter((x, i) => (c[i] || 0) >= x.r).length} dari ${list.length} selesai</p>
  ${list.map((x, i) => { const n = c[i] || 0, ok = n >= x.r; return `<article class="ds-card dz${ok ? ' ok' : ''}"><h3>${esc(x.t)}</h3><p class="dz-ar" lang="ar" dir="rtl">${esc(x.ar)}</p>${latin && x.lt ? `<p class="dz-lt">${esc(x.lt)}</p>` : ''}<p class="dz-id">${esc(x.id)}</p>
    <div class="baris"><small>${esc(x.src || '')}</small><button class="btn sm${ok ? '' : ' fill'}" data-ib="hitung" data-v="${i}" ${ok ? 'disabled' : ''}>${ok ? '✓ Selesai' : x.r > 1 ? `${n} / ${x.r}` : 'Sudah Dibaca'}</button></div></article>`; }).join('')}
  <p class="hint">Bacaan disusun dari hadis dengan rujukan di tiap bacaan, bukan terbitan MUI.</p>`;
}

/* ---------- musik ---------- */
const LAGU = [['surau', 'Surau'], ['malam', 'Malam di Kampuang'], ['bansi', 'Bansi'], ['rabab', 'Rabab'], ['randai', 'Randai'], ['piriang', 'Piriang'], ['pasa', 'Pasa'], ['batimbo', 'Batimbo'], ['gandang', 'Gandang'], ['gadang', 'Gadang']];
const MU = { a: null, i: -1 };
function putar(i) {
  if (!MU.a) { MU.a = new Audio(); MU.a.volume = 0.7; MU.a.onended = () => putar((MU.i + 1) % LAGU.length); MU.a.onplay = MU.a.onpause = gambarMusik; }
  if (i === MU.i) { if (MU.a.paused) MU.a.play(); else MU.a.pause(); return; }
  MU.i = i; MU.a.src = `musik/${LAGU[i][0]}.mp3`; MU.a.play().catch(() => toast('Musik gagal diputar.')); gambarMusik();
}
function gambarMusik() {
  let e = $('#mu-bar');
  const on = MU.a && MU.i >= 0 && S.d;
  if (!on) { if (e) e.remove(); } else {
    if (!e) { e = document.createElement('div'); e.id = 'mu-bar'; document.body.appendChild(e); }
    e.innerHTML = `<b>${LAGU[MU.i][1]}</b><button data-ib="putar" data-v="${MU.i}">${MU.a.paused ? 'Putar' : 'Jeda'}</button><button data-ib="putar" data-v="${(MU.i + 1) % LAGU.length}">Lanjut</button><button data-ib="stop" aria-label="Tutup musik">×</button>`;
  }
  document.documentElement.classList.toggle('ada-musik', !!on);
  document.querySelectorAll('[data-lagu]').forEach(b => { b.textContent = on && MU.i === Number(b.dataset.lagu) && !MU.a.paused ? 'Jeda' : 'Putar'; });
}
function hentiMusik() { if (MU.a) { MU.a.pause(); MU.i = -1; } gambarMusik(); }
function vMusik() {
  return `<section class="ds-card"><div class="ds-judul"><h3>Musik Minang</h3><small>instrumental, berhenti saat waktu salat masuk</small></div>${LAGU.map(([, n], i) => `<div class="ds-tugas"><span>${n}</span><button class="btn sm" data-ib="putar" data-lagu="${i}" data-v="${i}">${MU.a && MU.i === i && !MU.a.paused ? 'Jeda' : 'Putar'}</button></div>`).join('')}</section>`;
}

function vIbadah() {
  const sub = [['salat', 'Waktu Salat'], ['kiblat', 'Kiblat'], ['dzikir', 'Dzikir'], ['musik', 'Musik']];
  return `<div class="chips">${sub.map(([k, n]) => `<button class="chip" aria-pressed="${k === IB.sub}" data-ib="sub" data-v="${k}">${n}</button>`).join('')}</div>${{ salat: vSalat, kiblat: vKiblat, dzikir: vDzikir, musik: vMusik }[IB.sub]()}`;
}
function simpanKota(k) { simpan('sls_kota', JSON.stringify(k)); IB.prov = ''; render(); }
function lokasiku() {
  if (!navigator.geolocation) return toast('Perangkat ini tidak bisa membaca lokasi.');
  toast('Mencari lokasi...');
  navigator.geolocation.getCurrentPosition(async p => {
    await muatWilayah();
    const la = p.coords.latitude, lo = p.coords.longitude; let b = null;
    (IB.wil || []).forEach(v => v[2].forEach(x => { const d = jarakM({ la, lo }, { la: x[2], lo: x[3] }); if (!b || d < b.d) b = { d, x, v }; }));
    if (!b || b.d > 400000) return toast('Lokasimu di luar daftar kota Indonesia.');
    simpanKota({ id: b.x[0], n: b.x[1], p: b.v[0], lat: la, lng: lo, tz: b.v[1] }); toast('Lokasi dipakai.');
  }, () => toast('Lokasi tidak terbaca. Pilih kota saja.'), { enableHighAccuracy: true, timeout: 15000 });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ib]'); if (!b) return;
  const a = b.dataset.ib, v = b.dataset.v;
  if (a === 'sub') { IB.sub = v; render(); return scrollTo(0, 0); }
  if (a === 'hari') { IB.geser = Math.max(-30, Math.min(365, IB.geser + Number(v))); return render(); }
  if (a === 'lokasi') return lokasiku();
  if (a === 'kompas') return nyalakanKompas().catch(() => toast('Kompas tidak bisa dinyalakan.'));
  if (a === 'dz' || a === 'set') { IB[a] = v; return render(); }
  if (a === 'latin') { simpan('sls_dz_latin', simpan('sls_dz_latin') === '1' ? null : '1'); return render(); }
  if (a === 'hitung') { const c = hitungDz(); c[v] = (c[v] || 0) + 1; simpan(kunciDz(), JSON.stringify(c)); if (navigator.vibrate) navigator.vibrate(15); return render(); }
  if (a === 'putar') return putar(Number(v));
  if (a === 'stop') return hentiMusik();
  if (a === 'buka') { S.tab = 'ibadah'; IB.sub = v || 'salat'; render(); return scrollTo(0, 0); }
});
document.addEventListener('change', e => {
  if (e.target.id === 'ib-prov') { IB.prov = e.target.value; return render(); }
  if (e.target.id === 'ib-kota' && e.target.value) {
    const p = IB.wil.find(x => x[0] === (IB.prov || kotaku().p)), x = p[2].find(k => k[0] === e.target.value);
    simpanKota({ id: x[0], n: x[1], p: p[0], lat: x[2], lng: x[3], tz: p[1] });
  }
});
let salatTerakhir = '';
setInterval(() => {
  if (!S.d) return;
  const b = salatBerikut();
  if (salatTerakhir && salatTerakhir !== b.id && MU.a && !MU.a.paused) { MU.a.pause(); toast('Waktu salat sudah masuk. Musik dijeda.'); }
  salatTerakhir = b.id;
  document.querySelectorAll('#ib-sisa').forEach(x => { x.textContent = sisaTeksSalat(b.ms); });
}, 15000);
