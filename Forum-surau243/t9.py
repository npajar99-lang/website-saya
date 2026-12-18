import asyncio, subprocess, time
from playwright.async_api import async_playwright
w=subprocess.Popen(['python3','-m','http.server','8778','-d','wt3'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        pg=await b.new_page(viewport={'width':1360,'height':900}); pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8778/index.html'); await pg.wait_for_timeout(2800)
        await pg.click('[data-a=guide]'); await pg.wait_for_timeout(600)
        print('chips',await pg.locator('.gchip').count(),'bagian bab1',await pg.locator('.gs').count())
        await pg.click('.gs-h >> nth=1'); await pg.wait_for_timeout(500); await pg.screenshot(path='e_guide.png')
        await pg.click('.gchip >> nth=5'); await pg.click('#gs-kontak .gs-h'); await pg.wait_for_timeout(500)
        t=await pg.inner_text('#gs-kontak'); print('kontak terisi:', '0812-0000-0000' in t, 'zoom link:', await pg.locator('#gs-kontak a.glink').count(), 'belum diisi panitia' in t)
        await pg.screenshot(path='e_kontak.png')
        await pg.fill('#gq','laporan'); await pg.wait_for_timeout(500); print('hasil cari laporan:',await pg.locator('.ghit').count()); await pg.screenshot(path='e_cari.png')
        await pg.click('.ghit >> nth=0'); await pg.wait_for_timeout(700); print('buka dari hasil, terbuka:',await pg.locator('.gs.open').count())
        # kartu maskot
        await pg.dispatch_event('#mas','click'); await pg.wait_for_timeout(500); await pg.screenshot(path='e_kartu.png')
        await pg.fill('#mcq','kendala'); await pg.press('#mcq','Enter'); await pg.wait_for_timeout(400); print('hasil tanya:',await pg.locator('#mcres .ghit').count())
        await pg.click('#mcres .ghit >> nth=0'); await pg.wait_for_timeout(700); print('kartu tertutup:',await pg.locator('#mascard').is_hidden(),'bagian terbuka',await pg.locator('.gs.open').count())
        await pg.click('[data-a=gback]'); await pg.wait_for_timeout(500)
        # alur mentor: panduan konteks + tampilan tombol absen
        await pg.click('.mcard >> nth=0'); await pg.wait_for_timeout(900); await pg.dispatch_event('#mas','click'); await pg.wait_for_timeout(400)
        print('panduan absen:',(await pg.inner_text('#mctext'))[:60]); await pg.screenshot(path='e_absen.png')
        await pg.click('[data-a=mc-close]')
        pm=await b.new_page(viewport={'width':390,'height':844}); pm.on('pageerror',lambda e:errs.append(str(e)))
        await pm.goto('http://localhost:8778/index.html'); await pm.wait_for_timeout(3000); await pm.click('[data-a=guide]'); await pm.wait_for_timeout(500)
        await pm.click('.gs-h >> nth=0'); await pm.wait_for_timeout(500); await pm.screenshot(path='e_m_guide.png')
        await pm.dispatch_event('#mas','click'); await pm.wait_for_timeout(500); await pm.screenshot(path='e_m_kartu.png')
        print('errors',errs); await b.close()
asyncio.run(main()); w.terminate()
