import asyncio, subprocess, time
from playwright.async_api import async_playwright
w=subprocess.Popen(['python3','-m','http.server','8772','-d','wt2'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8772/index.html'); await pg.wait_for_timeout(800)
        print('tombol demo biasa:',await pg.locator('[data-a=demo]').count())
        await pg.goto('http://localhost:8772/index.html?demo'); await pg.wait_for_timeout(800)
        print('tombol demo ?demo:',await pg.locator('[data-a=demo]').count(), 'errors',errs); await b.close()
asyncio.run(main()); w.terminate()
