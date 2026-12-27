# Web Seleksi SLS: cara pasang

Server: Google Apps Script di Google Sheet baru. Tampilan: https://sls2027.web.id (repo `npajar99-lang/sls2027`, GitHub Pages). Sumbernya folder `web/` di sini; sesudah mengubahnya jalankan `sh sinkron.sh ../../sls2027` lalu push kedua repo. Alamat lama di `npajar99-lang.github.io` dialihkan ke domain ini.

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
4. Buka alamat `/exec`: harus tampil `"ver":8`.

Jangan membuat "New deployment", karena alamatnya akan berbeda.

## 5. Isian peserta

Formulir diisi langsung di web, jawabannya masuk ke tab `jawaban` di Sheet, berkasnya ke folder Drive `Kiriman Seleksi SLS`.

| Formulir | Awalnya | Dibaca oleh |
|---|---|---|
| Surat komitmen & konfirmasi kehadiran | disembunyikan sampai pengumuman tahap akhir | Kapro, SC |
| Medical check-up (MCU) | dibuka | Kapro, SC, MSDM, Medik |
| Pengumpulan tes fisik | dibuka | Kapro, SC, MSDM, Medik |
| Amalan yaumi & pembiasaan fisik (harian, halaman Amalan harian, batas pukul 22.00 WIB) | dibuka | Kapro, SC, MSDM, Medik |
| Presensi awal dan akhir Sosialisasi Seleksi LMD (29 Des) | ditutup, dibuka saat acara | Kapro, SC, MSDM |
| Presensi awal dan akhir TM | ditutup | Kapro, SC, MSDM |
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

1. Isi tautan Google Meet tiap pewawancara. Satu pewawancara satu link: link ini yang dipakai pewawancara, pesertanya, kalender, dan pengingat, dan server menolak link yang sama untuk dua orang. Di meet.google.com pilih "Rapat baru", lalu "Buat rapat untuk nanti", salin tautannya.
2. Tandai jam pewawancara yang tidak bisa (semua jam dianggap bisa), sebaiknya sebelum peserta mulai memilih.
3. Pendaftaran bisa ditutup atau dibuka kapan saja. Jadwal juga tetap bisa diisi manual atau ditempel dari spreadsheet.

Daftar nama pewawancara dan jenis kelamin peserta ikut tertanam di berkas server, tidak di repo ini. Butuh server versi 5.

### Google Kalender dan pengingat 1 jam (server ver 9)

- Memasang: tempel kode, jalankan `siapkan`, setujui semua izin (Kalender dan email ikut diminta), lalu Deploy versi baru.
- Isi email Google tiap pewawancara di kartu pewawancara, sebaiknya sebelum peserta memilih. Email yang baru diisi belakangan membuat undangan dikirim ulang.
- Peserta mengisi email saat memilih jadwal. Server membuat acara di kalender "Wawancara SLS 2027" milik akun pemilik skrip dan mengundang keduanya; email mereka tidak saling terlihat. Ganti atau hapus jadwal ikut mengubah kalendernya.
- Pemicu tiap 5 menit mengirim pengingat 1 jam sebelumnya: email ke keduanya, dan notifikasi ke peserta yang mengaktifkannya. Pengingat bawaan Google Kalender mengikuti setelan tiap orang dan tidak bisa diatur dari sini.
- Batas akun Gmail biasa: sekitar 100 penerima email per hari. Masalah izin atau batas tampil di kartu "Google Kalender" milik Kapro/SC.

### Notulensi wawancara (server ver 11)

Notulensi diisi langsung di web, menggantikan pembacaan Google Sheet di ver 10.

- **Pewawancara** membuka tautan pribadi `#pw=...` (tanpa akun). Ia hanya melihat peserta yang dijadwalkan dengannya. Kapro/SC menyalin tautannya dari kartu **Jam dan link Gmeet pewawancara**; **Buat tautan pribadi baru** (di menu tiga titik) mematikan tautan lama. Tautan juga ikut di email pengingat pewawancara.
- **Kapro/SC** membuka, membetulkan, atau menghapus notulensi dari baris peserta di Jadwal wawancara. Divisi lain hanya melihat statusnya.
- Setelah terkirim: status menjadi sudah wawancara (atau tidak hadir), dan nilai tahap Wawancara terisi dari rata-rata Tahap 3 dalam skala 100, kecuali Kapro/SC sudah mengisinya sendiri.
- Pertanyaan ada di berkas pribadi `notulensi.json` di samping `formulir.json`, ditanam oleh `buat_code.py`. Repo hanya memuat contoh rekaan.

### Jam pewawancara (server ver 12)

Tiap pewawancara mengisi jam yang ia bisa lewat tautan pribadinya; saat pertama dibuka halamannya langsung ke pengisian jam. Peserta hanya bisa memilih jam yang sudah diisi, jadi sebelum ada yang mengisi semua jam tertutup. Kapro/SC melihat siapa yang belum mengisi dan bisa mengisikan jam di kartu **Jam dan tautan pewawancara**. Jam yang sudah dipilih peserta tidak bisa dihapus dari sini; ubah dulu jadwal pesertanya. Pengaturan lama "Jam pewawancara tidak bisa" tidak dipakai lagi.

### PIN panitia, isian MSDM, dan unduhan (server ver 13)

- Tiap akun panitia mengganti PIN sendiri lewat ikon kunci di pojok atas (PIN lama, lalu PIN baru 6-20 huruf atau angka). Perangkat lain langsung keluar. Kalau lupa, Kapro/SC membuatkan PIN baru di menu Peserta, bagian **Akun panitia**. PIN di Sheet "PIN WEB SLS" tidak ikut berubah.
- MSDM punya hak yang sama dengan Kapro/SC di menu **Isian peserta**: membaca, membuka/menutup, menyembunyikan, menghapus isian, dan mengunduh. Penilaian, putusan, dan pengaturan lain tetap Kapro/SC.
- Excel bisa diunduh per tahap dari kartu tiap formulir, atau lewat tombol **Unduh Excel** di beranda.

### Demo untuk pewawancara

`https://sls2027.web.id/demo/` memakai tampilan asli dengan server tiruan di dalam browser; semua datanya rekaan. Mulai dari halaman masuk; semua PIN di demo adalah `DEMO`. Sumbernya di folder `demo/`. Setelah mengubah `web/` atau `server/Code.tpl.gs`, jalankan `node demo/buat.js` sebelum `sinkron.sh`.

Sesudah memilih jadwal, peserta melihat tombol **Kirim konfirmasi ke pewawancara** yang membuka WhatsApp pewawancara dengan pesan berisi hari dan jam. Nomor WhatsApp diatur Kapro/SC di kartu pewawancara, ikut tertanam di berkas server (bukan di repo), dan hanya dikirim ke peserta yang dijadwalkan dengan pewawancara itu. Butuh server versi 6.

## Chat Nakes dan notifikasi (server versi 7)

- **Memasang:** tempel `Code.gs` baru, jalankan `siapkan` sekali dari editor (Google meminta izin tambahan untuk menghubungi layanan luar, dipakai untuk notifikasi), lalu Deploy versi baru.
- **Akun Nakes:** Nakes masuk lewat tab Panitia sebagai Medik dengan PIN Medik, lalu membuka menu Chat peserta. Tidak ada akun Nakes terpisah.
- **Siapa membaca:** peserta hanya percakapannya sendiri. Nakes dan Medik membaca dan membalas. Kapro, SC, MSDM hanya membaca.
- **Notifikasi:** tiap orang menekan "Aktifkan notifikasi" sekali di perangkatnya, lalu "Coba notifikasi". Isi pesan tidak ikut dikirim ke layanan notifikasi.
- **iPhone:** iOS 16.4 ke atas, dan web harus ditambahkan ke Layar Utama lewat Safari lebih dulu.
- **Batas:** notifikasi bergantung pada baterai, mode senyap, dan internet perangkat; di laptop peramban harus berjalan. Pesan muncul di halaman chat dalam beberapa detik, bukan seketika. Kuota harian Apps Script terbatas, jadi tutup halaman chat kalau tidak dipakai.

## Fitur server versi 8

Setelah menempel kode, jalankan `siapkan` lagi dan setujui izin pemicu (dipakai pengingat amalan tiap jam).

- **Atur tampilan** (Kapro, SC): sembunyikan atau tampilkan formulir dan menu peserta, jam pengingat amalan, dan laporan chat anonim.
- Lebar halaman setelah masuk (menu di tepi kiri, isi selebar layar) diatur di `web/penuh.css`.
- **Gulir foto LMD dan ILIAS** di puncak beranda diatur di `web/lmd.js`. `LMD_SET` berisi beberapa daftar foto yang berganti sendiri tiap 4 hari (tengah malam WIB) mulai 29 Des 2026; sesudah daftar terakhir kembali ke daftar pertama, jadi tambah daftar baru sebelum itu. Foto disiapkan dengan `python3 foto_lmd.py SUMBER NAMA` (lebar 1920 dan 840, tanpa metadata) ke `web/lmd/`. Folder ini publik: jangan taruh foto anak-anak, foto dekat satu orang, atau nama. ILIAS hanya foto jalan bareng, foto bareng, dan kelompok, bukan sesi presentasi.
- **Pengumuman** dan **Galeri** (Kapro, SC, Media Marketing): pengumuman mengirim notifikasi ke semua perangkat terdaftar. Berkas maksimal 10 MB; video besar lewat tautan YouTube atau Drive. Slide beranda paling banyak 10 foto.
- **Penilaian**: bobot tiap seleksi harus berjumlah 100%. Komponen "Amalan harian" terisi otomatis dari rata-rata poin harian. Komponen yang belum diisi dihitung 0.
- **Unduh semua data (Excel)** di beranda: Kapro dan SC mendapat semuanya; MSDM dan Medik hanya data kesehatan dan amalan.
- **Papan amalan**: skor harian 0-100 (poin dibagi poin maksimal), dijumlahkan. Nama lima teratas terlihat semua akun.
- **Chat anonim**: peserta lain tidak menerima identitas pengirim. Kapro dan SC melihat pengirim hanya pada pesan yang dilaporkan. Tab `anonim` di Sheet tetap memuat kode akun, jadi pemegang Sheet bisa menelusurinya.
- **Suara panduan**: suara perempuan di `web/suara/p/` untuk peserta akhwat, suara laki-laki di `web/suara/l/` untuk ikhwan, tanpa saling menggantikan. Menambah rekaman: taruh `<kode>.mp3` di foldernya, lalu tambahkan kodenya ke `UCAPAN` atau `PANDU` di `web/suara.js`. Panduan yang belum ada rekamannya tampil sebagai tulisan. Pengguna bisa mematikan suara otomatis dari tombol di pojok atas.

## Sumber

- Koordinat kabupaten/kota: github.com/cahyadsn/wilayah (MIT). Waktu salat dihitung dengan kriteria Kemenag RI.
- Arah kiblat: perhitungan arah ke Ka'bah, sejalan dengan Fatwa MUI Nomor 5 Tahun 2010.
- Dzikir: fitrahive/dua-dhikr dan aliifam/almatsurat (MIT). Huruf: Amiri Quran (SIL OFL).
- Avatar: dibuat sendiri dengan three.js (MIT), sumbernya di `sumber/`. Musik: instrumental sintesis buatan sendiri.
- **Berkas unggahan peserta**: disimpan di folder Drive pribadi `Kiriman Seleksi SLS` milik akun yang memasang server, dibuka dan diunduh lewat web. **Unduh semua berkas** membuat satu ZIP per formulir atau tahap: berkas dinamai nama peserta, daftar Excel ikut di dalamnya.
- **Nomor CP** (bar "Butuh bantuan?"): dari `cp.json` saat membuat kode server, bisa diubah Kapro/SC di Atur tampilan. Nomor tidak ditulis di repo, tetapi tampil ke siapa pun yang membuka halaman masuk.
- **Demo Assessment** untuk panitia: `web/demo/asesmen.html`, dibuat oleh `demo/buat.js` dari `demo/asesmen.js` dan `demo/soal-contoh.json`. Soalnya contoh; soal asli tidak boleh masuk repo.
- **Huruf kapital**: judul, menu, tombol, dan label memakai huruf besar di tiap kata kecuali kata tugas (di, ke, dari, dan, yang, untuk, ...). Kalimat, keterangan, dan status ditulis seperti kalimat biasa.
