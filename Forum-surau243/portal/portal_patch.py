"""Menyisipkan portal ke tpl_web.html (hasil v6). Dijalankan sekali dari /home/claude/nilai."""
import re, shutil, sys
ROOT='/home/claude/nilai'
shutil.copy(ROOT+'/tpl_web.html',ROOT+'/tpl_web_v6.html')
s=open(ROOT+'/tpl_web.html').read()
def rep(old,new,cnt=1):
    global s
    n=s.count(old)
    if n!=cnt: sys.exit(f'GAGAL: {n} kecocokan (butuh {cnt}) untuk: {old[:80]!r}')
    s=s.replace(old,new)

# A. routing tampilan
rep("function view(){\n  if(S.guide)return guideView();\n  if(!S.who)return entry();",
    "function view(){\n  if(S.guide)return guideView();\n  if(LOGIN())return loginView();\n  if(S.role==='peserta')return pesertaView();\n  if(!S.who)return entry();")
# B. kepala halaman
rep("document.getElementById('outbtn').hidden=!S.who;","document.getElementById('outbtn').hidden=!S.who;chrome();")
rep('<button class="pill" data-a="guide">Guidebook</button>','<button class="pill" id="gbbtn" data-a="guide">Guidebook</button>')
rep('<button class="pill" data-a="help">Cara menilai</button>','<button class="pill" id="hlpbtn" data-a="help">Cara menilai</button>')
rep('<button class="pill" id="outbtn" data-a="logout" hidden>Ganti nama</button>','<button class="pill" id="pinbtn" data-a="chpin" hidden>Ganti PIN</button>\n    <button class="pill" id="outbtn" data-a="logout" hidden>Ganti nama</button>')
# C. entry(): daftar mentor dipakai juga di layar masuk
rep('<span class="prog"><span class="bar"><i style="width:${t.done/t.n*100}%"></i></span><em class="num">${t.done}/${t.n}</em></span></button>`};',
    '${LOGIN()?\'\':`<span class="prog"><span class="bar"><i style="width:${t.done/t.n*100}%"></i></span><em class="num">${t.done}/${t.n}</em></span>`}</button>`};')
rep('<p>Pilih nama Anda, peserta di nagarinya langsung muncul.</p>','<p>${LOGIN()?\'Pilih nama Anda, lalu masukkan PIN dari panitia.\':\'Pilih nama Anda, peserta di nagarinya langsung muncul.\'}</p>')
rep('<div class="allprog"><span>Kemajuan semua nagari</span><span class="bar"><i style="width:${tot?dn/tot*100:0}%"></i></span><em class="num">${dn} dari ${tot} peserta</em></div>',
    '${LOGIN()?\'\':`<div class="allprog"><span>Kemajuan semua nagari</span><span class="bar"><i style="width:${tot?dn/tot*100:0}%"></i></span><em class="num">${dn} dari ${tot} peserta</em></div>`}')
rep('<button class="btn" data-a="pan">Masuk sebagai panitia</button>','${SHARED()?\'\':\'<button class="btn" data-a="pan">Masuk sebagai panitia</button>\'}')
# D. tab mentor
rep("const T=[['absen','Absen'],['nilai','Nilai peserta'],['project','Project'],['hasil','Hasil']];\n  const body={absen:absenTab,nilai:nilaiTab,project:projectTab,hasil:hasilTab}[S.tab](g);",
    "const nrv=SHARED()?g.mentees.reduce((n,m)=>n+nToReview(m.id),0):0;\n  const T=[['absen','Absen'],['nilai','Nilai peserta'],['project','Project'],['hasil','Hasil']].concat(SHARED()?[['wsm','Isian peserta'+(nrv?`<span class=\"nbadge\">${nrv}</span>`:'')],['pkm','Isian proyek']]:[]);\n  const body={absen:absenTab,nilai:nilaiTab,project:projectTab,hasil:hasilTab,wsm:wsMentorTab,pkm:pkMentorTab}[S.tab](g);")
# E. tab panitia
rep("const T=[['ring','Ringkasan'],['semua','Semua peserta'],['sinkron','Sinkron'],['atur','Pengaturan'],['panduan','Panduan']];\n  const body={ring:panRing,semua:panAll,sinkron:panSync,atur:panSet,panduan:panGuide}[S.pan]();",
    "const T=[['ring','Ringkasan'],['semua','Semua peserta']].concat(SHARED()?[['isian','Isian peserta'],['pkall','Proyek nagari'],['akun','Akun dan PIN']]:[]).concat([['sinkron','Sinkron'],['atur','Pengaturan'],['panduan','Panduan']]);\n  const body={ring:panRing,semua:panAll,sinkron:panSync,atur:panSet,panduan:panGuide,isian:panIsian,pkall:panPk,akun:panAkun}[S.pan]();")
rep("case 'ptab':S.pan=b.dataset.k;render();return;","case 'ptab':S.pan=b.dataset.k;S.dpid=null;S.pkd=null;S.po=null;render();return;")
rep("case 'backpan':S.gid=null;render();return;","case 'backpan':S.gid=null;S.dpid=null;S.po=null;render();return;")
rep("case 'tab':S.tab=b.dataset.k;render();return;","case 'tab':S.tab=b.dataset.k;S.po=null;if(S.tab!=='wsm')S.dpid=null;render();return;")
# F. klik
rep("  if(a==='closemodal'){if(e.target===b||b.tagName==='BUTTON')modal('');return}\n  switch(a){",
    "  if(a==='closemodal'){if(e.target===b||b.tagName==='BUTTON')modal('');return}\n  if(portalClick(e,b))return;\n  switch(a){")
rep("case 'pick':pick(+b.dataset.g);return;","case 'pick':{if(LOGIN()){const g0=GBY[+b.dataset.g];askPin('mentor','g'+g0.id,g0.mentor,'Nagari '+g0.id+' '+g0.name);return}pick(+b.dataset.g);return}")
rep("case 'logout':S.who=null;S.gid=null;ls('sls_who',null);render();return;","case 'logout':if(SHARED()){doLogout();return}S.who=null;S.gid=null;ls('sls_who',null);render();return;")
# G. label sinkron
rep("if(S.mode==='shared')setStat('Terhubung, tersimpan bersama','ok');","if(S.mode==='shared')setStat(S.stx?S.stx[0]:'Terhubung, tersimpan bersama',S.stx?S.stx[1]:'ok');")
# H. animasi masuk tampilan
rep("const key=[S.who,S.gid,S.tab,S.pan,S.mode,S.seg,S.guide,S.gch].join('|');","const key=[S.who,S.gid,S.tab,S.pan,S.mode,S.seg,S.guide,S.gch,S.lg,S.pt,S.role,S.dpid,S.pkd].join('|');")
# I. panduan Si Gonjong
rep("function helpFor(){\n","function helpFor(){\n  const ph=portalHelp();if(ph)return ph;\n")
# J. ekspor Excel: gaya dipisah agar bisa dipakai banyak lembar
i=s.index("  const ns='xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\"';")
j=s.index("</styleSheet>`;",i)+len("</styleSheet>`;")
blok=s[i:j]
s=s[:i]+"  const ns=XNS;const styles=xlStyles();"+s[j:]
nxl="""const XNS='xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
function xlStyles(){
"""+blok+"""
  return styles;
}
function xlsxN(defs){
  const ns=XNS,styles=xlStyles(),W='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const ov=defs.map((d,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('');
  const rels=defs.map((d,i)=>`<Relationship Id="rId${i+1}" Type="${W}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')+`<Relationship Id="rId${defs.length+1}" Type="${W}/styles" Target="styles.xml"/>`;
  const sh=defs.map((d,i)=>`<sheet name="${xlEsc(d.n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('');
  const dn=defs.map((d,i)=>d.filter?`<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${d.n}'!$A$1:$${xlCol(d.rows[0].length-1)}$${d.rows.length}</definedName>`:'').join('');
  const files=[
    ['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+ov+'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
    ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+W+'/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook ${ns} xmlns:r="${W}"><bookViews><workbookView activeTab="0"/></bookViews><sheets>${sh}</sheets>${dn?'<definedNames>'+dn+'</definedNames>':''}</workbook>`],
    ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rels+'</Relationships>'],
    ['xl/styles.xml',styles]].concat(defs.map((d,i)=>[`xl/worksheets/sheet${i+1}.xml`,xlSheet(d.rows,{sel:i===0,filter:d.filter,freeze:d.freeze,w:d.w,st:d.st})]));
  return zipStore(files);
}
"""
rep("function xlsxBlob(){",nxl+"function xlsxBlob(){")
rep("      else if(typeof v==='number'&&isFinite(v))x+=`<c r=\"${ref}\" s=\"${st}\"><v>${v}</v></c>`;",
    "      else if(typeof v==='number'&&isFinite(v))x+=`<c r=\"${ref}\" s=\"${st}\"><v>${v}</v></c>`;\n      else if(v&&typeof v==='object'&&v.f)x+=`<c r=\"${ref}\" s=\"${st}\" t=\"str\"><f>${xlEsc(v.f)}</f><v>${xlEsc(v.v||'')}</v></c>`;")
# K. fungsi pembantu kepala + boot baru
rep("/* ---------- mulai ---------- */","""function chrome(){
  const per=S.role==='peserta',el=id=>document.getElementById(id);
  if(el('gbbtn'))el('gbbtn').hidden=per;if(el('hlpbtn'))el('hlpbtn').hidden=per||LOGIN();
  if(el('pinbtn'))el('pinbtn').hidden=!(SHARED()&&S.auth);
  if(el('outbtn'))el('outbtn').textContent=SHARED()?'Keluar':'Ganti nama';
}
/*__PJS__*/
/* ---------- mulai ---------- */""")
i=s.index("(async function boot(){")
j=s.index("})();",i)+len("})();")
s=s[:i]+"""(async function boot(){
  render();
  if(window.SLS_API){
    S.mode='shared';
    const a=authLoad();
    if(a){authSet(a);startDB()}
    render();return;
  }
  try{
    const c=window.claude;
    if(c&&c.use){
      const db=await Promise.race([c.use('db'),new Promise(r=>setTimeout(()=>r(null),10000))]);
      if(db){S.db=db;S.mode='shared';subscribe()}
    }
  }catch(e){}
  if(!S.db){S.mode='local';loadLocal()}
  const g=parseInt(ls('sls_who')||'0');if(g&&GBY[g]&&S.mode!=='demo'){S.who=GBY[g].mentor;S.gid=g}
  render();
})();"""+s[j:]
# L. CSS
rep("</style>","/*__PCSS__*/\n</style>")
rep("<script src=\"config.js\"></script>","<script src=\"config.js\"></script>")
open(ROOT+'/tpl_web.html','w').write(s)
print('ok',len(s))
