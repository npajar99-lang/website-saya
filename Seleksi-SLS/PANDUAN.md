# Web Seleksi SLS: cara pasang

Server: Google Apps Script di Google Sheet baru. Tampilan: folder `web/` di GitHub Pages: https://npajar99-lang.github.io/website-saya/Seleksi-SLS/web/

## 1. Server
1. Dengan akun Google yang memegang Sheet Forum Surau, buat Google Sheet baru, mis. "Seleksi SLS 2027". Jangan bagikan publik.
2. Di Sheet itu: Extensions > Apps Script. Hapus isinya, tempel seluruh `Code_Seleksi.gs`, Simpan.
3. Pilih fungsi `siapkan`, klik Run, setujui izin. Muncul tab akun, wawancara, penilaian, hasil, pengaturan; akun panitia tersalin.
4. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Salin alamat berakhiran `/exec`.

Perubahan kode berikutnya: Deploy > Manage deployments > pensil > New version (alamat tetap).

## 2. Tampilan
1. Isi alamat `/exec` di `web/config.js`.
2. Web otomatis terbit lewat GitHub Pages setiap ada push. Netlify tidak dipakai.

## 3. Pemakaian
- Masuk sebagai Panitia (Kapro atau SC) dengan PIN Forum Surau.
- Tab Peserta: tempel daftar yang lolos, Periksa dulu, lalu Masukkan.
- Tab Jadwal: tempel kolom Nama, Tanggal, Jam, Pewawancara, Tempat.
- Tab Tahapan: petunjuk dan tautan asesmen.
- Tab Pengumuman: hasil tidak terlihat peserta sebelum dicentang.
- Jangan mengedit tab `akun` dengan tangan.

`Code.gs` / `Code_Seleksi.gs` memuat rahasia: jangan di-commit atau dibagikan.

## Uji di komputer
`node server/tes.js` (simulator, bukan Google asli).
