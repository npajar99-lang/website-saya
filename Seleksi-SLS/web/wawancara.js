"use strict";
/* Jadwal wawancara: peserta memilih tanggal dan jam sendiri; Kapro dan SC mengatur pewawancara. */

const jamSlot = j => `${String(j).padStart(2, '0')}.00–${String(j + 1).padStart(2, '0')}.00`;
const hariPendek = s => HARI[new Date(s + 'T00:00:00Z').getUTCDay()].slice(0, 3);

/* ---------- peserta ---------- */
// membuka WhatsApp pewawancara dengan pesan yang sudah berisi hari dan jam
function tombolKonfirmasi(j) {
  if (!j.pw) return '';
  if (!j.wa) return '<p class="hint">Nomor pewawancara belum ada, tanyakan ke panitia.</p>';
  const pesan = `Assalamu'alaikum, Kak ${j.pw}. Saya ${S.d.me.nama}, peserta SLS 2027 Chapter Padang.\n\nSaya sudah memilih jadwal wawancara:\nHari/tanggal: ${tgl(j.tgl)}\nJam: ${j.jam || 'menyusul'} WIB\n\nApakah Kakak bersedia pada jadwal tersebut? Mohon konfirmasinya. Terima kasih.`;
  return `<a class="btn fill ww-kirim" href="https://wa.me/${esc(j.wa)}?text=${encodeURIComponent(pesan)}" target="_blank" rel="noopener">Kirim konfirmasi ke pewawancara</a>`;
}
// jadwal masuk ke Google Kalender lewat undangan ke email ini (server ver 9 ke atas)
function kartuKalender(j, s) {
  if (!s || !s.kal || !j.jam || j.status) return '';
  const form = `<form data-ww-form="email" class="ww-email"><input type="email" name="email" value="${esc(s.email)}" placeholder="nama@gmail.com" aria-label="Email Google Kalender" autocomplete="email" maxlength="120" required><button class="btn sm">Simpan</button></form>`;
  if (!s.email) return `<div class="sec-t">Email untuk Google Kalender</div><p class="hint">Isi supaya jadwal ini masuk ke kalendermu dan kamu diingatkan 1 jam sebelumnya.</p>${form}`;
  return `<details class="ww-kal"><summary>${j.kalender ? 'Undangan Google Kalender terkirim ke' : 'Undangan Google Kalender sedang dikirim ke'} <b>${esc(s.email)}</b></summary><p class="hint">Belum muncul di kalender? Buka email undangannya, periksa juga folder Spam, lalu tekan Ya. Salah alamat? Ganti di sini.</p>${form}</details>`;
}
function pemilihJadwal(s) {
  const p = S.pj || (S.pj = { tgl: '', jam: 0, jk: '' });
  if (p.email === undefined) p.email = s.email || '';
  if (s.jk) p.jk = s.jk;
  // jenis kelamin biasanya sudah tercatat; kalau belum, ditanya sekali supaya pewawancaranya sejenis
  const tanyaJk = s.jk ? '' : `<div class="sec-t">Kamu ikhwan atau akhwat?</div><div class="ww-tanggal">${[['L', 'Ikhwan'], ['P', 'Akhwat']].map(([v, n]) => `<button type="button" class="ww-pil${p.jk === v ? ' on' : ''}" data-ww="jk" data-v="${v}" aria-pressed="${p.jk === v}">${n}</button>`).join('')}</div><p class="hint">Setelah disimpan, hanya panitia yang bisa mengubah.</p>`;
  if (!p.jk) return tanyaJk;
  const peta = s.penuh[p.jk] || {};
  if (!s.tanggal.includes(p.tgl)) p.tgl = s.tanggal.find(t => (peta[t] || []).length < s.jam.length) || s.tanggal[0];
  const penuh = peta[p.tgl] || [];
  if (penuh.includes(p.jam)) p.jam = 0;
  return `${tanyaJk}<div class="sec-t">1. Pilih tanggal</div>
  <div class="ww-tanggal">${s.tanggal.map(t => `<button type="button" class="ww-pil${t === p.tgl ? ' on' : ''}" data-ww="tgl" data-v="${t}" aria-pressed="${t === p.tgl}"${(peta[t] || []).length >= s.jam.length ? ' disabled' : ''}><small>${hariPendek(t)}</small>${tglPendek(t)}</button>`).join('')}</div>
  <div class="sec-t">2. Pilih jam (WIB)</div>
  <div class="ww-jam">${s.jam.map(j => `<button type="button" class="ww-pil${j === p.jam ? ' on' : ''}" data-ww="jam" data-v="${j}" aria-pressed="${j === p.jam}"${penuh.includes(j) ? ' disabled' : ''}>${jamSlot(j)}</button>`).join('')}</div>
  <p class="hint">Jam yang dicoret tidak tersedia.</p>
  ${s.kal ? `<div class="sec-t">3. Email untuk Google Kalender</div><div class="ww-email"><input type="email" id="ww-email" value="${esc(p.email)}" placeholder="nama@gmail.com" aria-label="Email Google Kalender" autocomplete="email" maxlength="120"></div><p class="hint">Jadwalnya langsung masuk ke kalendermu dan kalender pewawancara. Pengingat dikirim 1 jam sebelumnya.</p>` : ''}
  <button type="button" class="btn fill" data-ww="simpan"${p.jam ? '' : ' disabled'}>${p.jam ? `Ambil ${tglPendek(p.tgl)}, ${jamSlot(p.jam)}` : 'Pilih jam dulu'}</button>`;
}
function sWawancara() {
  const j = S.d.jadwal, s = S.d.slot, ada = j && j.tgl;
  const kartu = ada ? `<div class="kartu utama"><h3>Jadwal wawancaramu</h3><div class="pdata"><div><small>Tanggal</small><b>${tgl(j.tgl)}</b></div><div><small>Jam (WIB)</small><b>${esc(j.jam) || 'menyusul'}</b></div><div><small>Pewawancara</small><b>${esc(j.pw) || 'menyusul'}</b></div><div><small>Google Meet</small>${j.tempat ? ruang(j.tempat) : '<b>tautan menyusul</b>'}</div></div>${tombolKonfirmasi(j)}${kartuKalender(j, s)}</div>` : '';
  if (!s) return kartu || '<div class="kartu"><p>Belum ada jadwal.</p></div>';
  if (!s.buka || !s.ganti) return kartu || '<div class="kartu"><p>Pendaftaran jadwal wawancara sedang ditutup.</p></div>';
  if (ada && !S.gantiJadwal) return kartu + '<button type="button" class="btn" data-ww="ganti">Ganti jadwal</button>';
  return kartu + `<div class="kartu"><h3>${ada ? 'Ganti jadwal' : 'Pilih jadwal wawancara'}</h3>${pemilihJadwal(s)}</div>`;
}

/* ---------- Kapro dan SC ---------- */
function statusKalender(k, daftar) {
  if (!k) return '';
  const kurang = daftar.filter(p => p.aktif && !p.email).map(p => p.nama), catatan = [];
  if (!k.jalan) catatan.push('Pengingat 1 jam belum berjalan. Jalankan fungsi siapkan di Apps Script, lalu izinkan aksesnya.');
  if (k.galat) catatan.push('Kalender bermasalah: ' + k.galat);
  if (k.galatEmail) catatan.push('Email pengingat gagal dikirim: ' + k.galatEmail);
  return `<div class="kartu"><b>Google Kalender: ${k.masuk} dari ${k.jadwal} jadwal mendatang sudah masuk</b>${catatan.map(x => `<p class="hint">${esc(x)}</p>`).join('')}${[[kurang, 'pewawancara belum ada email'], [k.tanpaEmail, 'peserta belum mengisi email']].filter(([l]) => l.length).map(([l, t]) => `<details class="dft-lipat"><summary>${l.length} ${t}</summary><ul class="dft-poin">${l.map(n => `<li>${esc(n)}</li>`).join('')}</ul></details>`).join('')}</div>`;
}
function kelolaPewawancara() {
  const d = S.d, daftar = d.pewawancara;
  if (!daftar) return '';
  const l = S.libur || (S.libur = { id: daftar[0].id, tgl: d.tanggalWawancara[0] });
  const p = daftar.find(x => x.id === l.id) || daftar[0], tutup = (p.libur || {})[l.tgl] || [];
  return `<datalist id="daftar-pw">${daftar.map(x => `<option value="${esc(x.nama)}">`).join('')}</datalist>
  <div class="kartu baris"><b>Pendaftaran jadwal oleh peserta: ${d.daftarBuka ? 'dibuka' : 'ditutup'}</b><button type="button" class="btn sm" data-ww="buka" data-v="${d.daftarBuka ? 0 : 1}">${d.daftarBuka ? 'Tutup' : 'Buka'}</button></div>
  ${statusKalender(d.kalender, daftar)}
  <details class="kartu"${S.bukaPw ? ' open' : ''} id="kartu-pw"><summary><b>Pewawancara, tautan Google Meet, WhatsApp${d.kalender ? ', dan email' : ''}</b> <small>${daftar.filter(x => x.aktif && x.jk === 'L').length} ikhwan dan ${daftar.filter(x => x.aktif && x.jk === 'P').length} akhwat aktif, ${daftar.filter(x => x.tautan).length} sudah ada tautan</small></summary>
    <p class="hint">Peserta ikhwan hanya dapat pewawancara ikhwan, akhwat dapat pewawancara akhwat.</p>
    <p class="hint">Tautan Google Meet langsung tampil di jadwal peserta.</p>
    <form data-ww-form="pw">${daftar.map((x, i) => `<div class="ww-orang" data-id="${esc(x.id)}"><input type="text" name="nama" value="${esc(x.nama)}" aria-label="Nama pewawancara ${i + 1}" maxlength="60"><input type="text" name="tautan" value="${esc(x.tautan)}" aria-label="Tautan Meet pewawancara ${i + 1}" placeholder="https://meet.google.com/..."><input type="tel" name="wa" value="${esc(x.wa || '')}" aria-label="Nomor WhatsApp pewawancara ${i + 1}" placeholder="Nomor WhatsApp">${d.kalender ? `<input type="email" name="email" value="${esc(x.email || '')}" aria-label="Email pewawancara ${i + 1}" placeholder="Email Google" maxlength="120">` : ''}<select name="jk" aria-label="Ikhwan atau akhwat">${[['L', 'Ikhwan'], ['P', 'Akhwat']].map(([v, n]) => `<option value="${v}"${x.jk === v ? ' selected' : ''}>${n}</option>`).join('')}</select><label><input type="checkbox" name="aktif"${x.aktif ? ' checked' : ''}> Aktif</label></div>`).join('')}
    <button class="btn fill sm">Simpan pewawancara</button></form></details>
  <details class="kartu"${S.bukaLibur ? ' open' : ''} id="kartu-libur"><summary><b>Jam pewawancara tidak bisa</b></summary>
    <p class="hint">Ketuk jam yang tidak bisa.</p>
    <div class="kol"><label>Pewawancara<select id="libur-pw">${daftar.map(x => `<option value="${esc(x.id)}"${x.id === p.id ? ' selected' : ''}>${esc(x.nama)}</option>`).join('')}</select></label>
    <label>Tanggal<select id="libur-tgl">${d.tanggalWawancara.map(t => `<option value="${t}"${t === l.tgl ? ' selected' : ''}>${tgl(t)}</option>`).join('')}</select></label></div>
    <div class="ww-jam">${d.slotJam.map(j => `<button type="button" class="ww-pil${tutup.includes(j) ? ' tutup' : ''}" data-ww="libur" data-v="${j}" aria-pressed="${tutup.includes(j)}">${jamSlot(j)}</button>`).join('')}</div>
    <button type="button" class="btn sm" data-ww="seharian">${tutup.length === d.slotJam.length ? 'Bisa seharian' : 'Tidak bisa seharian'}</button></details>`;
}
async function simpanLibur(jam) {
  const { id, tgl: t } = S.libur;
  await api('libur', { id, tgl: t, jam });
  await muat();
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-ww]'); if (!b) return;
  const a = b.dataset.ww, v = b.dataset.v;
  if (a === 'tgl') { S.pj = { tgl: v, jam: 0, jk: S.pj.jk, email: S.pj.email }; return render(); }
  if (a === 'jk') { S.pj = { tgl: '', jam: 0, jk: v, email: S.pj.email }; return render(); }
  if (a === 'jam') { S.pj.jam = Number(v); return render(); }
  if (a === 'ganti') { S.gantiJadwal = true; return render(); }
  if (a === 'simpan') {
    const { tgl: t, jam, jk } = S.pj, kal = S.d.slot.kal, email = kal ? S.pj.email.trim() : '';
    if (kal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { const k = $('#ww-email'); k.focus(); return toast('Isi emailmu dulu, contohnya nama@gmail.com.'); }
    if (!confirm(`Ambil jadwal ${tgl(t)}, pukul ${jamSlot(jam)} WIB?`)) return;
    return jalankan(async () => {
      try { await api('pilihJadwal', { tgl: t, jam, jk, email }); }
      catch (x) { await muat(); throw x; } // mis. jam baru saja penuh
      S.gantiJadwal = false; S.pj = null; await muat(); scrollTo(0, 0); toast('Jadwal tersimpan. Sekarang kirim konfirmasi ke pewawancaramu.');
    });
  }
  if (a === 'buka') return jalankan(async () => { await api('daftarWawancara', { buka: v === '1' }); await muat(); toast(v === '1' ? 'Pendaftaran dibuka.' : 'Pendaftaran ditutup.'); });
  if (a === 'libur' || a === 'seharian') {
    const p = S.d.pewawancara.find(x => x.id === S.libur.id), lama = (p.libur || {})[S.libur.tgl] || [], j = Number(v);
    const baru = a === 'seharian' ? (lama.length === S.d.slotJam.length ? [] : S.d.slotJam) : lama.includes(j) ? lama.filter(x => x !== j) : lama.concat(j);
    return jalankan(() => simpanLibur(baru));
  }
});
document.addEventListener('change', e => {
  if (e.target.id !== 'libur-pw' && e.target.id !== 'libur-tgl') return;
  S.libur = { id: $('#libur-pw').value, tgl: $('#libur-tgl').value }; render();
});
// ingat kartu mana yang sedang terbuka, supaya tidak menutup sendiri saat digambar ulang
document.addEventListener('toggle', e => {
  if (e.target.id === 'kartu-pw') S.bukaPw = e.target.open;
  if (e.target.id === 'kartu-libur') S.bukaLibur = e.target.open;
}, true);
document.addEventListener('submit', e => {
  const f = e.target; if (!f.dataset || !f.dataset.wwForm) return;
  e.preventDefault();
  if (f.dataset.wwForm === 'email') return jalankan(async () => { await api('emailKalender', { email: f.elements.email.value.trim() }); await muat(); toast('Email disimpan. Undangan kalender dikirim ke alamat itu.'); });
  const daftar = [...f.querySelectorAll('.ww-orang')].map(r => ({ id: r.dataset.id, nama: r.querySelector('[name=nama]').value, tautan: r.querySelector('[name=tautan]').value.trim(), wa: r.querySelector('[name=wa]').value.trim(), email: (r.querySelector('[name=email]') || {}).value, jk: r.querySelector('[name=jk]').value, aktif: r.querySelector('[name=aktif]').checked }));
  jalankan(async () => { await api('pewawancara', { daftar }); await muat(); toast('Pewawancara disimpan.'); });
});
document.addEventListener('input', e => { if (e.target.id === 'ww-email' && S.pj) S.pj.email = e.target.value; });
