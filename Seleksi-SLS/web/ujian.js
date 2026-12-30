"use strict";
/* Penjaga ujian berbatas waktu: layar penuh, mencatat tiap kali keluar halaman, dan mengirim otomatis bila melewati batas.
   Browser tidak bisa mengunci perangkat; yang bisa dilakukan adalah mendeteksi dan mencatat. */

const dijaga = () => !!(S.d && S.isi && S.isi.maks);
const kunciKeluar = () => `sls_keluar_${S.d.me.id}_${S.isi.id}_${S.isi.mulai}`;

let tunggu = null; // dialog "Kirim jawaban?" yang masih menunggu pilihan
const jawabTunggu = v => { const j = tunggu; tunggu = null; if (j) j(v); };
function tirai(isi) {
  jawabTunggu(false); // kalau dialognya tertimpa peringatan, anggap belum jadi kirim
  let e = $('#tirai');
  if (!e) { e = document.createElement('div'); e.id = 'tirai'; e.className = 'uj-tirai'; e.setAttribute('role', 'alertdialog'); document.body.appendChild(e); }
  e.innerHTML = `<div class="uj-kotak">${isi}</div>`;
  return e;
}
const bukaTirai = () => { jawabTunggu(false); const e = $('#tirai'); if (e) e.remove(); };
async function layarPenuh() {
  const e = document.documentElement;
  if (!e.requestFullscreen || document.fullscreenElement) return; // iPhone tidak mendukung layar penuh
  try { await e.requestFullscreen(); } catch (x) { /* ditolak browser: ujian tetap jalan */ }
}

function tanyaUjian(f) {
  const t = tirai(`<h3>Peringatan sebelum ${f.mulai ? 'Melanjutkan' : 'Mulai'}</h3><p><b>${esc(f.nama)}</b>, hanya bisa dikerjakan satu kali. ${f.mulai ? 'Waktumu sudah berjalan.' : `Waktu ${f.menit} menit, tidak bisa dihentikan setelah mulai.`}</p>
    <ul><li>Jangan pindah tab atau aplikasi, keluar layar penuh, atau memuat ulang. Setiap kejadian dicatat dan <b>nilaimu dikurangi 3 poin</b>.</li>
    <li>Salin, tempel, dan klik kanan dimatikan. Namamu tercetak membayang di layar soal.</li>
    <li>Hanya satu soal yang terbuka. Ketuk soal lain untuk membukanya.</li>
    <li><b>Pada kali ke-${f.maksKeluar}, jawabanmu langsung terkirim apa adanya</b> dan ujian selesai.</li>
    <li>Nyalakan mode Jangan Ganggu.</li></ul>
    ${tombolPandu('ujian')}<div class="baris"><button type="button" class="btn" data-uj="batal">Nanti Saja</button><button type="button" class="btn fill" data-uj="mulai">Saya Mengerti, ${f.mulai ? 'Lanjutkan' : 'Mulai'}</button></div>`);
  t.onclick = e => {
    const a = (e.target.closest('[data-uj]') || {}).dataset;
    if (!a) return;
    if (a.uj === 'batal') return bukaTirai();
    layarPenuh(); // harus dipanggil langsung dari ketukan
    bukaTirai();
    jalankan(() => bukaIsian(f.id, true));
  };
}

// Urutan soal dan pilihan diacak per peserta (tetap sama bila halaman dibuka lagi), supaya "nomor 16 jawabnya B" tidak bisa dibagikan.
// Yang diacak hanya deretan pilihan ganda dan skala di dalam satu bagian; nomor di teks soal mengikuti urutan baru.
function acakUjian(butir, benih) {
  let a = 2166136261;
  for (const c of benih) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  const acak = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const kocok = x => { const y = x.slice(); for (let i = y.length - 1; i > 0; i--) { const j = Math.floor(acak() * (i + 1)); [y[i], y[j]] = [y[j], y[i]]; } return y; };
  const nomor = /^\s*\d+[.)]\s*/, penutup = /^\s*(semua|tidak ada) (jawaban|pilihan)/i, out = [];
  for (let i = 0; i < butir.length;) {
    const t = butir[i].t;
    if ((t !== 'pilihan' && t !== 'skala') || butir[i].bila) { out.push(butir[i++]); continue; }
    let j = i; while (j < butir.length && butir[j].t === t && !butir[j].bila) j++;
    const deret = butir.slice(i, j), awalan = deret.map(q => (q.q.match(nomor) || [''])[0]);
    kocok(deret).forEach((q, k) => out.push(Object.assign({}, q, { q: awalan[k] + q.q.replace(nomor, '') },
      t === 'pilihan' ? { o: kocok(q.o.filter(o => !penutup.test(o))).concat(q.o.filter(o => penutup.test(o))) } : {})));
    i = j;
  }
  return out;
}
// Nama peserta membayang di atas soal: screenshot atau foto yang disebar bisa ditelusuri pemiliknya.
function pasangTanda() {
  let e = $('#uj-tanda');
  if (!e) { e = document.createElement('div'); e.id = 'uj-tanda'; e.setAttribute('aria-hidden', 'true'); document.body.appendChild(e); }
  const teks = esc(`${S.d.me.nama} · SLS 2027`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="170"><text x="160" y="90" text-anchor="middle" transform="rotate(-24 160 85)" font-family="sans-serif" font-size="14" font-weight="700" fill="#7f1d1d" fill-opacity=".15">${teks}</text></svg>`;
  e.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
const kabur = v => document.documentElement.classList.toggle('uj-kabur', v && dijaga());

// Hanya satu soal yang terbaca; yang lain tertutup sampai diketuk. Satu screenshot atau foto hanya memuat satu soal.
function sorot(k) {
  if (!k) return;
  document.querySelectorAll('.soal.uj-fokus').forEach(x => { if (x !== k) x.classList.remove('uj-fokus'); });
  k.classList.add('uj-fokus');
  S.isi.fokus = k.dataset.q; // dipakai lagi kalau halaman digambar ulang
}
document.addEventListener('click', e => {
  if (!dijaga()) return;
  const k = e.target.closest('.soal');
  if (!k) return;
  if (!k.classList.contains('uj-fokus')) return sorot(k);
  // sesudah memilih dengan ketukan atau tetikus, soal berikutnya terbuka sendiri (tombol panah keyboard tidak)
  if (!e.detail || !e.target.closest('.opsi label')) return;
  const semua = [...document.querySelectorAll('.soal')], lanjut = semua[semua.indexOf(k) + 1];
  if (lanjut) setTimeout(() => { if (!dijaga() || S.isi.fokus !== k.dataset.q) return; sorot(lanjut); lanjut.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 250);
}, true);
document.addEventListener('focusin', e => { if (dijaga()) sorot(e.target.closest('.soal')); });

function mulaiJaga(diServer) {
  const f = S.isi;
  f.keluar = Math.max(diServer, Number(simpan(kunciKeluar())) || 0);
  f.pergi = false;
  f.penuh = !!document.fullscreenElement;
  document.documentElement.classList.add('ujian');
  pasangTanda();
  render(); scrollTo(0, 0);
  if (f.keluar >= f.maks) return peringatan();
}
function akhiriJaga() {
  bukaTirai();
  const tanda = $('#uj-tanda'); if (tanda) tanda.remove();
  document.documentElement.classList.remove('ujian', 'uj-kabur');
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}

function peringatan() {
  const f = S.isi;
  if (f.keluar >= f.maks) {
    tirai(`<h3>Kamu Terdeteksi Curang</h3><div class="uj-hitung">${f.keluar} / ${f.maks}</div><p>Kamu sudah keluar halaman ${f.keluar} kali. Ujian diakhiri dan jawabanmu sedang dikirim apa adanya. Jangan tutup halaman ini.</p>`).onclick = null;
    f.coba = 0;
    return;
  }
  const t = tirai(`<h3>Peringatan: Kamu Keluar dari Halaman Ujian</h3><div class="uj-hitung">${f.keluar} / ${f.maks}</div>
    <p>Kejadian ini sudah dicatat dan nilaimu dikurangi 3 poin. Pada kali ke-${f.maks}, jawabanmu langsung terkirim otomatis. Waktu ujian tetap berjalan.</p>
    <div class="baris"><span></span><button type="button" class="btn fill" data-uj="kembali">Kembali Mengerjakan</button></div>`);
  t.onclick = e => {
    if (!e.target.closest('[data-uj]')) return;
    layarPenuh().then(() => { f.penuh = !!document.fullscreenElement; });
    bukaTirai(); f.pergi = false;
  };
}

function jawabanSekarang(f) {
  const j = {};
  soalSaja(f.butir).forEach(q => { const v = f.jawab[q.id]; if (typeof v === 'string' && v) j[q.id] = v; });
  return j;
}
// keepalive: tetap terkirim walau halamannya ditutup atau dimuat ulang
async function lapor(f, jenis, habis) {
  try {
    const r = await fetch(window.SELEKSI_API, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ act: 'langgar', token: S.token, form: f.id, jenis, ke: f.keluar, jawaban: jawabanSekarang(f) }) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error);
    if (j.selesai && S.isi === f) await sudahTerkirim(f.keluar >= f.maks);
  } catch (e) { if (habis) f.coba = 0; } // gagal terkunci di server: dikirim ulang oleh pewaktu di bawah
}
async function sudahTerkirim(curang) {
  const f = S.isi;
  simpan(kunciDraf(), null);
  S.isi = null; akhiriJaga(); render(); scrollTo(0, 0);
  toast(curang ? `Jawaban dikirim otomatis karena keluar halaman ${f.keluar} kali.` : 'Jawabanmu sudah terkirim.');
  try { await muat(); } catch (e) { toast(e.message); }
}

// Satu kali pergi dihitung sekali, walau browser mengirim beberapa tanda sekaligus.
function pergi(jenis) {
  if (!dijaga()) return;
  const f = S.isi;
  if (f.pergi || f.keluar >= f.maks) return;
  f.pergi = true;
  f.keluar++;
  simpan(kunciKeluar(), String(f.keluar));
  const habis = f.keluar >= f.maks;
  if (habis) f.coba = Date.now(); // beri waktu server menguncinya dulu
  lapor(f, jenis, habis);
  peringatan();
}

document.addEventListener('visibilitychange', () => { const h = document.visibilityState === 'hidden'; kabur(h); if (h) pergi('tab'); });
// soal langsung diburamkan begitu fokus lepas, sebelum dihitung sebagai keluar
window.addEventListener('blur', () => { kabur(true); setTimeout(() => { if (!document.hasFocus()) pergi('jendela'); }, 800); });
window.addEventListener('focus', () => kabur(false));
document.addEventListener('pointerdown', () => kabur(false), true);
document.addEventListener('fullscreenchange', () => {
  if (!dijaga()) return;
  if (document.fullscreenElement) S.isi.penuh = true;
  else if (S.isi.penuh) { S.isi.penuh = false; pergi('layar penuh'); }
});
window.addEventListener('beforeunload', e => { if (dijaga()) { e.preventDefault(); e.returnValue = ''; } });
['copy', 'cut', 'paste', 'drop', 'dragstart', 'contextmenu'].forEach(j => document.addEventListener(j, e => {
  if (!dijaga()) return;
  e.preventDefault(); toast('Dimatikan selama ujian.');
}));
document.addEventListener('keydown', e => { if (dijaga() && (e.ctrlKey || e.metaKey) && 'cvxpsu'.includes(e.key.toLowerCase())) e.preventDefault(); });

// kirim otomatis setelah batas pelanggaran; dicoba lagi kalau sinyal putus
setInterval(() => {
  if (!dijaga()) { if (document.documentElement.classList.contains('ujian')) akhiriJaga(); return; }
  const f = S.isi;
  if (f.keluar >= f.maks && Date.now() - f.coba > 15000 && !sibuk) { f.coba = Date.now(); jalankan(() => kirimIsian(true)); }
}, 1000);

function tanyaKirim() {
  return new Promise(jawab => {
    const t = tirai(`<h3>Kirim Jawaban?</h3><p>Setelah dikirim, jawaban tidak bisa diubah.</p><div class="baris"><button type="button" class="btn" data-uj="tidak">Periksa Lagi</button><button type="button" class="btn fill" data-uj="ya">Kirim Sekarang</button></div>`);
    t.onclick = e => {
      const b = e.target.closest('[data-uj]'); if (!b) return;
      tunggu = null; bukaTirai(); jawab(b.dataset.uj === 'ya');
    };
    tunggu = jawab;
  });
}

/* ---------- untuk panitia ---------- */
const lencanaKeluar = data => (data && data._keluar || []).length ? `<span class="uj-catat">keluar ${data._keluar.length}×${data._otomatis ? ' · dikirim otomatis' : ''}</span>` : '';
const catatanKeluar = data => (data && data._keluar || []).length ? `<div class="peringatan">Keluar halaman ${data._keluar.length} kali: ${data._keluar.map(x => `${esc(x.j)} (${esc(waktu(x.w))})`).join(', ')}.${data._otomatis ? ' Jawaban dikirim otomatis.' : ''}</div>` : '';
