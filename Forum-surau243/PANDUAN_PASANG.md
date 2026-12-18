# Memasang Portal Forum Surau v15

## Pembaruan v15 (9 Des 2026): urutan WAJIB
1. **Apps Script dulu.** Tempel `Code_v15.gs` (ganti seluruh isi editor), Simpan, Deploy, Kelola penerapan, pensil, **Versi baru**. Alamat /exec tetap. PIN semua akun TIDAK berubah (222 PIN peserta dan mentor sudah diuji masuk). Pada unggahan pertama, server membuat folder Drive "Galeri Tayangan" di folder utama panitia.
2. **Netlify sesudahnya.** Ekstrak `siap_netlify_v14.zip` yang lama (yang berisi `musik/`, `bc/`, `data/`), **timpa `index.html` dengan yang baru**, lalu tarik seluruh folder itu ke Netlify. Jangan tarik `index.html` sendirian: Netlify mengganti seluruh situs, jadi musik dan bacaan akan hilang.
3. Muat ulang (Ctrl+Shift+R). Layar login harus menulis **"Server Google: v15 aktif"**.
4. Uji: masuk sebagai Media Marketing, tab Galeri, unggah satu foto kecil dan tempel satu tautan YouTube. Masuk sebagai peserta: kartu "Tayangan dari panitia" muncul di beranda dan video bisa diputar. Hapus tayangan uji sesudahnya.

### Galeri tayangan
- Yang bisa mengunggah, mengubah judul, dan menghapus: **Kapro, SC, Media Marketing**. Panitia lain, mentor, dan semua peserta hanya melihat.
- Foto (JPG, PNG, WEBP, GIF; dikecilkan otomatis) dan video MP4/MOV/WEBM **maksimal 25 MB**. Video lebih besar: unggah ke YouTube sebagai *Tidak publik* (unlisted) atau ke Google Drive (berkas, akses "siapa saja yang punya tautan"), lalu tempel tautannya.
- Video yang baru diunggah ke Drive perlu beberapa menit diproses Google sebelum bisa diputar.
- Bila pengaturan domain menolak berbagi publik, tayangan tersimpan tetapi peserta tidak bisa membukanya (ada peringatan).

### Amalan harian (perubahan tampilan)
- Fisik harian: push up 10 kali dan Harvard step 1 menit. Sepekan sekali (Senin sampai Minggu): lari 2 km dan jalan 1 km, tampil di kartu "Target pekan ini". Rekam lari dan jalan di hari berbeda (satu hari menyimpan satu catatan jalan atau lari).
- Plank, squat, preset LMD 239, bagian Referensi, dan catatan "bukan nilai kelulusan" dihapus.

# (Lama) Memasang Portal Forum Surau v14 (peserta, mentor, panitia)

Isi paket:
- `siap_netlify_v14.zip`: situs lengkap (index.html, config.js, folder data, bc, musik). Sekitar 117 MB karena musik. Bila Netlify menolak ukurannya, pasang dulu `siap_netlify_v14_tanpa_musik.zip` (sekitar 10 MB), lalu tarik folder `musik/` terpisah (atau kecilkan jumlah lagu).
- `Code_v14.gs`: penyimpan data dan pengatur login di Google Apps Script (233 akun).
- `DAFTAR_PIN_RAHASIA.xlsx`: PIN semua akun. **PIN mentor dan peserta SAMA dengan v13** (233 PIN sudah diuji masuk satu per satu ke Code_v14.gs). Yang baru: tab Panitia berisi 11 akun per divisi. Jangan masukkan ke zip situs dan jangan kirim ke grup WhatsApp.

## Pembaruan v14: urutan WAJIB
1. **Apps Script dulu.** Tempel `Code_v14.gs` (ganti seluruh isi editor), Simpan, Deploy, Kelola penerapan, pensil, **Versi baru**. Alamat /exec tidak berubah. Pada permintaan pertama, server menambah 11 akun panitia (Kapro, SC, Fundraising, Humtrans, Konsumsi, Lapangan, Logistik, Media Marketing, Medik, MSDM, Sekben) dan **menonaktifkan** pan1 sampai pan5. PIN mentor dan peserta tidak disentuh.
2. **Netlify sesudahnya.** Tarik zip situs (Public). Muat ulang (Ctrl+Shift+R). Layar login harus menulis **"Server Google: v14 aktif"**, dan tab Panitia menampilkan 11 nama divisi.
3. **Panitia masuk dengan PIN baru** dari tab Panitia di daftar PIN. Satu akun boleh dipakai banyak perangkat sekaligus (mis. beberapa orang SC). Bagikan PIN divisi hanya ke orang divisi itu.
4. **Panitia, sebelum acara:**
   - Tab *Presensi forum*: tekan "Buat 8 sesi bawaan", lalu buka sesi dengan kode dan durasi menit saat forum berlangsung.
   - Tab *Posttest*: buat soal (format tempel: `1. Pertanyaan`, `a.` sampai `e.`, `Jawaban: B`, `Poin: 2`, `U:` untuk uraian). Bobot posttest di Pengaturan (bawaan 10).
   - Tab *Amyau & fisik*, "Atur masa pengisian": periksa tanggal, isi akun Instagram untuk mention, tautan club Strava, pilih **target form LMD 239** bila mau (beda putra/putri), isi "Bahan referensi Amyau" bila ada.
   - Tab *Perbaikan*: untuk koreksi nama/kampus/nagari, peserta susulan atau mundur, akun panitia baru, nonaktif/aktif akun, editor dokumen mentah (ada cadangan otomatis), pengumuman ke semua orang, dan riwayat tindakan. Tidak perlu mengubah kode.
5. **Mentor**: tab *Pengingat* (pengingat umum atau catatan untuk satu peserta, dengan alarm), *Presensi forum*, *Bacaan*.
6. **Uji sebelum dibagikan** (pakai satu peserta uji, hapus datanya lewat Perbaikan sesudahnya): login panitia dari dua perangkat; peserta uji isi Amalan harian dan buat satu pengingat dari mentor; dua peserta satu nagari mengisi Proyek nagari bersamaan.

### Yang berubah untuk peserta
- Tombol Ganti PIN tidak ada lagi untuk peserta (server juga menolak). PIN yang bermasalah: panitia reset lewat Akun dan PIN.
- Tab *Amalan harian* menyatukan Amyau, pembiasaan fisik, hikmah, dan tautan story, dengan poin harian. Tab Amalan lama bernama *Dzikir dan doa*.
- Pelacak jalan/lari meminta izin lokasi dulu; nama tempat diambil dari layanan OpenStreetMap (Nominatim) hanya saat peserta menekan tombolnya.
- Tab Presensi, Posttest (masuk nilai), Bacaan (7 Nilai Salman dan materi).
- Game: Tarik Tambang dihapus; ada Jalan Rantau, Tebak Petunjuk, dan Bekal Rantau (total 10).
- Musik: instrumental dihapus; isinya lagu unggahan (Taragak Pulang, Raim Laode, Tulus) plus album Fauzana dan Maher Zain.

### Batasan dan hal yang perlu diverifikasi
- **Kerja bareng Proyek nagari** memakai polling 3,5 detik, bukan koneksi langsung. Dua orang mengetik di kotak yang SAMA: yang menyimpan terakhir yang dipakai, jadi bagi tugas per kotak. Belum diuji di Apps Script asli dengan banyak kelompok sekaligus; awasi kuota pada hari pertama. This needs verification.
- **Alarm pengingat** hanya berbunyi saat aplikasi terbuka di HP peserta (ini situs web, bukan notifikasi push).
- **GPS** berhenti di sebagian browser saat layar mati. Strava asli tidak terhubung; tautan Strava ditempel manual.
- **Poin harian** adalah pola sederhana (2/1/0 mengikuti formulir LMD 239, +2 hikmah, +2 story), penyemangat dan bahan rekap, bukan nilai kelulusan. Ubah bila panitia punya aturan lain.
- **Bacaan dan musik** berhak cipta. Gambar bacaan dan mp3 berada di alamat publik situs. Bila ada keluhan, hapus folder `bc/` atau berkas `musik/*.mp3` terkait.
- **Daftar PIN**: akun pan1 sampai pan5 sudah tidak berlaku. Jangan menaikkan `VERSI_AKUN` di Code.gs di masa depan: itu akan menimpa nama dan nagari hasil Perbaikan.
- Daftar divisi dari screenshot folder Drive. Bila ada divisi yang terpotong di screenshot, tambahkan lewat Perbaikan, Akun, Akun panitia baru.

## Pembaruan v13: urutan WAJIB
Fitur baru: (1) **Amyau** harian untuk peserta yang disimpan di server, (2) **Pembiasaan fisik** (penghitung push up dan squat, pengatur waktu plank dan Harvard step, pelacak jalan/lari berbasis GPS, tautan Strava dan Instagram, hikmah), (3) **ayat motivasi harian** di semua peran (60 ayat berbeda, satu per hari), (4) **posttest** setelah tiap materi dengan bank soal di server panitia, penilaian di server, dan rekap, (5) **rekap Amyau dan fisik** untuk mentor (nagari sendiri) dan panitia (semua), dengan unduhan Excel.

1. **Apps Script dulu.** Tempel `Code_v13.gs` (ganti seluruh isi editor), Simpan, Deploy, Kelola penerapan, pensil, **Versi baru**. Alamat /exec tidak berubah. PIN semua akun TIDAK berubah dan PIN yang sudah direset tidak tertimpa (sinkron akun v12 tidak berjalan lagi). Tidak perlu membuat tab Sheet baru: data baru masuk ke tab `data` dengan kunci `amy/`, `fis/`, `pt/`, `ptj/`, `config/amy`.
2. **Netlify sesudahnya.** Tarik `siap_netlify_v13.zip` (Public). Folder `data/` kini memuat `ayat.json`; jangan dihapus.
3. Muat ulang (Ctrl+Shift+R). Layar login harus menampilkan **"Server Google: v14 aktif"** dan kartu "Ayat hari ini". Bila tertulis "masih versi lama", langkah 1 belum berhasil.
4. **Panitia, sebelum peserta mulai mengisi:** Panel panitia, tab "Amyau & fisik", buka "Atur masa pengisian": (a) periksa tanggal, (b) isi tautan club Strava dan akun Instagram yang harus di-mention (kolom kosong menampilkan "menyusul dari panitia" kepada peserta), (c) Simpan.
5. **Panitia, buat posttest:** tab "Posttest", Buat posttest baru. Tempel soal dengan format: `1. Pertanyaan`, pilihan `a.` sampai `e.`, baris `Jawaban: B`, `Poin: 2` (opsional), dan `U: pertanyaan uraian` (tidak dinilai otomatis). Tekan Periksa soal, lalu Simpan. Tombol Buka/Tutup mengatur kapan peserta boleh mengerjakan. Kunci jawaban hanya ada di server; peserta dan mentor tidak pernah menerimanya.
6. **Uji sebelum dibagikan:** masuk sebagai satu peserta uji (pakai akun yang nanti dihapus datanya), isi Amyau, hitung satu set push up, simpan, lalu cek tab "Amyau & fisik" di akun mentor dan panitia. Hapus data uji dari Sheet (baris berawalan `amy/`, `fis/`, `ptj/` di tab `data`) sebelum dibagikan.

### Asumsi yang HARUS kamu periksa (saya tidak punya sumbernya)
- **Masa pengisian bawaan**: Amyau 10 sampai 26 Desember 2026 (dari Guidebook Peserta). Pembiasaan fisik 10 Desember 2026 sampai 28 Januari 2027 (tebakan saya: sampai sehari sebelum LMD). Ubah di panel bila berbeda.
- **Batas pengisian 22.00 WIB** dan **tanpa isi susulan**, mengikuti PDF guideline LMD 239. Server menolak isian di luar batas (jam WIB dari server, bukan jam HP). Panel punya pilihan "boleh mundur 0 sampai 7 hari" bila panitia mau memberi kelonggaran.
- **Daftar amalan harian** diambil dari tabel Guidebook Peserta SLS (9 amalan normal, 5 amalan untuk putri berhalangan). Target di Guidebook ("4 rakaat selama Forum Surau") ambigu apakah per hari atau total; formulir mencatat per hari lalu rekap menampilkan jumlah hari. Istighfar 50 kali dan shalawat 20 kali dari PDF LMD 239 TIDAK dimasukkan karena tidak ada di Guidebook SLS.
- **Target fisik** (push up 2×20, plank 1 menit, squat 2×20, Harvard step 1 menit, jalan 4 km atau lari 2 km) diambil dari PDF LMD 239. Kalau SLS memakai target lain, itu perlu diubah di kode (`FS_T` di `portal/p_amyau.js`).
- **Akun Instagram, club Strava, dan nama highlight** untuk SLS belum ada di sumber mana pun, jadi dikosongkan dan diisi panitia lewat panel.

### Batasan yang perlu diketahui
- **Pelacak GPS adalah situs web, bukan aplikasi**. Browser HP umumnya menghentikan GPS ketika layar mati atau saat berpindah aplikasi, jadi peserta harus menjaga layar menyala dan halaman terbuka. Untuk rekaman yang andal, tetap anjurkan Strava lalu tempel tautannya. Jarak dari GPS browser bisa meleset puluhan meter per kilometer (saya filter lompatan tidak masuk akal dan sinyal lemah, tetapi tidak bisa menjamin akurasi). Isian manual ditandai "manual" di rekap. **Belum diuji di HP dan GPS nyata**; saya hanya menguji dengan titik lokasi simulasi.
- Penghitung push up/squat adalah tombol ketuk, bukan sensor gerak, jadi bisa dicurangi. Ini tergantung kejujuran peserta.
- **Ayat harian**: teks Arab dan terjemah dari paket quran-json (CC BY 4.0). Kalimat **renungan** ditulis saya sendiri dan BELUM ditinjau ustadz; layar menandainya begitu. Tolong minta pembina menelaah 60 renungan di `ibadah/build_ayat.py` sebelum dipakai luas, dan cocokkan teks dengan mushaf cetak.
- Panitia memuat semua dokumen `amy/`, `fis/`, `ptj/` saat masuk. Perkiraan saya beberapa MB setelah semua peserta aktif beberapa pekan. Belum diuji pada Google Apps Script asli dengan 204 peserta aktif. This needs verification pada hari pertama.
- Posttest: satu kesempatan bawaan (bisa 1 sampai 5 per posttest), durasi dihitung server (toleransi 90 detik; yang terlambat tetap dinilai tetapi ditandai). Panitia bisa Reset hasil satu peserta.
- Tab "Amalan" lama (centang di HP) masih ada, terpisah dari Amyau yang baru dan tidak tersimpan di server. Bila membingungkan, bisa disembunyikan.

## Pembaruan v12: urutan WAJIB
Perubahan besar: kelompok kini campur Tuan dan Puti, nama peserta mengikuti data terbaru (m40 menjadi "Sintia Ramadhani"), Guidebook Peserta hanya terkirim ke akun peserta, kolom pengumpulan surat komitmen dihapus, serta fitur baru (waktu salat, dzikir pagi dan petang, Surat Al-Kahfi, amalan harian, hitung mundur jadwal, alat bantu, pemutar musik dengan album Fauzana dan Maher Zain).

**PENTING (penyebab PIN mentor ditolak di v12):** akun di Google Sheet (tab `akun`) hanya diisi SEKALI dari kode saat tab itu pertama dibuat. Mengganti kode saja tidak mengubah isi tab itu, jadi nama, nagari, dan PIN mentor di Sheet tetap versi lama. Mulai `Code_v12.gs` revisi ini, kode menyamakan tab `akun` satu kali pada permintaan pertama sesudah di-deploy: nama dan nagari semua akun diperbarui, PIN **mentor** diganti ke PIN di `DAFTAR_PIN_RAHASIA.xlsx` yang baru (PIN mentor yang sempat direset lewat panel akan tertimpa), sedangkan PIN peserta dan panitia yang pernah diganti atau direset TIDAK ditimpa. Setelah sinkron, reset PIN lewat panel bekerja normal. Dulu panel menampilkan nama lama dari Sheet, sehingga reset bisa mengenai orang yang keliru.

1. **Apps Script dulu.** Tempel `Code_v12.gs` (ganti seluruh isi editor), Simpan, lalu Deploy, Kelola penerapan, pensil, **Versi baru**. Alamat /exec tidak berubah. PIN peserta TIDAK berubah. PIN mentor tetap milik orangnya, tetapi nagari-nya berubah, jadi pakai daftar PIN yang baru.
2. **Netlify sesudahnya.** Tarik `siap_netlify_v13.zip`. Pastikan proyek tetap Public.
3. **Ganti daftar PIN lama dengan `DAFTAR_PIN_RAHASIA.xlsx` yang baru.** Kolom Nagari dan Mentor di sana sudah mengikuti pembagian baru. Isi lagi sel B3 di tab "Baca dulu" dengan alamat situs.
4. **Bersihkan data uji di Sheet** (misalnya isian atau berkas uji di akun Nurul/m1) sebelum dibagikan. Kelompok berubah, jadi isian lama yang ikut tersimpan akan terlihat oleh mentor kelompok baru.
5. Muat ulang situs (Ctrl+Shift+R). Uji cepat: (a) masuk sebagai peserta, tab ada Worksheet, Proyek nagari, Amalan, Catatan mentor, dan tombol Guidebook membuka Guidebook Peserta (5 bab); (b) masuk sebagai mentor, Guidebook punya 8 bab; (c) masuk sebagai panitia, tombol Guidebook tidak ada; (d) tombol Ibadah berfungsi tanpa login.

### Fitur ibadah (tombol "Ibadah")
- Waktu salat dihitung di HP dengan metode Kemenag RI (Subuh 20 derajat, Isya 18 derajat, ihtiyati 2 menit). Pilihan kota: Sumatera Barat (Padang, Bukittinggi, Payakumbuh, Solok, Pariaman, Batusangkar, Padang Panjang, Sawahlunto) dan Jawa Barat (Bandung, Bogor, Bekasi, Depok, Cirebon, Tasikmalaya, Sukabumi, Garut). Kota bawaan Padang. Ini PERKIRAAN untuk titik pusat kota. Cocokkan dengan jadwal masjid atau Bimas Islam.
- Dzikir pagi dan petang: dua sumber (hadits dengan rujukan, dan Al-Ma'tsurat Sugro) dengan penghitung. Surat Al-Kahfi: 110 ayat dengan terjemah, Latin, pengatur huruf, dan penanda bacaan terakhir. Pada Jumat (sejak Kamis Maghrib) muncul pengingat membaca Al-Kahfi.
- Data dzikir, Al-Kahfi, dan fontnya ada di folder `data/` di dalam zip situs. Jangan dihapus. Situs harus dibuka lewat alamat Netlify, bukan berkas index.html yang dibuka langsung.

### Musik dan hak cipta
Album Maher Zain dan album Fauzana dipasang atas permintaan panitia. Keduanya karya berhak cipta. Dengan situs publik di Netlify, risiko laporan hak cipta ada (terutama bila alamat situs tersebar luas). Bila ada keluhan, hapus berkas `musik/mz*.mp3` dan `musik/fz*.mp3` lalu pasang ulang. Lagu Minang lain (14 lagu) dibuat sintetis dan aman.

## Pembaruan v11: urutan WAJIB (sama seperti v9)
Catatan v11: Guidebook dan Pegangan Mentoring kini HANYA bisa dibaca akun mentor. Akun panitia tidak lagi bisa membukanya (server menolak dengan kode "izin"). Bila panitia perlu akses, ubah satu baris `if (a.r !== 'mentor')` di Code.gs dan `GB_BOLEH` di tpl_web.html.

1. **Apps Script dulu.** Tempel `Code_v11.gs` (ganti seluruh isi editor), Simpan, lalu Deploy, Kelola penerapan, pensil, **Versi baru**. Akun dan PIN tidak berubah. Isi baru di sini: bab "Pegangan Mentoring 1" dan "Pegangan Mentoring 2" di Guidebook (hanya terkirim ke mentor dan panitia).
2. **Netlify sesudahnya.** Tarik `siap_netlify_v11.zip` (index.html, config.js, musik). Isi baru: 8 permainan lengkap dengan suara.
3. Muat ulang situs (Ctrl+Shift+R). Uji: masuk sebagai peserta, tombol Guidebook tidak ada tetapi tombol Main ada. Masuk sebagai mentor, Guidebook punya 8 bab; bab 7 dan 8 adalah pegangan mentoring.
4. Permainan: Lomba Makan Nasi Padang, Tangkap Hidangan, Talempong, Petik Cabe, Tarik Tambang, Memori Rumah Gadang, Susun Kato, dan Tebak Kato Minang. Suara bisa dimatikan lewat tombol di pojok permainan. Suara dibuat langsung di peramban (tidak ada berkas tambahan).

## Pembaruan v9: urutan WAJIB
1. **Apps Script dulu.** Tempel `Code.gs` baru (Guidebook kini disimpan di server dan hanya dikirim ke mentor dan panitia setelah login), lalu Deploy, Kelola penerapan, pensil, **Versi baru**. Akun dan PIN tidak berubah.
2. **Netlify sesudahnya.** Tarik `siap_netlify_v9.zip`. Kalau Netlify dipasang lebih dulu, mentor melihat "Guidebook belum bisa dimuat" sampai langkah 1 selesai.
3. Muat ulang situs (Ctrl+Shift+R). Uji: masuk sebagai peserta, tombol Guidebook tidak ada. Masuk sebagai mentor, Guidebook terbuka.
4. Menyunting Guidebook: ubah Google Doc, unduh .docx, minta dibuatkan ulang. Kini yang berubah adalah `Code.gs` (bukan situs), jadi tempel dan deploy Versi baru.
5. Fitur baru: tombol **Main** (Tangkap Hidangan dan Tebak Kato Minang) untuk semua yang sudah login.

## Urutan pemasangan awal (v7)
Kerjakan berurutan. Selama langkah 1 sampai 3, situs lama bisa error sebentar (sekitar 5 menit), jadi lakukan di luar jam pakai.

### 1. Ganti kode Apps Script
1. Buka Google Sheet panitia, Extensions lalu Apps Script.
2. Hapus seluruh isi editor, tempel seluruh isi `Code.gs` yang baru. Simpan.
3. Pilih fungsi `doGet` di menu atas lalu tekan Run. Izinkan akses saat diminta. Izin kali ini bertambah: Google Drive (untuk menyimpan berkas peserta). Ini normal.

### 2. Terbitkan versi baru di alamat yang sama
1. Deploy lalu Manage deployments, ikon pensil pada penyebaran yang ada.
2. Version: New version. Execute as: Me. Who has access: Anyone. Klik Deploy.
3. Alamat `/exec` tidak berubah. Jangan pilih "New deployment" karena alamatnya jadi baru dan `config.js` harus diganti.

### 3. Pasang situs
1. Buka `config.js` dengan Notepad dan pastikan `SLS_API` sama dengan alamat `/exec` Anda. Baris `SLS_KEY` sudah tidak dipakai.
2. Netlify: Deploys lalu tarik folder situs (atau zip yang sudah diekstrak) ke kotak unggah.

### 4. Isi alamat situs di daftar PIN
Buka `DAFTAR_PIN_RAHASIA.xlsx`, tab "Baca dulu", isi sel B3 dengan alamat Netlify. Kolom pesan di tab Peserta, Mentor dan Panitia otomatis memuat alamat itu.

### 5. Uji sebelum membagikan
1. Buka situs, pilih tab Panitia, masuk memakai PIN panitia (tab Panitia di daftar PIN).
2. Buka tab "Akun dan PIN": pastikan daftar muncul.
3. Dari perangkat lain, masuk sebagai satu peserta, isi satu bagian worksheet, unggah satu PDF kecil. Cek folder "Forum Surau SLS 2027 - Berkas Peserta" di Google Drive panitia: berkasnya harus ada.
4. Masuk sebagai mentor kelompok itu: tab "Isian peserta" harus menampilkan isian tadi, dan tombol Setujui atau Minta revisi bisa dipakai.
5. Buka berkas di jendela penyamaran (tanpa login Google). Kalau tidak terbuka, lihat catatan 2 di bawah.

## Cara kerja akun
- Masuk memakai nama dan PIN 8 karakter (format XXXX-XXXX, huruf besar dan angka, tanpa 0/O/1/I/L).
- Salah PIN 5 kali: akun terkunci 10 menit.
- Peserta lupa PIN: panitia buka "Akun dan PIN", cari nama, Reset PIN. PIN baru tampil sekali, PIN lama langsung mati dan sesi lama keluar.
- Semua orang bisa mengganti PIN sendiri lewat tombol "Ganti PIN" di pojok atas.

## Catatan yang perlu diketahui
1. Daftar nama peserta, kampus dan Guidebook Mentor masih tertanam di halaman web. Orang yang tahu cara "lihat sumber halaman" bisa membacanya tanpa login. Isian worksheet dan berkas TIDAK ada di halaman: hanya keluar dari server setelah login, dan peserta hanya menerima miliknya sendiri.
2. Berkas di Drive memakai "siapa saja yang punya tautan dapat melihat". Orang yang mendapat tautannya bisa membuka. Kalau domain Google Workspace Anda melarang ini, unggahan tetap tersimpan tetapi peserta melihat peringatan "tautannya belum bisa dibuka orang lain". Solusinya: panitia membagikan folder utama ke akun panitia dari Drive, atau minta admin domain membuka pengaturan berbagi.
3. Satu berkas maksimal 10 MB. Foto dikompres otomatis sebelum dikirim. Format: PDF, JPG, PNG, WEBP, DOCX, PPTX.
4. Perubahan muncul di perangkat lain dalam 9 sampai 15 detik, bukan seketika.
5. Kuota Apps Script akun gratis terbatas. Untuk 204 peserta yang mengisi bersamaan dengan polling 15 detik, ini perlu diawasi pada hari pertama. Belum diuji di server Google asli.
6. Cadangkan Sheet secara berkala (File lalu Download lalu .xlsx), karena Sheet adalah satu-satunya tempat data.
