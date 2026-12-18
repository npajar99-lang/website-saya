import asyncio, subprocess, time
from playwright.async_api import async_playwright
w=subprocess.Popen(['python3','-m','http.server','8776','-d','wt3'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1360,'height':900}); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8776/index.html?demo'); await pg.wait_for_timeout(2800)
        print('kartu awal',await pg.locator('.mcard').count())
        await pg.screenshot(path='c_home.png')
        await pg.click('[data-a=more]'); await pg.wait_for_timeout(900); print('setelah more',await pg.locator('.mcard').count(), 'tombol more',await pg.locator('[data-a=more]').count())
        await pg.click('[data-a=seg][data-v=L]'); await pg.wait_for_timeout(900); print('tab Tuan',await pg.locator('.mcard').count(), 'more',await pg.locator('[data-a=more]').count())
        await pg.screenshot(path='c_tuan.png')
        await pg.fill('#q','nir'); await pg.wait_for_timeout(500); print('cari nir',await pg.locator('.mcard').count())
        await pg.fill('#q',''); await pg.click('[data-a=demo]'); await pg.click('[data-a=pan]'); await pg.fill('#pin','padang243'); await pg.click('[data-a=pinok]'); await pg.click('[data-k=semua]'); await pg.wait_for_timeout(600)
        print('baris awal',await pg.locator('#app tbody tr').count()); await pg.click('[data-a=morerows]'); await pg.wait_for_timeout(300); print('baris setelah',await pg.locator('#app tbody tr').count())
        # alur mentor + konfeti
        await pg.click('[data-a=logout]') if await pg.locator('[data-a=logout]').is_visible() else None
        print('errors',errs); await b.close()
asyncio.run(main()); w.terminate()
