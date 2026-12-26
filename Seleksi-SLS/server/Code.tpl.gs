// Seleksi Sumatera Leadership Summit: server Google Apps Script.
// Tempel ke Apps Script milik Google Sheet BARU, jalankan fungsi siapkan() sekali, lalu Deploy sebagai Web app.
const SALT = '__SALT__';               // sama dengan Forum Surau supaya PIN lama berlaku
const RAHASIA = '__RAHASIA__';         // penanda sesi, khusus web seleksi
const ID_SHEET_LAMA = '__ID_SHEET_LAMA__'; // Sheet Forum Surau, hanya DIBACA

const PENGELOLA = ['kapro', 'sc'];     // divisi panitia yang boleh mengelola dan melihat nilai
const SEHAT = ['kapro', 'sc', 'msdm', 'medik']; // yang boleh membaca hal berhubungan dengan kesehatan
const TAHAP_SEHAT = ['fisik', 'mcu', 'amyau'];  // tahap yang kirimannya dianggap data kesehatan
const MASA_TOKEN_MS = 3 * 24 * 3600 * 1000;
const MAKS_PERCOBAAN = 5;
const ALFABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const MAKS_BERKAS = 10 * 1024 * 1024;  // per berkas; yang lebih besar dikirim sebagai tautan
const MAKS_KIRIMAN = 10;               // per peserta per tahap
const FOLDER_KIRIMAN = 'Kiriman Seleksi SLS'; // folder Drive pribadi, tidak dibagikan
const JENIS_BERKAS = {
  pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  txt: 'text/plain', zip: 'application/zip', mp3: 'audio/mpeg', m4a: 'audio/mp4', mp4: 'video/mp4', mov: 'video/quicktime'
};
const KOLOM = {
  akun: ['peran', 'id', 'nama', 'hash', 'versi', 'aktif', 'masuk terakhir'],
  wawancara: ['id', 'nama', 'tanggal', 'jam', 'pewawancara', 'tempat / tautan', 'status'],
  penilaian: ['id', 'nama', 'tahap', 'skor', 'catatan', 'oleh', 'waktu'],
  hasil: ['id', 'nama', 'putusan'],
  pengaturan: ['kunci', 'isi'],
  kiriman: ['kode', 'id', 'nama', 'tahap', 'berkas', 'id berkas', 'ukuran', 'tautan', 'catatan', 'waktu'],
  jawaban: ['kode', 'id', 'nama', 'form', 'kunci', 'mulai', 'waktu', 'data'],
  chat: ['kode', 'peserta', 'dari', 'nama', 'peran', 'teks', 'waktu', 'dibaca'],
  push: ['akun', 'endpoint', 'waktu']
};
// Isi formulir. Jangan taruh di repo publik: memuat soal assessment.
const FORMULIR = /*FORMULIR*/[]/*AKHIR*/;
// Daftar pewawancara dan jenis kelamin peserta (L ikhwan, P akhwat). Berisi nama dan data pribadi: jangan taruh di repo publik.
const PEWAWANCARA_AWAL = /*PW*/[]/*AKHIR_PW*/;
const JK_AWAL = /*JK*/{}/*AKHIR_JK*/;
const TAHAP_AWAL = [
  { id: 'asesmen', nama: 'Assessment test', mulai: '2026-12-30', selesai: '2026-12-31', tampil: true, kirim: false, info: 'Soalnya ada di bagian "Isian", dibuka panitia saat jadwalnya.', tautan: '' },
  { id: 'fisik', nama: 'Tes fisik', mulai: '', selesai: '', tampil: false, kirim: false, info: '', tautan: '' },
  { id: 'wawancara', nama: 'Wawancara', mulai: '2027-01-01', selesai: '2027-01-11', tampil: true, kirim: true, info: 'Pilih sendiri tanggal dan jammu di halaman Wawancara.', tautan: '' }
];

// ---------- alat bantu ----------
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function gagal_(pesan, err) { return { ok: false, error: pesan, err: err }; }
function hex_(bytes) { return bytes.map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join(''); }
function sha_(s) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }
function normPin_(p) { return String(p == null ? '' : p).toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function hashPin_(peran, id, pin) { return sha_(SALT + '|' + peran + '|' + id + '|' + normPin_(pin)); }
function ttd_(s) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, RAHASIA)); }
function sama_(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
function pinBaru_() {
  const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + '|' + Date.now() + '|' + RAHASIA);
  let s = '';
  for (let i = 0; i < 8; i++) s += ALFABET.charAt(((b[i] + 256) % 256) % ALFABET.length);
  return s;
}
function kunciNama_(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
function teks_(v, maks) { return String(v == null ? '' : v).replace(/\r/g, '').trim().slice(0, maks || 200); }
function sel_(v) { const s = String(v == null ? '' : v); return /^[=+\-@]/.test(s) ? "'" + s : s; } // cegah jadi rumus
function kunci_(f) { const l = LockService.getScriptLock(); l.waitLock(25000); try { return f(); } finally { l.releaseLock(); } }

// ---------- tabel di Sheet (semua sel teks biasa) ----------
function tab_(nama) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(nama);
  if (!s) { s = ss.insertSheet(nama); s.getRange(1, 1, 1, KOLOM[nama].length).setValues([KOLOM[nama]]); s.setFrozenRows(1); }
  return s;
}
function baca_(nama) {
  const s = tab_(nama), n = s.getLastRow();
  if (n < 2) return [];
  return s.getRange(2, 1, n - 1, KOLOM[nama].length).getDisplayValues().filter(function (r) { return r[0] !== ''; });
}
function tulis_(nama, rows) {
  const s = tab_(nama), k = KOLOM[nama].length, lama = s.getLastRow() - 1;
  if (rows.length) {
    cukup_(s, rows.length + 1);
    const r = s.getRange(2, 1, rows.length, k);
    r.setNumberFormat('@');
    r.setValues(rows.map(function (x) { return x.map(sel_); }));
  }
  if (lama > rows.length) s.getRange(2 + rows.length, 1, lama - rows.length, k).clearContent();
}
function cukup_(s, baris) { const m = s.getMaxRows(); if (baris > m) s.insertRowsAfter(m, baris - m + 500); }
function atur_(kunci, bawaan) {
  const r = baca_('pengaturan').filter(function (x) { return x[0] === kunci; })[0];
  if (!r) return bawaan;
  try { return JSON.parse(r[1]); } catch (e) { return bawaan; }
}
function simpanAtur_(kunci, isi) {
  const rows = baca_('pengaturan').filter(function (x) { return x[0] !== kunci; });
  rows.push([kunci, JSON.stringify(isi)]);
  tulis_('pengaturan', rows);
}

// ---------- akun ----------
function akun_() {
  const c = CacheService.getScriptCache(), x = c.get('akun');
  if (x) return JSON.parse(x);
  const m = {};
  baca_('akun').forEach(function (r) { m[r[0] + '|' + r[1]] = { r: r[0], i: r[1], n: r[2], h: r[3], v: Number(r[4]) || 1, a: r[5] !== '0' }; });
  c.put('akun', JSON.stringify(m), 600);
  return m;
}
function segarkanAkun_() { CacheService.getScriptCache().remove('akun'); }
function akunLama_() {
  const s = SpreadsheetApp.openById(ID_SHEET_LAMA).getSheetByName('akun');
  if (!s) throw new Error('Tab "akun" tidak ada di Sheet Forum Surau');
  const n = s.getLastRow();
  return (n < 2 ? [] : s.getRange(2, 1, n - 1, 10).getDisplayValues()).map(function (r) {
    return { r: r[0], i: r[1], n: r[2], h: r[5], a: r[9] !== '0' };
  }).filter(function (a) { return a.i && a.h; });
}
/** Jalankan SEKALI dari editor: membuat tab dan menyalin akun panitia (PIN sama). Peserta sengaja kosong. */
function siapkan() {
  Object.keys(KOLOM).forEach(tab_);
  const rows = baca_('akun');
  const ada = {};
  rows.forEach(function (r) { ada[r[0] + '|' + r[1]] = 1; });
  let n = 0;
  akunLama_().forEach(function (a) {
    if (a.r === 'panitia' && a.a && !ada['panitia|' + a.i]) { rows.push(['panitia', a.i, a.n, a.h, '1', '1', '']); n++; }
  });
  tulis_('akun', rows);
  segarkanAkun_();
  if (!baca_('pengaturan').some(function (x) { return x[0] === 'tahap'; })) simpanAtur_('tahap', TAHAP_AWAL);
  folder_(); // sekaligus meminta izin Drive
  vapid_();  // kunci notifikasi; izin "layanan eksternal" ikut diminta saat fungsi ini dijalankan
  console.log('Siap. Akun panitia disalin: ' + n);
  return n;
}

function token_(a) {
  const p = Utilities.base64EncodeWebSafe(JSON.stringify({ r: a.r, i: a.i, v: a.v, e: Date.now() + MASA_TOKEN_MS }));
  return p + '.' + ttd_(p);
}
function pemilik_(t) {
  const bag = String(t || '').split('.');
  if (bag.length !== 2 || !sama_(ttd_(bag[0]), bag[1])) return null;
  let p;
  try { p = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(bag[0])).getDataAsString()); } catch (e) { return null; }
  if (!p || p.e < Date.now()) return null;
  const a = akun_()[p.r + '|' + p.i];
  return a && a.v === p.v && a.a ? a : null;
}
// Nama peserta tidak dibagikan sebagai daftar: harus diketik minimal 3 huruf, hasil dibatasi.
function cari_(b) {
  const semua = akun_(), peran = b.role === 'panitia' ? 'panitia' : 'peserta', q = kunciNama_(b.q);
  if (peran === 'peserta' && q.length < 3) return { ok: true, hasil: [] };
  const hasil = Object.keys(semua).map(function (k) { return semua[k]; })
    .filter(function (a) { return a.r === peran && a.a && (peran === 'panitia' || kunciNama_(a.n).indexOf(q) >= 0); })
    .slice(0, peran === 'panitia' ? 20 : 8).map(function (a) { return { id: a.i, nama: a.n }; });
  return { ok: true, hasil: hasil };
}
function masuk_(b) {
  const peran = String(b.role || ''), id = String(b.id || '');
  const a = akun_()[peran + '|' + id];
  if (!a || !a.a) return gagal_('Akun tidak ditemukan atau tidak terdaftar di tahap seleksi');
  const c = CacheService.getScriptCache(), fk = 'gagal|' + peran + '|' + id, n = Number(c.get(fk) || 0);
  if (n >= MAKS_PERCOBAAN) return gagal_('Terlalu banyak PIN salah. Tunggu 10 menit.', 'kunci');
  if (!sama_(hashPin_(peran, id, b.pin), a.h)) {
    c.put(fk, String(n + 1), 600);
    Utilities.sleep(600);
    return gagal_('PIN salah. Sisa percobaan: ' + (MAKS_PERCOBAAN - n - 1));
  }
  c.remove(fk);
  return { ok: true, token: token_(a) };
}

// ---------- data untuk halaman ----------
function baris_(r) { return { id: r[0], nama: r[1], tgl: r[2], jam: r[3], pw: r[4], tempat: r[5], status: r[6] }; }
function data_(a) {
  const tahap = atur_('tahap', TAHAP_AWAL), umum = atur_('pengumuman', { tampil: false, lulus: '', tidak: '' });
  const me = { role: a.r, id: a.i, nama: a.n };
  // Nakes hanya perlu nama peserta untuk chat, tidak data seleksi lainnya
  if (nakes_(a)) {
    const jk = petaJk_();
    return Object.assign({ ok: true, me: me, nakes: true, peserta: daftarPeserta_().filter(function (p) { return p.aktif; }).map(function (p) { return { id: p.id, nama: p.nama, aktif: true, jk: jk[p.id] || '' }; }) }, infoChat_(a));
  }
  const daftarPw = pewawancara_();
  const jadwal = baca_('wawancara').map(baris_).map(function (j) { return ruangJadwal_(j, daftarPw); });
  if (a.r === 'peserta') {
    const milik = jadwal.filter(function (j) { return j.id === a.i; })[0] || null;
    if (milik) milik.wa = (daftarPw.filter(function (p) { return kunciNama_(p.nama) === kunciNama_(milik.pw); })[0] || {}).wa || '';
    let hasil = null;
    if (umum.tampil) {
      const h = baca_('hasil').filter(function (r) { return r[0] === a.i; })[0];
      if (h && h[2]) hasil = { putusan: h[2], pesan: h[2] === 'lulus' ? umum.lulus : umum.tidak };
    }
    const kiriman = kirimanTahap_().filter(function (r) { return r[1] === a.i; }).map(kiriman_);
    const o = { ok: true, me: me, tahap: tahap.filter(function (t) { return t.tampil; }), jadwal: milik, slot: slotPeserta_(a), hasil: hasil, kiriman: kiriman, isian: isianPeserta_(a) };
    return Object.assign(o, infoChat_(a));
  }
  const kelola = PENGELOLA.indexOf(a.i) >= 0;
  const semua = akun_(), jkSemua = petaJk_();
  const o = {
    ok: true, me: me, kelola: kelola, tahap: tahap, jadwal: jadwal,
    pewawancara: daftarPw, daftarBuka: atur_('daftarWawancara', true) !== false, tanggalWawancara: tanggalWawancara_(), slotJam: SLOT_JAM,
    peserta: Object.keys(semua).map(function (k) { return semua[k]; }).filter(function (x) { return x.r === 'peserta'; })
      .map(function (x) { return { id: x.i, nama: x.n, aktif: x.a, jk: jkSemua[x.i] || '' }; }),
    isian: isianPanitia_(a)
  };
  Object.assign(o, infoChat_(a));
  if (kelola) o.nakes_akun = daftarNakes_();
  if (bolehLihat_(a, true)) o.kiriman = kirimanTahap_().filter(function (r) { return kelola || TAHAP_SEHAT.indexOf(r[3]) >= 0; }).map(kiriman_);
  if (kelola) {
    o.umum = umum;
    o.nilai = baca_('penilaian').map(function (r) { return { id: r[0], tahap: r[2], skor: r[3], catatan: r[4], oleh: r[5] }; });
    o.putusan = {};
    baca_('hasil').forEach(function (r) { o.putusan[r[0]] = r[2]; });
  }
  return o;
}

// ---------- kiriman peserta (berkas, tautan, tulisan) ----------
function kiriman_(r) { return { kode: r[0], id: r[1], nama: r[2], tahap: r[3], berkas: r[4], ukuran: Number(r[6]) || 0, tautan: r[7], catatan: r[8], waktu: r[9] }; }
// Berkas milik formulir (tahap "f-...") tidak ikut daftar kiriman; dibuka lewat rekap formulirnya.
function kirimanTahap_() { return baca_('kiriman').filter(function (r) { return r[3].indexOf('f-') !== 0; }); }
function folder_() {
  const id = atur_('folder', '');
  if (id) {
    try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { /* folder sudah hilang, buat lagi */ }
  }
  const baru = DriveApp.createFolder(FOLDER_KIRIMAN);
  simpanAtur_('folder', baru.getId());
  return baru;
}
function terbuka_(idTahap) { return atur_('tahap', TAHAP_AWAL).some(function (t) { return t.id === idTahap && t.tampil && t.kirim !== false; }); }
function buang_(idBerkas) { if (idBerkas) { try { DriveApp.getFileById(idBerkas).setTrashed(true); } catch (e) { /* sudah hilang */ } } }
function berkasMasuk_(b) {
  const nama = String(b.berkas || '').replace(/[\\\/\r\n\t]/g, '_').replace(/^[=+\-@\s]+/, '').slice(-120);
  const x = /\.([a-z0-9]+)$/i.exec(nama);
  const mime = x && Object.prototype.hasOwnProperty.call(JENIS_BERKAS, x[1].toLowerCase()) ? JENIS_BERKAS[x[1].toLowerCase()] : '';
  if (!mime) return { error: 'Jenis berkas tidak diterima. Pakai PDF, foto, Word, PowerPoint, Excel, ZIP, audio, atau video.' };
  const besar = 'Berkas terlalu besar (maksimal 10 MB).';
  if (String(b.data).length > MAKS_BERKAS * 4 / 3 + 4) return { error: besar };
  const bytes = Utilities.base64Decode(String(b.data));
  if (bytes.length > MAKS_BERKAS) return { error: besar };
  return { nama: nama, mime: mime, bytes: bytes };
}
function kirim_(a, b) {
  const tahap = String(b.tahap || '');
  if (!terbuka_(tahap)) return gagal_('Pengiriman untuk tahap ini sedang ditutup');
  const tautan = String(b.tautan || '').trim(), catatan = teks_(b.catatan, 3000);
  if (tautan && !(tautan.length <= 500 && /^https:\/\/\S+$/.test(tautan))) return gagal_('Tautan harus diawali https:// dan paling panjang 500 huruf');
  let nama = '', mime = '', bytes = null;
  if (b.data) {
    const m = berkasMasuk_(b);
    if (m.error) return gagal_(m.error);
    nama = m.nama; mime = m.mime; bytes = m.bytes;
  }
  if (!bytes && !tautan && !catatan) return gagal_('Isi berkas, tautan, atau tulisan dulu');
  const penuh = function (rows) { return rows.filter(function (r) { return r[1] === a.i && r[3] === tahap; }).length >= MAKS_KIRIMAN; };
  const pesanPenuh = 'Sudah ' + MAKS_KIRIMAN + ' kiriman di tahap ini. Hapus salah satu dulu.';
  if (penuh(baca_('kiriman'))) return gagal_(pesanPenuh);
  const berkas = bytes ? folder_().createFile(Utilities.newBlob(bytes, mime, a.n + ' - ' + tahap + ' - ' + nama)) : null;
  return kunci_(function () {
    const rows = baca_('kiriman');
    if (penuh(rows)) { if (berkas) buang_(berkas.getId()); return gagal_(pesanPenuh); }
    rows.push([Utilities.getUuid(), a.i, a.n, tahap, nama, berkas ? berkas.getId() : '', bytes ? String(bytes.length) : '', tautan, catatan, new Date().toISOString()]);
    tulis_('kiriman', rows);
    return { ok: true };
  });
}
function hapusKiriman_(a, b) {
  return kunci_(function () {
    const rows = baca_('kiriman');
    const r = rows.filter(function (x) { return x[0] === String(b.kode) && x[1] === a.i; })[0];
    if (!r) return gagal_('Kiriman tidak ditemukan');
    if (!terbuka_(r[3])) return gagal_('Pengiriman sudah ditutup, jadi tidak bisa dihapus');
    buang_(r[5]);
    tulis_('kiriman', rows.filter(function (x) { return x !== r; }));
    return { ok: true };
  });
}
// Berkas hanya bisa diambil pemiliknya atau panitia yang berhak; foldernya sendiri tetap pribadi.
function berkas_(a, b) {
  const r = baca_('kiriman').filter(function (x) { return x[0] === String(b.kode); })[0];
  let sehat = false;
  if (r) { const f = r[3].indexOf('f-') === 0 ? formDari_(r[3].slice(2)) : null; sehat = f ? !!f.sehat : TAHAP_SEHAT.indexOf(r[3]) >= 0; }
  const boleh = r && (a.r === 'peserta' ? r[1] === a.i : bolehLihat_(a, sehat));
  if (!boleh || !r[5]) return gagal_('Berkas tidak ditemukan');
  return { ok: true, nama: r[4], data: Utilities.base64Encode(DriveApp.getFileById(r[5]).getBlob().getBytes()) };
}

// ---------- formulir seleksi ----------
function formDari_(id) { return FORMULIR.filter(function (f) { return f.id === id; })[0]; }
function bolehLihat_(a, sehat) { return a.r === 'panitia' && (sehat ? SEHAT : PENGELOLA).indexOf(a.i) >= 0; }
function hariIni_() { return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10); } // WIB
function jamKini_() { return new Date(Date.now() + 7 * 3600000).toISOString().slice(11, 16); } // WIB
// Pertanyaan bersyarat: hanya berlaku bila jawaban pertanyaan sebelumnya cocok.
function tampil_(q, data) { if (!q.bila) return true; const v = data[q.bila.s] || ''; return q.bila.bukan ? v !== q.bila.v : v === q.bila.v; }
function bukaForm_(f, atur) { atur = atur || atur_('buka', {}); return Object.prototype.hasOwnProperty.call(atur, f.id) ? !!atur[f.id] : !!f.buka; }
function jumlahSoal_(f) { return f.butir.filter(function (q) { return q.t !== 'bagian'; }).length; }
// Kolom data (jawaban) tidak ikut dibaca saat hanya mencari baris, supaya ringan.
function indeks_() { const s = tab_('jawaban'), n = s.getLastRow(); return n < 2 ? [] : s.getRange(2, 1, n - 1, 7).getDisplayValues(); }
function cariJawaban_(id, form, kunci) {
  const x = indeks_();
  for (let i = 0; i < x.length; i++) if (x[i][1] === id && x[i][3] === form && x[i][4] === kunci) return { baris: i + 2, r: x[i] };
  return null;
}
function urai_(v) { try { return JSON.parse(v || '{}'); } catch (e) { return {}; } }
function ambilData_(baris) { return urai_(tab_('jawaban').getRange(baris, 8, 1, 1).getDisplayValues()[0][0]); }
function tulisBaris_(baris, r) {
  const s = tab_('jawaban');
  cukup_(s, baris);
  const g = s.getRange(baris, 1, 1, r.length);
  g.setNumberFormat('@');
  g.setValues([r.map(sel_)]);
}
function sisaDetik_(f, mulai) { return Math.round(f.menit * 60 - (Date.now() - Date.parse(mulai)) / 1000); }
function isianPeserta_(a) {
  const milik = indeks_().filter(function (r) { return r[1] === a.i; }), atur = atur_('buka', {}), hari = hariIni_();
  return FORMULIR.map(function (f) {
    const kunci = f.harian ? hari : '';
    const r = milik.filter(function (x) { return x[3] === f.id && x[4] === kunci; })[0];
    const o = { id: f.id, nama: f.nama, info: f.info, sehat: !!f.sehat, buka: bukaForm_(f, atur), harian: !!f.harian, sekali: !!f.sekali, menit: f.menit || 0, soal: jumlahSoal_(f), terkirim: r ? r[6] : '', mulai: r ? r[5] : '' };
    if (f.maksKeluar) o.maksKeluar = f.maksKeluar;
    if (f.menit && r && !r[6]) o.sisa = Math.max(0, sisaDetik_(f, r[5]));
    if (f.harian) o.hari = milik.filter(function (x) { return x[3] === f.id && x[6]; }).length;
    return o;
  });
}
function isianPanitia_(a) {
  const idx = indeks_(), atur = atur_('buka', {}), hari = hariIni_();
  return FORMULIR.filter(function (f) { return bolehLihat_(a, f.sehat); }).map(function (f) {
    const kunci = f.harian ? hari : '';
    return { id: f.id, nama: f.nama, sehat: !!f.sehat, buka: bukaForm_(f, atur), harian: !!f.harian, menit: f.menit || 0, soal: jumlahSoal_(f),
      jumlah: idx.filter(function (r) { return r[3] === f.id && r[4] === kunci && r[6]; }).length };
  });
}
// Soal hanya dikirim satu formulir setiap kali; soal berbatas waktu baru dikirim setelah Mulai.
function formulir_(a, b) {
  const f = formDari_(String(b.form));
  if (!f) return gagal_('Formulir tidak dikenali');
  const kunci = f.harian ? hariIni_() : '', ada = cariJawaban_(a.i, f.id, kunci), terkirim = ada ? ada.r[6] : '';
  if (terkirim && (f.sekali || f.menit)) return { ok: true, selesai: true, terkirim: terkirim };
  if (!bukaForm_(f) && !(f.menit && ada)) return gagal_('Formulir ini sedang ditutup');
  const o = { ok: true, butir: f.butir, kunci: kunci, terkirim: terkirim, jawaban: ada && terkirim ? ambilData_(ada.baris) : {} };
  if (f.harian) {
    o.batas = f.batas || '';
    o.riwayat = baca_('jawaban').filter(function (r) { return r[1] === a.i && r[3] === f.id && r[6]; })
      .map(function (r) { return { kunci: r[4], data: urai_(r[7]) }; });
  }
  if (f.menit) {
    if (!ada) return gagal_('Tekan Mulai dulu');
    o.sisa = sisaDetik_(f, ada.r[5]);
    if (o.sisa <= -240) return gagal_('Waktu pengerjaan sudah habis. Hubungi panitia.', 'waktu');
    if (f.maksKeluar) { o.mulai = ada.r[5]; o.maksKeluar = f.maksKeluar; o.keluar = (ambilData_(ada.baris)._keluar || []).length; }
  }
  return o;
}
function mulai_(a, b) {
  const f = formDari_(String(b.form));
  if (!f || !f.menit) return gagal_('Formulir tidak dikenali');
  if (!bukaForm_(f)) return gagal_('Formulir ini sedang ditutup');
  kunci_(function () {
    if (!cariJawaban_(a.i, f.id, '')) tulisBaris_(tab_('jawaban').getLastRow() + 1, [Utilities.getUuid(), a.i, a.n, f.id, '', new Date().toISOString(), '', '{}']);
  });
  return formulir_(a, b);
}
function nilaiIsian_(q, v) {
  v = String(v == null ? '' : v);
  if (q.t === 'pilihan' || q.t === 'skala' || q.t === 'centang') return v === '' || q.o.indexOf(v) >= 0 ? v : null;
  if (q.t === 'hitung') { v = v.trim(); return v === '' || (/^\d{1,5}(\.\d{1,2})?$/.test(v) && Number(v) <= q.max) ? v : null; }
  if (q.t === 'angka') { v = v.trim(); return v === '' || /^\d{1,4}$/.test(v) ? v : null; }
  if (q.t === 'jam') { v = v.trim(); return v === '' || /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : null; }
  if (q.t === 'tautan') { v = v.trim(); return v === '' || (v.length <= 500 && /^https:\/\/\S+$/.test(v)) ? v : null; }
  return teks_(v, q.t === 'paragraf' ? 1500 : 300);
}
// Keluar dari halaman ujian dicatat di server supaya hitungannya tidak hilang walau halaman dimuat ulang.
function langgar_(a, b) {
  const f = formDari_(String(b.form));
  if (!f || !f.maksKeluar) return gagal_('Formulir tidak dikenali');
  return kunci_(function () {
    const ada = cariJawaban_(a.i, f.id, '');
    if (!ada) return gagal_('Tekan Mulai dulu');
    if (ada.r[6]) return { ok: true, selesai: true };
    const data = ambilData_(ada.baris), daftar = data._keluar || [];
    const jenis = ['tab', 'jendela', 'layar penuh'].indexOf(b.jenis) >= 0 ? b.jenis : 'tab';
    // nomor urut dari halaman mencegah satu kejadian tercatat dua kali
    const sampai = Math.min(Number(b.ke) || daftar.length + 1, daftar.length + 1, 20);
    if (sampai > daftar.length) daftar.push({ w: new Date().toISOString(), j: jenis });
    data._keluar = daftar;
    // jawaban sementara ikut disimpan, supaya tetap ada walau halamannya tidak pernah dibuka lagi
    const masuk = b.jawaban || {};
    f.butir.forEach(function (q) {
      if (q.t === 'bagian' || q.t === 'berkas') return;
      const x = nilaiIsian_(q, masuk[q.id]);
      if (x) data[q.id] = x;
    });
    const habis = daftar.length >= f.maksKeluar && sisaDetik_(f, ada.r[5]) >= -300;
    if (habis) data._otomatis = 'keluar halaman ' + daftar.length + ' kali';
    const isi = JSON.stringify(data);
    if (isi.length > 45000) return gagal_('Jawaban terlalu panjang');
    tulisBaris_(ada.baris, [ada.r[0], ada.r[1], ada.r[2], ada.r[3], ada.r[4], ada.r[5], habis ? new Date().toISOString() : '', isi]);
    return { ok: true, keluar: daftar.length, maks: f.maksKeluar, selesai: habis };
  });
}
function berkasForm_(a, f) { return function (r) { return r[1] === a.i && r[3] === 'f-' + f.id; }; }
function unggah_(a, b) {
  const f = formDari_(String(b.form));
  const q = f && f.butir.filter(function (x) { return x.id === b.soal && x.t === 'berkas'; })[0];
  if (!q) return gagal_('Pertanyaan tidak dikenali');
  if (!bukaForm_(f)) return gagal_('Formulir ini sedang ditutup');
  const ada = cariJawaban_(a.i, f.id, '');
  if (f.sekali && ada && ada.r[6]) return gagal_('Formulir ini hanya bisa diisi satu kali');
  const m = berkasMasuk_(b);
  if (m.error) return gagal_(m.error);
  const berkas = folder_().createFile(Utilities.newBlob(m.bytes, m.mime, a.n + ' - ' + f.id + ' - ' + m.nama));
  return kunci_(function () {
    const lama = ada && ada.r[6] ? ambilData_(ada.baris)[q.id] : null, punya = berkasForm_(a, f);
    // unggahan sebelumnya untuk pertanyaan ini yang tidak jadi dikirim dibuang
    const rows = baca_('kiriman').filter(function (r) {
      const buang = punya(r) && r[8] === q.id && !(lama && lama.kode === r[0]);
      if (buang) buang_(r[5]);
      return !buang;
    });
    const kode = Utilities.getUuid();
    rows.push([kode, a.i, a.n, 'f-' + f.id, m.nama, berkas.getId(), String(m.bytes.length), '', q.id, new Date().toISOString()]);
    tulis_('kiriman', rows);
    return { ok: true, kode: kode, nama: m.nama, ukuran: m.bytes.length };
  });
}
function isi_(a, b) {
  const f = formDari_(String(b.form));
  if (!f) return gagal_('Formulir tidak dikenali');
  if (!f.menit && !bukaForm_(f)) return gagal_('Formulir ini sedang ditutup');
  const kunci = f.harian ? hariIni_() : '';
  if (f.harian && b.kunci !== kunci) return gagal_('Hari sudah berganti. Buka lagi formulirnya lalu isi untuk hari ini.');
  if (f.batas && jamKini_() > f.batas) return gagal_('Isian hari ini sudah ditutup pukul ' + f.batas.replace(':', '.') + ' WIB. Isi lagi besok.');
  const masuk = b.jawaban || {}, data = {};
  return kunci_(function () {
    const ada = cariJawaban_(a.i, f.id, kunci);
    let habis = false;
    if (f.menit) {
      if (!ada) return gagal_('Tekan Mulai dulu');
      if (ada.r[6]) return gagal_('Jawabanmu sudah terkirim sebelumnya', 'terkirim');
      const sisa = sisaDetik_(f, ada.r[5]);
      if (sisa < -300) return gagal_('Waktu pengerjaan sudah habis, jawaban tidak diterima. Hubungi panitia.', 'waktu');
      habis = sisa <= 30;
      if (f.maksKeluar) {
        const daftar = ambilData_(ada.baris)._keluar || [];
        const n = Math.min(20, Math.max(daftar.length, Number(b.keluar) || 0));
        while (daftar.length < n) daftar.push({ w: new Date().toISOString(), j: 'tab' });
        if (n) data._keluar = daftar;
        if (n >= f.maksKeluar) { habis = true; data._otomatis = 'keluar halaman ' + n + ' kali'; }
      }
    } else if (f.sekali && ada && ada.r[6]) return gagal_('Formulir ini hanya bisa diisi satu kali');
    const punya = berkasForm_(a, f), berkas = baca_('kiriman').filter(punya);
    const kurang = [], salah = [];
    f.butir.forEach(function (q) {
      if (q.t === 'bagian' || !tampil_(q, data)) return;
      const v = masuk[q.id];
      if (q.t === 'berkas') {
        const r = v ? berkas.filter(function (x) { return x[0] === String(v) && x[8] === q.id; })[0] : null;
        if (r) data[q.id] = { kode: r[0], nama: r[4], ukuran: Number(r[6]) || 0 };
        else if (q.w && !habis) kurang.push(q);
        return;
      }
      const x = nilaiIsian_(q, v);
      if (x === null) salah.push(q);
      else if (x !== '') data[q.id] = x;
      else if (q.w && !habis) kurang.push(q);
    });
    if (salah.length) return { ok: false, error: 'Isian tidak sesuai: ' + salah[0].q.slice(0, 80), soal: salah[0].id };
    if (kurang.length) return { ok: false, error: kurang.length + ' pertanyaan wajib belum diisi', soal: kurang[0].id };
    const isi = JSON.stringify(data);
    if (isi.length > 45000) return gagal_('Jawaban terlalu panjang. Ringkas jawaban tulisanmu.');
    const waktu = new Date().toISOString();
    tulisBaris_(ada ? ada.baris : tab_('jawaban').getLastRow() + 1,
      [ada ? ada.r[0] : Utilities.getUuid(), a.i, a.n, f.id, kunci, ada ? ada.r[5] : '', waktu, isi]);
    // berkas lama yang sudah diganti dibuang
    const dipakai = {};
    Object.keys(data).forEach(function (k) { if (data[k] && data[k].kode) dipakai[data[k].kode] = 1; });
    const sampah = berkas.filter(function (r) { return !dipakai[r[0]]; });
    if (sampah.length) {
      const buang = {};
      sampah.forEach(function (r) { buang[r[0]] = 1; buang_(r[5]); });
      tulis_('kiriman', baca_('kiriman').filter(function (r) { return !buang[r[0]]; }));
    }
    return { ok: true, waktu: waktu };
  });
}
function rekap_(a, b) {
  const f = formDari_(String(b.form));
  if (!f || !bolehLihat_(a, f.sehat)) return gagal_('Kamu tidak punya akses ke isian ini', 'izin');
  const semua = baca_('jawaban').filter(function (r) { return r[3] === f.id; });
  const kunci = f.harian ? (tanggal_(b.kunci) || hariIni_()) : '';
  const tanggal = [];
  if (f.harian) semua.forEach(function (r) { if (r[6] && tanggal.indexOf(r[4]) < 0) tanggal.push(r[4]); });
  return { ok: true, butir: f.butir, kunci: kunci, tanggal: tanggal.sort(),
    isian: semua.filter(function (r) { return r[4] === kunci; }).map(function (r) { return { id: r[1], nama: r[2], mulai: r[5], waktu: r[6], data: urai_(r[7]) }; }) };
}
function buka_(b) {
  const f = formDari_(String(b.form));
  if (!f) return gagal_('Formulir tidak dikenali');
  return kunci_(function () { const atur = atur_('buka', {}); atur[f.id] = !!b.buka; simpanAtur_('buka', atur); return { ok: true }; });
}
// Menghapus isian satu peserta supaya bisa mengisi ulang (mis. assessment terputus).
function hapusIsian_(b) {
  const f = formDari_(String(b.form)), id = String(b.id || ''), kunci = String(b.kunci || '');
  if (!f) return gagal_('Formulir tidak dikenali');
  return kunci_(function () {
    const ada = cariJawaban_(id, f.id, kunci);
    if (!ada) return gagal_('Isian tidak ditemukan');
    tab_('jawaban').deleteRow(ada.baris);
    if (!f.harian) {
      const rows = baca_('kiriman'), sisa = rows.filter(function (r) { const x = r[1] === id && r[3] === 'f-' + f.id; if (x) buang_(r[5]); return !x; });
      if (sisa.length !== rows.length) tulis_('kiriman', sisa);
    }
    return { ok: true };
  });
}

// ---------- impor peserta yang lolos ----------
// Satu baris satu orang: nama atau id lama. Akun disalin dari Forum Surau sehingga PIN tidak berubah.
function impor_(b) {
  const daftar = teks_(b.teks, 20000).split('\n').map(function (x) { return x.split(/\t|;/)[0].replace(/^\s*\d+[.)]\s*/, '').trim(); }).filter(String);
  if (!daftar.length) return gagal_('Daftar masih kosong');
  const lama = akunLama_().filter(function (a) { return a.r === 'peserta'; });
  return kunci_(function () {
    const rows = baca_('akun'), idx = {};
    rows.forEach(function (r, i) { idx[r[0] + '|' + r[1]] = i; });
    const masuk = [], sudah = [], tidak = [], ganda = [], pilih = {};
    daftar.forEach(function (x) {
      let c = lama.filter(function (a) { return a.i.toLowerCase() === x.toLowerCase(); });
      if (!c.length) c = lama.filter(function (a) { return kunciNama_(a.n) === kunciNama_(x); });
      if (!c.length) return tidak.push(x);
      if (c.length > 1) return ganda.push({ cari: x, pilihan: c.map(function (a) { return a.i + ' ' + a.n; }) });
      const a = c[0];
      if (pilih[a.i]) return;
      pilih[a.i] = 1;
      const i = idx['peserta|' + a.i];
      if (i !== undefined && rows[i][5] !== '0') return sudah.push(a.n);
      masuk.push(a.n);
      if (!b.simpan) return;
      if (i !== undefined) rows[i][5] = '1';
      else rows.push(['peserta', a.i, a.n, a.h, '1', '1', '']);
    });
    if (b.simpan && masuk.length) { tulis_('akun', rows); segarkanAkun_(); }
    return { ok: true, disimpan: !!b.simpan, masuk: masuk, sudah: sudah, tidak: tidak, ganda: ganda };
  });
}
function tambah_(b) {
  const nama = teks_(b.nama, 80);
  if (nama.length < 3) return gagal_('Nama terlalu pendek');
  return kunci_(function () {
    const rows = baca_('akun');
    if (rows.some(function (r) { return r[0] === 'peserta' && kunciNama_(r[2]) === kunciNama_(nama); })) return gagal_('Nama itu sudah terdaftar');
    const id = 's' + (rows.reduce(function (m, r) { const x = /^s(\d+)$/.exec(r[1]); return x ? Math.max(m, Number(x[1])) : m; }, 0) + 1);
    const pin = pinBaru_();
    rows.push(['peserta', id, nama, hashPin_('peserta', id, pin), '1', '1', '']);
    tulis_('akun', rows); segarkanAkun_();
    return { ok: true, id: id, pin: pin.slice(0, 4) + '-' + pin.slice(4) };
  });
}
function ubahAkun_(b, f) {
  return kunci_(function () {
    const rows = baca_('akun');
    const r = rows.filter(function (x) { return x[0] === 'peserta' && x[1] === String(b.id); })[0];
    if (!r) return gagal_('Peserta tidak ditemukan');
    const o = f(r);
    tulis_('akun', rows); segarkanAkun_();
    return o;
  });
}

// ---------- jadwal wawancara ----------
const BULAN = { jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12 };
function tanggal_(s) {
  s = teks_(s, 40).toLowerCase();
  if (!s) return '';
  let y, m, d, x;
  if ((x = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))) { y = +x[1]; m = +x[2]; d = +x[3]; }
  else if ((x = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/.exec(s))) { d = +x[1]; m = +x[2]; y = +x[3]; }
  else if ((x = /(\d{1,2})[\s\-]+([a-z]{3,})\.?(?:[\s\-,]+(\d{2,4}))?$/.exec(s)) && BULAN[x[2].slice(0, 3)]) { d = +x[1]; m = BULAN[x[2].slice(0, 3)]; y = x[3] ? +x[3] : (m === 12 ? 2026 : 2027); }
  else return null;
  if (y < 100) y += 2000;
  const t = new Date(Date.UTC(y, m - 1, d));
  if (t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return null;
  return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2);
}
function jam_(s) {
  s = teks_(s, 30);
  if (!s) return '';
  const x = /^(\d{1,2})(?:[.:](\d{2}))?(?:\s*(?:-|–|sd|s\/d)\s*(\d{1,2})(?:[.:](\d{2}))?)?(?:\s*wib)?$/i.exec(s);
  if (!x || +x[1] > 23 || +(x[2] || 0) > 59 || (x[3] && (+x[3] > 23 || +(x[4] || 0) > 59))) return null;
  const f = function (h, m) { return ('0' + h).slice(-2) + '.' + (m || '00'); };
  return f(x[1], x[2]) + (x[3] ? '-' + f(x[3], x[4]) : '');
}
function bentrok_(rows) {
  const m = {}, out = [];
  rows.forEach(function (r) {
    if (!r[2] || !r[3] || !r[4]) return;
    const k = r[2] + ' ' + r[3].split('-')[0] + ' ' + kunciNama_(r[4]);
    if (m[k]) out.push(r[4] + ' pada ' + r[2] + ' ' + r[3] + ': ' + m[k] + ' dan ' + r[1]); else m[k] = r[1];
  });
  return out;
}
const STATUS_WW = ['', 'selesai', 'tidak hadir'];
// ---------- pendaftaran jadwal oleh peserta ----------
// Tiap slot satu jam, mulai 07.00 sampai slot terakhir 21.00-22.00. Pewawancara dibagikan otomatis.
const SLOT_JAM = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
const JK = ['L', 'P'];
function dua_(n) { return ('0' + n).slice(-2); }
function salinan_(x) { return JSON.parse(JSON.stringify(x)); }
function pewawancara_() {
  const tersimpan = atur_('pewawancara', null);
  // daftar yang disimpan sebelum ada nomor WhatsApp: lengkapi dari bawaan selama orangnya masih sama
  if (tersimpan) return tersimpan.map(function (p) {
    if (p.wa === undefined) p.wa = (PEWAWANCARA_AWAL.filter(function (x) { return x.id === p.id && kunciNama_(x.nama) === kunciNama_(p.nama); })[0] || {}).wa || '';
    return p;
  });
  if (PEWAWANCARA_AWAL.length) return salinan_(PEWAWANCARA_AWAL);
  return Array.apply(null, Array(11)).map(function (_, i) {
    return { id: 'pw' + (i + 1), nama: 'Pewawancara ' + (i + 1), jk: i < 7 ? 'P' : 'L', tautan: '', wa: '', aktif: true, libur: {} };
  });
}
// 0812..., +62 812..., atau wa.me/62812... menjadi 62812...; kosong tetap kosong, salah menjadi null
function nomorWa_(s) {
  const n = teks_(s, 60).replace(/^(https?:\/\/)?wa\.me\//i, '').replace(/[\s\-().+]/g, '').replace(/^0/, '62');
  return !n || /^62\d{8,13}$/.test(n) ? n : null;
}
// pilihan Kapro/SC (atau peserta baru) didahulukan daripada data bawaan
function petaJk_() { return Object.assign({}, JK_AWAL, atur_('jk', {})); }
function simpanJk_(id, jk) { const m = atur_('jk', {}); m[id] = jk; simpanAtur_('jk', m); }
function tanggalWawancara_() {
  const t = atur_('tahap', TAHAP_AWAL).filter(function (x) { return x.id === 'wawancara'; })[0] || {};
  const dari = Date.parse((t.mulai || '2027-01-01') + 'T00:00:00Z'), sampai = Date.parse((t.selesai || t.mulai || '2027-01-11') + 'T00:00:00Z');
  const out = [];
  for (let d = dari; d <= sampai && out.length < 31; d += 864e5) out.push(new Date(d).toISOString().slice(0, 10));
  return out;
}
const lewat_ = function (tgl, jam) { return tgl < hariIni_() || (tgl === hariIni_() && dua_(jam) + ':00' <= jamKini_()); };
// pewawancara sejenis yang masih kosong pada satu slot; jadwal milik peserta "kecuali" tidak dihitung
function kosong_(daftar, rows, tgl, jam, kecuali, jk) {
  const terpakai = {};
  rows.forEach(function (r) { if (r[0] !== kecuali && r[2] === tgl && String(r[3]).slice(0, 2) === dua_(jam)) terpakai[kunciNama_(r[4])] = 1; });
  return daftar.filter(function (p) { return p.aktif && p.jk === jk && !terpakai[kunciNama_(p.nama)] && ((p.libur || {})[tgl] || []).indexOf(jam) < 0; });
}
// tautan ruang mengikuti daftar pewawancara, jadi tautan yang baru diisi ikut tampil di jadwal lama
function ruangJadwal_(j, daftar) {
  if (!j || j.tempat) return j;
  const p = daftar.filter(function (x) { return kunciNama_(x.nama) === kunciNama_(j.pw); })[0];
  if (p) j.tempat = p.tautan;
  return j;
}
const bisaGanti_ = function (r) { return !r || !r[2] || (!r[6] && !(r[3] && lewat_(r[2], Number(String(r[3]).slice(0, 2))))); };
function slotPeserta_(a) {
  const daftar = pewawancara_(), rows = baca_('wawancara'), jk = petaJk_()[a.i] || '';
  const tanggal = tanggalWawancara_(), penuh = {};
  // jenis kelamin yang belum tercatat: hitung dua-duanya, peserta memilih dulu di halaman
  (jk ? [jk] : JK).forEach(function (g) {
    penuh[g] = {};
    tanggal.forEach(function (tgl) {
      penuh[g][tgl] = SLOT_JAM.filter(function (jam) { return lewat_(tgl, jam) || !kosong_(daftar, rows, tgl, jam, a.i, g).length; });
    });
  });
  return { buka: atur_('daftarWawancara', true) !== false, ganti: bisaGanti_(rows.filter(function (r) { return r[0] === a.i; })[0]), jk: jk, tanggal: tanggal, jam: SLOT_JAM, penuh: penuh };
}
function pilihJadwal_(a, b) {
  const tgl = String(b.tgl || ''), jam = Number(b.jam);
  if (atur_('daftarWawancara', true) === false) return gagal_('Pendaftaran jadwal sedang ditutup');
  if (tanggalWawancara_().indexOf(tgl) < 0 || SLOT_JAM.indexOf(jam) < 0) return gagal_('Pilih tanggal dan jam yang tersedia');
  if (lewat_(tgl, jam)) return gagal_('Jam itu sudah lewat');
  return kunci_(function () {
    const rows = baca_('wawancara'), lama = rows.filter(function (r) { return r[0] === a.i; })[0];
    if (!bisaGanti_(lama)) return gagal_('Jadwalmu sudah tidak bisa diganti. Hubungi panitia.');
    const tercatat = petaJk_()[a.i], jk = tercatat || String(b.jk || '');
    if (JK.indexOf(jk) < 0) return gagal_('Pilih dulu: ikhwan atau akhwat');
    const kandidat = kosong_(pewawancara_(), rows, tgl, jam, a.i, jk);
    if (!kandidat.length) return gagal_('Jam itu baru saja penuh. Pilih jam lain.', 'penuh');
    const beban = function (p) { return rows.filter(function (r) { return r[0] !== a.i && kunciNama_(r[4]) === kunciNama_(p.nama); }).length; };
    kandidat.sort(function (x, y) { return beban(x) - beban(y); });
    if (!tercatat) simpanJk_(a.i, jk);
    simpanJadwal_([{ id: a.i, tgl: tgl, jam: dua_(jam) + '.00-' + dua_(jam + 1) + '.00', pw: kandidat[0].nama, tempat: '', status: '' }]);
    return { ok: true };
  });
}
// peringatan bila jadwal yang diisi panitia mempertemukan ikhwan dengan akhwat
function bedaJk_(rows) {
  const daftar = pewawancara_(), jk = petaJk_(), out = [];
  rows.forEach(function (r) {
    const p = daftar.filter(function (x) { return kunciNama_(x.nama) === kunciNama_(r[4]); })[0];
    if (p && p.jk && jk[r[0]] && p.jk !== jk[r[0]]) out.push(r[1] + ' (' + (jk[r[0]] === 'L' ? 'ikhwan' : 'akhwat') + ') dijadwalkan dengan ' + p.nama);
  });
  return out;
}
function jkPeserta_(b) {
  const id = String(b.id || ''), jk = String(b.jk || '');
  if (!akun_()['peserta|' + id]) return gagal_('Peserta tidak ditemukan');
  if (JK.indexOf(jk) < 0) return gagal_('Pilih ikhwan atau akhwat');
  return kunci_(function () { simpanJk_(id, jk); return { ok: true }; });
}
function pewawancaraSimpan_(b) {
  return kunci_(function () {
    const daftar = pewawancara_(), masuk = Array.isArray(b.daftar) ? b.daftar : [];
    const ganti = {}, nama = {};
    for (let i = 0; i < daftar.length; i++) {
      const p = daftar[i], x = masuk.filter(function (m) { return m && m.id === p.id; })[0];
      if (x) {
        let tautan = teks_(x.tautan, 200);
        if (/^meet\.google\.com\//i.test(tautan)) tautan = 'https://' + tautan;
        if (tautan && !/^https:\/\/meet\.google\.com\/[A-Za-z0-9\-_?=&\/]+$/.test(tautan)) return gagal_('Tautan ' + (i + 1) + ' harus tautan Google Meet (meet.google.com/...)');
        const baru = teks_(x.nama, 60) || 'Pewawancara ' + (i + 1);
        if (x.wa !== undefined) {
          const wa = nomorWa_(x.wa);
          if (wa === null) return gagal_('Nomor WhatsApp ' + (i + 1) + ' tidak dikenali. Contoh: 081234567890');
          p.wa = wa;
        }
        if (baru !== p.nama) ganti[kunciNama_(p.nama)] = baru;
        if (JK.indexOf(x.jk) >= 0) p.jk = x.jk;
        p.nama = baru; p.tautan = tautan; p.aktif = !!x.aktif;
      }
      if (nama[kunciNama_(p.nama)]) return gagal_('Nama pewawancara tidak boleh sama: ' + p.nama);
      nama[kunciNama_(p.nama)] = 1;
    }
    simpanAtur_('pewawancara', daftar);
    // nama yang diganti ikut diganti di jadwal yang sudah ada
    if (Object.keys(ganti).length) {
      const rows = baca_('wawancara');
      rows.forEach(function (r) { const n = ganti[kunciNama_(r[4])]; if (n) r[4] = n; });
      tulis_('wawancara', rows);
    }
    return { ok: true };
  });
}
function libur_(b) {
  const tgl = String(b.tgl || '');
  if (tanggalWawancara_().indexOf(tgl) < 0 || !Array.isArray(b.jam)) return gagal_('Tanggal tidak dikenali');
  return kunci_(function () {
    const daftar = pewawancara_(), p = daftar.filter(function (x) { return x.id === b.id; })[0];
    if (!p) return gagal_('Pewawancara tidak ditemukan');
    const jam = SLOT_JAM.filter(function (j) { return b.jam.indexOf(j) >= 0; });
    p.libur = p.libur || {};
    if (jam.length) p.libur[tgl] = jam; else delete p.libur[tgl];
    simpanAtur_('pewawancara', daftar);
    return { ok: true };
  });
}
function simpanJadwal_(daftar) {
  const akun = akun_(), rows = baca_('wawancara'), idx = {};
  rows.forEach(function (r, i) { idx[r[0]] = i; });
  daftar.forEach(function (j) {
    const r = [j.id, akun['peserta|' + j.id].n, j.tgl, j.jam, j.pw, j.tempat, j.status];
    if (idx[j.id] !== undefined) rows[idx[j.id]] = r; else { idx[j.id] = rows.length; rows.push(r); }
  });
  const isi = rows.filter(function (r) { return r[2] || r[3] || r[4] || r[5] || r[6]; })
    .sort(function (a, b) { return (a[2] + a[3] + a[1]).localeCompare(b[2] + b[3] + b[1]); });
  tulis_('wawancara', isi);
  const ubah = {};
  daftar.forEach(function (j) { ubah[j.id] = 1; });
  return bentrok_(isi).concat(bedaJk_(isi.filter(function (r) { return ubah[r[0]]; })));
}
function jadwal_(b) {
  const id = String(b.id || '');
  if (!akun_()['peserta|' + id]) return gagal_('Peserta tidak ditemukan');
  const tgl = tanggal_(b.tgl), jam = jam_(b.jam), status = String(b.status || '');
  if (tgl === null) return gagal_('Tanggal tidak dikenali');
  if (jam === null) return gagal_('Jam tidak dikenali, contoh 09.00 atau 09.00-09.30');
  if (STATUS_WW.indexOf(status) < 0) return gagal_('Status tidak dikenali');
  const pw = teks_(b.pw, 80);
  let tempat = teks_(b.tempat, 300);
  // tautan bawaan pewawancara tidak disalin ke jadwal, supaya ikut berubah kalau tautannya diganti
  if (pewawancara_().some(function (p) { return kunciNama_(p.nama) === kunciNama_(pw) && p.tautan === tempat; })) tempat = '';
  return kunci_(function () { return { ok: true, bentrok: simpanJadwal_([{ id: id, tgl: tgl, jam: jam, pw: pw, tempat: tempat, status: status }]) }; });
}
// Tempel dari spreadsheet: nama, tanggal, jam, pewawancara, tempat (dipisah tab atau titik koma).
function jadwalTempel_(b) {
  const akun = akun_(), peserta = Object.keys(akun).map(function (k) { return akun[k]; }).filter(function (a) { return a.r === 'peserta' && a.a; });
  const siap = [], salah = [];
  teks_(b.teks, 60000).split('\n').forEach(function (baris, i) {
    if (!baris.trim()) return;
    const k = baris.split(baris.indexOf('\t') >= 0 ? '\t' : ';').map(function (x) { return x.trim(); });
    if (i === 0 && /^nama/i.test(k[0])) return;
    const c = peserta.filter(function (a) { return kunciNama_(a.n) === kunciNama_(k[0]); });
    const tgl = tanggal_(k[1]), jam = jam_(k[2]);
    const why = c.length === 0 ? 'nama tidak terdaftar' : c.length > 1 ? 'nama ganda, isi manual' : tgl === null ? 'tanggal tidak dikenali' : jam === null ? 'jam tidak dikenali' : '';
    if (why) return salah.push('Baris ' + (i + 1) + ' (' + teks_(k[0], 60) + '): ' + why);
    siap.push({ id: c[0].i, tgl: tgl, jam: jam, pw: teks_(k[3], 80), tempat: teks_(k[4], 300), status: '' });
  });
  if (!siap.length && !salah.length) return gagal_('Tidak ada baris');
  if (!b.simpan) return { ok: true, disimpan: false, jumlah: siap.length, salah: salah };
  return kunci_(function () { return { ok: true, disimpan: true, jumlah: siap.length, salah: salah, bentrok: simpanJadwal_(siap) }; });
}

// ---------- penilaian, putusan, tahapan ----------
function nilai_(a, b) {
  const p = akun_()['peserta|' + String(b.id)];
  if (!p) return gagal_('Peserta tidak ditemukan');
  if (!atur_('tahap', TAHAP_AWAL).some(function (t) { return t.id === b.tahap; })) return gagal_('Tahap tidak dikenali');
  const skor = teks_(b.skor, 6).replace(',', '.');
  if (skor !== '' && !(Number(skor) >= 0 && Number(skor) <= 100)) return gagal_('Skor harus 0 sampai 100');
  const catatan = teks_(b.catatan, 3000);
  return kunci_(function () {
    const rows = baca_('penilaian').filter(function (r) { return !(r[0] === p.i && r[2] === b.tahap); });
    if (skor !== '' || catatan) rows.push([p.i, p.n, b.tahap, skor, catatan, a.n, new Date().toISOString()]);
    tulis_('penilaian', rows);
    return { ok: true };
  });
}
function putusan_(b) {
  const p = akun_()['peserta|' + String(b.id)], v = String(b.putusan || '');
  if (!p) return gagal_('Peserta tidak ditemukan');
  if (['', 'lulus', 'tidak'].indexOf(v) < 0) return gagal_('Putusan tidak dikenali');
  return kunci_(function () {
    const rows = baca_('hasil').filter(function (r) { return r[0] !== p.i; });
    if (v) rows.push([p.i, p.n, v]);
    tulis_('hasil', rows);
    return { ok: true };
  });
}
function tahap_(b) {
  if (!Array.isArray(b.list) || !b.list.length || b.list.length > 10) return gagal_('Daftar tahap tidak sah');
  const list = b.list.map(function (t, i) {
    const tautan = teks_(t.tautan, 500), mulai = tanggal_(t.mulai), selesai = tanggal_(t.selesai);
    return {
      id: teks_(t.id, 20).replace(/[^a-z0-9]/g, '') || 'tahap' + (i + 1), nama: teks_(t.nama, 60), mulai: mulai || '', selesai: selesai || '',
      tampil: !!t.tampil, kirim: t.kirim !== false, info: teks_(t.info, 3000), tautan: /^https:\/\/\S+$/.test(tautan) ? tautan : ''
    };
  });
  return kunci_(function () { simpanAtur_('tahap', list); return { ok: true }; });
}
function umumkan_(b) {
  return kunci_(function () { simpanAtur_('pengumuman', { tampil: !!b.tampil, lulus: teks_(b.lulus, 1000), tidak: teks_(b.tidak, 1000) }); return { ok: true }; });
}

// ---------- chat dengan tenaga kesehatan ----------
const MAKS_PESAN = 1000, MAKS_PER_MENIT = 20, MAKS_PERANGKAT = 5;
const SUBJEK_PUSH = 'https://npajar99-lang.github.io';
// hanya layanan notifikasi resmi peramban yang boleh dihubungi server
const LAYANAN_PUSH = /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9\-]+\.)*push\.apple\.com|([a-z0-9\-]+\.)*notify\.windows\.com)\/[^\s]{10,800}$/i;

function nakes_(a) { return a.r === 'panitia' && /^nakes\d*$/.test(a.i); }
function bolehBalas_(a) { return a.r === 'peserta' || nakes_(a) || (a.r === 'panitia' && a.i === 'medik'); }
function bolehBaca_(a) { return bolehBalas_(a) || (a.r === 'panitia' && SEHAT.indexOf(a.i) >= 0); }
function daftarPeserta_() {
  const semua = akun_();
  return Object.keys(semua).map(function (k) { return semua[k]; }).filter(function (x) { return x.r === 'peserta'; })
    .map(function (x) { return { id: x.i, nama: x.n, aktif: x.a }; });
}
function daftarNakes_() {
  const semua = akun_();
  return Object.keys(semua).map(function (k) { return semua[k]; }).filter(nakes_)
    .map(function (x) { return { id: x.i, nama: x.n, aktif: x.a }; });
}
function belumDibaca_(a, rows) {
  if (!bolehBalas_(a)) return 0;
  return rows.filter(function (r) { return !r[7] && (a.r === 'peserta' ? r[1] === a.i && r[4] !== 'peserta' : r[4] === 'peserta'); }).length;
}
function infoChat_(a) {
  if (!bolehBaca_(a)) return { chat: '' };
  return { chat: bolehBalas_(a) ? 'balas' : 'baca', belum: belumDibaca_(a, baca_('chat')), vapid: vapid_().k };
}
function versiChat_(baru) {
  const c = CacheService.getScriptCache();
  let v = baru ? '' : c.get('chatv');
  if (!v) { v = Date.now() + '-' + Utilities.getUuid().slice(0, 6); c.put('chatv', v, 21600); }
  return v;
}
function pesan_(r) { return { kode: r[0], nama: r[3], peran: r[4], teks: r[5], waktu: r[6], dibaca: !!r[7] }; }
function chat_(a, b) {
  if (!bolehBaca_(a)) return gagal_('Chat hanya untuk peserta dan tenaga kesehatan', 'izin');
  const peserta = a.r === 'peserta' ? a.i : String(b.peserta || '');
  if (b.v && b.v === versiChat_()) return { ok: true, sama: true, v: b.v };
  let rows = baca_('chat');
  // tandai pesan dari lawan bicara sudah dibaca, hanya oleh yang memang membuka percakapannya
  const perlu = function (r) { return r[1] === peserta && !r[7] && (a.r === 'peserta' ? r[4] !== 'peserta' : r[4] === 'peserta'); };
  if (peserta && bolehBalas_(a) && b.buka !== false && rows.some(perlu)) {
    kunci_(function () {
      const s = tab_('chat');
      rows = baca_('chat');
      rows.forEach(function (r, i) { if (perlu(r)) { r[7] = '1'; s.getRange(i + 2, 8, 1, 1).setValues([['1']]); } });
    });
    versiChat_(true);
  }
  const o = { ok: true, v: versiChat_(), belum: belumDibaca_(a, rows) };
  if (peserta) o.pesan = rows.filter(function (r) { return r[1] === peserta; }).slice(-100).map(pesan_);
  if (a.r !== 'peserta') {
    const utas = {};
    rows.forEach(function (r) {
      const u = utas[r[1]] || (utas[r[1]] = { id: r[1], belum: 0 });
      u.teks = r[5].slice(0, 80); u.waktu = r[6]; u.dari = r[4];
      if (r[4] === 'peserta' && !r[7]) u.belum++;
    });
    o.utas = Object.keys(utas).map(function (k) { return utas[k]; }).sort(function (x, y) { return x.waktu < y.waktu ? 1 : -1; });
  }
  return o;
}
function chatKirim_(a, b) {
  if (!bolehBalas_(a)) return gagal_('Hanya peserta, Nakes, dan Medik yang bisa mengirim pesan', 'izin');
  const peserta = a.r === 'peserta' ? a.i : String(b.peserta || ''), teks = teks_(b.teks, MAKS_PESAN);
  if (!teks) return gagal_('Pesan masih kosong');
  const lawan = akun_()['peserta|' + peserta];
  if (!lawan || !lawan.a) return gagal_('Peserta tidak ditemukan');
  const c = CacheService.getScriptCache(), rk = 'laju|' + a.r + '|' + a.i, n = Number(c.get(rk) || 0);
  if (n >= MAKS_PER_MENIT) return gagal_('Terlalu banyak pesan. Tunggu sebentar.');
  c.put(rk, String(n + 1), 60);
  kunci_(function () {
    const s = tab_('chat'), baris = s.getLastRow() + 1;
    cukup_(s, baris);
    const r = s.getRange(baris, 1, 1, KOLOM.chat.length);
    r.setNumberFormat('@');
    r.setValues([[Utilities.getUuid().slice(0, 8), peserta, a.i, a.n, a.r === 'peserta' ? 'peserta' : 'nakes', teks, new Date().toISOString(), ''].map(sel_)]);
  });
  versiChat_(true);
  // gagal mengirim notifikasi tidak boleh membatalkan pesannya
  try {
    const semua = akun_();
    beriTahu_(a.r === 'peserta'
      ? Object.keys(semua).filter(function (k) { return semua[k].a && semua[k].r === 'panitia' && bolehBalas_(semua[k]); })
      : ['peserta|' + peserta]);
  } catch (e) { console.log('notifikasi gagal: ' + e.message); }
  return { ok: true };
}

// ---------- notifikasi web (Web Push tanpa isi: isi pesan tidak pernah lewat layanan notifikasi) ----------
function pushSimpan_(a, b) {
  const ep = String(b.endpoint || ''), akun = a.r + '|' + a.i;
  if (!LAYANAN_PUSH.test(ep)) return gagal_('Layanan notifikasi peramban ini tidak dikenali');
  return kunci_(function () {
    // satu perangkat hanya untuk akun yang terakhir masuk di situ
    let rows = baca_('push').filter(function (r) { return r[1] !== ep; });
    rows.push([akun, ep, new Date().toISOString()]);
    const punya = rows.filter(function (r) { return r[0] === akun; });
    if (punya.length > MAKS_PERANGKAT) { const buang = punya.slice(0, punya.length - MAKS_PERANGKAT); rows = rows.filter(function (r) { return buang.indexOf(r) < 0; }); }
    tulis_('push', rows);
    return { ok: true };
  });
}
function pushHapus_(a, b) {
  const ep = String(b.endpoint || ''), akun = a.r + '|' + a.i;
  return kunci_(function () { tulis_('push', baca_('push').filter(function (r) { return !(r[0] === akun && r[1] === ep); })); return { ok: true }; });
}
function pushUji_(a) {
  if (!bolehBaca_(a)) return gagal_('Tidak tersedia untuk akun ini', 'izin');
  const hasil = beriTahu_([a.r + '|' + a.i]);
  if (!hasil.length) return gagal_('Perangkat ini belum terdaftar. Aktifkan notifikasi dulu.');
  const ok = hasil.filter(function (k) { return k >= 200 && k < 300; }).length;
  return ok ? { ok: true, terkirim: ok } : gagal_('Layanan notifikasi menolak (kode ' + hasil.join(', ') + ')');
}
function beriTahu_(akun) {
  const tujuan = baca_('push').filter(function (r) { return akun.indexOf(r[0]) >= 0 && LAYANAN_PUSH.test(r[1]); });
  if (!tujuan.length) return [];
  const kunci = vapid_();
  const jawab = UrlFetchApp.fetchAll(tujuan.map(function (r) {
    return { url: r[1], method: 'post', payload: '', muteHttpExceptions: true, headers: { Authorization: 'vapid t=' + jwt_(r[1], kunci) + ', k=' + kunci.k, TTL: '86400', Urgency: 'high' } };
  }));
  const kode = jawab.map(function (j) { return j.getResponseCode(); });
  const mati = tujuan.filter(function (r, i) { return kode[i] === 404 || kode[i] === 410; }).map(function (r) { return r[1]; });
  if (mati.length) kunci_(function () { tulis_('push', baca_('push').filter(function (r) { return mati.indexOf(r[1]) < 0; })); });
  return kode;
}

// ---------- tanda tangan VAPID (ES256, kurva P-256). Apps Script tidak punya bawaan ECDSA. ----------
function b64u_(x) { return Utilities.base64EncodeWebSafe(x).replace(/=+$/, ''); }
function byte_(hex) { const o = []; for (let i = 0; i < hex.length; i += 2) { const v = parseInt(hex.substr(i, 2), 16); o.push(v > 127 ? v - 256 : v); } return o; }
function h64_(n) { return ('0000000000000000000000000000000000000000000000000000000000000000' + n.toString(16)).slice(-64); }
function kurva_() {
  // BigInt ditulis lewat BigInt('...'), bukan akhiran n, supaya editor Apps Script mau menyimpannya
  const N0 = BigInt(0), N1 = BigInt(1), N2 = BigInt(2), N3 = BigInt(3), N4 = BigInt(4), N8 = BigInt(8);
  const p = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff');
  const n = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
  const gx = BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296');
  const gy = BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5');
  const mod = function (a, m) { const r = a % m; return r < N0 ? r + m : r; };
  const balik = function (a, m) {
    let x = mod(a, m), y = m, u = N1, v = N0;
    while (x !== N0) { const q = y / x; const x2 = y - q * x; y = x; x = x2; const u2 = v - q * u; v = u; u = u2; }
    return mod(v, m);
  };
  const ganda = function (P) {
    if (!P || P[1] === N0) return null;
    const d = mod(P[2] * P[2], p), g = mod(P[1] * P[1], p), b = mod(P[0] * g, p), al = mod(N3 * (P[0] - d) * (P[0] + d), p);
    const x = mod(al * al - N8 * b, p);
    return [x, mod(al * (N4 * b - x) - N8 * g * g, p), mod((P[1] + P[2]) * (P[1] + P[2]) - g - d, p)];
  };
  const tambahG = function (P) {
    if (!P) return [gx, gy, N1];
    const zz = mod(P[2] * P[2], p), h = mod(gx * zz - P[0], p), r = mod(gy * P[2] * zz - P[1], p);
    if (h === N0) return r === N0 ? ganda(P) : null;
    const hh = mod(h * h, p), hhh = mod(h * hh, p), v = mod(P[0] * hh, p), x = mod(r * r - hhh - N2 * v, p);
    return [x, mod(r * (v - x) - P[1] * hhh, p), mod(P[2] * h, p)];
  };
  const kaliG = function (k) {
    let R = null;
    for (let i = 255; i >= 0; i--) { R = ganda(R); if ((k >> BigInt(i)) & N1) R = tambahG(R); }
    const z = balik(R[2], p), z2 = mod(z * z, p);
    return [mod(R[0] * z2, p), mod(R[1] * z2 * z, p)];
  };
  return { n: n, mod: mod, balik: balik, kaliG: kaliG, skalar: function (hex) { return mod(BigInt('0x' + hex), n - N1) + N1; } };
}
// Kunci dibuat sekali dan disimpan di Script Properties, jadi tidak berubah saat kode ditempel ulang.
function vapid_() {
  const c = CacheService.getScriptCache(), ada = c.get('vapid');
  if (ada) return JSON.parse(ada);
  const prop = PropertiesService.getScriptProperties();
  let v = prop.getProperty('vapid');
  if (!v) {
    v = kunci_(function () {
      let x = prop.getProperty('vapid');
      if (x) return x;
      const K = kurva_(), d = K.skalar(sha_(Utilities.getUuid() + '|' + Utilities.getUuid() + '|' + RAHASIA + '|' + Date.now())), Q = K.kaliG(d);
      x = JSON.stringify({ d: h64_(d), k: b64u_(byte_('04' + h64_(Q[0]) + h64_(Q[1]))) });
      prop.setProperty('vapid', x);
      return x;
    });
  }
  c.put('vapid', v, 21600);
  return JSON.parse(v);
}
function es256_(isi, dHex) {
  const K = kurva_(), d = BigInt('0x' + dHex), z = BigInt('0x' + sha_(isi));
  const k = K.skalar(hex_(Utilities.computeHmacSha256Signature(isi + '|' + Utilities.getUuid(), dHex)));
  const r = K.mod(K.kaliG(k)[0], K.n), s = K.mod(K.balik(k, K.n) * (z + r * d), K.n);
  return b64u_(byte_(h64_(r) + h64_(s)));
}
function jwt_(endpoint, kunci) {
  const asal = /^https:\/\/[^\/]+/i.exec(endpoint)[0], c = CacheService.getScriptCache(), ck = 'jwt|' + asal + '|' + kunci.k.slice(-12);
  const ada = c.get(ck);
  if (ada) return ada;
  const isi = b64u_(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + b64u_(JSON.stringify({ aud: asal, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUBJEK_PUSH }));
  const j = isi + '.' + es256_(isi, kunci.d);
  c.put(ck, j, 21600);
  return j;
}

// ---------- akun Nakes (dibuat Kapro/SC) ----------
function nakesAkun_(b) {
  return kunci_(function () {
    const rows = baca_('akun');
    let r = rows.filter(function (x) { return x[0] === 'panitia' && x[1] === String(b.id || '') && /^nakes\d*$/.test(x[1]); })[0];
    let pin = '';
    if (b.id) {
      if (!r) return gagal_('Akun Nakes tidak ditemukan');
      if (b.aktif !== undefined) r[5] = b.aktif ? '1' : '0';
      else { pin = pinBaru_(); r[3] = hashPin_('panitia', r[1], pin); r[4] = String((Number(r[4]) || 1) + 1); }
    } else {
      const nama = teks_(b.nama, 60);
      if (nama.length < 3) return gagal_('Nama terlalu pendek');
      if (rows.some(function (x) { return x[0] === 'panitia' && kunciNama_(x[2]) === kunciNama_('Nakes ' + nama); })) return gagal_('Nama itu sudah terdaftar');
      const no = rows.reduce(function (m, x) { const y = /^nakes(\d*)$/.exec(x[1]); return x[0] === 'panitia' && y ? Math.max(m, Number(y[1] || 1)) : m; }, 0) + 1;
      const id = 'nakes' + no;
      pin = pinBaru_();
      rows.push(['panitia', id, /^nakes\b/i.test(nama) ? nama : 'Nakes ' + nama, hashPin_('panitia', id, pin), '1', '1', '']);
    }
    tulis_('akun', rows); segarkanAkun_();
    return pin ? { ok: true, pin: pin.slice(0, 4) + '-' + pin.slice(4) } : { ok: true };
  });
}

function doGet() { return out_({ ok: true, app: 'seleksi-sls', ver: 7 }); }
function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents), act = String(b.act || '');
    if (act === 'cari') return out_(cari_(b));
    if (act === 'login') return out_(masuk_(b));
    const a = pemilik_(b.token);
    if (!a) return out_(gagal_('Sesi habis. Silakan masuk lagi.', 'auth'));
    if (act === 'data') return out_(data_(a));
    if (act === 'berkas') return out_(berkas_(a, b));
    const percakapan = { chat: chat_, chatKirim: chatKirim_, pushSimpan: pushSimpan_, pushHapus: pushHapus_, pushUji: pushUji_ };
    if (Object.prototype.hasOwnProperty.call(percakapan, act)) return out_(percakapan[act](a, b));
    const milikPeserta = { kirim: kirim_, hapusKiriman: hapusKiriman_, formulir: formulir_, mulai: mulai_, unggah: unggah_, isi: isi_, langgar: langgar_, pilihJadwal: pilihJadwal_ };
    if (Object.prototype.hasOwnProperty.call(milikPeserta, act)) {
      if (a.r !== 'peserta') return out_(gagal_('Hanya peserta yang mengisi dan mengirim', 'izin'));
      return out_(milikPeserta[act](a, b));
    }
    if (act === 'rekap') return out_(rekap_(a, b)); // izinnya diperiksa per formulir
    // Semua aksi di bawah ini hanya untuk pengelola.
    if (a.r !== 'panitia' || PENGELOLA.indexOf(a.i) < 0) return out_(gagal_('Hanya Kapro dan SC', 'izin'));
    if (act === 'buka') return out_(buka_(b));
    if (act === 'nakes') return out_(nakesAkun_(b));
    if (act === 'hapusIsian') return out_(hapusIsian_(b));
    if (act === 'impor') return out_(impor_(b));
    if (act === 'tambah') return out_(tambah_(b));
    if (act === 'aktif') return out_(ubahAkun_(b, function (r) { r[5] = b.aktif ? '1' : '0'; return { ok: true }; }));
    if (act === 'reset') return out_(ubahAkun_(b, function (r) {
      const pin = pinBaru_();
      r[3] = hashPin_('peserta', r[1], pin); r[4] = String((Number(r[4]) || 1) + 1);
      return { ok: true, pin: pin.slice(0, 4) + '-' + pin.slice(4) };
    }));
    if (act === 'jadwal') return out_(jadwal_(b));
    if (act === 'pewawancara') return out_(pewawancaraSimpan_(b));
    if (act === 'jk') return out_(jkPeserta_(b));
    if (act === 'libur') return out_(libur_(b));
    if (act === 'daftarWawancara') return out_(kunci_(function () { simpanAtur_('daftarWawancara', !!b.buka); return { ok: true }; }));
    if (act === 'jadwalTempel') return out_(jadwalTempel_(b));
    if (act === 'nilai') return out_(nilai_(a, b));
    if (act === 'putusan') return out_(putusan_(b));
    if (act === 'tahap') return out_(tahap_(b));
    if (act === 'umumkan') return out_(umumkan_(b));
    return out_(gagal_('Aksi tidak dikenali'));
  } catch (err) {
    return out_(gagal_('Galat server: ' + err.message));
  }
}
