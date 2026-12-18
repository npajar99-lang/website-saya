/* ================= PORTAL: mentor, panitia, ekspor, aksi ================= */
const BAB_OF={};WS_BAB.concat(PK_BAB).forEach(c=>c.secs.forEach(s=>BAB_OF[s.id]=c.t+' '+c.n));
const isPan=()=>S.auth&&S.auth.role==='panitia';
function ensureWs(ids){if(isPan()&&S.db)S.db.setWant(ids.map(i=>'ws/'+i),true)}
function nToReview(id){const f=sumOf(id),r=docF('rv/'+id);if(!f)return 0;let n=0;WS_SECS.forEach(s=>{const x=f[s.id];if(x&&x[2]&&(!r[s.id]||(r[s.id].at||0)<x[2]))n++});return n}
function sumStat(id){const f=sumOf(id);if(!f)return{sel:0,d:0,n:0};let sel=0,d=0,n=0;WS_SECS.forEach(s=>{const x=f[s.id];if(x){d+=x[0];n+=x[1];if(x[2])sel++}else{n+=secProg(s,{})[1]}});return{sel,d,n}}
function mini(id){const f=sumOf(id)||{};return `<span class="mini5" aria-hidden="true">${WS_BAB.map(c=>{const t=c.secs.length,s=c.secs.filter(x=>f[x.id]&&f[x.id][2]).length;return `<i class="${s===t?'f':s>0?'p':''}" style="width:${6+t*5}px"></i>`}).join('')}</span>`}

/* ---------- tab mentor ---------- */
function wsDetail(id,back){
  const x=BY[id];if(!x)return '';
  ensureWs([id]);
  const have=S.db&&S.db.get('ws/'+id);
  return `<button class="btn sm pback" data-a="wsb">← ${back||'Semua peserta'}</button>
  <div class="pdata"><div><small>Nama peserta</small><b>${esc(x.m.n)}</b></div><div><small>Nagari</small><b>${x.g.id}. ${esc(x.g.name)}</b></div><div><small>Mentor</small><b>${esc(x.g.mentor)}</b></div><div><small>Asal kampus</small><b>${esc(x.m.pt)}</b></div></div>
  ${have||sumOf(id)?'':'<p class="lgnote">Peserta ini belum mengisi apa pun.</p>'}${babList('ws','ws/'+id,'rv/'+id,secCfg('ws'),'ro')}`;
}
function wsMentorTab(g){
  if(S.dpid&&BY[S.dpid]&&BY[S.dpid].g.id===g.id)return wsDetail(S.dpid);
  ensureWs(g.mentees.map(m=>m.id));
  return `<p class="hint">Ketuk satu nama untuk membaca isiannya dan memberi tinjauan. Lencana kuning berarti ada bagian yang sudah ditandai selesai oleh peserta dan belum Uda atau Uni tinjau.</p>
  <div class="sumline"><button class="btn sm gold" data-a="exp" data-g="${g.id}">Unduh isian nagari ini (Excel)</button></div>
  ${g.mentees.map((m,i)=>{const s=sumStat(m.id),r=nToReview(m.id);return `<button class="prow" data-a="wsd" data-id="${m.id}"><span class="no num">${i+1}</span><span><b>${esc(m.n)}</b>${r?`<span class="nbadge">${r}</span>`:''}<small>${esc(m.pt)}</small></span>${mini(m.id)}<span class="num" style="font-weight:700">${s.sel}/${WS_SECS.length}</span></button>`}).join('')}`;
}
function pkMentorTab(g){
  if(isPan()&&S.db)S.db.setWant(['pk/'+g.id],true);
  const f=docF('pk/'+g.id),sel=totalSelesai(PK_SECS,f);
  return `<div class="pdata"><div><small>Nagari</small><b>${g.id}. ${esc(g.name)}</b></div><div><small>Bagian ditandai selesai</small><b>${sel} dari ${PK_SECS.length}</b></div><div style="grid-column:1/-1"><small>Anggota</small><b>${g.mentees.map(x=>esc(x.n)).join(', ')}</b></div></div>
  <div class="sumline"><button class="btn sm gold" data-a="exp" data-g="${g.id}">Unduh isian nagari ini (Excel)</button></div>
  ${babList('pk','pk/'+g.id,'rv/g'+g.id,secCfg('pk'),'ro')}`;
}

/* ---------- tab panitia ---------- */
function panIsian(){
  if(S.dpid)return wsDetail(S.dpid,'Semua peserta');
  let it=[];D.groups.forEach(g=>g.mentees.forEach(m=>it.push({m,g})));
  if(S.ig)it=it.filter(x=>String(x.g.id)===S.ig);
  if(S.iq)it=it.filter(x=>x.m.n.toLowerCase().includes(S.iq.toLowerCase()));
  const fk=S.ig+'|'+S.iq;if(S.iflk!==fk){S.iflk=fk;S.il=25}
  const tot=it.length;it=it.slice(0,S.il);
  let sel=0,mulai=0,all=0;D.groups.forEach(g=>g.mentees.forEach(m=>{all++;const s=sumStat(m.id);if(s.sel)sel++;if(s.d)mulai++}));
  return `<div class="tiles"><div class="tile"><b class="num">${all}</b>Peserta</div><div class="tile B"><b class="num">${mulai}</b>Sudah mulai mengisi</div><div class="tile L"><b class="num">${sel}</b>Sudah ada bagian selesai</div></div>
  <div class="sumline"><button class="btn sm gold" data-a="exp" data-g="0">Unduh semua isian peserta dan proyek (Excel)</button></div>
  <div class="search"><input id="iq" type="text" placeholder="Cari nama peserta" value="${esc(S.iq)}" aria-label="Cari peserta"><select id="ig" class="btn" aria-label="Nagari"><option value="">Semua nagari</option>${D.groups.map(g=>`<option value="${g.id}" ${S.ig===String(g.id)?'selected':''}>${g.id}. ${esc(g.name)}</option>`).join('')}</select></div>
  <p class="hint">Menampilkan ${it.length} dari ${tot} peserta. Batang kecil = Bab I sampai IV.</p>
  ${it.map(({m,g},i)=>{const s=sumStat(m.id),r=nToReview(m.id);return `<button class="prow" data-a="wsd" data-id="${m.id}"><span class="no num">${i+1}</span><span><b>${esc(m.n)}</b>${r?`<span class="nbadge">${r}</span>`:''}<small>${g.id}. ${esc(g.name)} · ${esc(m.pt)}</small></span>${mini(m.id)}<span class="num" style="font-weight:700">${s.sel}/${WS_SECS.length}</span></button>`}).join('')}
  ${tot>it.length?`<button class="btn more" data-a="moreis">Tampilkan ${Math.min(25,tot-it.length)} peserta lagi</button>`:''}`;
}
function panPk(){
  if(S.pkd){const g=GBY[S.pkd];if(isPan())S.db.setWant(['pk/'+g.id],true);
    return `<button class="btn sm pback" data-a="pkb">← Semua nagari</button><h3 style="margin:6px 0">Nagari ${g.id}, ${esc(g.name)}</h3>${pkMentorTab(g)}`}
  return `<div class="sumline"><button class="btn sm gold" data-a="exp" data-g="0">Unduh semua isian peserta dan proyek (Excel)</button></div><div class="ggrid">${D.groups.map(g=>{const sm=S.db&&S.db.get('sum/g'+g.id);const f=sm&&sm.s?sm.s:{};const sel=PK_SECS.filter(x=>f[x.id]&&f[x.id][2]).length;
    return `<button class="gc" data-a="pkd" data-g="${g.id}"><b>${g.id}. ${esc(g.name)}</b><span style="color:var(--abu)">${esc(g.mentor)}</span><span class="bar"><i style="width:${sel/PK_SECS.length*100}%"></i></span><span class="num">${sel} dari ${PK_SECS.length} bagian selesai</span></button>`}).join('')}</div>`;
}
async function loadAkun(){try{const j=await S.db.call('akun');S.akun=j.akun;render()}catch(e){if(!e.auth)toast('Gagal memuat akun: '+e.message)}}
/* ---------- ekspor isian ---------- */
function linkCell(u,t){return u?{f:'HYPERLINK("'+String(u).replace(/"/g,'""')+'","'+(t||'Buka').replace(/"/g,'""')+'")',v:t||'Buka'}:''}
function flatRows(secs,f,pre){
  const out=[];
  secs.forEach(sec=>{
    const bab=BAB_OF[sec.id];
    const put=(label,ans,file)=>{if((ans!=null&&String(ans).trim()!=='')||file)out.push([...pre,bab,sec.t,label,ans==null?'':String(ans),file||''])};
    sec.b.forEach(b=>{
      const k=fkey(sec.id,b);
      if(b.k==='t'||b.k==='a')put(b.l,f[k]);
      else if(b.k==='c'){const o=b.opts.find(x=>x[0]===f[k]);put(b.l,o?o[1]:'')}
      else if(b.k==='f'){const v=f[k],l=safeUrl(f[k+'.link']);if(v&&v.u)put(b.l,v.n||'Berkas',linkCell(v.u,'Buka berkas'));if(l)put(b.l+' (tautan)',l,linkCell(l,'Buka tautan'))}
      else if(b.k==='l'){const n=listN(b,f,k);for(let i=1;i<=n;i++)put(b.l+' '+i,f[k+'.'+i])}
      else if(b.k==='tb'){const rn=b.lab?b.lab.length:rowsN(b,f,k);for(let r=1;r<=rn;r++)b.cols.forEach(co=>put(b.l+' · '+(b.lab?b.lab[r-1]+' ('+r+')':(b.row||'Baris')+' '+r)+' · '+co.l,f[k+'.'+r+'.'+co.id]))}
      else if(b.k==='cards'){for(let i=1;i<=b.n;i++)b.fields.forEach(([id,l])=>put('Usulan solusi '+i+' · '+l,f[sec.id+'.'+b.id+'.'+i+'.'+id]))}
      else if(b.k==='mx'){for(let i=1;i<=5;i++){const t=skorTotal(f,i);const any=SKOR_VAR.some(([v])=>f['c3.mx.'+i+'.'+v]!=null);if(any)put('Skor solusi '+i+' ('+(f['c2.u.'+i+'.nama']||'tanpa nama')+')',SKOR_VAR.map(([v,n])=>n+' '+(f['c3.mx.'+i+'.'+v]==null?'-':f['c3.mx.'+i+'.'+v])).join(', ')+'; total '+(t==null?'-':t))}}
    });
  });
  return out;
}
function xlsxIsian(gid){
  const H1=['Nagari','Mentor','Nama peserta','Asal kampus','Bab I (dari 6)','Bab II (dari 2)','Bab III (dari 3)','Bab IV (dari 3)','Bagian selesai (dari 14)','Isian wajib terisi (%)','Disetujui mentor','Perlu revisi','Belum ditinjau','Terakhir diubah'];
  const rek=[H1],isi=[['Nagari','Nama peserta','Bab','Bagian','Isian','Jawaban','Berkas']],pro=[['Nagari','Bab','Bagian','Isian','Jawaban','Berkas']];
  D.groups.forEach(g=>{
    if(gid&&g.id!==gid)return;
    g.mentees.forEach(m=>{
      const f=docF('ws/'+m.id),r=docF('rv/'+m.id),d0=S.db&&S.db.get('ws/'+m.id);
      const cs=WS_BAB.map(c=>c.secs.filter(s=>Number(f['_st.'+s.id])).length);
      let d=0,n=0,ok=0,rev=0,bl=0;WS_SECS.forEach(s=>{const p=secProg(s,f);d+=p[0];n+=p[1];const st=Number(f['_st.'+s.id])||0,x=r[s.id];if(x&&x.s==='ok'&&(!st||st<=x.at))ok++;if(x&&x.s==='rev'&&(!st||st<=x.at))rev++;if(st&&(!x||(x.at||0)<st))bl++});
      rek.push([`${g.id}. ${g.name}`,g.mentor,m.n,m.pt,...cs,cs.reduce((a,b)=>a+b,0),Math.round(n?d/n*100:0),ok,rev,bl,d0&&d0.at?new Date(d0.at).toLocaleString('id-ID'):'']);
      flatRows(WS_SECS,f,[`${g.id}. ${g.name}`,m.n]).forEach(x=>isi.push(x));
    });
    flatRows(PK_SECS,docF('pk/'+g.id),[`${g.id}. ${g.name}`]).forEach(x=>pro.push(x));
  });
  const defs=[
    {n:'Rekap peserta',rows:rek,w:[20,26,34,38,11,11,11,11,14,14,12,11,12,20],freeze:[3,1],filter:1,st:(r,c,v)=>r===0?1:c<4?0:typeof v==='number'?8:3},
    {n:'Isian peserta',rows:isi,w:[20,32,16,30,46,80,16],freeze:[2,1],filter:1,st:(r,c,v)=>r===0?1:c===5?4:c===6?3:c<4?0:4},
    {n:'Isian proyek nagari',rows:pro,w:[20,16,30,46,80,16],freeze:[1,1],filter:1,st:(r,c,v)=>r===0?1:c===4?4:c===5?3:c<3?0:4}];
  return xlsxN(defs);
}
async function exportIsian(gid){
  toast('Mengambil data terbaru...');
  try{
    if(isPan()){
      if(gid){S.db.setWant(GBY[gid].mentees.map(m=>'ws/'+m.id).concat(['pk/'+gid]))}else S.db.setWant(['ws/','pk/']);
    }
    await S.db.syncNow();
    const nm=gid?'Isian_Forum_Surau_Nagari_'+gid+'_'+GBY[gid].name.replace(/\W+/g,'_'):'Isian_Forum_Surau_semua_nagari';
    saveBlob(nm+'.xlsx',xlsxIsian(gid));toast('File Excel diunduh');
  }catch(e){console.error(e);toast('Gagal membuat file: '+(e.message||e))}
}

/* ---------- tinjauan mentor ---------- */
async function setReview(rvkey,sid,v){
  const note=(document.getElementById('rvn')||{}).value||'';
  try{
    if(v==='clear')await S.db.patchNow(rvkey,{[sid]:null});
    else{
      if(v==='rev'&&!note.trim()){toast('Tulis catatan singkat supaya peserta tahu apa yang perlu diperbaiki');return}
      await S.db.patchNow(rvkey,{[sid]:{s:v,n:note.trim()}});
    }
    toast(v==='ok'?'Bagian disetujui':v==='rev'?'Permintaan revisi terkirim':v==='clear'?'Tinjauan dihapus':'Catatan tersimpan');render();
  }catch(e){if(!e.auth)toast('Gagal menyimpan: '+e.message)}
}

/* ---------- PIN ---------- */
function pesanPin(nama,pin){return `Halo ${nama}, PIN Forum Surau SLS kamu yang baru: ${pin.slice(0,4)}-${pin.slice(4)}. Buka ${location.origin+location.pathname}, pilih peran, cari namamu, lalu masukkan PIN. Jangan dibagikan ke siapa pun.`}
function chPinModal(){
  modal(`<h2>Ganti PIN</h2><p>PIN baru minimal 8 huruf atau angka. Setelah diganti, perangkat lain harus masuk ulang.</p>
  <label class="pinl">PIN lama<input id="cp0" type="password" autocomplete="off" style="letter-spacing:.1em;font-size:1.1rem"></label>
  <label class="pinl">PIN baru<input id="cp1" type="password" autocomplete="off" style="letter-spacing:.1em;font-size:1.1rem"></label>
  <label class="pinl">Ulangi PIN baru<input id="cp2" type="password" autocomplete="off" style="letter-spacing:.1em;font-size:1.1rem"></label>
  <p class="pinerr" id="cperr" role="alert"></p><div class="sumline"><button class="btn fill" data-a="dochpin">Simpan PIN baru</button><button class="btn" data-a="closemodal">Batal</button></div>`);
}
async function doChPin(){
  const v=id=>document.getElementById(id).value,err=document.getElementById('cperr');
  if(v('cp1')!==v('cp2')){err.textContent='PIN baru dan ulangannya berbeda.';return}
  try{const j=await S.db.call('chpin',{lama:v('cp0'),baru:v('cp1')});S.auth.token=j.token;S.db.setToken(j.token);ls('sls_auth',JSON.stringify(S.auth));modal('');toast('PIN diganti')}
  catch(e){if(!e.auth)err.textContent=e.message}
}

/* ---------- panduan Si Gonjong untuk portal ---------- */
function portalHelp(){
  if(S.guide)return null;
  if(LOGIN()){return{say:S.lg==='peserta'?'Salamaik datang! Ketik namamu, ketuk, lalu masukkan PIN dari panitia.':S.lg==='mentor'?'Uda dan Uni Mentor, ketuk nama di daftar nagari, lalu masukkan PIN dari panitia.':'Panitia, pilih akunmu lalu masukkan PIN. Satu akun untuk satu orang.'}}
  if(S.role==='peserta'){
    if(S.pt==='ws'){
      if(S.po&&S.po.startsWith('ws:')){const s=SECW[S.po.slice(3)];if(s)return{say:s.t+'. '+(s.tip||'')+' Isianmu tersimpan sendiri. Kalau semua kotak wajib terisi, tekan Tandai selesai.'}}
      return{say:'Worksheet punya empat bab. Ketuk satu bagian untuk membukanya. Isianmu tersimpan sendiri, dan mentormu bisa membacanya.'};
    }
    if(S.pt==='pk'){
      if(S.po&&S.po.startsWith('pk:')){const s=SECP[S.po.slice(3)];if(s)return{say:s.t+'. '+(s.tip||'')}}
      return{say:'Proyek nagari dikerjakan bersama anggota nagarimu. Bagi tugas per bagian, karena kalau dua orang menulis di kotak yang sama, yang terakhir menyimpan yang dipakai.'};
    }
    return{say:'Di sini catatan dari mentormu muncul. Bagian bertanda Perlu revisi sebaiknya diperbaiki dulu, lalu tandai selesai lagi.'};
  }
  if(SHARED()&&S.auth&&S.auth.role!=='peserta'){
    if(S.who==='PANITIA'&&!S.gid){const m={isian:'Pantau siapa yang sudah mengisi worksheet. Ketuk nama untuk membaca isiannya, atau unduh semuanya sebagai Excel.',pkall:'Proyek tiap nagari. Ketuk satu nagari untuk membaca dan meninjau.',akun:'Reset PIN peserta yang lupa. PIN baru tampil sekali, jadi langsung salin dan kirim.'};if(m[S.pan])return{say:m[S.pan]}}
    if(S.gid&&S.tab==='wsm')return{say:'Di sini Uda dan Uni membaca isian worksheet peserta. Buka satu nama, lalu setujui bagian yang sudah baik atau minta revisi dengan catatan singkat.'};
    if(S.gid&&S.tab==='pkm')return{say:'Ini proyek kelompok nagari. Tinjau tiap bagian, lalu setujui atau minta revisi.'};
  }
  return null;
}

/* ---------- penanganan klik ---------- */
function openSec(sid){
  S.po=S.po===sid?null:sid;render();
  if(S.po){const [k,id]=S.po.split(':');const el=document.getElementById('sec-'+k+'-'+id);if(el)el.scrollIntoView({block:'start'})}
}
function portalClick(e,b){
  const a=b.dataset.a;
  switch(a){
    case 'lgtab':S.lg=b.dataset.v;S.lq='';S.lgn='';render();return true;
    case 'lgpick':{const r=b.dataset.r,id=b.dataset.id;if(r==='peserta'){const x=BY[id];askPin('peserta',id,x.m.n,'Nagari '+x.g.id+' '+x.g.name)}else askPin('panitia',id,panNama(id));return true}
    case 'dologin':doLogin();return true;
    case 'pt':S.pt=b.dataset.k;S.po=null;render();return true;
    case 'pf-open':openSec(b.dataset.s);return true;
    case 'pf-goto':S.pt=b.dataset.kind;S.po=b.dataset.kind+':'+b.dataset.s;render();{const el=document.getElementById('sec-'+b.dataset.kind+'-'+b.dataset.s);if(el)el.scrollIntoView({block:'start'})}return true;
    case 'pf-ch':{const cur=docF(b.dataset.doc)[b.dataset.f];S.db.setField(b.dataset.doc,b.dataset.f,cur===b.dataset.v?null:b.dataset.v);render();return true}
    case 'pf-add':S.db.setField(b.dataset.doc,b.dataset.f,b.dataset.v);render();return true;
    case 'pf-done':{
      const doc=b.dataset.doc,k='_st.'+b.dataset.s,cur=Number(docF(doc)[k])||0;
      S.db.setField(doc,k,cur?null:String(Date.now()));S.db.flush(doc);render();
      if(!cur){try{burst(e.clientX,e.clientY,34);say('Alah salasai! Rancak bana.');hop()}catch(_){}toast('Bagian ditandai selesai')}
      return true}
    case 'pf-unfile':{S.db.unfile(b.dataset.doc,b.dataset.f).then(()=>{S.db.setField(b.dataset.doc,'_u',Date.now());refreshSlot(b.dataset.doc+'|'+b.dataset.f);toast('Berkas dihapus')}).catch(er=>{if(!er.auth)toast('Gagal menghapus: '+er.message)});return true}
    case 'pf-tip':{const [k,id]=b.dataset.s.split(':');const s=(k==='ws'?SECW:SECP)[id];if(s){const ok=speak(s.t+'. '+s.tip);if(ok)toast('Si Gonjong membacakan petunjuk')}return true}
    case 'rv-set':setReview(b.dataset.k,b.dataset.s,b.dataset.v);return true;
    case 'wsd':S.dpid=b.dataset.id;S.po=null;render();window.scrollTo(0,0);return true;
    case 'wsb':S.dpid=null;S.po=null;render();return true;
    case 'pkd':S.pkd=+b.dataset.g;S.po=null;render();window.scrollTo(0,0);return true;
    case 'pkb':S.pkd=null;S.po=null;render();return true;
    case 'moreis':S.il+=25;render();return true;
    case 'exp':exportIsian(+b.dataset.g);return true;
    case 'akreset':{const x=(S.akun||[]).find(z=>z.role===b.dataset.r&&z.id===b.dataset.id);if(!x)return true;S.rsx=x;modal(`<h2>Reset PIN?</h2><p><b>${esc(x.nama)}</b> (${esc(x.role)}${x.gid?', nagari '+x.gid:''}) akan mendapat PIN baru. PIN lama dan semua sesi yang sedang terbuka langsung tidak berlaku.</p><div class="sumline"><button class="btn fill" data-a="akdo">Ya, reset PIN</button><button class="btn" data-a="closemodal">Batal</button></div>`);return true}
    case 'akdo':{const x=S.rsx;if(!x)return true;S.db.call('reset',{role:x.role,id:x.id}).then(j=>{S.rsx={...x,pin:j.pin};modal(`<h2>PIN baru untuk ${esc(x.nama)}</h2><div class="pinbig">${j.pin.slice(0,4)}-${j.pin.slice(4)}</div><p>PIN ini hanya tampil sekarang. Kirim lewat chat pribadi, bukan grup.</p><div class="sumline"><button class="btn gold" data-a="akcopy">Salin pesan siap kirim</button><button class="btn" data-a="closemodal">Selesai</button></div>`);S.akun=null}).catch(er=>{if(!er.auth)toast('Gagal reset: '+er.message)});return true}
    case 'akcopy':copyText(pesanPin(S.rsx.nama,S.rsx.pin),'Pesan tersalin');return true;
    case 'chpin':chPinModal();return true;
    case 'dochpin':doChPin();return true;
  }
  return false;
}
document.addEventListener('input',e=>{
  const t=e.target;if(!t||!t.dataset)return;
  if(t.dataset.f&&t.dataset.doc&&S.db){S.db.setField(t.dataset.doc,t.dataset.f,t.value);refreshProg(t.dataset.doc);presTouch(t.dataset.doc,t.dataset.f);return}
  const keep=(id,key)=>{S[key]=t.value;const p=t.selectionStart;render();const n=document.getElementById(id);if(n){n.focus();try{n.setSelectionRange(p,p)}catch(_){}}};
  if(t.id==='lq')keep('lq','lq');else if(t.id==='iq')keep('iq','iq');;
});
document.addEventListener('change',e=>{
  const t=e.target;if(!t)return;
  if(t.dataset&&t.dataset.up){doUpload(t);return}
  if(t.id==='lgn'){S.lgn=t.value;render()}else if(t.id==='ig'){S.ig=t.value;render()}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='pinin'){e.preventDefault();doLogin()}});
