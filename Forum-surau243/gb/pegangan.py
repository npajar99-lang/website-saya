# Membuat bab "Pegangan Mentoring 1" dan "Pegangan Mentoring 2" dan menambahkannya ke guide.json (hasil build_guide.py).
# Sumber isi: 8 deck materi 7 Nilai Salman (Merdeka, Jujur, Hanif, Sabar, Syukur, Amal Jama'i, Rahmatan lil 'Alamin, Ihsan).
# Jalankan SETELAH build_guide.py: python3 pegangan.py
import json, re, html as H

def esc(s): return H.escape(s, quote=False)
def ul(items): return '<ul>' + ''.join('<li>%s</li>' % i for i in items) + '</ul>'
def tbl(head, rows):
    return '<div class="gtable"><table><thead><tr>' + ''.join('<th>%s</th>' % h for h in head) + '</tr></thead><tbody>' + \
        ''.join('<tr>' + ''.join('<td>%s</td>' % c for c in r) + '</tr>' for r in rows) + '</tbody></table></div>'
def note(t): return '<div class="gnote">%s</div>' % t
def box(items): return '<div class="gbox">%s</div>' % ul(items)
def quote(t): return '<div class="gquote">%s</div>' % t
def h4(t): return '<h4>%s</h4>' % t
def ALUR(menit, rows):  # rows: [(menit, kegiatan)]
    return tbl(['Menit', 'Yang dilakukan mentor'], rows)

# ------------------------------------------------------------------ pola 5 menit
POLA5 = [('0 - 1', 'Tanya dulu. Ajukan satu pertanyaan pembuka dan biarkan 1 sampai 2 peserta menjawab.'),
         ('1 - 3', 'Ingatkan inti. Sampaikan 2 sampai 3 poin kunci dengan kata-katamu sendiri, jangan membaca.'),
         ('3 - 5', 'Terapkan. Tanyakan pertanyaan pemantik: apa wujudnya dalam hidup mahasiswa dan dalam project kelompok? Tutup dengan satu kalimat inti.')]

def kartu(inti, alur, kunci, kisah, pemantik, singkat, catatan=None, lengkap=None):
    h = note('<b>Inti dalam satu kalimat:</b> ' + inti)
    h += h4('Alur waktu') + tbl(['Menit', 'Yang dilakukan mentor'], alur)
    h += h4('Poin kunci dari materi') + ul(kunci)
    if kisah: h += h4('Kisah, ayat, dan contoh dalam materi') + ul(kisah)
    h += h4('Pertanyaan pemantik') + ul(pemantik)
    h += h4('Versi 2 menit bila waktu mepet') + note(singkat)
    if lengkap: h += h4('Bahan lengkap untuk dibaca mentor sebelum mentoring') + lengkap
    if catatan: h += h4('Catatan untuk mentor') + ul(catatan)
    return h

S = []   # (id, bab, judul, html)

# =========================================================== BUKU 1
S.append(('pg1_peta', 6, 'Buku 1: peta waktu dan cara memakai',
 note('<b>Mentoring 1 (105 menit).</b> Bagian "Review 4 Nilai Salman" berdurasi <b>20 menit</b>: Merdeka, Jujur, Hanif, dan Sabar-Syukur masing-masing <b>5 menit</b>. Karena namanya review, materinya diasumsikan sudah dikenalkan sebelumnya (Forum Surau 1), jadi mentoring bukan kuliah ulang. Tugas mentor: membangkitkan ingatan, menggali penerapan, dan menjaga waktu.') +
 h4('Peta waktu Mentoring 1') +
 tbl(['Kegiatan', 'Menit', 'Isi dan bahan'], [
   ['Pembuka dan tanya kabar', '10', 'Salam, doa, satu hal yang disyukuri minggu ini.'],
   ['Review 4 Nilai Salman', '20', 'Merdeka 5, Jujur 5, Hanif 5, Sabar-Syukur 5. Bahan ada di buku ini.'],
   ['AHA time', '15', 'Setiap peserta: "Satu hal yang baru aku pahami adalah ..., dan aku mau mencobanya dengan ...".'],
   ['Bimbingan project', '45', 'Identify, Verify dan Analyze, pembagian peran, rencana kerja. Lihat bagian Panduan Mentoring 1.'],
   ['Review pematerian', '10', 'Bagian materi yang belum dipahami, kendala teknis.'],
   ['Penutup', '5', 'Ingatkan Forum Surau 2, doa, laporan mentor 1 x 24 jam.']]) +
 h4('Pola 5 menit untuk setiap nilai') + ALUR(5, POLA5) +
 h4('Pegangan sikap mentor') +
 ul(['Pancing dengan pertanyaan, jangan langsung menjelaskan. Peserta yang bercerita lebih lama mengingat.',
     'Satu nilai, satu kalimat penutup. Hindari memperpanjang satu nilai sampai memakan jatah nilai berikutnya.',
     'Gunakan contoh yang dekat dengan mahasiswa: tugas kuliah, organisasi, kos, media sosial, project kelompok.',
     'Jangan menghakimi cerita pribadi. Catat bila ada yang butuh ditindaklanjuti dan teruskan ke koordinator.',
     'Bila peserta sangat aktif, tawarkan lanjut di grup kelompok setelah mentoring.']) +
 note('Setiap kartu nilai punya tiga lapis: <b>alur 5 menit</b> untuk dipakai langsung, <b>versi 2 menit</b> bila waktu mepet, dan <b>bahan lengkap</b> yang berisi isi materi lebih utuh untuk dibaca mentor sebelum mentoring.')))

S.append(('pg1_cek', 6, 'Buku 1: contekan satu halaman',
 note('Untuk dibuka sambil memandu. Kata kunci dan pertanyaan di sini diambil dari materi dan Panduan Mentoring 1.') +
 tbl(['Nilai', 'Inti', 'Kata kunci', 'Pertanyaan pemantik'], [
  ['Merdeka (5 mnt)', 'Takut, bergantung, dan berharap hanya kepada Allah.', 'Tuhan (ilah) = yang kita cintai dan pentingkan hingga rela dikuasai. Harta, takhta, wanita. Takut, kagum, ketergantungan berlebihan.', 'Hal apa yang selama ini paling sering membuat Tuan dan Puti bergantung selain kepada Allah? Keputusan apa yang ingin diambil dengan lebih merdeka?'],
  ['Jujur (5 mnt)', 'Hati, ucapan, dan perbuatan selaras.', 'Al-Amin, Bukit Shafa, alarm hati, batin terpenjara, 8 contoh keseharian, pendorong tidak jujur.', 'Dalam situasi apa kejujuran terasa paling sulit sebagai mahasiswa? Apa yang membantu agar hati, ucapan, dan perbuatan tetap selaras?'],
  ['Hanif (5 mnt)', 'Cenderung pada kebenaran dan tak berhenti menyempurnakan diri.', 'Hanafa = cenderung, hunafa = lurus. Pencarian kebenaran. Filosofi sepeda. Sibuk dengan yang bermanfaat. Jangan merasa belum layak.', 'Apa yang selama ini membantu tetap di jalan yang lurus? Kebiasaan apa yang ingin mulai diperbaiki?'],
  ['Sabar-Syukur (5 mnt)', 'Sabar = menahan diri demi ridha Allah. Syukur = memakai nikmat sebaik mungkin.', '6 bentuk sabar. Husnudzon. Lawan kaya = cukup. Hitung nikmat. Syukur dengan tindakan.', 'Ujian apa yang akhir-akhir ini melatih kesabaran? Nikmat apa yang bisa disyukuri melalui tindakan nyata?']])))

S.append(('pg1_merdeka', 6, 'Merdeka: kemerdekaan tertinggi manusia',
 kartu(
  'Manusia merdeka sepenuhnya ketika rasa takut, ketergantungan, dan pengharapannya hanya tertuju kepada Allah.',
  [('0 - 1', 'Tanya: "Benda atau hal apa yang kalau tidak ada membuat kita resah?" (contoh dari materi: ketinggalan HP, baterai habis, kuota habis).'),
   ('1 - 3', 'Ingatkan: yang kita cintai dan pentingkan sampai rela dikuasai olehnya itulah "tuhan" (ilah). Tiga hal yang membuat tidak merdeka: rasa takut, rasa hormat dan kagum, ketergantungan berlebihan.'),
   ('3 - 5', 'Terapkan dengan pertanyaan pemantik. Tutup: "Merdeka itu takut, bergantung, dan berharap hanya kepada Allah."')],
  ['Setiap manusia dilahirkan merdeka.',
   'Sesuatu yang amat kita cintai, kita pentingkan, hingga kita rela dikuasai olehnya, itulah tuhan (ilah).',
   'Kebanyakan manusia bertuhan lebih dari satu. Yang populer disebut "trinita": harta, takhta, wanita.',
   'Penghalang kemerdekaan: rasa takut, hormat dan kagum, serta ketergantungan yang berlebihan.',
   'Merdeka: ketakutan, kebergantungan, dan pengharapan hanya kepada Allah. Tidak takut pada pemimpin, senior, atasan. Tidak bergantung pada penguasa dan orang berpengaruh. Tidak berharap atau mencintai berlebihan kepada pasangan, ulama besar, dan semacamnya.'],
  ['Pemantik di slide: apa yang membuat orang rela menunggu berjam-jam dan berkorban? Jawaban di slide: orang yang dicintai.',
   'Kisah sejarah gelar "H" atau "Hj" di depan nama orang yang sudah berhaji. Catatan di slide: pada masa penjajahan Belanda, rasa takut kepada penjajah membuat orang Indonesia tidak merdeka. Detail kisahnya disampaikan lisan oleh penyaji, jadi siapkan sendiri kisahnya bila ingin menceritakannya.',
   'Kalimat tauhid ditampilkan sebagai jawaban atas kemerdekaan tertinggi. Rujukan di panduan: QS Al-Fatihah: 5.'],
  ['Hal apa yang selama ini paling sering membuat Tuan dan Puti bergantung selain kepada Allah?',
   'Keputusan apa yang ingin diambil dengan lebih merdeka?'],
  'Tanyakan: "Apa yang paling sering membuatmu cemas bila hilang?" Lalu kaitkan: yang kita pentingkan sampai rela dikuasai itu "tuhan". Tutup: merdeka berarti takut, bergantung, dan berharap hanya kepada Allah.',
  ['Bahasa "tuhan" dan "trinita" cukup tajam. Sampaikan dengan nada mengajak berpikir, bukan menuduh.',
   'Jaga agar diskusi tentang pasangan, senior, atau tokoh tertentu tidak menjadi menunjuk orang.',
   'Hubungkan ke project: apakah ada keputusan kelompok yang diambil karena takut atau sungkan, bukan karena benar?'],
  ul(['Judul materi: Kemerdekaan Tertinggi Manusia. Tiga penanda di awal: kemerdekaan, makna Tuhan, yang membuat tidak merdeka.',
      'Urutan slide: pertanyaan benda yang membuat resah, contoh HP dan kuota, uang, orang yang dicintai, definisi ilah, trinita, "setiap manusia dilahirkan merdeka", tiga hal yang membuat tidak merdeka, kisah H/Hj, lalu kesimpulan.',
      'Poin yang tidak boleh hilang: definisi tuhan sebagai yang dicintai dan dipentingkan hingga menguasai, dan rumusan merdeka (takut, bergantung, berharap hanya kepada Allah).']))))

S.append(('pg1_jujur', 6, 'Jujur',
 kartu(
  'Jujur berarti hati, ucapan, dan perbuatan selaras, dan itu tetap dijaga walau terasa berat atau terdesak.',
  [('0 - 1', 'Tanya: "Apa yang kamu rasakan saat akan berbohong atau curang?" (di materi: alarm hati, kisah Pinocchio).'),
   ('1 - 3', 'Ingatkan: kisah Bukit Shafa dan gelar Al-Amin, akibat tetap berbohong (bersalah, gelisah, batin seperti dipenjara), lalu contoh keseharian.'),
   ('3 - 5', 'Pilih 2 dari 8 contoh keseharian yang paling dekat dengan mahasiswa, lalu pertanyaan pemantik. Tutup: "Jujur jauh lebih baik walau terasa berat."')],
  ['Rasulullah dijuluki Al-Amin sebelum kenabian karena kejujuran dan tidak pernah berdusta.',
   'Alarm hati: bila tetap berbohong setelah hati mengingatkan, rasa bersalah menghantui, gelisah, dan batin terasa dipenjara.',
   'QS Ash-Shaff: 3: sangat besar kebencian di sisi Allah bila kamu mengatakan apa yang tidak kamu kerjakan.',
   'Kejujuran dijunjung tinggi di dunia mana pun, tidak hanya oleh muslim.',
   'Pertanyaan penguat: siapkah kita selalu jujur, dalam setiap kondisi, walau menurut kita keadaan sedang mendesak?'],
  ['Kisah Bukit Shafa: Rasulullah mengumpulkan kerabat di awal dakwah terang-terangan dan bertanya, "Bagaimana pendapat kalian bila aku kabarkan bahwa di balik bukit ini ada pasukan berkuda bersenjata lengkap yang siap menyerbu Makkah, apakah kalian percaya padaku?" Mereka percaya karena dikenal tak pernah berdusta.',
   'Contoh keseharian di materi: (1) tidak mengatakan apa yang tidak dikerjakan, (2) berani mengakui kesalahan dan tidak mencari alasan, (3) jujur walau bercanda, (4) menyampaikan kekurangan barang saat menjual, (5) tidak melebih-lebihkan cerita agar orang kagum, (6) tidak menaikkan anggaran kegiatan dengan dalih takut kurang, (7) menepati janji, (8) tepat waktu.',
   'Contoh bahwa kejujuran dijunjung di mana pun: pengumuman pemutusan hubungan keluarga yang dimuat di koran oleh sebagian keluarga etnis Tionghoa, dan hukuman potong tangan. Dua contoh ini sensitif, sampaikan netral dan singkat.',
   'Rujukan di panduan: QS At-Taubah: 119.'],
  ['Dalam situasi apa kejujuran terasa paling sulit sebagai mahasiswa?',
   'Apa yang dapat membantu agar hati, ucapan, dan perbuatan tetap selaras?'],
  'Tanyakan: "Kapan terakhir kali kamu tergoda tidak jujur, dan apa yang mendorongnya?" Ingatkan Al-Amin dan alarm hati. Tutup: jujurlah walau berat, karena akibatnya lebih ringan daripada batin yang terpenjara.',
  ['Pendorong tidak jujur menurut materi: ambisi, malu, tidak merasa cukup, rasa iri, jatuh cinta, mencari cara cepat menyelesaikan masalah, dan kebiasaan. Ini bisa dipakai bila peserta macet menjawab.',
   'Hubungkan ke project: data atau bukti yang dilaporkan harus apa adanya, dan pembagian kerja harus diakui jujur.',
   'Jangan memaksa peserta mengaku kesalahan pribadi di depan kelompok.'],
  ul(['Slide pembuka: "Harus jujur?" dan "Yang membuat kita tidak jujur?".',
      'Poin yang tidak boleh hilang: gelar Al-Amin, alarm hati dan akibatnya, QS Ash-Shaff: 3, daftar contoh keseharian, dan daftar pendorong ketidakjujuran.',
      'Pendorong ketidakjujuran dalam slide: ambisi, malu, tidak merasa cukup, rasa iri, orang yang jatuh cinta, cara cepat menyelesaikan masalah, kebiasaan.']))))

S.append(('pg1_hanif', 6, 'Hanif',
 kartu(
  'Hanif adalah cenderung pada kebenaran dan terus memperbaiki serta menyempurnakan diri dalam perjalanan kembali kepada Allah.',
  [('0 - 1', 'Tanya: "Apa target yang kamu kejar sekarang? Kalau sudah tercapai, apa lagi?"'),
   ('1 - 3', 'Ingatkan: apa pun yang dikejar, kita kembali kepada Allah. Hanif berarti cenderung kepada kebenaran, dan tidak berhenti menyempurnakan diri. Caranya: sibuk dengan aktivitas bermanfaat.'),
   ('3 - 5', 'Terapkan: kebiasaan apa yang ingin diperbaiki dan amanah apa yang ingin diambil. Tutup: "Jangan merasa belum layak. Bergeraklah."')],
  ['Apa pun yang dikejar dalam hidup, setiap kita akan kembali kepada Allah. Tumbuh-kembang dan semua upaya kita dalam rangka kembali kepada Allah.',
   'Secara bahasa: hanafa = cenderung, hunafa = lurus atau betul. Hanif = cenderung kepada kebenaran.',
   'Hanif juga proses mencari kebenaran dan tidak berhenti menyempurnakan diri. Seorang mukmin tidak boleh berhenti memperbaiki diri.',
   'Cara memperbaiki diri: selalu sibukkan diri dengan banyak aktivitas bermanfaat. Jangan merasa diri belum layak lalu tidak melakukan apa-apa.',
   'Paksakan diri terus bergerak, ambil amanah, berkarya. Dengan sendirinya kita "terpaksa" terus belajar dan memperbaiki diri.'],
  ['QS Al-Insyirah: 7: bila telah selesai dari satu urusan, kerjakan urusan lain dengan sungguh-sungguh.',
   'Filosofi sepeda: slide hanya memuat judulnya dan gambar sepeda. Pesan yang menyusul di slide adalah tetap bergerak dan terus beraktivitas. Penjelasan lengkapnya disampaikan lisan oleh penyaji, jadi bila ingin memakainya, siapkan sendiri analoginya (misalnya sepeda lebih stabil saat bergerak).',
   'Rujukan di panduan: QS Ar-Rum: 30.'],
  ['Apa yang selama ini membantu Tuan dan Puti untuk tetap berada di jalan yang lurus?',
   'Kebiasaan apa yang ingin mulai diperbaiki?'],
  'Tanyakan: "Kebiasaan apa yang ingin kamu perbaiki?" Ingatkan: hanif = cenderung pada kebenaran dan tidak berhenti memperbaiki diri, caranya tetap bergerak dalam hal bermanfaat. Tutup: jangan menunggu layak, mulai dulu.',
  ['Sebagian peserta merasa belum layak mengambil peran. Ini pintu masuk bagus ke pembagian peran project: tawarkan satu peran kecil yang bisa dicoba.',
   'Bedakan "sibuk" dan "sibuk yang bermanfaat". Ajak peserta menyebut satu aktivitas yang benar-benar memperbaiki diri.'],
  ul(['Urutan slide: target hidup, bila sudah tercapai, apa yang dikejar, kembali kepada Allah, arti bahasa hanif, pencarian kebenaran, tidak berhenti menyempurnakan diri, cara memperbaiki diri (filosofi sepeda), sibuk dengan yang bermanfaat, QS Al-Insyirah: 7, jangan merasa belum layak.',
      'Poin yang tidak boleh hilang: arti hanafa dan hunafa, hanif sebagai pencarian dan penyempurnaan diri, serta ajakan tetap bergerak dan mengambil amanah.']))))

S.append(('pg1_sabarsyukur', 6, 'Sabar dan Syukur',
 note('<b>Satu slot 5 menit untuk dua nilai.</b> Bagi sekitar 2,5 menit untuk Sabar dan 2,5 menit untuk Syukur. Sabar dan syukur nyambung: dalam materi, syukur adalah salah satu bentuk sabar (sabar untuk tidak mengingkari nikmat).') +
 kartu(
  'Sabar adalah menahan diri dalam melakukan atau meninggalkan sesuatu demi ridha Allah. Syukur adalah memakai dan memaksimalkan nikmat sebaik mungkin, bukan hanya mengucap "Alhamdulillah".',
  [('0 - 1', 'Tanya salah satu: "Ujian apa yang akhir-akhir ini melatih kesabaranmu?" atau "Nikmat apa yang bisa kamu hitung hari ini?"'),
   ('1 - 3', 'Sabar (sekitar 1 menit): bukan hanya soal musibah, ada 6 bentuk. Syukur (sekitar 1 menit): rezeki dijamin, lawan kata kaya adalah cukup, syukur dengan tindakan.'),
   ('3 - 5', 'Terapkan dengan pertanyaan pemantik. Tutup: "Sabar menahan diri, syukur memakai nikmat dengan baik, keduanya karena yakin pada pertolongan Allah."')],
  ['SABAR berarti menahan. Disebut lebih dari 100 kali dalam Al-Qur’an dan sering disandingkan dengan shalat (QS Al-Baqarah: 45).',
   'Sabar bukan hanya soal musibah. Enam bentuk sabar: (1) syukur, tidak mengingkari nikmat, (2) qana’ah, menahan angan-angan dan keserakahan, (3) lemah-lembut, menahan amarah, (4) pemaaf, tidak membalas dendam, (5) ‘iffah, menahan diri dari memperturutkan syahwat, (6) bertutur kata baik, tidak ghibah.',
   'Definisi: upaya menahan diri dalam melakukan sesuatu atau meninggalkan sesuatu untuk mencapai ridha Allah (QS Ar-Ra’d: 22).',
   'Saat musibah berat: menahan diri dari putus asa dan tetap berhusnudzon kepada Allah. Saat kesulitan: tidak mengeluh, yakin Allah tidak membebani melebihi kesanggupan. Saat teman bergosip: tidak ikut ghibah, yakin ada balasan pahala besar.',
   'SYUKUR: rezeki sudah dijamin dan diatur oleh Allah. Lawan kata kaya adalah cukup (QS An-Najm: 48), dan setiap kita diberi cukup.',
   'Tidak ada hal yang membatasi bersyukur: kapan pun, dalam kondisi apa pun. Hitung nikmat yang Allah beri.',
   'Cara bersyukur: seperti hadiah yang senang kita lihat dipakai dan dijaga, syukur adalah menggunakan dan memaksimalkan nikmat sebaik mungkin. Syukur dengan tindakan juga.'],
  ['Syukur: pedagang jajanan yang tidak beralih pekerjaan sejak kita TK atau SD, dan kisah anak tukang becak yang lulus kuliah cumlaude. Pesannya: bukan hanya pekerja kantoran atau bisnisman sukses yang bisa menghidupi keluarga dan bahagia.',
   'Syukur: kisah adik-adik yang bersekolah di SLB Tunarungu, untuk menunjukkan tidak ada yang membatasi kita bersyukur. Detail kisah disampaikan lisan oleh penyaji.',
   'Rujukan di panduan: QS Al-Baqarah: 153 (sabar) dan QS Ibrahim: 7 (syukur).'],
  ['Ujian apa yang akhir-akhir ini melatih kesabaran?',
   'Nikmat apa yang bisa disyukuri melalui tindakan nyata?'],
  'Sabar: menahan diri demi ridha Allah, dalam musibah, kesulitan, dan godaan seperti ghibah. Syukur: bukan hanya mengucap, tetapi memakai nikmat sebaik mungkin. Tanyakan satu nikmat yang akan mereka pakai lebih baik minggu ini.',
  ['Dua pertanyaan pemantik di panduan bisa dibagi: separuh peserta menjawab sabar, separuh syukur.',
   'Sebagian peserta sedang menanggung masalah berat. Dengarkan, jangan menyuruh "sabar saja". Ingatkan arti sabar: menahan dari putus asa dan berprasangka baik, bukan memendam.',
   'Hubungkan ke project: sabar saat rapat kelompok berlarut atau ada anggota pasif, syukur untuk kelebihan tiap anggota.'],
  ul(['Poin yang tidak boleh hilang untuk Sabar: arti menahan, enam bentuk sabar (termasuk syukur dan tidak ghibah), definisi demi ridha Allah, serta sikap saat musibah, kesulitan, dan ghibah.',
      'Poin yang tidak boleh hilang untuk Syukur: rezeki dijamin, lawan kaya adalah cukup, hitung nikmat, dan syukur dengan tindakan (analogi hadiah).']))))

# =========================================================== BUKU 2
S.append(('pg2_peta', 7, 'Buku 2: peta waktu dan cara memakai',
 note('<b>Mentoring 2 (95 menit).</b> Bagian "Review 3 Nilai Salman" berdurasi <b>20 menit</b>: Ihsan, Kerja Sama (Amal Jama’i), dan Rahmatan lil ’Alamin sekitar <b>6 sampai 7 menit</b> masing-masing (6 + 7 + 7). Materi 2 diasumsikan sudah dikenalkan di Forum Surau 2. Karena Mentoring 2 mendekati Forum Surau 3 (presentasi), hubungkan setiap nilai ke project.') +
 h4('Peta waktu Mentoring 2') +
 tbl(['Kegiatan', 'Menit', 'Isi dan bahan'], [
   ['Pembuka dan tanya kabar', '10', 'Salam, doa, kabar peserta.'],
   ['Review 3 Nilai Salman', '20', 'Ihsan 6, Kerja Sama 7, Rahmatan lil ’Alamin 7. Bahan ada di buku ini.'],
   ['AHA time', '10', 'Refleksi Materi 2: "Peran kecil apa yang ingin aku ambil untuk peradaban di sekitarku?"'],
   ['Penyelesaian project', '45', 'Finalisasi hasil 15, kelengkapan workbook dan bahan presentasi 10, latihan presentasi 20.'],
   ['Review pematerian', '5', 'Kendala sebelum Forum Surau 3.'],
   ['Penutup', '5', 'Ingatkan tenggat project dan Forum Surau 3, doa.']]) +
 h4('Pola 6 sampai 7 menit untuk setiap nilai') +
 tbl(['Menit', 'Yang dilakukan mentor'], [
   ['0 - 1,5', 'Tanya dulu dengan analogi atau pertanyaan pembuka dari materi.'],
   ['1,5 - 4', 'Ingatkan inti dengan 2 sampai 3 poin kunci, dengan kata-katamu sendiri.'],
   ['4 - 6 (atau 7)', 'Terapkan ke project dan kehidupan: pertanyaan pemantik, lalu satu kalimat penutup.']]) +
 note('Setiap kartu nilai punya alur waktu, poin kunci, pertanyaan pemantik, versi 2 menit, dan bahan lengkap, sama seperti Buku 1.')))

S.append(('pg2_cek', 7, 'Buku 2: contekan satu halaman',
 note('Untuk dibuka sambil memandu. Kata kunci dan pertanyaan diambil dari materi dan Panduan Mentoring 2.') +
 tbl(['Nilai', 'Inti', 'Kata kunci', 'Pertanyaan pemantik'], [
  ['Ihsan (6 mnt)', 'Berbuat sebaik-baiknya karena sadar Allah Maha Melihat, kepada Allah dan kepada manusia.', 'Hadits Jibril. Pakaian terbaik untuk istana atau calon mertua. Pengawas ujian. Ihsan wajib dan anjuran. Berhala skala, jumlah, kedudukan.', 'Amal apa yang ingin kamu kerjakan sebaik-baiknya walau tak dilihat orang?'],
  ['Kerja Sama / Amal Jama’i (7 mnt)', 'Bekerja sesuai bagian masing-masing menuju tujuan bersama, terorganisir.', 'Berjuang sendiri-sendiri. Setiap orang punya peran dan keahlian. Barisan seperti bangunan kokoh (Ash-Shaff: 4). Bukan kuantitas, tetapi terorganisir.', 'Selama mengerjakan project, apa yang membuat kerja kelompok lancar atau macet?'],
  ['Rahmatan lil ’Alamin (7 mnt)', 'Islam harus terasa manfaatnya, bukan hanya diketahui resepnya.', 'Bubur ayam: resep atau rasa. QS Al-Anbiya: 107. Ma’ruf dan munkar.', 'Manfaat apa yang bisa dirasakan orang lain dari project dan dirimu?']])))

S.append(('pg2_ihsan', 7, 'Ihsan: Allah Maha Melihat',
 kartu(
  'Ihsan adalah berbuat sebaik-baiknya karena yakin Allah melihat kita, dan berbuat baik kepada manusia tanpa memandang siapa dia.',
  [('0 - 1,5', 'Tanya: "Kalau diundang ke istana, atau bertemu calon mertua, bagaimana kamu bersiap?" lalu "Kalau ujian dan ada pengawas, apa rasanya?"'),
   ('1,5 - 4', 'Ingatkan: ihsan = berbuat baik. Hadits Jibril: beribadah seakan melihat Allah, kalau tidak bisa, yakinlah Dia melihatmu. Dua arah: kepada Allah dan kepada manusia.'),
   ('4 - 6', 'Terapkan: amal apa yang ingin dikerjakan sebaik-baiknya walau tak dilihat orang, termasuk di project. Tutup: "Berbuat terbaik karena Allah Maha Melihat."')],
  ['Ihsan berasal dari kata ahsana, yuhsinu, ihsanan, artinya kebaikan atau berbuat baik. Ada ihsan kepada Allah dan kepada manusia.',
   'Orang bersiap sebaik mungkin untuk bertemu pejabat atau calon mertua, dan bersikap baik saat diawasi ujian. Padahal Allah Maha Melihat.',
   'Hadits Jibril (HR. Muslim): beribadah kepada Allah seakan-akan melihat-Nya, dan bila tidak bisa melihat-Nya, sesungguhnya Dia melihatmu.',
   'Bila yakin setiap perbuatan dilihat Allah, kita akan selalu tampil terbaik dalam setiap kegiatan dan kondisi.',
   'Ihsan kepada manusia: (1) wajib, misalnya berbuat baik kepada orang tua dan kerabat, adil dalam bermuamalah, (2) anjuran, misalnya membantu dengan tenaga dan harta, yang bila tidak dilakukan tidak membahayakan penerimanya.',
   'Penutup di materi: selamat melakukan kebaikan terbaik karena Allah Maha Melihat, kepada siapa pun tanpa memandang siapa dia.'],
  ['Hadits Syaddad bin Aus (HR. Muslim): Allah mewajibkan ihsan atas segala sesuatu. Bahkan saat menyembelih: tajamkan pisau dan senangkan hewan yang disembelih. Pesannya, ihsan berlaku sampai hal yang tampak kecil.',
   '"Berhala seorang aktivis": slide memuat tiga judul bergambar, yaitu berhala skala, berhala jumlah, dan berhala kedudukan. Penjelasannya disampaikan lisan. Tafsir yang sejalan dengan gambar: aktivis bisa tanpa sadar mengagungkan megahnya acara, banyaknya massa, atau jabatan, sampai lupa meniatkan karena Allah dan lupa berbuat sebaik-baiknya. Sampaikan sebagai bahan renungan, bukan menuduh.',
   'Rujukan di panduan: QS Al-Qasas: 77.'],
  ['Amal apa yang ingin kamu kerjakan sebaik-baiknya walau tak dilihat orang?',
   'Dalam project kelompok, bagian mana yang paling mudah dikerjakan asal-asalan, dan bagaimana kita menjaganya tetap terbaik?'],
  'Tanyakan: "Apa yang berubah dari caramu bekerja saat ada yang mengawasi dan saat tidak?" Ingatkan hadits Jibril. Tutup: lakukan yang terbaik karena Allah Maha Melihat, kepada siapa pun.',
  ['Pertanyaan kedua di atas adalah saran penyusun untuk menghubungkan ke project; pertanyaan pertama diambil dari Panduan Mentoring 2.',
   'Sesuaikan: tidak semua peserta aktivis. Tanyakan versi mereka, misalnya organisasi, kepanitiaan, atau tugas kuliah.',
   'Nilai ini cocok menjadi pengingat kualitas bahan presentasi menjelang Forum Surau 3.'],
  ul(['Urutan slide: makna ihsan, ihsan kepada Allah dan manusia, pakaian terbaik untuk istana dan calon mertua, pengawas ujian, hadits Jibril, "Allah Maha Melihat", performa terbaik, ihsan wajib dan anjuran, berhala aktivis (skala, jumlah, kedudukan), hadits menyembelih, penutup.',
      'Poin yang tidak boleh hilang: hadits Jibril, keyakinan dilihat Allah melahirkan performa terbaik, pembagian ihsan kepada manusia, dan pesan bahwa kebaikan terbaik diberikan kepada siapa pun.']))))

S.append(('pg2_kerjasama', 7, 'Kerja Sama: urgensi amal jama’i',
 kartu(
  'Amal jama’i adalah bekerja bersama secara terorganisir: masing-masing mengerjakan bagiannya menuju tujuan bersama, bukan sekadar beramai-ramai.',
  [('0 - 1,5', 'Tanya: "Ada yang menarik dari umat Islam saat ini. Apa menurutmu?" lalu arahkan ke tiga hal: jumlah banyak, semangat belajar tinggi, yang ingin berbuat baik banyak.'),
   ('1,5 - 5', 'Ingatkan paradoks: dermawan tetapi berjuang sendiri-sendiri. Solusinya kolaborasi, bagi kerja sesuai keahlian, barisan yang teratur (QS Ash-Shaff: 4).'),
   ('5 - 7', 'Terapkan ke project kelompok. Tutup: "Amal jama’i bukan mengerjakan hal yang sama, tetapi bagian masing-masing menuju tujuan bersama."')],
  ['Tiga hal menarik pada umat Islam saat ini: jumlahnya banyak, semangat hijrah dan belajar tinggi (komunitas dakwah, pengajian ramai, syiar lewat YouTube dan podcast), dan yang ingin berbuat baik banyak.',
   'Data di slide: Indonesia dinilai negara paling dermawan di dunia dalam World Giving Index 2018, tetapi terendah dalam Doing Good Index 2018 yang mengukur faktor pendukung kegiatan filantropi.',
   'Pertanyaan renungan: jangan-jangan kita masih banyak berjuang sendiri-sendiri, melakukan segala hal seorang diri.',
   'Setiap orang punya bidang unggulan dan peran masing-masing. Karya besar dikerjakan oleh banyak peran dan banyak keahlian.',
   'Kolaborasi meluaskan manfaat. Membagi pekerjaan kepada ahlinya membuat kita fokus pada bagian kita.',
   'Bukan sekadar beramai-ramai atau kuantitas, tetapi terorganisir dengan baik. Amal jama’i bukan mengerjakan satu pekerjaan yang sama, tetapi sesuai bagian masing-masing menuju tujuan bersama.'],
  ['QS Ash-Shaff: 4: Allah menyukai orang yang berjuang di jalan-Nya dalam barisan yang teratur, seakan-akan bangunan yang tersusun kokoh.',
   'Contoh kolaborasi di slide: #SatuShaf, gabungan beberapa komunitas (di antaranya Murabbians, akhyar.tv, Madani TV, beberapa DKM, Yayasan Amanah Quran, dan komunitas lain).',
   'Rujukan di panduan: QS Al-Ma’idah: 2 (saling membantu dalam kebaikan dan ketakwaan).'],
  ['Selama mengerjakan project, apa yang membuat kerja kelompok lancar atau macet?',
   'Peran apa yang paling cocok dengan keahlian masing-masing anggota, dan bagian mana yang masih belum ada pemiliknya?'],
  'Tanyakan: "Apa yang membuat kerja kelompok kita lancar atau macet?" Ingatkan: kerja bersama itu terorganisir, tiap orang pegang bagiannya, bukan semua mengerjakan hal yang sama. Tutup: periksa apakah setiap bagian project punya penanggung jawab.',
  ['Angka di slide (204,8 juta muslim, sekitar 87 persen, sensus 2010, skor World Giving Index dan Doing Good Index 2018) bersumber dari slide dan sudah lama. Perlu verifikasi bila dikutip sebagai data terbaru, atau cukup sebut garis besarnya saja.',
   'Nilai ini paling mudah dihubungkan ke project: gunakan 7 menit ini untuk memeriksa pembagian peran sebelum Forum Surau 3.',
   'Pertanyaan kedua di atas adalah saran penyusun; pertanyaan pertama dari Panduan Mentoring 2.'],
  ul(['Poin yang tidak boleh hilang: paradoks banyak yang ingin berbuat baik tetapi berjuang sendiri, pembagian peran sesuai keahlian, QS Ash-Shaff: 4, dan penegasan bahwa amal jama’i berarti terorganisir, bukan sekadar ramai.',
      'Slide menyebut Doing Good Index memakai variabel regulasi pemerintah, pajak dan kebijakan fiskal, pengadaan, serta ekosistem. Tidak perlu dibahas rinci dalam mentoring.']))))

S.append(('pg2_rahmatan', 7, 'Rahmatan lil ’Alamin',
 kartu(
  'Islam sebagai rahmat bagi semesta harus terasa manfaatnya dalam sikap dan karya nyata, bukan hanya diketahui "resepnya".',
  [('0 - 1,5', 'Tanya: "Pilih bubur ayam yang mana: penjual yang menjual resep saja, atau yang buburnya enak?"'),
   ('1,5 - 4', 'Ingatkan: QS Al-Anbiya: 107, pertanyaan "jangan-jangan kita baru jualan resep Islam", lalu amar ma’ruf nahi munkar dan definisi ma’ruf dan munkar.'),
   ('4 - 7', 'Terapkan: manfaat apa yang bisa dirasakan orang lain dari project dan dirimu. Tutup: "Jadilah rasa yang enak, bukan hanya resep."')],
  ['Pertanyaan besar: mengapa Indonesia banyak masalah padahal Islam rahmatan lil ’alamin? Dan bagaimana mewujudkannya?',
   'Analogi bubur ayam: orang akan memilih yang rasanya enak, lalu bertanya apa resepnya. Apakah kita masih sekadar menjual resep Islam, tetapi belum memberi "rasa bubur" yang enak?',
   'QS Al-Anbiya: 107: Rasulullah diutus sebagai rahmat bagi semesta alam.',
   'Kita diperintahkan amar ma’ruf nahi munkar.',
   'Ma’ruf: kebaikan dan sifat baik yang sepanjang masa diterima hati nurani manusia sebagai baik.',
   'Munkar: semua dosa dan kejahatan yang sepanjang masa dikutuk watak manusia sebagai jahat.'],
  ['Slide ma’ruf dan munkar memakai foto: anak-anak yang bersih-bersih dan rapi (ma’ruf), serta lalu lintas semrawut dan corat-coret (munkar). Foto lain menampilkan rak sepatu yang tertata rapi sebagai contoh kebiasaan baik.',
   'Slide berhenti di definisi ma’ruf dan munkar. Jawaban atas "bagaimana mewujudkan" tidak tertulis, jadi ditarik bersama peserta.',
   'Rujukan di panduan: QS Al-Anbiya: 107.'],
  ['Manfaat apa yang bisa dirasakan orang lain dari project dan dirimu?',
   'Kebiasaan baik kecil apa (rapi, tepat waktu, bersih, santun) yang bisa kita tunjukkan di kampus atau nagari kita?'],
  'Tanyakan: "Bubur mana yang kamu pilih, resep atau rasa?" Ingatkan QS Al-Anbiya: 107 dan definisi ma’ruf sebagai kebaikan yang diterima hati nurani semua orang. Tutup: tunjukkan "rasa" lewat sikap dan karya.',
  ['Kesimpulan "bagaimana mewujudkannya" adalah saran penyusun: ma’ruf yang nyata dan konsisten. Pertanyaan pemantik kedua juga saran penyusun.',
   'Bahas pertanyaan "mengapa Indonesia banyak masalah" dengan hati-hati supaya tidak menjadi keluhan atau saling menyalahkan. Arahkan ke apa yang bisa kita lakukan.',
   'Hubungkan ke project: apakah solusi project benar-benar bermanfaat bagi orang yang terdampak?'],
  ul(['Poin yang tidak boleh hilang: analogi resep dan rasa, QS Al-Anbiya: 107, serta definisi ma’ruf dan munkar.',
      'Judul slide: "Islam Rahmatan Lil ’alamin". Dua pertanyaan pembuka: mengapa banyak masalah padahal Islam rahmatan lil ’alamin, dan bagaimana mewujudkannya.']))))

S.append(('pg_catatan', 7, 'Catatan penyusun pegangan',
 note('Catatan ini untuk mentor dan panitia, supaya jelas mana isi materi dan mana tambahan penyusun.') +
 h4('Dari mana isinya') +
 ul(['Isi poin kunci, kisah, dan ayat diambil dari 8 slide materi: Kemerdekaan Tertinggi Manusia, Jujur, Hanif, Sabar, Syukur, Urgensi Amal Jama’i, Islam Rahmatan Lil ’alamin, dan Ihsan.',
     'Pembagian waktu, pertanyaan pemantik utama, dan rujukan ayat diambil dari bagian Mentoring 1 dan Mentoring 2 di Guidebook.',
     'Asumsi penyusun: kegiatan ini bernama review, jadi peserta dianggap sudah pernah mendengar nilai-nilai ini. Bila ada kelompok yang belum, pakai bagian "Bahan lengkap" dan perpanjang bagian "Ingatkan inti", lalu kurangi waktu bimbingan project secukupnya.',
     'Yang saya tambahkan sebagai penyusun, dan sudah diberi tanda "saran penyusun" atau "tafsir": alur menit per nilai, versi 2 menit, catatan untuk mentor, pertanyaan pemantik tambahan yang bertanda saran, dan tafsir singkat untuk slide yang hanya berisi gambar atau judul.']) +
 h4('Perlu diperiksa sebelum dipakai') +
 ul(['Slide Merdeka (kisah gelar H/Hj), Hanif (filosofi sepeda), Syukur (kisah SLB), dan Ihsan (berhala aktivis) hanya memuat judul atau gambar. Isi lisannya tidak ada di slide. Konfirmasi ke penyaji materi bila ingin memakai kisahnya persis.',
     'Data di slide Amal Jama’i (jumlah muslim 204,8 juta, 87 persen, sensus 2010, World Giving Index dan Doing Good Index 2018) sudah lama. Perlu verifikasi bila dikutip.',
     'Nomor hadits dan rujukan ayat di slide dan panduan perlu dicek ulang oleh pihak yang berwenang sebelum dikutip tertulis di tempat lain.',
     'Slide Rahmatan lil ’Alamin hanya sampai definisi ma’ruf dan munkar. Kesimpulan penerapannya saran penyusun.',
     'Dua materi (Merdeka dan Jujur) memuat contoh sensitif: istilah "trinita", pengumuman pemutusan keluarga etnis tertentu, hukum potong tangan. Sampaikan netral atau lewati bila ragu.']) +
 h4('Yang dipadatkan') +
 ul(['Slide pembuka dan transisi tidak dibahas ulang.',
     'Contoh yang berulang diringkas, tetapi definisi, ayat, dan pesan inti tidak dibuang. Kalau ada bagian materi yang menurut mentor perlu ditambahkan, cantumkan di laporan mentor.'])))

CH_NAMES = ['Pegangan Mentoring 1', 'Pegangan Mentoring 2']

def plain(h):
    t = re.sub(r'<[^>]+>', ' ', h)
    return re.sub(r'\s+', ' ', H.unescape(t)).strip()

g = json.load(open('guide.json', encoding='utf-8'))
g['s'] = [s for s in g['s'] if not s['id'].startswith('pg')]
base_ch = [c for c in g['ch'] if c not in CH_NAMES]
g['ch'] = base_ch + CH_NAMES
b1, b2 = len(base_ch), len(base_ch) + 1
for sid, bab, judul, h in S:
    g['s'].append({'id': sid, 'ch': b1 if bab == 6 else b2, 't': judul, 'h': h, 'x': plain(h)})
# tautan dari bagian Mentoring 1 dan 2 ke buku pegangan
REF = {'m1': 'Bahan lengkap untuk Review 4 Nilai Salman ada di bab "Pegangan Mentoring 1" (Merdeka, Jujur, Hanif, Sabar-Syukur).',
       'm2': 'Bahan lengkap untuk Review 3 Nilai Salman ada di bab "Pegangan Mentoring 2" (Ihsan, Kerja Sama, Rahmatan lil ’Alamin).'}
for s in g['s']:
    s['h'] = re.sub(r'<div class="gnote pg-ref">.*?</div>', '', s['h'], flags=re.S)
    if s['id'] in REF:
        s['h'] = '<div class="gnote pg-ref">' + REF[s['id']] + '</div>' + s['h']
        s['x'] = plain(s['h'])
json.dump(g, open('guide.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(len(g['s']), 'bagian,', len(g['ch']), 'bab,', len(json.dumps(g, ensure_ascii=False)) // 1024, 'KB')
