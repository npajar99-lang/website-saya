"use strict";
/* Kotak dialog kecil dan penggantian PIN panitia. */
function bukaDialog(judul, isi) {
  tutupDialog();
  const d = document.createElement('dialog'); d.id = 'dlg'; d.setAttribute('aria-labelledby', 'dlg-j');
  d.innerHTML = `<div class="dlg-atas"><h3 id="dlg-j">${esc(judul)}</h3><button type="button" class="btn sm" data-dlg="tutup">Tutup</button></div>${isi}`;
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-dlg=tutup]')) tutupDialog(); });
  d.addEventListener('close', () => d.remove());
  document.body.appendChild(d); d.showModal(); return d;
}
function tutupDialog() { const d = $('#dlg'); if (d) { d.close(); d.remove(); } }
function dialogPin() {
  const kolom = (n, l, ac) => `<label>${l}<input type="password" name="${n}" autocomplete="${ac}" autocapitalize="characters" required></label>`;
  bukaDialog('Ganti PIN', `<form class="isian" data-pin-form><p class="hint">Akun ${esc(S.d.me.nama)}. PIN baru 6 sampai 20 huruf atau angka; huruf besar dan kecil dianggap sama.</p>
  ${kolom('lama', 'PIN lama', 'current-password')}${kolom('baru', 'PIN baru', 'new-password')}${kolom('ulang', 'Ulangi PIN baru', 'new-password')}
  <label class="ft-cek"><input type="checkbox" data-pin="lihat"> Tampilkan PIN</label><p class="dlg-galat" role="alert" hidden></p><button class="btn fill">Simpan PIN Baru</button></form>`);
}
document.addEventListener('change', e => { if (e.target.dataset.pin === 'lihat') e.target.form.querySelectorAll('[name]').forEach(x => { x.type = e.target.checked ? 'text' : 'password'; }); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pin]'); if (!b) return;
  if (b.dataset.pin === 'buka') return dialogPin();
  if (b.dataset.pin === 'reset') {
    const p = S.d.panitia.find(x => x.id === b.dataset.id);
    if (!confirm(`Buat PIN baru untuk ${p.nama}? PIN lamanya langsung tidak berlaku.`)) return;
    return jalankan(async () => { const j = await api('resetPanitia', { id: p.id }); S.pin = { nama: p.nama, pin: j.pin }; render(); scrollTo(0, 0); });
  }
});
document.addEventListener('submit', async e => {
  const f = e.target; if (f.dataset.pinForm === undefined) return; e.preventDefault();
  const galat = t => { const g = f.querySelector('.dlg-galat'); g.textContent = t; g.hidden = !t; }, tombol = f.querySelector('.btn.fill'), v = n => f.elements[n].value, bersih = t => t.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (bersih(v('baru')).length < 6) return galat('PIN baru minimal 6 huruf atau angka.');
  if (bersih(v('baru')) !== bersih(v('ulang'))) return galat('PIN baru dan ulangannya belum sama.');
  galat(''); tombol.disabled = true;
  try { const j = await api('gantiPin', { lama: v('lama'), baru: v('baru') }); S.token = j.token; simpan('sls_seleksi_token', j.token); tutupDialog(); toast('PIN sudah diganti. Perangkat lain harus masuk lagi.'); }
  catch (g) { galat(g.message); tombol.disabled = false; }
});
