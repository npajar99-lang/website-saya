/* ================= v14: presensi peserta (awal dan akhir forum) dan pembaca bacaan ================= */

const $v=id=>document.getElementById(id);
/* ---------- presensi ---------- */
const PRS_DEF=(()=>{const a=[];[0,1,2,3].forEach(n=>{a.push({id:'f'+n+'a',t:'Forum '+n+', awal',fm:n,jn:'awal',mulai:'',akhir:'',aktif:0});a.push({id:'f'+n+'z',t:'Forum '+n+', akhir',fm:n,jn:'akhir',mulai:'',akhir:'',aktif:0})});return a})();
const PR={busy:0,kode:{},msg:'',men:{},g:0,lim:25,add:'',opening:0};
function prsList(){const d=S.db&&S.db.get('config/prs');return d&&Array.isArray(d.sesi)?d.sesi:[]}
function prsNowStr(){const w=wibNow();return w.tgl+'T'+w.jam}
function prsJam(s){return String(s||'').slice(11,16).replace(':','.')}
function prsTgl(s){return s?tglId(String(s).slice(0,10)):''}
/* belum: belum pernah dibuka. jadwal: dibuka tapi belum waktunya. buka: sedang berlangsung. selesai: sudah lewat atau ditutup panitia */
function prsState(s){
  if(!s.aktif)return s.mulai?'selesai':'belum';
  const n=prsNowStr();
  if(s.akhir&&n>s.akhir)return 'selesai';
  if(s.mulai&&n<s.mulai)return 'jadwal';
  return 'buka';
}
function prsH(pid){const d=S.db&&S.db.get('prs/'+pid);return d&&d.h&&typeof d.h==='object'?d.h:{}}
function prsClock(t){const d=new Date(+t+7*36e5);return p2(d.getUTCHours())+'.'+p2(d.getUTCMinutes())}
function prsDibuka(L){return L.filter(s=>s.mulai)}
function prsStChip(s){
  const x=prsState(s);
  return x==='buka'?'<span class="chip ok">Berlangsung</span>':x==='jadwal'?'<span class="chip warn">Segera dibuka</span>':x==='selesai'?'<span class="chip">Ditutup</span>':'<span class="chip">Belum dibuka</span>';
}
/* kartu di atas halaman peserta: muncul hanya ketika ada presensi berlangsung */
function prsCard(pid){
  if(!SHARED())return '';
  const L=prsList().filter(s=>{const x=prsState(s);return x==='buka'||x==='jadwal'});
  if(!L.length)return '';
  const h=prsH(pid);
  return L.map(s=>{
    const x=prsState(s),done=h[s.id];
    if(x==='jadwal')return `<section class="prcard soon"><div><b>${esc(s.t)}</b><p>Presensi dibuka pukul ${prsJam(s.mulai)} WIB.</p></div></section>`;
    if(done)return `<section class="prcard done"><div><b>${esc(s.t)}: hadir tercatat</b><p>Pukul ${prsClock(done)} WIB. Barakallahu fiik.</p></div></section>`;
    return `<section class="prcard live" aria-live="polite"><div class="prb"><b>Presensi ${esc(s.t)} sedang dibuka</b><p>Ditutup pukul ${prsJam(s.akhir)} WIB. Tekan tombol ini selagi Zoom berlangsung.</p>
      ${s.kd?`<label class="prkode">Kode dari panitia<input id="pre-k-${esc(s.id)}" data-in="prkode" data-id="${esc(s.id)}" value="${esc(PR.kode[s.id]||'')}" maxlength="12" autocomplete="off" autocapitalize="characters" placeholder="Disebutkan di Zoom"></label>`:''}
      <button class="btn fill big" data-a="pre-do" data-id="${esc(s.id)}" ${PR.busy?'disabled':''}>${PR.busy===s.id?'Mencatat...':'Saya hadir'}</button>
      ${PR.msg&&PR.mid===s.id?`<p class="pnote" role="alert">${esc(PR.msg)}</p>`:''}</div></section>`;
  }).join('');
}
async function prsDo(id){
  if(PR.busy)return;
  PR.busy=id;PR.msg='';PR.mid=id;render();
  try{
    const j=await S.db.call('hadir',{id,kode:(PR.kode[id]||'').trim()});
    injectDoc('prs/'+pidNow(),j.value,j.at);
    toast('Presensi tercatat');try{sxTone(660,.12,'sine',.12);sxTone(880,.2,'sine',.12,.12)}catch(_){}
    PR.msg='';
  }catch(e){PR.msg=(e&&e.message)||'Presensi gagal. Coba lagi'}
  PR.busy=0;render();
}
function presensiTab(pid){
  if(!SHARED())return '<p class="lgnote">Presensi hanya tersedia saat tersambung ke server.</p>';
  const L=prsList(),h=prsH(pid),dib=prsDibuka(L),n=dib.filter(s=>h[s.id]).length;
  if(!L.length)return '<p class="lgnote">Panitia belum menyiapkan sesi presensi. Presensi dibuka panitia saat forum di Zoom berlangsung, awal dan akhir.</p>';
  const rows=L.map(s=>{
    const x=prsState(s),dn=h[s.id];
    const stt=dn?`<span class="chip ok">Hadir ${prsClock(dn)}</span>`:x==='buka'?'<span class="chip warn">Buka sekarang</span>':x==='selesai'?'<span class="chip bad">Tidak tercatat</span>':'<span class="chip">Belum dibuka</span>';
    return `<div class="prli ${dn?'ok':''}"><div><b>${esc(s.t)}</b><small>${s.mulai?esc(prsTgl(s.mulai))+', '+prsJam(s.mulai)+' sampai '+prsJam(s.akhir)+' WIB':'Menunggu panitia'}</small></div>${stt}</div>`;
  }).join('');
  return `<div class="prsum"><div class="ringbig">${ringSvg(dib.length?n/dib.length:0)}</div><div><b class="num">${n} dari ${dib.length}</b><p class="hint" style="margin:0">presensi yang sudah dibuka panitia kamu hadiri</p></div></div>
  <p class="hint">Presensi ini kamu isi sendiri saat panitia mengumumkannya di Zoom, di awal dan di akhir tiap forum. Ini terpisah dari absen mentor di fasiltime. Bila tombol tidak muncul padahal presensi sudah dibuka, tarik layar ke bawah atau tunggu beberapa detik, lalu hubungi panitia.</p>${rows}`;
}

/* mentor: rekap presensi nagarinya */
function prsRekapTable(groups,adm){
  const L=prsList(),dib=adm?L:prsDibuka(L);
  if(!dib.length)return '<p class="lgnote">Belum ada sesi presensi.</p>';
  const rows=[];groups.forEach(g=>g.mentees.forEach(m=>rows.push({g,m,h:prsH(m.id)})));
  const tot=dib.map(s=>rows.filter(r=>r.h[s.id]).length);
  const sh=adm?rows.slice(0,PR.lim):rows;
  return `<div class="tscroll"><table><thead><tr><th>No</th>${groups.length>1?'<th>Nagari</th>':''}<th>Nama</th>${dib.map(s=>`<th title="${esc(s.t)}">${esc(s.t.replace('Forum ','F').replace(', awal',' awal').replace(', akhir',' akhir'))}</th>`).join('')}<th>Hadir</th></tr></thead><tbody>
  <tr class="tot"><td></td>${groups.length>1?'<td></td>':''}<td><b>Jumlah hadir</b></td>${tot.map(v=>`<td class="num"><b>${v}</b>/${rows.length}</td>`).join('')}<td></td></tr>
  ${sh.map((r,i)=>{const c=dib.filter(s=>r.h[s.id]).length;return `<tr><td class="num">${i+1}</td>${groups.length>1?`<td>${r.g.id}. ${esc(r.g.name)}</td>`:''}<td class="nmc"><b>${esc(r.m.n)}</b></td>${dib.map(s=>{const v=r.h[s.id];return adm?`<td><button class="prcell ${v?'on':''}" data-a="pre-tog" data-p="${r.m.id}" data-id="${esc(s.id)}" aria-label="${esc(s.t)}: ${v?'hadir, ketuk untuk menghapus':'belum hadir, ketuk untuk menandai hadir'}">${v?prsClock(v):'-'}</button></td>`:`<td class="num">${v?'<span class="prck">✓</span> '+prsClock(v):'<span style="color:var(--abu)">-</span>'}</td>`}).join('')}<td class="num">${c}/${dib.length}</td></tr>`}).join('')}</tbody></table></div>
  ${adm&&rows.length>sh.length?`<button class="btn more" data-a="pre-more">Tampilkan ${Math.min(25,rows.length-sh.length)} peserta lagi</button>`:''}`;
}
function prsMentor(g){
  if(!SHARED())return '<p class="lgnote">Rekap presensi muncul saat tersambung ke server.</p>';
  return `<p class="hint">Presensi diisi sendiri oleh peserta pada awal dan akhir forum, jadi ini bahan pembanding untuk absen fasiltime yang kamu isi di tab Absen. Peserta yang kosong di sini mungkin kendala sinyal, silakan tanyakan dulu.</p>${prsRekapTable([g],false)}`;
}

/* panitia: atur sesi, buka dan tutup, rekap */
function prsAdmin(){
  const L=prsList(),sec=(S.db.get('sec/prs')||{}).kode||{};
  if(!L.length)return `<p class="hint">Sesi presensi belum dibuat. Tombol di bawah membuat 8 sesi bawaan: awal dan akhir untuk Forum 0 sampai 3. Nanti tiap sesi dibuka manual saat forum berlangsung di Zoom.</p><button class="btn fill" data-a="pre-init">Buat 8 sesi bawaan</button>`;
  const rows=L.map(s=>{
    const x=prsState(s),n=D.groups.reduce((a,g)=>a+g.mentees.filter(m=>prsH(m.id)[s.id]).length,0),all=D.groups.reduce((a,g)=>a+g.mentees.length,0);
    return `<div class="prrow ${x==='buka'?'live':''}"><div class="prt"><b>${esc(s.t)}</b> ${prsStChip(s)}<small>${s.mulai?esc(prsTgl(s.mulai))+', '+prsJam(s.mulai)+' sampai '+prsJam(s.akhir)+' WIB':'Belum pernah dibuka'}</small><small>Hadir <b>${n}</b> dari ${all}</small></div>
    <div class="prc"><label>Dibuka (menit)<input type="number" id="pre-m-${esc(s.id)}" min="1" max="240" value="${PR.men[s.id]||15}" data-in="prmen" data-id="${esc(s.id)}"></label>
    <label>Kode (opsional)<input id="pre-c-${esc(s.id)}" value="${esc(sec[s.id]||'')}" maxlength="12" placeholder="tanpa kode" autocomplete="off"></label>
    <button class="btn fill" data-a="pre-buka" data-id="${esc(s.id)}" ${PR.opening?'disabled':''}>${x==='buka'?'Mulai ulang rentang':'Buka sekarang'}</button>
    ${s.aktif?`<button class="btn" data-a="pre-tutup" data-id="${esc(s.id)}">Tutup</button>`:''}</div></div>`;
  }).join('');
  const sel=PR.g?[GBY[PR.g]]:D.groups;
  return `<p class="hint">Rentang waktu dihitung dari jam server (WIB) saat tombol Buka ditekan, jadi tidak bergantung jam HP siapa pun. Umumkan di Zoom, tekan Buka, dan peserta bisa menekan Saya hadir sampai rentang habis. Kode opsional: sebutkan lisan di Zoom supaya yang tidak ikut Zoom tidak bisa presensi.</p>
  ${rows}
  <div class="sumline"><button class="btn" data-a="pre-xl">Unduh rekap presensi (Excel)</button><label>Nagari <select id="pre-g" aria-label="Pilih nagari"><option value="0">Semua nagari</option>${D.groups.map(g=>`<option value="${g.id}" ${PR.g===g.id?'selected':''}>${g.id}. ${esc(g.name)}</option>`).join('')}</select></label></div>
  <p class="hint">Ketuk sel waktu untuk menghapus tanda hadir, atau ketuk sel kosong untuk menandai hadir secara manual bila peserta bermasalah sinyal dan sudah dikonfirmasi mentor.</p>
  ${prsRekapTable(sel,true)}`;
}
async function prsInit(){
  try{await S.db.doc('config/prs').set({sesi:PRS_DEF});toast('Sesi presensi dibuat');render()}catch(e){toast('Gagal: '+(e.message||e))}
}
async function prsBuka(id){
  if(PR.opening)return;
  const m=Math.max(1,Math.min(240,Math.floor(+($v('pre-m-'+id)||{}).value||15))),kode=(($v('pre-c-'+id)||{}).value||'').trim().toUpperCase();
  PR.men[id]=m;PR.opening=1;render();
  try{
    const sec=(S.db.get('sec/prs')||{}).kode||{};
    if((sec[id]||'')!==kode){const nk=Object.assign({},sec);if(kode)nk[id]=kode;else delete nk[id];await S.db.doc('sec/prs').set({kode:nk})}
    const cfg=JSON.parse(JSON.stringify(S.db.get('config/prs')||{sesi:PRS_DEF})),s=cfg.sesi.find(x=>x.id===id);
    if(s&&(!!s.kd)!==!!kode){s.kd=kode?1:0;await S.db.doc('config/prs').set(cfg)}
    const j=await S.db.call('prsbuka',{id,menit:m});
    injectDoc('config/prs',j.value,j.at);toast('Presensi dibuka '+m+' menit');
  }catch(e){toast('Gagal membuka: '+((e&&e.message)||e))}
  PR.opening=0;render();
}
async function prsTutup(id){
  try{const j=await S.db.call('prstutup',{id});injectDoc('config/prs',j.value,j.at);toast('Presensi ditutup')}catch(e){toast('Gagal menutup: '+((e&&e.message)||e))}
  render();
}
async function prsToggle(pid,id){
  const cur=prsH(pid),h=Object.assign({},cur);
  if(h[id])delete h[id];else h[id]=Date.now();
  try{await S.db.doc('prs/'+pid).set({h,by:'panitia'});render()}catch(e){toast('Gagal: '+((e&&e.message)||e))}
}
function prsXlsx(){
  const L=prsList(),dib=L,H=['Nagari','Nama peserta','Perguruan Tinggi',...dib.map(s=>s.t),'Jumlah hadir','Dari sesi yang dibuka'];
  const rows=[H];
  D.groups.forEach(g=>g.mentees.forEach(m=>{const h=prsH(m.id),op=L.filter(s=>s.mulai);rows.push([`${g.id}. ${g.name}`,m.n,m.pt,...dib.map(s=>h[s.id]?prsClock(h[s.id]).replace('.',':'):''),dib.filter(s=>h[s.id]).length,op.length])}));
  const ring=[['Sesi','Dibuka','Rentang','Hadir','Dari']];
  const all=D.groups.reduce((a,g)=>a+g.mentees.length,0);
  L.forEach(s=>ring.push([s.t,s.mulai?prsTgl(s.mulai):'Belum dibuka',s.mulai?prsJam(s.mulai)+' - '+prsJam(s.akhir)+' WIB':'',D.groups.reduce((a,g)=>a+g.mentees.filter(m=>prsH(m.id)[s.id]).length,0),all]));
  return xlsxN([{n:'Presensi peserta',rows,w:[20,34,44,...dib.map(()=>13),12,14],freeze:[1,2],filter:1,st:(r,c,v)=>r===0?1:typeof v==='number'?8:0},{n:'Ringkasan sesi',rows:ring,w:[20,22,22,10,10],freeze:[1,1],st:(r,c,v)=>r===0?1:typeof v==='number'?8:0}]);
}
async function prsExport(){toast('Mengambil data terbaru...');try{await S.db.syncNow();saveBlob('Rekap_Presensi_Peserta.xlsx',prsXlsx());toast('File Excel diunduh')}catch(e){console.error(e);toast('Gagal membuat file: '+(e.message||e))}}

/* ---------- bacaan ---------- */
const BC={tok:'',items:null,load:0,err:'',open:null,p:1};
async function bcLoad(){
  if(BC.items||BC.load||!SHARED())return;
  BC.load=1;
  try{const j=await S.db.call('bacaan',{});BC.tok=j.bacaan.tok;BC.items=j.bacaan.items;BC.err=''}catch(e){BC.err=(e&&e.message)||'Daftar bacaan belum termuat'}
  BC.load=0;render();
}
const bcSrc=(it,n)=>'bc/'+BC.tok+'/'+it.id+'/'+p2(n)+'.webp';
function bacaanTab(){
  if(!SHARED())return '<p class="lgnote">Bacaan tersedia setelah masuk dengan PIN.</p>';
  bcLoad();
  if(BC.err)return `<p class="lgnote">${esc(BC.err)}</p><button class="btn" data-a="bac-retry">Muat ulang</button>`;
  if(!BC.items)return '<p class="lgnote">Memuat daftar bacaan...</p>';
  if(BC.open)return bcReader();
  const grp={};BC.items.forEach(it=>(grp[it.k]=grp[it.k]||[]).push(it));
  return `<p class="hint">Materi ini bahan bacaan untuk dipelajari sebelum dan sesudah forum. Halaman dibuka sebagai gambar supaya ringan di HP. Terakhir dibaca tersimpan di HP ini.</p>`+Object.keys(grp).map(k=>`<h3 class="sec-t">${esc(k)}</h3><div class="bcgrid">${grp[k].map(it=>{const last=+lsGet('sls_bc_'+it.id)||0;return `<button class="bccard" data-a="bac-open" data-id="${esc(it.id)}"><span class="bcth" style="aspect-ratio:${it.w}/${it.h}"><img loading="lazy" decoding="async" src="${bcSrc(it,1)}" alt="" width="${it.w}" height="${it.h}"></span><span class="bct">${esc(it.t)}</span><small>${it.n} halaman${last>1?' · terakhir hal. '+last:''}</small></button>`}).join('')}</div>`).join('');
}
function bcReader(){
  const it=BC.items.find(x=>x.id===BC.open);if(!it){BC.open=null;return ''}
  const n=Math.max(1,Math.min(it.n,BC.p));
  return `<div class="bcr"><div class="bcbar"><button class="btn sm" data-a="bac-back">Daftar bacaan</button><b>${esc(it.t)}</b><span class="num">${n} / ${it.n}</span></div>
  <div class="bcimgw" id="bcimgw"><img id="bcimg" src="${bcSrc(it,n)}" alt="${esc(it.t)}, halaman ${n} dari ${it.n}" width="${it.w}" height="${it.h}" draggable="false"></div>
  <div class="bcnav"><button class="btn" data-a="bac-prev" ${n<=1?'disabled':''} aria-label="Halaman sebelumnya">‹ Sebelumnya</button><input type="range" min="1" max="${it.n}" value="${n}" id="bcrange" aria-label="Pilih halaman"><button class="btn fill" data-a="bac-next" ${n>=it.n?'disabled':''} aria-label="Halaman berikutnya">Berikutnya ›</button></div>
  <p class="hint" style="text-align:center">Geser ke kiri atau kanan, atau pakai tombol panah di keyboard. <a href="${bcSrc(it,n)}" target="_blank" rel="noopener">Buka gambar penuh</a></p></div>`;
}
function bcGo(n){
  const it=BC.items&&BC.items.find(x=>x.id===BC.open);if(!it)return;
  BC.p=Math.max(1,Math.min(it.n,n));lsSet('sls_bc_'+it.id,String(BC.p));
  const im=$v('bcimg');
  if(im){ // ganti halaman tanpa membangun ulang seluruh layar
    im.src=bcSrc(it,BC.p);im.alt=it.t+', halaman '+BC.p+' dari '+it.n;
    const bar=document.querySelector('.bcbar .num');if(bar)bar.textContent=BC.p+' / '+it.n;
    const r=$v('bcrange');if(r)r.value=BC.p;
    const pv=document.querySelector('[data-a="bac-prev"]'),nx=document.querySelector('[data-a="bac-next"]');if(pv)pv.disabled=BC.p<=1;if(nx)nx.disabled=BC.p>=it.n;
    [1,2].forEach(d=>{if(BC.p+d<=it.n){const pi=new Image();pi.src=bcSrc(it,BC.p+d)}});
  }else render();
}
document.addEventListener('keydown',e=>{
  if(!BC.open||!document.getElementById('bcimg'))return;
  if(/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')&&document.activeElement.id!=='bcrange')return;
  if(e.key==='ArrowRight'){bcGo(BC.p+1);e.preventDefault()}else if(e.key==='ArrowLeft'){bcGo(BC.p-1);e.preventDefault()}
});
let _bcX=null;
document.addEventListener('touchstart',e=>{_bcX=e.target.closest&&e.target.closest('#bcimgw')?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});
document.addEventListener('touchend',e=>{
  if(!_bcX)return;const t=e.changedTouches[0],dx=t.clientX-_bcX.x,dy=t.clientY-_bcX.y;_bcX=null;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)bcGo(BC.p+(dx<0?1:-1));
},{passive:true});
document.addEventListener('input',e=>{
  const t=e.target;if(!t||!t.id)return;
  if(t.id==='bcrange')bcGo(+t.value);
  else if(t.dataset&&t.dataset.in==='prkode')PR.kode[t.dataset.id]=t.value.toUpperCase();
  else if(t.dataset&&t.dataset.in==='prmen')PR.men[t.dataset.id]=+t.value;
});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='pre-g'){PR.g=+t.value;PR.lim=25;render()}});

/* ---------- klik ---------- */
function v14Click(e,b){
  const a=b.dataset.a;
  if(!/^(pre|bac)-/.test(a))return false;
  switch(a){
    case 'pre-do':prsDo(b.dataset.id);return true;
    case 'pre-init':prsInit();return true;
    case 'pre-buka':prsBuka(b.dataset.id);return true;
    case 'pre-tutup':prsTutup(b.dataset.id);return true;
    case 'pre-tog':prsToggle(b.dataset.p,b.dataset.id);return true;
    case 'pre-more':PR.lim+=25;render();return true;
    case 'pre-xl':prsExport();return true;
    case 'bac-open':{const it=(BC.items||[]).find(x=>x.id===b.dataset.id);if(!it)return true;BC.open=it.id;BC.p=Math.max(1,Math.min(it.n,+lsGet('sls_bc_'+it.id)||1));render();window.scrollTo(0,0);return true}
    case 'bac-back':BC.open=null;render();return true;
    case 'bac-prev':bcGo(BC.p-1);return true;
    case 'bac-next':bcGo(BC.p+1);return true;
    case 'bac-retry':BC.err='';BC.items=null;bcLoad();render();return true;
  }
  return false;
}

/* ---------- proyek nagari: kerja bareng ---------- */
/* Selama peserta membuka tab Proyek nagari, sinkron diperapat (3,5 detik). Isian yang sedang tidak diedit sendiri ikut berubah di tempat,
   termasuk di kotak yang sedang aktif, dan terlihat siapa saja yang sedang mengisi. Penyimpanan per kotak (patch), jadi dua orang yang
   mengisi kotak berbeda tidak saling menimpa. Dua orang mengetik di kotak yang SAMA: yang menyimpan terakhir yang dipakai. */
const PKL={fast:0,last:0};
function collabTune(){
  if(!S.db||!S.auth||!S.db.setEvery)return;
  const fast=S.role==='peserta'&&S.pt==='pk'&&!S.guide;
  const want=fast?3500:(S.role==='peserta'?15000:9000);
  if(S.db.getEvery()!==want)S.db.setEvery(want);
}
function liveFields(){
  if(!S.db)return;
  document.querySelectorAll('#app [data-doc][data-f]').forEach(el=>{
    if(!/^(INPUT|TEXTAREA)$/.test(el.tagName)||el.type==='checkbox'||el.type==='radio'||el.type==='file')return;
    const doc=el.dataset.doc,f=el.dataset.f;
    if(S.db.isDirty(doc,f))return;
    const rv=docF(doc)[f],want=rv==null?'':String(rv);
    if(el.value===want)return;
    const act=document.activeElement===el,s=act?el.selectionStart:0,e=act?el.selectionEnd:0,ol=el.value.length;
    el.value=want;
    if(act){try{const d=want.length-ol;el.setSelectionRange(Math.max(0,Math.min(want.length,s+(s>=ol?d:0))),Math.max(0,Math.min(want.length,e+(e>=ol?d:0))))}catch(_){}}
    try{refreshProg(doc)}catch(_){}
  });
  markPresence();
}
function presTouch(doc,f){
  if(!/^pk\//.test(doc)||!S.auth)return;
  const n=Date.now();if(n-PKL.last<5000)return;PKL.last=n;
  S.db.setField(doc,'_pr.'+S.auth.id,n+'|'+f);
}
function pkOthers(){
  if(!S.auth||S.auth.role!=='peserta')return [];
  const f=docF('pk/'+S.auth.gid),out=[],now=Date.now();
  Object.keys(f).forEach(k=>{
    if(k.indexOf('_pr.')!==0)return;const id=k.slice(4);if(id===S.auth.id)return;
    const p=String(f[k]).split('|'),t=+p[0];if(!t||now-t>14000)return;
    const m=BY[id];out.push({id,n:m?m.m.n.split(' ')[0]:'Teman',f:p.slice(1).join('|'),t});
  });
  return out;
}
function pkLiveBar(){return `<div class="pklive" id="pklive" aria-live="polite">${pkLiveHtml()}</div>`}
function pkLiveHtml(){
  const o=pkOthers();
  if(!o.length)return '<span class="dot off"></span> Isian proyek tersinkron otomatis tiap beberapa detik. Teman sekelompok yang sedang mengisi akan terlihat di sini.';
  return '<span class="dot"></span> <b>'+o.map(x=>esc(x.n)).join(', ')+'</b> sedang mengisi sekarang. Perubahan mereka muncul otomatis di kotakmu.';
}
function markPresence(){
  const bar=document.getElementById('pklive');if(bar)bar.innerHTML=pkLiveHtml();
  document.querySelectorAll('#app .pf.pklv').forEach(x=>{x.classList.remove('pklv');x.removeAttribute('data-live')});
  const o=pkOthers();
  o.forEach(x=>{
    const el=document.querySelector('#app [data-doc="pk/'+S.auth.gid+'"][data-f="'+String(x.f).replace(/"/g,'')+'"]');
    const pf=el&&el.closest('.pf');if(pf){pf.classList.add('pklv');pf.setAttribute('data-live',x.n+' sedang mengetik di sini')}
  });
}
setInterval(()=>{try{if(S.role==='peserta'&&S.pt==='pk')markPresence()}catch(_){}},3000);
