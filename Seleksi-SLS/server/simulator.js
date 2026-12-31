// Simulator ringkas Apps Script untuk uji di komputer (bukan Google asli).
// Meniru Sheets yang mengubah teks mirip tanggal/angka bila sel tidak diformat teks.
const vm = require('vm'), fs = require('fs'), crypto = require('crypto'), http = require('http'), path = require('path');
function buatSheet() {
  const s = { rows: [], fmt: {}, maks: 1000 };
  s.getMaxRows = () => s.maks;
  s.insertRowsAfter = (_, n) => { s.maks += n; };
  s.deleteRow = r => { s.rows.splice(r - 1, 1); };
  s.getLastRow = () => { let n = s.rows.length; while (n && (s.rows[n - 1] || []).every(v => v === '' || v === undefined)) n--; return n; };
  s.setFrozenRows = () => {};
  s.kolom = 26;
  s.getMaxColumns = () => s.kolom;
  s.insertColumnsAfter = (_, n) => { s.kolom += n; };
  s.clearContents = () => { s.rows = []; };
  s.autoResizeColumns = () => {};
  s.setColumnWidths = () => {};
  s.getRange = (r, c, nr = 1, nc = 1) => {
    if (r - 1 + nr > s.maks) throw new Error('range melewati batas baris');
    const tiap = f => { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) f(r - 1 + i, c - 1 + j, i, j); };
    return {
      setNumberFormats(m) { if (m.length !== nr || m[0].length !== nc) throw new Error('ukuran format salah'); tiap((y, x, i, j) => { s.fmt[y + ',' + x] = m[i][j]; }); },
      setFontWeight() {}, setBackground() {}, setFontColor() {},
      setNumberFormat(f) { tiap((y, x) => { s.fmt[y + ',' + x] = f; }); },
      setValues(v) { if (v.length !== nr || v[0].length !== nc) throw new Error('ukuran range salah'); tiap((y, x, i, j) => {
        let val = v[i][j];
        if (typeof val === 'string' && val[0] === "'") val = val.slice(1);
        else if (typeof val === 'string' && s.fmt[y + ',' + x] !== '@' && y > 0 && /^[\d.\-\/]+$/.test(val)) val = 'DIUBAH-SHEETS';
        (s.rows[y] = s.rows[y] || [])[x] = val; }); },
      clearContent() { tiap((y, x) => { if (s.rows[y]) s.rows[y][x] = ''; }); },
      getDisplayValues() { const o = []; for (let i = 0; i < nr; i++) { o.push([]); for (let j = 0; j < nc; j++) { const v = (s.rows[r - 1 + i] || [])[c - 1 + j]; o[i].push(v === undefined ? '' : String(v)); } } return o; }
    };
  };
  return s;
}
function buatSS() { const t = {}; return { tabs: t, getSheetByName: n => t[n] || null, insertSheet: n => (t[n] = buatSheet()) }; }
function buatEnv(kode, lama) {
  const ss = buatSS(), ssLama = buatSS(), cache = new Map(), clock = { fix: process.env.JAM_UJI ? Date.parse(process.env.JAM_UJI) : null };
  const a = ssLama.insertSheet('akun');
  a.rows = [['peran', 'id', 'nama', 'nagari', 'nama nagari', 'hash', 'versi', 'masuk', 'jumlah', 'aktif']].concat(lama.map(r => r.slice()));
  const bt = b => Array.from(b).map(x => x > 127 ? x - 256 : x), tb = x => typeof x === 'string' ? Buffer.from(x, 'utf8') : Buffer.from(x.map(y => (y + 256) % 256));
  const Utilities = {
    DigestAlgorithm: {}, Charset: {},
    computeDigest: (_, s) => bt(crypto.createHash('sha256').update(tb(s)).digest()),
    computeHmacSha256Signature: (s, k) => bt(crypto.createHmac('sha256', tb(k)).update(tb(s)).digest()),
    base64EncodeWebSafe: x => tb(x).toString('base64url'),
    base64DecodeWebSafe: s => bt(Buffer.from(s, 'base64url')),
    newBlob: (b, mime, nama) => ({ mime, nama, getDataAsString: () => tb(b).toString('utf8'), getBytes: () => bt(tb(b)) }),
    base64Decode: s => bt(Buffer.from(s, 'base64')),
    base64Encode: x => tb(x).toString('base64'),
    getUuid: () => crypto.randomUUID(), sleep() {}
  };
  const drive = { folder: new Map(), berkas: new Map() };
  const buatBerkas = blob => { const f = { id: '1f' + drive.berkas.size, blob, buang: false, getId: () => f.id, getBlob: () => f.blob, setTrashed: v => { f.buang = v; } }; drive.berkas.set(f.id, f); return f; };
  const DriveApp = {
    createFolder: () => { const f = { id: '1d' + drive.folder.size, getId: () => f.id, isTrashed: () => false, createFile: buatBerkas }; drive.folder.set(f.id, f); return f; },
    getFolderById: id => { if (!drive.folder.has(id)) throw new Error('folder tidak ada'); return drive.folder.get(id); },
    getFileById: id => { if (!drive.berkas.has(id)) throw new Error('berkas tidak ada'); return drive.berkas.get(id); }
  };
  class D extends Date { constructor(...x) { if (x.length) super(...x); else super(clock.fix ?? Date.now()); } static now() { return clock.fix ?? Date.now(); } }
  const prop = new Map(), push = { kiriman: [], kode: () => 201 };
  const PropertiesService = { getScriptProperties: () => ({ getProperty: k => prop.get(k) ?? null, setProperty: (k, v) => prop.set(k, v) }) };
  const UrlFetchApp = { fetchAll: list => list.map(q => { push.kiriman.push(q); const k = push.kode(q.url); return { getResponseCode: () => k }; }) };
  const pemicu = [], olah = new Map();
  const ScriptApp = { getProjectTriggers: () => pemicu.slice(), deleteTrigger: x => pemicu.splice(pemicu.indexOf(x), 1), newTrigger: f => ({ timeBased: () => ({ everyHours: n => ({ create: () => pemicu.push({ getHandlerFunction: () => f, n }) }), everyMinutes: n => ({ create: () => pemicu.push({ getHandlerFunction: () => f, menit: n }) }) }) }) };
  // kalender dan email tiruan: undangan dan surat dicatat, "rusak" meniru izin yang ditolak
  const google = { kal: new Map(), undangan: [], surat: [], rusak: false, suratRusak: false };
  const cekGoogle = () => { if (google.rusak) throw new Error('Tidak ada izin Kalender'); };
  const buatKal = nama => { const k = { id: 'kal' + google.kal.size + '@group', nama, acara: new Map(), getId: () => k.id, getEventById: i => { cekGoogle(); return k.acara.get(i) || null; },
    createEvent(judul, dari, sampai, o) { cekGoogle(); const e = { id: 'ev' + google.undangan.length + '@google.com', judul, dari: +dari, sampai: +sampai, tamu: o.guests.split(','), ket: o.description, tempat: o.location, getId: () => e.id, setDescription(v) { e.ket = v; }, setLocation(v) { e.tempat = v; }, setGuestsCanSeeGuests(v) { e.lihatTamu = v; }, setGuestsCanInviteOthers() {}, setGuestsCanModify() {}, deleteEvent() { cekGoogle(); k.acara.delete(e.id); } }; k.acara.set(e.id, e); if (o.sendInvites) google.undangan.push(e); return e; } }; google.kal.set(k.id, k); return k; };
  const CalendarApp = { getCalendarById: i => { cekGoogle(); return google.kal.get(i) || null; }, createCalendar: n => { cekGoogle(); return buatKal(n); } };
  const MailApp = { getRemainingDailyQuota: () => 100, sendEmail: o => { if (google.suratRusak) throw new Error('Kuota email habis'); google.surat.push(o); } };
  const ctx = {
    CalendarApp, MailApp,
    ScriptApp,
    PropertiesService, UrlFetchApp,
    Utilities, DriveApp, Date: D, console: { log() {} },
    SpreadsheetApp: { getActiveSpreadsheet: () => ss, openById: id => olah.get(id) || ssLama, create: nama => {
      const x = buatSS(), id = 'olah' + olah.size; x.tabs.Sheet1 = buatSheet(); x.nama = nama; olah.set(id, x);
      x.getId = () => id; x.getUrl = () => 'https://docs.google.com/spreadsheets/d/' + id;
      x.getSheets = () => Object.keys(x.tabs).map(n => Object.assign(x.tabs[n], { getName: () => n }));
      x.deleteSheet = s => { delete x.tabs[s.getName()]; };
      return x; } },
    CacheService: { getScriptCache: () => ({ get: k => cache.get(k) ?? null, put: (k, v) => cache.set(k, v), remove: k => cache.delete(k) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: {}, createTextOutput: s => ({ s, setMimeType() { return this; } }) }
  };
  vm.createContext(ctx);
  // Formulir uji: contoh rekaan di repo, atau berkas asli lewat variabel FORMULIR_UJI.
  const formulir = fs.readFileSync(process.env.FORMULIR_UJI || path.join(__dirname, 'formulir.contoh.json'), 'utf8');
  const sumber = fs.readFileSync(kode, 'utf8').replace(/\/\*FORMULIR\*\/[\s\S]*?\/\*AKHIR\*\//, () => formulir)
    .replace(/\/\*NOT\*\/[\s\S]*?\/\*AKHIR_NOT\*\//, () => fs.readFileSync(process.env.NOTULENSI_UJI || path.join(__dirname, 'notulensi.contoh.json'), 'utf8'))
    .replace('aktif: true, bisa: {} }', process.env.JAM_KOSONG ? 'aktif: true, bisa: {} }' : "aktif: true, siap: 'uji', bisa: semuaJamUji_() }") // bawaan uji: semua jam bisa
    .replace('/*KUNCI*/{}', () => '/*KUNCI*/' + (process.env.KUNCI_UJI ? fs.readFileSync(process.env.KUNCI_UJI, 'utf8') : process.env.FORMULIR_UJI ? '{}' : '{"asesmen":{"q1":1}}')) // kunci contoh, atau berkas asli lewat KUNCI_UJI
    .replace('/*PT*/{}', '{"m1":"Universitas Contoh"}');
  vm.runInContext(sumber + '\nfunction semuaJamUji_() { const o = {}; for (let d = Date.UTC(2026, 11, 20); d < Date.UTC(2027, 1, 1); d += 864e5) o[new Date(d).toISOString().slice(0, 10)] = SLOT_JAM; return o; }\n;this.api={doPost,doGet,siapkan,formHarian_,siap_,papanSemua_,hashPin_,ingatkanAmalan,pasangOlahData,perbaruiOlahData,ingatkanWawancara,SHEET_FS};', ctx);
  return { google, olah, ss, drive, clock, cache, prop, push, pemicu, api: ctx.api, post: o => JSON.parse(ctx.api.doPost({ postData: { contents: JSON.stringify(o) } }).s) };
}
// Data rekaan: semua PIN uji = UJICOBA1
function akunRekaan(env) {
  const h = (r, i) => env.api.hashPin_(r, i, 'UJICOBA1');
  const orang = [['panitia', 'kapro', 'Kapro'], ['panitia', 'sc', 'SC'], ['panitia', 'medik', 'Medik'], ['panitia', 'msdm', 'MSDM'], ['panitia', 'logistik', 'Logistik'], ['panitia', 'mediamarketing', 'Media Marketing'], ['peserta', 'm1', 'Ani Contoh'], ['peserta', 'm2', 'Budi Contoh'], ['peserta', 'm3', 'Citra Contoh'], ['peserta', 'm4', 'Dodi Kembar'], ['peserta', 'm5', 'Dodi Kembar'], ['mentor', 'g1', 'Mentor Contoh']];
  return orang.map(([r, i, n]) => [r, i, n, 0, '', h(r, i), 1, '', 0, 1]);
}
function envUji(kode) {
  const sementara = buatEnv(kode, []);
  return buatEnv(kode, akunRekaan(sementara));
}
module.exports = { buatEnv, envUji };
if (require.main === module) {
  const env = envUji(path.join(__dirname, 'Code.tpl.gs'));
  env.api.siapkan();
  const web = path.join(__dirname, '..', 'web'), jenis = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
  http.createServer((q, res) => {
    if (q.method === 'POST') { const p = []; q.on('data', c => p.push(c)); q.on('end', () => res.end(JSON.stringify(env.post(JSON.parse(Buffer.concat(p)))))); return; }
    let f = q.url.split('?')[0]; if (f === '/') f = '/index.html';
    if (f === '/config.js') { res.setHeader('Content-Type', 'text/javascript'); return res.end("window.SELEKSI_API='/api'"); }
    const file = path.join(web, path.normalize(decodeURIComponent(f)));
    if (!file.startsWith(web) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.statusCode = 404; return res.end(); }
    res.setHeader('Content-Type', jenis[path.extname(file)] || 'application/octet-stream'); res.end(fs.readFileSync(file));
  }).listen(Number(process.argv[2] || 8799));
}
