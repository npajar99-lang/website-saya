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
  // sebagian peserta sudah memilih, jadi ada jam yang tidak tersedia
  [[2, '2027-01-01', 9], [3, '2027-01-01', 9], [4, '2027-01-01', 13], [5, '2027-01-01', 13], [6, '2027-01-02', 10], [8, '2027-01-01', 10], [9, '2027-01-03', 14], [10, '2027-01-02', 9]].forEach(([n, tgl, jam]) => M.post({ act: 'pilihJadwal', token: M.masuk('peserta', 'd' + n), tgl, jam, email: `peserta${n}@contoh.id` }));
  M.post({ act: 'libur', token, id: 'pw1', tgl: '2027-01-01', jam: [15, 16] }); M.post({ act: 'libur', token, id: 'pw2', tgl: '2027-01-01', jam: [15] });
})();
window.SELEKSI_API = 'demo:';
const fetchAsli = window.fetch.bind(window);
window.fetch = (u, o) => u === 'demo:' ? new Promise(ok => setTimeout(() => ok({ ok: true, json: async () => M.post(JSON.parse(o.body)) }), 120)) : fetchAsli(u, o);

const LANGKAH = [
  ['Peserta memilih jadwal', 'Pilih tanggal dan jam, isi email, lalu tekan Ambil. Setelah itu tekan "Kirim konfirmasi ke pewawancara".'],
  ['Pewawancara dihubungi', 'Yang sampai ke pewawancara: pesan WhatsApp, undangan Google Kalender, dan email pengingat 1 jam sebelumnya.'],
  ['Pewawancara mengisi notulensi', 'Pewawancara membuka tautan pribadinya, tanpa akun dan PIN. Pertanyaan di demo ini hanya contoh.'],
  ['Kapro/SC memantau', 'Status peserta berubah sendiri: belum pilih jadwal, belum wawancara, sudah wawancara.']
];
const jadwalSaya = () => M.post({ act: 'data', token: M.masuk('peserta', DEMO.saya) }).jadwal;
function gambarBar() {
  $('#demo-bar').innerHTML = `<div class="dm-atas"><b>DEMO</b><span>Data contoh, tidak masuk ke web asli</span><button type="button" data-dm="ulang">Ulangi dari awal</button></div>
  <div class="dm-langkah">${LANGKAH.map(([n], i) => `<button type="button" data-dm="${i}" aria-current="${i === DEMO.langkah ? 'step' : 'false'}"><i>${i + 1}</i><span>${n}</span></button>`).join('')}</div><p>${LANGKAH[DEMO.langkah][1]}</p>`;
}
async function sebagai(role, id, tab) { S.token = M.masuk(role, id); S.d = null; S.chat = chatBaru(); S.tab = tab; await muat(); }
async function ke(n) {
  DEMO.langkah = n; S.nt = null; S.pw = ''; S.pwd = null; S.pwGalat = ''; S.isi = null;
  gambarBar(); $('#toast').hidden = true;
  $('#demo-isi').hidden = n !== 1; document.querySelector('main.paper').hidden = n === 1;
  if (n === 0) await sebagai('peserta', DEMO.saya, 'wawancara');
  if (n === 1) $('#demo-isi').innerHTML = halamanTerima();
  if (n === 2) {
    const j = jadwalSaya(), daftar = M.post({ act: 'data', token: M.masuk('panitia', 'sc') }).pewawancara, p = daftar.find(x => j && x.nama === j.pw) || daftar[0];
    S.pw = p.kunci; await muatPw();
  }
  if (n === 3) { const j = jadwalSaya(); S.jw = !j || !j.tgl ? 'akan' : j.status === 'selesai' ? 'sudah' : 'akan'; await sebagai('panitia', 'sc', 'jadwal'); }
  scrollTo(0, 0);
}
function halamanTerima() {
  const j = jadwalSaya();
  if (!j || !j.tgl) return '<div class="kartu"><h3>Belum ada jadwal</h3><p>Pilih jadwal dulu sebagai peserta di langkah 1.</p><button type="button" class="btn fill" data-dm="0">Ke langkah 1</button></div>';
  const jam = j.jam.split('-'), ev = M.acara.find(e => e.judul.includes(NAMA_DEMO[0])), kunci = j.tgl + j.jam;
  // jam server tiruan dimajukan sebentar ke 1 jam sebelum wawancara supaya email pengingatnya terbit
  if (DEMO.ingat !== kunci) { const lama = M.jam.fix; M.surat.length = 0; M.jam.fix = Date.parse(`${j.tgl}T${jam[0].replace('.', ':')}:00+07:00`) - 3600e3; M.api.ingatkanWawancara(); M.jam.fix = lama; DEMO.ingat = kunci; DEMO.surat = M.surat.find(s => s.to.startsWith('pewawancara') && s.body.includes(NAMA_DEMO[0])); }
  const pesan = `Assalamu'alaikum, Kak ${j.pw}. Saya ${NAMA_DEMO[0]}, peserta SLS 2027 Chapter Padang.\n\nSaya sudah memilih jadwal wawancara:\nHari/tanggal: ${tgl(j.tgl)}\nJam: ${j.jam} WIB\n\nApakah Kakak bersedia pada jadwal tersebut? Mohon konfirmasinya. Terima kasih.`, s = DEMO.surat;
  return `<div class="dm-terima">
  <section><h3>1. WhatsApp dari peserta</h3><div class="dm-wa"><p>${esc(pesan)}</p><small>${esc(NAMA_DEMO[0])}</small></div><p class="hint">Balas untuk mengonfirmasi. Kalau tidak bisa, minta peserta memilih jadwal lain.</p></section>
  <section><h3>2. Google Kalender</h3><div class="dm-kal"><div><small>${BLN[Number(j.tgl.slice(5, 7)) - 1].slice(0, 3)}</small><b>${Number(j.tgl.slice(8))}</b></div><p><b>${esc(ev ? ev.judul : 'Wawancara SLS 2027')}</b>${esc(tgl(j.tgl))}\n${esc(j.jam)} WIB\n<span>${esc(j.tempat.replace('https://', ''))}</span></p></div><p class="hint">Undangannya masuk sendiri ke email Google pewawancara yang terdaftar.</p></section>
  <section><h3>3. Email pengingat, 1 jam sebelumnya</h3>${s ? `<div class="dm-surat"><b>${esc(s.subject)}</b><p>${esc(s.body.replace(/#pw=\S+/, '#pw=...'))}</p></div>` : ''}<button type="button" class="btn fill" data-dm="2">Buka tautan notulensi</button></section></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-dm]');
  if (b) { if (b.dataset.dm === 'ulang') return location.reload(); return jalankan(() => ke(Number(b.dataset.dm))); }
  const a = e.target.closest('a[href]'); if (!a) return;
  if (/^https:\/\/wa\.me\//.test(a.href)) { e.preventDefault(); if (DEMO.langkah === 0) return jalankan(() => ke(1)); return toast('Di web asli, WhatsApp terbuka dengan pesan berisi tautan pribadi.'); }
  if (/^https:\/\/meet\.google\.com\//.test(a.href)) { e.preventDefault(); toast('Di web asli, tombol ini membuka ruang Google Meet.'); }
}, true);
document.addEventListener('DOMContentLoaded', () => { document.querySelector('header.top').insertAdjacentHTML('beforebegin', '<div id="demo-bar"></div>'); document.querySelector('main.paper').insertAdjacentHTML('beforebegin', '<div class="wrap" id="demo-isi" hidden></div>'); jalankan(() => ke(0)); });
