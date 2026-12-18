s=open('tpl_web.html').read()
def rep(a,b):
    global s
    assert a in s,"MISSING "+a[:70]; s=s.replace(a,b,1)
# --- state
rep("const S={who:null,","S_EXTRA_MARK\nconst S={who:null,")
rep("S_EXTRA_MARK\n","")
i=s.index("const S={who:null,");j=s.index("\n",s.index("};",i)) if False else None
# tambahkan state baru tepat setelah deklarasi S: cari akhir pernyataan
end=s.index("\n",s.index("db:null,mode:'connecting'",i))
# cari penutup objek S (baris berikutnya yang berakhir dengan "};")
k=s.index("};",i)+2
s=s[:k]+"\nS.seg='P';S.lim={P:6,L:6};S.fresh=null;S.fl=25;S.flk='';"+s[k:]
# --- landing
old_start=s.index("function entry(){");old_end=s.index("\n}\n",old_start)+3
new_entry='''function entry(){
  const q=S.q.toLowerCase();
  const match=g=>!q||g.mentor.toLowerCase().includes(q)||g.name.toLowerCase().includes(q);
  const card=(g,i,fr)=>{const t=gstat(g);return `<button class="mcard${t.done===t.n?' full':''}${fr?' fresh':''}" ${fr?`style="--j:${i-S.fresh}"`:''} data-a="pick" data-g="${g.id}"><b>${esc(g.mentor)}</b><span>Nagari ${g.id} · ${esc(g.name)}</span><span class="prog"><span class="bar"><i style="width:${t.done/t.n*100}%"></i></span><em class="num">${t.done}/${t.n}</em></span></button>`};
  const P=D.groups.filter(g=>g.jk==='P'),L=D.groups.filter(g=>g.jk==='L');
  const img=document.querySelector('.foot img');
  let tot=0,dn=0;D.groups.forEach(g=>{const t=gstat(g);tot+=t.n;dn+=t.done});
  let body;
  if(q){
    const one=(gs,nm)=>{const r=gs.filter(match);return r.length?`<h3 class="sec-t">${nm}</h3><div class="mgrid">${r.map((g,i)=>card(g,i,false)).join('')}</div>`:''};
    body=(one(P,'Nagari Puti')+one(L,'Nagari Tuan'))||'<p class="hint">Tidak ada nama yang cocok.</p>';
  }else{
    const cur=S.seg==='L'?L:P,lim=S.lim[S.seg],sh=cur.slice(0,lim),left=cur.length-sh.length;
    body=`<div class="seg" role="tablist"><button role="tab" aria-selected="${S.seg==='P'}" class="${S.seg==='P'?'on':''}" data-a="seg" data-v="P">Nagari Puti<em>${P.length}</em></button><button role="tab" aria-selected="${S.seg==='L'}" class="${S.seg==='L'?'on':''}" data-a="seg" data-v="L">Nagari Tuan<em>${L.length}</em></button></div>
    <div class="mgrid">${sh.map((g,i)=>card(g,i,S.fresh!=null&&i>=S.fresh)).join('')}</div>
    ${left>0?`<button class="btn more" data-a="more">Tampilkan ${Math.min(6,left)} nagari lagi <span class="num">(sisa ${left})</span></button>`:''}`;
  }
  return `<section class="hero">${img?`<img class="hero-img" src="${img.src}" alt="">`:''}<h2>Salamaik datang, Uda dan Uni Mentor</h2>
  <p>Pilih nama Anda, peserta di nagarinya langsung muncul.</p>
  <div class="search"><input id="q" type="text" placeholder="Cari nama mentor atau nagari" value="${esc(S.q)}" aria-label="Cari mentor"></div><div style="clear:both"></div></section>
  <div class="allprog"><span>Kemajuan semua nagari</span><span class="bar"><i style="width:${tot?dn/tot*100:0}%"></i></span><em class="num">${dn} dari ${tot} peserta</em></div>
  ${body}
  <div class="foot-links">${/[?&]demo\\b/.test(location.search)?'<button class="btn gold" data-a="demo">Mode contoh (data rekaan)</button>':''}<button class="btn" data-a="pan">Masuk sebagai panitia</button></div>`;
}
'''
s=s[:old_start]+new_entry+s[old_end:]
# --- aksi
rep("    case 'pick':pick(+b.dataset.g);return;","    case 'pick':pick(+b.dataset.g);return;\n    case 'seg':S.seg=b.dataset.v;S.fresh=null;render();return;\n    case 'more':{S.fresh=S.lim[S.seg];S.lim[S.seg]+=6;render();S.fresh=null;return}\n    case 'morerows':S.fl+=25;render();return;")
# --- panitia: semua peserta bertahap
rep("  if(S.sort==='skor')it=[...it].sort((a,b)=>b.c.total-a.c.total);\n  return `<div class=\"search\"><input id=\"fq\"","  if(S.sort==='skor')it=[...it].sort((a,b)=>b.c.total-a.c.total);\n  const fk=[S.fg,S.ff,S.fq,S.sort].join('|');if(S.flk!==fk){S.flk=fk;S.fl=25}\n  const total=it.length;it=it.slice(0,S.fl);\n  return `<div class=\"search\"><input id=\"fq\"")
rep("<p class=\"hint\">${it.length} peserta ditampilkan.</p>${resTable(it,true)}`;","<p class=\"hint\">Menampilkan ${it.length} dari ${total} peserta.</p>${resTable(it,true)}${total>it.length?`<button class=\"btn more\" data-a=\"morerows\">Tampilkan ${Math.min(25,total-it.length)} peserta lagi</button>`:''}`;")
# --- kunci animasi
rep("const key=[S.who,S.gid,S.tab,S.pan,S.mode].join('|');","const key=[S.who,S.gid,S.tab,S.pan,S.mode,S.seg].join('|');")
# --- css
css='''
.seg{display:flex;gap:6px;background:var(--krem);border:2px solid var(--garis);border-radius:99px;padding:4px;margin:12px 0 14px}
.seg button{flex:1;padding:10px 12px;border-radius:99px;font:800 1rem var(--display);color:var(--abu);transition:background .25s,color .25s,box-shadow .25s}
.seg button.on{background:linear-gradient(var(--merah2),var(--merah));color:#fff;box-shadow:0 5px 12px rgba(142,18,25,.3)}
.seg em{font-style:normal;margin-left:8px;background:var(--emas);color:var(--merah);border-radius:99px;padding:1px 9px;font-size:.82rem}
.allprog{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-weight:700;color:var(--abu);font-size:.92rem;margin-top:4px}
.allprog .bar{flex:1;min-width:120px;margin:0;height:9px}.allprog em{font-style:normal;color:var(--merah);font-weight:800}
.more{display:block;margin:16px auto 4px;padding:11px 22px;border-style:dashed}
.mcard.full{border-color:var(--emas);background:linear-gradient(#fffdf8,#fff3cf)}
.mcard.full b::after{content:"Salasai";margin-left:8px;font:800 .68rem var(--display);background:var(--emas);color:var(--merah);border-radius:99px;padding:2px 8px;vertical-align:middle}
.fresh{animation:fx-rise .5s both cubic-bezier(.2,.8,.3,1);animation-delay:calc(var(--j,0)*70ms)}
@media (min-width:561px){.mas{width:104px}}
'''
rep("@media print{.mas,#fx,#intro{display:none!important}}",css+"@media print{.mas,#fx,#intro{display:none!important}}")
open('tpl_web.html','w').write(s)
