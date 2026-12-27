"use strict";
/* Halaman demo: web SLS yang sama, servernya tiruan di dalam browser. Tidak ada yang dikirim ke server asli. */
try { delete window.PushManager; } catch (e) { /* biarkan */ }
const DEMO = { langkah: 0, saya: 'd1' };
const NAMA_DEMO = ['Aisyah Rahmadani', 'Nabila Putri', 'Salma Khairunnisa', 'Hana Fitria', 'Zahra Amelia', 'Rani Oktavia', 'Dinda Maharani', 'Fadhil Akbar', 'Rizki Ramadhan', 'Hafiz Maulana', 'Ilham Saputra', 'Yusuf Hidayat'];
const M = Mesin(kodeServerDemo, [['panitia', 'kapro', 'Kapro'], ['panitia', 'sc', 'SC'], ['panitia', 'medik', 'Medik'], ...NAMA_DEMO.map((n, i) => ['peserta', 'd' + (i + 1), n])]);
if (Date.now() > Date.parse('2026-12-31T00:00:00+07:00')) M.jam.fix = Date.parse('2026-12-30T10:00:00+07:00'); // demo tetap bisa dipakai setelah masa wawancara
(() => {
  const token = M.masuk('panitia', 'sc');
  M.post({ act: 'impor', token, teks: NAMA_DEMO.map((_, i) => 'd' + (i + 1)).join('\n'), simpan: true });
  // dua pewawancara ikhwan sudah mengisi jam; Nur Aini dan Laila belum, supaya jam di langkah 2 persis yang diisi di langkah 1
  const jam = { pw3: { '2027-01-01': [9, 10, 13, 14], '2027-01-02': [8, 9, 10, 11], '2027-01-04': [19, 20, 21] }, pw4: { '2027-01-02': [13, 14, 15], '2027-01-03': [9, 10, 14, 15], '2027-01-05': [19, 20] } };
  Object.entries(jam).forEach(([id, bisa]) => M.post({ act: 'pwJam', token, id, bisa }));
  [[8, '2027-01-01', 10], [9, '2027-01-03', 14], [10, '2027-01-02', 9], [11, '2027-01-04', 20]].forEach(([n, tgl, j]) => M.post({ act: 'pilihJadwal', token: M.masuk('peserta', 'd' + n), tgl, jam: j, email: `peserta${n}@contoh.id` }));
})();
window.SELEKSI_API = 'demo:';
const fetchAsli = window.fetch.bind(window);
window.fetch = (u, o) => u === 'demo:' ? new Promise(ok => setTimeout(() => ok({ ok: true, json: async () => M.post(JSON.parse(o.body)) }), 120)) : fetchAsli(u, o);

const LANGKAH = ['SC Masuk, Salin Tautan', 'Pewawancara Isi Jam', 'Peserta Masuk, Pilih Jadwal', 'Pewawancara Dihubungi', 'Pewawancara Isi Notulensi', 'SC Memantau'];
const jadwalSaya = () => M.post({ act: 'data', token: M.masuk('peserta', DEMO.saya) }).jadwal;
const tautanDemo = () => M.post({ act: 'data', token: M.masuk('panitia', 'sc') }).pewawancara[0].kunci;
// petunjuk mengikuti apa yang sedang tampil di layar
function petunjukDemo() {
  const n = DEMO.langkah, d = S.d, pin = 'masukkan PIN <b class="dm-pin">DEMO</b>, lalu tekan Masuk.';
  if (n === 0) return DEMO.pesan ? 'Pesan ini yang diterima pewawancara. Tekan tautannya.' : !d ? (S.pilih ? `Sekarang ${pin}` : S.lg === 'panitia' ? `Pilih SC, ${pin}` : `Pilih tab Panitia, lalu SC, ${pin}`) : S.tab !== 'jadwal' ? 'Buka menu Jadwal Wawancara.' : 'Di baris Nur Aini, tekan "Salin Tautan", lalu kirim ke pewawancaranya.';
  if (n === 1) return S.jam ? 'Ketuk jam yang bisa di tiap hari, lalu tekan Simpan. Pewawancara tidak perlu PIN.' : 'Jam sudah tersimpan dan masih bisa diubah. Tekan Lanjut.';
  if (n === 2) return !d ? (S.pilih ? `Sekarang ${pin}` : S.lg !== 'peserta' ? 'Pilih tab Peserta.' : `Ketik <b class="dm-pin">Aisyah</b>, pilih namanya, ${pin}`) : S.tab !== 'wawancara' ? 'Buka menu Wawancara.' : d.jadwal && d.jadwal.tgl && !S.gantiJadwal ? 'Jadwal tersimpan. Tekan "Kirim Konfirmasi ke Pewawancara".' : 'Yang terbuka hanya jam yang tadi diisi. Pilih tanggal dan jam, isi email, lalu tekan Ambil.';
  if (n === 3) return 'Yang sampai ke pewawancara: WhatsApp, undangan Google Kalender, dan email pengingat 1 jam sebelumnya.';
  if (n === 4) return S.nt ? 'Isi sambil mewawancarai, lalu tekan Kirim. Pertanyaan di demo ini hanya contoh.' : !S.pwd || !S.pwd.peserta.length ? 'Belum ada peserta. Pilih jadwal dulu di langkah 3.' : S.pwd.peserta.some(p => p.isi) ? 'Notulensi terkirim. Tekan Lanjut.' : 'Pewawancara membuka tautan yang sama. Tekan "Isi Notulensi".';
  return 'Status peserta berubah sendiri. Terlihat juga siapa yang belum mengisi jam dan belum memilih jadwal.';
}
function gambarBar() {
  $('#demo-bar').innerHTML = `<div class="dm-atas"><b>DEMO</b><span>Data contoh, tidak masuk ke web asli. <a href="demo/asesmen.html">Demo Assessment</a></span><button type="button" data-dm="ulang">Ulangi dari Awal</button></div>
  <div class="dm-langkah">${LANGKAH.map((n, i) => `<button type="button" data-dm="${i}" aria-label="Langkah ${i + 1}: ${n}" aria-current="${i === DEMO.langkah ? 'step' : 'false'}"><i>${i + 1}</i><span>${n}</span></button>`).join('')}</div>
  <div class="dm-petunjuk"><p id="dm-teks" role="status"></p>${DEMO.langkah < LANGKAH.length - 1 ? `<button type="button" data-dm="${DEMO.langkah + 1}">Lanjut</button>` : ''}</div>`;
  DEMO.teks = ''; segarkanPetunjuk();
}
function segarkanPetunjuk() { const t = petunjukDemo(); if (t !== DEMO.teks) { DEMO.teks = t; $('#dm-teks').innerHTML = t; } }
setInterval(() => {
  if ($('#dm-teks')) segarkanPetunjuk();
  // kolom PIN langsung terlihat setelah nama dipilih, termasuk di layar laptop yang pendek
  const p = document.querySelector('[data-f=login] [name=pin]');
  if (!p) DEMO.pinTampil = false; else if (!DEMO.pinTampil) { DEMO.pinTampil = true; p.focus({ preventScroll: true }); p.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
}, 250);
function halamanMasuk(peran) { S.token = ''; S.d = null; S.lg = peran; S.pilih = null; S.tab = 'beranda'; S.chat = chatBaru(); keluarFitur(); render(); }
async function sebagai(role, id, tab) { S.token = M.masuk(role, id); S.d = null; S.chat = chatBaru(); S.tab = tab; await muat(); }
function tampilIsi(html) { $('#demo-isi').innerHTML = html || ''; $('#demo-isi').hidden = !html; document.querySelector('main.paper').hidden = !!html; document.documentElement.classList.toggle('dm-isi', !!html); }
async function ke(n) {
  Object.assign(DEMO, { langkah: n, pesan: '' });
  Object.assign(S, { nt: null, jam: null, pw: '', pwd: null, pwGalat: '', isi: null, gantiJadwal: false, bukaNot: true });
  $('#toast').hidden = true; tampilIsi('');
  if (n === 0) halamanMasuk('peserta');
  if (n === 2) halamanMasuk('peserta');
  if (n === 1 || n === 4) { S.pw = tautanDemo(); await muatPw(); }
  if (n === 3) tampilIsi(halamanTerima());
  if (n === 5) { const j = jadwalSaya(); S.jw = !j || !j.tgl ? 'belum' : j.status === 'selesai' ? 'sudah' : 'akan'; await sebagai('panitia', 'sc', 'jadwal'); }
  gambarBar(); scrollTo(0, 0);
}
// pesan WhatsApp yang diterima pewawancara; tautannya membuka langkah berikutnya
function halamanPesan(teks) {
  const isi = esc(teks).replace(/https?:\/\/\S+/, '<button type="button" class="dm-tautan" data-dm="1">https://sls2027.web.id/#pw=...</button>');
  return `<div class="dm-satu"><h3>WhatsApp di HP Pewawancara</h3><div class="dm-wa"><p>${isi}</p><small>Panitia SLS 2027</small></div></div>`;
}
function halamanTerima() {
  const j = jadwalSaya();
  if (!j || !j.tgl) return '<div class="kartu"><h3>Belum Ada Jadwal</h3><p>Pilih jadwal dulu sebagai peserta di langkah 3.</p><button type="button" class="btn fill" data-dm="2">Ke Langkah 3</button></div>';
  const jam = j.jam.split('-'), ev = M.acara.find(e => e.judul.includes(NAMA_DEMO[0])), kunci = j.tgl + j.jam;
  // jam server tiruan dimajukan sebentar ke 1 jam sebelum wawancara supaya email pengingatnya terbit
  if (DEMO.ingat !== kunci) { const lama = M.jam.fix; M.surat.length = 0; M.jam.fix = Date.parse(`${j.tgl}T${jam[0].replace('.', ':')}:00+07:00`) - 3600e3; M.api.ingatkanWawancara(); M.jam.fix = lama; DEMO.ingat = kunci; DEMO.surat = M.surat.find(s => s.to.startsWith('pewawancara') && s.body.includes(NAMA_DEMO[0])); }
  const pesan = `Assalamu'alaikum, Kak ${j.pw}. Saya ${NAMA_DEMO[0]}, peserta SLS 2027 Chapter Padang.\n\nSaya sudah memilih jadwal wawancara:\nHari/tanggal: ${tgl(j.tgl)}\nJam: ${j.jam} WIB\n\nApakah Kakak bersedia pada jadwal tersebut? Mohon konfirmasinya. Terima kasih.`, s = DEMO.surat;
  return `<div class="dm-terima">
  <section><h3>1. WhatsApp dari Peserta</h3><div class="dm-wa"><p>${esc(pesan)}</p><small>${esc(NAMA_DEMO[0])}</small></div><p class="hint">Balas untuk mengonfirmasi. Kalau tidak bisa, minta peserta memilih jadwal lain.</p></section>
  <section><h3>2. Google Kalender</h3><div class="dm-kal"><div><small>${BLN[Number(j.tgl.slice(5, 7)) - 1].slice(0, 3)}</small><b>${Number(j.tgl.slice(8))}</b></div><p><b>${esc(ev ? ev.judul : 'Wawancara SLS 2027')}</b>${esc(tgl(j.tgl))}\n${esc(j.jam)} WIB\n<span>${esc(j.tempat.replace('https://', ''))}</span></p></div><p class="hint">Undangannya masuk sendiri ke email Google pewawancara yang terdaftar.</p></section>
  <section><h3>3. Email Pengingat, 1 Jam Sebelumnya</h3>${s ? `<div class="dm-surat"><b>${esc(s.subject)}</b><p>${esc(s.body.replace(/#pw=\S+/, '#pw=...'))}</p></div>` : ''}<p class="hint">Tautan pribadi yang sama dipakai untuk mengisi notulensi.</p></section></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-dm]');
  if (b) { if (b.dataset.dm === 'ulang') return location.reload(); return jalankan(() => ke(Number(b.dataset.dm))); }
  const s = e.target.closest('[data-nt=salin]');
  if (s && DEMO.langkah === 0) {
    e.stopPropagation(); const p = S.d.pewawancara.find(x => x.id === s.dataset.id);
    if (p.id !== 'pw1') return toast('Di demo ini pakai Nur Aini. Di web asli, tautan semua pewawancara bisa disalin.');
    DEMO.pesan = '1'; tampilIsi(halamanPesan(`Assalamu'alaikum, ${p.nama}. Mohon isi jam yang Kakak bisa untuk wawancara SLS 2027 lewat tautan pribadi ini:\n${tautanPw(p)}\n\nMohon tidak diteruskan ke orang lain. Terima kasih.`)); return scrollTo(0, 0);
  }
  const a = e.target.closest('a[href]'); if (!a) return;
  if (a.href.includes('#pw=')) {
    e.preventDefault(); if (!a.closest('[data-pw=pw1]')) return toast('Di demo ini pakai Nur Aini. Di web asli, halaman semua pewawancara bisa dibuka.');
    return jalankan(() => ke(DEMO.langkah < 4 ? 1 : 4));
  }
  if (/^https:\/\/wa\.me\//.test(a.href)) {
    e.preventDefault();
    if (S.d && S.d.me.role === 'peserta') return jalankan(() => ke(3));
    return toast('Di web asli, tombol ini membuka WhatsApp.');
  }
  if (/^https:\/\/meet\.google\.com\//.test(a.href)) { e.preventDefault(); toast('Di web asli, tombol ini membuka ruang Google Meet.'); }
}, true);
document.addEventListener('DOMContentLoaded', () => { document.querySelector('header.top').insertAdjacentHTML('beforebegin', '<div id="demo-bar"></div>'); document.querySelector('main.paper').insertAdjacentHTML('beforebegin', '<div class="wrap" id="demo-isi" hidden></div>'); jalankan(() => ke(0)); });
