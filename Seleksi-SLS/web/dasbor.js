"use strict";
/* Kerangka dashboard, beranda, dan timeline yang berjalan realtime. Fungsi di sini dipanggil dari app.js. */

// Agenda seleksi. Tanggal tahap yang diubah panitia di menu Tahapan menggantikan tanggal bawaan di sini.
const AGENDA = [
  ['fs', 'Finalisasi dan pengumuman akhir Forum Surau', '2026-12-27', '2026-12-28'],
  ['jadwal', 'Pengisian jadwal wawancara oleh SC', '2026-12-27', '2026-12-29'],
  ['sosialisasi', 'Sosialisasi seleksi LMD', '2026-12-29', '2026-12-29'],
  ['asesmen', 'Assessment test', '2026-12-30', '2026-12-31'],
  ['wawancara', 'Wawancara', '2027-01-01', '2027-01-11'],
  ['final', 'Finalisasi dan pengumuman akhir SLS', '2027-01-12', '2027-01-12'],
  ['akhir', 'Pengumuman tahap akhir', '2027-01-13', '2027-01-13'],
  ['tm', 'Technical meeting LMD', '2027-01-15', '2027-01-15'],
  ['fisik', 'Tes fisik', '2027-01-18', '2027-01-23']
];
const HARI_MS = 864e5, WIB_MS = 7 * 3600e3;
const BLN3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const hariWib = ms => Math.floor((ms + WIB_MS) / HARI_MS);
const nomorHari = s => Math.floor(Date.parse(s + 'T00:00:00Z') / HARI_MS);
const tglPendek = s => { const d = new Date(s + 'T00:00:00Z'); return `${d.getUTCDate()} ${BLN3[d.getUTCMonth()]}`; };
const rentangPendek = a => a.mulai === a.selesai ? tglPendek(a.mulai) : a.mulai.slice(0, 7) === a.selesai.slice(0, 7) ? `${Number(a.mulai.slice(8))}–${tglPendek(a.selesai)}` : `${tglPendek(a.mulai)} – ${tglPendek(a.selesai)}`;

function agenda(sekarang) {
  const tahap = (S.d && S.d.tahap) || [];
  const daftar = AGENDA.map(([id, nama, mulai, selesai]) => {
    const t = tahap.find(x => x.id === id);
    return t && t.mulai ? { id, nama: t.nama, mulai: t.mulai, selesai: t.selesai || t.mulai } : { id, nama, mulai, selesai };
  });
  tahap.forEach(t => { if (t.tampil && t.mulai && !AGENDA.some(a => a[0] === t.id)) daftar.push({ id: t.id, nama: t.nama, mulai: t.mulai, selesai: t.selesai || t.mulai }); });
  daftar.forEach(a => {
    // Jam belum ditentukan, jadi satu tahap dihitung dari 00.00 sampai 23.59 WIB.
    a.awal = Date.parse(a.mulai + 'T00:00:00+07:00');
    a.akhir = Date.parse(a.selesai + 'T23:59:59+07:00');
    a.status = sekarang < a.awal ? 'nanti' : sekarang > a.akhir ? 'lewat' : 'kini';
  });
  return daftar.sort((a, b) => a.awal - b.awal || a.akhir - b.akhir);
}
const sisaHari = (a, sekarang) => { const n = nomorHari(a.mulai) - hariWib(sekarang); return n <= 1 ? 'Besok' : `H-${n}`; };

/* ---------- jam dan hitung mundur ---------- */
const jamTeks = ms => new Date(ms).toLocaleTimeString('en-GB', { timeZone: 'Asia/Jakarta', hour12: false });
function sasaran(sekarang) {
  const ag = agenda(sekarang), kini = ag.filter(a => a.status === 'kini'), depan = ag.find(a => a.status === 'nanti');
  if (depan) return { judul: depan.nama, label: 'Menuju', ke: depan.awal, tanggal: rentangPendek(depan), kini };
  if (kini.length) { const a = kini.slice().sort((x, y) => x.akhir - y.akhir)[0]; return { judul: a.nama, label: 'Berakhir dalam', ke: a.akhir, tanggal: rentangPendek(a), kini: [] }; }
  return null;
}
function angkaHitung(ke, sekarang) {
  let t = Math.max(0, Math.ceil((ke - sekarang) / 1000));
  const h = Math.floor(t / 86400), dua = v => String(v).padStart(2, '0'); t %= 86400;
  return `${h} hari ${dua(Math.floor(t / 3600))}:${dua(Math.floor(t % 3600 / 60))}:${dua(t % 60)}`;
}
const panel = (judul, isi, ket, kelas) => `<section class="ds-panel${kelas || ''}"><header><h3>${judul}</h3>${ket ? `<small>${ket}</small>` : ''}</header>${isi}</section>`;
const tag = (teks, jenis) => `<span class="ds-tag${jenis ? ' ' + jenis : ''}">${teks}</span>`;
function kartuHitung() {
  const t = Date.now(), s = sasaran(t);
  if (!s) return panel('Agenda Terdekat', '<p class="ds-kosong">Seluruh agenda sudah selesai.</p>');
  const baris = [['Kegiatan', esc(s.judul)], ['Tanggal', s.tanggal], [s.label === 'Menuju' ? 'Dimulai dalam' : s.label, `<span id="ds-hitung" data-ke="${s.ke}">${angkaHitung(s.ke, t)}</span>`]];
  if (s.kini.length) baris.unshift(['Sedang berlangsung', s.kini.map(a => esc(a.nama)).join(', ')]);
  return panel('Agenda Terdekat', rincian(baris));
}
function kartuTimeline() {
  const t = Date.now(), ag = agenda(t), lewat = ag.filter(a => a.status === 'lewat').length;
  return panel('Timeline Kegiatan', `<table class="ds-tabel"><thead><tr><th class="no">No</th><th>Kegiatan</th><th class="lebar">Tanggal</th><th>Keterangan</th></tr></thead><tbody>${ag.map((a, i) => {
    const ket = a.status === 'lewat' ? tag('Selesai') : a.status === 'kini' ? tag('Berlangsung', 'aktif') : tag(sisaHari(a, t));
    return `<tr class="${a.status}"><td class="no">${i + 1}</td><td>${esc(a.nama)}<small class="hp">${rentangPendek(a)}</small></td><td class="lebar">${rentangPendek(a)}</td><td>${ket}</td></tr>`;
  }).join('')}</tbody></table>`, `${lewat} dari ${ag.length} selesai`);
}

/* ---------- beranda ---------- */
const pemberitahuan = (isi, tombol, kelas) => `<div class="ds-info${kelas || ''}"><div>${isi}</div>${tombol || ''}</div>`;
// keterangan satu formulir untuk tabel: status, rincian, dan tombol aksinya
function barisIsian(f) {
  let status, ket = '', aksi = '';
  if (f.harian) {
    status = f.terkirim ? tag('Terisi hari ini', 'ok') : f.buka ? tag('Belum hari ini', 'aktif') : tag('Ditutup');
    ket = f.hari ? `${f.hari} hari terisi` : 'Diisi setiap hari';
    if (f.buka) aksi = f.terkirim ? 'Ubah' : 'Isi';
  } else if (f.terkirim) {
    status = tag('Terkirim', 'ok'); ket = esc(waktu(f.terkirim));
    if (!f.menit && f.buka && !f.sekali) aksi = 'Lihat';
  } else if (f.menit && f.mulai) {
    status = tag(f.sisa > 0 ? 'Berjalan' : 'Waktu habis', 'aktif'); ket = f.sisa > 0 ? `Sisa ${Math.ceil(f.sisa / 60)} menit` : '';
    if (f.sisa > 0) aksi = 'Lanjutkan';
  } else {
    status = f.buka ? tag('Belum diisi', 'aktif') : tag('Belum dibuka');
    ket = f.menit ? `${f.menit} menit, sekali kerja` : '';
    if (f.buka) aksi = f.menit ? 'Mulai' : 'Isi';
  }
  return `<tr><td>${esc(f.nama)}<small class="hp">${ket}</small></td><td>${status}</td><td class="lebar">${ket}</td><td>${aksi ? `<button class="ds-taut" data-a="bukaisian" data-id="${esc(f.id)}">${aksi}</button>` : '-'}</td></tr>`;
}
function panelIsian() {
  const isian = S.d.isian;
  if (!isian) return '';
  const sekali = isian.filter(f => !f.harian), terkirim = sekali.filter(f => f.terkirim).length;
  return panel('Status Kelengkapan Isian', `<table class="ds-tabel"><thead><tr><th>Formulir</th><th>Status</th><th class="lebar">Keterangan</th><th>Aksi</th></tr></thead><tbody>${isian.map(barisIsian).join('')}</tbody></table>`, `${terkirim} dari ${sekali.length} terkirim`);
}
const rincian = baris => `<dl class="ds-rinci">${baris.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
function panelWawancara() {
  const j = S.d.jadwal;
  if (!j || !j.tgl) return panel('Jadwal Wawancara', `<div class="ds-badan"><p class="ds-redup">Belum ada jadwal. Sesi wawancara 1–11 Januari 2027.</p><button class="btn fill sm" data-a="tab" data-v="wawancara">Pilih jadwal</button></div>`);
  const url = (String(j.tempat || '').match(/https:\/\/\S+/) || [])[0];
  return panel('Jadwal Wawancara', `${rincian([['Tanggal', tgl(j.tgl)], ['Jam', j.jam ? esc(j.jam) + ' WIB' : 'Menyusul'], ['Pewawancara', esc(j.pw) || 'Menyusul'], ['Ruang', url ? `<a href="${esc(url)}" target="_blank" rel="noopener">Masuk ruang wawancara</a>` : esc(j.tempat) || 'Menyusul']])}
    <div class="ds-badan">${tombolKonfirmasi(j)}<button class="btn sm" data-a="tab" data-v="wawancara">Lihat detail</button></div>`);
}
function berandaPeserta() {
  const d = S.d;
  return `${d.hasil ? pemberitahuan(`<b>${d.hasil.putusan === 'lulus' ? 'Kamu dinyatakan LOLOS' : 'Pengumuman: belum lolos'}</b><p>${esc(d.hasil.pesan)}</p>`, '', ' penting') : ''}
  ${d.belum ? pemberitahuan(`<b>${d.belum} pesan baru dari Nakes</b>`, '<button class="btn fill sm" data-a="tab" data-v="chat">Buka chat</button>', ' penting') : ''}
  <div class="ds-dua"><div class="ds-tumpuk">${kartuTimeline()}${panelIsian()}</div>
    <div class="ds-tumpuk">${kartuHitung()}${panelWawancara()}${S.push === 'aktif' ? '' : kartuNotif()}</div></div>`;
}
function grafikFormulir() {
  const total = aktif().length;
  return panel('Pengisian Formulir', `<table class="ds-tabel"><thead><tr><th>Formulir</th><th class="kanan">Terkirim</th><th class="kanan">Belum</th></tr></thead><tbody>${S.d.isian.map(f =>
    `<tr><td>${esc(f.nama)}${f.harian ? ' (hari ini)' : ''}</td><td class="kanan">${f.jumlah}</td><td class="kanan">${Math.max(0, total - f.jumlah)}</td></tr>`).join('')}</tbody></table>`, `dari ${total} peserta`);
}
function grafikWawancara() {
  const ids = new Set(aktif().map(p => p.id)), hitung = {};
  S.d.jadwal.forEach(j => { if (j.tgl && ids.has(j.id)) hitung[j.tgl] = (hitung[j.tgl] || 0) + 1; });
  const urut = Object.keys(hitung).sort();
  return panel('Wawancara per Tanggal', urut.length ? `<table class="ds-tabel"><thead><tr><th>Tanggal</th><th class="kanan">Peserta</th></tr></thead><tbody>${urut.map(x => `<tr><td>${tgl(x)}</td><td class="kanan">${hitung[x]}</td></tr>`).join('')}</tbody></table>`
    : '<p class="ds-kosong">Belum ada jadwal yang diisi.</p>');
}
function berandaPanitia() {
  const d = S.d, total = aktif().length;
  const ids = new Set(aktif().map(p => p.id)), terjadwal = d.jadwal.filter(j => j.tgl && ids.has(j.id)).length;
  const masuk = (d.isian || []).filter(f => !f.harian).reduce((n, f) => n + f.jumlah, 0);
  const lolos = d.kelola ? aktif().filter(p => d.putusan[p.id] === 'lulus').length : 0;
  const ke = (tab, teks) => `<button class="ds-taut" data-a="tab" data-v="${tab}">${teks}</button>`;
  const ringkas = [['Peserta SLS', ke('peserta', total)], ['Terjadwal wawancara', ke('jadwal', `${terjadwal} / ${total}`)]]
    .concat(d.isian && d.isian.length ? [['Formulir terkirim', ke('isian', masuk)]] : [])
    .concat(d.kelola ? [['Diputuskan lolos', ke('nilai', lolos)], ['Belum diputuskan', ke('nilai', aktif().filter(p => !d.putusan[p.id]).length)]] : []);
  return `<div class="ds-dua"><div class="ds-tumpuk">${kartuTimeline()}${d.isian && d.isian.length && total ? grafikFormulir() : ''}</div>
    <div class="ds-tumpuk">${kartuHitung()}${panel('Ringkasan', rincian(ringkas))}${grafikWawancara()}</div></div>`;
}

/* ---------- kerangka ---------- */
let diperbarui = Date.now();
function kerangka(menu, peran) {
  const m = menu.find(x => x[0] === S.tab) || menu[0];
  const sebagai = S.d.me.role === 'peserta' ? 'Peserta' : S.d.nakes ? 'Tenaga Kesehatan' : 'Panitia';
  return `<div class="ds"><div class="ds-lembar">
  <div class="ds-kop"><img src="logo.png" alt=""><div class="ds-nama"><b>Sumatera Leadership Summit 2027</b><span>LMD 243 · Chapter Padang</span></div>
    <div class="ds-akun"><span>Masuk sebagai <b>${esc(S.d.me.nama)}</b></span><small>${peran}</small>
      <span><button class="ds-taut" data-a="segarkan">Muat ulang</button> | <button class="ds-taut" data-a="keluar">Keluar</button></span></div></div>
  <div class="ds-marawa" aria-hidden="true"></div>
  <nav class="ds-nav" aria-label="Menu">${menu.map(([k, label, , lencana]) => `<button aria-selected="${k === m[0]}" data-a="tab" data-v="${k}">${label}${lencana ? `<em>${lencana}</em>` : ''}</button>`).join('')}</nav>
  <div class="ds-sapa"><span>Salamaik Datang, <b>${esc(S.d.me.nama)}</b> — ${sebagai} SLS 2027 Chapter Padang</span>
    <span>${tgl(new Date(Date.now() + WIB_MS).toISOString().slice(0, 10))}, <span id="ds-jam">${jamTeks(Date.now())}</span> WIB</span></div>
  <div class="ds-konten"><h2 class="ds-judulhal">${m[1]}</h2>${m[2]()}</div>
  <div class="ds-kaki">Panitia Sumatera Leadership Summit 2027 · LMD 243 Chapter Padang</div>
  </div></div>`;
}

/* ---------- realtime ---------- */
let tandaAgenda = '';
const tanda = t => hariWib(t) + agenda(t).map(a => a.status).join();
async function perbaruiDiam() {
  if (!S.d || S.isi || S.tab !== 'beranda' || sibuk || document.visibilityState !== 'visible') return;
  const token = S.token;
  diperbarui = Date.now();
  try {
    const d = await api('data');
    // hasilnya diabaikan kalau pengguna sudah berpindah halaman atau keluar
    if (S.token !== token || !S.d || S.isi || S.tab !== 'beranda' || sibuk) return;
    S.d = d; render();
  } catch (e) { /* dicoba lagi pada putaran berikutnya */ }
}
setInterval(() => {
  if (!S.d || S.isi) return;
  const t = Date.now(), jam = $('#ds-jam'), h = $('#ds-hitung');
  if (jam) jam.textContent = jamTeks(t);
  if (h) h.textContent = angkaHitung(Number(h.dataset.ke), t);
  const baru = tanda(t);
  if (tandaAgenda && baru !== tandaAgenda && S.tab === 'beranda') { render(); diperbarui = 0; }
  tandaAgenda = baru;
  if (t - diperbarui >= 60000) perbaruiDiam();
}, 1000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - diperbarui > 15000) perbaruiDiam(); });
