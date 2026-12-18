/* ================= GAME MINANG: 10 permainan + suara sintesis (overlay terpisah dari render halaman) ================= */
const GM={el:null,raf:0,run:null,keys:{},tms:[],ivs:[]};
const lsGet=k=>{try{return localStorage.getItem(k)}catch(_){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
const gmBest=k=>Number(lsGet('sls_game_best_'+k)||0);
function gmSaveBest(k,v){if(v>gmBest(k))lsSet('sls_game_best_'+k,String(v))}
function gmSaveMin(k,v){const b=gmBest(k);if(!b||v<b)lsSet('sls_game_best_'+k,String(v))}
const rnd=n=>Math.floor(Math.random()*n);
const shuf=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);

/* ---------- mesin suara (Web Audio, tanpa berkas) ---------- */
const SX={ctx:null,on:lsGet('sls_game_snd')!=='0',n:0,bg:null};
function sxCtx(){
  if(!SX.on)return null;
  if(!SX.ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;try{SX.ctx=new A()}catch(_){return null}}
  if(SX.ctx.state==='suspended')try{SX.ctx.resume()}catch(_){}
  return SX.ctx;
}
function sxTone(f,d,type,v,t0,glide){
  const c=sxCtx();if(!c)return;SX.n++;
  const t=c.currentTime+(t0||0),o=c.createOscillator(),g=c.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(glide)o.frequency.exponentialRampToValueAtTime(glide,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v||.2,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.05);
}
function sxNoise(d,v,freq,t0){
  const c=sxCtx();if(!c)return;SX.n++;
  const t=c.currentTime+(t0||0),len=Math.max(1,Math.floor(c.sampleRate*d)),buf=c.createBuffer(1,len,c.sampleRate),a=buf.getChannelData(0);
  for(let i=0;i<len;i++)a[i]=(Math.random()*2-1)*(1-i/len);
  const s=c.createBufferSource();s.buffer=buf;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=freq||1800;f.Q.value=.9;
  const g=c.createGain();g.gain.value=v||.25;s.connect(f);f.connect(g);g.connect(c.destination);s.start(t);
}
const PENTA=[523.25,587.33,659.25,783.99,880];            // nada pentatonik untuk talempong
function sxTalem(f,v,t0){v=v||.22;sxTone(f,.75,'sine',v,t0);sxTone(f*2.76,.35,'sine',v*.35,t0);sxTone(f*5.4,.14,'sine',v*.14,t0)}
function sxGong(v){v=v||.3;sxTone(98,1.7,'sine',v);sxTone(148,1.2,'sine',v*.45);sxTone(226,.8,'triangle',v*.2)}
function sxSaluang(f,d,t0){   // suling bambu: sinus dengan getar halus
  const c=sxCtx();if(!c)return;SX.n++;const t=c.currentTime+(t0||0),o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();
  o.type='sine';o.frequency.value=f;l.frequency.value=5.5;lg.gain.value=f*.012;l.connect(lg);lg.connect(o.frequency);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.09);g.gain.setValueAtTime(.16,t+d-.12);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(c.destination);o.start(t);l.start(t);o.stop(t+d+.05);l.stop(t+d+.05);
}
const SFX={
  tap(){sxTalem(PENTA[rnd(5)],.12)},
  good(){sxTalem(PENTA[rnd(5)],.2)},
  gain(){sxTalem(783.99,.2);sxTalem(1046.5,.18,.09)},
  bad(){sxTone(180,.28,'sawtooth',.16,0,70)},
  crunch(){sxNoise(.07,.28,2200);sxTone(150+rnd(60),.06,'square',.05)},
  gulp(){sxTone(420,.22,'sine',.22,0,140)},
  pedas(){sxTone(330,.45,'sawtooth',.14,0,1100);sxNoise(.25,.12,3500)},
  pop(){sxTone(380,.09,'triangle',.18,0,720)},
  whack(){sxNoise(.09,.35,900);sxTone(240,.1,'square',.12,0,90)},
  flip(){sxTone(660,.07,'triangle',.14)},
  win(){[0,1,2,3,4].forEach(i=>sxTalem(PENTA[i],.2,i*.11));sxSaluang(1046.5,.7,.6)},
  lose(){sxGong(.28);sxTone(300,.5,'triangle',.12,.1,150)},
  step(){sxTone(200+rnd(40),.05,'triangle',.06)}
};
function sx(n){if(SX.on&&SFX[n])try{SFX[n]()}catch(_){}}
function sxBgmOn(){
  sxBgmOff();if(!SX.on)return;
  const pat=[0,2,3,2,1,3,4,3],bass=[0,0,3,3];let i=0;
  SX.bg=setInterval(()=>{
    if(!SX.on||document.hidden)return;
    sxTalem(PENTA[pat[i%8]]/2*(i%16<8?1:1.5),.045);
    if(i%4===0)sxTone(PENTA[bass[(i/4|0)%4]]/4,.4,'sine',.05);
    if(i%8===0)sxNoise(.04,.03,1200);
    i++;
  },230);
}
function sxBgmOff(){if(SX.bg){clearInterval(SX.bg);SX.bg=null}}
function sxToggle(){
  SX.on=!SX.on;lsSet('sls_game_snd',SX.on?'1':'0');
  if(!SX.on)sxBgmOff();else{sxCtx();sx('good');if(GM.bgm)sxBgmOn()}
  if(GM.el)GM.el.querySelectorAll('[data-g=snd]').forEach(b=>b.textContent=SX.on?'Suara: hidup':'Suara: mati');
}

/* ---------- kerangka overlay ---------- */
const gmTm=(f,ms)=>{const t=setTimeout(f,ms);GM.tms.push(t);return t};
function gmStop(){
  if(GM.raf)cancelAnimationFrame(GM.raf);GM.raf=0;GM.run=null;GM.bgm=false;
  GM.tms.forEach(clearTimeout);GM.tms=[];GM.ivs.forEach(clearInterval);GM.ivs=[];sxBgmOff();
}
function gmClose(){
  gmStop();
  document.removeEventListener('keydown',gmKey);document.removeEventListener('keyup',gmKeyUp);
  if(GM.el){GM.el.remove();GM.el=null}
  document.body.style.overflow=GM.bo||'';
}
function gmKey(e){
  if(e.key==='Escape'){gmClose();return}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){GM.keys[e.key]=true;e.preventDefault()}
  if(GM.run&&GM.run.onkey&&GM.run.onkey(e))e.preventDefault();
}
function gmKeyUp(e){delete GM.keys[e.key]}
const SND_BTN=()=>`<button class="btn sm" data-g="snd">${SX.on?'Suara: hidup':'Suara: mati'}</button>`;
const GM_GAMES=[
  ['makan','Lomba Makan Nasi Padang','Ketuk secepatnya dan habiskan piringmu sebelum Uda Lapau. Awas sambal pedas!',()=>gmBest('makan')?gmBest('makan')+' suap':'belum ada',gmMakan],
  ['catch','Tangkap Hidangan','Tangkap rendang, sate, dan lamang dengan atap gonjong. Awas cabe rawit!',()=>gmBest('catch')||'belum ada',gmCatch],
  ['talem','Talempong Ingatan','Ingat dan ulangi urutan bunyi talempong. Makin lama makin panjang.',()=>gmBest('talem')?gmBest('talem')+' ronde':'belum ada',gmTalem],
  ['cabe','Pukul Cabe','Pukul cabe yang muncul, jangan pukul rendang. Waktu 30 detik.',()=>gmBest('cabe')||'belum ada',gmCabe],
  ['memori','Memori Kato','Cocokkan kato Minang dengan artinya. Makin sedikit langkah makin bagus.',()=>gmBest('memori')?gmBest('memori')+' langkah':'belum ada',gmMemori],
  ['susun','Susun Kato','Susun huruf acak menjadi kata Minang. Ada petunjuknya.',()=>gmBest('susun')?gmBest('susun')+' dari 6':'belum ada',gmSusun],
  ['quiz','Tebak Kato Minang','8 pertanyaan tentang kata, panggilan, dan pepatah.',()=>gmBest('quiz')?gmBest('quiz')+' dari 8':'belum ada',gmQuiz]
];
function gmOpen(){
  if(GM.el)return;
  GM.bo=document.body.style.overflow;document.body.style.overflow='hidden';
  const d=document.createElement('div');d.id='gm';d.className='gm';d.setAttribute('role','dialog');d.setAttribute('aria-label','Main game');
  GM.el=d;document.body.appendChild(d);
  document.addEventListener('keydown',gmKey);document.addEventListener('keyup',gmKeyUp);
  d.addEventListener('click',e=>{
    const b=e.target.closest('[data-g]');if(!b)return;const a=b.dataset.g;
    if(a==='close'){gmClose();return}
    if(a==='menu'){gmMenu();return}
    if(a==='snd'){sxToggle();return}
    if(a==='ans'){gmAnswer(Number(b.dataset.i));return}
    const g=GM_GAMES.find(x=>x[0]===a);if(g){sxCtx();gmStop();g[4]()}
  });
  gmMenu();
}
function gmMenu(){
  gmStop();
  GM.el.innerHTML=`<div class="gm-box"><button class="gm-x" data-g="close" aria-label="Tutup">&times;</button>
  <h2>Pusat Bahagia</h2><p class="gm-sub">Istirahat sebentar sambil main dan belajar budaya Minang.</p>
  <div class="gm-bar">${SND_BTN()}<small class="gm-hint">Aktifkan suara ponselmu.</small></div>
  <div class="gm-grid">${GM_GAMES.map(g=>`<button class="gm-card" data-g="${g[0]}"><b>${g[1]}</b><span>${g[2]}</span><small>Terbaik: ${g[3]()}</small></button>`).join('')}</div>
  <p class="gm-note">Untuk seru-seruan. Kalau ada kata atau pepatah yang kurang pas, kabari panitia.</p></div>`;
}
function gmEnd(k,judul,angka,ket,ulang){
  const o=document.createElement('div');o.className='gm-end';
  o.innerHTML=`<h3>${judul}</h3><p class="gm-big">${angka}</p><p>${ket}</p><div class="gm-btns"><button class="btn fill" data-g="${ulang}">Main lagi</button><button class="btn" data-g="menu">Menu</button></div>`;
  const b=GM.el.querySelector('.gm-box');b.appendChild(o);
}
const BAR=(label,extra)=>`<div class="gm-bar"><button class="btn sm" data-g="menu">&larr; Menu</button><div class="gm-st">${label}</div>${extra||''}</div>`;

/* ---------- 1. Lomba Makan Nasi Padang ---------- */
function gmMakan(){
  const T=120,LIM=30;
  GM.el.innerHTML=`<div class="gm-box wide">${BAR('<span id="mk-t">Sisa 30 dtk</span>',SND_BTN())}
  <canvas id="gm-cv" aria-label="Piring nasi padang"></canvas>
  <div class="mk-bars"><label>Kamu <i id="mk-me">0</i></label><div class="mk-bar"><span id="mk-b1"></span></div><label>Uda Lapau <i id="mk-bot">0</i></label><div class="mk-bar bot"><span id="mk-b2"></span></div></div>
  <p class="gm-fb mk-alert" id="gm-ms" aria-live="polite">Ketuk MAKAN sekencang-kencangnya!</p>
  <div class="mk-btns"><button class="mk-eat" id="mk-eat">MAKAN!</button><button class="mk-drink" id="mk-drink" disabled>MINUM</button></div></div>`;
  const cv=document.getElementById('gm-cv'),box=cv.parentElement,W=Math.min(box.clientWidth-8,440),H=Math.round(Math.min(W*.62,230)),dpr=Math.min(window.devicePixelRatio||1,2);
  cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';const c=cv.getContext('2d');c.scale(dpr,dpr);
  const st={me:0,bot:0,t:LIM,pedas:false,nextP:4+Math.random()*3,botStall:0,nextBP:6+Math.random()*4,shake:0,last:performance.now(),done:false,rate:4.1+Math.random()*1.3,acc:0,pop:[]};
  GM.run=st;GM.bgm=true;sxBgmOn();
  const msg=t=>{const m=document.getElementById('gm-ms');if(m)m.textContent=t};
  const upd=()=>{document.getElementById('mk-me').textContent=st.me;document.getElementById('mk-bot').textContent=Math.floor(st.bot);
    document.getElementById('mk-b1').style.width=Math.min(100,st.me/T*100)+'%';document.getElementById('mk-b2').style.width=Math.min(100,st.bot/T*100)+'%'};
  function eat(){
    if(st.done)return;
    if(st.pedas){sx('bad');msg('Pedas! Tekan MINUM dulu!');return}
    st.me++;st.shake=.08;sx('crunch');st.pop.push({x:W/2+(Math.random()-.5)*80,y:H*.35,a:1,t:['nyam','lamak','hap!'][rnd(3)]});
    if(st.me>=T)finish();else upd();
  }
  function drink(){if(st.done||!st.pedas)return;st.pedas=false;sx('gulp');msg('Segar! Lanjut makan!');document.getElementById('mk-drink').disabled=true;document.getElementById('mk-eat').classList.remove('off')}
  const eb=document.getElementById('mk-eat'),db=document.getElementById('mk-drink');
  eb.addEventListener('pointerdown',e=>{e.preventDefault();eat()});db.addEventListener('pointerdown',e=>{e.preventDefault();drink()});
  eb.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')e.preventDefault()});
  st.onkey=e=>{if(e.key===' '||e.key==='Enter'){eat();return true}if(e.key==='m'||e.key==='M'){drink();return true}return false};
  function finish(){
    st.done=true;upd();sxBgmOff();GM.bgm=false;const menang=st.me>=T||(st.me>st.bot&&st.t<=0);
    gmSaveBest('makan',st.me);sx(menang?'win':'lose');
    gmEnd('makan',menang?'Juara Lomba Makan!':'Uda Lapau menang. Tambuah ciek!',st.me+' suap',menang?'Piringmu ludes. Rancak bana!':'Latihan lagi ya. Terbaik: '+gmBest('makan')+' suap','makan');
  }
  function draw(){
    const rem=1-st.me/T;c.save();if(st.shake>0)c.translate((Math.random()-.5)*4,(Math.random()-.5)*4);
    c.clearRect(0,0,W,H);const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#fff7e0');g.addColorStop(1,'#f3d9a0');c.fillStyle=g;c.fillRect(0,0,W,H);
    const cx=W/2,cy=H*.56,R=Math.min(W*.4,H*.46);
    c.fillStyle='#fff';c.strokeStyle='#d9c08a';c.lineWidth=3;c.beginPath();c.ellipse(cx,cy,R*1.35,R,0,0,7);c.fill();c.stroke();
    c.strokeStyle='#e8d8b0';c.beginPath();c.ellipse(cx,cy,R*1.1,R*.8,0,0,7);c.stroke();
    const s=Math.max(0,rem);
    const blob=(x,y,r,col,col2)=>{if(s<=.02)return;const rr=r*(.35+.65*s);c.fillStyle=col;c.beginPath();c.ellipse(x,y,rr*1.15,rr*.85,0,0,7);c.fill();if(col2){c.fillStyle=col2;[[-.3,-.2],[.3,.1],[0,.3],[-.1,.1]].forEach(p=>{c.beginPath();c.arc(x+p[0]*rr,y+p[1]*rr,rr*.16,0,7);c.fill()})}};
    if(s>.02){c.fillStyle='#fffdf6';c.strokeStyle='#e9dfc4';c.lineWidth=1.5;c.beginPath();c.ellipse(cx,cy+R*.1,R*.62*(.3+.7*s),R*.5*(.3+.7*s),0,Math.PI,0);c.fill();c.stroke()}
    blob(cx-R*.8,cy-R*.1,R*.34,'#6b2c14','#a8571f');   // rendang
    blob(cx+R*.82,cy-R*.05,R*.34,'#e08a1e','#f2b441'); // gulai
    blob(cx-R*.45,cy+R*.5,R*.26,'#4f8f3a');            // sambal ijo
    blob(cx+R*.5,cy+R*.52,R*.26,'#2e6b2e');            // daun singkong
    blob(cx,cy-R*.62,R*.22,'#c7391b','#f4c430');       // telur balado
    st.pop=st.pop.filter(p=>{p.y-=.6;p.a-=.03;if(p.a<=0)return false;c.globalAlpha=p.a;c.fillStyle='#8e1219';c.font='700 15px sans-serif';c.textAlign='center';c.fillText(p.t,p.x,p.y);c.globalAlpha=1;return true});
    if(st.pedas){c.fillStyle='rgba(214,40,40,.18)';c.fillRect(0,0,W,H);c.fillStyle='#d62828';c.font='800 20px sans-serif';c.textAlign='center';c.fillText('PEDAS!',W/2,26)}
    c.restore();
  }
  function frame(now){
    const dt=Math.min((now-st.last)/1000,.06);st.last=now;
    if(!st.done){
      st.t-=dt;st.shake=Math.max(0,st.shake-dt);
      st.nextP-=dt;if(st.nextP<=0&&!st.pedas){st.pedas=true;st.nextP=5+Math.random()*3;sx('pedas');msg('Pedas bana! Tekan MINUM!');db.disabled=false}
      st.nextBP-=dt;if(st.nextBP<=0){st.botStall=1.1;st.nextBP=6+Math.random()*4}
      if(st.botStall>0)st.botStall-=dt;else{st.acc+=dt*st.rate*(.85+Math.random()*.3);while(st.acc>=1){st.acc--;st.bot++}}
      document.getElementById('mk-t').textContent='Sisa '+Math.max(0,Math.ceil(st.t))+' dtk';upd();
      if(st.bot>=T||st.t<=0){finish()}
    }
    draw();if(!st.done||st.pop.length)GM.raf=requestAnimationFrame(frame);
  }
  GM.raf=requestAnimationFrame(t=>{st.last=t;frame(t)});
}

/* ---------- 2. Tangkap Hidangan ---------- */
function gmCatch(){
  GM.el.innerHTML=`<div class="gm-box wide">${BAR('<span id="gm-sc">Skor 0</span><span id="gm-lv">Nyawa 3</span>',SND_BTN())}
  <canvas id="gm-cv" aria-label="Arena tangkap hidangan"></canvas><p class="gm-hint" id="gm-ms">Geser jarimu atau pakai panah kiri dan kanan.</p></div>`;
  const cv=document.getElementById('gm-cv'),box=cv.parentElement;
  const W=Math.min(box.clientWidth-8,440),H=Math.max(300,Math.min(window.innerHeight-230,500)),dpr=Math.min(window.devicePixelRatio||1,2);
  cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';
  const c=cv.getContext('2d');c.scale(dpr,dpr);
  const st={x:W/2,pw:Math.max(84,W*.22),items:[],sc:0,lv:3,sp:0,shake:0,over:false,last:performance.now(),msg:'',msgT:0};
  GM.run=st;GM.bgm=true;sxBgmOn();
  const move=ev=>{const r=cv.getBoundingClientRect();const p=ev.touches?ev.touches[0]:ev;st.x=Math.max(st.pw/2,Math.min(W-st.pw/2,p.clientX-r.left));ev.preventDefault&&ev.preventDefault()};
  cv.addEventListener('pointermove',move);cv.addEventListener('pointerdown',move);cv.addEventListener('touchmove',move,{passive:false});cv.style.touchAction='none';
  function say(t){st.msg=t;st.msgT=1.1;const m=document.getElementById('gm-ms');if(m)m.textContent=t}
  function spawn(){
    const r=Math.random(),pc=Math.min(.18+st.sc*.004,.34);
    const type=r<pc?'cabe':r<pc+.12?'lamang':r<pc+.40?'sate':'rendang';
    st.items.push({x:18+Math.random()*(W-36),y:-20,type,vy:(130+Math.min(st.sc*3.2,190))*(.9+Math.random()*.3)});
  }
  function rr(x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
  function drawItem(it){
    c.save();c.translate(it.x,it.y);
    if(it.type==='rendang'){c.fillStyle='#6b2c14';c.beginPath();c.arc(0,0,14,0,7);c.fill();c.fillStyle='#a8571f';[[-5,-4],[4,-6],[5,4],[-4,5],[0,0]].forEach(p=>{c.beginPath();c.arc(p[0],p[1],3,0,7);c.fill()})}
    else if(it.type==='sate'){c.rotate(-.6);c.fillStyle='#d9b27c';c.fillRect(-20,-1.5,40,3);c.fillStyle='#8a3d17';[-12,-2,8].forEach(x=>{rr(x-5,-7,10,14,3);c.fill()})}
    else if(it.type==='lamang'){c.fillStyle='#e8d6a6';rr(-9,-17,18,34,7);c.fill();c.fillStyle='#2e7d32';c.fillRect(-9,-4,18,5);c.fillStyle='#f4c430';c.beginPath();c.arc(0,-17,3,0,7);c.fill()}
    else{c.rotate(.4);c.fillStyle='#d62828';c.beginPath();c.ellipse(0,0,6.5,17,0,0,7);c.fill();c.fillStyle='#2e7d32';c.fillRect(-2,-21,4,7);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-3,-9,2,12)}
    c.restore();
  }
  function drawPlayer(){
    const y=H-46,w=st.pw;c.save();c.translate(st.x,y);
    c.fillStyle='#8e1219';c.beginPath();c.moveTo(-w/2,22);c.lineTo(-w/2+6,0);c.quadraticCurveTo(-w/2+2,-16,-w/2+6,-22);c.quadraticCurveTo(-w/4,-6,0,-8);c.quadraticCurveTo(w/4,-6,w/2-6,-22);c.quadraticCurveTo(w/2-2,-16,w/2-6,0);c.lineTo(w/2,22);c.closePath();c.fill();
    c.strokeStyle='#f4b928';c.lineWidth=3;c.stroke();
    c.fillStyle='#f4b928';for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*w/6-5,22);c.lineTo(i*w/6,10);c.lineTo(i*w/6+5,22);c.fill()}
    c.fillStyle='#fff7e0';c.beginPath();c.arc(-9,8,2.6,0,7);c.arc(9,8,2.6,0,7);c.fill();c.strokeStyle='#fff7e0';c.lineWidth=2;c.beginPath();c.arc(0,10,6,.2,Math.PI-.2);c.stroke();
    c.restore();
  }
  const OKS=['Lamak bana!','Rancak!','Mantap!','Sip, Uda dan Uni!'];
  function frame(now){
    const dt=Math.min((now-st.last)/1000,.05);st.last=now;
    if(GM.keys.ArrowLeft)st.x-=380*dt;if(GM.keys.ArrowRight)st.x+=380*dt;st.x=Math.max(st.pw/2,Math.min(W-st.pw/2,st.x));
    st.sp-=dt;if(st.sp<=0){spawn();st.sp=Math.max(.38,.95-st.sc*.012)}
    const py=H-46;
    st.items=st.items.filter(it=>{
      it.y+=it.vy*dt;
      if(it.y>py-16&&it.y<py+14&&Math.abs(it.x-st.x)<st.pw/2){
        if(it.type==='cabe'){st.lv--;st.shake=.35;say(Math.random()<.5?'Pedas bana!':'Ndeh, cabe!');sx('pedas');if(st.lv<=0)st.over=true}
        else{st.sc+=it.type==='lamang'?3:1;sx(it.type==='lamang'?'gain':'good');if(Math.random()<.3)say(OKS[rnd(OKS.length)])}
        const s=document.getElementById('gm-sc'),l=document.getElementById('gm-lv');if(s)s.textContent='Skor '+st.sc;if(l)l.textContent='Nyawa '+Math.max(st.lv,0);
        return false;
      }
      return it.y<H+30;
    });
    c.save();if(st.shake>0){st.shake-=dt;c.translate((Math.random()-.5)*8,(Math.random()-.5)*8)}
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#fff7e0');g.addColorStop(1,'#f6dca0');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='rgba(142,18,25,.07)';for(let i=0;i<W;i+=44){c.beginPath();c.moveTo(i+22,H-8);c.lineTo(i+44,H-34);c.lineTo(i+66,H-8);c.fill()}
    st.items.forEach(drawItem);drawPlayer();
    if(st.msgT>0){st.msgT-=dt;c.globalAlpha=Math.min(1,st.msgT*2);c.fillStyle='#8e1219';c.font='700 20px sans-serif';c.textAlign='center';c.fillText(st.msg,W/2,40)}
    c.restore();
    if(st.over){
      GM.raf=0;sxBgmOff();GM.bgm=false;const best=gmBest('catch'),baru=st.sc>best;gmSaveBest('catch',st.sc);sx('lose');
      const ket=st.sc>=40?'Juara lapau!':st.sc>=20?'Rancak bana!':st.sc>=8?'Lumayan, Uda dan Uni!':'Ndeh, sampai di sinan se. Coba lagi!';
      gmEnd('catch',ket,st.sc,baru&&st.sc>0?'Rekor baru!':'Terbaik: '+Math.max(best,st.sc),'catch');return;
    }
    GM.raf=requestAnimationFrame(frame);
  }
  GM.raf=requestAnimationFrame(t=>{st.last=t;frame(t)});
}

/* ---------- 3. Talempong Ingatan (Simon) ---------- */
function gmTalem(){
  const cols=['#c62828','#f4a000','#2e7d32','#1565c0','#6a1b9a'];
  GM.el.innerHTML=`<div class="gm-box">${BAR('<span id="tl-r">Ronde 0</span>',SND_BTN())}
  <p class="gm-q" id="tl-m" aria-live="polite">Dengarkan urutan bunyi talempong, lalu ulangi.</p>
  <div class="tl-pads">${cols.map((c,i)=>`<button class="tl-pad" data-i="${i}" style="--c:${c}" aria-label="Talempong ${i+1}"><i></i></button>`).join('')}</div>
  <div class="gm-btns"><button class="btn fill" id="tl-go">Mulai</button></div></div>`;
  const st={seq:[],pos:0,turn:'idle',round:0};GM.run=st;
  const pads=[...GM.el.querySelectorAll('.tl-pad')],msg=t=>{document.getElementById('tl-m').textContent=t};
  const lit=(i,ms)=>{pads[i].classList.add('on');sxTalem(PENTA[i],.3);gmTm(()=>pads[i].classList.remove('on'),ms||320)};
  function play(){
    st.turn='play';msg('Dengarkan...');st.pos=0;let k=0;const sp=Math.max(360,640-st.seq.length*22);
    st.seq.forEach((n,i)=>gmTm(()=>lit(n,sp*.6),500+i*sp));
    gmTm(()=>{st.turn='me';msg('Giliranmu!')},500+st.seq.length*sp);
  }
  function next(){st.seq.push(rnd(5));st.round=st.seq.length;document.getElementById('tl-r').textContent='Ronde '+st.round;play()}
  pads.forEach(p=>p.addEventListener('pointerdown',e=>{
    e.preventDefault();if(st.turn!=='me')return;const i=Number(p.dataset.i);lit(i,200);
    if(i!==st.seq[st.pos]){
      st.turn='over';sx('lose');const done=st.seq.length-1;gmSaveBest('talem',done);msg('Ndeh, salah urutan!');
      gmTm(()=>gmEnd('talem',done>=10?'Telinga emas!':done>=5?'Rancak, Uda dan Uni!':'Ayo coba lagi!',done,'Ronde selesai. Terbaik: '+gmBest('talem'),'talem'),600);return;
    }
    st.pos++;if(st.pos>=st.seq.length){st.turn='wait';msg('Betul! Siap-siap...');gmTm(()=>{sx('gain');gmTm(next,600)},350)}
  }));
  document.getElementById('tl-go').addEventListener('click',e=>{e.target.disabled=true;sxCtx();next()});
}

/* ---------- 4. Pukul Cabe ---------- */
function gmCabe(){
  GM.el.innerHTML=`<div class="gm-box">${BAR('<span id="pc-t">30 dtk</span><span id="pc-s">Skor 0</span>',SND_BTN())}
  <div class="pc-grid">${Array.from({length:9},(_,i)=>`<button class="pc-hole" data-i="${i}" aria-label="Lubang ${i+1}"><span class="pc-it"></span></button>`).join('')}</div>
  <p class="gm-hint" id="pc-m" aria-live="polite">Pukul cabe merah. Jangan pukul rendang!</p></div>`;
  const st={sc:0,t:30,cur:{},over:false};GM.run=st;GM.bgm=true;sxBgmOn();
  const holes=[...GM.el.querySelectorAll('.pc-hole')],msg=t=>{const m=document.getElementById('pc-m');if(m)m.textContent=t};
  const draw=(h,type)=>{const it=h.querySelector('.pc-it');it.className='pc-it '+(type||'');h.classList.toggle('up',!!type)};
  function popOne(){
    if(st.over)return;const free=holes.map((_,i)=>i).filter(i=>!st.cur[i]);if(!free.length)return;
    const i=free[rnd(free.length)],type=Math.random()<.74?'cabe':'rendang';st.cur[i]=type;draw(holes[i],type);sx('pop');
    const stay=Math.max(520,1050-(30-st.t)*14);gmTm(()=>{if(st.cur[i]===type){delete st.cur[i];draw(holes[i],'')}},stay);
  }
  holes.forEach((h,i)=>h.addEventListener('pointerdown',e=>{
    e.preventDefault();if(st.over)return;const t=st.cur[i];if(!t)return;delete st.cur[i];draw(h,'');
    if(t==='cabe'){st.sc++;sx('whack');msg(['Mantap!','Rancak!','Lamak bana!'][rnd(3)])}else{st.sc=Math.max(0,st.sc-2);sx('bad');msg('Ndeh, itu rendang! Minus dua.')}
    document.getElementById('pc-s').textContent='Skor '+st.sc;
  }));
  const iv=setInterval(()=>{st.t--;const e=document.getElementById('pc-t');if(e)e.textContent=Math.max(st.t,0)+' dtk';if(st.t<=0)stop()},1000);GM.ivs.push(iv);
  const sp=setInterval(()=>{popOne();if(Math.random()<.35&&st.t<20)popOne()},620);GM.ivs.push(sp);
  function stop(){
    if(st.over)return;st.over=true;GM.ivs.forEach(clearInterval);GM.ivs=[];sxBgmOff();GM.bgm=false;holes.forEach(h=>draw(h,''));
    const best=gmBest('cabe'),baru=st.sc>best;gmSaveBest('cabe',st.sc);sx(st.sc>=15?'win':'lose');
    gmEnd('cabe',st.sc>=25?'Raja cabe!':st.sc>=15?'Rancak bana!':'Pedas juga ya!',st.sc,baru&&st.sc>0?'Rekor baru!':'Terbaik: '+Math.max(best,st.sc),'cabe');
  }
}

/* ---------- 6. Memori Kato ---------- */
const GM_PAIRS=[['Gonjong','Atap runcing rumah gadang'],['Surau','Tempat ibadah dan belajar'],['Lapau','Warung'],['Mandeh','Ibu'],['Abak','Ayah'],['Rancak','Bagus'],['Lamak','Enak'],['Barapo','Berapa'],['Capek','Cepat'],['Pai','Pergi'],['Gadang','Besar'],['Dunsanak','Saudara']];
function gmMemori(){
  const pr=shuf(GM_PAIRS).slice(0,6),cards=shuf(pr.flatMap((p,i)=>[{i,t:p[0]},{i,t:p[1]}]));
  GM.el.innerHTML=`<div class="gm-box">${BAR('<span id="mm-m">Langkah 0</span>',SND_BTN())}
  <div class="mm-grid">${cards.map((c,k)=>`<button class="mm-card" data-k="${k}" aria-label="Kartu ${k+1}"><span class="mm-f">?</span><span class="mm-b">${esc(c.t)}</span></button>`).join('')}</div>
  <p class="gm-hint" id="mm-x" aria-live="polite">Balik dua kartu dan cocokkan kato dengan artinya.</p></div>`;
  const st={open:[],moves:0,found:0,lock:false};GM.run=st;
  const els=[...GM.el.querySelectorAll('.mm-card')];
  els.forEach(el=>el.addEventListener('click',()=>{
    const k=Number(el.dataset.k);if(st.lock||el.classList.contains('up')||el.classList.contains('ok'))return;
    el.classList.add('up');sx('flip');st.open.push(k);
    if(st.open.length===2){
      st.moves++;document.getElementById('mm-m').textContent='Langkah '+st.moves;const[a,b]=st.open;st.lock=true;
      if(cards[a].i===cards[b].i){gmTm(()=>{els[a].classList.add('ok');els[b].classList.add('ok');sx('gain');st.open=[];st.lock=false;st.found++;
        document.getElementById('mm-x').textContent=cards[a].t+' = '+cards[b].t;
        if(st.found===6){gmSaveMin('memori',st.moves);sx('win');gmTm(()=>gmEnd('memori','Semua cocok!',st.moves+' langkah','Terbaik: '+gmBest('memori')+' langkah','memori'),600)}},350)}
      else gmTm(()=>{els[a].classList.remove('up');els[b].classList.remove('up');st.open=[];st.lock=false;sx('bad')},800);
    }
  }));
}

/* ---------- 7. Susun Kato ---------- */
const GM_W=[['RENDANG','Masakan daging bersantan yang mendunia'],['GONJONG','Atap runcing melengkung rumah gadang'],['TALEMPONG','Alat musik pukul dari logam'],['SALUANG','Seruling bambu khas Minang'],['SURAU','Tempat ibadah dan belajar'],['NAGARI','Kesatuan wilayah adat, setara desa'],['LAMANG','Ketan dimasak dalam bambu'],['SONGKET','Kain tenun berbenang emas atau perak'],['PADANG','Ibu kota Sumatera Barat'],['RANCAK','Artinya bagus atau cantik']];
function gmSusun(){
  const words=shuf(GM_W).slice(0,6),st={n:0,ok:0,ans:[],used:[],word:null,tiles:[]};GM.run=st;
  function show(){
    const w=words[st.n];st.word=w[0];st.ans=[];st.used=[];
    let t=shuf(w[0].split(''));if(t.join('')===w[0])t=t.reverse();st.tiles=t;
    GM.el.innerHTML=`<div class="gm-box">${BAR('<span>Kata '+(st.n+1)+' dari 6</span><span>Benar '+st.ok+'</span>',SND_BTN())}
    <p class="gm-q">${esc(w[1])}</p><div class="sk-ans" id="sk-a" aria-live="polite">${w[0].split('').map(()=>'<i></i>').join('')}</div>
    <div class="sk-tiles">${t.map((ch,i)=>`<button class="sk-t" data-i="${i}">${ch}</button>`).join('')}</div>
    <div class="gm-btns"><button class="btn" id="sk-del">Hapus</button><button class="btn" id="sk-skip">Lewati</button></div><p class="gm-fb" id="sk-m"></p></div>`;
    const tiles=[...GM.el.querySelectorAll('.sk-t')],cells=()=>[...document.querySelectorAll('#sk-a i')];
    const paint=()=>{cells().forEach((c,i)=>c.textContent=st.ans[i]?st.tiles[st.ans[i]-1]:'');tiles.forEach((b,i)=>b.disabled=st.used.includes(i))};
    tiles.forEach((b,i)=>b.addEventListener('click',()=>{
      if(st.used.includes(i)||st.ans.length>=st.word.length)return;st.used.push(i);st.ans.push(i+1);sx('tap');paint();
      if(st.ans.length===st.word.length){
        const got=st.ans.map(a=>st.tiles[a-1]).join('');
        if(got===st.word){st.ok++;sx('gain');document.getElementById('sk-m').textContent='Betul! '+st.word+'. Rancak bana!';gmTm(adv,1100)}
        else{sx('bad');document.getElementById('sk-m').textContent='Belum tepat, coba susun lagi.';gmTm(()=>{st.ans=[];st.used=[];paint()},650)}
      }
    }));
    document.getElementById('sk-del').addEventListener('click',()=>{if(st.ans.length){st.used.pop();st.ans.pop();sx('flip');paint()}});
    document.getElementById('sk-skip').addEventListener('click',()=>{document.getElementById('sk-m').textContent='Jawabannya: '+st.word;sx('bad');gmTm(adv,1200)});
  }
  function adv(){st.n++;if(st.n>=6){gmSaveBest('susun',st.ok);sx(st.ok>=4?'win':'lose');GM.el.innerHTML=`<div class="gm-box"><div class="gm-end static"><h3>${st.ok>=5?'Pandai bana!':st.ok>=3?'Lumayan, Uda dan Uni!':'Ayo coba lagi!'}</h3><p class="gm-big">${st.ok}/6</p><p>Terbaik: ${gmBest('susun')} dari 6</p><div class="gm-btns"><button class="btn fill" data-g="susun">Main lagi</button><button class="btn" data-g="menu">Menu</button></div></div></div>`}else show()}
  show();
}

/* ---------- 8. Tebak Kato Minang ---------- */
const GM_Q=[
  ['Apa arti “lamak”?',['Enak','Pedas','Mahal','Cepat'],0,'Lamak = enak. “Rendang ko lamak bana!”'],
  ['Apa arti “ambo”?',['Kamu','Saya','Dia','Mereka'],1,'Ambo = saya.'],
  ['“Mandeh” artinya...',['Ayah','Kakak','Ibu','Paman'],2,'Mandeh = ibu.'],
  ['“Abak” artinya...',['Ayah','Ibu','Kakek','Adik'],0,'Abak = ayah.'],
  ['“Mamak” dalam adat Minang adalah...',['Kakak laki-laki','Saudara laki-laki dari pihak ibu','Tetangga','Kakek'],1,'Mamak = paman dari pihak ibu, tokoh penting dalam adat.'],
  ['Panggilan “Uni” untuk...',['Kakak perempuan','Adik laki-laki','Ibu','Guru laki-laki'],0,'Uni = kakak perempuan. Kakak laki-laki dipanggil Uda.'],
  ['Apa arti “gadang”?',['Kecil','Tinggi','Besar','Jauh'],2,'Gadang = besar. Rumah gadang = rumah besar.'],
  ['“Gonjong” adalah...',['Atap runcing melengkung pada rumah gadang','Alat musik','Nama sungai','Jenis kain'],0,'Gonjong adalah ujung atap rumah gadang yang melengkung ke atas.'],
  ['Surau dalam budaya Minang adalah...',['Dapur umum','Tempat ibadah dan belajar','Pasar','Lumbung padi'],1,'Surau: tempat ibadah sekaligus belajar agama, adat, dan bermasyarakat.'],
  ['“Lapau” artinya...',['Warung tempat ngopi dan bercakap','Sawah','Jembatan','Pantai'],0,'Lapau = warung. Tempat obrolan paling seru.'],
  ['“Barapo” artinya...',['Siapa','Berapa','Kapan','Mengapa'],1,'Barapo = berapa. “Barapo hargo ko?”'],
  ['“Capek” dalam bahasa Minang berarti...',['Lelah','Marah','Cepat','Malas'],2,'Capek = cepat. Bukan lelah, ya!'],
  ['“Pai” artinya...',['Pulang','Pergi','Makan','Tidur'],1,'Pai = pergi.'],
  ['“Rancak” artinya...',['Bagus atau cantik','Berisik','Panas','Sempit'],0,'Rancak = bagus, cantik, elok.'],
  ['“Dunsanak” artinya...',['Tetangga','Teman sekelas','Saudara atau kerabat','Tamu'],2,'Dunsanak = saudara, kerabat.'],
  ['Seruan “Ndeh!” dipakai saat...',['Kaget atau heran','Mau pamit','Menyapa guru','Memesan makanan'],0,'Ndeh = seruan kaget atau heran, mirip “aduh” atau “astaga”.'],
  ['“Alam takambang jadi guru” maksudnya...',['Alam yang terbentang adalah tempat belajar','Guru harus pandai bercerita','Belajar hanya di sekolah','Alam itu berbahaya'],0,'Belajar dari alam dan lingkungan sekitar.'],
  ['“Adat basandi syarak, syarak basandi Kitabullah” artinya...',['Adat bersendikan syariat, syariat bersendikan Al-Qur’an','Adat tidak boleh berubah','Kitab lebih penting dari guru','Adat berasal dari merantau'],0,'Falsafah dasar adat Minangkabau (ABS-SBK).'],
  ['“Sakali aia gadang, sakali tapian baranjak” menggambarkan...',['Zaman berganti, keadaan pun berubah','Banjir selalu datang','Sungai harus dijaga','Orang tua harus dihormati'],0,'Setiap masa membawa perubahan. Sesuaikan diri dengan zaman.']
];
function gmQuiz(){GM.run={q:shuf(GM_Q.map((_,i)=>i)).slice(0,8),n:0,sc:0,lock:false};gmQuizShow()}
function gmQuizShow(){
  const r=GM.run,q=GM_Q[r.q[r.n]];
  GM.el.innerHTML=`<div class="gm-box">${BAR('<span>Soal '+(r.n+1)+' dari 8</span><span>Benar '+r.sc+'</span>',SND_BTN())}
  <p class="gm-q">${esc(q[0])}</p><div class="gm-opts">${q[1].map((o,i)=>`<button class="gm-opt" data-g="ans" data-i="${i}">${esc(o)}</button>`).join('')}</div><p class="gm-fb" id="gm-fb" aria-live="polite"></p><div id="gm-nx"></div></div>`;
  r.lock=false;
}
function gmAnswer(i){
  const r=GM.run;if(!r||r.lock||!r.q)return;r.lock=true;
  const q=GM_Q[r.q[r.n]],ok=i===q[2];if(ok)r.sc++;sx(ok?'gain':'bad');
  GM.el.querySelectorAll('.gm-opt').forEach((b,k)=>{b.disabled=true;if(k===q[2])b.classList.add('ok');else if(k===i)b.classList.add('no')});
  const good=['Mantap! Urang awak sejati.','Rancak! Betul bana.','Tepat! Lamak bana jawabanmu.'],bad=['Ndeh, belum pas.','Hampir! Coba ingat ya.','Belum tepat, tapi jangan menyerah.'];
  document.getElementById('gm-fb').innerHTML=`<b>${ok?good[rnd(3)]:bad[rnd(3)]}</b> ${esc(q[3])}`;
  document.getElementById('gm-nx').innerHTML=`<button class="btn fill" id="gm-next">${r.n>=7?'Lihat hasil':'Lanjut'}</button>`;
  document.getElementById('gm-next').onclick=()=>{r.n++;if(r.n>=8)gmQuizEnd();else gmQuizShow()};
}
function gmQuizEnd(){
  const r=GM.run,s=r.sc;gmSaveBest('quiz',s);sx(s>=5?'win':'lose');
  const gelar=s>=8?'Datuak Bahasa':s>=6?'Urang Awak Sejati':s>=4?'Perantau Baru':'Calon Urang Awak';
  GM.el.innerHTML=`<div class="gm-box"><div class="gm-end static"><h3>${gelar}</h3><p class="gm-big">${s}/8</p><p>Terbaik: ${gmBest('quiz')} dari 8</p><div class="gm-btns"><button class="btn fill" data-g="quiz">Main lagi</button><button class="btn" data-g="menu">Menu</button></div></div></div>`;
}
