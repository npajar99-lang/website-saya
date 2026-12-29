"use strict";
/* Kerangka dashboard, beranda, dan timeline yang berjalan realtime. Fungsi di sini dipanggil dari app.js. */

// Agenda seleksi. Tanggal tahap yang diubah panitia di menu Tahapan menggantikan tanggal bawaan di sini.
const AGENDA = [
  ['sosialisasi', 'Sosialisasi Teknis Seleksi LMD', '2026-12-29', '2026-12-29', '20:00'],
  ['asesmen', 'Assessment Test', '2026-12-30', '2026-12-31'],
  ['wawancara', 'Wawancara dan MCU', '2027-01-01', '2027-01-11'],
  ['pembiasaan', 'Pembiasaan Fisik', '2027-01-01', '2027-01-07'],
  ['fisik', 'Tes Fisik', '2027-01-08', '2027-01-09'],
  ['akhir', 'Pengumuman Kelolosan Tahap Akhir', '2027-01-13', '2027-01-13'],
  ['tm', 'Technical Meeting LMD', '2027-01-15', '2027-01-15']
];
const HARI_MS = 864e5, WIB_MS = 7 * 3600e3;
const BLN3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const hariWib = ms => Math.floor((ms + WIB_MS) / HARI_MS);
const nomorHari = s => Math.floor(Date.parse(s + 'T00:00:00Z') / HARI_MS);
const tglPendek = s => { const d = new Date(s + 'T00:00:00Z'); return `${d.getUTCDate()} ${BLN3[d.getUTCMonth()]}`; };
const rentangPendek = a => a.mulai === a.selesai ? tglPendek(a.mulai) : a.mulai.slice(0, 7) === a.selesai.slice(0, 7) ? `${Number(a.mulai.slice(8))}–${tglPendek(a.selesai)}` : `${tglPendek(a.mulai)} – ${tglPendek(a.selesai)}`;

function agenda(sekarang) {
  const tahap = (S.d && S.d.tahap) || [];
  const daftar = AGENDA.map(([id, nama, mulai, selesai, jam]) => {
    const t = tahap.find(x => x.id === id);
    const a = t && t.mulai ? { id, nama: id === 'wawancara' && t.nama === 'Wawancara' ? nama : t.nama, mulai: t.mulai, selesai: t.selesai || t.mulai } : { id, nama, mulai, selesai };
    if (jam && a.mulai === mulai) a.jam = jam; // jam bawaan hanya berlaku kalau tanggalnya tidak diubah panitia
    return a;
  });
  tahap.forEach(t => { if (t.tampil && t.mulai && !AGENDA.some(a => a[0] === t.id)) daftar.push({ id: t.id, nama: t.nama, mulai: t.mulai, selesai: t.selesai || t.mulai }); });
  daftar.forEach(a => {
    // Tahap tanpa jam dihitung dari 00.00; semua tahap berakhir 23.59 WIB.
    a.awal = Date.parse(a.mulai + 'T' + (a.jam || '00:00') + ':00+07:00');
    a.akhir = Date.parse(a.selesai + 'T23:59:59+07:00');
    a.status = sekarang < a.awal ? 'nanti' : sekarang > a.akhir ? 'lewat' : 'kini';
  });
  return daftar.sort((a, b) => a.awal - b.awal || a.akhir - b.akhir);
}
const sisaHari = (a, sekarang) => { const n = nomorHari(a.mulai) - hariWib(sekarang); return n <= 0 ? 'Hari Ini' : n === 1 ? 'Besok' : `H-${n}`; };

/* ---------- baris rapi: sakelar dan menu tiga titik ---------- */
const sakelar = (nyala, data, nama, teks) => `<button type="button" role="switch" class="sk" aria-checked="${!!nyala}" aria-label="${esc(nama)}" data-t="${teks.join('|')}" ${data}><span>${teks[nyala ? 0 : 1]}</span><i></i></button>`;
// sakelar langsung bergeser saat ditekan; kalau server menolak, halaman digambar ulang ke keadaan sebenarnya
async function geser(b, kirim) {
  if (b.classList.contains('sk')) { const n = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', n); b.firstChild.textContent = b.dataset.t.split('|')[n ? 0 : 1]; }
  try { await kirim(); await muat(); } catch (e) { render(); throw e; }
}
const menuLain = (isi, nama) => `<details class="mn"><summary aria-label="Pilihan lain: ${esc(nama)}" title="Pilihan lain"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg></summary><div>${isi}</div></details>`;
document.addEventListener('click', e => document.querySelectorAll('.mn[open]').forEach(m => { if (!m.contains(e.target) || e.target.closest('.mn>div')) m.open = false; }));
document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.mn[open]').forEach(m => { m.open = false; m.firstChild.focus(); }); });
document.addEventListener('toggle', e => {
  const m = e.target; if (!m.classList || !m.classList.contains('mn') || !m.open) return;
  m.classList.remove('atas'); const r = m.lastChild.getBoundingClientRect();
  if (r.bottom > innerHeight - 8 && m.getBoundingClientRect().top > r.height + 90) m.classList.add('atas');
}, true);

/* ---------- ikon ---------- */
const GARIS_IKON = {
  beranda: 'M4 11 12 4l8 7M6 10v10h12V10',
  isian: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  amalan: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5zM16 5l1 2 2 1-2 1-1 2-1-2-2-1 2-1z',
  pfisik: 'M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10',
  wawancara: 'M5 5h14v10H10l-4 4v-4H5zM9 10h.01M12 10h.01M15 10h.01',
  tahapan: 'M6 21V4h11l-2 4 2 4H6',
  chat: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.600-7 10-7 10zM9 11h2l1-2 1.500 4 1-2h1',
  tahap: 'M6 21V4h11l-2 4 2 4H6',
  peserta: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M18 14c2 1 3 3 3 6',
  jadwal: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  kiriman: 'M4 14v6h16v-6M12 15V4M8 8l4-4 4 4',
  nilai: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  umum: 'M4 10v4h3l8 5V5l-8 5zM18 9a4 4 0 0 1 0 6',
  anonim: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
  galeri: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',
  ibadah: 'M4 20v-7a8 8 0 0 1 16 0v7M3 20h18M10 20v-4a2 2 0 0 1 4 0v4M12 5V2',
  bingkai: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M9 15l3-6 3 6z',
  tampilan: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  info: 'M4 11 12 4l8 7M6 10v10h12V10',
  muat: 'M20 11a8 8 0 1 0-2 6M20 4v7h-7',
  keluar: 'M14 4H5v16h9M10 12h11M17 8l4 4-4 4'
};
const ikon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GARIS_IKON[k] || GARIS_IKON.isian}"/></svg>`;

/* ---------- jam dan hitung mundur ---------- */
const jamTeks = ms => new Date(ms).toLocaleTimeString('en-GB', { timeZone: 'Asia/Jakarta', hour12: false });
function sasaran(sekarang) {
  const ag = agenda(sekarang), kini = ag.filter(a => a.status === 'kini'), depan = ag.find(a => a.status === 'nanti');
  if (depan) return { judul: depan.nama, label: 'Menuju', ke: depan.awal, tanggal: rentangPendek(depan) + (depan.jam ? ` · ${depan.jam.replace(':', '.')} WIB` : ''), kini };
  if (kini.length) { const a = kini.slice().sort((x, y) => x.akhir - y.akhir)[0]; return { judul: a.nama, label: 'Berakhir dalam', ke: a.akhir, tanggal: rentangPendek(a), kini: [] }; }
  return null;
}
function angkaHitung(ke, sekarang) {
  let s = Math.max(0, Math.ceil((ke - sekarang) / 1000));
  const h = Math.floor(s / 86400); s %= 86400;
  return [['hari', h], ['jam', Math.floor(s / 3600)], ['menit', Math.floor(s % 3600 / 60)], ['detik', s % 60]]
    .map(([l, v]) => `<div><b>${String(v).padStart(2, '0')}</b><small>${l}</small></div>`).join('');
}
function kartuHitung() {
  const t = Date.now(), s = sasaran(t);
  if (!s) return `<section class="ds-card ds-gelap"><small>Agenda</small><h3>Seluruh Agenda Sudah Selesai</h3></section>`;
  return `<section class="ds-card ds-gelap">${s.kini.length ? `<p class="ds-kini"><i></i>Sedang berlangsung: ${s.kini.map(a => esc(a.nama)).join(', ')}</p>` : ''}
    <small>${s.label}</small><h3>${esc(s.judul)}</h3><p>${s.tanggal}</p><div class="ds-hitung" id="ds-hitung" data-ke="${s.ke}">${angkaHitung(s.ke, t)}</div></section>`;
}
function kartuTimeline() {
  const t = Date.now(), ag = agenda(t), lewat = ag.filter(a => a.status === 'lewat').length;
  return `<section class="ds-card"><div class="ds-judul"><h3>Timeline</h3><small><i class="ds-titik"></i>${lewat} dari ${ag.length} selesai</small></div>
  <ol class="ds-tl">${ag.map(a => {
    const persen = a.status === 'kini' ? Math.min(100, Math.round((t - a.awal) / (a.akhir - a.awal) * 100)) : 0;
    const label = a.status === 'lewat' ? '✓ Selesai' : a.status === 'kini' ? '● Berlangsung' : sisaHari(a, t);
    return `<li class="${a.status}"><span class="ds-tgl">${rentangPendek(a)}</span><div><b>${esc(a.nama)}</b>${a.status === 'kini' ? `<span class="ds-bar"><i style="width:${persen}%"></i></span>` : ''}</div><em>${label}</em></li>`;
  }).join('')}</ol></section>`;
}

/* ---------- beranda ---------- */
function kartuAngka(judul, nilai, sub, k, tab) {
  return `<${tab ? `button data-a="tab" data-v="${tab}"` : 'div'} class="ds-card ds-angka"><span><small>${judul}</small><b>${nilai}</b><em>${sub}</em></span><i>${ikon(k)}</i></${tab ? 'button' : 'div'}>`;
}
const salamKini = () => { const j = Number(jamTeks(Date.now()).slice(0, 2)); return j >= 4 && j < 11 ? 'Selamat Pagi' : j >= 11 && j < 15 ? 'Selamat Siang' : j >= 15 && j < 18 ? 'Selamat Sore' : 'Selamat Malam'; };
function kartuSambut(tombol) {
  return `<section class="ds-card ds-sambut"><div><small>${salamKini()}</small><h3>${esc(S.d.me.nama)}</h3><p>Sumatera Leadership Summit (SLS) 2027 Chapter Padang</p>${tombol || ''}</div></section>`;
}
const cincin = (n, dari) => {
  const k = 2 * Math.PI * 42, p = dari ? n / dari : 0;
  return `<svg class="ds-cincin" viewBox="0 0 100 100" role="img" aria-label="${n} dari ${dari} formulir terkirim"><circle cx="50" cy="50" r="42"/>${p ? `<circle class="isi" cx="50" cy="50" r="42" stroke-dasharray="${(k * p).toFixed(1)} ${k.toFixed(1)}" transform="rotate(-90 50 50)"/>` : ''}<text x="50" y="50" dy=".35em" text-anchor="middle">${Math.round(p * 100)}%</text></svg>`;
};
function berandaPeserta() {
  const d = S.d, j = d.jadwal, isian = d.isian || [], t = Date.now();
  const sekali = isian.filter(f => !f.harian), terkirim = sekali.filter(f => f.terkirim).length;
  const harian = isian.find(f => f.harian);
  const perlu = isian.filter(f => !f.terkirim && (f.menit && f.mulai ? f.sisa > 0 : f.buka) && !sudahTutup(f));
  const depan = agenda(t).find(a => a.status !== 'lewat');
  const b = salatBerikut();
  return `${kartuMaklumat()}${d.belumAnonim ? `<div class="ds-card ds-tugas"><span>${d.belumAnonim} pesan anonim baru</span><button class="btn fill sm" data-a="tab" data-v="anonim">Buka</button></div>` : ''}${d.belum ? `<div class="ds-card ds-tugas"><span>${d.belum} pesan baru dari Nakes</span><button class="btn fill sm" data-a="tab" data-v="chat">Buka Chat</button></div>` : ''}${d.hasil ? `<div class="ds-card ds-hasil"><h3>${d.hasil.putusan === 'lulus' ? 'Kamu Dinyatakan LOLOS' : 'Pengumuman: Belum Lolos'}</h3><p>${esc(d.hasil.pesan)}</p></div>` : ''}
  ${lmTempat('tahapan', 'Lihat Tahapan Seleksi')}<div class="ds-dua">${terlihat('avatar') ? kartuAvatar() : kartuSambut(d.isian ? '<button class="btn fill sm" data-a="tab" data-v="isian">Buka Isian</button>' : '')}<div class="ds-tumpuk">${kartuHitung()}${terlihat('ibadah') ? `<button class="ds-card ib-chip" data-ib="buka"><span><small>${esc(b.k.n)}</small><b>${b.nama} ${b.jam}</b></span><em id="ib-sisa">${sisaTeksSalat(b.ms)}</em></button>` : ''}</div></div>
  ${S.push === 'aktif' ? '' : kartuNotif()}
  <div class="ds-baris4">
    ${d.isian ? kartuAngka('Isian Terkirim', `${terkirim}<span>/${sekali.length}</span>`, perlu.length ? `${perlu.length} menunggu diisi` : 'Tidak ada yang menunggu', 'isian', 'isian') : ''}
    ${harian && terlihat('amalan') ? kartuAngka(terpisah() ? 'Amalan Yaumi' : 'Amalan Harian', `${harian.hari || 0}<span> hari</span>`, harian.terkirim ? 'Hari ini sudah diisi' : harian.buka ? 'Hari ini belum diisi' : ketTutup(harian), 'amalan', 'amalan') : ''}
    ${!terlihat('wawancara') ? '' : kartuAngka('Wawancara', j && j.tgl ? tglPendek(j.tgl) : '–', j && j.tgl ? `${esc(j.jam) || 'jam menyusul'}${j.pw ? ' · ' + esc(j.pw) : ''}` : 'Jadwal menyusul', 'wawancara', 'wawancara')}
    ${kartuAngka('Agenda Terdekat', depan ? (depan.status === 'kini' ? 'Kini' : sisaHari(depan, t)) : '✓', depan ? esc(depan.nama) : 'Semua selesai', 'jadwal', 'tahapan')}
  </div>
  ${kartuCp()}${kartuPapan()}${kartuSlide()}
  <div class="ds-dua">${kartuTimeline()}${d.isian ? `<div class="ds-tumpuk"><section class="ds-card ds-tengah"><h3>Kelengkapan Isian</h3>${cincin(terkirim, sekali.length)}<p>${terkirim} dari ${sekali.length} formulir terkirim</p></section>
    <section class="ds-card"><h3>Perlu Kamu Kerjakan</h3>${perlu.map(f => `<div class="ds-tugas"><span>${esc(f.nama)}</span><button class="btn fill sm" data-a="bukaisian" data-id="${esc(f.id)}">${f.menit ? (f.mulai ? 'Lanjutkan' : 'Mulai') : 'Isi'}</button></div>`).join('') || '<p class="ds-kosong">Tidak ada isian yang menunggu.</p>'}</section></div>` : ''}</div>${kartuGaleri()}`;
}
// bar "Butuh bantuan?": di halaman masuk dua CP, di beranda peserta CP yang sejenis. Nomornya dari server, tidak ditulis di kode ini.
const NAMA_CP = { P: 'CP Perempuan', L: 'CP Laki-laki' }, tulisWa = n => n.replace(/^62(\d{3})(\d{4})(\d+)$/, '0$1-$2-$3');
const GBR_CHAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.4L3.5 20.4l1.4-4.3A8.5 8.5 0 1 1 20.5 11.6Z"/><path d="M8.5 10h7M8.5 13.4h4.6"/></svg>';
function barBantuan(cp, nama, ket) {
  const ada = Object.keys(NAMA_CP).filter(k => (cp || {})[k]); if (!ada.length) return '';
  const pesan = encodeURIComponent(`Assalamu'alaikum, Kak. Saya ${nama || '(nama)'}, peserta SLS 2027 Chapter Padang.\n\n`);
  return `<section class="bt" id="bantuan"><div><h3>Butuh Bantuan?</h3><p>${ket}</p></div><div class="bt-cp">${ada.map(k => `<a href="https://wa.me/${esc(cp[k])}?text=${pesan}" target="_blank" rel="noopener">${GBR_CHAT}<span><b>${ada.length > 1 ? NAMA_CP[k] : 'Hubungi ' + NAMA_CP[k]}</b><small>${esc(tulisWa(cp[k]))}</small></span></a>`).join('')}</div></section>`;
}
const kartuCp = () => barBantuan(S.d.cp, S.d.me.nama, 'Pertanyaan seputar seleksi, jadwal, atau akun.');
const bantuanMasuk = () => barBantuan(S.cp, S.pilih && S.lg === 'peserta' ? S.pilih.nama : '', 'Lupa PIN atau namamu tidak ditemukan? Hubungi panitia.');
// diambil tanpa api() supaya galat apa pun tidak mengganggu orang yang sedang masuk
async function muatBantuan() {
  try { S.cp = JSON.parse(localStorage.getItem('sls_cp') || 'null'); } catch (e) { /* tidak ada simpanan */ }
  if (S.token || S.pw || !window.SELEKSI_API) return;
  try {
    const j = await (await fetch(window.SELEKSI_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: '{"act":"bantuan"}' })).json(); if (!j.ok || !j.cp) return;
    S.cp = j.cp; simpan('sls_cp', JSON.stringify(j.cp)); const el = $('#msk-cp'); if (el) el.innerHTML = bantuanMasuk();
  } catch (e) { /* bar bantuan tidak wajib */ }
}
function grafikFormulir() {
  const total = aktif().length;
  return `<section class="ds-card"><div class="ds-judul"><h3>Pengisian Formulir</h3><small>dari ${total} peserta</small></div>
  ${S.d.isian.map(f => `<div class="ds-hbar" title="${esc(f.nama)}: ${f.jumlah} dari ${total} peserta"><span>${esc(f.nama)}${f.harian ? ' (hari ini)' : ''}</span><span class="ds-bar"><i style="width:${total ? f.jumlah / total * 100 : 0}%"></i></span><b>${f.jumlah}</b></div>`).join('')}</section>`;
}
function grafikWawancara() {
  const ids = new Set(aktif().map(p => p.id)), hitung = {};
  S.d.jadwal.forEach(j => { if (j.tgl && ids.has(j.id)) hitung[j.tgl] = (hitung[j.tgl] || 0) + 1; });
  const w = agenda(Date.now()).find(a => a.id === 'wawancara'), hari = new Set(Object.keys(hitung));
  for (let n = nomorHari(w.mulai); n <= nomorHari(w.selesai) && hari.size < 31; n++) hari.add(new Date(n * HARI_MS).toISOString().slice(0, 10));
  const urut = [...hari].sort(), maks = Math.max(1, ...Object.values(hitung));
  return `<section class="ds-card"><div class="ds-judul"><h3>Wawancara per Tanggal</h3></div>
  ${Object.keys(hitung).length ? `<div class="ds-kolom">${urut.map(s => `<div title="${tgl(s)}: ${hitung[s] || 0} peserta"><b>${hitung[s] || ''}</b><i style="height:${(hitung[s] || 0) / maks * 100}px"></i><small>${Number(s.slice(8))}<br>${BLN3[Number(s.slice(5, 7)) - 1]}</small></div>`).join('')}</div>`
    : '<p class="ds-kosong">Belum ada jadwal yang diisi.</p>'}</section>`;
}
function berandaPanitia() {
  const d = S.d, total = aktif().length, t = Date.now();
  const ids = new Set(aktif().map(p => p.id)), terjadwal = d.jadwal.filter(j => j.tgl && ids.has(j.id)).length;
  const masuk = (d.isian || []).filter(f => !f.harian).reduce((n, f) => n + f.jumlah, 0);
  const depan = agenda(t).find(a => a.status !== 'lewat');
  const lolos = d.kelola ? aktif().filter(p => d.putusan[p.id] === 'lulus').length : 0;
  return `${kartuMaklumat()}${d.chat === 'balas' ? `${d.belum ? `<div class="ds-card ds-tugas"><span>${d.belum} pesan baru dari peserta</span><button class="btn fill sm" data-a="tab" data-v="chat">Buka Chat</button></div>` : ''}${S.push === 'aktif' ? '' : kartuNotif()}` : ''}${d.isian && d.isian.length ? lmTempat('isian', 'Lihat Jawaban Peserta', d.ekspor) : lmTempat('jadwal', 'Lihat Jadwal Wawancara', d.ekspor)}
  <div class="ds-baris4">
    ${kartuAngka('Peserta SLS', total, total ? 'akun aktif' : 'Belum dimasukkan', 'peserta', 'peserta')}
    ${kartuAngka('Jadwal Wawancara', `${terjadwal}<span>/${total}</span>`, 'peserta terjadwal', 'jadwal', 'jadwal')}
    ${d.isian && d.isian.length ? kartuAngka('Formulir Terkirim', masuk, 'di luar isian harian', 'isian', 'isian') : ''}
    ${d.kelola ? kartuAngka('Diputuskan Lolos', lolos, `${aktif().filter(p => !d.putusan[p.id]).length} belum diputuskan`, 'nilai', 'nilai')
      : kartuAngka('Agenda Terdekat', depan ? (depan.status === 'kini' ? 'Kini' : sisaHari(depan, t)) : '✓', depan ? esc(depan.nama) : 'Semua selesai', 'tahapan')}
  </div>
  ${kartuPapan()}${kartuSlide()}
  <div class="ds-dua"><div class="ds-tumpuk">${kartuHitung()}${kartuTimeline()}</div><div class="ds-tumpuk">${d.isian && d.isian.length && total ? grafikFormulir() : ''}${grafikWawancara()}</div></div>${kartuGaleri()}`;
}
function berandaNakes() {
  return `${kartuMaklumat()}${lmTempat()}<div class="ds-dua">${kartuTimeline()}${kartuHitung()}</div>${kartuPapan()}${kartuSlide()}${kartuGaleri()}`;
}

/* ---------- kerangka ---------- */
let diperbarui = Date.now();
function kerangka(menu, peran) {
  const m = menu.find(x => x[0] === S.tab) || menu[0];
  return `<div class="ds">
  <aside class="ds-sisi"><div class="ds-merek"><img src="logo.png" alt=""><b>SLS 2027<small>Chapter Padang</small></b></div>
    <nav class="ds-nav" aria-label="Menu">${menu.map(([k, label, , lencana]) => `<button aria-selected="${k === m[0]}" data-a="tab" data-v="${k}"><i>${ikon(k)}</i><span>${label}</span>${lencana ? `<em>${lencana}</em>` : ''}</button>`).join('')}</nav>
    <div class="ds-akun"><b>${esc(S.d.me.nama)}</b><small>${peran}</small></div></aside>
  <div class="ds-isi">
    <div class="ds-atas"><div><small>SLS 2027 / ${m[1]}</small><h2>${m[1]}</h2></div>
      <div class="ds-alat"><div class="ds-jam"><b id="ds-jam">${jamTeks(Date.now())}</b><small>${tgl(new Date(Date.now() + WIB_MS).toISOString().slice(0, 10))} · WIB</small></div>
        ${S.d.me.role === 'panitia' ? '<button class="ds-ikonbtn" data-pin="buka" title="Ganti PIN" aria-label="Ganti PIN"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15.5" r="4"/><path d="m11 12.5 8.5-8.5M16 7.5l3 3M13.5 10l2 2"/></svg></button>' : ''}
        ${typeof tombolSenyap === 'function' ? tombolSenyap() : ''}
        <button class="ds-ikonbtn" data-a="segarkan" title="Muat ulang data" aria-label="Muat ulang data">${ikon('muat')}</button>
        <button class="ds-ikonbtn" data-a="keluar" title="Keluar" aria-label="Keluar">${ikon('keluar')}</button></div></div>
    ${typeof tombolPandu === 'function' && S.d.me.role === 'peserta' ? tombolPandu(m[0]) : ''}${m[2]()}
  </div></div>`;
}

/* ---------- realtime ---------- */
let tandaAgenda = '';
const tanda = t => hariWib(t) + agenda(t).map(a => a.status).join();
async function perbaruiDiam() {
  if (!S.d || S.isi || S.tab !== 'beranda' || sibuk || document.visibilityState !== 'visible') return;
  const token = S.token, awal = revisi;
  diperbarui = Date.now();
  try {
    const d = await api('data');
    // hasilnya diabaikan kalau pengguna sudah berpindah halaman atau keluar
    if (S.token !== token || revisi !== awal || !S.d || S.isi || S.tab !== 'beranda' || sibuk) return;
    S.d = d; render();
  } catch (e) { /* dicoba lagi pada putaran berikutnya */ }
}
setInterval(() => {
  if (!S.d && $('#ds-hitung')) { const h = $('#ds-hitung'); h.innerHTML = angkaHitung(Number(h.dataset.ke), Date.now()); return; }
  if (!S.d || S.isi) return;
  const t = Date.now(), jam = $('#ds-jam'), h = $('#ds-hitung');
  if (jam) jam.textContent = jamTeks(t);
  if (h) h.innerHTML = angkaHitung(Number(h.dataset.ke), t);
  const baru = tanda(t);
  if (tandaAgenda && baru !== tandaAgenda && S.tab === 'beranda') { render(); diperbarui = 0; }
  tandaAgenda = baru;
  if (t - diperbarui >= (S.d.me.role === 'peserta' ? 150000 : 60000)) perbaruiDiam();
}, 1000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - diperbarui > 15000) perbaruiDiam(); });
