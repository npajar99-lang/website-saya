/* ================= PORTAL: layar masuk, form, tampilan peserta ================= */
S.lg='peserta';S.lq='';S.lgn='';S.pt='ws';S.po=null;S.up={};S.pl={ws:true};S.dpid=null;S.il=25;S.iq='';S.ig='';S.iflk='';S.akun=null;S.akq='';S.akf='';S.stx=null;
const SHARED=()=>S.mode==='shared';
const LOGIN=()=>SHARED()&&!S.auth;
const MENT=g=>GBY[g]?GBY[g].mentor:'';
const docF=k=>{const d=S.db&&S.db.get(k);return d&&d.f?d.f:{}};
const sumOf=id=>{const d=S.db&&S.db.get('sum/'+id);return d&&d.s?d.s:null};
const sumFor=key=>{const k=key.split('/');if(k[0]==='ws')return allProg(WS_SECS,docF(key));if(k[0]==='pk')return allProg(PK_SECS,docF(key));return null};
const safeUrl=u=>/^https?:\/\/[^\s]+$/i.test(String(u||''))?u:'';
function fmtSize(n){return n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB'}
function fmtTgl(t){return t?new Date(t).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''}

/* ---------- layar masuk ---------- */
function loginView(){
  try{panListLoad()}catch(_){}
  const tabs=[['peserta','Peserta','isi worksheet'],['mentor','Mentor','nilai peserta'],['panitia','Panitia','kelola']];
  const head=`<div class="lgtabs" role="tablist">${tabs.map(([k,t,s])=>`<button role="tab" aria-selected="${S.lg===k}" class="${S.lg===k?'on':''}" data-a="lgtab" data-v="${k}">${t}<small>${s}</small></button>`).join('')}</div>${svHtml()}${ayatCard()}`;
  let body='';
  if(S.lg==='mentor')return head+entry();
  if(S.lg==='peserta'){
    const q=S.lq.trim().toLowerCase();
    let hits=[];
    if(q||S.lgn){D.groups.forEach(g=>{if(S.lgn&&String(g.id)!==S.lgn)return;g.mentees.forEach(m=>{if(!q||m.n.toLowerCase().includes(q))hits.push({m,g})})})}
    const tot=hits.length;hits=hits.slice(0,10);
    body=`<section class="hero"><h2>Salamaik datang, peserta Forum Surau</h2><p>Cari namamu, ketuk, lalu masukkan PIN dari panitia.</p>
    <div class="search"><input id="lq" type="text" placeholder="Ketik namamu" value="${esc(S.lq)}" autocomplete="off" aria-label="Cari nama peserta">
    <select id="lgn" class="btn" aria-label="Nagari"><option value="">Semua nagari</option>${D.groups.map(g=>`<option value="${g.id}" ${S.lgn===String(g.id)?'selected':''}>${g.id}. ${esc(g.name)}</option>`).join('')}</select></div><div style="clear:both"></div></section>
    ${(!q&&!S.lgn)?'<p class="lgnote">Ketik minimal sebagian namamu, atau pilih nagari untuk melihat daftarnya. PIN dikirim panitia lewat chat pribadi.</p>':''}
    ${(q||S.lgn)&&!tot?'<p class="lgnote">Nama tidak ketemu. Coba tulis sebagian saja, misalnya nama depan.</p>':''}
    <div class="lglist">${hits.map(({m,g})=>`<button class="lgitem" data-a="lgpick" data-r="peserta" data-id="${m.id}"><b>${esc(m.n)}</b><span>Nagari ${g.id} ${esc(g.name)} · ${esc(m.pt)} · ${m.jk==='L'?'Tuan':'Puti'}</span><em>Masuk</em></button>`).join('')}</div>
    ${tot>hits.length?`<p class="hint" style="margin-top:8px">Menampilkan ${hits.length} dari ${tot} nama. Ketik lebih lengkap untuk mempersempit.</p>`:''}`;
  }else{
    body=`<section class="hero"><h2>Panel panitia</h2><p>Pilih akun panitia, lalu masukkan PIN.</p></section>
    ${panLoginList()}
    <p class="lgnote">Satu akun per divisi dan boleh dipakai beberapa orang serta beberapa perangkat sekaligus. PIN panitia ada di berkas Daftar PIN.</p>`;
  }
  return head+body;
}

/* ---------- penghitung status ---------- */
function secStatus(f,rv,sec){
  const [d,n]=secProg(sec,f),st=Number(f['_st.'+sec.id])||0;
  if(rv&&rv.s==='ok'&&(!st||st<=rv.at))return['ok','Disetujui mentor'];
  if(rv&&rv.s==='rev'&&(!st||st<=rv.at))return['rev','Perlu revisi'];
  if(st)return['done',rv&&rv.s==='rev'?'Revisi dikirim':'Sudah selesai'];
  if(d>0)return['draf','Draf'];
  return['kosong','Belum diisi'];
}
const chipH=(c,t)=>`<span class="pchip ${c}">${t}</span>`;

/* ---------- penyaji blok ---------- */
function ctlAttr(doc,k){return `data-doc="${esc(doc)}" data-f="${esc(k)}"`}
function fileBlock(doc,k,b,f,ro){
  const v=f[k],link=safeUrl(f[k+'.link']),slot=doc+'|'+k,u=S.up[slot];
  if(ro){
    const parts=[];
    if(v&&v.u)parts.push(`<a href="${esc(v.u)}" target="_blank" rel="noopener noreferrer">${esc(v.n||'Berkas')}</a> <small>(${fmtSize(v.s||0)}${v.sh===false?', tautan mungkin tidak terbuka untuk semua orang':''})</small>`);
    if(link)parts.push(`<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">${esc(link)}</a>`);
    return `<div class="rl"><b>${esc(b.l)}</b><div class="rov">${parts.length?parts.join('<br>'):'<i>tidak ada berkas</i>'}</div></div>`;
  }
  const acc=b.img?'image/*':'application/pdf,image/*,.docx,.pptx';
  let st='';
  if(u&&u.st==='run')st='<span class="busy">Mengunggah ke Drive...</span>';
  else if(u&&u.st==='err')st=`<span class="bad">${esc(u.msg)}</span>`;
  return `<div class="pf" data-slotwrap="${esc(slot)}"><span class="lbl">${esc(b.l)}${b.r?' *':''}</span><div class="fup">${b.hint?`<small style="color:var(--abu)">${esc(b.hint)}</small>`:''}
  <div class="fl">${v&&v.u?`<a href="${esc(v.u)}" target="_blank" rel="noopener noreferrer">${esc(v.n||'Berkas')}</a><small>${fmtSize(v.s||0)}</small><label class="btn sm" for="fi-${esc(k)}">Ganti</label><button class="btn sm" data-a="pf-unfile" data-doc="${esc(doc)}" data-f="${esc(k)}">Hapus</button>`:`<label class="btn sm gold" for="fi-${esc(k)}">${b.img?'Pilih foto':'Pilih berkas'}</label>`}${st}</div>
  <input type="file" id="fi-${esc(k)}" data-up="${esc(slot)}" accept="${acc}" hidden>
  ${v&&v.sh===false?'<small class="bad">Berkas tersimpan, tetapi tautannya belum bisa dibuka orang lain. Hubungi panitia.</small>':''}
  ${b.link?`<div class="tl"><span>Atau tempel tautan (Canva, Drive, dan sebagainya)</span><input type="text" class="fi" ${ctlAttr(doc,k+'.link')} value="${esc(f[k+'.link']||'')}" placeholder="https://..."></div>`:''}
  <small style="color:var(--abu)">PDF, foto, DOCX atau PPTX, maksimal 10 MB. Foto dikecilkan otomatis.</small></div></div>`;
}
function blockHTML(kind,doc,sec,b,f,ro){
  const k=fkey(sec.id,b),val=x=>f[x]==null?'':String(f[x]);
  const roRow=(l,v)=>`<div class="rl"><b>${esc(l)}</b><div class="rov">${v&&String(v).trim()?esc(v):'<i>belum diisi</i>'}</div></div>`;
  switch(b.k){
    case 'x':{const v=b.v==='@mentor'?MENT(kind==='ws'?(BY[doc.split('/')[1]]||{g:{id:0}}).g.id:+doc.split('/')[1]):b.v;return `<div class="fx"><span>${esc(b.l)}</span><b>${esc(v)}</b></div>`}
    case 'i':return `<p class="pinfo">${esc(b.x)}</p>`;
    case 'r':{const v=f[b.from];return `<div class="pref"><small>${esc(b.l)}</small>${v&&String(v).trim()?esc(v):'<i style="color:var(--abu)">Belum diisi di bagian sebelumnya</i>'}</div>`}
    case 't':return ro?roRow(b.l,val(k)):`<div class="pf"><label for="f-${esc(k)}">${esc(b.l)}${b.o?'':' *'}</label><input type="text" class="fi" id="f-${esc(k)}" ${ctlAttr(doc,k)} value="${esc(val(k))}" placeholder="${esc(b.ph||'')}"></div>`;
    case 'a':return ro?roRow(b.l,val(k)):`<div class="pf"><label for="f-${esc(k)}">${esc(b.l)}${b.o?'':' *'}</label><textarea class="fi" id="f-${esc(k)}" rows="${b.rows||3}" ${ctlAttr(doc,k)} placeholder="${esc(b.ph||'')}">${esc(val(k))}</textarea></div>`;
    case 'c':{
      if(ro){const o=b.opts.find(x=>x[0]===f[k]);return roRow(b.l,o?o[1]:'')}
      return `<div class="pf"><span class="lbl">${esc(b.l)} *</span><div class="pchoice${b.desc?' desc':''}">${b.opts.map(o=>`<button type="button" class="${f[k]===o[0]?'on':''}" data-a="pf-ch" data-doc="${esc(doc)}" data-f="${esc(k)}" data-v="${esc(o[0])}" aria-pressed="${f[k]===o[0]}">${esc(o[1])}${b.desc&&o[2]?`<small>${esc(o[2])}</small>`:''}</button>`).join('')}</div></div>`}
    case 'f':return fileBlock(doc,k,b,f,ro);
    case 'l':{
      const n=listN(b,f,k);let h='';
      if(ro){for(let i=1;i<=n;i++)if(has(f,k+'.'+i))h+=`<div class="rov" style="margin-bottom:5px"><b>${i}.</b> ${esc(f[k+'.'+i])}</div>`;return `<div class="rl"><b>${esc(b.l)}</b>${h||'<div class="rov"><i>belum diisi</i></div>'}</div>`}
      for(let i=1;i<=n;i++)h+=`<div class="li"><b>${i}</b><textarea class="fi" rows="${b.rows||2}" ${ctlAttr(doc,k+'.'+i)} placeholder="${esc(b.ph||'')}" aria-label="${esc(b.l)} ${i}">${esc(val(k+'.'+i))}</textarea></div>`;
      return `<div class="pf"><span class="lbl">${esc(b.l)} *</span><div class="plist">${h}</div>${n<b.max?`<button class="btn sm" style="justify-self:start" data-a="pf-add" data-doc="${esc(doc)}" data-f="${esc(k+'.n')}" data-v="${n+1}">+ Tambah baris</button>`:''}</div>`}
    case 'tb':{
      const rn=b.lab?b.lab.length:rowsN(b,f,k);let h='';
      for(let r=1;r<=rn;r++){
        const cells=b.cols.map(co=>{const kk=k+'.'+r+'.'+co.id;
          if(ro)return `<div class="rl ${co.a?'wide':''}"><b>${esc(co.l)}</b><div class="rov">${has(f,kk)?esc(f[kk]):'<i>-</i>'}</div></div>`;
          return `<label class="${co.a?'wide':''}">${esc(co.l)}${co.o?'':' *'}${co.a?`<textarea rows="2" ${ctlAttr(doc,kk)}>${esc(val(kk))}</textarea>`:`<input type="text" ${ctlAttr(doc,kk)} value="${esc(val(kk))}">`}</label>`}).join('');
        if(ro&&!b.cols.some(co=>has(f,k+'.'+r+'.'+co.id)))continue;
        h+=`<div class="tr"><h4>${b.lab?esc(b.lab[r-1]):esc(b.row||'No')+' '+r}</h4>${cells}</div>`;
      }
      return `<div class="pf"><span class="lbl">${esc(b.l)}${b.min?` <small style="font-weight:400;color:var(--abu)">(minimal ${b.min} baris lengkap)</small>`:''}</span>${h||'<div class="rov"><i>belum diisi</i></div>'}${!ro&&!b.lab&&rn<b.max?`<button class="btn sm" style="justify-self:start" data-a="pf-add" data-doc="${esc(doc)}" data-f="${esc(k+'.n')}" data-v="${rn+1}">+ Tambah baris</button>`:''}</div>`}
    case 'cards':{
      let h='';for(let i=1;i<=b.n;i++){
        h+=`<div class="card5"><h4>Usulan solusi ${i}</h4>${b.fields.map(([id,l,t])=>{const kk=sec.id+'.'+b.id+'.'+i+'.'+id;
          if(ro)return `<div class="rl"><b>${esc(l)}</b><div class="rov">${has(f,kk)?esc(f[kk]):'<i>belum diisi</i>'}</div></div>`;
          return `<div class="pf"><label>${esc(l)} *</label>${t==='a'?`<textarea class="fi" rows="3" ${ctlAttr(doc,kk)}>${esc(val(kk))}</textarea>`:`<input type="text" class="fi" ${ctlAttr(doc,kk)} value="${esc(val(kk))}">`}</div>`}).join('')}</div>`}
      return `<div class="pf"><span class="lbl">${esc(b.l)}: pilih 5 usulan yang feasible</span>${h}</div>`}
    case 'mx':return mxHTML(doc,f,ro);
    case 'kg':return `<details class="kgd"><summary>Yang dilakukan saat mentoring</summary><table class="kgt"><thead><tr><th>Kegiatan</th><th>Isinya</th><th>Durasi</th></tr></thead><tbody>${b.rows.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></details>`;
    case 'ex':return ro?'':`<div class="pex"><table><caption>Contoh pengisian</caption><thead><tr><th>Action point</th><th>Target</th><th>Repetition</th><th>Timeline</th></tr></thead><tbody>${b.rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  return '';
}
function mxHTML(doc,f,ro){
  const tots=[1,2,3,4,5].map(i=>skorTotal(f,i)),best=Math.max(...tots.map(x=>x==null?-1:x));
  return `<div class="pf"><span class="lbl">Skor tiap solusi (1 sampai 10)</span><div class="mxw"><table class="mx" data-mx="${esc(doc)}"><thead><tr><th>Solusi</th>${SKOR_VAR.map(([,n,w])=>`<th>${n}<br><small>bobot ${Math.round(w*100)}%</small></th>`).join('')}<th>Total skor</th></tr></thead><tbody>
  ${[1,2,3,4,5].map(i=>{const nm=f['c2.u.'+i+'.nama'];return `<tr class="${tots[i-1]!=null&&tots[i-1]===best?'best':''}"><td>${i}. ${nm?esc(nm):'<i style="color:var(--abu)">belum diberi nama</i>'}</td>${SKOR_VAR.map(([v])=>{const kk='c3.mx.'+i+'.'+v;return `<td>${ro?esc(f[kk]==null?'-':f[kk]):`<input type="number" inputmode="decimal" min="1" max="10" step="0.5" ${ctlAttr(doc,kk)} value="${esc(f[kk]==null?'':f[kk])}" aria-label="${v} solusi ${i}">`}</td>`}).join('')}<td class="tot" data-tot="${i}">${tots[i-1]==null?'-':tots[i-1].toLocaleString('id-ID')}</td></tr>`}).join('')}</tbody></table></div>
  <small style="color:var(--abu)">Total = (Impact x 40%) + (Feasibility x 30%) + (Cost x 20%) + (Sustainability x 10%). Dihitung otomatis.</small></div>`;
}
function secBody(kind,doc,sec,f,ro){return sec.b.map(b=>blockHTML(kind,doc,sec,b,f,ro)).join('')}

/* ---------- kartu bagian ---------- */
function secCard(kind,doc,rvkey,sec,mode){
  const f=docF(doc),rv=docF(rvkey)[sec.id],sid=kind+':'+sec.id,open=S.po===sid;
  const [d,n]=secProg(sec,f),[c,t]=secStatus(f,rv,sec),st=Number(f['_st.'+sec.id])||0;
  let body='';
  if(open){
    if(mode==='edit'){
      const nm=rv&&rv.n?`<div class="pnote ${rv.s||'cat'}"><small>${rv.s==='ok'?'Disetujui':rv.s==='rev'?'Perlu revisi':'Catatan'} dari ${esc(rv.by||'mentor')}, ${esc(fmtTgl(rv.at))}</small>${esc(rv.n)}</div>`:'';
      body=`${nm}<div class="ptip"><span>${esc(sec.tip||'')}</span><button class="btn sm" data-a="pf-tip" data-s="${esc(sid)}">Dengarkan</button></div>${secBody(kind,doc,sec,f,false)}
      <div class="pfoot"><span class="hint" data-hint>${d<n?`Masih ${n-d} isian wajib belum terisi.`:(st?'Sudah kamu tandai selesai. Kamu masih bisa mengubahnya.':'Semua isian wajib terisi.')}</span>
      <button class="btn ${st?'':'fill'}" data-a="pf-done" data-doc="${esc(doc)}" data-s="${esc(sec.id)}" ${(d<n&&!st)?'disabled':''}>${st?'Buka lagi sebagai draf':'Tandai selesai'}</button></div>`;
    }else{
      body=secBody(kind,doc,sec,f,true)+reviewBox(rvkey,sec,rv,st,doc);
    }
  }
  return `<div class="pcard ${open?'open':''}" id="sec-${esc(kind)}-${esc(sec.id)}"><button class="phead" data-a="pf-open" data-s="${esc(sid)}" aria-expanded="${open}"><span class="ptitle">${esc(sec.t)}</span><span class="pprog"><span class="bar"><i style="width:${n?d/n*100:0}%"></i></span><em class="num">${d}/${n}</em></span><span data-chip>${chipH(c,t)}</span></button>${open?`<div class="pbody">${body}</div>`:''}</div>`;
}
function reviewBox(rvkey,sec,rv,st,doc){
  return `<div class="rvbox"><b>Tinjauan mentor${st?'':' <small style="font-weight:400;color:var(--abu)">(peserta belum menandai selesai)</small>'}</b>
  ${rv?`<small style="color:var(--abu)">Status sekarang: ${rv.s==='ok'?'Disetujui':rv.s==='rev'?'Perlu revisi':'Hanya catatan'} oleh ${esc(rv.by||'')}, ${esc(fmtTgl(rv.at))}</small>`:''}
  <textarea id="rvn" placeholder="Catatan untuk peserta (opsional)">${esc(rv&&rv.n||'')}</textarea>
  <div class="sumline"><button class="btn sm fill" data-a="rv-set" data-k="${esc(rvkey)}" data-s="${esc(sec.id)}" data-v="ok">Setujui</button><button class="btn sm" data-a="rv-set" data-k="${esc(rvkey)}" data-s="${esc(sec.id)}" data-v="rev">Minta revisi</button><button class="btn sm" data-a="rv-set" data-k="${esc(rvkey)}" data-s="${esc(sec.id)}" data-v="cat">Simpan catatan saja</button>${rv?`<button class="btn sm" data-a="rv-set" data-k="${esc(rvkey)}" data-s="${esc(sec.id)}" data-v="clear">Hapus tinjauan</button>`:''}</div></div>`;
}
function babList(kind,doc,rvkey,cfg,mode){
  return cfg.bab.map(c=>`<div class="bab"><h3><span>${esc(c.t)}</span>${esc(c.n)}</h3><p>${esc(c.d)}</p></div>${c.secs.map(s=>secCard(kind,doc,rvkey,s,mode)).join('')}`).join('');
}

/* ---------- tampilan peserta ---------- */
function totalSelesai(secs,f){let d=0;secs.forEach(s=>{if(Number(f['_st.'+s.id]))d++});return d}
function pesertaView(){
  const a=S.auth,pid=a.id,g=GBY[a.gid],m=(BY[pid]||{}).m||{n:a.nama,pt:''};
  const wk='ws/'+pid,pkk='pk/'+a.gid,fw=docF(wk),fp=docF(pkk);
  const dw=totalSelesai(WS_SECS,fw),dp=totalSelesai(PK_SECS,fp),tot=WS_SECS.length+PK_SECS.length;
  const nrev=(()=>{let n=0;const r1=docF('rv/'+pid),r2=docF('rv/g'+a.gid);WS_SECS.forEach(s=>{const x=r1[s.id];if(x&&x.s==='rev'&&(!(+fw['_st.'+s.id])||+fw['_st.'+s.id]<=x.at))n++});PK_SECS.forEach(s=>{const x=r2[s.id];if(x&&x.s==='rev'&&(!(+fp['_st.'+s.id])||+fp['_st.'+s.id]<=x.at))n++});return n})();
  const npm=(()=>{try{const dn=pmDone(pid);return pmFor(pmAllItems(a.gid),pid).filter(x=>!dn[x.id]).length}catch(_){return 0}})();
  if(S.pt==='am')S.pt='ah';
  const T=[['ws','Worksheet'],['pk','Proyek nagari'],['ah','Amalan harian'],['pr','Presensi'],['ps','Posttest'],['bc','Bacaan'],['gal','Galeri'+((()=>{try{const n=galBaru();return n?`<span class="nbadge">${n}</span>`:''}catch(_){return ''}})())],['cat','Catatan mentor'+((nrev+npm)?`<span class="nbadge">${nrev+npm}</span>`:'')]];
  let body='';
  if(S.pt==='ws')body=`<div class="pdata"><div><small>Nama peserta</small><b>${esc(m.n)}</b></div><div><small>Nama kelompok</small><b>Nagari ${g.id}, ${esc(g.name)}</b></div><div><small>Nama mentor</small><b>${esc(g.mentor)}</b></div><div><small>Asal kampus</small><b>${esc(m.pt)}</b></div></div>
    <p class="hint">Isianmu tersimpan otomatis dan hanya bisa dibaca olehmu, mentormu, dan panitia. Tanda * berarti wajib untuk menandai bagian selesai.</p>${babList('ws',wk,'rv/'+pid,secCfg('ws'),'edit')}`;
  else if(S.pt==='pk'){
    body=`${pkLiveBar()}<div class="pdata"><div><small>Nama kelompok</small><b>Nagari ${g.id}, ${esc(g.name)}</b></div><div style="grid-column:1/-1"><small>Anggota kelompok</small><b>${g.mentees.map(x=>esc(x.n)).join(', ')}</b></div></div>
    <p class="hint">Proyek ini dikerjakan bersama seluruh anggota nagari. Isian anggota lain muncul otomatis dalam beberapa detik. Kalau dua orang mengubah kotak yang sama, yang terakhir menyimpan yang dipakai, jadi bagi tugas per bagian. Presentasi di Forum Surau 3.</p>${babList('pk',pkk,'rv/g'+a.gid,secCfg('pk'),'edit')}`;
  }else if(S.pt==='ah'||S.pt==='ay'||S.pt==='fs')body=amalHarianTab(pid);
  else if(S.pt==='ps')body=posttestTab(pid);
  else if(S.pt==='pr')body=presensiTab(pid);
  else if(S.pt==='bc')body=bacaanTab();
  else if(S.pt==='gal')body=galeriTab();
  else body=catatanTab(pid,a.gid);
  return `<div class="ghead"><div><h2>Salamaik datang, ${esc(String(a.nama).split(' ')[0])}</h2><p>Nagari ${g.id} ${esc(g.name)} · Mentor <b>${esc(g.mentor)}</b></p></div>
  <div class="ring">${ringSvg(dw/WS_SECS.length)}<div><b class="num">${dw}/${WS_SECS.length}</b><div class="hint" style="margin:0">bagian worksheet selesai</div></div></div></div>
  ${jadwalCard()}${prsCard(pid)}${pmCard(pid,a.gid)}${galCard()}${salatChip()}
  <div class="allprog"><span>Proyek nagari</span><span class="bar"><i style="width:${dp/PK_SECS.length*100}%"></i></span><em class="num">${dp} dari ${PK_SECS.length} bagian</em></div>
  <div class="tabs" role="tablist">${T.map(([k,t])=>`<button role="tab" aria-selected="${S.pt===k}" data-a="pt" data-k="${k}">${t}</button>`).join('')}</div><div class="panel pf-panel">${body}</div>`;
}
function catatanTab(pid,gid){
  const items=[];
  const add=(kind,rvk,doc,secs)=>{const r=docF(rvk),f=docF(doc);secs.forEach(s=>{const x=r[s.id];if(x&&(x.n||x.s))items.push({kind,s,x,f})})};
  add('ws','rv/'+pid,'ws/'+pid,WS_SECS);add('pk','rv/g'+gid,'pk/'+gid,PK_SECS);
  items.sort((a,b)=>(b.x.at||0)-(a.x.at||0));
  const pmR=pmRiwayat(pid,gid);
  if(!items.length)return pmR||'<p class="lgnote">Belum ada catatan dari mentor. Setelah kamu menandai satu bagian selesai, mentor akan meninjaunya dan catatannya muncul di sini.</p>';
  return pmR+'<h4 style="margin:10px 0 4px">Tinjauan worksheet dan proyek</h4>'+items.map(({kind,s,x,f})=>{const [c,t]=secStatus(f,x,s);return `<div class="pnote ${x.s||'cat'}"><small>${kind==='ws'?'Worksheet':'Proyek nagari'} · ${esc(s.t)} · ${chipH(c,t)} · ${esc(x.by||'')}, ${esc(fmtTgl(x.at))}</small>${x.n?esc(x.n):'<i>Tanpa catatan tertulis</i>'}<br><button class="btn sm" style="margin-top:6px" data-a="pf-goto" data-kind="${kind}" data-s="${esc(s.id)}">Buka bagian ini</button></div>`}).join('');
}

/* ---------- unggah berkas ---------- */
const BOLEH_MIME={'application/pdf':1,'application/vnd.openxmlformats-officedocument.wordprocessingml.document':1,'application/vnd.openxmlformats-officedocument.presentationml.presentation':1,'image/jpeg':1,'image/png':1,'image/webp':1};
const EXT_MIME={pdf:'application/pdf',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp'};
function blobB64(b){return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=()=>no(new Error('Berkas tidak terbaca'));r.readAsDataURL(b)})}
async function prepFile(file){
  const ext=(file.name.split('.').pop()||'').toLowerCase();let mime=file.type||EXT_MIME[ext]||'';
  if(/^image\//.test(mime)&&mime!=='image/gif'){
    let bmp;try{bmp=await createImageBitmap(file)}catch(e){throw new Error('Format foto ini belum bisa dibaca. Gunakan JPG atau PNG.')}
    const mx=2000,sc=Math.min(1,mx/Math.max(bmp.width,bmp.height));
    if(sc<1||file.size>1200000){
      const cv=document.createElement('canvas');cv.width=Math.round(bmp.width*sc);cv.height=Math.round(bmp.height*sc);
      const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(bmp,0,0,cv.width,cv.height);
      const bl=await new Promise(r=>cv.toBlob(r,'image/jpeg',.85));
      return{name:file.name.replace(/\.[A-Za-z0-9]+$/,'')+'.jpg',mime:'image/jpeg',data:await blobB64(bl),size:bl.size};
    }
  }
  if(!BOLEH_MIME[mime])throw new Error('Jenis berkas ini tidak diizinkan. Gunakan PDF, foto, DOCX atau PPTX.');
  if(file.size>10*1024*1024)throw new Error('Ukuran berkas maksimal 10 MB.');
  return{name:file.name,mime,data:await blobB64(file),size:file.size};
}
function refreshSlot(slot){
  const el=document.querySelector(`[data-slotwrap="${CSS.escape(slot)}"]`);if(!el)return;
  const [doc,k]=slot.split('|');const kind=doc.startsWith('ws/')?'ws':'pk';
  const sec=(kind==='ws'?SECW:SECP)[k.split('.')[0]];if(!sec)return;
  const b=sec.b.find(x=>x.k==='f'&&fkey(sec.id,x)===k);if(!b)return;
  const t=document.createElement('div');t.innerHTML=fileBlock(doc,k,b,docF(doc),false);el.replaceWith(t.firstElementChild);refreshProg(doc);
}
async function doUpload(inp){
  const slot=inp.dataset.up,[doc,k]=slot.split('|'),file=inp.files&&inp.files[0];if(!file)return;
  S.up[slot]={st:'run'};refreshSlot(slot);
  try{
    const f=await prepFile(file);
    await S.db.upload(doc,k,f);
    S.db.setField(doc,'_u',Date.now());
    delete S.up[slot];toast('Berkas tersimpan di Drive');
  }catch(e){S.up[slot]={st:'err',msg:e.message||'Gagal mengunggah'}}
  refreshSlot(slot);
}

/* ---------- penyegaran ringan saat mengetik ---------- */
function refreshProg(doc){
  const kind=doc.startsWith('ws/')?'ws':'pk',f=docF(doc),rv=docF(kind==='ws'?'rv/'+doc.split('/')[1]:'rv/g'+doc.split('/')[1]);
  const sid=S.po&&S.po.split(':')[0]===kind?S.po.split(':')[1]:null;
  (kind==='ws'?WS_SECS:PK_SECS).forEach(sec=>{
    const el=document.getElementById('sec-'+kind+'-'+sec.id);if(!el)return;
    const [d,n]=secProg(sec,f),[c,t]=secStatus(f,rv[sec.id],sec),st=Number(f['_st.'+sec.id])||0;
    const bar=el.querySelector('.pprog .bar i');if(bar)bar.style.width=(n?d/n*100:0)+'%';
    const em=el.querySelector('.pprog em');if(em)em.textContent=d+'/'+n;
    const ch=el.querySelector('[data-chip]');if(ch)ch.innerHTML=chipH(c,t);
    const hint=el.querySelector('[data-hint]');if(hint)hint.textContent=d<n?`Masih ${n-d} isian wajib belum terisi.`:(st?'Sudah kamu tandai selesai. Kamu masih bisa mengubahnya.':'Semua isian wajib terisi.');
    const bt=el.querySelector('[data-a="pf-done"]');if(bt)bt.disabled=d<n&&!st;
  });
  const mx=document.querySelector('[data-mx="'+CSS.escape(doc)+'"]');
  if(mx){const tots=[1,2,3,4,5].map(i=>skorTotal(f,i)),best=Math.max(...tots.map(x=>x==null?-1:x));mx.querySelectorAll('[data-tot]').forEach(td=>{const i=+td.dataset.tot,v=tots[i-1];td.textContent=v==null?'-':v.toLocaleString('id-ID');td.parentElement.classList.toggle('best',v!=null&&v===best)})}
}
