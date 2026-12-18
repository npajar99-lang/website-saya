import json, re
from playwright.sync_api import sync_playwright
exec(open('t12.py').read().split("with sync_playwright()")[0])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); errs=[]
    ctx=b.new_context(viewport={'width':390,'height':844}); pg=ctx.new_page()
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and 'fonts' not in m.text and 'ERR_' not in m.text and errs.append(m.text))
    # ===== PESERTA Puti (m1 = ?)
    mp=[m for g in D['groups'] for m in g['mentees'] if m['jk']=='P'][0]; ml=[m for g in D['groups'] for m in g['mentees'] if m['jk']=='L'][0]
    loginP(pg,mp); pg.wait_for_timeout(500)
    print('jadwal kartu:', pg.locator('.jd').count(), '|', pg.locator('[data-jd-t]').inner_text(), '|', pg.locator('[data-jd-s]').inner_text())
    print('tab peserta:',[x.strip() for x in pg.locator('.tabs button').all_inner_texts()])
    print('tombol Alat terlihat:',pg.locator('#toolbtn').is_visible())
    print('tab Dzikir dan doa sudah tidak ada:', pg.locator('[data-a=pt][data-k=am]').count()==0)
    # server tidak menerima amalan: tak ada panggilan jaringan 'put' dengan kunci am
    pg.click('#toolbtn'); pg.wait_for_selector('#tl'); print('peserta: tab alat:',[x.strip() for x in pg.locator('.tl-tabs button').all_inner_texts()])
    pg.click('[data-t=tab][data-v=kartu]'); pg.click('[data-t=kocok]'); pg.wait_for_timeout(1300); print('kartu:', pg.locator('#tlcard b').inner_text()[:60])
    pg.screenshot(path='l_kartu.png'); pg.click('[data-t=close]')
    # ===== MENTOR
    loginM(pg,g1); pg.wait_for_timeout(500)
    print('mentor jadwal:',pg.locator('.jd').count(),'| tombol Alat:',pg.locator('#toolbtn').is_visible())
    pg.click('#toolbtn'); pg.wait_for_selector('#tl'); print('mentor: tab alat:',[x.strip() for x in pg.locator('.tl-tabs button').all_inner_texts()])
    pg.click('[data-t=set][data-m="5"]'); pg.click('[data-t=go]'); pg.wait_for_timeout(1500)
    print('timer berjalan:', pg.locator('#tltime').inner_text()); pg.screenshot(path='l_timer.png'); pg.click('[data-t=close]'); pg.wait_for_timeout(400)
    print('chip timer saat ditutup:', pg.locator('#tlchip').inner_text() if pg.locator('#tlchip').count() else None)
    pg.click('#tlchip'); pg.wait_for_selector('#tl'); pg.click('[data-t=go]'); pg.click('[data-t=close]')
    pg.click('#toolbtn'); pg.click('[data-t=tab][data-v=giliran]'); 
    seen=[]
    n=len(g1['mentees'])
    for i in range(n):
        pg.click('[data-t=spin]'); pg.wait_for_function("document.getElementById('tlpick').classList.contains('lock')",timeout=15000)
        seen.append(pg.locator('#tlpick').inner_text()); pg.wait_for_timeout(900)
    print('giliran unik semua:', len(set(seen))==n, len(seen),'dari',n, '| spin habis -> tombol nonaktif:', pg.locator('[data-t=spin]').is_disabled())
    pg.screenshot(path='l_giliran.png'); pg.click('[data-t=close]')
    print('errs',errs); b.close()
