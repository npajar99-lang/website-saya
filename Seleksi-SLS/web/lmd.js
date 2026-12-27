"use strict";
/* Gulir foto LMD chapter lain di puncak beranda. Fotonya di folder lmd/ (nama.webp untuk laptop, nama-k.webp untuk HP).
   Menambah atau membuang foto cukup lewat daftar LMD_FOTO; y = titik tinggi foto yang dipertahankan saat terpotong. */
const LMD_FOTO = [
  { f: 'bandung-hujan', c: 'Bandung', y: 50, j: 'Hujan Bukan Alasan Berhenti', t: 'Selangkah demi selangkah, yang penting sampai bersama.' },
  { f: 'jogja-angkatan', c: 'Jogja', y: 90, j: 'Pulang dengan Keluarga Baru', t: 'Datang sendiri-sendiri, pulang sebagai satu angkatan.' },
  { f: 'aceh-sungai', c: 'Aceh', y: 100, j: 'Satu Genggam, Satu Barisan', t: 'Di tepi sungai, semua saling menyapa.' },
  { f: 'bandung-pinus', c: 'Bandung', y: 85, j: 'Masuk Hutan, Keluar Lebih Kuat', t: 'Jalur tanah, ransel penuh, dan teman seperjalanan.' },
  { f: 'aceh-lingkar', c: 'Aceh', y: 90, j: 'Kelasnya Beratap Langit', t: 'Duduk, menyimak, dan mencatat di kaki bukit.' },
  { f: 'jogja-kabut', c: 'Jogja', y: 95, j: 'Menembus Kabut', t: 'Ujung jalannya belum kelihatan, barisannya tetap maju.' },
  { f: 'bandung-jejak', c: 'Bandung', y: 35, j: 'Jejak yang Panjang', t: 'Satu barisan, satu tujuan.' },
  { f: 'aceh-bersama', c: 'Aceh', y: 100, j: 'Basah, Lelah, Tetap Senyum', t: 'Foto bersama di tengah sungai.' },
  { f: 'jogja-barisan', c: 'Jogja', y: 80, j: 'Siap di Segala Cuaca', t: 'Jas hujan terpasang, ransel di punggung.' },
  { f: 'bandung-angkatan', c: 'Bandung', y: 100, j: 'Berikutnya, Ceritamu', t: 'Setelah Bandung, Aceh, dan Jogja, giliran Chapter Padang.' },
];
const LM = { e: null, i: 0, lama: 7000, mulai: 0, lewat: 0, henti: false, diam: false, x: null, lahir: 0 };
const lmTempat = (tab, teks, unduh) => `<div id="lm-tempat" class="lm-tempat"${tab ? ` data-aksi="${tab}" data-teks="${teks}"` : ''}${unduh ? ' data-unduh="1"' : ''}></div>`;
const lmWaktu = () => LM.henti || LM.diam ? LM.lewat : Date.now() - LM.mulai;
function lmBuat() {
  const e = document.createElement('section'); e.className = 'lm'; e.setAttribute('aria-label', 'Foto LMD dari chapter lain'); e.setAttribute('aria-roledescription', 'gulir foto');
  e.innerHTML = `<div class="lm-foto">${LMD_FOTO.map((x, i) => `<figure style="--y:${x.y}%" class="${i % 2 ? 'mundur' : ''}"><img alt="LMD Chapter ${x.c}: ${x.t}" decoding="async"></figure>`).join('')}</div>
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
  baru.querySelector('.lm-cap').textContent = `LMD Chapter ${x.c}`; baru.querySelector('h3').textContent = x.j; baru.querySelector('p').textContent = x.t; w.replaceWith(baru);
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
