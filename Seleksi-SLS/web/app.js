"use strict";
// Browser kadang masih menyimpan index.html lama tetapi sudah mengambil skrip baru. Kalau versinya beda, halaman diambil ulang sekali.
const VERSI = '60';
if (document.documentElement.dataset.versi !== VERSI && !location.search.includes('segar=' + VERSI)) {
  document.documentElement.style.visibility = 'hidden';
  location.replace(location.pathname + '?segar=' + VERSI + location.hash);
} else if (document.documentElement.dataset.versi === VERSI && location.search.includes('segar=')) history.replaceState(null, '', location.pathname + location.hash);
// Halaman yang dibiarkan terbuka ikut diperbarui sendiri, asal tidak sedang mengisi sesuatu.
let cekVersiW = 0;
async function cekVersi() {
  if (document.visibilityState !== 'visible' || Date.now() - cekVersiW < 5 * 60000) return;
  cekVersiW = Date.now();
  try {
    const m = /data-versi="(\d+)"/.exec(await (await fetch(`${location.pathname}?cek=${cekVersiW}`, { cache: 'no-store' })).text());
    const sibuk = S.isi || S.nt || S.jam || S.am && tabAm() || document.querySelector('#dlg,#tampil,#lari') || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName);
    if (m && Number(m[1]) > Number(VERSI) && !sibuk && !location.search.includes('segar=' + m[1])) location.replace(`${location.pathname}?segar=${m[1]}${location.hash}`);
  } catch (e) { /* sedang luring: coba lagi nanti */ }
}
setTimeout(cekVersi, 3000); setInterval(cekVersi, 60000); document.addEventListener('visibilitychange', cekVersi);
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const simpan = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
const S = { token: simpan('sls_seleksi_token') || '', d: null, lg: 'peserta', pilih: null, tab: 'beranda', tahap: '', pratinjau: null, tempel: null, hasilTempel: null, pin: null, cari: '', isi: null, rekap: null, am: null };
let tt;
function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => { e.hidden = true; }, 4000); }

// permintaan yang hanya membaca tidak menandai data berubah; sebagian boleh diulang kalau server sedang ramai
const BACA = /^(data|formulir|login|cari|bantuan|rekap|berkas|ekspor|galeri|media|chat|anonim|pwData|notulen)$/, BOLEH_ULANG = /^(data|formulir|login|cari)$/;
let revisi = 0, dimuat = 0, menyegarkan = false;
async function api(act, body) {
  if (!window.SELEKSI_API) throw new Error('Web belum disambungkan ke server (config.js masih kosong).');
  const tulis = !BACA.test(act), isiKirim = JSON.stringify({ act, token: S.token, ...body });
  if (tulis) revisi++;
  let j;
  for (let coba = 0; ; coba++) {
    try {
      j = await (await fetch(window.SELEKSI_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: isiKirim })).json();
      break;
    } catch (e) {
      if (coba >= 2 || !BOLEH_ULANG.test(act)) throw new Error('Server sedang ramai atau sinyal lemah. Coba lagi.');
      await new Promise(lanjut => setTimeout(lanjut, 1000 * (coba + 1) + Math.random() * 1000));
    }
  }
  if (tulis) revisi++;
  if (act === 'data' && j.ok) dimuat = Date.now();
  if (!j.ok) { if (j.err === 'auth') keluar(); throw Object.assign(new Error(j.error || 'Gagal'), { soal: j.soal, err: j.err }); }
  if (act === 'data') (j.tahap || []).concat(j.isian || []).forEach(x => { x.nama = kapital(x.nama); });
  return j;
}
// nama tahap dan formulir dari server ditulis seragam: tiap kata berhuruf besar kecuali kata tugas
const KATA_TUGAS = /^(di|ke|dari|dan|yang|untuk|pada|dengan|atau|dalam|oleh|lewat|per|sampai)$/;
const kapital = s => String(s || '').split(' ').map((k, i) => (i && KATA_TUGAS.test(k)) || k !== k.toLowerCase() ? k : k.replace(/(^|[-(\/])([a-z])/g, (_, a, b) => a + b.toUpperCase())).join(' ');
async function muat() { S.d = await api('data'); render(); }
// penyegaran di latar: halaman langsung tampil dan tombol tetap bisa diklik selama data baru diambil
async function segarkanDiam(jeda = 15000) {
  if (menyegarkan || !S.d || !S.token || Date.now() - dimuat < jeda) return;
  menyegarkan = true;
  const token = S.token, awal = revisi;
  try {
    const d = await api('data');
    // diabaikan kalau sementara itu ada yang disimpan atau pengguna keluar
    if (S.token === token && revisi === awal) {
      S.d = d;
      if (!sibuk && !S.isi && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName) && !document.querySelector('#dlg')) render();
    }
  } catch (e) { /* dicoba lagi saat pindah menu berikutnya */ }
  menyegarkan = false;
}
function keluar() { S.tab = 'beranda'; S.token = ''; S.d = null; S.nt = null; S.jam = null; S.pilih = null; S.pin = null; S.pratinjau = null; S.hasilTempel = null; S.isi = null; S.rekap = null; S.am = null; if (typeof chatBaru === 'function') { S.chat = chatBaru(); keluarFitur(); } simpan('sls_seleksi_token', null); if (!S.cp) muatBantuan(); render(); }

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
function tgl(s) { if (!s) return ''; const d = new Date(s + 'T00:00:00Z'); return isNaN(d) ? s : `${HARI[d.getUTCDay()]}, ${d.getUTCDate()} ${BLN[d.getUTCMonth()]} ${d.getUTCFullYear()}`; }
const rentang = t => !t.mulai ? 'Tanggal menyusul' : (!t.selesai || t.selesai === t.mulai) ? tgl(t.mulai) : `${tgl(t.mulai)} sampai ${tgl(t.selesai)}`;
const tautan = s => /^https:\/\/\S+$/.test(s || '') ? `<a href="${esc(s)}" target="_blank" rel="noopener">${esc(s)}</a>` : esc(s);

/* ---------- masuk ---------- */
function hitungMasuk() {
  const t = Date.now(), s = sasaran(t);
  return s ? `<div class="msk-hitung"><small>${s.label}</small><b>${esc(s.judul)}</b><span>${s.tanggal}</span><div class="ds-hitung" id="ds-hitung" data-ke="${s.ke}">${angkaHitung(s.ke, t)}</div></div>` : '';
}
function vMasuk() {
  const kartu = S.pilih ? `<form data-f="login"><div class="msk-nama"><i aria-hidden="true">${esc(S.pilih.nama.trim()[0] || '')}</i><b>${esc(S.pilih.nama)}</b><button type="button" data-a="gantinama">Ganti</button></div>
      <label class="msk-label" for="msk-pin">PIN</label><div class="msk-isi"><input type="password" id="msk-pin" name="pin" autocomplete="current-password" autocapitalize="characters" placeholder="Masukkan PIN" required><button type="button" data-a="lihatpin" aria-pressed="false">Lihat</button></div>
      <button class="msk-tombol">Masuk</button><p class="msk-bantu">Lupa PIN? <button type="button" data-a="kebantuan">Hubungi Panitia</button></p></form>`
    : `${S.lg === 'peserta' ? '<label class="msk-label" for="q">Nama</label><div class="msk-isi"><input type="text" id="q" placeholder="Ketik namamu, minimal 3 huruf" autocomplete="off"></div>' : '<p class="msk-label">Pilih divisi</p>'}<div class="lglist${S.lg === 'panitia' ? ' dua' : ''}" id="daftar"></div>`;
  return `<div class="msk"><section class="msk-judul"><p>LMD 243 · Chapter Padang</p><h1>Sumatera Leadership Summit 2027</h1>${hitungMasuk()}</section>
  <section class="msk-kartu"><img src="logo.png" alt="Logo Sumatera Leadership Summit LMD Chapter Padang"><h2>Masuk</h2><p class="msk-bantu">Pakai PIN Forum Surau.</p>
    <div class="msk-tab">${[['peserta', 'Peserta'], ['panitia', 'Panitia']].map(([k, n]) => `<button type="button" class="${S.lg === k ? 'on' : ''}" aria-pressed="${S.lg === k}" data-a="lg" data-v="${k}">${n}</button>`).join('')}</div>${kartu}</section><div id="msk-cp">${bantuanMasuk()}</div></div>`;
}
let tc, urut = 0;
async function cari(q) {
  const no = ++urut, peran = S.lg;
  try {
    const j = await api('cari', { role: peran, q });
    const el = $('#daftar'); if (!el || no !== urut) return;
    el.innerHTML = j.hasil.map(a => `<button class="lgitem" data-a="pilih" data-id="${esc(a.id)}" data-n="${esc(a.nama)}"><b>${esc(a.nama)}</b><em>Pilih</em></button>`).join('')
      || (peran === 'peserta' && q.length >= 3 ? '<p class="lgnote">Nama tidak ditemukan. <button type="button" data-a="kebantuan">Hubungi Panitia</button></p>' : '');
  } catch (e) { toast(e.message); }
}

// Baris yang berisi tautan menjadi tombol; tulisan di baris itu jadi nama tombolnya.
function petunjuk(teks) {
  return String(teks || '').split('\n').map(b => {
    const url = (b.match(/https:\/\/\S+/) || [])[0];
    if (!url) return esc(b) + '\n';
    const nama = b.replace(url, '').replace(/[\s:–-]+$/, '').trim();
    return `<a class="btn fill sm tombol" href="${esc(url)}" target="_blank" rel="noopener">${esc(nama || 'Buka Tautan')}</a>`;
  }).join('');
}

/* ---------- susunan tahap ---------- */
const SOP_WAWANCARA = ['Hubungi pewawancara 1 jam sebelum jadwal.', 'Masuk ruang paling lambat 5 menit sebelum mulai.', 'Kamera aktif dan berpakaian rapi.', 'Jaga kesopanan dan hindari bahasa yang menyinggung SARA.', 'Cari tempat yang tenang dan pastikan internet stabil.'].join('\n');
const TAHAP_BAHAN = [['komitmen', 'Surat Komitmen & Konfirmasi Kehadiran'], ['mcu', 'Medical Check-Up (MCU)'], ['amyau', 'Amalan Yaumi & Pembiasaan Fisik'], ['tm', 'Technical Meeting']];
const tahapKosong = (id, nama) => ({ id, nama, mulai: '', selesai: '', tampil: false, kirim: false, info: '', tautan: '' });
// Isian yang belum disimpan dibaca dulu supaya tidak hilang saat daftar digambar ulang.
function bacaFormTahap() {
  return [...document.querySelectorAll('form[data-f=tahap] fieldset')].map(k => {
    const v = n => k.querySelector(`[name=${n}]`);
    return { id: k.dataset.id, nama: v('nama').value, mulai: v('mulai').value, selesai: v('selesai').value, info: v('info').value, tautan: v('tautan').value, tampil: v('tampil').checked, kirim: v('kirim').checked };
  });
}
function susunBahan(list) {
  TAHAP_BAHAN.forEach(([id, nama]) => { if (!list.some(t => t.id === id) && list.length < 10) list.push(tahapKosong(id, nama)); });
  const w = list.find(t => t.id === 'wawancara');
  if (w && (!w.info.trim() || /^(Jadwalmu muncul di halaman ini|Pilih sendiri tanggal)/.test(w.info))) w.info = 'Pilih sendiri tanggal dan jammu di halaman Wawancara.\n' + SOP_WAWANCARA;
  return list;
}

/* ---------- kiriman peserta ---------- */
const MAKS_BERKAS = 10 * 1024 * 1024;
const ukuran = n => n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
const waktu = s => { const d = new Date(s); return isNaN(d) ? s : d.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' WIB'; };
function isiKiriman(k, bisaHapus) {
  return `<div class="kirim">${k.berkas ? `<div class="baris"><b>${esc(k.berkas)} <small>${ukuran(k.ukuran)}</small></b><button type="button" class="btn sm" data-a="unduh" data-id="${esc(k.kode)}">Unduh</button></div>` : ''}
    ${k.tautan ? `<p>${tautan(k.tautan)}</p>` : ''}${k.catatan ? `<p>${esc(k.catatan)}</p>` : ''}
    <div class="baris"><small>Dikirim ${esc(waktu(k.waktu))}</small>${bisaHapus ? `<button type="button" class="btn sm" data-a="hapuskirim" data-id="${esc(k.kode)}">Hapus</button>` : ''}</div></div>`;
}
function kirimanTahap(t) {
  if (!S.d.kiriman) return ''; // server belum diperbarui
  const milik = S.d.kiriman.filter(k => k.tahap === t.id), buka = t.kirim !== false;
  if (!buka && !milik.length) return '';
  return `<div class="sec-t">Kirimanmu</div>${milik.map(k => isiKiriman(k, buka)).join('') || '<p>Belum ada kiriman.</p>'}
  ${buka ? `<form class="isian" data-f="kirim" data-tahap="${esc(t.id)}"><label>Berkas (maksimal 10 MB)<input type="file" name="berkas" accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.zip,.mp3,.m4a,.mp4,.mov"></label>
    <label>Tautan (untuk berkas besar)<input type="url" name="tautan" placeholder="https://"></label><label>Tulisan<textarea name="catatan"></textarea></label><button class="btn fill">Kirim ke Panitia</button></form>` : '<p><small>Pengiriman sudah ditutup.</small></p>'}`;
}
const bacaBerkas = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => no(new Error('Berkas tidak bisa dibaca')); r.readAsDataURL(f); });
async function unduh(kode) {
  toast('Mengambil berkas...');
  const j = await api('berkas', { kode });
  const url = URL.createObjectURL(new Blob([Uint8Array.from(atob(j.data), c => c.charCodeAt(0))], { type: 'application/octet-stream' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: j.nama });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/* ---------- isian seleksi (peserta) ---------- */
const TAHAP_SEHAT = ['fisik', 'mcu', 'amyau'];
const soalSaja = butir => butir.filter(q => q.t !== 'bagian');
const kunciDraf = () => `sls_draf_${S.d.me.id}_${S.isi.id}_${S.isi.kunci || S.isi.mulai || ''}`;
function kartuIsian(f) {
  let status, tombol = '';
  if (f.menit) {
    status = f.terkirim ? `Sudah dikirim ${esc(waktu(f.terkirim))}` : f.mulai ? (f.sisa > 0 ? `Sedang berjalan, sisa ${Math.ceil(f.sisa / 60)} menit` : 'Waktu pengerjaan habis') : f.buka ? 'Belum dikerjakan' : 'Belum dibuka';
    if (!f.terkirim && (f.mulai || f.buka)) tombol = f.mulai ? 'Lanjutkan' : 'Mulai';
  } else if (f.harian) {
    status = `${f.terkirim ? 'Hari ini sudah diisi' : f.buka ? 'Hari ini belum diisi' : ketTutup(f)}${f.hari ? ` · ${f.hari} hari terisi` : ''}`;
    if (f.buka) tombol = f.terkirim ? 'Ubah Isian Hari Ini' : 'Isi untuk Hari Ini';
  } else {
    status = f.terkirim ? `Sudah dikirim ${esc(waktu(f.terkirim))}` : f.buka ? 'Belum diisi' : 'Belum dibuka';
    if (f.buka && !(f.sekali && f.terkirim)) tombol = f.terkirim ? 'Lihat / Ubah' : 'Isi';
  }
  return `<div class="br satu" data-form="${esc(f.id)}"><div class="br-isi"><b>${esc(f.nama)}</b><small class="stat${f.terkirim ? ' ok' : ''}">${status}</small></div>${tombol ? `<button class="btn sm${f.terkirim ? '' : ' fill'}" data-a="bukaisian" data-id="${esc(f.id)}">${tombol}</button>` : ''}</div>`;
}
async function bukaIsian(id, siap) {
  const f = S.d.isian.find(x => x.id === id);
  if (f.harian) { S.amId = f.id === 'pfisik' ? f.id : ''; S.tab = S.amId || 'amalan'; S.am = null; render(); scrollTo(0, 0); return muatAmalan(); }
  if (f.maksKeluar && !siap) return tanyaUjian(f);
  if (f.menit && !f.mulai && !f.maksKeluar && !confirm(`Waktu ${f.menit} menit mulai berjalan sekarang dan tidak bisa dihentikan. Mulai?`)) return;
  const j = await api(f.menit && !f.mulai ? 'mulai' : 'formulir', { form: id });
  if (j.selesai) { await muat(); return toast('Formulir ini sudah dikirim.'); }
  // catatan "siapa yang membaca" tidak ditampilkan ke peserta
  S.isi = { id, nama: f.nama, info: String(f.info || '').replace(/\s*(Jawabanmu hanya dibaca|Dibaca) [^.]*Medik\./g, ''), menit: f.menit, sekali: f.sekali, butir: j.butir, kunci: j.kunci, terkirim: j.terkirim, berkas: {}, akhir: f.menit ? Date.now() + j.sisa * 1000 : 0, coba: 0, mulai: j.mulai || '', maks: j.maksKeluar || 0 };
  if (S.isi.maks) S.isi.butir = acakUjian(S.isi.butir, `${S.d.me.id}|${id}`);
  let draf = {};
  try { draf = JSON.parse(simpan(kunciDraf()) || '{}'); } catch (e) { /* draf rusak diabaikan */ }
  S.isi.jawab = Object.assign({}, j.jawaban, draf);
  if (S.isi.maks) return mulaiJaga(j.keluar || 0);
  render(); scrollTo(0, 0);
}
function kontrol(q) {
  const v = S.isi.jawab[q.id], n = esc(q.id);
  if (q.t === 'pilihan' || q.t === 'skala') return `<div class="opsi${q.t === 'skala' ? ' skala' : ''}">${q.o.map(o => `<label><input type="radio" name="${n}" value="${esc(o)}" ${v === o ? 'checked' : ''}> <span>${esc(o)}</span></label>`).join('')}</div>`;
  if (q.t === 'centang') return `<div class="opsi"><label><input type="checkbox" name="${n}" value="${esc(q.o[0])}" ${v === q.o[0] ? 'checked' : ''}> <span>${esc(q.o[0])}</span></label></div>`;
  if (q.t === 'berkas') {
    const baru = S.isi.berkas[q.id];
    return `<input type="file" name="${n}" aria-label="${esc(q.q)}" accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.doc,.docx">
      <small class="terpilih">${baru ? `Terpilih: ${esc(baru.name)}` : v && v.kode ? `Sudah terunggah: ${esc(v.nama)}. Pilih berkas lain untuk mengganti.` : ''}</small>`;
  }
  const isi = esc(typeof v === 'string' ? v : '');
  if (q.t === 'paragraf') return `<textarea name="${n}" rows="3" maxlength="1500" aria-label="${esc(q.q)}">${isi}</textarea>`;
  const jenis = { jam: 'type="time"', angka: 'type="text" inputmode="numeric" maxlength="4"', tautan: 'type="url" placeholder="https://" maxlength="500"' }[q.t] || 'type="text" maxlength="300"';
  return `<input ${jenis} name="${n}" value="${isi}" aria-label="${esc(q.q)}">`;
}
const sisaTeks = () => { const s = Math.max(0, Math.round((S.isi.akhir - Date.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function vIsi() {
  const f = S.isi;
  return `<div class="ghead"><div><h2>${esc(f.nama)}</h2><p>${esc(f.info)}</p></div></div>${f.id === 'fisik' ? tombolPandu('fisik') : ''}
  ${f.akhir ? `<div class="timer">Sisa waktu <b id="sisa">${sisaTeks()}</b></div>` : ''}
  <form data-f="isiform" novalidate>${f.butir.map(q => q.t === 'bagian'
    ? `<div class="sec-t">${esc(q.q)}</div>${q.ket ? `<p class="hint ket">${esc(q.ket)}</p>` : ''}`
    : `<div class="kartu soal${f.maks && q.id === (f.fokus || soalSaja(f.butir)[0].id) ? ' uj-fokus' : ''}" data-q="${esc(q.id)}"><p class="tanya">${esc(q.q)}${q.w ? ' <i title="wajib">*</i>' : ''}</p>${q.ket ? `<p class="hint ket">${esc(q.ket)}</p>` : ''}${kontrol(q)}</div>`).join('')}
  <p class="hint">* wajib diisi${f.akhir ? '. Terkirim otomatis saat waktu habis.' : ''}</p>
  <div class="baris">${f.maks ? '<span></span>' : '<button type="button" class="btn" data-a="tutupisian">Kembali</button>'}<button class="btn fill">Kirim</button></div></form>`;
}
const kosong = q => q.t === 'berkas' ? !S.isi.berkas[q.id] && !(S.isi.jawab[q.id] || {}).kode : !String(S.isi.jawab[q.id] || '').trim();
function tandai(id) {
  const k = document.querySelector(`[data-q="${id}"]`);
  if (k) { k.classList.add('kurang'); if (dijaga()) sorot(k); k.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
}
async function kirimIsian(otomatis) {
  const f = S.isi;
  if (!otomatis) {
    const kurang = soalSaja(f.butir).filter(q => q.w && kosong(q));
    if (kurang.length) { kurang.forEach(q => { const k = document.querySelector(`[data-q="${q.id}"]`); if (k) k.classList.add('kurang'); }); tandai(kurang[0].id); return toast(`${kurang.length} pertanyaan wajib belum diisi.`); }
    // ujian terkunci memakai dialog sendiri, karena dialog bawaan browser menutup layar penuh
    if ((f.menit || f.sekali) && !await (f.maks ? tanyaKirim() : confirm('Setelah dikirim, jawaban tidak bisa diubah. Kirim sekarang?'))) return;
  }
  toast('Mengirim, jangan tutup halaman...');
  let hasil;
  try {
    for (const q of soalSaja(f.butir)) {
      const berkas = f.berkas[q.id];
      if (!berkas) continue;
      const u = await api('unggah', { form: f.id, soal: q.id, berkas: berkas.name, data: await bacaBerkas(berkas) });
      f.jawab[q.id] = { kode: u.kode, nama: u.nama, ukuran: u.ukuran };
      delete f.berkas[q.id];
      simpan(kunciDraf(), JSON.stringify(f.jawab));
    }
    const jawaban = {};
    soalSaja(f.butir).forEach(q => {
      let v = f.jawab[q.id];
      if (q.t === 'berkas') v = v && v.kode;
      // pertanyaan kosong tidak ikut dikirim
      if (v) jawaban[q.id] = v;
    });
    hasil = await api('isi', { form: f.id, kunci: f.kunci, jawaban, keluar: f.keluar || 0 });
  } catch (e) {
    if (e.soal) tandai(e.soal);
    if (e.err === 'waktu') { S.isi = null; akhiriJaga(); await muat(); }
    if (e.err === 'terkirim') return sudahTerkirim(f.maks && f.keluar >= f.maks);
    throw e;
  }
  simpan(kunciDraf(), null);
  const paksa = f.maks && f.keluar >= f.maks;
  // langsung tandai terkirim dan tampilkan; data lengkapnya menyusul di latar
  S.isi = null; akhiriJaga();
  const baris = (S.d.isian || []).find(i => i.id === f.id); if (baris) baris.terkirim = hasil.waktu || new Date().toISOString();
  render(); scrollTo(0, 0); segarkanDiam(0); toast(paksa ? `Jawaban dikirim otomatis karena keluar halaman ${f.keluar} kali.` : 'Terkirim ke panitia.');
  bunyikan('terkirim');
}
setInterval(() => {
  const f = S.isi;
  if (!f || !f.akhir || !S.d) return;
  const e = $('#sisa'); if (e) e.textContent = sisaTeks();
  if (Date.now() >= f.akhir && Date.now() - f.coba > 15000 && !sibuk) { f.coba = Date.now(); jalankan(() => kirimIsian(true)); }
}, 1000);
function catatIsian(t) {
  const k = t.closest('form[data-f=isiform] [data-q]'); if (!k || !S.isi) return;
  const id = k.dataset.q;
  if (t.type === 'file') {
    const berkas = t.files[0];
    if (berkas && berkas.size > MAKS_BERKAS) { t.value = ''; return toast('Berkas lebih dari 10 MB. Perkecil dulu.'); }
    if (berkas) S.isi.berkas[id] = berkas; else delete S.isi.berkas[id];
    k.querySelector('.terpilih').textContent = berkas ? `Terpilih: ${berkas.name}` : '';
  } else {
    S.isi.jawab[id] = t.type === 'checkbox' && !t.checked ? '' : t.value;
    simpan(kunciDraf(), JSON.stringify(S.isi.jawab));
  }
  k.classList.remove('kurang');
}

/* ---------- isian seleksi (panitia) ---------- */
function isiJawaban(q, v, data) {
  if (q.t === 'hitung') return q.nilai === false ? (v ? `${esc(v)} ${esc(q.sat)}` : '-') : `${esc(v || '0')} ${esc(q.sat)} <small>· ${CAPAI[capaian(q, data)]} (target ${esc(targetDari(q, data) || (q.target && q.target.Putra))})</small>`;
  if (q.t === 'berkas') return v && v.kode ? `${esc(v.nama)} <button type="button" class="btn sm" data-a="unduh" data-id="${esc(v.kode)}">Unduh</button>` : '-';
  return v ? tautan(v) : '-';
}
function detailIsian(id) {
  const r = S.rekap, x = r.data.isian.find(i => i.id === id);
  const P = r.form.harian && r.data.butir.some(q => q.t === 'hitung') ? poinHari(r.data.butir, x.data) : null;
  return (x.skor ? `<p><b>Skor: ${x.skor.benar} dari ${x.skor.soal} benar (nilai ${String(x.skor.nilai).replace('.', ',')}${x.skor.potong ? `, sudah dipotong ${x.skor.potong} poin` : ''})</b></p>` : '') + catatanKeluar(x.data) + (P ? `<p><b>${P.p} dari ${P.mx} poin</b></p>` : '') + soalSaja(r.data.butir).filter(q => tampilSoal(q, x.data)).map(q => `<div class="jawab"><small>${esc(q.q)}</small><p>${isiJawaban(q, x.data[q.id], x.data)}</p></div>`).join('')
    + (kelolaIsi() ? `<button type="button" class="btn sm" data-a="hapusisian" data-id="${esc(id)}">Hapus Isian (peserta bisa mengisi ulang)</button>` : '');
}
function pRekap() {
  const r = S.rekap, d = r.data, sudah = d.isian.filter(i => i.waktu), jalan = d.isian.filter(i => !i.waktu);
  const belum = aktif().filter(p => !d.isian.some(i => i.id === p.id));
  return `<div class="baris"><button class="btn sm" data-a="tutuprekap">Kembali</button><span class="rk-alat">${d.butir.some(q => q.t === 'berkas') && sudah.length ? `<button class="btn sm fill" data-bk="f:${esc(r.form.id)}">Unduh Semua Berkas</button>` : ''}<button class="btn sm" data-xl="f:${esc(r.form.id)}">Unduh Excel</button></span></div>
  <h3 class="rk-judul">${esc(r.form.nama)}</h3>
  ${r.form.harian ? `<div class="isian"><label>Tanggal<input type="date" id="tglrekap" value="${esc(d.kunci)}"></label></div>` : ''}
  <p class="hint">${sudah.length} dari ${aktif().length} peserta sudah mengirim</p>${kotakCari()}
  ${lipatDaftar('rekap', sudah.map(i => `<details class="kartu" data-id="${esc(i.id)}" data-nama="${esc(i.nama.toLowerCase())}"><summary><b>${esc(i.nama)}</b> <small>${esc(waktu(i.waktu))}${i.mulai ? ` · ${Math.round((new Date(i.waktu) - new Date(i.mulai)) / 60000)} menit` : ''}</small>${i.skor ? ` <b>Skor ${i.skor.benar}/${i.skor.soal} · Nilai ${String(i.skor.nilai).replace('.', ',')}</b>` : ''}${lencanaKeluar(i.data)}</summary><div class="isi"></div></details>`), '') || '<p class="lgnote">Belum ada yang mengirim.</p>'}
  ${jalan.length ? `<div class="sec-t">Sedang atau Belum Selesai Mengerjakan (${jalan.length})</div>${jalan.map(i => `<div class="kartu baris"><b>${esc(i.nama)}</b><small>mulai ${esc(waktu(i.mulai))}</small>${lencanaKeluar(i.data)}${kelolaIsi() ? `<button class="btn sm" data-a="hapusisian" data-id="${esc(i.id)}">Ulang dari Awal</button>` : ''}</div>`).join('')}` : ''}
  ${belum.length ? `<div class="sec-t">Belum Mengisi (${belum.length})</div>${daftarNama('belumisi', belum.map(p => p.nama))}` : ''}`;
}
// Kapro, SC, dan MSDM mengatur isian peserta
const kelolaIsi = () => !!(S.d.kelola || S.d.kelolaIsian);
function pIsian() {
  if (S.rekap) return pRekap();
  const d = S.d, tutup = d.aturSembunyi ? d.aturSembunyi.form : d.sembunyiForm || {}, atur = d.aturSembunyi || d.sembunyiForm;
  const total = aktif().length;
  return `<div class="kartu br-daftar">${d.isian.map(f => `<div class="br" data-form="${esc(f.id)}"><div class="br-isi"><b>${esc(f.nama)}</b>${f.dari ? `<small>${periode(f)}</small>` : ''}<small><span class="ds-bar"><i style="width:${total ? Math.min(100, f.jumlah / total * 100) : 0}%"></i></span>${f.jumlah} dari ${total} mengirim${f.harian ? ' hari ini' : ''}${tutup[f.id] ? '<em>disembunyikan</em>' : ''}</small></div>
    ${kelolaIsi() ? sakelar(f.buka, `data-a="bukaform" data-id="${esc(f.id)}" data-v="${f.buka ? 0 : 1}"`, `${f.nama} dibuka untuk peserta`, ['Dibuka', 'Ditutup']) : `<span class="br-status">${f.buka ? 'Dibuka' : 'Ditutup'}</span>`}
    <button class="btn sm" data-a="rekap" data-id="${esc(f.id)}">Lihat Jawaban</button>
    ${menuLain(`<button type="button" data-xl="f:${esc(f.id)}">Unduh Excel</button>${f.berkas && f.jumlah ? `<button type="button" data-bk="f:${esc(f.id)}">Unduh Semua Berkas (ZIP)</button>` : ''}${kelolaIsi() && atur ? `<button type="button" data-ft="sembunyi" data-j="form" data-id="${esc(f.id)}" data-v="${tutup[f.id] ? 0 : 1}">${tutup[f.id] ? 'Tampilkan ke Peserta' : 'Sembunyikan dari Peserta'}</button>` : ''}`, f.nama)}</div>`).join('')}</div>`;
}
async function muatRekap(form, kunci) {
  const data = await api('rekap', { form: form.id, kunci: kunci || '' });
  S.rekap = { form, data }; render();
}
// Isi jawaban baru digambar saat namanya dibuka, supaya daftar panjang tetap ringan.
document.addEventListener('toggle', e => {
  const k = e.target;
  if (!k.matches || !k.matches('details[data-id]') || !k.open || !S.rekap) return;
  const isi = k.querySelector('.isi'); if (!isi.innerHTML) isi.innerHTML = detailIsian(k.dataset.id);
}, true);

/* ---------- peserta ---------- */
// Tautan ruang wawancara jadi satu tombol; tulisan lain di sel yang sama tetap ditampilkan.
function ruang(t) {
  const url = (String(t).match(/https:\/\/\S+/) || [])[0];
  if (!url) return `<b>${esc(t)}</b>`;
  const lain = String(t).replace(url, '').trim();
  return `<a class="btn fill" href="${esc(url)}" target="_blank" rel="noopener">Masuk Ruang Wawancara</a>${lain ? `<b>${esc(lain)}</b>` : ''}`;
}
function sIsian() {
  return S.d.isian.length ? `<div class="kartu br-daftar">${S.d.isian.map(kartuIsian).join('')}</div>` : '';
}
function sTahapan() {
  // Assessment dan Wawancara punya menunya sendiri, jadi tidak diulang di sini. Tahap lain tampil kalau diaktifkan panitia.
  const lain = S.d.tahap.filter(t => t.id !== 'asesmen' && t.id !== 'wawancara');
  return `${kartuTimeline()}${lain.length ? '<div class="sec-t">Petunjuk Tiap Tahap</div>' : ''}
  ${lain.map(t => `<div class="kartu"><h3>${esc(t.nama)}</h3><p><b>${rentang(t)}</b></p><p>${petunjuk(t.info)}</p>${t.tautan ? `<p><a class="btn fill sm" href="${esc(t.tautan)}" target="_blank" rel="noopener">Buka Tautan</a></p>` : ''}${kirimanTahap(t)}</div>`).join('')}`;
}
function vPeserta() {
  const d = S.d, perlu = (d.isian || []).filter(f => !f.terkirim && (f.menit && f.mulai ? f.sisa > 0 : f.buka) && !sudahTutup(f)).length;
  const menu = [['beranda', 'Beranda', berandaPeserta]]
    .concat(harianAda().length && terlihat('amalan') ? [['amalan', terpisah() ? 'Amalan Yaumi' : 'Amalan Harian', vAmalan]] : [])
    .concat(terpisah() && terlihat('pfisik') ? [['pfisik', 'Pembiasaan Fisik', vAmalan]] : [])
    .concat(d.isian ? [['isian', 'Isian', sIsian, perlu]] : [])
    .concat(terlihat('wawancara') ? [['wawancara', 'Wawancara', sWawancara]] : [])
    .concat(d.chat && terlihat('chat') ? [['chat', 'Chat Nakes', sChat, d.belum || 0]] : [])
    .concat(d.belumAnonim !== undefined ? [['anonim', 'Chat Anonim', vAnonim, d.belumAnonim]] : [])
    .concat(d.galeri && terlihat('galeri') ? [['galeri', 'Galeri', vGaleri]] : [])
    .concat(terlihat('ibadah') ? [['ibadah', 'Ibadah', vIbadah]] : [])
    .concat(terlihat('bingkai') ? [['bingkai', 'Bingkai Foto', vBingkai]] : [])
    .concat(terlihat('tahapan') ? [['tahapan', 'Tahapan', sTahapan]] : []);
  return kerangka(menu, 'Peserta SLS');
}

/* ---------- panitia ---------- */
const jadwalDari = id => S.d.jadwal.find(j => j.id === id) || { tgl: '', jam: '', pw: '', tempat: '', status: '' };
const aktif = () => S.d.peserta.filter(p => p.aktif);
function kotakCari() { return `<div class="search"><input type="text" id="saring" placeholder="Saring nama" value="${esc(S.cari)}"></div>`; }
// Daftar panjang dilipat: sebagian baris dulu, sisanya lewat tombol. Pencarian selalu mencari di semua baris.
function lipatDaftar(kunci, baris, kelas, awal = 20) {
  if (!baris.length) return '';
  const buka = !!(S.lipat || {})[kunci], panjang = baris.length > awal + 3;
  return `<div class="lipat ${kelas}${panjang && !buka ? ' tutup' : ''}">${baris.join('')}</div>${panjang ? `<button type="button" class="btn sm lipat-btn" data-lipat="${esc(kunci)}" data-n="${baris.length}">${buka ? 'Tampilkan Sebagian' : `Lihat Semua (${baris.length})`}</button>` : ''}`;
}
const daftarNama = (kunci, nama) => `<div class="kartu">${lipatDaftar(kunci, nama.map((n, i) => `<div data-nama="${esc(n.toLowerCase())}"><small>${i + 1}</small><span>${esc(n)}</span></div>`), 'dft-nama', 12)}</div>`;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-lipat]'); if (!b) return;
  const k = b.dataset.lipat, buka = !(S.lipat || (S.lipat = {}))[k]; S.lipat[k] = buka;
  b.previousElementSibling.classList.toggle('tutup', !buka);
  b.textContent = buka ? 'Tampilkan Sebagian' : `Lihat Semua (${b.dataset.n})`;
  if (!buka) b.previousElementSibling.scrollIntoView({ block: 'nearest' });
});
// kotak isian yang tidak sah di bagian yang terlipat: buka supaya pesannya terlihat
document.addEventListener('invalid', e => { const d = e.target.closest('details:not([open])'); if (d) d.open = true; }, true);
function pPeserta() {
  const d = S.d, pr = S.pratinjau;
  return `${d.kelola ? `<div class="ds-dua dft-atas"><details class="kartu"${d.peserta.length && !S.impTeks && !pr ? '' : ' open'}><summary><b>Masukkan Peserta yang Lolos</b></summary><p class="hint">Satu nama per baris. PIN tetap PIN Forum Surau.</p>
    <textarea id="imp" rows="6">${esc(S.impTeks || '')}</textarea>
    <div class="baris"><button class="btn" data-a="periksa">Periksa Dulu</button>${pr && !pr.disimpan && pr.masuk.length ? `<button class="btn fill" data-a="impor">Masukkan ${pr.masuk.length} Peserta</button>` : ''}</div>
    ${pr ? `<div class="peringatan">${pr.disimpan ? `${pr.masuk.length} peserta dimasukkan.` : `${pr.masuk.length} siap dimasukkan.`} ${pr.sudah.length} sudah terdaftar. ${pr.tidak.length} tidak ditemukan. ${pr.ganda.length} namanya ganda.</div>
      ${pr.tidak.length ? `<p><b>Tidak ditemukan:</b></p><ul class="dft-poin">${pr.tidak.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${pr.ganda.map(g => `<p><b>${esc(g.cari)}</b> cocok dengan: ${g.pilihan.map(esc).join(' / ')}. Ganti barisnya dengan kode (mis. m12) lalu periksa lagi.</p>`).join('')}` : ''}</details>
  <details class="kartu"${d.peserta.length ? '' : ' open'}><summary><b>Tambah Peserta yang Tidak Ikut Forum Surau</b></summary><form class="isian" data-f="tambah"><label>Nama Lengkap<input type="text" name="nama" required></label><button class="btn">Tambah dan Buat PIN</button></form></details></div>` : ''}
  ${S.pin ? `<div class="peringatan">PIN baru untuk ${esc(S.pin.nama)}: <b>${esc(S.pin.pin)}</b>. Catat sekarang, tidak ditampilkan lagi. <button class="btn sm" data-a="tutuppin">Sudah Dicatat</button></div>` : ''}
  ${d.panitia && d.panitia.length ? `<details class="kartu"><summary><b>Akun Panitia</b> <small>buat PIN baru untuk divisi yang lupa</small></summary><div class="nt-pw">${d.panitia.map(p => `<div><b>${esc(p.nama)}</b><button type="button" class="btn sm" data-pin="reset" data-id="${esc(p.id)}">Buat PIN Baru</button></div>`).join('')}</div></details>` : ''}
  <div class="sec-t">Peserta SLS (${aktif().length})</div>${kotakCari()}
  ${!d.peserta.length ? '<p class="lgnote">Belum ada peserta.</p>' : !d.kelola ? daftarNama('peserta', d.peserta.filter(p => p.aktif).map(p => p.nama)) : `<div class="kartu">${lipatDaftar('peserta', d.peserta.map((p, i) => `<div data-nama="${esc(p.nama.toLowerCase())}"${p.aktif ? '' : ' class="mati"'}><small>${i + 1}</small><b>${esc(p.nama)}${p.aktif ? '' : ' <small>dikeluarkan</small>'}</b><select class="pilih-jk" data-id="${esc(p.id)}" aria-label="Ikhwan atau akhwat">${[['', 'Belum diisi'], ['L', 'Ikhwan'], ['P', 'Akhwat']].map(([v, n]) => `<option value="${v}"${(p.jk || '') === v ? ' selected' : ''}${v ? '' : ' disabled'}>${n}</option>`).join('')}</select>${menuLain(`<button type="button" data-a="reset" data-id="${esc(p.id)}">Reset PIN</button><button type="button"${p.aktif ? ' class="bahaya"' : ''} data-a="aktif" data-id="${esc(p.id)}" data-v="${p.aktif ? 0 : 1}">${p.aktif ? 'Keluarkan dari Seleksi' : 'Masukkan Lagi'}</button>`, p.nama)}</div>`), 'dft dft-peserta')}</div>`}`;
}
// link Meet selalu milik pewawancaranya, jadi tidak diketik lagi di jadwal
const meetPw = nama => ((S.d.pewawancara || []).find(x => x.nama === nama) || {}).tautan || '';
function formJadwal(p, i) {
  const j = jadwalDari(p.id);
  return `<details data-nama="${esc(p.nama.toLowerCase())}"><summary><small>${i + 1}</small><b>${esc(p.nama)}</b><span class="dft-info">${ringkasJadwal(p.id)}</span></summary><form data-f="jadwal" data-id="${esc(p.id)}">${tombolNt(p.id)}<div class="kol">
  <label>Tanggal<input type="date" name="tgl" value="${esc(j.tgl)}"></label><label>Jam (WIB)<input type="text" name="jam" value="${esc(j.jam)}" placeholder="09.00-09.30"></label>
  <label>Pewawancara<input type="text" name="pw" list="daftar-pw" value="${esc(j.pw)}"></label><label>Google Meet${meetPw(j.pw) ? `<span class="dft-ruang meet-ikut">${linkMeet(meetPw(j.pw))}</span>` : `<input type="text" name="tempat" value="${esc(j.tempat)}" placeholder="Mengikuti pewawancara">`}</label>
  <label>Status<select name="status">${['', 'selesai', 'tidak hadir'].map(s => `<option value="${s}" ${j.status === s ? 'selected' : ''}>${s || 'terjadwal'}</option>`).join('')}</select></label>
  <div class="baris" style="justify-content:flex-start"><button class="btn fill sm">Simpan</button>${j.tgl || j.jam || j.pw ? `<button type="button" class="btn sm" data-a="hapusjadwal" data-id="${esc(p.id)}">Hapus Jadwal</button>` : ''}</div></div></form></details>`;
}
// Status wawancara dihitung sendiri: ada jadwal atau belum, dan notulensinya sudah terkirim atau belum.
const KELOMPOK_WW = [['belum', 'Belum Pilih Jadwal'], ['akan', 'Belum Wawancara'], ['sudah', 'Sudah Wawancara'], ['semua', 'Semua']];
function statusWw(id) {
  const j = jadwalDari(id), n = S.d.notulensi || { sudah: {} };
  if (n.sudah[id] !== undefined || j.status === 'selesai') return { k: 'sudah', t: 'Sudah Wawancara', c: 'ok' };
  if (!j.tgl) return { k: 'belum', t: '', c: '' };
  const mulai = Date.parse(`${j.tgl}T${(j.jam || '23.59').slice(0, 5).replace('.', ':')}:00+07:00`);
  if (j.status === 'tidak hadir') return { k: 'akan', t: 'Tidak hadir', c: 'awas' };
  return mulai + 3600e3 < Date.now() ? { k: 'akan', t: 'Lewat, belum ada notulensi', c: 'awas' } : { k: 'akan', t: '', c: '' };
}
function ringkasJadwal(id) {
  const j = jadwalDari(id), s = statusWw(id), tanda = s.t ? `<b class="ww-tanda ${s.c}">${s.t}</b>` : '';
  if (!j.tgl && !j.jam && !j.pw) return `<span class="kosong">Belum ada jadwal</span><span>${tanda}</span>`;
  return `<span>${[j.tgl && tgl(j.tgl), j.jam].filter(Boolean).map(x => `<span class="utuh">${esc(x)}</span>`).join(', ')}</span><span>${esc(j.pw) || 'pewawancara menyusul'} ${tanda}</span>`;
}
function daftarJadwal() {
  const d = S.d, grup = { belum: [], akan: [], sudah: [], semua: aktif() };
  aktif().forEach(p => grup[statusWw(p.id).k].push(p));
  const waktuJ = p => { const j = jadwalDari(p.id); return (j.tgl || '9') + j.jam; };
  grup.akan.sort((a, b) => waktuJ(a).localeCompare(waktuJ(b))); grup.sudah.sort((a, b) => waktuJ(a).localeCompare(waktuJ(b)));
  const k = grup[S.jw] ? S.jw : 'belum', isi = grup[k];
  const baris = (p, i) => { const j = jadwalDari(p.id); return `<div data-nama="${esc(p.nama.toLowerCase())}"><small>${i + 1}</small><b>${esc(p.nama)}</b><span class="dft-info">${ringkasJadwal(p.id)}</span><span class="dft-ruang">${/^https:/.test(j.tempat) ? `<a href="${esc(j.tempat)}" target="_blank" rel="noopener">Buka ruang</a>` : esc(j.tempat)}</span></div>`; };
  return `<div class="ww-status" role="group" aria-label="Status wawancara">${KELOMPOK_WW.map(([v, n]) => `<button type="button" class="ww-angka" aria-pressed="${v === k}" data-a="jw" data-v="${v}"><b>${grup[v].length}</b><span>${n}</span></button>`).join('')}</div>
  ${isi.length ? `<div class="ww-alat">${kotakCari()}<button type="button" class="btn sm" data-a="salinnama">Salin Nama</button></div>${k === 'belum' && !d.kelola ? daftarNama('jadwal-belum', isi.map(p => p.nama)) : `<div class="kartu">${lipatDaftar('jadwal-' + k, isi.map(d.kelola ? formJadwal : baris), d.kelola ? `dft dft-jadwal dft-${k}` : 'dft dft-lihat')}</div>`}`
    : `<p class="lgnote">${{ belum: 'Semua peserta sudah memilih jadwal.', akan: 'Tidak ada yang sedang menunggu wawancara.', sudah: 'Belum ada yang diwawancarai.', semua: 'Belum ada peserta.' }[k]}</p>`}`;
}
function pJadwal() {
  const d = S.d, h = S.hasilTempel;
  if (!d.kelola) return daftarJadwal();
  // selama masih ada pewawancara yang belum mengisi jam, kartunya di atas
  const kn = kartuNotulensi(d.notulensi), dulu = d.pewawancara.some(p => p.aktif && !p.siap);
  return `${dulu ? kn : ''}${aktif().length ? daftarJadwal() : '<p class="lgnote">Masukkan peserta dulu di menu Peserta.</p>'}<div class="sec-t">Pengaturan</div>${dulu ? '' : kn}${kelolaPewawancara()}<details class="kartu"${S.tempel || h ? ' open' : ''}><summary><b>Tempel Jadwal dari Spreadsheet</b></summary><p class="hint">Kolom: Nama, Tanggal (2/1/2027), Jam, Pewawancara, Tempat/tautan.</p>
    <textarea id="tmp" rows="6">${esc(S.tempel || '')}</textarea>
    <div class="baris"><button class="btn" data-a="cektempel">Periksa Dulu</button>${h && !h.disimpan && h.jumlah ? `<button class="btn fill" data-a="simpantempel">Simpan ${h.jumlah} Jadwal</button>` : ''}</div>
    ${h ? `<div class="peringatan">${h.disimpan ? `${h.jumlah} jadwal disimpan.` : `${h.jumlah} baris siap disimpan.`} ${h.salah.length} baris bermasalah.</div>${h.salah.map(x => `<p>${esc(x)}</p>`).join('')}` : ''}
    ${(S.bentrok || []).length ? `<div class="peringatan">Pewawancara bentrok:<br>${S.bentrok.map(esc).join('<br>')}</div>` : ''}</details>`;
}
function pNilai() {
  const d = S.d;
  if (!d.tahap.some(t => t.id === S.tahap)) S.tahap = d.tahap[0].id;
  return `${d.bobot ? panelBobot() : ''}<div class="chips">${d.tahap.map(t => `<button class="chip" aria-pressed="${t.id === S.tahap}" data-a="pilihtahap" data-v="${esc(t.id)}">${esc(t.nama)}</button>`).join('')}</div>
  <p class="hint">Skor 0 sampai 100.${S.tahap === 'asesmen' ? ' Nilai Assessment terisi otomatis dari kunci jawaban; ubah dan simpan bila ingin menggantinya.' : ''}</p>${kotakCari()}
  ${!aktif().length ? '<p class="lgnote">Belum ada peserta.</p>' : `<div class="kartu">${lipatDaftar('nilai', aktif().map((p, i) => { const n = d.nilai.find(x => x.id === p.id && x.tahap === S.tahap) || { skor: '', catatan: '' };
    return `<form data-f="nilai" data-id="${esc(p.id)}" data-nama="${esc(p.nama.toLowerCase())}"><small>${i + 1}</small><b>${esc(p.nama)}</b><input type="text" name="skor" inputmode="decimal" value="${esc(n.skor)}" placeholder="Skor" aria-label="Skor ${esc(p.nama)}, 0 sampai 100"><textarea name="catatan" rows="1" placeholder="Catatan" aria-label="Catatan ${esc(p.nama)}">${esc(n.catatan)}</textarea><button class="btn fill sm">Simpan</button><select data-putusan="${esc(p.id)}" aria-label="Putusan ${esc(p.nama)}">${[['', 'Belum diputuskan'], ['lulus', 'Lolos'], ['tidak', 'Tidak lolos']].map(([v, t]) => `<option value="${v}" ${(d.putusan[p.id] || '') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></form>`; }), 'dft dft-nilai')}</div>`}`;
}
const tahapKiriman = () => S.d.tahap.filter(t => S.d.kelola || TAHAP_SEHAT.includes(t.id));
function pKiriman() {
  const d = S.d;
  if (!d.kiriman) return '<p class="lgnote">Server belum diperbarui ke versi yang menerima kiriman.</p>';
  const daftar = tahapKiriman();
  if (!daftar.length) return '<p class="lgnote">Belum ada tahap yang bisa kamu lihat.</p>';
  if (!daftar.some(t => t.id === S.tahap)) S.tahap = daftar[0].id;
  const ada = d.kiriman.filter(k => k.tahap === S.tahap), sudah = d.peserta.filter(p => ada.some(k => k.id === p.id)), belum = aktif().filter(p => !ada.some(k => k.id === p.id));
  return `<div class="chips">${daftar.map(t => `<button class="chip" aria-pressed="${t.id === S.tahap}" data-a="pilihtahap" data-v="${esc(t.id)}">${esc(t.nama)} (${d.kiriman.filter(k => k.tahap === t.id).length})</button>`).join('')}</div>
  <div class="baris"><p class="hint">${aktif().length - belum.length} dari ${aktif().length} peserta sudah mengirim</p>${ada.some(k => k.berkas) ? `<button class="btn sm fill" data-bk="t:${esc(S.tahap)}">Unduh Semua Berkas</button>` : ''}</div>${kotakCari()}
  ${lipatDaftar('kiriman', sudah.map(p => `<div class="kartu" data-nama="${esc(p.nama.toLowerCase())}"><b>${esc(p.nama)}</b>${ada.filter(k => k.id === p.id).map(k => isiKiriman(k, false)).join('')}</div>`), '') || '<p class="lgnote">Belum ada kiriman di tahap ini.</p>'}
  ${belum.length ? `<div class="sec-t">Belum Mengirim (${belum.length})</div>${daftarNama('belumkirim', belum.map(p => p.nama))}` : ''}`;
}
function pTahap() {
  return `<form data-f="tahap"><p class="hint">Tampil di halaman peserta. Tautan di Petunjuk ditulis satu per baris, mis. <b>Materi: https://...</b></p>
    <div class="baris" style="justify-content:flex-start"><button type="button" class="btn sm" data-a="susunbahan">Tambah Tahap Sesuai Bahan Seleksi</button><button type="button" class="btn sm" data-a="tambahtahap">Tambah Tahap Kosong</button></div>
    ${S.d.tahap.map(t => `<fieldset class="kartu dft-tahap" data-id="${esc(t.id)}"><details${/^Tahap Baru$/i.test(t.nama) ? ' open' : ''}><summary><b>${esc(t.nama)}</b><small>${t.mulai ? tglPendek(t.mulai) + (t.selesai && t.selesai !== t.mulai ? ` sampai ${tglPendek(t.selesai)}` : '') : 'Tanggal belum diisi'}</small><b class="stat${t.tampil ? ' ok' : ''}">${t.tampil ? 'Tampil' : 'Tersembunyi'}</b></summary><div class="kol">
    <label>Nama Tahap<input type="text" name="nama" value="${esc(t.nama)}"></label><label>Mulai<input type="date" name="mulai" value="${esc(t.mulai)}"></label><label>Selesai<input type="date" name="selesai" value="${esc(t.selesai)}"></label></div>
    <div class="isian" style="max-width:none;margin-top:8px"><label>Petunjuk<textarea name="info" rows="5">${esc(t.info)}</textarea></label><label>Tautan Utama (boleh kosong)<input type="url" name="tautan" value="${esc(t.tautan)}"></label>
    <label style="display:flex;gap:8px"><input type="checkbox" name="tampil" ${t.tampil ? 'checked' : ''}> Tampilkan ke peserta</label>
    <label style="display:flex;gap:8px"><input type="checkbox" name="kirim" ${t.kirim !== false ? 'checked' : ''}> Terima kiriman dari peserta</label>
    <div><button type="button" class="btn sm" data-a="hapustahap" data-id="${esc(t.id)}">Hapus Tahap</button></div></div></details></fieldset>`).join('')}<button class="btn fill">Simpan Tahapan</button></form>`;
}
function pUmum() {
  const u = S.d.umum, v = Object.values(S.d.putusan);
  return `${S.d.unggah ? pMaklumat() : ''}<form class="kartu isian" data-f="umum" style="max-width:none"><h3>Pengumuman Akhir</h3><p>${v.filter(x => x === 'lulus').length} lolos, ${v.filter(x => x === 'tidak').length} tidak lolos, ${aktif().filter(p => !S.d.putusan[p.id]).length} belum diputuskan.</p>
  <label>Pesan untuk yang Lolos<textarea name="lulus">${esc(u.lulus)}</textarea></label><label>Pesan untuk yang Tidak Lolos<textarea name="tidak">${esc(u.tidak)}</textarea></label>
  <label style="display:flex;gap:8px"><input type="checkbox" name="tampil" ${u.tampil ? 'checked' : ''}> Tampilkan hasil ke peserta sekarang</label><button class="btn fill">Simpan</button></form>`;
}
function vPanitia() {
  const d = S.d;
  if (d.nakes && S.tab === 'beranda') S.tab = 'chat'; // halaman awal Nakes adalah chat
  if (d.nakes) return kerangka([['chat', 'Chat Peserta', pChat, d.belum || 0], ['info', 'Beranda', berandaNakes]].concat(d.galeri ? [['galeri', 'Galeri', vGaleri]] : [], [['ibadah', 'Ibadah', vIbadah]]), 'Tenaga Kesehatan');
  // Nakes memakai akun Medik, jadi menu chatnya ditaruh paling depan
  const medik = d.chat === 'balas';
  const menu = [['beranda', 'Beranda', berandaPanitia]].concat(medik ? [['chat', 'Chat Peserta', pChat, d.belum || 0]] : [], [['peserta', 'Peserta', pPeserta], ['jadwal', 'Jadwal Wawancara', pJadwal]])
    .concat(d.isian && d.isian.length ? [['isian', 'Isian Peserta', pIsian]] : [])
    .concat(d.kelola || (d.kiriman && tahapKiriman().length) ? [['kiriman', 'Kiriman Peserta', pKiriman]] : [])
    .concat(d.chat && !medik ? [['chat', 'Chat Nakes', pChat]] : [])
    .concat(d.kelola ? [['nilai', 'Penilaian', pNilai], ['tahap', 'Tahapan', pTahap], ['umum', 'Pengumuman', pUmum]] : d.unggah ? [['umum', 'Pengumuman', pMaklumat]] : [])
    .concat(d.galeri ? [['galeri', 'Galeri', vGaleri]] : [])
    .concat(d.aturSembunyi ? [['tampilan', 'Atur Tampilan', pTampilan, (d.laporanAnonim || []).length]] : [])
    .concat([['ibadah', 'Ibadah', vIbadah], ['bingkai', 'Bingkai Foto', vBingkai]]);
  return kerangka(menu, d.kelola ? 'Panitia Pengelola' : d.kelolaIsian ? 'Panitia (mengelola isian)' : d.isian && d.isian.length ? 'Panitia (boleh membaca data kesehatan)' : 'Panitia (hanya melihat)');
}
function saring() {
  const q = S.cari.trim().toLowerCase();
  document.querySelectorAll('[data-nama]').forEach(e => { e.hidden = !!q && !e.dataset.nama.includes(q); });
  document.querySelectorAll('.lipat').forEach(l => { l.classList.toggle('cari', !!q); l.classList.toggle('nihil', !!q && ![...l.children].some(e => !e.hidden)); });
}
function render() {
  const y = scrollY;
  document.documentElement.classList.toggle('dasbor', !!S.d || !!S.pw);
  document.documentElement.classList.toggle('masuk', !S.d && !S.pw && !S.nt && !S.jam);
  $('#app').innerHTML = S.jam ? vJam() : S.nt ? vNotulensi() : S.pw ? vPewawancara() : !S.d ? vMasuk() : S.d.me.role === 'peserta' ? (S.isi ? `<div class="ds-form">${vIsi()}</div>` : vPeserta()) : vPanitia();
  if (!S.d && !S.pw && !S.pilih && S.lg === 'panitia' && window.SELEKSI_API) cari('');
  const pin = $('#msk-pin'); if (pin) pin.focus({ preventScroll: true });
  saring(); aturBagian(); scrollTo(0, y);
  // di layar sempit daftar tab digeser supaya tab yang sedang dibuka tetap terlihat
  const tab = document.querySelector('.ds-nav [aria-selected="true"]');
  if (tab) tab.parentNode.scrollLeft = tab.offsetLeft - 40;
  if (typeof sesudahRender === 'function') sesudahRender();
}

/* ---------- aksi ---------- */
let sibuk = false;
async function jalankan(f, tombol, tanda = 'Memuat…') {
  if (sibuk) return toast('Masih memproses yang tadi, sebentar ya.');
  sibuk = true; document.body.style.cursor = 'progress';
  const teks = tombol && tombol.textContent;
  if (tombol) { tombol.textContent = tanda; tombol.disabled = true; }
  try { await f(); } catch (e) { toast(e.message || 'Gagal, coba lagi.'); }
  if (tombol && tombol.isConnected) { tombol.textContent = teks; tombol.disabled = false; }
  sibuk = false; document.body.style.cursor = '';
}
const namaDari = id => (S.d.peserta.find(p => p.id === id) || {}).nama;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, v = b.dataset.v, id = b.dataset.id;
  if (a === 'lg') { S.lg = v; S.pilih = null; return render(); }
  if (a === 'pilih') { S.pilih = { id, nama: b.dataset.n }; return render(); }
  if (a === 'gantinama') { S.pilih = null; return render(); }
  if (a === 'keluar') return keluar();
  if (a === 'segarkan') return jalankan(async () => { await muat(); toast('Data terbaru dimuat.'); });
  if (a === 'tab' && (v === 'amalan' || v === 'pfisik')) return bukaAmalan(v);
  if (a === 'tab' && v === 'chat') return bukaChat();
  if (a === 'tab' && v === 'anonim') return bukaAnonim();
  if (a === 'tab') { S.tab = v; S.cari = ''; S.rekap = null; render(); scrollTo(0, 0); return ['beranda', 'jadwal', 'kiriman', 'isian', 'info', 'galeri', 'nilai', 'tampilan'].includes(v) ? segarkanDiam() : undefined; }
  if (a === 'kebantuan') { const x = $('#bantuan'); if (!x) return toast('Nomor panitia sedang dimuat, coba sebentar lagi.'); x.scrollIntoView({ behavior: 'smooth', block: 'center' }); return x.querySelector('a').focus({ preventScroll: true }); }
  if (a === 'bukaisian') return jalankan(() => bukaIsian(id), b);
  if (a === 'tutupisian') { S.isi = null; return jalankan(async () => { render(); scrollTo(0, 0); await muat(); }); }
  if (a === 'rekap') return jalankan(async () => { S.cari = ''; await muatRekap(S.d.isian.find(f => f.id === id)); scrollTo(0, 0); });
  if (a === 'tutuprekap') { S.rekap = null; S.cari = ''; render(); return jalankan(muat); }
  if (a === 'bukaform') { const f = S.d.isian.find(x => x.id === id); if (v === '0' && !confirm('Tutup formulir ini untuk peserta?')) return; if (v === '1' && f.menit && !confirm(`Buka ${f.nama} untuk semua peserta sekarang?`)) return; return jalankan(async () => { await geser(b, () => api('buka', { form: id, buka: v === '1' })); toast(v === '1' ? 'Formulir dibuka.' : 'Formulir ditutup.'); }); }
  if (a === 'hapusisian') {
    if (!confirm(`Hapus isian ${namaDari(id)}? Jawaban dan berkasnya hilang, lalu peserta bisa mengisi ulang.`)) return;
    return jalankan(async () => { const { form, data } = S.rekap; await api('hapusIsian', { form: form.id, id, kunci: data.kunci }); await muatRekap(form, data.kunci); toast('Isian dihapus.'); });
  }
  if (a === 'susunbahan' || a === 'tambahtahap' || a === 'hapustahap') {
    const list = bacaFormTahap();
    if (a === 'hapustahap') {
      if (list.length < 2) return toast('Minimal satu tahap.');
      if (!confirm('Hapus tahap ini? Berlaku setelah disimpan.')) return;
      S.d.tahap = list.filter(t => t.id !== id);
    } else {
      if (list.length >= 10) return toast('Paling banyak 10 tahap.');
      S.d.tahap = a === 'susunbahan' ? susunBahan(list) : list.concat(tahapKosong('t' + Date.now().toString(36), 'Tahap Baru'));
    }
    render(); return toast('Belum tersimpan. Tekan "Simpan Tahapan".');
  }
  if (a === 'unduh') return jalankan(() => unduh(id));
  if (a === 'hapuskirim') { if (!confirm('Hapus kiriman ini?')) return; return jalankan(async () => { await api('hapusKiriman', { kode: id }); await muat(); toast('Kiriman dihapus.'); }); }
  if (a === 'pilihtahap') { S.tahap = v; return render(); }
  if (a === 'jw') { S.jw = v; S.cari = ''; return render(); }
  if (a === 'salinnama') {
    const k = S.jw || 'belum', nama = aktif().filter(p => k === 'semua' || statusWw(p.id).k === k).map(p => p.nama).join('\n');
    return navigator.clipboard.writeText(nama).then(() => toast('Nama disalin. Tinggal ditempel di WhatsApp.'), () => toast('Peramban tidak mengizinkan menyalin.'));
  }
  if (a === 'lihatpin') { const p = $('#msk-pin'), buka = p.type === 'password'; p.type = buka ? 'text' : 'password'; b.textContent = buka ? 'Tutup' : 'Lihat'; b.setAttribute('aria-pressed', buka); return p.focus(); }
  if (a === 'tutuppin') { S.pin = null; return render(); }
  if (a === 'periksa' || a === 'impor') return jalankan(async () => { S.pratinjau = await api('impor', { teks: S.impTeks || '', simpan: a === 'impor' }); await muat(); });
  if (a === 'cektempel' || a === 'simpantempel') return jalankan(async () => { S.hasilTempel = await api('jadwalTempel', { teks: S.tempel || '', simpan: a === 'simpantempel' }); S.bentrok = S.hasilTempel.bentrok; await muat(); });
  if (a === 'hapusjadwal') { if (!confirm(`Hapus jadwal wawancara ${namaDari(id)}?`)) return; return jalankan(async () => { await api('jadwal', { id, tgl: '', jam: '', pw: '', tempat: '', status: '' }); await muat(); toast('Jadwal dihapus.'); }); }
  if (a === 'reset') { if (!confirm(`Buat PIN baru untuk ${namaDari(id)}? PIN lamanya tidak berlaku lagi di web seleksi.`)) return; return jalankan(async () => { const j = await api('reset', { id }); S.pin = { nama: namaDari(id), pin: j.pin }; await muat(); scrollTo(0, 0); }); }
  if (a === 'aktif') { if (v === '0' && !confirm(`Keluarkan ${namaDari(id)} dari seleksi?`)) return; return jalankan(async () => { await api('aktif', { id, aktif: v === '1' }); await muat(); }); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { clearTimeout(tc); tc = setTimeout(() => cari(t.value.trim()), 400); }
  if (t.id === 'imp') { S.impTeks = t.value; S.pratinjau = null; }
  if (t.id === 'tmp') { S.tempel = t.value; S.hasilTempel = null; }
  if (t.id === 'saring') { S.cari = t.value; saring(); }
  if (t.type !== 'file') catatIsian(t);
});
// Simpan tidak merender ulang daftar, supaya isian lain yang belum disimpan tidak hilang.
document.addEventListener('change', e => {
  if (e.target.type === 'file') return catatIsian(e.target);
  if (e.target.id === 'tglrekap') return jalankan(() => muatRekap(S.rekap.form, e.target.value));
  if (e.target.classList.contains('pilih-jk')) {
    const peserta = e.target.dataset.id, jk = e.target.value;
    return jalankan(async () => { await api('jk', { id: peserta, jk }); await muat(); toast('Disimpan.'); });
  }
  const id = e.target.dataset.putusan; if (!id) return;
  const putusan = e.target.value;
  jalankan(async () => { await api('putusan', { id, putusan }); S.d.putusan[id] = putusan; toast('Putusan disimpan.'); });
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, jenis = f.dataset.f, x = Object.fromEntries(new FormData(f)), id = f.dataset.id;
  if (!jenis) return; // formulir lain punya pendengarnya sendiri
  const tombol = e.submitter;
  jalankan(async () => {
    if (jenis === 'isiform') return kirimIsian(false);
    if (jenis === 'login') {
      const j = await api('login', { role: S.lg, id: S.pilih.id, pin: x.pin });
      S.token = j.token; simpan('sls_seleksi_token', j.token); S.pilih = null; S.tab = 'beranda'; await muat(); scrollTo(0, 0);
      if (j.token && S.d.me.role === 'peserta' && (S.d.maklumat || []).some(m => !mkDitutup().includes(m.kode))) bunyikan('pengumuman');
    }
    if (jenis === 'kirim') {
      const berkas = f.elements.berkas.files[0];
      if (!berkas && !x.tautan.trim() && !x.catatan.trim()) return toast('Isi berkas, tautan, atau tulisan dulu.');
      if (berkas && berkas.size > MAKS_BERKAS) return toast('Berkas lebih dari 10 MB. Unggah ke Drive lalu kirim tautannya.');
      toast('Mengirim, jangan tutup halaman...');
      await api('kirim', { tahap: f.dataset.tahap, berkas: berkas ? berkas.name : '', data: berkas ? await bacaBerkas(berkas) : '', tautan: x.tautan, catatan: x.catatan });
      await muat(); toast('Terkirim ke panitia.');
    }
    if (jenis === 'tambah') { const j = await api('tambah', { nama: x.nama }); S.pin = { nama: x.nama, pin: j.pin }; await muat(); scrollTo(0, 0); }
    if (jenis === 'jadwal') {
      const j = await api('jadwal', { id, ...x });
      const d = await api('data'); S.d = d; S.bentrok = j.bentrok;
      render(); // peserta bisa pindah kelompok
      toast(j.bentrok.length ? 'Tersimpan, tetapi ada pewawancara bentrok: ' + j.bentrok[0] : 'Jadwal disimpan.');
    }
    if (jenis === 'nilai') {
      await api('nilai', { id, tahap: S.tahap, ...x });
      S.d.nilai = S.d.nilai.filter(n => !(n.id === id && n.tahap === S.tahap)).concat({ id, tahap: S.tahap, skor: x.skor, catatan: x.catatan });
      toast('Nilai disimpan.');
    }
    if (jenis === 'tahap') {
      const list = bacaFormTahap();
      if (list.some(t => /docs\.google\.com\/forms\/d\/(?!e\/)\S+\/edit/.test(t.info + ' ' + t.tautan))) return toast('Ada tautan editor Google Form (/edit). Pakai tautan dari tombol Kirim.');
      await api('tahap', { list }); await muat(); toast('Tahapan disimpan.');
    }
    if (jenis === 'umum') {
      if (x.tampil && !S.d.umum.tampil && !confirm('Hasil akan langsung terlihat oleh peserta. Lanjutkan?')) return;
      await api('umumkan', { tampil: !!x.tampil, lulus: x.lulus, tidak: x.tidak }); await muat(); toast('Pengumuman disimpan.');
    }
  }, tombol, jenis === 'login' ? 'Masuk…' : 'Menyimpan…');
});
// menunggu semua berkas skrip lain siap
document.addEventListener('DOMContentLoaded', () => { muatBantuan(); render(); if (S.pw) mulaiPw(); else if (S.token) jalankan(muat); });
document.addEventListener('toggle', e => { if (e.target.id === 'kartu-not') S.bukaNot = e.target.open; }, true);
// baris penilaian yang diubah menonjolkan tombol Simpannya
document.addEventListener('input', e => { const f = e.target.form; if (f && f.dataset.f === 'nilai' && e.target.name) f.classList.add('ubah'); });
