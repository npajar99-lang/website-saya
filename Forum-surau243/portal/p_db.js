/* ================= PORTAL: sambungan ke server berperan ================= */
function makeDB2(API){
  const st={},sin={},subs=[],errs=[],stat=[];let want=[],loaded=false,busy=false,tok='',timer=null,every=9000;
  const dirty={},ver={};let sumFn=null,ft={};let nextTry=0;
  const emit=()=>subs.forEach(f=>{try{f()}catch(e){console.error(e)}});
  const fail=e=>errs.forEach(f=>f(e));
  const note=(k,t)=>stat.forEach(f=>f(k,t));
  async function call(act,body){
    const r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({act,token:tok,...body})});
    const j=await r.json();
    if(j.err==='auth'){db.onAuthLost&&db.onAuthLost(j.error);const e=new Error(j.error);e.auth=true;throw e}
    if(!j.ok){const e=new Error(j.error||'Gagal');e.code=j.err;throw e}
    return j;
  }
  function mergeIn(x){
    const v=x.value,d=dirty[x.key];
    if(d&&v&&v.f&&st[x.key]&&st[x.key].f){Object.keys(d).forEach(k=>{if(k in st[x.key].f)v.f[k]=st[x.key].f[k];else delete v.f[k]})}
    st[x.key]=v;
  }
  async function poll(force){
    if(busy||!tok||!want.length)return;busy=true;
    try{
      const q=want.map(p=>[p,Math.max(0,(sin[p]||0)-3000)]);
      const j=await call('sync',{q});
      let ch=!loaded;loaded=true;
      j.rows.forEach(x=>{mergeIn(x);ch=true;want.forEach(p=>{if((p.endsWith('/')?x.key.startsWith(p):x.key===p)&&x.at>(sin[p]||0))sin[p]=x.at})});
      want.forEach(p=>{sin[p]=Math.max(sin[p]||0,(j.now||0)-5000)});
      if(ch)emit();
      if(!Object.keys(ft).length)note('ok');
    }catch(e){if(!e.auth)fail(e)}finally{busy=false}
  }
  function start(ms){every=ms||every;clearInterval(timer);poll();timer=setInterval(()=>{if(!document.hidden)poll()},every)}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&tok){poll();flushAll()}});
  window.addEventListener('online',()=>{if(tok){poll();flushAll()}});
  function setWant(list,fresh){
    list.forEach(p=>{if(!want.includes(p)){want.push(p);sin[p]=0}});
    if(fresh)poll();
  }
  function setWantOnly(list){const keep=want.filter(p=>list.includes(p));want=keep;setWant(list,true)}
  /* tulis satu isian dengan simpan otomatis */
  function setField(key,field,val){
    const cur=st[key]=st[key]&&st[key].f?st[key]:{f:{}};
    if(val===null||val===undefined||val==='')delete cur.f[field];else cur.f[field]=val;
    (dirty[key]=dirty[key]||{})[field]=(ver[key+'|'+field]=(ver[key+'|'+field]||0)+1);
    pend[key]=pend[key]||{};pend[key][field]=(val===''||val===undefined)?null:val;
    note('save');clearTimeout(ft[key]);ft[key]=setTimeout(()=>flush(key),800);
  }
  const pend={};
  async function flush(key){
    clearTimeout(ft[key]);delete ft[key];
    const snap=pend[key];if(!snap||!Object.keys(snap).length)return;
    pend[key]={};const vs={};Object.keys(snap).forEach(k=>vs[k]=ver[key+'|'+k]);
    try{
      const body={key,patch:snap};if(sumFn){const s=sumFn(key);if(s)body.sum=s}
      const j=await call('patch',body);
      Object.keys(snap).forEach(k=>{if(dirty[key]&&dirty[key][k]===vs[k])delete dirty[key][k]});
      mergeIn({key,value:j.value,at:j.at});
      if(j.at>(sin[key]||0))want.forEach(p=>{if((p.endsWith('/')?key.startsWith(p):key===p)&&j.at>(sin[p]||0))sin[p]=j.at});
      emit();
      if(!Object.keys(ft).length&&!Object.keys(pend).some(k=>Object.keys(pend[k]).length))note('saved');
    }catch(e){
      Object.keys(snap).forEach(k=>{if(!(k in pend[key]))pend[key][k]=snap[k]});
      if(!e.auth){note('err',e.message);clearTimeout(ft[key]);ft[key]=setTimeout(()=>flush(key),6000)}
    }
  }
  function flushAll(){Object.keys(pend).forEach(k=>{if(Object.keys(pend[k]).length)flush(k)})}
  window.addEventListener('beforeunload',e=>{if(Object.keys(pend).some(k=>Object.keys(pend[k]).length)){e.preventDefault();e.returnValue=''}});
  const mk=p=>({id:p.split('/').pop(),data(){return st[p]}});
  const onSub=(f,e)=>{subs.push(f);if(e)errs.push(e);if(loaded)setTimeout(f,0)};
  const db={
    onAuthLost:null,
    call,
    setToken(t){tok=t},
    start,setWant,setWantOnly,
    setEvery(ms){if(!tok||ms===every)return;every=ms;clearInterval(timer);timer=setInterval(()=>{if(!document.hidden)poll()},every)},
    getEvery:()=>every,
    isDirty:(k,f)=>!!((dirty[k]&&f in dirty[k])||(pend[k]&&f in pend[k])),
    poll:()=>poll(true),flush,flushAll,
    async syncNow(){while(busy)await new Promise(r=>setTimeout(r,120));await poll(true);if(Object.keys(ft).length||db.pending())flushAll()},
    on(f){subs.push(f)},onStat(f){stat.push(f)},
    get:k=>st[k],all:()=>st,
    inject(k,v,at){mergeIn({key:k,value:v,at:at||Date.now()});emit()},
    setSumFn(f){sumFn=f},
    setField,
    pending:()=>Object.keys(pend).some(k=>Object.keys(pend[k]).length),
    call,
    async upload(key,field,file){
      const j=await call('upload',{key,field,name:file.name,mime:file.mime,data:file.data});
      mergeIn({key,value:j.value,at:j.at});emit();return j.file;
    },
    async unfile(key,field){const j=await call('unfile',{key,field});mergeIn({key,value:j.value,at:j.at});emit()},
    async patchNow(key,patch){const j=await call('patch',{key,patch});mergeIn({key,value:j.value,at:j.at});emit();return j.value},
    stop(){clearInterval(timer);timer=null;tok='';want=[];Object.keys(st).forEach(k=>delete st[k]);Object.keys(sin).forEach(k=>delete sin[k]);subs.length=0;errs.length=0;stat.length=0;loaded=false},
    collection:c=>({onSnapshot(cb,e){onSub(()=>cb({docs:Object.keys(st).filter(k=>k.startsWith(c+'/')).map(mk)}),e)}}),
    doc:p=>({
      async set(o){
        const v=JSON.parse(JSON.stringify(o));st[p]=v;emit();
        const j=await call('put',{key:p,value:v});
        poll();
      },
      onSnapshot(cb,e){onSub(()=>cb({exists:st[p]!==undefined,data(){return st[p]}}),e)}
    })
  };
  return db;
}

/* ---------- masuk dan keluar ---------- */
function authLoad(){try{const j=JSON.parse(ls('sls_auth')||'null');if(j&&j.token&&j.role&&j.id)return j}catch(e){}return null}
function authSet(a){S.auth=a;S.role=a?a.role:null;ls('sls_auth',a?JSON.stringify(a):null);
  if(!a){S.who=null;S.gid=null;return}
  if(a.role==='mentor'){S.who=a.nama;S.gid=a.gid;S.tab='absen'}
  else if(a.role==='panitia'){S.who='PANITIA';S.gid=null;S.pan='ring'}
  else{S.who=a.nama;S.gid=null;S.pt='ws';S.po=null}
}
function wantFor(a){
  if(a.role==='peserta')return['config/','ws/'+a.id,'pk/'+a.gid,'rv/'+a.id,'rv/g'+a.gid,'amy/'+a.id,'fis/'+a.id,'ptj/'+a.id,'prs/'+a.id,'pm/','pd/'+a.id];
  if(a.role==='mentor'){const g=GBY[a.gid];return['nilai/','kelompok/','config/','tes/','sum/','rv/','amy/','fis/','ptj/','prs/','pm/','pd/','pk/'+a.gid].concat(g?g.mentees.map(m=>'ws/'+m.id):[])}
  return['nilai/','kelompok/','config/','tes/','sum/','rv/','amy/','fis/','ptj/','prs/','sec/','pt/'];
}
function startDB(){
  const a=S.auth;if(!a)return;
  S.mode='shared';S.db=makeDB2(window.SLS_API);S.db.setToken(a.token);
  S.db.onAuthLost=m=>doLogout(m||'Sesi habis. Silakan masuk lagi.');
  S.db.onStat((k,t)=>{
    const hm=()=>new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
    if(k==='save')S.stx=['Menyimpan...','warn'];
    else if(k==='saved')S.stx=['Tersimpan '+hm(),'ok'];
    else if(k==='ok'){if(S.db.pending())return;if(!S.stx||S.stx[1]!=='ok'||!/^Tersimpan/.test(S.stx[0]))S.stx=['Terhubung','ok']}
    else if(k==='err')S.stx=['Belum tersimpan, mencoba lagi','err'];
    setStat(S.stx[0],S.stx[1]);
  });
  S.db.on(()=>{softRender()});
  S.db.setWant(wantFor(a));
  S.db.setSumFn(sumFor);
  subscribe();
  S.db.start(a.role==='peserta'?15000:9000);
}
function doLogout(msg){
  try{S.db&&S.db.stop()}catch(e){}
  GB=null;GBP=null;S.db=null;S.data={};S.grp={};S.auth=null;S.role=null;S.who=null;S.gid=null;S.ready=false;S.upd=[];
  ls('sls_auth',null);ls('sls_who',null);modal('');closeCard&&closeCard();
  render();window.scrollTo(0,0);if(msg)toast(msg);
}
function roleName(r){return r==='peserta'?'peserta':r==='mentor'?'mentor':'panitia'}
function askPin(role,id,nama,sub){
  S.pinCtx={role,id,nama};
  modal(`<h2>Masuk sebagai ${roleName(role)}</h2><p><b>${esc(nama)}</b>${sub?'<br><small style="color:var(--abu)">'+esc(sub)+'</small>':''}</p>
  <label class="pinl">PIN kamu<input id="pinin" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX" maxlength="14" aria-describedby="pinerr"></label>
  <p class="pinerr" id="pinerr" role="alert"></p>
  <p class="hint" style="margin:6px 0 0">PIN dari panitia terdiri dari 8 huruf atau angka. Huruf besar atau kecil sama saja. Lupa PIN? Hubungi panitia.</p>
  <div class="sumline" style="margin-top:12px"><button class="btn fill" data-a="dologin" id="pinok">Masuk</button><button class="btn" data-a="closemodal">Batal</button></div>`);
  setTimeout(()=>{const x=document.getElementById('pinin');x&&x.focus()},60);
}
async function doLogin(){
  const c=S.pinCtx;if(!c)return;const inp=document.getElementById('pinin'),err=document.getElementById('pinerr'),btn=document.getElementById('pinok');
  const pin=(inp&&inp.value||'').trim();if(!pin){err.textContent='Masukkan PIN dulu.';return}
  btn.disabled=true;btn.textContent='Memeriksa...';err.textContent='';
  try{
    const r=await fetch(window.SLS_API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({act:'login',role:c.role,id:c.id,pin})});
    const j=await r.json();
    if(!j.ok){err.textContent=j.error||'Gagal masuk';btn.disabled=false;btn.textContent='Masuk';if(inp){inp.select()}return}
    modal('');
    authSet({...j.me,token:j.token});
    S.data={};S.grp={};startDB();render();window.scrollTo(0,0);
    try{say('Samangaik, '+String(j.me.nama).split(' ')[0]+'!');hop()}catch(e){}
  }catch(e){err.textContent='Tidak bisa terhubung ke server. Periksa internet, lalu coba lagi.';btn.disabled=false;btn.textContent='Masuk'}
}
