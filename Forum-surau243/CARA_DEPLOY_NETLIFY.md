# Menyambungkan folder ini ke Netlify (auto-deploy)

Folder `Forum-surau243/` di repo ini berisi source code portal Forum Surau
(lihat `KONTEKS_UNTUK_CLAUDE_BARU.md` dan `README_SUMBER.md` untuk konteks
lengkap proyeknya). Langkah ini menyambungkan repo GitHub ini ke project
Netlify yang **sudah ada** (`forumsurau-sls243.netlify.app`), supaya alamat
situsnya tetap sama persis — cuma cara deploy-nya yang berubah dari
drag-and-drop manual jadi otomatis tiap ada push ke GitHub.

## Langkah di dashboard Netlify (sekali saja)

1. Buka project Netlify yang sudah ada (`forumsurau-sls243` / `helpful-crepe-5f2855`).
2. **Site configuration → Build & deploy → Continuous deployment → Link repository.**
3. Pilih GitHub, lalu pilih repo `npajar99-lang/website-saya`, branch `main`.
4. Isi pengaturan build (biasanya sudah otomatis kebaca dari `netlify.toml` di
   folder ini, tapi kalau diminta isi manual):
   - **Base directory:** `Forum-surau243`
   - **Build command:** `pip3 install --quiet Pillow && python3 build_web.py && bash fetch_assets.sh`
   - **Publish directory:** `Forum-surau243/web`
5. Deploy. Tunggu build selesai (±1-3 menit, karena build juga mengambil ulang
   38 berkas musik dan ratusan gambar bacaan dari situs yang sedang live).
6. Cek situsnya seperti biasa (Ctrl+Shift+R), pastikan layar login tetap
   menampilkan versi server yang sama dan musik/bacaan masih ada.

## Yang TIDAK ikut otomatis

- **`server/Code.gs` (Apps Script / backend).** Google Apps Script tidak
  punya sistem auto-deploy dari GitHub. Kalau ada perubahan di situ, tetap:
  tempel ke editor Apps Script → Deploy → **Versi baru** (bukan "Penerapan
  baru", supaya alamat `/exec` tidak berubah).
- **`musik/` dan `bc/` (lagu & gambar bacaan).** Sengaja tidak disimpan di
  Git (lagu berhak cipta). Build Netlify mengambil ulang berkas-berkas itu
  dari situs yang sedang live saat ini (lihat `fetch_assets.sh`), supaya
  tetap muncul di deploy baru tanpa pernah disimpan di GitHub.
  Konsekuensinya: kalau suatu saat mau GANTI atau TAMBAH lagu/gambar bacaan,
  itu masih harus diunggah manual sekali ke Netlify (lewat drag-and-drop,
  atau lewat Netlify CLI), baru setelah itu build otomatis berikutnya akan
  ikut melestarikan berkas yang baru itu.

## Kalau build gagal karena fetch musik/bc gagal

`fetch_assets.sh` sengaja dibuat gagal total (bukan asal lewatin) kalau ada
satu saja berkas musik/bc yang gagal diambil, supaya Netlify TIDAK menerbitkan
situs yang kehilangan sebagian musik/bacaan. Kalau ini terjadi: deploy lama
tetap aktif (aman), coba "Retry deploy" di Netlify, atau cek apakah
`forumsurau-sls243.netlify.app` sedang bisa diakses.
