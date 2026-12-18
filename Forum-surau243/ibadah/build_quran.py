# Membuat data mushaf lengkap: web/data/q/NNN.json (per surah) dan web/data/quran_idx.json.
# Teks Arab, terjemah Indonesia, dan transliterasi dibaca dari paket quran-json 3.1.2, tidak diketik manual.
import json,re,os
Q='/tmp/q/node_modules/quran-json/dist/chapters/id/%d.json'
OUT='/home/claude/nilai/web/data/'
os.makedirs(OUT+'q',exist_ok=True)
MARK=re.compile(r'(?<![\d(:/])(\s?)(\d{1,3})\)')
def bersih(t):
    # penanda catatan kaki sumber berbentuk 'NN)' (nomor berlanjut di seluruh mushaf) disisipkan di teks terjemah.
    # Dihapus angkanya. Tanda ')' dipertahankan hanya bila masih ada '(' yang terbuka, supaya kurung tetap seimbang.
    out=[];depth=0;i=0
    while i<len(t):
        m=MARK.match(t,i)
        if m:
            if depth>0 and t[m.end():m.end()+1]!=')':out.append(')');depth-=1
            i=m.end();continue
        c=t[i]
        if c=='(':depth+=1
        elif c==')':depth=max(0,depth-1)
        out.append(c);i+=1
    return re.sub(r' {2,}',' ',''.join(out)).replace(' )',')').replace(' .)','.)').replace('\u2009',' ')
fixar=lambda t:t.replace('ٞ','ࣱ').replace(' ',' ')   # U+065E tidak ada di font Amiri Quran
JUZ=[[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]]
idx=[];tot=0;bism=None
for n in range(1,115):
    j=json.load(open(Q%n,encoding='utf-8'))
    assert j['id']==n and j['total_verses']==len(j['verses'])
    v=[]
    for i,x in enumerate(j['verses'],1):
        assert x['id']==i
        v.append([fixar(x['text']),bersih(x['translation']),x['transliteration']])
    tot+=len(v)
    if n==1: bism=v[0][0]
    json.dump({'v':v},open(OUT+'q/%03d.json'%n,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
    idx.append({'n':n,'ar':j['name'],'tr':j['transliteration'],'id':j['translation'],'t':'M' if j['type']=='meccan' else 'D','k':len(v)})
assert tot==6236
json.dump({'s':idx,'j':JUZ,'b':bism},open(OUT+'quran_idx.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print('ayat',tot,'ukuran q/',sum(os.path.getsize(OUT+'q/'+f) for f in os.listdir(OUT+'q'))//1024,'KB')
