"use strict";
/* Amalan harian: kalender, hitungan terhadap target, penghitung ketuk, timer, jarak lari (GPS), dan poin.
   Daftar pertanyaan dan targetnya datang dari server; di sini hanya cara menampilkannya. */

const tampilSoal = (q, data) => { if (!q.bila) return true; const v = data[q.bila.s] || ''; return q.bila.bukan ? v !== q.bila.v : v === q.bila.v; };
const targetDari = (q, data) => typeof q.target === 'object' ? q.target[data.jk] : q.target;
const angka = v => Number(String(v == null ? '' : v).replace(',', '.')) || 0;
// 2 = sesuai target, 1 = kurang, 0 = tidak melakukan
function capaian(q, data) {
  const v = angka(data[q.id]), t = targetDari(q, data) || (q.target && q.target.Putra);
  if (!v) return 0;
  if (v < t) return 1;
  return q.batas && angka(data[q.batas.s]) > q.batas.v ? 1 : 2;
}
const CAPAI = ['Belum', 'Kurang dari target', '✓ Sesuai target'];
function poinHari(butir, data) {
  let p = 0, mx = 0;
  butir.forEach(q => {
    if (q.t === 'bagian' || !tampilSoal(q, data)) return;
    const tambah = n => { p += n; mx += 2; };
    if (q.t === 'hitung') { if (q.nilai !== false) tambah(capaian(q, data)); }
    else if (q.id === 'murottal') tambah(data[q.id] === 'Ya' ? 2 : 0);
    else if (q.t === 'paragraf') tambah(String(data[q.id] || '').trim().length >= 15 ? 2 : 0);
    else if (q.t === 'tautan') tambah(/^https:\/\/\S{6,}$/.test(data[q.id] || '') ? 2 : 0);
  });
  return { p, mx };
}

const sudahTutup = f => !!f.harian && !!f.batas && jamTeks(Date.now()).slice(0, 5) > f.batas; // isian hari ini sudah lewat batas jam
const harianAda = () => (S.d && S.d.isian || []).filter(f => f.harian);
// S.amId: 'pfisik' untuk menu Pembiasaan Fisik; selain itu formulir harian pertama (Amalan Yaumi)
const jenisHarian = () => harianAda().find(f => f.id === S.amId) || harianAda()[0];
const tabAm = () => S.tab === 'amalan' || S.tab === 'pfisik';
const terpisah = () => harianAda().some(f => f.id === 'pfisik');
const tglPanjang = s => new Date(s + 'T00:00:00+07:00').toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' });
const periode = f => f.dari ? `${tglPanjang(f.dari)} – ${tglPanjang(f.sampai)}` : '';
// keterangan saat formulirnya tidak bisa diisi: belum mulai, sudah selesai, atau ditutup panitia
function ketTutup(f) {
  const h = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
  return f.dari && h < f.dari ? `Mulai ${tglPanjang(f.dari)}` : f.sampai && h > f.sampai ? 'Sudah selesai' : 'Ditutup';
}
const hariIso = n => new Date(n * HARI_MS).toISOString().slice(0, 10);
const kunciAm = () => `sls_draf_${S.d.me.id}_${S.am.form}_${S.am.kunci}`;
const lewatBatas = () => !!S.am.batas && jamTeks(Date.now()).slice(0, 5) > S.am.batas;
async function muatAmalan() {
  const f = jenisHarian(); if (!f || !f.buka) return render();
  const j = await api('formulir', { form: f.id });
  if (jenisHarian().id !== f.id) return; // sudah pindah menu
  const am = { form: f.id, butir: j.butir, kunci: j.kunci, batas: j.batas || '', terkirim: j.terkirim, riwayat: j.riwayat || [], lihat: j.kunci };
  am.hariAlat = hariWib(Date.now());
  S.am = am;
  am.tutup = lewatBatas();
  let draf = {};
  try { draf = JSON.parse(simpan(kunciAm()) || '{}'); } catch (e) { /* draf rusak diabaikan */ }
  am.jawab = Object.assign({}, j.jawaban, draf);
  // pilihan Putra/Putri diingat dari hari sebelumnya
  const lama = am.riwayat.slice().reverse().find(r => r.data.jk);
  if (!am.jawab.jk && lama) am.jawab.jk = lama.data.jk;
  if (!am.jawab.jk && S.d.me.jk) am.jawab.jk = S.d.me.jk === 'P' ? 'Putri' : 'Putra';
  render();
}
// Contoh tampilan sebelum masa isian, untuk diperagakan: bisa dicoba, tidak ada yang disimpan atau dikirim.
const BUTIR_CONTOH = {"amyau":[{"t":"bagian","q":"Data","ket":""},{"t":"pilihan","q":"Putra/Putri","w":true,"o":["Putra","Putri"],"id":"jk"},{"t":"pilihan","q":"Apakah sedang berhalangan (haid)?","w":true,"o":["Ya","Tidak"],"id":"haid","bila":{"s":"jk","v":"Putri","bukan":false}},{"t":"bagian","q":"Amalan Yaumi","ket":"\"Hendaklah kamu semua bersikap jujur, karena kejujuran membawa kepada kebaikan, dan kebaikan membawa ke surga.\" (HR Muslim)","bila":{"s":"haid","v":"Ya","bukan":true}},{"t":"hitung","id":"wajib","q":"Sholat Wajib Tepat Waktu","w":false,"target":5,"sat":"waktu","max":5,"bila":{"s":"haid","v":"Ya","bukan":true}},{"t":"hitung","id":"rawatib","q":"Sholat Rawatib","w":false,"target":4,"sat":"rakaat","max":30,"langkah":2,"bila":{"s":"haid","v":"Ya","bukan":true}},{"t":"hitung","id":"qiyam","q":"Qiyamulail","w":false,"target":2,"sat":"rakaat","max":30,"langkah":2,"bila":{"s":"haid","v":"Ya","bukan":true}},{"t":"hitung","id":"dhuha","q":"Sholat Dhuha","w":false,"target":4,"sat":"rakaat","max":20,"langkah":2,"bila":{"s":"haid","v":"Ya","bukan":true}},{"t":"hitung","id":"tilawah","q":"Tilawah/Muraja'ah","w":false,"target":3,"sat":"halaman","max":300,"bila":{"s":"haid","v":"Ya","bukan":true}},{"t":"hitung","id":"istighfar","q":"Dzikir Istighfar","w":false,"target":50,"sat":"kali","max":10000,"langkah":10,"alat":"ketuk","bila":{"s":"haid","v":"Ya","bukan":true}},{"t":"hitung","id":"shalawat","q":"Dzikir Shalawat","w":false,"target":20,"sat":"kali","max":10000,"langkah":5,"alat":"ketuk","bila":{"s":"haid","v":"Ya","bukan":true}},{"t":"hitung","id":"pagipetang","q":"Dzikir Pagi dan Petang","w":false,"target":1,"sat":"kali","max":2,"bila":{"s":"haid","v":"Ya","bukan":true}},{"t":"bagian","q":"Amalan Yaumi (berhalangan)","ket":"\"Hendaklah kamu semua bersikap jujur, karena kejujuran membawa kepada kebaikan, dan kebaikan membawa ke surga.\" (HR Muslim)","bila":{"s":"haid","v":"Ya","bukan":false}},{"t":"pilihan","q":"Mendengarkan Murottal","w":true,"o":["Ya","Tidak"],"id":"murottal","bila":{"s":"haid","v":"Ya","bukan":false}},{"t":"hitung","id":"h_shalawat","q":"Dzikir Shalawat","w":false,"target":20,"sat":"kali","max":10000,"langkah":5,"alat":"ketuk","bila":{"s":"haid","v":"Ya","bukan":false}},{"t":"hitung","id":"h_istighfar","q":"Dzikir Istighfar","w":false,"target":50,"sat":"kali","max":10000,"langkah":10,"alat":"ketuk","bila":{"s":"haid","v":"Ya","bukan":false}},{"t":"hitung","id":"h_pagipetang","q":"Dzikir Pagi dan Petang","w":false,"target":1,"sat":"kali","max":2,"bila":{"s":"haid","v":"Ya","bukan":false}},{"t":"bagian","q":"Ambil Hikmahnya Aja (AHA)","ket":"\"Barang siapa diberi hikmah, sungguh ia telah diberi karunia yang banyak.\" (QS Al-Baqarah: 269)"},{"t":"paragraf","q":"Hikmah Hari Ini","w":true,"id":"hikmah"},{"t":"tautan","q":"Link Story AHA di Akun Media Sosialmu","w":true,"ket":"Simpan story pada highlight berjudul \"LMD 243\".","id":"story"}],"pfisik":[{"t":"bagian","q":"Data","ket":""},{"t":"pilihan","q":"Putra/Putri","w":true,"o":["Putra","Putri"],"id":"jk"},{"t":"bagian","q":"Latihan Fisik","ket":"\"Mukmin yang kuat lebih baik dan lebih dicintai oleh Allah daripada mukmin yang lemah. Namun, keduanya tetap memiliki kebaikan.\" (HR Muslim)"},{"t":"hitung","id":"harvard","q":"Harvard Step/Naik Turun Tangga","w":false,"target":60,"sat":"detik","max":3600,"alat":"waktu"},{"t":"hitung","id":"squat","q":"Squat dalam 1 Menit","w":false,"target":{"Putra":40,"Putri":30},"sat":"kali","max":500,"alat":"ketuk"},{"t":"hitung","id":"pushup","q":"Push Up dalam 1 Menit","w":false,"target":{"Putra":25,"Putri":20},"sat":"kali","max":500,"alat":"ketuk"},{"t":"hitung","id":"plank","q":"Plank","w":false,"target":{"Putra":40,"Putri":35},"sat":"detik","max":3600,"alat":"waktu"},{"t":"hitung","id":"lari","q":"Lari atau Jalan Kaki","w":false,"target":{"Putra":2,"Putri":1.6},"sat":"km","max":100,"alat":"gps","desimal":true,"batas":{"s":"menit","v":15},"ket":"Target ditempuh dalam 15 menit. Buktikan lewat Strava."},{"t":"hitung","id":"menit","q":"Lama Lari atau Jalan Kaki","w":false,"target":15,"sat":"menit","max":600,"nilai":false,"desimal":true}]};
const belumMulai = f => !!f.dari && !!BUTIR_CONTOH[f.id] && new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10) < f.dari;
function contohAm(buka) {
  const f = jenisHarian(); if (G.on) gpsHenti(); SW.id = '';
  S.am = !buka ? null : { form: f.id, butir: BUTIR_CONTOH[f.id], kunci: f.dari, lihat: f.dari, batas: '', terkirim: '', riwayat: [], tutup: false, contoh: true,
    hariAlat: hariWib(Date.now()), jawab: { jk: S.d.me.jk === 'P' ? 'Putri' : 'Putra' } };
  render(); scrollTo(0, 0);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-contoh]'); if (b) contohAm(b.dataset.contoh === '1'); });
function bukaAmalan(tab = 'amalan') {
  S.tab = tab; S.amId = tab === 'pfisik' ? 'pfisik' : ''; S.am = null; render(); scrollTo(0, 0);
  const f = jenisHarian();
  return f && f.buka ? jalankan(muatAmalan) : segarkanDiam();
}

/* ---------- tampilan ---------- */
function cincinPoin(p, mx) {
  const k = 2 * Math.PI * 42, r = mx ? p / mx : 0;
  return `<svg class="ds-cincin" viewBox="0 0 100 100" role="img" aria-label="Poin ${p} dari ${mx}"><circle cx="50" cy="50" r="42"/>${r ? `<circle class="isi" cx="50" cy="50" r="42" stroke-dasharray="${(k * r).toFixed(1)} ${k.toFixed(1)}" transform="rotate(-90 50 50)"/>` : ''}<text x="50" y="50" dy=".35em" text-anchor="middle">${p}/${mx}</text></svg>`;
}
function kalenderAmalan() {
  const a = S.am, kini = nomorHari(a.kunci), isi = new Set(a.riwayat.map(r => r.kunci));
  const pertama = a.riwayat.length ? Math.min(...a.riwayat.map(r => nomorHari(r.kunci))) : kini;
  let awal = Math.max(kini - 13, Math.min(pertama, kini - 6)), h = '';
  for (let n = awal; n <= kini; n++) {
    const s = hariIso(n), ada = isi.has(s), lewat = !ada && n < kini && n > pertama;
    h += `<button class="am-hari${s === a.lihat ? ' on' : ''}${ada ? ' ada' : lewat ? ' lewat' : ''}" data-a="am-hari" data-v="${s}" aria-label="${tgl(s)}${ada ? ', sudah diisi' : lewat ? ', terlewat' : ''}"><small>${HARI[new Date(n * HARI_MS).getUTCDay()].slice(0, 3)}</small><b>${Number(s.slice(8))}</b><i>${ada ? '✓' : lewat ? '–' : '·'}</i></button>`;
  }
  return `<div class="am-kalender">${h}</div>`;
}
function beruntun() {
  const isi = new Set(S.am.riwayat.map(r => r.kunci));
  let n = nomorHari(S.am.kunci), k = 0;
  if (!isi.has(hariIso(n))) n--; // hari ini belum diisi tidak memutus rentetan
  while (isi.has(hariIso(n))) { k++; n--; }
  return k;
}
function alatHitung(q) {
  if (q.alat === 'ketuk') return `<button type="button" class="am-ketuk" data-a="am-tambah" data-id="${q.id}" data-s="1">+1 <small>ketuk tiap satu ${esc(q.sat === 'kali' ? 'hitungan' : q.sat)}</small></button>`;
  if (q.alat === 'waktu') return `<div class="am-alat"><b id="am-sw">${SW.id === q.id ? Math.floor((Date.now() - SW.t0) / 1000) : 0}</b><span>detik</span><button type="button" class="btn sm${SW.id === q.id ? '' : ' fill'}" data-a="am-sw" data-id="${q.id}">${SW.id === q.id ? 'Berhenti' : 'Mulai Timer'}</button></div>`;
  if (q.alat === 'gps') {
    const s = !G.on && gpsTersimpan();
    return `<div class="am-alat"><b id="am-km">${(G.dist / 1000).toFixed(2)}</b><span>km</span><b id="am-lama">${lamaTeks()}</b>
      ${G.on ? '<button type="button" class="btn sm" data-a="am-gps-stop">Selesai dan Pakai Hasilnya</button>' : `<button type="button" class="btn sm fill" data-a="am-gps">Rekam dengan GPS</button>${s ? `<button type="button" class="btn sm" data-a="am-gps-lanjut">Lanjutkan ${(s.dist / 1000).toFixed(2)} km</button>` : ''}`}</div>
      <p class="hint" id="am-pesan">${esc(G.pesan) || 'Layar harus tetap menyala. Bisa juga diisi manual.'}</p>`;
  }
  return '';
}
function chipCapai(q) {
  const c = capaian(q, S.am.jawab);
  if (q.nilai === false) return '';
  const telat = c === 1 && q.batas && angka(S.am.jawab[q.id]) >= (targetDari(q, S.am.jawab) || 0) && angka(S.am.jawab[q.batas.s]) > q.batas.v;
  return `<span class="am-chip c${c}">${telat ? `Lewat ${q.batas.v} menit` : CAPAI[c]}</span>`;
}
function itemAmalan(q) {
  const a = S.am, v = a.jawab[q.id], mati = lewatBatas() ? ' disabled' : '';
  if (q.t === 'hitung') {
    const t = targetDari(q, a.jawab), langkah = q.langkah || (q.desimal ? 0.5 : 1);
    const info = q.nilai === false ? (q.ket || '') : `Target ${t != null ? `${String(t).replace('.', ',')} ${q.sat}` : Object.entries(q.target).map(([k, x]) => `${k.toLowerCase()} ${String(x).replace('.', ',')} ${q.sat}`).join(', ')}${q.ket ? '. ' + q.ket : ''}`;
    return `<div class="am-item" data-am="${q.id}"><div class="am-kepala"><div><b>${esc(q.q)}</b><small>${esc(info)}</small></div>${chipCapai(q)}</div>
      <div class="am-atur"><button type="button" data-a="am-tambah" data-id="${q.id}" data-s="${-langkah}" aria-label="Kurangi ${esc(q.q)}"${mati}>−</button>
        <input type="text" inputmode="${q.desimal ? 'decimal' : 'numeric'}" data-am-isi="${q.id}" value="${esc(v || '')}" placeholder="0" aria-label="${esc(q.q)}"${mati}>
        <button type="button" data-a="am-tambah" data-id="${q.id}" data-s="${langkah}" aria-label="Tambah ${esc(q.q)}"${mati}>+</button><span>${esc(q.sat)}</span></div>
      ${mati ? '' : alatHitung(q)}</div>`;
  }
  const badan = q.t === 'pilihan'
    ? `<div class="opsi skala">${q.o.map(o => `<label><input type="radio" name="am-${q.id}" data-am-isi="${q.id}" value="${esc(o)}" ${v === o ? 'checked' : ''}${mati}> <span>${esc(o)}</span></label>`).join('')}</div>`
    : q.t === 'paragraf' ? `<textarea data-am-isi="${q.id}" rows="3" maxlength="1500" aria-label="${esc(q.q)}"${mati}>${esc(v || '')}</textarea>`
      : `<input type="${q.t === 'tautan' ? 'url' : 'text'}" data-am-isi="${q.id}" value="${esc(v || '')}" maxlength="500" placeholder="${q.t === 'tautan' ? 'https://' : ''}" aria-label="${esc(q.q)}"${mati}>`;
  return `<div class="am-item" data-am="${q.id}"><div class="am-kepala"><div><b>${esc(q.q)}${q.w ? ' <i class="am-wajib" title="wajib">*</i>' : ''}</b>${q.ket ? `<small>${esc(q.ket)}</small>` : ''}</div></div>${badan}</div>`;
}
function hariLama() {
  const a = S.am, r = a.riwayat.find(x => x.kunci === a.lihat);
  if (!r) return `<section class="ds-card"><h3>${tgl(a.lihat)}</h3><p class="ds-kosong">Tidak ada isian di hari ini.</p></section>`;
  const P = poinHari(a.butir, r.data);
  return `<section class="ds-card"><div class="ds-judul"><h3>${tgl(a.lihat)}</h3><small>${P.p} dari ${P.mx} poin</small></div>
  ${a.butir.filter(q => q.t !== 'bagian' && tampilSoal(q, r.data)).map(q => `<div class="jawab"><small>${esc(q.q)}</small><p>${isiJawaban(q, r.data[q.id], r.data)}</p></div>`).join('')}</section>`;
}
function vAmalan() {
  const f = jenisHarian(), a = S.am && f && S.am.form === f.id ? S.am : null, fisik = f && f.id === 'pfisik';
  if (f && !f.buka && !(a && a.contoh)) return `<section class="ds-card ds-tengah"><h3>${esc(ketTutup(f))}</h3><p>${f.dari ? `${esc(f.nama)} diisi setiap hari, ${periode(f)}.` : 'Formulir ini sedang ditutup panitia.'}</p>${belumMulai(f) ? '<p><button type="button" class="btn fill" data-contoh="1">Lihat Contoh</button></p>' : ''}</section>`;
  if (!a) return '<p class="lgnote">Memuat... Kalau tidak muncul, formulirnya sedang ditutup panitia.</p>';
  const P = poinHari(a.butir, a.jawab), tutup = lewatBatas(), hariIni = a.lihat === a.kunci;
  let isi = '', buka = false;
  a.butir.forEach(q => {
    if (!tampilSoal(q, a.jawab)) return;
    if (q.t === 'bagian') { isi += `${buka ? '</section>' : ''}<section class="ds-card am-bagian"><h3>${esc(q.q)}</h3>${q.ket ? `<p class="am-dalil">${esc(q.ket)}</p>` : ''}`; buka = true; return; }
    if (!buka) { isi += '<section class="ds-card am-bagian">'; buka = true; }
    isi += itemAmalan(q);
  });
  if (buka) isi += '</section>';
  return `${a.contoh ? '<section class="ds-card ds-tugas"><span><b>Contoh tampilan</b> · silakan dicoba, tidak ada yang disimpan</span><button type="button" class="btn fill sm" data-contoh="0">Tutup Contoh</button></section>' : ''}<div class="ds-dua"><section class="ds-card"><div class="ds-judul"><h3>${tgl(a.kunci)}</h3><small>${a.batas ? (tutup ? `Sudah ditutup pukul ${a.batas.replace(':', '.')} WIB` : `Batas hari ini pukul ${a.batas.replace(':', '.')} WIB`) : ''}</small></div>
      ${kalenderAmalan()}<p class="am-ringkas"><b>${a.riwayat.length}</b> hari terisi · <b>${beruntun()}</b> hari beruntun${a.terkirim ? ' · hari ini sudah dikirim' : ''}</p></section>
    <section class="ds-card ds-tengah"><h3>Poin ${hariIni ? 'Hari Ini' : 'Isianmu Hari Ini'}</h3><div id="am-poin">${cincinPoin(P.p, P.mx)}</div><p>2 poin sesuai target, 1 poin kurang dari target</p></section></div>
  ${hariIni ? `<div class="am-isi">${isi}<button class="btn fill am-kirim" data-a="am-simpan"${tutup ? ' disabled' : ''}>${a.terkirim ? 'Perbarui Isian Hari Ini' : fisik ? 'Kirim Pembiasaan Hari Ini' : 'Kirim Amalan Hari Ini'}</button>
    <p class="hint">${f.dari ? `Masa isian ${periode(f)}. ` : ''}Isianmu dibaca Kapro, SC, MSDM, dan Medik.${fisik ? '' : ' Nama dan total poinmu tampil di papan amalan.'}</p></div>` : hariLama()}`;
}

/* ---------- mengisi ---------- */
function catatAm(id, v) {
  S.am.jawab[id] = v;
  if (!S.am.contoh) simpan(kunciAm(), JSON.stringify(S.am.jawab));
  const k = document.querySelector(`[data-am="${id}"]`); if (k) k.classList.remove('kurang');
}
// Hanya bagian yang berubah digambar ulang, supaya posisi layar dan ketikan tidak terganggu.
function segarkanAm(id) {
  const a = S.am, P = poinHari(a.butir, a.jawab), e = $('#am-poin');
  if (e) e.innerHTML = cincinPoin(P.p, P.mx);
  a.butir.forEach(q => {
    if (q.t !== 'hitung' || (q.id !== id && !(q.batas && q.batas.s === id))) return;
    const k = document.querySelector(`[data-am="${q.id}"]`); if (!k) return;
    const c = k.querySelector('.am-chip'); if (c) c.outerHTML = chipCapai(q);
    const i = k.querySelector('[data-am-isi]'); if (i && document.activeElement !== i) i.value = a.jawab[q.id] || '';
  });
}
function ubahHitung(id, langkah) {
  const q = S.am.butir.find(x => x.id === id), lama = angka(S.am.jawab[id]);
  const baru = Math.min(q.max, Math.max(0, Math.round((lama + langkah) * 100) / 100));
  catatAm(id, String(baru)); segarkanAm(id);
  const t = targetDari(q, S.am.jawab);
  if (t && lama < t && baru >= t && navigator.vibrate) navigator.vibrate([60, 40, 60]);
}
async function kirimAmalan() {
  const a = S.am, data = {};
  if (a.contoh) return toast('Ini contoh tampilan, tidak ada yang dikirim.');
  for (const q of a.butir) {
    if (q.t === 'bagian' || !tampilSoal(q, a.jawab)) continue;
    let v = String(a.jawab[q.id] || '').trim();
    if (q.t === 'hitung') { v = v.replace(',', '.'); if (q.nilai !== false) v = v || '0'; }
    if (q.w && !v) { tandaiAm(q.id); return toast(`Belum diisi: ${q.q}`); }
    if (v) data[q.id] = v;
  }
  toast('Mengirim...');
  try { await api('isi', { form: a.form, kunci: a.kunci, jawaban: data }); }
  catch (e) { if (e.soal) tandaiAm(e.soal); throw e; }
  simpan(kunciAm(), null);
  await Promise.all([muat(), muatAmalan()]); scrollTo(0, 0); toast(a.form === 'pfisik' ? 'Pembiasaan fisik hari ini terkirim.' : 'Amalan hari ini terkirim.'); bunyikan('terkirim');
}
function tandaiAm(id) {
  const k = document.querySelector(`[data-am="${id}"]`);
  if (k) { k.classList.add('kurang'); k.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
}

/* ---------- timer dan GPS ---------- */
const SW = { id: '', t0: 0 };
const G = { on: false, wid: null, dist: 0, t0: 0, akhir: 0, last: null, wl: null, pesan: '', n: 0 };
const lamaTeks = () => { const s = G.t0 ? Math.floor(((G.on ? Date.now() : G.akhir) - G.t0) / 1000) : 0; return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function gpsTersimpan() {
  try { const x = JSON.parse(simpan('sls_gps') || 'null'); return x && S.am && x.kunci === S.am.kunci && x.dist > 0 ? x : null; } catch (e) { return null; }
}
function jarakM(a, b) {
  const r = Math.PI / 180, x = Math.sin((b.la - a.la) * r / 2) ** 2 + Math.cos(a.la * r) * Math.cos(b.la * r) * Math.sin((b.lo - a.lo) * r / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(x));
}
function posisi(p) {
  if (!G.on) return;
  const c = p.coords;
  if (c.accuracy > 35) { G.pesan = 'Sinyal GPS masih lemah. Cari tempat terbuka.'; return; }
  const baru = { la: c.latitude, lo: c.longitude, t: p.timestamp };
  G.pesan = 'Sedang merekam. Layar harus tetap menyala.';
  if (!G.last) { G.last = baru; return; }
  const d = jarakM(G.last, baru), dt = (baru.t - G.last.t) / 1000;
  if (d < 4) return; // goyangan GPS saat diam
  if (dt > 0 && d / dt <= 8) G.dist += d; // lebih cepat dari 8 m/detik dianggap loncatan atau kendaraan
  G.last = baru;
}
async function gpsMulai(lanjut) {
  if (!navigator.geolocation) return toast('Perangkat ini tidak bisa membaca lokasi. Isi manual.');
  const s = lanjut && gpsTersimpan();
  Object.assign(G, { on: true, dist: s ? s.dist : 0, t0: s ? s.t0 : Date.now(), last: null, pesan: 'Mencari sinyal GPS...' });
  G.wid = navigator.geolocation.watchPosition(posisi, e => {
    if (e.code === 1) { gpsHenti(); G.pesan = 'Izin lokasi ditolak. Aktifkan di pengaturan browser, atau isi manual.'; render(); }
    else G.pesan = 'Lokasi belum terbaca. Pastikan GPS aktif.';
  }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 30000 });
  render();
  try { G.wl = navigator.wakeLock ? await navigator.wakeLock.request('screen') : null; } catch (e) { /* layar tetap diatur pengguna */ }
}
function gpsHenti() {
  if (G.wid !== null) navigator.geolocation.clearWatch(G.wid);
  if (G.wl) G.wl.release().catch(() => {});
  Object.assign(G, { on: false, wid: null, wl: null, akhir: Date.now() });
}
function gpsSelesai() {
  gpsHenti();
  simpan('sls_gps', null);
  if (G.dist >= 10) {
    catatAm('lari', (G.dist / 1000).toFixed(2));
    catatAm('menit', ((G.akhir - G.t0) / 60000).toFixed(1));
    G.pesan = 'Hasil rekaman sudah dimasukkan.';
  } else G.pesan = 'Belum ada jarak yang terekam.';
  render();
}
setInterval(() => {
  if (!S.d) { if (G.on) gpsHenti(); SW.id = ''; return; }
  // ganti hari atau lewat batas jam saat halaman masih terbuka
  if (tabAm() && S.am && !sibuk) {
    if (hariWib(Date.now()) !== S.am.hariAlat) { S.am = null; render(); jalankan(muatAmalan); return; }
    if (lewatBatas() !== S.am.tutup) { S.am.tutup = lewatBatas(); render(); }
  }
  if (SW.id) { const e = $('#am-sw'); if (e) e.textContent = Math.floor((Date.now() - SW.t0) / 1000); }
  if (G.on) {
    const km = $('#am-km'), l = $('#am-lama'), p = $('#am-pesan');
    if (km) km.textContent = (G.dist / 1000).toFixed(2);
    if (l) l.textContent = lamaTeks();
    if (p) p.textContent = G.pesan;
    if (++G.n % 20 === 0 && S.am && !S.am.contoh) simpan('sls_gps', JSON.stringify({ kunci: S.am.kunci, dist: G.dist, t0: G.t0 }));
  }
}, 500);

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a^="am-"]'); if (!b || !S.am) return;
  const a = b.dataset.a, id = b.dataset.id;
  if (a === 'am-hari') { S.am.lihat = b.dataset.v; return render(); }
  if (a === 'am-tambah') return ubahHitung(id, Number(b.dataset.s));
  if (a === 'am-sw') {
    if (SW.id === id) { catatAm(id, String(Math.round((Date.now() - SW.t0) / 1000))); SW.id = ''; }
    else { SW.id = id; SW.t0 = Date.now(); }
    return render();
  }
  if (a === 'am-gps' || a === 'am-gps-lanjut') return gpsMulai(a === 'am-gps-lanjut');
  if (a === 'am-gps-stop') return gpsSelesai();
  if (a === 'am-simpan') return jalankan(kirimAmalan);
});
document.addEventListener('input', e => {
  const t = e.target, id = t.dataset.amIsi;
  if (!id || !S.am) return;
  catatAm(id, t.value);
  // Putra/Putri dan berhalangan mengubah daftar pertanyaan
  if (S.am.butir.some(q => (q.bila && q.bila.s === id) || (id === 'jk' && typeof q.target === 'object'))) return render();
  segarkanAm(id);
});
