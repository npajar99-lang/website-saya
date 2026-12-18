import json
from playwright.sync_api import sync_playwright
exec(open('t12.py').read().split("with sync_playwright()")[0])
NOW='2026-12-12T08:00:00Z'
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    for (w,h) in [(360,640),(768,1024)]:
        ctx=b.new_context(viewport={'width':w,'height':h}, timezone_id='Asia/Jakarta', has_touch=True)
        pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.clock.install(time=NOW)
        def ovf(label):
            r=pg.evaluate("({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,bad:[...document.querySelectorAll('#app *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>document.documentElement.clientWidth+2&&!e.closest('.tabs,.aystrip,.ahseg,.gtable,.fsset,.gm')}).slice(0,3).map(e=>e.className||e.tagName)})")
            print(f'{w}x{h} {label}: scrollW={r["sw"]} clientW={r["cw"]} meluap={r["bad"]}')
        loginP(pg,g1['mentees'][0]); pg.wait_for_timeout(800); ovf('beranda peserta'); pg.screenshot(path=f'r_{w}_home.png')
        pg.click('[data-a=pt][data-k=ah]'); pg.wait_for_selector('.ahhead'); ovf('amalan ibadah'); pg.screenshot(path=f'r_{w}_ah.png',full_page=True)
        pg.click('[data-a=ah-seg][data-k=fs]'); pg.wait_for_timeout(300); ovf('amalan fisik'); pg.screenshot(path=f'r_{w}_fs.png',full_page=True)
        pg.click('[data-a=ah-seg][data-k=hk]'); pg.wait_for_timeout(300); ovf('hikmah'); 
        pg.click('[data-a=pt][data-k=pk]'); pg.wait_for_timeout(400); ovf('proyek')
        pg.click('#gamebtn'); pg.wait_for_selector('.gm-card'); ovf('game'); pg.screenshot(path=f'r_{w}_game.png'); pg.keyboard.press('Escape')
        loginA(pg,'sc'); pg.click('[data-a=ptab][data-k=perb]'); pg.wait_for_timeout(1200); ovf('perbaikan'); pg.screenshot(path=f'r_{w}_perb.png')
        pg.click('[data-a=ptab][data-k=rekap]'); pg.wait_for_selector('.rkr'); ovf('rekap panitia')
        ctx.close()
    print('errs',errs); b.close()
