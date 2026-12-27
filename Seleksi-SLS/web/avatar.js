"use strict";
/* Avatar peserta: suasananya mengikuti pengerjaan amalan, isian, wawancara, dan pengumuman. */
const AV = { k: null, a: null, jk: '', gagal: false, memuat: false, kode: '' };
const jamWib = () => new Date(Date.now() + 7 * 3600e3).getUTCHours();
const jkAvatar = () => S.d.me.jk || (S.d.slot && S.d.slot.jk) || simpan('sls_avatar') || 'L';
const terlihat = m => !(S.d.sembunyi || []).includes(m);
function suasanaKini() {
  const d = S.d, jam = jamWib(), isian = d.isian || [], h = isian.find(f => f.harian), p = d.papan && d.papan.saya;
  const o = (s, kode, teks) => ({ s, kode, teks: teks || NASKAH[kode] });
  if (d.hasil) return d.hasil.putusan === 'lulus' ? o('senang', 'lolos') : o('sedih', 'belum-lolos');
  if (isian.some(f => f.menit && f.mulai && !f.terkirim && f.sisa > 0)) return o('semangat', 'semangat-ujian');
  const amalan = h && h.buka && !h.terkirim && terlihat('amalan') && !(h.batas && jamTeks(Date.now()).slice(0, 5) > h.batas);
  if (amalan && jam >= 20) return o('marah', 'marah-malam');
  if (amalan && h.hari > 0 && h.kemarin === false) return o('sedih', 'sedih-kemarin');
  if (amalan) return o('semangat', 'semangat-amalan');
  const sisa = isian.filter(f => !f.harian && !f.terkirim && f.buka);
  if (sisa.length) return o('semangat', 'semangat-isian', sisa.length === 1 ? `Tinggal satu lagi: ${sisa[0].nama}. Ayo selesaikan!` : `Masih ada ${sisa.length} isian yang menunggu. Kita selesaikan satu-satu, ya!`);
  if (terlihat('wawancara') && d.slot && d.slot.buka && !(d.jadwal && d.jadwal.tgl) && d.slot.tanggal.some(t => t >= new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10))) return o('semangat', 'semangat-jadwal');
  return p && p.pos <= 5 ? o('senang', 'senang-lima') : o('senang', 'senang-beres');
}
function levelku() {
  const t = S.d.papan && S.d.papan.saya ? S.d.papan.saya.t : 0;
  return { n: 1 + Math.floor(t / 300), isi: t % 300 };
}
function kartuAvatar() {
  const s = suasanaKini(), L = levelku();
  return `<section class="ds-card av-kartu"><div class="av-teks"><small>${salamKini()}</small><h3>${esc(S.d.me.nama)}</h3>
    <p class="av-balon">${esc(s.teks)}</p>${berkasSuara(s.kode) ? `<button type="button" class="av-dengar" data-suara="${s.kode}">${gbrSuara(true)} Dengarkan</button>` : ''}${S.d.papan ? `<div class="av-level"><b>Level ${L.n}</b><span class="ds-bar"><i style="width:${L.isi / 3}%"></i></span><small>${L.isi}/300</small></div>` : ''}
    ${S.d.me.jk || (S.d.slot && S.d.slot.jk) ? '' : '<button class="btn sm" data-av="ganti">Ganti Avatar</button>'}</div>
    <div class="av-panggung" id="av-panggung"><img src="house.png" alt=""></div></section>`;
}
// Kanvasnya satu dan dipindahkan ke kartu yang baru setiap halaman digambar ulang, supaya geraknya tidak terputus.
function pasangAvatar() {
  const w = $('#av-panggung'); if (!w || AV.gagal) return;
  const jk = jkAvatar();
  if (!window.Avatar3D) {
    if (AV.memuat) return; AV.memuat = true;
    const s = document.createElement('script'); s.src = 'avatar3d.js?v=17';
    s.onload = pasangAvatar; s.onerror = () => { AV.memuat = false; }; document.head.appendChild(s); return;
  }
  if (!AV.k) {
    AV.k = document.createElement('canvas'); AV.k.setAttribute('role', 'img');
    AV.k.addEventListener('sentuh', () => { const s = suasanaKini(); bunyikan(s.kode); });
    w.appendChild(AV.k);
    try { AV.a = window.Avatar3D(AV.k, jk); AV.jk = jk; } catch (e) { AV.gagal = true; AV.k.remove(); return; } // perangkat tanpa WebGL cukup melihat gambar rumah gadang
  } else if (AV.k.parentNode !== w) w.appendChild(AV.k);
  if (AV.jk !== jk) { AV.a.ganti(jk); AV.jk = jk; }
  const s = suasanaKini(); AV.k.setAttribute('aria-label', `Avatar ${s.s}`); AV.a.suasana(s.s);
  if (AV.kode !== s.kode) { const awal = !AV.kode; AV.kode = s.kode; const j = jamWib(); if (awal && (AV.sapa || notifAwal)) AV.sapa = false; else if (awal) bunyikan(j >= 4 && j < 11 ? 'halo-pagi' : j < 18 && j >= 11 ? 'halo-siang' : 'halo-malam', s.kode); else { AV.a.loncat(); bunyikan(s.kode); } }
}
document.addEventListener('click', e => { if (e.target.closest('[data-av=ganti]')) { simpan('sls_avatar', jkAvatar() === 'L' ? 'P' : 'L'); render(); } });
