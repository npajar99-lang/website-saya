/* ================= PORTAL PESERTA: skema isian =================
   Setiap isian punya kunci tetap, misalnya r1.judul, r1.poin.2, b3.fb.4.nama.
   Dokumen worksheet ada di ws/{id peserta}, proyek nagari di pk/{nomor nagari}. */
const BIDANG=[['akademisi','Akademisi','Mendedikasikan diri pada ilmu pengetahuan.'],['sosial','Sosial','Pada pengembangan masyarakat dengan turun langsung ke masyarakat.'],['politik','Politik','Melalui struktur pemerintahan atau oposisi.'],['profesional','Profesional','Dengan suatu keahlian, baik bekerja dengan orang lain maupun untuk dirinya sendiri.'],['entre','Entrepreneur','Pada bidang kewirausahaan dan permodalan.']];
const T=(id,l,o)=>({k:'t',id,l,...o}), A=(id,l,o)=>({k:'a',id,l,rows:3,...o}), CHO=(id,l,opts,o)=>({k:'c',id,l,opts,...o});
const FL=(id,l,o)=>({k:'f',id,l,...o}), LS=(id,l,min,max,o)=>({k:'l',id,l,min,max,...o}), TB=(id,l,cols,min,max,o)=>({k:'tb',id,l,cols,min,max,...o});
const FXD=(l,v)=>({k:'x',l,v}), RF=(from,l)=>({k:'r',from,l}), IF=(x)=>({k:'i',x});

const RES=[
 {id:'r1',n:'Pembukaan Materi',f:'Forum Surau 1',tgl:'Sabtu, 12 Des 2026',jam:'09.40 - 10.55',judul:'',nara:'Mak Katiek'},
 {id:'r2',n:'Materi 1: Manusia dan Agama',f:'Forum Surau 1',tgl:'Sabtu, 12 Des 2026',jam:'13.10 - 14.40',judul:'Manusia dan Agama (Tauhid dan Sumber Nilai Islam)',nara:''},
 {id:'r3',n:'Materi 2: Manusia dan Peradaban',f:'Forum Surau 2',tgl:'Sabtu, 19 Des 2026',jam:'09.25 - 10.55',judul:'Manusia dan Peradaban',nara:''},
 {id:'r4',n:'Materi 3: Manusia dan Alam Semesta',f:'Forum Surau 2',tgl:'Sabtu, 19 Des 2026',jam:'13.10 - 14.40',judul:'Manusia dan Alam Semesta',nara:''},
 {id:'r5',n:'Kesalmanan',f:'Forum Surau 3',tgl:'Sabtu, 26 Des 2026',jam:'09.15 - 10.15',judul:'Kesalmanan',nara:''},
 {id:'r6',n:'Penutupan Ahmad Fuadi',f:'Forum Surau 3',tgl:'Sabtu, 26 Des 2026',jam:'10.25 - 11.40',judul:'',nara:'Ahmad Fuadi'}];
const TIP_RES='Tuliskan judul, waktu, dan narasumber, lalu isi materi minimal tiga poin beserta hikmah pribadimu. Buat sekreatif mungkin.';
const resSec=r=>({id:r.id,t:r.f+' · '+r.n,tip:TIP_RES,b:[
  r.judul?FXD('Judul materi',r.judul):T('judul','Judul materi',{ph:'Tulis judul materi'}),
  FXD('Waktu pelaksanaan',r.tgl+' · '+r.jam+' WIB'),
  r.nara?FXD('Nama narasumber',r.nara):T('nara','Nama narasumber',{ph:'Tulis nama narasumber'}),
  LS('poin','Isi materi (minimal tiga poin)',3,10,{rows:2,ph:'Tulis satu poin materi'}),
  A('hikmah','Hikmah pribadi',{rows:4,ph:'Apa yang kamu bawa pulang dari materi ini?'}),
  FL('file','Resume kreatif (opsional): foto atau PDF',{link:1,hint:'Kalau kamu membuat resume dalam bentuk poster, mind map, atau catatan tulisan tangan, unggah di sini.'})]});

const JKEG1=[['Pembuka dan tanya kabar','Salam, doa, dan kabar peserta','10 menit'],['Review 4 Nilai Salman','Diskusi penerapan Merdeka, Jujur, Hanif, Sabar Syukur','20 menit'],['AHA time','Tiap peserta menyampaikan satu hal yang baru dipahami','15 menit'],['Cek kondisi pematerian','Kendala memahami Materi 1 dan kendala teknis','10 menit'],['Penutup','Pengingat forum berikutnya dan doa','5 menit']];
const JKEG2=[['Pembuka dan tanya kabar','Salam, doa, dan kabar peserta','10 menit'],['Review 3 Nilai Salman',"Diskusi penerapan Ihsan, Kerjasama, Rahmatan lil 'Alamin",'20 menit'],['AHA time','Refleksi Materi 2','10 menit'],['Cek kondisi pematerian','Kendala peserta sebelum Forum Surau 3','5 menit'],['Penutup','Pengingat forum penutupan dan doa','5 menit']];
const TIP_JUR='Setelah membahas satu nilai, tuliskan pelajaran yang kamu dapatkan dengan bahasamu sendiri, beserta cara kamu akan mempraktikkannya.';
const jurPh='Contoh (Merdeka): Selama mentoring, aku belajar bahwa merdeka bukan hanya tentang bebas menyampaikan pendapat atau melakukan hal yang kita inginkan, ...';
const jv=(id,n,f,i)=>A(id,(i)+'. '+n+' ('+f+')',{rows:3,ph:jurPh});

const KOSONG=[];
const WS_BAB=[
 {id:'B1',t:'BAB I',n:'Resume Materi',d:'Rangkum setiap pematerian, lalu catat hikmah yang kamu bawa pulang.',secs:RES.map(resSec)},
 {id:'B2',t:'BAB II',n:'Jurnal Mentoring',d:'Catat pelajaran yang kamu temukan, lalu bawa ke keseharian.',secs:[
  {id:'j1',t:'Mentoring 1 · 13-18 Des 2026',tip:TIP_JUR,b:[
    IF('Waktu dipilih kelompok, lewat Zoom atau sesuai kesepakatan. Isi setelah Forum Surau 1 dan mentoring selesai.'),
    {k:'kg',rows:JKEG1},
    jv('merdeka','Merdeka','Forum Surau 1',1),jv('jujur','Jujur','Forum Surau 1',2),jv('hanif','Hanif','Forum Surau 1',3),jv('sabar','Sabar Syukur','Forum Surau 1',4),
    A('aha','AHA time: satu hal yang baru kupahami',{rows:3})]},
  {id:'j2',t:'Mentoring 2 · 20-25 Des 2026',tip:TIP_JUR,b:[
    IF('Isi setelah Forum Surau 2 dan mentoring selesai.'),
    {k:'kg',rows:JKEG2},
    jv('ihsan','Ihsan','Forum Surau 2',5),jv('kerja','Kerjasama','Forum Surau 2',6),jv('rahmatan',"Rahmatan lil 'Alamin",'Forum Surau 2',7),
    A('aha','AHA time: satu hal yang baru kupahami',{rows:3}),
    A('lain','AHA lainnya di mentoringku',{rows:3,o:1})]}]},
 {id:'B3',t:'BAB III',n:'Proyek Kebaikan',d:'Pilih satu kegiatan yang membuatmu melayani atau memberi manfaat kepada orang lain.',secs:[
  {id:'p1',t:'Identitas proyek',tip:'Lengkapi identitas proyek di awal, lalu isi uraian pelaksanaannya seiring proyek berjalan.',b:[
    T('judul','Nama organisasi, judul proyek, atau kegiatan'),A('tujuan','Tujuan',{rows:2}),A('sasaran','Sasaran (siapa yang menerima manfaat)',{rows:2}),
    T('jumlah','Jumlah penerima manfaat',{ph:'Contoh: 30 anak'}),T('peran','Peran (posisi atau tugasmu)'),FXD('Nama mentor','@mentor'),
    CHO('bidang','Bidang',BIDANG.map(x=>[x[0],x[1]]))]},
  {id:'p2',t:'Uraian pelaksanaan',tip:'Isi uraian seiring proyek berjalan. Tulis apa yang benar-benar kamu lakukan.',b:[
    A('uraian','Uraian deskripsi hal yang dilakukan (tugas, alat yang dipakai, dan cara pelaksanaannya)',{rows:5}),
    A('output','Output (hasil yang diperoleh penerima manfaat)',{rows:3}),A('skill','Skill yang diperoleh',{rows:2}),
    A('timeline','Timeline pengerjaan (bulan dan kegiatannya)',{rows:3}),A('stake','Stakeholder terkait (pihak yang terlibat)',{rows:2}),
    A('hambatan','Hambatan',{rows:3}),A('param','Parameter keberhasilan dan realisasi (target yang ditetapkan dan capaian nyatanya)',{rows:3})]},
  {id:'p3',t:'Dokumentasi',tip:'Unggah dua foto kegiatan. Foto besar akan dikecilkan otomatis.',b:[
    FL('foto1','Foto kegiatan 1',{r:1,img:1}),FL('foto2','Foto kegiatan 2',{r:1,img:1}),
    FL('foto3','Foto tambahan atau berkas laporan (opsional)',{link:1})]}]},
 {id:'B4',t:'BAB IV',n:'Life Plan',d:'Rancang arah hidupmu, lalu mulai dari langkah yang bisa dilakukan sekarang.',secs:[
  {id:'l1',t:'Goal of my life',tip:'Pilih satu bidang kontribusi, lalu tuliskan tujuan hidupmu.',b:[
    CHO('bidang','Bidang kontribusimu',BIDANG.map(x=>[x[0],x[1],x[2]]),{desc:1}),
    A('tujuan','Tujuan hidupku',{rows:5,ph:'Tulis tujuan hidupmu dengan bahasamu sendiri'})]},
  {id:'l2',t:'List of action',tip:'Tuliskan bagaimana kamu menerapkan tiga prinsip dan dua action point ini dalam hidupmu.',b:[
    A('pr1','Prinsip 1: Parameter waktu Allah dulu.',{rows:3}),A('pr2','Prinsip 2: Lakukan hal-hal saat ini untuk memenuhi kebutuhan jangka panjang.',{rows:3}),
    A('pr3','Prinsip 3: Mulai dari hal yang dapat dilakukan (mudah dan perlu disegerakan).',{rows:3}),
    A('ap1','Action point 1: Membangun daily habits, mulai dari kebiasaan menjalankan kewajiban dan dari langkah kecil.',{rows:3}),
    A('ap2','Action point 2: Meningkatkan kapasitas melalui knowledge dan skill.',{rows:3})]},
  {id:'l3',t:'Rencana pribadi 4 tahun ke depan',tip:'Isi tabel dengan action point, target, pengulangan, dan tahunnya. Contoh ada di bagian atas. Minimal tiga baris.',b:[
    {k:'ex',rows:[['Daily habits','Memperbaiki tilawah','1 hari 1 juz, berulang','2027'],['Knowledge','Belajar digital marketing lewat kursus daring','Sekali','2027']]},
    TB('rp','Rencana',[{id:'aksi',l:'Action point'},{id:'target',l:'Target'},{id:'ulang',l:'Repetition'},{id:'waktu',l:'Timeline'}],3,15,{show:5,row:'Baris'})]}]}];

const PK_BAB=[
 {id:'P1',t:'Part 1',n:'Identify',d:'Temukan masalah di sekitar kalian, lalu sepakati satu masalah untuk diselesaikan.',secs:[
  {id:'a1',t:'Brainstorming masalah',tip:'Diskusikan: masalah apa yang paling berdampak saat ini? Mulai dari lingkup terkecil, yaitu pertemanan, akademik, keluarga, lalu lingkungan masyarakat. Tulis satu masalah di setiap baris. Masalahnya tidak harus besar, yang diremehkan orang pun boleh.',b:[
    TB('bm','Masalah yang ditemukan',[{id:'masalah',l:'Masalah yang ditemukan',a:1},{id:'catatan',l:'Catatan singkat',o:1,a:1}],5,5,{lab:['Pertemanan','Pertemanan','Akademik','Keluarga','Lingkungan masyarakat'],show:5})]},
  {id:'a2',t:'Masalah yang dipilih kelompok',tip:'Dari daftar tadi, pilih satu masalah yang dirasa berdampak besar dan dirasakan oleh setiap anggota kelompok.',b:[
    A('pilih','Masalah yang dipilih kelompok',{rows:4})]}]},
 {id:'P2',t:'Part 2',n:'Verify & Analyze',d:'Pastikan masalahnya nyata, lalu telusuri penyebab dan dampaknya.',secs:[
  {id:'b1',t:'A. Verify the problem',tip:'Dalami masalah dengan data dan berita. Catat setiap temuan beserta sumbernya, lalu tulis apa yang ditunjukkan temuan itu. Isi berdasarkan riset kelompok sendiri.',b:[
    RF('a2.pilih','Masalah yang dipilih'),
    TB('bk','Bukti yang dikumpulkan',[{id:'temuan',l:'Data atau temuan',a:1},{id:'sumber',l:'Sumber (nama media atau lembaga, tanggal, tautan)',a:1},{id:'tunjuk',l:'Apa yang ditunjukkan oleh data tersebut?',a:1}],2,10,{show:2}),
    A('benar','Apakah masalah ini benar-benar terjadi?',{rows:3}),A('dampak','Seberapa besar dampaknya?',{rows:3}),
    A('data','Apakah ada data pendukung?',{rows:3}),A('bukti','Apa bukti yang menunjukkan bahwa masalah ini perlu diperhatikan?',{rows:3})]},
  {id:'b2',t:'B. 5 Whys',tip:'Mulai dari masalah utama, lalu tanyakan mengapa hal ini terjadi, bertahap. Setiap jawaban menjadi dasar untuk pertanyaan mengapa berikutnya.',b:[
    RF('a2.pilih','Masalah (dari Part 1)'),
    A('w1','Why 1: Mengapa masalah ini terjadi?',{rows:2}),A('w2','Why 2: Mengapa jawaban Why 1 terjadi?',{rows:2}),A('w3','Why 3: Mengapa jawaban Why 2 terjadi?',{rows:2}),
    A('w4','Why 4: Mengapa jawaban Why 3 terjadi?',{rows:2}),A('w5','Why 5: Mengapa jawaban Why 4 terjadi?',{rows:2})]},
  {id:'b3',t:'C. Fishbone diagram',tip:'Beri nama tiap cabang sesuai kelompok penyebab yang kalian temukan, lalu tulis faktor penyebabnya. Cabang yang tidak terpakai boleh dikosongkan, tapi isi minimal tiga. Kalau kalian menggambar diagramnya, unggah fotonya di bawah.',b:[
    RF('a2.pilih','Kepala: masalah utama'),
    TB('fb','Cabang penyebab',[{id:'nama',l:'Nama cabang',t:1},{id:'faktor',l:'Faktor penyebab',a:1}],3,6,{show:6,row:'Cabang'}),
    FL('gambar','Foto diagram fishbone (opsional)',{link:1,img:1})]},
  {id:'b4',t:'D. Problem tree',tip:'Letakkan masalah utama di tengah. Dampak ada di atas, penyebab di bawah. Pakai hubungan sebab-akibat yang masuk akal dari analisis sebelumnya.',b:[
    LS('dampak','Branches: dampak akibat yang ditimbulkan masalah',3,6,{rows:2,ph:'Dampak'}),
    RF('a2.pilih','Trunk: masalah utama'),
    LS('sebab','Roots: penyebab hal-hal yang menyebabkan masalah',3,6,{rows:2,ph:'Penyebab'}),
    FL('gambar','Foto diagram problem tree (opsional)',{link:1,img:1})]}]},
 {id:'P3',t:'Part 3',n:'Solutions',d:'Bayangkan masalah selesai, kumpulkan solusi, lalu pilih yang paling tepat.',secs:[
  {id:'c1',t:'A. Solution tree',tip:'Ini kebalikan dari problem tree. Bayangkan masalah utama sudah selesai. Apa yang berubah, solusi atau tindakan apa yang membuat perubahan itu terjadi, dan kondisi positif apa yang muncul?',b:[
    LS('positif','Positive outcomes: kondisi positif setelah masalah selesai',3,6,{rows:2,ph:'Kondisi positif'}),
    RF('a2.pilih','Solved problem: masalah yang sudah terselesaikan'),
    LS('aksi','Solutions dan actions: solusi dan tindakan yang membuat perubahan terjadi',3,6,{rows:2,ph:'Solusi atau tindakan'}),
    FL('gambar','Foto diagram solution tree (opsional)',{link:1,img:1})]},
  {id:'c2',t:'B. Brainstorming solutions',tip:'Tulis semua ide solusi di daftar. Lalu pilih lima usulan yang feasible dan jabarkan masing-masing di kartu Usulan Solusi.',b:[
    TB('ide','Daftar ide solusi',[{id:'ide',l:'Ide solusi',a:1},{id:'cat',l:'Catatan singkat',o:1,a:1}],3,15,{show:3}),
    {k:'cards',id:'u',n:5,l:'Usulan solusi',fields:[['nama','Nama solusi','t'],['masalah','Masalah yang ingin diselesaikan (bagian masalah yang disasar)','a'],['rancang','Rancangan solusi (apa yang akan dibuat atau dilakukan)','a'],['cara','Bagaimana solusi tersebut bekerja (langkah sampai masalah teratasi)','a']]}]},
  {id:'c3',t:'C. Weighted solution matrix',tip:'Beri skor 1 sampai 10 untuk tiap solusi pada tiap variabel. Total dihitung otomatis dengan bobot Impact 40 persen, Feasibility 30, Cost 20, dan Sustainability 10.',b:[
    {k:'mx',id:'mx'},T('hasil','Solusi dengan skor tertinggi'),A('alasan','Alasan',{rows:3})]},
  {id:'c4',t:'D. Final solution',tip:'Pilih satu solusi yang paling tepat berdasarkan seluruh analisis, dengan hasil Weighted Solution Matrix sebagai dasar.',b:[
    T('pilih','Solusi yang dipilih'),A('alasan','Alasan pemilihan',{rows:3}),A('hub1','Hubungan solusi dengan masalah',{rows:3}),A('hub2','Hubungan solusi dengan hasil analisis sebelumnya',{rows:3})]}]},
 {id:'P4',t:'Part 4',n:'Implementation',d:'Susun rencana pelaksanaan untuk solusi yang dipilih.',secs:[
  {id:'d1',t:'Implementation plan',tip:'Isi tabel untuk setiap periode: jangka pendek, menengah, dan panjang. Untuk setiap target, tulis action plan, penanggung jawab, timeline, dan output yang diharapkan.',b:[
    RF('c4.pilih','Solusi yang dijalankan'),
    IF('Jangka pendek: sudah dilaksanakan sebelum kegiatan forum berakhir.'),
    TB('jp','Jangka pendek',[{id:'target',l:'Target',a:1},{id:'plan',l:'Action plan',a:1},{id:'pic',l:'PIC atau penanggung jawab',t:1},{id:'waktu',l:'Timeline',t:1},{id:'output',l:'Output',a:1}],2,8,{show:2}),
    IF('Jangka menengah: dikerjakan masing-masing dan menjadi target pribadi.'),
    TB('jm','Jangka menengah',[{id:'target',l:'Target',a:1},{id:'plan',l:'Action plan',a:1},{id:'pic',l:'PIC atau penanggung jawab',t:1},{id:'waktu',l:'Timeline',t:1},{id:'output',l:'Output',a:1}],2,8,{show:2}),
    IF('Jangka panjang: menjadi cita-cita bersama untuk diselesaikan.'),
    TB('jl','Jangka panjang',[{id:'target',l:'Target',a:1},{id:'plan',l:'Action plan',a:1},{id:'pic',l:'PIC atau penanggung jawab',t:1},{id:'waktu',l:'Timeline',t:1},{id:'output',l:'Output',a:1}],2,8,{show:2}),
    FL('final','Berkas presentasi akhir untuk Forum Surau 3 (opsional, PDF)',{link:1})]}]}];

const WS_SECS=[].concat(...WS_BAB.map(c=>c.secs)), PK_SECS=[].concat(...PK_BAB.map(c=>c.secs));
const SECW={},SECP={};WS_SECS.forEach(s=>SECW[s.id]=s);PK_SECS.forEach(s=>SECP[s.id]=s);
const SKOR_VAR=[['imp','Impact',.4],['fea','Feasibility',.3],['cost','Cost',.2],['sus','Sustainability',.1]];

/* ---- penghitungan ---- */
const fkey=(sid,b)=>sid+'.'+b.id;
function has(f,k){const v=f[k];return typeof v==='string'?v.trim()!=='':(v!=null&&v!==''&&typeof v!=='object'?true:!!(v&&typeof v==='object'))}
function rowsN(b,f,k){return Math.min(b.max,Math.max(b.min,b.show||b.min,parseInt(f[k+'.n'])||0))}
function listN(b,f,k){return Math.min(b.max,Math.max(b.min,parseInt(f[k+'.n'])||0))}
function skorOk(v){const n=parseFloat(v);return isFinite(n)&&n>=1&&n<=10}
function skorTotal(f,i){let t=0,ok=0;SKOR_VAR.forEach(([k,,w])=>{const v=parseFloat(f['c3.mx.'+i+'.'+k]);if(skorOk(v)){t+=v*w;ok++}});return ok===4?Math.round(t*100)/100:null}
function blockNeeds(sec,b,f){
  const k=fkey(sec.id,b);
  if(b.k==='t'||b.k==='a'||b.k==='c')return b.o?[0,0]:[has(f,k)?1:0,1];
  if(b.k==='f')return b.r?[(f[k]||has(f,k+'.link'))?1:0,1]:[0,0];
  if(b.k==='l'){let d=0;for(let i=1;i<=b.min;i++)if(has(f,k+'.'+i))d++;return[d,b.min]}
  if(b.k==='tb'){const rn=rowsN(b,f,k);let c=0;for(let r=1;r<=rn;r++)if(b.cols.every(co=>co.o||has(f,k+'.'+r+'.'+co.id)))c++;return[Math.min(c,b.min),b.min]}
  if(b.k==='cards'){let d=0;for(let i=1;i<=b.n;i++)b.fields.forEach(([id])=>{if(has(f,sec.id+'.'+b.id+'.'+i+'.'+id))d++});return[d,b.n*b.fields.length]}
  if(b.k==='mx'){let d=0;for(let i=1;i<=5;i++)SKOR_VAR.forEach(([v])=>{if(skorOk(f['c3.mx.'+i+'.'+v]))d++});return[d,20]}
  return[0,0];
}
function secProg(sec,f){let d=0,n=0;sec.b.forEach(b=>{const x=blockNeeds(sec,b,f);d+=x[0];n+=x[1]});return[d,n]}
function allProg(secs,f){const o={};secs.forEach(s=>{const p=secProg(s,f);o[s.id]=[p[0],p[1],Number(f['_st.'+s.id])||0]});return o}
function secCfg(kind){return kind==='ws'?{bab:WS_BAB,secs:WS_SECS,by:SECW}:{bab:PK_BAB,secs:PK_SECS,by:SECP}}
