import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1360,'height':900})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/nilai/index.html'); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='s1.png')
        await pg.click('[data-a=demo]'); await pg.wait_for_timeout(300)
        await pg.click('.mcard >> nth=0'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='s2.png')
        await pg.click('[data-k=nilai]'); await pg.click('.card .sum >> nth=0'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='s3.png',full_page=False)
        await pg.click('[data-k=hasil]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='s4.png')
        # panitia
        await pg.click('[data-a=logout]'); await pg.click('[data-a=pan]'); await pg.fill('#pin','padang243'); await pg.click('[data-a=pinok]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='s5.png')
        await pg.click('[data-k=semua]'); await pg.wait_for_timeout(200)
        await pg.screenshot(path='s6.png')
        # logic check
        r=await pg.evaluate("""()=>{const out={};D.groups.slice(0,3).forEach(g=>g.mentees.slice(0,3).forEach(m=>{const c=calc(m.id);out[m.id]=[+c.total.toFixed(1),c.st,c.complete]}));return out}""")
        print(r); print('errors',errs)
        await pg.set_viewport_size({'width':400,'height':800}); await pg.reload(); await pg.wait_for_timeout(800); await pg.screenshot(path='s7.png')
        await b.close()
asyncio.run(main())
