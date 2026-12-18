import subprocess, time
from playwright.sync_api import sync_playwright
w=subprocess.Popen(['python3','-m','http.server','8779','-d','wt3'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    pg=b.new_page(viewport={'width':390,'height':844}); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8779/index.html'); pg.wait_for_timeout(3200)
    pg.click('[data-a=guide]'); pg.wait_for_timeout(500)
    for sid in ['ft1','forum1','m1','kendala','project']:
        pg.evaluate("document.querySelector('#gs-%s')&&0"%sid)
        # buka bab yang memuat bagian
        if pg.locator('#gs-%s'%sid).count()==0:
            for i in range(6):
                pg.click('.gchip >> nth=%d'%i); pg.wait_for_timeout(250)
                if pg.locator('#gs-%s'%sid).count(): break
        pg.click('#gs-%s .gs-h'%sid); pg.wait_for_timeout(400)
        pg.locator('#gs-%s'%sid).scroll_into_view_if_needed(); pg.wait_for_timeout(300)
        pg.screenshot(path='g_%s.png'%sid)
    print('errs',errs); b.close()
w.terminate()
