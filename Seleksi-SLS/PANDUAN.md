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
4. Buka alamat `/exec`: harus tampil `"ver":7`.

Jangan membuat "New deployment", karena alamatnya akan berbeda.

## 5. Isian peserta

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

## Pengunci assessment

Sebelum mulai, peserta membaca aturannya dulu. Tiap kali keluar dari tab, pindah ke jendela atau aplikasi lain, keluar layar penuh, atau memuat ulang halaman, hitungannya dicatat di server. Kali pertama dan kedua diperingatkan; kali ketiga jawaban langsung terkirim apa adanya. Menyalin, menempel, dan klik kanan dimatikan. Panitia melihat catatannya di Isian peserta dan di berkas CSV. Kalau ternyata karena gangguan perangkat, Kapro atau SC bisa memberi kesempatan ulang lewat "Hapus isian".

Batas yang perlu diketahui panitia: web tidak bisa menahan orang pindah tab (hanya mendeteksi), tidak bisa melihat HP atau laptop kedua, catatan kertas, orang lain di ruangan, atau tangkapan layar, iPhone tidak mendukung layar penuh, dan orang yang paham teknis bisa mengakalinya. Untuk ujian yang penting, tetap awasi lewat Zoom. Butuh server versi 5.

## Tes fisik

Mengikuti SOP Tes Fisik: lari 2,5 km, push up 1 menit, sit up 1 menit, dan Harvard step test 4 menit, dikerjakan 18–23 Januari 2027 dengan batas kumpul 24 Januari. Formulirnya tertutup di awal; Kapro atau SC membukanya pada 18 Januari.

## Jadwal wawancara

Peserta memilih sendiri di halaman Wawancara: tanggal 1–11 Januari 2027, sesi satu jam dari 07.00 sampai 22.00 WIB. Pewawancara dibagikan otomatis, ikhwan dengan ikhwan dan akhwat dengan akhwat, yang jadwalnya paling sedikit didahulukan. Jadwal bisa diganti selama sesinya belum mulai.

Kapro dan SC, di halaman Jadwal wawancara:

1. Isi tautan Google Meet tiap pewawancara. Di meet.google.com pilih "Rapat baru", lalu "Buat rapat untuk nanti", salin tautannya.
2. Tandai jam pewawancara yang tidak bisa (semua jam dianggap bisa), sebaiknya sebelum peserta mulai memilih.
3. Pendaftaran bisa ditutup atau dibuka kapan saja. Jadwal juga tetap bisa diisi manual atau ditempel dari spreadsheet.

Daftar nama pewawancara dan jenis kelamin peserta ikut tertanam di berkas server, tidak di repo ini. Butuh server versi 5.

Sesudah memilih jadwal, peserta melihat tombol **Kirim konfirmasi ke pewawancara** yang membuka WhatsApp pewawancara dengan pesan berisi hari dan jam. Nomor WhatsApp diatur Kapro/SC di kartu pewawancara, ikut tertanam di berkas server (bukan di repo), dan hanya dikirim ke peserta yang dijadwalkan dengan pewawancara itu. Butuh server versi 6.

## Chat Nakes dan notifikasi (server versi 7)

- **Memasang:** tempel `Code.gs` baru, jalankan `siapkan` sekali dari editor (Google meminta izin tambahan untuk menghubungi layanan luar, dipakai untuk notifikasi), lalu Deploy versi baru.
- **Akun Nakes:** dibuat Kapro/SC di menu Peserta, kartu "Akun Nakes". Nakes masuk lewat tab Panitia dan hanya melihat chat serta nama peserta.
- **Siapa membaca:** peserta hanya percakapannya sendiri. Nakes dan Medik membaca dan membalas. Kapro, SC, MSDM hanya membaca.
- **Notifikasi:** tiap orang menekan "Aktifkan notifikasi" sekali di perangkatnya, lalu "Coba notifikasi". Isi pesan tidak ikut dikirim ke layanan notifikasi.
- **iPhone:** iOS 16.4 ke atas, dan web harus ditambahkan ke Layar Utama lewat Safari lebih dulu.
- **Batas:** notifikasi bergantung pada baterai, mode senyap, dan internet perangkat; di laptop peramban harus berjalan. Pesan muncul di halaman chat dalam beberapa detik, bukan seketika. Kuota harian Apps Script terbatas, jadi tutup halaman chat kalau tidak dipakai.
