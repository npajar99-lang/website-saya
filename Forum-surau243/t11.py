import json, sys, time
from playwright.sync_api import sync_playwright
sec=json.load(open('server/secret.json')); D=json.load(open('data.json'))
g1=D['groups'][0]; m1=g1['mentees'][0]
PIN=lambda r,i: sec['pin'][r+'|'+i]
def login(pg,m):
    pg.goto('http://localhost:8790/index.html'); pg.wait_for_timeout(1200)
    pg.fill('#lq', m['n'].split()[0]); pg.wait_for_timeout(200)
    pg.click(f'[data-a=lgpick][data-id={m["id"]}]'); pg.fill('#pinin',PIN('peserta',m['id'])); pg.click('#pinok'); pg.wait_for_selector('.ghead h2',timeout=8000)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':430,'height':900})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and 'fonts' not in m.text and 'ERR_' not in m.text and errs.append(m.text))
    login(pg,m1)
    # buka r1
    pg.click('[data-a=pf-open][data-s="ws:r1"]'); pg.wait_for_timeout(300)
    print('chip awal:', pg.inner_text('#sec-ws-r1 [data-chip]'), '|', pg.inner_text('#sec-ws-r1 .pprog em'))
    pg.fill('[data-f="r1.poin.1"]','Ketuk tauhid dulu'); pg.fill('[data-f="r1.poin.2"]','Nilai di atas hasil'); pg.fill('[data-f="r1.poin.3"]','Konsisten itu kunci')
    print('setelah 3 poin:', pg.inner_text('#sec-ws-r1 .pprog em'), pg.is_disabled('[data-a=pf-done]'))
    pg.fill('[data-f="r1.judul"]','Pembukaan Mak Katiek')
    pg.fill('[data-f="r1.hikmah"]','Aku belajar bahwa langkah kecil yang konsisten lebih berharga.')
    print('lengkap:', pg.inner_text('#sec-ws-r1 .pprog em'), 'disabled=',pg.is_disabled('[data-a=pf-done]'), pg.inner_text('#sec-ws-r1 [data-chip]'))
    pg.wait_for_timeout(1500)
    pg.screenshot(path='f_r1.png')
    # unggah pdf
    pg.set_input_files('#fi-r1\\.file','/tmp/resume.pdf'); pg.wait_for_timeout(2000)
    print('berkas:', pg.inner_text('#sec-ws-r1 .fup .fl'))
    pg.click('[data-a=pf-done]'); pg.wait_for_timeout(600)
    print('setelah selesai:', pg.inner_text('#sec-ws-r1 [data-chip]'), '|', pg.inner_text('.ring b'))
    pg.screenshot(path='f_r1done.png')
    # BAB III foto
    pg.click('[data-a=pf-open][data-s="ws:p3"]'); pg.wait_for_timeout(300)
    pg.set_input_files('#fi-p3\\.foto1','/tmp/foto_besar.png'); pg.wait_for_timeout(4000)
    print('foto:', pg.inner_text('#sec-ws-p3 .fup .fl').replace('\n',' '))
    # l3 tabel
    pg.click('[data-a=pf-open][data-s="ws:l3"]'); pg.wait_for_timeout(300)
    pg.fill('[data-f="l3.rp.1.aksi"]','Daily habits'); pg.fill('[data-f="l3.rp.1.target"]','Tilawah'); pg.fill('[data-f="l3.rp.1.ulang"]','Harian'); pg.fill('[data-f="l3.rp.1.waktu"]','2027')
    print('l3:', pg.inner_text('#sec-ws-l3 .pprog em'))
    pg.screenshot(path='f_l3.png')
    pg.wait_for_timeout(1200)
    # proyek nagari
    pg.click('[data-a=pt][data-k=pk]'); pg.wait_for_timeout(300)
    pg.click('[data-a=pf-open][data-s="pk:a1"]'); pg.wait_for_timeout(300)
    pg.fill('[data-f="a1.bm.1.masalah"]','Teman sering telat kumpul tugas'); pg.fill('[data-f="a1.bm.2.masalah"]','Sampah di kos')
    pg.click('[data-a=pf-open][data-s="pk:a2"]'); pg.fill('[data-f="a2.pilih"]','Sampah di lingkungan kos mahasiswa menumpuk'); pg.wait_for_timeout(300)
    pg.click('[data-a=pf-open][data-s="pk:b3"]'); pg.wait_for_timeout(300)
    print('ref b3:', pg.inner_text('#sec-pk-b3 .pref').replace('\n',' '))
    pg.click('[data-a=pf-open][data-s="pk:c2"]'); pg.wait_for_timeout(300)
    for i in (1,2,3): pg.fill(f'[data-f="c2.u.{i}.nama"]',f'Solusi {i}')
    pg.click('[data-a=pf-open][data-s="pk:c3"]'); pg.wait_for_timeout(300)
    for i,(a,bb,c,d) in enumerate([(8,7,6,5),(9,9,9,9),(5,5,5,5)],1):
        for v,x in zip(['imp','fea','cost','sus'],[a,bb,c,d]): pg.fill(f'[data-f="c3.mx.{i}.{v}"]',str(x))
    print('total mx:', [pg.inner_text(f'[data-tot="{i}"]') for i in (1,2,3)])
    pg.screenshot(path='f_mx.png')
    pg.wait_for_timeout(1500)
    print('status simpan:', pg.inner_text('#synctxt'))
    # muat ulang: harus tetap masuk dan data kembali
    pg.reload(); pg.wait_for_timeout(2500)
    print('setelah reload:', pg.inner_text('.ghead h2'), pg.inner_text('.ring b'))
    pg.click('[data-a=pf-open][data-s="ws:r1"]'); pg.wait_for_timeout(300)
    print('poin1 setelah reload:', pg.input_value('[data-f="r1.poin.1"]'))
    print('errs',errs)
    b.close()
