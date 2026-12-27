"use strict";
/* Suara panduan. Teks di sini adalah naskah rekamannya.
   Suara perempuan (suara/p/) untuk peserta akhwat, suara laki-laki (suara/l/) untuk peserta ikhwan. Tidak saling menggantikan.
   Menambah rekaman: taruh <kode>.mp3 di foldernya, lalu tambahkan kodenya di bawah. Yang belum ada tampil sebagai tulisan. */
const UCAPAN = [
  'halo-pagi', 'halo-siang', 'halo-malam', 'semangat-amalan', 'semangat-isian', 'semangat-jadwal', 'semangat-ujian',
  'senang-beres', 'senang-lima', 'sedih-kemarin', 'marah-malam', 'lolos', 'belum-lolos',
  'ingat-pagi', 'ingat-siang', 'ingat-sore', 'ingat-malam', 'ingat-terakhir', 'notif-chat', 'notif-anonim', 'terkirim', 'pengumuman'
];
const PANDU = ['pandu-beranda', 'pandu-amalan', 'pandu-isian', 'pandu-wawancara', 'pandu-chat', 'pandu-anonim', 'pandu-galeri', 'pandu-ibadah', 'pandu-bingkai', 'pandu-tahapan', 'pandu-ujian', 'pandu-fisik'];
const SUARA_ADA = { P: UCAPAN.concat(PANDU), L: UCAPAN.concat(PANDU) };
// panitia tidak dibedakan: memakai rekaman mana pun yang ada
function berkasSuara(kode) {
  const pilihan = S.d && S.d.me.role === 'peserta' ? [jkAvatar()] : ['P', 'L'], k = pilihan.find(x => SUARA_ADA[x].includes(kode));
  return k ? `suara/${k.toLowerCase()}/${kode}.mp3` : '';
}
const NASKAH = {
  'halo-pagi': 'Assalamu\'alaikum, Sanak! Selamat pagi. Yuk mulai hari dengan amalan terbaikmu.',
  'halo-siang': 'Assalamu\'alaikum, Sanak! Semoga harimu lancar.',
  'halo-malam': 'Assalamu\'alaikum, Sanak! Sebelum istirahat, cek dulu amalanmu hari ini.',
  'semangat-amalan': 'Amalan hari ini belum diisi. Ayo, sedikit demi sedikit!',
  'semangat-isian': 'Masih ada isian yang menunggu. Kita selesaikan satu-satu, ya!',
  'semangat-jadwal': 'Kamu belum memilih jadwal wawancara. Pilih sekarang, sebelum jamnya penuh!',
  'semangat-ujian': 'Waktu assessment masih berjalan. Fokus, kamu pasti bisa!',
  'senang-beres': 'Mantap! Semua tugasmu hari ini sudah beres.',
  'senang-lima': 'Masya Allah, kamu masuk lima besar amalan! Pertahankan, dan tetap luruskan niat.',
  'sedih-kemarin': 'Kemarin amalanmu kosong. Tidak apa-apa, kita mulai lagi hari ini.',
  'marah-malam': 'Eits, sebentar lagi pukul sepuluh! Isi dulu amalanmu sebelum ditutup.',
  'lolos': 'Alhamdulillah, barakallah! Kamu lolos. Sampai jumpa di LMD!',
  'belum-lolos': 'Terima kasih sudah berjuang sejauh ini. Langkahmu tidak berhenti di sini.',
  'pandu-beranda': 'Ini berandamu. Di sini ada agenda terdekat, timeline, dan hal yang perlu kamu kerjakan.',
  'pandu-amalan': 'Isi amalan sesuai yang kamu kerjakan, lalu tekan kirim sebelum pukul sepuluh malam. Isi dengan jujur, ya.',
  'pandu-isian': 'Pilih formulir yang sudah dibuka, isi sampai selesai, lalu tekan kirim.',
  'pandu-wawancara': 'Pilih tanggal dan jam. Setelah itu, kirim konfirmasi ke pewawancara lewat WhatsApp.',
  'pandu-chat': 'Butuh bantuan kesehatan? Tulis di sini. Kalau darurat, jangan tunggu balasan, langsung hubungi satu satu sembilan.',
  'pandu-anonim': 'Di sini kamu bisa mengirim pesan tanpa nama. Tetap santun, dan laporkan pesan yang mengganggu.',
  'pandu-galeri': 'Ini galeri foto, video, dan dokumen dari panitia. Ketuk untuk membukanya.',
  'pandu-ibadah': 'Lihat waktu salat di kotamu, arah kiblat, dzikir pagi petang, dan musik Minang.',
  'pandu-bingkai': 'Pilih fotomu, geser sampai pas, lalu simpan. Bingkai SLS terpasang otomatis.',
  'pandu-tahapan': 'Ini urutan tahap seleksi beserta petunjuknya. Perhatikan tanggalnya.',
  'pandu-ujian': 'Sebelum mulai, siapkan internet dan tempat yang tenang. Jangan keluar dari halaman. Pada kali ketiga, jawabanmu terkirim otomatis.',
  'pandu-fisik': 'Lakukan pemanasan dulu. Kalau pusing, sesak, atau nyeri dada, berhenti dan segera minta bantuan.',
  'ingat-pagi': 'Selamat pagi, Sanak! Jangan lupa dzikir pagi, dan mulai amalan yaumimu hari ini.',
  'ingat-siang': 'Sudah siang. Jaga salatmu tepat waktu, dan cicil amalan yang bisa dikerjakan sekarang.',
  'ingat-sore': 'Sudah sore. Waktunya dzikir petang, lalu cek amalan yaumi yang belum.',
  'ingat-malam': 'Amalan yaumimu hari ini belum terisi. Isi sekarang, sebelum pukul sepuluh malam.',
  'ingat-terakhir': 'Sebentar lagi amalan yaumi ditutup pukul sepuluh malam. Yuk, isi sekarang juga!',
  'notif-chat': 'Ada pesan baru di chat kesehatan. Yuk, dibuka.',
  'notif-anonim': 'Ada pesan anonim baru untukmu.',
  'terkirim': 'Sudah terkirim. Terima kasih, Sanak!',
  'pengumuman': 'Ada pengumuman baru dari panitia. Dibaca dulu, ya.'
};
const suaraAktif = () => simpan('sls_suara') !== '0';
let pemutarSuara = null;
// "lalu" diputar sesudah kode pertama selesai
function bunyikan(kode, lalu, sengaja) {
  if (!sengaja && !suaraAktif()) return;
  const berkas = berkasSuara(kode);
  if (!berkas) { if (lalu) bunyikan(lalu); return; }
  if (pemutarSuara) pemutarSuara.pause();
  pemutarSuara = new Audio(berkas);
  const m = typeof MU !== 'undefined' && MU.a && !MU.a.paused ? MU.a : null;
  if (m) m.volume = 0.15;
  pemutarSuara.onended = () => { if (m) m.volume = 0.7; if (lalu) bunyikan(lalu); };
  // peramban menolak suara sebelum halaman disentuh: diputar pada sentuhan pertama, asal belum lewat dua menit
  pemutarSuara.play().catch(e => { if (m) m.volume = 0.7; if (e.name === 'NotAllowedError') tertunda = { kode, lalu, w: Date.now() }; });
}
let tertunda = null;
// ketukan atau tombol pertama di mana pun memutar suara yang tertahan; tombol suara mengurus dirinya sendiri
['pointerup', 'touchend', 'keydown'].forEach(n => document.addEventListener(n, e => {
  const t = tertunda; if (!t) return;
  tertunda = null; if (Date.now() - t.w < 600000 && !(e.target.closest && e.target.closest('[data-suara],[data-senyap]'))) bunyikan(t.kode, t.lalu);
}));
const ingatJam = j => j < 11 ? 'ingat-pagi' : j < 15 ? 'ingat-siang' : j < 18 ? 'ingat-sore' : j < 21 ? 'ingat-malam' : j < 22 ? 'ingat-terakhir' : ''; // sesudah pukul 22 isian sudah tutup
// suara yang menemani notifikasi, menurut halaman yang dituju notifikasinya
let ingatW = 0;
function suaraNotif(tab) {
  if (tab === 'amalan') { if (Date.now() - ingatW < 20 * 60000) return; ingatW = Date.now(); return bunyikan(ingatJam(new Date(Date.now() + 7 * 3600e3).getUTCHours())); }
  bunyikan({ chat: 'notif-chat', anonim: 'notif-anonim', beranda: 'pengumuman' }[tab]);
}
// Tombol panduan: diputar kalau rekamannya ada, dibaca kalau belum.
const tombolPandu = tab => !NASKAH['pandu-' + tab] ? '' : berkasSuara('pandu-' + tab) ? `<button class="btn sm" data-suara="pandu-${tab}">Dengarkan panduan</button>` : `<button class="btn sm" data-baca="pandu-${tab}">Baca panduan</button>`;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-suara]'); if (b) return bunyikan(b.dataset.suara, '', true);
  const c = e.target.closest('[data-baca]'); if (c) c.outerHTML = `<p class="pandu-teks">${esc(NASKAH[c.dataset.baca])}</p>`;
});
// saklar suara di pojok atas, tersimpan di perangkat ini
const gbrSuara = nyala => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>${nyala ? '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>' : '<path d="m16 9.5 5 5m0-5-5 5"/>'}</svg>`;
const labelSuara = () => suaraAktif() ? 'Matikan suara' : 'Nyalakan suara';
const tombolSenyap = () => `<button class="ds-ikonbtn" data-senyap title="${labelSuara()}" aria-label="${labelSuara()}">${gbrSuara(suaraAktif())}</button>`;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-senyap]'); if (!b) return;
  simpan('sls_suara', suaraAktif() ? '0' : '1');
  if (!suaraAktif()) { tertunda = null; if (pemutarSuara) { pemutarSuara.pause(); pemutarSuara.onended = null; } if (typeof MU !== 'undefined' && MU.a) MU.a.volume = 0.7; }
  b.outerHTML = tombolSenyap(); toast(suaraAktif() ? 'Suara dinyalakan.' : 'Suara dimatikan di perangkat ini.');
});
