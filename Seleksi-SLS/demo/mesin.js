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
    lama.insertSheet('akun').rows = [['peran', 'id', 'nama', 'nagari', 'nama nagari', 'hash', 'versi', 'masuk', 'jumlah', 'aktif']].concat(akun.map(([r, i, n]) => [r, i, n, 0, '', api.hashPin_(r, i, 'DEMO2027'), 1, '', 0, 1]));
    api.siapkan();
    return { api, post, jam, acara, surat, masuk: (role, id) => post({ act: 'login', role, id, pin: 'DEMO2027' }).token };
  };
})();
