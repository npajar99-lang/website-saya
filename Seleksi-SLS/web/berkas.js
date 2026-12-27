"use strict";
/* Mengunduh semua berkas unggahan peserta sekaligus: satu ZIP berisi berkas bernama peserta dan daftar Excel-nya.
   Bagian "f:<kode formulir>" untuk isian, "t:<kode tahap>" untuk kiriman per tahap. */
const BESAR_ZIP = 200 * 1024 * 1024; // lebih dari ini dipecah jadi beberapa ZIP supaya HP tidak kehabisan memori
const namaAman = s => String(s).replace(/[\\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/ +/g, ' ').trim().slice(0, 90);
const ekorBerkas = s => (/\.[a-z0-9]{1,5}$/i.exec(s || '') || [''])[0].toLowerCase();
function simpanBerkas(blob, nama) {
  const url = URL.createObjectURL(blob), a = Object.assign(document.createElement('a'), { href: url, download: nama });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
}
// daftar berkas yang akan diambil, dan pembuat lembar Excel yang ikut di dalam ZIP
async function susunBerkas(bagian) {
  const kode = bagian.slice(2), dipakai = {}, letak = {}, daftar = [];
  const tambah = (map, nama, k, asal) => {
    const dasar = (map ? map + '/' : '') + namaAman(nama), ekor = ekorBerkas(asal); let n = dasar + ekor, i = 2;
    while (dipakai[n.toLowerCase()]) n = `${dasar} (${i++})${ekor}`;
    dipakai[n.toLowerCase()] = 1; letak[k] = n; daftar.push({ kode: k, nama: n });
  };
  const j = await api('ekspor', { form: bagian[0] === 'f' ? kode : '-' }), wkt = s => s ? waktu(s) : '';
  if (bagian[0] === 'f') {
    const f = j.form[0]; if (!f) throw new Error('Formulir tidak ditemukan');
    const kirim = f.isi.filter(i => i.waktu), soal = f.butir.filter(q => kirim.some(i => (i.data[q.id] || {}).kode));
    soal.forEach(q => kirim.forEach(i => { const v = i.data[q.id]; if (v && v.kode) tambah(soal.length > 1 ? namaAman(q.q).slice(0, 60).trim() : '', i.nama, v.kode, v.nama); }));
    const jwb = v => v && v.kode ? letak[v.kode] || v.nama : v === undefined ? '' : v;
    return { judul: f.nama, daftar, lembar: () => lembarForm(f, j.peserta, wkt, jwb) };
  }
  const t = S.d.tahap.find(x => x.id === kode) || { nama: kode }, isi = j.kiriman.filter(k => k.tahap === kode);
  isi.filter(k => k.berkas).forEach(k => tambah('', k.nama, k.kode, k.berkas));
  return { judul: 'Kiriman ' + t.nama, daftar, lembar: () => [{ nama: 'Kiriman', baris: [['Nama', 'Berkas', 'Tautan', 'Catatan', 'Waktu']].concat(isi.map(k => [k.nama, letak[k.kode] || '', k.tautan, k.catatan, wkt(k.waktu)])) }] };
}
async function unduhSemuaBerkas(bagian) {
  const dlg = bukaDialog('Mengunduh Berkas', '<p class="bk-info" role="status">Menyiapkan daftar...</p><span class="ds-bar bk-bar"><i style="width:0"></i></span><p class="hint">Biarkan halaman ini terbuka sampai selesai.</p>');
  const info = s => { dlg.querySelector('.bk-info').textContent = s; };
  try {
    const { judul, daftar, lembar } = await susunBerkas(bagian);
    if (!daftar.length) return info('Belum ada berkas yang diunggah peserta.');
    let isi = [[`Daftar ${namaAman(judul)}.xlsx`, new Uint8Array(await buatXlsx(lembar()).arrayBuffer())]], besar = 0, selesai = 0, ke = 0, urut = 0; const gagal = [];
    const tgl0 = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10), dasar = `${judul} SLS 2027 ${tgl0}`.replace(/[^\p{L}\d ._-]+/gu, ' ').replace(/ +/g, ' ');
    const tutupZip = akhir => { ke++; simpanBerkas(buatZip(isi, 'application/zip'), akhir && ke === 1 ? `${dasar}.zip` : `${dasar} bagian ${ke}.zip`); isi = []; besar = 0; };
    const ambil = async x => { for (let coba = 0; ; coba++) { try { return await api('berkas', { kode: x.kode }); } catch (e) { if (coba > 1 || e.err === 'auth' || !dlg.isConnected) throw e; await new Promise(r => setTimeout(r, 1500 * (coba + 1))); } } };
    const pekerja = async () => {
      while (urut < daftar.length && dlg.isConnected) {
        const x = daftar[urut++];
        try { const j = await ambil(x), d = Uint8Array.from(atob(j.data), c => c.charCodeAt(0)); isi.push([x.nama, d]); besar += d.length; } catch (e) { gagal.push(x.nama); }
        selesai++; if (!dlg.isConnected) return;
        info(`${selesai} dari ${daftar.length} berkas`); dlg.querySelector('.bk-bar i').style.width = selesai / daftar.length * 100 + '%';
        if (besar > BESAR_ZIP && selesai < daftar.length) tutupZip(false);
      }
    };
    info(`0 dari ${daftar.length} berkas`);
    await Promise.all([pekerja(), pekerja(), pekerja()]);
    if (!dlg.isConnected) return toast('Unduhan dibatalkan.');
    if (isi.length) tutupZip(true);
    if (gagal.length) return info(`${daftar.length - gagal.length} berkas terunduh, ${gagal.length} gagal diambil: ${gagal.join(', ')}. Coba unduh lagi.`);
    tutupDialog(); toast(`${daftar.length} berkas terunduh${ke > 1 ? ` dalam ${ke} ZIP` : ''}.`);
  } catch (e) { if (dlg.isConnected) tutupDialog(); throw e; }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-bk]'); if (b) jalankan(() => unduhSemuaBerkas(b.dataset.bk)); });
