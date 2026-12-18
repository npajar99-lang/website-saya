// Simulator Google Apps Script: menjalankan Code.gs ASLI di Node dengan pengganti SpreadsheetApp, Drive, Cache, dll.
// Dipakai untuk menguji logika server dan sebagai server tiruan untuk uji tampilan.
const vm = require('vm'), fs = require('fs'), crypto = require('crypto'), http = require('http'), path = require('path');

function buatEnv(kodePath, opsi) {
  opsi = opsi || {};
  const sheets = {};
  const urutan = [];
  const log = { drive: [], waktu: [] };
  const num = /^-?\d+(\.\d+)?$/;
  class Range {
    constructor(sh, r, c, nr, nc) { this.sh = sh; this.r = r; this.c = c; this.nr = nr || 1; this.nc = nc || 1; }
    getValues() {
      const out = [];
      for (let i = 0; i < this.nr; i++) { const row = []; for (let j = 0; j < this.nc; j++) { const v = (this.sh.rows[this.r - 1 + i] || [])[this.c - 1 + j]; row.push(v === undefined ? '' : v); } out.push(row); }
      return out;
    }
    getValue() { return this.getValues()[0][0]; }
    setValues(v) {
      for (let i = 0; i < v.length; i++) {
        const R = this.r - 1 + i;
        while (this.sh.rows.length <= R) this.sh.rows.push([]);
        for (let j = 0; j < v[i].length; j++) {
          let x = v[i][j];
          if (typeof x === 'string') {
            if (x.length > 50000) throw new Error('Sel melebihi 50.000 karakter');
            if (num.test(x)) x = Number(x);          // Sheets mengubah teks angka menjadi angka
            else if (/^[=+\-@]/.test(x)) x = '#FORMULA:' + x; // atau menafsirkannya sebagai rumus
          }
          this.sh.rows[R][this.c - 1 + j] = x;
        }
      }
    }
    setValue(x) { this.setValues([[x]]); }
  }
  class Sheet {
    constructor(name) { this.name = name; this.rows = []; this.maxCols = 26; }
    appendRow(r) { this.rows.push(r.slice()); }
    getLastRow() { let n = this.rows.length; while (n > 0 && (this.rows[n - 1] || []).every(function (x) { return x === '' || x === undefined; })) n--; return n; }
    getRange(r, c, nr, nc) { return new Range(this, r, c, nr, nc); }
    getMaxColumns() { return this.maxCols; }
    insertColumnsAfter(a, n) { this.maxCols += n; }
    setFrozenRows() {}
  }
  const ss = {
    getSheetByName(n) { return sheets[n] || null; },
    insertSheet(n) { sheets[n] = new Sheet(n); urutan.push(n); return sheets[n]; }
  };
  const cacheMap = new Map();
  const cache = {
    get(k) { const e = cacheMap.get(k); if (!e) return null; if (e.t && e.t < Date.now()) { cacheMap.delete(k); return null; } return e.v; },
    put(k, v, s) { if (String(v).length > 100000) throw new Error('Cache terlalu besar'); cacheMap.set(k, { v: String(v), t: s ? Date.now() + s * 1000 : 0 }); },
    remove(k) { cacheMap.delete(k); }
  };
  const bt = function (buf) { return Array.from(buf).map(function (b) { return b > 127 ? b - 256 : b; }); };
  const tb = function (arr) { return Buffer.from(arr.map(function (b) { return (b + 256) % 256; })); };
  const kunci = function (x) { return typeof x === 'string' ? Buffer.from(x, 'utf8') : tb(x); };
  const Utilities = {
    DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
    computeDigest(alg, s) { return bt(crypto.createHash('sha256').update(kunci(s)).digest()); },
    computeHmacSha256Signature(s, k) { return bt(crypto.createHmac('sha256', kunci(k)).update(kunci(s)).digest()); },
    base64EncodeWebSafe(x) { return kunci(x).toString('base64').replace(/\+/g, '-').replace(/\//g, '_'); },
    base64DecodeWebSafe(s) { return bt(Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64')); },
    base64Decode(s) { return bt(Buffer.from(s, 'base64')); },
    newBlob(bytes, mime, name) { return { bytes: bytes, mime: mime, name: name, getDataAsString() { return tb(bytes).toString('utf8'); } }; },
    getUuid() { return crypto.randomUUID(); },
    sleep() {}
  };
  const props = {};
  const PropertiesService = { getScriptProperties() { return { getProperty(k) { return props[k] || null; }, setProperty(k, v) { props[k] = v; } }; } };
  const CacheService = { getScriptCache() { return cache; } };
  const LockService = { getScriptLock() { return { waitLock() { log.waktu.push('lock'); }, releaseLock() {} }; } };
  const ContentService = { MimeType: { JSON: 'json' }, createTextOutput(s) { return { s: s, setMimeType() { return this; }, getContent() { return this.s; } }; } };
  const SpreadsheetApp = { getActiveSpreadsheet() { return ss; } };
  const files = {}, folders = {};
  let idn = 1000;
  function mkFolder(nama, induk) {
    const id = 'FLD' + (idn++) + 'xxxxxxxxxx';
    const f = { id: id, nama: nama, induk: induk, anak: [], files: [], getId() { return id; }, createFolder(n) { const x = mkFolder(n, id); f.anak.push(x.id); return x; }, createFile(blob) { return mkFile(blob, id); } };
    folders[id] = f; return f;
  }
  function mkFile(blob, indukId) {
    const id = 'FIL' + (idn++) + 'abcdefghijkl';
    const fl = { id: id, nama: blob.name, mime: blob.mime, bytes: blob.bytes.length, induk: indukId, bagi: null, sampah: false, getId() { return id; }, setSharing(a, p) { if (opsi.tolakBagi) throw new Error('Kebijakan domain menolak berbagi'); fl.bagi = a + ':' + p; return fl; }, setTrashed(t) { fl.sampah = t; return fl; } };
    files[id] = fl; folders[indukId].files.push(id); log.drive.push(id);
    return fl;
  }
  const DriveApp = {
    Access: { ANYONE_WITH_LINK: 'ANYONE_WITH_LINK' }, Permission: { VIEW: 'VIEW' },
    createFolder(n) { return mkFolder(n, null); },
    getFolderById(id) { if (!folders[id]) throw new Error('Folder tidak ada'); return folders[id]; },
    getFileById(id) { if (!files[id]) throw new Error('Berkas tidak ada'); return files[id]; }
  };
  const clock = { fix: null };
  class FakeDate extends Date {
    constructor(...a) { if (a.length) super(...a); else super(clock.fix != null ? clock.fix : Date.now()); }
    static now() { return clock.fix != null ? clock.fix : Date.now(); }
  }
  const ctx = { Utilities, CacheService, LockService, ContentService, SpreadsheetApp, DriveApp, PropertiesService, console, Date: FakeDate, Math, JSON, Object, Array, String, Number, Error, Buffer };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(kodePath, 'utf8') + '\n;this.__doPost = doPost; this.__doGet = doGet;', ctx);
  return {
    sheets, files, folders, log, cacheMap, props, clock,
    post(obj) { const r = ctx.__doPost({ postData: { contents: typeof obj === 'string' ? obj : JSON.stringify(obj) } }); return JSON.parse(r.getContent()); },
    get() { return JSON.parse(ctx.__doGet({}).getContent()); }
  };
}

module.exports = { buatEnv };

if (require.main === module) {
  const kode = process.argv[2] || path.join(__dirname, 'Code.gs');
  const port = Number(process.argv[3] || 8780);
  const env = buatEnv(kode, { tolakBagi: process.env.TOLAK_BAGI === '1' });
  global.__env = env;
  if (process.env.FIX_NOW) env.clock.fix = Date.parse(process.env.FIX_NOW);
  http.createServer(function (req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', '*');
    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
    if (req.method === 'GET') { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(env.get())); return; }
    const parts = [];
    req.on('data', function (c) { parts.push(c); });
    req.on('end', function () {
      let o;
      try { o = env.post(Buffer.concat(parts).toString('utf8')); } catch (e) { o = { ok: false, error: 'galat server uji: ' + e.message }; }
      res.setHeader('Content-Type', 'application/json');
      setTimeout(function () { res.end(JSON.stringify(o)); }, Number(process.env.LATENSI || 0));
    });
  }).listen(port, function () { console.log('server uji di ' + port); });
}
