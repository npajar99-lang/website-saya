"use strict";
/* Bingkai foto SLS. Semua dikerjakan di perangkat; foto tidak dikirim ke mana pun kecuali panitia mengunggahnya ke galeri. */
const BK = { img: null, rasio: '4:5', x: 0, y: 0, z: 1, hias: null };
const RASIO = { '1:1': [1080, 1080], '4:5': [1080, 1350], '9:16': [1080, 1920], '16:9': [1920, 1080] };
const muatGambar = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Foto tidak bisa dibaca. Pakai JPG atau PNG.')); i.src = src; });
async function muatHias() {
  if (!BK.hias) { const [itiak, rabuang, rumah, logo] = await Promise.all(['bingkai/itiak.svg', 'bingkai/rabuang.svg', 'bingkai/rumah.svg', 'logo.png'].map(muatGambar)); BK.hias = { itiak, rabuang, rumah, logo }; }
  return BK.hias;
}
async function bacaFoto(f) {
  const url = URL.createObjectURL(f);
  try { return await muatGambar(url); } finally { setTimeout(() => URL.revokeObjectURL(url), 5000); }
}
// menggambar foto dan bingkainya; o = { x, y, z } geseran dan pembesaran foto
function gambarBingkai(c, img, W, H, o, hias) {
  c.width = W; c.height = H;
  const x = c.getContext('2d'), u = Math.min(W, H) / 1080, tepi = 26 * u, atas = 96 * u, bawah = 168 * u;
  x.fillStyle = '#4f0c12'; x.fillRect(0, 0, W, H);
  const L = W - tepi * 2, T = H - atas - bawah, s = Math.max(L / img.naturalWidth, T / img.naturalHeight) * o.z, w = img.naturalWidth * s, h = img.naturalHeight * s;
  const px = Math.max(-(w - L) / 2, Math.min((w - L) / 2, o.x * W)), py = Math.max(-(h - T) / 2, Math.min((h - T) / 2, o.y * H));
  x.save(); x.beginPath(); x.roundRect(tepi, atas, L, T, 18 * u); x.clip(); x.drawImage(img, tepi + (L - w) / 2 + px, atas + (T - h) / 2 + py, w, h); x.restore();
  x.strokeStyle = '#e0a83a'; x.lineWidth = 6 * u; x.beginPath(); x.roundRect(tepi, atas, L, T, 18 * u); x.stroke();
  // pita itiak pulang patang di atas, garis marawa, dan tumpal di bawah
  const iw = 88 * u, ih = 44 * u; for (let a = 0; a < W; a += iw) x.drawImage(hias.itiak, a, 30 * u, iw, ih);
  [['#161616', 0], ['#b3151c', 1], ['#eab308', 2]].forEach(([w2, i]) => { x.fillStyle = w2; x.fillRect(W / 3 * i, 0, W / 3 + 1, 14 * u); });
  const rw = 48 * u, rh = 45 * u; for (let a = 0; a < W; a += rw) x.drawImage(hias.rabuang, a, H - rh, rw, rh);
  // rumah gadang bertumpu di tepi bawah foto
  const gw = 300 * u, gh = gw * 262 / 720; x.drawImage(hias.rumah, W - tepi - gw - 10 * u, H - bawah - gh + 14 * u, gw, gh);
  const lh = 104 * u, lw = lh * hias.logo.naturalWidth / hias.logo.naturalHeight, ly = H - bawah + 14 * u;
  x.save(); x.beginPath(); x.roundRect(tepi, ly, lw, lh, 12 * u); x.clip(); x.drawImage(hias.logo, tepi, ly, lw, lh); x.restore();
  x.textBaseline = 'middle'; x.fillStyle = '#ffd978'; x.font = `700 ${46 * u}px Poppins, sans-serif`;
  const tx = tepi + lw + 24 * u; x.fillText('Sumatera Leadership Summit 2027', tx, ly + 34 * u, W - tx - tepi);
  x.fillStyle = '#fff'; x.font = `500 ${32 * u}px Poppins, sans-serif`; x.fillText('LMD 243 · Chapter Padang', tx, ly + 80 * u, W - tx - tepi);
}
async function gambarBk() {
  const c = $('#bk-kanvas'); if (!c || !BK.img) return;
  const [W, H] = RASIO[BK.rasio]; gambarBingkai(c, BK.img, W, H, BK, await muatHias());
}
function vBingkai() {
  setTimeout(() => gambarBk().catch(e => toast(e.message)));
  return `<div class="ds-dua"><section class="ds-card ds-tengah">${BK.img ? '<canvas id="bk-kanvas" class="bk-kanvas" aria-label="Foto dengan bingkai SLS"></canvas><p>Geser foto untuk mengatur posisinya.</p>' : '<p class="ds-kosong">Belum ada foto.</p>'}</section>
  <section class="ds-card isian"><h3>Bingkai SLS</h3><div class="baris" style="justify-content:flex-start"><label class="btn fill sm bk-pilih">Pilih foto<input type="file" accept="image/*" data-bk="foto" hidden></label><label class="btn sm bk-pilih">Ambil foto<input type="file" accept="image/*" capture="user" data-bk="foto" hidden></label></div>
    <div class="chips">${Object.keys(RASIO).map(r => `<button class="chip" aria-pressed="${r === BK.rasio}" data-bkr="${r}">${{ '1:1': 'Persegi', '4:5': 'Feed', '9:16': 'Story', '16:9': 'Lebar' }[r]}</button>`).join('')}</div>
    ${BK.img ? `<label>Perbesar<input type="range" min="1" max="3" step="0.02" value="${BK.z}" data-bk="zoom"></label><div class="baris" style="justify-content:flex-start"><button class="btn fill" data-bka="simpan">Simpan foto</button>${navigator.canShare ? '<button class="btn" data-bka="bagikan">Bagikan</button>' : ''}</div>` : ''}</section></div>`;
}
const keBlob = (c, q) => new Promise(ok => c.toBlob(ok, 'image/jpeg', q || 0.92));
document.addEventListener('change', e => {
  if (e.target.dataset.bk !== 'foto' || !e.target.files[0]) return;
  bacaFoto(e.target.files[0]).then(i => { Object.assign(BK, { img: i, x: 0, y: 0, z: 1 }); render(); }).catch(x => toast(x.message));
});
document.addEventListener('input', e => { if (e.target.dataset.bk === 'zoom') { BK.z = Number(e.target.value); gambarBk(); } });
document.addEventListener('click', async e => {
  const r = e.target.closest('[data-bkr]'); if (r) { BK.rasio = r.dataset.bkr; return render(); }
  const b = e.target.closest('[data-bka]'); if (!b) return;
  const blob = await keBlob($('#bk-kanvas')), nama = 'Foto SLS 2027.jpg';
  if (b.dataset.bka === 'bagikan') { const f = new File([blob], nama, { type: 'image/jpeg' }); if (navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }).catch(() => {}); }
  const url = URL.createObjectURL(blob), a = Object.assign(document.createElement('a'), { href: url, download: nama });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
});
let seretBk = null;
document.addEventListener('pointerdown', e => { if (e.target.id === 'bk-kanvas') { seretBk = { x: e.clientX, y: e.clientY, a: BK.x, b: BK.y, w: e.target.clientWidth, h: e.target.clientHeight }; e.target.setPointerCapture(e.pointerId); } });
document.addEventListener('pointermove', e => { if (seretBk) { BK.x = seretBk.a + (e.clientX - seretBk.x) / seretBk.w; BK.y = seretBk.b + (e.clientY - seretBk.y) / seretBk.h; gambarBk(); } });
['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, () => { seretBk = null; }));
