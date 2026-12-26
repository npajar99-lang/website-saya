// Seleksi Sumatera Leadership Summit: server Google Apps Script.
// Tempel ke Apps Script milik Google Sheet BARU, jalankan fungsi siapkan() sekali, lalu Deploy sebagai Web app.
const SALT = '__SALT__';               // sama dengan Forum Surau supaya PIN lama berlaku
const RAHASIA = '__RAHASIA__';         // penanda sesi, khusus web seleksi
const ID_SHEET_LAMA = '__ID_SHEET_LAMA__'; // Sheet Forum Surau, hanya DIBACA

const PENGELOLA = ['kapro', 'sc'];     // divisi panitia yang boleh mengelola dan melihat nilai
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
  kiriman: ['kode', 'id', 'nama', 'tahap', 'berkas', 'id berkas', 'ukuran', 'tautan', 'catatan', 'waktu']
};
const TAHAP_AWAL = [
  { id: 'asesmen', nama: 'Assessment test', mulai: '2026-12-30', selesai: '2026-12-31', tampil: true, kirim: true, info: 'Petunjuk akan diisi panitia.', tautan: '' },
  { id: 'fisik', nama: 'Tes fisik', mulai: '', selesai: '', tampil: false, kirim: true, info: '', tautan: '' },
  { id: 'wawancara', nama: 'Wawancara', mulai: '2027-01-01', selesai: '2027-01-11', tampil: true, kirim: true, info: 'Jadwalmu muncul di halaman ini setelah diisi panitia.', tautan: '' }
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
    const r = s.getRange(2, 1, rows.length, k);
    r.setNumberFormat('@');
    r.setValues(rows.map(function (x) { return x.map(sel_); }));
  }
  if (lama > rows.length) s.getRange(2 + rows.length, 1, lama - rows.length, k).clearContent();
}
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
  const jadwal = baca_('wawancara').map(baris_);
  if (a.r === 'peserta') {
    const milik = jadwal.filter(function (j) { return j.id === a.i; })[0] || null;
    let hasil = null;
    if (umum.tampil) {
      const h = baca_('hasil').filter(function (r) { return r[0] === a.i; })[0];
      if (h && h[2]) hasil = { putusan: h[2], pesan: h[2] === 'lulus' ? umum.lulus : umum.tidak };
    }
    const kiriman = baca_('kiriman').filter(function (r) { return r[1] === a.i; }).map(kiriman_);
    return { ok: true, me: me, tahap: tahap.filter(function (t) { return t.tampil; }), jadwal: milik, hasil: hasil, kiriman: kiriman };
  }
  const kelola = PENGELOLA.indexOf(a.i) >= 0;
  const semua = akun_();
  const o = {
    ok: true, me: me, kelola: kelola, tahap: tahap, jadwal: jadwal,
    peserta: Object.keys(semua).map(function (k) { return semua[k]; }).filter(function (x) { return x.r === 'peserta'; })
      .map(function (x) { return { id: x.i, nama: x.n, aktif: x.a }; })
  };
  if (kelola) {
    o.umum = umum;
    o.nilai = baca_('penilaian').map(function (r) { return { id: r[0], tahap: r[2], skor: r[3], catatan: r[4], oleh: r[5] }; });
    o.kiriman = baca_('kiriman').map(kiriman_);
    o.putusan = {};
    baca_('hasil').forEach(function (r) { o.putusan[r[0]] = r[2]; });
  }
  return o;
}

// ---------- kiriman peserta (berkas, tautan, tulisan) ----------
function kiriman_(r) { return { kode: r[0], id: r[1], nama: r[2], tahap: r[3], berkas: r[4], ukuran: Number(r[6]) || 0, tautan: r[7], catatan: r[8], waktu: r[9] }; }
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
function kirim_(a, b) {
  const tahap = String(b.tahap || '');
  if (!terbuka_(tahap)) return gagal_('Pengiriman untuk tahap ini sedang ditutup');
  const tautan = String(b.tautan || '').trim(), catatan = teks_(b.catatan, 3000);
  if (tautan && !(tautan.length <= 500 && /^https:\/\/\S+$/.test(tautan))) return gagal_('Tautan harus diawali https:// dan paling panjang 500 huruf');
  let nama = '', mime = '', bytes = null;
  if (b.data) {
    nama = String(b.berkas || '').replace(/[\\\/\r\n\t]/g, '_').replace(/^[=+\-@\s]+/, '').slice(-120);
    const x = /\.([a-z0-9]+)$/i.exec(nama);
    mime = x && Object.prototype.hasOwnProperty.call(JENIS_BERKAS, x[1].toLowerCase()) ? JENIS_BERKAS[x[1].toLowerCase()] : '';
    if (!mime) return gagal_('Jenis berkas tidak diterima. Pakai PDF, foto, Word, PowerPoint, Excel, ZIP, audio, atau video.');
    const besar = 'Berkas terlalu besar (maksimal 10 MB). Unggah ke Drive lalu kirim tautannya.';
    if (String(b.data).length > MAKS_BERKAS * 4 / 3 + 4) return gagal_(besar);
    bytes = Utilities.base64Decode(String(b.data));
    if (bytes.length > MAKS_BERKAS) return gagal_(besar);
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
// Berkas hanya bisa diambil pemiliknya atau pengelola; foldernya sendiri tetap pribadi.
function berkas_(a, b) {
  const r = baca_('kiriman').filter(function (x) { return x[0] === String(b.kode); })[0];
  const boleh = r && (a.r === 'peserta' ? r[1] === a.i : PENGELOLA.indexOf(a.i) >= 0);
  if (!boleh || !r[5]) return gagal_('Berkas tidak ditemukan');
  return { ok: true, nama: r[4], data: Utilities.base64Encode(DriveApp.getFileById(r[5]).getBlob().getBytes()) };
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
  return bentrok_(isi);
}
function jadwal_(b) {
  const id = String(b.id || '');
  if (!akun_()['peserta|' + id]) return gagal_('Peserta tidak ditemukan');
  const tgl = tanggal_(b.tgl), jam = jam_(b.jam), status = String(b.status || '');
  if (tgl === null) return gagal_('Tanggal tidak dikenali');
  if (jam === null) return gagal_('Jam tidak dikenali, contoh 09.00 atau 09.00-09.30');
  if (STATUS_WW.indexOf(status) < 0) return gagal_('Status tidak dikenali');
  return kunci_(function () { return { ok: true, bentrok: simpanJadwal_([{ id: id, tgl: tgl, jam: jam, pw: teks_(b.pw, 80), tempat: teks_(b.tempat, 300), status: status }]) }; });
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

function doGet() { return out_({ ok: true, app: 'seleksi-sls', ver: 2 }); }
function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents), act = String(b.act || '');
    if (act === 'cari') return out_(cari_(b));
    if (act === 'login') return out_(masuk_(b));
    const a = pemilik_(b.token);
    if (!a) return out_(gagal_('Sesi habis. Silakan masuk lagi.', 'auth'));
    if (act === 'data') return out_(data_(a));
    if (act === 'berkas') return out_(berkas_(a, b));
    if (act === 'kirim' || act === 'hapusKiriman') {
      if (a.r !== 'peserta') return out_(gagal_('Hanya peserta yang mengirim', 'izin'));
      return out_(act === 'kirim' ? kirim_(a, b) : hapusKiriman_(a, b));
    }
    // Semua aksi di bawah ini hanya untuk pengelola.
    if (a.r !== 'panitia' || PENGELOLA.indexOf(a.i) < 0) return out_(gagal_('Hanya Kapro dan SC', 'izin'));
    if (act === 'impor') return out_(impor_(b));
    if (act === 'tambah') return out_(tambah_(b));
    if (act === 'aktif') return out_(ubahAkun_(b, function (r) { r[5] = b.aktif ? '1' : '0'; return { ok: true }; }));
    if (act === 'reset') return out_(ubahAkun_(b, function (r) {
      const pin = pinBaru_();
      r[3] = hashPin_('peserta', r[1], pin); r[4] = String((Number(r[4]) || 1) + 1);
      return { ok: true, pin: pin.slice(0, 4) + '-' + pin.slice(4) };
    }));
    if (act === 'jadwal') return out_(jadwal_(b));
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
