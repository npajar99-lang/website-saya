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

/* ---------- ikon ---------- */
const GARIS_IKON = {
  beranda: 'M4 11 12 4l8 7M6 10v10h12V10',
  isian: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  amalan: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5zM16 5l1 2 2 1-2 1-1 2-1-2-2-1 2-1z',
  wawancara: 'M5 5h14v10H10l-4 4v-4H5zM9 10h.01M12 10h.01M15 10h.01',
  tahapan: 'M6 21V4h11l-2 4 2 4H6',
  chat: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.600-7 10-7 10zM9 11h2l1-2 1.500 4 1-2h1',
  tahap: 'M6 21V4h11l-2 4 2 4H6',
  peserta: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M18 14c2 1 3 3 3 6',
  jadwal: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  kiriman: 'M4 14v6h16v-6M12 15V4M8 8l4-4 4 4',
  nilai: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  umum: 'M4 10v4h3l8 5V5l-8 5zM18 9a4 4 0 0 1 0 6',
  muat: 'M20 11a8 8 0 1 0-2 6M20 4v7h-7',
  keluar: 'M14 4H5v16h9M10 12h11M17 8l4 4-4 4'
};
const ikon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GARIS_IKON[k] || GARIS_IKON.isian}"/></svg>`;

/* ---------- jam dan hitung mundur ---------- */
const jamTeks = ms => new Date(ms).toLocaleTimeString('en-GB', { timeZone: 'Asia/Jakarta', hour12: false });
function sasaran(sekarang) {
  const ag = agenda(sekarang), kini = ag.filter(a => a.status === 'kini'), depan = ag.find(a => a.status === 'nanti');
  if (depan) return { judul: depan.nama, label: 'Menuju', ke: depan.awal, tanggal: rentangPendek(depan), kini };
  if (kini.length) { const a = kini.slice().sort((x, y) => x.akhir - y.akhir)[0]; return { judul: a.nama, label: 'Berakhir dalam', ke: a.akhir, tanggal: rentangPendek(a), kini: [] }; }
  return null;
}
function angkaHitung(ke, sekarang) {
  let s = Math.max(0, Math.ceil((ke - sekarang) / 1000));
  const h = Math.floor(s / 86400); s %= 86400;
  return [['hari', h], ['jam', Math.floor(s / 3600)], ['menit', Math.floor(s % 3600 / 60)], ['detik', s % 60]]
    .map(([l, v]) => `<div><b>${String(v).padStart(2, '0')}</b><small>${l}</small></div>`).join('');
}
const panel = (judul, isi, ket, kelas) => `<section class="ds-panel${kelas || ''}"><header><h3>${judul}</h3>${ket ? `<small>${ket}</small>` : ''}</header>${isi}</section>`;
const tag = (teks, jenis) => `<span class="ds-tag${jenis ? ' ' + jenis : ''}">${teks}</span>`;
function kartuHitung() {
  const t = Date.now(), s = sasaran(t);
  if (!s) return panel('Agenda Terdekat', '<p class="ds-kosong">Seluruh agenda sudah selesai.</p>');
  return panel('Agenda Terdekat', `<div class="ds-badan">${s.kini.length ? `<p class="ds-kini"><i></i>Sedang berlangsung: ${s.kini.map(a => esc(a.nama)).join(', ')}</p>` : ''}
    <small class="ds-label">${s.label}</small><b class="ds-utama">${esc(s.judul)}</b><span class="ds-redup">${s.tanggal}</span><div class="ds-hitung" id="ds-hitung" data-ke="${s.ke}">${angkaHitung(s.ke, t)}</div></div>`);
}
function kartuTimeline() {
  const t = Date.now(), ag = agenda(t), lewat = ag.filter(a => a.status === 'lewat').length;
  return panel('Timeline Kegiatan', `<table class="ds-tabel"><thead><tr><th class="no">No</th><th>Kegiatan</th><th class="lebar">Tanggal</th><th class="kanan">Status</th></tr></thead><tbody>${ag.map((a, i) => {
    const status = a.status === 'lewat' ? tag('Selesai') : a.status === 'kini' ? tag('Berlangsung', 'aktif') : tag(sisaHari(a, t), 'nanti');
    return `<tr class="${a.status}"><td class="no">${i + 1}</td><td><b>${esc(a.nama)}</b><small class="hp">${rentangPendek(a)}</small></td><td class="lebar">${rentangPendek(a)}</td><td class="kanan">${status}</td></tr>`;
  }).join('')}</tbody></table>`, `${lewat} dari ${ag.length} selesai`);
}

/* ---------- beranda ---------- */
function banner(sebagai) {
  return `<div class="ds-banner"><h1>Salamaik Datang, <span>${esc(S.d.me.nama)}</span> — ${sebagai} SLS 2027 Chapter Padang</h1></div>`;
}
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
  return `<tr><td><b>${esc(f.nama)}</b><small class="hp">${ket}</small></td><td>${status}</td><td class="lebar">${ket}</td><td class="kanan">${aksi ? `<button class="btn sm${aksi === 'Lihat' || aksi === 'Ubah' ? '' : ' fill'}" data-a="bukaisian" data-id="${esc(f.id)}">${aksi}</button>` : ''}</td></tr>`;
}
function panelIsian() {
  const isian = S.d.isian;
  if (!isian) return '';
  const sekali = isian.filter(f => !f.harian), terkirim = sekali.filter(f => f.terkirim).length;
  return panel('Status Kelengkapan Isian', `<div class="ds-maju" role="img" aria-label="${terkirim} dari ${sekali.length} formulir terkirim"><i style="width:${sekali.length ? terkirim / sekali.length * 100 : 0}%"></i></div>
    <table class="ds-tabel"><thead><tr><th>Formulir</th><th>Status</th><th class="lebar">Keterangan</th><th class="kanan">Aksi</th></tr></thead><tbody>${isian.map(barisIsian).join('')}</tbody></table>`, `${terkirim} dari ${sekali.length} terkirim`);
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
  return `${banner('Peserta')}
  ${d.hasil ? pemberitahuan(`<b>${d.hasil.putusan === 'lulus' ? 'Kamu dinyatakan LOLOS' : 'Pengumuman: belum lolos'}</b><p>${esc(d.hasil.pesan)}</p>`, '', ' penting') : ''}
  ${d.belum ? pemberitahuan(`<b>${d.belum} pesan baru dari Nakes</b>`, '<button class="btn fill sm" data-a="tab" data-v="chat">Buka chat</button>', ' penting') : ''}
  <div class="ds-dua"><div class="ds-tumpuk">${kartuTimeline()}${panelIsian()}</div>
    <div class="ds-tumpuk">${kartuHitung()}${panelWawancara()}${S.push === 'aktif' ? '' : kartuNotif()}</div></div>`;
}
function grafikFormulir() {
  const total = aktif().length;
  return panel('Pengisian Formulir', `<table class="ds-tabel"><thead><tr><th>Formulir</th><th class="lebar">Kemajuan</th><th class="kanan">Terkirim</th></tr></thead><tbody>${S.d.isian.map(f =>
    `<tr><td><b>${esc(f.nama)}${f.harian ? ' (hari ini)' : ''}</b></td><td class="lebar"><span class="ds-maju kecil"><i style="width:${total ? f.jumlah / total * 100 : 0}%"></i></span></td><td class="kanan">${f.jumlah} / ${total}</td></tr>`).join('')}</tbody></table>`, `dari ${total} peserta`);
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
  return `${banner('Panitia')}
  <div class="ds-dua"><div class="ds-tumpuk">${kartuTimeline()}${d.isian && d.isian.length && total ? grafikFormulir() : ''}</div>
    <div class="ds-tumpuk">${kartuHitung()}${panel('Ringkasan', rincian(ringkas))}${grafikWawancara()}</div></div>`;
}

/* ---------- kerangka ---------- */
let diperbarui = Date.now();
function kerangka(menu, peran) {
  const m = menu.find(x => x[0] === S.tab) || menu[0];
  return `<div class="ds">
  <aside class="ds-sisi"><div class="ds-merek"><img src="logo.png" alt=""><b>Portal SLS 2027<small>Chapter Padang</small></b></div>
    <nav class="ds-nav" aria-label="Menu">${menu.map(([k, label, , lencana]) => `<button aria-selected="${k === m[0]}" data-a="tab" data-v="${k}"><i>${ikon(k)}</i><span>${label}</span>${lencana ? `<em>${lencana}</em>` : ''}</button>`).join('')}</nav>
    <div class="ds-akun"><b>${esc(S.d.me.nama)}</b><small>${peran}</small></div></aside>
  <div class="ds-isi">
    <div class="ds-atas"><div><small>Portal SLS 2027 / ${m[1]}</small><h2>${m[1]}</h2></div>
      <div class="ds-alat"><div class="ds-jam"><b id="ds-jam">${jamTeks(Date.now())}</b><small>${tgl(new Date(Date.now() + WIB_MS).toISOString().slice(0, 10))} · WIB</small></div>
        <button class="ds-ikonbtn" data-a="segarkan" title="Muat ulang data" aria-label="Muat ulang data">${ikon('muat')}</button>
        <button class="ds-ikonbtn" data-a="keluar" title="Keluar" aria-label="Keluar">${ikon('keluar')}</button></div></div>
    <div class="ds-konten">${m[2]()}</div>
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
  if (h) h.innerHTML = angkaHitung(Number(h.dataset.ke), t);
  const baru = tanda(t);
  if (tandaAgenda && baru !== tandaAgenda && S.tab === 'beranda') { render(); diperbarui = 0; }
  tandaAgenda = baru;
  if (t - diperbarui >= 60000) perbaruiDiam();
}, 1000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - diperbarui > 15000) perbaruiDiam(); });
