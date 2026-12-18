import asyncio, subprocess, time
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8765','-d','www'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':1300,'height':900})
        await ctx.add_init_script(path='mock.js')
        A=await ctx.new_page(); B=await ctx.new_page(); errs=[]
        for pg in (A,B): pg.on('pageerror',lambda e:errs.append(str(e)))
        await A.goto('http://localhost:8765/index.html'); await B.goto('http://localhost:8765/index.html'); await A.wait_for_timeout(800)
        # A: mentor 1, absen
        await A.click('.mcard >> nth=0'); await A.wait_for_timeout(200)
        await A.click('.row >> nth=0 >> text=Hadir'); await A.click('.row >> nth=1 >> text=Pengganti'); await A.wait_for_timeout(900)
        # B: panitia
        await B.click('[data-a=pan]'); await B.fill('#pin','padang243'); await B.click('[data-a=pinok]'); await B.click('[data-k=sinkron]'); await B.wait_for_timeout(500)
        await B.click('[data-a=ping]'); await A.wait_for_timeout(300)
        # B sees A's entry?
        txt=await B.inner_text('#app'); print('B sees:', 'Apriliana' in txt, [l for l in txt.split('\n') if 'Nurul' in l or 'Adillah' in l][:3])
        # A as another mentor on a different group -> B toast; and B edits same doc? just check A receives B ping via panitia? 
        await B.screenshot(path='sync_B.png')
        # B opens group 1 hasil and sets rekomendasi through panitia; A should see update toast
        await B.click('[data-k=ring]'); await B.click('.gc >> nth=0'); await B.click('[data-k=nilai]'); await B.click('.card .sum >> nth=2'); await B.click('text=LULUS >> nth=0') if False else None
        await A.click('[data-k=nilai]'); await A.wait_for_timeout(200)
        print('errors',errs)
        await b.close()
asyncio.run(main()); srv.terminate()
