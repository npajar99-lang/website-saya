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
  const t = tirai(`<h3>${esc(f.nama)}</h3><p>${f.mulai ? 'Waktumu sudah berjalan.' : `Waktu ${f.menit} menit mulai berjalan begitu kamu menekan Mulai dan tidak bisa dihentikan.`}</p>
    <ul><li>Jangan pindah tab, membuka aplikasi lain, keluar layar penuh, atau memuat ulang halaman.</li>
    <li>Setiap keluar halaman dicatat dan terlihat oleh panitia.</li>
    <li><b>Pada kali ke-${f.maksKeluar}, jawabanmu langsung terkirim apa adanya</b> dan ujian selesai.</li>
    <li>Menyalin, menempel, dan klik kanan dimatikan.</li>
    <li>Nyalakan mode Jangan Ganggu supaya telepon dan notifikasi tidak memotong.</li></ul>
    <div class="baris"><button type="button" class="btn" data-uj="batal">Nanti saja</button><button type="button" class="btn fill" data-uj="mulai">Saya mengerti, ${f.mulai ? 'lanjutkan' : 'mulai'}</button></div>`);
  t.onclick = e => {
    const a = (e.target.closest('[data-uj]') || {}).dataset;
    if (!a) return;
    if (a.uj === 'batal') return bukaTirai();
    layarPenuh(); // harus dipanggil langsung dari ketukan
    bukaTirai();
    jalankan(() => bukaIsian(f.id, true));
  };
}

function mulaiJaga(diServer) {
  const f = S.isi;
  f.keluar = Math.max(diServer, Number(simpan(kunciKeluar())) || 0);
  f.pergi = false;
  f.penuh = !!document.fullscreenElement;
  document.documentElement.classList.add('ujian');
  render(); scrollTo(0, 0);
  if (f.keluar >= f.maks) return peringatan();
}
function akhiriJaga() {
  bukaTirai();
  document.documentElement.classList.remove('ujian');
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}

function peringatan() {
  const f = S.isi;
  if (f.keluar >= f.maks) {
    tirai(`<h3>Kamu terdeteksi curang</h3><div class="uj-hitung">${f.keluar} / ${f.maks}</div><p>Kamu sudah keluar halaman ${f.keluar} kali. Ujian diakhiri dan jawabanmu sedang dikirim apa adanya. Jangan tutup halaman ini.</p>`).onclick = null;
    f.coba = 0;
    return;
  }
  const t = tirai(`<h3>Peringatan: kamu keluar dari halaman ujian</h3><div class="uj-hitung">${f.keluar} / ${f.maks}</div>
    <p>Kejadian ini sudah dicatat. Pada kali ke-${f.maks}, jawabanmu langsung terkirim otomatis. Waktu ujian tetap berjalan.</p>
    <div class="baris"><span></span><button type="button" class="btn fill" data-uj="kembali">Kembali mengerjakan</button></div>`);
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

document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') pergi('tab'); });
window.addEventListener('blur', () => setTimeout(() => { if (!document.hasFocus()) pergi('jendela'); }, 800));
document.addEventListener('fullscreenchange', () => {
  if (!dijaga()) return;
  if (document.fullscreenElement) S.isi.penuh = true;
  else if (S.isi.penuh) { S.isi.penuh = false; pergi('layar penuh'); }
});
window.addEventListener('beforeunload', e => { if (dijaga()) { e.preventDefault(); e.returnValue = ''; } });
['copy', 'cut', 'paste', 'drop', 'contextmenu'].forEach(j => document.addEventListener(j, e => {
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
    const t = tirai(`<h3>Kirim jawaban?</h3><p>Setelah dikirim, jawaban tidak bisa diubah.</p><div class="baris"><button type="button" class="btn" data-uj="tidak">Periksa lagi</button><button type="button" class="btn fill" data-uj="ya">Kirim sekarang</button></div>`);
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
