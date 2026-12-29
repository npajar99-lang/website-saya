"use strict";
/* Pengumuman, slide beranda, papan amalan, galeri, chat anonim, dan pengaturan panitia untuk semuanya. */

/* ---------- berkas media: diambil sekali, lalu disimpan di peramban ---------- */
const MEDIA = new Map();
function ambilMedia(kode) {
  if (!MEDIA.has(kode)) MEDIA.set(kode, (async () => {
    const kunci = new Request('./_media/' + encodeURIComponent(kode)); let c = null;
    try { c = await caches.open('sls-media'); const ada = await c.match(kunci); if (ada) return URL.createObjectURL(await ada.blob()); } catch (e) { /* tanpa penyimpanan */ }
    const j = await api('media', { kode }), b = new Blob([Uint8Array.from(atob(j.data), x => x.charCodeAt(0))], { type: j.mime });
    if (c) c.put(kunci, new Response(b)).catch(() => {});
    return URL.createObjectURL(b);
  })().catch(e => { MEDIA.delete(kode); throw e; }));
  return MEDIA.get(kode);
}
function lupakanMedia() { MEDIA.forEach(p => p.then(u => URL.revokeObjectURL(u), () => {})); MEDIA.clear(); try { caches.delete('sls-media'); } catch (e) { /* tidak ada */ } }
const idYoutube = u => (/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(u || '') || [])[1];
const idDrive = u => (/^https:\/\/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]{20,})/.exec(u || '') || [])[1];
const tambahKanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
function kecilkan(sumber, w, h, maks, q) { const s = Math.min(1, maks / Math.max(w, h)), c = tambahKanvas(w * s, h * s); c.getContext('2d').drawImage(sumber, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q); }
function miniDari(sumber, w, h) { let q = 0.7, d; do { d = kecilkan(sumber, w, h, 360, q); q -= 0.15; } while (d.length > 44000 && q > 0.1); return d; }
function miniVideo(f) {
  return new Promise(ok => {
    const v = document.createElement('video'), url = URL.createObjectURL(f), beres = d => { URL.revokeObjectURL(url); ok(d); };
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.onloadeddata = () => { v.currentTime = Math.min(1, (v.duration || 2) / 2); };
    v.onseeked = () => { try { beres(miniDari(v, v.videoWidth, v.videoHeight)); } catch (e) { beres(''); } }; v.onerror = () => beres(''); setTimeout(() => beres(''), 6000); v.src = url;
  });
}
// foto dikecilkan (dan bisa diberi bingkai SLS) sebelum dikirim
async function siapkanBerkas(f, bingkai) {
  if (!f) return {};
  if (/^image\//.test(f.type) || /\.(jpe?g|png|webp|heic)$/i.test(f.name)) {
    const i = await bacaFoto(f); let c = i, w = i.naturalWidth, h = i.naturalHeight;
    if (bingkai) { c = tambahKanvas(1, 1); const p = w / h, [W, H] = RASIO[p > 1.2 ? '16:9' : p > 0.9 ? '1:1' : p > 0.65 ? '4:5' : '9:16']; gambarBingkai(c, i, W, H, { x: 0, y: 0, z: 1 }, await muatHias()); w = W; h = H; }
    return { berkas: f.name.replace(/\.[^.]*$/, '') + '.jpg', data: kecilkan(c, w, h, 1600, 0.85).split(',')[1], mini: miniDari(c, w, h) };
  }
  if (f.size > MAKS_BERKAS) throw new Error('Berkas lebih dari 10 MB. Unggah ke YouTube atau Drive, lalu tempel tautannya.');
  return { berkas: f.name, data: await bacaBerkas(f), mini: /^video\//.test(f.type) ? await miniVideo(f) : '' };
}
function bukaTampil(isi, judul) {
  let e = $('#tampil'); if (!e) { e = document.createElement('div'); e.id = 'tampil'; e.setAttribute('role', 'dialog'); document.body.appendChild(e); }
  e.innerHTML = `<button class="tp-tutup" data-ft="tutup" aria-label="Tutup">×</button><div class="tp-isi">${isi}</div>${judul ? `<p>${esc(judul)}</p>` : ''}`; e.hidden = false; document.body.style.overflow = 'hidden';
  e.querySelector('button').focus();
}
function tutupTampil() { const e = $('#tampil'); if (e) { e.innerHTML = ''; e.hidden = true; } document.body.style.overflow = ''; }
async function bukaMedia(m) {
  const y = idYoutube(m.tautan), d = idDrive(m.tautan);
  if (m.tautan && !y && !d) return window.open(m.tautan, '_blank', 'noopener');
  if (y || d) return bukaTampil(`<iframe src="${y ? `https://www.youtube-nocookie.com/embed/${y}` : `https://drive.google.com/file/d/${d}/preview`}" allow="fullscreen; encrypted-media" allowfullscreen title="${esc(m.judul || 'Video')}"></iframe>`, m.judul);
  bukaTampil('<p class="lgnote">Memuat...</p>', m.judul);
  let u; try { u = await ambilMedia(m.kode); } catch (e) { tutupTampil(); throw e; }
  const w = $('#tampil .tp-isi'); if (!w) return;
  w.innerHTML = m.jenis === 'foto' ? `<img src="${u}" alt="${esc(m.judul)}">` : m.jenis === 'video' ? `<video src="${u}" controls autoplay playsinline></video>` : `<iframe src="${u}" title="${esc(m.judul || 'Dokumen')}"></iframe><a class="btn fill" href="${u}" download="${esc((m.judul || 'Dokumen SLS').replace(/[\\/:*?"<>|]/g, ' '))}.pdf">Unduh PDF</a>`;
}

/* ---------- pengumuman ---------- */
const kunciMk = () => `sls_mk_${S.d.me.role}_${S.d.me.id}`;
const mkDitutup = () => { try { return JSON.parse(simpan(kunciMk()) || '[]'); } catch (e) { return []; } };
const isiMaklumat = m => `<b>${esc(m.judul)}</b><small>${esc(m.oleh)} · ${esc(waktu(m.waktu))}</small>${m.isi ? `<p>${petunjuk(m.isi)}</p>` : ''}${m.media ? `<button class="btn sm" data-ft="mkmedia" data-id="${esc(m.kode)}">${{ foto: 'Lihat Foto', video: 'Putar Video', pdf: 'Buka PDF' }[m.jenis] || 'Buka Tautan'}</button>` : ''}`;
// Di beranda, pengumuman panjang diciutkan: cuplikan, baris tanggal/jam/tempat, lalu "Baca Selengkapnya".
const MK_BUKA = new Set(), MK_INTI = /^(?:\u{1F5D3}|\u{1F4C5}|\u{1F4C6}|[\u{1F550}-\u{1F567}]|\u23F0|\u{1F4CD})/u;
const tautWa = t => String(t || '').replace(/(^|\s|:)(wa\.me\/\d+)/g, '$1https://$2');
function kartuSatuMaklumat(m) {
  const baris = String(m.isi || '').split('\n').map(x => x.trim()).filter(Boolean);
  if (String(m.isi || '').length <= 220 && baris.length <= 3) return `<div>${isiMaklumat(m)}</div>`;
  const inti = baris.filter(x => MK_INTI.test(x)).slice(0, 3), cuplik = baris.find(x => !MK_INTI.test(x)) || '';
  return `<div><b>${esc(m.judul)}</b><small>${esc(m.oleh)} · ${esc(waktu(m.waktu))}</small>
    <p class="mk-cuplik">${esc(cuplik)}</p><p class="mk-penuh">${petunjuk(tautWa(m.isi))}</p>
    <div class="mk-kaki">${inti.map(x => `<span>${esc(x)}</span>`).join('')}<button type="button" data-ft="mkbuka" data-id="${esc(m.kode)}">${MK_BUKA.has(m.kode) ? 'Ringkas' : 'Baca Selengkapnya'}</button></div>
    ${m.media ? `<button class="btn sm" data-ft="mkmedia" data-id="${esc(m.kode)}">${{ foto: 'Lihat Foto', video: 'Putar Video', pdf: 'Buka PDF' }[m.jenis] || 'Buka Tautan'}</button>` : ''}</div>`;
}
function kartuMaklumat() {
  const tutup = mkDitutup(), l = (S.d.maklumat || []).filter(m => !tutup.includes(m.kode)).slice(0, 3);
  return l.map(m => `<section class="ds-card mk${MK_BUKA.has(m.kode) ? ' buka' : ''}">${kartuSatuMaklumat(m)}<button class="mk-tutup" data-ft="mktutup" data-id="${esc(m.kode)}" aria-label="Tutup pengumuman">×</button></section>`).join('');
}

/* ---------- slide beranda ---------- */
const SL = { i: 0, t: 0, tahan: false };
function kartuSlide() {
  const l = S.d.slide || []; if (!l.length) return '';
  SL.i %= l.length;
  return `<section class="sl" id="sl" aria-label="Foto kegiatan"><div class="sl-isi">${l.map((x, i) => `<figure class="${i === SL.i ? 'on' : ''}" data-kode="${esc(x.kode)}"><img alt="${esc(x.judul)}">${x.judul ? `<figcaption>${esc(x.judul)}</figcaption>` : ''}</figure>`).join('')}</div>
  ${l.length > 1 ? `<button class="sl-geser kiri" data-ft="slide" data-v="-1" aria-label="Foto sebelumnya">‹</button><button class="sl-geser kanan" data-ft="slide" data-v="1" aria-label="Foto berikutnya">›</button><div class="sl-titik">${l.map((_, i) => `<i class="${i === SL.i ? 'on' : ''}"></i>`).join('')}</div>` : ''}</section>`;
}
function pasangSlide(langkah) {
  const e = $('#sl'); if (!e) return;
  const f = [...e.querySelectorAll('figure')], n = f.length;
  if (langkah) { SL.i = (SL.i + langkah + n) % n; SL.t = Date.now(); }
  f.forEach((x, i) => x.classList.toggle('on', i === SL.i)); e.querySelectorAll('.sl-titik i').forEach((x, i) => x.classList.toggle('on', i === SL.i));
  [f[SL.i], f[(SL.i + 1) % n]].forEach(x => { const g = x.querySelector('img'); if (!g.src) ambilMedia(x.dataset.kode).then(u => { g.src = u; }).catch(() => {}); });
}
setInterval(() => { if (S.d && $('#sl') && !SL.tahan && document.visibilityState === 'visible' && (S.d.slide || []).length > 1 && Date.now() - SL.t > 4500 && !matchMedia('(prefers-reduced-motion: reduce)').matches) pasangSlide(1); }, 500);
document.addEventListener('pointerover', e => { SL.tahan = !!(e.pointerType === 'mouse' && e.target.closest && e.target.closest('#sl')); });

/* ---------- papan amalan ---------- */
const inisial = n => n.trim().split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase();
function kartuPapan() {
  const p = S.d.papan; if (!p) return '';
  const saya = p.saya, luar = saya && !p.atas.some(x => x.saya), kamu = x => x.saya ? ' (kamu)' : '';
  // urutan berdiri: juara 2 di kiri, 1 di tengah, 3 di kanan
  const tiang = [1, 0, 2].map(i => { const x = p.atas[i]; return `<li class="t${i + 1}${x && x.saya ? ' saya' : ''}">${x ? `<i>${esc(inisial(x.n))}</i><b>${esc(x.n)}${kamu(x)}</b><small>${x.t} poin</small>` : '<i class="kosong"></i><small>Belum terisi</small>'}<span>${x ? x.pos : i + 1}</span></li>`; }).join('');
  const baris = (pos, n, t, aku) => `<li class="${aku ? 'saya' : ''}"><b class="pp-pos">${pos}</b><span>${esc(n)}</span><b>${t}</b></li>`;
  const sisa = [3, 4].map(i => { const x = p.atas[i]; return x ? baris(x.pos, x.n + kamu(x), `${x.t} poin`, x.saya) : baris(i + 1, 'Belum terisi', '–'); }).join('');
  return `<section class="ds-card pd"><div class="ds-judul"><h3>5 Amalan Teratas</h3><small>paling banyak 100 poin sehari</small></div><div class="pd-isi"><ol class="pd-tiang">${tiang}</ol><div><ol class="pp">${sisa}${luar ? baris(saya.pos, S.d.me.nama + ' (kamu)', `${saya.t} poin`, true) : ''}</ol>
  ${S.d.me.role === 'peserta' ? `<p class="pp-ket">${saya ? `Kamu di posisi ke-${saya.pos} dari ${p.jumlah} peserta` : 'Isi amalan harianmu untuk masuk papan'}</p>` : ''}</div></div></section>`;
}

/* ---------- galeri ---------- */
const GL = { isi: null, jumlah: 0, saring: '', memuat: false, versi: '' };
const versiGaleri = () => S.d.galeri ? `${S.d.galeri.jumlah}|${S.d.galeri.baru}` : '';
async function muatGaleri(lagi) {
  if (GL.memuat) return; GL.memuat = true;
  const v = versiGaleri();
  try { const j = await api('galeri', { dari: lagi ? GL.isi.length : 0 }); GL.isi = lagi ? GL.isi.concat(j.isi) : j.isi; GL.jumlah = j.jumlah; GL.versi = v; }
  finally { GL.memuat = false; }
  gambarGaleri();
}
const JENIS = { foto: 'Foto', video: 'Video', pdf: 'PDF', tautan: 'Tautan' };
const jenisTampil = m => m.jenis === 'tautan' && (idYoutube(m.tautan) || idDrive(m.tautan)) ? 'video' : m.jenis;
function ubinGaleri(m, kelola) {
  const y = idYoutube(m.tautan), g = m.mini || (y ? `https://i.ytimg.com/vi/${y}/mqdefault.jpg` : '');
  return `<div class="gl-ubin"><button data-ft="media" data-id="${esc(m.kode)}">${g ? `<img src="${esc(g)}" alt="" loading="lazy">` : `<i>${JENIS[jenisTampil(m)]}</i>`}${jenisTampil(m) !== 'foto' ? `<em>${JENIS[jenisTampil(m)]}</em>` : ''}</button><b>${esc(m.judul || JENIS[jenisTampil(m)])}</b>${m.ket ? `<small>${esc(m.ket)}</small>` : ''}${kelola ? `<button class="btn sm" data-ft="glhapus" data-id="${esc(m.kode)}">Hapus</button>` : ''}</div>`;
}
function gambarGaleri() {
  const e = $('#gl-isi'); if (!e || !GL.isi) return;
  const ringkas = e.dataset.ringkas, l = ringkas ? GL.isi.slice(0, 4) : GL.isi.filter(m => !GL.saring || jenisTampil(m) === GL.saring);
  e.innerHTML = l.length ? `<div class="gl">${l.map(m => ubinGaleri(m, !ringkas && S.d.unggah)).join('')}</div>${!ringkas && GL.isi.length < GL.jumlah ? '<button class="btn" data-ft="gllagi">Muat Lagi</button>' : ''}` : '<p class="ds-kosong">Belum ada isinya.</p>';
}
function kartuGaleri() {
  if (!S.d.galeri || !S.d.galeri.jumlah || (S.d.sembunyi || []).includes('galeri')) return '';
  return `<section class="ds-card"><div class="ds-judul"><h3>Galeri</h3><button class="btn sm" data-a="tab" data-v="galeri">Lihat Semua (${S.d.galeri.jumlah})</button></div><div id="gl-isi" data-ringkas="1"><p class="ds-kosong">Memuat...</p></div></section>`;
}
function formUnggah(jenis) {
  const slide = jenis === 'slide';
  return `<form class="isian" data-ftf="${jenis}"><label>Judul<input type="text" name="judul" maxlength="120"></label>${slide ? '' : '<label>Keterangan<input type="text" name="ket" maxlength="300"></label>'}
    <label>${slide ? 'Foto' : 'Foto, video, atau PDF (video dan PDF maksimal 10 MB)'}<input type="file" name="berkas" accept="${slide ? 'image/*' : 'image/*,video/mp4,video/quicktime,.pdf'}"></label>
    ${slide ? '' : '<label>Atau Tautan YouTube / Google Drive<input type="url" name="tautan" placeholder="https://"></label>'}<label class="ft-cek"><input type="checkbox" name="bingkai"> Pasang bingkai SLS di foto</label><button class="btn fill">Unggah</button></form>`;
}
function vGaleri() {
  const slide = S.d.slide || [];
  return `${S.d.unggah ? `<div class="ds-dua"><details class="kartu" ${S.d.galeri.jumlah ? '' : 'open'}><summary><b>Tambah ke Galeri</b></summary>${formUnggah('galeri')}</details><details class="kartu"><summary><b>Slide Foto Beranda (${slide.length}/10)</b></summary>${slide.map(x => `<div class="ds-tugas"><span>${esc(x.judul || 'Tanpa judul')}</span><button class="btn sm" data-ft="slhapus" data-id="${esc(x.kode)}">Hapus</button></div>`).join('')}${formUnggah('slide')}</details></div>` : ''}
  <div class="chips">${[['', 'Semua'], ['foto', 'Foto'], ['video', 'Video'], ['pdf', 'PDF']].map(([k, n]) => `<button class="chip" aria-pressed="${GL.saring === k}" data-ft="glsaring" data-v="${k}">${n}</button>`).join('')}</div><div id="gl-isi"><p class="lgnote">Memuat galeri...</p></div>`;
}

/* ---------- chat anonim ---------- */
const anonBaru = () => ({ utas: '', baru: null, d: null, v: '', memuat: false, akhir: 0, draf: {}, cari: '', hasil: null, galat: '' });
let AN = anonBaru();
async function muatAnonim(paksa) {
  if (AN.memuat || (AN.baru && !paksa)) return;
  const x = AN; x.memuat = true; x.akhir = Date.now();
  try {
    const j = await api('anonim', { utas: x.utas, v: paksa ? '' : x.v });
    if (x !== AN) return;
    x.galat = ''; if (!j.sama) { x.d = j; x.v = j.v; S.d.belumAnonim = j.belum; gambarAnonim(); }
  } catch (e) { x.galat = e.message; if (S.tab === 'anonim') gambarAnonim(); }
  finally { x.memuat = false; }
}
function bukaAnonim(utas) { AN.utas = utas || ''; AN.baru = null; AN.d = null; AN.v = ''; AN.memuat = false; S.tab = 'anonim'; render(); scrollTo(0, 0); muatAnonim(true); }
function balonAnonim(p) {
  return `<div class="ch-balon${p.aku ? ' saya' : ''}">${p.nama ? `<b>${esc(p.nama)}${p.aku ? ' (kamu)' : ''}</b>` : ''}<span>${esc(p.teks)}</span><small>${esc(waktu(p.waktu))}${p.aku ? '' : p.lapor ? ' · dilaporkan' : ` · <button data-an="lapor" data-id="${esc(p.kode)}">Laporkan</button>`}</small></div>`;
}
function gambarAnonim() {
  const e = $('#an-isi'); if (!e) return;
  if (AN.galat && !AN.d) { e.innerHTML = `<p class="lgnote">${esc(AN.galat)}</p>`; return; }
  if (!AN.d) return;
  if (AN.utas) {
    const bawah = e.scrollHeight - e.scrollTop - e.clientHeight < 60 || !e.dataset.siap; e.dataset.siap = 1;
    e.innerHTML = AN.d.pesan.map(balonAnonim).join('') || '<p class="lgnote">Belum ada pesan.</p>';
    if (bawah) e.scrollTop = e.scrollHeight;
    return;
  }
  const utas = (id, nama, teks, wkt, belum) => `<button type="button" class="ch-utas" data-an="buka" data-id="${esc(id)}"><span><b>${esc(nama)}</b><small>${esc(teks)}</small></span>${belum ? `<em>${belum}</em>` : wkt ? `<small>${esc(waktu(wkt))}</small>` : ''}</button>`;
  e.innerHTML = utas('ruang', 'Ruang Bersama', AN.d.ruangAkhir ? AN.d.ruangAkhir.teks : 'Semua peserta bisa menulis di sini', AN.d.ruangAkhir && AN.d.ruangAkhir.waktu) + AN.d.daftar.map(u => utas(u.utas, u.aku === 'a' ? `Ke ${u.nama}` : u.nama, u.tutup ? 'Percakapan ditutup' : u.teks, u.waktu, u.belum)).join('');
}
function kotakAnonim() { const k = AN.utas || (AN.baru && AN.baru.id) || ''; return `<form class="ch-tulis" data-an-f="kirim"><textarea id="an-teks" rows="2" maxlength="500" placeholder="Tulis pesan..." aria-label="Tulis pesan">${esc(AN.draf[k] || '')}</textarea><button class="btn fill">Kirim</button></form>`; }
function vAnonim() {
  setTimeout(gambarAnonim);
  const kembali = '<button type="button" class="btn sm" data-an="kembali">Kembali</button>';
  if (AN.baru) return `${kembali}<div class="kartu ch-kartu"><h3>Pesan Anonim ke ${esc(AN.baru.nama)}</h3><p class="hint">Namamu tidak ditampilkan. ${esc(AN.baru.nama)} bisa membalas.</p>${kotakAnonim()}</div>`;
  if (AN.utas) {
    const u = AN.d && AN.d.daftar.find(x => x.utas === AN.utas), ruang = AN.utas === 'ruang';
    return `${kembali}<div class="kartu ch-kartu"><div class="baris"><h3>${ruang ? 'Ruang Bersama' : u ? esc(u.aku === 'a' ? `Ke ${u.nama}` : u.nama) : 'Pesan Anonim'}</h3>${!ruang && u && !u.tutup ? '<button type="button" class="btn sm" data-an="blokir">Tutup Percakapan</button>' : ''}</div>${ruang && AN.d ? `<p class="hint">Namamu di sini: ${esc(AN.d.ruang)}</p>` : ''}<div class="ch-isi" id="an-isi"><p class="lgnote">Memuat...</p></div>${u && u.tutup ? '<p class="hint">Percakapan ini sudah ditutup.</p>' : kotakAnonim()}</div>`;
  }
  return `<div class="kartu ch-kartu"><h3>Chat Anonim</h3><p class="hint">Peserta lain tidak tahu siapa pengirimnya. Kalau pesan dilaporkan, Kapro, SC, dan MSDM bisa melihat pengirimnya.</p>
    <div class="search"><input type="text" id="an-cari" placeholder="Cari peserta untuk dikirimi pesan" value="${esc(AN.cari)}" autocomplete="off"></div><div id="an-hasil">${hasilCari()}</div></div><div id="an-isi"><p class="lgnote">Memuat...</p></div>`;
}
const hasilCari = () => !AN.hasil ? '' : AN.hasil.map(p => `<button type="button" class="ch-utas" data-an="tulis" data-id="${esc(p.id)}" data-n="${esc(p.nama)}"><b>${esc(p.nama)}</b></button>`).join('') || '<p class="hint">Nama tidak ditemukan.</p>';
async function kirimAnonim(f) {
  const t = $('#an-teks'), teks = t.value.trim(), b = f.querySelector('button'), baru = AN.baru, k = AN.utas || (baru && baru.id);
  if (!teks || b.disabled) return; b.disabled = true;
  try { const j = await api('anonimKirim', baru ? { tujuan: baru.id, teks } : { utas: AN.utas, teks }); AN.draf[k] = ''; t.value = ''; AN.memuat = false; if (baru) { AN.cari = ''; AN.hasil = null; bukaAnonim(j.utas); } else await muatAnonim(true); const e = $('#an-isi'); if (e) e.scrollTop = e.scrollHeight; }
  catch (e) { toast(e.message); }
  b.disabled = false;
}
let tan;
document.addEventListener('input', e => {
  if (e.target.id === 'an-teks') AN.draf[AN.utas || (AN.baru && AN.baru.id)] = e.target.value;
  if (e.target.id === 'an-cari') {
    AN.cari = e.target.value; clearTimeout(tan);
    tan = setTimeout(async () => { const q = AN.cari.trim(); if (q.length < 3) AN.hasil = null; else try { AN.hasil = (await api('cari', { role: 'peserta', q })).hasil.filter(p => p.id !== S.d.me.id); } catch (x) { return toast(x.message); } const h = $('#an-hasil'); if (h) h.innerHTML = hasilCari(); }, 400);
  }
});
document.addEventListener('keydown', e => { if (e.target.id === 'an-teks' && e.key === 'Enter' && !e.shiftKey && !e.isComposing && !matchMedia('(pointer: coarse)').matches) { e.preventDefault(); e.target.form.requestSubmit(); } if (e.key === 'Escape') tutupTampil(); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-an]'); if (!b) return; const a = b.dataset.an, id = b.dataset.id;
  if (a === 'buka') return bukaAnonim(id);
  if (a === 'kembali') return bukaAnonim();
  if (a === 'tulis') { AN.baru = { id, nama: b.dataset.n }; render(); return scrollTo(0, 0); }
  if (a === 'lapor') { if (confirm('Laporkan pesan ini ke Kapro, SC, dan MSDM?')) jalankan(async () => { await api('anonimLapor', { kode: id }); await muatAnonim(true); toast('Pesan dilaporkan.'); }); }
  if (a === 'blokir') { if (confirm('Tutup percakapan ini? Kalian tidak bisa saling mengirim pesan lagi di sini.')) jalankan(async () => { await api('anonimBlokir', { utas: AN.utas }); bukaAnonim(); }); }
});
setInterval(() => { if (S.d && S.tab === 'anonim' && S.d.me.role === 'peserta' && !S.isi && document.visibilityState === 'visible' && Date.now() - AN.akhir > 7000) muatAnonim(); }, 1000);

/* ---------- panitia: pengumuman, tampilan peserta, pengingat, laporan, bobot ---------- */
function pMaklumat() {
  return `<form class="kartu isian" data-ftf="maklumat" style="max-width:none"><h3>Buat Pengumuman</h3><label>Judul<input type="text" name="judul" maxlength="120" required></label><label>Isi<textarea name="isi" maxlength="3000"></textarea></label>
    <label>Lampiran Foto, Video, atau PDF (boleh kosong)<input type="file" name="berkas" accept="image/*,video/mp4,video/quicktime,.pdf"></label><button class="btn fill">Tampilkan dan Beri Tahu Semua</button></form>
  ${(S.d.maklumat || []).map(m => `<div class="kartu mk-daftar">${isiMaklumat(m)}<button class="btn sm" data-ft="mkhapus" data-id="${esc(m.kode)}">Hapus</button></div>`).join('')}`;
}
const MENU_ATUR = [['amalan', 'Amalan Yaumi'], ['pfisik', 'Pembiasaan Fisik'], ['wawancara', 'Wawancara'], ['chat', 'Chat Nakes'], ['anonim', 'Chat Anonim'], ['galeri', 'Galeri'], ['ibadah', 'Ibadah'], ['bingkai', 'Bingkai Foto'], ['tahapan', 'Tahapan'], ['papan', 'Papan Amalan'], ['avatar', 'Avatar']];
function pTampilan() {
  const a = S.d.aturSembunyi, p = S.d.pengingat, l = S.d.laporanAnonim || [];
  const baris = (jenis, id, nama) => { const s = !!a[jenis][id]; return `<div class="ds-tugas"><span>${esc(nama)}</span>${sakelar(!s, `data-ft="sembunyi" data-j="${jenis}" data-id="${id}" data-v="${s ? 0 : 1}"`, `${nama} tampil di halaman peserta`, ['Tampil', 'Sembunyi'])}</div>`; };
  return `<div class="ds-dua"><section class="ds-card"><h3>Formulir di Halaman Peserta</h3>${S.d.isian.map(f => baris('form', f.id, f.nama)).join('')}</section><section class="ds-card"><h3>Menu Peserta</h3>${MENU_ATUR.map(([id, n]) => baris('menu', id, n)).join('')}</section></div>
  ${S.d.cp ? `<form class="kartu" data-ftf="cp"><h3>Nomor CP untuk Peserta</h3><p class="hint">Tampil di beranda peserta sesuai jenis kelaminnya.</p><div class="kol">${Object.entries(NAMA_CP).map(([k, n]) => `<label>${n}<input type="tel" name="${k}" value="${esc(S.d.cp[k] ? tulisWa(S.d.cp[k]) : '')}" placeholder="0812..."></label>`).join('')}</div><button class="btn fill sm" style="margin-top:10px">Simpan Nomor</button></form>` : ''}
  <form class="kartu" data-ftf="pengingat"><h3>Pengingat Amalan Harian</h3><label class="ft-cek"><input type="checkbox" name="aktif" ${p.aktif ? 'checked' : ''}> Kirim notifikasi ke peserta yang belum mengisi</label>
    <div class="ft-jam">${Array.from({ length: 19 }, (_, i) => i + 3).map(j => `<label><input type="checkbox" name="jam" value="${j}" ${p.jam.includes(j) ? 'checked' : ''}> ${String(j).padStart(2, '0')}.00</label>`).join('')}</div><button class="btn fill sm">Simpan Pengingat</button></form>
  <div class="sec-t">Laporan Chat Anonim (${l.length})</div>${l.map(x => `<div class="kartu"><p>${esc(x.teks)}</p><small>Pengirim: <b>${esc(x.nama)}</b>${x.bisu ? ' (dinonaktifkan)' : ''} · dilaporkan ${esc(x.pelapor)} · ${x.ruang ? 'ruang bersama' : 'pesan pribadi'} · ${esc(waktu(x.waktu))}</small>
    <div class="br-alat"><button class="btn sm" data-ft="lapor" data-id="${esc(x.kode)}" data-v="hapus">Hapus Pesan</button>${menuLain(`<button type="button" data-ft="lapor" data-id="${esc(x.kode)}" data-v="abaikan">Abaikan Laporan</button><button type="button" data-ft="lapor" data-id="${esc(x.kode)}" data-v="bisu" data-b="${x.bisu ? 0 : 1}">${x.bisu ? 'Aktifkan Lagi Pengirim' : 'Nonaktifkan Pengirim'}</button>`, 'laporan')}</div></div>`).join('') || '<p class="lgnote">Belum ada laporan.</p>'}`;
}
function panelBobot() {
  const d = S.d, kom = komponenNilai(d.bobot || {}, d.tahap), total = kom.reduce((a, k) => a + k.b, 0), ada = total > 0;
  const urut = ada ? aktif().map(p => ({ p, h: nilaiAkhir(p.id, kom, d.nilai, d.amalan || {}) })).sort((a, b) => b.h.n - a.h.n) : [], pakai = kom.filter(k => k.b);
  return `<details class="kartu" id="bobot" ${S.bobotBuka || !ada ? 'open' : ''}><summary><b>Bobot Penilaian</b></summary><form data-ftf="bobot"><div class="kol">${kom.map(k => `<label>${esc(k.nama)}<span class="ft-persen"><input type="text" inputmode="decimal" name="${esc(k.id)}" value="${k.b || ''}" placeholder="0"> %</span></label>`).join('')}</div>
    <div class="baris" style="margin-top:10px"><b id="bobot-total">Total ${total}%</b><button class="btn fill sm">Simpan Bobot</button></div></form></details>
  ${ada ? `<details class="kartu" id="urutan" ${S.urutBuka ? 'open' : ''}><summary><b>Urutan Nilai Akhir</b></summary><div class="ft-geser"><table class="ft-tabel"><thead><tr><th>No</th><th>Nama</th>${pakai.map(k => `<th>${esc(k.nama.replace(' (otomatis)', ''))} ${k.b}%</th>`).join('')}<th>Nilai akhir</th></tr></thead><tbody>${urut.map(({ p, h }, i) => `<tr><td>${i + 1}</td><td>${esc(p.nama)}</td>${pakai.map(k => `<td>${h.skor[k.id] === null ? '–' : h.skor[k.id]}</td>`).join('')}<td><b>${h.n}</b>${h.ada < h.perlu ? ` <small>${h.ada}/${h.perlu} terisi</small>` : ''}</td></tr>`).join('')}</tbody></table></div></details>` : ''}`;
}
document.addEventListener('toggle', e => { if (e.target.id === 'bobot') S.bobotBuka = e.target.open; if (e.target.id === 'urutan') S.urutBuka = e.target.open; }, true);
document.addEventListener('input', e => { const f = e.target.closest('form[data-ftf=bobot]'); if (f) $('#bobot-total').textContent = `Total ${Math.round([...new FormData(f).values()].reduce((a, v) => a + (Number(String(v).replace(',', '.')) || 0), 0) * 100) / 100}%`; });
document.addEventListener('submit', e => {
  const f = e.target, j = f.dataset.ftf, x = j && new FormData(f);
  if (f.dataset.anF) { e.preventDefault(); return kirimAnonim(f); }
  if (!j) return; e.preventDefault();
  jalankan(async () => {
    if (j === 'bobot') { await api('bobot', { bobot: Object.fromEntries(x) }); S.bobotBuka = false; await muat(); return toast('Bobot disimpan.'); }
    if (j === 'cp') { await api('cp', { P: x.get('P'), L: x.get('L') }); await muat(); return toast('Nomor CP disimpan.'); }
    if (j === 'pengingat') { await api('pengingat', { aktif: !!x.get('aktif'), jam: x.getAll('jam') }); await muat(); return toast('Pengingat disimpan.'); }
    const berkas = f.elements.berkas.files[0], judul = x.get('judul').trim();
    if (j !== 'maklumat' && !berkas && !(x.get('tautan') || '').trim()) return toast('Pilih berkas atau tempel tautan dulu.');
    toast('Mengunggah, jangan tutup halaman...');
    const b = await siapkanBerkas(berkas, !!x.get('bingkai'));
    if (j === 'maklumat') { const r = await api('maklumat', { judul, isi: x.get('isi'), ...b }); await muat(); return toast(`Pengumuman tampil. Notifikasi ke ${r.terkirim} perangkat.`); }
    await api('galeriTambah', { tempat: j, judul, ket: x.get('ket') || '', tautan: (x.get('tautan') || '').trim(), ...b });
    GL.isi = null; await muat(); toast('Sudah diunggah.');
  });
});
document.addEventListener('click', e => {
  if (e.target.id === 'tampil') return tutupTampil();
  const b = e.target.closest('[data-ft]'); if (!b) return; const a = b.dataset.ft, id = b.dataset.id, v = b.dataset.v;
  const hapus = (tanya, act) => { if (confirm(tanya)) jalankan(async () => { await api(act, { kode: id }); GL.isi = null; await muat(); toast('Sudah dihapus.'); }); };
  if (a === 'tutup') return tutupTampil();
  if (a === 'slide') return pasangSlide(Number(v));
  if (a === 'mkbuka') {
    const buka = !MK_BUKA.has(id); MK_BUKA[buka ? 'add' : 'delete'](id);
    b.closest('.mk').classList.toggle('buka', buka); b.textContent = buka ? 'Ringkas' : 'Baca Selengkapnya'; return;
  }
  if (a === 'mktutup') { simpan(kunciMk(), JSON.stringify(mkDitutup().concat(id).slice(-60))); return render(); }
  if (a === 'mkmedia') { const m = S.d.maklumat.find(x => x.kode === id); return bukaMedia({ kode: m.media, jenis: m.jenis, tautan: m.tautan, judul: m.judul }).catch(x => toast(x.message)); }
  if (a === 'media') return bukaMedia(GL.isi.find(x => x.kode === id)).catch(x => toast(x.message));
  if (a === 'glsaring') { GL.saring = v; return render(); }
  if (a === 'gllagi') return jalankan(() => muatGaleri(true));
  if (a === 'glhapus') return hapus('Hapus dari galeri?', 'galeriHapus');
  if (a === 'slhapus') return hapus('Hapus foto slide ini?', 'galeriHapus');
  if (a === 'mkhapus') return hapus('Hapus pengumuman ini?', 'maklumatHapus');
  if (a === 'sembunyi') return jalankan(async () => { await geser(b, () => api('sembunyi', { jenis: b.dataset.j, id, v: v === '1' })); toast(v === '1' ? 'Disembunyikan dari peserta.' : 'Ditampilkan ke peserta.'); });
  if (a === 'lapor') { if (v === 'hapus' && !confirm('Hapus isi pesan ini?')) return; return jalankan(async () => { await api('anonimTindak', { kode: id, aksi: v, v: b.dataset.b === '1' }); await muat(); toast('Tersimpan.'); }); }
});

/* ---------- setelah halaman digambar ---------- */
let ingatTerakhir = '';
function sesudahRender() {
  if (!S.d) { tutupTampil(); gambarMusik(); return; }
  pasangLmd(); pasangAvatar(); pasangSlide();
  if ($('#gl-isi')) { if (GL.isi && GL.versi === versiGaleri()) gambarGaleri(); else muatGaleri().catch(() => {}); }
}
function keluarFitur() { AN = anonBaru(); GL.isi = null; BK.img = null; lupakanMedia(); hentiMusik(); AV.kode = ''; }
// pengingat saat web terbuka; waktu web tertutup, notifikasinya dikirim server
setInterval(() => {
  if (!S.d || S.d.me.role !== 'peserta' || S.isi || !terlihat('amalan')) return;
  const h = (S.d.isian || []).find(f => f.harian), j = jamTeks(Date.now()).slice(0, 5), kode = { '05:30': 'ingat-pagi', '12:30': 'ingat-siang', '16:30': 'ingat-sore', '20:30': 'ingat-malam', '21:30': 'ingat-terakhir' }[j];
  if (!kode || !h || !h.buka || h.terkirim || ingatTerakhir === j) return;
  ingatTerakhir = j; toast(NASKAH[kode]); if (Date.now() - ingatW > 20 * 60000) { ingatW = Date.now(); bunyikan(kode); }
}, 20000);
