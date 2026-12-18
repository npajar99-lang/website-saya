/* ================= IBADAH: waktu salat (Jawa Barat dan Minang), dzikir pagi petang, Surat Al-Kahfi ================= */
/* Waktu salat dihitung di perangkat (tanpa server). Dzikir dimuat dari data/dzikir.json dan Al-Qur'an dari data/q/ saat dibuka. Semua waktu dalam WIB (UTC+7). */

/* ---------- daftar kota (titik pusat kota, perkiraan) ---------- */
const KOTA=[
  ['Sumatera Barat (Minang)',[
    ['padang','Padang',-0.9471,100.4172],['bukittinggi','Bukittinggi',-0.3055,100.3692],['payakumbuh','Payakumbuh',-0.2299,100.6331],
    ['solok','Solok',-0.7915,100.6558],['pariaman','Pariaman',-0.6264,100.1200],['batusangkar','Batusangkar',-0.4545,100.5846],
    ['padangpanjang','Padang Panjang',-0.4659,100.4005],['sawahlunto','Sawahlunto',-0.6810,100.7780]]],
  ['Jawa Barat',[
    ['bandung','Bandung',-6.9175,107.6191],['bogor','Bogor',-6.5950,106.8166],['bekasi','Bekasi',-6.2383,106.9756],
    ['depok','Depok',-6.4025,106.7942],['cirebon','Cirebon',-6.7063,108.5570],['tasikmalaya','Tasikmalaya',-7.3274,108.2207],
    ['sukabumi','Sukabumi',-6.9277,106.9300],['garut','Garut',-7.2279,107.9087]]]
];
const KOTA_ID={};KOTA.forEach(g=>g[1].forEach(k=>{KOTA_ID[k[0]]={id:k[0],n:k[1],lat:k[2],lng:k[3]}}));
function ibKota(){const id=lsGet('sls_kota');return KOTA_ID[id]||KOTA_ID.padang}

/* ---------- hitung waktu salat (metode Kemenag RI: Subuh 20, Isya 18, ihtiyati 2 menit) ---------- */
const IBR=Math.PI/180,ibsn=d=>Math.sin(d*IBR),ibcs=d=>Math.cos(d*IBR),ibtn=d=>Math.tan(d*IBR);
const ibasn=x=>Math.asin(x)/IBR,ibacs=x=>Math.acos(x)/IBR,ibatn2=(y,x)=>Math.atan2(y,x)/IBR,ibacot=x=>Math.atan(1/x)/IBR;
const ibfx=(a,b)=>{a=a-b*Math.floor(a/b);return a<0?a+b:a};
function ibJD(y,m,d){if(m<=2){y-=1;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function ibSun(jd){
  const D=jd-2451545.0,g=ibfx(357.529+0.98560028*D,360),q=ibfx(280.459+0.98564736*D,360);
  const L=ibfx(q+1.915*ibsn(g)+0.020*ibsn(2*g),360),e=23.439-0.00000036*D;
  const RA=ibatn2(ibcs(e)*ibsn(L),ibcs(L))/15;
  return{decl:ibasn(ibsn(e)*ibsn(L)),eqt:q/15-ibfx(RA,24)};
}
/* hasil: menit sejak 00.00 WIB (bisa pecahan), atau NaN bila matahari tidak melewati sudut itu */
function ibRaw(y,m,d,lat,lng){
  const tz=7,jd=ibJD(y,m,d)-lng/360;
  const mid=t=>ibfx(12-ibSun(jd+t/24).eqt,24);
  const sunAng=(a,t,ccw)=>{const s=ibSun(jd+t/24),v=(-ibsn(a)-ibsn(s.decl)*ibsn(lat))/(ibcs(s.decl)*ibcs(lat));return v<-1||v>1?NaN:(1/15)*ibacs(v)*(ccw?-1:1)};
  const asr=t=>{const dc=ibSun(jd+t/24).decl;return sunAng(-ibacot(1+ibtn(Math.abs(lat-dc))),t)};
  let T={fajr:5,sunrise:6,dhuhr:12,asr:13,sunset:18,isha:18};
  for(let i=0;i<2;i++){
    T={fajr:mid(T.fajr)-sunAng(20,T.fajr),sunrise:mid(T.sunrise)-sunAng(0.833,T.sunrise),dhuhr:mid(T.dhuhr),
       asr:mid(T.asr)+asr(T.asr),sunset:mid(T.sunset)+sunAng(0.833,T.sunset),isha:mid(T.isha)+sunAng(18,T.isha)};
  }
  const off=tz-lng/15,o={};for(const k in T)o[k]=(T[k]+off)*60;return o;
}
/* jadwal ala Kemenag: detik dibuang (pembulatan ke bawah) + ihtiyati 2 menit; dicocokkan dengan jadwalsholat.org; Terbit dibulatkan ke bawah dikurangi 2 menit; Imsak = Subuh - 10 */
function ibJadwal(y,m,d,k){
  const r=ibRaw(y,m,d,k.lat,k.lng),up=v=>Math.floor(v+1e-9)+2,o={};
  o.subuh=up(r.fajr);o.imsak=o.subuh-10;o.terbit=Math.floor(r.sunrise)-2;o.dzuhur=up(r.dhuhr);o.ashar=up(r.asr);o.maghrib=up(r.sunset);o.isya=up(r.isha);
  return o;
}
const IB_URUT=[['imsak','Imsak'],['subuh','Subuh'],['terbit','Terbit'],['dzuhur','Dzuhur'],['ashar','Ashar'],['maghrib','Maghrib'],['isya','Isya']];
const IB_SALAT=['subuh','dzuhur','ashar','maghrib','isya'];
function ibHm(mn){mn=((Math.round(mn)%1440)+1440)%1440;return String(Math.floor(mn/60)).padStart(2,'0')+'.'+String(mn%60).padStart(2,'0')}
/* tanggal WIB dari waktu epoch + selisih hari */
function ibWib(ms){const w=new Date(ms+7*3600e3);return{y:w.getUTCFullYear(),m:w.getUTCMonth()+1,d:w.getUTCDate(),dow:w.getUTCDay(),mn:w.getUTCHours()*60+w.getUTCMinutes()+w.getUTCSeconds()/60}}
const IB_HARI=['Ahad','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'],IB_BLN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
function ibTgl(w){return IB_HARI[w.dow]+', '+w.d+' '+IB_BLN[w.m-1]+' '+w.y}
/* salat berikutnya dari sekarang (memperhitungkan lewat tengah malam) */
function ibNext(now){
  now=now||Date.now();const k=ibKota();
  for(let off=0;off<2;off++){
    const w=ibWib(now+off*864e5),j=ibJadwal(w.y,w.m,w.d,k),cur=off===0?ibWib(now).mn:-1;
    for(const s of IB_SALAT)if(j[s]>cur)return{id:s,nama:IB_URUT.find(x=>x[0]===s)[1],mn:j[s],ms:Date.UTC(w.y,w.m-1,w.d)-7*3600e3+j[s]*60e3,kota:k.n};
  }
  return null;
}
function ibSisa(ms){const m=Math.max(0,Math.ceil((ms-Date.now())/60000));const h=Math.floor(m/60);return h>0?h+' jam '+(m%60)+' menit':m+' menit'}
function salatChip(){
  const n=ibNext();if(!n)return'';
  return `<button class="ibchip" data-a="ibadah" data-sl aria-label="Buka waktu salat dan ibadah"><span><small>Salat berikutnya · ${esc(n.kota)}</small><b data-sl-n>${esc(n.nama)} ${ibHm(n.mn)}</b></span><em data-sl-s>${esc(ibSisa(n.ms))} lagi</em></button>`;
}
setInterval(()=>{document.querySelectorAll('[data-sl]').forEach(c=>{const n=ibNext();if(!n)return;const a=c.querySelector('[data-sl-n]'),b=c.querySelector('[data-sl-s]');if(a)a.textContent=n.nama+' '+ibHm(n.mn);if(b)b.textContent=ibSisa(n.ms)+' lagi'})},20000);

/* ---------- muat data (sekali, lalu disimpan di memori) ---------- */
const IBD={};
async function ibLoad(nama){
  if(IBD[nama])return IBD[nama];
  const r=await fetch('data/'+nama+'.json?v=12');if(!r.ok)throw new Error('http '+r.status);
  return IBD[nama]=await r.json();
}

/* ---------- keadaan jendela ---------- */
const IB={ov:null,tab:(t=>t==='kahfi'?'quran':(t||'salat'))(lsGet('sls_ib_tab')),off:0,dzW:null,dzS:lsGet('sls_dz_set')||'hadits',lt:lsGet('sls_ib_lt')==='1',tr:lsGet('sls_ib_tr')!=='0',sz:Math.min(3,Math.max(0,Number(lsGet('sls_ib_sz')||1))),err:'',bo:'',tk:0};
const IB_SZ=[1.5,1.9,2.4,3.0];
function ibWaktuNow(){return ibWib(Date.now())}
function ibDzKey(w){const n=ibWaktuNow();return 'sls_dz_'+n.y+'-'+n.m+'-'+n.d+'_'+IB.dzS+'_'+w}
function ibDzLoad(w){try{return JSON.parse(lsGet(ibDzKey(w))||'{}')}catch(_){return{}}}
function ibDzSave(w,o){lsSet(ibDzKey(w),JSON.stringify(o))}
function ibDzAuto(){const n=ibWaktuNow(),j=ibJadwal(n.y,n.m,n.d,ibKota());return n.mn<j.dzuhur?'pagi':'petang'}
function ibOpen(tab){
  if(tab)IB.tab=tab;
  if(IB.ov){ibRender();return}
  const d=document.createElement('div');d.id='ib';d.className='gm ib';d.setAttribute('role','dialog');d.setAttribute('aria-label','Ibadah');IB.ov=d;document.body.appendChild(d);
  IB.bo=document.body.style.overflow;document.body.style.overflow='hidden';
  if(!IB.dzW)IB.dzW=ibDzAuto();
  d.addEventListener('click',ibClick);d.addEventListener('change',ibChange);d.addEventListener('input',qrInput);document.addEventListener('keydown',ibKey);
  IB.tk=setInterval(ibTick,15000);ibRender();
}
function ibClose(){
  if(!IB.ov)return;document.removeEventListener('keydown',ibKey);IB.ov.remove();IB.ov=null;document.body.style.overflow=IB.bo||'';
  if(IB.tk){clearInterval(IB.tk);IB.tk=0}
}
function ibKey(e){if(e.key==='Escape')ibClose()}
function ibTick(){if(IB.ov&&IB.tab==='salat'&&IB.off===0)ibRender(true)}

/* ---------- tampilan: waktu salat ---------- */
function ibJumatKahfi(){
  const n=ibWaktuNow(),k=ibKota(),j=ibJadwal(n.y,n.m,n.d,k);
  if(n.dow===5&&n.mn<j.maghrib)return'Hari ini Jumat. Sampai Maghrib masih dalam waktu membaca Surat Al-Kahfi.';
  if(n.dow===4&&n.mn>=j.maghrib)return'Sudah masuk malam Jumat. Waktu membaca Surat Al-Kahfi sudah dimulai.';
  return'';
}
function ibSalatView(){
  const k=ibKota(),base=ibWaktuNow(),ms=Date.now()+IB.off*864e5,w=ibWib(ms),j=ibJadwal(w.y,w.m,w.d,k),today=IB.off===0;
  const nx=today?ibNext():null;
  const opt=KOTA.map(g=>`<optgroup label="${esc(g[0])}">${g[1].map(c=>`<option value="${c[0]}"${c[0]===k.id?' selected':''}>${esc(c[1])}</option>`).join('')}</optgroup>`).join('');
  const rows=IB_URUT.map(([id,n])=>{
    const sal=IB_SALAT.includes(id),past=today&&j[id]<=base.mn&&!(nx&&nx.id===id&&nx.mn===j[id]),on=today&&nx&&nx.id===id&&sal;
    const jum=id==='dzuhur'&&w.dow===5?' <em>(Jumat)</em>':'';
    return `<div class="ib-row${sal?' sal':''}${on?' on':''}${past?' past':''}" data-id="${id}"><span>${n}${jum}</span><b class="num">${ibHm(j[id])}</b></div>`;
  }).join('');
  const jm=ibJumatKahfi();
  return `<div class="ib-kota"><label for="ibkota">Kota</label><select id="ibkota" data-c="kota">${opt}</select></div>
  <div class="ib-nav"><button class="btn sm" data-t="hari" data-v="-1" aria-label="Hari sebelumnya">&lsaquo;</button><b>${esc(ibTgl(w))}</b><button class="btn sm" data-t="hari" data-v="1" aria-label="Hari berikutnya">&rsaquo;</button>${today?'':'<button class="btn sm fill" data-t="hari" data-v="0">Hari ini</button>'}</div>
  ${nx?`<div class="ib-next"><small>Berikutnya di ${esc(k.n)}</small><b>${esc(nx.nama)} ${ibHm(nx.mn)}</b><span>${esc(ibSisa(nx.ms))} lagi</span></div>`:''}
  <div class="ib-tab" role="table" aria-label="Jadwal salat">${rows}</div>
  ${jm?`<div class="ib-jum"><span>${esc(jm)}</span><button class="btn sm fill" data-t="qs" data-s="18" data-a="1">Baca Al-Kahfi</button></div>`:''}
  <p class="hint">Perkiraan menurut metode Kemenag RI untuk pusat kota ${esc(k.n)}. Bila berbeda, utamakan jadwal masjid setempat.</p>`;
}

/* ---------- tampilan: dzikir ---------- */
function ibDzikirView(){
  const D=IBD.dzikir;
  if(!D)return ibMuat('dzikir');
  const set=D[IB.dzS],w=IB.dzW,list=set[w],st=ibDzLoad(w);
  const done=list.filter((x,i)=>(st[i]||0)>=x.r).length;
  const cards=list.map((x,i)=>{
    const c=st[i]||0,ok=c>=x.r;
    return `<article class="dz${ok?' ok':''}"><h3>${esc(x.t)}</h3>
    <p class="ar" lang="ar" dir="rtl">${esc(x.ar)}</p>
    ${IB.lt?`<p class="lt">${esc(x.lt)}</p>`:''}
    ${IB.tr?`<p class="tj">${esc(x.id)}</p>`:''}
    <div class="dz-ctl"><button class="btn ${ok?'':'fill'} sm" data-t="dzc" data-i="${i}" ${ok?'disabled':''}>${ok?'Selesai':(x.r>1?'Hitung '+c+' / '+x.r:'Sudah dibaca')}</button>${!ok&&x.r>1?`<button class="btn sm" data-t="dzdone" data-i="${i}">Selesaikan</button>`:''}${x.n?`<span class="dz-n">${esc(x.n)}</span>`:''}</div>
    ${x.fw||x.src?`<details><summary>Keutamaan dan sumber</summary>${x.fw?`<p class="fw">${esc(x.fw)}</p>`:''}${x.src?`<p class="src">${esc(x.src)}</p>`:''}</details>`:''}</article>`;
  }).join('');
  return `<div class="ib-seg" role="tablist"><button class="${w==='pagi'?'on':''}" data-t="dzw" data-v="pagi">Pagi</button><button class="${w==='petang'?'on':''}" data-t="dzw" data-v="petang">Petang</button></div>
  <div class="ib-seg sm" role="tablist"><button class="${IB.dzS==='hadits'?'on':''}" data-t="dzs" data-v="hadits">Dzikir hadits (ada rujukan)</button><button class="${IB.dzS==='matsurat'?'on':''}" data-t="dzs" data-v="matsurat">Al-Ma'tsurat Sugro</button></div>
  <div class="ib-opt"><label><input type="checkbox" data-c="lt" ${IB.lt?'checked':''}> Tulisan Latin</label><label><input type="checkbox" data-c="tr" ${IB.tr?'checked':''}> Terjemah</label></div>
  <div class="allprog"><span>Selesai hari ini</span><span class="bar"><i style="width:${done/list.length*100}%"></i></span><em class="num">${done} dari ${list.length}</em></div>
  <p class="hint">${w==='pagi'?'Dzikir pagi dibaca setelah Subuh.':'Dzikir petang dibaca setelah Ashar.'} Catatan hitungan disimpan di HP ini saja dan mulai lagi besok. <button class="lnk" data-t="dzreset">Kosongkan hitungan ${w}</button></p>
  ${cards}`;
}

function ibMuat(nama){
  if(IB.err===nama)return `<div class="lgnote">Data belum bisa dimuat. Halaman perlu dibuka lewat alamat situs (bukan berkas yang dibuka langsung) dan butuh sambungan internet. <button class="btn sm" data-t="retry">Coba lagi</button></div>`;
  ibLoad(nama).then(()=>{if(IB.ov)ibRender(true)}).catch(()=>{IB.err=nama;if(IB.ov)ibRender(true)});
  return '<p class="hint">Memuat data...</p>';
}

function ibRender(keep){
  if(!IB.ov)return;
  const tabs=[['salat','Waktu salat'],['dzikir','Dzikir'],['quran','Al-Qur’an']];
  const sc=keep&&IB.ov.querySelector('.gm-box')?IB.ov.querySelector('.gm-box').scrollTop:0;
  let body=IB.tab==='dzikir'?ibDzikirView():IB.tab==='quran'?qrView():ibSalatView();
  IB.ov.innerHTML=`<div class="gm-box ib-box"><button class="gm-x" data-t="close" aria-label="Tutup">&times;</button><h2>Ibadah</h2><div class="tl-tabs" role="tablist">${tabs.map(t=>`<button role="tab" aria-selected="${IB.tab===t[0]}" class="${IB.tab===t[0]?'on':''}" data-t="tab" data-v="${t[0]}">${t[1]}</button>`).join('')}</div>${body}${ibSumber()}</div>`;
  const bx=IB.ov.querySelector('.gm-box');if(bx&&sc)bx.scrollTop=sc;
  qrAfter();
}
function ibChange(e){
  const c=e.target.dataset.c;if(!c)return;
  if(c==='kota'){lsSet('sls_kota',e.target.value);IB.off=0;ibRender(true);try{render()}catch(_){}return}
  if(c==='lt'){IB.lt=e.target.checked;lsSet('sls_ib_lt',IB.lt?'1':'0');ibRender(true);return}
  if(c==='tr'){IB.tr=e.target.checked;lsSet('sls_ib_tr',IB.tr?'1':'0');ibRender(true);return}
}
function ibClick(e){
  const b=e.target.closest('[data-t]');if(!b)return;const a=b.dataset.t;
  switch(a){
    case 'close':ibClose();return;
    case 'tab':IB.tab=b.dataset.v;lsSet('sls_ib_tab',IB.tab);ibRender();{const bx=IB.ov&&IB.ov.querySelector('.gm-box');if(bx)bx.scrollTop=0}return;
    case 'hari':{const v=+b.dataset.v;IB.off=v===0?0:Math.max(-60,Math.min(400,IB.off+v));ibRender(true);return}
    case 'retry':IB.err='';ibRender(true);return;
    case 'dzw':IB.dzW=b.dataset.v;ibRender(true);return;
    case 'dzs':IB.dzS=b.dataset.v;lsSet('sls_dz_set',IB.dzS);ibRender(true);return;
    case 'dzc':{const D=IBD.dzikir,w=IB.dzW,i=+b.dataset.i,x=D[IB.dzS][w][i],st=ibDzLoad(w);st[i]=(st[i]||0)+1;ibDzSave(w,st);try{sxCtx();sx(st[i]>=x.r?'gain':'tap')}catch(_){}ibRender(true);return}
    case 'dzdone':{const D=IBD.dzikir,w=IB.dzW,i=+b.dataset.i,x=D[IB.dzS][w][i],st=ibDzLoad(w);st[i]=x.r;ibDzSave(w,st);try{sxCtx();sx('gain')}catch(_){}ibRender(true);return}
    case 'dzreset':{lsSet(ibDzKey(IB.dzW),'{}');ibRender(true);toast('Hitungan dikosongkan');return}
    case 'sz':IB.sz=Math.max(0,Math.min(3,IB.sz+(+b.dataset.v)));lsSet('sls_ib_sz',String(IB.sz));ibRender(true);return;
    default:qrClick(b);return;
  }
}

/* sumber data dan lisensi, disembunyikan secara bawaan */
function ibSumber(){
  const t=IB.tab;
  const isi=t==='quran'?'Teks Arab: The Noble Qur\u2019an Encyclopedia (quranenc.com). Terjemah Indonesia dan data surah: paket quran-json, lisensi CC BY 4.0. Transliterasi: Tanzil.net. Huruf Arab: Amiri Quran (SIL OFL). Batas juz mengikuti mushaf standar riwayat Hafs.'
    :t==='dzikir'?'Dzikir berdasarkan hadits: fitrahive/dua-dhikr (lisensi MIT) lewat paket @guidelightid/doa, dengan rujukan hadits pada tiap bacaan. Al-Ma\u2019tsurat Sugro: aliifam/almatsurat (lisensi MIT). Huruf Arab: Amiri Quran (SIL OFL).'
    :'Jadwal dihitung di perangkat ini dengan metode Kemenag RI (Subuh 20\u00b0, Isya 18\u00b0, ihtiyati 2 menit).';
  return `<details class="ib-src"><summary>Sumber data</summary><p>${esc(isi)}</p></details>`;
}
