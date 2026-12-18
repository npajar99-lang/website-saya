import asyncio, subprocess, time
from playwright.async_api import async_playwright
w=subprocess.Popen(['python3','-m','http.server','8774','-d','wt3'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); pg=await b.new_page(viewport={'width':1100,'height':900}); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and 'ERR_TUNNEL' not in m.text and errs.append(m.text))
        bad=[]; pg.on('response',lambda r: r.status>=400 and bad.append((r.url,r.status)))
        await pg.goto('http://localhost:8774/index.html'); await pg.wait_for_timeout(800)
        print('title:',await pg.title())
        await pg.click('#musicbtn'); await pg.wait_for_timeout(300)
        print('pilihan lagu:',await pg.locator('[data-a=trk]').count())
        await pg.screenshot(path='menu.png')
        await pg.click('[data-a=trk][data-i="4"]'); await pg.wait_for_timeout(1500)
        print('tombol:',await pg.inner_text('#musicbtn'))
        await pg.click('#musicbtn'); await pg.click('[data-a=trkoff]'); await pg.wait_for_timeout(300)
        print('setelah mati:',await pg.inner_text('#musicbtn'),'errors',errs,'bad',bad); await b.close()
asyncio.run(main()); w.terminate()
