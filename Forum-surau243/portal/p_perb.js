/* ================= v14b: roster dinamis, perbaikan lewat panitia, pengumuman ================= */
const PAN0=__PANITIA__;
const D0=JSON.parse(JSON.stringify(D.groups));
let PANL=PAN0.slice(),_panLoad=0,_rosterSig='';

/* ---------- roster: koreksi nama, pindah nagari, peserta susulan, peserta mundur ---------- */
function applyRoster(r){
  r=r&&typeof r==='object'?r:{};
  const sig=JSON.stringify(r);if(sig===_rosterSig)return false;_rosterSig=sig;
  const fresh=JSON.parse(JSON.stringify(D0)),dst={};
  fresh.forEach(g=>dst[g.id]=[]);
  const P=r.p||{};
  fresh.forEach(g=>g.mentees.forEach(m=>{
    const o=P[m.id]||{};if(o.off)return;
    if(o.n)m.n=o.n;if(o.pt!==undefined)m.pt=o.pt;if(o.jk)m.jk=o.jk;if(o.st)m.st=o.st;
    const gid=(o.g&&dst[o.g])?o.g:g.id;dst[gid].push(m);
  }));
  (Array.isArray(r.t)?r.t:[]).forEach(x=>{if(!x||x.off||!dst[x.g])return;dst[x.g].push({id:x.id,n:x.n,pt:x.pt||'',st:x.st||'L',jk:x.jk||'L'})});
  D.groups.forEach(g=>{const g0=D0.find(z=>z.id===g.id);g.mentor=(r.m&&r.m[g.id])||g0.mentor;g.mentees.length=0;dst[g.id].forEach(m=>g.mentees.push(m))});
  Object.keys(BY).forEach(k=>delete BY[k]);
  D.groups.forEach(g=>g.mentees.forEach(m=>{BY[m.id]={m,g}}));
  return true;
}
function panListLoad(){
  if(_panLoad||!window.SLS_API)return;_panLoad=1;
  fetch(window.SLS_API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({act:'hello'})}).then(r=>r.json()).then(j=>{
    let ch=false;
    if(j&&Array.isArray(j.pan)&&j.pan.length){PANL=j.pan.map(x=>({id:String(x.id),nama:String(x.nama)}));ch=true}
    if(j&&j.ros&&typeof j.ros==='object'&&!S.auth){try{if(applyRoster(j.ros))ch=true}catch(_){}}
    if(ch){try{softRender()}catch(_){}}
  }).catch(()=>{});
}
const panNama=id=>{const x=PANL.find(z=>z.id===id)||PAN0.find(z=>z.id===id);return x?x.nama:id};
function panLoginList(){
  panListLoad();
  return `<div class="lgpan">${PANL.map(x=>`<button class="lgitem" data-a="lgpick" data-r="panitia" data-id="${esc(x.id)}"><b>${esc(x.nama)}</b><em>Masuk</em></button>`).join('')}</div>`;
}

/* ---------- pengumuman untuk semua orang ---------- */
function infoBanner(){
  if(typeof SHARED!=='function'||!SHARED()||!S.db)return '';
  const d=S.db.get('config/info');if(!d||!d.isi)return '';
  if(d.sampai){const w=wibNow();if((w.tgl+'T'+w.jam)>d.sampai)return ''}
  return `<aside class="infob ${d.tipe==='penting'?'penting':''}" role="note"><b>${d.tipe==='penting'?'Penting: ':'Pengumuman: '}${esc(d.t||'')}</b><p>${esc(d.isi)}</p></aside>`;
}

/* ---------- panel Perbaikan (panitia) ---------- */
const PB={seg:'akun',q:'',f:'',lim:30,pre:'',rows:null,key:'',val:'',loaded:null,msg:'',alasan:'',bk:'',log:null,pq:'',inf:null,busy:0};
const PB_SEG=[['akun','Akun dan peserta'],['data','Koreksi data'],['cad','Cadangan'],['info','Pengumuman'],['log','Riwayat']];
function perbView(){
  const T=PB_SEG.map(([k,t])=>`<button class="chip" aria-pressed="${PB.seg===k}" data-a="pb-seg" data-k="${k}">${t}</button>`).join('');
  const body={akun:pbAkun,data:pbData,cad:pbCad,info:pbInfo,log:pbLog}[PB.seg]();
  return `<p class="hint">Semua perbaikan di sini langsung berlaku di server tanpa perlu mengubah kode. Tiap perubahan tercatat di tab Riwayat dengan nama akun panitia yang melakukannya. PIN peserta dan mentor yang sudah ada tidak berubah kecuali kamu menekan Reset PIN.</p>
  <div class="pbseg" role="group" aria-label="Bagian perbaikan">${T}</div>${body}`;
}
function pbOpts(sel){return D.groups.map(g=>`<option value="${g.id}" ${+sel===g.id?'selected':''}>${g.id}. ${esc(g.name)} (${esc(g.mentor)})</option>`).join('')}
function pbAkun(){
  if(!S.akun){loadAkun();return '<p class="hint">Memuat daftar akun...</p>'}
  let it=S.akun.slice();
  const cnt=r=>{const a=S.akun.filter(x=>x.role===r&&x.aktif);return[a.filter(x=>x.jml>0).length,a.length]};const [ps,pt]=cnt('peserta'),[ms,mt]=cnt('mentor');
  if(PB.f==='off')it=it.filter(x=>!x.aktif);else if(PB.f==='belum')it=it.filter(x=>x.aktif&&!x.jml&&x.role!=='panitia');else if(PB.f)it=it.filter(x=>x.role===PB.f);
  if(PB.q)it=it.filter(x=>(x.nama+' '+x.gn+' '+x.id).toLowerCase().includes(PB.q.toLowerCase()));
  const tot=it.length;it=it.slice(0,PB.lim);
  return `<div class="tiles"><div class="tile L"><b class="num">${ps}/${pt}</b>Peserta pernah masuk</div><div class="tile B"><b class="num">${ms}/${mt}</b>Mentor pernah masuk</div></div>
  <details class="aybox"><summary><b>Tambah peserta susulan</b></summary>
  <div class="cfggrid"><label>Nama lengkap<input id="pb-pn" maxlength="60" autocomplete="off"></label><label>Asal kampus<input id="pb-pt" maxlength="60" autocomplete="off"></label>
  <label>Putra atau putri<select id="pb-pj"><option value="L">Putra (Tuan)</option><option value="P">Putri (Puti)</option></select></label><label>Nagari<select id="pb-pg">${pbOpts(0)}</select></label>
  <label>Status awal<select id="pb-ps"><option value="L">Lolos</option><option value="B">Lolos bersyarat</option></select></label></div>
  <div class="sumline"><button class="btn fill" data-a="pb-addp" ${PB.busy?'disabled':''}>Tambah dan buat PIN</button></div>
  <p class="hint">Peserta baru langsung muncul di daftar nagari yang dipilih dan bisa masuk memakai PIN yang tampil sekali di layar.</p></details>
  <details class="aybox"><summary><b>Tambah akun panitia</b></summary>
  <div class="cfggrid"><label>ID masuk (huruf kecil, tanpa spasi)<input id="pb-ai" maxlength="16" autocomplete="off" placeholder="contoh: acara"></label><label>Nama tampil<input id="pb-an" maxlength="40" autocomplete="off" placeholder="contoh: Acara"></label></div>
  <div class="sumline"><button class="btn fill" data-a="pb-addn" ${PB.busy?'disabled':''}>Buat akun panitia</button></div>
  <p class="hint">Satu akun panitia boleh dipakai beberapa orang dan beberapa perangkat sekaligus, jadi cukup satu akun per divisi.</p></details>
  <div class="search"><input id="pb-q" data-in="pbq" type="text" placeholder="Cari nama, nagari, atau ID" value="${esc(PB.q)}" aria-label="Cari akun"><select id="pb-f" class="btn" aria-label="Saring"><option value="">Semua akun</option><option value="peserta" ${PB.f==='peserta'?'selected':''}>Peserta</option><option value="mentor" ${PB.f==='mentor'?'selected':''}>Mentor</option><option value="panitia" ${PB.f==='panitia'?'selected':''}>Panitia</option><option value="belum" ${PB.f==='belum'?'selected':''}>Belum pernah masuk</option><option value="off" ${PB.f==='off'?'selected':''}>Dinonaktifkan</option></select></div>
  <div class="pblist">${it.map(x=>`<div class="pbrow ${x.aktif?'':'off'}"><div><b>${esc(x.nama)}</b> <span class="chip">${esc(x.role)}</span>${x.aktif?'':' <span class="chip bad">nonaktif</span>'}<small>${x.gid?'Nagari '+x.gid+'. '+esc(x.gn)+' · ':''}${x.masuk?'masuk '+esc(fmtTgl(x.masuk)):'belum pernah masuk'} · ID ${esc(x.id)}</small></div>
  <div class="pbact"><button class="btn sm" data-a="pb-edit" data-r="${esc(x.role)}" data-id="${esc(x.id)}">Ubah</button><button class="btn sm" data-a="akreset" data-r="${esc(x.role)}" data-id="${esc(x.id)}">Reset PIN</button></div></div>`).join('')||'<p class="hint">Tidak ada akun yang cocok.</p>'}</div>
  <p class="hint">Menampilkan ${it.length} dari ${tot}.</p>${tot>it.length?'<button class="btn more" data-a="pb-more">Tampilkan lagi</button>':''}`;
}
function pbPin(judul,pin,sub){
  modal(`<h2>${esc(judul)}</h2><p>${sub||''}</p><div class="pinshow num" aria-live="polite">${esc(pin)}</div><p class="hint">PIN ini hanya tampil sekali di layar. Salin dan kirim lewat chat pribadi.</p><div class="sumline"><button class="btn fill" data-a="pb-copy" data-t="${esc(pin)}">Salin PIN</button><button class="btn" data-a="closemodal">Tutup</button></div>`);
}
async function pbKelola(body,okMsg){
  if(PB.busy)return null;PB.busy=1;
  try{
    const j=await S.db.call('kelola',body);
    if(j.roster){S.db.inject('config/roster',j.roster,Date.now())}
    S.akun=null;toast(okMsg||'Tersimpan');PB.busy=0;render();return j;
  }catch(e){PB.busy=0;toast('Gagal: '+((e&&e.message)||e));render();return null}
}
function pbEditModal(role,id){
  const x=(S.akun||[]).find(z=>z.role===role&&z.id===id);if(!x)return;
  const m=BY[id]?BY[id].m:null;
  modal(`<h2>Ubah ${esc(role)}</h2><p class="hint">ID ${esc(id)}. Mengubah data tidak mengubah PIN.</p>
  <label class="ayi col"><b>Nama</b><input id="pe-n" maxlength="60" value="${esc(x.nama)}"></label>
  ${role==='peserta'?`<label class="ayi col"><b>Asal kampus</b><input id="pe-pt" maxlength="60" value="${esc(m?m.pt:'')}"></label>
  <label class="ayi col"><b>Putra atau putri</b><select id="pe-jk"><option value="L" ${m&&m.jk==='L'?'selected':''}>Putra (Tuan)</option><option value="P" ${m&&m.jk==='P'?'selected':''}>Putri (Puti)</option></select></label>
  <label class="ayi col"><b>Pindah ke nagari</b><select id="pe-g">${pbOpts(x.gid)}</select></label>`:''}
  <label class="ayi"><div><b>Akun aktif</b><small>Nonaktif: tidak bisa masuk dan tidak dihitung di daftar nagari. Data tetap tersimpan.</small></div><input type="checkbox" id="pe-on" ${x.aktif?'checked':''} style="width:22px;height:22px"></label>
  <div class="sumline"><button class="btn fill" data-a="pb-save" data-r="${esc(role)}" data-id="${esc(id)}">Simpan</button><button class="btn" data-a="closemodal">Batal</button></div>`);
}
async function pbSave(role,id){
  const v=i=>(document.getElementById(i)||{}).value,body={op:'edit',role,id,nama:v('pe-n'),aktif:document.getElementById('pe-on').checked?1:0};
  if(role==='peserta'){body.pt=v('pe-pt');body.jk=v('pe-jk');body.gid=+v('pe-g')}
  modal('');await pbKelola(body,'Perubahan tersimpan');
}
async function pbAddPeserta(){
  const v=i=>(document.getElementById(i)||{}).value;
  const j=await pbKelola({op:'pesertaBaru',nama:v('pb-pn'),pt:v('pb-pt'),jk:v('pb-pj'),gid:+v('pb-pg'),st:v('pb-ps')},'Peserta ditambahkan');
  if(j)pbPin('Peserta baru dibuat',j.pin,'<b>'+esc(v('pb-pn')||'')+'</b>, nagari '+esc(v('pb-pg')||'')+' (ID '+esc(j.id)+')');
}
async function pbAddPanitia(){
  const v=i=>(document.getElementById(i)||{}).value;
  const j=await pbKelola({op:'panitiaBaru',id:v('pb-ai'),nama:v('pb-an')},'Akun panitia dibuat');
  if(j){PANL=PANL.concat([{id:j.id,nama:v('pb-an')}]);pbPin('Akun panitia dibuat',j.pin,'<b>'+esc(v('pb-an')||'')+'</b> (ID '+esc(j.id)+')')}
}

/* ---------- koreksi data mentah ---------- */
const PB_PRE=[['amy/','Amyau'],['fis/','Fisik'],['ptj/','Hasil posttest'],['prs/','Presensi'],['pm/','Pesan mentor'],['pd/','Tanda selesai'],['ws/','Worksheet'],['pk/','Proyek'],['rv/','Tinjauan'],['nilai/','Nilai mentor'],['kelompok/','Status proyek'],['config/','Pengaturan']];
function pbData(){
  const pq=PB.pq.toLowerCase(),hit=pq?Object.values(BY).filter(x=>x.m.n.toLowerCase().includes(pq)).slice(0,6):[];
  const kunci=id=>['amy','fis','ptj','prs','ws','nilai','rv','pd'].map(p=>`<button class="chip" data-a="pb-open" data-key="${p}/${id}">${p}</button>`).join('');
  return `<div class="aybox"><h3 style="margin:0 0 6px">Cari data satu peserta</h3>
  <input id="pb-pq" data-in="pbpq" type="text" placeholder="Ketik nama peserta" value="${esc(PB.pq)}" aria-label="Cari peserta" style="width:100%;padding:10px;border:1.5px solid #cfc3a8;border-radius:10px;font:inherit">
  ${hit.map(x=>`<div class="pbrow"><div><b>${esc(x.m.n)}</b><small>Nagari ${x.g.id} · ID ${x.m.id}</small></div><div class="pbact">${kunci(x.m.id)}</div></div>`).join('')}</div>
  <div class="aybox"><h3 style="margin:0 0 6px">Daftar dokumen</h3><div class="pbseg">${PB_PRE.map(([p,t])=>`<button class="chip" aria-pressed="${PB.pre===p}" data-a="pb-list" data-p="${p}">${t}</button>`).join('')}</div>
  ${PB.rows?`<p class="hint">${PB.rows.total>PB.rows.rows.length?`Menampilkan ${PB.rows.rows.length} dari ${PB.rows.total}. Persempit dengan kolom kunci di bawah.`:`${PB.rows.rows.length} dokumen.`}</p><div class="pblist" style="max-height:260px;overflow:auto">${PB.rows.rows.slice(0,150).map(r=>`<div class="pbrow"><div><b class="num">${esc(r.key)}</b><small>${esc(r.by||'')} · ${esc(fmtTgl(r.at))}</small></div><div class="pbact"><button class="btn sm" data-a="pb-open" data-key="${esc(r.key)}">Buka</button></div></div>`).join('')}</div>`:'<p class="hint">Pilih jenis dokumen di atas untuk melihat daftarnya.</p>'}</div>
  <div class="aybox"><h3 style="margin:0 0 6px">Editor dokumen</h3>
  <p class="hint">Dokumen adalah data tersimpan dalam format JSON. Contoh koreksi Amyau: buka <b>amy/ID peserta</b>, ubah angka di dalam tanggal yang bersangkutan, tulis alasan, lalu simpan. Peserta langsung melihat perubahannya. Hati-hati: JSON yang salah bentuk bisa merusak tampilan peserta itu. Bila ragu, unduh cadangan dulu.</p>
  <div class="cfggrid"><label>Kunci dokumen<input id="pb-key" data-in="pbkey" value="${esc(PB.key)}" placeholder="contoh: amy/m12" autocomplete="off"></label><label>Alasan perubahan<input id="pb-al" data-in="pbal" value="${esc(PB.alasan)}" maxlength="140" placeholder="contoh: koreksi karena sinyal"></label></div>
  <div class="sumline"><button class="btn" data-a="pb-open" data-key="">Buka dokumen</button></div>
  ${PB.loaded!==null?`<textarea id="pb-val" data-in="pbval" rows="12" spellcheck="false" style="width:100%;font-family:ui-monospace,Consolas,monospace;font-size:.85rem">${esc(PB.val)}</textarea>
  <div class="sumline"><button class="btn fill" data-a="pb-write" ${PB.busy?'disabled':''}>Simpan perubahan</button><button class="btn" data-a="pb-del" ${PB.busy?'disabled':''}>Kosongkan dokumen</button></div>`:''}
  ${PB.msg?`<p class="hint" role="status">${esc(PB.msg)}</p>`:''}</div>`;
}
async function pbOpen(key){
  key=(key||PB.key||'').trim();if(!key){toast('Isi kunci dokumen dulu');return}
  PB.key=key;PB.msg='Memuat...';render();
  try{const j=await S.db.call('dok',{op:'baca',key});PB.loaded=j;PB.val=JSON.stringify(j.value,null,2);PB.msg='Dokumen dimuat. Terakhir diubah oleh '+(j.by||'-')+', '+fmtTgl(j.at)}
  catch(e){PB.loaded=PB.loaded&&PB.loaded.key===key?PB.loaded:null;if(/tidak ada/i.test(e.message||'')){PB.loaded={key,value:null};PB.val='{\n  \n}';PB.msg='Dokumen belum ada. Isi JSON lalu simpan untuk membuatnya.'}else{PB.loaded=null;PB.msg='Gagal: '+(e.message||e)}}
  render();
}
async function pbWrite(del){
  const key=PB.key.trim();if(!key)return;
  let val=null;
  if(!del){try{val=JSON.parse((document.getElementById('pb-val')||{}).value||PB.val)}catch(e){toast('JSON tidak valid: '+e.message);return}}
  if(!PB.alasan.trim()){toast('Tulis alasan perubahan dulu supaya tercatat di riwayat');return}
  if(!confirm((del?'Kosongkan dokumen ':'Simpan perubahan ke ')+key+'?'))return;
  PB.busy=1;render();
  try{await S.db.call('dok',{op:del?'hapus':'tulis',key,value:val,alasan:PB.alasan});PB.msg=(del?'Dokumen dikosongkan.':'Tersimpan.')+' Peserta melihatnya pada sinkron berikutnya.';toast(del?'Dokumen dikosongkan':'Dokumen tersimpan');await S.db.syncNow()}
  catch(e){PB.msg='Gagal: '+(e.message||e);toast(PB.msg)}
  PB.busy=0;render();
}
async function pbList(p){
  PB.pre=p;PB.rows=null;render();
  try{PB.rows=await S.db.call('dok',{op:'daftar',prefix:p})}catch(e){toast('Gagal memuat daftar: '+(e.message||e))}
  render();
}

/* ---------- cadangan ---------- */
function pbCad(){
  return `<div class="aybox"><h3 style="margin:0 0 6px">Unduh cadangan</h3>
  <p class="hint">Mengunduh seluruh isian peserta, nilai, presensi, pengaturan, dan pesan sebagai satu berkas JSON. PIN tidak ikut (PIN hanya ada di tab akun pada Sheet). Simpan berkasnya di tempat aman, dan unduh rutin, misalnya sebelum dan sesudah tiap forum. Isi worksheet bisa besar, jadi prosesnya bisa memakan satu sampai beberapa menit.</p>
  <div class="sumline"><button class="btn fill" data-a="pb-bk" ${PB.busy?'disabled':''}>Unduh cadangan semua data</button></div>
  ${PB.bk?`<p class="hint" id="pb-bkmsg" role="status">${esc(PB.bk)}</p>`:''}</div>
  <div class="aybox"><h3 style="margin:0 0 6px">Pulihkan dari cadangan</h3>
  <p class="hint">Menimpa dokumen dengan kunci yang sama dari berkas cadangan. Dokumen yang tidak ada di berkas tidak disentuh. Dipakai bila data rusak atau terhapus.</p>
  <input type="file" id="pb-file" accept=".json,application/json" aria-label="Berkas cadangan"></div>`;
}
async function pbBackup(){
  if(PB.busy)return;PB.busy=1;PB.bk='Menyiapkan daftar dokumen...';render();
  try{
    const ls0=await S.db.call('dok',{op:'daftar'}),keys=ls0.rows.map(r=>r.key),rows=[];
    for(let i=0;i<keys.length;i+=12){
      PB.bk='Mengambil dokumen '+Math.min(i+12,keys.length)+' dari '+keys.length+'...';const el=document.getElementById('pb-bkmsg');if(el)el.textContent=PB.bk;
      const j=await S.db.call('dok',{op:'ambil',keys:keys.slice(i,i+12)});j.rows.forEach(r=>rows.push(r));
    }
    const d=new Date(Date.now()+7*36e5).toISOString().slice(0,16).replace('T','_').replace(':','');
    saveBlob('Cadangan_Forum_Surau_'+d+'.json',new Blob([JSON.stringify({app:'forum-surau',ver:1,at:Date.now(),rows},null,0)],{type:'application/json'}));
    PB.bk='Selesai: '+rows.length+' dokumen disimpan ke berkas.';toast('Cadangan diunduh');
  }catch(e){PB.bk='Gagal di tengah jalan: '+(e.message||e)}
  PB.busy=0;render();
}
async function pbRestore(file){
  let j;try{j=JSON.parse(await file.text())}catch(e){toast('Berkas bukan JSON yang valid');return}
  if(!j||j.app!=='forum-surau'||!Array.isArray(j.rows)){toast('Ini bukan berkas cadangan Forum Surau');return}
  if(!confirm('Pulihkan '+j.rows.length+' dokumen dari cadangan tanggal '+new Date(j.at).toLocaleString('id-ID')+'? Dokumen dengan kunci sama akan ditimpa.'))return;
  PB.busy=1;PB.bk='Memulihkan...';render();let n=0;
  try{for(let i=0;i<j.rows.length;i+=10){const r=await S.db.call('dok',{op:'pulih',rows:j.rows.slice(i,i+10)});n+=r.n;PB.bk='Memulihkan '+n+' dari '+j.rows.length+'...';const el=document.getElementById('pb-bkmsg');if(el)el.textContent=PB.bk}
    PB.bk='Selesai: '+n+' dokumen dipulihkan.';toast('Pemulihan selesai');await S.db.syncNow()}
  catch(e){PB.bk='Gagal: '+(e.message||e)}
  PB.busy=0;render();
}

/* ---------- pengumuman ---------- */
function pbInfo(){
  const d=S.db.get('config/info')||{};
  if(PB.inf===null)PB.inf={t:d.t||'',isi:d.isi||'',tipe:d.tipe||'info',sampai:d.sampai||''};
  const f=PB.inf;
  return `<p class="hint">Pengumuman tampil di bagian atas layar semua peserta, mentor, dan panitia. Cocok untuk info mendadak: link Zoom berubah, jadwal mundur, dan sebagainya. Tidak menggantikan chat grup.</p>
  <div class="aybox"><label class="ayi col"><b>Judul singkat</b><input id="pb-it" data-in="pbit" maxlength="80" value="${esc(f.t)}"></label>
  <label class="ayi col"><b>Isi</b><textarea id="pb-ii" data-in="pbii" rows="3" maxlength="500">${esc(f.isi)}</textarea></label>
  <div class="cfggrid"><label>Jenis<select id="pb-ity" data-in="pbity"><option value="info" ${f.tipe==='info'?'selected':''}>Biasa</option><option value="penting" ${f.tipe==='penting'?'selected':''}>Penting (merah)</option></select></label>
  <label>Tampil sampai (WIB, opsional)<input type="datetime-local" id="pb-is" data-in="pbis" value="${esc(f.sampai)}"></label></div>
  <div class="sumline"><button class="btn fill" data-a="pb-isave" ${PB.busy?'disabled':''}>Tayangkan</button><button class="btn" data-a="pb-iclear" ${PB.busy?'disabled':''}>Turunkan pengumuman</button></div></div>
  ${d.isi?`<p class="hint">Sedang tayang:</p>${infoBanner()||'<p class="hint">(sudah lewat batas waktu tayang)</p>'}`:'<p class="hint">Belum ada pengumuman yang tayang.</p>'}`;
}
async function pbInfoSave(clear){
  const f=PB.inf||{};if(!clear&&(!f.t.trim()||!f.isi.trim())){toast('Judul dan isi wajib diisi');return}
  PB.busy=1;render();
  try{await S.db.call('put',{key:'config/info',value:clear?{}:{t:f.t.trim(),isi:f.isi.trim(),tipe:f.tipe,sampai:f.sampai||'',by:S.auth.nama,at:Date.now()}});await S.db.syncNow();if(clear)PB.inf={t:'',isi:'',tipe:'info',sampai:''};toast(clear?'Pengumuman diturunkan':'Pengumuman tayang')}
  catch(e){toast('Gagal: '+(e.message||e))}
  PB.busy=0;render();
}

/* ---------- riwayat perubahan ---------- */
function pbLog(){
  if(!PB.log){pbLogLoad();return '<p class="hint">Memuat riwayat...</p>'}
  return `<div class="sumline"><button class="btn sm" data-a="pb-logr">Muat ulang</button></div><p class="hint">200 catatan terakhir. Mencakup reset PIN, perubahan akun, dan koreksi data lewat panel ini.</p>
  <div class="tscroll"><table><thead><tr><th>Waktu (WIB)</th><th>Oleh</th><th>Aksi</th><th>Rincian</th></tr></thead><tbody>${PB.log.map(x=>`<tr><td class="num">${esc(x.t)}</td><td>${esc(x.by)}</td><td>${esc(x.aksi)}</td><td>${esc(x.rin)}</td></tr>`).join('')||'<tr><td colspan="4">Belum ada catatan.</td></tr>'}</tbody></table></div>`;
}
async function pbLogLoad(){try{const j=await S.db.call('logbaca');PB.log=j.log}catch(e){PB.log=[];toast('Gagal memuat riwayat: '+(e.message||e))}render()}

/* ---------- klik dan input ---------- */
function perbClick(e,b){
  const a=b.dataset.a;if(!/^pb-/.test(a))return false;
  switch(a){
    case 'pb-seg':PB.seg=b.dataset.k;PB.msg='';if(PB.seg==='log')PB.log=null;render();return true;
    case 'pb-more':PB.lim+=30;render();return true;
    case 'pb-edit':pbEditModal(b.dataset.r,b.dataset.id);return true;
    case 'pb-save':pbSave(b.dataset.r,b.dataset.id);return true;
    case 'pb-addp':pbAddPeserta();return true;
    case 'pb-addn':pbAddPanitia();return true;
    case 'pb-copy':copyText(b.dataset.t,'PIN tersalin');return true;
    case 'pb-list':pbList(b.dataset.p);return true;
    case 'pb-open':pbOpen(b.dataset.key);return true;
    case 'pb-write':pbWrite(false);return true;
    case 'pb-del':pbWrite(true);return true;
    case 'pb-bk':pbBackup();return true;
    case 'pb-isave':pbInfoSave(false);return true;
    case 'pb-iclear':pbInfoSave(true);return true;
    case 'pb-logr':PB.log=null;render();return true;
  }
  return false;
}
document.addEventListener('input',e=>{
  const t=e.target;if(!t||!t.dataset||!t.dataset.in)return;const v=t.value;
  switch(t.dataset.in){
    case 'pbq':PB.q=v;PB.lim=30;clearTimeout(PB.tq);PB.tq=setTimeout(render,250);break;
    case 'pbpq':PB.pq=v;clearTimeout(PB.tp);PB.tp=setTimeout(render,250);break;
    case 'pbkey':PB.key=v;break;case 'pbal':PB.alasan=v;break;case 'pbval':PB.val=v;break;
    case 'pbit':PB.inf.t=v;break;case 'pbii':PB.inf.isi=v;break;case 'pbity':PB.inf.tipe=v;break;case 'pbis':PB.inf.sampai=v;break;
  }
});
document.addEventListener('change',e=>{
  const t=e.target;if(!t)return;
  if(t.id==='pb-f'){PB.f=t.value;PB.lim=30;render()}
  else if(t.id==='pb-file'&&t.files&&t.files[0]){pbRestore(t.files[0]);t.value=''}
});
