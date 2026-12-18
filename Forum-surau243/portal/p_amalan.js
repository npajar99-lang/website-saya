/* ================= v14c: Amalan harian terpusat =================
   Satu tempat untuk Amyau (ibadah), pembiasaan fisik (harian: push up, Harvard step; pekanan: lari dan jalan GPS),
   hikmah, dan tautan story Instagram. Data tetap disimpan di dokumen amy/ dan fis/ (server tidak berubah arti),
   hanya tampilan dan poin hariannya yang disatukan. Poin mengikuti pola form LMD 239: 2 penuh, 1 sebagian, 0 tidak,
   ditambah 2 untuk hikmah dan 2 untuk tautan story. Poin ini adalah penyemangat dan bahan rekap, bukan nilai kelulusan. */
const AH={seg:'ib',msg:''};
const URLOK=s=>/^https:\/\/[^\s]{6,}$/.test(String(s||''));
function ahPtsIb(a,tgl){
  if(!a)return{p:0,mx:ayItems(false,tgl).length*2,none:1};
  if(a.pv)return{p:0,mx:0,pv:1};
  const hal=ayCfg().tgHal||3;let p=0,mx=0;
  ayItems(!!a.bh,tgl).forEach(i=>{mx+=2;const v=a[i.k]||0;
    if(i.k==='w')p+=v>=5?2:v>=3?1:0;
    else if(i.tp==='n')p+=v>=hal?2:v>=1?1:0;
    else p+=v?2:0});
  return{p,mx};
}
function ahRatio(v,t){return t>0?v/t:0}
/* poin fisik harian hanya push up dan Harvard step; lari dan jalan pekanan tampil di kartu Target pekan ini */
function ahPtsFs(e,T){
  if(!e)return{p:0,mx:4,none:1};
  const r=[ahRatio(fsPu(e),T.pu),ahRatio(e.hs||0,T.hs)];
  let p=0;r.forEach(x=>{p+=x>=1?2:x>=.5?1:0});return{p,mx:4};
}
function ahDay(pid,tgl){
  const a=dayDoc('amy',pid)[tgl],f=dayDoc('fis',pid)[tgl],T=fsTgt((BY[pid]||{m:{}}).m.jk);
  const ib=ahPtsIb(a,tgl),fs=ahPtsFs(f,T),hk=((f&&f.hk)||(a&&!a.pv&&a.cat)||'').trim().length>=15?2:0,st=f&&URLOK(f.il)?2:0;
  return{ib,fs,hk,st,p:ib.p+fs.p+hk+st,mx:ib.mx+fs.mx+4,any:!!(a||f)};
}
function ahTotals(pid){
  const c=ayCfg(),w=wibNow().tgl,from=c.amMulai<c.fsMulai?c.amMulai:c.fsMulai,to=w<(c.amSelesai>c.fsSelesai?c.amSelesai:c.fsSelesai)?w:(c.amSelesai>c.fsSelesai?c.amSelesai:c.fsSelesai);
  const days=from<=to?dayList(from,to):[];let p=0,mx=0,n=0,streak=0,best=0,run=0;
  days.forEach(t=>{const d=ahDay(pid,t);if(d.any){p+=d.p;mx+=d.mx;n++;run++;best=Math.max(best,run)}else run=0});
  for(let i=days.length-1;i>=0;i--){const d=ahDay(pid,days[i]);if(d.any)streak++;else if(days[i]===w)continue;else break}
  return{p,mx,n,streak,best,avg:n?Math.round(p/n*10)/10:0,pct:mx?Math.round(p/mx*100):0};
}
function ahRing(p,mx){
  const r=44,C=2*Math.PI*r,f=mx?Math.min(1,p/mx):0;
  return `<svg class="ahring" viewBox="0 0 110 110" role="img" aria-label="Poin hari ini ${p} dari ${mx}"><circle cx="55" cy="55" r="${r}" fill="none" stroke="rgba(0,0,0,.09)" stroke-width="11"/><circle cx="55" cy="55" r="${r}" fill="none" stroke="${f>=.8?'#2e9e44':f>=.5?'var(--emas)':'var(--merah)'}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${(C*f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 55 55)" style="transition:stroke-dasharray .6s ease"/><text x="55" y="53" text-anchor="middle" font-size="26" font-weight="800" fill="currentColor">${p}</text><text x="55" y="72" text-anchor="middle" font-size="12" fill="currentColor" opacity=".6">dari ${mx}</text></svg>`;
}
function ahLines(t){return esc(t).split(/\n+/).filter(Boolean).map(l=>'<p>'+l.replace(/(https:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>')+'</p>').join('')}
function amalHarianTab(pid){
  const c=ayCfg(),w=wibNow(),from=c.amMulai<c.fsMulai?c.amMulai:c.fsMulai,to=c.amSelesai>c.fsSelesai?c.amSelesai:c.fsSelesai,days=dayList(from,to);
  if(!AY.sel||days.indexOf(AY.sel)<0)AY.sel=days.indexOf(w.tgl)>=0?w.tgl:(w.tgl<from?from:to);
  const tgl=AY.sel;fsUse(pid);fsInit(pid,tgl);
  const D1=ahDay(pid,tgl),TT=ahTotals(pid);
  const strip=days.map(t=>{const d=ahDay(pid,t),cls=['ayd'];if(t===tgl)cls.push('on');if(d.any)cls.push('ok');else if(t<w.tgl)cls.push('miss');if(t===w.tgl)cls.push('today');
    return `<button class="${cls.join(' ')}" data-a="ay-day" data-d="${t}" aria-label="${tglId(t)}${d.any?', poin '+d.p:''}"><small>${HARI_N[dow(t)]}</small><b>${+t.slice(8)}</b><i>${d.any?d.p:(t<w.tgl?'–':'')}</i></button>`}).join('');
  if(AH.seg==='rf')AH.seg='ib';
  const segs=[['ib','Ibadah'],['fs','Fisik'],['hk','Hikmah dan story']];
  const head=`<div class="ahhead"><div class="ahr">${ahRing(D1.p,D1.mx||1)}</div><div class="ahi"><h3 style="margin:0">${tglId(tgl)}${tgl===w.tgl?' · hari ini':''}</h3>
    <div class="ahchips"><span class="chip ${D1.ib.none?'':'ok'}">Ibadah ${D1.ib.pv?'rahasia':D1.ib.p+'/'+D1.ib.mx}</span><span class="chip ${D1.fs.none?'':'ok'}">Fisik ${D1.fs.p}/${D1.fs.mx}</span><span class="chip ${D1.hk?'ok':''}">Hikmah ${D1.hk}/2</span><span class="chip ${D1.st?'ok':''}">Story ${D1.st}/2</span></div>
    <small class="hint">${TT.streak} hari berturut-turut · total ${TT.p} poin · rata-rata ${nfmt(TT.avg,1)} per hari terisi</small></div></div>`;
  const body=AH.seg==='fs'?ahFisik(pid,tgl):AH.seg==='hk'?ahHikmah(pid,tgl):ahIbadah(pid,tgl);
  return `<p class="hint" style="margin:0 0 6px">Masa pengisian Amyau ${tglId(c.amMulai)} sampai ${tglId(c.amSelesai)}, fisik sampai ${tglId(c.fsSelesai)}. Batas tiap hari pukul ${c.batas.replace(':','.')} WIB (${sisaTutup(c)}). Hari yang terlewat tidak bisa diisi susulan${c.mundur?` (kecuali ${c.mundur} hari ke belakang)`:''}.</p>
  <div class="aystrip" role="group" aria-label="Pilih tanggal" id="ahstrip">${strip}</div>${head}
  <div class="fsset ahseg" role="tablist" aria-label="Bagian">${segs.map(([k,t])=>`<button role="tab" aria-selected="${AH.seg===k}" class="${AH.seg===k?'on':''}" data-a="ah-seg" data-k="${k}">${t}</button>`).join('')}</div>
  <div class="ahbody">${body}</div>`;
}
function ahIbadah(pid,tgl){
  const c=ayCfg(),jk=((BY[pid]||{}).m||{}).jk,doc=dayDoc('amy',pid),ent=doc[tgl],edit=ayCanEdit(c,tgl),dr=ayDraft(pid,tgl),bh=!!dr.bh;
  const items=ayItems(bh,tgl).map(i=>{
    if(i.tp==='b')return `<div class="ayi"><div><b>${i.t}</b>${i.tg?`<small>${i.tg}</small>`:''}</div><button class="swt ${dr[i.k]?'on':''}" role="switch" aria-checked="${!!dr[i.k]}" aria-label="${i.t}" data-a="ay-t" data-k="${i.k}" ${edit?'':'disabled'}><i></i></button></div>`;
    const v=dr[i.k]||0;
    return `<div class="ayi"><div><b>${i.t}</b><small>${i.k==='tl'||i.k==='bk'?`Poin penuh bila ≥ ${c.tgHal||3} halaman. `:''}${i.tg||''}</small></div><div class="ayn"><button class="btn sm" data-a="ay-n" data-k="${i.k}" data-s="-1" data-m="${i.max}" ${edit?'':'disabled'} aria-label="Kurangi ${i.t}">−</button><span class="num"><b>${v}</b> ${i.u}</span><button class="btn sm" data-a="ay-n" data-k="${i.k}" data-s="1" data-m="${i.max}" ${edit?'':'disabled'} aria-label="Tambah ${i.t}">+</button></div></div>`}).join('');
  const pintas=`<div class="sumline ahpin"><button class="btn sm" data-a="ibadah" data-tab="dzikir">Dzikir pagi dan petang</button><button class="btn sm" data-a="ibadah" data-tab="salat">Waktu salat</button><button class="btn sm" data-a="ibadah" data-tab="quran">Al-Qur’an</button></div>`;
  return `<div class="aybox">${pintas}${!edit&&!ent?`<p class="hint">${tgl>wibNow().tgl?'Hari ini belum tiba.':'Hari ini belum bisa diisi atau batasnya sudah lewat.'}</p>`:''}
  ${jk==='P'?`<div class="ayi"><div><b>Sedang berhalangan</b><small>Memakai daftar amalan khusus putri yang berhalangan</small></div><button class="swt ${bh?'on':''}" role="switch" aria-checked="${bh}" data-a="ay-t" data-k="bh" ${edit?'':'disabled'} aria-label="Sedang berhalangan"><i></i></button></div>`:''}
  ${dr.pv?`<p class="hint">Isianmu dirahasiakan: yang tercatat hanya bahwa kamu sudah mengisi hari ini.</p>`:items}
  <div class="ayi"><div><b>Rahasiakan isian ibadah</b><small>Boleh dikosongkan bila tidak berkenan terbuka. Tetap dihitung mengisi, tetapi tanpa poin ibadah.</small></div><button class="swt ${dr.pv?'on':''}" role="switch" aria-checked="${!!dr.pv}" data-a="ay-t" data-k="pv" ${edit?'':'disabled'} aria-label="Rahasiakan isian"><i></i></button></div>
  ${edit?`<div class="sumline"><button class="btn fill" data-a="ay-save" ${AY.busy?'disabled':''}>${AY.busy?'Menyimpan...':ent?'Perbarui ibadah':'Simpan ibadah'}</button></div>`:''}
  ${AY.msg?`<p class="hint" role="status">${esc(AY.msg)}</p>`:''}</div>`;
}
function ahFisik(pid,tgl){
  const c=ayCfg(),e=fsEntry(pid,tgl),edit=fsCanEdit(c,tgl),T=FS_T;
  const ok=tgl>=c.fsMulai&&tgl<=c.fsSelesai;
  if(!ok)return `<div class="aybox"><p class="hint">Tanggal ini di luar masa pembiasaan fisik (${tglId(c.fsMulai)} sampai ${tglId(c.fsSelesai)}).</p></div>`;
  return `<h4 style="margin:4px 0 2px">Target harian</h4><p class="hint" style="margin:0 0 6px">Push up ${T.pu} kali dan Harvard step (naik turun tangga) 1 menit, setiap hari.</p>
  ${ceklis(e)}
  ${!edit?`<p class="hint">${trLockMsg().replace('Pelacak aktif','Pengisian dibuka').replace('Pelacak bisa','Pengisian bisa').replace('direkam','diisi').replace('merekam','mengisi')}</p>`:''}
  <div class="fsgrid">${cntCard('pu','Push up',e,edit)}${tmCard('hs','Harvard step (naik turun tangga)','60',e,edit)}</div>
  ${weekCard(pid,tgl,edit)}
  ${trCard(e,edit)}${FS.msg?`<p class="hint" role="status">${esc(FS.msg)}</p>`:''}`;
}
function ahHikmah(pid,tgl){
  const c=ayCfg(),e=fsEntry(pid,tgl),edit=FS.tgl===tgl&&fsCanEdit(c,tgl),d=dayDoc('fis',pid),a=dayDoc('amy',pid);
  const riw=Object.keys(d).filter(t=>d[t]&&(d[t].il||d[t].st||d[t].hk)).sort().reverse().slice(0,20);
  const ide=['Satu hal yang kupelajari hari ini','Kejadian kecil yang mengingatkanku pada Allah','Yang membuatku bersyukur hari ini','Hambatan hari ini dan caraku menghadapinya'];
  return `<div class="aybox"><h4 style="margin:0">Hikmah dan tautan story · ${tglId(tgl)}</h4>
  <p class="hint" style="margin:0">Unggah rekaman atau kartu amalanmu ke Instagram story beserta hikmah, lalu tempel tautannya di sini. Hikmah ≥ 15 huruf dan tautan story yang valid masing-masing bernilai 2 poin.${c.igMention?` Mention ${esc(c.igMention)}.`:' Akun yang harus di-mention menyusul dari panitia.'} Arsipkan di highlight “${esc(c.igHighlight)}”.${c.stravaClub?` Club Strava: <a href="${esc(c.stravaClub)}" target="_blank" rel="noopener">gabung</a>.`:''}</p>
  <label class="ayi col"><b>Hikmah hari ini</b><textarea id="fs-hk" rows="4" maxlength="600" placeholder="${esc(ide[dayN(tgl)%ide.length])}" ${edit?'':'disabled'}>${esc(FS.hk)}</textarea><small class="hint">${FS.hk.length}/600 huruf. Hikmah ini ikut tersalin ke catatan Amyau.</small></label>
  <label class="ayi col"><b>Tautan Instagram story</b><input id="fs-il" type="url" inputmode="url" placeholder="https://www.instagram.com/stories/..." value="${esc(FS.il)}" ${edit?'':'disabled'}></label>
  <label class="ayi col"><b>Tautan Strava (opsional)</b><input id="fs-st" type="url" inputmode="url" placeholder="https://www.strava.com/activities/..." value="${esc(FS.st)}" ${edit?'':'disabled'}></label>
  <div class="ayi"><div><b>Sudah unggah story dan mention</b></div><button class="swt ${FS.ig?'on':''}" role="switch" aria-checked="${!!FS.ig}" data-a="fs-ig" ${edit?'':'disabled'} aria-label="Sudah unggah story"><i></i></button></div>
  <div class="sumline"><button class="btn fill" data-a="fs-bukti" ${edit&&!FS.busy?'':'disabled'}>Simpan hikmah dan story</button>${e.jk||e.pu1||e.hs?`<button class="btn gold" data-a="tr-card">Buat kartu story</button>`:''}</div>
  ${FS.msg?`<p class="hint" role="status">${esc(FS.msg)}</p>`:''}</div>
  <h4>Kumpulan story dan hikmahmu</h4>
  ${riw.length?`<div class="gtable"><table><thead><tr><th>Tanggal</th><th>Story</th><th>Hikmah</th></tr></thead><tbody>${riw.map(t=>{const f=d[t];return `<tr data-a="ay-day" data-d="${t}" tabindex="0"><td>${tglId(t)}</td><td>${f.il?`<a href="${esc(f.il)}" target="_blank" rel="noopener">buka</a>`:f.ig?'✓':'-'}${f.st?` · <a href="${esc(f.st)}" target="_blank" rel="noopener">Strava</a>`:''}</td><td>${esc((f.hk||(a[t]&&a[t].cat)||'').slice(0,90))}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="hint">Belum ada story atau hikmah yang tercatat.</p>'}`;
}
function ahClick(e,b){
  const a=b.dataset.a;
  if(a==='ah-seg'){AH.seg=b.dataset.k;AH.msg='';render();return true}
  return false;
}
setInterval(()=>{try{const s=document.querySelector('#ahstrip .ayd.on');if(s&&!window.__ahSc){window.__ahSc=1;s.scrollIntoView({inline:'center',block:'nearest'})}if(!s)window.__ahSc=0}catch(_){}},1200);

/* ---------- semangat: konfeti saat poin harian mencapai 80% ---------- */
function ahCheer(){
  const pid=pidNow();if(!pid)return;const tgl=AY.sel||wibNow().tgl,d=ahDay(pid,tgl);
  if(!d.mx||d.p/d.mx<.8)return;
  const key='sls_cheer_'+pid+'_'+tgl;if(lsGet(key))return;lsSet(key,'1');
  const host=document.createElement('div');host.className='confetti';host.setAttribute('aria-hidden','true');
  const cols=['#a63a2a','#e3b95a','#2e9e44','#fff3c4','#8a2222'];
  for(let i=0;i<42;i++){const s=document.createElement('i');s.style.left=(Math.random()*100)+'%';s.style.background=cols[i%cols.length];s.style.animationDelay=(Math.random()*.5)+'s';s.style.animationDuration=(1.6+Math.random()*1.2)+'s';s.style.transform='rotate('+(Math.random()*360)+'deg)';host.appendChild(s)}
  document.body.appendChild(host);setTimeout(()=>host.remove(),3400);
  try{toast('Mantap! Poin hari ini '+d.p+' dari '+d.mx+'. Istiqamah ya.');sx('win')}catch(_){}
}
