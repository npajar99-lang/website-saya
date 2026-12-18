import json, re
from playwright.sync_api import sync_playwright
exec(open('t12.py').read().split("with sync_playwright()")[0])
ok=lambda c,m: print(('OK  ' if c else 'GAGAL ')+m)
NOW='2026-12-12T08:00:00Z'
mP=[m for m in g1['mentees'] if m.get('jk')=='P'][0]; mL=[m for m in g1['mentees'] if m.get('jk')=='L'][0]
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    ctx=b.new_context(viewport={'width':390,'height':844}, timezone_id='Asia/Jakarta', accept_downloads=True, geolocation={'latitude':-0.9471,'longitude':100.4172,'accuracy':5}, permissions=['geolocation'])
    pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and 'ERR_' not in m.text and 'fonts' not in m.text and 'nominatim' not in m.text and 'Failed to load resource' not in m.text and errs.append(m.text))
    pg.on('dialog',lambda d:d.accept())
    pg.clock.install(time=NOW)
    # tangkap geocoder agar tes tidak bergantung internet
    ctx.route('**/nominatim.openstreetmap.org/**',lambda r:r.fulfill(status=200,content_type='application/json',body=json.dumps({'address':{'road':'Jl. Prof. Hamka','suburb':'Air Tawar','city':'Padang'}})))
    loginP(pg,mP); pg.wait_for_timeout(1000)
    tabs=[x.strip() for x in pg.locator('.tabs button').all_inner_texts()]; print('tab peserta:',tabs)
    ok('Amalan harian' in tabs and 'Amyau' not in tabs and 'Fisik' not in tabs and 'Dzikir dan doa' not in tabs,'tab Amyau dan Fisik menyatu jadi Amalan harian; Amalan lama bernama Dzikir dan doa')
    pg.click('[data-a=pt][data-k=ah]'); pg.wait_for_selector('.ahhead'); pg.wait_for_timeout(300)
    ok(pg.locator('.ayd').count()>=17,'strip tanggal memuat masa Amyau dan fisik: %d hari'%pg.locator('.ayd').count())
    ok('on' in pg.locator('.ayd.today').get_attribute('class'),'hari ini terpilih')
    ok(pg.locator('.ahring').count()==1 and pg.locator('[data-a=ah-seg]').count()==3,'cincin poin dan 3 bagian (Referensi dihapus)')
    # ibadah
    for _ in range(5): pg.click('[data-a=ay-n][data-k=w][data-s="1"]')
    pg.click('[data-a=ay-t][data-k=dp]'); pg.click('[data-a=ay-t][data-k=dg]')
    for _ in range(3): pg.click('[data-a=ay-n][data-k=tl][data-s="1"]')
    pg.click('[data-a=ay-save]'); pg.wait_for_timeout(1200)
    ring=pg.locator('.ahring text').first.text_content(); print('poin setelah ibadah:',ring, pg.locator('.ahchips').inner_text().replace('\n',' '))
    ok(int(ring)==8,'poin ibadah: wajib 5 (2) + dzikir pagi (2) + petang (2) + halaman 3 (2) = 8')
    # fisik: gerbang izin
    pg.click('[data-a=ah-seg][data-k=fs]'); pg.wait_for_timeout(400)
    ok(pg.locator('.trgate').count()==1,'gerbang persetujuan lokasi tampil sebelum pertama kali')
    ok(pg.locator('[data-a=tr-go]').count()==1,'tombol Mulai tetap ada')
    pg.click('.trgate [data-a=tr-allow]'); pg.wait_for_timeout(1500)
    ok(pg.locator('.trgate').count()==0 and 'diizinkan' in pg.locator('.trperm').inner_text(),'setelah izin: status "Lokasi diizinkan": '+pg.locator('.trperm').inner_text().replace('\n',' ')[:80])
    ok('Jl. Prof. Hamka' in pg.locator('.trk').inner_text(),'nama tempat terdeteksi otomatis')
    # push up
    ok(pg.locator('[data-a=fs-set][data-k=pu]').count()==1 and pg.locator('[data-k=sq]').count()==0 and pg.locator('[data-k=pl]').count()==0,'hanya push up 1 seri, tanpa plank dan squat')
    for _ in range(10): pg.click('[data-a=fs-c][data-k=pu]')
    pg.click('[data-a=fs-sv][data-k=pu]'); pg.wait_for_timeout(1200)
    ok('✓ Push up 10 kali' in pg.locator('.fsck').inner_text(),'push up 10 kali tercentang')
    # jalan GPS
    pg.click('[data-a=tr-mode][data-m=lari]'); pg.click('[data-a=tr-go]'); pg.wait_for_timeout(1500)
    lat=-0.9471
    for i in range(9):
        lat+=0.00022; ctx.set_geolocation({'latitude':lat,'longitude':100.4172+0.00005*i,'accuracy':6}); pg.wait_for_timeout(3500)
    km=float(pg.locator('#tr-km').inner_text().replace(',','.')); print('km terdeteksi:',km, '| tempo',pg.locator('#tr-pace').inner_text(),'| kalori',pg.locator('#tr-kc').inner_text())
    ok(0.15<km<0.35,'jarak GPS terdeteksi (~0,2 km)')
    pg.screenshot(path='n_gps_run.png')
    # diam -> jeda otomatis
    for i in range(8): ctx.set_geolocation({'latitude':lat,'longitude':100.4172+0.0004,'accuracy':6}); pg.wait_for_timeout(3200)
    ok('Dijeda otomatis' in pg.locator('#tr-sat').inner_text() or 'Dijeda' in pg.locator('#tr-sat').inner_text(),'jeda otomatis saat diam: '+pg.locator('#tr-sat').inner_text()[:50])
    t1=pg.locator('#tr-t').inner_text(); pg.wait_for_timeout(3000); t2=pg.locator('#tr-t').inner_text(); ok(t1==t2,'waktu berhenti saat jeda otomatis')
    for i in range(4): lat+=0.0003; ctx.set_geolocation({'latitude':lat,'longitude':100.4176,'accuracy':6}); pg.wait_for_timeout(2500)
    ok('Dijeda' not in pg.locator('#tr-sat').inner_text(),'lanjut otomatis saat bergerak lagi: '+pg.locator('#tr-sat').inner_text()[:40])
    pg.click('[data-a=tr-stop]'); pg.wait_for_timeout(500); pg.click('[data-a=tr-save]'); pg.wait_for_timeout(1600)
    ok('GPS' in pg.locator('.trsaved').inner_text() and pg.locator('.trsaved svg').count()==1,'hasil tersimpan dengan rute: '+pg.locator('.trsaved').inner_text().replace('\n',' ')[:90])
    # kartu story
    with pg.expect_download() as dl: pg.click('[data-a=tr-card]')
    f=dl.value; f.save_as('/tmp/story.png'); import os; ok(os.path.getsize('/tmp/story.png')>20000,'kartu story PNG dibuat (%d byte)'%os.path.getsize('/tmp/story.png'))
    # hikmah & story
    pg.click('[data-a=ah-seg][data-k=hk]'); pg.wait_for_timeout(300)
    pg.fill('#fs-hk','Hari ini belajar sabar saat capek di kilometer terakhir.'); pg.fill('#fs-il','https://www.instagram.com/stories/uji/123456789')
    pg.click('[data-a=fs-bukti]'); pg.wait_for_timeout(1500)
    ok('Hikmah 2/2' in pg.locator('.ahchips').inner_text().replace('\n',' ') and 'Story 2/2' in pg.locator('.ahchips').inner_text().replace('\n',' '),'hikmah dan story masing-masing 2 poin: '+pg.locator('.ahchips').inner_text().replace('\n',' '))
    ok(pg.locator('.ahring text').first.text_content()==pg.locator('.ahring text').first.text_content() and int(pg.locator('.ahring text').first.text_content())>=8+2+2,'cincin poin naik: '+pg.locator('.ahring text').first.text_content())
    ok(pg.locator('[data-a=ah-seg][data-k=rf]').count()==0 and 'Bukan nilai kelulusan' not in pg.content(),'Referensi dan catatan poin tidak ada')
    # panitia: atur preset + referensi, lalu rekap
    pa=ctx.new_page(); pa.on('pageerror',lambda e:errs.append(str(e))); pa.on('dialog',lambda d:d.accept()); pa.clock.install(time=NOW)
    loginA(pa,'kapro'); pa.click('[data-a=ptab][data-k=ay]') if pa.locator('[data-a=ptab][data-k=ay]').count() else None
    print('tab panitia:',[x.strip() for x in pa.locator('.tabs button').all_inner_texts()])
    b.close()
    print('error konsol:',errs[:5]); ok(not errs,'tidak ada error JS')
