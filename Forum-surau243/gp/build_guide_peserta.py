import re, json
from bs4 import BeautifulSoup, NavigableString
src=open('guide_peserta.html',encoding='utf-8').read()
soup=BeautifulSoup('<div id="r">'+src+'</div>','html.parser')
root=soup.find(id='r')
CH=[('Mengenal Forum Surau',['Overview','Alur Kaderisasi','Waktu Pelaksanaan','Linimasa']),
    ('Jadwal tiap forum',['Alur Kegiatan']),
    ('Aturan dan SOP',['Standar Operasional Prosedur','SOP Forum','SOP Mentoring','Alur Mentoring']),
    ('Persiapan dan tugas',['Spesifikasi Tuan dan Puti','Amalan Yaumi','Tugas Tuan dan Puti']),
    ('Kelulusan dan kontrak',['Syarat Kelulusan','Kontrak Belajar'])]
ch_of={t:i for i,(n,ts) in enumerate(CH) for t in ts}
RENAME={'Overview':'Tentang Salman ITB dan Forum Surau','Alur Kaderisasi':'Alur kaderisasi','Waktu Pelaksanaan':'Waktu pelaksanaan','Linimasa':'Linimasa','Alur Kegiatan':'Alur acara tiap forum','Standar Operasional Prosedur':'SOP peserta','SOP Forum':'Aturan forum','SOP Mentoring':'Aturan mentoring','Alur Mentoring':'Alur mentoring 1 dan 2','Spesifikasi Tuan dan Puti':'Yang perlu disiapkan','Amalan Yaumi':'Amalan yaumi','Tugas Tuan dan Puti':'Tugas Tuan dan Puti','Syarat Kelulusan':'Syarat kelulusan','Kontrak Belajar':'Kontrak belajar'}
ID={'Overview':'tentang','Alur Kaderisasi':'kaderisasi','Waktu Pelaksanaan':'waktu','Linimasa':'linimasa','Alur Kegiatan':'alur','Standar Operasional Prosedur':'sop','SOP Forum':'sopforum','SOP Mentoring':'sopmentoring','Alur Mentoring':'alurmentoring','Spesifikasi Tuan dan Puti':'spesifikasi','Amalan Yaumi':'amalan','Tugas Tuan dan Puti':'tugas','Syarat Kelulusan':'lulus','Kontrak Belajar':'kontrak'}
BLANK=re.compile(r'(?:\\?\.){4,}|…{2,}|(?:\.\s?){5,}')
def blank(html): return BLANK.sub('<span class="blank">menyusul dari panitia</span>',html)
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
        if thead and not body_rows and len(thead.find_all('th'))==2 and re.fullmatch(r'\d+',thead.find_all('th')[0].get_text(strip=True)):
            c=thead.find_all('th'); return '<div class="gnum"><b>'+c[0].get_text(strip=True)+'.</b><div>'+blank(clean_cell(c[1]))+'</div></div>'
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
    if False: body='<div class="gnote">Di aplikasi ini presensi dan nilai diisi di tab <b>Absen</b> dan <b>Nilai peserta</b>. Lembar di bawah hanya sebagai contoh isi.</div>'+body
    # permintaan panitia (7 Des 2026): surat komitmen dihapus dari Guidebook Peserta
    if alt=='Tugas Tuan dan Puti':
        a=body.index('<p>1. Mengumpulkan surat komitmen</p>'); b=body.index('<p>2. Feeds Instagram')
        body=body[:a]+body[b:].replace('<p>2. Feeds Instagram','<p>1. Feeds Instagram',1)
    if alt=='Syarat Kelulusan':
        body=body.replace('tiga kondisi','dua kondisi')
        body=re.sub(r'<div class="gnum"><b>1\.</b><div>Mengumpulkan surat komitmen\.</div></div>','',body)
        body=body.replace('<b>2.</b><div>Mengikuti','<b>1.</b><div>Mengikuti').replace('<b>3.</b><div>Memenuhi','<b>2.</b><div>Memenuhi')
    txt=re.sub(r'\s+',' ',BeautifulSoup(body,'html.parser').get_text(' ')).strip()
    out.append({'id':ID[alt],'ch':ch_of[alt],'t':RENAME.get(alt,alt),'h':body,'x':txt})
json.dump({'ch':[c[0] for c in CH],'s':out},open('guide_peserta.json','w',encoding='utf-8'),ensure_ascii=False)
print(len(out),'bagian',sum(len(o['h']) for o in out)//1024,'KB')
for o in out: print(o['ch'],o['id'],o['t'],len(o['h']),'blank' if 'class="blank"' in o['h'] else '')

assert 'surat komitmen' not in open('guide_peserta.json',encoding='utf-8').read().lower(), 'surat komitmen masih ada'
