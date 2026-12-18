/* ================= v15: Galeri tayangan dari panitia =================
   Data di dokumen config/gal ({items:[...]}) yang hanya bisa diubah lewat aksi server 'galeri' oleh akun
   Kapro, SC, dan Media Marketing. Semua peserta dan mentor membaca lewat sinkron biasa (config/).
   Jenis: foto/video (diunggah ke Drive, maks 25 MB), yt (tautan YouTube), drive (tautan berkas Google Drive). */
const GAL_UPL=['kapro','sc','mediamarketing'],GAL_MAKS=25*1024*1024;
const GAL_MIME={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',mp4:'video/mp4',mov:'video/quicktime',webm:'video/webm'};
const GAL={fo:0,busy:0,msg:'',prog:'',f:'all',t:'',k:'',u:''};
function galItems(){const d=S.db&&S.db.get('config/gal');return d&&Array.isArray(d.items)?d.items.filter(x=>x&&x.id):[]}
function galBoleh(){return !!(S.auth&&S.auth.role==='panitia'&&GAL_UPL.indexOf(String(S.auth.id))>=0)}
function galSeenKey(){return 'sls_gal_seen_'+(S.auth?S.auth.role+'_'+S.auth.id:'x')}
function galBaru(){const s=+(lsGet(galSeenKey())||0);return galItems().filter(x=>(x.at||0)>s).length}
function galSeen(){const it=galItems();if(it.length)lsSet(galSeenKey(),String(Math.max(...it.map(x=>x.at||0))))}
function galThumb(x,w){
  if(x.j==='yt')return 'https://i.ytimg.com/vi/'+encodeURIComponent(x.v)+'/hqdefault.jpg';
  return 'https://drive.google.com/thumbnail?id='+encodeURIComponent(x.f)+'&sz=w'+(w||800);
}
function galJenis(x){return x.j==='foto'?'Foto':x.j==='video'?'Video':x.j==='yt'?'Video YouTube':'Google Drive'}
function galVideo(x){return x.j==='video'||x.j==='yt'||(x.j==='drive')}
function galTgl(t){try{const d=new Date((t||0)+7*36e5);return d.getUTCDate()+' '+BLN_N[d.getUTCMonth()]+' '+p2(d.getUTCHours())+'.'+p2(d.getUTCMinutes())}catch(_){return ''}}
const GAL_PLAY='<svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="rgba(0,0,0,.55)"/><path d="M10 8l6 4-6 4z" fill="#fff"/></svg>';
function galTile(x,adm){
  const seen=+(lsGet(galSeenKey())||0),baru=(x.at||0)>seen;
  return `<div class="galt"><button class="galimg" data-a="gal-open" data-id="${esc(x.id)}" aria-label="Buka ${esc(galJenis(x))}: ${esc(x.t||'tanpa judul')}">
    <img src="${esc(galThumb(x))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"><span class="galph">${esc(galJenis(x))}</span>${x.j!=='foto'?`<span class="galplay">${GAL_PLAY}</span>`:''}${baru?'<span class="chip warn galnew">Baru</span>':''}</button>
    <div class="galcap"><b>${esc(x.t||galJenis(x))}</b>${x.k?`<small>${esc(x.k.length>110?x.k.slice(0,110)+'...':x.k)}</small>`:''}<small class="hint" style="margin:0">${galTgl(x.at)} · ${esc(x.by||'Panitia')}</small>
    ${adm?`<div class="sumline" style="margin:4px 0 0"><button class="btn sm" data-a="gal-edit" data-id="${esc(x.id)}">Ubah judul</button><button class="btn sm" data-a="gal-del" data-id="${esc(x.id)}">Hapus</button></div>`:''}</div></div>`;
}
function galeriTab(){
  const adm=galBoleh(),all=galItems(),f=GAL.f,it=all.filter(x=>f==='all'||(f==='foto'?x.j==='foto':x.j!=='foto'));
  setTimeout(galSeen,600);
  const form=adm?`<details class="aybox" id="gal-form" ${!all.length||GAL.fo?'open':''}><summary><b>Tambah tayangan</b></summary>
    <p class="hint" style="margin:4px 0">Tayangan langsung terlihat oleh semua peserta dan mentor. Foto dikecilkan otomatis. Video maksimal 25 MB (MP4, MOV, WEBM); video yang lebih besar unggah ke YouTube sebagai <i>Tidak publik</i> (unlisted), lalu tempel tautannya.</p>
    <div class="cfggrid"><label>Judul<input id="gal-t" maxlength="120" placeholder="Contoh: Dokumentasi Forum Surau 1" value="${esc(GAL.t)}"></label><label class="cfwide">Keterangan (opsional)<textarea id="gal-k" rows="2" maxlength="600">${esc(GAL.k)}</textarea></label></div>
    <div class="sumline"><label class="btn fill" style="cursor:pointer">Pilih foto atau video<input type="file" id="gal-file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/quicktime,video/webm" hidden></label></div>
    <div class="cfggrid"><label class="cfwide">Atau tempel tautan YouTube / Google Drive<input id="gal-u" type="url" inputmode="url" placeholder="https://youtu.be/... atau https://drive.google.com/file/d/..." value="${esc(GAL.u)}"></label></div>
    <div class="sumline"><button class="btn" data-a="gal-link" ${GAL.busy?'disabled':''}>Simpan tautan</button></div>
    ${GAL.prog||GAL.msg?`<p class="hint" role="status" id="gal-msg">${esc(GAL.prog||GAL.msg)}</p>`:''}
    <p class="hint" style="margin:0">Berkas tersimpan di folder Drive panitia "Galeri Tayangan" dengan akses "siapa saja yang punya tautan". Menghapus tayangan di sini juga membuang berkas unggahannya.</p></details>`:'';
  const note=S.auth&&S.auth.role==='panitia'&&!adm?'<p class="hint">Galeri dikelola akun Kapro, SC, dan Media Marketing. Akun ini hanya bisa melihat.</p>':'';
  const seg=`<div class="fsset" role="group" aria-label="Saring galeri">${[['all','Semua'],['foto','Foto'],['vid','Video']].map(([k,t])=>`<button class="${f===k?'on':''}" data-a="gal-f" data-k="${k}">${t}</button>`).join('')}</div>`;
  return `${form}${note}${all.length?seg:''}${it.length?`<div class="galgrid">${it.map(x=>galTile(x,adm)).join('')}</div>`:`<p class="hint">${all.length?'Tidak ada tayangan untuk saringan ini.':'Belum ada tayangan dari panitia.'}</p>`}`;
}
function galCard(){
  const it=galItems();if(!it.length)return '';
  const n=galBaru();
  return `<div class="aybox galhome"><div class="galhd"><h4 style="margin:0">Tayangan dari panitia${n?` <span class="chip warn">${n} baru</span>`:''}</h4><button class="btn sm" data-a="gal-tab">Lihat semua</button></div>
  <div class="galrow">${it.slice(0,4).map(x=>`<button class="galmini" data-a="gal-open" data-id="${esc(x.id)}" aria-label="Buka ${esc(x.t||galJenis(x))}"><img src="${esc(galThumb(x,400))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"><span class="galph">${esc(galJenis(x))}</span>${x.j!=='foto'?`<span class="galplay">${GAL_PLAY}</span>`:''}<em>${esc(x.t||galJenis(x))}</em></button>`).join('')}</div></div>`;
}
function galOpen(id){
  const x=galItems().find(y=>y.id===id);if(!x)return;
  let media;
  if(x.j==='foto')media=`<img class="galbig" src="${esc(galThumb(x,2000))}" alt="${esc(x.t||'Foto')}" referrerpolicy="no-referrer">`;
  else if(x.j==='yt')media=`<div class="galvid"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(x.v)}?rel=0&autoplay=1" title="${esc(x.t||'Video')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`;
  else media=`<div class="galvid"><iframe src="https://drive.google.com/file/d/${encodeURIComponent(x.f)}/preview" title="${esc(x.t||'Tayangan')}" allow="autoplay; fullscreen" allowfullscreen></iframe></div>`;
  const link=x.j==='yt'?`https://www.youtube.com/watch?v=${encodeURIComponent(x.v)}`:`https://drive.google.com/file/d/${encodeURIComponent(x.f)}/view`;
  modal(`<h3 style="margin:0 0 8px">${esc(x.t||galJenis(x))}</h3>${media}
  ${x.k?`<p style="white-space:pre-wrap;margin:8px 0 0">${esc(x.k)}</p>`:''}
  <p class="hint" style="margin:6px 0 0">${galTgl(x.at)} · ${esc(x.by||'Panitia')} · <a href="${esc(link)}" target="_blank" rel="noopener">Buka di ${x.j==='yt'?'YouTube':'Google Drive'}</a></p>
  ${x.j==='video'?'<p class="hint" style="margin:4px 0 0">Video yang baru diunggah perlu beberapa menit diproses Google Drive sebelum bisa diputar. Bila belum muncul, coba lagi sebentar lagi atau buka lewat tautan di atas.</p>':''}
  ${x.sh===false?'<p class="hint" style="margin:4px 0 0">Berkas ini belum bisa dibuka orang lain karena pengaturan berbagi Drive panitia.</p>':''}`);
  const bx=document.querySelector('#modal .box');if(bx)bx.classList.add('galbox');
}
async function galFileB64(b){return blobB64(b)}
async function galPrep(file){
  const ext=(file.name.split('.').pop()||'').toLowerCase();let mime=file.type||GAL_MIME[ext]||'';
  if(mime==='video/x-m4v')mime='video/mp4';
  if(!/^(image\/(jpeg|png|webp|gif)|video\/(mp4|quicktime|webm))$/.test(mime))throw new Error('Jenis berkas tidak didukung. Pakai foto JPG, PNG, WEBP, GIF atau video MP4, MOV, WEBM.');
  if(/^image\//.test(mime)&&mime!=='image/gif'){
    let bmp;try{bmp=await createImageBitmap(file)}catch(e){throw new Error('Foto ini belum bisa dibaca. Gunakan JPG atau PNG.')}
    const mx=2400,sc=Math.min(1,mx/Math.max(bmp.width,bmp.height));
    if(sc<1||file.size>2*1024*1024){
      const cv=document.createElement('canvas');cv.width=Math.round(bmp.width*sc);cv.height=Math.round(bmp.height*sc);
      const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(bmp,0,0,cv.width,cv.height);
      const bl=await new Promise(r=>cv.toBlob(r,'image/jpeg',.86));
      return{name:file.name.replace(/\.[A-Za-z0-9]+$/,'')+'.jpg',mime:'image/jpeg',data:await galFileB64(bl),size:bl.size};
    }
  }
  if(file.size>GAL_MAKS)throw new Error('Ukuran berkas '+(file.size/1048576).toFixed(1).replace('.',',')+' MB, maksimal 25 MB. Untuk video panjang unggah ke YouTube (Tidak publik) lalu tempel tautannya.');
  return{name:file.name,mime,data:await galFileB64(file),size:file.size};
}
function galSet(j){injectDoc('config/gal',j.value,j.at)}
async function galUpload(file){
  if(GAL.busy)return;const t=GAL.t,k=GAL.k;GAL.busy=1;GAL.msg='';GAL.prog='Menyiapkan berkas...';render();
  try{
    const p=await galPrep(file);
    GAL.prog='Mengunggah '+(p.size/1048576).toFixed(1).replace('.',',')+' MB ke Drive panitia. Jangan tutup halaman ini...';render();
    const j=await S.db.call('galeri',{op:'up',name:p.name,mime:p.mime,data:p.data,t,k});
    galSet(j);GAL.t='';GAL.k='';GAL.prog='';GAL.msg='Tayangan terunggah'+(j.item&&j.item.sh===false?', tetapi Drive menolak berbagi publik: peserta belum bisa membukanya.':'.');toast('Tayangan terunggah');
  }catch(e){GAL.prog='';GAL.msg=e.message||'Gagal mengunggah';toast(GAL.msg)}
  GAL.busy=0;render();
}
async function galLink(){
  const u=GAL.u.trim(),t=GAL.t,k=GAL.k;if(!u){toast('Tempel tautannya dulu');return}
  GAL.busy=1;GAL.msg='';render();
  try{const j=await S.db.call('galeri',{op:'link',u,t,k});galSet(j);GAL.t='';GAL.k='';GAL.u='';GAL.msg='Tautan tersimpan.';toast('Tayangan ditambahkan')}
  catch(e){GAL.msg=e.message||'Gagal menyimpan';toast(GAL.msg)}
  GAL.busy=0;render();
}
function galClick(e,b){
  const a=b.dataset.a;if(!a||a.indexOf('gal-')!==0)return false;
  const id=b.dataset.id;
  if(a==='gal-open'){galOpen(id);return true}
  if(a==='gal-tab'){if(S.auth&&S.auth.role==='peserta'){S.pt='gal';render();setTimeout(()=>{const t=document.querySelector('.tabs');if(t)t.scrollIntoView({block:'start',behavior:'smooth'})},50)}return true}
  if(a==='gal-f'){GAL.f=b.dataset.k;render();return true}
  if(a==='gal-link'){galLink();return true}
  if(a==='gal-del'){const x=galItems().find(y=>y.id===id);if(!x||!confirm('Hapus tayangan "'+(x.t||galJenis(x))+'"? '+(x.j==='foto'||x.j==='video'?'Berkasnya juga dibuang dari Drive.':'')))return true;
    S.db.call('galeri',{op:'del',id}).then(j=>{galSet(j);toast('Tayangan dihapus');render()}).catch(er=>toast(er.message||'Gagal menghapus'));return true}
  if(a==='gal-edit'){const x=galItems().find(y=>y.id===id);if(!x)return true;
    modal(`<h3 style="margin:0 0 8px">Ubah judul dan keterangan</h3><div class="cfggrid"><label class="cfwide">Judul<input id="gal-et" maxlength="120" value="${esc(x.t||'')}"></label><label class="cfwide">Keterangan<textarea id="gal-ek" rows="3" maxlength="600">${esc(x.k||'')}</textarea></label></div><div class="sumline"><button class="btn fill" data-a="gal-esave" data-id="${esc(id)}">Simpan</button></div>`);return true}
  if(a==='gal-esave'){const t=(document.getElementById('gal-et')||{}).value||'',k=(document.getElementById('gal-ek')||{}).value||'';
    S.db.call('galeri',{op:'edit',id,t,k}).then(j=>{galSet(j);modal('');toast('Tersimpan');render()}).catch(er=>toast(er.message||'Gagal menyimpan'));return true}
  return false;
}
document.addEventListener('input',e=>{const el=e.target;if(!el||!el.id)return;if(el.id==='gal-t')GAL.t=el.value;else if(el.id==='gal-k')GAL.k=el.value;else if(el.id==='gal-u')GAL.u=el.value});
document.addEventListener('toggle',e=>{const el=e.target;if(el&&el.id==='gal-form')GAL.fo=el.open?1:0},true);
document.addEventListener('change',e=>{const el=e.target;if(el&&el.id==='gal-file'&&el.files&&el.files[0]){const f=el.files[0];el.value='';galUpload(f)}});
