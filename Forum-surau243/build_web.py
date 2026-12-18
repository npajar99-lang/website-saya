import base64, io
from PIL import Image
def b64img(p,q=88):
    im=Image.open(p).convert("RGB"); b=io.BytesIO(); im.save(b,"JPEG",quality=q); return "data:image/jpeg;base64,"+base64.b64encode(b.getvalue()).decode()
s=open("tpl_web.html").read()
s=s.replace("__DATA__",open("data.json").read().replace("<","\\u003c"))
s=s.replace("__LOGO__",b64img("logo.png")).replace("__HOUSE__",b64img("house.png"))
pj="\n".join(open("portal/"+f,encoding="utf-8").read() for f in ["p_schema.js","p_db.js","p_ui1.js","p_ui2.js","p_game.js","p_game2.js","p_extra.js","p_ibadah.js","p_quran.js","p_amyau.js","p_amalan.js","p_perb.js","p_pesan.js","p_v14.js","p_galeri.js"])
assert "/*__PJS__*/" in s and "/*__PCSS__*/" in s
pj=pj.replace("__PANITIA__",open("server/panitia_list.json",encoding="utf-8").read())
s=s.replace("/*__PJS__*/",pj).replace("/*__PCSS__*/",open("portal/portal.css",encoding="utf-8").read())
assert "__GUIDE__" not in s and "__GUIDE_PESERTA__" not in s
for kata in ["Briefing panitia","Panduan Mentoring","Mengajak peserta membahas"]:
    assert kata not in s, "isi Guidebook bocor ke halaman: "+kata
import json,re
_n=lambda t:re.sub(r"\s+"," ",t)
_H=_n(s)
# jendela kata bergeser 1 kata: 10 kata berurutan (tumpang tindih terpanjang dengan halaman publik saat ini hanya 8 kata) (judul program yang memang publik tidak dihitung bocor)
for _f,_W in (("guide.json",10),("guide_peserta.json",10)):
    for sec in json.load(open(_f))["s"]:
        w=_n(sec["x"]).split(" ")
        for i in range(0,max(1,len(w)-_W+1)):
            frag=" ".join(w[i:i+_W])
            assert not (len(frag)>25 and frag in _H), "teks %s bocor ke halaman (bagian %s): %s"%(_f,sec["id"],frag)
open("web/index.html","w").write(s); print(len(s)//1024,"KB")
