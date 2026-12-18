import json
from playwright.sync_api import sync_playwright
exec(open('t12.py').read().split("with sync_playwright()")[0])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); errs=[]
    ctx=b.new_context(viewport={'width':390,'height':844}); pg=ctx.new_page()
    pg.on('pageerror',lambda e:errs.append(str(e)))
    loginP(pg,m1); pg.wait_for_timeout(400)
    print('daftar lagu:', pg.evaluate("TRK.length"), '| genre:', pg.evaluate("[...new Set(TRK.map(t=>t.g))]"), '| non-Minang/MZ/Pop:', pg.evaluate("TRK.filter(t=>!['Minang','Maher Zain','Pop Minang'].includes(t.g)).length"))
    pg.click('#musicbtn'); pg.wait_for_selector('#mpmenu'); print('menu: tombol lagu', pg.locator('[data-a=trk]').count(), '| catatan sintesis:', 'sintesis' in pg.locator('#mpmenu').inner_text(), '| catatan album:', 'Album dipotong' in pg.locator('#mpmenu').inner_text())
    pg.screenshot(path='l_musikmenu.png')
    pg.click('[data-a=trk][data-i="14"]'); pg.wait_for_timeout(2500)
    st=pg.evaluate("({p:AUD&&!AUD.paused,t:AUD&&AUD.currentTime,d:AUD&&AUD.duration,mi:MI,vis:!document.getElementById('mplayer').hidden})"); print('putar MZ bagian 1:',st)
    pg.screenshot(path='l_player.png')
    pg.click('[data-a=mp-toggle]'); pg.wait_for_timeout(300); print('jeda ->', pg.evaluate("AUD.paused"), '| ikon', pg.locator('#mpplay').inner_text())
    pg.click('[data-a=mp-toggle]'); pg.wait_for_timeout(300)
    pg.click('[data-a=mp-next]'); pg.wait_for_timeout(1200); print('berikut ->', pg.evaluate("MI"))
    pg.click('[data-a=mp-prev]'); pg.wait_for_timeout(1200); print('sebelum ->', pg.evaluate("MI"))
    pg.click('[data-a=mp-shuf]'); print('acak:', pg.evaluate("MP.shuf"), '| tersimpan:', pg.evaluate("localStorage.getItem('sls_mus_shuf')"))
    seen=set()
    for _ in range(6): pg.click('[data-a=mp-next]'); pg.wait_for_timeout(500); seen.add(pg.evaluate("MI"))
    print('lompat acak, variasi indeks:', len(seen)>1, sorted(seen))
    pg.click('[data-a=music]'); pg.wait_for_selector('#mpmenu'); pg.evaluate("const v=document.getElementById('mpvol');v.value=20;v.dispatchEvent(new Event('input',{bubbles:true}))"); print('volume:', pg.evaluate("AUD.volume"), pg.evaluate("localStorage.getItem('sls_mus_vol')"))
    pg.click('[data-a=mp-acak]'); pg.wait_for_timeout(1500); print('acak Minang -> genre', pg.evaluate("TRK[MI].g"))
    pg.click('#mpplay'); 
    pg.click('[data-a=music]'); pg.click('[data-a=trkoff]'); pg.wait_for_timeout(300); print('matikan -> bar tersembunyi:', pg.evaluate("document.getElementById('mplayer').hidden"), '| MI', pg.evaluate("MI"))
    print('errs',errs); b.close()
