import json, sys, time, base64
from playwright.sync_api import sync_playwright
sec=json.load(open('server/secret.json')); D=json.load(open('data.json'))
g1=D['groups'][0]; m1=g1['mentees'][0]; m2=g1['mentees'][1]; gB=D['groups'][1]; mB=gB['mentees'][0]
PIN=lambda r,i: sec['pin'][r+'|'+i]
def loginP(pg,m):
    pg.goto('http://localhost:8790/index.html'); pg.evaluate('localStorage.clear()'); pg.goto('http://localhost:8790/index.html'); pg.wait_for_timeout(1200)
    pg.fill('#lq', m['n'].split()[0]); pg.wait_for_timeout(200)
    pg.click(f'[data-a=lgpick][data-id={m["id"]}]'); pg.fill('#pinin',PIN('peserta',m['id'])); pg.click('#pinok'); pg.wait_for_selector('.ghead h2',timeout=8000)
def loginM(pg,g):
    pg.goto('http://localhost:8790/index.html'); pg.evaluate('localStorage.clear()'); pg.goto('http://localhost:8790/index.html'); pg.wait_for_timeout(1200)
    pg.click('[data-a=lgtab][data-v=mentor]'); pg.wait_for_timeout(200)
    pg.click(f'[data-a=pick][data-g="{g["id"]}"]'); pg.fill('#pinin',PIN('mentor','g%d'%g['id'])); pg.click('#pinok'); pg.wait_for_selector('.ghead h2',timeout=8000)
def loginA(pg,k='kapro'):
    pg.goto('http://localhost:8790/index.html'); pg.evaluate('localStorage.clear()'); pg.goto('http://localhost:8790/index.html'); pg.wait_for_timeout(1200)
    pg.click('[data-a=lgtab][data-v=panitia]'); pg.wait_for_timeout(200)
    pg.click(f'[data-a=lgpick][data-id={k}]'); pg.fill('#pinin',PIN('panitia',k)); pg.click('#pinok'); pg.wait_for_selector('.ghead h2',timeout=8000)
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    ctx=b.new_context(viewport={'width':430,'height':900}, accept_downloads=True)
    pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and 'fonts' not in m.text and 'ERR_' not in m.text and errs.append(m.text))
    # --- peserta A isi sesuatu & tandai selesai (sudah dari t11) ---
    # --- mentor ---
    loginM(pg,g1)
    print('tab mentor:', [x.strip() for x in pg.locator('.tabs button').all_inner_texts()])
    pg.click('[data-a=tab][data-k=wsm]'); pg.wait_for_timeout(1500)
    pg.screenshot(path='f_m_list.png')
    print('baris peserta:', pg.locator('.prow').count(), '| lencana:', pg.locator('.prow').first.inner_text().replace('\n',' '))
    pg.click(f'[data-a=wsd][data-id={m1["id"]}]'); pg.wait_for_timeout(600)
    pg.click('[data-a=pf-open][data-s="ws:r1"]'); pg.wait_for_timeout(400)
    pg.screenshot(path='f_m_detail.png')
    print('isi terlihat:', 'Ketuk tauhid dulu' in pg.inner_text('#sec-ws-r1'))
    pg.fill('#rvn','Tambahkan satu contoh nyata dari kehidupan kampus ya.')
    pg.click('[data-a=rv-set][data-v=rev]'); pg.wait_for_timeout(900)
    print('chip setelah revisi:', pg.inner_text('#sec-ws-r1 [data-chip]'))
    # --- peserta melihat catatan ---
    loginP(pg,m1); pg.wait_for_timeout(800)
    print('badge catatan:', pg.inner_text('.tabs button:nth-child(3)').strip())
    pg.click('[data-a=pt][data-k=cat]'); pg.wait_for_timeout(300)
    print('catatan:', pg.inner_text('.pnote').replace('\n',' ')[:160])
    pg.screenshot(path='f_p_cat.png')
    # --- isolasi: peserta lain di nagari sama tidak melihat isi A, tapi melihat proyek nagari ---
    loginP(pg,m2); pg.wait_for_timeout(1200)
    pg.click('[data-a=pf-open][data-s="ws:r1"]'); pg.wait_for_timeout(300)
    print('m2 r1.poin1 (harus kosong):', repr(pg.input_value('[data-f="r1.poin.1"]')))
    pg.click('[data-a=pt][data-k=pk]'); pg.wait_for_timeout(300); pg.click('[data-a=pf-open][data-s="pk:a2"]'); pg.wait_for_timeout(300)
    print('m2 melihat masalah proyek temannya:', pg.input_value('[data-f="a2.pilih"]')[:30])
    # --- mentor nagari lain ---
    loginM(pg,gB); pg.click('[data-a=tab][data-k=wsm]'); pg.wait_for_timeout(1000)
    print('mentor B lencana:', [pg.locator('.prow').nth(i).inner_text().replace('\n',' ')[:60] for i in range(2)])
    # --- panitia ---
    loginA(pg)
    print('tab panitia:', [x.strip() for x in pg.locator('.tabs button').all_inner_texts()])
    pg.click('[data-a=ptab][data-k=isian]'); pg.wait_for_timeout(1500); pg.screenshot(path='f_a_isian.png')
    with pg.expect_download() as dl: pg.click('[data-a=exp][data-g="0"]')
    d=dl.value; d.save_as('/tmp/isian.xlsx'); print('unduh:', d.suggested_filename)
    pg.click('[data-a=ptab][data-k=perb]'); pg.wait_for_timeout(1200); pg.screenshot(path='f_a_akun.png')
    print('perbaikan tiles:', pg.inner_text('.tiles').replace('\n',' '))
    print('errs',errs)
    b.close()
