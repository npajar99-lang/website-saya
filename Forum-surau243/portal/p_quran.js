/* ================= Al-Qur'an lengkap: 114 surah, 30 juz, dibaca di jendela Ibadah ================= */
/* Data dimuat per surah dari data/q/NNN.json (hasil ibadah/build_quran.py); daftar surah dan juz dari data/quran_idx.json. */
const QR={v:'daftar',m:'surah',q:'',s:1,go:0,idx:null,err:'',cache:{}};
function qrMark(){
  const t=lsGet('sls_qr_mark');
  if(t==null){const k=Number(lsGet('sls_kahfi_mark')||0);return k>0?{s:18,a:k}:null}   // penanda lama dari bacaan Al-Kahfi
  const p=t.split(':'),s=+p[0],a=+p[1];return s>=1&&s<=114&&a>=1?{s,a}:null;
}
function qrRefresh(){if(IB.ov&&IB.tab==='quran')ibRender(true)}
function qrIdx(){
  if(QR.idx)return QR.idx;
  if(!QR.bi){QR.bi=1;fetch('data/quran_idx.json?v=15').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{QR.idx=j;qrRefresh()}).catch(()=>{QR.err='idx';QR.bi=0;qrRefresh()})}
  return null;
}
function qrSurah(n){
  if(QR.cache[n])return QR.cache[n];
  if(!QR['b'+n]){QR['b'+n]=1;fetch('data/q/'+String(n).padStart(3,'0')+'.json?v=15').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{QR.cache[n]=j.v;qrRefresh()}).catch(()=>{QR.err='s'+n;QR['b'+n]=0;qrRefresh()})}
  return null;
}
/* buka mushaf langsung di surah dan ayat tertentu (dipakai kartu ayat harian dan pintasan) */
function qrOpenAt(s,a){QR.s=s;QR.go=a||1;QR.v='baca';IB.tab='quran';lsSet('sls_ib_tab','quran');ibOpen('quran')}

function qrView(){
  if(QR.err==='idx'||QR.err==='s'+QR.s&&QR.v==='baca')return `<div class="lgnote">Data belum bisa dimuat. Halaman perlu dibuka lewat alamat situs dan butuh sambungan internet. <button class="btn sm" data-t="qretry">Coba lagi</button></div>`;
  const I=qrIdx();
  if(!I)return '<p class="hint">Memuat daftar surah...</p>';
  return QR.v==='baca'?qrBaca(I):qrDaftar(I);
}
function qrDaftar(I){
  const mk=qrMark(),q=QR.q.trim().toLowerCase();
  let list;
  if(QR.m==='juz'){
    list=I.j.map((p,i)=>{const s=I.s[p[0]-1];return `<button class="qr-row" data-t="qs" data-s="${p[0]}" data-a="${p[1]}"><b class="num">${i+1}</b><span><b>Juz ${i+1}</b><small>Mulai dari ${esc(s.tr)} ayat ${p[1]}</small></span><em class="ar" lang="ar">${esc(s.ar)}</em></button>`}).join('');
  }else{
    list=I.s.map(s=>{const hay=(s.n+' '+s.tr+' '+s.id).toLowerCase();return `<button class="qr-row" data-hay="${esc(hay)}" data-t="qs" data-s="${s.n}" data-a="1"${q&&!hay.includes(q)?' hidden':''}><b class="num">${s.n}</b><span><b>${esc(s.tr)}</b><small>${esc(s.id)} · ${s.t==='M'?'Makkiyah':'Madaniyah'} · ${s.k} ayat</small></span><em class="ar" lang="ar">${esc(s.ar)}</em></button>`}).join('');
  }
  return `${mk?`<button class="qr-last" data-t="qs" data-s="${mk.s}" data-a="${mk.a}"><small>Lanjutkan membaca</small><b>${esc(I.s[mk.s-1].tr)} ayat ${mk.a}</b></button>`:''}
  <div class="ib-seg" role="tablist"><button class="${QR.m==='surah'?'on':''}" data-t="qm" data-v="surah">114 Surah</button><button class="${QR.m==='juz'?'on':''}" data-t="qm" data-v="juz">30 Juz</button></div>
  ${QR.m==='surah'?`<input id="qrq" class="qr-q" type="search" placeholder="Cari nama surah atau nomor" value="${esc(QR.q)}" aria-label="Cari surah" autocomplete="off">`:''}
  <div class="qr-list">${list}</div>`;
}
function qrBaca(I){
  const n=QR.s,S=I.s[n-1],v=qrSurah(n),fs=IB_SZ[IB.sz],mk=qrMark();
  const nav=`<div class="qr-nav"><button class="btn sm" data-t="qlist">&lsaquo; Daftar surah</button><span><button class="btn sm" data-t="qs" data-s="${n-1}" data-a="1" ${n<=1?'disabled':''} aria-label="Surah sebelumnya">&lsaquo;</button><button class="btn sm" data-t="qs" data-s="${n+1}" data-a="1" ${n>=114?'disabled':''} aria-label="Surah berikutnya">&rsaquo;</button></span></div>`;
  const head=`${nav}<div class="kh-head"><b class="ar" lang="ar" dir="rtl">${esc(S.ar)}</b><span>Surat ke-${n} · ${esc(S.tr)} · ${esc(S.id)} · ${S.k} ayat · ${S.t==='M'?'Makkiyah':'Madaniyah'}</span></div>
  <div class="ib-opt"><label><input type="checkbox" data-c="tr" ${IB.tr?'checked':''}> Terjemah</label><label><input type="checkbox" data-c="lt" ${IB.lt?'checked':''}> Tulisan Latin</label>
    <span class="ib-sz"><button class="btn sm" data-t="sz" data-v="-1" aria-label="Perkecil huruf Arab" ${IB.sz<=0?'disabled':''}>A&minus;</button><button class="btn sm" data-t="sz" data-v="1" aria-label="Perbesar huruf Arab" ${IB.sz>=3?'disabled':''}>A+</button></span></div>
  <div class="kh-go"><input id="qrn" type="number" min="1" max="${S.k}" inputmode="numeric" placeholder="ayat" aria-label="Loncat ke ayat"><button class="btn sm" data-t="qgo">Ke ayat</button></div>
  <p class="hint">Ketuk nomor ayat untuk menandai bacaan terakhirmu. Penanda disimpan di HP ini saja.</p>`;
  if(!v)return head+'<p class="hint">Memuat '+esc(S.tr)+'...</p>';
  const juzMulai={};I.j.forEach((p,i)=>{if(p[0]===n)juzMulai[p[1]]=i+1});
  const ayat=v.map((x,i)=>{
    const a=i+1,on=mk&&mk.s===n&&mk.a===a;
    return `${juzMulai[a]?`<div class="qr-juz">Juz ${juzMulai[a]} dimulai</div>`:''}<div class="kv${on?' mark':''}" id="qa-${a}"><button class="kn" data-t="qmark" data-a="${a}" aria-label="Tandai ayat ${a} sebagai bacaan terakhir">${a}</button><div><p class="ar" lang="ar" dir="rtl" style="font-size:${fs}rem">${esc(x[0])}</p>${IB.lt?`<p class="lt">${esc(x[2])}</p>`:''}${IB.tr?`<p class="tj">${esc(x[1])}</p>`:''}</div></div>`;
  }).join('');
  const bism=(n!==1&&n!==9)?`<p class="ar qr-bism" lang="ar" dir="rtl" style="font-size:${fs}rem">${esc(I.b)}</p>`:'';
  const bawah=`<div class="qr-nav bawah"><button class="btn" data-t="qs" data-s="${n-1}" data-a="1" ${n<=1?'disabled':''}>&lsaquo; Surah sebelumnya</button><button class="btn fill" data-t="qs" data-s="${n+1}" data-a="1" ${n>=114?'disabled':''}>Surah berikutnya &rsaquo;</button></div>`;
  return head+bism+`<div class="kv-list">${ayat}</div>`+bawah;
}
/* dipanggil setelah ibRender: loncat ke ayat yang diminta */
function qrAfter(){
  if(IB.tab!=='quran'||QR.v!=='baca'||!QR.go)return;
  if(QR.go<=1){QR.go=0;return}
  const el=document.getElementById('qa-'+QR.go);if(!el)return;
  QR.go=0;el.scrollIntoView({block:'start'});el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1600);
}
function qrClick(b){
  switch(b.dataset.t){
    case 'qs':{const s=+b.dataset.s;if(!(s>=1&&s<=114))return true;QR.s=s;QR.go=+b.dataset.a||1;QR.v='baca';IB.tab='quran';lsSet('sls_ib_tab','quran');ibRender();const bx=IB.ov&&IB.ov.querySelector('.gm-box');if(bx&&QR.go<=1)bx.scrollTop=0;qrAfter();return true}
    case 'qlist':QR.v='daftar';ibRender();{const bx=IB.ov&&IB.ov.querySelector('.gm-box');if(bx)bx.scrollTop=0}return true;
    case 'qm':QR.m=b.dataset.v;ibRender(true);return true;
    case 'qretry':QR.err='';QR.bi=0;QR['b'+QR.s]=0;ibRender(true);return true;
    case 'qmark':{
      const a=+b.dataset.a,m=qrMark();
      if(m&&m.s===QR.s&&m.a===a){lsSet('sls_qr_mark','');lsSet('sls_kahfi_mark','0');toast('Penanda dihapus')}
      else{lsSet('sls_qr_mark',QR.s+':'+a);toast('Penanda di ayat '+a)}
      ibRender(true);return true}
    case 'qgo':{
      const n=Math.round(+(document.getElementById('qrn')||{}).value),T=QR.idx?QR.idx.s[QR.s-1].k:0;
      if(!(n>=1&&n<=T)){toast('Isi nomor ayat 1 sampai '+T);return true}
      QR.go=n;qrAfter();return true}
  }
  return false;
}
function qrInput(e){
  if(!e.target||e.target.id!=='qrq')return;
  QR.q=e.target.value;const q=QR.q.trim().toLowerCase();
  IB.ov.querySelectorAll('.qr-row[data-hay]').forEach(r=>{r.hidden=!!q&&!r.dataset.hay.includes(q)});
}
