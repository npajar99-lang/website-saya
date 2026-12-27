"use strict";
/* Demo pengerjaan assessment untuk panitia: web SLS yang sama dengan server tiruan di dalam browser. Soalnya contoh, bukan soal asli. */
try { delete window.PushManager; } catch (e) { /* biarkan */ }
const DEMO = { langkah: 0 };
const NAMA_DEMO = ['Aisyah Rahmadani', 'Nabila Putri', 'Salma Khairunnisa', 'Fadhil Akbar', 'Rizki Ramadhan', 'Hafiz Maulana'];
const M = Mesin(kodeServerDemo, [['panitia', 'kapro', 'Kapro'], ['panitia', 'sc', 'SC'], ['panitia', 'msdm', 'MSDM'], ...NAMA_DEMO.map((n, i) => ['peserta', 'd' + (i + 1), n])]);
(() => {
  const token = M.masuk('panitia', 'sc'), asli = Date.now(), soal = window.DEMO_FORMULIR[0].butir.filter(q => q.t !== 'bagian');
  M.post({ act: 'impor', token, teks: NAMA_DEMO.map((_, i) => 'd' + (i + 1)).join('\n'), simpan: true });
  M.post({ act: 'buka', token, form: 'asesmen', buka: true });
  // tiga peserta lain sudah mengerjakan: tanpa pelanggaran, satu kali keluar, dan terkirim otomatis
  [[2, 74, 0], [4, 96, 1], [5, 31, 3]].forEach(([n, menit, keluar], x) => {
    const t = M.masuk('peserta', 'd' + n), jawaban = {}; soal.slice(0, keluar === 3 ? 6 : soal.length).forEach((q, i) => { jawaban[q.id] = q.o ? q.o[(i + x) % 5] : 'Kemampuan memimpin dan bekerja sama.'; });
    M.jam.fix = asli - (150 + x * 7) * 60e3; const mulai = M.jam.fix; M.post({ act: 'mulai', token: t, form: 'asesmen' });
    for (let k = 1; k <= keluar; k++) { M.jam.fix = mulai + menit * 60e3 * k / (keluar + (keluar < 3 ? 1 : 0)); M.post({ act: 'langgar', token: t, form: 'asesmen', jenis: k === 2 ? 'layar penuh' : 'tab', ke: k, jawaban }); }
    M.jam.fix = mulai + menit * 60e3; if (keluar < 3) M.post({ act: 'isi', token: t, form: 'asesmen', jawaban });
  });
  M.jam.fix = null;
})();
window.SELEKSI_API = 'demo:';
const fetchAsli = window.fetch.bind(window);
window.fetch = (u, o) => u === 'demo:' ? new Promise(ok => setTimeout(() => ok({ ok: true, json: async () => M.post(JSON.parse(o.body)) }), 120)) : fetchAsli(u, o);

const LANGKAH = ['Peserta Masuk', 'Kerjakan Assessment', 'Panitia Lihat Hasil'];
const ujianSaya = () => { const t = M.masuk('peserta', 'd1'); return M.post({ act: 'data', token: t }).isian.find(f => f.id === 'asesmen'); };
function petunjukDemo() {
  const n = DEMO.langkah, d = S.d, pin = 'masukkan PIN <b class="dm-pin">DEMO</b>, lalu tekan Masuk.';
  if (n === 0) return S.pilih ? `Sekarang ${pin}` : S.lg !== 'peserta' ? 'Pilih tab Peserta.' : `Ketik <b class="dm-pin">Aisyah</b>, pilih namanya, ${pin}`;
  if (n === 1) {
    if (S.isi) return S.isi.keluar ? `Sudah keluar ${S.isi.keluar} dari ${S.isi.maks} kali. Pada kali ke-${S.isi.maks} jawaban langsung terkirim.` : 'Kerjakan soalnya. Mau coba pengamannya? Pindah tab atau keluar layar penuh.';
    if (d && (d.isian.find(f => f.id === 'asesmen') || {}).terkirim) return 'Jawaban sudah terkirim dan tidak bisa dikerjakan lagi. Tekan Lanjut untuk melihat hasilnya.';
    return $('#tirai') ? 'Ini peringatan yang dibaca peserta sebelum mulai.' : S.tab !== 'isian' ? 'Buka menu Isian.' : 'Tekan Mulai di Assessment Test.';
  }
  return S.rekap ? 'Buka nama peserta untuk melihat jawaban dan catatan keluar halaman. Hasilnya bisa diunduh ke Excel.' : 'Tekan "Lihat Jawaban" di Assessment Test.';
}
function gambarBar() {
  $('#demo-bar').innerHTML = `<div class="dm-atas"><b>DEMO</b><span>Soal contoh, tidak masuk ke web asli. <a href="demo/">Demo Wawancara</a></span><button type="button" data-dm="ulang">Ulangi dari Awal</button></div>
  <div class="dm-langkah tiga">${LANGKAH.map((n, i) => `<button type="button" data-dm="${i}" aria-label="Langkah ${i + 1}: ${n}" aria-current="${i === DEMO.langkah ? 'step' : 'false'}"><i>${i + 1}</i><span>${n}</span></button>`).join('')}</div>
  <div class="dm-petunjuk"><p id="dm-teks" role="status"></p>${DEMO.langkah < LANGKAH.length - 1 ? `<button type="button" data-dm="${DEMO.langkah + 1}">Lanjut</button>` : ''}</div>`;
  DEMO.teks = ''; segarkanPetunjuk();
}
function segarkanPetunjuk() { const t = petunjukDemo(); if (t !== DEMO.teks) { DEMO.teks = t; $('#dm-teks').innerHTML = t; } }
setInterval(() => {
  if (!$('#dm-teks')) return;
  // begitu peserta berhasil masuk, langkahnya maju sendiri
  if (DEMO.langkah === 0 && S.d && S.d.me.role === 'peserta') { DEMO.langkah = 1; gambarBar(); }
  segarkanPetunjuk();
  document.documentElement.classList.toggle('dm-ujian', !!S.isi);
}, 250);
async function ke(n) {
  if (S.isi && !confirm('Assessment sedang berjalan. Tinggalkan pengerjaannya?')) return;
  S.isi = null; akhiriJaga(); $('#toast').hidden = true; DEMO.langkah = n; S.rekap = null; S.chat = chatBaru(); keluarFitur();
  if (n === 0) { S.token = ''; S.d = null; S.lg = 'peserta'; S.pilih = null; S.tab = 'beranda'; render(); }
  if (n === 1) { S.token = M.masuk('peserta', 'd1'); S.d = null; S.tab = 'isian'; await muat(); }
  if (n === 2) { S.token = M.masuk('panitia', 'sc'); S.d = null; S.tab = 'isian'; await muat(); if (ujianSaya().terkirim) await muatRekap(S.d.isian.find(f => f.id === 'asesmen')); }
  gambarBar(); scrollTo(0, 0);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-dm]'); if (!b) return;
  if (b.dataset.dm === 'ulang') { S.isi = null; return location.reload(); }
  jalankan(() => ke(Number(b.dataset.dm)));
}, true);
document.addEventListener('DOMContentLoaded', () => { document.querySelector('header.top').insertAdjacentHTML('beforebegin', '<div id="demo-bar"></div>'); jalankan(() => ke(0)); });
