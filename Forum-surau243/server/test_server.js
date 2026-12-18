const { buatEnv } = require('./harness.js');
const fs = require('fs'), path = require('path');
const sec = JSON.parse(fs.readFileSync(path.join(__dirname, 'secret.json')));
const D = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data.json')));
let gagal = 0, lulus = 0;
function cek(nama, kond, info) { if (kond) { lulus++; } else { gagal++; console.log('GAGAL:', nama, info === undefined ? '' : JSON.stringify(info).slice(0, 300)); } }

const env = buatEnv(path.join(__dirname, 'Code.gs'));
const P = function (o) { return env.post(o); };
const g1 = D.groups[0], g2 = D.groups[1];
const m1 = g1.mentees[0], m2 = g1.mentees[1], mB = g2.mentees[0];
const pin = function (r, i) { return sec.pin[r + '|' + i]; };

// 1. kesehatan dan PIN
cek('hello', P({ act: 'hello' }).ok === true);
cek('get tak membocorkan data', env.get().ok === true && !('rows' in env.get()));
let r = P({ act: 'login', role: 'peserta', id: m1.id, pin: 'SALAH123' });
cek('PIN salah ditolak', r.ok === false && /Sisa percobaan: 4/.test(r.error), r);
r = P({ act: 'login', role: 'peserta', id: 'm99999', pin: 'x' });
cek('akun tak ada', r.ok === false);
for (let i = 0; i < 4; i++) P({ act: 'login', role: 'peserta', id: m1.id, pin: 'SALAH' + i });
r = P({ act: 'login', role: 'peserta', id: m1.id, pin: pin('peserta', m1.id) });
cek('terkunci setelah 5 salah, PIN benar pun ditolak', r.ok === false && r.kunci === true, r);
env.cacheMap.delete('gagal|peserta|' + m1.id);
r = P({ act: 'login', role: 'peserta', id: m1.id, pin: pin('peserta', m1.id).toLowerCase().replace(/(....)(....)/, '$1-$2') });
cek('PIN benar (huruf kecil dan strip) diterima', r.ok === true && r.me.id === m1.id && r.me.gid === g1.id && r.token, r);
const tP1 = r.token;
const tP2 = P({ act: 'login', role: 'peserta', id: m2.id, pin: pin('peserta', m2.id) }).token;
const tPB = P({ act: 'login', role: 'peserta', id: mB.id, pin: pin('peserta', mB.id) }).token;

// 1b. Sheet "akun" lama (hash mentor dan nama/nagari basi) disamakan sekali oleh sinkronAkun_ saat versi baru berjalan
{
  const e = buatEnv(path.join(__dirname, 'Code.gs'));
  e.post({ act: 'login', role: 'peserta', id: m1.id, pin: 'x' });            // membuat sheet akun
  const sh = e.sheets['akun'], gmen = D.groups[14], gA = D.groups[3], mm = gA.mentees[0];
  for (let i = 1; i < sh.rows.length; i++) {
    const row = sh.rows[i];
    if (row[0] === 'mentor') { row[5] = 'hash-basi-' + row[1]; }
    if (row[0] === 'peserta' && row[1] === mm.id) { row[2] = 'Nama Lama'; row[3] = 99; row[4] = 'Basi'; row[5] = 'tetap-hash-ganti'; }
  }
  e.props['akun_sinkron'] = null; e.cacheMap.clear();                        // seperti Sheet nyata yang diisi versi lama
  let ok = 0, rusak = [];
  D.groups.forEach(function (g) { const rr = e.post({ act: 'login', role: 'mentor', id: 'g' + g.id, pin: pin('mentor', 'g' + g.id) }); if (rr.ok && rr.me.nama === g.mentor && rr.me.gid === g.id) ok++; else rusak.push(g.id); });
  cek('sinkron: 18 mentor bisa masuk dgn PIN daftar baru dan nama/nagari benar', ok === D.groups.length, rusak);
  const pr = e.post({ act: 'login', role: 'peserta', id: mm.id, pin: pin('peserta', mm.id) });
  cek('sinkron: PIN peserta yang sudah diganti tidak ditimpa', pr.ok === false);
  const sh2 = e.sheets['akun'], row = sh2.rows.find(function (x) { return x[0] === 'peserta' && x[1] === mm.id; });
  cek('sinkron: nama dan nagari peserta diperbarui', row[2] === mm.n && Number(row[3]) === gA.id && row[4] === gA.name, row);
  const tok = e.post({ act: 'login', role: 'panitia', id: 'kapro', pin: pin('panitia', 'kapro') }).token;
  const rs = e.post({ act: 'reset', token: tok, role: 'mentor', id: 'g15' });
  const lg = e.post({ act: 'login', role: 'mentor', id: 'g15', pin: rs.pin });
  cek('sinkron: reset PIN lalu masuk berhasil', rs.ok && lg.ok && lg.me.nama === gmen.mentor, lg);
  e.cacheMap.clear();
  const lg2 = e.post({ act: 'login', role: 'mentor', id: 'g15', pin: rs.pin });
  cek('sinkron: sinkron tidak berjalan dua kali (PIN reset bertahan)', lg2.ok === true, lg2);
}
const tM1 = P({ act: 'login', role: 'mentor', id: 'g' + g1.id, pin: pin('mentor', 'g' + g1.id) }).token;
const tM2 = P({ act: 'login', role: 'mentor', id: 'g' + g2.id, pin: pin('mentor', 'g' + g2.id) }).token;
const tAd = P({ act: 'login', role: 'panitia', id: 'kapro', pin: pin('panitia', 'kapro') }).token;
cek('semua token terbit', tP1 && tP2 && tPB && tM1 && tM2 && tAd);
cek('PIN peserta tak berlaku sebagai mentor', P({ act: 'login', role: 'mentor', id: 'g' + g1.id, pin: pin('peserta', m1.id) }).ok === false);

// 2. token
cek('tanpa token ditolak', P({ act: 'sync', q: [['config/', 0]] }).err === 'auth');
cek('token palsu ditolak', P({ act: 'sync', token: 'abc.def', q: [['config/', 0]] }).err === 'auth');
const bag = tP1.split('.'); const rusak = Buffer.from(JSON.stringify({ r: 'panitia', i: 'kapro', v: 1, e: Date.now() + 1e9 })).toString('base64').replace(/\+/g, '-').replace(/\//g, '_');
cek('token dipalsukan jadi panitia ditolak', P({ act: 'sync', token: rusak + '.' + bag[1], q: [['config/', 0]] }).err === 'auth');

// 3. peserta menulis
r = P({ act: 'patch', token: tP1, key: 'ws/' + m1.id, patch: { 'r1.judul': 'Judul A', 'r1.p1': 'poin satu' }, sum: { r1: [2, 7] } });
cek('peserta menulis dokumennya sendiri', r.ok && r.value.f['r1.judul'] === 'Judul A', r);
r = P({ act: 'patch', token: tP1, key: 'ws/' + m2.id, patch: { x: 'a' } });
cek('peserta tak boleh menulis dokumen peserta lain', r.ok === false && r.err === 'izin', r);
r = P({ act: 'patch', token: tP1, key: 'rv/' + m1.id, patch: { r1: { s: 'ok', n: 'bagus' } } });
cek('peserta tak boleh menulis catatan mentor', r.ok === false, r);
r = P({ act: 'put', token: tP1, key: 'nilai/' + m1.id, value: { x: 1 } });
cek('peserta tak boleh menulis nilai', r.ok === false, r);
r = P({ act: 'put', token: tP1, key: 'config/main', value: { x: 1 } });
cek('peserta tak boleh ubah config', r.ok === false, r);
r = P({ act: 'patch', token: tP1, key: 'pk/' + g1.id, patch: { 'a2.masalah': 'Sampah' } });
cek('peserta menulis proyek nagarinya', r.ok, r);
r = P({ act: 'patch', token: tP1, key: 'pk/' + g2.id, patch: { 'a2.masalah': 'x' } });
cek('peserta tak boleh menulis proyek nagari lain', r.ok === false, r);
r = P({ act: 'patch', token: tP2, key: 'pk/' + g1.id, patch: { 'a2.alasan': 'teman satu nagari' } });
r = P({ act: 'sync', token: tP2, q: [['pk/' + g1.id, 0]] });
cek('penggabungan per isian: dua teman menulis bagian berbeda', r.rows.length === 1 && r.rows[0].value.f['a2.masalah'] === 'Sampah' && r.rows[0].value.f['a2.alasan'] === 'teman satu nagari', r);
r = P({ act: 'patch', token: tP1, key: 'ws/' + m1.id, patch: { 'bad key!': 'x' } });
cek('nama isian tak valid ditolak', r.ok === false, r);
r = P({ act: 'patch', token: tP1, key: 'ws/' + m1.id, patch: { f1: { id: 'abcdefghijkl', u: 'https://evil.example/x' } } });
cek('tautan berkas palsu ditolak', r.ok === false, r);

// 4. membaca: isolasi
r = P({ act: 'sync', token: tP2, q: [['ws/', 0], ['ws/' + m1.id, 0], ['nilai/', 0], ['sum/', 0], ['pk/' + g1.id, 0]] });
cek('peserta lain tak melihat ws peserta lain, nilai, atau sum', r.rows.every(function (x) { return x.key === 'pk/' + g1.id; }), r.rows.map(function (x) { return x.key; }));
P({ act: 'put', token: tM1, key: 'nilai/' + m1.id, value: { ms: ['h', null] } });
P({ act: 'put', token: tM1, key: 'kelompok/' + g1.id, value: { ps: 'proses' } });
r = P({ act: 'put', token: tM1, key: 'nilai/' + mB.id, value: { ms: ['h', null] } });
cek('mentor tak boleh menulis nilai nagari lain', r.ok === false, r);
r = P({ act: 'put', token: tAd, key: 'config/main', value: { wA: 25 } });
cek('panitia boleh ubah config', r.ok, r);
r = P({ act: 'put', token: tM1, key: 'config/main', value: { wA: 99 } });
cek('mentor tak boleh ubah config', r.ok === false, r);
r = P({ act: 'sync', token: tM1, q: [['nilai/', 0], ['kelompok/', 0], ['config/', 0], ['sum/', 0], ['ws/', 0], ['pk/', 0], ['rv/', 0]] });
const ks = r.rows.map(function (x) { return x.key; }).sort();
cek('mentor melihat data nagarinya saja', ks.join() === ['config/main', 'kelompok/' + g1.id, 'nilai/' + m1.id, 'pk/' + g1.id, 'sum/' + m1.id, 'ws/' + m1.id].sort().join(), ks);
r = P({ act: 'sync', token: tM2, q: [['nilai/', 0], ['ws/', 0], ['pk/', 0], ['sum/', 0], ['kelompok/', 0]] });
cek('mentor nagari lain tak melihat data nagari 1', r.rows.length === 0, r.rows.map(function (x) { return x.key; }));
r = P({ act: 'patch', token: tM1, key: 'rv/' + m1.id, patch: { r1: { s: 'rev', n: 'tambahkan poin' } } });
cek('mentor memberi catatan, nama dicap server', r.ok && r.value.f.r1.by === g1.mentor, r);
r = P({ act: 'patch', token: tM2, key: 'rv/' + m1.id, patch: { r1: { s: 'ok' } } });
cek('mentor nagari lain tak boleh beri catatan', r.ok === false, r);
r = P({ act: 'sync', token: tP1, q: [['rv/' + m1.id, 0], ['rv/g' + g1.id, 0]] });
cek('peserta membaca catatan mentor untuk dirinya', r.rows.length === 1 && r.rows[0].value.f.r1.n === 'tambahkan poin', r);
r = P({ act: 'sync', token: tP2, q: [['rv/' + m1.id, 0]] });
cek('peserta lain tak membaca catatan temannya', r.rows.length === 0, r);
r = P({ act: 'sync', token: tAd, q: [['nilai/', 0], ['ws/', 0], ['sum/', 0], ['pk/', 0], ['rv/', 0], ['kelompok/', 0], ['config/', 0]] });
cek('panitia melihat semuanya', r.rows.length >= 7, r.rows.length);

// 5. sinkron bertahap + pintasan lc
const t0 = Date.now() - 5;
r = P({ act: 'sync', token: tAd, q: [['ws/', Date.now() + 100000]] });
cek('pintasan: tak ada perubahan setelah since', r.rows.length === 0);
const at0 = P({ act: 'patch', token: tP1, key: 'ws/' + m1.id, patch: { 'r1.p2': 'dua' } }).at;
r = P({ act: 'sync', token: tAd, q: [['ws/' + m1.id, at0 - 1]] });
cek('perubahan terbaru terambil', r.rows.length === 1 && r.rows[0].value.f['r1.p2'] === 'dua', r);
r = P({ act: 'sync', token: tAd, q: [['ws/' + m1.id, at0]] });
cek('tidak diambil dua kali', r.rows.length === 0, r);
r = P({ act: 'patch', token: tP1, key: 'ws/' + m1.id, patch: { 'r1.p2': null } });
cek('isian dihapus dengan null', r.ok && !('r1.p2' in r.value.f), r);

// 6. teks panjang dipecah, emoji, angka, rumus
const panjang = '😀'.repeat(30000) + 'x';
let big = {};
for (let i = 0; i < 4; i++) big['r' + i] = ('0'.repeat(20000) + '12345 =SUM(A1) -5 ' + 'é'.repeat(5000)).slice(0, 20000);
r = P({ act: 'patch', token: tP1, key: 'ws/' + m1.id, patch: big });
cek('dokumen 80.000 karakter tersimpan', r.ok, r);
r = P({ act: 'patch', token: tP1, key: 'ws/' + m1.id, patch: { emoji: panjang.slice(0, 20000) } });
r = P({ act: 'sync', token: tP1, q: [['ws/' + m1.id, 0]] });
const f = r.rows[0].value.f;
cek('isi panjang kembali utuh', f.r0 === big.r0 && f.r3 === big.r3, Object.keys(f));
cek('emoji tidak rusak di batas sel', f.emoji === panjang.slice(0, 20000));
const rowSheet = env.sheets.data.rows.find(function (x) { return x[0] === 'ws/' + m1.id; });
cek('dipecah ke lebih dari satu sel', rowSheet[4] !== '' && rowSheet[4] !== undefined, rowSheet.map(function (x) { return String(x).length; }));
const sangat = {}; for (let i = 0; i < 25; i++) sangat['z' + i] = 'a'.repeat(20000);
r = P({ act: 'patch', token: tP2, key: 'ws/' + m2.id, patch: sangat });
cek('batas besar dokumen ditolak rapi', r.ok === false && /terlalu/i.test(r.error), r);

// 7. berkas
const pdf = Buffer.from('%PDF-1.4 percobaan').toString('base64');
r = P({ act: 'upload', token: tP1, key: 'ws/' + m1.id, field: 'r1.file', name: 'Resume saya.pdf', mime: 'application/pdf', data: pdf });
cek('unggah PDF', r.ok && r.file.u.startsWith('https://drive.google.com/file/d/') && r.value.f['r1.file'].id === r.file.id, r);
const fid1 = r.file.id;
cek('berkas dibagikan lewat tautan', env.files[fid1].bagi === 'ANYONE_WITH_LINK:VIEW');
const fol = env.folders[env.files[fid1].induk];
cek('folder per peserta di bawah nagari', /^\d+ [a-z]/i.test(fol.nama) || fol.nama.startsWith(m1.id), fol.nama);
r = P({ act: 'upload', token: tP1, key: 'ws/' + m1.id, field: 'r1.file', name: 'revisi.pdf', mime: 'application/pdf', data: pdf });
cek('berkas lama dibuang ke sampah saat diganti', r.ok && env.files[fid1].sampah === true && env.files[r.file.id].sampah === false, r);
const fid2 = r.file.id;
r = P({ act: 'upload', token: tP1, key: 'ws/' + m1.id, field: 'x', name: 'a.exe', mime: 'application/x-msdownload', data: pdf });
cek('jenis berkas berbahaya ditolak', r.ok === false, r);
r = P({ act: 'upload', token: tP1, key: 'ws/' + m2.id, field: 'x', name: 'a.pdf', mime: 'application/pdf', data: pdf });
cek('tak boleh unggah ke dokumen orang lain', r.ok === false, r);
r = P({ act: 'upload', token: tM1, key: 'ws/' + m1.id, field: 'x', name: 'a.pdf', mime: 'application/pdf', data: pdf });
cek('mentor tak boleh unggah ke worksheet peserta', r.ok === false, r);
r = P({ act: 'upload', token: tP1, key: 'ws/' + m1.id, field: 'besar', name: 'b.pdf', mime: 'application/pdf', data: Buffer.alloc(11 * 1024 * 1024).toString('base64') });
cek('berkas 11 MB ditolak', r.ok === false && /10 MB/.test(r.error), r.error);
r = P({ act: 'upload', token: tP2, key: 'pk/' + g1.id, field: 'b3.file', name: 'fishbone.png', mime: 'image/png', data: pdf });
cek('unggah lampiran proyek kelompok', r.ok, r);
cek('folder proyek kelompok', env.folders[env.files[r.file.id].induk].nama === 'Proyek Kelompok');
r = P({ act: 'unfile', token: tP1, key: 'ws/' + m1.id, field: 'r1.file' });
cek('hapus berkas', r.ok && !r.value.f['r1.file'] && env.files[fid2].sampah === true, r);

// 8. panitia: akun dan reset
r = P({ act: 'akun', token: tP1 });
cek('peserta tak boleh lihat daftar akun', r.ok === false, r);
r = P({ act: 'akun', token: tAd });
cek('panitia lihat daftar akun tanpa hash', r.ok && r.akun.length === 233 && !JSON.stringify(r.akun).includes('hash') && r.akun.find(function (x) { return x.id === m1.id; }).jml >= 1, r.akun && r.akun.length);
r = P({ act: 'reset', token: tP1, role: 'peserta', id: m2.id });
cek('peserta tak boleh reset PIN', r.ok === false, r);
r = P({ act: 'reset', token: tAd, role: 'peserta', id: m1.id });
cek('panitia reset PIN', r.ok && /^[A-Z0-9]{8}$/.test(r.pin), r);
const pinBaru = r.pin;
cek('token lama peserta mati setelah reset', P({ act: 'sync', token: tP1, q: [['config/', 0]] }).err === 'auth');
cek('PIN lama tak berlaku', P({ act: 'login', role: 'peserta', id: m1.id, pin: pin('peserta', m1.id) }).ok === false);
r = P({ act: 'login', role: 'peserta', id: m1.id, pin: pinBaru });
cek('PIN baru berlaku', r.ok, r);
const tN = r.token;
r = P({ act: 'chpin', token: tN, lama: 'SALAHSALAH', baru: 'KataSandiBaru9' });
cek('ganti PIN butuh PIN lama', r.ok === false, r);
r = P({ act: 'chpin', token: tN, lama: pinBaru, baru: 'abc' });
cek('PIN baru minimal 8', r.ok === false, r);
r = P({ act: 'chpin', token: tN, lama: pinBaru, baru: 'KataSandiBaru9' });
cek('peserta TIDAK bisa ganti PIN sendiri (v14)', r.ok === false && r.err === 'izin', r);
cek('PIN hasil reset panitia tetap berlaku', P({ act: 'login', role: 'peserta', id: m1.id, pin: pinBaru }).ok === true);
cek('PIN buatan sendiri tidak pernah berlaku', P({ act: 'login', role: 'peserta', id: m1.id, pin: 'katasandibaru9' }).ok === false);

// 9. hash PIN tak bocor lewat sync
r = P({ act: 'sync', token: tAd, q: [['akun/', 0], ['ws/', 0]] });
cek('tak ada hash di respons sync', !JSON.stringify(r).includes(sec.salt));

// 10. data lama (format sebelum pemecahan) tetap terbaca
env.sheets.data.rows.push(['nilai/m77', JSON.stringify({ ms: ['p', null] }), 'Lama', 1700000000000]);
P({ act: 'put', token: tAd, key: 'tes/v1', value: { x: 1 } });
r = P({ act: 'sync', token: tAd, q: [['nilai/m77', 0]] });
cek('baris format lama terbaca', r.rows.length === 1 && r.rows[0].value.ms[0] === 'p', r);


// ---- Guidebook: mentor melihat Guidebook Mentor, peserta melihat Guidebook Peserta, panitia dan penyusup ditolak
{
  const tk = function (r, i) { const t = P({ act: 'login', role: r, id: i, pin: pin(r, i) }).token; cek('token ' + r + ' ' + i + ' ada', !!t); return t; };
  const mp = D.groups[3].mentees[2];   // peserta lain, belum pernah salah PIN
  let r = P({ act: 'guide', token: tk('peserta', mp.id) });
  cek('peserta dapat Guidebook Peserta', r.ok === true && r.untuk === 'peserta', r.err || r.untuk);
  const gp = r.ok ? JSON.parse(r.guide) : { ch: [], s: [] };
  cek('isi Guidebook Peserta benar (5 bab, memuat amalan yaumi)', gp.ch.length === 5 && gp.s.some(function (x) { return x.id === 'amalan'; }), gp.ch);
  cek('peserta TIDAK menerima teks Guidebook Mentor', !/Panduan Mentoring|Briefing panitia|Pegangan Mentoring/.test(r.guide || ''), 'bocor');
  r = P({ act: 'guide', token: 'palsu' });
  cek('token palsu ditolak guidebook', r.ok === false && !r.guide, r);
  r = P({ act: 'guide' });
  cek('tanpa token ditolak guidebook', r.ok === false && !r.guide, r);
  r = P({ act: 'guide', token: tk('mentor', 'g' + g1.id) });
  cek('mentor dapat Guidebook Mentor', r.ok === true && r.untuk === 'mentor' && JSON.parse(r.guide).ch.length === 8, r.err || r.untuk);
  cek('mentor TIDAK menerima teks Guidebook Peserta', !/Amalan Yaumi|Kontrak Belajar/.test(r.guide || ''), 'bocor');
  r = P({ act: 'guide', token: tk('panitia', 'kapro') });
  cek('panitia ditolak guidebook', r.ok === false && !r.guide && r.err === 'izin', r);
}

// ---- v13: Amyau, pembiasaan fisik, posttest
{
  const e = buatEnv(path.join(__dirname, 'Code.gs'));
  const L = function (r, i) { return e.post({ act: 'login', role: r, id: i, pin: pin(r, i) }).token; };
  const tp = L('peserta', m1.id), tp2 = L('peserta', m2.id), tpB = L('peserta', mB.id), tm = L('mentor', 'g' + g1.id), tm2 = L('mentor', 'g' + g2.id), ta = L('panitia', 'kapro');
  const A = function (o) { return e.post(o); };
  const wib = function (s) { return Date.parse(s + '+07:00'); };
    // masa pengisian
  e.clock.fix = wib('2026-12-12T15:00:00');
  let r = A({ act: 'amy', token: tp, tgl: '2026-12-12', v: { w: 5, dh: 1, qy: 0, rw: 1, tl: 3, dp: 1, dg: 1, ol: 1, sd: 0, kh: 0 } });
  cek('amy: isi hari ini sebelum 22.00 diterima', r.ok === true && r.value.d['2026-12-12'].w === 5, r);
  r = A({ act: 'amy', token: tp, tgl: '2026-12-12', v: { w: 4, dh: 1, tl: 5 } });
  cek('amy: ubah isian hari yang sama sebelum batas', r.ok === true && r.value.d['2026-12-12'].w === 4 && r.value.d['2026-12-12'].tl === 5, r);
  r = A({ act: 'amy', token: tp, tgl: '2026-12-11', v: { w: 5 } });
  cek('amy: kemarin ditolak (tanpa isi susulan)', r.ok === false && /sudah ditutup/.test(r.error), r);
  r = A({ act: 'amy', token: tp, tgl: '2026-12-13', v: { w: 5 } });
  cek('amy: besok ditolak', r.ok === false && /belum tiba/.test(r.error), r);
  e.clock.fix = wib('2026-12-12T22:30:00');
  r = A({ act: 'amy', token: tp, tgl: '2026-12-12', v: { w: 5 } });
  cek('amy: lewat 22.00 WIB ditolak', r.ok === false && /ditutup/.test(r.error), r);
  e.clock.fix = wib('2026-12-12T21:59:00');
  r = A({ act: 'amy', token: tp, tgl: '2026-12-12', v: { w: 3 } });
  cek('amy: 21.59 masih diterima', r.ok === true, r);
  e.clock.fix = wib('2026-12-12T15:00:00');
  // validasi
  r = A({ act: 'amy', token: tp, tgl: '2026-12-12', v: { w: 9 } });
  cek('amy: w di luar 0..5 ditolak', r.ok === false, r);
  r = A({ act: 'amy', token: tp, tgl: '2026-12-12', v: { hack: 1 } });
  cek('amy: kunci asing ditolak', r.ok === false, r);
  r = A({ act: 'amy', token: tp, tgl: '2026-12-12', v: { pv: 1, w: 5, tl: 9, bh: 1 } });
  cek('amy: mode rahasia hanya menyimpan penanda terisi', r.ok === true && JSON.stringify(Object.keys(r.value.d['2026-12-12']).sort()) === JSON.stringify(['bh', 'pv', 't']), r);
  r = A({ act: 'amy', token: tm, tgl: '2026-12-12', v: { w: 5 } });
  cek('amy: mentor tidak bisa mengisi', r.ok === false && r.err === 'izin', r);
  r = A({ act: 'amy', token: 'palsu', tgl: '2026-12-12', v: { w: 5 } });
  cek('amy: tanpa token ditolak', r.ok === false && r.err === 'auth', r);
  // izin baca/tulis lewat sync/put
  r = A({ act: 'put', token: tp, key: 'amy/' + m1.id, value: { d: {} } });
  cek('peserta tidak bisa menulis amy lewat put', r.ok === false, r);
  r = A({ act: 'sync', token: tp, q: [['amy/' + m1.id, 0]] });
  cek('peserta membaca amy sendiri', r.ok && r.rows.length === 1, r);
  r = A({ act: 'sync', token: tp2, q: [['amy/', 0]] });
  cek('peserta lain tidak melihat amy orang', r.ok && r.rows.length === 0, r);
  r = A({ act: 'sync', token: tm, q: [['amy/', 0]] });
  cek('mentor nagari sendiri melihat amy anggota', r.ok && r.rows.length === 1 && r.rows[0].key === 'amy/' + m1.id, r);
  r = A({ act: 'sync', token: tm2, q: [['amy/', 0]] });
  cek('mentor nagari lain tidak melihat', r.ok && r.rows.length === 0, r);
  r = A({ act: 'sync', token: ta, q: [['amy/', 0]] });
  cek('panitia melihat semua amy', r.ok && r.rows.length === 1, r);
  // config periode oleh panitia
  r = A({ act: 'put', token: tp, key: 'config/amy', value: { amSelesai: '2026-12-11' } });
  cek('peserta tak bisa ubah config/amy', r.ok === false, r);
  r = A({ act: 'put', token: ta, key: 'config/amy', value: { amSelesai: '2026-12-11', batas: '20:00', mundur: 1 } });
  cek('panitia atur config/amy', r.ok === true, r);
  r = A({ act: 'amy', token: tp, tgl: '2026-12-12', v: { w: 3 } });
  cek('amy: setelah masa selesai ditolak', r.ok === false && /di luar masa/.test(r.error), r);
  r = A({ act: 'sync', token: tp, q: [['config/', 0]] });
  cek('peserta membaca config/amy', r.rows.some(function (x) { return x.key === 'config/amy'; }), r);
  r = A({ act: 'put', token: ta, key: 'config/amy', value: { amSelesai: '2026-12-26', batas: '20:00', mundur: 1 } });
  e.clock.fix = wib('2026-12-12T20:30:00');
  r = A({ act: 'amy', token: tp, tgl: '2026-12-12', v: { w: 2 } });
  cek('batas 20.00 dari config berlaku', r.ok === false && /20\.00/.test(r.error), r);
  e.clock.fix = wib('2026-12-12T10:00:00');
  r = A({ act: 'amy', token: tp, tgl: '2026-12-11', v: { w: 2 } });
  cek('mundur=1 mengizinkan kemarin', r.ok === true, r);
  r = A({ act: 'put', token: ta, key: 'config/amy', value: {} });
  e.clock.fix = wib('2026-12-12T15:00:00');

  // fisik
  r = A({ act: 'fis', token: tp, tgl: '2026-12-12', v: { pu1: 20, pu2: 20 } });
  cek('fis: push up tersimpan', r.ok === true && r.value.d['2026-12-12'].pu2 === 20, r);
  r = A({ act: 'fis', token: tp, tgl: '2026-12-12', v: { pl: 62, jk: 4.256, jd: 2400, jm: 'jalan', sr: 'gps', st: 'https://strava.app.link/abc', ig: 1, hk: 'Capek tapi lega' } });
  const h = r.value && r.value.d['2026-12-12'];
  cek('fis: digabung per isian, jarak dibulatkan 2 desimal', r.ok && h.pu1 === 20 && h.pl === 62 && h.jk === 4.26 && h.jm === 'jalan' && h.ig === 1, r);
  r = A({ act: 'fis', token: tp, tgl: '2026-12-12', v: { pu1: null, st: '' } });
  cek('fis: null/kosong menghapus isian', r.ok && !('pu1' in r.value.d['2026-12-12']) && !('st' in r.value.d['2026-12-12']), r);
  r = A({ act: 'fis', token: tp, tgl: '2026-12-12', v: { st: 'javascript:alert(1)' } });
  cek('fis: tautan non-https ditolak', r.ok === false, r);
  r = A({ act: 'fis', token: tp, tgl: '2026-12-12', v: { jk: 500 } });
  cek('fis: jarak mustahil ditolak', r.ok === false, r);
  r = A({ act: 'fis', token: tp, tgl: '2026-12-12', v: { hk: 'x'.repeat(601) } });
  cek('fis: hikmah >600 ditolak', r.ok === false, r);
  r = A({ act: 'fis', token: tp, tgl: '2026-12-13', v: { pu1: 5 } });
  cek('fis: tanggal depan ditolak', r.ok === false, r);
  r = A({ act: 'fis', token: tm, tgl: '2026-12-12', v: { pu1: 5 } });
  cek('fis: mentor ditolak', r.ok === false, r);
  r = A({ act: 'sync', token: tm, q: [['fis/', 0]] });
  cek('mentor melihat fis anggotanya', r.rows.length === 1, r);
  r = A({ act: 'sync', token: tm2, q: [['fis/', 0]] });
  cek('mentor lain tidak', r.rows.length === 0, r);

  // posttest
  const bank = { judul: 'Posttest FS1', materi: 'Forum Surau 1', buka: 1, durasi: 10, ulang: 1, rev: 0, no: 1, soal: [{ q: 'Soal A', o: ['a1', 'a2', 'a3', 'a4'], k: 2, p: 1 }, { q: 'Soal B', o: ['b1', 'b2'], k: 0, p: 3 }], ur: ['Tuliskan refleksi'] };
  r = A({ act: 'put', token: ta, key: 'pt/t1', value: bank });
  cek('panitia membuat bank soal', r.ok === true, r);
  r = A({ act: 'put', token: tm, key: 'pt/t2', value: bank });
  cek('mentor tak bisa membuat bank soal', r.ok === false, r);
  r = A({ act: 'sync', token: tp, q: [['pt/', 0]] });
  cek('peserta tak bisa sync bank soal (kunci aman)', r.rows.length === 0, r);
  r = A({ act: 'sync', token: tm, q: [['pt/', 0]] });
  cek('mentor tak bisa sync bank soal', r.rows.length === 0, r);
  r = A({ act: 'put', token: ta, key: 'pt/m1', value: bank });
  r = A({ act: 'sync', token: tm, q: [['pt/m1', 0]] });
  cek('kode soal sama dengan id peserta tetap tidak terbaca mentor', r.rows.length === 0, r);
  r = A({ act: 'put', token: ta, key: 'pt/m1', value: null });
  r = A({ act: 'ptlist', token: tp });
  cek('ptlist peserta: tanpa kunci jawaban', r.ok && r.list.length >= 1 && !JSON.stringify(r).includes('"k"') && r.list.find(function (x) { return x.id === 't1'; }).jml === 2, r);
  r = A({ act: 'ptmulai', token: tp, id: 't1' });
  cek('ptmulai: soal tanpa kunci', r.ok && r.soal.length === 2 && !('k' in r.soal[0]) && !JSON.stringify(r).includes('"k":') && r.ur.length === 1, r);
  const st1 = r.st;
  r = A({ act: 'ptmulai', token: tp, id: 't1' });
  cek('ptmulai ulang melanjutkan, waktu mulai sama', r.ok && r.st === st1, r);
  r = A({ act: 'ptkirim', token: tp2, id: 't1', jaw: [2, 0] });
  cek('kirim tanpa mulai ditolak', r.ok === false, r);
  r = A({ act: 'ptkirim', token: tp, id: 't1', jaw: [2, 1], ur: ['refleksiku'] });
  cek('nilai: soal A benar (1), B salah (3) = 25', r.ok && r.s === 25 && r.b === 1 && r.tot === 2 && r.tl === 0 && !r.det, r);
  r = A({ act: 'ptmulai', token: tp, id: 't1' });
  cek('kesempatan habis setelah dikerjakan', r.ok === false && /habis/.test(r.error), r);
  r = A({ act: 'ptkirim', token: tp, id: 't1', jaw: [2, 0] });
  cek('kirim kedua ditolak', r.ok === false, r);
  r = A({ act: 'sync', token: tp, q: [['ptj/', 0]] });
  cek('peserta membaca hasil sendiri', r.rows.length === 1 && r.rows[0].value.f.t1.s === 25, r);
  r = A({ act: 'sync', token: tp2, q: [['ptj/', 0]] });
  cek('peserta lain tak melihat hasil orang', r.rows.length === 0, r);
  r = A({ act: 'sync', token: tm, q: [['ptj/', 0]] });
  cek('mentor melihat hasil anggota nagarinya', r.rows.length === 1, r);
  r = A({ act: 'sync', token: tm2, q: [['ptj/', 0]] });
  cek('mentor nagari lain tidak', r.rows.length === 0, r);
  r = A({ act: 'put', token: tp, key: 'ptj/' + m1.id, value: { f: { t1: { s: 100 } } } });
  cek('peserta tak bisa menulis nilai sendiri', r.ok === false, r);
  // tutup, durasi, ulang, rev
  A({ act: 'put', token: ta, key: 'pt/t1', value: Object.assign({}, bank, { buka: 0 }) });
  r = A({ act: 'ptmulai', token: tp2, id: 't1' });
  cek('posttest ditutup tak bisa dimulai', r.ok === false && /belum dibuka/.test(r.error), r);
  r = A({ act: 'ptlist', token: tp2 });
  cek('ptlist: posttest tertutup tak terlihat peserta yang belum mengerjakan', !r.list.some(function (x) { return x.id === 't1'; }), r);
  A({ act: 'put', token: ta, key: 'pt/t1', value: Object.assign({}, bank, { ulang: 2, rev: 1 }) });
  r = A({ act: 'ptmulai', token: tp2, id: 't1' });
  e.clock.fix = wib('2026-12-12T15:20:00');
  r = A({ act: 'ptkirim', token: tp2, id: 't1', jaw: [2, 0] });
  cek('lewat durasi: tetap dinilai, ditandai terlambat, kunci ditampilkan karena rev=1', r.ok && r.s === 100 && r.tl === 1 && r.det && r.det[1].k === 0, r);
  r = A({ act: 'ptmulai', token: tp2, id: 't1' });
  cek('ulang=2 memberi percobaan kedua', r.ok === true, r);
  e.clock.fix = wib('2026-12-12T15:21:00');
  r = A({ act: 'ptkirim', token: tp2, id: 't1', jaw: [-1, null] });
  cek('jawaban kosong/null dihitung salah (bukan 0)', r.ok && r.s === 0 && r.tl === 0, r);
  r = A({ act: 'ptmulai', token: tp2, id: 't1' });
  cek('percobaan ke-3 ditolak', r.ok === false, r);
  r = A({ act: 'ptlist', token: tm });
  cek('ptlist mentor: ada metadata, tak ada soal', r.ok && r.list.length >= 1 && !('soal' in r.list[0]) && !JSON.stringify(r).includes('Soal A'), r);
  r = A({ act: 'ptmulai', token: tp, id: '../x' });
  cek('id posttest aneh ditolak', r.ok === false, r);
}

// ---- v14: PIN peserta, bacaan, presensi
{
  const e = buatEnv(path.join(__dirname, 'Code.gs'));
  const L = function (r, i) { return e.post({ act: 'login', role: r, id: i, pin: pin(r, i) }).token; };
  const tp = L('peserta', m1.id), tp2 = L('peserta', m2.id), tm = L('mentor', 'g' + g1.id), tm2 = L('mentor', 'g' + g2.id), ta = L('panitia', 'kapro');
  const A = function (o) { return e.post(o); };
  const wib = function (s) { return Date.parse(s + '+07:00'); };
  cek('v14 hello', A({ act: 'hello' }).ver === 'v14');
  let r = A({ act: 'chpin', token: tp, lama: pin('peserta', m1.id), baru: 'ABCD-EFGH-1' });
  cek('peserta tidak boleh ubah PIN', r.ok === false && r.err === 'izin' && /panitia/.test(r.error), r);
  r = A({ act: 'login', role: 'peserta', id: m1.id, pin: pin('peserta', m1.id) });
  cek('PIN peserta tetap yang lama setelah percobaan ubah', r.ok === true, r);
  r = A({ act: 'chpin', token: tm2, lama: pin('mentor', 'g' + g2.id), baru: 'MENTOR-BARU-77' });
  cek('mentor masih boleh ubah PIN', r.ok === true, r);
  const tm2N = r.token;
  r = A({ act: 'reset', token: ta, role: 'peserta', id: m1.id });
  cek('panitia tetap bisa reset PIN peserta', r.ok === true && r.pin, r);
  r = A({ act: 'bacaan', token: 'palsu' });
  cek('bacaan butuh login', r.ok === false && r.err === 'auth', r);
  r = A({ act: 'bacaan', token: tp2 });
  cek('bacaan: daftar materi dengan folder rahasia', r.ok && r.bacaan.items.length >= 14 && /^[0-9a-f]{16}$/.test(r.bacaan.tok), r.ok);
  cek('bacaan juga untuk mentor dan panitia', A({ act: 'bacaan', token: tm2N }).ok && A({ act: 'bacaan', token: ta }).ok);
  // presensi
  e.clock.fix = wib('2026-12-12T19:00:00');
  const T2 = L('peserta', m2.id), m3 = g1.mentees[2];
  const sesi = [{ id: 'f1a', t: 'Forum 1 awal', fm: 1, jn: 'awal', mulai: '', akhir: '', aktif: 0 }, { id: 'f1z', t: 'Forum 1 akhir', fm: 1, jn: 'akhir', mulai: '', akhir: '', aktif: 0 }];
  r = A({ act: 'put', token: ta, key: 'config/prs', value: { sesi } });
  cek('panitia membuat sesi presensi', r.ok === true, r);
  r = A({ act: 'put', token: tp2, key: 'config/prs', value: { sesi: [] } });
  cek('peserta tak bisa mengubah sesi', r.ok === false, r);
  r = A({ act: 'hadir', token: T2, id: 'f1a' });
  cek('presensi ditolak sebelum dibuka', r.ok === false && /belum dibuka/.test(r.error), r);
  r = A({ act: 'prsbuka', token: tp2, id: 'f1a', menit: 15 });
  cek('peserta tak bisa membuka presensi', r.ok === false && r.err === 'izin', r);
  r = A({ act: 'prsbuka', token: ta, id: 'f1a', menit: 15 });
  cek('panitia membuka presensi 15 menit dari jam server', r.ok && r.value.sesi[0].aktif === 1 && r.value.sesi[0].mulai === '2026-12-12T19:00' && r.value.sesi[0].akhir === '2026-12-12T19:15', r);
  r = A({ act: 'hadir', token: T2, id: 'f1a' });
  cek('hadir dalam rentang diterima', r.ok && r.value.h.f1a > 0, r);
  const t0 = r.value.h.f1a;
  e.clock.fix = wib('2026-12-12T19:05:00');
  r = A({ act: 'hadir', token: T2, id: 'f1a' });
  cek('hadir dua kali tidak mengubah waktu pertama', r.ok && r.value.h.f1a === t0, r);
  e.clock.fix = wib('2026-12-12T19:16:00');
  const T3 = L('peserta', m3.id);
  r = A({ act: 'hadir', token: T3, id: 'f1a' });
  cek('hadir setelah rentang ditolak', r.ok === false && /berakhir/.test(r.error), r);
  e.clock.fix = wib('2026-12-12T19:10:00');
  r = A({ act: 'prstutup', token: ta, id: 'f1a' });
  r = A({ act: 'hadir', token: T3, id: 'f1a' });
  cek('hadir setelah ditutup panitia ditolak', r.ok === false, r);
  r = A({ act: 'hadir', token: T3, id: 'tidakada' });
  cek('sesi tak dikenal ditolak', r.ok === false, r);
  // kode
  r = A({ act: 'put', token: ta, key: 'sec/prs', value: { kode: { f1z: 'KOPI' } } });
  cek('panitia menyimpan kode', r.ok === true, r);
  r = A({ act: 'sync', token: tp2, q: [['sec/', 0], ['config/', 0]] });
  cek('kode tidak bocor ke peserta', r.rows.every(function (x) { return x.key.indexOf('sec/') !== 0; }) && !JSON.stringify(r).includes('KOPI'), r);
  r = A({ act: 'sync', token: tm, q: [['sec/', 0]] });
  cek('kode tidak terbaca mentor', r.rows.length === 0, r);
  A({ act: 'prsbuka', token: ta, id: 'f1z', menit: 20 });
  r = A({ act: 'hadir', token: T3, id: 'f1z' });
  cek('tanpa kode ditolak', r.ok === false && /Kode/.test(r.error), r);
  r = A({ act: 'hadir', token: T3, id: 'f1z', kode: 'salah' });
  cek('kode salah ditolak', r.ok === false, r);
  r = A({ act: 'hadir', token: T3, id: 'f1z', kode: ' kopi ' });
  cek('kode benar (tidak peka huruf besar) diterima', r.ok === true, r);
  // izin baca
  r = A({ act: 'sync', token: T2, q: [['prs/', 0]] });
  cek('peserta membaca presensi sendiri saja', r.rows.length === 1 && r.rows[0].key === 'prs/' + m2.id, r);
  r = A({ act: 'sync', token: tm, q: [['prs/', 0]] });
  const g2m = (g1.mentees.some(function (x) { return x.id === m2.id; }) ? 1 : 0) + (g1.mentees.some(function (x) { return x.id === m3.id; }) ? 1 : 0);
  cek('mentor hanya melihat presensi nagarinya', r.rows.length === g2m, r.rows.length + ' vs ' + g2m);
  r = A({ act: 'put', token: tp2, key: 'prs/' + m2.id, value: { h: { f1z: 1 } } });
  cek('peserta tak bisa menulis presensi langsung', r.ok === false, r);
  r = A({ act: 'put', token: ta, key: 'prs/' + m2.id, value: { h: {} } });
  cek('panitia bisa mengoreksi presensi', r.ok === true, r);
  r = A({ act: 'hadir', token: tm, id: 'f1a' });
  cek('mentor tak bisa presensi peserta', r.ok === false, r);
}

// ---- v14b: panitia per divisi, perbaikan lewat panitia, pesan mentor
{
  const crypto = require('crypto');
  const norm = function (x) { return String(x).toUpperCase().replace(/[^A-Z0-9]/g, ''); };
  const hsh = function (r, i, p) { return crypto.createHash('sha256').update(sec.salt + '|' + r + '|' + i + '|' + norm(p)).digest('hex'); };
  // Sheet nyata versi lama (v13): akun panitia pan1..pan5, tanpa kolom aktif
  const e = buatEnv(path.join(__dirname, 'Code.gs'));
  e.post({ act: 'login', role: 'peserta', id: m1.id, pin: 'x' });
  const sh = e.sheets['akun'];
  sh.rows = sh.rows.filter(function (r, i) { return i === 0 || r[0] !== 'panitia'; }).map(function (r) { return r.slice(0, 9); });
  for (let k = 1; k <= 5; k++) sh.rows.push(['panitia', 'pan' + k, 'Panitia ' + k, 0, '', hsh('panitia', 'pan' + k, sec.pin['panitia|pan' + k]), 1, '', 0]);
  const mentorSebelum = sh.rows.filter(function (r) { return r[0] !== 'panitia'; }).map(function (r) { return r.join('|'); }).join('\n');
  e.props['panitia_sinkron'] = null; e.cacheMap.clear();
  const L = function (r, i) { const x = e.post({ act: 'login', role: r, id: i, pin: pin(r, i) }); return x.token; };
  const A = function (o) { return e.post(o); };
  let r = A({ act: 'hello' });
  cek('daftar login panitia: 11 akun divisi, tanpa pan1..5 dan tanpa notula', r.pan.length === 11 && r.pan[0].id === 'kapro' && r.pan[1].id === 'sc' && !r.pan.some(function (x) { return /^pan\d$/.test(x.id) || /notula/i.test(x.id); }), r.pan);
  cek('Sheet lama ke v14: baris mentor dan peserta TIDAK berubah sama sekali', mentorSebelum === sh.rows.filter(function (x) { return x[0] !== 'panitia'; }).map(function (x) { return x.slice(0, 9).join('|'); }).join('\n'));
  r = A({ act: 'login', role: 'panitia', id: 'pan1', pin: sec.pin['panitia|pan1'] });
  cek('akun lama pan1 dinonaktifkan', r.ok === false && /dinonaktifkan/.test(r.error), r);
  let ok = 0;
  D.groups.forEach(function (g) { if (A({ act: 'login', role: 'mentor', id: 'g' + g.id, pin: pin('mentor', 'g' + g.id) }).ok) ok++; });
  cek('18 mentor tetap bisa masuk dengan PIN yang sama', ok === 18, ok);
  ok = 0; let tot = 0;
  D.groups.forEach(function (g) { g.mentees.forEach(function (m, i) { if (i % 6 === 0) { tot++; if (A({ act: 'login', role: 'peserta', id: m.id, pin: pin('peserta', m.id) }).ok) ok++; } }); });
  cek('contoh peserta tetap bisa masuk dengan PIN yang sama', ok === tot && tot > 25, [ok, tot]);
  const divisi = ['kapro', 'sc', 'fundraising', 'humtrans', 'konsumsi', 'lapangan', 'logistik', 'mediamarketing', 'medik', 'msdm', 'sekben'];
  cek('11 akun panitia bisa masuk dengan PIN daftar baru', divisi.every(function (d) { return A({ act: 'login', role: 'panitia', id: d, pin: pin('panitia', d) }).ok; }));
  // banyak perangkat bersamaan
  let tP2 = L('peserta', m2.id);
  const t1 = L('panitia', 'sc'), t2 = L('panitia', 'sc'), t3 = L('panitia', 'sc'), tk = L('panitia', 'kapro');
  cek('SC masuk dari 3 perangkat: semua token tetap berlaku', [t1, t2, t3].every(function (t) { return A({ act: 'akun', token: t }).ok; }));
  cek('login ulang tidak mengeluarkan perangkat lain', A({ act: 'put', token: t1, key: 'config/info', value: { t: 'a', isi: 'dari perangkat 1' } }).ok && A({ act: 'put', token: t2, key: 'tes/uji2', value: { x: 1 } }).ok && A({ act: 'put', token: t3, key: 'tes/uji3', value: { x: 2 } }).ok);
  r = A({ act: 'sync', token: t3, q: [['tes/', 0], ['config/', 0]] });
  cek('data tulisan dua perangkat terlihat di perangkat ketiga', r.rows.some(function (x) { return x.key === 'tes/uji2'; }) && r.rows.some(function (x) { return x.key === 'tes/uji3'; }) && r.rows.some(function (x) { return x.key === 'config/info'; }), r.rows.map(function (x) { return x.key; }));
  let tPB = L('peserta', mB.id);
  const tM = L('mentor', 'g' + g1.id), tP = L('peserta', m1.id), tM2 = L('mentor', 'g' + g2.id);
  r = A({ act: 'kelola', token: tM, op: 'panitiaBaru', id: 'acara', nama: 'Acara' });
  cek('mentor tak bisa kelola akun', r.ok === false && r.err === 'izin', r);
  r = A({ act: 'kelola', token: tP, op: 'edit', role: 'peserta', id: m2.id, nama: 'X' });
  cek('peserta tak bisa kelola akun', r.ok === false && r.err === 'izin', r);
  r = A({ act: 'kelola', token: t1, op: 'panitiaBaru', id: 'Acara Baru', nama: 'Acara' });
  cek('ID panitia tidak boleh pakai spasi', r.ok === false, r);
  r = A({ act: 'kelola', token: t1, op: 'panitiaBaru', id: 'acara', nama: 'Acara' });
  cek('tambah akun panitia baru dapat PIN 8 karakter', r.ok && /^[A-Z0-9]{8}$/.test(r.pin), r);
  const pinAcara = r.pin;
  cek('akun baru bisa masuk', A({ act: 'login', role: 'panitia', id: 'acara', pin: pinAcara }).ok === true);
  cek('ID ganda ditolak', A({ act: 'kelola', token: t1, op: 'panitiaBaru', id: 'acara', nama: 'Lagi' }).ok === false);
  cek('akun baru muncul di daftar login', A({ act: 'hello' }).pan.length === 12);
  const tAc = A({ act: 'login', role: 'panitia', id: 'acara', pin: pinAcara }).token;
  r = A({ act: 'kelola', token: t1, op: 'edit', role: 'panitia', id: 'acara', aktif: 0 });
  cek('nonaktifkan akun panitia', r.ok === true, r);
  cek('token lama akun nonaktif langsung ditolak', A({ act: 'akun', token: tAc }).err === 'auth');
  cek('akun nonaktif tak bisa masuk', A({ act: 'login', role: 'panitia', id: 'acara', pin: pinAcara }).ok === false);
  cek('akun nonaktif hilang dari daftar login', A({ act: 'hello' }).pan.length === 11);
  r = A({ act: 'kelola', token: t1, op: 'edit', role: 'panitia', id: 'acara', aktif: 1 });
  cek('aktifkan lagi, PIN sama masih berlaku', r.ok && A({ act: 'login', role: 'panitia', id: 'acara', pin: pinAcara }).ok === true, r);
  r = A({ act: 'kelola', token: t1, op: 'edit', role: 'panitia', id: 'sc', aktif: 0 });
  cek('tak bisa menonaktifkan akun sendiri', r.ok === false && /sendiri/.test(r.error), r);
  // peserta susulan dan pindah nagari
  r = A({ act: 'kelola', token: tk, op: 'pesertaBaru', nama: 'Peserta Susulan', pt: 'UNP', jk: 'P', gid: g1.id });
  cek('tambah peserta susulan dengan PIN baru', r.ok && /^m\d+$/.test(r.id) && /^[A-Z0-9]{8}$/.test(r.pin) && r.roster.t.length === 1, r);
  const nid = r.id, npin = r.pin;
  cek('id peserta baru melanjutkan nomor terakhir', Number(nid.slice(1)) === 205, nid);
  let lg = A({ act: 'login', role: 'peserta', id: nid, pin: npin });
  cek('peserta susulan masuk ke nagari yang benar', lg.ok && lg.me.gid === g1.id && lg.me.nama === 'Peserta Susulan', lg);
  const tN = lg.token;
  r = A({ act: 'patch', token: tN, key: 'ws/' + nid, patch: { a1: 'halo' } });
  cek('peserta susulan bisa mengisi worksheet sendiri', r.ok === true, r);
  r = A({ act: 'sync', token: tM, q: [['ws/', 0]] });
  cek('mentor nagari melihat isian peserta susulan', r.rows.some(function (x) { return x.key === 'ws/' + nid; }), r.rows.length);
  r = A({ act: 'kelola', token: tk, op: 'edit', role: 'peserta', id: nid, gid: g2.id });
  cek('pindahkan peserta ke nagari lain', r.ok && r.roster.t.find(function (x) { return x.id === nid; }).g === g2.id, r);
  cek('token lama peserta yang dipindah tak berlaku (harus masuk ulang)', A({ act: 'sync', token: tN, q: [['config/', 0]] }).err === 'auth');
  lg = A({ act: 'login', role: 'peserta', id: nid, pin: npin });
  cek('masuk ulang dengan PIN yang sama, nagari baru', lg.ok && lg.me.gid === g2.id, lg);
  r = A({ act: 'sync', token: tM, q: [['ws/', 0]] });
  cek('mentor nagari lama tak lagi melihat isiannya', !r.rows.some(function (x) { return x.key === 'ws/' + nid; }));
  r = A({ act: 'kelola', token: tk, op: 'edit', role: 'peserta', id: m2.id, nama: 'Nama Diperbaiki', pt: 'UI' });
  cek('perbaiki nama peserta lama', r.ok && r.roster.p[m2.id].n === 'Nama Diperbaiki' && r.roster.p[m2.id].pt === 'UI', r);
  lg = A({ act: 'login', role: 'peserta', id: m2.id, pin: pin('peserta', m2.id) });
  cek('PIN peserta lama TIDAK berubah setelah nama diubah', lg.ok && lg.me.nama === 'Nama Diperbaiki', lg);
  r = A({ act: 'kelola', token: tk, op: 'edit', role: 'peserta', id: m2.id, aktif: 0 });
  cek('peserta mundur: dinonaktifkan dan ditandai di roster', r.ok && r.roster.p[m2.id].off === 1, r);
  cek('peserta nonaktif tak bisa masuk', A({ act: 'login', role: 'peserta', id: m2.id, pin: pin('peserta', m2.id) }).ok === false);
  A({ act: 'kelola', token: tk, op: 'edit', role: 'peserta', id: m2.id, aktif: 1 });
  cek('diaktifkan lagi, PIN lama berlaku', A({ act: 'login', role: 'peserta', id: m2.id, pin: pin('peserta', m2.id) }).ok === true);
  r = A({ act: 'kelola', token: tk, op: 'edit', role: 'mentor', id: 'g' + g1.id, nama: 'Mentor Baru' });
  cek('ubah nama mentor, tersimpan di roster', r.ok && r.roster.m[String(g1.id)] === 'Mentor Baru', r);
  cek('PIN mentor tetap sama', A({ act: 'login', role: 'mentor', id: 'g' + g1.id, pin: pin('mentor', 'g' + g1.id) }).ok === true);
  tP2 = L('peserta', m2.id);
  r = A({ act: 'sync', token: tP2, q: [['config/', 0]] });
  cek('peserta membaca roster dan pengumuman', r.rows.some(function (x) { return x.key === 'config/roster'; }) && r.rows.some(function (x) { return x.key === 'config/info'; }), r.rows.map(function (x) { return x.key; }));
  r = A({ act: 'put', token: tP, key: 'config/info', value: { t: 'hack' } });
  cek('peserta tak bisa mengubah pengumuman', r.ok === false);
  r = A({ act: 'put', token: tM, key: 'config/roster', value: { p: {} } });
  cek('mentor tak bisa menulis roster langsung', r.ok === false);
  // editor dokumen mentah dan cadangan
  r = A({ act: 'dok', token: tM, op: 'daftar' });
  cek('mentor tak bisa memakai editor dokumen', r.ok === false && r.err === 'izin', r);
  r = A({ act: 'dok', token: tk, op: 'daftar', prefix: 'tes/' });
  cek('daftar dokumen per awalan', r.ok && r.rows.length >= 2 && r.rows.every(function (x) { return x.key.indexOf('tes/') === 0; }), r);
  r = A({ act: 'dok', token: tk, op: 'baca', key: 'tes/uji2' });
  cek('baca dokumen', r.ok && r.value.x === 1, r);
  r = A({ act: 'dok', token: tk, op: 'tulis', key: 'amy/' + m1.id, value: { d: { '2026-12-12': { w: 5 } } }, alasan: 'koreksi Amyau karena sinyal' });
  cek('tulis dokumen mentah (koreksi data peserta)', r.ok === true, r);
  r = A({ act: 'sync', token: tP, q: [['amy/', 0]] });
  cek('peserta langsung melihat hasil koreksi', r.rows.length === 1 && r.rows[0].value.d['2026-12-12'].w === 5, r);
  r = A({ act: 'dok', token: tk, op: 'tulis', key: '../x', value: 1 });
  cek('kunci tidak sah ditolak', r.ok === false, r);
  r = A({ act: 'dok', token: tk, op: 'tulis', key: 'abc/def', value: 1 });
  cek('jenis tak dikenal ditolak', r.ok === false, r);
  r = A({ act: 'dok', token: tk, op: 'hapus', key: 'tes/uji3' });
  cek('hapus dokumen', r.ok === true && A({ act: 'dok', token: tk, op: 'baca', key: 'tes/uji3' }).value === null);
  const semua = A({ act: 'dok', token: tk, op: 'daftar' });
  const kunci = semua.rows.map(function (x) { return x.key; });
  let salin = [];
  for (let i = 0; i < kunci.length; i += 15) salin = salin.concat(A({ act: 'dok', token: tk, op: 'ambil', keys: kunci.slice(i, i + 15) }).rows);
  cek('cadangan mengambil semua dokumen', salin.length === kunci.length && kunci.length > 5, [salin.length, kunci.length]);
  A({ act: 'dok', token: tk, op: 'tulis', key: 'tes/uji2', value: { x: 99 } });
  r = A({ act: 'dok', token: tk, op: 'pulih', rows: salin.filter(function (x) { return x.key === 'tes/uji2'; }) });
  cek('pulihkan cadangan', r.ok && r.n === 1 && A({ act: 'dok', token: tk, op: 'baca', key: 'tes/uji2' }).value.x === 1, r);
  r = A({ act: 'logbaca', token: tk });
  cek('log perubahan oleh panitia tercatat', r.ok && r.log.length >= 8 && r.log.some(function (x) { return /koreksi Amyau/.test(x.rin); }) && r.log[0].by.indexOf('Kapro') === 0, r.log && r.log.slice(0, 2));
  cek('mentor tak bisa membaca log', A({ act: 'logbaca', token: tM }).ok === false);
  A({ act: 'reset', token: tk, role: 'peserta', id: mB.id });
  cek('reset PIN ikut tercatat di log', A({ act: 'logbaca', token: tk }).log[0].aksi === 'reset PIN');
  // pesan mentor (pm) dan tanda selesai (pd)
  tPB = L('peserta', g2.mentees[1].id);
  const kp = 'pm/g' + g1.id + '_a1';
  r = A({ act: 'put', token: tM, key: kp, value: { k: 'amyau', j: 'Isi Amyau malam ini', s: 'Jangan lupa sebelum jam 22.00', u: 'semua', d: '2026-12-12', w: '20:00', al: 1 } });
  cek('mentor membuat pengingat untuk nagarinya', r.ok === true, r);
  r = A({ act: 'sync', token: tP, q: [['pm/', 0]] });
  cek('peserta se-nagari menerima pengingat', r.rows.length === 1 && r.rows[0].key === kp && r.rows[0].value.j === 'Isi Amyau malam ini' && r.rows[0].value.by.length > 0 && r.rows[0].value.al === 1, r);
  r = A({ act: 'sync', token: tPB, q: [['pm/', 0]] });
  cek('peserta nagari lain TIDAK menerimanya', r.rows.length === 0, r);
  r = A({ act: 'sync', token: tM2, q: [['pm/', 0]] });
  cek('mentor nagari lain tak melihatnya', r.rows.length === 0, r);
  r = A({ act: 'put', token: tM2, key: kp, value: { k: 'lain', j: 'tempelan' } });
  cek('mentor nagari lain tak bisa menulis ke nagari ini', r.ok === false, r);
  r = A({ act: 'put', token: tP, key: 'pm/g' + g1.id + '_zz', value: { k: 'lain', j: 'palsu' } });
  cek('peserta tak bisa membuat pesan mentor', r.ok === false, r);
  r = A({ act: 'put', token: tM, key: 'pm/g' + g1.id + '_b2', value: { k: 'catatan', j: '', s: 'x' } });
  cek('pesan tanpa judul ditolak', r.ok === false, r);
  r = A({ act: 'put', token: tM, key: 'pm/g' + g1.id + '_b3', value: { k: 'catatan', j: 'Catatan untuk dua orang', s: 'Perbaiki bagian 2', u: [m1.id, m2.id], d: 'ngawur', w: '99' } });
  cek('catatan untuk peserta tertentu, tanggal ngawur dibersihkan', r.ok === true, r);
  r = A({ act: 'sync', token: tM, q: [['pm/', 0]] });
  const b3 = r.rows.find(function (x) { return x.key === 'pm/g' + g1.id + '_b3'; });
  cek('isi pesan tersaring: tanggal ngawur kosong, alarm mati, penerima tersimpan', b3 && b3.value.d === '' && b3.value.al === 0 && b3.value.u.length === 2, b3);
  r = A({ act: 'put', token: tP, key: 'pd/' + m1.id, value: { d: { a1: 1765000000000 } } });
  cek('peserta menandai pengingat selesai', r.ok === true, r);
  r = A({ act: 'put', token: tP2, key: 'pd/' + m1.id, value: { d: { a1: 1 } } });
  cek('peserta lain tak bisa menandai atas nama orang lain', r.ok === false, r);
  r = A({ act: 'sync', token: tM, q: [['pd/', 0]] });
  cek('mentor melihat siapa yang sudah selesai (nagarinya saja)', r.rows.length === 1 && r.rows[0].value.d.a1 > 0, r);
  r = A({ act: 'sync', token: tM2, q: [['pd/', 0]] });
  cek('mentor lain tak melihat tanda selesai nagari ini', r.rows.length === 0, r);
  r = A({ act: 'put', token: tM, key: kp, value: null });
  cek('mentor menghapus pesan', r.ok === true);
  r = A({ act: 'sync', token: tP, q: [['pm/', 0]] });
  cek('penghapusan sampai ke peserta (dokumen kosong)', r.rows.length >= 1 && r.rows.find(function (x) { return x.key === kp; }).value === null, r);
}

console.log('\n' + lulus + ' lulus, ' + gagal + ' gagal');
process.exit(gagal ? 1 : 0);
