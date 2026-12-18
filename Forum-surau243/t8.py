import asyncio, subprocess, time
from playwright.async_api import async_playwright
w=subprocess.Popen(['python3','-m','http.server','8777','-d','wt3'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        pg=await b.new_page(viewport={'width':1360,'height':900}); pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8777/index.html'); await pg.wait_for_timeout(2800)
        await pg.click('.mcard >> nth=0'); await pg.wait_for_timeout(800)
        # isi absen + klik nilai: pastikan handler tidak error
        await pg.click('[data-a=allh]'); await pg.wait_for_timeout(300)
        await pg.click('[data-k=nilai]'); await pg.wait_for_timeout(500)
        await pg.click('[data-a=open] >> nth=0'); await pg.wait_for_timeout(500)
        for k in await pg.locator('[data-a=nl]').all():
            pass
        btns=pg.locator('[data-a=nl][data-v="4"]'); n=await btns.count(); print('tombol nilai 4:',n)
        for i in range(min(n,7)): await pg.locator('[data-a=nl][data-v="4"]').nth(i).click(); await pg.wait_for_timeout(120)
        await pg.screenshot(path='d_mentor.png')
        await pg.evaluate("burst(600,380,40);rain()"); await pg.wait_for_timeout(450); await pg.screenshot(path='d_confetti.png')
        print('partikel',await pg.locator('#fx i').count())
        await pg.dispatch_event('#mas','click'); await pg.wait_for_timeout(500); await pg.screenshot(path='d_mas.png',clip={'x':1000,'y':600,'width':360,'height':300})
        await pg.click('#musicbtn'); await pg.click('[data-a=trk][data-i="0"]'); await pg.wait_for_timeout(400); print('body musik:',await pg.evaluate("document.body.classList.contains('musik')"))
        pm=await b.new_page(viewport={'width':390,'height':844}); pm.on('pageerror',lambda e:errs.append(str(e)))
        await pm.goto('http://localhost:8777/index.html'); await pm.wait_for_timeout(500); await pm.screenshot(path='d_intro.png'); await pm.wait_for_timeout(2600); await pm.screenshot(path='d_m_home.png')
        print('errors',errs); await b.close()
asyncio.run(main()); w.terminate()
