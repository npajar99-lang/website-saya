// Menyusun web/demo/ dari web/index.html, server/Code.tpl.gs, dan berkas di folder ini. Pakai: node demo/buat.js
const fs = require('fs'), path = require('path'), akar = path.join(__dirname, '..'), baca = f => fs.readFileSync(path.join(akar, f), 'utf8'), tuju = path.join(akar, 'web', 'demo');
const pw = [['Nur Aini (contoh)', 'P'], ['Laila Sari (contoh)', 'P'], ['Arif Rahman (contoh)', 'L'], ['Bayu Putra (contoh)', 'L']].map(([nama, jk], i) => ({ id: 'pw' + (i + 1), nama, jk, tautan: 'https://meet.google.com/demo-contoh-' + (i + 1), wa: '62000000000' + (i + 1), email: `pewawancara${i + 1}@contoh.id`, aktif: true, bisa: {} }));
const jk = {}, pt = {}; for (let i = 1; i <= 12; i++) { jk['d' + i] = i <= 7 ? 'P' : 'L'; pt['d' + i] = i % 2 ? 'Universitas Contoh' : 'Politeknik Contoh'; }
let kode = baca('server/Code.tpl.gs').replace(/^\s*\/\/.*$/gm, '');
for (const [a, b, isi] of [['PW', 'AKHIR_PW', pw], ['JK', 'AKHIR_JK', jk], ['NOT', 'AKHIR_NOT', JSON.parse(baca('demo/notulensi.json'))], ['PT', 'AKHIR_PT', pt]]) kode = kode.replace(new RegExp(`/\\*${a}\\*/[\\s\\S]*?/\\*${b}\\*/`), () => JSON.stringify(isi));
kode = kode.replace(/\/\*FORMULIR\*\/[\s\S]*?\/\*AKHIR\*\//, () => '(window.DEMO_FORMULIR || [])');
fs.mkdirSync(tuju, { recursive: true });
const nama = [...new Set(kode.match(/\b(Utilities|SpreadsheetApp|DriveApp|CacheService|LockService|PropertiesService|ScriptApp|UrlFetchApp|CalendarApp|MailApp|ContentService)\b/g))];
fs.writeFileSync(path.join(tuju, 'server.js'), `/* Dibuat oleh demo/buat.js, jangan diubah di sini. */\n${baca('demo/mesin.js')}\nfunction kodeServerDemo(g) {\nconst { Date, console, ${nama.join(', ')} } = g;\n${kode}\nreturn { doPost, siapkan, hashPin_, ingatkanWawancara };\n}\n`);
fs.writeFileSync(path.join(tuju, 'demo.js'), baca('demo/demo.js')); fs.writeFileSync(path.join(tuju, 'demo.css'), baca('demo/demo.css'));
const v = /\?v=(\d+)/.exec(baca('web/index.html'))[1];
// penyimpanan browser dipisah supaya tidak menyentuh sesi masuk web asli
const awal = `<base href="../">\n<script>(() => { const m = new Map(), t = { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, key: i => [...m.keys()][i] ?? null, get length() { return m.size; } }; for (const n of ['localStorage', 'sessionStorage']) Object.defineProperty(window, n, { value: t, configurable: true }); if (location.hash) history.replaceState(null, '', location.pathname); })();</script>`;
// asesmen.html: demo pengerjaan assessment dengan soal contoh; batas waktu dan pengamannya sama dengan aslinya
let nq = 0; const soal = JSON.parse(baca('demo/soal-contoh.json')).map(q => q.t === 'bagian' ? q : { ...q, id: 'q' + ++nq, w: q.t !== 'paragraf' });
const uji = [{ id: 'asesmen', nama: 'Assessment Test', sehat: false, buka: false, sekali: true, menit: 120, maksKeluar: 3, info: `Demo ini berisi ${nq} soal contoh. Waktu dan pengamannya sama dengan assessment asli: 120 menit, sekali kerja, dan pada kali ketiga keluar halaman jawaban terkirim otomatis.`, butir: soal }];
fs.writeFileSync(path.join(tuju, 'asesmen.js'), `window.DEMO_FORMULIR = ${JSON.stringify(uji)};\n`); fs.writeFileSync(path.join(tuju, 'asesmen-demo.js'), baca('demo/asesmen.js'));
const halaman = (berkas, judul, skrip) => fs.writeFileSync(path.join(tuju, berkas), baca('web/index.html')
  .replace(/<script>if \(location\.hostname[^\n]*\n/, () => awal + '\n').replace('<title>', `<title>${judul}: `).replace(/<link rel="manifest"[^\n]*\n/, '')
  .replace('</head>', `<link rel="stylesheet" href="demo/demo.css?v=${v}">\n</head>`)
  .replace('<script src="config.js"></script>', '').replace('</body>', `${skrip.map(x => `<script src="demo/${x}?v=${v}"></script>\n`).join('')}</body>`));
halaman('index.html', 'Demo', ['server.js', 'demo.js']);
halaman('asesmen.html', 'Demo Assessment', ['asesmen.js', 'server.js', 'asesmen-demo.js']);
console.log('web/demo siap');
