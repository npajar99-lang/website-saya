/* Dibuat oleh demo/buat.js, jangan diubah di sini. */
"use strict";
/* Meniru Google Apps Script di dalam browser untuk halaman demo. Semua data rekaan dan hilang saat halaman dimuat ulang. */
const Mesin = (() => {
  const K = [], H0 = [];
  for (let n = 2; K.length < 64; n++) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (!p) continue; const f = x => Math.floor((x - Math.floor(x)) * 4294967296); if (H0.length < 8) H0.push(f(Math.sqrt(n))); K.push(f(Math.cbrt(n))); }
  const sha = b => {
    const H = H0.map(x => x | 0), L = b.length, N = (L + 9 + 63) >> 6 << 6, m = new Uint8Array(N), w = new Int32Array(64), r = (x, n) => x >>> n | x << 32 - n;
    m.set(b); m[L] = 128; new DataView(m.buffer).setUint32(N - 4, L * 8);
    for (let o = 0; o < N; o += 64) {
      const v = new DataView(m.buffer, o, 64); for (let i = 0; i < 16; i++) w[i] = v.getInt32(i * 4);
      for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + (r(x, 7) ^ r(x, 18) ^ x >>> 3) + w[i - 7] + (r(y, 17) ^ r(y, 19) ^ y >>> 10) | 0; }
      let [a, c, d, e, f, g, h, k] = H;
      for (let i = 0; i < 64; i++) { const t = k + (r(f, 6) ^ r(f, 11) ^ r(f, 25)) + (f & g ^ ~f & h) + K[i] + w[i] | 0, u = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & c ^ a & d ^ c & d) | 0; k = h; h = g; g = f; f = e + t | 0; e = d; d = c; c = a; a = t + u | 0; }
      [a, c, d, e, f, g, h, k].forEach((x, i) => { H[i] = H[i] + x | 0; });
    }
    const o = new Uint8Array(32); H.forEach((x, i) => new DataView(o.buffer).setInt32(i * 4, x)); return o;
  };
  const gab = (a, b) => { const o = new Uint8Array(a.length + b.length); o.set(a); o.set(b, a.length); return o; };
  const tb = x => typeof x === 'string' ? new TextEncoder().encode(x) : Uint8Array.from(x, y => (y + 256) % 256), bt = b => Array.from(b, x => x > 127 ? x - 256 : x);
  const hmac = (s, k) => { let q = tb(k); if (q.length > 64) q = sha(q); const i = new Uint8Array(64).fill(54), o = new Uint8Array(64).fill(92); q.forEach((x, n) => { i[n] ^= x; o[n] ^= x; }); return sha(gab(o, sha(gab(i, tb(s))))); };
  const b64 = x => btoa(Array.from(tb(x), c => String.fromCharCode(c)).join('')), dari64 = s => bt(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() : 'x' + Math.random().toString(16).slice(2) + Date.now().toString(16);
  function lembar() {
    const s = { rows: [], maks: 1000 };
    return Object.assign(s, {
      getMaxRows: () => s.maks, insertRowsAfter: (_, n) => { s.maks += n; }, deleteRow: r => { s.rows.splice(r - 1, 1); }, setFrozenRows() {},
      getLastRow: () => { let n = s.rows.length; while (n && (s.rows[n - 1] || []).every(v => v === '' || v === undefined)) n--; return n; },
      getRange: (r, c, nr = 1, nc = 1) => { const tiap = f => { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) f(r - 1 + i, c - 1 + j, i, j); }; return {
        setNumberFormat() {}, setValues(v) { tiap((y, x, i, j) => { let n = v[i][j]; if (typeof n === 'string' && n[0] === "'") n = n.slice(1); (s.rows[y] = s.rows[y] || [])[x] = n; }); }, clearContent() { tiap((y, x) => { if (s.rows[y]) s.rows[y][x] = ''; }); },
        getDisplayValues() { const o = []; for (let i = 0; i < nr; i++) { o.push([]); for (let j = 0; j < nc; j++) { const n = (s.rows[r - 1 + i] || [])[c - 1 + j]; o[i].push(n === undefined ? '' : String(n)); } } return o; } }; }
    });
  }
  const buku = () => { const t = {}; return { tabs: t, getSheetByName: n => t[n] || null, insertSheet: n => (t[n] = lembar()) }; };
  return function buat(kodeServer, akun) {
    const ss = buku(), lama = buku(), cache = new Map(), prop = new Map(), jam = { fix: null }, berkas = new Map(), acara = [], surat = [];
    class D extends Date { constructor(...x) { if (x.length) super(...x); else super(D.now()); } static now() { return jam.fix === null ? Date.now() : jam.fix; } }
    const kal = { getId: () => 'demo', getEventById: i => acara.find(e => e.id === i) || null, createEvent(judul, a, b, o) { const e = { id: 'ev' + uuid(), judul, dari: +a, sampai: +b, tamu: o.guests.split(','), ket: o.description, tempat: o.location, getId: () => e.id, setDescription(v) { e.ket = v; }, setLocation(v) { e.tempat = v; }, setGuestsCanSeeGuests() {}, setGuestsCanInviteOthers() {}, setGuestsCanModify() {}, deleteEvent() { acara.splice(acara.indexOf(e), 1); } }; acara.push(e); return e; } };
    const folder = { getId: () => 'f', isTrashed: () => false, createFile: b => { const f = { id: uuid(), getId: () => f.id, getBlob: () => b, setTrashed() {} }; berkas.set(f.id, f); return f; } };
    const g = {
      Date: D, console: { log() {} },
      Utilities: { DigestAlgorithm: {}, Charset: {}, computeDigest: (_, s) => bt(sha(tb(s))), computeHmacSha256Signature: (s, k) => bt(hmac(s, k)), base64EncodeWebSafe: x => b64(x).replace(/\+/g, '-').replace(/\//g, '_'), base64DecodeWebSafe: dari64, base64Decode: dari64, base64Encode: b64, newBlob: b => ({ getDataAsString: () => new TextDecoder().decode(tb(b)), getBytes: () => bt(tb(b)) }), getUuid: uuid, sleep() {} },
      SpreadsheetApp: { getActiveSpreadsheet: () => ss, openById: () => lama },
      DriveApp: { createFolder: () => folder, getFolderById: () => folder, getFileById: i => berkas.get(i) },
      CacheService: { getScriptCache: () => ({ get: k => cache.get(k) ?? null, put: (k, v) => cache.set(k, v), remove: k => cache.delete(k) }) },
      LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
      PropertiesService: { getScriptProperties: () => ({ getProperty: k => prop.get(k) ?? null, setProperty: (k, v) => prop.set(k, v) }) },
      ScriptApp: { getProjectTriggers: () => [], deleteTrigger() {}, newTrigger: () => ({ timeBased: () => ({ everyHours: () => ({ create() {} }), everyMinutes: () => ({ create() {} }) }) }) },
      UrlFetchApp: { fetchAll: l => l.map(() => ({ getResponseCode: () => 201 })) },
      CalendarApp: { getCalendarById: () => kal, createCalendar: () => kal },
      MailApp: { getRemainingDailyQuota: () => 100, sendEmail: o => surat.push(o) },
      ContentService: { MimeType: {}, createTextOutput: s => ({ s, setMimeType() { return this; } }) }
    };
    const api = kodeServer(g), post = o => JSON.parse(api.doPost({ postData: { contents: JSON.stringify(o) } }).s);
    lama.insertSheet('akun').rows = [['peran', 'id', 'nama', 'nagari', 'nama nagari', 'hash', 'versi', 'masuk', 'jumlah', 'aktif']].concat(akun.map(([r, i, n]) => [r, i, n, 0, '', api.hashPin_(r, i, 'DEMO'), 1, '', 0, 1]));
    api.siapkan();
    return { api, post, jam, acara, surat, masuk: (role, id) => post({ act: 'login', role, id, pin: 'DEMO' }).token };
  };
})();

function kodeServerDemo(g) {
const { Date, console, ContentService, Utilities, LockService, SpreadsheetApp, CacheService, MailApp, DriveApp, CalendarApp, PropertiesService, UrlFetchApp, ScriptApp } = g;


const SALT = '__SALT__';               // sama dengan Forum Surau supaya PIN lama berlaku
const RAHASIA = '__RAHASIA__';         // penanda sesi, khusus web seleksi
const ID_SHEET_LAMA = '__ID_SHEET_LAMA__'; // Sheet Forum Surau, hanya DIBACA

const PENGELOLA = ['kapro', 'sc', 'msdm'];     // divisi panitia yang boleh mengelola dan melihat nilai
const SEHAT = ['kapro', 'sc', 'msdm', 'medik']; // yang boleh membaca hal berhubungan dengan kesehatan
const ISIAN = ['kapro', 'sc', 'msdm']; // yang boleh melihat dan mengatur semua isian peserta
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
  push: ['akun', 'endpoint', 'waktu', 'isi'],
  poin: ['id', 'nama', 'tanggal', 'poin'],
  galeri: ['kode', 'jenis', 'judul', 'keterangan', 'id berkas', 'mime', 'ukuran', 'tautan', 'tempat', 'oleh', 'waktu', 'gambar kecil'],
  maklumat: ['kode', 'judul', 'isi', 'oleh', 'waktu', 'media', 'jenis', 'tautan'],
  anonim: ['kode', 'utas', 'pemulai', 'tujuan', 'dari', 'teks', 'waktu', 'dibaca', 'dilaporkan'],
  blokir: ['utas', 'oleh', 'waktu'],
  notulensi: ['id', 'nama', 'pewawancara', 'waktu', 'kehadiran', 'syarat tidak terpenuhi', 'skor', 'rekomendasi', 'isi'],
  kalender: ['id', 'nama', 'email', 'id acara', 'inti', 'rinci', 'diingatkan', 'proses']
};

const FORMULIR = (window.DEMO_FORMULIR || []);

const PEWAWANCARA_AWAL = [{"id":"pw1","nama":"Nur Aini (contoh)","jk":"P","tautan":"https://meet.google.com/demo-contoh-1","wa":"620000000001","email":"pewawancara1@contoh.id","aktif":true,"bisa":{}},{"id":"pw2","nama":"Laila Sari (contoh)","jk":"P","tautan":"https://meet.google.com/demo-contoh-2","wa":"620000000002","email":"pewawancara2@contoh.id","aktif":true,"bisa":{}},{"id":"pw3","nama":"Arif Rahman (contoh)","jk":"L","tautan":"https://meet.google.com/demo-contoh-3","wa":"620000000003","email":"pewawancara3@contoh.id","aktif":true,"bisa":{}},{"id":"pw4","nama":"Bayu Putra (contoh)","jk":"L","tautan":"https://meet.google.com/demo-contoh-4","wa":"620000000004","email":"pewawancara4@contoh.id","aktif":true,"bisa":{}}];
const JK_AWAL = {"d1":"P","d2":"P","d3":"P","d4":"P","d5":"P","d6":"P","d7":"P","d8":"L","d9":"L","d10":"L","d11":"L","d12":"L"};

const NOTULENSI = {"bagian":[{"id":"hadir","nama":"Kehadiran","butir":[{"t":"pilih","id":"hadir","q":"Kehadiran peserta","o":["Tepat waktu","Terlambat","Tidak hadir"],"w":true,"cat":true}]},{"id":"kenal","nama":"Tahap 1: Perkenalan","bila":"hadir","ket":["Arahan untuk pewawancara tampil di sini."],"butir":[{"t":"paragraf","id":"kenal","q":"Catatan perkenalan","w":true}]},{"id":"syarat","nama":"Tahap 2: Syarat utama","bila":"hadir","ket":["Semua syarat harus terpenuhi untuk lanjut ke Tahap 3."],"butir":[{"t":"skala","id":"s1","q":"Contoh syarat dengan skala","tanya":["Contoh pertanyaan untuk peserta."],"ind":"Minimal skala 3.","min":3,"o":["Sangat kurang","Kurang","Cukup","Baik","Sangat baik"],"w":true,"cat":true,"syarat":true},{"t":"pilih","id":"s2","q":"Contoh syarat","tanya":["Contoh pertanyaan untuk peserta."],"ind":"Penjelasan kapan syarat ini terpenuhi.","o":["Memenuhi","Tidak memenuhi"],"w":true,"cat":true,"syarat":true}]},{"id":"nilai","nama":"Tahap 3: Penilaian","bila":"syarat","ket":["Nilai 1 paling rendah, 5 paling tinggi."],"butir":[{"t":"skala","id":"n1","q":"Contoh penilaian A","tanya":["Contoh pertanyaan untuk peserta."],"o":["Penjelasan nilai 1","Penjelasan nilai 2","Penjelasan nilai 3","Penjelasan nilai 4","Penjelasan nilai 5"],"w":true,"cat":true},{"t":"skala","id":"n2","q":"Contoh penilaian B","tanya":["Contoh pertanyaan untuk peserta."],"o":["Penjelasan nilai 1","Penjelasan nilai 2","Penjelasan nilai 3","Penjelasan nilai 4","Penjelasan nilai 5"],"w":true,"cat":true}]},{"id":"akhir","nama":"Tahap 4: Penutup","bila":"hadir","ket":["Sampaikan jadwal pengumuman, lalu tutup wawancara."],"butir":[{"t":"paragraf","id":"akhir","q":"Catatan keseluruhan","w":true},{"t":"pilih","id":"saran","q":"Rekomendasi","o":["Lolos","Dipertimbangkan","Tidak lolos"],"w":true}]}]};
const KAMPUS = {"d1":"Universitas Contoh","d2":"Politeknik Contoh","d3":"Universitas Contoh","d4":"Politeknik Contoh","d5":"Universitas Contoh","d6":"Politeknik Contoh","d7":"Universitas Contoh","d8":"Politeknik Contoh","d9":"Universitas Contoh","d10":"Politeknik Contoh","d11":"Universitas Contoh","d12":"Politeknik Contoh"};

const CP_AWAL = /*CP*/{}/*AKHIR_CP*/;
const KUNCI = /*KUNCI*/{}/*AKHIR_KUNCI*/; // kunci jawaban: formulir -> kode soal -> urutan pilihan yang benar. Tidak pernah dikirim ke halaman.
const TAHAP_AWAL = [
  { id: 'asesmen', nama: 'Assessment Test', mulai: '2026-12-30', selesai: '2026-12-31', tampil: true, kirim: false, info: 'Soalnya ada di bagian "Isian", dibuka panitia saat jadwalnya.', tautan: '' },
  { id: 'fisik', nama: 'Tes Fisik', mulai: '', selesai: '', tampil: false, kirim: false, info: '', tautan: '' },
  { id: 'wawancara', nama: 'Wawancara', mulai: '2027-01-01', selesai: '2027-01-11', tampil: true, kirim: true, info: 'Pilih sendiri tanggal dan jammu di halaman Wawancara.', tautan: '' }
];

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
  Object.keys(KOLOM).forEach(function (k) { tab_(k).getRange(1, 1, 1, KOLOM[k].length).setValues([KOLOM[k]]); });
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
  susunPoin_();
  pasangPengingat_(); // pengingat amalan tiap jam dan wawancara tiap 5 menit; meminta izin pemicu
  kalender_(); MailApp.getRemainingDailyQuota(); // izin Google Kalender dan email
  ingatkanWawancara();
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

function gantiPin_(a, b) {
  if (a.r !== 'panitia') return gagal_('Hanya untuk akun panitia', 'izin');
  const baru = normPin_(b.baru), urut = '01234567890 9876543210 ABCDEFGHIJKLMNOPQRSTUVWXYZ QWERTYUIOP';
  if (baru.length < 6 || baru.length > 20) return gagal_('PIN baru harus 6 sampai 20 huruf atau angka');
  if (/^(.)\1+$/.test(baru) || urut.indexOf(baru) >= 0 || (a.i.length > 3 && baru.indexOf(a.i.toUpperCase()) >= 0)) return gagal_('PIN itu terlalu mudah ditebak. Pilih yang lain.');
  const c = CacheService.getScriptCache(), fk = 'gagal|panitia|' + a.i, n = Number(c.get(fk) || 0);
  if (n >= MAKS_PERCOBAAN) return gagal_('Terlalu banyak PIN salah. Tunggu 10 menit.', 'kunci');
  return kunci_(function () {
    const rows = baca_('akun'), r = rows.filter(function (x) { return x[0] === 'panitia' && x[1] === a.i; })[0];
    if (!r) return gagal_('Akun tidak ditemukan');
    if (!sama_(hashPin_('panitia', a.i, b.lama), r[3])) { c.put(fk, String(n + 1), 600); return gagal_('PIN lama salah. Sisa percobaan: ' + (MAKS_PERCOBAAN - n - 1)); }
    const h = hashPin_('panitia', a.i, baru);
    if (h === r[3]) return gagal_('PIN baru sama dengan PIN lama');
    r[3] = h; r[4] = String((Number(r[4]) || 1) + 1); // versi naik: perangkat lain yang masih masuk ikut keluar
    tulis_('akun', rows); segarkanAkun_(); c.remove(fk);
    return { ok: true, token: token_({ r: 'panitia', i: a.i, v: Number(r[4]) }) };
  });
}

function resetPanitia_(a, b) {
  return kunci_(function () {
    const id = String(b.id || ''), rows = baca_('akun'), r = rows.filter(function (x) { return x[0] === 'panitia' && x[1] === id && x[5] !== '0' && !/^nakes\d*$/.test(id); })[0];
    if (!r) return gagal_('Akun panitia tidak ditemukan');
    if (id === a.i) return gagal_('Untuk akunmu sendiri, pakai Ganti PIN');
    const pin = pinBaru_();
    r[3] = hashPin_('panitia', id, pin); r[4] = String((Number(r[4]) || 1) + 1);
    tulis_('akun', rows); segarkanAkun_(); CacheService.getScriptCache().remove('gagal|panitia|' + id);
    return { ok: true, pin: pin.slice(0, 4) + '-' + pin.slice(4) };
  });
}

function baris_(r) { return { id: r[0], nama: r[1], tgl: r[2], jam: r[3], pw: r[4], tempat: r[5], status: r[6] }; }
function data_(a) {
  const tahap = atur_('tahap', TAHAP_AWAL), umum = atur_('pengumuman', { tampil: false, lulus: '', tidak: '' });
  const me = { role: a.r, id: a.i, nama: a.n };

  if (nakes_(a)) {
    const jk = petaJk_();
    return Object.assign({ ok: true, me: me, nakes: true, peserta: daftarPeserta_().filter(function (p) { return p.aktif; }).map(function (p) { return { id: p.id, nama: p.nama, aktif: true, jk: jk[p.id] || '' }; }) }, infoChat_(a), bersama_({}, a));
  }
  const daftarPw = pewawancara_();
  const jadwal = baca_('wawancara').map(baris_).map(function (j) { return ruangJadwal_(j, daftarPw); });
  if (a.r === 'peserta') {
    me.jk = petaJk_()[a.i] || '';
    const milik = jadwal.filter(function (j) { return j.id === a.i; })[0] || null;
    const kal = baca_('kalender').filter(function (r) { return r[0] === a.i; })[0] || [];
    if (milik) milik.kalender = !!kal[3];
    if (milik) milik.wa = (daftarPw.filter(function (p) { return kunciNama_(p.nama) === kunciNama_(milik.pw); })[0] || {}).wa || '';
    let hasil = null;
    if (umum.tampil) {
      const h = baca_('hasil').filter(function (r) { return r[0] === a.i; })[0];
      if (h && h[2]) hasil = { putusan: h[2], pesan: h[2] === 'lulus' ? umum.lulus : umum.tidak };
    }
    const kiriman = kirimanTahap_().filter(function (r) { return r[1] === a.i; }).map(kiriman_);
    const o = { ok: true, me: me, tahap: tahap.filter(function (t) { return t.tampil; }), jadwal: milik, slot: Object.assign(slotPeserta_(a), { kal: true, email: kal[2] || '' }), hasil: hasil, kiriman: kiriman, isian: isianPeserta_(a) };

    const cp = cp_(); o.cp = me.jk ? {} : cp; if (me.jk) o.cp[me.jk] = cp[me.jk];
    if (!anonimTutup_()) o.belumAnonim = belumAnonim_(a, baca_('anonim'));
    return Object.assign(o, infoChat_(a), bersama_({}, a));
  }
  const kelola = PENGELOLA.indexOf(a.i) >= 0;
  const semua = akun_(), jkSemua = petaJk_();
  const o = {
    ok: true, me: me, kelola: kelola, tahap: tahap, jadwal: jadwal,
    pewawancara: daftarPw.map(function (p) { const x = Object.assign({}, p); if (kelola) x.kunci = tokenPw_(p); else delete x.email; return x; }), daftarBuka: atur_('daftarWawancara', true) !== false, tanggalWawancara: tanggalWawancara_(), slotJam: SLOT_JAM,
    peserta: Object.keys(semua).map(function (k) { return semua[k]; }).filter(function (x) { return x.r === 'peserta'; })
      .map(function (x) { return { id: x.i, nama: x.n, aktif: x.a, jk: jkSemua[x.i] || '' }; }),
    isian: isianPanitia_(a), notulensi: notulensi_(kelola)
  };
  Object.assign(o, infoChat_(a), bersama_({}, a));
  if (kelola) o.nakes_akun = daftarNakes_();
  if (bolehLihat_(a, true)) o.kiriman = kirimanTahap_().filter(function (r) { return kelola || TAHAP_SEHAT.indexOf(r[3]) >= 0; }).map(kiriman_);
  if (bolehLihat_(a, true)) o.ekspor = true;
  if (ISIAN.indexOf(a.i) >= 0) { o.kelolaIsian = true; o.sembunyiForm = sembunyi_().form; }
  if (kelola) o.panitia = Object.keys(akun_()).map(function (k) { return akun_()[k]; }).filter(function (x) { return x.r === 'panitia' && x.a && x.i !== a.i && !/^nakes\d*$/.test(x.i); }).map(function (x) { return { id: x.i, nama: x.n }; });
  if (kelola) {
    o.aturSembunyi = sembunyi_();
    o.cp = cp_();
    o.bobot = atur_('bobot', {});
    o.pengingat = atur_('pengingat', PENGINGAT_AWAL);
    o.laporanAnonim = laporanAnonim_();
    o.kalender = infoKalender_();
    o.amalan = {};
    papanSemua_().forEach(function (x) { o.amalan[x.i] = x.r; });
    o.umum = umum;
    o.nilai = nilaiSemua_().map(function (r) { return { id: r[0], tahap: r[2], skor: r[3], catatan: r[4], oleh: r[5] }; });
    o.putusan = {};
    baca_('hasil').forEach(function (r) { o.putusan[r[0]] = r[2]; });
  }
  return o;
}

function kiriman_(r) { return { kode: r[0], id: r[1], nama: r[2], tahap: r[3], berkas: r[4], ukuran: Number(r[6]) || 0, tautan: r[7], catatan: r[8], waktu: r[9] }; }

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

function berkas_(a, b) {
  const r = baca_('kiriman').filter(function (x) { return x[0] === String(b.kode); })[0];
  const f = r && r[3].indexOf('f-') === 0 ? formDari_(r[3].slice(2)) : null;
  const boleh = r && (a.r === 'peserta' ? r[1] === a.i : f ? bolehIsian_(a, f) : bolehLihat_(a, TAHAP_SEHAT.indexOf(r[3]) >= 0));
  if (!boleh || !r[5]) return gagal_('Berkas tidak ditemukan');
  return { ok: true, nama: r[4], data: Utilities.base64Encode(DriveApp.getFileById(r[5]).getBlob().getBytes()) };
}

const POTONG_KELUAR = 3; // poin yang dikurangi dari nilai (skala 100) untuk tiap kali terdeteksi keluar halaman
function skor_(f, data) {
  const k = f && KUNCI[f.id]; if (!k) return null;
  let benar = 0, soal = 0;
  f.butir.forEach(function (q) { if (k[q.id] === undefined || !q.o) return; soal++; if (data[q.id] === q.o[k[q.id]]) benar++; });
  if (!soal) return null;
  const asli = Math.round(benar / soal * 1000) / 10, keluar = (data._keluar || []).length, potong = keluar * POTONG_KELUAR;
  return { benar: benar, soal: soal, asli: asli, keluar: keluar, potong: potong, nilai: Math.max(0, Math.round((asli - potong) * 10) / 10) };
}

function skorAses_() {
  const f = formDari_('asesmen'), out = {};
  if (!f || !KUNCI[f.id]) return out;

  const cache = CacheService.getScriptCache(), lama = urai_(cache.get('skorAses2')), baru = {}, x = indeks_();
  let isi = null, berubah = false;
  x.forEach(function (r, i) {
    if (r[3] !== f.id || !r[6]) return;
    const kunci = r[0] + '|' + r[6];
    let s = lama[kunci];
    if (!s) {
      isi = isi || tab_('jawaban').getRange(2, 8, x.length, 1).getDisplayValues(); // sekali baca untuk semua yang belum dihitung
      const d = urai_(isi[i][0]);
      s = Object.assign(skor_(f, d), { otomatis: d._otomatis || '' });
      berubah = true;
    }
    baru[kunci] = s;
    out[r[1]] = Object.assign({ waktu: r[6], nama: r[2] }, s);
  });
  if (berubah) cache.put('skorAses2', JSON.stringify(baru), 21600);
  return out;
}

function nilaiSemua_() {
  const rows = baca_('penilaian').map(function (r) { return r.slice(); });
  if (!atur_('tahap', TAHAP_AWAL).some(function (t) { return t.id === 'asesmen'; })) return rows;
  const skor = skorAses_();
  Object.keys(skor).forEach(function (id) {
    const s = skor[id], ada = rows.filter(function (r) { return r[0] === id && r[2] === 'asesmen'; })[0], ket = 'Otomatis: ' + s.benar + ' dari ' + s.soal + ' benar' + (s.keluar ? ', keluar halaman ' + s.keluar + ' kali (-' + s.potong + ')' : '');
    if (!ada) rows.push([id, s.nama, 'asesmen', String(s.nilai), ket, 'Otomatis', s.waktu]);
    else if (ada[3] === '') ada[3] = String(s.nilai);

    else if (s.potong && /^Otomatis: /.test(ada[4]) && Number(ada[3]) === s.asli) { ada[3] = String(s.nilai); ada[4] = ket; }
  });
  return rows;
}

function formDari_(id) { return FORMULIR.filter(function (f) { return f.id === id; })[0]; }
function bolehIsian_(a, f) { return a.r === 'panitia' && (ISIAN.indexOf(a.i) >= 0 || (!!f.sehat && SEHAT.indexOf(a.i) >= 0)); }
function bolehLihat_(a, sehat) { return a.r === 'panitia' && (sehat ? SEHAT : PENGELOLA).indexOf(a.i) >= 0; }
function hariIni_() { return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10); } // WIB
function jamKini_() { return new Date(Date.now() + 7 * 3600000).toISOString().slice(11, 16); } // WIB

function batas_(f) { return f.batas ? '23:59' : ''; }

function tampil_(q, data) { if (!q.bila) return true; const v = data[q.bila.s] || ''; return q.bila.bukan ? v !== q.bila.v : v === q.bila.v; }

function dalamTanggal_(f) { const h = hariIni_(); return (!f.dari || h >= f.dari) && (!f.sampai || h <= f.sampai); }
function bukaForm_(f, atur) { if (!dalamTanggal_(f)) return false; atur = atur || atur_('buka', {}); return Object.prototype.hasOwnProperty.call(atur, f.id) ? !!atur[f.id] : !!f.buka; }
function jumlahSoal_(f) { return f.butir.filter(function (q) { return q.t !== 'bagian'; }).length; }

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
  const tutup = sembunyi_().form;
  return FORMULIR.filter(function (f) { return !tutup[f.id]; }).map(function (f) {
    const kunci = f.harian ? hari : '';
    const r = milik.filter(function (x) { return x[3] === f.id && x[4] === kunci; })[0];
    const o = { id: f.id, nama: f.nama, info: f.info, sehat: !!f.sehat, buka: bukaForm_(f, atur), harian: !!f.harian, sekali: !!f.sekali, menit: f.menit || 0, soal: jumlahSoal_(f), terkirim: r ? r[6] : '', mulai: r ? r[5] : '' };
    if (f.maksKeluar) o.maksKeluar = f.maksKeluar;
    if (f.menit && r && !r[6]) o.sisa = Math.max(0, sisaDetik_(f, r[5]));
    if (f.harian) {
      const kemarin = new Date(Date.parse(hari) - 864e5).toISOString().slice(0, 10), terisi = milik.filter(function (x) { return x[3] === f.id && x[6]; });
      o.hari = terisi.length; o.kemarin = terisi.some(function (x) { return x[4] === kemarin; }); o.batas = batas_(f); o.dari = f.dari || ''; o.sampai = f.sampai || '';
    }
    return o;
  });
}
function isianPanitia_(a) {
  const idx = indeks_(), atur = atur_('buka', {}), hari = hariIni_();
  return FORMULIR.filter(function (f) { return bolehIsian_(a, f); }).map(function (f) {
    const kunci = f.harian ? hari : '';
    return { id: f.id, nama: f.nama, sehat: !!f.sehat, buka: bukaForm_(f, atur), dari: f.dari || '', sampai: f.sampai || '', harian: !!f.harian, menit: f.menit || 0, soal: jumlahSoal_(f), berkas: f.butir.some(function (q) { return q.t === 'berkas'; }),
      jumlah: idx.filter(function (r) { return r[3] === f.id && r[4] === kunci && r[6]; }).length };
  });
}

function formulir_(a, b) {
  const f = formDari_(String(b.form));
  if (!f) return gagal_('Formulir tidak dikenali');
  const kunci = f.harian ? hariIni_() : '', ada = cariJawaban_(a.i, f.id, kunci), terkirim = ada ? ada.r[6] : '';
  if (terkirim && (f.sekali || f.menit)) return { ok: true, selesai: true, terkirim: terkirim };
  if (!siap_(f) && !(f.menit && ada)) return gagal_('Formulir ini sedang ditutup');
  const o = { ok: true, butir: f.butir, kunci: kunci, terkirim: terkirim, jawaban: ada && terkirim ? ambilData_(ada.baris) : {} };
  if (f.harian) {
    o.batas = batas_(f);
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
  if (!siap_(f)) return gagal_('Formulir ini sedang ditutup');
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

function langgar_(a, b) {
  const f = formDari_(String(b.form));
  if (!f || !f.maksKeluar) return gagal_('Formulir tidak dikenali');
  return kunci_(function () {
    const ada = cariJawaban_(a.i, f.id, '');
    if (!ada) return gagal_('Tekan Mulai dulu');
    if (ada.r[6]) return { ok: true, selesai: true };
    const data = ambilData_(ada.baris), daftar = data._keluar || [];
    const jenis = ['tab', 'jendela', 'layar penuh'].indexOf(b.jenis) >= 0 ? b.jenis : 'tab';

    const sampai = Math.min(Number(b.ke) || daftar.length + 1, daftar.length + 1, 20);
    if (sampai > daftar.length) daftar.push({ w: new Date().toISOString(), j: jenis });
    data._keluar = daftar;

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
  if (!siap_(f)) return gagal_('Formulir ini sedang ditutup');
  const ada = cariJawaban_(a.i, f.id, '');
  if (f.sekali && ada && ada.r[6]) return gagal_('Formulir ini hanya bisa diisi satu kali');
  const m = berkasMasuk_(b);
  if (m.error) return gagal_(m.error);
  const berkas = folder_().createFile(Utilities.newBlob(m.bytes, m.mime, a.n + ' - ' + f.id + ' - ' + m.nama));
  return kunci_(function () {
    const lama = ada && ada.r[6] ? ambilData_(ada.baris)[q.id] : null, punya = berkasForm_(a, f);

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
  if (!f.menit && !siap_(f)) return gagal_('Formulir ini sedang ditutup');
  const kunci = f.harian ? hariIni_() : '';
  if (f.harian && b.kunci !== kunci) return gagal_('Hari sudah berganti. Buka lagi formulirnya lalu isi untuk hari ini.');
  if (batas_(f) && jamKini_() > batas_(f)) return gagal_('Isian hari ini sudah ditutup pukul ' + batas_(f).replace(':', '.') + ' WIB. Isi lagi besok.');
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
    if (f === formHarian_()) catatPoin_(a.i, a.n, kunci, skorHari_(f.butir, data));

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
  if (!f || !bolehIsian_(a, f)) return gagal_('Kamu tidak punya akses ke isian ini', 'izin');
  const semua = baca_('jawaban').filter(function (r) { return r[3] === f.id; });
  const kunci = f.harian ? (tanggal_(b.kunci) || hariIni_()) : '';
  const tanggal = [];
  if (f.harian) semua.forEach(function (r) { if (r[6] && tanggal.indexOf(r[4]) < 0) tanggal.push(r[4]); });
  return { ok: true, butir: f.butir, kunci: kunci, tanggal: tanggal.sort(),
    isian: semua.filter(function (r) { return r[4] === kunci; }).map(function (r) { const d = urai_(r[7]), o = { id: r[1], nama: r[2], mulai: r[5], waktu: r[6], data: d }; if (r[6] && KUNCI[f.id]) o.skor = skor_(f, d); return o; }) };
}
function buka_(b) {
  const f = formDari_(String(b.form));
  if (!f) return gagal_('Formulir tidak dikenali');
  return kunci_(function () { const atur = atur_('buka', {}); atur[f.id] = !!b.buka; simpanAtur_('buka', atur); return { ok: true }; });
}

function hapusIsian_(b) {
  const f = formDari_(String(b.form)), id = String(b.id || ''), kunci = String(b.kunci || '');
  if (!f) return gagal_('Formulir tidak dikenali');
  return kunci_(function () {
    const ada = cariJawaban_(id, f.id, kunci);
    if (!ada) return gagal_('Isian tidak ditemukan');
    tab_('jawaban').deleteRow(ada.baris);
    if (f === formHarian_()) catatPoin_(id, '', kunci, null);
    if (!f.harian) {
      const rows = baca_('kiriman'), sisa = rows.filter(function (r) { const x = r[1] === id && r[3] === 'f-' + f.id; if (x) buang_(r[5]); return !x; });
      if (sisa.length !== rows.length) tulis_('kiriman', sisa);
    }
    return { ok: true };
  });
}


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


const SLOT_JAM = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
const JK = ['L', 'P'];
function dua_(n) { return ('0' + n).slice(-2); }
function salinan_(x) { return JSON.parse(JSON.stringify(x)); }
function pewawancara_() {
  const tersimpan = atur_('pewawancara', null);


  if (tersimpan) return tersimpan.concat(salinan_(PEWAWANCARA_AWAL.filter(function (x) {
    return !tersimpan.some(function (p) { return p.id === x.id || kunciNama_(p.nama) === kunciNama_(x.nama); });
  }))).map(function (p) {
    const awal = PEWAWANCARA_AWAL.filter(function (x) { return x.id === p.id && kunciNama_(x.nama) === kunciNama_(p.nama); })[0] || {};
    if (p.wa === undefined) p.wa = awal.wa || '';
    if (!p.tautan) p.tautan = awal.tautan || '';
    return p;
  });
  if (PEWAWANCARA_AWAL.length) return salinan_(PEWAWANCARA_AWAL);
  return Array.apply(null, Array(11)).map(function (_, i) {
    return { id: 'pw' + (i + 1), nama: 'Pewawancara ' + (i + 1), jk: i < 7 ? 'P' : 'L', tautan: '', wa: '', aktif: true, bisa: {} };
  });
}

function nomorWa_(s) {
  const n = teks_(s, 60).replace(/^(https?:\/\/)?wa\.me\//i, '').replace(/[\s\-().+]/g, '').replace(/^0/, '62');
  return !n || /^62\d{8,13}$/.test(n) ? n : null;
}
function cp_() { return Object.assign({ P: '', L: '' }, CP_AWAL, atur_('cp', {})); }
function cpSimpan_(b) {
  const o = {};
  for (const k of ['P', 'L']) { o[k] = nomorWa_(b[k]); if (o[k] === null) return gagal_('Nomor CP ' + (k === 'P' ? 'perempuan' : 'laki-laki') + ' tidak dikenali. Contoh: 081234567890'); }
  return kunci_(function () { simpanAtur_('cp', o); return { ok: true }; });
}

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

function bisa_(p, tgl, jam) { return !!p.siap && ((p.bisa || {})[tgl] || []).indexOf(jam) >= 0; }

function kosong_(daftar, rows, tgl, jam, kecuali, jk) {
  const terpakai = {};
  rows.forEach(function (r) { if (r[0] !== kecuali && r[2] === tgl && String(r[3]).slice(0, 2) === dua_(jam)) terpakai[kunciNama_(r[4])] = 1; });
  return daftar.filter(function (p) { return p.aktif && p.jk === jk && !terpakai[kunciNama_(p.nama)] && bisa_(p, tgl, jam); });
}


function ruangJadwal_(j, daftar) {
  if (!j) return j;
  const p = daftar.filter(function (x) { return kunciNama_(x.nama) === kunciNama_(j.pw); })[0];
  if (p && p.tautan) j.tempat = p.tautan;
  return j;
}
const bisaGanti_ = function (r) { return !r || !r[2] || (!r[6] && !(r[3] && lewat_(r[2], Number(String(r[3]).slice(0, 2))))); };
function slotPeserta_(a) {
  const daftar = pewawancara_(), rows = baca_('wawancara'), jk = petaJk_()[a.i] || '';
  const tanggal = tanggalWawancara_(), penuh = {};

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
  const email = email_(b.email);
  if (email === null) return gagal_('Alamat email tidak dikenali. Contoh: nama@gmail.com');
  const hasil = kunci_(function () {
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
    if (email) simpanEmail_(a, email);
    return { ok: true };
  });
  if (hasil.ok) selaraskan_([a.i]);
  return hasil;
}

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

function kodeMeet_(t) { return String(t || '').toLowerCase().replace(/^https:\/\/meet\.google\.com\//, '').split(/[?\/]/)[0]; }
function pewawancaraSimpan_(b) {
  return kunci_(function () {
    const daftar = pewawancara_(), masuk = Array.isArray(b.daftar) ? b.daftar : [];
    const ganti = {}, nama = {}, ruang = {};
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
        if (x.email !== undefined) {
          const email = email_(x.email);
          if (email === null) return gagal_('Email ' + (i + 1) + ' tidak dikenali. Contoh: nama@gmail.com');
          p.email = email;
        }
        if (baru !== p.nama) ganti[kunciNama_(p.nama)] = baru;
        if (JK.indexOf(x.jk) >= 0) p.jk = x.jk;
        p.nama = baru; p.tautan = tautan; p.aktif = !!x.aktif;
      }
      if (nama[kunciNama_(p.nama)]) return gagal_('Nama pewawancara tidak boleh sama: ' + p.nama);
      nama[kunciNama_(p.nama)] = 1;
      const kode = kodeMeet_(p.tautan);
      if (kode && ruang[kode]) return gagal_('Link Google Meet ' + p.nama + ' sama dengan milik ' + ruang[kode] + '. Tiap pewawancara harus punya link sendiri.');
      if (kode) ruang[kode] = p.nama;
    }
    simpanAtur_('pewawancara', daftar);

    if (Object.keys(ganti).length) {
      const rows = baca_('wawancara');
      rows.forEach(function (r) { const n = ganti[kunciNama_(r[4])]; if (n) r[4] = n; });
      tulis_('wawancara', rows);
    }
    return { ok: true };
  });
}

function terisi_(p) {
  const o = {};
  baca_('wawancara').forEach(function (r) { const j = Number(String(r[3]).slice(0, 2)); if (r[2] && r[3] && kunciNama_(r[4]) === kunciNama_(p.nama) && SLOT_JAM.indexOf(j) >= 0) (o[r[2]] = o[r[2]] || []).push(j); });
  return o;
}
function jamPw_(p) { return { id: p.id, nama: p.nama, tanggal: tanggalWawancara_(), jam: SLOT_JAM, bisa: p.bisa || {}, siap: p.siap || '', terisi: terisi_(p) }; }

function pwJam_(b) {
  const u = pemakaiNotulensi_(b);
  if (!u) return b.pw ? gagal_('Tautan ini sudah tidak berlaku. Minta tautan baru ke panitia.', 'pw') : gagal_('Hanya Kapro, SC, dan MSDM', 'izin');
  return kunci_(function () {
    const id = u.p ? u.p.id : String(b.id || ''), daftar = pewawancara_(), p = daftar.filter(function (x) { return x.id === id; })[0];
    if (!p) return gagal_('Pewawancara tidak ditemukan');
    if (b.bisa && typeof b.bisa === 'object') {
      const terisi = terisi_(p), baru = {};
      tanggalWawancara_().forEach(function (t) {
        const minta = Array.isArray(b.bisa[t]) ? b.bisa[t].map(Number) : [];

        const jam = SLOT_JAM.filter(function (j) { return minta.indexOf(j) >= 0 || (terisi[t] || []).indexOf(j) >= 0; });
        if (jam.length) baru[t] = jam;
      });
      p.bisa = baru; p.siap = new Date().toISOString(); delete p.libur;
      simpanAtur_('pewawancara', daftar);
    }
    return Object.assign({ ok: true }, jamPw_(p));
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

  if (pewawancara_().some(function (p) { return kunciNama_(p.nama) === kunciNama_(pw) && p.tautan; })) tempat = '';
  const hasil = kunci_(function () { return { ok: true, bentrok: simpanJadwal_([{ id: id, tgl: tgl, jam: jam, pw: pw, tempat: tempat, status: status }]) }; });
  selaraskan_([id]);
  return hasil;
}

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



const NAMA_KALENDER = 'Wawancara SLS 2027', ALAMAT_WEB = 'https://sls2027.web.id/';
const PENGINGAT_MS = 65 * 60000, MASA_PROSES_MS = 5 * 60000, MAKS_UNDANGAN = 6; // undangan per peserta tiap 6 jam
function email_(s) {
  const e = teks_(s, 200).toLowerCase();
  return !e || (e.length <= 120 && /^[a-z0-9._%+\-]{1,64}@([a-z0-9\-]+\.)+[a-z]{2,}$/.test(e)) ? e : null;
}
function kalender_() {
  const id = atur_('kalender', ''), ada = id ? CalendarApp.getCalendarById(id) : null;
  if (ada) return ada;
  const baru = CalendarApp.createCalendar(NAMA_KALENDER, { timeZone: 'Asia/Jakarta' });
  kunci_(function () { simpanAtur_('kalender', baru.getId()); });
  return baru;
}
function waktuWw_(tgl, jam) { return tgl && jam ? Date.parse(tgl + 'T' + jam.replace('.', ':') + ':00+07:00') : NaN; }
function barisKalender_(rows, id, nama) {
  let r = rows.filter(function (x) { return x[0] === id; })[0];
  if (!r) { r = [id, nama || '', '', '', '', '', '', '']; rows.push(r); }
  return r;
}

function simpanEmail_(a, email) { const rows = baca_('kalender'); barisKalender_(rows, a.i, a.n)[2] = email; tulis_('kalender', rows); }
function emailKalender_(a, b) {
  const email = email_(b.email);
  if (!email) return gagal_('Alamat email tidak dikenali. Contoh: nama@gmail.com');
  kunci_(function () { simpanEmail_(a, email); });
  selaraskan_([a.i]);
  return { ok: true };
}

function wawancaraNanti_() {
  const akun = akun_(), daftar = pewawancara_(), surel = {}, o = {};
  baca_('kalender').forEach(function (r) { surel[r[0]] = r[2]; });
  baca_('wawancara').map(baris_).forEach(function (j) {
    const x = akun['peserta|' + j.id], jam = String(j.jam).split('-'), mulai = waktuWw_(j.tgl, jam[0]);
    if (!x || !x.a || j.status || !(mulai > Date.now())) return;
    ruangJadwal_(j, daftar);
    const p = daftar.filter(function (y) { return kunciNama_(y.nama) === kunciNama_(j.pw); })[0] || {}, selesai = waktuWw_(j.tgl, jam[1]);
    o[j.id] = { id: j.id, nama: x.n, pw: j.pw, tgl: j.tgl, jam: j.jam, mulai: mulai, selesai: selesai > mulai ? selesai : mulai + 3600000, tempat: j.tempat, ep: surel[j.id] || '', ew: p.email || '', kunci: p.id ? tokenPw_(p) : '' };
  });
  return o;
}
function undangan_(w) { return [w.ep, w.ew].filter(function (e, i, l) { return e && l.indexOf(e) === i; }); }
function inti_(w) { return [w.mulai, w.selesai, w.nama, w.pw].concat(undangan_(w)).join('|'); }
function rinci_(w) {
  return 'Peserta: ' + w.nama + '\nPewawancara: ' + (w.pw || 'menyusul') + '\nGoogle Meet: ' + (w.tempat || 'menyusul') + '\n\nPeserta bisa mengganti jadwal di ' + ALAMAT_WEB;
}
function catatGalat_(e, kunci) { PropertiesService.getScriptProperties().setProperty(kunci || 'galatKalender', e ? String(e.message || e).slice(0, 200) : ''); }
/** Menyamakan kalender dengan tab wawancara. Galat kalender tidak pernah membatalkan jadwal; dicoba lagi oleh pemicu. */
function selaraskan_(ids) {
  let n = 0;
  try {
    const nanti = wawancaraNanti_(), simpan = {}, awal = Date.now();
    baca_('kalender').forEach(function (r) { simpan[r[0]] = r; });
    const daftar = ids || Object.keys(Object.assign({}, nanti, simpan));
    for (let i = 0; i < daftar.length && Date.now() - awal < 200000; i++) if (selarasSatu_(daftar[i], nanti[daftar[i]], simpan[daftar[i]])) n++;
    if (n || !ids) catatGalat_('');
  } catch (e) { catatGalat_(e); }
  return n;
}
function selarasSatu_(id, w, r) {
  if (w && !undangan_(w).length) w = null; // belum ada email sama sekali
  const inti = w ? inti_(w) : '', rinci = w ? rinci_(w) : '', punya = r ? r[3] : '';
  if (!w && !punya) return false;
  if (w && punya && r[4] === inti && r[5] === rinci) return false;
  if (!w && !(Number(String(r[4]).split('|')[0]) > Date.now())) return false; // acara yang sudah lewat dibiarkan

  const k = kunci_(function () {
    const rows = baca_('kalender'), x = barisKalender_(rows, id, w ? w.nama : '');
    if (Number(x[7]) && Date.now() - Number(x[7]) < MASA_PROSES_MS) return null;
    x[7] = String(Date.now()); tulis_('kalender', rows);
    return x.slice();
  });
  if (!k) return false;
  let acara = k[3], intiBaru = k[4], rinciBaru = k[5];
  try {
    const kal = kalender_();
    if (w && acara && intiBaru === inti) {
      const e = kal.getEventById(acara);
      if (e) { e.setDescription(rinci); e.setLocation(w.tempat || ''); rinciBaru = rinci; } else acara = '';
    }
    if (!w || !acara || intiBaru !== inti) {
      if (acara) { const e = kal.getEventById(acara); if (e) { try { e.deleteEvent(); } catch (x) { if (kal.getEventById(acara)) throw x; } } }
      acara = intiBaru = rinciBaru = '';
      const c = CacheService.getScriptCache(), tanda = 'undang|' + id, kali = Number(c.get(tanda)) || 0;
      if (w && kali < MAKS_UNDANGAN) {
        const e = kal.createEvent('Wawancara SLS 2027: ' + w.nama + (w.pw ? ' dengan ' + w.pw : ''), new Date(w.mulai), new Date(w.selesai), { description: rinci, location: w.tempat || '', guests: undangan_(w).join(','), sendInvites: true });
        acara = e.getId(); intiBaru = inti; rinciBaru = rinci;
        c.put(tanda, String(kali + 1), 21600);

        e.setGuestsCanSeeGuests(false); e.setGuestsCanInviteOthers(false); e.setGuestsCanModify(false);
      }
    }
  } finally {
    kunci_(function () {
      const rows = baca_('kalender'), x = barisKalender_(rows, id, w ? w.nama : '');
      x[3] = acara; x[4] = intiBaru; x[5] = rinciBaru; x[7] = '';
      tulis_('kalender', rows);
    });
  }
  return true;
}
/** Dijalankan pemicu tiap 5 menit: pengingat 1 jam sebelum wawancara, lalu melengkapi kalender. */
function ingatkanWawancara() {
  PropertiesService.getScriptProperties().setProperty('denyutWawancara', String(Date.now()));
  const nanti = wawancaraNanti_(), tanda = function (w) { return w.tgl + ' ' + w.jam; };
  const dekat = Object.keys(nanti).map(function (k) { return nanti[k]; }).filter(function (w) { return w.mulai - Date.now() <= PENGINGAT_MS; });
  let kirim = [];
  if (dekat.length) kunci_(function () {
    const rows = baca_('kalender');
    kirim = dekat.filter(function (w) { const r = barisKalender_(rows, w.id, w.nama); if (r[6] === tanda(w)) return false; r[6] = tanda(w); return true; });
    if (kirim.length) tulis_('kalender', rows);
  });
  let galat = '', surel = 0;
  kirim.forEach(function (w) {
    const menit = Math.round((w.mulai - Date.now()) / 60000), lagi = menit > 50 ? '1 jam' : menit + ' menit';
    const jam = w.jam.split('-')[0], isi = '\n\nJam: ' + w.jam.replace('-', ' sampai ') + ' WIB\nGoogle Meet: ' + (w.tempat || 'tautan menyusul dari panitia') + '\n';
    const surat = function (ke, kepada, dengan, tambahan) {
      if (!ke) return;
      try { MailApp.sendEmail({ to: ke, name: 'SLS 2027 Chapter Padang', subject: 'Wawancara SLS 2027 pukul ' + jam + ' WIB, ' + lagi + ' lagi', body: 'Assalamu\'alaikum, ' + kepada + '.\n\nWawancara SLS 2027 dengan ' + dengan + ' dimulai sekitar ' + lagi + ' lagi.' + isi + (tambahan || '') + '\nSampai bertemu.\nPanitia SLS 2027 Chapter Padang' }); surel++; } catch (e) { galat = e; }
    };
    surat(w.ep, w.nama, w.pw || 'pewawancaramu');
    surat(w.ew, w.pw, w.nama, w.kunci ? 'Isi notulensi: ' + ALAMAT_WEB + '#pw=' + w.kunci + '\n(tautan pribadi, jangan diteruskan)\n' : '');
    try { beriTahu_(['peserta|' + w.id], { j: 'wawancara', t: jam, l: lagi }); } catch (e) { galat = e; }
  });
  selaraskan_();
  if (galat || surel) catatGalat_(galat, 'galatEmail'); // bertahan sampai pengiriman berikutnya berhasil
  return kirim.length;
}
function infoKalender_() {
  const p = PropertiesService.getScriptProperties(), nanti = wawancaraNanti_(), punya = {}, k = Object.keys(nanti);
  baca_('kalender').forEach(function (r) { if (r[3]) punya[r[0]] = 1; });
  return { jadwal: k.length, masuk: k.filter(function (x) { return punya[x]; }).length, tanpaEmail: k.filter(function (x) { return !nanti[x].ep; }).map(function (x) { return nanti[x].nama; }),
    jalan: Date.now() - Number(p.getProperty('denyutWawancara') || 0) < 20 * 60000, galat: p.getProperty('galatKalender') || '', galatEmail: p.getProperty('galatEmail') || '' };
}


function tokenPw_(p) { const v = p.kv || 1; return p.id + '.' + v + '.' + ttd_('pewawancara|' + p.id + '|' + v).slice(0, 32); }
function pewawancaraDari_(t) {
  t = String(t || '');
  const p = pewawancara_().filter(function (x) { return x.id === t.split('.')[0]; })[0];
  return p && p.aktif && sama_(t, tokenPw_(p)) ? p : null;
}
function butirNotulensi_() { return NOTULENSI.bagian.reduce(function (o, b) { return o.concat(b.butir); }, []); }
function kurangSyarat_(d) {
  return butirNotulensi_().filter(function (q) { return q.syarat && d[q.id] && (q.t === 'skala' ? Number(d[q.id]) < q.min : d[q.id] === q.o[1]); }).map(function (q) { return q.q; });
}
function bagianTampil_(b, d) { return !b.bila || (d.hadir && d.hadir !== 'Tidak hadir' && (b.bila !== 'syarat' || !kurangSyarat_(d).length)); }
function skorNotulensi_(d) {
  const b = NOTULENSI.bagian.filter(function (x) { return x.id === 'nilai'; })[0];
  if (!b || !bagianTampil_(b, d)) return '';
  const n = b.butir.filter(function (q) { return q.t === 'skala'; });
  if (!n.length || n.some(function (q) { return !d[q.id]; })) return '';
  return String(Math.round(n.reduce(function (t, q) { return t + Number(d[q.id]); }, 0) / (n.length * 5) * 1000) / 10);
}
function barisNotulensi_(r) { return { id: r[0], nama: r[1], pw: r[2], waktu: r[3], hadir: r[4], syarat: r[5], skor: r[6], saran: r[7] }; }
function notulensi_(kelola) {
  const o = { web: true, sudah: {} };
  baca_('notulensi').map(barisNotulensi_).forEach(function (n) {
    if (n.hadir === 'Tidak hadir') return;
    o.sudah[n.id] = kelola ? { w: n.waktu, saran: n.saran, skor: n.skor, syarat: n.syarat } : 1;
  });
  return o;
}

function pesertaPw_(p) {
  const akun = akun_(), n = {}, o = {}, milik = function (nama) { return kunciNama_(nama) === kunciNama_(p.nama); };
  baca_('notulensi').map(barisNotulensi_).forEach(function (x) { n[x.id] = x; });
  baca_('wawancara').map(baris_).forEach(function (j) {
    const a = akun['peserta|' + j.id];
    if (a && a.a && (milik(j.pw) || (n[j.id] && milik(n[j.id].pw)))) o[j.id] = { id: j.id, nama: a.n, kampus: KAMPUS[j.id] || '', tgl: j.tgl, jam: j.jam, isi: n[j.id] ? n[j.id].waktu : '', hadir: n[j.id] ? n[j.id].hadir : '' };
  });
  return o;
}

function pemakaiNotulensi_(b) {
  if (b.pw) { const p = pewawancaraDari_(b.pw); return p ? { p: p, nama: p.nama } : null; }
  const a = pemilik_(b.token);
  return a && a.r === 'panitia' && PENGELOLA.indexOf(a.i) >= 0 ? { a: a, nama: a.n } : null;
}
function pwData_(b) {
  const p = pewawancaraDari_(b.pw);
  if (!p) return gagal_('Tautan ini sudah tidak berlaku. Minta tautan baru ke panitia.', 'pw');
  const o = pesertaPw_(p);
  return { ok: true, nama: p.nama, tautan: p.tautan || '', jamku: jamPw_(p), peserta: Object.keys(o).map(function (k) { return o[k]; }).sort(function (x, y) { return ((x.tgl || '9') + x.jam).localeCompare((y.tgl || '9') + y.jam); }) };
}


const SHEET_FS = /*FS*/{}/*AKHIR_FS*/;
const NILAI_FS = ['Merdeka', 'Jujur', 'Hanif', 'Sabar & Syukur', 'Ihsan', 'Kerja Sama', 'Rahmatan'];
const angkaFs_ = function (v) { return v !== '' && v !== null && typeof v !== 'boolean' && !isNaN(Number(v)); };
function tabelFs_(ss, tab) {
  const v = ss.getSheetByName(tab).getDataRange().getValues();
  const i = v.findIndex(function (r) { return r.indexOf('Nama') >= 0; });
  if (i < 0) throw new Error('Kolom Nama tidak ada di tab ' + tab);
  const judul = v[i].map(function (x) { return String(x).replace(/\s+/g, ' ').trim(); });
  return { judul: judul, baris: v.slice(i + 1), nama: judul.indexOf('Nama'), kolom: function (awal) {
    const k = judul.findIndex(function (j) { return j.indexOf(awal) === 0; });
    if (k < 0) throw new Error('Kolom ' + awal + ' tidak ada di tab ' + tab);
    return k;
  } };
}
function dataFs_() {
  const c = CacheService.getScriptCache(), x = c.get('syaratFs');
  if (x) return JSON.parse(x);
  const msdm = SpreadsheetApp.openById(SHEET_FS.msdm), post = SpreadsheetApp.openById(SHEET_FS.post), o = {};
  const r = tabelFs_(msdm, 'Rekap peserta'), s = r.kolom('STATUS'), nilai = NILAI_FS.map(r.kolom);
  r.baris.forEach(function (b) {
    const k = kunciNama_(b[r.nama]);
    if (k) o[k] = { s: String(b[s]).trim(), n: NILAI_FS.filter(function (_, i) { return !angkaFs_(b[nilai[i]]); }) };
  });
  const lb = tabelFs_(msdm, 'Lolos bersyarat'), cek = lb.kolom('Pemenuhan');
  lb.baris.forEach(function (b) { const p = o[kunciNama_(b[lb.nama])]; if (p && String(b[cek]).toUpperCase() === 'TRUE') p.bebas = 1; });
  const t = tabelFs_(post, 'Post Test'), uji = [];
  t.judul.forEach(function (j, i) { const m = /^F(\d) Post Test (\d) (.+)$/.exec(j); if (m) uji.push([i, 'F' + m[1] + '-' + m[2] + ' ' + m[3]]); });
  if (!uji.length) throw new Error('Kolom post test tidak ditemukan');
  t.baris.forEach(function (b) {
    const p = o[kunciNama_(b[t.nama])];
    if (!p) return;
    p.belum = uji.filter(function (u) { return !angkaFs_(b[u[0]]); }).map(function (u) { return u[1]; });
    p.rata = Math.round(uji.reduce(function (n, u) { return n + (angkaFs_(b[u[0]]) ? Number(b[u[0]]) : 0); }, 0) / uji.length * 10) / 10;
  });
  let batas = 70, per = '';
  post.getSheetByName('Ringkasan').getDataRange().getValues().forEach(function (b) {
    const m = /terakhir (.+?WIB)/.exec(String(b[0]));
    if (m) per = m[1];
    if (String(b[0]).indexOf('Batas tuntas') === 0 && angkaFs_(b[1])) batas = Number(b[1]);
  });
  const d = { o: o, batas: batas, per: per };
  try { c.put('syaratFs', JSON.stringify(d), 60); } catch (e) { /* terlalu besar untuk cache: baca ulang saja */ }
  return d;
}
function syaratFs_(nama) {
  const x = nilaiSyaratFs_(nama);
  if (x && x.data) { x.ket = (x.ket ? x.ket + ' ' : '') + 'Data post test per ' + x.data + '.'; delete x.data; }
  return x;
}
function nilaiSyaratFs_(nama) {
  if (!SHEET_FS.post || !SHEET_FS.msdm) return null;
  let d;
  try { d = dataFs_(); } catch (e) { return { jenis: 'cek', judul: 'Status Forum Surau Belum Bisa Dibaca', ket: 'Tanyakan ke MSDM. (' + e.message + ')' }; }
  const p = d.o[kunciNama_(nama)], koma = function (n) { return String(n).replace('.', ','); };
  if (!p) return { data: d.per, jenis: 'cek', judul: 'Belum Ada di Rekap Forum Surau', ket: 'Tanyakan statusnya ke MSDM.' };
  if (p.bebas) return { data: d.per, jenis: 'lolos', judul: 'Sudah Bebas dari Lolos Bersyarat', ket: 'Pemenuhan syaratnya sudah dicentang MSDM.' };
  if (p.s === 'LOLOS') return { data: d.per, jenis: 'lolos', judul: 'Lolos Forum Surau, Tanpa Syarat' };
  if (p.s !== 'LOLOS BERSYARAT') return { data: d.per, jenis: 'cek', judul: 'Di Rekap MSDM: ' + (p.s || 'Status Kosong'), ket: 'Pastikan dulu ke MSDM.' };
  const butir = [];
  if (!p.belum) butir.push('Data post test tidak ditemukan, tanyakan ke MSDM.');
  else if (p.rata < d.batas) {
    butir.push('Rata-rata post test ' + koma(p.rata) + ', minimal ' + koma(d.batas) + '.');
    if (p.belum.length) butir.push('Post test belum dikerjakan: ' + p.belum.join('; ') + '.');
  }
  if (p.n.length) butir.push('Nilai dari mentor belum lengkap: ' + (p.n.length === NILAI_FS.length ? 'ketujuh nilai' : p.n.join(', ')) + ' (diisi mentor, bukan peserta).');
  if (!butir.length) return { data: d.per, jenis: 'sah', judul: 'Syarat Sudah Terpenuhi, Belum Disahkan MSDM', ket: 'Nilai lengkap dan rata-rata post test ' + koma(p.rata) + '.' };
  return { data: d.per, jenis: 'kurang', judul: 'Masih Lolos Bersyarat', butir: butir, ket: 'Ingatkan peserta saat wawancara.' };
}
function notulen_(b) {
  const u = pemakaiNotulensi_(b), id = String(b.id || '');
  if (!u) return b.pw ? gagal_('Tautan ini sudah tidak berlaku. Minta tautan baru ke panitia.', 'pw') : gagal_('Hanya Kapro, SC, dan MSDM', 'izin');
  const a = akun_()['peserta|' + id];
  if (!a || !a.a || (u.p && !pesertaPw_(u.p)[id])) return gagal_('Peserta ini tidak ada di daftarmu', 'izin');
  if (b.act === 'notulenKirim') return kirimNotulensi_(u, a, b);
  const r = baca_('notulensi').filter(function (x) { return x[0] === id; })[0], j = baca_('wawancara').map(baris_).filter(function (x) { return x.id === id; })[0] || {};
  return { ok: true, form: NOTULENSI, fs: syaratFs_(a.n), peserta: { id: id, nama: a.n, kampus: KAMPUS[id] || '', tgl: j.tgl || '', jam: j.jam || '', pw: j.pw || '' },
    mcu: indeks_().some(function (x) { return x[1] === id && x[3] === 'mcu' && x[6]; }), data: r ? urai_(r[8]) : null, waktu: r ? r[3] : '', oleh: r ? r[2] : '' };
}
function kirimNotulensi_(u, a, b) {
  const masuk = b.data && typeof b.data === 'object' ? b.data : {}, d = {};
  let salah = null, kurang = [];
  NOTULENSI.bagian.forEach(function (bg) {
    if (!bagianTampil_(bg, d)) return;
    bg.butir.forEach(function (q) {
      const v = masuk[q.id];
      let x = '';
      if (q.t === 'banyak') { x = (Array.isArray(v) ? v : []).map(String).filter(function (y, i, l) { return q.o.indexOf(y) >= 0 && l.indexOf(y) === i; }); if (!x.length) x = ''; }
      else if (q.t === 'skala') { x = v === undefined || v === '' ? '' : /^[1-5]$/.test(String(v)) ? String(v) : null; }
      else if (q.t === 'pilih') { x = String(v || ''); if (x && q.o.indexOf(x) < 0) x = null; }
      else x = teks_(v, 1500);
      if (x === null) salah = salah || q; else if (x !== '') d[q.id] = x; else if (q.w) kurang.push(q);
      if (q.cat) { const c = teks_(masuk[q.id + '_c'], 1000); if (c) d[q.id + '_c'] = c; }
    });
  });
  if (salah) return { ok: false, error: 'Isian tidak sesuai: ' + salah.q, soal: salah.id };
  if (kurang.length) return { ok: false, error: kurang.length + ' bagian wajib belum diisi', soal: kurang[0].id };
  const isi = JSON.stringify(d);
  if (isi.length > 45000) return gagal_('Catatannya terlalu panjang. Ringkas sedikit.');
  const syarat = kurangSyarat_(d), skor = skorNotulensi_(d), waktu = new Date().toISOString(), absen = d.hadir === 'Tidak hadir';
  return kunci_(function () {
    const semua = baca_('notulensi'), lama = semua.filter(function (r) { return r[0] === a.i; })[0], ww = baca_('wawancara'), j = ww.filter(function (r) { return r[0] === a.i; })[0];

    const oleh = u.p ? u.p.nama : (lama && lama[2]) || (j && j[4]) || u.nama;
    const rows = semua.filter(function (r) { return r[0] !== a.i; });
    rows.push([a.i, a.n, oleh, waktu, d.hadir, syarat.join(', '), skor, d.saran || '', isi]);
    tulis_('notulensi', rows);
    if (j) { j[6] = absen ? 'tidak hadir' : 'selesai'; tulis_('wawancara', ww); }
    nilaiDariNotulensi_(a, skor, absen ? 'Tidak hadir' : 'Rekomendasi: ' + d.saran + (syarat.length ? '. Tidak memenuhi: ' + syarat.join(', ') : ''));
    return { ok: true, waktu: waktu, skor: skor };
  });
}

const PENULIS_NILAI = 'Notulensi';
function nilaiDariNotulensi_(a, skor, catatan) {
  if (!atur_('tahap', TAHAP_AWAL).some(function (t) { return t.id === 'wawancara'; })) return;
  const semua = baca_('penilaian'), ini = function (r) { return r[0] === a.i && r[2] === 'wawancara'; };
  if (semua.some(function (r) { return ini(r) && r[5] !== PENULIS_NILAI; })) return;
  const rows = semua.filter(function (r) { return !ini(r); });
  if (catatan) rows.push([a.i, a.n, 'wawancara', skor, catatan, PENULIS_NILAI, new Date().toISOString()]);
  tulis_('penilaian', rows);
}
function notulenHapus_(b) {
  const a = akun_()['peserta|' + String(b.id)];
  if (!a) return gagal_('Peserta tidak ditemukan');
  return kunci_(function () {
    tulis_('notulensi', baca_('notulensi').filter(function (r) { return r[0] !== a.i; }));
    const ww = baca_('wawancara'), j = ww.filter(function (r) { return r[0] === a.i; })[0];
    if (j) { j[6] = ''; tulis_('wawancara', ww); }
    nilaiDariNotulensi_(a, '', '');
    return { ok: true };
  });
}

function pwKunci_(b) {
  return kunci_(function () {
    const daftar = pewawancara_(), p = daftar.filter(function (x) { return x.id === b.id; })[0];
    if (!p) return gagal_('Pewawancara tidak ditemukan');
    p.kv = (p.kv || 1) + 1;
    simpanAtur_('pewawancara', daftar);
    return { ok: true };
  });
}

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

const MAKS_PESAN = 1000, MAKS_PER_MENIT = 20, MAKS_PERANGKAT = 5;
const SUBJEK_PUSH = 'https://sls2027.web.id';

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

  try {
    const semua = akun_();
    beriTahu_(a.r === 'peserta'
      ? Object.keys(semua).filter(function (k) { return semua[k].a && semua[k].r === 'panitia' && bolehBalas_(semua[k]); })
      : ['peserta|' + peserta]);
  } catch (e) { console.log('notifikasi gagal: ' + e.message); }
  return { ok: true };
}

function pushSimpan_(a, b) {
  const ep = String(b.endpoint || ''), akun = a.r + '|' + a.i;
  if (!LAYANAN_PUSH.test(ep)) return gagal_('Layanan notifikasi peramban ini tidak dikenali');
  return kunci_(function () {

    let rows = baca_('push').filter(function (r) { return r[1] !== ep; });
    rows.push([akun, ep, new Date().toISOString(), '']);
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

function beriTahu_(akun, isi) {
  const ada = {};
  akun.forEach(function (k) { ada[k] = 1; });
  const cocok = function (r) { return ada[r[0]] && LAYANAN_PUSH.test(r[1]); };
  let tujuan = [];
  const catat = JSON.stringify(Object.assign({ j: 'chat' }, isi, { w: Date.now() }));
  kunci_(function () {
    const rows = baca_('push');
    tujuan = rows.filter(cocok);
    if (!tujuan.length) return;
    tujuan.forEach(function (r) { r[3] = catat; });
    tulis_('push', rows);
  });
  if (!tujuan.length) return [];
  const kunci = vapid_(), umur = isi && isi.j === 'wawancara' ? '3300' : isi && isi.j === 'amalan' ? '7200' : '86400';
  const jawab = UrlFetchApp.fetchAll(tujuan.map(function (r) {
    return { url: r[1], method: 'post', payload: '', muteHttpExceptions: true, headers: { Authorization: 'vapid t=' + jwt_(r[1], kunci) + ', k=' + kunci.k, TTL: umur, Urgency: 'high' } };
  }));
  const kode = jawab.map(function (j) { return j.getResponseCode(); });
  const mati = tujuan.filter(function (r, i) { return kode[i] === 404 || kode[i] === 410; }).map(function (r) { return r[1]; });
  if (mati.length) kunci_(function () { tulis_('push', baca_('push').filter(function (r) { return mati.indexOf(r[1]) < 0; })); });
  return kode;
}

function pushApa_(b) {
  const r = baca_('push').filter(function (x) { return x[1] === String(b.endpoint || ''); })[0], i = r ? urai_(r[3]) : {};
  if (i.j === 'amalan') return { ok: true, teks: 'Isian amalan hari ini belum diisi lengkap.' + (i.b ? ' Batasnya pukul ' + i.b.replace(':', '.') + ' WIB.' : ''), tab: 'amalan' };
  if (i.j === 'wawancara') return { ok: true, teks: 'Wawancaramu ' + (i.l || '1 jam') + ' lagi, pukul ' + i.t + ' WIB.', tab: 'wawancara' };
  if (i.j === 'maklumat') return { ok: true, teks: 'Pengumuman: ' + i.t, tab: 'beranda' };
  if (i.j === 'anonim') return { ok: true, teks: 'Ada pesan anonim baru.', tab: 'anonim' };
  return { ok: true, teks: 'Ada pesan baru di chat kesehatan.', tab: 'chat' };
}

function b64u_(x) { return Utilities.base64EncodeWebSafe(x).replace(/=+$/, ''); }
function byte_(hex) { const o = []; for (let i = 0; i < hex.length; i += 2) { const v = parseInt(hex.substr(i, 2), 16); o.push(v > 127 ? v - 256 : v); } return o; }
function h64_(n) { return ('0000000000000000000000000000000000000000000000000000000000000000' + n.toString(16)).slice(-64); }
function kurva_() {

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

function skorHari_(butir, data) {
  let p = 0, mx = 0;
  const angka = function (v) { return Number(String(v == null ? '' : v).replace(',', '.')) || 0; };
  butir.forEach(function (q) {
    if (q.t === 'bagian' || !tampil_(q, data)) return;
    const v = data[q.id];
    if (q.t === 'hitung') {
      if (q.nilai === false) return;
      const t = (typeof q.target === 'object' ? q.target[data.jk] : q.target) || (q.target && q.target.Putra), n = angka(v);
      mx += 2; p += !n ? 0 : n < t ? 1 : q.batas && angka(data[q.batas.s]) > q.batas.v ? 1 : 2;
    } else if (q.id === 'murottal') { mx += 2; p += v === 'Ya' ? 2 : 0; }
    else if (q.t === 'paragraf') { mx += 2; p += String(v || '').trim().length >= 15 ? 2 : 0; }
    else if (q.t === 'tautan') { mx += 2; p += /^https:\/\/\S{6,}$/.test(v || '') ? 2 : 0; }
  });
  return mx ? Math.round(100 * p / mx) : 0;
}
function formHarian_() { return FORMULIR.filter(function (f) { return f.harian; })[0]; }

function catatPoin_(id, nama, kunci, poin) {
  const rows = baca_('poin').filter(function (r) { return !(r[0] === id && r[2] === kunci); });
  if (poin !== null) rows.push([id, nama, kunci, String(poin)]);
  tulis_('poin', rows);
  CacheService.getScriptCache().remove('papan');
}
function susunPoin_() {
  const f = formHarian_(); if (!f) return;
  tulis_('poin', baca_('jawaban').filter(function (r) { return r[3] === f.id && r[6]; }).map(function (r) { return [r[1], r[2], r[4], String(skorHari_(f.butir, urai_(r[7])))]; }));
  CacheService.getScriptCache().remove('papan');
}
function papanSemua_() {
  const c = CacheService.getScriptCache(), ada = c.get('papan');
  if (ada) return JSON.parse(ada);
  const f = formHarian_() || {}, m = {}, akun = akun_(), hari = hariIni_(), kini = f.sampai && hari > f.sampai ? f.sampai : hari;
  let awal = kini;
  baca_('poin').forEach(function (r) {
    if ((f.dari && r[2] < f.dari) || (f.sampai && r[2] > f.sampai)) return; // di luar masa amalan tidak dihitung
    const a = akun['peserta|' + r[0]];
    if (r[2] < awal) awal = r[2];
    if (!a || !a.a) return;
    const x = m[r[0]] || (m[r[0]] = { i: r[0], n: a.n, t: 0, h: 0, k: 0 });
    x.t += Number(r[3]) || 0; x.h++;
    if (r[2] === kini) x.k = 1;
  });
  const lewat = Math.round((Date.parse(kini) - Date.parse(awal)) / 864e5);
  const list = Object.keys(m).map(function (k) { const x = m[k]; x.r = Math.min(100, Math.round(x.t / Math.max(1, lewat + x.k))); delete x.k; return x; })
    .sort(function (a, b) { return b.t - a.t || b.h - a.h || a.n.localeCompare(b.n); });
  list.forEach(function (x, i) { const s = list[i - 1]; x.pos = s && s.t === x.t && s.h === x.h ? s.pos : i + 1; });
  try { c.put('papan', JSON.stringify(list), 300); } catch (e) { /* terlalu besar untuk cache */ }
  return list;
}
function papan_(a) {
  const semua = papanSemua_(), akun = akun_();
  const o = { atas: semua.slice(0, 5).map(function (x) { return { n: x.n, t: x.t, h: x.h, pos: x.pos, saya: a.r === 'peserta' && x.i === a.i }; }),
    jumlah: Object.keys(akun).filter(function (k) { return akun[k].r === 'peserta' && akun[k].a; }).length };
  const s = a.r === 'peserta' && semua.filter(function (x) { return x.i === a.i; })[0];
  if (s) o.saya = { pos: s.pos, t: s.t, h: s.h };
  return o;
}

const SEMBUNYI_AWAL = { form: { komitmen: true }, menu: {} };
const MENU_PESERTA = ['amalan', 'pfisik', 'wawancara', 'chat', 'anonim', 'galeri', 'ibadah', 'bingkai', 'tahapan', 'papan', 'avatar'];
function sembunyi_() {
  const s = atur_('sembunyi', null) || {};
  return { form: Object.assign({}, SEMBUNYI_AWAL.form, s.form), menu: Object.assign({}, SEMBUNYI_AWAL.menu, s.menu) };
}
function siap_(f) { return bukaForm_(f) && !sembunyi_().form[f.id]; }
function aturSembunyi_(b) {
  const jenis = b.jenis === 'form' ? 'form' : 'menu', id = String(b.id || '');
  if (jenis === 'form' ? !formDari_(id) : MENU_PESERTA.indexOf(id) < 0) return gagal_('Bagian tidak dikenali');
  return kunci_(function () { const s = sembunyi_(); s[jenis][id] = !!b.v; simpanAtur_('sembunyi', s); return { ok: true }; });
}

function bobotSimpan_(b) {
  const boleh = atur_('tahap', TAHAP_AWAL).map(function (t) { return t.id; }).concat('amalan'), out = {};
  let total = 0;
  const masuk = b.bobot || {};
  for (let i = 0; i < boleh.length; i++) {
    const v = Number(String(masuk[boleh[i]] || 0).replace(',', '.'));
    if (!(v >= 0 && v <= 100)) return gagal_('Bobot harus 0 sampai 100');
    if (v) { out[boleh[i]] = v; total += v; }
  }
  if (Math.abs(total - 100) > 0.01) return gagal_('Total bobot harus 100%, sekarang ' + Math.round(total * 100) / 100 + '%');
  return kunci_(function () { simpanAtur_('bobot', out); return { ok: true }; });
}

const PENGUNGGAH = ['kapro', 'sc', 'msdm', 'mediamarketing'];
const JENIS_MEDIA = { jpg: 'foto', jpeg: 'foto', png: 'foto', webp: 'foto', mp4: 'video', mov: 'video', pdf: 'pdf' };
const MAKS_SLIDE = 10;
function unggahBoleh_(a) { return a.r === 'panitia' && PENGUNGGAH.indexOf(a.i) >= 0; }
function indeksMedia_() { const s = tab_('galeri'), n = s.getLastRow(); return n < 2 ? [] : s.getRange(2, 1, n - 1, 11).getDisplayValues(); } // tanpa kolom gambar kecil
function media_(r) { return { kode: r[0], jenis: r[1], judul: r[2], ket: r[3], ukuran: Number(r[6]) || 0, tautan: r[7], oleh: r[9], waktu: r[10] }; }
function daftarMedia_(tempat) { return indeksMedia_().filter(function (r) { return r[8] === tempat; }).reverse(); }
function galeri_(a, b) {
  if (a.r === 'peserta' && sembunyi_().menu.galeri) return gagal_('Galeri sedang ditutup');
  const semua = daftarMedia_('galeri'), dari = Math.max(0, Number(b.dari) || 0), hal = semua.slice(dari, dari + 12);
  const s = tab_('galeri'), idx = {};
  if (hal.length) indeksMedia_().forEach(function (r, i) { idx[r[0]] = i + 2; });
  return { ok: true, jumlah: semua.length, isi: hal.map(function (r) { const m = media_(r); m.mini = s.getRange(idx[r[0]], 12, 1, 1).getDisplayValues()[0][0]; return m; }) };
}
function ambilMedia_(a, b) {
  const r = indeksMedia_().filter(function (x) { return x[0] === String(b.kode); })[0];
  if (!r || !r[4]) return gagal_('Berkas tidak ditemukan');
  return { ok: true, nama: r[2], mime: r[5], data: Utilities.base64Encode(DriveApp.getFileById(r[4]).getBlob().getBytes()) };
}

function simpanMedia_(a, b, tempat) {
  const judul = teks_(b.judul, 120), ket = teks_(b.ket, 600), tautan = teks_(b.tautan, 500);
  const mini = /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(String(b.mini || '')) && b.mini.length < 45000 ? b.mini : '';
  let jenis = 'tautan', id = '', mime = '', besar = 0;
  if (b.data) {
    const m = berkasMasuk_(b);
    if (m.error) return { error: m.error };
    jenis = JENIS_MEDIA[/\.([a-z0-9]+)$/i.exec(m.nama)[1].toLowerCase()];
    if (!jenis) return { error: 'Pakai foto (JPG, PNG, WEBP), video (MP4, MOV), atau PDF' };
    if (tempat === 'slide' && jenis !== 'foto') return { error: 'Slide beranda hanya untuk foto' };
    id = folder_().createFile(Utilities.newBlob(m.bytes, m.mime, tempat + ' - ' + m.nama)).getId(); mime = m.mime; besar = m.bytes.length;
  } else if (!/^https:\/\/\S+$/.test(tautan) || tempat === 'slide') return { error: 'Pilih berkas' + (tempat === 'slide' ? ' foto' : ' atau tempel tautan https://') + ' dulu' };
  return kunci_(function () {
    if (tempat === 'slide' && daftarMedia_('slide').length >= MAKS_SLIDE) { buang_(id); return { error: 'Slide paling banyak ' + MAKS_SLIDE + ' foto. Hapus salah satu dulu.' }; }
    const s = tab_('galeri'), baris = s.getLastRow() + 1, kode = Utilities.getUuid().slice(0, 13);
    cukup_(s, baris);
    const g = s.getRange(baris, 1, 1, KOLOM.galeri.length);
    g.setNumberFormat('@');
    g.setValues([[kode, jenis, judul, ket, id, mime, String(besar), b.data ? '' : tautan, tempat, a.n, new Date().toISOString(), mini].map(sel_)]);
    return { kode: kode };
  });
}
function hapusMedia_(kode) {
  const i = indeksMedia_().map(function (r) { return r[0]; }).indexOf(kode);
  if (i < 0) return false;
  buang_(indeksMedia_()[i][4]);
  tab_('galeri').deleteRow(i + 2);
  return true;
}
function galeriTambah_(a, b) {
  const m = simpanMedia_(a, b, b.tempat === 'slide' ? 'slide' : 'galeri');
  return m.error ? gagal_(m.error) : { ok: true, kode: m.kode };
}
function galeriHapus_(a, b) { return kunci_(function () { return hapusMedia_(String(b.kode)) ? { ok: true } : gagal_('Berkas tidak ditemukan'); }); }

function maklumat_(a, b) {
  const judul = teks_(b.judul, 120), isi = teks_(b.isi, 3000);
  if (!judul) return gagal_('Judul masih kosong');
  let media = '', jenis = '';
  if (b.data || b.tautan) {
    const m = simpanMedia_(a, Object.assign({}, b, { ket: '' }), 'maklumat');
    if (m.error) return gagal_(m.error);
    media = m.kode; jenis = daftarMedia_('maklumat').filter(function (r) { return r[0] === m.kode; })[0][1];
  }
  kunci_(function () {
    const rows = baca_('maklumat');
    rows.push([Utilities.getUuid().slice(0, 13), judul, isi, a.n, new Date().toISOString(), media, jenis, b.tautan && !b.data ? teks_(b.tautan, 500) : '']);
    tulis_('maklumat', rows);
  });
  let n = 0;
  try {
    const semua = akun_();
    n = beriTahu_(Object.keys(semua).filter(function (k) { return semua[k].a && k !== a.r + '|' + a.i; }), { j: 'maklumat', t: judul }).length;
  } catch (e) { console.log('notifikasi gagal: ' + e.message); }
  return { ok: true, terkirim: n };
}
function maklumatHapus_(a, b) {
  return kunci_(function () {
    const rows = baca_('maklumat'), r = rows.filter(function (x) { return x[0] === String(b.kode); })[0];
    if (!r) return gagal_('Pengumuman tidak ditemukan');
    if (r[5]) hapusMedia_(r[5]);
    tulis_('maklumat', rows.filter(function (x) { return x !== r; }));
    return { ok: true };
  });
}

function bersama_(o, a) {
  const s = sembunyi_(), peserta = a.r === 'peserta', media = indeksMedia_();
  const ambil = function (t) { return media.filter(function (r) { return r[8] === t; }).reverse(); };
  o.maklumat = baca_('maklumat').slice(-10).reverse().map(function (r) { return { kode: r[0], judul: r[1], isi: r[2], oleh: r[3], waktu: r[4], media: r[5], jenis: r[6], tautan: r[7] }; });
  o.slide = ambil('slide').reverse().map(function (r) { return { kode: r[0], judul: r[2] }; });
  const g = ambil('galeri');
  o.galeri = { jumlah: g.length, baru: g.length ? g[0][10] : '' };
  if (!(peserta && s.menu.papan) && formHarian_()) o.papan = papan_(a);
  if (peserta) o.sembunyi = Object.keys(s.menu).filter(function (k) { return s.menu[k]; });
  o.unggah = unggahBoleh_(a);
  return o;
}


const NAMA_SAMARAN = ['Rangkiang', 'Talempong', 'Saluang', 'Gonjong', 'Carano', 'Songket', 'Tabuah', 'Bansi', 'Rabab', 'Destar', 'Galamai', 'Lamang', 'Ngarai', 'Singgalang', 'Marapi', 'Maninjau', 'Singkarak', 'Siriah', 'Pinang', 'Randai', 'Limpapeh', 'Rabuang', 'Tambo', 'Surau'];
const MAKS_ANONIM = 500, MAKS_UTAS_BARU = 5;
function cap_(s) { return hex_(Utilities.computeHmacSha256Signature('anonim|' + s, RAHASIA)); }
function samaran_(s) { const h = cap_('nama|' + s); return NAMA_SAMARAN[parseInt(h.slice(0, 6), 16) % NAMA_SAMARAN.length] + ' ' + (100 + parseInt(h.slice(6, 12), 16) % 900); }
function utasAnonim_(dari, ke) { return cap_(dari + '|' + ke).slice(0, 20); }
function anonimTutup_() { return !!sembunyi_().menu.anonim; }
function versiAnonim_(baru) {
  const c = CacheService.getScriptCache();
  let v = baru ? '' : c.get('anonv');
  if (!v) { v = Date.now() + '-' + Utilities.getUuid().slice(0, 6); c.put('anonv', v, 21600); }
  return v;
}
function sisiAnonim_(a, r) { return r[2] === a.i ? 'a' : r[3] === a.i ? 'b' : ''; }
function belumAnonim_(a, rows) {
  return rows.filter(function (r) { const s = r[1] !== 'ruang' && sisiAnonim_(a, r); return s && r[4] !== s && !r[7]; }).length;
}
function anonim_(a, b) {
  if (a.r !== 'peserta') return gagal_('Chat anonim hanya untuk peserta', 'izin');
  if (anonimTutup_()) return gagal_('Chat anonim sedang ditutup panitia');
  if (b.v && b.v === versiAnonim_()) return { ok: true, sama: true, v: b.v };
  const utas = String(b.utas || '');
  let rows = baca_('anonim');
  const perlu = function (r) { const s = r[1] === utas && utas !== 'ruang' && sisiAnonim_(a, r); return s && r[4] !== s && !r[7]; };
  if (utas && rows.some(perlu)) {
    kunci_(function () {
      const s = tab_('anonim');
      rows = baca_('anonim');
      rows.forEach(function (r, i) { if (perlu(r)) { r[7] = '1'; s.getRange(i + 2, 8, 1, 1).setValues([['1']]); } });
    });
    versiAnonim_(true);
  }
  const blok = {}, akun = akun_(), m = {};
  baca_('blokir').forEach(function (r) { blok[r[0]] = 1; });
  rows.forEach(function (r) {
    if (r[1] === 'ruang') return;
    const s = sisiAnonim_(a, r); if (!s) return;
    const u = m[r[1]] || (m[r[1]] = { utas: r[1], nama: s === 'a' ? (akun['peserta|' + r[3]] || {}).n || 'Peserta' : samaran_(r[1]), aku: s, belum: 0, tutup: !!blok[r[1]] });
    u.teks = r[5].slice(0, 80); u.waktu = r[6];
    if (r[4] !== s && !r[7]) u.belum++;
  });
  const o = { ok: true, v: versiAnonim_(), belum: belumAnonim_(a, rows), ruang: samaran_('ruang|' + a.i),
    daftar: Object.keys(m).map(function (k) { return m[k]; }).sort(function (x, y) { return x.waktu < y.waktu ? 1 : -1; }) };
  const akhir = rows.filter(function (r) { return r[1] === 'ruang'; }).slice(-1)[0];
  o.ruangAkhir = akhir ? { teks: akhir[5].slice(0, 80), waktu: akhir[6] } : null;
  if (utas) {
    if (utas !== 'ruang' && !m[utas]) return gagal_('Percakapan tidak ditemukan');
    o.pesan = rows.filter(function (r) { return r[1] === utas; }).slice(-100).map(function (r) {
      const aku = utas === 'ruang' ? r[2] === a.i : r[4] === m[utas].aku;
      return { kode: r[0], aku: aku, nama: utas === 'ruang' ? samaran_('ruang|' + r[2]) : '', teks: r[5], waktu: r[6], lapor: r[8] === a.i };
    });
  }
  return o;
}
function anonimKirim_(a, b) {
  if (a.r !== 'peserta') return gagal_('Chat anonim hanya untuk peserta', 'izin');
  if (anonimTutup_()) return gagal_('Chat anonim sedang ditutup panitia');
  if (atur_('anonimBisu', []).indexOf(a.i) >= 0) return gagal_('Panitia sedang menonaktifkan chat anonim untuk akunmu');
  const teks = teks_(b.teks, MAKS_ANONIM), akun = akun_();
  if (!teks) return gagal_('Pesan masih kosong');
  const c = CacheService.getScriptCache(), rk = 'lajuanon|' + a.i, n = Number(c.get(rk) || 0);
  if (n >= 12) return gagal_('Terlalu banyak pesan. Tunggu sebentar.');
  c.put(rk, String(n + 1), 60);
  let utas = String(b.utas || ''), pemulai = a.i, tujuan = '', dari = 'a';
  const rows = baca_('anonim');
  if (utas !== 'ruang') {
    if (utas) {
      const x = rows.filter(function (r) { return r[1] === utas && sisiAnonim_(a, r); })[0];
      if (!x) return gagal_('Percakapan tidak ditemukan');
      pemulai = x[2]; tujuan = x[3]; dari = sisiAnonim_(a, x);
    } else {
      tujuan = String(b.tujuan || '');
      if (tujuan === a.i) return gagal_('Pilih peserta lain');
      utas = utasAnonim_(a.i, tujuan);
      if (!rows.some(function (r) { return r[1] === utas; })) {
        const baru = {}, sejak = new Date(Date.now() - 864e5).toISOString(), lama = {};
        rows.forEach(function (r) { if (r[2] === a.i && r[1] !== 'ruang') { if (r[6] < sejak) lama[r[1]] = 1; else baru[r[1]] = 1; } });
        if (Object.keys(baru).filter(function (k) { return !lama[k]; }).length >= MAKS_UTAS_BARU) return gagal_('Paling banyak ' + MAKS_UTAS_BARU + ' orang baru dalam sehari');
      }
    }
    const lawan = akun['peserta|' + (dari === 'a' ? tujuan : pemulai)];
    if (!lawan || !lawan.a) return gagal_('Peserta tidak ditemukan');
    if (baca_('blokir').some(function (r) { return r[0] === utas; })) return gagal_('Percakapan ini sudah ditutup');
  }
  kunci_(function () {
    const s = tab_('anonim'), baris = s.getLastRow() + 1;
    cukup_(s, baris);
    const r = s.getRange(baris, 1, 1, KOLOM.anonim.length);
    r.setNumberFormat('@');
    r.setValues([[Utilities.getUuid().slice(0, 8), utas, pemulai, tujuan, dari, teks, new Date().toISOString(), '', ''].map(sel_)]);
  });
  versiAnonim_(true);
  if (tujuan) try { beriTahu_(['peserta|' + (dari === 'a' ? tujuan : pemulai)], { j: 'anonim' }); } catch (e) { console.log('notifikasi gagal: ' + e.message); }
  return { ok: true, utas: utas };
}
function anonimLapor_(a, b) {
  return kunci_(function () {
    const rows = baca_('anonim'), i = rows.map(function (r) { return r[0]; }).indexOf(String(b.kode)), r = rows[i];
    if (!r || a.r !== 'peserta' || (r[1] !== 'ruang' && !sisiAnonim_(a, r))) return gagal_('Pesan tidak ditemukan');
    tab_('anonim').getRange(i + 2, 9, 1, 1).setValues([[a.i]]);
    versiAnonim_(true);
    return { ok: true };
  });
}
function anonimBlokir_(a, b) {
  const utas = String(b.utas || '');
  if (utas === 'ruang' || !baca_('anonim').some(function (r) { return r[1] === utas && sisiAnonim_(a, r); })) return gagal_('Percakapan tidak ditemukan');
  return kunci_(function () {
    const rows = baca_('blokir');
    if (!rows.some(function (r) { return r[0] === utas; })) { rows.push([utas, a.i, new Date().toISOString()]); tulis_('blokir', rows); }
    versiAnonim_(true);
    return { ok: true };
  });
}

function pengirimAnonim_(r) { return r[4] === 'a' ? r[2] : r[3]; }
function laporanAnonim_() {
  const akun = akun_(), bisu = atur_('anonimBisu', []), nama = function (i) { return (akun['peserta|' + i] || {}).n || i; };
  return baca_('anonim').filter(function (r) { return r[8]; }).reverse().map(function (r) {
    const p = pengirimAnonim_(r);
    return { kode: r[0], teks: r[5], waktu: r[6], ruang: r[1] === 'ruang', pengirim: p, nama: nama(p), pelapor: nama(r[8]), bisu: bisu.indexOf(p) >= 0 };
  });
}
function anonimTindak_(b) {
  return kunci_(function () {
    const rows = baca_('anonim'), i = rows.map(function (r) { return r[0]; }).indexOf(String(b.kode)), r = rows[i];
    if (!r || !r[8]) return gagal_('Laporan tidak ditemukan');
    const s = tab_('anonim');
    if (b.aksi === 'hapus') s.getRange(i + 2, 6, 1, 1).setValues([['(dihapus panitia)']]);
    if (b.aksi === 'hapus' || b.aksi === 'abaikan') s.getRange(i + 2, 9, 1, 1).setValues([['']]);
    else if (b.aksi === 'bisu') {
      const p = pengirimAnonim_(r), l = atur_('anonimBisu', []).filter(function (x) { return x !== p; });
      if (b.v) l.push(p);
      simpanAtur_('anonimBisu', l);
    } else return gagal_('Tindakan tidak dikenali');
    versiAnonim_(true);
    return { ok: true };
  });
}

const PENGINGAT_AWAL = { aktif: true, jam: [5, 16, 20] };
function ingatkanAmalan() {
  const p = atur_('pengingat', PENGINGAT_AWAL), jam = Number(jamKini_().slice(0, 2)), hari = hariIni_();
  const buka = FORMULIR.filter(function (x) { return x.harian && siap_(x) && !(batas_(x) && jamKini_() > batas_(x)); }), f = buka[0];
  if (!f || !p.aktif || p.jam.indexOf(jam) < 0) return 0;
  const c = CacheService.getScriptCache(), tanda = 'ingat|' + hari + '|' + jam;
  if (c.get(tanda)) return 0; // satu kali saja untuk tiap jam
  c.put(tanda, '1', 7200);
  const sudah = {}, akun = akun_();
  indeks_().forEach(function (r) { if (r[4] === hari && r[6] && buka.some(function (x) { return x.id === r[3]; })) sudah['peserta|' + r[1]] = (sudah['peserta|' + r[1]] || 0) + 1; });
  return beriTahu_(Object.keys(akun).filter(function (k) { return akun[k].r === 'peserta' && akun[k].a && (sudah[k] || 0) < buka.length; }), { j: 'amalan', b: batas_(f) }).length;
}
function pasangPengingat_() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (['ingatkanAmalan', 'ingatkanWawancara'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('ingatkanAmalan').timeBased().everyHours(1).create();
  ScriptApp.newTrigger('ingatkanWawancara').timeBased().everyMinutes(5).create();
}
function aturPengingat_(b) {
  const jam = (Array.isArray(b.jam) ? b.jam : []).map(Number).filter(function (x, i, l) { return x >= 3 && x <= 21 && x % 1 === 0 && l.indexOf(x) === i; }).sort(function (x, y) { return x - y; });
  if (b.aktif && !jam.length) return gagal_('Pilih minimal satu jam');
  return kunci_(function () { simpanAtur_('pengingat', { aktif: !!b.aktif, jam: jam.slice(0, 6) }); return { ok: true }; });
}




var NAMA_OLAH = 'Olah Data Seleksi LMD 243 - SLS Padang';
var NAMA_OLAH_MEDIK = 'Olah Data Medik LMD 243 - SLS Padang';
function bukaOlah_(kunci, nama) {
  const p = PropertiesService.getScriptProperties();
  let ss = null;
  if (p.getProperty(kunci)) { try { ss = SpreadsheetApp.openById(p.getProperty(kunci)); } catch (e) { /* sudah dihapus permanen */ } }
  if (!ss) { ss = SpreadsheetApp.create(nama); p.setProperty(kunci, ss.getId()); }
  return ss;
}
function isiOlah_(ss, tab) {
  tab.forEach(function (t) { isiTab_(ss, t[0], t[1], t[2]); });
  ss.getSheets().forEach(function (s) { if (/^(Sheet1|Lembar1|Sheet 1)$/.test(s.getName()) && !s.getLastRow() && ss.getSheets().length > 1) ss.deleteSheet(s); });
  return ss.getUrl();
}
function pasangOlahData() {
  bukaOlah_('olahId', NAMA_OLAH);
  const url = perbaruiOlahData();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'perbaruiOlahData') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('perbaruiOlahData').timeBased().everyMinutes(15).create();
  return url;
}
function perbaruiOlahData() {
  if (!PropertiesService.getScriptProperties().getProperty('olahId')) return pasangOlahData();
  const url = isiOlah_(bukaOlah_('olahId', NAMA_OLAH), susunOlah_());
  const medik = isiOlah_(bukaOlah_('olahMedikId', NAMA_OLAH_MEDIK), susunMedik_());
  console.log('Olah data MSDM: ' + url);
  console.log('Olah data Medik: ' + medik);
  return url;
}
function isiTab_(ss, nama, baris, kepala) {
  let s = ss.getSheetByName(nama);
  const baru = !s;
  if (baru) s = ss.insertSheet(nama);
  const lebar = baris.reduce(function (m, r) { return Math.max(m, r.length); }, 1);
  const rata = baris.map(function (r) { const x = r.slice(); while (x.length < lebar) x.push(''); return x; });
  s.clearContents();
  if (rata.length > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), rata.length - s.getMaxRows() + 100);
  if (lebar > s.getMaxColumns()) s.insertColumnsAfter(s.getMaxColumns(), lebar - s.getMaxColumns());
  const g = s.getRange(1, 1, rata.length, lebar);
  g.setNumberFormats(rata.map(function (r) { return r.map(function (v) { return typeof v === 'number' ? 'General' : '@'; }); }));
  g.setValues(rata.map(function (r) { return r.map(function (v) { return typeof v === 'number' ? v : sel_(v); }); }));
  const k = s.getRange(kepala, 1, 1, lebar);
  k.setFontWeight('bold'); k.setBackground('#8c1018'); k.setFontColor('#ffffff');
  if (baru) { s.setFrozenRows(kepala); s.autoResizeColumns(1, lebar); if (lebar > 14) s.setColumnWidths(5, lebar - 4, 180); }
}
function pesertaOlah_() {
  const akun = akun_();
  return Object.keys(akun).map(function (k) { return akun[k]; }).filter(function (x) { return x.r === 'peserta' && x.a; })
    .sort(function (a, b) { return a.n.localeCompare(b.n); });
}
function waktuWib_(iso) {
  if (!iso) return '';
  const w = new Date(Date.parse(iso) + 7 * 3600000).toISOString();
  return w.slice(8, 10) + '-' + w.slice(5, 7) + '-' + w.slice(0, 4) + ' ' + w.slice(11, 16);
}
function susunOlah_() {
  const jk = petaJk_(), hari = hariIni_(), tutup = sembunyi_().form;
  const peserta = pesertaOlah_(), skor = skorAses_();
  const soalAses = KUNCI.asesmen ? Object.keys(KUNCI.asesmen).length : 0;
  const lp = function (i) { return jk[i] === 'P' ? 'P' : jk[i] === 'L' ? 'L' : ''; };
  const forms = FORMULIR; // semua ikut direkap, termasuk yang disembunyikan dari peserta
  const terkirim = {}; // formulir -> id -> { kunci: waktu }
  indeks_().forEach(function (r) { if (!r[6]) return; const f = terkirim[r[3]] || (terkirim[r[3]] = {}); (f[r[1]] || (f[r[1]] = {}))[r[4]] = r[6]; });
  const sekali = forms.filter(function (f) { return !f.harian; }), harian = forms.filter(function (f) { return f.harian; });
  const dibuka = {}; sekali.forEach(function (f) { dibuka[f.id] = !!terkirim[f.id] || (!tutup[f.id] && bukaForm_(f)); });
  const geser = function (tgl, n) { return new Date(Date.parse(tgl + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); };
  const hariIsi = harian.map(function (f) {
    const dari = f.dari || hari, sampai = f.sampai && f.sampai < hari ? f.sampai : hari;
    const lewat = []; for (let d = dari; d <= sampai && d < hari && lewat.length < 120; d = geser(d, 1)) lewat.push(d);
    return { f: f, mulai: !f.dari || hari >= f.dari, lewat: lewat, dalam: dalamTanggal_(f),
      hitung: function (i) { const m = (terkirim[f.id] || {})[i] || {}; return Object.keys(m).filter(function (d) { return (!f.dari || d >= f.dari) && (!f.sampai || d <= f.sampai); }).length; },
      ada: function (i, d) { return !!((terkirim[f.id] || {})[i] || {})[d]; } };
  });
  const jadwal = {}; baca_('wawancara').map(baris_).forEach(function (j) { jadwal[j.id] = j; });
  const notul = {}; baca_('notulensi').map(barisNotulensi_).forEach(function (n) { notul[n.id] = n; });
  const nilai = {}, tahapNilai = {}; nilaiSemua_().forEach(function (r) { if (r[3] === '') return; nilai[r[0] + '|' + r[2]] = r[3]; tahapNilai[r[2]] = 1; });
  const tahap = atur_('tahap', TAHAP_AWAL).filter(function (t) { return tahapNilai[t.id] && t.id !== 'asesmen'; });
  const putusan = {}; baca_('hasil').forEach(function (r) { putusan[r[0]] = r[2]; });
  const status = function (i) { return putusan[i] === 'lulus' ? 'LOLOS' : putusan[i] === 'tidak' ? 'TIDAK LOLOS' : 'Belum diputuskan'; };
  const angka = function (v) { const n = Number(String(v).replace(',', '.')); return v !== '' && v !== undefined && isFinite(n) ? n : ''; };
  const adaJadwal = Object.keys(jadwal).length > 0;

  const rekap = [['No', 'Nama', 'L/P', 'Kampus'].concat(sekali.map(function (f) { return f.nama; }), harian.map(function (f) { return f.nama + ' (hari terisi)'; }),
    ['Assessment Benar (dari ' + soalAses + ')', 'Nilai Assessment'],
    ['Jadwal Wawancara', 'Pewawancara', 'Kehadiran Wawancara', 'Nilai Wawancara', 'Rekomendasi Pewawancara'], tahap.map(function (t) { return 'Nilai ' + t.nama; }), ['Status Kelolosan'])];
  const kurang = [['No', 'Nama', 'L/P', 'Jumlah', 'Yang Belum Dikerjakan']];
  peserta.forEach(function (p, n) {
    const j = jadwal[p.i], w = notul[p.i] || {};
    rekap.push([n + 1, p.n, lp(p.i), KAMPUS[p.i] || ''].concat(
      sekali.map(function (f) { return (terkirim[f.id] || {})[p.i] ? 'Sudah' : dibuka[f.id] ? 'Belum' : 'Belum dibuka'; }),
      hariIsi.map(function (h) { return h.mulai ? h.hitung(p.i) : 'Belum mulai'; }),
      [skor[p.i] ? skor[p.i].benar : '', angka(nilai[p.i + '|asesmen'] === undefined ? (skor[p.i] ? skor[p.i].nilai : '') : nilai[p.i + '|asesmen'])],
      [j ? [j.tgl, j.jam].join(' ').trim() : '', j ? j.pw : '', w.hadir || '', angka(w.skor === undefined ? '' : w.skor), w.saran || ''],
      tahap.map(function (t) { return angka(nilai[p.i + '|' + t.id] === undefined ? '' : nilai[p.i + '|' + t.id]); }), [status(p.i)]));
    const belum = sekali.filter(function (f) { return dibuka[f.id] && !(terkirim[f.id] || {})[p.i]; }).map(function (f) { return f.nama; });
    hariIsi.forEach(function (h) { const x = h.lewat.filter(function (d) { return !h.ada(p.i, d); }).length; if (x) belum.push(h.f.nama + ' (' + x + ' hari)'); });
    if (adaJadwal && !j) belum.push('Jadwal wawancara');
    if (belum.length) kurang.push([0, p.n, lp(p.i), belum.length, belum.join(', ')]);
  });
  const sisa = kurang.slice(1).sort(function (a, b) { return b[3] - a[3] || a[1].localeCompare(b[1]); });
  sisa.forEach(function (r, i) { r[0] = i + 1; });

  const hitung = function (sudah) {
    const b = peserta.filter(function (p) { return !sudah(p.i); });
    return [peserta.length - b.length, b.length, b.filter(function (p) { return jk[p.i] === 'L'; }).length, b.filter(function (p) { return jk[p.i] === 'P'; }).length];
  };
  const w = new Date(Date.now() + 7 * 3600000).toISOString();
  const ringkas = [['Olah Data Seleksi LMD 243 - SLS Chapter Padang'], ['Diperbarui', w.slice(8, 10) + '-' + w.slice(5, 7) + '-' + w.slice(0, 4) + ' ' + w.slice(11, 16) + ' WIB'],
    ['Peserta aktif', peserta.length], ['Ikhwan', peserta.filter(function (p) { return jk[p.i] === 'L'; }).length], ['Akhwat', peserta.filter(function (p) { return jk[p.i] === 'P'; }).length], [],
    ['Tugas', 'Sudah', 'Belum', 'Ikhwan Belum', 'Akhwat Belum']];
  sekali.forEach(function (f) { if (dibuka[f.id]) ringkas.push([f.nama].concat(hitung(function (i) { return !!(terkirim[f.id] || {})[i]; }))); else ringkas.push([f.nama, 'Belum dibuka']); });
  hariIsi.forEach(function (h) { if (h.dalam) ringkas.push([h.f.nama + ' hari ini'].concat(hitung(function (i) { return h.ada(i, hari); }))); else ringkas.push([h.f.nama, h.mulai ? 'Sudah selesai' : 'Belum mulai']); });
  ringkas.push(['Pilih jadwal wawancara'].concat(hitung(function (i) { return !!jadwal[i]; })));
  ringkas.push(['Sudah diwawancarai'].concat(hitung(function (i) { return !!notul[i] && notul[i].hadir !== 'Tidak hadir'; })));
  ringkas.push([], ['Status Kelolosan', 'Jumlah']);
  ['LOLOS', 'TIDAK LOLOS', 'Belum diputuskan'].forEach(function (s) { ringkas.push([s, peserta.filter(function (p) { return status(p.i) === s; }).length]); });
  const daftar = function (s) {
    return [['No', 'Nama', 'L/P', 'Kampus']].concat(peserta.filter(function (p) { return status(p.i) === s; }).map(function (p, i) { return [i + 1, p.n, lp(p.i), KAMPUS[p.i] || '']; }));
  };
  const daftarSkor = [['No', 'Nama', 'L/P', 'Kampus', 'Benar', 'Soal Dinilai', 'Nilai Sebelum Potongan', 'Keluar Halaman', 'Potongan', 'Nilai Akhir (0-100)', 'Dikirim Otomatis', 'Dikirim (WIB)']].concat(
    peserta.filter(function (p) { return skor[p.i]; }).sort(function (a, b) { return skor[b.i].nilai - skor[a.i].nilai || a.n.localeCompare(b.n); })
      .map(function (p, i) { const s = skor[p.i]; return [i + 1, p.n, lp(p.i), KAMPUS[p.i] || '', s.benar, s.soal, s.asli, s.keluar, s.potong ? -s.potong : 0, s.nilai, s.otomatis, waktuWib_(s.waktu)]; }));
  return [['Ringkasan', ringkas, 7], ['Rekap Peserta', rekap, 1], ['Skor Assessment', daftarSkor, 1], ['Belum Lengkap', [kurang[0]].concat(sisa), 1], ['Lolos', daftar('LOLOS'), 1], ['Tidak Lolos', daftar('TIDAK LOLOS'), 1]];
}

function susunMedik_() {
  const jk = petaJk_(), hari = hariIni_(), tutup = sembunyi_().form, peserta = pesertaOlah_();
  const lp = function (i) { return jk[i] === 'P' ? 'P' : jk[i] === 'L' ? 'L' : ''; };
  const forms = FORMULIR.filter(function (f) { return f.sehat && f !== formHarian_(); });
  const isian = {}; // formulir -> daftar kiriman
  baca_('jawaban').forEach(function (r) { if (r[6] && forms.some(function (f) { return f.id === r[3]; })) (isian[r[3]] || (isian[r[3]] = [])).push({ id: r[1], kunci: r[4], waktu: r[6], data: urai_(r[7]) }); });
  const milik = function (f, i) { return (isian[f.id] || []).filter(function (x) { return x.id === i; }); };
  const sekali = forms.filter(function (f) { return !f.harian; }), harian = forms.filter(function (f) { return f.harian; });
  const dibuka = {}; sekali.forEach(function (f) { dibuka[f.id] = !!isian[f.id] || (!tutup[f.id] && bukaForm_(f)); });
  const soal = function (f) { return f.butir.filter(function (q) { return q.t !== 'bagian'; }); };
  const nilaiSel = function (q, v) {
    if (v === undefined || v === '') return '';
    if (v.kode) return v.nama;
    return (q.t === 'angka' || q.t === 'hitung') && isFinite(Number(v)) ? Number(v) : v;
  };

  const sorot = function (i) {
    const out = [];
    sekali.forEach(function (f) {
      const x = milik(f, i)[0]; if (!x || f.id !== 'mcu') return;
      soal(f).forEach(function (q) {
        const v = x.data[q.id];
        if (q.t !== 'pilihan' || (v !== 'Ya' && v !== 'Mungkin') || /asuransi/i.test(q.q)) return;
        out.push(q.q.replace(/^Apakah (kamu )?(saat ini )?(ada |memiliki |mempunyai |pernah )?(sedang )?(riwayat )?/i, '').replace(/\?.*$/, '') + (v === 'Mungkin' ? ' (mungkin)' : ''));
      });
    });
    return out.join('; ');
  };
  const lewat = function (f) {
    const out = []; if (!f.dari) return out;
    for (let d = f.dari; d < hari && (!f.sampai || d <= f.sampai) && out.length < 120; d = new Date(Date.parse(d + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10)) out.push(d);
    return out;
  };

  const rekap = [['No', 'Nama', 'L/P', 'Kampus'].concat(sekali.map(function (f) { return f.nama; }), harian.map(function (f) { return f.nama + ' (hari terisi)'; }), ['MCU Dijawab Ya / Mungkin'])];
  const kurang = [];
  peserta.forEach(function (p, n) {
    rekap.push([n + 1, p.n, lp(p.i), KAMPUS[p.i] || ''].concat(
      sekali.map(function (f) { return milik(f, p.i).length ? 'Sudah' : dibuka[f.id] ? 'Belum' : 'Belum dibuka'; }),
      harian.map(function (f) { return !f.dari || hari >= f.dari ? milik(f, p.i).length : 'Belum mulai'; }),
      [sorot(p.i)]));
    const belum = sekali.filter(function (f) { return dibuka[f.id] && !milik(f, p.i).length; }).map(function (f) { return f.nama; });
    harian.forEach(function (f) { const ada = milik(f, p.i).map(function (x) { return x.kunci; }), x = lewat(f).filter(function (d) { return ada.indexOf(d) < 0; }).length; if (x) belum.push(f.nama + ' (' + x + ' hari)'); });
    if (belum.length) kurang.push([0, p.n, lp(p.i), belum.length, belum.join(', ')]);
  });
  kurang.sort(function (a, b) { return b[3] - a[3] || a[1].localeCompare(b[1]); });
  kurang.forEach(function (r, i) { r[0] = i + 1; });

  const hitung = function (sudah) {
    const b = peserta.filter(function (p) { return !sudah(p.i); });
    return [peserta.length - b.length, b.length, b.filter(function (p) { return jk[p.i] === 'L'; }).length, b.filter(function (p) { return jk[p.i] === 'P'; }).length];
  };
  const ringkas = [['Olah Data Medik LMD 243 - SLS Chapter Padang'], ['Diperbarui', waktuWib_(new Date().toISOString()) + ' WIB'],
    ['Peserta aktif', peserta.length], ['Ikhwan', peserta.filter(function (p) { return jk[p.i] === 'L'; }).length], ['Akhwat', peserta.filter(function (p) { return jk[p.i] === 'P'; }).length], [],
    ['Tugas', 'Sudah', 'Belum', 'Ikhwan Belum', 'Akhwat Belum']];
  sekali.forEach(function (f) { ringkas.push(dibuka[f.id] ? [f.nama].concat(hitung(function (i) { return milik(f, i).length > 0; })) : [f.nama, 'Belum dibuka']); });
  harian.forEach(function (f) {
    if (dalamTanggal_(f)) ringkas.push([f.nama + ' hari ini'].concat(hitung(function (i) { return milik(f, i).some(function (x) { return x.kunci === hari; }); })));
    else ringkas.push([f.nama, !f.dari || hari >= f.dari ? 'Sudah selesai' : 'Belum mulai']);
  });

  const nama = {}; peserta.forEach(function (p) { nama[p.i] = p.n; });
  const jawaban = forms.map(function (f) {
    const q = soal(f), daftar = (isian[f.id] || []).filter(function (x) { return nama[x.id]; })
      .sort(function (a, b) { return String(a.kunci).localeCompare(String(b.kunci)) || nama[a.id].localeCompare(nama[b.id]); });
    return [f.nama, [['No', 'Nama', 'L/P', f.harian ? 'Tanggal' : 'Dikirim (WIB)'].concat(q.map(function (x) { return x.q; }))].concat(
      daftar.map(function (x, i) { return [i + 1, nama[x.id], lp(x.id), f.harian ? x.kunci : waktuWib_(x.waktu)].concat(q.map(function (y) { return nilaiSel(y, x.data[y.id]); })); })), 1];
  });
  return [['Ringkasan', ringkas, 7], ['Rekap Peserta', rekap, 1]].concat(jawaban, [['Belum Lengkap', [['No', 'Nama', 'L/P', 'Jumlah', 'Yang Belum Dikerjakan']].concat(kurang), 1]]);
}


function ekspor_(a, b) {
  const hanya = String(b.form || ''), kelola = PENGELOLA.indexOf(a.i) >= 0;
  if (!bolehLihat_(a, true)) return gagal_('Kamu tidak punya akses ke data ini', 'izin');
  const semua = baca_('jawaban'), jk = petaJk_(), akun = akun_();
  const o = { ok: true, waktu: new Date().toISOString(),
    peserta: daftarPeserta_().map(function (p) { return { id: p.id, nama: p.nama, aktif: p.aktif, jk: jk[p.id] || '' }; }),
    form: FORMULIR.filter(function (f) { return bolehIsian_(a, f) && (!hanya || f.id === hanya); }).map(function (f) {
      return { id: f.id, nama: f.nama, harian: !!f.harian, butir: f.butir.filter(function (q) { return q.t !== 'bagian'; }).map(function (q) { return { id: q.id, q: q.q }; }),
        isi: semua.filter(function (r) { return r[3] === f.id; }).map(function (r) { const d = urai_(r[7]), o = { id: r[1], nama: r[2], kunci: r[4], mulai: r[5], waktu: r[6], data: d }; if (r[6] && KUNCI[f.id]) o.skor = skor_(f, d); return o; }) };
    }),
    papan: papanSemua_(),
    kiriman: kirimanTahap_().filter(function (r) { return kelola || TAHAP_SEHAT.indexOf(r[3]) >= 0; }).map(kiriman_) };
  if (kelola) {
    o.jadwal = baca_('wawancara').map(baris_);
    o.notulensi = { form: NOTULENSI, isi: baca_('notulensi').map(function (r) { return Object.assign(barisNotulensi_(r), { data: urai_(r[8]) }); }) };
    o.nilai = nilaiSemua_().map(function (r) { return { id: r[0], nama: r[1], tahap: r[2], skor: r[3], catatan: r[4], oleh: r[5] }; });
    o.putusan = {};
    baca_('hasil').forEach(function (r) { o.putusan[r[0]] = r[2]; });
  }
  return o;
}

function doGet() { return out_({ ok: true, app: 'seleksi-sls', ver: 29 }); }
function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents), act = String(b.act || '');
    if (act === 'cari') return out_(cari_(b));
    if (act === 'login') return out_(masuk_(b));
    if (act === 'bantuan') return out_({ ok: true, cp: cp_() }); // nomor CP di halaman masuk, untuk yang belum bisa masuk
    if (act === 'pushApa') return out_(pushApa_(b)); // alamat perangkat berlaku sebagai kuncinya
    if (act === 'pwData') return out_(pwData_(b));
    if (act === 'pwJam') return out_(pwJam_(b)); // izin diperiksa di dalamnya
    if (act === 'notulen' || act === 'notulenKirim') return out_(notulen_(b)); // izin diperiksa di dalamnya
    const a = pemilik_(b.token);
    if (!a) return out_(gagal_('Sesi habis. Silakan masuk lagi.', 'auth'));
    if (act === 'data') return out_(data_(a));
    if (act === 'berkas') return out_(berkas_(a, b));
    const percakapan = { chat: chat_, chatKirim: chatKirim_, pushSimpan: pushSimpan_, pushHapus: pushHapus_, pushUji: pushUji_,
      galeri: galeri_, media: ambilMedia_, anonim: anonim_, anonimKirim: anonimKirim_, anonimLapor: anonimLapor_, anonimBlokir: anonimBlokir_ };
    if (Object.prototype.hasOwnProperty.call(percakapan, act)) return out_(percakapan[act](a, b));
    const milikPeserta = { kirim: kirim_, hapusKiriman: hapusKiriman_, formulir: formulir_, mulai: mulai_, unggah: unggah_, isi: isi_, langgar: langgar_, pilihJadwal: pilihJadwal_, emailKalender: emailKalender_ };
    if (Object.prototype.hasOwnProperty.call(milikPeserta, act)) {
      if (a.r !== 'peserta') return out_(gagal_('Hanya peserta yang mengisi dan mengirim', 'izin'));
      return out_(milikPeserta[act](a, b));
    }
    if (act === 'rekap') return out_(rekap_(a, b)); // izinnya diperiksa per formulir
    if (act === 'gantiPin') return out_(gantiPin_(a, b));
    if (a.r === 'panitia' && ISIAN.indexOf(a.i) >= 0) {
      if (act === 'buka') return out_(buka_(b));
      if (act === 'hapusIsian') return out_(hapusIsian_(b));
      if (act === 'sembunyi' && b.jenis === 'form') return out_(aturSembunyi_(b));
    }
    if (act === 'ekspor') return out_(ekspor_(a, b));
    const unggahan = { galeriTambah: galeriTambah_, galeriHapus: galeriHapus_, maklumat: maklumat_, maklumatHapus: maklumatHapus_ };
    if (Object.prototype.hasOwnProperty.call(unggahan, act)) return out_(unggahBoleh_(a) ? unggahan[act](a, b) : gagal_('Hanya Kapro, SC, MSDM, dan Media Marketing', 'izin'));

    if (a.r !== 'panitia' || PENGELOLA.indexOf(a.i) < 0) return out_(gagal_('Hanya Kapro, SC, dan MSDM', 'izin'));
    if (act === 'resetPanitia') return out_(resetPanitia_(a, b));
    if (act === 'nakes') return out_(nakesAkun_(b));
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
    if (act === 'cp') return out_(cpSimpan_(b));
    if (act === 'daftarWawancara') return out_(kunci_(function () { simpanAtur_('daftarWawancara', !!b.buka); return { ok: true }; }));
    if (act === 'notulenHapus') return out_(notulenHapus_(b));
    if (act === 'pwKunci') return out_(pwKunci_(b));
    if (act === 'jadwalTempel') return out_(jadwalTempel_(b));
    if (act === 'sembunyi') return out_(aturSembunyi_(b));
    if (act === 'bobot') return out_(bobotSimpan_(b));
    if (act === 'pengingat') return out_(aturPengingat_(b));
    if (act === 'anonimTindak') return out_(anonimTindak_(b));
    if (act === 'nilai') return out_(nilai_(a, b));
    if (act === 'putusan') return out_(putusan_(b));
    if (act === 'tahap') return out_(tahap_(b));
    if (act === 'umumkan') return out_(umumkan_(b));
    return out_(gagal_('Aksi tidak dikenali'));
  } catch (err) {
    return out_(gagal_('Galat server: ' + err.message));
  }
}

return { doPost, siapkan, hashPin_, ingatkanWawancara };
}
