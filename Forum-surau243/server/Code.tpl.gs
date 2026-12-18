// Penyimpan data Forum Surau SLS dengan login berperan (peserta, mentor, panitia).
// Tempel seluruh isi file ini ke Google Apps Script milik Google Sheet, lalu Deploy sebagai Web app.
// Tidak ada kunci rahasia di halaman web: PIN diperiksa di sini, dan setiap permintaan dibatasi sesuai peran.

const SALT = '__SALT__';
const RAHASIA = '__RAHASIA__';
const GUIDE_PESERTA_TEKS = __GUIDE_PESERTA__; // Guidebook Peserta (JSON sebagai teks). Hanya dikirim ke akun peserta setelah login.
const GUIDE_TEKS = __GUIDE__; // Guidebook Mentor (JSON sebagai teks). Hanya dikirim ke akun mentor setelah login.
const BACAAN = __BACAAN__; // Daftar materi bacaan (halaman berupa gambar di folder bc/<tok>/). Hanya dikirim ke akun yang sudah login.
const AKUN_AWAL = __AKUN__; // [peran, id, nama, nomor nagari, nama nagari, hash PIN]

const NAMA_SHEET = 'data';
const SHEET_AKUN = 'akun';
const SHEET_FOLDER = 'folder';
const NAMA_ROOT = 'Forum Surau SLS 2027 - Berkas Peserta';
const MASA_TOKEN_MS = 7 * 24 * 3600 * 1000;
const MAKS_BYTE = 10 * 1024 * 1024;
const MAKS_PERCOBAAN = 5;
const ALFABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const JENIS_OK = { nilai: 1, kelompok: 1, config: 1, tes: 1, ws: 1, pk: 1, rv: 1, sum: 1, amy: 1, fis: 1, pt: 1, ptj: 1, prs: 1, sec: 1, pm: 1, pd: 1 };
const MIME_OK = {
  'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx'
};
const CH = 45000;   // satu sel Google Sheet maksimal 50.000 karakter, jadi isi dipecah
const NCH = 10;
const NCOL = 4 + NCH - 1;

// ---------- alat bantu ----------
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function gagal_(pesan, extra) { const o = { ok: false, error: pesan }; if (extra) for (const k in extra) o[k] = extra[k]; return o; }
function hex_(bytes) { return bytes.map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join(''); }
function sha_(s) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }
function normPin_(p) { return String(p == null ? '' : p).toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function hashPin_(peran, id, pin) { return sha_(SALT + '|' + peran + '|' + id + '|' + normPin_(pin)); }
function ttd_(s) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, RAHASIA)); }
function samaAman_(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
function pinBaru_() {
  const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + '|' + Date.now() + '|' + Math.random() + '|' + RAHASIA);
  let s = '';
  for (let i = 0; i < 8; i++) s += ALFABET.charAt(((b[i] + 256) % 256) % ALFABET.length);
  return s;
}
function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }

// ---------- akun ----------
function sheetAkun_() {
  const ss = ss_();
  let s = ss.getSheetByName(SHEET_AKUN);
  if (s) return s;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    s = ss.getSheetByName(SHEET_AKUN);
    if (s) return s;
    s = ss.insertSheet(SHEET_AKUN);
    s.appendRow(['peran', 'id', 'nama', 'nagari', 'nama nagari', 'hash', 'versi', 'masuk terakhir', 'jumlah masuk', 'aktif']);
    const rows = AKUN_AWAL.map(function (a) { return [a[0], a[1], a[2], a[3], a[4], a[5], 1, '', 0, 1]; });
    if (rows.length) s.getRange(2, 1, rows.length, 10).setValues(rows);
    s.setFrozenRows(1);
    return s;
  } finally { lock.releaseLock(); }
}
// ---------- sinkron akun (v12) ----------
// Tab "akun" di Sheet diisi SEKALI dari AKUN_AWAL saat pertama dibuat, jadi Sheet yang sudah ada tidak ikut berubah saat kode diganti.
// Fungsi ini menyamakan nama, nagari, dan (khusus mentor) PIN dengan AKUN_AWAL satu kali per versi. PIN peserta dan panitia yang sudah diganti TIDAK ditimpa.
const VERSI_AKUN = 'v12';
function sinkronAkun_() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('akun_sinkron') === VERSI_AKUN) return;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (props.getProperty('akun_sinkron') === VERSI_AKUN) return;
    const s = sheetAkun_();
    const n = s.getLastRow();
    const v = n > 1 ? s.getRange(2, 1, n - 1, 9).getValues() : [];
    const idx = {};
    v.forEach(function (r, i) { idx[r[0] + '|' + r[1]] = i; });
    const baru = [];
    AKUN_AWAL.forEach(function (a) {
      const k = a[0] + '|' + a[1];
      if (k in idx) {
        const r = v[idx[k]];
        r[2] = a[2]; r[3] = a[3]; r[4] = a[4];
        if (a[0] === 'mentor' && r[5] !== a[5]) { r[5] = a[5]; r[6] = (Number(r[6]) || 1) + 1; }
      } else baru.push([a[0], a[1], a[2], a[3], a[4], a[5], 1, '', 0, 1]);
    });
    if (v.length) s.getRange(2, 1, v.length, 9).setValues(v);
    if (baru.length) s.getRange(s.getLastRow() + 1, 1, baru.length, 10).setValues(baru);
    CacheService.getScriptCache().remove('akun');
    props.setProperty('akun_sinkron', VERSI_AKUN);
  } finally { lock.releaseLock(); }
}
// ---------- sinkron akun panitia (v14) ----------
// Satu kali: menambah akun panitia per divisi yang belum ada di Sheet, lalu menonaktifkan akun lama pan1 sampai pan5.
// TIDAK menyentuh akun mentor dan peserta sama sekali, jadi PIN mereka tetap. Akun lama bisa diaktifkan lagi dari tab Perbaikan.
const VERSI_PANITIA = 'v14';
const PANITIA_LAMA = ['pan1', 'pan2', 'pan3', 'pan4', 'pan5'];
function sinkronPanitia_() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('panitia_sinkron') === VERSI_PANITIA) return;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (props.getProperty('panitia_sinkron') === VERSI_PANITIA) return;
    const s = sheetAkun_();
    if (s.getMaxColumns() < 10) s.insertColumnsAfter(s.getMaxColumns(), 10 - s.getMaxColumns());
    if (!s.getRange(1, 10).getValue()) s.getRange(1, 10).setValue('aktif');
    const n = s.getLastRow();
    const v = n > 1 ? s.getRange(2, 1, n - 1, 10).getValues() : [];
    const ada = {};
    v.forEach(function (r) { ada[r[0] + '|' + r[1]] = 1; });
    const baru = [];
    AKUN_AWAL.forEach(function (a) { if (a[0] === 'panitia' && !ada['panitia|' + a[1]]) baru.push([a[0], a[1], a[2], a[3], a[4], a[5], 1, '', 0, 1]); });
    if (baru.length) s.getRange(s.getLastRow() + 1, 1, baru.length, 10).setValues(baru);
    if (baru.length) {
      v.forEach(function (r, i) { if (r[0] === 'panitia' && PANITIA_LAMA.indexOf(String(r[1])) >= 0 && String(r[9]) !== '0') s.getRange(i + 2, 7).setValue((Number(r[6]) || 1) + 1), s.getRange(i + 2, 10).setValue(0); });
    }
    CacheService.getScriptCache().remove('akun');
    props.setProperty('panitia_sinkron', VERSI_PANITIA);
  } finally { lock.releaseLock(); }
}
function peta_() {
  const cache = CacheService.getScriptCache();
  const c = cache.get('akun');
  if (c) return JSON.parse(c);
  const s = sheetAkun_();
  const n = s.getLastRow();
  const v = n > 1 ? s.getRange(2, 1, n - 1, 10).getValues() : [];
  const m = {};
  v.forEach(function (r) { m[r[0] + '|' + r[1]] = { r: r[0], i: String(r[1]), n: r[2], g: Number(r[3]) || 0, gn: r[4], h: r[5], v: Number(r[6]) || 1, x: String(r[9]) === '0' ? 1 : 0 }; });
  cache.put('akun', JSON.stringify(m), 600);
  return m;
}
function buatToken_(a) {
  const p = Utilities.base64EncodeWebSafe(JSON.stringify({ r: a.r, i: a.i, v: a.v, e: Date.now() + MASA_TOKEN_MS }));
  return p + '.' + ttd_(p);
}
function bacaToken_(t) {
  if (!t || typeof t !== 'string' || t.indexOf('.') < 0) return null;
  const bag = t.split('.');
  if (bag.length !== 2 || !samaAman_(ttd_(bag[0]), bag[1])) return null;
  let p;
  try { p = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(bag[0])).getDataAsString()); } catch (e) { return null; }
  if (!p || p.e < Date.now()) return null;
  const a = peta_()[p.r + '|' + p.i];
  if (!a || a.v !== p.v || a.x) return null;
  return a;
}
function profil_(a) { return { role: a.r, id: a.i, nama: a.n, gid: a.g, gn: a.gn }; }

function masuk_(b) {
  const peran = String(b.role || ''), id = String(b.id || '');
  const a = peta_()[peran + '|' + id];
  if (!a) return gagal_('Akun tidak ditemukan');
  if (a.x) return gagal_('Akun ini dinonaktifkan oleh panitia. Hubungi panitia bila ini keliru.');
  const cache = CacheService.getScriptCache();
  const fk = 'gagal|' + peran + '|' + id;
  const n = Number(cache.get(fk) || 0);
  if (n >= MAKS_PERCOBAAN) return gagal_('Terlalu banyak PIN salah. Tunggu 10 menit, atau minta panitia mereset PIN.', { kunci: true });
  if (!samaAman_(hashPin_(peran, id, b.pin), a.h)) {
    cache.put(fk, String(n + 1), 600);
    Utilities.sleep(600);
    return gagal_('PIN salah. Sisa percobaan: ' + (MAKS_PERCOBAAN - n - 1));
  }
  cache.remove(fk);
  try {
    const s = sheetAkun_();
    const ids = s.getRange(2, 1, Math.max(1, s.getLastRow() - 1), 2).getValues();
    for (let i = 0; i < ids.length; i++) {
      if (ids[i][0] === peran && String(ids[i][1]) === id) {
        const jml = Number(s.getRange(i + 2, 9).getValue()) || 0;
        s.getRange(i + 2, 8, 1, 2).setValues([[new Date().toISOString(), jml + 1]]);
        break;
      }
    }
  } catch (e) { /* catatan masuk tidak penting */ }
  return { ok: true, token: buatToken_(a), me: profil_(a), now: Date.now() };
}

// ---------- izin ----------
function gidDari_(rest, peta) {
  if (/^g\d+$/.test(rest)) return Number(rest.slice(1));
  const p = peta['peserta|' + rest];
  return p ? p.g : 0;
}
function izin_(a, key, mode, peta) {
  if (!/^[a-z]{2,8}\/[A-Za-z0-9_\-]{1,24}$/.test(key)) return false;
  const k = key.split('/'), jenis = k[0], rest = k[1];
  if (!JENIS_OK[jenis]) return false;
  if (key === GALERI_KEY && mode !== 'r') return false;
  if (a.r === 'panitia') return true;
  if (a.r === 'mentor') {
    if (mode === 'r') {
      if (jenis === 'config') return ['main', 'amy', 'pt', 'prs', 'bc', 'info', 'roster', 'gal'].indexOf(rest) >= 0;
      if (jenis === 'pt' || jenis === 'sec') return false;
      if (jenis === 'pm') return rest.indexOf('g' + a.g + '_') === 0;
      if (jenis === 'tes') return true;
      if (jenis === 'kelompok' || jenis === 'pk') return Number(rest) === a.g;
      return gidDari_(rest, peta) === a.g;
    }
    if (jenis === 'nilai' || jenis === 'rv') return gidDari_(rest, peta) === a.g;
    if (jenis === 'pm') return rest.indexOf('g' + a.g + '_') === 0;
    if (jenis === 'kelompok') return Number(rest) === a.g;
    if (jenis === 'tes') return true;
    return false;
  }
  if (a.r === 'peserta') {
    if (mode === 'r') {
      if (jenis === 'config') return ['main', 'amy', 'pt', 'prs', 'bc', 'info', 'roster', 'gal'].indexOf(rest) >= 0;
      if (jenis === 'pm') return rest.indexOf('g' + a.g + '_') === 0;
      if (jenis === 'amy' || jenis === 'fis' || jenis === 'ptj' || jenis === 'prs' || jenis === 'pd') return rest === a.i;
      if (jenis === 'ws' || jenis === 'rv') return rest === a.i || (jenis === 'rv' && rest === 'g' + a.g);
      if (jenis === 'pk') return Number(rest) === a.g;
      return false;
    }
    if (jenis === 'ws' || jenis === 'pd') return rest === a.i;
    if (jenis === 'pk') return Number(rest) === a.g;
    return false;
  }
  return false;
}

// ---------- penyimpanan baris ----------
function sheetData_() {
  const ss = ss_();
  let s = ss.getSheetByName(NAMA_SHEET);
  if (!s) { s = ss.insertSheet(NAMA_SHEET); s.appendRow(['key', 'json', 'by', 'at']); }
  if (s.getMaxColumns() < NCOL) s.insertColumnsAfter(s.getMaxColumns(), NCOL - s.getMaxColumns());
  return s;
}
function pecah_(json) {
  const out = [];
  let i = 0;
  while (i < json.length) {
    let j = Math.min(json.length, i + CH);
    if (j < json.length) { const c = json.charCodeAt(j - 1); if (c >= 0xD800 && c <= 0xDBFF) j--; }
    out.push('~' + json.substring(i, j));
    i = j;
  }
  if (!out.length) out.push('~');
  return out;
}
function gabung_(row) {
  let s = '';
  const bagian = [row[1]].concat(row.slice(4));
  bagian.forEach(function (x, i) {
    x = x == null ? '' : String(x);
    if (i === 0 && x.charAt(0) !== '~') { s += x; return; } // baris format lama
    if (x.charAt(0) === '~') s += x.substring(1);
  });
  return s;
}
function tulisBaris_(s, baris, key, json, by, at) {
  const bagian = pecah_(json);
  if (bagian.length > NCH) throw new Error('Isian terlalu panjang untuk disimpan');
  const r = [key, bagian[0], by, at];
  for (let i = 1; i < NCH; i++) r.push(bagian[i] || '');
  s.getRange(baris, 1, 1, NCOL).setValues([r]);
}
function cariBaris_(s, key) {
  const n = s.getLastRow();
  if (n < 2) return { baris: 0, n: n };
  const ks = s.getRange(2, 1, n - 1, 1).getValues();
  for (let i = 0; i < ks.length; i++) if (ks[i][0] === key) return { baris: i + 2, n: n };
  return { baris: 0, n: n };
}
function ambilDoc_(s, key) {
  const f = cariBaris_(s, key);
  if (!f.baris) return { baris: 0, n: f.n, doc: null };
  const row = s.getRange(f.baris, 1, 1, NCOL).getValues()[0];
  let doc = null;
  try { doc = JSON.parse(gabung_(row) || 'null'); } catch (e) { doc = null; }
  return { baris: f.baris, n: f.n, doc: doc };
}
function simpanDoc_(s, key, doc, by, tahu) {
  const json = JSON.stringify(doc);
  if (json.length > CH * NCH - 10) throw new Error('Isian terlalu panjang untuk disimpan');
  const f = tahu || cariBaris_(s, key);
  const at = Date.now();
  const baris = f.baris || f.n + 1;
  tulisBaris_(s, baris, key, json, by, at);
  CacheService.getScriptCache().put('lc', String(at), 21600);
  return at;
}

// ---------- aksi ----------
function sync_(a, b) {
  const q = Array.isArray(b.q) ? b.q.slice(0, 60) : [];
  if (!q.length) return { ok: true, rows: [], now: Date.now() };
  const peta = peta_();
  const minSince = Math.min.apply(null, q.map(function (x) { return Number(x[1]) || 0; }));
  const lc = Number(CacheService.getScriptCache().get('lc') || 0);
  if (lc && minSince >= lc) return { ok: true, rows: [], now: Date.now() };
  const s = sheetData_();
  const n = s.getLastRow();
  if (n < 2) return { ok: true, rows: [], now: Date.now() };
  const ks = s.getRange(2, 1, n - 1, 1).getValues();
  const ats = s.getRange(2, 4, n - 1, 1).getValues();
  const pilih = [];
  for (let i = 0; i < ks.length; i++) {
    const key = String(ks[i][0]), at = Number(ats[i][0]) || 0;
    if (!key) continue;
    let cocok = false;
    for (let j = 0; j < q.length; j++) {
      const p = String(q[j][0]), since = Number(q[j][1]) || 0;
      if ((p.charAt(p.length - 1) === '/' ? key.indexOf(p) === 0 : key === p) && at > since) { cocok = true; break; }
    }
    if (cocok && izin_(a, key, 'r', peta)) pilih.push(i);
  }
  const rows = [];
  let data = null;
  if (pilih.length > 25) data = s.getRange(2, 1, n - 1, NCOL).getValues();
  pilih.forEach(function (i) {
    const row = data ? data[i] : s.getRange(i + 2, 1, 1, NCOL).getValues()[0];
    let v = null;
    try { v = JSON.parse(gabung_(row) || 'null'); } catch (e) { v = null; }
    rows.push({ key: String(row[0]), value: v, by: row[2], at: Number(row[3]) });
  });
  return { ok: true, rows: rows, now: Date.now() };
}

function bersihPatch_(patch, a, jenis) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw new Error('Isian tidak valid');
  const hasil = {};
  const ks = Object.keys(patch);
  if (ks.length > 200) throw new Error('Terlalu banyak isian sekaligus');
  ks.forEach(function (k) {
    if (!/^[A-Za-z0-9_.\-]{1,60}$/.test(k)) throw new Error('Nama isian tidak valid: ' + k);
    let v = patch[k];
    if (v === null) { hasil[k] = null; return; }
    if (typeof v === 'string') { if (v.length > 20000) throw new Error('Satu isian terlalu panjang'); hasil[k] = v; return; }
    if (typeof v === 'number' || typeof v === 'boolean') { hasil[k] = v; return; }
    if (typeof v === 'object') {
      if (JSON.stringify(v).length > 4000) throw new Error('Isian terlalu besar');
      if (jenis === 'rv') { v = JSON.parse(JSON.stringify(v)); v.by = a.n; v.at = Date.now(); }
      else if (!(v && typeof v.id === 'string' && /^[A-Za-z0-9_\-]{10,80}$/.test(v.id) && typeof v.u === 'string' && /^https:\/\/drive\.google\.com\/file\/d\/[A-Za-z0-9_\-]+\/view$/.test(v.u))) throw new Error('Isian tidak valid: ' + k);
      hasil[k] = v; return;
    }
    throw new Error('Isian tidak valid: ' + k);
  });
  return hasil;
}
function terapkan_(doc, patch, nama) {
  const d = doc && typeof doc === 'object' && doc.f ? doc : { f: {} };
  Object.keys(patch).forEach(function (k) { if (patch[k] === null) delete d.f[k]; else d.f[k] = patch[k]; });
  d.by = nama; d.at = Date.now();
  return d;
}
function patch_(a, b) {
  const key = String(b.key || '');
  const peta = peta_();
  if (!izin_(a, key, 'w', peta)) return gagal_('Tidak diizinkan', { err: 'izin' });
  const jenis = key.split('/')[0];
  if (jenis !== 'ws' && jenis !== 'pk' && jenis !== 'rv') return gagal_('Jenis dokumen ini tidak memakai patch');
  const patch = bersihPatch_(b.patch, a, jenis);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s = sheetData_();
    const cur = ambilDoc_(s, key);
    const doc = terapkan_(cur.doc, patch, a.n);
    const at = simpanDoc_(s, key, doc, a.n, cur);
    doc.at = at;
    if (b.sum && typeof b.sum === 'object' && (jenis === 'ws' || jenis === 'pk')) {
      const j = JSON.stringify(b.sum);
      if (j.length <= 3000) simpanDoc_(s, 'sum/' + (jenis === 'pk' ? 'g' : '') + key.split('/')[1], { s: b.sum, by: a.n, at: at }, a.n);
    }
    return { ok: true, at: at, value: doc };
  } finally { lock.releaseLock(); }
}
function put_(a, b) {
  const key = String(b.key || '');
  const peta = peta_();
  if (!izin_(a, key, 'w', peta)) return gagal_('Tidak diizinkan', { err: 'izin' });
  const jenis = key.split('/')[0];
  if (jenis === 'ws' || jenis === 'pk' || jenis === 'rv' || jenis === 'sum') return gagal_('Dokumen ini harus disimpan lewat patch');
  if (b.value === undefined) return gagal_('Isi kosong');
  let nilai = b.value;
  if (jenis === 'pm') { try { nilai = bersihPm_(b.value, a); } catch (er) { return gagal_(String(er.message || er)); } }
  if (jenis === 'pd') { try { nilai = bersihPd_(b.value); } catch (er) { return gagal_(String(er.message || er)); } }
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s = sheetData_();
    const at = simpanDoc_(s, key, nilai, a.n);
    return { ok: true, at: at };
  } finally { lock.releaseLock(); }
}

function folderId_(jalur) {
  const sf = (function () { const ss = ss_(); let x = ss.getSheetByName(SHEET_FOLDER); if (!x) { x = ss.insertSheet(SHEET_FOLDER); x.appendRow(['jalur', 'id']); } return x; })();
  const props = PropertiesService.getScriptProperties();
  let induk = props.getProperty('root');
  if (!induk) { induk = DriveApp.createFolder(NAMA_ROOT).getId(); props.setProperty('root', induk); }
  const n = sf.getLastRow();
  const data = n > 1 ? sf.getRange(2, 1, n - 1, 2).getValues() : [];
  const peta = {};
  data.forEach(function (r) { peta[r[0]] = r[1]; });
  let path = '';
  jalur.forEach(function (nama) {
    path += '/' + nama;
    if (peta[path]) { induk = peta[path]; return; }
    const f = DriveApp.getFolderById(induk).createFolder(nama);
    sf.appendRow([path, f.getId()]);
    peta[path] = f.getId();
    induk = f.getId();
  });
  return induk;
}
function bersihNama_(s) { return String(s || '').replace(/[\\\/:*?"<>|\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().substring(0, 60); }
function jalurUntuk_(a, jenis, id) {
  const peta = peta_();
  if (jenis === 'ws') {
    const p = peta['peserta|' + id];
    if (!p) throw new Error('Peserta tidak ditemukan');
    return [bersihNama_(p.g + '. ' + p.gn), bersihNama_(p.i + ' ' + p.n)];
  }
  const m = peta['mentor|g' + id];
  const nama = m ? m.gn : 'Nagari';
  return [bersihNama_(id + '. ' + nama), 'Proyek Kelompok'];
}
function upload_(a, b) {
  const key = String(b.key || ''), field = String(b.field || '');
  const peta = peta_();
  if (!izin_(a, key, 'w', peta)) return gagal_('Tidak diizinkan', { err: 'izin' });
  const k = key.split('/'), jenis = k[0];
  if (jenis !== 'ws' && jenis !== 'pk') return gagal_('Berkas hanya untuk worksheet atau proyek kelompok');
  if (!/^[A-Za-z0-9_.\-]{1,60}$/.test(field)) return gagal_('Nama isian tidak valid');
  const mime = String(b.mime || '');
  const ext = MIME_OK[mime];
  if (!ext) return gagal_('Jenis berkas tidak diizinkan. Gunakan PDF, foto (JPG, PNG, WEBP), DOCX atau PPTX.');
  const data = String(b.data || '');
  if (!data || data.length * 0.75 > MAKS_BYTE) return gagal_('Ukuran berkas maksimal 10 MB');
  const bytes = Utilities.base64Decode(data);
  if (bytes.length > MAKS_BYTE) return gagal_('Ukuran berkas maksimal 10 MB');
  const jalur = jalurUntuk_(a, jenis, k[1]);
  const lock0 = LockService.getScriptLock();
  lock0.waitLock(20000);
  let fid;
  try { fid = folderId_(jalur); } finally { lock0.releaseLock(); }
  const dasar = bersihNama_(String(b.name || 'berkas').replace(/\.[A-Za-z0-9]{1,5}$/, '')) || 'berkas';
  const nama = dasar;
  const blob = Utilities.newBlob(bytes, mime, field + ' - ' + nama + '.' + ext);
  const file = DriveApp.getFolderById(fid).createFile(blob);
  let bagi = true;
  try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { bagi = false; }
  const meta = { id: file.getId(), u: 'https://drive.google.com/file/d/' + file.getId() + '/view', n: nama + '.' + ext, s: bytes.length, m: mime, t: Date.now(), sh: bagi };
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s = sheetData_();
    const cur = ambilDoc_(s, key);
    const lama = cur.doc && cur.doc.f ? cur.doc.f[field] : null;
    const doc = terapkan_(cur.doc, (function () { const o = {}; o[field] = meta; return o; })(), a.n);
    const at = simpanDoc_(s, key, doc, a.n);
    doc.at = at;
    if (lama && lama.id && lama.id !== meta.id) { try { DriveApp.getFileById(lama.id).setTrashed(true); } catch (e) { /* berkas lama sudah hilang */ } }
    return { ok: true, at: at, value: doc, file: meta };
  } finally { lock.releaseLock(); }
}
function hapusBerkas_(a, b) {
  const key = String(b.key || ''), field = String(b.field || '');
  const peta = peta_();
  if (!izin_(a, key, 'w', peta)) return gagal_('Tidak diizinkan', { err: 'izin' });
  const jenis = key.split('/')[0];
  if (jenis !== 'ws' && jenis !== 'pk') return gagal_('Tidak valid');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s = sheetData_();
    const cur = ambilDoc_(s, key);
    const lama = cur.doc && cur.doc.f ? cur.doc.f[field] : null;
    if (lama && lama.id) { try { DriveApp.getFileById(lama.id).setTrashed(true); } catch (e) { /* sudah hilang */ } }
    const o = {}; o[field] = null;
    const doc = terapkan_(cur.doc, o, a.n);
    const at = simpanDoc_(s, key, doc, a.n);
    doc.at = at;
    return { ok: true, at: at, value: doc };
  } finally { lock.releaseLock(); }
}

function daftarAkun_(a) {
  if (a.r !== 'panitia') return gagal_('Hanya panitia', { err: 'izin' });
  const s = sheetAkun_();
  const n = s.getLastRow();
  const v = n > 1 ? s.getRange(2, 1, n - 1, 10).getValues() : [];
  return { ok: true, akun: v.map(function (r) { return { role: r[0], id: String(r[1]), nama: r[2], gid: Number(r[3]) || 0, gn: r[4], ver: r[6], masuk: r[7] || '', jml: Number(r[8]) || 0, aktif: String(r[9]) === '0' ? 0 : 1 }; }) };
}
function ubahPin_(peran, id, pinBaru) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s = sheetAkun_();
    const n = s.getLastRow();
    const v = s.getRange(2, 1, n - 1, 7).getValues();
    for (let i = 0; i < v.length; i++) {
      if (v[i][0] === peran && String(v[i][1]) === id) {
        s.getRange(i + 2, 6, 1, 2).setValues([[hashPin_(peran, id, pinBaru), (Number(v[i][6]) || 1) + 1]]);
        CacheService.getScriptCache().remove('akun');
        CacheService.getScriptCache().remove('gagal|' + peran + '|' + id);
        return true;
      }
    }
    return false;
  } finally { lock.releaseLock(); }
}
function reset_(a, b) {
  if (a.r !== 'panitia') return gagal_('Hanya panitia', { err: 'izin' });
  const peran = String(b.role || ''), id = String(b.id || '');
  if (!peta_()[peran + '|' + id]) return gagal_('Akun tidak ditemukan');
  const pin = pinBaru_();
  if (!ubahPin_(peran, id, pin)) return gagal_('Akun tidak ditemukan');
  catat_(a, 'reset PIN', peran + ' ' + id);
  return { ok: true, pin: pin };
}
function gantiPin_(a, b) {
  if (a.r === 'peserta') return gagal_('Peserta tidak dapat mengubah PIN sendiri. Bila PIN bermasalah, hubungi panitia untuk reset.', { err: 'izin' });
  const baru = normPin_(b.baru);
  if (baru.length < 8) return gagal_('PIN baru minimal 8 huruf atau angka');
  if (!samaAman_(hashPin_(a.r, a.i, b.lama), a.h)) return gagal_('PIN lama salah');
  ubahPin_(a.r, a.i, baru);
  const p = peta_()[a.r + '|' + a.i];
  return { ok: true, token: buatToken_(p) };
}

// ---------- Presensi peserta untuk awal dan akhir forum (v14) ----------
// Sesi presensi ('config/prs': {sesi:[{id,t,fm,jn,mulai,akhir,aktif}]}) diatur panitia. Kode opsional ada di 'sec/prs' (hanya panitia).
// Tanda hadir ('prs/<pid>': {h:{<id sesi>: waktu}}) hanya ditulis server, setelah memeriksa jam WIB di server.
function wibStr_(plusMenit) {
  const d = new Date(Date.now() + 7 * 3600000 + (plusMenit || 0) * 60000);
  const p = function (n) { return (n < 10 ? '0' : '') + n; };
  return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate()) + 'T' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes());
}
function jamStr_(s) { return String(s || '').slice(11, 16).replace(':', '.'); }
function hadir_(a, b) {
  if (a.r !== 'peserta') return gagal_('Hanya peserta yang melakukan presensi ini', { err: 'izin' });
  const id = String(b.id || '');
  const s = sheetData_();
  const cfg = ambilDoc_(s, 'config/prs').doc;
  const sesi = cfg && Array.isArray(cfg.sesi) ? cfg.sesi.filter(function (x) { return x && x.id === id; })[0] : null;
  if (!sesi) return gagal_('Sesi presensi tidak ditemukan');
  if (!sesi.aktif) return gagal_('Presensi ini belum dibuka oleh panitia');
  const now = wibStr_(0);
  if (sesi.mulai && now < sesi.mulai) return gagal_('Presensi belum dimulai. Dibuka pukul ' + jamStr_(sesi.mulai) + ' WIB');
  if (sesi.akhir && now > sesi.akhir) return gagal_('Waktu presensi sudah berakhir (pukul ' + jamStr_(sesi.akhir) + ' WIB)');
  const sec = ambilDoc_(s, 'sec/prs').doc;
  const kode = sec && sec.kode ? sec.kode[id] : '';
  if (kode && String(b.kode || '').trim().toUpperCase() !== String(kode).trim().toUpperCase()) return gagal_('Kode presensi salah. Dengarkan kode yang disebutkan panitia di Zoom');
  const key = 'prs/' + a.i;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s2 = sheetData_();
    const cur = ambilDoc_(s2, key);
    const doc = cur.doc && cur.doc.h ? cur.doc : { h: {} };
    if (!doc.h[id]) doc.h[id] = Date.now();
    doc.by = a.n;
    const at = simpanDoc_(s2, key, doc, a.n, cur);
    return { ok: true, at: at, value: doc };
  } finally { lock.releaseLock(); }
}
// panitia membuka presensi selama N menit sejak SEKARANG (jam server) atau menutupnya
function prsBuka_(a, b, buka) {
  if (a.r !== 'panitia') return gagal_('Hanya panitia', { err: 'izin' });
  const id = String(b.id || '');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s = sheetData_();
    const cur = ambilDoc_(s, 'config/prs');
    const doc = cur.doc && Array.isArray(cur.doc.sesi) ? cur.doc : { sesi: [] };
    const sesi = doc.sesi.filter(function (x) { return x && x.id === id; })[0];
    if (!sesi) return gagal_('Sesi tidak ditemukan');
    if (buka) {
      const m = Math.max(1, Math.min(240, Math.floor(Number(b.menit) || 15)));
      sesi.mulai = wibStr_(0); sesi.akhir = wibStr_(m); sesi.aktif = 1;
    } else { sesi.aktif = 0; }
    const at = simpanDoc_(s, 'config/prs', doc, a.n, cur);
    return { ok: true, at: at, value: doc };
  } finally { lock.releaseLock(); }
}

// ---------- Amyau, pembiasaan fisik, posttest (v13) ----------
const CFG_AY = { amMulai: '2026-12-10', amSelesai: '2026-12-26', fsMulai: '2026-12-10', fsSelesai: '2027-01-28', batas: '22:00', mundur: 0 };
function wib_() {
  const d = new Date(Date.now() + 7 * 3600000);
  const p = function (n) { return (n < 10 ? '0' : '') + n; };
  return { tgl: d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate()), jam: p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) };
}
function hariKe_(s) { const x = s.split('-'); return Date.UTC(Number(x[0]), Number(x[1]) - 1, Number(x[2])) / 86400000; }
function cfgAy_() {
  const c = {};
  Object.keys(CFG_AY).forEach(function (k) { c[k] = CFG_AY[k]; });
  let d = null;
  try { d = ambilDoc_(sheetData_(), 'config/amy').doc; } catch (e) { d = null; }
  if (d && typeof d === 'object') {
    ['amMulai', 'amSelesai', 'fsMulai', 'fsSelesai'].forEach(function (k) { if (/^\d{4}-\d{2}-\d{2}$/.test(String(d[k] || ''))) c[k] = d[k]; });
    if (/^\d{2}:\d{2}$/.test(String(d.batas || ''))) c.batas = d.batas;
    if (typeof d.mundur === 'number' && d.mundur >= 0 && d.mundur <= 7) c.mundur = Math.floor(d.mundur);
  }
  return c;
}
function cekTgl_(tgl, mulai, selesai, c) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(tgl))) throw new Error('Tanggal tidak valid');
  if (tgl < mulai || tgl > selesai) throw new Error('Tanggal di luar masa pengisian (' + mulai + ' sampai ' + selesai + ')');
  const w = wib_();
  if (tgl > w.tgl) throw new Error('Tanggal itu belum tiba');
  const sel = hariKe_(w.tgl) - hariKe_(tgl);
  if (sel > c.mundur) throw new Error('Pengisian untuk tanggal itu sudah ditutup. Batas tiap hari pukul ' + c.batas.replace(':', '.') + ' WIB');
  if (sel === 0 && w.jam > c.batas) throw new Error('Pengisian hari ini sudah ditutup (batas pukul ' + c.batas.replace(':', '.') + ' WIB)');
}
function angka_(v, min, max, desimal) {
  const n = Number(v);
  if (!isFinite(n) || n < min || n > max) throw new Error('Angka di luar batas');
  return desimal ? Math.round(n * 100) / 100 : Math.floor(n);
}
function bersihAmy_(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('Isian tidak valid');
  const o = {};
  Object.keys(v).forEach(function (k) {
    const x = v[k];
    if (k === 'w') o.w = angka_(x, 0, 5);
    else if (k === 'tl' || k === 'bk') o[k] = angka_(x, 0, 300);
    else if (['dh', 'qy', 'rw', 'dp', 'dg', 'ol', 'sd', 'kh', 'sh', 'bh', 'pv'].indexOf(k) >= 0) o[k] = x ? 1 : 0;
    else if (k === 'cat') { if (typeof x !== 'string' || x.length > 300) throw new Error('Catatan terlalu panjang'); o.cat = x; }
    else throw new Error('Isian tidak dikenal: ' + String(k).slice(0, 20));
  });
  if (o.pv) { const r = { pv: 1 }; if (o.bh) r.bh = 1; return r; }
  return o;
}
function linkHttps_(x) {
  if (x === '' || x == null) return '';
  if (typeof x !== 'string' || !/^https:\/\/[^\s<>"']{4,220}$/.test(x)) throw new Error('Tautan harus diawali https://');
  return x;
}
function bersihFis_(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('Isian tidak valid');
  const o = {};
  Object.keys(v).forEach(function (k) {
    const x = v[k];
    if (x === null) { o[k] = null; return; }
    if (k === 'pu1' || k === 'pu2' || k === 'sq1' || k === 'sq2') o[k] = angka_(x, 0, 1000);
    else if (k === 'pl') o[k] = angka_(x, 0, 7200);
    else if (k === 'hs') o[k] = angka_(x, 0, 3600);
    else if (k === 'jk') o[k] = angka_(x, 0, 100, true);
    else if (k === 'jd') o[k] = angka_(x, 0, 43200);
    else if (k === 'kl') o[k] = angka_(x, 0, 6000);
    else if (k === 'lk') { if (typeof x !== 'string' || x.length > 80) throw new Error('Nama lokasi terlalu panjang'); o[k] = x.replace(/[\u0000-\u001f<>]/g, ' '); }
    else if (k === 'rt') { if (typeof x !== 'string' || x.length > 3600 || !/^[0-9\-,;]*$/.test(x)) throw new Error('Data rute tidak valid'); o[k] = x; }
    else if (k === 'sp') { if (typeof x !== 'string' || x.length > 320 || !/^[0-9,]*$/.test(x)) throw new Error('Data per km tidak valid'); o[k] = x; }
    else if (k === 'jm') { if (x !== 'jalan' && x !== 'lari') throw new Error('Jenis jalan atau lari tidak valid'); o[k] = x; }
    else if (k === 'sr') { if (x !== 'gps' && x !== 'manual') throw new Error('Sumber data tidak valid'); o[k] = x; }
    else if (k === 'st' || k === 'il') o[k] = linkHttps_(x);
    else if (k === 'ig') o[k] = x ? 1 : 0;
    else if (k === 'hk') { if (typeof x !== 'string' || x.length > 600) throw new Error('Hikmah terlalu panjang (maksimal 600 huruf)'); o[k] = x; }
    else throw new Error('Isian tidak dikenal: ' + String(k).slice(0, 20));
  });
  return o;
}
function amyau_(a, b) {
  if (a.r !== 'peserta') return gagal_('Hanya peserta yang mengisi Amyau', { err: 'izin' });
  const c = cfgAy_();
  cekTgl_(String(b.tgl || ''), c.amMulai, c.amSelesai, c);
  const v = bersihAmy_(b.v);
  const key = 'amy/' + a.i;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s = sheetData_();
    const cur = ambilDoc_(s, key);
    const doc = cur.doc && cur.doc.d ? cur.doc : { d: {} };
    v.t = Date.now();
    doc.d[b.tgl] = v;
    doc.by = a.n;
    const at = simpanDoc_(s, key, doc, a.n, cur);
    doc.at = at;
    return { ok: true, at: at, value: doc };
  } finally { lock.releaseLock(); }
}
function fisik_(a, b) {
  if (a.r !== 'peserta') return gagal_('Hanya peserta yang mengisi pembiasaan fisik', { err: 'izin' });
  const c = cfgAy_();
  cekTgl_(String(b.tgl || ''), c.fsMulai, c.fsSelesai, c);
  const v = bersihFis_(b.v);
  const key = 'fis/' + a.i;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s = sheetData_();
    const cur = ambilDoc_(s, key);
    const doc = cur.doc && cur.doc.d ? cur.doc : { d: {} };
    const hari = doc.d[b.tgl] || {};
    Object.keys(v).forEach(function (k) { if (v[k] === null || v[k] === '') delete hari[k]; else hari[k] = v[k]; });
    hari.t = Date.now();
    doc.d[b.tgl] = hari;
    doc.by = a.n;
    const at = simpanDoc_(s, key, doc, a.n, cur);
    doc.at = at;
    return { ok: true, at: at, value: doc };
  } finally { lock.releaseLock(); }
}

// posttest: bank soal ('pt/<id>') hanya terbaca panitia dan server; jawaban dinilai di server
function bankPt_() {
  const s = sheetData_();
  const n = s.getLastRow();
  const hasil = [];
  if (n < 2) return hasil;
  const ks = s.getRange(2, 1, n - 1, 1).getValues();
  for (let i = 0; i < ks.length; i++) {
    const key = String(ks[i][0]);
    if (key.indexOf('pt/') !== 0) continue;
    const row = s.getRange(i + 2, 1, 1, NCOL).getValues()[0];
    let d = null;
    try { d = JSON.parse(gabung_(row) || 'null'); } catch (e) { d = null; }
    if (d && typeof d === 'object') hasil.push({ id: key.substring(3), d: d });
  }
  return hasil;
}
function metaPt_(x, f) {
  const d = x.d, h = f && f[x.id] ? f[x.id] : null;
  const o = { id: x.id, judul: String(d.judul || x.id), materi: String(d.materi || ''), buka: d.buka ? 1 : 0, durasi: Number(d.durasi) || 0, ulang: Math.max(1, Number(d.ulang) || 1), jml: (d.soal || []).length, ju: (d.ur || []).length, no: Number(d.no) || 0 };
  if (h) o.hasil = { s: h.s == null ? null : h.s, b: h.b, tot: h.tot, at: h.at || 0, n: h.n || 0, st: h.st || 0, tl: h.tl ? 1 : 0 };
  return o;
}
function daftarPt_(a) {
  const bank = bankPt_();
  let f = null;
  if (a.r === 'peserta') { const dj = ambilDoc_(sheetData_(), 'ptj/' + a.i).doc; f = dj && dj.f ? dj.f : {}; }
  const list = bank.filter(function (x) { return a.r !== 'peserta' || x.d.buka || (f && f[x.id]); }).map(function (x) { return metaPt_(x, f); });
  list.sort(function (p, q) { return p.no - q.no || (p.id < q.id ? -1 : 1); });
  return { ok: true, list: list, now: Date.now() };
}
function ambilPt_(id) {
  if (!/^[A-Za-z0-9_\-]{1,24}$/.test(String(id))) throw new Error('Kode posttest tidak valid');
  const d = ambilDoc_(sheetData_(), 'pt/' + id).doc;
  if (!d || typeof d !== 'object') throw new Error('Posttest tidak ditemukan');
  return d;
}
function mulaiPt_(a, b) {
  if (a.r !== 'peserta') return gagal_('Hanya peserta yang mengerjakan posttest', { err: 'izin' });
  const id = String(b.id || ''), d = ambilPt_(id);
  if (!d.buka) return gagal_('Posttest ini belum dibuka oleh panitia');
  const key = 'ptj/' + a.i;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s = sheetData_();
    const cur = ambilDoc_(s, key);
    const doc = cur.doc && cur.doc.f ? cur.doc : { f: {} };
    const h = doc.f[id] || { n: 0 };
    const ulang = Math.max(1, Number(d.ulang) || 1);
    const dur = Number(d.durasi) || 0;
    const jalan = h.run && h.st && (!dur || Date.now() - h.st <= dur * 60000 + 90000);
    if (!jalan) {
      if ((h.n || 0) >= ulang) return gagal_('Kesempatan mengerjakan posttest ini sudah habis');
      h.st = Date.now(); h.run = 1;
    }
    doc.f[id] = h; doc.by = a.n;
    const at = simpanDoc_(s, key, doc, a.n, cur);
    return { ok: true, at: at, st: h.st, now: Date.now(), durasi: dur, judul: String(d.judul || id), soal: (d.soal || []).map(function (q) { return { q: String(q.q || ''), o: (q.o || []).map(String) }; }), ur: (d.ur || []).map(String) };
  } finally { lock.releaseLock(); }
}
function kirimPt_(a, b) {
  if (a.r !== 'peserta') return gagal_('Hanya peserta yang mengerjakan posttest', { err: 'izin' });
  const id = String(b.id || ''), d = ambilPt_(id);
  const soal = d.soal || [];
  const jaw = Array.isArray(b.jaw) ? b.jaw.slice(0, soal.length) : [];
  const ur = Array.isArray(b.ur) ? b.ur.slice(0, (d.ur || []).length).map(function (x) { return String(x == null ? '' : x).slice(0, 2000); }) : [];
  const key = 'ptj/' + a.i;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s = sheetData_();
    const cur = ambilDoc_(s, key);
    const doc = cur.doc && cur.doc.f ? cur.doc : { f: {} };
    const h = doc.f[id];
    if (!h || !h.st || !h.run) return gagal_('Mulai posttest dulu sebelum mengirim jawaban');
    const dur = Number(d.durasi) || 0;
    let totP = 0, dapat = 0, benar = 0;
    const det = [];
    soal.forEach(function (q, i) {
      const p = Number(q.p) > 0 ? Number(q.p) : 1;
      totP += p;
      const ok = Number(jaw[i]) === Number(q.k) && jaw[i] !== null && jaw[i] !== '' && jaw[i] !== -1;
      if (ok) { dapat += p; benar++; }
      det.push({ ok: ok ? 1 : 0, k: Number(q.k) });
    });
    h.s = totP ? Math.round(dapat / totP * 100) : null;
    h.b = benar; h.tot = soal.length;
    h.jaw = jaw.map(function (x) { const n = Number(x); return isFinite(n) ? n : -1; });
    h.ur = ur;
    h.at = Date.now(); h.run = 0;
    h.n = (h.n || 0) + 1;
    h.tl = dur && h.at - h.st > dur * 60000 + 90000 ? 1 : 0;
    doc.f[id] = h; doc.by = a.n;
    const at = simpanDoc_(s, key, doc, a.n, cur);
    const res = { ok: true, at: at, s: h.s, b: h.b, tot: h.tot, tl: h.tl, value: doc };
    if (d.rev) res.det = det;
    return res;
  } finally { lock.releaseLock(); }
}

// ---------- pesan mentor ke peserta (v14) ----------
// 'pm/g<nagari>_<kode>': satu dokumen per pesan {k jenis, j judul, s isi, u 'semua' atau daftar id peserta, d tanggal, w jam, al alarm}.
// 'pd/<id peserta>': {d:{<kode pesan>: waktu selesai}} ditulis peserta sendiri untuk menandai sudah dikerjakan.
function bersihPm_(v, a) {
  if (v === null) return null;
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('Pesan tidak valid');
  const jenis = ['tugas', 'amyau', 'fisik', 'forum', 'catatan', 'lain'];
  const o = {};
  o.k = jenis.indexOf(v.k) >= 0 ? v.k : 'lain';
  o.j = String(v.j == null ? '' : v.j).trim().slice(0, 100);
  if (!o.j) throw new Error('Judul pesan tidak boleh kosong');
  o.s = String(v.s == null ? '' : v.s).slice(0, 1500);
  if (Array.isArray(v.u)) {
    if (v.u.length > 80) throw new Error('Terlalu banyak penerima');
    o.u = v.u.map(function (x) { return String(x); });
    o.u.forEach(function (x) { if (!/^[A-Za-z0-9_\-]{1,24}$/.test(x)) throw new Error('Penerima tidak valid'); });
    if (!o.u.length) o.u = 'semua';
  } else o.u = 'semua';
  o.d = /^\d{4}-\d{2}-\d{2}$/.test(String(v.d || '')) ? String(v.d) : '';
  o.w = /^\d{2}:\d{2}$/.test(String(v.w || '')) ? String(v.w) : '';
  o.al = v.al && o.d ? 1 : 0;
  o.by = a.n; o.at = Date.now();
  return o;
}
function bersihPd_(v) {
  if (!v || typeof v !== 'object' || !v.d || typeof v.d !== 'object') throw new Error('Isian tidak valid');
  const ks = Object.keys(v.d);
  if (ks.length > 400) throw new Error('Terlalu banyak');
  const d = {};
  ks.forEach(function (k) { if (/^[A-Za-z0-9_\-]{1,24}$/.test(k) && isFinite(Number(v.d[k]))) d[k] = Number(v.d[k]); });
  return { d: d };
}

// ---------- perbaikan lewat panitia (v14): log, akun, dokumen mentah ----------
function catat_(a, aksi, rincian) {
  try {
    const ss = ss_();
    let s = ss.getSheetByName('log');
    if (!s) { s = ss.insertSheet('log'); s.appendRow(['waktu (WIB)', 'oleh', 'aksi', 'rincian']); s.setFrozenRows(1); }
    s.appendRow([wibStr_(0).replace('T', ' '), a.n + ' (' + a.i + ')', aksi, String(rincian || '').slice(0, 400)]);
  } catch (e) { /* log tidak boleh menggagalkan aksi */ }
}
function logBaca_(a) {
  if (a.r !== 'panitia') return gagal_('Hanya panitia', { err: 'izin' });
  const s = ss_().getSheetByName('log');
  if (!s || s.getLastRow() < 2) return { ok: true, log: [] };
  const n = s.getLastRow(), dari = Math.max(2, n - 199);
  const v = s.getRange(dari, 1, n - dari + 1, 4).getValues();
  return { ok: true, log: v.reverse().map(function (r) { return { t: String(r[0]), by: String(r[1]), aksi: String(r[2]), rin: String(r[3]) }; }) };
}
function daftarPanitiaPublik_() {
  const m = peta_(), o = [];
  Object.keys(m).forEach(function (k) { const x = m[k]; if (x.r === 'panitia' && !x.x) o.push({ id: x.i, nama: x.n }); });
  return o;
}
function cariAkunBaris_(s, peran, id) {
  const n = s.getLastRow();
  if (n < 2) return 0;
  const v = s.getRange(2, 1, n - 1, 2).getValues();
  for (let i = 0; i < v.length; i++) if (v[i][0] === peran && String(v[i][1]) === id) return i + 2;
  return 0;
}
function ambilRoster_(sd) {
  const cur = ambilDoc_(sd, 'config/roster');
  const d = cur.doc && typeof cur.doc === 'object' ? cur.doc : {};
  if (!d.p || typeof d.p !== 'object') d.p = {};
  if (!Array.isArray(d.t)) d.t = [];
  if (!d.m || typeof d.m !== 'object') d.m = {};
  return { cur: cur, doc: d };
}
function bersihTeks_(x, maks) { return String(x == null ? '' : x).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, maks); }
// op: panitiaBaru, pesertaBaru, edit. Hanya panitia. Tidak pernah mengubah PIN yang sudah ada.
function kelola_(a, b) {
  if (a.r !== 'panitia') return gagal_('Hanya panitia', { err: 'izin' });
  const op = String(b.op || '');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s = sheetAkun_();
    const peta = peta_();
    if (op === 'panitiaBaru') {
      const id = String(b.id || '').toLowerCase(), nama = bersihTeks_(b.nama, 40);
      if (!/^[a-z0-9]{2,16}$/.test(id)) return gagal_('ID akun 2 sampai 16 huruf kecil atau angka tanpa spasi');
      if (!nama) return gagal_('Nama akun wajib diisi');
      if (peta['panitia|' + id]) return gagal_('ID itu sudah dipakai');
      const pin = pinBaru_();
      s.appendRow(['panitia', id, nama, 0, '', hashPin_('panitia', id, pin), 1, '', 0, 1]);
      CacheService.getScriptCache().remove('akun');
      catat_(a, 'akun panitia baru', id + ' ' + nama);
      return { ok: true, pin: pin, id: id };
    }
    if (op === 'pesertaBaru') {
      const gid = Number(b.gid) || 0, mentor = peta['mentor|g' + gid];
      if (!mentor) return gagal_('Nagari tidak ditemukan');
      const nama = bersihTeks_(b.nama, 60), pt = bersihTeks_(b.pt, 60);
      if (!nama) return gagal_('Nama peserta wajib diisi');
      const jk = b.jk === 'P' ? 'P' : 'L', st = b.st === 'B' ? 'B' : 'L';
      let mx = 0;
      Object.keys(peta).forEach(function (k) { const m = /^peserta\|m(\d+)$/.exec(k); if (m) mx = Math.max(mx, Number(m[1])); });
      const sd = sheetData_(), ro = ambilRoster_(sd);
      ro.doc.t.forEach(function (x) { const m = /^m(\d+)$/.exec(String(x.id)); if (m) mx = Math.max(mx, Number(m[1])); });
      const id = 'm' + (mx + 1), pin = pinBaru_();
      s.appendRow(['peserta', id, nama, gid, mentor.gn, hashPin_('peserta', id, pin), 1, '', 0, 1]);
      ro.doc.t.push({ id: id, n: nama, pt: pt, jk: jk, st: st, g: gid });
      simpanDoc_(sd, 'config/roster', ro.doc, a.n, ro.cur);
      CacheService.getScriptCache().remove('akun');
      catat_(a, 'peserta baru', id + ' ' + nama + ' nagari ' + gid);
      return { ok: true, pin: pin, id: id, roster: ro.doc };
    }
    if (op === 'edit') {
      const peran = String(b.role || ''), id = String(b.id || ''), akun = peta[peran + '|' + id];
      if (!akun) return gagal_('Akun tidak ditemukan');
      const baris = cariAkunBaris_(s, peran, id);
      if (!baris) return gagal_('Akun tidak ditemukan');
      const sd = sheetData_(), ro = ambilRoster_(sd);
      const barisan = s.getRange(baris, 1, 1, 10).getValues()[0];
      let naik = false;
      const ubahInfo = {};
      if (b.nama !== undefined) {
        const nama = bersihTeks_(b.nama, 60);
        if (!nama) return gagal_('Nama tidak boleh kosong');
        barisan[2] = nama; ubahInfo.n = nama;
      }
      if (b.aktif !== undefined) {
        const aktif = b.aktif ? 1 : 0;
        if (!aktif && peran === 'panitia') {
          if (a.i === id) return gagal_('Kamu tidak bisa menonaktifkan akunmu sendiri');
          const sisa = Object.keys(peta).filter(function (k) { const x = peta[k]; return x.r === 'panitia' && !x.x && x.i !== id; }).length;
          if (!sisa) return gagal_('Harus tersisa minimal satu akun panitia aktif');
        }
        barisan[9] = aktif;
        if (!aktif) naik = true;
        ubahInfo.off = aktif ? 0 : 1;
      }
      if (b.gid !== undefined && peran === 'peserta') {
        const gid = Number(b.gid) || 0, mentor = peta['mentor|g' + gid];
        if (!mentor) return gagal_('Nagari tujuan tidak ditemukan');
        if (Number(barisan[3]) !== gid) { barisan[3] = gid; barisan[4] = mentor.gn; naik = true; ubahInfo.g = gid; }
      }
      if (naik) barisan[6] = (Number(barisan[6]) || 1) + 1;
      s.getRange(baris, 1, 1, 10).setValues([barisan]);
      if (peran === 'peserta') {
        const dalamT = ro.doc.t.filter(function (x) { return String(x.id) === id; })[0];
        const tujuan = dalamT || (ro.doc.p[id] = ro.doc.p[id] || {});
        if (ubahInfo.n !== undefined) tujuan.n = ubahInfo.n;
        if (ubahInfo.g !== undefined) tujuan.g = ubahInfo.g;
        if (b.pt !== undefined) tujuan.pt = bersihTeks_(b.pt, 60);
        if (b.jk !== undefined) tujuan.jk = b.jk === 'P' ? 'P' : 'L';
        if (b.st !== undefined) tujuan.st = b.st === 'B' ? 'B' : 'L';
        if (ubahInfo.off !== undefined) { if (ubahInfo.off) tujuan.off = 1; else delete tujuan.off; }
        if (!dalamT && !Object.keys(tujuan).length) delete ro.doc.p[id];
        simpanDoc_(sd, 'config/roster', ro.doc, a.n, ro.cur);
      } else if (peran === 'mentor' && ubahInfo.n !== undefined) {
        ro.doc.m[String(akun.g)] = ubahInfo.n;
        simpanDoc_(sd, 'config/roster', ro.doc, a.n, ro.cur);
      }
      CacheService.getScriptCache().remove('akun');
      catat_(a, 'ubah akun', peran + ' ' + id + ' ' + JSON.stringify(ubahInfo));
      return { ok: true, roster: ro.doc };
    }
    return gagal_('Operasi tidak dikenal');
  } finally { lock.releaseLock(); }
}
// Editor dokumen mentah untuk panitia: daftar, baca, tulis, hapus, ambil banyak (cadangan), pulih banyak.
function dok_(a, b) {
  if (a.r !== 'panitia') return gagal_('Hanya panitia', { err: 'izin' });
  const op = String(b.op || '');
  const sah = function (k) { return /^[a-z]{2,8}\/[A-Za-z0-9_\-]{1,24}$/.test(k) && JENIS_OK[k.split('/')[0]]; };
  const sd = sheetData_();
  if (op === 'daftar') {
    const n = sd.getLastRow();
    if (n < 2) return { ok: true, rows: [] };
    const v = sd.getRange(2, 1, n - 1, 4).getValues(), pre = String(b.prefix || '');
    const rows = [];
    v.forEach(function (r) { const k = String(r[0]); if (k && k.indexOf(pre) === 0) rows.push({ key: k, by: String(r[2]), at: Number(r[3]) || 0 }); });
    return { ok: true, rows: rows.slice(0, 2500), total: rows.length };
  }
  if (op === 'baca') {
    const key = String(b.key || '');
    if (!sah(key)) return gagal_('Kunci dokumen tidak valid');
    const c = ambilDoc_(sd, key);
    if (!c.baris) return gagal_('Dokumen tidak ada');
    const row = sd.getRange(c.baris, 1, 1, 4).getValues()[0];
    return { ok: true, key: key, value: c.doc, by: String(row[2]), at: Number(row[3]) || 0 };
  }
  if (op === 'ambil') {
    const ks = Array.isArray(b.keys) ? b.keys.slice(0, 15) : [];
    const rows = [];
    ks.forEach(function (k) { k = String(k); if (!sah(k)) return; const c = ambilDoc_(sd, k); if (c.baris) rows.push({ key: k, value: c.doc }); });
    return { ok: true, rows: rows };
  }
  if (op === 'tulis' || op === 'hapus') {
    const key = String(b.key || '');
    if (!sah(key)) return gagal_('Kunci dokumen tidak valid');
    if (op === 'tulis' && b.value === undefined) return gagal_('Isi kosong');
    if (key === GALERI_KEY && !galeriBoleh_(a)) return gagal_('Galeri hanya bisa diubah akun Kapro, SC, dan Media Marketing', { err: 'izin' });
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const s2 = sheetData_();
      const at = simpanDoc_(s2, key, op === 'hapus' ? null : b.value, a.n + ' (panitia)');
      catat_(a, op === 'hapus' ? 'hapus dokumen' : 'tulis dokumen', key + (b.alasan ? ' | ' + bersihTeks_(b.alasan, 150) : ''));
      return { ok: true, at: at };
    } finally { lock.releaseLock(); }
  }
  if (op === 'pulih') {
    const rows = Array.isArray(b.rows) ? b.rows.slice(0, 15) : [];
    const lock = LockService.getScriptLock();
    lock.waitLock(25000);
    let n = 0;
    try {
      const s2 = sheetData_();
      rows.forEach(function (r) { const k = String(r && r.key || ''); if (!sah(k) || r.value === undefined) return; if (k === GALERI_KEY && !galeriBoleh_(a)) return; simpanDoc_(s2, k, r.value, a.n + ' (pulih)'); n++; });
    } finally { lock.releaseLock(); }
    catat_(a, 'pulihkan cadangan', n + ' dokumen');
    return { ok: true, n: n };
  }
  return gagal_('Operasi tidak dikenal');
}

// ---------- Galeri tayangan dari panitia (v15) ----------
// Foto dan video pendek (maks 25 MB) diunggah ke Drive, atau tautan YouTube / Google Drive untuk video panjang.
// Semua peserta dan mentor bisa melihat. Hanya akun panitia di GALERI_UPL yang bisa menambah, mengubah, dan menghapus.
const GALERI_UPL = ['kapro', 'sc', 'mediamarketing'];
const GALERI_KEY = 'config/gal';
const GALERI_MAKS = 25 * 1024 * 1024;
const GALERI_N = 150;
const GALERI_MIME = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm' };
function galeriBoleh_(a) { return !!a && a.r === 'panitia' && GALERI_UPL.indexOf(String(a.i)) >= 0; }
function ytId_(u) {
  const m = String(u).match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([A-Za-z0-9_\-]{11})(?![A-Za-z0-9_\-])/);
  return m ? m[1] : '';
}
function driveId_(u) {
  const m = String(u).match(/^https:\/\/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([A-Za-z0-9_\-]{20,})/);
  return m ? m[1] : '';
}
function galeri_(a, b) {
  if (!galeriBoleh_(a)) return gagal_('Hanya akun Kapro, SC, dan Media Marketing yang bisa mengelola galeri', { err: 'izin' });
  const op = String(b.op || '');
  const t = bersihTeks_(b.t, 120), k = bersihTeks_(b.k, 600);
  let baru = null, buang = null;
  if (op === 'up') {
    const mime = String(b.mime || ''), ext = GALERI_MIME[mime];
    if (!ext) return gagal_('Jenis berkas tidak diizinkan. Gunakan foto (JPG, PNG, WEBP, GIF) atau video (MP4, MOV, WEBM).');
    const data = String(b.data || '');
    if (!data || data.length * 0.75 > GALERI_MAKS + 4) return gagal_('Ukuran berkas maksimal 25 MB. Untuk video panjang, unggah ke YouTube (tidak publik) lalu tempel tautannya.');
    const bytes = Utilities.base64Decode(data);
    if (bytes.length > GALERI_MAKS) return gagal_('Ukuran berkas maksimal 25 MB');
    const lock0 = LockService.getScriptLock();
    lock0.waitLock(20000);
    let fid;
    try { fid = folderId_(['Galeri Tayangan']); } finally { lock0.releaseLock(); }
    const dasar = bersihNama_(t || String(b.name || 'tayangan').replace(/\.[A-Za-z0-9]{1,5}$/, '')) || 'tayangan';
    const file = DriveApp.getFolderById(fid).createFile(Utilities.newBlob(bytes, mime, dasar + '.' + ext));
    let bagi = true;
    try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { bagi = false; }
    baru = { j: mime.indexOf('video/') === 0 ? 'video' : 'foto', f: file.getId(), m: mime, s: bytes.length, up: 1, sh: bagi };
  } else if (op === 'link') {
    const u = String(b.u || '').trim();
    if (!/^https:\/\/[^\s]{8,500}$/.test(u)) return gagal_('Tautan harus diawali https://');
    const yt = ytId_(u), dr = driveId_(u);
    if (yt) baru = { j: 'yt', v: yt, u: u };
    else if (dr) baru = { j: 'drive', f: dr, u: u };
    else return gagal_('Tautan harus dari YouTube atau Google Drive (berkas, bukan folder).');
  } else if (op !== 'del' && op !== 'edit') return gagal_('Operasi tidak dikenal');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s = sheetData_();
    const cur = ambilDoc_(s, GALERI_KEY);
    const doc = cur.doc && Array.isArray(cur.doc.items) ? cur.doc : { items: [] };
    const id = String(b.id || '');
    if (baru) {
      if (doc.items.length >= GALERI_N) return gagal_('Galeri penuh (' + GALERI_N + ' tayangan). Hapus yang lama dulu.');
      baru.id = 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
      baru.t = t; baru.k = k; baru.by = a.n; baru.at = Date.now();
      doc.items.unshift(baru);
    } else {
      const i = doc.items.findIndex(function (x) { return x && x.id === id; });
      if (i < 0) return gagal_('Tayangan tidak ditemukan');
      if (op === 'del') { buang = doc.items[i]; doc.items.splice(i, 1); }
      else { doc.items[i].t = t; doc.items[i].k = k; doc.items[i].ed = a.n; }
    }
    const at = simpanDoc_(s, GALERI_KEY, doc, a.n, cur);
    catat_(a, 'galeri ' + op, (baru ? (baru.j + ' ' + (t || '')) : id).slice(0, 150));
    if (buang && buang.up && buang.f) { try { DriveApp.getFileById(buang.f).setTrashed(true); } catch (e) { /* sudah hilang */ } }
    doc.at = at;
    return { ok: true, at: at, value: doc, item: baru };
  } finally { lock.releaseLock(); }
}

// ---------- pintu masuk ----------
function doGet() { return out_({ ok: true, v: 2, ver: 'v15', pesan: 'Penyimpan Forum Surau aktif (v15). Aplikasi memakai POST.' }); }
function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (er) { return out_(gagal_('Permintaan tidak terbaca')); }
  try {
    const act = String(b.act || '');
    sinkronAkun_();
    sinkronPanitia_();
    if (act === 'hello') {
      // roster publik (nama, nagari, kampus: sudah tertanam di aplikasi) agar peserta susulan dan koreksi nama muncul di layar masuk
      let ros = null;
      try { ros = ambilRoster_(sheetData_()).doc; } catch (e) { ros = null; }
      return out_({ ok: true, v: 2, ver: 'v15', now: Date.now(), pan: daftarPanitiaPublik_(), ros: ros });
    }
    if (act === 'login') return out_(masuk_(b));
    const a = bacaToken_(b.token);
    if (!a) return out_(gagal_('Sesi habis, silakan masuk lagi', { err: 'auth' }));
    if (act === 'sync') return out_(sync_(a, b));
    if (act === 'put') return out_(put_(a, b));
    if (act === 'patch') return out_(patch_(a, b));
    if (act === 'upload') return out_(upload_(a, b));
    if (act === 'unfile') return out_(hapusBerkas_(a, b));
    if (act === 'galeri') return out_(galeri_(a, b));
    if (act === 'guide') {
      // satu aksi, isi mengikuti peran di token: mentor = Guidebook Mentor, peserta = Guidebook Peserta, panitia ditolak
      if (a.r === 'mentor') return out_({ ok: true, guide: GUIDE_TEKS, untuk: 'mentor' });
      if (a.r === 'peserta') return out_({ ok: true, guide: GUIDE_PESERTA_TEKS, untuk: 'peserta' });
      return out_(gagal_('Guidebook hanya untuk mentor dan peserta', { err: 'izin' }));
    }
    if (act === 'bacaan') return out_({ ok: true, bacaan: BACAAN });
    if (act === 'hadir') return out_(hadir_(a, b));
    if (act === 'prsbuka') return out_(prsBuka_(a, b, true));
    if (act === 'prstutup') return out_(prsBuka_(a, b, false));
    if (act === 'amy') return out_(amyau_(a, b));
    if (act === 'fis') return out_(fisik_(a, b));
    if (act === 'ptlist') return out_(daftarPt_(a));
    if (act === 'ptmulai') return out_(mulaiPt_(a, b));
    if (act === 'ptkirim') return out_(kirimPt_(a, b));
    if (act === 'akun') return out_(daftarAkun_(a));
    if (act === 'reset') return out_(reset_(a, b));
    if (act === 'kelola') return out_(kelola_(a, b));
    if (act === 'dok') return out_(dok_(a, b));
    if (act === 'logbaca') return out_(logBaca_(a));
    if (act === 'chpin') return out_(gantiPin_(a, b));
    return out_(gagal_('Aksi tidak dikenal'));
  } catch (er) {
    return out_(gagal_(String(er && er.message || er)));
  }
}

// Jalankan sekali dari editor bila Drive belum diizinkan (memunculkan layar izin Google).
function izinkanDrive() {
  DriveApp.getRootFolder();
  SpreadsheetApp.getActiveSpreadsheet();
}
