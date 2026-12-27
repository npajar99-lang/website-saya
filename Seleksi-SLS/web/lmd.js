"use strict";
/* Gulir foto LMD chapter lain dan ILIAS di puncak beranda. Fotonya di folder lmd/ (nama.webp untuk laptop, nama-k.webp untuk HP), disiapkan dengan foto_lmd.py.
   LMD_SET berganti sendiri tiap 4 hari (tengah malam WIB) mulai LMD_MULAI; sesudah set terakhir kembali ke set pertama.
   Menambah set cukup menambah satu daftar di akhir. x dan y = titik foto yang dipertahankan saat terpotong. */
const LMD_MULAI = '2026-12-29', LMD_HARI = 4;
const LMD_SET = [
  [ // 29 Des - 1 Jan
    { f: 'bandung-hujan', c: 'Bandung', y: 12, j: 'Hujan Bukan Alasan Berhenti', t: 'Selangkah demi selangkah, yang penting sampai bersama.' },
    { f: 'ilias-iium', c: 'ILIAS', y: 55, j: 'Satu Angkatan, Dua Negara', t: 'International Leadership and Action Summit, foto bersama di kampus IIUM, Malaysia.' },
    { f: 'jogja-angkatan', c: 'Jogja', y: 58, j: 'Pulang dengan Keluarga Baru', t: 'Datang sendiri-sendiri, pulang sebagai satu angkatan.' },
    { f: 'ilias-kota', c: 'ILIAS', x: 62, y: 45, j: 'Ransel Penuh, Langkah Ringan', t: 'Menyusuri jalanan Singapura bersama satu rombongan.' },
    { f: 'aceh-sungai', c: 'Aceh', y: 72, j: 'Satu Genggam, Satu Barisan', t: 'Di tepi sungai, semua saling menyapa.' },
    { f: 'ilias-masjid', c: 'ILIAS', y: 55, j: 'Singgah di Masjid Sultan', t: 'Berkumpul lengkap sebelum melanjutkan perjalanan di Singapura.' },
    { f: 'bandung-pinus', c: 'Bandung', y: 52, j: 'Masuk Hutan, Keluar Lebih Kuat', t: 'Jalur tanah, ransel penuh, dan teman seperjalanan.' },
    { f: 'jogja-kabut', c: 'Jogja', y: 52, j: 'Menembus Kabut', t: 'Ujung jalannya belum kelihatan, barisannya tetap maju.' },
    { f: 'ilias-nus', c: 'ILIAS', y: 45, j: 'Satu Kelompok, Banyak Cerita', t: 'Rehat sebentar di National University of Singapore.' },
    { f: 'aceh-bersama', c: 'Aceh', y: 84, j: 'Basah, Lelah, Tetap Senyum', t: 'Foto bersama di tengah sungai.' },
    { f: 'bandung-jejak', c: 'Bandung', y: 22, j: 'Jejak yang Panjang', t: 'Satu barisan, satu tujuan.' },
    { f: 'bandung-angkatan', c: 'Bandung', y: 88, j: 'Berikutnya, Ceritamu', t: 'Setelah Bandung, Aceh, dan Jogja, giliran Chapter Padang.' },
  ],
  [ // 2 - 5 Jan
    { f: 'bandung-lereng', c: 'Bandung', y: 60, j: 'Barisan yang Tak Putus', t: 'Yang di depan membuka jalan, yang di belakang saling menjaga.' },
    { f: 'ilias-merlion', c: 'ILIAS', x: 66, y: 22, j: 'Sampai Juga di Merlion', t: 'Berangkat sebagai kelompok, singgah sebagai sahabat.' },
    { f: 'jogja-ransel', c: 'Jogja', y: 45, j: 'Berdiri Tegap Bersama', t: 'Slayer terikat, ransel terpasang, gunung di belakang mereka.' },
    { f: 'aceh-salam', c: 'Aceh', y: 60, j: 'Saling Menguatkan', t: 'Di tepi sungai, tidak ada yang berdiri sendirian.' },
    { f: 'ilias-malam', c: 'ILIAS', x: 48, y: 60, j: 'Malam Belum Usai', t: 'Menyeberang bersama di tengah kota Singapura.' },
    { f: 'bandung-kelompok', c: 'Bandung', x: 48, y: 0, j: 'Kamu Berikutnya?', t: 'Satu kelompok, satu semangat.' },
    { f: 'aceh-tenda', c: 'Aceh', y: 10, j: 'Rumah Dibangun Bersama', t: 'Tenda berdiri karena semua ikut memegang.' },
    { f: 'jogja-warna', c: 'Jogja', x: 55, y: 60, j: 'Warna-Warni di Bawah Hujan', t: 'Hujan turun, barisannya tetap rapi.' },
    { f: 'ilias-rumput', c: 'ILIAS', x: 56, y: 60, j: 'Tawa di Sela Perjalanan', t: 'Kadang yang paling diingat justru waktu istirahatnya.' },
    { f: 'aceh-lingkar', c: 'Aceh', y: 62, j: 'Berikutnya, Ceritamu', t: 'Duduk melingkar di kaki bukit, menunggu giliran Chapter Padang.' },
  ],
  [ // 6 - 9 Jan
    { f: 'bandung-ladang', c: 'Bandung', y: 50, j: 'Jauh, tapi Tidak Sendiri', t: 'Barisan panjang menyusuri ladang dan perbukitan.' },
    { f: 'ilias-gerbang', c: 'ILIAS', y: 80, j: 'Berdiri di Gerbang yang Baru', t: 'Satu rombongan di International Islamic University Malaysia.' },
    { f: 'jogja-spanduk', c: 'Jogja', x: 48, y: 60, j: 'Jejak yang Dibanggakan', t: 'LMD 237 Chapter Jogja-Jateng, dengan gunung sebagai saksi.' },
    { f: 'aceh-kelompok', c: 'Aceh', x: 50, y: 0, j: 'Sejuk di Tengah Sungai', t: 'Kaki basah, hati penuh.' },
    { f: 'ilias-kereta', c: 'ILIAS', y: 30, j: 'Perjalanan Dimulai', t: 'Kartu di tangan, satu kelompok siap menjelajah.' },
    { f: 'bandung-tikar', c: 'Bandung', y: 10, j: 'Satu Tikar, Banyak Tawa', t: 'Berbagi cerita setelah berjalan jauh.' },
    { f: 'jogja-jalan', c: 'Jogja', x: 45, y: 60, j: 'Senyum di Sepanjang Jalan', t: 'Tongkat di tangan, teman di samping.' },
    { f: 'ilias-kampus', c: 'ILIAS', x: 52, y: 8, j: 'Berani Bermimpi Jauh', t: 'Mampir ke kampus dunia bersama teman sekelompok.' },
    { f: 'aceh-batu', c: 'Aceh', y: 0, j: 'Menyimak dari Bebatuan', t: 'Alam jadi ruang kelasnya.' },
    { f: 'bandung-rimba', c: 'Bandung', x: 62, y: 60, j: 'Berikutnya, Ceritamu', t: 'Jalurnya sudah dibuka, giliran Chapter Padang melangkah.' },
  ],
  [ // 10 - 13 Jan
    { f: 'aceh-riang', c: 'Aceh', y: 25, j: 'Baru Kenal, Sudah Akrab', t: 'Tawa paling lepas ada di tengah sungai.' },
    { f: 'ilias-lima', c: 'ILIAS', y: 0, j: 'Lima Orang, Satu Cerita', t: 'Kelompok kecil dengan kenangan besar di Singapura.' },
    { f: 'jogja-barisan', c: 'Jogja', y: 66, j: 'Siap di Segala Cuaca', t: 'Jas hujan terpasang, ransel di punggung.' },
    { f: 'bandung-pemandu', c: 'Bandung', x: 62, y: 40, j: 'Saling Menunjukkan Jalan', t: 'Di dalam hutan, kepercayaan jadi penuntun.' },
    { f: 'ilias-jembatan', c: 'ILIAS', x: 55, y: 45, j: 'Capek? Senyum Dulu', t: 'Langkah masih panjang, semangat belum habis.' },
    { f: 'jogja-lereng', c: 'Jogja', y: 70, j: 'Satu Angkatan di Kaki Gunung', t: 'Berkumpul sebentar sebelum pulang membawa cerita.' },
    { f: 'aceh-sahabat', c: 'Aceh', x: 45, y: 45, j: 'Pulang Membawa Sahabat', t: 'Kenangannya bertahan lebih lama dari perjalanannya.' },
    { f: 'ilias-makan', c: 'ILIAS', x: 45, y: 40, j: 'Satu Meja, Satu Keluarga', t: 'Makan bersama di sela perjalanan.' },
    { f: 'jogja-basah', c: 'Jogja', x: 62, y: 40, j: 'Terus Melangkah', t: 'Hujan boleh deras, tujuannya tetap sama.' },
    { f: 'bandung-ransel', c: 'Bandung', y: 0, j: 'Berikutnya, Ceritamu', t: 'Ransel sudah siap. Chapter Padang, giliran kita.' },
  ],
];
const lmSetKe = t => { const h = Math.floor((t + 7 * 3600e3) / 864e5) - Date.parse(LMD_MULAI) / 864e5; return Math.max(0, Math.floor(h / LMD_HARI)) % LMD_SET.length; };
const LMD_FOTO = LMD_SET[lmSetKe(Date.now())];
const lmCap = x => x.c === 'ILIAS' ? 'ILIAS Chapter Singapura-Malaysia' : `LMD Chapter ${x.c}`;
const LM = { e: null, i: 0, lama: 7000, mulai: 0, lewat: 0, henti: false, diam: false, x: null, lahir: 0 };
const lmTempat = (tab, teks, unduh) => `<div id="lm-tempat" class="lm-tempat"${tab ? ` data-aksi="${tab}" data-teks="${teks}"` : ''}${unduh ? ' data-unduh="1"' : ''}></div>`;
const lmWaktu = () => LM.henti || LM.diam ? LM.lewat : Date.now() - LM.mulai;
function lmBuat() {
  const e = document.createElement('section'); e.className = 'lm'; e.setAttribute('aria-label', 'Foto LMD dan ILIAS'); e.setAttribute('aria-roledescription', 'gulir foto');
  e.innerHTML = `<div class="lm-foto">${LMD_FOTO.map((x, i) => `<figure style="--x:${x.x || 50}%;--y:${x.y}%" class="${i % 2 ? 'mundur' : ''}"><img alt="${lmCap(x)}: ${x.t}" decoding="async"></figure>`).join('')}</div>
  <div class="lm-debu" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i style="left:${(i * 37 + 9) % 100}%;--d:${9 + i * 5 % 8}s;--g:${(i * 29) % 60 - 30}px;--u:${2 + i % 3}px"></i>`).join('')}</div>
  <div class="lm-isi"><p class="lm-salam"></p><div class="lm-kata"><span class="lm-cap"></span><h3></h3><p></p></div>
  <div class="lm-bawah"><div class="lm-aksi"></div><div class="lm-atur"><button type="button" data-lm="henti" class="lm-henti" aria-label="Jeda gulir foto"></button><div class="lm-titik">${LMD_FOTO.map((x, i) => `<button type="button" data-lm="${i}" aria-label="Foto ${i + 1} dari ${LMD_FOTO.length}"><i></i></button>`).join('')}</div></div></div></div>
  <button type="button" class="lm-geser kiri" data-lm="-1" aria-label="Foto sebelumnya">‹</button><button type="button" class="lm-geser kanan" data-lm="+1" aria-label="Foto berikutnya">›</button>`;
  e.style.setProperty('--lama', LM.lama + 'ms');
  e.addEventListener('click', ev => {
    const b = ev.target.closest('[data-lm]'); if (!b) return; const v = b.dataset.lm;
    if (v === 'henti') return lmJeda(!LM.henti);
    lmKe(v === '-1' ? LM.i - 1 : v === '+1' ? LM.i + 1 : Number(v));
  });
  e.addEventListener('touchstart', ev => { LM.x = ev.touches.length === 1 ? [ev.touches[0].clientX, ev.touches[0].clientY] : null; }, { passive: true });
  e.addEventListener('touchend', ev => {
    if (!LM.x) return; const p = ev.changedTouches[0], dx = p.clientX - LM.x[0], dy = p.clientY - LM.x[1]; LM.x = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) lmKe(LM.i + (dx < 0 ? 1 : -1));
  }, { passive: true });
  return e;
}
function lmMuat(i) {
  const n = LMD_FOTO.length, k = (i + n) % n, g = LM.e.querySelectorAll('.lm-foto img')[k];
  if (!g.src) { g.src = `lmd/${LMD_FOTO[k].f}${matchMedia('(max-width:640px)').matches ? '-k' : ''}.webp`; g.onerror = () => { g.dataset.gagal = '1'; }; }
  return g;
}
function lmKe(i) {
  const n = LMD_FOTO.length, e = LM.e, lalu = LM.i; LM.i = (i + n) % n;
  const x = LMD_FOTO[LM.i]; lmMuat(LM.i); lmMuat(LM.i + 1);
  e.querySelectorAll('.lm-foto figure').forEach((f, k) => { f.classList.toggle('on', k === LM.i); f.classList.toggle('lalu', k === lalu && k !== LM.i); });
  e.querySelectorAll('.lm-titik button').forEach((b, k) => { b.classList.toggle('on', k === LM.i); if (k === LM.i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  const w = e.querySelector('.lm-kata'), baru = w.cloneNode(true);
  baru.querySelector('.lm-cap').textContent = lmCap(x); baru.querySelector('h3').textContent = x.j; baru.querySelector('p').textContent = x.t; w.replaceWith(baru);
  LM.mulai = Date.now(); LM.lewat = 0;
}
function lmHitung(ubah) { LM.lewat = lmWaktu(); ubah(); LM.mulai = Date.now() - LM.lewat; LM.e.classList.toggle('jeda', LM.henti || LM.diam); }
function lmJeda(v) { lmHitung(() => { LM.henti = v; }); LM.e.classList.toggle('henti', v); LM.e.querySelector('.lm-henti').setAttribute('aria-label', v ? 'Lanjutkan gulir foto' : 'Jeda gulir foto'); }
// Satu elemen dipakai terus dan dipindahkan ke halaman yang baru digambar, lalu geraknya disambung dari titik terakhir.
function pasangLmd() {
  const w = $('#lm-tempat'); if (!w) return;
  const baru = !LM.e; if (baru) { LM.e = lmBuat(); LM.lahir = Date.now(); }
  const salam = LM.e.querySelector('.lm-salam'), aksi = LM.e.querySelector('.lm-aksi'), panitia = S.d.me.role !== 'peserta';
  salam.textContent = panitia ? `${salamKini()}, ${S.d.me.nama}` : '';
  aksi.innerHTML = w.dataset.aksi ? `<button type="button" class="btn fill" data-a="tab" data-v="${w.dataset.aksi}">${w.dataset.teks}</button>${w.dataset.unduh ? '<button type="button" class="btn kaca" data-xl="pilih">Unduh Data</button>' : ''}` : '';
  w.replaceWith(LM.e); LM.e.id = 'lm';
  if (baru) return lmKe(0);
  const t = lmWaktu(), hidup = Date.now() - LM.lahir;
  for (const a of LM.e.getAnimations({ subtree: true })) if (a.animationName) a.currentTime = a.animationName === 'lm-jatuh' ? hidup : a.animationName === 'lm-masuk' ? 5000 : t;
}
document.addEventListener('visibilitychange', () => { if (LM.e) lmHitung(() => { LM.diam = document.visibilityState !== 'visible'; }); });
setInterval(() => {
  if (!LM.e || !LM.e.isConnected || LM.henti || LM.diam || lmWaktu() < LM.lama) return;
  const g = lmMuat(LM.i + 1); if (g.dataset.gagal) return lmKe(LM.i + 2);
  if (g.complete && g.naturalWidth) lmKe(LM.i + 1);
}, 200);
