# Membuat akun, PIN (disimpan agar stabil), dan Code.gs siap pakai.
import json, os, hashlib, secrets, re
ROOT='/home/claude/nilai'
D=json.load(open(ROOT+'/data.json'))
ALF='ABCDEFGHJKMNPQRSTUVWXYZ23456789'
SJ=ROOT+'/server/secret.json'
if os.path.exists(SJ): sec=json.load(open(SJ))
else:
    sec={'salt':secrets.token_hex(16),'rahasia':secrets.token_hex(32),'pin':{}}
def norm(p): return re.sub(r'[^A-Z0-9]','',str(p).upper())
def newpin(): return ''.join(secrets.choice(ALF) for _ in range(8))
def h(role,i,pin): return hashlib.sha256((sec['salt']+'|'+role+'|'+i+'|'+norm(pin)).encode()).hexdigest()
acc=[]  # peran,id,nama,gid,gn
for g in D['groups']:
    acc.append(('mentor','g%d'%g['id'],g['mentor'],g['id'],g['name']))
    for m in g['mentees']: acc.append(('peserta',m['id'],m['n'],g['id'],g['name']))
# v14: akun panitia per divisi (tanpa Notula Rapat), ditambah Kapro dan SC. pan1 sampai pan5 tidak dibuat lagi.
PANITIA=[('kapro','Kapro'),('sc','SC'),('fundraising','Fundraising'),('humtrans','Humtrans'),('konsumsi','Konsumsi'),('lapangan','Lapangan'),('logistik','Logistik'),('mediamarketing','Media Marketing'),('medik','Medik'),('msdm','MSDM'),('sekben','Sekben')]
for pid,pn in PANITIA: acc.append(('panitia',pid,pn,0,''))
json.dump([{'id':a,'nama':b} for a,b in PANITIA],open(ROOT+'/server/panitia_list.json','w'),ensure_ascii=False)
rows=[]
for r in acc:
    key=r[0]+'|'+r[1]
    if key not in sec['pin']: sec['pin'][key]=newpin()
    rows.append([r[0],r[1],r[2],r[3],r[4],h(r[0],r[1],sec['pin'][key])])
json.dump(sec,open(SJ,'w'),indent=1)
tpl=open(ROOT+'/server/Code.tpl.gs').read()
code=tpl.replace('__SALT__',sec['salt']).replace('__RAHASIA__',sec['rahasia']).replace('__AKUN__',json.dumps(rows,ensure_ascii=False,separators=(',',':'))).replace('__BACAAN__',json.dumps(json.load(open(ROOT+'/bacaan.json',encoding='utf-8')),ensure_ascii=False,separators=(',',':'))).replace('__GUIDE__',json.dumps(open(ROOT+'/guide.json',encoding='utf-8').read(),ensure_ascii=True)).replace('__GUIDE_PESERTA__',json.dumps(open(ROOT+'/guide_peserta.json',encoding='utf-8').read(),ensure_ascii=True))
open(ROOT+'/server/Code.gs','w').write(code)
print(len(acc),'akun;',len(code)//1024,'KB Code.gs')
# cek PIN unik
assert len(set(sec['pin'].values()))==len(sec['pin'])
