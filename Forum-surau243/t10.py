import json, sys, time
from playwright.sync_api import sync_playwright
sec=json.load(open('server/secret.json')); D=json.load(open('data.json'))
g1=D['groups'][0]; m1=g1['mentees'][0]
PIN=lambda r,i: sec['pin'][r+'|'+i]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':430,'height':900})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and 'fonts' not in m.text and 'ERR_' not in m.text and errs.append(m.text))
    pg.goto('http://localhost:8790/index.html'); pg.wait_for_timeout(2800)
    pg.screenshot(path='f_login.png')
    print('tabs', pg.locator('.lgtabs button').count())
    pg.fill('#lq', m1['n'].split()[0]); pg.wait_for_timeout(200)
    pg.screenshot(path='f_login2.png')
    pg.click(f'[data-a=lgpick][data-id={m1["id"]}]'); pg.wait_for_timeout(300)
    pg.fill('#pinin','SALAHSALAH'); pg.click('#pinok'); pg.wait_for_timeout(1500)
    print('err:', pg.inner_text('#pinerr'))
    pg.fill('#pinin',PIN('peserta',m1['id'])); pg.click('#pinok'); pg.wait_for_timeout(1500)
    pg.screenshot(path='f_home.png'); print('h2:',pg.inner_text('.ghead h2'))
    print('errs',errs)
    b.close()
