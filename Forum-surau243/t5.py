import asyncio, subprocess, time
from playwright.async_api import async_playwright
w=subprocess.Popen(['python3','-m','http.server','8773','-d','wt3'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); ctx=await b.new_context(accept_downloads=True); pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and 'ERR_TUNNEL' not in m.text and errs.append(m.text))
        await pg.goto('http://localhost:8773/index.html?demo'); await pg.wait_for_timeout(800)
        await pg.click('[data-a=demo]'); await pg.click('[data-a=pan]'); await pg.fill('#pin','padang243'); await pg.click('[data-a=pinok]'); await pg.click('[data-k=ring]')
        async with pg.expect_download() as d: await pg.click('[data-a=csv]')
        dl=await d.value; await dl.save_as('out.xlsx'); print(dl.suggested_filename, 'errors',errs); await b.close()
asyncio.run(main()); w.terminate()
