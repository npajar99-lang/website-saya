/* ================= v14: tiga permainan baru (Jalan Rantau, Tebak Petunjuk, Bekal Rantau) ================= */
GM_GAMES.splice(4,0,
  ['rantau','Jalan Rantau','Bawa perantau dari kampuang ke rantau. Geser menghindari lubang dan sapi, ambil bekal.',()=>gmBest('rantau')?(gmBest('rantau')/10).toFixed(1).replace('.',',')+' km':'belum ada',gmRantau],
  ['gambar','Tebak Petunjuk','Tebak makanan, tempat, dan budaya Minang dari tiga petunjuk. 12 detik tiap soal.',()=>gmBest('gambar')?gmBest('gambar')+' dari 10':'belum ada',gmGambar],
  ['bekal','Bekal Rantau','Tasmu cuma muat 6 barang. Pilih bekal terbaik untuk merantau.',()=>gmBest('bekal')?gmBest('bekal')+' dari 14 poin':'belum ada',gmBekal]
);

/* ---------- Jalan Rantau: pelari 3 jalur ---------- */
const RT_STAGE=[[0,'Kampuang halaman'],[1.5,'Simpang jalan'],[4,'Kota Padang'],[7,'Teluk Bayur'],[10,'Tanah rantau']];
function gmRantau(){
  GM.el.innerHTML=`<div class="gm-box wide">${BAR('<span id="rt-s">0,0 km</span><span id="rt-l">Nyawa 3</span><span id="rt-b">Bekal 0</span>',SND_BTN())}
  <canvas id="gm-cv" class="rt-cv" aria-label="Jalan menuju rantau" tabindex="0"></canvas>
  <p class="gm-fb" id="rt-m" aria-live="polite">Ketuk sisi kiri atau kanan layar, usap, atau pakai tombol panah.</p>
  <div class="mk-btns"><button class="mk-eat" id="rt-l-btn" aria-label="Geser kiri">Kiri</button><button class="mk-eat" id="rt-r-btn" aria-label="Geser kanan">Kanan</button></div></div>`;
  const cv=document.getElementById('gm-cv'),box=cv.parentElement,W=Math.min(box.clientWidth-8,380),H=Math.round(Math.min(W*1.15,Math.max(260,window.innerHeight*.5))),dpr=Math.min(window.devicePixelRatio||1,2);
  cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';const c=cv.getContext('2d');c.scale(dpr,dpr);
  const LW=W/3,PY=H-70;
  const st={lane:1,x:W/2,dist:0,spd:150,items:[],nxt:.8,lives:3,inv:0,bk:0,shake:0,last:performance.now(),done:false,stage:0,sx0:0,flash:0,t:0};
  GM.run=st;GM.bgm=true;sxBgmOn();
  const move=d=>{if(st.done)return;const n=Math.max(0,Math.min(2,st.lane+d));if(n!==st.lane){st.lane=n;sx('step')}};
  st.onkey=e=>{if(e.key==='ArrowLeft'||e.key==='a'){move(-1);return true}if(e.key==='ArrowRight'||e.key==='d'){move(1);return true}return false};
  document.getElementById('rt-l-btn').addEventListener('pointerdown',e=>{e.preventDefault();move(-1)});
  document.getElementById('rt-r-btn').addEventListener('pointerdown',e=>{e.preventDefault();move(1)});
  cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();st.sx0=e.clientX;st.sy=e.clientY;st.tap=(e.clientX-r.left)<r.width/2?-1:1});
  cv.addEventListener('pointerup',e=>{const dx=e.clientX-st.sx0;if(Math.abs(dx)>28)move(dx>0?1:-1);else move(st.tap||0)});
  const hud=()=>{document.getElementById('rt-s').textContent=(st.dist/1000).toFixed(1).replace('.',',')+' km';document.getElementById('rt-l').textContent='Nyawa '+Math.max(0,st.lives);document.getElementById('rt-b').textContent='Bekal '+st.bk};
  const spawn=()=>{
    const n=Math.random()<.35?2:1,lanes=shuf([0,1,2]).slice(0,n);
    lanes.forEach((l,i)=>{const r=Math.random();st.items.push({l,y:-30-i*10,k:r<.3?'bekal':r<.6?'lubang':r<.8?'sapi':'batu'})});
    if(n===2&&!st.items.slice(-2).some(x=>x.k==='bekal')&&Math.random()<.5){const free=[0,1,2].find(l=>!lanes.includes(l));st.items.push({l:free,y:-30,k:'bekal'})}
  };
  const rr=(x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
  function drawItem(k,x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=3;c.lineJoin='round';
    if(k==='bekal'){rr(-19,-15,38,30,9);c.fillStyle='#f5d77a';c.fill();c.strokeStyle='#8e1219';c.stroke();c.fillStyle='#8e1219';c.font='800 12px system-ui,sans-serif';c.fillText('Bekal',0,1)}
    else if(k==='lubang'){c.beginPath();c.ellipse(0,0,25,14,0,0,7);c.fillStyle='#141417';c.fill();c.strokeStyle='#2e2e33';c.stroke()}
    else if(k==='sapi'){c.strokeStyle='#d9c38a';c.lineWidth=5;c.beginPath();c.moveTo(-14,-12);c.quadraticCurveTo(-24,-18,-20,-28);c.moveTo(14,-12);c.quadraticCurveTo(24,-18,20,-28);c.stroke();c.lineWidth=3;rr(-20,-14,40,30,11);c.fillStyle='#f4efe6';c.fill();c.strokeStyle='#5a3b22';c.stroke();c.fillStyle='#3b2a1d';rr(-13,-8,11,9,3);c.fill();rr(4,2,10,10,3);c.fill();c.fillStyle='#e9a7a7';rr(-9,6,18,9,4);c.fill()}
    else{c.beginPath();c.moveTo(-22,12);c.lineTo(-15,-9);c.lineTo(1,-17);c.lineTo(18,-9);c.lineTo(24,12);c.closePath();c.fillStyle='#8c8c93';c.fill();c.strokeStyle='#4d4d54';c.stroke()}
    c.restore();
  }
  function drawPlayer(x,y){
    c.save();c.translate(x,y);c.lineWidth=3;c.lineJoin='round';
    rr(-26,-6,13,26,6);c.fillStyle='#f4b928';c.fill();c.strokeStyle='#8a5b00';c.stroke();
    rr(-15,-8,30,34,11);c.fillStyle='#8e1219';c.fill();c.strokeStyle='#5c0a10';c.stroke();
    c.beginPath();c.arc(0,-17,11,0,7);c.fillStyle='#f0c9a0';c.fill();c.strokeStyle='#8a5b3a';c.stroke();
    c.beginPath();c.arc(0,-19,11,Math.PI,0);c.fillStyle='#3a1f10';c.fill();
    c.restore();
  }
  function stageName(){let s=RT_STAGE[0][1];RT_STAGE.forEach(z=>{if(st.dist/1000>=z[0])s=z[1]});return s}
  function finish(win){
    st.done=true;sxBgmOff();GM.bgm=false;const v=Math.round(st.dist/100);gmSaveBest('rantau',v);sx(win?'win':'lose');
    gmEnd('rantau',win?'Sampai di rantau! Barakah bana.':'Perjalanan terhenti',(st.dist/1000).toFixed(1).replace('.',',')+' km',(win?'Kamu tiba dengan selamat dan '+st.bk+' bekal. ':'Berhenti di '+stageName()+' dengan '+st.bk+' bekal. ')+'Terbaik: '+(gmBest('rantau')/10).toFixed(1).replace('.',',')+' km','rantau');
  }
  function frame(now){
    const dt=Math.min((now-st.last)/1000,.05);st.last=now;
    if(!st.done){
      st.t+=dt;st.spd=150+Math.min(260,st.dist/22);st.dist+=st.spd*dt*.9;st.inv=Math.max(0,st.inv-dt);st.flash=Math.max(0,st.flash-dt);
      st.nxt-=dt;if(st.nxt<=0){spawn();st.nxt=Math.max(.45,1.15-st.dist/9000)*(.8+Math.random()*.5)}
      st.x+=(LW*(st.lane+.5)-st.x)*Math.min(1,dt*14);
      st.items.forEach(it=>it.y+=st.spd*dt*1.25);
      st.items=st.items.filter(it=>{
        if(it.y>H+30)return false;
        if(Math.abs(it.y-PY)<30&&it.l===st.lane){
          if(it.k==='bekal'){st.bk++;sx('gain');return false}
          if(st.inv<=0){st.lives--;st.inv=1.4;st.shake=.3;st.flash=.3;sx('bad');if(navigator.vibrate)try{navigator.vibrate(60)}catch(_){}}
          return false;
        }
        return true;
      });
      const sn=stageName();if(sn!==st.stageN){if(st.stageN){document.getElementById('rt-m').textContent='Melewati '+sn+'...';sx('good')}st.stageN=sn}
      hud();
      if(st.lives<=0)finish(false);else if(st.dist>=12000)finish(true);
    }
    draw();
    if(!st.done)GM.raf=requestAnimationFrame(frame);
  }
  function draw(){
    c.save();if(st.shake>0){st.shake-=.016;c.translate((Math.random()-.5)*6,(Math.random()-.5)*6)}
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffe9b8');g.addColorStop(.35,'#bfe3a8');g.addColorStop(1,'#6d8f4a');c.fillStyle=g;c.fillRect(-10,-10,W+20,H+20);
    // gonjong di cakrawala bergerak pelan
    c.fillStyle='rgba(120,70,30,.35)';const off=(st.dist*.03)%160;for(let x=-160+off;x<W+160;x+=160){c.beginPath();c.moveTo(x,H*.28);c.lineTo(x+22,H*.1);c.lineTo(x+40,H*.28);c.lineTo(x+60,H*.12);c.lineTo(x+80,H*.28);c.closePath();c.fill()}
    // jalan
    c.fillStyle='#4a4a4f';c.fillRect(0,H*.3,W,H);
    c.strokeStyle='#f5d77a';c.lineWidth=3;c.setLineDash([22,18]);c.lineDashOffset=-(st.dist*1.1)%40;
    [1,2].forEach(i=>{c.beginPath();c.moveTo(LW*i,H*.3);c.lineTo(LW*i,H);c.stroke()});c.setLineDash([]);
    c.textAlign='center';c.textBaseline='middle';
    st.items.forEach(it=>{const sc=.7+Math.min(1,it.y/H)*.5;drawItem(it.k,LW*(it.l+.5),it.y,sc)});
    if(!(st.inv>0&&Math.floor(st.t*14)%2))drawPlayer(st.x,PY);
    c.fillStyle='rgba(0,0,0,.45)';c.fillRect(0,0,W,24);c.fillStyle='#fff';c.font='600 13px system-ui,sans-serif';c.fillText(stageName(),W/2,12);
    if(st.flash>0){c.fillStyle='rgba(200,0,0,'+st.flash+')';c.fillRect(0,0,W,H)}
    c.restore();
  }
  GM.raf=requestAnimationFrame(t=>{st.last=t;frame(t)});
}

/* ---------- Tebak Petunjuk ---------- */
const GM_TG=[
  ['Daging sapi, cabai, santan kelapa',['Rendang','Soto','Gulai ikan','Sate'],0,'Rendang dimasak lama dengan santan dan rempah sampai kering dan gelap.'],
  ['Rumah besar, tanduk kerbau, perbukitan',['Rumah Gadang','Rumah Joglo','Honai','Rumah Panggung Bugis'],0,'Atap rumah gadang melengkung seperti tanduk kerbau, disebut gonjong.'],
  ['Jam besar, bangunan tua, dataran tinggi',['Jam Gadang','Monas','Tugu Khatulistiwa','Menara Syahbandar'],0,'Jam Gadang berdiri di pusat kota Bukittinggi.'],
  ['Danau, ikan kecil, perahu',['Danau Singkarak','Danau Toba','Danau Kerinci','Danau Poso'],0,'Ikan bilih khas Danau Singkarak dan kerap jadi buah tangan.'],
  ['Tusukan daging, bara api, kuah kental',['Sate Padang','Sate Madura','Sate Lilit','Sate Ayam Ponorogo'],0,'Sate Padang disiram kuah kental berbumbu rempah.'],
  ['Sapi, berlari, sawah berlumpur',['Pacu Jawi','Kerapan Sapi','Karapan Kerbau','Mappalili'],0,'Pacu Jawi: sapi berlari di sawah berlumpur, tradisi di Tanah Datar.'],
  ['Benang, kilau emas, kain adat',['Songket','Batik','Tenun Ikat','Ulos'],0,'Songket Minang bersulam benang emas atau perak, termasyhur dari Pandai Sikek.'],
  ['Gunung api, puncak berkabut, awan',['Gunung Marapi','Gunung Bromo','Gunung Rinjani','Gunung Sinabung'],0,'Marapi, gunung api yang menjulang di dekat Bukittinggi dan Batusangkar.'],
  ['Tas ransel, kendaraan, kota di malam hari',['Merantau','Mudik','Piknik','Transmigrasi'],0,'Merantau: pergi mencari ilmu dan penghidupan, lalu pulang membawa manfaat.'],
  ['Tempat ibadah, kitab, malam hari',['Surau','Pasar','Lapau','Balai kota'],0,'Surau, tempat ibadah dan belajar anak Minang sejak dulu.'],
  ['Kopi, bercerita, bangku kayu',['Lapau','Surau','Sawah','Nagari'],0,'Lapau: warung tempat ngopi dan bertukar kabar.'],
  ['Bambu, beras ketan, bara api',['Lamang','Lemper','Lontong','Ketupat'],0,'Lamang: ketan dalam bambu, dibakar, lazim disantap bersama tapai.'],
  ['Pakaian latihan, jurus, halaman terbuka',['Silek (silat Minang)','Karate','Capoeira','Pencak Dor'],0,'Silek adalah seni bela diri Minang yang dipelajari di surau.'],
  ['Nasi, cabai, ikan, sendok',['Nasi Padang','Nasi Liwet','Nasi Kuning','Nasi Uduk'],0,'Nasi Padang disajikan dengan banyak lauk dalam piring kecil.'],
  ['Pantai, matahari terbenam, ombak',['Pantai Padang','Pantai Kuta','Pantai Losari','Pantai Sanur'],0,'Pantai Padang ramai saat sore, sambil menunggu matahari terbenam.']
];
function gmGambar(){
  const qs=shuf(GM_TG.map((_,i)=>i)).slice(0,10),r={q:qs,n:0,sc:0,lock:false,left:12,tm:0};GM.run=r;show();
  function show(){
    const q=GM_TG[r.q[r.n]],order=shuf([0,1,2,3]);r.order=order;r.lock=false;r.left=12;
    GM.el.innerHTML=`<div class="gm-box">${BAR('<span>Soal '+(r.n+1)+' dari 10</span><span>Benar '+r.sc+'</span>',SND_BTN())}
    <div class="tg-time"><i id="tg-bar"></i></div><p class="tg-pic"><small>Petunjuk</small>${esc(q[0])}</p><p class="gm-q">Apakah itu?</p>
    <div class="gm-opts">${order.map((o,i)=>`<button class="gm-opt" data-i="${i}">${esc(q[1][o])}</button>`).join('')}</div><p class="gm-fb" id="tg-fb" aria-live="polite"></p><div id="tg-nx" class="gm-btns"></div></div>`;
    GM.el.querySelectorAll('.gm-opt').forEach(b=>b.addEventListener('click',()=>ans(Number(b.dataset.i))));
    clearInterval(r.tm);r.tm=setInterval(()=>{r.left-=.1;const bar=document.getElementById('tg-bar');if(bar)bar.style.width=Math.max(0,r.left/12*100)+'%';if(r.left<=0){clearInterval(r.tm);ans(-1)}},100);GM.ivs.push(r.tm);
  }
  function ans(i){
    if(r.lock)return;r.lock=true;clearInterval(r.tm);
    const q=GM_TG[r.q[r.n]],okIdx=r.order.indexOf(q[2]),ok=i===okIdx;if(ok)r.sc++;sx(ok?'gain':'bad');
    GM.el.querySelectorAll('.gm-opt').forEach((b,k)=>{b.disabled=true;if(k===okIdx)b.classList.add('ok');else if(k===i)b.classList.add('no')});
    document.getElementById('tg-fb').innerHTML=`<b>${i<0?'Waktu habis.':ok?'Betul!':'Belum tepat.'}</b> ${esc(q[3])}`;
    document.getElementById('tg-nx').innerHTML=`<button class="btn fill" id="tg-next">${r.n>=9?'Lihat hasil':'Lanjut'}</button>`;
    document.getElementById('tg-next').onclick=()=>{r.n++;if(r.n>=10)end();else show()};
  }
  function end(){
    const s=r.sc;gmSaveBest('gambar',s);sx(s>=6?'win':'lose');
    const gelar=s>=9?'Pengamat Jeli':s>=7?'Tajam Pandang':s>=4?'Mulai Terbiasa':'Perlu Jalan-Jalan Lagi';
    GM.el.innerHTML=`<div class="gm-box"><div class="gm-end static"><h3>${gelar}</h3><p class="gm-big">${s}/10</p><p>Terbaik: ${gmBest('gambar')} dari 10</p><div class="gm-btns"><button class="btn fill" data-g="gambar">Main lagi</button><button class="btn" data-g="menu">Menu</button></div></div></div>`;
  }
}

/* ---------- Bekal Rantau ---------- */
const GM_BK=[
  ['','Sajadah dan sarung',3,'Sholat tetap terjaga di mana pun berada.'],
  ['','Al-Qur’an kecil',3,'Teman paling setia di perantauan.'],
  ['','Rendang kering',2,'Awet berhari-hari dan obat rindu kampuang.'],
  ['','Surat dan foto dari Mandeh',2,'Penguat hati saat sepi.'],
  ['','Obat pribadi dan P3K',2,'Sehat itu modal pertama.'],
  ['','Uang saku secukupnya',2,'Cukup untuk bulan pertama, bukan berlebihan.'],
  ['','Buku catatan dan pena',2,'Mencatat ilmu dan rencana.'],
  ['','Camilan secukupnya',1,'Boleh, tapi jangan memenuhi tas.'],
  ['','Charger dan power bank',1,'Berguna agar tetap bisa mengabari keluarga.'],
  ['','Sepatu kuat',1,'Banyak berjalan di tanah rantau.'],
  ['','Konsol game besar',0,'Menyenangkan, tetapi bukan kebutuhan awal.'],
  ['','Kasur lipat besar',-1,'Berat dan memakan tempat.']
];
function gmBekal(){
  const st={pick:[],ok:false};GM.run=st;paint();
  function paint(){
    GM.el.innerHTML=`<div class="gm-box">${BAR('<span id="bk-n">Terpilih '+st.pick.length+' dari 6</span>',SND_BTN())}
    <p class="gm-q">Besok kamu berangkat merantau. Tasmu muat 6 barang saja.</p>
    <div class="bk-grid">${GM_BK.map((b,i)=>`<button class="bk-it ${st.pick.includes(i)?'on':''}" data-i="${i}" ${st.ok?'disabled':''} aria-pressed="${st.pick.includes(i)}"><b>${esc(b[1])}</b>${st.ok?`<small>${b[2]>0?'+':''}${b[2]} poin. ${esc(b[3])}</small>`:''}</button>`).join('')}</div>
    ${st.ok?'':`<div class="gm-btns"><button class="btn fill" id="bk-go" ${st.pick.length===6?'':'disabled'}>Berangkat</button></div>`}<div id="bk-res"></div></div>`;
    GM.el.querySelectorAll('.bk-it').forEach(b=>b.addEventListener('click',()=>{
      if(st.ok)return;const i=Number(b.dataset.i),k=st.pick.indexOf(i);
      if(k>=0){st.pick.splice(k,1);sx('flip')}else if(st.pick.length<6){st.pick.push(i);sx('tap')}else{sx('bad');return}
      paint();
    }));
    const go=document.getElementById('bk-go');if(go)go.addEventListener('click',()=>{
      const s=st.pick.reduce((a,i)=>a+GM_BK[i][2],0);st.ok=true;st.score=s;gmSaveBest('bekal',s);sx(s>=11?'win':'lose');paint();
      const gelar=s>=13?'Perantau Siap':s>=10?'Bekal Mantap':s>=7?'Lumayan Siap':'Cek Lagi Tasmu';
      document.getElementById('bk-res').innerHTML=`<div class="gm-end static"><h3>${gelar}</h3><p class="gm-big">${s} poin</p><p>Terbaik: ${gmBest('bekal')} dari 14 poin. Poin barang terlihat di kartu di atas.</p><div class="gm-btns"><button class="btn fill" data-g="bekal">Main lagi</button><button class="btn" data-g="menu">Menu</button></div></div>`;
    });
  }
}
