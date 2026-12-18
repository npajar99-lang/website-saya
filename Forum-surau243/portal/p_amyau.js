/* ================= v13: Amyau, pembiasaan fisik (tracker), ayat harian, posttest ================= */
const AYC0={amMulai:'2026-12-10',amSelesai:'2026-12-26',fsMulai:'2026-12-10',fsSelesai:'2027-01-28',batas:'22:00',mundur:0,stravaClub:'',igMention:'',igHighlight:'SLS Forum Surau',tgHal:3};
function ayCfg(){const d=S.db&&S.db.get('config/amy');return Object.assign({},AYC0,d&&typeof d==='object'?d:{})}
function p2(n){return String(n).padStart(2,'0')}
function wibNow(){const d=new Date(Date.now()+7*36e5);return{tgl:d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate()),jam:p2(d.getUTCHours())+':'+p2(d.getUTCMinutes())}}
function dayN(s){const x=String(s).split('-');return Date.UTC(+x[0],+x[1]-1,+x[2])/864e5}
function dayStr(n){const d=new Date(n*864e5);return d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate())}
function dayList(a,b){const r=[];for(let n=dayN(a);n<=dayN(b)&&r.length<120;n++)r.push(dayStr(n));return r}
const HARI_N=['Min','Sen','Sel','Rab','Kam','Jum','Sab'],BLN_N=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
function dow(s){return new Date(dayN(s)*864e5).getUTCDay()}
function tglId(s){const d=new Date(dayN(s)*864e5);return HARI_N[d.getUTCDay()]+', '+d.getUTCDate()+' '+BLN_N[d.getUTCMonth()]}
function sisaTutup(c){const w=wibNow(),a=w.jam.split(':'),b=c.batas.split(':'),m=(+b[0]*60+ +b[1])-(+a[0]*60+ +a[1]);const mu=c.amMulai<c.fsMulai?c.amMulai:c.fsMulai,se=c.amSelesai>c.fsSelesai?c.amSelesai:c.fsSelesai;if(w.tgl<mu)return'dibuka mulai '+tglId(mu);if(w.tgl>se)return'masa pengisian sudah berakhir';if(m<0)return'hari ini sudah ditutup, buka lagi besok';return m>=60?Math.floor(m/60)+' jam '+m%60+' menit lagi':m+' menit lagi'}
function pidNow(){return S.auth&&S.auth.role==='peserta'?S.auth.id:null}
function dayDoc(pre,pid){const d=S.db&&S.db.get(pre+'/'+pid);return d&&d.d?d.d:{}}
function injectDoc(key,v,at){if(S.db&&S.db.inject)S.db.inject(key,v,at)}
function nfmt(x,d){return (Math.round(x*Math.pow(10,d||0))/Math.pow(10,d||0)).toString().replace('.',',')}
function durFmt(s){s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return(h?h+':'+p2(m):m)+':'+p2(s%60)}

/* ---------- ayat harian (hanya di beranda sebelum masuk) ---------- */
let AYT=null,AYT_ERR=false,AYT_SEL=null,AYT_R=false;
function ayatLoad(){if(AYT||AYT_ERR||AYT==='load')return;AYT='load';fetch('data/ayat.json?v=15').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{AYT=j;try{softRender()}catch(_){}}).catch(()=>{AYT=null;AYT_ERR=true})}
function ayatHariIni(){if(!AYT||AYT==='load'||!AYT.v)return null;const n=AYT.v.length,i=((Math.floor(dayN(wibNow().tgl)-dayN('2026-12-01'))%n)+n)%n;return AYT.v[i]}
let AYT_OPEN=false;
function ayatCard(){
  ayatLoad();const hari=ayatHariIni();if(!hari)return '';
  const a=(AYT_SEL&&AYT.v.find(x=>x.r===AYT_SEL))||hari,lain=a!==hari,rantau=AYT.v.filter(x=>x.t==='r');
  return `<section class="ayt" aria-label="Ayat hari ini"><div class="ayt-h"><span>${lain?'Ayat tentang rantau':'Ayat hari ini'}</span><em>QS ${esc(a.sn)} ${esc(a.r)}</em></div>
  <div class="ar" lang="ar" dir="rtl">${esc(a.ar)}</div><p class="ayt-id">${esc(a.id)}</p>
  <div class="sumline"><button class="btn sm" data-a="ayt-t" aria-expanded="${AYT_OPEN}">${AYT_OPEN?'Sembunyikan renungan':'Renungan hari ini'}</button>${lain?'<button class="btn sm gold" data-a="ayt-hari">Kembali ke ayat hari ini</button>':''}</div>
  ${AYT_OPEN?`<div class="ayt-rn"><h4>Maknanya</h4><p>${esc(a.mk)}</p><h4>Untuk semangatmu</h4><p>${esc(a.mv)}</p>
  <div class="sumline"><button class="btn sm" data-a="ayt-baca" data-r="${esc(a.r)}">Baca surahnya</button><button class="btn sm" data-a="ayt-rantau" aria-expanded="${AYT_R}">${AYT_R?'Tutup daftar ayat rantau':'Ayat lain tentang rantau ('+rantau.length+')'}</button></div>
  ${AYT_R?`<div class="ayt-chips" role="list">${rantau.map(x=>`<button role="listitem" class="chip${x.r===a.r?' on':''}" data-a="ayt-pick" data-r="${esc(x.r)}">${esc(x.sn)} ${esc(x.r)}</button>`).join('')}</div>`:''}</div>`:''}</section>`;
}

/* ---------- Amyau ---------- */
const AY_N=[
 {k:'w',t:'Sholat wajib',tp:'n',max:5,u:'dari 5 waktu',tg:'5 waktu, diusahakan berjamaah'},
 {k:'dh',t:'Sholat Dhuha',tp:'b',tg:'4 rakaat'},
 {k:'qy',t:'Qiyamul lail',tp:'b',tg:'4 rakaat'},
 {k:'rw',t:'Sholat sunnah rawatib',tp:'b',tg:'sebelum atau sesudah sholat fardhu'},
 {k:'tl',t:'Qiraatul Qur’an',tp:'n',max:300,u:'halaman',tg:'5 lembar (10 halaman) selama forum'},
 {k:'dp',t:'Dzikir pagi',tp:'b',tg:'setiap pagi'},
 {k:'dg',t:'Dzikir petang',tp:'b',tg:'setiap sore'},
 {k:'ol',t:'Olahraga',tp:'b',tg:'sekali selama forum'},
 {k:'sd',t:'Sedekah',tp:'b',tg:'1 kali selama forum'},
 {k:'kh',t:'Membaca Surah Al-Kahfi',tp:'b',tg:'min. 10 ayat, hari Jumat',jum:1}];
const AY_B=[
 {k:'ol',t:'Olahraga',tp:'b',tg:'sekali selama forum'},
 {k:'dp',t:'Dzikir pagi',tp:'b'},{k:'dg',t:'Dzikir petang',tp:'b'},
 {k:'sh',t:'Sholawat',tp:'b',tg:'minimal 1 kali selama forum'},
 {k:'sd',t:'Sedekah',tp:'b',tg:'1 kali selama forum'},
 {k:'bk',t:'Membaca buku',tp:'n',max:300,u:'halaman',tg:'5 lembar selama forum'}];
const AY={sel:null,dr:{},busy:0,msg:''};
function ayItems(bh,tgl){return(bh?AY_B:AY_N).filter(i=>!i.jum||dow(tgl)===5)}
function ayCanEdit(c,tgl){const w=wibNow();if(tgl<c.amMulai||tgl>c.amSelesai||tgl>w.tgl)return false;const sel=dayN(w.tgl)-dayN(tgl);if(sel>c.mundur)return false;if(sel===0&&w.jam>c.batas)return false;return true}
function ayDraft(pid,tgl){if(!AY.dr[tgl]){const e=dayDoc('amy',pid)[tgl];AY.dr[tgl]=e?Object.assign({},e):{};delete AY.dr[tgl].t}return AY.dr[tgl]}
function ayStat(pid){
  const c=ayCfg(),d=dayDoc('amy',pid),days=dayList(c.amMulai,c.amSelesai),w=wibNow();
  let isi=0,wj=0,wn=0,tl=0,pv=0;const per={};
  days.forEach(t=>{const e=d[t];if(!e)return;isi++;if(e.pv){pv++;return}if(e.w!=null){wj+=e.w;wn++}tl+=(e.tl||0)+(e.bk||0);['dh','qy','rw','dp','dg','ol','sd','kh','sh'].forEach(k=>{if(e[k])per[k]=(per[k]||0)+1})});
  const lalu=days.filter(t=>t<=w.tgl).length;
  return{isi,lalu,total:days.length,wj,wn,tl,pv,per};
}
function amyauTab(pid){
  const c=ayCfg(),w=wibNow(),days=dayList(c.amMulai,c.amSelesai),jk=((BY[pid]||{}).m||{}).jk;
  if(!AY.sel||days.indexOf(AY.sel)<0)AY.sel=days.indexOf(w.tgl)>=0?w.tgl:(w.tgl<c.amMulai?c.amMulai:c.amSelesai);
  const tgl=AY.sel,doc=dayDoc('amy',pid),ent=doc[tgl],edit=ayCanEdit(c,tgl),dr=ayDraft(pid,tgl),bh=!!dr.bh,st=ayStat(pid);
  const strip=days.map(t=>{const e=doc[t],cls=['ayd'];if(t===tgl)cls.push('on');if(e)cls.push('ok');else if(t<w.tgl&&!ayCanEdit(c,t))cls.push('miss');if(t===w.tgl)cls.push('today');
    return `<button class="${cls.join(' ')}" data-a="ay-day" data-d="${t}" aria-label="${tglId(t)}${e?', sudah diisi':''}"><small>${HARI_N[dow(t)]}</small><b>${+t.slice(8)}</b><i>${e?'✓':(t<w.tgl&&!ayCanEdit(c,t)?'–':'')}</i></button>`}).join('');
  const items=ayItems(bh,tgl).map(i=>{
    if(i.tp==='b')return `<div class="ayi"><div><b>${i.t}</b>${i.tg?`<small>${i.tg}</small>`:''}</div><button class="swt ${dr[i.k]?'on':''}" role="switch" aria-checked="${!!dr[i.k]}" aria-label="${i.t}" data-a="ay-t" data-k="${i.k}" ${edit?'':'disabled'}><i></i></button></div>`;
    const v=dr[i.k]||0;
    return `<div class="ayi"><div><b>${i.t}</b><small>${i.tg||''}</small></div><div class="ayn"><button class="btn sm" data-a="ay-n" data-k="${i.k}" data-s="-1" data-m="${i.max}" ${edit?'':'disabled'} aria-label="Kurangi ${i.t}">−</button><span class="num"><b>${v}</b> ${i.u}</span><button class="btn sm" data-a="ay-n" data-k="${i.k}" data-s="1" data-m="${i.max}" ${edit?'':'disabled'} aria-label="Tambah ${i.t}">+</button></div></div>`}).join('');
  const pctM=st.lalu?Math.round(st.isi/st.lalu*100):0;
  return `<div class="pdata"><div><small>Masa pengisian</small><b>${tglId(c.amMulai)} sampai ${tglId(c.amSelesai)}</b></div><div><small>Batas tiap hari</small><b>pukul ${c.batas.replace(':','.')} WIB</b></div><div><small>Terisi</small><b>${st.isi} dari ${st.lalu} hari berjalan (${pctM}%)</b></div><div><small>Qiraatul Qur’an / buku</small><b>${st.tl} halaman</b></div></div>
  <p class="hint">Isi jujur setiap hari sebelum pukul ${c.batas.replace(':','.')} WIB. Hari yang terlewat tidak bisa diisi susulan${c.mundur?` (kecuali ${c.mundur} hari ke belakang)`:''}. ${w.tgl>=c.amMulai&&w.tgl<=c.amSelesai?`Hari ini ${sisaTutup(c)}.`:''}</p>
  <div class="aystrip" role="group" aria-label="Pilih tanggal">${strip}</div>
  <div class="aybox"><h3 style="margin:0 0 4px">${tglId(tgl)}${ent?' · <span class="chip ok">sudah diisi</span>':''}</h3>
  ${!edit&&!ent?`<p class="hint">Hari ini belum bisa diisi atau batasnya sudah lewat.</p>`:''}
  ${jk==='P'?`<div class="ayi"><div><b>Sedang berhalangan</b><small>Memakai daftar amalan khusus putri yang berhalangan</small></div><button class="swt ${bh?'on':''}" role="switch" aria-checked="${bh}" data-a="ay-t" data-k="bh" ${edit?'':'disabled'} aria-label="Sedang berhalangan"><i></i></button></div>`:''}
  ${dr.pv?`<p class="hint">Isianmu dirahasiakan: yang tercatat hanya bahwa kamu sudah mengisi hari ini.</p>`:items}
  <div class="ayi"><div><b>Rahasiakan isian</b><small>Boleh dikosongkan bila tidak berkenan terbuka. Tetap dihitung mengisi sebagai keaktifan.</small></div><button class="swt ${dr.pv?'on':''}" role="switch" aria-checked="${!!dr.pv}" data-a="ay-t" data-k="pv" ${edit?'':'disabled'} aria-label="Rahasiakan isian"><i></i></button></div>
  ${dr.pv?'':`<label class="ayi col"><b>Catatan (opsional)</b><textarea id="ay-cat" maxlength="300" rows="2" ${edit?'':'disabled'} placeholder="Hikmah atau kendala hari ini">${esc(dr.cat||'')}</textarea></label>`}
  ${edit?`<div class="sumline"><button class="btn fill" data-a="ay-save" ${AY.busy?'disabled':''}>${AY.busy?'Menyimpan...':ent?'Perbarui isian':'Simpan isian'}</button></div>`:''}
  ${AY.msg?`<p class="hint" role="status">${esc(AY.msg)}</p>`:''}</div>
  <p class="hint">Amalan olahraga yang kamu catat di tab Fisik tidak otomatis mengisi formulir ini. Jam di sini memakai jam HP-mu, sedangkan batas resmi dihitung server (WIB).</p>`;
}
async function aySave(){
  const pid=pidNow();if(!pid||AY.busy)return;const c=ayCfg(),tgl=AY.sel,dr=ayDraft(pid,tgl),bh=!!dr.bh;
  const v={};if(dr.pv){v.pv=1;if(bh)v.bh=1}else{v.bh=bh?1:0;ayItems(bh,tgl).forEach(i=>{v[i.k]=i.tp==='b'?(dr[i.k]?1:0):(dr[i.k]||0)});const ct=FS.hk||dr.cat;if(ct)v.cat=String(ct).slice(0,300)}
  AY.busy=1;AY.msg='';render();
  try{const j=await S.db.call('amy',{tgl,v});injectDoc('amy/'+pid,j.value,j.at);delete AY.dr[tgl];AY.msg='Tersimpan '+new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});toast('Amyau tersimpan');try{sx('ok')}catch(_){}setTimeout(()=>{try{ahCheer()}catch(_){}},400)}
  catch(e){AY.msg=e.message||'Gagal menyimpan';toast(AY.msg)}
  AY.busy=0;render();
}

/* ---------- Pembiasaan fisik ---------- */
/* Target fisik SLS (Des 2026): harian push up 10 kali dan Harvard step 1 menit;
   sepekan sekali (Senin sampai Minggu) lari 2 km dan jalan 1 km. Satu hari hanya menyimpan satu catatan jalan atau lari. */
const FS_T={pu:10,hs:60,jalan:1,lari:2,seri:1};
function fsTgt(jk){return{pu:10,hs:60,jalan:1,lari:2,seri:1}}
function fsUse(pid){const m=BY[pid];Object.assign(FS_T,fsTgt(m&&m.m.jk));return FS_T}
const FS={tgl:null,cnt:{pu:[0,0],sq:[0,0]},set:{pu:0,sq:0},tm:{k:null,run:0,t0:0,el:0,beeped:0},busy:0,msg:'',man:0,mk:'',mm:'',st:'',il:'',ig:0,hk:'',inited:''};
const TR={ap:1,autop:0,still:0,lk:'',lat:0,perm:'',fix:'',geo:0,on:0,pause:0,mode:'jalan',pts:[],dist:0,acc:0,t0:0,last:null,wid:null,tm:null,wl:null,sat:'',rej:0,splits:[],nextKm:1,store:0};
function fsEntry(pid,tgl){return dayDoc('fis',pid)[tgl]||{}}
function fsCanEdit(c,tgl){const w=wibNow();if(tgl<c.fsMulai||tgl>c.fsSelesai||tgl>w.tgl)return false;const sel=dayN(w.tgl)-dayN(tgl);if(sel>c.mundur)return false;if(sel===0&&w.jam>c.batas)return false;return true}
function fsPu(e){return(e.pu1||0)+(e.pu2||0)}
function fsDoneList(e,T){T=T||FS_T;return[fsPu(e)>=T.pu,(e.hs||0)>=T.hs]}
/* pekan Senin sampai Minggu, dipotong ke masa fisik */
function fsWeekOf(tgl){const c=ayCfg(),n=dayN(tgl),m=n-(dow(tgl)+6)%7;let a=dayStr(m),b=dayStr(m+6);if(a<c.fsMulai)a=c.fsMulai;if(b>c.fsSelesai)b=c.fsSelesai;return{a,b}}
function fsWeek(pid,tgl){const T=FS_T,d=dayDoc('fis',pid),r=fsWeekOf(tgl);let lari=0,jalan=0,tL='',tJ='';
  dayList(r.a,r.b).forEach(t=>{const e=d[t];if(!e||!e.jk)return;if(e.jm==='lari'&&e.jk>lari){lari=e.jk;tL=t}if(e.jm==='jalan'&&e.jk>jalan){jalan=e.jk;tJ=t}});
  return{a:r.a,b:r.b,lari,jalan,tL,tJ,okL:lari>=T.lari,okJ:jalan>=T.jalan}}
function fsWeeks(pid){const c=ayCfg(),w=wibNow().tgl,to=w<c.fsSelesai?w:c.fsSelesai,L=[];if(to<c.fsMulai)return L;let t=c.fsMulai;
  while(t<=to&&L.length<30){const k=fsWeek(pid,t);L.push(k);t=dayStr(dayN(k.b)+1)}return L}
function weekCard(pid,tgl,edit){const T=FS_T,k=fsWeek(pid,tgl),w=wibNow().tgl;
  const it=(ok,lab,v,t)=>`<div class="ayi"><div><b>${ok?'✓':'○'} ${lab}</b><small>${v?'Terjauh pekan ini '+nfmt(v,2)+' km ('+tglId(t)+')':'Belum ada catatan pekan ini'}</small></div><span class="chip ${ok?'ok':''}">${ok?'Tercapai':'Belum'}</span></div>`;
  return `<div class="aybox wkc"><h4 style="margin:0">Target pekan ini</h4><p class="hint" style="margin:0">${tglId(k.a)} sampai ${tglId(k.b)}${w>=k.a&&w<=k.b?'':' (pekan tanggal yang dipilih)'}. Cukup sekali dalam sepekan, di hari mana saja.</p>
  ${it(k.okL,'Lari '+nfmt(T.lari,1)+' km',k.lari,k.tL)}${it(k.okJ,'Jalan '+nfmt(T.jalan,1)+' km',k.jalan,k.tJ)}
  <p class="hint" style="margin:4px 0 0">Rekam lari dan jalan di hari yang berbeda: satu hari hanya menyimpan satu catatan jalan atau lari.</p></div>`}
function fsInit(pid,pick){
  const w=wibNow().tgl,c=ayCfg(),tgl=pick&&pick>=c.fsMulai&&pick<=c.fsSelesai?pick:(w<c.fsMulai?c.fsMulai:w>c.fsSelesai?c.fsSelesai:w);
  if(FS.inited===pid+'|'+tgl)return;FS.inited=pid+'|'+tgl;FS.tgl=tgl;
  const e=fsEntry(pid,tgl);FS.cnt={pu:[e.pu1||0,e.pu2||0],sq:[e.sq1||0,e.sq2||0]};FS.set={pu:0,sq:0};FS.st=e.st||'';FS.il=e.il||'';FS.ig=e.ig?1:0;FS.hk=e.hk||'';FS.msg='';
}
function fsTotals(pid){const c=ayCfg(),d=dayDoc('fis',pid),T=FS_T;let hari=0,km=0,pu=0,hs=0,lengkap=0;dayList(c.fsMulai,c.fsSelesai).forEach(t=>{const e=d[t];if(!e)return;hari++;km+=e.jk||0;pu+=fsPu(e);hs+=e.hs||0;if(fsDoneList(e,T).every(Boolean))lengkap++});
  const W=fsWeeks(pid);return{hari,km,pu,hs,lengkap,pk:W.length,pkL:W.filter(x=>x.okL).length,pkJ:W.filter(x=>x.okJ).length,W}}
function ceklis(e){const T=FS_T,L=fsDoneList(e,T),N=['Push up '+T.pu+' kali','Harvard step '+(T.hs%60?T.hs+' detik':T.hs/60+' menit')];
  return `<div class="fsck">${L.map((x,i)=>`<span class="${x?'ok':''}">${x?'✓':'○'} ${N[i]}</span>`).join('')}</div>`}
function cntCard(k,ju,e,edit){
  const c=FS.cnt[k],s=FS.set[k];
  return `<div class="fsc"><h4>${ju}</h4><p class="hint" style="margin:0">Target ${FS_T.seri>1?FS_T.seri+' seri × ':''}${FS_T[k]} kali. Ketuk tombol besar tiap satu kali.</p>
  <div class="fsset" role="group" aria-label="Pilih seri">${[0,1].slice(0,FS_T.seri).map(i=>`<button class="${s===i?'on':''}" data-a="fs-set" data-k="${k}" data-i="${i}">Seri ${i+1}: <b class="num">${c[i]}</b>/${FS_T[k]}</button>`).join('')}</div>
  <button class="fsbig" data-a="fs-c" data-k="${k}" ${edit?'':'disabled'} aria-label="Tambah satu ${ju}">+1</button>
  <div class="sumline"><button class="btn sm" data-a="fs-m" data-k="${k}" ${edit?'':'disabled'}>Kurangi 1</button><button class="btn sm" data-a="fs-z" data-k="${k}" ${edit?'':'disabled'}>Ulang seri ini</button><button class="btn fill sm" data-a="fs-sv" data-k="${k}" ${edit&&!FS.busy?'':'disabled'}>Simpan</button></div></div>`;
}
function tmCard(k,ju,tg,e,edit){tg=FS_T[k];
  const run=FS.tm.k===k&&FS.tm.run,el=FS.tm.k===k?FS.tm.el:0,saved=e[k]||0;
  return `<div class="fsc"><h4>${ju}</h4><p class="hint" style="margin:0">Target ${FS_T[k]} detik. Tersimpan hari ini: <b class="num">${saved}</b> detik.</p>
  <div class="fsbig tmv num" id="fs-tmv-${k}" aria-live="off">${Math.floor(el)}</div>
  <div class="sumline"><button class="btn ${run?'':'fill'} sm" data-a="fs-tm" data-k="${k}" ${edit?'':'disabled'}>${run?'Berhenti':'Mulai'}</button><button class="btn sm" data-a="fs-tmz" data-k="${k}">Atur ulang</button><button class="btn fill sm" data-a="fs-tms" data-k="${k}" ${edit&&!run&&el>0&&!FS.busy?'':'disabled'}>Simpan ${Math.floor(el)} detik</button></div></div>`;
}
async function fsSend(v,okMsg){
  const pid=pidNow();if(!pid||FS.busy)return false;FS.busy=1;FS.msg='';render();
  try{const j=await S.db.call('fis',{tgl:FS.tgl,v});injectDoc('fis/'+pid,j.value,j.at);FS.msg=okMsg||'Tersimpan';toast(FS.msg);FS.busy=0;render();setTimeout(()=>{try{ahCheer()}catch(_){}},400);return true}
  catch(e){FS.msg=e.message||'Gagal menyimpan';toast(FS.msg);FS.busy=0;render();return false}
}
function fsBeep(n){try{sxTone(n?1046:740,.09,'square',.12)}catch(_){}try{if(navigator.vibrate)navigator.vibrate(n?[60,40,60]:15)}catch(_){}}

/* penghitung waktu (plank, Harvard step) */
let FS_TI=null;
function fsTmTick(){
  const t=FS.tm;if(!t.run){clearInterval(FS_TI);FS_TI=null;return}
  t.el=(Date.now()-t.t0)/1000;const x=document.getElementById('fs-tmv-'+t.k);if(x)x.textContent=Math.floor(t.el);
  if(!t.beeped&&t.el>=60){t.beeped=1;fsBeep(1)}
}
function fsTmToggle(k){
  const t=FS.tm;
  if(t.run){t.run=0;t.el=(Date.now()-t.t0)/1000;clearInterval(FS_TI);FS_TI=null;render();return}
  FS.tm={k,run:1,t0:Date.now(),el:0,beeped:0};clearInterval(FS_TI);FS_TI=setInterval(fsTmTick,200);render();
}

/* ---------- pelacak jalan dan lari (GPS) ---------- */
function hav(a,b){const R=6371000,r=Math.PI/180,dl=(b.la-a.la)*r,dn=(b.lo-a.lo)*r,x=Math.sin(dl/2)**2+Math.cos(a.la*r)*Math.cos(b.la*r)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.min(1,Math.sqrt(x)))}
function trEl(){return TR.on?(TR.pause?TR.acc:TR.acc+Date.now()-TR.t0):TR.acc}
function trSave(){try{lsSet('sls_trk',JSON.stringify({m:TR.mode,d:TR.dist,a:trEl(),p:TR.pts.filter((_,i)=>i%Math.ceil(TR.pts.length/600||1)===0),s:TR.splits,tg:FS.tgl}))}catch(_){}}
function trLoadSaved(){try{const j=JSON.parse(lsGet('sls_trk')||'null');return j&&j.tg===wibNow().tgl&&j.d>0?j:null}catch(_){return null}}
function trPos(p){
  if(!TR.on)return;const c=p.coords;
  if(TR.pause){
    if(!TR.autop||c.accuracy>40)return;
    const q={la:c.latitude,lo:c.longitude,t:p.timestamp};
    if(TR.last&&hav(TR.last,q)>8){TR.pause=0;TR.autop=0;TR.still=0;TR.t0=Date.now();TR.last=null;TR.sat='Lanjut otomatis';fsBeep(0);render()}
    return;
  }
  if(c.accuracy>40){TR.sat='Sinyal GPS lemah (akurasi '+Math.round(c.accuracy)+' m), menunggu sinyal lebih baik';trPaint();return}
  TR.sat='';const pt={la:c.latitude,lo:c.longitude,t:p.timestamp};TR.fix=Math.round(c.accuracy)+' m';if(!TR.lat)TR.lat=pt.la;
  if(TR.last){
    const d=hav(TR.last,pt),dt=(pt.t-TR.last.t)/1000;if(dt<=0)return;
    if(d<Math.max(3,c.accuracy*.5)){
      if(TR.ap&&dt>=1){if(!TR.still)TR.still=pt.t;else if(pt.t-TR.still>20000&&TR.dist>20){TR.acc+=Date.now()-TR.t0;TR.pause=1;TR.autop=1;TR.sat='Dijeda otomatis karena diam. Lanjut sendiri saat kamu bergerak.';render()}}
      return}
    TR.still=0;
    if(d/dt>(TR.mode==='lari'?9:6)){TR.rej++;TR.sat='Satu lompatan lokasi diabaikan (terlalu cepat untuk '+TR.mode+')';return}
    TR.dist+=d;
    while(TR.dist/1000>=TR.nextKm){TR.splits.push(trEl());TR.nextKm++;fsBeep(1)}
  }
  TR.last=pt;TR.pts.push(pt);if(TR.pts.length>5000)TR.pts=TR.pts.filter((_,i)=>i%2===0);
  trPaint();
}
function trErr(e){TR.sat=e&&e.code===1?'Izin lokasi ditolak. Aktifkan izin lokasi untuk situs ini di pengaturan browser, atau pakai isian manual.':'Lokasi belum terbaca. Pastikan GPS aktif dan kamu berada di tempat terbuka.';trPaint()}
async function trWake(){try{if(navigator.wakeLock){TR.wl=await navigator.wakeLock.request('screen')}}catch(_){}}
function trStart(mode,pre){
  if(!navigator.geolocation){toast('Browser ini tidak mendukung GPS. Pakai isian manual.');return}
  if(TR.on)return;
  Object.assign(TR,{on:1,pause:0,autop:0,still:0,lk:'',mode,pts:[],dist:0,acc:0,t0:Date.now(),last:null,sat:'Mencari sinyal GPS...',rej:0,splits:[],nextKm:1});
  if(pre){TR.mode=pre.m;TR.dist=pre.d;TR.acc=pre.a;TR.pts=pre.p||[];TR.splits=pre.s||[];TR.nextKm=Math.floor(pre.d/1000)+1;TR.last=null}
  TR.wid=navigator.geolocation.watchPosition(trPos,trErr,{enableHighAccuracy:true,maximumAge:2000,timeout:30000});
  clearInterval(TR.tm);TR.tm=setInterval(()=>{trPaint();if(++TR.store%15===0)trSave()},1000);trWake();render();
}
function trPause(){if(!TR.on)return;if(TR.pause){TR.pause=0;TR.autop=0;TR.still=0;TR.t0=Date.now();TR.last=null}else{TR.acc+=Date.now()-TR.t0;TR.pause=1;TR.autop=0}render()}
function trStop(){
  if(TR.wid!=null)try{navigator.geolocation.clearWatch(TR.wid)}catch(_){}
  TR.wid=null;clearInterval(TR.tm);TR.tm=null;if(TR.wl)try{TR.wl.release()}catch(_){}TR.wl=null;
  if(TR.on&&!TR.pause)TR.acc+=Date.now()-TR.t0;TR.on=0;TR.pause=0;
}
function trPace(dist,ms){if(dist<30)return'--:--';const s=ms/1000/(dist/1000);return Math.floor(s/60)+':'+p2(Math.round(s%60)).replace(/^60$/,'59')}
function trRoute(){
  const P=TR.pts;if(P.length<2)return '<text x="150" y="85" text-anchor="middle" fill="currentColor" opacity=".5" font-size="12">Rute muncul saat kamu mulai bergerak</text>';
  let a=1e9,b=-1e9,c=1e9,d=-1e9;P.forEach(p=>{a=Math.min(a,p.la);b=Math.max(b,p.la);c=Math.min(c,p.lo);d=Math.max(d,p.lo)});
  const kx=Math.cos((a+b)/2*Math.PI/180),w=Math.max((d-c)*kx,1e-5),h=Math.max(b-a,1e-5),s=Math.min(280/w,150/h),ox=(300-w*s)/2,oy=(170-h*s)/2;
  const pts=P.map(p=>((p.lo-c)*kx*s+ox).toFixed(1)+','+(170-((p.la-a)*s+oy)).toFixed(1));
  const l=pts[pts.length-1].split(',');
  return `<polyline points="${pts.join(' ')}" fill="none" stroke="var(--merah)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${pts[0].split(',')[0]}" cy="${pts[0].split(',')[1]}" r="5" fill="#2e7d32"/><circle cx="${l[0]}" cy="${l[1]}" r="6" fill="var(--emas)" stroke="#fff" stroke-width="2"/>`;
}
function trSpd(){const el=trEl();return el>5000&&TR.dist>20?nfmt(TR.dist/1000/(el/3600000),1):'0'}
function trPaint(){
  const g=id=>document.getElementById(id);if(!g('tr-km'))return;
  const el=trEl(),tg=TR.mode==='lari'?FS_T.lari:FS_T.jalan;
  g('tr-km').textContent=nfmt(TR.dist/1000,2);g('tr-t').textContent=durFmt(el/1000);g('tr-pace').textContent=trPace(TR.dist,el);
  g('tr-spd').textContent=trSpd();const kc=g('tr-kc');if(kc)kc.textContent=trKcal(TR.dist,TR.mode);
  const bar=g('tr-bar');if(bar)bar.style.width=Math.min(100,TR.dist/1000/tg*100)+'%';
  const s=g('tr-sat');if(s)s.textContent=TR.sat||(TR.on?(TR.pause?'Dijeda':'GPS aktif'):'');
  const r=g('tr-svg');if(r)r.innerHTML=trRoute();
}

/* ---------- izin lokasi, kalori, rute, kartu story ---------- */
const KG=()=>{const v=parseFloat(lsGet('sls_kg')||'');return v>=30&&v<=200?v:60};
function trKcal(dist,mode){return Math.round(dist/1000*KG()*(mode==='lari'?1.0:0.55))}
function trConsent(){return lsGet('sls_gpsok')==='1'}
async function trPermLoad(){
  try{if(navigator.permissions&&navigator.permissions.query){const r=await navigator.permissions.query({name:'geolocation'});TR.perm=r.state;r.onchange=()=>{TR.perm=r.state;try{softRender()}catch(_){}};return}}catch(_){}
  TR.perm='unknown';
}
function trAllow(){
  if(!navigator.geolocation){toast('Browser ini tidak mendukung lokasi');return}
  lsSet('sls_gpsok','1');TR.sat='Meminta izin lokasi, ketuk Izinkan pada kotak dari browser...';render();
  navigator.geolocation.getCurrentPosition(p=>{TR.perm='granted';TR.fix=Math.round(p.coords.accuracy)+' m';TR.lat=p.coords.latitude;TR.here={la:p.coords.latitude,lo:p.coords.longitude};TR.sat='Lokasi terdeteksi (akurasi '+TR.fix+')';render();trGeocode(true)},
    e=>{TR.perm=e&&e.code===1?'denied':TR.perm;trErr(e);render()},{enableHighAccuracy:true,timeout:20000,maximumAge:5000});
}
async function trGeocode(quiet){
  const h=TR.here||TR.pts[TR.pts.length-1]&&{la:TR.pts[TR.pts.length-1].la,lo:TR.pts[TR.pts.length-1].lo};
  if(!h){if(!quiet)toast('Belum ada lokasi. Izinkan lokasi dulu.');return}
  if(TR.geo)return;TR.geo=1;
  try{
    const r=await fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=16&accept-language=id&lat='+h.la.toFixed(5)+'&lon='+h.lo.toFixed(5));
    const j=await r.json(),a=j.address||{};
    const nm=[a.road||a.neighbourhood||a.suburb,a.village||a.suburb||a.city_district,a.city||a.town||a.county].filter(Boolean);
    TR.lk=(nm.join(', ')||j.display_name||'').slice(0,80);
  }catch(_){if(!quiet)toast('Nama tempat belum bisa diambil. Koordinat tetap tersimpan di rute.')}
  TR.geo=0;try{softRender()}catch(_){}
}
function trEncode(P){
  if(!P||P.length<2)return '';
  let step=Math.max(1,Math.ceil(P.length/260)),q=P.filter((_,i)=>i%step===0);if(q[q.length-1]!==P[P.length-1])q.push(P[P.length-1]);
  const f=x=>Math.round(x*1e5);let s=f(q[0].la)+','+f(q[0].lo);
  for(let i=1;i<q.length;i++)s+=';'+(f(q[i].la)-f(q[i-1].la))+','+(f(q[i].lo)-f(q[i-1].lo));
  while(s.length>3500&&q.length>10){q=q.filter((_,i)=>i%2===0||i===q.length-1);s=f(q[0].la)+','+f(q[0].lo);for(let i=1;i<q.length;i++)s+=';'+(f(q[i].la)-f(q[i-1].la))+','+(f(q[i].lo)-f(q[i-1].lo))}
  return s;
}
function trDecode(s){
  try{let a=0,o=0;return String(s||'').split(';').filter(Boolean).map((z,i)=>{const w=z.split(',');a=i?a+(+w[0]):+w[0];o=i?o+(+w[1]):+w[1];return{la:a/1e5,lo:o/1e5}}).filter(p=>isFinite(p.la)&&isFinite(p.lo))}catch(_){return[]}
}
function trSvg(P,w,h){
  w=w||300;h=h||170;if(!P||P.length<2)return '';
  let a=1e9,b=-1e9,c=1e9,d=-1e9;P.forEach(p=>{a=Math.min(a,p.la);b=Math.max(b,p.la);c=Math.min(c,p.lo);d=Math.max(d,p.lo)});
  const kx=Math.cos((a+b)/2*Math.PI/180),ww=Math.max((d-c)*kx,1e-5),hh=Math.max(b-a,1e-5),s=Math.min((w-20)/ww,(h-20)/hh),ox=(w-ww*s)/2,oy=(h-hh*s)/2;
  const pts=P.map(p=>((p.lo-c)*kx*s+ox).toFixed(1)+','+(h-((p.la-a)*s+oy)).toFixed(1));
  const l=pts[pts.length-1].split(','),f=pts[0].split(',');
  return `<svg viewBox="0 0 ${w} ${h}" class="trmap" role="img" aria-label="Rute tersimpan"><polyline points="${pts.join(' ')}" fill="none" stroke="var(--merah)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${f[0]}" cy="${f[1]}" r="5" fill="#2e7d32"/><circle cx="${l[0]}" cy="${l[1]}" r="6" fill="var(--emas)" stroke="#fff" stroke-width="2"/></svg>`;
}
/* kartu story 1080x1920 untuk dibagikan ke Instagram */
async function trStoryCard(src){
  const e=src||{},km=e.jk||0,dur=e.jd||0,mode=e.jm||'jalan',P=trDecode(e.rt),nm=pidNow()&&BY[pidNow()]?BY[pidNow()].m.n.split(' ').slice(0,2).join(' '):'';
  const cv=document.createElement('canvas');cv.width=1080;cv.height=1920;const x=cv.getContext('2d');
  const g=x.createLinearGradient(0,0,0,1920);g.addColorStop(0,'#5a1414');g.addColorStop(.55,'#8a2222');g.addColorStop(1,'#2a0c0c');x.fillStyle=g;x.fillRect(0,0,1080,1920);
  x.globalAlpha=.08;x.fillStyle='#ffd877';for(let i=0;i<9;i++){x.beginPath();x.arc(540,520,200+i*110,0,Math.PI*2);x.lineWidth=3;x.strokeStyle='#ffd877';x.stroke()}x.globalAlpha=1;
  x.fillStyle='#ffd877';x.font='700 44px system-ui,sans-serif';x.textAlign='center';x.fillText('SLS FORUM SURAU',540,150);
  x.fillStyle='#fff';x.font='500 34px system-ui,sans-serif';x.fillText(tglId(e.tgl||wibNow().tgl)+(e.lk?' · '+e.lk:''),540,205);
  if(P.length>1){
    let a=1e9,b=-1e9,c=1e9,d=-1e9;P.forEach(p=>{a=Math.min(a,p.la);b=Math.max(b,p.la);c=Math.min(c,p.lo);d=Math.max(d,p.lo)});
    const kx=Math.cos((a+b)/2*Math.PI/180),ww=Math.max((d-c)*kx,1e-5),hh=Math.max(b-a,1e-5),W=820,H=640,s=Math.min(W/ww,H/hh),ox=(1080-ww*s)/2,oy=300+(H-hh*s)/2;
    const X=p=>(p.lo-c)*kx*s+ox,Y=p=>oy+hh*s-(p.la-a)*s;
    x.lineCap='round';x.lineJoin='round';x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=22;x.beginPath();P.forEach((p,i)=>i?x.lineTo(X(p),Y(p)):x.moveTo(X(p),Y(p)));x.stroke();
    x.strokeStyle='#ffd877';x.lineWidth=14;x.beginPath();P.forEach((p,i)=>i?x.lineTo(X(p),Y(p)):x.moveTo(X(p),Y(p)));x.stroke();
    x.fillStyle='#4caf50';x.beginPath();x.arc(X(P[0]),Y(P[0]),20,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(X(P[P.length-1]),Y(P[P.length-1]),20,0,7);x.fill();
  }else{x.font='800 96px system-ui,sans-serif';x.fillText(mode==='lari'?'LARI':'JALAN',540,640)}
  x.fillStyle='#fff';x.font='800 200px system-ui,sans-serif';x.fillText(nfmt(km,2),540,1150);x.font='600 54px system-ui,sans-serif';x.fillStyle='#ffd877';x.fillText('KILOMETER '+(mode==='lari'?'LARI':'JALAN'),540,1255);
  const cell=[[durFmt(dur),'Waktu'],[trPace(km*1000,dur*1000),'Tempo /km'],[String(e.kl||trKcal(km*1000,mode)),'Kalori (est.)']];
  cell.forEach((z,i)=>{const cx=190+i*350;x.fillStyle='#fff';x.font='700 66px system-ui,sans-serif';x.fillText(z[0],cx,1420);x.fillStyle='#ffd877';x.font='500 32px system-ui,sans-serif';x.fillText(z[1],cx,1470)});
  if(e.hk){x.fillStyle='rgba(255,255,255,.92)';x.font='italic 38px Georgia,serif';const words=String(e.hk).slice(0,160).split(/\s+/);let line='',y=1600;words.forEach(w=>{const t2=line?line+' '+w:w;if(x.measureText(t2).width>860){x.fillText(line,540,y);y+=54;line=w}else line=t2});if(y<1700)x.fillText('“'+line+'”',540,y)}
  x.fillStyle='#ffd877';x.font='600 34px system-ui,sans-serif';x.fillText((nm?nm+' · ':'')+'LMD Chapter Padang',540,1840);
  return await new Promise(r=>cv.toBlob(r,'image/png'));
}
async function trStoryShare(e){
  const bl=await trStoryCard(e);if(!bl){toast('Gagal membuat kartu');return}
  const f=new File([bl],'story_'+(e.tgl||wibNow().tgl)+'.png',{type:'image/png'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'SLS Forum Surau'});return}}catch(er){if(er&&er.name==='AbortError')return}
  saveBlob(f.name,bl);toast('Kartu story diunduh. Unggah ke Instagram lalu tempel tautannya.');
}
function trLockMsg(){const c=ayCfg(),w=wibNow(),t=FS.tgl||w.tgl;
  if(w.tgl<c.fsMulai)return'Pelacak aktif mulai '+tglId(c.fsMulai)+'.';
  if(t>w.tgl)return'Tanggal ini belum tiba. Pilih hari ini untuk merekam.';
  if(t<w.tgl)return'Tanggal ini sudah lewat, jadi tidak bisa direkam lagi.';
  if(w.tgl>c.fsSelesai)return'Masa pembiasaan fisik sudah berakhir.';
  return'Batas pukul '+c.batas.replace(':','.')+' WIB sudah lewat. Pelacak bisa dipakai lagi besok.'}
function trCard(e,edit){
  const sv=!TR.on&&TR.dist===0?trLoadSaved():null,tg=TR.mode==='lari'?FS_T.lari:FS_T.jalan,mode=TR.mode,ok=trConsent();
  if(!TR.perm)trPermLoad();
  const permTxt=TR.perm==='granted'?'Lokasi diizinkan':TR.perm==='denied'?'Lokasi diblokir di browser':TR.perm==='prompt'?'Menunggu izin lokasi':'Izin lokasi belum diketahui';
  const gate=!ok?`<div class="trgate"><h4>Aktifkan lokasi untuk mencatat jarak otomatis</h4>
    <p class="hint" style="margin:0">Mirip Strava: HP-mu mencatat posisi selama kamu jalan atau lari, lalu jarak, waktu, tempo, dan rute dihitung sendiri. <b>Lokasi hanya dibaca saat sesi berjalan di halaman ini.</b> Yang tersimpan ke server hanya jarak, waktu, rute yang disederhanakan, dan nama tempat bila kamu menekan tombolnya. Rute bisa dilihat mentor dan panitia. Kamu bebas menolak dan memakai isian manual.</p>
    <div class="sumline"><button class="btn fill" data-a="tr-allow">Izinkan lokasi</button><button class="btn" data-a="tr-nolok">Pakai isian manual saja</button></div></div>`:'';
  return `<div class="fsc trk"><h4>Pelacak jalan dan lari (GPS)</h4>
  ${gate}
  <div class="trperm"><span class="dot ${TR.perm==='granted'?'':'off'}"></span> ${permTxt}${TR.fix?` · akurasi ${esc(TR.fix)}`:''}${ok&&TR.perm!=='granted'&&TR.perm!=='denied'?` <button class="btn sm" data-a="tr-allow">Cek lokasi sekarang</button>`:''}${TR.perm==='denied'?'<br><small>Buka pengaturan situs di browser, ubah izin Lokasi menjadi Izinkan, lalu muat ulang halaman.</small>':''}</div>
  <div class="fsset" role="group" aria-label="Jenis aktivitas">${['jalan','lari'].map(m=>`<button class="${mode===m?'on':''}" data-a="tr-mode" data-m="${m}" ${TR.on?'disabled':''}>${m==='jalan'?'Jalan ('+nfmt(FS_T.jalan,1)+' km)':'Lari ('+nfmt(FS_T.lari,1)+' km)'}</button>`).join('')}</div>
  <svg id="tr-svg" viewBox="0 0 300 170" class="trmap" role="img" aria-label="Peta rute">${trRoute()}</svg>
  <div class="trstat"><div><small>Jarak (km)</small><b class="num" id="tr-km">${nfmt(TR.dist/1000,2)}</b></div><div><small>Waktu</small><b class="num" id="tr-t">${durFmt(trEl()/1000)}</b></div><div><small>Tempo (mnt/km)</small><b class="num" id="tr-pace">${trPace(TR.dist,trEl())}</b></div><div><small>Kecepatan (km/jam)</small><b class="num" id="tr-spd">${trSpd()}</b></div><div><small>Kalori (est.)</small><b class="num" id="tr-kc">${trKcal(TR.dist,mode)}</b></div></div>
  <div class="bar"><i id="tr-bar" style="width:${Math.min(100,TR.dist/1000/tg*100)}%"></i></div>
  <p class="hint" id="tr-sat" role="status" style="margin:4px 0">${esc(TR.sat||(TR.on?(TR.pause?'Dijeda':'GPS aktif'):''))}</p>
  ${TR.lk?`<p class="hint" style="margin:2px 0">Lokasi: ${esc(TR.lk)}</p>`:''}
  ${e&&e.jk&&!TR.on?`<p class="hint" style="margin:2px 0">Tercatat untuk tanggal ini: ${e.jm==='lari'?'lari':'jalan'} ${nfmt(e.jk,2)} km. Rekaman baru di tanggal yang sama akan menggantikannya.</p>`:''}
  ${!edit&&!TR.on?`<p class="hint trlock" role="status">${trLockMsg()}</p>`:''}
  <div class="sumline">${!TR.on?`<button class="btn fill" data-a="tr-go" ${edit?'':'disabled'}>Mulai ${mode}</button>${sv?`<button class="btn" data-a="tr-resume">Lanjutkan sesi tersimpan (${nfmt(sv.d/1000,2)} km)</button>`:''}${TR.dist>0?`<button class="btn fill" data-a="tr-save" ${FS.busy?'disabled':''}>Simpan hasil ${nfmt(TR.dist/1000,2)} km</button><button class="btn" data-a="tr-reset">Buang</button>`:''}`:`<button class="btn" data-a="tr-pause">${TR.pause?'Lanjut':'Jeda'}</button><button class="btn fill" data-a="tr-stop">Selesai</button>`}<button class="btn sm" data-a="tr-geo">Deteksi nama tempat</button></div>
  <label class="ayi"><div><b>Jeda otomatis saat diam</b><small>Waktu tidak berjalan ketika kamu berhenti di lampu merah atau istirahat</small></div><button class="swt ${TR.ap?'on':''}" role="switch" aria-checked="${!!TR.ap}" data-a="tr-ap" aria-label="Jeda otomatis"><i></i></button></label>
  <label class="ayi"><div><b>Berat badan (kg)</b><small>Hanya untuk perkiraan kalori. Tidak dikirim ke server.</small></div><input id="tr-kg" type="number" inputmode="numeric" min="30" max="200" value="${KG()}" style="width:5.5em"></label>
  ${TR.splits.length?`<div class="gtable"><table><thead><tr><th>Km</th><th>Waktu</th><th>Tempo</th></tr></thead><tbody>${TR.splits.map((t,i)=>{const d=(t-(TR.splits[i-1]||0))/1000;return `<tr><td>${i+1}</td><td class="num">${durFmt(d)}</td><td class="num">${Math.floor(d/60)}:${p2(Math.round(d%60)%60)}</td></tr>`}).join('')}</tbody></table></div>`:''}
  <p class="hint" style="margin:0">Biarkan layar menyala dan halaman ini tetap terbuka: browser HP umumnya menghentikan GPS saat layar mati atau berpindah aplikasi. Rekaman memakai GPS HP, jadi bisa meleset di dalam bangunan. Untuk rekaman paling andal pakai Strava, lalu tempel tautannya di tab Hikmah dan story.</p>
  <details><summary>Isi manual (tanpa GPS)</summary>
  <div class="ayi col"><label><b>Jarak (km)</b><input id="fs-mk" type="number" inputmode="decimal" step="0.01" min="0" max="100" value="${esc(FS.mk)}" ${edit?'':'disabled'}></label><label><b>Waktu (menit)</b><input id="fs-mm" type="number" inputmode="numeric" min="0" max="700" value="${esc(FS.mm)}" ${edit?'':'disabled'}></label></div>
  <div class="sumline"><button class="btn sm" data-a="tr-man" ${edit&&!FS.busy?'':'disabled'}>Simpan isian manual (${mode})</button></div>
  <p class="hint" style="margin:0">Isian manual ditandai sebagai manual di rekap panitia. Jujur adalah bagian dari amalan.</p></details>
  ${e.jk?`<div class="trsaved"><p class="hint" style="margin:0">Tersimpan: <b>${nfmt(e.jk,2)} km</b> ${e.jm||''}${e.jd?' dalam '+durFmt(e.jd):''}${e.kl?' · '+e.kl+' kkal':''} (${e.sr==='gps'?'GPS':'manual'})${e.lk?' · '+esc(e.lk):''}</p>${e.rt?trSvg(trDecode(e.rt)):''}<div class="sumline"><button class="btn sm gold" data-a="tr-card">Buat kartu story</button></div></div>`:''}</div>`;
}
async function trSaveResult(){
  const km=Math.round(TR.dist/10)/100;if(km<0.05){toast('Jarak terlalu pendek untuk disimpan');return}
  const e=fsEntry(pidNow(),FS.tgl);if(e.jk&&e.jm&&e.jm!==TR.mode&&!confirm('Hari ini sudah tercatat '+e.jm+' '+nfmt(e.jk,2)+' km. Satu hari hanya menyimpan satu catatan jalan atau lari. Ganti dengan '+TR.mode+' ini?'))return;if(e.jk&&e.jm===TR.mode&&e.jk>km&&!confirm('Hari ini sudah tersimpan '+nfmt(e.jk,2)+' km, lebih jauh dari sesi ini. Timpa dengan sesi ini?'))return;
  const v={jk:km,jd:Math.round(trEl()/1000),jm:TR.mode,sr:'gps',kl:trKcal(TR.dist,TR.mode),rt:trEncode(TR.pts),sp:TR.splits.map(x=>Math.round(x/1000)).join(',')};if(TR.lk)v.lk=TR.lk;
  const ok=await fsSend(v,'Hasil '+TR.mode+' tersimpan: '+nfmt(km,2)+' km');
  if(ok){TR.dist=0;TR.acc=0;TR.pts=[];TR.splits=[];try{lsSet('sls_trk','')}catch(_){}render()}
}

/* ---------- posttest: peserta ---------- */
const PT={list:null,loading:0,err:'',run:null,res:null,ed:null,rid:null,rf:'',tid:null,ti:null};
async function ptLoad(force){
  if(PT.loading||(PT.list&&!force))return;PT.loading=1;
  try{const j=await S.db.call('ptlist');PT.list=j.list;PT.err='';_ptMemo.t=0}catch(e){PT.err=e.message||'Gagal memuat daftar posttest';PT.list=PT.list||[]}
  PT.loading=0;render();
}
/* nilai posttest untuk skor kelulusan: rata-rata semua posttest yang sudah dibuka (yang belum dikerjakan dihitung 0) */
let _ptMemo={t:0,ids:[]};
function ptCountIds(){
  const now=Date.now();if(now-_ptMemo.t<1200)return _ptMemo.ids;
  const set={};
  (PT.list||[]).forEach(x=>{if(x.buka||(S.role==='peserta'))set[x.id]=1});
  if(S.role!=='peserta'&&S.db){const a=S.db.all();Object.keys(a).forEach(k=>{if(k.startsWith('ptj/')&&a[k]&&a[k].f)Object.keys(a[k].f).forEach(t=>{const h=a[k].f[t];if(h&&h.s!=null)set[t]=1})})}
  _ptMemo={t:now,ids:Object.keys(set)};return _ptMemo.ids;
}
function ptNilai(id){
  if(!PT.list&&!PT.loading&&typeof SHARED==='function'&&SHARED()&&S.auth)setTimeout(()=>ptLoad(),0);
  const ids=ptCountIds();if(!ids.length||!S.db)return {n:0,got:0,mean:0};
  const f=(S.db.get('ptj/'+id)||{}).f||{};let got=0,sum=0;
  ids.forEach(t=>{const h=f[t];if(h&&h.s!=null){got++;sum+=Number(h.s)||0}});
  return {n:ids.length,got,mean:sum/ids.length};
}
function ptAnswerKey(pid,id){return 'sls_ptr_'+pid+'_'+id}
function ptTimerTick(){
  const r=PT.run;if(!r){clearInterval(PT.ti);PT.ti=null;return}
  if(!r.durasi)return;const left=Math.round((r.st+r.durasi*60000-(Date.now()+r.off))/1000),el=document.getElementById('pt-timer');
  if(el){el.textContent=left>=0?durFmt(left):'Waktu habis';el.classList.toggle('warn',left<60)}
  if(left<=-1&&!r.sent){r.sent=1;toast('Waktu habis, jawabanmu dikirim otomatis');ptKirim(true)}
}
async function ptMulai(id){
  const pid=pidNow();if(!pid||PT.busy)return;PT.busy=1;
  try{
    const j=await S.db.call('ptmulai',{id});
    let jaw=j.soal.map(()=>-1),urj=j.ur.map(()=>'');
    try{const sv=JSON.parse(lsGet(ptAnswerKey(pid,id))||'null');if(sv&&sv.st===j.st){jaw=sv.jaw.slice(0,j.soal.length);while(jaw.length<j.soal.length)jaw.push(-1);urj=sv.urj.slice(0,j.ur.length);while(urj.length<j.ur.length)urj.push('')}}catch(_){}
    PT.run={id,judul:j.judul,soal:j.soal,ur:j.ur,st:j.st,durasi:j.durasi,off:j.now-Date.now(),jaw,urj,i:0,sent:0};
    clearInterval(PT.ti);PT.ti=setInterval(ptTimerTick,1000);PT.res=null;
  }catch(e){toast(e.message||'Tidak bisa memulai posttest');PT.list=null}
  PT.busy=0;render();
}
function ptSaveLocal(){const r=PT.run,pid=pidNow();if(r&&pid)try{lsSet(ptAnswerKey(pid,r.id),JSON.stringify({st:r.st,jaw:r.jaw,urj:r.urj}))}catch(_){}}
async function ptKirim(auto){
  const r=PT.run,pid=pidNow();if(!r||PT.busy)return;
  const kosong=r.jaw.filter(x=>x<0).length;
  if(!auto&&kosong&&!confirm(kosong+' soal belum dijawab. Tetap kirim? Kesempatan mengerjakan bisa habis setelah dikirim.'))return;
  if(!auto&&!kosong&&!confirm('Kirim jawaban sekarang?'))return;
  PT.busy=1;render();
  try{
    const j=await S.db.call('ptkirim',{id:r.id,jaw:r.jaw,ur:r.urj});
    injectDoc('ptj/'+pid,j.value,j.at);
    PT.res={judul:r.judul,s:j.s,b:j.b,tot:j.tot,tl:j.tl,det:j.det,soal:r.soal,jaw:r.jaw};
    try{lsSet(ptAnswerKey(pid,r.id),'')}catch(_){}
    clearInterval(PT.ti);PT.ti=null;PT.run=null;PT.list=null;
  }catch(e){toast(e.message||'Gagal mengirim, coba lagi');r.sent=0}
  PT.busy=0;render();ptLoad(true);
}
function ptRunView(){
  const r=PT.run,n=r.soal.length,i=r.i,tot=n+(r.ur.length?1:0),jawab=r.jaw.filter(x=>x>=0).length;
  const dots=Array.from({length:tot},(_,k)=>`<button class="ptdot ${k===i?'on':''} ${k<n&&r.jaw[k]>=0?'ok':''}" data-a="pt-go" data-i="${k}" aria-label="${k<n?'Soal '+(k+1):'Uraian'}">${k<n?k+1:'U'}</button>`).join('');
  let body='';
  if(i<n){const q=r.soal[i];body=`<h3 style="margin:8px 0">${i+1}. ${esc(q.q)}</h3><div class="ptopts" role="radiogroup">${q.o.map((o,k)=>`<button role="radio" aria-checked="${r.jaw[i]===k}" class="ptopt ${r.jaw[i]===k?'on':''}" data-a="pt-o" data-i="${i}" data-o="${k}"><b>${String.fromCharCode(65+k)}</b><span>${esc(o)}</span></button>`).join('')}</div>`}
  else body=`<h3 style="margin:8px 0">Pertanyaan uraian</h3>${r.ur.map((u,k)=>`<label class="ayi col"><b>${k+1}. ${esc(u)}</b><textarea data-ptu="${k}" rows="4" maxlength="2000" placeholder="Tulis jawabanmu">${esc(r.urj[k]||'')}</textarea></label>`).join('')}`;
  return `<div class="ptbar"><b>${esc(r.judul)}</b>${r.durasi?`<span class="pttimer num" id="pt-timer">${durFmt(Math.max(0,Math.round((r.st+r.durasi*60000-(Date.now()+r.off))/1000)))}</span>`:''}</div>
  <p class="hint" style="margin:4px 0">Terjawab ${jawab} dari ${n}. Jawabanmu tersimpan di HP ini, jadi aman bila halaman termuat ulang.</p>
  <div class="ptdots">${dots}</div>${body}
  <div class="sumline"><button class="btn" data-a="pt-prev" ${i===0?'disabled':''}>Sebelumnya</button>${i<tot-1?`<button class="btn fill" data-a="pt-next">Berikutnya</button>`:''}<button class="btn gold" data-a="pt-send" ${PT.busy?'disabled':''}>Kirim jawaban</button></div>`;
}
function ptResView(){
  const x=PT.res;
  return `<div class="ptres"><h3 style="margin:0">${esc(x.judul)}</h3>${x.s==null?'<p>Jawabanmu sudah diterima. Soal ini tidak berpoin.</p>':`<div class="ptscore num">${x.s}</div><p>${x.b} benar dari ${x.tot} soal pilihan ganda.</p>`}${x.tl?'<p class="hint">Dikirim setelah batas waktu; panitia bisa meninjau.</p>':''}
  ${x.det?`<h4>Pembahasan singkat</h4>${x.soal.map((q,i)=>`<p class="hint" style="margin:3px 0">${i+1}. ${x.det[i].ok?'✓ benar':'✗ salah'}. Jawaban benar: ${String.fromCharCode(65+x.det[i].k)}. ${esc(q.o[x.det[i].k]||'')}</p>`).join('')}`:'<p class="hint">Pembahasan tidak ditampilkan untuk posttest ini.</p>'}
  <div class="sumline"><button class="btn fill" data-a="pt-back">Kembali ke daftar</button></div></div>`;
}
function posttestTab(pid){
  ptLoad();
  if(PT.run)return ptRunView();
  if(PT.res)return ptResView();
  const L=PT.list;
  return `<p class="hint">Posttest dikerjakan setelah tiap materi selesai, ketika panitia membukanya. Kerjakan sendiri dan jujur. Kunci jawaban tidak pernah dikirim ke HP-mu; penilaian dilakukan di server.</p>
  <div class="sumline"><button class="btn sm" data-a="pt-refresh">Muat ulang daftar</button></div>
  ${PT.err?`<p class="hint" role="alert">${esc(PT.err)}</p>`:''}
  ${L===null?'<p class="hint">Memuat...</p>':!L.length?'<p class="hint">Belum ada posttest yang dibuka panitia.</p>':L.map(t=>{
    const h=t.hasil,done=h&&h.at,hab=done&&(h.n||0)>=t.ulang,rn=h&&h.st&&!h.at;
    const st=!t.buka?'<span class="chip">Ditutup</span>':done?`<span class="chip ok">Nilai ${h.s==null?'-':h.s}</span>`:rn?'<span class="chip warn">Sedang berjalan</span>':'<span class="chip warn">Belum dikerjakan</span>';
    return `<div class="ptcard"><div><b>${esc(t.judul)}</b> ${st}<small>${esc(t.materi)}${t.materi?' · ':''}${t.jml} soal pilihan ganda${t.ju?' + '+t.ju+' uraian':''}${t.durasi?' · '+t.durasi+' menit':''}${t.ulang>1?' · '+t.ulang+' kesempatan':''}</small></div>
    ${t.buka&&!hab?`<button class="btn fill sm" data-a="pt-start" data-id="${esc(t.id)}" ${PT.busy?'disabled':''}>${rn?'Lanjutkan':done?'Ulangi':'Mulai'}</button>`:done?`<span class="num"><b>${h.b}</b>/${h.tot} benar</span>`:''}</div>`}).join('')}`;
}

/* ---------- rekap Amyau dan fisik (mentor, panitia) ---------- */
const RK={g:0,q:'',d:null,sec:'ay'};
function rkRows(groups){
  const rows=[];groups.forEach(g=>g.mentees.forEach(m=>{const a=ayStat(m.id),f=fsTotals(m.id),pj=(S.db.get('ptj/'+m.id)||{}).f||{};
    const sc=Object.keys(pj).map(k=>pj[k]).filter(x=>x&&x.s!=null);rows.push({m,g,a,f,pj,h:ahTotals(m.id),avg:sc.length?Math.round(sc.reduce((s,x)=>s+x.s,0)/sc.length):null,nt:Object.keys(pj).filter(k=>pj[k]&&pj[k].at).length})}));return rows;
}
function rekapView(groups,pan){
  const c=ayCfg(),w=wibNow(),all=rkRows(groups),q=RK.q.toLowerCase(),rows=all.filter(r=>!q||r.m.n.toLowerCase().includes(q));
  const hariIni=rows.filter(r=>dayDoc('amy',r.m.id)[w.tgl]).length,fsHari=rows.filter(r=>dayDoc('fis',r.m.id)[w.tgl]).length;
  const detail=RK.d&&BY[RK.d]&&groups.some(g=>g.id===BY[RK.d].g.id)?rkDetail(RK.d):'';
  return `<div class="pdata"><div><small>Peserta</small><b>${rows.length}</b></div><div><small>Mengisi Amyau hari ini</small><b>${hariIni} dari ${rows.length}</b></div><div><small>Lapor fisik hari ini</small><b>${fsHari} dari ${rows.length}</b></div><div><small>Hari ini (WIB)</small><b>${tglId(w.tgl)}</b></div></div>
  <div class="sumline"><input id="rk-q" type="search" placeholder="Cari nama peserta" value="${esc(RK.q)}" aria-label="Cari nama"><button class="btn sm gold" data-a="rk-x" data-g="${pan?0:groups[0].id}">Unduh rekap (Excel)</button></div>
  <div class="gtable"><table><thead><tr><th>Nama</th>${pan?'<th>Nagari</th>':''}<th>Amyau terisi</th><th>Wajib rata-rata</th><th>Halaman</th><th>Hari fisik</th><th>Harian lengkap</th><th>Lari 2 km (pekan)</th><th>Jalan 1 km (pekan)</th><th>Jarak (km)</th><th>Poin harian</th><th>Posttest</th></tr></thead><tbody>
  ${rows.map(r=>{const a=r.a;return `<tr class="rkr ${RK.d===r.m.id?'on':''}" data-a="rk-d" data-id="${r.m.id}" tabindex="0"><td><b>${esc(r.m.n)}</b></td>${pan?`<td>${r.g.id}. ${esc(r.g.name)}</td>`:''}<td class="num">${a.isi}/${a.lalu}</td><td class="num">${a.wn?nfmt(a.wj/a.wn,1):'-'}</td><td class="num">${a.tl}</td><td class="num">${r.f.hari}</td><td class="num">${r.f.lengkap}</td><td class="num">${r.f.pkL}/${r.f.pk}</td><td class="num">${r.f.pkJ}/${r.f.pk}</td><td class="num">${nfmt(r.f.km,1)}</td><td class="num">${r.h.p} (${r.h.pct}%)</td><td class="num">${r.avg==null?'-':r.avg+' ('+r.nt+')'}</td></tr>`}).join('')}</tbody></table></div>
  <p class="hint">“Amyau terisi” membandingkan hari terisi dengan hari yang sudah berjalan sampai hari ini. Isian yang dirahasiakan peserta tetap dihitung terisi tetapi rinciannya tidak terlihat. “Harian lengkap” berarti push up 10 kali dan Harvard step 1 menit tercapai. Kolom pekan membandingkan pekan (Senin sampai Minggu) yang targetnya tercapai dengan pekan yang sudah berjalan. Ketuk satu baris untuk rincian harian. Poin harian: 2, 1, 0 per bagian ditambah hikmah dan story; persen dihitung dari hari yang terisi.</p>${rkStory(rows)}${detail}`;
}
function rkStoryList(rows){
  const L=[];rows.forEach(r=>{const d=dayDoc('fis',r.m.id);Object.keys(d).forEach(t=>{const f=d[t];if(f&&f.il)L.push({t,n:r.m.n,g:r.g.id,il:f.il,hk:f.hk||''})})});
  L.sort((a,b)=>a.t<b.t?1:a.t>b.t?-1:a.n<b.n?-1:1);return L;
}
function rkStory(rows){
  const L=rkStoryList(rows);
  return `<details class="aybox"><summary><b>Kumpulan tautan story Instagram (${L.length})</b></summary>
  <div class="sumline"><button class="btn sm" data-a="rk-sc">Salin semua tautan</button></div>
  ${L.length?`<div class="gtable"><table><thead><tr><th>Tanggal</th><th>Nama</th><th>Tautan</th></tr></thead><tbody>${L.slice(0,300).map(x=>`<tr><td>${tglId(x.t)}</td><td>${esc(x.n)}</td><td><a href="${esc(x.il)}" target="_blank" rel="noopener">buka story</a></td></tr>`).join('')}</tbody></table></div>${L.length>300?'<p class="hint">300 terbaru ditampilkan. Semua tautan ada di berkas Excel (lembar Link story).</p>':''}`:'<p class="hint">Belum ada tautan story.</p>'}</details>`;
}
function rkDetail(pid){
  const c=ayCfg(),w=wibNow(),ay=dayDoc('amy',pid),fs=dayDoc('fis',pid),m=BY[pid].m,days=dayList(c.amMulai,c.fsSelesai>c.amSelesai?c.fsSelesai:c.amSelesai).filter(t=>t<=w.tgl&&(ay[t]||fs[t]||t<=c.amSelesai)).slice(-30);
  const T=ayItemsAll();
  return `<div class="aybox"><h3 style="margin:0">${esc(m.n)}</h3><div class="gtable"><table><thead><tr><th>Tanggal</th><th>Amyau</th><th>Rincian</th><th>Push up</th><th>Harvard</th><th>Jalan/lari</th><th>Story</th></tr></thead><tbody>${days.map(t=>{const a=ay[t],f=fs[t];
  const rin=!a?'':a.pv?'dirahasiakan':T.filter(i=>a[i.k]).map(i=>i.tp==='n'?i.t+' '+a[i.k]:i.t).join(', ')+(a.bh?' (berhalangan)':'')+(a.cat?' — “'+a.cat+'”':'');
  return `<tr><td>${tglId(t)}</td><td>${a?'✓':'-'}</td><td>${esc(rin)}</td><td class="num">${f?fsPu(f):'-'}</td><td class="num">${f&&f.hs?f.hs+' dt':'-'}</td><td class="num">${f&&f.jk?(f.jm==='lari'?'lari ':'jalan ')+nfmt(f.jk,2)+' km ('+(f.sr==='gps'?'GPS':'manual')+')':'-'}</td><td>${f&&f.il?`<a href="${esc(f.il)}" target="_blank" rel="noopener">story</a>`:f&&f.ig?'✓':'-'}${f&&f.st?` <a href="${esc(f.st)}" target="_blank" rel="noopener">strava</a>`:''}</td></tr>${f&&f.hk?`<tr><td></td><td colspan="6" class="hint">Hikmah: ${esc(f.hk)}</td></tr>`:''}`}).join('')}</tbody></table></div></div>`;
}
function ayItemsAll(){const s={};AY_N.concat(AY_B).forEach(i=>{s[i.k]=s[i.k]||i});return Object.keys(s).map(k=>s[k])}
function rkXlsx(gid){
  const groups=gid?[GBY[gid]]:D.groups,c=ayCfg(),A=ayItemsAll();
  const rek=[['Nagari','Mentor','Nama peserta','Amyau terisi','Hari berjalan','Wajib rata-rata','Halaman (Qur’an/buku)','Hari fisik','Harian lengkap (push up + Harvard)','Pekan berjalan','Pekan lari 2 km tercapai','Pekan jalan 1 km tercapai','Total jarak (km)','Total push up','Poin harian total','Rata-rata poin per hari','Persen poin','Rata-rata posttest','Posttest dikerjakan']];
  const poin=[['Nagari','Nama peserta','Tanggal','Poin ibadah','Maks ibadah','Poin fisik','Poin hikmah','Poin story','Total poin','Maks poin']],lst=[['Nagari','Nama peserta','Tanggal','Tautan story','Tautan Strava','Hikmah','Rute tersimpan']];
  const amy=[['Nagari','Nama peserta','Tanggal','Mode','Wajib (0-5)','Dhuha','Qiyamul lail','Rawatib','Qur’an (halaman)','Dzikir pagi','Dzikir petang','Olahraga','Sedekah','Al-Kahfi','Sholawat','Buku (halaman)','Dirahasiakan','Catatan']];
  const wk=[['Nagari','Nama peserta','Pekan mulai','Pekan selesai','Lari terjauh (km)','Lari 2 km tercapai','Jalan terjauh (km)','Jalan 1 km tercapai']];
  const fis=[['Nagari','Nama peserta','Tanggal','Push up','Harvard (detik)','Jarak (km)','Waktu (detik)','Jenis','Sumber','Tautan Strava','Tautan story','Story diunggah','Hikmah']];
  const yn=v=>v?'Ya':'';
  rkRows(groups).forEach(r=>{
    const lbl=r.g.id+'. '+r.g.name;
    rek.push([lbl,r.g.mentor,r.m.n,r.a.isi,r.a.lalu,r.a.wn?Math.round(r.a.wj/r.a.wn*10)/10:'',r.a.tl,r.f.hari,r.f.lengkap,r.f.pk,r.f.pkL,r.f.pkJ,Math.round(r.f.km*100)/100,r.f.pu,r.h.p,r.h.avg,r.h.pct/100,r.avg==null?'':r.avg,r.nt]);
    const hs=ayCfg(),a0=hs.amMulai<hs.fsMulai?hs.amMulai:hs.fsMulai,a1=wibNow().tgl,a2=(hs.amSelesai>hs.fsSelesai?hs.amSelesai:hs.fsSelesai);
    (a0<=(a1<a2?a1:a2)?dayList(a0,a1<a2?a1:a2):[]).forEach(t=>{const h=ahDay(r.m.id,t);if(h.any)poin.push([lbl,r.m.n,t,h.ib.p,h.ib.mx,h.fs.p,h.hk,h.st,h.p,h.mx])});
    {const f0=dayDoc('fis',r.m.id);Object.keys(f0).sort().forEach(t=>{const f=f0[t];if(f&&(f.il||f.st))lst.push([lbl,r.m.n,t,f.il||'',f.st||'',f.hk||'',f.rt?'Ya':''])})}
    r.f.W.forEach(k=>wk.push([lbl,r.m.n,k.a,k.b,k.lari||'',yn(k.okL),k.jalan||'',yn(k.okJ)]));
    const ay=dayDoc('amy',r.m.id),fs=dayDoc('fis',r.m.id);
    Object.keys(ay).sort().forEach(t=>{const a=ay[t];amy.push(a.pv?[lbl,r.m.n,t,a.bh?'Berhalangan':'Normal','','','','','','','','','','','','','Ya','']:[lbl,r.m.n,t,a.bh?'Berhalangan':'Normal',a.w==null?'':a.w,yn(a.dh),yn(a.qy),yn(a.rw),a.tl||'',yn(a.dp),yn(a.dg),yn(a.ol),yn(a.sd),yn(a.kh),yn(a.sh),a.bk||'','',a.cat||''])});
    Object.keys(fs).sort().forEach(t=>{const f=fs[t];fis.push([lbl,r.m.n,t,fsPu(f)||'',f.hs||'',f.jk||'',f.jd||'',f.jm||'',f.sr||'',f.st||'',f.il||'',yn(f.ig),f.hk||''])});
  });
  const pts=[['Nagari','Nama peserta','Posttest','Nilai','Benar','Soal','Dikirim','Terlambat','Percobaan','Jawaban uraian']],meta={};(PT.list||[]).forEach(t=>meta[t.id]=t);
  rkRows(groups).forEach(r=>Object.keys(r.pj).forEach(id=>{const h=r.pj[id];if(!h||!h.at)return;pts.push([r.g.id+'. '+r.g.name,r.m.n,(meta[id]||{}).judul||id,h.s==null?'':h.s,h.b,h.tot,new Date(h.at).toLocaleString('id-ID'),h.tl?'Ya':'',h.n||1,(h.ur||[]).join(' | ')])}));
  return xlsxN([
    {n:'Rekap',rows:rek,w:[20,26,34,12,12,14,16,11,16,10,12,12,14,12,12,12,12,14,14],freeze:[1,3],filter:1,st:(r,c,v)=>r===0?1:typeof v==='number'?8:0},
    {n:'Amyau harian',rows:amy,w:[20,32,12,12,10,8,10,9,12,10,11,10,9,9,9,12,12,50],freeze:[1,3],filter:1,st:(r,c,v)=>r===0?1:c===17?4:typeof v==='number'?8:0},
    {n:'Fisik harian',rows:fis,w:[20,32,12,10,12,10,11,8,9,36,36,10,60],freeze:[1,3],filter:1,st:(r,c,v)=>r===0?1:c>=9?4:typeof v==='number'?8:0},
    {n:'Fisik pekanan',rows:wk,w:[20,32,12,12,14,14,14,14],freeze:[1,3],filter:1,st:(r,c,v)=>r===0?1:typeof v==='number'?8:0},
    {n:'Poin harian',rows:poin,w:[20,32,12,10,10,10,10,10,10,10],freeze:[1,3],filter:1,st:(r,c,v)=>r===0?1:typeof v==='number'?8:0},
    {n:'Link story',rows:lst,w:[20,32,12,48,40,60,12],freeze:[1,3],filter:1,st:(r,c,v)=>r===0?1:c===3||c===4?4:0},
    {n:'Posttest',rows:pts,w:[20,32,28,8,8,8,20,10,10,70],freeze:[1,3],filter:1,st:(r,c,v)=>r===0?1:c===9?4:typeof v==='number'?8:0}]);
}
async function rkExport(gid){toast('Mengambil data terbaru...');try{await S.db.syncNow();await ptLoad(true);saveBlob('Rekap_Amyau_Fisik_Posttest'+(gid?'_Nagari_'+gid:'_semua_nagari')+'.xlsx',rkXlsx(gid));toast('File Excel diunduh')}catch(e){console.error(e);toast('Gagal membuat file: '+(e.message||e))}}
function rkMentor(g){return rekapView([g],false)}
function rkPanitia(){
  const sel=RK.g?[GBY[RK.g]]:D.groups;
  return `${cfgPanel()}<div class="sumline"><label>Nagari <select id="rk-g" aria-label="Pilih nagari"><option value="0">Semua nagari</option>${D.groups.map(g=>`<option value="${g.id}" ${RK.g===g.id?'selected':''}>${g.id}. ${esc(g.name)}</option>`).join('')}</select></label></div>${rekapView(sel,true)}`;
}
function cfgPanel(){
  const c=ayCfg();
  return `<details class="aybox"><summary><b>Atur masa pengisian dan tautan</b></summary>
  <p class="hint">Bawaan adalah asumsi panitia pengembang: Amyau 10 sampai 26 Desember 2026 (sesuai Guidebook), pembiasaan fisik 10 Desember 2026 sampai 28 Januari 2027 (sebelum pelaksanaan LMD). Ubah di sini bila berbeda. Batas jam dihitung server dalam WIB.</p>
  <div class="cfggrid">
  <label>Amyau mulai<input type="date" id="cf-amMulai" value="${c.amMulai}"></label><label>Amyau selesai<input type="date" id="cf-amSelesai" value="${c.amSelesai}"></label>
  <label>Fisik mulai<input type="date" id="cf-fsMulai" value="${c.fsMulai}"></label><label>Fisik selesai<input type="date" id="cf-fsSelesai" value="${c.fsSelesai}"></label>
  <label>Batas jam (WIB)<input type="time" id="cf-batas" value="${c.batas}"></label><label>Boleh mundur (hari, 0-7)<input type="number" id="cf-mundur" min="0" max="7" value="${c.mundur}"></label>
  <label>Tautan club Strava<input type="url" id="cf-stravaClub" value="${esc(c.stravaClub)}" placeholder="https://..."></label><label>Akun Instagram untuk mention<input id="cf-igMention" value="${esc(c.igMention)}" placeholder="@akun1 @akun2"></label>
  <label>Nama highlight Instagram<input id="cf-igHighlight" value="${esc(c.igHighlight)}"></label>
  <label>Target halaman Qur’an per hari (poin penuh)<input type="number" id="cf-tgHal" min="1" max="50" value="${c.tgHal}"></label>
  </div>
  <p class="hint" style="margin:4px 0 0">Target fisik: harian push up 10 kali dan Harvard step 1 menit; sepekan sekali (Senin sampai Minggu) lari 2 km dan jalan 1 km.</p>
  <div class="sumline"><button class="btn fill" data-a="cf-save">Simpan pengaturan</button><button class="btn" data-a="cf-reset">Kembalikan bawaan</button></div></details>`;
}
async function cfgSave(reset){
  const g=id=>document.getElementById('cf-'+id),o={};
  if(!reset){['amMulai','amSelesai','fsMulai','fsSelesai','batas','stravaClub','igMention','igHighlight'].forEach(k=>{o[k]=(g(k).value||'').trim()});o.mundur=Math.max(0,Math.min(7,Math.floor(Number(g('mundur').value)||0)));o.tgHal=Math.max(1,Math.min(50,Math.floor(Number(g('tgHal').value)||3)));
    if(o.amMulai>o.amSelesai||o.fsMulai>o.fsSelesai){toast('Tanggal mulai harus sebelum tanggal selesai');return}
    if(o.stravaClub&&!/^https:\/\//.test(o.stravaClub)){toast('Tautan Strava harus diawali https://');return}}
  try{await S.db.doc('config/amy').set(reset?{}:o);toast('Pengaturan tersimpan');render()}catch(e){toast('Gagal menyimpan: '+(e.message||e))}
}

/* ---------- posttest: panitia (bank soal, buka tutup, hasil) dan mentor (hasil) ---------- */
function ptParse(raw){
  const soal=[],ur=[],err=[];let cur=null,last=null;
  const fin=()=>{if(!cur)return;if(cur.o.length<2)err.push('Soal "'+cur.q.slice(0,40)+'" perlu minimal 2 pilihan');else if(cur.k==null||cur.k<0||cur.k>=cur.o.length)err.push('Soal "'+cur.q.slice(0,40)+'" belum punya Jawaban yang cocok dengan pilihan');else soal.push(cur);cur=null};
  String(raw||'').split(/\r?\n/).forEach(line=>{
    const s=line.trim();if(!s){last=null;return}
    let m;
    if((m=s.match(/^(?:uraian|u)\s*[:.]\s*(.+)$/i))){fin();ur.push(m[1].trim());last='u';return}
    if((m=s.match(/^(\d{1,3})\s*[.)]\s+(.+)$/))){fin();cur={q:m[2].trim(),o:[],k:null,p:1};last='q';return}
    if(cur&&(m=s.match(/^([a-eA-E])\s*[.)]\s*(.+)$/))){cur.o.push(m[2].trim());last='o';return}
    if(cur&&(m=s.match(/^(?:jawaban|kunci)\s*[:=]\s*([a-eA-E])\b/i))){cur.k=m[1].toUpperCase().charCodeAt(0)-65;last=null;return}
    if(cur&&(m=s.match(/^poin\s*[:=]\s*(\d{1,3})\b/i))){cur.p=Math.max(1,+m[1]);last=null;return}
    if(last==='u'&&ur.length){ur[ur.length-1]+=' '+s;return}
    if(cur&&last==='o'&&cur.o.length){cur.o[cur.o.length-1]+=' '+s;return}
    if(cur&&last==='q'){cur.q+=' '+s;return}
    err.push('Baris tidak dikenali: "'+s.slice(0,50)+'"');
  });
  fin();return{soal,ur,err};
}
function ptRaw(d){return (d.soal||[]).map((q,i)=>`${i+1}. ${q.q}\n`+q.o.map((o,k)=>`${String.fromCharCode(97+k)}. ${o}\n`).join('')+`Jawaban: ${String.fromCharCode(65+q.k)}${q.p>1?'\nPoin: '+q.p:''}\n`).join('\n')+((d.ur||[]).length?'\n'+d.ur.map(u=>'U: '+u).join('\n')+'\n':'')}
function ptBank(){const a=S.db?S.db.all():{};return Object.keys(a).filter(k=>k.startsWith('pt/')&&a[k]&&typeof a[k]==='object'&&(a[k].soal||a[k].ur||a[k].judul)).map(k=>Object.assign({id:k.slice(3)},a[k])).sort((x,y)=>(x.no||0)-(y.no||0)||(x.id<y.id?-1:1))}
function ptEdView(){
  const e=PT.ed,P=e.parsed||ptParse(e.raw);
  return `<button class="btn sm pback" data-a="pa-back">← Daftar posttest</button><h3 style="margin:8px 0">${e.isNew?'Posttest baru':'Ubah posttest'}</h3>
  <div class="cfggrid"><label>Kode (huruf/angka, unik)<input id="pa-id" maxlength="24" value="${esc(e.id)}" ${e.isNew?'':'disabled'}></label><label>Judul<input id="pa-judul" value="${esc(e.judul)}" placeholder="Posttest Forum Surau 1"></label>
  <label>Materi<input id="pa-materi" value="${esc(e.materi)}" placeholder="Nama materi"></label><label>Urutan tampil<input id="pa-no" type="number" min="0" value="${e.no}"></label>
  <label>Durasi (menit, 0 = bebas)<input id="pa-durasi" type="number" min="0" max="240" value="${e.durasi}"></label><label>Jumlah kesempatan<input id="pa-ulang" type="number" min="1" max="5" value="${e.ulang}"></label></div>
  <div class="ayi"><div><b>Tampilkan pembahasan setelah kirim</b><small>Bila aktif, peserta melihat jawaban benar tiap soal setelah mengirim</small></div><button class="swt ${e.rev?'on':''}" role="switch" aria-checked="${!!e.rev}" data-a="pa-rev" aria-label="Tampilkan pembahasan"><i></i></button></div>
  <div class="ayi"><div><b>Dibuka untuk peserta</b><small>Peserta hanya bisa mengerjakan saat dibuka. Soal tidak terlihat peserta sebelum mereka mulai.</small></div><button class="swt ${e.buka?'on':''}" role="switch" aria-checked="${!!e.buka}" data-a="pa-bk" aria-label="Dibuka"><i></i></button></div>
  <label class="ayi col"><b>Tempel soal</b><textarea id="pa-raw" rows="14" spellcheck="false" placeholder="1. Pertanyaan pertama?\na. Pilihan A\nb. Pilihan B\nc. Pilihan C\nd. Pilihan D\nJawaban: B\nPoin: 2\n\n2. Pertanyaan kedua?\n...\n\nU: Pertanyaan uraian (tanpa kunci, tidak dinilai otomatis)">${esc(e.raw)}</textarea></label>
  <p class="hint">Format: nomor dan titik di awal soal, pilihan a. sampai e., baris “Jawaban: huruf”, “Poin:” opsional (bawaan 1), dan baris yang diawali “U:” untuk uraian. Pemeriksaan dilakukan setiap kali kamu menekan Periksa atau Simpan.</p>
  <div class="sumline"><button class="btn" data-a="pa-parse">Periksa soal</button><button class="btn fill" data-a="pa-save" ${PT.busy?'disabled':''}>Simpan posttest</button></div>
  <div class="aybox"><b>${P.soal.length} soal pilihan ganda, ${P.ur.length} uraian</b>${P.err.length?`<ul class="pterr">${P.err.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="hint" style="margin:4px 0">Tidak ada masalah format.</p>'}
  ${P.soal.slice(0,50).map((q,i)=>`<p class="hint" style="margin:3px 0">${i+1}. ${esc(q.q)} <b>(kunci ${String.fromCharCode(65+q.k)}${q.p>1?', '+q.p+' poin':''})</b></p>`).join('')}</div>`;
}
function ptHasil(tid,groups,pan){
  const t=(ptBank().find(x=>x.id===tid))||(PT.list||[]).find(x=>x.id===tid)||{id:tid,judul:tid},rows=[];
  groups.forEach(g=>g.mentees.forEach(m=>{const h=((S.db.get('ptj/'+m.id)||{}).f||{})[tid];rows.push({m,g,h})}));
  const q=PT.rf.toLowerCase(),sel=rows.filter(r=>!q||r.m.n.toLowerCase().includes(q)),done=rows.filter(r=>r.h&&r.h.at),sc=done.filter(r=>r.h.s!=null).map(r=>r.h.s);
  return `<div class="pdata"><div><small>Posttest</small><b>${esc(t.judul)}</b></div><div><small>Sudah mengumpulkan</small><b>${done.length} dari ${rows.length}</b></div><div><small>Rata-rata</small><b>${sc.length?Math.round(sc.reduce((a,b)=>a+b,0)/sc.length):'-'}</b></div><div><small>Tertinggi / terendah</small><b>${sc.length?Math.max(...sc)+' / '+Math.min(...sc):'-'}</b></div></div>
  <div class="sumline"><input id="pa-q" type="search" placeholder="Cari nama" value="${esc(PT.rf)}" aria-label="Cari nama"><button class="btn sm gold" data-a="rk-x" data-g="${pan?0:groups[0].id}">Unduh semua rekap (Excel)</button></div>
  <div class="gtable"><table><thead><tr><th>Nama</th>${pan?'<th>Nagari</th>':''}<th>Status</th><th>Nilai</th><th>Benar</th><th>Dikirim</th>${pan?'<th></th>':''}</tr></thead><tbody>${sel.map(r=>{const h=r.h,d=h&&h.at;
  return `<tr><td>${esc(r.m.n)}${d&&h.ur&&h.ur.some(Boolean)?`<details><summary>Uraian</summary>${h.ur.map(u=>`<p class="hint" style="margin:2px 0">${esc(u)}</p>`).join('')}</details>`:''}</td>${pan?`<td>${r.g.id}</td>`:''}<td>${d?(h.tl?'Terlambat':'Selesai'):h&&h.st?'Berjalan':'Belum'}</td><td class="num">${d&&h.s!=null?h.s:'-'}</td><td class="num">${d?h.b+'/'+h.tot:'-'}</td><td>${d?new Date(h.at).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'-'}</td>${pan?`<td>${h?`<button class="btn sm" data-a="pa-reset" data-id="${r.m.id}" data-t="${esc(tid)}">Reset</button>`:''}</td>`:''}</tr>`}).join('')}</tbody></table></div>`;
}
function ptAdmin(){
  ptLoad();
  if(PT.ed)return ptEdView();
  if(PT.rid)return `<button class="btn sm pback" data-a="pa-back">← Daftar posttest</button><h3 style="margin:8px 0">Hasil posttest</h3>${ptHasil(PT.rid,D.groups,true)}`;
  const B=ptBank();
  return `<p class="hint">Buat posttest sebelum sesi dimulai, lalu buka saat materi selesai. Kunci jawaban hanya tersimpan di server dan tidak dikirim ke HP peserta atau mentor. Peserta mulai dengan membuka tab Posttest.</p>
  <div class="sumline"><button class="btn fill" data-a="pa-new">Buat posttest baru</button></div>
  ${!B.length?'<p class="hint">Belum ada posttest.</p>':B.map(t=>`<div class="ptcard"><div><b>${esc(t.judul||t.id)}</b> ${t.buka?'<span class="chip ok">Dibuka</span>':'<span class="chip">Ditutup</span>'}<small>Kode ${esc(t.id)} · ${esc(t.materi||'tanpa materi')} · ${(t.soal||[]).length} pilihan ganda + ${(t.ur||[]).length} uraian${t.durasi?' · '+t.durasi+' menit':''}</small></div>
  <div class="sumline" style="margin:0"><button class="btn sm ${t.buka?'':'fill'}" data-a="pa-open" data-id="${esc(t.id)}">${t.buka?'Tutup':'Buka'}</button><button class="btn sm" data-a="pa-edit" data-id="${esc(t.id)}">Ubah</button><button class="btn sm" data-a="pa-res" data-id="${esc(t.id)}">Hasil</button><button class="btn sm" data-a="pa-del" data-id="${esc(t.id)}">Hapus</button></div></div>`).join('')}`;
}
function ptMentor(g){
  ptLoad();const L=PT.list||[];if(!PT.tid||!L.some(x=>x.id===PT.tid))PT.tid=L.length?L[0].id:null;
  return `<p class="hint">Nilai posttest anggota nagarimu. Soal dan kunci jawaban tidak ditampilkan.</p>${!L.length?'<p class="hint">Belum ada posttest.</p>':`<div class="sumline"><label>Posttest <select id="pt-sel" aria-label="Pilih posttest">${L.map(x=>`<option value="${esc(x.id)}" ${x.id===PT.tid?'selected':''}>${esc(x.judul)}</option>`).join('')}</select></label></div>${ptHasil(PT.tid,[g],false)}`}`;
}
async function ptSaveEd(){
  const e=PT.ed;if(!e||PT.busy)return;const P=ptParse(e.raw);e.parsed=P;
  if(!/^[A-Za-z0-9_\-]{1,24}$/.test(e.id)){toast('Kode hanya huruf, angka, strip, maksimal 24');render();return}
  if(e.isNew&&ptBank().some(x=>x.id===e.id)){toast('Kode sudah dipakai');return}
  if(P.err.length){toast('Perbaiki dulu masalah format soal');render();return}
  if(!P.soal.length&&!P.ur.length){toast('Belum ada soal');render();return}
  if(!e.judul.trim()){toast('Isi judul posttest');return}
  const o={judul:e.judul.trim(),materi:e.materi.trim(),buka:e.buka?1:0,durasi:Math.max(0,Math.min(240,+e.durasi||0)),ulang:Math.max(1,Math.min(5,+e.ulang||1)),rev:e.rev?1:0,no:Math.max(0,+e.no||0),soal:P.soal,ur:P.ur};
  PT.busy=1;render();
  try{await S.db.doc('pt/'+e.id).set(o);toast('Posttest tersimpan');PT.ed=null;PT.list=null}catch(er){toast('Gagal menyimpan: '+(er.message||er))}
  PT.busy=0;render();
}

/* ---------- pengendali klik dan isian ---------- */
function ayClick(e,b){
  const a=b.dataset.a,pid=pidNow(),k=b.dataset.k;
  if(!/^(ayt|ay|fs|tr|pt|pa|rk|cf)-/.test(a))return false;
  switch(a){
    case 'ayt-t':AYT_OPEN=!AYT_OPEN;render();return true;
    case 'ayt-rantau':AYT_R=!AYT_R;render();return true;
    case 'ayt-pick':AYT_SEL=b.dataset.r;AYT_OPEN=true;render();return true;
    case 'ayt-hari':AYT_SEL=null;render();return true;
    case 'ayt-baca':{const p=String(b.dataset.r).split(':');qrOpenAt(+p[0],+p[1]);return true}
    case 'ay-day':AY.sel=b.dataset.d;AY.msg='';render();return true;
    case 'ay-t':{const d=ayDraft(pid,AY.sel);d[k]=d[k]?0:1;render();return true}
    case 'ay-n':{const d=ayDraft(pid,AY.sel);d[k]=Math.max(0,Math.min(+b.dataset.m,(d[k]||0)+(+b.dataset.s)*(k==='tl'||k==='bk'?1:1)));render();return true}
    case 'ay-save':aySave();return true;
    case 'fs-set':FS.set[k]=+b.dataset.i;render();return true;
    case 'fs-c':{const i=FS.set[k],v=Math.min(999,FS.cnt[k][i]+1);FS.cnt[k][i]=v;fsBeep(v===FS_T[k]);const el=document.querySelector('[data-a="fs-set"][data-k="'+k+'"][data-i="'+i+'"] b');if(el)el.textContent=v;if(v===FS_T[k])toast('Seri '+(i+1)+' selesai. Jangan lupa Simpan.');return true}
    case 'fs-m':FS.cnt[k][FS.set[k]]=Math.max(0,FS.cnt[k][FS.set[k]]-1);render();return true;
    case 'fs-z':FS.cnt[k][FS.set[k]]=0;render();return true;
    case 'fs-sv':fsSend({[k+'1']:FS.cnt[k][0],[k+'2']:FS.cnt[k][1]},(k==='pu'?'Push up':'Squat')+' tersimpan');return true;
    case 'fs-tm':fsTmToggle(k);return true;
    case 'fs-tmz':if(FS.tm.run){clearInterval(FS_TI);FS_TI=null}FS.tm={k:null,run:0,t0:0,el:0,beeped:0};render();return true;
    case 'fs-tms':{const s=Math.floor(FS.tm.el),old=(fsEntry(pid,FS.tgl)[k])||0;fsSend({[k]:Math.max(s,old)},(k==='pl'?'Plank':'Harvard step')+' tersimpan');return true}
    case 'fs-ig':FS.ig=FS.ig?0:1;render();return true;
    case 'fs-bukti':{const g=id=>(document.getElementById(id)||{}).value||'';FS.st=g('fs-st').trim();FS.il=g('fs-il').trim();FS.hk=g('fs-hk');fsSend({st:FS.st,il:FS.il,ig:FS.ig,hk:FS.hk},'Bukti dan hikmah tersimpan');return true}
    case 'tr-mode':TR.mode=b.dataset.m;render();return true;
    case 'tr-allow':trAllow();return true;
    case 'tr-nolok':lsSet('sls_gpsok','0');TR.perm='';toast('Baik, pakai isian manual. Kamu bisa mengaktifkan GPS kapan saja.');render();return true;
    case 'tr-geo':trGeocode(false);return true;
    case 'tr-ap':TR.ap=TR.ap?0:1;render();return true;
    case 'tr-card':trStoryShare(Object.assign({},fsEntry(pid,FS.tgl),{tgl:FS.tgl}));return true;
    case 'tr-go':trStart(TR.mode);return true;
    case 'tr-resume':{const sv=trLoadSaved();if(sv)trStart(sv.m,sv);return true}
    case 'tr-pause':trPause();return true;
    case 'tr-stop':trStop();trSave();render();return true;
    case 'tr-save':trSaveResult();return true;
    case 'tr-reset':if(confirm('Buang hasil sesi ini?')){TR.dist=0;TR.acc=0;TR.pts=[];TR.splits=[];try{lsSet('sls_trk','')}catch(_){}render()}return true;
    case 'tr-man':{const km=parseFloat((document.getElementById('fs-mk')||{}).value),mn=parseFloat((document.getElementById('fs-mm')||{}).value);
      if(!(km>0)||!(mn>0)){toast('Isi jarak dan waktu dengan angka');return true}
      if(km/(mn/60)>(TR.mode==='lari'?22:9)){toast('Kecepatan itu tidak masuk akal untuk '+TR.mode+'. Periksa lagi angkanya.');return true}
      {const e0=fsEntry(pidNow(),FS.tgl);if(e0.jk&&e0.jm&&e0.jm!==TR.mode&&!confirm('Hari ini sudah tercatat '+e0.jm+' '+nfmt(e0.jk,2)+' km. Satu hari hanya menyimpan satu catatan jalan atau lari. Ganti dengan '+TR.mode+' ini?'))return true}
      FS.mk=String(km);FS.mm=String(mn);fsSend({jk:km,jd:Math.round(mn*60),jm:TR.mode,sr:'manual'},'Isian manual tersimpan').then(ok=>{if(ok){FS.mk='';FS.mm=''}});return true}
    case 'pt-refresh':PT.list=null;ptLoad();return true;
    case 'pt-start':ptMulai(b.dataset.id);return true;
    case 'pt-o':{const r=PT.run;if(r){r.jaw[+b.dataset.i]=+b.dataset.o;ptSaveLocal();render()}return true}
    case 'pt-go':PT.run.i=+b.dataset.i;render();return true;
    case 'pt-prev':PT.run.i=Math.max(0,PT.run.i-1);render();return true;
    case 'pt-next':PT.run.i++;render();return true;
    case 'pt-send':ptKirim(false);return true;
    case 'pt-back':PT.res=null;render();return true;
    case 'rk-d':RK.d=RK.d===b.dataset.id?null:b.dataset.id;render();return true;
    case 'rk-x':rkExport(+b.dataset.g||0);return true;
    case 'rk-sc':{const L=rkStoryList(rkRows(RK.g?[GBY[RK.g]]:D.groups).filter(r=>!RK.q||r.m.n.toLowerCase().includes(RK.q.toLowerCase())));copyText(L.map(x=>x.il).join('\n'),L.length+' tautan tersalin');return true}
    case 'cf-save':cfgSave(false);return true;
    case 'cf-reset':if(confirm('Kembalikan semua pengaturan ke bawaan?'))cfgSave(true);return true;
    case 'pa-new':{const n=ptBank().length+1;let id='t'+n;while(ptBank().some(x=>x.id===id))id='t'+(++n);PT.ed={id,isNew:1,judul:'',materi:'',buka:0,durasi:15,ulang:1,rev:0,no:n,raw:''};render();return true}
    case 'pa-edit':{const d=ptBank().find(x=>x.id===b.dataset.id);if(d){PT.ed={id:d.id,isNew:0,judul:d.judul||'',materi:d.materi||'',buka:d.buka?1:0,durasi:d.durasi||0,ulang:d.ulang||1,rev:d.rev?1:0,no:d.no||0,raw:ptRaw(d)};render()}return true}
    case 'pa-back':PT.ed=null;PT.rid=null;render();return true;
    case 'pa-res':PT.rid=b.dataset.id;PT.rf='';render();return true;
    case 'pa-parse':PT.ed.parsed=ptParse(PT.ed.raw);render();return true;
    case 'pa-save':ptSaveEd();return true;
    case 'pa-rev':PT.ed.rev=PT.ed.rev?0:1;PT.ed.parsed=null;render();return true;
    case 'pa-bk':PT.ed.buka=PT.ed.buka?0:1;render();return true;
    case 'pa-open':{const d=ptBank().find(x=>x.id===b.dataset.id);if(d){const o=Object.assign({},d);delete o.id;o.buka=d.buka?0:1;S.db.doc('pt/'+d.id).set(o).then(()=>{toast(o.buka?'Posttest dibuka':'Posttest ditutup');render()}).catch(er=>toast('Gagal: '+(er.message||er)))}return true}
    case 'pa-del':if(confirm('Hapus posttest ini? Hasil peserta yang sudah ada tetap tersimpan, tetapi soalnya hilang.'))S.db.doc('pt/'+b.dataset.id).set(null).then(()=>{toast('Posttest dihapus');render()}).catch(er=>toast('Gagal: '+(er.message||er)));return true;
    case 'pa-reset':{const pidx=b.dataset.id,tid=b.dataset.t;if(!confirm('Reset hasil '+(BY[pidx]?BY[pidx].m.n:pidx)+' untuk posttest ini? Peserta bisa mengerjakan ulang.'))return true;
      const cur=S.db.get('ptj/'+pidx)||{f:{}},f=Object.assign({},cur.f||{});delete f[tid];
      S.db.doc('ptj/'+pidx).set({f,by:'panitia',at:Date.now()}).then(()=>{toast('Hasil direset');render()}).catch(er=>toast('Gagal: '+(er.message||er)));return true}
  }
  return false;
}
document.addEventListener('input',e=>{
  const t=e.target;if(!t||!t.id&&!t.dataset)return;const id=t.id||'';
  if(id==='ay-cat'&&AY.sel&&pidNow()){ayDraft(pidNow(),AY.sel).cat=t.value;return}
  if(id==='tr-kg'){const v=parseFloat(t.value);if(v>=30&&v<=200)lsSet('sls_kg',String(v));return}
  if(id==='fs-st')FS.st=t.value;else if(id==='fs-il')FS.il=t.value;else if(id==='fs-hk')FS.hk=t.value;else if(id==='fs-mk')FS.mk=t.value;else if(id==='fs-mm')FS.mm=t.value;
  else if(t.dataset&&t.dataset.ptu!=null&&PT.run){PT.run.urj[+t.dataset.ptu]=t.value;ptSaveLocal()}
  else if(id==='rk-q'){RK.q=t.value;clearTimeout(RK.tq);RK.tq=setTimeout(()=>{render();const x=document.getElementById('rk-q');if(x){x.focus();x.setSelectionRange(x.value.length,x.value.length)}},250)}
  else if(id==='pa-q'){PT.rf=t.value;clearTimeout(RK.tq);RK.tq=setTimeout(()=>{render();const x=document.getElementById('pa-q');if(x){x.focus();x.setSelectionRange(x.value.length,x.value.length)}},250)}
  else if(PT.ed&&/^pa-/.test(id)){const m={'pa-id':'id','pa-judul':'judul','pa-materi':'materi','pa-no':'no','pa-durasi':'durasi','pa-ulang':'ulang','pa-raw':'raw'}[id];if(m){PT.ed[m]=t.value;if(m==='raw')PT.ed.parsed=null}}
});
document.addEventListener('change',e=>{
  const t=e.target;if(!t)return;
  if(t.id==='rk-g'){RK.g=+t.value||0;RK.d=null;render()}
  else if(t.id==='pt-sel'){PT.tid=t.value;render()}
});
window.addEventListener('beforeunload',()=>{try{if(TR.on)trSave()}catch(_){}});
