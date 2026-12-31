"use strict";
/* Notulensi wawancara. Pewawancara masuk lewat tautan pribadi (#pw=...), Kapro, SC, dan MSDM lewat akunnya. */

const ses = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k) || ''; if (v) sessionStorage.setItem(k, v); else sessionStorage.removeItem(k); } catch (e) { /* tanpa penyimpanan */ } return ''; };
// tautan pribadi langsung dihapus dari bilah alamat supaya tidak terbaca saat berbagi layar
function ambilTautanPw() {
  const m = /^#pw=([\w.-]+)$/.exec(location.hash);
  if (m) { ses('sls_pw', m[1]); history.replaceState(null, '', location.pathname + location.search); }
  return m ? m[1] : '';
}
S.pw = ambilTautanPw() || ses('sls_pw'); S.pwd = null; S.nt = null; S.jam = null;
const izinNt = () => S.pw ? { pw: S.pw } : {};
const kunciNt = id => `sls_notulen_${id}`;
async function muatPw() {
  S.pwd = await api('pwData', { pw: S.pw });
  if (S.pwd.jamku && !S.pwd.jamku.siap) aturJam(S.pwd.jamku); // pertama kali: langsung ke pengisian jam
  render();
}
function keluarPw() { S.pw = ''; S.pwd = null; S.nt = null; S.jam = null; ses('sls_pw', ''); render(); if (S.token) jalankan(muat); }

/* ---------- halaman pewawancara ---------- */
// link Meet ditulis pendek (meet.google.com/abc-defg-hij) supaya gampang dicocokkan
const linkMeet = t => `<a class="nt-link" href="${esc(t)}" target="_blank" rel="noopener">${esc(String(t).replace(/^https:\/\//, '').replace(/\?.*$/, ''))}</a>`;
function vPewawancara() {
  const d = S.pwd;
  if (S.pwGalat) return `<div class="kartu"><h3>Tautan Tidak Bisa Dibuka</h3><p>${esc(S.pwGalat)}</p><button type="button" class="btn" data-nt="keluar">Ke Halaman Masuk</button></div>`;
  if (!d) return '<p class="lgnote">Memuat jadwalmu...</p>';
  const beres = d.peserta.filter(p => p.isi).length;
  const baris = p => `<div class="kartu nt-org"><div><b>${esc(p.nama)}</b>${p.kampus ? `<small>${esc(p.kampus)}</small>` : ''}<span>${p.tgl ? tgl(p.tgl) : 'Tanggal menyusul'}${p.jam ? `, ${esc(p.jam)} WIB` : ''}</span>${p.isi ? `<b class="ww-tanda${p.hadir === 'Tidak hadir' ? '' : ' ok'}">${p.hadir === 'Tidak hadir' ? 'Tidak hadir' : 'Notulensi terkirim'}</b>` : ''}</div><button type="button" class="btn sm${p.isi ? '' : ' fill'}" data-nt="buka" data-id="${esc(p.id)}">${p.isi ? 'Lihat / Ubah' : 'Isi Notulensi'}</button></div>`;
  return `<div class="ds-form"><div class="ghead"><div><h2>Assalamu'alaikum, ${esc(d.nama)}</h2><p>${d.peserta.length ? `${beres} dari ${d.peserta.length} notulensi sudah terkirim.` : 'Belum ada peserta yang memilih jadwal denganmu.'}</p></div></div>
  ${d.jamku ? `<div class="kartu baris"><div><b>Jam yang Bisa: ${jumlahJam(d.jamku.bisa)} jam di ${Object.keys(d.jamku.bisa).length} hari</b></div><button type="button" class="btn sm" data-jm="buka">Ubah Jam</button></div>` : ''}
  ${d.tautan ? `<div class="kartu baris nt-meet"><div><b>Google Meet Kamu</b>${linkMeet(d.tautan)}<small>Peserta yang memilih jadwal denganmu masuk lewat link yang sama.</small></div><a class="btn fill sm" href="${esc(d.tautan)}" target="_blank" rel="noopener">Masuk Ruang Wawancara</a></div>` : ''}
  ${d.peserta.filter(p => !p.isi).map(baris).join('')}${beres ? `<div class="sec-t">Sudah Terkirim</div>${d.peserta.filter(p => p.isi).map(baris).join('')}` : ''}
  <div class="baris nt-kaki"><button type="button" class="btn" data-nt="segar">Muat Ulang</button><button type="button" class="btn" data-nt="keluar">Keluar</button></div>
  <p class="hint">Tautan ini khusus untukmu, jangan diteruskan ke orang lain.</p></div>`;
}

/* ---------- formulir ---------- */
async function bukaNotulensi(id) {
  const j = await api('notulen', { id, ...izinNt() });
  let draf = null;
  try { draf = JSON.parse(simpan(kunciNt(id)) || 'null'); } catch (e) { /* draf rusak diabaikan */ }
  S.nt = { id, form: j.form, fs: j.fs, p: j.peserta, mcu: j.mcu, waktu: j.waktu, oleh: j.oleh, isi: Object.assign({}, j.data, draf), draf: !!draf };
  render(); scrollTo(0, 0);
}
const butirNt = () => S.nt.form.bagian.reduce((o, b) => o.concat(b.butir), []);
const kurangNt = () => butirNt().filter(q => q.syarat && S.nt.isi[q.id] && (q.t === 'skala' ? Number(S.nt.isi[q.id]) < q.min : S.nt.isi[q.id] === q.o[1])).map(q => q.q);
const tampilNt = b => !b.bila || (S.nt.isi.hadir && S.nt.isi.hadir !== 'Tidak hadir' && (b.bila !== 'syarat' || !kurangNt().length));
function pilihanNt(q) {
  const v = S.nt.isi[q.id], n = esc(q.id);
  if (q.t === 'paragraf') return `<textarea name="${n}" rows="3" maxlength="1500" aria-label="${esc(q.q)}">${esc(v || '')}</textarea>`;
  const jenis = q.t === 'banyak' ? 'checkbox' : 'radio';
  return `<div class="nt-opsi${q.t === 'skala' ? ' skala' : ''}">${q.o.map((o, i) => { const nilai = q.t === 'skala' ? String(i + 1) : o, on = q.t === 'banyak' ? (v || []).includes(o) : String(v || '') === nilai; return `<label><input type="${jenis}" name="${n}" value="${esc(nilai)}"${on ? ' checked' : ''}>${q.t === 'skala' ? `<b>${i + 1}</b>` : ''}<span>${esc(o)}</span></label>`; }).join('')}</div>`;
}
function soalNt(q) {
  const c = S.nt.isi[q.id + '_c'] || '';
  return `<div class="kartu soal nt-soal" data-q="${esc(q.id)}"><p class="tanya">${esc(q.q)}${q.w ? ' <i title="wajib">*</i>' : ''}</p>
  ${(q.tanya || []).length ? `<ul class="nt-tanya">${q.tanya.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${q.ind ? `<p class="hint">${esc(q.ind)}</p>` : ''}
  ${pilihanNt(q)}${q.cat ? `<details class="nt-cat"${c ? ' open' : ''}><summary>Catatan</summary><textarea name="${esc(q.id)}_c" rows="2" maxlength="1000" aria-label="Catatan ${esc(q.q)}">${esc(c)}</textarea></details>` : ''}</div>`;
}
// status dan syarat Forum Surau, dikirim server dari rekap MSDM dan post test
const kartuFs = x => x ? `<div class="kartu nt-fs ${esc(x.jenis)}" role="note"><h3>${esc(x.judul)}</h3>${x.butir ? `<ul>${x.butir.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}${x.ket ? `<p class="hint">${esc(x.ket)}</p>` : ''}</div>` : '';
// status ikut berubah sendiri selagi notulensi terbuka; isian yang sedang diketik tidak disentuh
async function segarkanFs() {
  const f = S.nt;
  if (!f || document.hidden || sibuk) return;
  try {
    const j = await api('notulen', { id: f.id, ...izinNt() }), k = $('#nt-fs');
    if (S.nt !== f || !k || JSON.stringify(j.fs) === JSON.stringify(f.fs)) return;
    f.fs = j.fs; k.innerHTML = kartuFs(f.fs);
  } catch (e) { /* dicoba lagi di putaran berikutnya */ }
}
setInterval(segarkanFs, 60000);
document.addEventListener('visibilitychange', segarkanFs);
function vNotulensi() {
  const f = S.nt, p = f.p;
  return `<div class="ds-form"><div class="ghead"><div><h2>Notulensi Wawancara</h2></div></div>
  <div id="nt-fs">${kartuFs(f.fs)}</div>
  <div class="kartu utama"><h3>${esc(p.nama)}</h3><div class="pdata">${[['Kampus', p.kampus], ['Jadwal', [p.tgl && tgl(p.tgl), p.jam && p.jam + ' WIB'].filter(Boolean).join(', ')], ['Pewawancara', p.pw || f.oleh], ['Formulir MCU', f.mcu ? 'Sudah dikirim' : 'Belum dikirim']].filter(x => x[1]).map(([a, b]) => `<div><small>${a}</small><b>${esc(b)}</b></div>`).join('')}</div>
  ${f.waktu ? `<p class="hint">Terkirim ${esc(waktu(f.waktu))}${f.oleh ? ` oleh ${esc(f.oleh)}` : ''}. Kirim lagi kalau ada yang diubah.</p>` : ''}</div>
  <form data-nt-form novalidate>${f.form.bagian.map(b => `<section data-bag="${esc(b.id)}"${tampilNt(b) ? '' : ' hidden'}><div class="sec-t">${esc(b.nama)}</div>${(b.ket || []).length ? `<ul class="nt-ket">${b.ket.map(k => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}${b.butir.map(soalNt).join('')}</section>`).join('')}
  <div class="peringatan" id="nt-lewat" hidden></div>
  <p class="hint">Isian tersimpan sementara di perangkat ini sampai dikirim.</p>
  <div class="baris"><button type="button" class="btn" data-nt="tutup">Kembali</button>${f.waktu && !S.pw ? '<button type="button" class="btn" data-nt="hapus">Hapus Notulensi</button>' : ''}<button class="btn fill">${f.waktu ? 'Kirim Perubahan' : 'Kirim Notulensi'}</button></div></form></div>`;
}
function aturBagian() {
  if (!S.nt) return;
  const kurang = kurangNt(), lewat = $('#nt-lewat');
  S.nt.form.bagian.forEach(b => { const s = document.querySelector(`[data-bag="${b.id}"]`); if (s) s.hidden = !tampilNt(b); });
  if (lewat) {
    lewat.hidden = !kurang.length || !S.nt.isi.hadir || S.nt.isi.hadir === 'Tidak hadir';
    lewat.textContent = `Tahap 3 dilewati karena tidak memenuhi: ${kurang.join(', ')}.`;
    const akhir = document.querySelector('[data-bag="akhir"]'); if (akhir) akhir.before(lewat);
  }
}
async function kirimNotulensi() {
  const f = S.nt, kurang = [];
  f.form.bagian.filter(tampilNt).forEach(b => b.butir.forEach(q => { const v = f.isi[q.id]; if (q.w && !(Array.isArray(v) ? v.length : String(v || '').trim())) kurang.push(q.id); }));
  if (kurang.length) { kurang.forEach(k => document.querySelector(`[data-q="${k}"]`).classList.add('kurang')); tandai(kurang[0]); return toast(`${kurang.length} bagian wajib belum diisi.`); }
  toast('Mengirim...');
  try { await api('notulenKirim', { id: f.id, data: f.isi, ...izinNt() }); } catch (e) { if (e.soal) tandai(e.soal); throw e; }
  simpan(kunciNt(f.id), null); S.nt = null;
  await (S.pw ? muatPw() : muat()); scrollTo(0, 0); toast(f.isi.hadir === 'Tidak hadir' ? 'Tersimpan: peserta tidak hadir.' : 'Notulensi terkirim. Status peserta sudah berubah.');
}

/* ---------- Kapro, SC, dan MSDM: membagikan tautan ---------- */
const tautanPw = p => `${location.origin}${location.pathname}#pw=${p.kunci}`;
const barisPw = p => `<div class="br pw" data-pw="${esc(p.id)}"><div class="br-isi"><b>${esc(p.nama)}</b><small>${p.siap ? `<span>${jumlahJam(p.bisa)} jam di ${Object.keys(p.bisa).length} hari</span>` : ''}${p.tautan ? `<span class="utuh">${esc(p.tautan.replace(/^https:\/\//, '').replace(/\?.*$/, ''))}</span>` : '<em>link Gmeet belum ada</em>'}</small></div>
    <div class="br-tombol"><a class="btn sm" href="${esc(tautanPw(p))}" target="_blank" rel="noopener">Tautan Notulensi</a><button type="button" class="btn sm" data-nt="salin" data-id="${esc(p.id)}">Salin Tautan</button>${p.tautan ? `<a class="btn sm" href="${esc(p.tautan)}" target="_blank" rel="noopener">Link Gmeet</a>` : ''}</div>
    ${menuLain(`<button type="button" data-jm="buka" data-id="${esc(p.id)}">${p.siap ? 'Lihat Jam' : 'Isikan Jam'}</button><button type="button" data-nt="kunci" data-id="${esc(p.id)}">Buat Tautan Pribadi Baru</button>`, p.nama)}</div>`;
function kartuNotulensi(n) {
  const daftar = (S.d.pewawancara || []).filter(p => p.aktif && p.kunci);
  if (!n || !n.web) return '';
  const siap = daftar.filter(p => p.siap), cukup = [['L', 'Ikhwan'], ['P', 'Akhwat']].map(([k, nama]) => ({ nama, jam: siap.filter(p => p.jk === k).reduce((t, p) => t + jumlahJam(p.bisa), 0), orang: aktif().filter(p => p.jk === k).length }));
  return `<details class="kartu" id="kartu-not"${S.bukaNot === undefined ? (siap.length < daftar.length ? ' open' : '') : S.bukaNot ? ' open' : ''}><summary><b>Jam dan Link Gmeet Pewawancara</b> <small>${siap.length} dari ${daftar.length} sudah mengisi jam</small></summary>
  <p class="hint">Peserta hanya bisa memilih jam yang sudah diisi pewawancara. Tautan notulensi dipakai pewawancara untuk mengisi jam dan notulensi. SC juga bisa membukanya dari sini.</p>
  <div class="nt-cukup">${cukup.map(c => `<div><p><b>${c.nama}</b><span>${c.jam} jam untuk ${c.orang} peserta</span></p><span class="ds-bar"><i style="width:${c.orang ? Math.min(100, c.jam / c.orang * 100) : 100}%"></i></span><small>${c.jam < c.orang ? `Kurang ${c.orang - c.jam} jam` : 'Jam sudah cukup'}</small></div>`).join('')}</div>
  ${[['Belum Mengisi Jam', daftar.filter(p => !p.siap)], ['Sudah Mengisi Jam', siap]].filter(([, l]) => l.length).map(([judul, l]) => `<div class="br-judul">${judul} <span>${l.length}</span></div><div class="br-daftar">${l.map(barisPw).join('')}</div>`).join('')}</details>`;
}

/* ---------- jam yang bisa, diisi pewawancara ---------- */
const jumlahJam = b => Object.values(b || {}).reduce((t, l) => t + l.length, 0);
const jamAwal = j => `${String(j).padStart(2, '0')}.00`;
function aturJam(j) { S.jam = { ...j, bisa: JSON.parse(JSON.stringify(j.bisa)) }; }
const terisiJam = t => S.jam.terisi[t] || [];
const hariJam = () => { const kini = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); return S.jam.tanggal.filter(t => t >= kini); };
function vJam() {
  const f = S.jam, hari = hariJam(), n = jumlahJam(f.bisa);
  return `<div class="ds-form"><div class="ghead"><div><h2>${S.pw ? 'Jam yang Kamu Bisa' : 'Jam ' + esc(f.nama)}</h2><p>Ketuk jam yang bisa untuk mewawancarai. Satu kotak satu sesi, 07.00 berarti 07.00–08.00 WIB.</p></div></div>
  ${hari.map((t, i) => { const l = f.bisa[t] || [], isi = terisiJam(t); return `<div class="kartu jm-hari"><div class="baris"><b>${tgl(t)}</b><span class="jm-alat">${i ? `<button type="button" data-jm="sama" data-t="${t}">Sama Seperti Hari Sebelumnya</button>` : ''}<button type="button" data-jm="semua" data-t="${t}">${l.length === f.jam.length ? 'Kosongkan' : 'Semua Jam'}</button></span></div>
    <div class="jm-jam">${f.jam.map(j => `<button type="button" class="ww-pil${l.includes(j) ? ' on' : ''}" data-jm="jam" data-t="${t}" data-v="${j}" aria-pressed="${l.includes(j)}"${isi.includes(j) ? ' data-isi="1"' : ''}>${jamAwal(j)}${isi.includes(j) ? '<small>terisi</small>' : ''}</button>`).join('')}</div></div>`; }).join('')}
  <div class="jm-simpan"><b>${n} jam dipilih</b><span>${S.pw && !f.siap ? '' : '<button type="button" class="btn" data-jm="tutup">Kembali</button>'}<button type="button" class="btn fill" data-jm="simpan">Simpan</button></span></div></div>`;
}
const setJam = (t, l) => { const a = S.jam.jam.filter(j => l.includes(j) || terisiJam(t).includes(j)); if (a.length) S.jam.bisa[t] = a; else delete S.jam.bisa[t]; };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-jm]'); if (!b) return;
  const a = b.dataset.jm, t = b.dataset.t, f = S.jam, l = f && t ? f.bisa[t] || [] : [];
  if (a === 'buka') return jalankan(async () => { aturJam(await api('pwJam', S.pw ? { pw: S.pw } : { id: b.dataset.id })); render(); scrollTo(0, 0); });
  if (a === 'tutup') { S.jam = null; render(); return scrollTo(0, 0); }
  if (a === 'jam') {
    const j = Number(b.dataset.v);
    if (terisiJam(t).includes(j)) return toast('Jam ini sudah dipilih peserta. Kalau berhalangan, hubungi panitia.');
    setJam(t, l.includes(j) ? l.filter(x => x !== j) : l.concat(j)); return render();
  }
  if (a === 'semua') { setJam(t, l.length === f.jam.length ? [] : f.jam); return render(); }
  if (a === 'sama') { const h = hariJam(); setJam(t, f.bisa[h[h.indexOf(t) - 1]] || []); return render(); }
  if (a === 'simpan') {
    if (!jumlahJam(f.bisa) && !confirm('Belum ada jam yang dipilih. Simpan sebagai tidak bisa sama sekali?')) return;
    return jalankan(async () => { await api('pwJam', { ...(S.pw ? { pw: S.pw } : { id: f.id }), bisa: f.bisa }); S.jam = null; await (S.pw ? muatPw() : muat()); scrollTo(0, 0); toast('Jam tersimpan. Peserta sekarang bisa memilih jam itu.'); });
  }
});
function lembarJam() { return { nama: 'Jam Pewawancara', baris: [['Pewawancara', 'Tanggal', 'Jam yang Bisa']].concat((S.d.pewawancara || []).flatMap(p => p.siap ? S.d.tanggalWawancara.filter(t => (p.bisa || {})[t]).map(t => [p.nama, tgl(t), p.bisa[t].map(jamAwal).join(', ')]) : [[p.nama, '', 'Belum mengisi']])) }; }

// tombol dan ringkasan notulensi di baris peserta, hanya untuk Kapro, SC, dan MSDM
function tombolNt(id) {
  const n = S.d.notulensi; if (!S.d.kelola || !n || !n.web) return '';
  const x = n.sudah[id], ada = x || jadwalDari(id).status === 'tidak hadir';
  return `<div class="nt-ringkas">${x ? `<span>Rekomendasi: <b>${esc(x.saran) || '-'}</b>${x.skor ? `, skor <b>${esc(x.skor)}</b>` : ''}${x.syarat ? `. Tidak memenuhi: <b>${esc(x.syarat)}</b>` : ''}</span>` : ''}<button type="button" class="btn sm" data-nt="buka" data-id="${esc(id)}">${ada ? 'Lihat Notulensi' : 'Isi Notulensi'}</button></div>`;
}
function lembarNotulensi(n, wkt) {
  const butir = n.form.bagian.reduce((o, b) => o.concat(b.butir), []);
  return { nama: 'Notulensi Wawancara', baris: [['Nama', 'Pewawancara', 'Dikirim', 'Skor', 'Rekomendasi', 'Tidak memenuhi', ...butir.flatMap(q => q.cat ? [q.q, 'Catatan: ' + q.q] : [q.q])]].concat(n.isi.map(i => [i.nama, i.pw, wkt(i.waktu), i.skor === '' ? '' : Number(i.skor), i.saran, i.syarat, ...butir.flatMap(q => { const v = i.data[q.id], t = Array.isArray(v) ? v.join(', ') : q.t === 'skala' && v ? Number(v) : v || ''; return q.cat ? [t, i.data[q.id + '_c'] || ''] : [t]; })])) };
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-nt]'); if (!b) return;
  const a = b.dataset.nt, id = b.dataset.id, p = ((S.d || {}).pewawancara || []).find(x => x.id === id);
  if (a === 'buka') return jalankan(() => bukaNotulensi(id));
  if (a === 'tutup') { S.nt = null; render(); return scrollTo(0, 0); }
  if (a === 'segar') return jalankan(async () => { await muatPw(); toast('Jadwal diperbarui.'); });
  if (a === 'keluar') { S.pwGalat = ''; return keluarPw(); }
  if (a === 'salin') return navigator.clipboard.writeText(tautanPw(p)).then(() => toast(`Tautan ${p.nama} disalin.`), () => toast('Peramban tidak mengizinkan menyalin.'));
  if (a === 'kunci') { if (!confirm(`Buat tautan pribadi baru untuk ${p.nama}? Tautan pribadi lamanya langsung tidak berlaku. Link Gmeet tidak berubah.`)) return; return jalankan(async () => { await api('pwKunci', { id }); await muat(); toast('Tautan pribadi diganti. Kirim yang baru ke pewawancaranya.'); }); }
  if (a === 'hapus') { if (!confirm(`Hapus notulensi ${S.nt.p.nama}? Statusnya kembali belum wawancara.`)) return; const h = S.nt.id; return jalankan(async () => { await api('notulenHapus', { id: h }); simpan(kunciNt(h), null); S.nt = null; await muat(); toast('Notulensi dihapus.'); }); }
});
document.addEventListener('input', e => {
  const t = e.target, f = S.nt; if (!f || !t.form || t.form.dataset.ntForm === undefined) return;
  f.isi[t.name] = t.type === 'checkbox' ? [...t.form.querySelectorAll(`[name="${t.name}"]:checked`)].map(x => x.value) : t.value;
  simpan(kunciNt(f.id), JSON.stringify(f.isi));
  const k = t.closest('.kurang'); if (k) k.classList.remove('kurang');
  if (t.type === 'radio') aturBagian();
});
document.addEventListener('submit', e => { if (e.target.dataset.ntForm === undefined) return; e.preventDefault(); jalankan(kirimNotulensi); });
addEventListener('hashchange', () => { const t = ambilTautanPw(); if (t) { S.pw = t; S.pwd = null; S.nt = null; S.jam = null; mulaiPw(); } });
function mulaiPw() { S.pwGalat = ''; render(); return jalankan(async () => { try { await muatPw(); } catch (e) { S.pwGalat = e.message; ses('sls_pw', ''); render(); } }); }
