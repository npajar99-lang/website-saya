# Tambalan v15: Galeri tayangan dari panitia. Dijalankan pada Code.gs (yang terpasang) dan Code.tpl.gs.
# Tidak menyentuh AKUN_AWAL, SALT, RAHASIA, maupun hash PIN.
import sys
GAL = r"""
// ---------- Galeri tayangan dari panitia (v15) ----------
// Foto dan video pendek (maks 25 MB) diunggah ke Drive, atau tautan YouTube / Google Drive untuk video panjang.
// Semua peserta dan mentor bisa melihat. Hanya akun panitia di GALERI_UPL yang bisa menambah, mengubah, dan menghapus.
const GALERI_UPL = ['kapro', 'sc', 'mediamarketing'];
const GALERI_KEY = 'config/gal';
const GALERI_MAKS = 25 * 1024 * 1024;
const GALERI_N = 150;
const GALERI_MIME = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm' };
function galeriBoleh_(a) { return !!a && a.r === 'panitia' && GALERI_UPL.indexOf(String(a.i)) >= 0; }
function ytId_(u) {
  const m = String(u).match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([A-Za-z0-9_\-]{11})(?![A-Za-z0-9_\-])/);
  return m ? m[1] : '';
}
function driveId_(u) {
  const m = String(u).match(/^https:\/\/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([A-Za-z0-9_\-]{20,})/);
  return m ? m[1] : '';
}
function galeri_(a, b) {
  if (!galeriBoleh_(a)) return gagal_('Hanya akun Kapro, SC, dan Media Marketing yang bisa mengelola galeri', { err: 'izin' });
  const op = String(b.op || '');
  const t = bersihTeks_(b.t, 120), k = bersihTeks_(b.k, 600);
  let baru = null, buang = null;
  if (op === 'up') {
    const mime = String(b.mime || ''), ext = GALERI_MIME[mime];
    if (!ext) return gagal_('Jenis berkas tidak diizinkan. Gunakan foto (JPG, PNG, WEBP, GIF) atau video (MP4, MOV, WEBM).');
    const data = String(b.data || '');
    if (!data || data.length * 0.75 > GALERI_MAKS + 4) return gagal_('Ukuran berkas maksimal 25 MB. Untuk video panjang, unggah ke YouTube (tidak publik) lalu tempel tautannya.');
    const bytes = Utilities.base64Decode(data);
    if (bytes.length > GALERI_MAKS) return gagal_('Ukuran berkas maksimal 25 MB');
    const lock0 = LockService.getScriptLock();
    lock0.waitLock(20000);
    let fid;
    try { fid = folderId_(['Galeri Tayangan']); } finally { lock0.releaseLock(); }
    const dasar = bersihNama_(t || String(b.name || 'tayangan').replace(/\.[A-Za-z0-9]{1,5}$/, '')) || 'tayangan';
    const file = DriveApp.getFolderById(fid).createFile(Utilities.newBlob(bytes, mime, dasar + '.' + ext));
    let bagi = true;
    try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { bagi = false; }
    baru = { j: mime.indexOf('video/') === 0 ? 'video' : 'foto', f: file.getId(), m: mime, s: bytes.length, up: 1, sh: bagi };
  } else if (op === 'link') {
    const u = String(b.u || '').trim();
    if (!/^https:\/\/[^\s]{8,500}$/.test(u)) return gagal_('Tautan harus diawali https://');
    const yt = ytId_(u), dr = driveId_(u);
    if (yt) baru = { j: 'yt', v: yt, u: u };
    else if (dr) baru = { j: 'drive', f: dr, u: u };
    else return gagal_('Tautan harus dari YouTube atau Google Drive (berkas, bukan folder).');
  } else if (op !== 'del' && op !== 'edit') return gagal_('Operasi tidak dikenal');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s = sheetData_();
    const cur = ambilDoc_(s, GALERI_KEY);
    const doc = cur.doc && Array.isArray(cur.doc.items) ? cur.doc : { items: [] };
    const id = String(b.id || '');
    if (baru) {
      if (doc.items.length >= GALERI_N) return gagal_('Galeri penuh (' + GALERI_N + ' tayangan). Hapus yang lama dulu.');
      baru.id = 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
      baru.t = t; baru.k = k; baru.by = a.n; baru.at = Date.now();
      doc.items.unshift(baru);
    } else {
      const i = doc.items.findIndex(function (x) { return x && x.id === id; });
      if (i < 0) return gagal_('Tayangan tidak ditemukan');
      if (op === 'del') { buang = doc.items[i]; doc.items.splice(i, 1); }
      else { doc.items[i].t = t; doc.items[i].k = k; doc.items[i].ed = a.n; }
    }
    const at = simpanDoc_(s, GALERI_KEY, doc, a.n, cur);
    catat_(a, 'galeri ' + op, (baru ? (baru.j + ' ' + (t || '')) : id).slice(0, 150));
    if (buang && buang.up && buang.f) { try { DriveApp.getFileById(buang.f).setTrashed(true); } catch (e) { /* sudah hilang */ } }
    doc.at = at;
    return { ok: true, at: at, value: doc, item: baru };
  } finally { lock.releaseLock(); }
}
"""
def tambal(p):
    s = open(p, encoding='utf-8').read().replace('\r\n', '\n')
    akun0 = s[s.index('const AKUN_AWAL'):s.index('\n', s.index('const AKUN_AWAL'))] if 'const AKUN_AWAL' in s else None
    def rep(o, n, cnt=1):
        nonlocal s
        c = s.count(o)
        assert c == cnt, (p, c, o[:70])
        s = s.replace(o, n)
    if 'GALERI_KEY' in s:
        print(p, 'sudah ditambal'); return
    # tulis config/gal hanya lewat aksi galeri (put/patch biasa ditolak untuk semua peran, termasuk panitia)
    rep("  if (!JENIS_OK[jenis]) return false;\n  if (a.r === 'panitia') return true;",
        "  if (!JENIS_OK[jenis]) return false;\n  if (key === GALERI_KEY && mode !== 'r') return false;\n  if (a.r === 'panitia') return true;")
    rep("if (jenis === 'config') return ['main', 'amy', 'pt', 'prs', 'bc', 'info', 'roster'].indexOf(rest) >= 0;",
        "if (jenis === 'config') return ['main', 'amy', 'pt', 'prs', 'bc', 'info', 'roster', 'gal'].indexOf(rest) >= 0;", 2)
    # editor dokumen mentah: config/gal hanya untuk akun galeri
    rep("    if (op === 'tulis' && b.value === undefined) return gagal_('Isi kosong');",
        "    if (op === 'tulis' && b.value === undefined) return gagal_('Isi kosong');\n    if (key === GALERI_KEY && !galeriBoleh_(a)) return gagal_('Galeri hanya bisa diubah akun Kapro, SC, dan Media Marketing', { err: 'izin' });")
    rep("if (!sah(k) || r.value === undefined) return; simpanDoc_(",
        "if (!sah(k) || r.value === undefined) return; if (k === GALERI_KEY && !galeriBoleh_(a)) return; simpanDoc_(")
    rep("\n// ---------- pintu masuk ----------", GAL + "\n// ---------- pintu masuk ----------")
    rep("    if (act === 'unfile') return out_(hapusBerkas_(a, b));",
        "    if (act === 'unfile') return out_(hapusBerkas_(a, b));\n    if (act === 'galeri') return out_(galeri_(a, b));")
    rep("ver: 'v14', pesan: 'Penyimpan Forum Surau aktif (v14).", "ver: 'v15', pesan: 'Penyimpan Forum Surau aktif (v15).")
    rep("return out_({ ok: true, v: 2, ver: 'v14', now:", "return out_({ ok: true, v: 2, ver: 'v15', now:")
    if akun0 is not None:
        akun1 = s[s.index('const AKUN_AWAL'):s.index('\n', s.index('const AKUN_AWAL'))]
        assert akun0 == akun1, 'AKUN_AWAL berubah!'
    open(p, 'w', encoding='utf-8').write(s)
    print(p, 'ditambal')
for p in sys.argv[1:]: tambal(p)
