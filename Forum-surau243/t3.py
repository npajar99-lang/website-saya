import asyncio, subprocess, time
from playwright.async_api import async_playwright
api=subprocess.Popen(['python3','api_mock.py']); web=subprocess.Popen(['python3','-m','http.server','8770','-d','wt'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1.2)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        A=await (await b.new_context(viewport={'width':1300,'height':900})).new_page(); B=await (await b.new_context(viewport={'width':1300,'height':900})).new_page()
        errs=[]
        for pg in (A,B): pg.on('pageerror',lambda e:errs.append(str(e)))
        await A.goto('http://localhost:8770/index.html'); await B.goto('http://localhost:8770/index.html'); await A.wait_for_timeout(1200)
        print('status A:',await A.inner_text('#synctxt'))
        await A.click('.mcard >> nth=0'); await A.click('.row >> nth=0 >> text=Hadir'); await A.click('.row >> nth=1 >> text=Tidak hadir'); await A.wait_for_timeout(1500)
        print('A status after save:',await A.inner_text('#synctxt'))
        await B.click('[data-a=pan]'); await B.fill('#pin','padang243'); await B.click('[data-a=pinok]'); await B.click('[data-k=sinkron]')
        await B.wait_for_timeout(10500)   # menunggu satu putaran polling
        t=await B.inner_text('#app'); print('B melihat isian A:', 'Apriliana Syahpitri' in t and 'Nurul Fadhilatul Akmal' in t)
        # B kirim ping, A (sebagai panitia) melihat?
        await B.click('[data-a=ping]'); await B.wait_for_timeout(500)
        await A.click('[data-a=logout]'); await A.click('[data-a=pan]'); await A.fill('#pin','padang243'); await A.click('[data-a=pinok]'); await A.click('[data-k=sinkron]'); await A.wait_for_timeout(10500)
        print('A melihat ping B:', 'Panitia' in await A.inner_text('#app'))
        # unduh CSV
        await A.click('[data-k=ring]')
        async with A.expect_download() as d: await A.click('[data-a=csv]')
        dl=await d.value; await dl.save_as('out.csv'); print('csv:',dl.suggested_filename)
        print('errors',errs); await b.close()
asyncio.run(main()); api.terminate(); web.terminate()
