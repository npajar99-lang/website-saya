"use strict";
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const simpan = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
const S = { token: simpan('sls_seleksi_token') || '', d: null, lg: 'peserta', pilih: null, tab: 'peserta', tahap: '', pratinjau: null, tempel: null, hasilTempel: null, pin: null, cari: '' };
let tt;
function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => { e.hidden = true; }, 4000); }

async function api(act, body) {
  if (!window.SELEKSI_API) throw new Error('Web belum disambungkan ke server (config.js masih kosong).');
  const r = await fetch(window.SELEKSI_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ act, token: S.token, ...body }) });
  const j = await r.json();
  if (!j.ok) { if (j.err === 'auth') keluar(); throw new Error(j.error || 'Gagal'); }
  return j;
}
async function muat() { S.d = await api('data'); render(); }
function keluar() { S.token = ''; S.d = null; S.pilih = null; S.pin = null; S.pratinjau = null; S.hasilTempel = null; simpan('sls_seleksi_token', null); render(); }

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
function tgl(s) { if (!s) return ''; const d = new Date(s + 'T00:00:00Z'); return isNaN(d) ? s : `${HARI[d.getUTCDay()]}, ${d.getUTCDate()} ${BLN[d.getUTCMonth()]} ${d.getUTCFullYear()}`; }
const rentang = t => !t.mulai ? 'Tanggal menyusul' : (!t.selesai || t.selesai === t.mulai) ? tgl(t.mulai) : `${tgl(t.mulai)} sampai ${tgl(t.selesai)}`;
const tautan = s => /^https:\/\/\S+$/.test(s || '') ? `<a href="${esc(s)}" target="_blank" rel="noopener">${esc(s)}</a>` : esc(s);

/* ---------- masuk ---------- */
function vMasuk() {
  const tabs = [['peserta', 'Peserta', 'Yang lolos ke tahap seleksi'], ['panitia', 'Panitia', 'Per divisi']];
  return `<div class="hero"><h2>Masuk</h2><p>Gunakan PIN yang sama dengan PIN Forum Surau.</p></div>
  <div class="lgtabs">${tabs.map(([k, t, s]) => `<button class="${S.lg === k ? 'on' : ''}" data-a="lg" data-v="${k}">${t}<small>${s}</small></button>`).join('')}</div>
  ${S.pilih ? `<form class="kartu isian" data-f="login"><b>${esc(S.pilih.nama)}</b><label>PIN<input type="password" name="pin" autocomplete="current-password" required></label>
    <div class="baris"><button type="button" class="btn sm" data-a="gantinama">Ganti nama</button><button class="btn fill">Masuk</button></div></form>`
    : `${S.lg === 'peserta' ? '<div class="search"><input type="text" id="q" placeholder="Ketik namamu (minimal 3 huruf)" autocomplete="off"></div>' : ''}<div class="lglist" id="daftar"></div>`}`;
}
let tc, urut = 0;
async function cari(q) {
  const no = ++urut, peran = S.lg;
  try {
    const j = await api('cari', { role: peran, q });
    const el = $('#daftar'); if (!el || no !== urut) return;
    el.innerHTML = j.hasil.map(a => `<button class="lgitem" data-a="pilih" data-id="${esc(a.id)}" data-n="${esc(a.nama)}"><b>${esc(a.nama)}</b><em>Pilih</em></button>`).join('')
      || (peran === 'peserta' && q.length >= 3 ? '<p class="lgnote">Nama tidak ditemukan. Kalau kamu seharusnya lolos ke tahap seleksi, hubungi panitia.</p>' : '');
  } catch (e) { toast(e.message); }
}

// Baris yang berisi tautan menjadi tombol; tulisan di baris itu jadi nama tombolnya.
function petunjuk(teks) {
  return String(teks || '').split('\n').map(b => {
    const url = (b.match(/https:\/\/\S+/) || [])[0];
    if (!url) return esc(b) + '\n';
    const nama = b.replace(url, '').replace(/[\s:–-]+$/, '').trim();
    return `<a class="btn fill sm tombol" href="${esc(url)}" target="_blank" rel="noopener">${esc(nama || 'Buka tautan')}</a>`;
  }).join('');
}

/* ---------- susunan tahap ---------- */
const SOP_WAWANCARA = ['Hubungi pewawancara 1 jam sebelum jadwal.', 'Masuk ruang paling lambat 5 menit sebelum mulai.', 'Kamera aktif dan berpakaian rapi.', 'Jaga kesopanan dan hindari bahasa yang menyinggung SARA.', 'Cari tempat yang tenang dan pastikan internet stabil.'].join('\n');
const TAHAP_BAHAN = [['komitmen', 'Surat komitmen & konfirmasi kehadiran'], ['mcu', 'Medical check-up (MCU)'], ['amyau', 'Amalan yaumi & pembiasaan fisik'], ['tm', 'Technical meeting']];
const tahapKosong = (id, nama) => ({ id, nama, mulai: '', selesai: '', tampil: false, kirim: false, info: '', tautan: '' });
// Isian yang belum disimpan dibaca dulu supaya tidak hilang saat daftar digambar ulang.
function bacaFormTahap() {
  return [...document.querySelectorAll('form[data-f=tahap] fieldset')].map(k => {
    const v = n => k.querySelector(`[name=${n}]`);
    return { id: k.dataset.id, nama: v('nama').value, mulai: v('mulai').value, selesai: v('selesai').value, info: v('info').value, tautan: v('tautan').value, tampil: v('tampil').checked, kirim: v('kirim').checked };
  });
}
function susunBahan(list) {
  TAHAP_BAHAN.forEach(([id, nama]) => { if (!list.some(t => t.id === id) && list.length < 10) list.push(tahapKosong(id, nama)); });
  const w = list.find(t => t.id === 'wawancara');
  if (w && (!w.info.trim() || /^Jadwalmu muncul di halaman ini/.test(w.info))) w.info = 'Jadwalmu muncul di halaman ini setelah diisi panitia.\n' + SOP_WAWANCARA;
  return list;
}

/* ---------- kiriman peserta ---------- */
const MAKS_BERKAS = 10 * 1024 * 1024;
const ukuran = n => n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
const waktu = s => { const d = new Date(s); return isNaN(d) ? s : d.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' WIB'; };
function isiKiriman(k, bisaHapus) {
  return `<div class="kirim">${k.berkas ? `<div class="baris"><b>${esc(k.berkas)} <small>${ukuran(k.ukuran)}</small></b><button type="button" class="btn sm" data-a="unduh" data-id="${esc(k.kode)}">Unduh</button></div>` : ''}
    ${k.tautan ? `<p>${tautan(k.tautan)}</p>` : ''}${k.catatan ? `<p>${esc(k.catatan)}</p>` : ''}
    <div class="baris"><small>Dikirim ${esc(waktu(k.waktu))}</small>${bisaHapus ? `<button type="button" class="btn sm" data-a="hapuskirim" data-id="${esc(k.kode)}">Hapus</button>` : ''}</div></div>`;
}
function kirimanTahap(t) {
  if (!S.d.kiriman) return ''; // server belum diperbarui
  const milik = S.d.kiriman.filter(k => k.tahap === t.id), buka = t.kirim !== false;
  if (!buka && !milik.length) return '';
  return `<div class="sec-t">Kirimanmu</div>${milik.map(k => isiKiriman(k, buka)).join('') || '<p>Belum ada kiriman.</p>'}
  ${buka ? `<form class="isian" data-f="kirim" data-tahap="${esc(t.id)}"><label>Berkas (maksimal 10 MB)<input type="file" name="berkas" accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.zip,.mp3,.m4a,.mp4,.mov"></label>
    <label>Tautan (untuk berkas besar)<input type="url" name="tautan" placeholder="https://"></label><label>Tulisan<textarea name="catatan"></textarea></label><button class="btn fill">Kirim ke panitia</button></form>` : '<p><small>Pengiriman sudah ditutup.</small></p>'}`;
}
const bacaBerkas = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => no(new Error('Berkas tidak bisa dibaca')); r.readAsDataURL(f); });
async function unduh(kode) {
  toast('Mengambil berkas...');
  const j = await api('berkas', { kode });
  const url = URL.createObjectURL(new Blob([Uint8Array.from(atob(j.data), c => c.charCodeAt(0))], { type: 'application/octet-stream' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: j.nama });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/* ---------- peserta ---------- */
// Tautan ruang wawancara jadi satu tombol; tulisan lain di sel yang sama tetap ditampilkan.
function ruang(t) {
  const url = (String(t).match(/https:\/\/\S+/) || [])[0];
  if (!url) return `<b>${esc(t)}</b>`;
  const lain = String(t).replace(url, '').trim();
  return `<a class="btn fill" href="${esc(url)}" target="_blank" rel="noopener">Masuk ruang wawancara</a>${lain ? `<b>${esc(lain)}</b>` : ''}`;
}
function vPeserta() {
  const d = S.d, j = d.jadwal;
  return `<div class="ghead"><div><h2>${esc(d.me.nama)}</h2><p>Peserta seleksi</p></div></div>
  ${d.hasil ? `<div class="kartu utama"><h3>${d.hasil.putusan === 'lulus' ? 'Kamu dinyatakan LOLOS' : 'Pengumuman: belum lolos'}</h3><p>${esc(d.hasil.pesan)}</p></div>` : ''}
  <div class="kartu utama"><h3>Jadwal wawancaramu</h3>${j && j.tgl ? `<div class="pdata"><div><small>Tanggal</small><b>${tgl(j.tgl)}</b></div><div><small>Jam (WIB)</small><b>${esc(j.jam) || 'menyusul'}</b></div><div><small>Pewawancara</small><b>${esc(j.pw) || 'menyusul'}</b></div><div><small>Tempat / tautan</small>${j.tempat ? ruang(j.tempat) : '<b>menyusul</b>'}</div></div>` : '<p>Belum ada jadwal. Cek lagi setelah panitia mengisinya.</p>'}</div>
  <div class="sec-t">Tahapan seleksi</div>
  ${d.tahap.map(t => `<div class="kartu"><h3>${esc(t.nama)}</h3><p><b>${rentang(t)}</b></p><p>${petunjuk(t.info)}</p>${t.tautan ? `<p><a class="btn fill sm" href="${esc(t.tautan)}" target="_blank" rel="noopener">Buka tautan</a></p>` : ''}${kirimanTahap(t)}</div>`).join('')}`;
}

/* ---------- panitia ---------- */
const jadwalDari = id => S.d.jadwal.find(j => j.id === id) || { tgl: '', jam: '', pw: '', tempat: '', status: '' };
const aktif = () => S.d.peserta.filter(p => p.aktif);
function kotakCari() { return `<div class="search"><input type="text" id="saring" placeholder="Saring nama" value="${esc(S.cari)}"></div>`; }
function pPeserta() {
  const d = S.d, pr = S.pratinjau;
  return `${d.kelola ? `<div class="kartu"><h3>Masukkan peserta yang lolos</h3><p class="hint">Tempel satu nama per baris (boleh langsung dari kolom spreadsheet). Akunnya disalin dari Forum Surau, jadi PIN mereka tetap sama.</p>
    <textarea id="imp" rows="6">${esc(S.impTeks || '')}</textarea>
    <div class="baris"><button class="btn" data-a="periksa">Periksa dulu</button>${pr && !pr.disimpan && pr.masuk.length ? `<button class="btn fill" data-a="impor">Masukkan ${pr.masuk.length} peserta</button>` : ''}</div>
    ${pr ? `<div class="peringatan">${pr.disimpan ? `${pr.masuk.length} peserta dimasukkan.` : `${pr.masuk.length} siap dimasukkan.`} ${pr.sudah.length} sudah terdaftar. ${pr.tidak.length} tidak ditemukan. ${pr.ganda.length} namanya ganda.</div>
      ${pr.tidak.length ? `<p><b>Tidak ditemukan:</b> ${pr.tidak.map(esc).join(', ')}</p>` : ''}
      ${pr.ganda.map(g => `<p><b>${esc(g.cari)}</b> cocok dengan: ${g.pilihan.map(esc).join(' / ')}. Ganti barisnya dengan kode (mis. m12) lalu periksa lagi.</p>`).join('')}` : ''}</div>
  <form class="kartu isian" data-f="tambah"><h3>Peserta yang tidak ikut Forum Surau</h3><label>Nama lengkap<input type="text" name="nama" required></label><button class="btn">Tambah dan buat PIN</button></form>` : ''}
  ${S.pin ? `<div class="peringatan">PIN baru untuk ${esc(S.pin.nama)}: <b>${esc(S.pin.pin)}</b>. Catat sekarang, tidak ditampilkan lagi. <button class="btn sm" data-a="tutuppin">Sudah dicatat</button></div>` : ''}
  <div class="sec-t">Peserta seleksi (${aktif().length})</div>${kotakCari()}
  ${d.peserta.map(p => `<div class="kartu baris" data-nama="${esc(p.nama.toLowerCase())}"><b>${esc(p.nama)}${p.aktif ? '' : ' (dikeluarkan)'}</b>${d.kelola ? `<span><button class="btn sm" data-a="reset" data-id="${esc(p.id)}">Reset PIN</button> <button class="btn sm" data-a="aktif" data-id="${esc(p.id)}" data-v="${p.aktif ? 0 : 1}">${p.aktif ? 'Keluarkan' : 'Masukkan lagi'}</button></span>` : ''}</div>`).join('') || '<p class="lgnote">Belum ada peserta.</p>'}`;
}
function formJadwal(p) {
  const j = jadwalDari(p.id);
  return `<form class="kartu" data-f="jadwal" data-id="${esc(p.id)}" data-nama="${esc(p.nama.toLowerCase())}"><b>${esc(p.nama)}</b><div class="kol">
  <label>Tanggal<input type="date" name="tgl" value="${esc(j.tgl)}"></label><label>Jam (WIB)<input type="text" name="jam" value="${esc(j.jam)}" placeholder="09.00-09.30"></label>
  <label>Pewawancara<input type="text" name="pw" value="${esc(j.pw)}"></label><label>Tempat / tautan<input type="text" name="tempat" value="${esc(j.tempat)}"></label>
  <label>Status<select name="status">${['', 'selesai', 'tidak hadir'].map(s => `<option value="${s}" ${j.status === s ? 'selected' : ''}>${s || 'terjadwal'}</option>`).join('')}</select></label>
  <button class="btn fill sm">Simpan</button></div></form>`;
}
function pJadwal() {
  const d = S.d, h = S.hasilTempel;
  const terisi = aktif().filter(p => jadwalDari(p.id).tgl).length;
  if (!d.kelola) return `<div class="sec-t">Jadwal wawancara</div>${d.jadwal.map(j => `<div class="kartu"><b>${esc(j.nama)}</b><p>${tgl(j.tgl)} ${esc(j.jam)}\n${esc(j.pw)} ${j.tempat ? '· ' + tautan(j.tempat) : ''}</p></div>`).join('') || '<p class="lgnote">Belum ada jadwal.</p>'}`;
  return `<div class="kartu"><h3>Tempel dari spreadsheet</h3><p class="hint">Urutan kolom: Nama, Tanggal, Jam, Pewawancara, Tempat/tautan. Contoh tanggal: 2/1/2027.</p>
    <textarea id="tmp" rows="6">${esc(S.tempel || '')}</textarea>
    <div class="baris"><button class="btn" data-a="cektempel">Periksa dulu</button>${h && !h.disimpan && h.jumlah ? `<button class="btn fill" data-a="simpantempel">Simpan ${h.jumlah} jadwal</button>` : ''}</div>
    ${h ? `<div class="peringatan">${h.disimpan ? `${h.jumlah} jadwal disimpan.` : `${h.jumlah} baris siap disimpan.`} ${h.salah.length} baris bermasalah.</div>${h.salah.map(x => `<p>${esc(x)}</p>`).join('')}` : ''}
    ${(S.bentrok || []).length ? `<div class="peringatan">Pewawancara bentrok:<br>${S.bentrok.map(esc).join('<br>')}</div>` : ''}</div>
  <div class="sec-t">Jadwal per peserta (${terisi} dari ${aktif().length} terisi)</div>${kotakCari()}${aktif().map(formJadwal).join('') || '<p class="lgnote">Masukkan peserta dulu di tab Peserta.</p>'}`;
}
function pNilai() {
  const d = S.d;
  if (!d.tahap.some(t => t.id === S.tahap)) S.tahap = d.tahap[0].id;
  return `<div class="chips">${d.tahap.map(t => `<button class="chip" aria-pressed="${t.id === S.tahap}" data-a="pilihtahap" data-v="${esc(t.id)}">${esc(t.nama)}</button>`).join('')}</div>
  <p class="hint">Skor dan catatan hanya terlihat oleh Kapro dan SC. Putusan akhir berlaku untuk seluruh seleksi dan baru terlihat peserta setelah diumumkan.</p>${kotakCari()}
  ${aktif().map(p => { const n = d.nilai.find(x => x.id === p.id && x.tahap === S.tahap) || { skor: '', catatan: '' };
    return `<form class="kartu" data-f="nilai" data-id="${esc(p.id)}" data-nama="${esc(p.nama.toLowerCase())}"><div class="baris"><b>${esc(p.nama)}</b><select data-putusan="${esc(p.id)}" style="width:auto">${[['', 'Belum diputuskan'], ['lulus', 'Lolos'], ['tidak', 'Tidak lolos']].map(([v, t]) => `<option value="${v}" ${(d.putusan[p.id] || '') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
    <div class="kol"><label>Skor (0-100)<input type="text" name="skor" inputmode="decimal" value="${esc(n.skor)}"></label><label style="grid-column:span 2">Catatan<textarea name="catatan">${esc(n.catatan)}</textarea></label><button class="btn fill sm">Simpan</button></div></form>`; }).join('') || '<p class="lgnote">Belum ada peserta.</p>'}`;
}
function pKiriman() {
  const d = S.d;
  if (!d.kiriman) return '<p class="lgnote">Server belum diperbarui ke versi yang menerima kiriman.</p>';
  if (!d.tahap.some(t => t.id === S.tahap)) S.tahap = d.tahap[0].id;
  const ada = d.kiriman.filter(k => k.tahap === S.tahap), sudah = d.peserta.filter(p => ada.some(k => k.id === p.id)), belum = aktif().filter(p => !ada.some(k => k.id === p.id));
  return `<div class="chips">${d.tahap.map(t => `<button class="chip" aria-pressed="${t.id === S.tahap}" data-a="pilihtahap" data-v="${esc(t.id)}">${esc(t.nama)} (${d.kiriman.filter(k => k.tahap === t.id).length})</button>`).join('')}</div>
  <p class="hint">${aktif().length - belum.length} dari ${aktif().length} peserta sudah mengirim. Tekan "Muat ulang data" untuk melihat kiriman terbaru.</p>${kotakCari()}
  ${sudah.map(p => `<div class="kartu" data-nama="${esc(p.nama.toLowerCase())}"><b>${esc(p.nama)}</b>${ada.filter(k => k.id === p.id).map(k => isiKiriman(k, false)).join('')}</div>`).join('') || '<p class="lgnote">Belum ada kiriman di tahap ini.</p>'}
  ${belum.length ? `<div class="sec-t">Belum mengirim (${belum.length})</div><div class="kartu"><p>${belum.map(p => esc(p.nama)).join(', ')}</p></div>` : ''}`;
}
function pTahap() {
  return `<form data-f="tahap"><p class="hint">Yang ditulis di sini tampil di halaman peserta. Untuk beberapa tautan, tulis satu per baris di Petunjuk, mis. <b>Form MCU: https://...</b> (tiap baris jadi tombol).</p>
    <div class="baris" style="justify-content:flex-start"><button type="button" class="btn sm" data-a="susunbahan">Tambah tahap sesuai bahan seleksi</button><button type="button" class="btn sm" data-a="tambahtahap">Tambah tahap kosong</button></div>
    ${S.d.tahap.map(t => `<fieldset class="kartu" data-id="${esc(t.id)}"><div class="kol">
    <label>Nama tahap<input type="text" name="nama" value="${esc(t.nama)}"></label><label>Mulai<input type="date" name="mulai" value="${esc(t.mulai)}"></label><label>Selesai<input type="date" name="selesai" value="${esc(t.selesai)}"></label></div>
    <div class="isian" style="max-width:none;margin-top:8px"><label>Petunjuk<textarea name="info" rows="5">${esc(t.info)}</textarea></label><label>Tautan utama (boleh kosong)<input type="url" name="tautan" value="${esc(t.tautan)}"></label>
    <label style="display:flex;gap:8px"><input type="checkbox" name="tampil" ${t.tampil ? 'checked' : ''}> Tampilkan ke peserta</label>
    <label style="display:flex;gap:8px"><input type="checkbox" name="kirim" ${t.kirim !== false ? 'checked' : ''}> Terima kiriman dari peserta</label>
    <div><button type="button" class="btn sm" data-a="hapustahap" data-id="${esc(t.id)}">Hapus tahap</button></div></div></fieldset>`).join('')}<button class="btn fill">Simpan tahapan</button></form>`;
}
function pUmum() {
  const u = S.d.umum, v = Object.values(S.d.putusan);
  return `<form class="kartu isian" data-f="umum" style="max-width:none"><h3>Pengumuman akhir</h3><p>${v.filter(x => x === 'lulus').length} lolos, ${v.filter(x => x === 'tidak').length} tidak lolos, ${aktif().filter(p => !S.d.putusan[p.id]).length} belum diputuskan.</p>
  <label>Pesan untuk yang lolos<textarea name="lulus">${esc(u.lulus)}</textarea></label><label>Pesan untuk yang tidak lolos<textarea name="tidak">${esc(u.tidak)}</textarea></label>
  <label style="display:flex;gap:8px"><input type="checkbox" name="tampil" ${u.tampil ? 'checked' : ''}> Tampilkan hasil ke peserta sekarang</label><button class="btn fill">Simpan</button></form>`;
}
function vPanitia() {
  const d = S.d;
  const T = [['peserta', 'Peserta', pPeserta], ['jadwal', 'Jadwal wawancara', pJadwal]].concat(d.kelola ? [['kiriman', 'Kiriman peserta', pKiriman], ['nilai', 'Penilaian', pNilai], ['tahap', 'Tahapan', pTahap], ['umum', 'Pengumuman', pUmum]] : []);
  const t = T.find(x => x[0] === S.tab) || T[0];
  return `<div class="ghead"><div><h2>${esc(d.me.nama)}</h2><p>${d.kelola ? 'Panitia pengelola' : 'Panitia (hanya melihat)'}</p></div></div>
  <div class="tabs">${T.map(x => `<button aria-selected="${x === t}" data-a="tab" data-v="${x[0]}">${x[1]}</button>`).join('')}</div><div class="panel">${t[2]()}</div>`;
}
function saring() { const q = S.cari.toLowerCase(); document.querySelectorAll('[data-nama]').forEach(e => { e.hidden = !!q && !e.dataset.nama.includes(q); }); }
function render() {
  const y = scrollY;
  $('#keluar').hidden = $('#segarkan').hidden = !S.d;
  $('#app').innerHTML = !S.d ? vMasuk() : S.d.me.role === 'peserta' ? vPeserta() : vPanitia();
  if (!S.d && !S.pilih && S.lg === 'panitia' && window.SELEKSI_API) cari('');
  saring(); scrollTo(0, y);
}

/* ---------- aksi ---------- */
let sibuk = false;
async function jalankan(f) {
  if (sibuk) return toast('Tunggu sebentar, masih memproses.');
  sibuk = true; document.body.style.cursor = 'progress';
  try { await f(); } catch (e) { toast(e.message || 'Gagal, coba lagi.'); }
  sibuk = false; document.body.style.cursor = '';
}
const namaDari = id => (S.d.peserta.find(p => p.id === id) || {}).nama;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, v = b.dataset.v, id = b.dataset.id;
  if (a === 'lg') { S.lg = v; S.pilih = null; return render(); }
  if (a === 'pilih') { S.pilih = { id, nama: b.dataset.n }; return render(); }
  if (a === 'gantinama') { S.pilih = null; return render(); }
  if (a === 'keluar') return keluar();
  if (a === 'segarkan') return jalankan(async () => { await muat(); toast('Data terbaru dimuat.'); });
  if (a === 'tab') { S.tab = v; S.cari = ''; render(); return v === 'kiriman' ? jalankan(muat) : undefined; }
  if (a === 'susunbahan' || a === 'tambahtahap' || a === 'hapustahap') {
    const list = bacaFormTahap();
    if (a === 'hapustahap') {
      if (list.length < 2) return toast('Minimal satu tahap.');
      if (!confirm('Hapus tahap ini? Berlaku setelah disimpan.')) return;
      S.d.tahap = list.filter(t => t.id !== id);
    } else {
      if (list.length >= 10) return toast('Paling banyak 10 tahap.');
      S.d.tahap = a === 'susunbahan' ? susunBahan(list) : list.concat(tahapKosong('t' + Date.now().toString(36), 'Tahap baru'));
    }
    render(); return toast('Belum tersimpan. Tekan "Simpan tahapan".');
  }
  if (a === 'unduh') return jalankan(() => unduh(id));
  if (a === 'hapuskirim') { if (!confirm('Hapus kiriman ini?')) return; return jalankan(async () => { await api('hapusKiriman', { kode: id }); await muat(); toast('Kiriman dihapus.'); }); }
  if (a === 'pilihtahap') { S.tahap = v; return render(); }
  if (a === 'tutuppin') { S.pin = null; return render(); }
  if (a === 'periksa' || a === 'impor') return jalankan(async () => { S.pratinjau = await api('impor', { teks: S.impTeks || '', simpan: a === 'impor' }); await muat(); });
  if (a === 'cektempel' || a === 'simpantempel') return jalankan(async () => { S.hasilTempel = await api('jadwalTempel', { teks: S.tempel || '', simpan: a === 'simpantempel' }); S.bentrok = S.hasilTempel.bentrok; await muat(); });
  if (a === 'reset') { if (!confirm(`Buat PIN baru untuk ${namaDari(id)}? PIN lamanya tidak berlaku lagi di web seleksi.`)) return; return jalankan(async () => { const j = await api('reset', { id }); S.pin = { nama: namaDari(id), pin: j.pin }; await muat(); scrollTo(0, 0); }); }
  if (a === 'aktif') { if (v === '0' && !confirm(`Keluarkan ${namaDari(id)} dari seleksi?`)) return; return jalankan(async () => { await api('aktif', { id, aktif: v === '1' }); await muat(); }); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { clearTimeout(tc); tc = setTimeout(() => cari(t.value.trim()), 400); }
  if (t.id === 'imp') { S.impTeks = t.value; S.pratinjau = null; }
  if (t.id === 'tmp') { S.tempel = t.value; S.hasilTempel = null; }
  if (t.id === 'saring') { S.cari = t.value; saring(); }
});
// Simpan tidak merender ulang daftar, supaya isian lain yang belum disimpan tidak hilang.
document.addEventListener('change', e => {
  const id = e.target.dataset.putusan; if (!id) return;
  const putusan = e.target.value;
  jalankan(async () => { await api('putusan', { id, putusan }); S.d.putusan[id] = putusan; toast('Putusan disimpan.'); });
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, jenis = f.dataset.f, x = Object.fromEntries(new FormData(f)), id = f.dataset.id;
  jalankan(async () => {
    if (jenis === 'login') {
      const j = await api('login', { role: S.lg, id: S.pilih.id, pin: x.pin });
      S.token = j.token; simpan('sls_seleksi_token', j.token); S.pilih = null; S.tab = 'peserta'; await muat();
    }
    if (jenis === 'kirim') {
      const berkas = f.elements.berkas.files[0];
      if (!berkas && !x.tautan.trim() && !x.catatan.trim()) return toast('Isi berkas, tautan, atau tulisan dulu.');
      if (berkas && berkas.size > MAKS_BERKAS) return toast('Berkas lebih dari 10 MB. Unggah ke Drive lalu kirim tautannya.');
      toast('Mengirim, jangan tutup halaman...');
      await api('kirim', { tahap: f.dataset.tahap, berkas: berkas ? berkas.name : '', data: berkas ? await bacaBerkas(berkas) : '', tautan: x.tautan, catatan: x.catatan });
      await muat(); toast('Terkirim ke panitia.');
    }
    if (jenis === 'tambah') { const j = await api('tambah', { nama: x.nama }); S.pin = { nama: x.nama, pin: j.pin }; await muat(); scrollTo(0, 0); }
    if (jenis === 'jadwal') {
      const j = await api('jadwal', { id, ...x });
      const d = await api('data'); S.d = d; S.bentrok = j.bentrok;
      toast(j.bentrok.length ? 'Tersimpan, tetapi ada pewawancara bentrok: ' + j.bentrok[0] : 'Jadwal disimpan.');
    }
    if (jenis === 'nilai') {
      await api('nilai', { id, tahap: S.tahap, ...x });
      S.d.nilai = S.d.nilai.filter(n => !(n.id === id && n.tahap === S.tahap)).concat({ id, tahap: S.tahap, skor: x.skor, catatan: x.catatan });
      toast('Nilai disimpan.');
    }
    if (jenis === 'tahap') {
      const list = bacaFormTahap();
      if (list.some(t => /docs\.google\.com\/forms\/d\/(?!e\/)\S+\/edit/.test(t.info + ' ' + t.tautan))) return toast('Ada tautan editor Google Form (/edit). Pakai tautan dari tombol Kirim.');
      await api('tahap', { list }); await muat(); toast('Tahapan disimpan.');
    }
    if (jenis === 'umum') {
      if (x.tampil && !S.d.umum.tampil && !confirm('Hasil akan langsung terlihat oleh peserta. Lanjutkan?')) return;
      await api('umumkan', { tampil: !!x.tampil, lulus: x.lulus, tidak: x.tidak }); await muat(); toast('Pengumuman disimpan.');
    }
  });
});
render();
if (S.token) jalankan(muat);
