# Menyusun data dzikir dan Al-Kahfi dari paket sumber terbuka. Teks Arab/terjemah TIDAK diketik manual.
import json, re, os
Q='/tmp/q/node_modules/'
OUT='/home/claude/nilai/web/data/'
def rep(note):
    m=re.search(r'(\d+)\s*x',note or '')
    return int(m.group(1)) if m else 1
# sumber memakai U+065E untuk dammatan terbuka; huruf itu tidak ada di font Amiri Quran, gantinya U+08F1 (open dammatan)
fixar=lambda t:t.replace('\u065e','\u08f1')
def conv(x):
    return {'t':x['title'],'ar':fixar(x['arabic']),'lt':x['latin'],'id':x['translation'],'src':x.get('source',''),'fw':x.get('fawaid',''),'n':x.get('notes',''),'r':rep(x.get('notes'))}
dz={'hadits':{},'matsurat':{}}
for w,f in (('pagi','morning'),('petang','evening')):
    d=json.load(open(Q+'@guidelightid/doa/dist/data/%s-dhikr.id.json'%f))
    dz['hadits'][w]=[conv(x) for x in d]
sys_=json.load(open(Q+'@guidelightid/almatsurat/dist/data/sugro-pagi.json'))
def flat(x):
    if x.get('type')=='parent':
        v=x['data']
        ar=' '.join(i['arabic'] for i in v)
        lt=' '.join(i['latin'] for i in v)
        idn=' '.join('(%d) %s'%(k+1,i['translation']) for k,i in enumerate(v))
        title=x['title']+(' – '+x['translation'] if x.get('translation') else '')
    else:
        ar,lt,idn,title=x['arabic'],x['latin'],x['translation'],x['title']
    return {'t':title,'ar':fixar(ar),'lt':lt,'id':idn,'src':'','fw':'','n':'','r':int(x.get('repeat') or 1)}
for w in ('pagi','petang'):
    d=json.load(open(Q+'@guidelightid/almatsurat/dist/data/sugro-%s.json'%w))
    dz['matsurat'][w]=[flat(x) for x in d['data']]
json.dump(dz,open(OUT+'dzikir.json','w'),ensure_ascii=False,separators=(',',':'))
# Al-Kahfi
qid=json.load(open(Q+'quran-json/dist/quran_id.json'))
qtr=json.load(open(Q+'quran-json/dist/quran_transliteration.json'))
a=[c for c in qid if c['id']==18][0]; b=[c for c in qtr if c['id']==18][0]
assert a['total_verses']==110==len(a['verses'])==len(b['verses'])
def bersih(t):
    # penanda catatan kaki sumber berbentuk 'NNN)' disisipkan di teks; hapus angka, dan hapus ')' hanya bila kurung jadi tak seimbang
    if not re.search(r'(?<=[^\d\s(])\d{3}\)',t): return t
    A=re.sub(r'(?<=[^\d\s(])\d{3}\)','',t)
    B=re.sub(r'(?<=[^\d\s(])\d{3}','',t)
    bal=lambda z:z.count('(')-z.count(')')
    r=A if bal(A)==0 else B if bal(B)==0 else A
    r=r.replace(',)',')').replace('.)',').' if False else '.)').replace('  ',' ')
    return r
v=[]
for x,y in zip(a['verses'],b['verses']):
    assert x['id']==y['id'] and x['text']==y['text'], x['id']
    v.append({'n':x['id'],'ar':fixar(x['text']),'lt':y['transliteration'],'id':bersih(x['translation'])})
json.dump({'nama':'Al-Kahf','arab':a['name'],'arti':a['translation'],'v':v},open(OUT+'alkahfi.json','w'),ensure_ascii=False,separators=(',',':'))
for f in ('dzikir.json','alkahfi.json'): print(f,os.path.getsize(OUT+f)//1024,'KB')
print({k:{w:len(x) for w,x in d.items()} for k,d in dz.items()})
