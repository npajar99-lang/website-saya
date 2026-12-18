# Membuat web/data/ayat.json untuk kartu "Ayat hari ini".
# Teks Arab dan terjemah dibaca dari web/data/q (hasil build_quran.py); isi makna dan semangat dari ayat_isi.py.
import json,sys,os
sys.path.insert(0,os.path.dirname(__file__))
from ayat_isi import A
D='/home/claude/nilai/web/data/'
I=json.load(open(D+'quran_idx.json'))
refs=[a[0] for a in A]
assert len(set(refs))==len(refs),'rujukan ganda'
R=[a for a in A if a[1]=='r'];U=[a for a in A if a[1]=='u']
# selang-seling merata: ayat rantau tersebar di seluruh periode, bukan menumpuk
seq=[];ri=ui=0;n=len(A)
for i in range(n):
    if ri<len(R) and (ri*n)//len(R)<=i: seq.append(R[ri]);ri+=1
    else: seq.append(U[ui]);ui+=1
assert len(seq)==n and ui==len(U) and ri==len(R)
out=[]
for ref,t,mk,mv in seq:
    s,a=map(int,ref.split(':'))
    v=json.load(open(D+'q/%03d.json'%s,encoding='utf-8'))['v'][a-1]
    out.append({'r':ref,'sn':I['s'][s-1]['tr'],'ar':v[0],'id':v[1],'mk':mk,'mv':mv,'t':t})
json.dump({'v':out},open(D+'ayat.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print(len(out),'ayat,',len(R),'bertema rantau;',os.path.getsize(D+'ayat.json')//1024,'KB')
