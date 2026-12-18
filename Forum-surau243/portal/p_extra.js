/* ================= FITUR TAMBAHAN: hitung mundur jadwal, amalan harian (lokal), alat bantu (waktu, giliran, kartu kenalan), pemutar musik ================= */

/* ---------- hitung mundur jadwal ---------- */
const JD_EV=[
  ['Forum 0','2026-12-10T19:45:00+07:00','2026-12-10T22:00:00+07:00','Kamis, 10 Des · 19.45 WIB'],
  ['Forum Surau 1','2026-12-12T09:00:00+07:00','2026-12-12T16:30:00+07:00','Sabtu, 12 Des · 09.00 WIB'],
  ['Mentoring 1','2026-12-13T00:00:00+07:00','2026-12-18T23:59:00+07:00','13 sampai 18 Des · waktu dipilih kelompok'],
  ['Forum Surau 2','2026-12-19T09:00:00+07:00','2026-12-19T15:25:00+07:00','Sabtu, 19 Des · 09.00 WIB'],
  ['Mentoring 2','2026-12-20T00:00:00+07:00','2026-12-25T23:59:00+07:00','20 sampai 25 Des · waktu dipilih kelompok'],
  ['Forum Surau 3','2026-12-26T09:00:00+07:00','2026-12-26T15:00:00+07:00','Sabtu, 26 Des · 09.00 WIB'],
  ['Wawancara dan seleksi','2026-12-28T00:00:00+07:00','2027-01-09T23:59:00+07:00','28 Des sampai 9 Jan'],
  ['Pengumuman tahap akhir','2027-01-14T00:00:00+07:00','2027-01-14T23:59:00+07:00','14 Januari 2027'],
  ['Pelaksanaan LMD','2027-01-29T00:00:00+07:00','2027-01-31T23:59:00+07:00','29 sampai 31 Jan 2027']
].map(x=>({n:x[0],a:new Date(x[1]).getTime(),b:new Date(x[2]).getTime(),t:x[3]}));
function jdDur(ms){
  const m=Math.max(0,Math.floor(ms/60000)),d=Math.floor(m/1440),h=Math.floor(m%1440/60),mi=m%60;
  if(d>0)return d+' hari '+h+' jam';
  if(h>0)return h+' jam '+mi+' menit';
  return mi+' menit';
}
function jdState(now){
  now=now||Date.now();
  const cur=JD_EV.find(e=>now>=e.a&&now<=e.b);
  const nxt=JD_EV.find(e=>e.a>now);
  if(cur)return{mode:'now',e:cur,txt:cur.n+' sedang berlangsung',sub:'berakhir dalam '+jdDur(cur.b-now),nxt};
  if(nxt)return{mode:'next',e:nxt,txt:nxt.n,sub:jdDur(nxt.a-now)+' lagi',nxt};
  return{mode:'done',txt:'Rangkaian Forum Surau sudah selesai',sub:'Terima kasih atas semangatnya.'};
}
function jadwalCard(){
  const s=jdState();
  const chips=JD_EV.map(e=>{const past=Date.now()>e.b,on=s.e===e;return `<span class="jd-ch${past?' past':''}${on?' on':''}" title="${esc(e.t)}">${esc(e.n)}</span>`}).join('');
  return `<div class="jd" data-jd><div class="jd-main"><small>${s.mode==='now'?'Sekarang':s.mode==='next'?'Berikutnya':'Selesai'}</small><b data-jd-t>${esc(s.txt)}</b><span data-jd-s>${esc(s.sub)}</span>${s.e?`<em>${esc(s.e.t)}</em>`:''}</div><div class="jd-chips" aria-label="Linimasa">${chips}</div></div>`;
}
setInterval(()=>{
  document.querySelectorAll('[data-jd]').forEach(c=>{const s=jdState(),t=c.querySelector('[data-jd-t]'),u=c.querySelector('[data-jd-s]');if(t&&t.textContent!==s.txt){try{render()}catch(_){}return}if(u)u.textContent=s.sub});
},30000);

/* ---------- catatan amalan harian (disimpan di HP ini saja) ---------- */
const AM_DAYS=(()=>{const a=[];for(let d=10;d<=26;d++)a.push('2026-12-'+String(d).padStart(2,'0'));return a})();
function extraClick(e,b){
  const a=b.dataset.a,pid=S.auth&&S.auth.id;
  switch(a){
    case 'tools':toolsOpen();return true;
    case 'ibadah':ibOpen(b.dataset.tab);return true;
    case 'mp-prev':mpStep(-1);return true;
    case 'mp-next':mpStep(1);return true;
    case 'mp-toggle':mpToggle();return true;
    case 'mp-shuf':MP.shuf=!MP.shuf;lsSet('sls_mus_shuf',MP.shuf?'1':'0');mpUi();if(typeof musikMenu==='function'&&document.getElementById('mpmenu'))musikMenu();return true;
    case 'mp-rep':MP.rep=MP.rep==='all'?'one':'all';lsSet('sls_mus_rep',MP.rep);mpUi();return true;
    case 'mp-acak':{const mn=TRK.map((t,i)=>[t,i]).filter(x=>x[0].g==='Minang'||x[0].g==='Pop Minang').map(x=>x[1]);MP.shuf=true;lsSet('sls_mus_shuf','1');modal('');playTrack(mn[rnd(mn.length)]);return true}
  }
  return false;
}

/* ---------- alat bantu: pengatur waktu, acak giliran, kartu kenalan ---------- */
const TL={el:null,tab:'waktu',end:0,total:0,left:0,run:false,iv:0,pick:[],spin:0,card:null,done:[],warned:false};
const KARTU=[
 ['Kenalan','Satu hal tentang dirimu yang jarang orang tahu.'],['Kenalan','Makanan Minang favoritmu, dan siapa yang biasa masak?'],['Kenalan','Kalau punya satu hari bebas tanpa tugas, kamu ke mana?'],
 ['Kenalan','Lagu atau bunyi yang langsung membuat semangat.'],['Kenalan','Kebiasaan kecil di pagi hari yang tidak boleh terlewat.'],['Kenalan','Panggilan masa kecilmu dan asal-usulnya.'],
 ['Kenalan','Tempat paling tenang di kotamu menurutmu.'],['Kenalan','Satu kata yang menggambarkan minggu ini.'],
 ['Kampus','Mata kuliah yang tak disangka ternyata seru.'],['Kampus','Hal yang paling kamu syukuri dari kampusmu.'],['Kampus','Organisasi atau kegiatan yang paling mengubah caramu berpikir.'],
 ['Kampus','Cara belajarmu yang paling cocok: sendiri, berdua, atau ramai-ramai?'],['Kampus','Kalau bisa mengundang satu tokoh ke kampusmu, siapa dan mau tanya apa?'],
 ['Nagari','Satu kekuatan yang kamu bawa ke kelompok ini.'],['Nagari','Satu hal yang ingin kamu pelajari dari teman di kelompok ini.'],['Nagari','Kalau kelompok ini punya yel-yel, kamu mau kata apa di dalamnya?'],
 ['Nagari','Peran apa yang paling nyaman kamu ambil saat kerja kelompok?'],['Nagari','Aturan kecil yang kamu usulkan supaya diskusi kita enak.'],['Nagari','Sebutkan kebaikan kecil temanmu yang pernah kamu lihat minggu ini.'],
 ['Renung','Satu hal yang ingin kamu perbaiki dari dirimu bulan ini.'],['Renung','Peristiwa yang membuatmu bersyukur akhir-akhir ini.'],['Renung','Siapa orang yang mengajarkanmu arti sabar?'],
 ['Renung','Janji kecil apa yang ingin kamu tepati minggu ini?'],['Renung','Kebaikan kecil apa yang bisa kamu lakukan hari ini untuk orang lain?'],
 ['Tantangan','Pantun dua baris tentang kelompokmu, sekarang juga.'],['Tantangan','Peragakan satu kata tanpa suara, biar teman menebak.'],['Tantangan','Ceritakan harimu dalam tiga kalimat.'],
 ['Tantangan','Sebutkan nama semua teman sekelompok, satu napas.'],['Tantangan','Beri pujian tulus untuk teman di sebelahmu.'],['Tantangan','Ceritakan satu kata Minang atau bahasa daerahmu, lalu artinya.']
];
function tlFmt(s){s=Math.max(0,Math.ceil(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function tlLeft(){return TL.run?Math.max(0,(TL.end-Date.now())/1000):TL.left}
function toolsOpen(){
  if(TL.ov)return;
  const d=document.createElement('div');d.id='tl';d.className='gm tl';d.setAttribute('role','dialog');d.setAttribute('aria-label','Alat bantu');TL.ov=d;document.body.appendChild(d);
  TL.bo=document.body.style.overflow;document.body.style.overflow='hidden';
  d.addEventListener('click',tlClick);document.addEventListener('keydown',tlKey);toolsRender();tlChip();
}
function toolsClose(){
  if(!TL.ov)return;document.removeEventListener('keydown',tlKey);TL.ov.remove();TL.ov=null;document.body.style.overflow=TL.bo||'';
  if(TL.spin){clearInterval(TL.spin);TL.spin=0}tlChip();
}
function tlKey(e){if(e.key==='Escape')toolsClose()}
function toolsRender(){
  if(!TL.ov)return;
  const mentor=S.role==='mentor'&&S.gid;const tabs=[['waktu','Pengatur waktu']].concat(mentor?[['giliran','Acak giliran']]:[]).concat([['kartu','Kartu kenalan']]);
  if(!tabs.some(t=>t[0]===TL.tab))TL.tab='waktu';
  let body='';
  if(TL.tab==='waktu'){
    const l=tlLeft(),p=TL.total?1-l/TL.total:0;
    body=`<div class="tl-ring">${ringSvg(Math.max(0,Math.min(1,TL.total?l/TL.total:0)))}<b class="tl-time" id="tltime">${tlFmt(TL.total?l:0)}</b></div>
    <div class="tl-pre">${[5,10,15,20,45].map(m=>`<button class="btn sm${TL.total===m*60&&!TL.run?' fill':''}" data-t="set" data-m="${m}">${m} menit</button>`).join('')}</div>
    <div class="tl-custom"><input id="tlmin" type="number" min="1" max="180" inputmode="numeric" placeholder="menit" aria-label="Menit"><button class="btn sm" data-t="setc">Atur</button></div>
    <div class="tl-ctl"><button class="btn fill" data-t="go" ${TL.total?'':'disabled'}>${TL.run?'Jeda':(TL.left>0&&TL.left<TL.total?'Lanjut':'Mulai')}</button><button class="btn" data-t="rst" ${TL.total?'':'disabled'}>Ulang</button></div>
    <p class="hint">Gong berbunyi saat waktu habis, dan satu denting lembut saat tersisa 1 menit. Waktu tetap berjalan walau jendela ini ditutup.</p>`;
  }else if(TL.tab==='giliran'){
    const g=GBY[S.gid],names=g.mentees.map(m=>m.n),rest=names.filter(n=>!TL.done.includes(n));
    body=`<div class="tl-pick" id="tlpick">${TL.pick.length?esc(TL.pick[TL.pick.length-1]):(rest.length?'Siapa dapat giliran?':'Semua sudah dapat giliran')}</div>
    <div class="tl-ctl"><button class="btn fill" data-t="spin" ${rest.length?'':'disabled'}>Putar</button><button class="btn" data-t="pickrst">Ulang dari awal</button></div>
    <p class="hint">${rest.length} dari ${names.length} peserta belum dapat giliran. Tidak ada yang terpilih dua kali sebelum semua terpilih.</p>
    ${TL.done.length?`<div class="tl-done">${TL.done.map((n,i)=>`<span class="pchip">${i+1}. ${esc(n)}</span>`).join('')}</div>`:''}`;
  }else{
    const c=TL.card;
    body=`<div class="tl-card ${c?'on':''}" id="tlcard">${c?`<small>${esc(c[0])}</small><b>${esc(c[1])}</b>`:'<small>Kartu kenalan</small><b>Ketuk Kocok untuk mengambil satu kartu.</b>'}</div>
    <div class="tl-ctl"><button class="btn fill" data-t="kocok">Kocok kartu</button></div><p class="hint">${KARTU.length} kartu: kenalan, kampus, nagari, renungan, dan tantangan. Cocok untuk pembuka mentoring.</p>`;
  }
  TL.ov.innerHTML=`<div class="gm-box"><button class="gm-x" data-t="close" aria-label="Tutup">&times;</button><h2>Alat bantu</h2><div class="tl-tabs" role="tablist">${tabs.map(t=>`<button role="tab" aria-selected="${TL.tab===t[0]}" class="${TL.tab===t[0]?'on':''}" data-t="tab" data-v="${t[0]}">${t[1]}</button>`).join('')}</div>${body}</div>`;
}
function tlClick(e){
  const b=e.target.closest('[data-t]');if(!b)return;const a=b.dataset.t;
  if(a==='close'){toolsClose();return}
  if(a==='tab'){TL.tab=b.dataset.v;toolsRender();return}
  if(a==='set'||a==='setc'){
    let m=a==='set'?+b.dataset.m:Math.round(+(document.getElementById('tlmin')||{}).value);
    if(!(m>=1&&m<=180)){toast('Isi menit antara 1 sampai 180');return}
    tlStop();TL.total=m*60;TL.left=TL.total;TL.warned=false;toolsRender();tlChip();return}
  if(a==='go'){
    sxCtx();
    if(TL.run){TL.left=tlLeft();tlStop()}
    else{if(TL.left<=0)TL.left=TL.total;TL.end=Date.now()+TL.left*1000;TL.run=true;TL.iv=setInterval(tlTick,250);sx('pop')}
    toolsRender();tlChip();return}
  if(a==='rst'){tlStop();TL.left=TL.total;TL.warned=false;toolsRender();tlChip();return}
  if(a==='spin'){tlSpin();return}
  if(a==='pickrst'){TL.done=[];TL.pick=[];toolsRender();return}
  if(a==='kocok'){
    sxCtx();const el=document.getElementById('tlcard');let n=0;
    const iv=setInterval(()=>{TL.card=KARTU[rnd(KARTU.length)];if(el){el.classList.add('on');el.innerHTML=`<small>${esc(TL.card[0])}</small><b>${esc(TL.card[1])}</b>`}sx('flip');if(++n>=8){clearInterval(iv);sx('gain')}},90);return}
}
function tlStop(){TL.run=false;if(TL.iv){clearInterval(TL.iv);TL.iv=0}}
function tlTick(){
  const l=tlLeft();
  if(l<=60&&!TL.warned&&TL.total>120){TL.warned=true;sx('gain')}
  if(TL.ov&&TL.tab==='waktu'){const t=document.getElementById('tltime');if(t)t.textContent=tlFmt(l)}
  tlChip();
  if(l<=0){tlStop();TL.left=0;sx('lose');try{sxGong(.4);navigator.vibrate&&navigator.vibrate([300,150,300])}catch(_){}toast('Waktu habis');if(TL.ov)toolsRender();tlChip()}
}
function tlChip(){
  let c=document.getElementById('tlchip');const show=TL.total&&(TL.run||TL.left<TL.total&&TL.left>0)&&!TL.ov;
  if(!show){if(c)c.remove();return}
  if(!c){c=document.createElement('button');c.id='tlchip';c.className='tlchip';c.dataset.a='tools';c.setAttribute('aria-label','Buka pengatur waktu');document.body.appendChild(c)}
  c.textContent=(TL.run?'Timer ':'Jeda ')+tlFmt(tlLeft());
}
function tlSpin(){
  const g=GBY[S.gid],rest=g.mentees.map(m=>m.n).filter(n=>!TL.done.includes(n));if(!rest.length||TL.spin)return;
  sxCtx();const el=document.getElementById('tlpick');let n=0,total=14+rnd(6);const win=rest[rnd(rest.length)];
  TL.spin=setInterval(()=>{n++;const s=n>=total?win:rest[rnd(rest.length)];if(el){el.textContent=s;el.classList.toggle('lock',n>=total)}sx(n>=total?'win':'tap');
    if(n>=total){clearInterval(TL.spin);TL.spin=0;TL.done.push(win);TL.pick.push(win);setTimeout(()=>{if(TL.ov&&TL.tab==='giliran')toolsRender()},700)}},n<8?90:150);
}

/* ---------- pemutar musik ---------- */
const MP_IC=(()=>{const f=d=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`,l=d=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  return{prev:f('M6 5h2v14H6zM20 5v14L9 12z'),next:f('M16 5h2v14h-2zM4 5v14l11-7z'),play:f('M7 4v16l13-8z'),pause:f('M6 4h4v16H6zM14 4h4v16h-4z'),
  shuf:l('M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3'),rep:l('M4 11V9a3 3 0 0 1 3-3h12M16 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H5M8 21l-3-3 3-3'),rep1:l('M4 11V9a3 3 0 0 1 3-3h12M16 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H5M8 21l-3-3 3-3M11 10l1.5-1v6'),list:l('M4 6h16M4 12h16M4 18h16')}})();
const MP={shuf:lsGet('sls_mus_shuf')==='1',rep:lsGet('sls_mus_rep')||'all',vol:Math.min(1,Math.max(0,Number(lsGet('sls_mus_vol')||.4))),el:null};
function mpEnsure(){
  if(MP.el)return MP.el;
  const d=document.createElement('div');d.id='mplayer';d.className='mplayer';d.hidden=true;
  d.innerHTML=`<div class="mp-in"><div class="mp-t"><b id="mptitle"></b><small id="mpsub"></small></div>
  <div class="mp-c"><button data-a="mp-prev" aria-label="Lagu sebelumnya">${MP_IC.prev}</button><button data-a="mp-toggle" id="mpplay" aria-label="Putar atau jeda">${MP_IC.pause}</button><button data-a="mp-next" aria-label="Lagu berikutnya">${MP_IC.next}</button><button data-a="mp-shuf" id="mpshuf" aria-label="Acak" aria-pressed="false">${MP_IC.shuf}</button><button data-a="mp-rep" id="mprep" aria-label="Ulang">${MP_IC.rep}</button><button data-a="music" aria-label="Daftar lagu">${MP_IC.list}</button></div>
  <input type="range" id="mpseek" min="0" max="1000" value="0" aria-label="Posisi lagu"><span class="mp-tm" id="mptm">0:00</span></div>`;
  document.body.appendChild(d);MP.el=d;
  const sk=d.querySelector('#mpseek');
  sk.addEventListener('input',()=>{if(AUD&&isFinite(AUD.duration))AUD.currentTime=AUD.duration*sk.value/1000});
  return d;
}
function mpFmt(s){s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function mpUi(){
  const d=mpEnsure();d.hidden=MI<0;if(MI<0)return;
  const t=TRK[MI];document.getElementById('mptitle').textContent=t.n;document.getElementById('mpsub').textContent=t.g;
  document.getElementById('mpplay').innerHTML=AUD&&!AUD.paused?MP_IC.pause:MP_IC.play;
  const sh=document.getElementById('mpshuf');sh.setAttribute('aria-pressed',MP.shuf);sh.classList.toggle('on',MP.shuf);
  const rp=document.getElementById('mprep');rp.innerHTML=MP.rep==='one'?MP_IC.rep1:MP_IC.rep;rp.setAttribute('aria-label',MP.rep==='one'?'Ulang satu lagu':'Ulang semua');
  document.body.classList.toggle('mpon',MI>=0);
}
function mpProg(){
  if(!AUD||MI<0)return;const d=AUD.duration;
  const sk=document.getElementById('mpseek');if(sk&&isFinite(d)&&d>0&&document.activeElement!==sk)sk.value=Math.round(AUD.currentTime/d*1000);
  const tm=document.getElementById('mptm');if(tm)tm.textContent=mpFmt(AUD.currentTime)+(isFinite(d)?' / '+mpFmt(d):'');
}
function mpNext(dir){
  if(MP.shuf&&dir>0){let j=MI,n=0;do{j=rnd(TRK.length)}while(j===MI&&TRK.length>1&&++n<20);return j}
  return (MI+dir+TRK.length)%TRK.length;
}
function mpStep(dir){if(MI<0)return;playTrack(mpNext(dir))}
function mpToggle(){if(!AUD)return;if(AUD.paused)AUD.play().then(mpUi).catch(()=>{});else{AUD.pause();mpUi()}}
function mpMedia(){
  if(!('mediaSession' in navigator)||MI<0)return;
  try{navigator.mediaSession.metadata=new MediaMetadata({title:TRK[MI].n,artist:TRK[MI].g==='Maher Zain'?'Maher Zain':'Forum Surau SLS',album:'Forum Surau SLS Padang'});
    navigator.mediaSession.setActionHandler('previoustrack',()=>mpStep(-1));navigator.mediaSession.setActionHandler('nexttrack',()=>mpStep(1));
    navigator.mediaSession.setActionHandler('play',()=>mpToggle());navigator.mediaSession.setActionHandler('pause',()=>mpToggle())}catch(_){}
}
function musikLabel(){document.body.classList.toggle('musik',MI>=0&&!!AUD&&!AUD.paused);const b=document.getElementById('musicbtn');if(!b)return;b.setAttribute('aria-pressed',MI>=0?'true':'false');b.textContent=MI>=0?'Musik: '+TRK[MI].n:'Musik';mpUi()}
function stopMusic(){if(AUD){AUD.onended=null;AUD.ontimeupdate=null;AUD.pause();AUD=null}MI=-1;musikLabel()}
function playTrack(i){
  if(AUD){AUD.onended=null;AUD.ontimeupdate=null;AUD.pause()}
  MI=i;AUD=new Audio(TRK[i].f);AUD.volume=MP.vol;
  AUD.onended=()=>{if(MP.rep==='one')playTrack(MI);else playTrack(mpNext(1))};
  AUD.ontimeupdate=mpProg;AUD.onplay=AUD.onpause=()=>{musikLabel()};
  AUD.onerror=()=>{toast('Lagu tidak bisa dimuat');stopMusic()};
  AUD.play().then(()=>{musikLabel();mpMedia()}).catch(()=>{stopMusic();toast('Browser menolak memutar musik')});
  musikLabel();
}
function musikMenu(){
  const gs=[];TRK.forEach((t,i)=>{let g=gs.find(x=>x.n===t.g);if(!g){g={n:t.g,a:[]};gs.push(g)}g.a.push([t,i])});
  modal(`<div id="mpmenu"><h2>Pilih musik</h2><div class="mp-opt"><button class="btn sm gold" data-a="mp-acak">Putar acak musik Minang</button><button class="btn sm${MP.shuf?' fill':''}" data-a="mp-shuf">Acak: ${MP.shuf?'hidup':'mati'}</button><label class="mp-vol">Volume <input id="mpvol" type="range" min="0" max="100" value="${Math.round(MP.vol*100)}" aria-label="Volume musik"></label></div>
  <p style="margin:6px 0">Lagu berganti sendiri setelah selesai.</p>`+gs.map(g=>`<h3 style="margin:12px 0 4px;font-size:14px;color:#8e1219">${esc(g.n)}</h3>`+g.a.map(([t,i])=>`<button class="btn${i===MI?' fill':''}" style="display:block;width:100%;text-align:left;margin:4px 0" data-a="trk" data-i="${i}"><b>${esc(t.n)}</b>${i===MI?'<small> (sedang diputar)</small>':''}${t.d?`<span style="display:block;font-weight:400;font-size:12.5px;opacity:.8">${esc(t.d)}</span>`:''}</button>`).join('')).join('')+`<button class="btn" style="display:block;width:100%;margin:12px 0 4px" data-a="trkoff">Matikan musik</button></div>`);
}
function toggleMusic(){musikMenu()}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='mpvol'){MP.vol=e.target.value/100;lsSet('sls_mus_vol',String(MP.vol));if(AUD)AUD.volume=MP.vol}});

/* ---------- penanda versi server Apps Script di layar login ---------- */
function svHtml(){
  const v=S.sv;
  if(v==='ok')return '<p id="svbadge" class="svb ok">Server Google: '+esc(S.svv||'v15')+' aktif</p>';
  if(v==='lama')return '<p id="svbadge" class="svb bad"><b>Server Google masih versi lama.</b> Galeri tayangan (v15) belum berfungsi.'+(S.svv?' (server terbaca: '+esc(S.svv)+')':'')+' Panitia: di Apps Script tempel Code_v14.gs, lalu Deploy, Kelola penerapan, ikon pensil, Versi: Versi baru.</p>';
  if(v==='gagal')return '<p id="svbadge" class="svb warn">Server Google belum terjangkau. Periksa sambungan internet, atau alamat di config.js.</p>';
  return '<p id="svbadge" class="svb" hidden></p>';
}
function svTampil(){const e=document.getElementById('svbadge');if(e)e.outerHTML=svHtml()}
async function svCek(){
  if(!window.SLS_API){S.sv='';return}
  try{
    const r=await fetch(window.SLS_API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({act:'hello'})});
    const j=await r.json();const nv=j&&j.ok?parseInt(String(j.ver||'').replace(/\D/g,''),10)||0:0;S.svv=j&&j.ok&&j.ver?String(j.ver):'';S.sv=j&&j.ok?(nv>=15?'ok':'lama'):'gagal';
  }catch(_){S.sv='gagal'}
  svTampil();
}
setTimeout(svCek,400);
