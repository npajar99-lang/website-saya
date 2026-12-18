from playwright.sync_api import sync_playwright
exec(open('t12.py').read().split("with sync_playwright()")[0])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844}); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    loginM(pg,g1); pg.click('#gbbtn'); pg.wait_for_selector('.gchip')
    print('chip:',[x.strip() for x in pg.locator('.gchip').all_inner_texts()])
    pg.click('.gchip >> nth=6'); pg.wait_for_timeout(300)
    print('bagian bab 7:',pg.locator('.gs').count())
    for sid in ['pg1_peta','pg1_cek','pg1_merdeka','pg1_sabarsyukur']:
        pg.click(f'#gs-{sid} .gs-h'); pg.wait_for_timeout(300); pg.locator(f'#gs-{sid}').scroll_into_view_if_needed(); pg.screenshot(path=f'k_{sid}.png')
    pg.click('.gchip >> nth=7'); pg.click('#gs-pg2_ihsan .gs-h'); pg.wait_for_timeout(300); pg.locator('#gs-pg2_ihsan').scroll_into_view_if_needed(); pg.screenshot(path='k_pg2_ihsan.png')
    pg.fill('#gq','bubur'); pg.wait_for_timeout(500); print('cari "bubur":',pg.locator('.ghit').count())
    print('errs',errs); b.close()
