import re, json
from bs4 import BeautifulSoup, NavigableString
src=open('guide.html',encoding='utf-8').read()
soup=BeautifulSoup('<div id="r">'+src+'</div>','html.parser')
root=soup.find(id='r')
CH=[('Peran dan linimasa',['Peran Mentor','Linimasa Mentor','SOP Mentor']),
    ('Tugas mentor saat forum',['Tugas Mentor: Forum 0','Tugas Mentor: Forum 1','Tugas Mentor: Forum 2','Tugas Mentor: Forum 3']),
    ('Fasil Time dan kegiatan',['Fasil Time 1: Perkenalan','Challenge Kelompok','Penugasan Project','Fasil Time 2: FGD','Presentasi dan Fasil Time 3']),
    ('Mentoring',['Mekanisme Mentoring','Mentoring 1','Panduan Mentoring 1','Mentoring 2','Panduan Mentoring 2']),
    ('7 Nilai Salman dan kendala',['7 Nilai Salman','Jika Ada Kendala']),
    ('Lembar kerja mentor',['Presensi Kelompok','Laporan Mentoring 1','Laporan Mentoring 2','Kontak dan Tautan'])]
ch_of={t:i for i,(n,ts) in enumerate(CH) for t in ts}
RENAME={'Mentoring 1':'Mentoring 1: alur dan durasi','Mentoring 2':'Mentoring 2: alur dan durasi','Panduan Mentoring 1':'Panduan Mentoring 1: isi tiap kegiatan','Panduan Mentoring 2':'Panduan Mentoring 2: isi tiap kegiatan','Mekanisme Mentoring':'Mekanisme mentoring','Tugas Mentor: Forum 0':'Forum 0: tugas mentor','Tugas Mentor: Forum 1':'Forum Surau 1: tugas mentor','Tugas Mentor: Forum 2':'Forum Surau 2: tugas mentor','Tugas Mentor: Forum 3':'Forum Surau 3: tugas mentor','Peran Mentor':'Peran mentor','Linimasa Mentor':'Linimasa','SOP Mentor':'SOP mentor','Challenge Kelompok':'Challenge kelompok','Penugasan Project':'Penugasan project','Presentasi dan Fasil Time 3':'Presentasi dan Fasil Time 3','Presensi Kelompok':'Presensi kelompok','Kontak dan Tautan':'Kontak dan tautan','Jika Ada Kendala':'Jika ada kendala'}
ID={'Peran Mentor':'peran','Linimasa Mentor':'linimasa','SOP Mentor':'sop','Tugas Mentor: Forum 0':'forum0','Tugas Mentor: Forum 1':'forum1','Tugas Mentor: Forum 2':'forum2','Tugas Mentor: Forum 3':'forum3','Fasil Time 1: Perkenalan':'ft1','Challenge Kelompok':'challenge','Penugasan Project':'project','Fasil Time 2: FGD':'ft2','Presentasi dan Fasil Time 3':'ft3','Mekanisme Mentoring':'mekanisme','Mentoring 1':'m1','Panduan Mentoring 1':'m1p','Mentoring 2':'m2','Panduan Mentoring 2':'m2p','7 Nilai Salman':'nilai7','Jika Ada Kendala':'kendala','Presensi Kelompok':'presensi','Laporan Mentoring 1':'lap1','Laporan Mentoring 2':'lap2','Kontak dan Tautan':'kontak'}
BLANK=re.compile(r'(?:\\?\.){4,}|…{2,}|(?:\.\s?){5,}')
def blank(html): return BLANK.sub('<span class="blank">isi sendiri</span>',html)
def clean_cell(td): 
    for a in td.find_all(True):
        for k in list(a.attrs):
            if k not in ('colspan','rowspan'): del a.attrs[k]
    return td.decode_contents()
def conv(el):
    if isinstance(el,NavigableString): return ''
    n=el.name
    if n=='table':
        rows=el.find_all('tr'); thead=el.find('thead'); tbody=el.find('tbody')
        body_rows=tbody.find_all('tr') if tbody else []
        if thead:
            hr=thead.find_all('tr')
            if len(hr)>1:   # ekspor Google Docs menandai semua baris sebagai judul: hanya baris pertama yang header
                body_rows=hr[1:]+body_rows
                for extra in hr[1:]: extra.extract()
        if thead and not body_rows and len(thead.find_all('th'))==1:
            th=thead.find('th'); txt=th.get_text(' ',strip=True)
            if BLANK.search(txt) or len(txt)>70: return '<div class="gnote">'+blank(clean_cell(th))+'</div>'
            return '<h4>'+blank(clean_cell(th))+'</h4>'
        if not thead and len(body_rows)==1 and len(body_rows[0].find_all('td'))==1:
            td=body_rows[0].find('td'); inner=clean_cell(td)
            if td.find('ul'): return '<div class="gbox">'+blank(inner)+'</div>'
            tx=td.get_text(' ',strip=True)
            if len(tx)<40 and not re.search(r'[.:?!"“”]',tx) and len(td.find_all('p'))<=1: return '<h4>'+blank(inner.replace('<p>','').replace('</p>',''))+'</h4>'
            if tx[:1] in '"“‘\'': return '<div class="gquote">'+blank(inner)+'</div>'
            return '<div class="gnote">'+blank(inner)+'</div>'
        h='<div class="gtable"><table>'
        if thead:
            h+='<thead><tr>'+''.join('<th>'+blank(clean_cell(c))+'</th>' for c in thead.find('tr').find_all('th'))+'</tr></thead>'
        h+='<tbody>'
        for r in body_rows: h+='<tr>'+''.join('<td>'+blank(clean_cell(c))+'</td>' for c in r.find_all(['td','th']))+'</tr>'
        return h+'</tbody></table></div>'
    if n in ('p',): return '<p>'+blank(clean_cell(el))+'</p>'
    if n in ('ul','ol'): return '<'+n+'>'+blank(clean_cell(el))+'</'+n+'>'
    if n=='blockquote': return ''
    return blank(str(el))
secs=[];cur=None
for el in root.children:
    if isinstance(el,NavigableString): continue
    img=el.find('img') if el.name=='blockquote' else None
    if img:
        alt=img.get('alt','')
        if alt=='Isi Panduan': cur=None;continue
        if cur and cur['alt']==alt: continue   # lanjutan halaman yang sama
        cur={'alt':alt,'parts':[]};secs.append(cur);continue
    if cur is None: continue
    cur['parts'].append(conv(el))
out=[]
for s in secs:
    alt=s['alt']; body=''.join(p for p in s['parts'] if p)
    if alt=='Presensi Kelompok': body='<div class="gnote">Di aplikasi ini presensi dan nilai diisi di tab <b>Absen</b> dan <b>Nilai peserta</b>. Lembar di bawah hanya sebagai contoh isi.</div>'+body
    txt=re.sub(r'\s+',' ',BeautifulSoup(body,'html.parser').get_text(' ')).strip()
    out.append({'id':ID[alt],'ch':ch_of[alt],'t':RENAME.get(alt,alt),'h':body,'x':txt})
json.dump({'ch':[c[0] for c in CH],'s':out},open('guide.json','w',encoding='utf-8'),ensure_ascii=False)
print(len(out),'bagian',sum(len(o['h']) for o in out)//1024,'KB')
for o in out: print(o['ch'],o['id'],o['t'],len(o['h']),'blank' if 'class="blank"' in o['h'] else '')
