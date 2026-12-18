# Sumber Portal Forum Surau v14 (arsip)

Untuk membangun ulang situs dari nol atau meminta orang lain mengubahnya.

## Isi
- `tpl_web.html`: kerangka halaman. Placeholder `__DATA__`, `__LOGO__`, `__HOUSE__`, `__GUIDE__`, `/*__PJS__*/`, `/*__PCSS__*/`.
- `portal/`: kode portal (p_schema.js skema form, p_db.js koneksi server dan login, p_ui1.js tampilan peserta, p_ui2.js tampilan mentor dan panitia, portal.css).
- `data.json`: daftar peserta, mentor, nagari. `guide.json`: isi Guidebook Mentor (`gb/` berisi sumbernya).
- `build_web.py`: `python3 build_web.py` menghasilkan `web/index.html` (butuh Python dan Pillow). Sudah diuji menghasilkan berkas identik dengan yang dipasang.
- `config.js`, `musik/`: ikut dipasang di Netlify bersama index.html.
- `server/Code.gs`: skrip yang dipasang di Apps Script. `Code.tpl.gs` adalah templatenya, `gen_akun.py` pembuat akun dan PIN, `gen_pin_xlsx.py` pembuat daftar PIN, `harness.js` dan `test_server.js` simulator dan tes server (Node).

## Penting
- JANGAN membuat ulang akun (`gen_akun.py`) setelah dipakai: PIN semua orang akan berubah. File `secret.json` (garam dan rahasia penanda sesi) sengaja TIDAK disertakan. Nilainya ada di `Code.gs` (`SALT`, `RAHASIA`) dan PIN ada di `DAFTAR_PIN_RAHASIA.xlsx`.
- Kalau hanya mengubah tampilan: ubah file di `portal/` atau `tpl_web.html`, jalankan `build_web.py`, lalu pasang `web/index.html` bersama `config.js` dan `musik/` ke Netlify. Skrip Apps Script tidak perlu diubah.
- Kalau mengubah `Code.gs`: tempel ke Apps Script lalu Deploy, Versi baru (alamat /exec sama).
- Tes: `t10.py` sampai `t12.py` (Playwright) memerlukan simulator server `node server/harness.js server/Code.gs 8780`.

## Memperbarui Guidebook Mentor (v9)
Sejak v9 Guidebook TIDAK ada di halaman web (tidak bisa dilihat peserta). Isinya ada di `server/Code.gs` (konstanta `GUIDE_TEKS`) dan dikirim hanya ke mentor dan panitia setelah login (aksi `guide`).
1. Unduh Google Doc sebagai .docx, taruh di `gb/guide.docx`.
2. Di folder `gb/`: `pandoc guide.docx -t html --extract-media=media -o guide.html`, lalu `python3 build_guide.py` (menghasilkan `guide.json`), salin `guide.json` ke folder induk (di samping `build_web.py`).
3. `python3 server/gen_akun.py` (menulis ulang `server/Code.gs`; membutuhkan `server/secret.json` agar PIN tetap sama, dan jalur ROOT di skrip itu diubah ke folder ini). Tempel `Code.gs` ke Apps Script, Deploy, Versi baru.
4. `python3 build_web.py` memeriksa bahwa isi Guidebook tidak bocor ke `index.html`. Pasang ke Netlify bila tampilan berubah.
`build_guide.py` mengenali bagian dari teks alternatif gambar judul di docx. Jangan hapus atau ganti nama gambar judul. Ekspor Google Docs menandai semua baris tabel sebagai judul; sudah ditangani.

## Pegangan Mentoring (v10)
Bab 7 dan 8 Guidebook ("Pegangan Mentoring 1" dan "2") dibuat oleh `gb/pegangan.py` dari 8 deck materi, lalu digabung ke `guide.json`. Alur: `build_guide.py` (dari docx) menghasilkan `guide.json`, lalu `python3 pegangan.py` menambahkan bab 7 dan 8 (idempotent; `guide_base_v8.json` adalah hasil dasar tanpa pegangan). Salin `guide.json` ke folder induk, `python3 server/gen_akun.py`, `python3 build_web.py`. Mengedit isi pegangan: ubah teks di `pegangan.py`, bukan di guide.json. Jalur absolut di `gen_akun.py` (ROOT) perlu disesuaikan.

## Game
`portal/p_game.js`: 8 permainan (Lomba Makan Nasi Padang, Tangkap Hidangan, Talempong, Petik Cabe, Tarik Tambang, Memori Rumah Gadang, Susun Kato, Tebak Kato Minang), suara sintetis Web Audio. Daftar ada di `GM_GAMES`; kuis di `GM_Q`, pasangan memori di `GM_PAIRS`, kata di `GM_W`. Tes: `t16.py`. Perlu verifikasi penutur Minang untuk kata dan pepatahnya.

## v12: tambahan
- `portal/p_extra.js` (jadwal, amalan, alat, pemutar musik) dan `portal/p_ibadah.js` (waktu salat, dzikir, Al-Kahfi) ikut dirakit oleh `build_web.py`.
- `web/data/`: `dzikir.json`, `ayat.json`, `quran_idx.json`, `q/*.json` (114 surah), `amiri-quran.woff2`, lisensi font. Dibuat oleh `ibadah/build_data.py`, `build_quran.py`, dan `build_ayat.py` dari paket npm (`npm install @guidelightid/doa @guidelightid/almatsurat quran-json @fontsource/amiri-quran` di /tmp/q, lalu ubah jalur `Q` di skrip bila perlu). Folder `web/data/` sudah disertakan jadi tidak wajib dibuat ulang.
- `gp/`: pembangun Guidebook Peserta. `gb/`: pembangun Guidebook Mentor. Keduanya menghasilkan JSON yang ditanam ke `Code.gs` oleh `server/gen_akun.py`.
- `musik/` TIDAK disertakan di arsip ini (besar); ada di `siap_netlify_v12.zip`. Pembuat lagu sintetis: `lagu/`.
- Tes: `t10..t22.py`, `server/test_server.js`.

## v13: Amyau, fisik, ayat harian, posttest
- `portal/p_amyau.js` memuat semua fitur v13 (formulir Amyau, pembiasaan fisik dan pelacak GPS, posttest, rekap, ekspor, kartu ayat). Bagian server ada di `server/Code.tpl.gs` (cari "v13").
- `ibadah/build_ayat.py` membuat `web/data/ayat.json` (butuh `npm i quran-json`; jalur di skrip menunjuk /tmp/q). Renungan 60 ayat ditulis di skrip itu dan belum ditinjau ustadz.
- Tes: `server/test_server.js` (jalankan `node test_server.js` di folder server, butuh `server/secret.json` yang TIDAK disertakan; tanpa itu minta berkasnya) dan `t23.py` (Playwright; jalankan harness dengan `FIX_NOW=2026-12-12T08:00:00Z`).

## v14
- Modul baru: `portal/p_v14.js` (presensi, bacaan, kerja bareng Proyek), `portal/p_perb.js` (roster, Perbaikan, pengumuman), `portal/p_pesan.js` (pengingat/alarm/catatan mentor), `portal/p_amalan.js` (Amalan harian terpusat), `portal/p_game2.js` (3 game baru). Urutan rakit ada di `build_web.py`.
- Server: `server/Code.tpl.gs` (cari "v14"), `gen_akun.py` (daftar `PANITIA`, menulis `panitia_list.json`), `gen_pin_xlsx.py`. `secret.json` TIDAK disertakan; tanpa itu jangan jalankan `gen_akun.py` (PIN berubah).
- Gambar bacaan (`web/bc/`) dan musik tidak ada di arsip sumber; ada di zip situs. Skrip pembuat gambar bacaan tidak diarsipkan.
- Tes: `t24.py` sampai `t27.py` (Playwright), `server/test_server.js` (238), `t16.py` (game), `t23.py`. Jalankan harness dengan `FIX_NOW=2026-12-12T08:00:00Z`.

## v15
- `portal/p_galeri.js` (Galeri tayangan, dirakit terakhir oleh `build_web.py`). Server: bagian "Galeri tayangan dari panitia (v15)" di `server/Code.gs` dan `Code.tpl.gs`, ditambahkan oleh `server/patch_v15_galeri.py` (idempotent).
- Target fisik baru dan kartu pekanan di `portal/p_amyau.js` (`FS_T`, `fsWeek`, `weekCard`) dan `portal/p_amalan.js`.
- Tes: `t31.py`, `t32.py` (butuh `server/secret.json`; TIDAK disertakan).
