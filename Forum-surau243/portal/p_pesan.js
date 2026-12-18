/* ================= v14b: pengingat, alarm, dan catatan mentor yang terhubung ke peserta ================= */
const PM_K=[['tugas','Tugas worksheet atau proyek'],['amyau','Amyau'],['fisik','Pembiasaan fisik'],['forum','Forum atau presensi'],['catatan','Catatan untuk peserta'],['lain','Lainnya']];
const PM_TPL=[
 {k:'amyau',j:'Isi Amyau hari ini',s:'Jangan lupa mengisi Amalan Yaumi sebelum pukul 22.00 WIB. Isi jujur ya.',w:'20:00',al:1},
 {k:'fisik',j:'Pembiasaan fisik hari ini',s:'Push up 10 kali dan Harvard step 1 menit. Jangan lupa target pekan ini: lari 2 km dan jalan 1 km. Rekam di tab Amalan harian lalu unggah story-nya.',w:'16:00',al:1},
 {k:'tugas',j:'Lanjutkan worksheet',s:'Kerjakan bagian worksheet yang belum selesai dan tandai selesai agar bisa saya tinjau.',w:'',al:0},
 {k:'tugas',j:'Proyek nagari: bagi tugas',s:'Buka tab Proyek nagari, bagi bagian yang dikerjakan masing-masing, dan isi bersama-sama.',w:'',al:0},
 {k:'forum',j:'Forum hari ini, siap-siap presensi',s:'Masuk Zoom tepat waktu. Presensi di aplikasi dibuka panitia saat forum berlangsung, awal dan akhir.',w:'',al:1},
 {k:'catatan',j:'Catatan dari mentor',s:'',w:'',al:0}];
const PM={f:null,busy:0,open:{},all:0,show:null,fired:0};
function pmNew(){return{id:null,k:'tugas',j:'',s:'',u:'semua',pick:[],d:'',w:'',al:0}}
function pmId(){return Date.now().toString(36).slice(-6)+Math.random().toString(36).slice(2,4)}
function pmAllItems(gid){
  const a=S.db?S.db.all():{},pre='pm/g'+gid+'_',out=[];
  Object.keys(a).forEach(k=>{if(k.indexOf(pre)===0&&a[k]&&typeof a[k]==='object'&&a[k].j)out.push(Object.assign({key:k,id:k.slice(3)},a[k]))});
  return out.sort((x,y)=>(y.at||0)-(x.at||0));
}
function pmFor(items,pid){return items.filter(x=>x.u==='semua'||(Array.isArray(x.u)&&x.u.indexOf(pid)>=0))}
function pmDone(pid){const d=S.db&&S.db.get('pd/'+pid);return d&&d.d?d.d:{}}
function pmDue(x){return x.d?x.d+'T'+(x.w||'23:59'):''}
function pmDueChip(x,done){
  if(!x.d)return '';const w=wibNow(),sel=dayN(x.d)-dayN(w.tgl),jam=x.w?' pukul '+x.w.replace(':','.'):'';
  if(done)return `<span class="chip ok">Selesai</span>`;
  if(sel<0||(sel===0&&x.w&&w.jam>x.w))return `<span class="chip bad">Terlewat ${tglId(x.d)}${jam}</span>`;
  if(sel===0)return `<span class="chip warn">Hari ini${jam}</span>`;
  if(sel===1)return `<span class="chip">Besok${jam}</span>`;
  return `<span class="chip">${tglId(x.d)}${jam}</span>`;
}

/* ---------- peserta ---------- */
function pmCard(pid,gid){
  if(!SHARED())return '';
  const it=pmFor(pmAllItems(gid),pid),dn=pmDone(pid);
  const open=it.filter(x=>!dn[x.id]).sort((a,b)=>(pmDue(a)||'9')<(pmDue(b)||'9')?-1:1);
  if(!open.length)return '';
  const lim=PM.all?open.length:3;
  const notif=('Notification' in window)&&Notification.permission==='default';
  return `<section class="pmcard" aria-label="Pengingat dari mentor"><div class="pmh"><b>Pengingat dari mentor</b><span class="nbadge">${open.length}</span></div>
  ${open.slice(0,lim).map(x=>`<div class="pmi ${x.k==='catatan'?'cat':''}"><div class="pmt"><div><b>${esc(x.j)}</b> ${pmDueChip(x,false)}${x.s?`<p>${esc(x.s)}</p>`:''}<small>${esc(x.by||'Mentor')}</small></div></div>
  <button class="btn sm ${x.k==='catatan'?'':'fill'}" data-a="pm-done" data-id="${esc(x.id)}">${x.k==='catatan'?'Sudah dibaca':'Sudah saya kerjakan'}</button></div>`).join('')}
  ${open.length>3?`<button class="btn sm" data-a="pm-all">${PM.all?'Ringkas':'Lihat semua ('+open.length+')'}</button>`:''}
  ${notif?`<button class="btn sm" data-a="pm-notif">Aktifkan notifikasi browser</button><p class="hint" style="margin:4px 0 0">Alarm hanya berbunyi selama aplikasi ini terbuka di HP. Untuk hal mendesak mentor tetap mengabari lewat chat.</p>`:''}</section>`;
}
function pmRiwayat(pid,gid){
  const it=pmFor(pmAllItems(gid),pid),dn=pmDone(pid);
  if(!it.length)return '';
  return `<h4 style="margin:10px 0 4px">Pengingat dan catatan dari mentor</h4>${it.map(x=>`<div class="pnote ${dn[x.id]?'ok':'cat'}"><small>${esc((PM_K.find(z=>z[0]===x.k)||[0,'Pesan'])[1])} · ${esc(x.by||'Mentor')}, ${esc(fmtTgl(x.at))} · ${pmDueChip(x,!!dn[x.id])}</small><b>${esc(x.j)}</b>${x.s?'<br>'+esc(x.s):''}${dn[x.id]?`<br><small>Kamu menandai selesai ${esc(fmtTgl(dn[x.id]))}</small>`:`<br><button class="btn sm" style="margin-top:6px" data-a="pm-done" data-id="${esc(x.id)}">${x.k==='catatan'?'Sudah dibaca':'Sudah saya kerjakan'}</button>`}</div>`).join('')}`;
}
async function pmMark(id){
  const pid=pidNow();if(!pid)return;
  const cur=Object.assign({},pmDone(pid));cur[id]=Date.now();
  S.db.inject('pd/'+pid,{d:cur},Date.now());render();
  try{const j=await S.db.call('put',{key:'pd/'+pid,value:{d:cur}});toast('Ditandai selesai');try{sxTone(880,.1,'sine',.1)}catch(_){}}
  catch(e){toast('Belum tersimpan: '+(e.message||e)+'. Coba lagi.')}
}
/* alarm: dicek tiap 20 detik selama aplikasi terbuka */
function pmAlarmTick(){
  if(!S.auth||S.auth.role!=='peserta'||!S.db||!SHARED())return;
  const pid=S.auth.id,it=pmFor(pmAllItems(S.auth.gid),pid),dn=pmDone(pid),w=wibNow(),now=w.tgl+'T'+w.jam;
  it.forEach(x=>{
    if(!x.al||!x.d||dn[x.id])return;
    const due=pmDue(x),fk='sls_alm_'+x.id+'_'+due;
    if(now<due||lsGet(fk))return;
    lsSet(fk,'1');
    if(dayN(w.tgl)-dayN(x.d)>2)return; // terlalu lama berlalu, tidak dibunyikan
    pmRing(x);
  });
}
function pmRing(x){
  try{[880,1100,880,1100].forEach((f,i)=>sxTone(f,.18,'sine',.16,i*.24))}catch(_){}
  try{if(navigator.vibrate)navigator.vibrate([200,120,200,120,400])}catch(_){}
  try{if('Notification' in window&&Notification.permission==='granted'&&document.hidden)new Notification('Pengingat: '+x.j,{body:x.s||'Dari '+(x.by||'mentor'),tag:'pm'+x.id})}catch(_){}
  modal(`<h2>${esc(x.j)}</h2><p>${esc(x.s||'Pengingat dari mentor')}</p><p class="hint">Dari ${esc(x.by||'mentor')}</p><div class="sumline"><button class="btn fill" data-a="pm-done" data-id="${esc(x.id)}">Sudah saya kerjakan</button><button class="btn" data-a="closemodal">Nanti</button></div>`);
}
setInterval(()=>{try{pmAlarmTick()}catch(_){}},20000);

/* ---------- mentor ---------- */
function pmMentor(g){
  if(!SHARED())return '<p class="lgnote">Pengingat tersedia saat tersambung ke server.</p>';
  if(!PM.f)PM.f=pmNew();
  const f=PM.f,items=pmAllItems(g.id),mem=g.mentees;
  const form=`<div class="aybox"><h3 style="margin:0 0 6px">${f.id?'Ubah pesan':'Buat pengingat atau catatan'}</h3>
  <div class="pbseg" aria-label="Contoh cepat">${PM_TPL.map((t,i)=>`<button class="chip" data-a="pm-tpl" data-i="${i}">${esc(t.j)}</button>`).join('')}</div>
  <div class="cfggrid"><label>Jenis<select id="pm-k" data-in="pmf" data-f="k">${PM_K.map(([k,t])=>`<option value="${k}" ${f.k===k?'selected':''}>${t}</option>`).join('')}</select></label>
  <label>Judul<input id="pm-j" data-in="pmf" data-f="j" maxlength="100" value="${esc(f.j)}" placeholder="contoh: Isi Amyau malam ini"></label></div>
  <label class="ayi col"><b>Isi pesan (opsional)</b><textarea id="pm-s" data-in="pmf" data-f="s" rows="3" maxlength="1500" placeholder="Tulis catatan atau arahan untuk peserta">${esc(f.s)}</textarea></label>
  <div class="ayi col"><b>Untuk siapa</b><div class="pbseg"><button class="chip" aria-pressed="${f.u==='semua'}" data-a="pm-u" data-v="semua">Semua peserta nagari (${mem.length})</button><button class="chip" aria-pressed="${f.u!=='semua'}" data-a="pm-u" data-v="pilih">Pilih peserta</button></div>
  ${f.u!=='semua'?`<div class="pmpick">${mem.map(m=>`<label><input type="checkbox" data-a="pm-pick" data-id="${m.id}" ${f.pick.indexOf(m.id)>=0?'checked':''}> ${esc(m.n)}</label>`).join('')}</div>`:''}</div>
  <div class="cfggrid"><label>Tanggal (opsional)<input type="date" id="pm-d" data-in="pmf" data-f="d" value="${esc(f.d)}"></label><label>Jam WIB (opsional)<input type="time" id="pm-w" data-in="pmf" data-f="w" value="${esc(f.w)}"></label></div>
  <label class="ayi"><div><b>Bunyikan alarm</b><small>Bunyi dan getar di HP peserta saat tanggal dan jam tiba, selama aplikasi terbuka. Butuh tanggal.</small></div><input type="checkbox" id="pm-al" data-in="pmf" data-f="al" ${f.al?'checked':''} style="width:22px;height:22px"></label>
  <div class="sumline"><button class="btn fill" data-a="pm-save" ${PM.busy?'disabled':''}>${f.id?'Simpan perubahan':'Kirim ke peserta'}</button>${f.id?'<button class="btn" data-a="pm-cancel">Batal ubah</button>':''}</div></div>`;
  const list=items.map(x=>{
    const rec=x.u==='semua'?mem:mem.filter(m=>Array.isArray(x.u)&&x.u.indexOf(m.id)>=0);
    const sudah=rec.filter(m=>pmDone(m.id)[x.id]),belum=rec.filter(m=>!pmDone(m.id)[x.id]);
    return `<div class="pmi mentor"><div class="pmt"><div><b>${esc(x.j)}</b> ${pmDueChip(x,false)}${x.al?' <span class="chip">alarm</span>':''}${x.s?`<p>${esc(x.s)}</p>`:''}<small>Untuk ${x.u==='semua'?'semua peserta':rec.length+' peserta'} · ${esc(fmtTgl(x.at))}</small>
    <div class="bar" style="margin:6px 0"><i style="width:${rec.length?sudah.length/rec.length*100:0}%"></i></div><small><b>${sudah.length}</b> dari ${rec.length} ${x.k==='catatan'?'sudah membaca':'sudah mengerjakan'}</small>
    ${PM.show===x.id?`<div class="pmbelum">${belum.length?'<b>Belum:</b> '+belum.map(m=>esc(m.n)).join(', '):'Semua sudah.'}</div>`:''}</div></div>
    <div class="pbact"><button class="btn sm" data-a="pm-show" data-id="${esc(x.id)}">${PM.show===x.id?'Tutup':'Siapa belum'}</button><button class="btn sm" data-a="pm-wa" data-id="${esc(x.id)}">Salin untuk WhatsApp</button><button class="btn sm" data-a="pm-edit" data-id="${esc(x.id)}">Ubah</button><button class="btn sm" data-a="pm-del" data-id="${esc(x.id)}">Hapus</button></div></div>`}).join('');
  return `<p class="hint">Pesan ini muncul sebagai kartu pengingat di halaman peserta, dan catatan tersimpan di tab Catatan mentor mereka. Cocok untuk tugas, Amyau, pembiasaan fisik, atau catatan pribadi. Pesan untuk peserta tertentu hanya terlihat oleh mereka.</p>${form}<h3 class="sec-t">Pesan yang sudah dikirim (${items.length})</h3>${list||'<p class="lgnote">Belum ada pesan.</p>'}`;
}
async function pmSave(){
  const f=PM.f;if(!f.j.trim()){toast('Judul wajib diisi');return}
  if(f.u!=='semua'&&!f.pick.length){toast('Pilih minimal satu peserta, atau pilih semua');return}
  if(f.al&&!f.d){toast('Alarm butuh tanggal');return}
  const gid=S.gid,id=f.id||pmId(),key='pm/g'+gid+'_'+id;
  const val={k:f.k,j:f.j.trim(),s:f.s,u:f.u==='semua'?'semua':f.pick.slice(),d:f.d,w:f.w,al:f.al?1:0};
  PM.busy=1;render();
  try{await S.db.call('put',{key,value:val});S.db.inject(key,Object.assign({by:S.auth.nama,at:Date.now()},val,{al:val.al&&val.d?1:0}),Date.now());PM.f=pmNew();toast('Terkirim ke peserta');try{S.db.poll()}catch(_){}}
  catch(e){toast('Gagal mengirim: '+(e.message||e))}
  PM.busy=0;render();
}
function pmWa(x,g){
  const t=['*'+x.j+'*',x.s||'',x.d?'Batas: '+tglId(x.d)+(x.w?' pukul '+x.w.replace(':','.')+' WIB':''):'','','Dari Mentor '+(g?g.mentor:'')+'. Buka aplikasi Forum Surau untuk menandai selesai.'].filter((v,i)=>v!==''||i===2&&false);
  return t.join('\n').replace(/\n{3,}/g,'\n\n');
}

/* ---------- klik dan input ---------- */
function pmClick(e,b){
  const a=b.dataset.a;if(!/^pm-/.test(a))return false;
  const id=b.dataset.id;
  switch(a){
    case 'pm-done':modal('');pmMark(id);return true;
    case 'pm-all':PM.all=!PM.all;render();return true;
    case 'pm-notif':try{Notification.requestPermission().then(()=>render())}catch(_){}return true;
    case 'pm-tpl':{const t=PM_TPL[+b.dataset.i];PM.f=Object.assign(pmNew(),{k:t.k,j:t.j,s:t.s,w:t.w,al:t.al});render();return true}
    case 'pm-u':{if(b.dataset.v==='semua'){PM.f.u='semua'}else{PM.f.u='pilih'}render();return true}
    case 'pm-pick':{const f=PM.f,i=f.pick.indexOf(id);if(b.checked&&i<0)f.pick.push(id);if(!b.checked&&i>=0)f.pick.splice(i,1);return true}
    case 'pm-save':pmSave();return true;
    case 'pm-cancel':PM.f=pmNew();render();return true;
    case 'pm-show':PM.show=PM.show===id?null:id;render();return true;
    case 'pm-edit':{const x=pmAllItems(S.gid).find(z=>z.id===id);if(!x)return true;PM.f={id:x.id,k:x.k,j:x.j,s:x.s||'',u:x.u==='semua'?'semua':'pilih',pick:Array.isArray(x.u)?x.u.slice():[],d:x.d||'',w:x.w||'',al:x.al?1:0};render();window.scrollTo(0,0);return true}
    case 'pm-wa':{const x=pmAllItems(S.gid).find(z=>z.id===id);if(x)copyText(pmWa(x,GBY[S.gid]),'Teks tersalin, tempel di WhatsApp');return true}
    case 'pm-del':{const x=pmAllItems(S.gid).find(z=>z.id===id);if(!x||!confirm('Hapus pesan "'+x.j+'"? Peserta tidak lagi melihatnya.'))return true;
      S.db.call('put',{key:x.key,value:null}).then(()=>{S.db.inject(x.key,null,Date.now());toast('Pesan dihapus');render()}).catch(er=>toast('Gagal menghapus: '+(er.message||er)));return true}
  }
  return false;
}
document.addEventListener('input',e=>{
  const t=e.target;if(!t||!t.dataset||t.dataset.in!=='pmf'||!PM.f)return;
  PM.f[t.dataset.f]=t.type==='checkbox'?(t.checked?1:0):t.value;
});
document.addEventListener('change',e=>{
  const t=e.target;if(!t||!t.dataset||t.dataset.in!=='pmf'||!PM.f)return;
  PM.f[t.dataset.f]=t.type==='checkbox'?(t.checked?1:0):t.value;
});
document.addEventListener('change',e=>{
  const t=e.target;if(t&&t.dataset&&t.dataset.a==='pm-pick'){const id=t.dataset.id,f=PM.f,i=f.pick.indexOf(id);if(t.checked&&i<0)f.pick.push(id);if(!t.checked&&i>=0)f.pick.splice(i,1)}
});
