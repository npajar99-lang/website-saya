import re, json
from playwright.sync_api import sync_playwright
exec(open('t12.py').read().split("with sync_playwright()")[0])
EM=re.compile('[\U0001F000-\U0001FAFF☀-⛿✀-➿⭐⭕⌚⌛⏩-⏺️‍⃣]')
R=[0,0]
def ok(c,m):
    R[0 if c else 1]+=1; print(('OK  ' if c else 'GAGAL ')+m)
def scan(pg,label):
    t=pg.evaluate("document.body.innerText")+' '+pg.evaluate("[...document.querySelectorAll('[aria-label],[title],[placeholder]')].map(e=>(e.getAttribute('aria-label')||'')+(e.title||'')+(e.getAttribute('placeholder')||'')).join(' ')")
    bad=[c for c in EM.findall(t) if c not in '✓✗']
    ok(not bad,f'tanpa emoji: {label}'+(' -> '+''.join(bad[:6]) if bad else ''))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); errs=[]
    ctx=b.new_context(viewport={'width':390,'height':844}); pg=ctx.new_page()
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and 'fonts' not in m.text and 'ERR_' not in m.text and errs.append(m.text))
    pg.goto('http://localhost:8790/index.html'); pg.evaluate('localStorage.clear()'); pg.goto('http://localhost:8790/index.html'); pg.wait_for_timeout(1500)
    scan(pg,'layar masuk')
    # ---- peserta, semua tab
    mp=[m for g in D['groups'] for m in g['mentees'] if m['jk']=='P'][0]
    loginP(pg,mp); pg.wait_for_timeout(600)
    for k in ['ws','pk','ah','pr','ps','bc','cat']:
        pg.click(f'[data-a=pt][data-k={k}]'); pg.wait_for_timeout(500); scan(pg,'peserta tab '+k)
    # ikon tab dari CSS: isi ::before harus kosong (berlian polos)
    cont=pg.evaluate("[...document.querySelectorAll('.tabs button')].map(b=>getComputedStyle(b,'::before').content)")
    ok(all(c in ('\"\"','none','normal') for c in cont),'ikon tab tanpa emoji (::before): '+str(set(cont)))
    # ---- pemutar musik
    pg.click('#toolbtn') if False else None
    pg.evaluate("try{playTrack(0)}catch(e){}"); pg.wait_for_timeout(800)
    ok(pg.locator('#mplayer').is_visible(),'pemutar musik tampil'); ok(pg.locator('#mplayer svg').count()>=6,'tombol pemutar memakai ikon vektor ('+str(pg.locator('#mplayer svg').count())+')')
    scan(pg,'pemutar musik')
    pg.evaluate("musikMenu()"); pg.wait_for_selector('#mpmenu'); scan(pg,'daftar musik'); pg.evaluate("modal('')")
    pg.click('#mplayer [data-a=mp-toggle]'); pg.wait_for_timeout(200); pg.click('#mplayer [data-a=mp-rep]'); pg.wait_for_timeout(200)
    ok(pg.locator('#mprep svg').count()==1,'tombol ulang berganti ikon tanpa galat')
    # ---- game
    pg.evaluate('gmOpen()')
    pg.wait_for_selector('.gm-card',timeout=8000); scan(pg,'menu game')
    keys=pg.evaluate("[...document.querySelectorAll('.gm-card')].map(c=>c.dataset.g)")
    ok(len(keys)==10,f'10 game: {keys}')
    for k in keys:
        pg.click(f'[data-g={k}]'); pg.wait_for_timeout(700)
        for sel in ['#tl-go','#sk-go']:
            if pg.locator(sel).count(): pg.click(sel); pg.wait_for_timeout(300)
        scan(pg,'game '+k)
        if k=='rantau': pg.wait_for_timeout(1500); scan(pg,'game rantau berjalan')
        pg.evaluate("gmClose()"); pg.wait_for_timeout(200)
        pg.evaluate('gmOpen()'); pg.wait_for_selector('.gm-card')
    pg.evaluate("gmClose()")
    # ---- ibadah
    pg.click('#ibbtn'); pg.wait_for_selector('#ib')
    for t in ['salat','dzikir','quran']:
        pg.click(f'[data-t=tab][data-v={t}]'); pg.wait_for_timeout(500); scan(pg,'ibadah '+t)
    pg.click('#ib [data-t=close]')
    # ---- mentor dan panitia
    loginM(pg,g1); pg.wait_for_timeout(600); scan(pg,'mentor beranda')
    for k in [x for x in pg.evaluate("[...document.querySelectorAll('.tabs button')].map(b=>b.dataset.k)") if x]:
        pg.click(f'.tabs button[data-k={k}]'); pg.wait_for_timeout(500); scan(pg,'mentor tab '+k)
    loginA(pg,'kapro'); pg.wait_for_timeout(600)
    for k in [x for x in pg.evaluate("[...document.querySelectorAll('.tabs button')].map(b=>b.dataset.k)") if x]:
        pg.click(f'.tabs button[data-k={k}]'); pg.wait_for_timeout(500); scan(pg,'panitia tab '+k)
    ok(errs==[],'tanpa galat konsol '+str(errs[:3]))
    b.close()
print('LULUS',R[0],'GAGAL',R[1])
