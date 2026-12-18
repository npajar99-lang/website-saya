import json, re, openpyxl
from playwright.sync_api import sync_playwright
exec(open('t12.py').read().split("with sync_playwright()")[0])
ok=lambda c,m: print(('OK  ' if c else 'GAGAL ')+m)
NOW='2026-12-12T08:00:00Z'
mP=[m for m in g1['mentees'] if m.get('jk')=='P'][0]; mL=[m for m in g1['mentees'] if m.get('jk')=='L'][0]
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    def new():
        ctx=b.new_context(viewport={'width':390,'height':844}, timezone_id='Asia/Jakarta', accept_downloads=True)
        pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and 'ERR_' not in m.text and 'fonts' not in m.text and 'Failed to load' not in m.text and errs.append(m.text)); pg.on('dialog',lambda d:d.accept()); pg.clock.install(time=NOW); return pg
    # peserta isi sesuatu dulu
    pg=new(); loginP(pg,mL); pg.click('[data-a=pt][data-k=ah]'); pg.wait_for_selector('.ahhead')
    for _ in range(4): pg.click('[data-a=ay-n][data-k=w][data-s="1"]')
    pg.click('[data-a=ay-save]'); pg.wait_for_timeout(1000)
    pg.click('[data-a=ah-seg][data-k=hk]'); pg.fill('#fs-hk','Belajar konsisten walau lelah.'); pg.fill('#fs-il','https://www.instagram.com/stories/lelaki/99'); pg.click('[data-a=fs-bukti]'); pg.wait_for_timeout(1200)
    # panitia
    pa=new(); loginA(pa,'sc'); pa.click('[data-a=ptab][data-k=rekap]'); pa.wait_for_selector('.rkr'); pa.wait_for_timeout(600)
    ok('Poin harian' in pa.locator('thead').first.inner_text(),'rekap punya kolom Poin harian')
    row=pa.locator('.rkr',has_text=mL['n']).first.inner_text().replace('\n',' '); print('baris:',row)
    ok(re.search(r'\d+ \(\d+%\)',row) is not None,'baris peserta menampilkan poin dan persen')
    pa.locator('summary',has_text='Kumpulan tautan story').click(); pa.wait_for_timeout(300)
    ok('lelaki' in pa.content() or pa.locator('a',has_text='buka story').count()>=1,'kumpulan link story memuat tautan peserta')
    pa.locator('summary',has_text='Atur masa pengisian').click()
    pa.fill('#cf-tgHal','2'); pa.click('[data-a=cf-save]'); pa.wait_for_timeout(1500)
    with pa.expect_download() as dl: pa.click('[data-a=rk-x]')
    dl.value.save_as('/tmp/rekap.xlsx'); wb=openpyxl.load_workbook('/tmp/rekap.xlsx'); print('lembar:',wb.sheetnames)
    ok(all(s in wb.sheetnames for s in ['Rekap','Poin harian','Link story','Fisik harian']),'Excel punya lembar Poin harian dan Link story')
    ws=wb['Link story']; ok(any('lelaki' in str(c.value) for r in ws.iter_rows() for c in r),'lembar Link story berisi tautan')
    # preset LMD 239 dan Referensi dihapus 8 Des 2026; target fisik baru diuji di t31.py
    # mentor melihat rekap
    pm=new(); loginM(pm,g1); print('tab mentor:',[x.strip() for x in pm.locator('.tabs button').all_inner_texts()])
    b.close(); print('error:',errs[:4]); ok(not errs,'tidak ada error JS')
