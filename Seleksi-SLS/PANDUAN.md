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
- Tab Kiriman peserta: berkas, tautan, dan tulisan per tahap. Hanya Kapro dan SC. Berkas tersimpan di folder Drive pribadi "Kiriman Seleksi SLS".
- Tab Tahapan: centang "Terima kiriman dari peserta" untuk membuka atau menutup pengiriman.

## 4. Memperbarui server

1. Di Apps Script, hapus semua isi `Code.gs`, tempel isi `Code_Seleksi.gs` yang baru, lalu Simpan.
2. Jalankan fungsi `siapkan` sekali (membuat tab baru dan meminta izin Drive).
3. Deploy > Manage deployments > ikon pensil > Version: **New version** > Deploy. Alamat `/exec` tidak berubah.
4. Buka alamat `/exec`: harus tampil `"ver":4`.

Jangan membuat "New deployment", karena alamatnya akan berbeda.

## 5. Isian seleksi

Formulir diisi langsung di web, jawabannya masuk ke tab `jawaban` di Sheet, berkasnya ke folder Drive `Kiriman Seleksi SLS`.

| Formulir | Awalnya | Dibaca oleh |
|---|---|---|
| Surat komitmen & konfirmasi kehadiran | dibuka | Kapro, SC |
| Medical check-up (MCU) | dibuka | Kapro, SC, MSDM, Medik |
| Pengumpulan tes fisik | dibuka | Kapro, SC, MSDM, Medik |
| Amalan yaumi & pembiasaan fisik (harian, halaman Amalan harian, batas pukul 22.00 WIB) | dibuka | Kapro, SC, MSDM, Medik |
| Presensi awal dan akhir TM | ditutup | Kapro, SC |
| Assessment test (120 menit, sekali) | ditutup | Kapro, SC |

- Kapro/SC membuka dan menutup formulir di tab **Isian peserta**. Buka assessment tepat saat jadwalnya.
- "Unduh CSV" di halaman jawaban bisa dibuka di Excel atau Google Sheets. Assessment belum dinilai otomatis.
- "Hapus isian" membuat peserta bisa mengisi ulang (mis. assessment terputus).
- Sheet dan folder Drive memuat data kesehatan: jangan dibagikan selain ke yang berhak.
- Soal dan isi formulir hanya ada di `Code_Seleksi.gs`, tidak di repo ini. Simpan berkas itu baik-baik.

## Uji di komputer
`node server/tes.js` (simulator, bukan Google asli).

## Dashboard dan timeline

Setelah masuk, peserta dan panitia melihat beranda bergaya dashboard dengan timeline yang berjalan otomatis (data diperbarui tiap 1 menit di beranda). Agenda bawaan ada di bagian atas `web/dasbor.js`. Tanggal yang diisi panitia di menu Tahapan menggantikan tanggal bawaan. Tidak perlu memperbarui server untuk tampilan ini. Halaman Amalan harian (kalender, hitungan, timer, GPS, poin) butuh server versi 4.
