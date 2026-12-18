# t31: perbaikan 8 Des 2026 (malam): pelacak tidak bentrok kelas .tr, tombol terkunci terlihat pudar,
# teks masa pengisian, target fisik baru (harian push up 10 + Harvard 1 menit; pekanan lari 2 km + jalan 1 km),
# Referensi dan catatan poin dihapus, rekap dan Excel.
# Jalankan harness dengan FIX_NOW=2026-12-12T08:00:00Z (Sabtu).
import json, io, zipfile, re
from playwright.sync_api import sync_playwright
exec(open('t12.py').read().split("with sync_playwright()")[0])
ok=lambda c,m: print(('OK  ' if c else 'GAGAL ')+m)
NOW='2026-12-12T08:00:00Z'; DULU='2026-12-08T16:12:00Z'
mX=g1['mentees'][2]
def manual(pg,mode,km,mn):
    pg.click(f'[data-a=tr-mode][data-m={mode}]'); pg.wait_for_timeout(150)
    if not pg.locator('#fs-mk').is_visible(): pg.click('.trk details summary')
    pg.fill('#fs-mk',str(km)); pg.fill('#fs-mm',str(mn)); pg.click('[data-a=tr-man]'); pg.wait_for_timeout(1300)
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    def ctxp(t,w=390,h=844):
        c=b.new_context(viewport={'width':w,'height':h},timezone_id='Asia/Jakarta',accept_downloads=True,geolocation={'latitude':-0.9471,'longitude':100.4172,'accuracy':5},permissions=['geolocation'])
        pg=c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and 'ERR_' not in m.text and 'fonts' not in m.text and 'Failed to load resource' not in m.text and errs.append(m.text))
        pg.clock.install(time=t); return c,pg
    # ---------- A. sebelum masa pengisian (8 Des 23.12 WIB), layar laptop ----------
    c,pg=ctxp(DULU,1280,900); loginP(pg,mX); pg.wait_for_timeout(800)
    pg.click('[data-a=pt][data-k=ah]'); pg.wait_for_selector('.ahhead'); pg.wait_for_timeout(300)
    t=pg.locator('p.hint',has_text='Masa pengisian Amyau').first.inner_text()
    ok('dibuka mulai Kam, 10 Des' in t and 'sudah ditutup' not in t,'teks masa pengisian sebelum mulai: '+t[-70:])
    ok(pg.locator('[data-a=ah-seg]').count()==3,'3 bagian, tanpa Referensi')
    pg.click('[data-a=ah-seg][data-k=fs]'); pg.wait_for_timeout(400)
    if pg.locator('.trgate [data-a=tr-allow]').count(): pg.click('.trgate [data-a=tr-allow]'); pg.wait_for_timeout(800)
    go=pg.locator('[data-a=tr-go]'); op=float(go.evaluate('e=>getComputedStyle(e).opacity'))
    ok(go.is_disabled() and op<0.6,'tombol Mulai terkunci dan pudar (opacity %.2f)'%op)
    ok('Pelacak aktif mulai Kam, 10 Des' in pg.locator('.trlock').inner_text(),'keterangan: '+pg.locator('.trlock').inner_text())
    disp=pg.locator('.trk').evaluate('e=>getComputedStyle(e).display')
    ok(disp!='grid','kotak pelacak tidak lagi grid kolom-kolom (display=%s)'%disp)
    w2=pg.locator('.trk').bounding_box()
    ok(pg.locator('#tr-svg').bounding_box()['width']>w2['width']*0.8,'peta rute selebar kotak')
    ok(pg.locator('.wkc').count()==1 and 'Target pekan ini' in pg.locator('.wkc').inner_text(),'kartu Target pekan ini ada')
    ok(pg.locator('[data-k=pl]').count()==0 and pg.locator('[data-k=sq]').count()==0,'plank dan squat hilang')
    pg.locator('.trk').scroll_into_view_if_needed(); pg.screenshot(path='n31_laptop_sebelum.png',full_page=False)
    c.close()
    # ---------- B. hari berjalan (Sab 12 Des), HP ----------
    c,pg=ctxp(NOW); loginP(pg,mX); pg.wait_for_timeout(800)
    pg.click('[data-a=pt][data-k=ah]'); pg.wait_for_selector('.ahhead'); pg.click('[data-a=ah-seg][data-k=fs]'); pg.wait_for_timeout(400)
    if pg.locator('.trgate [data-a=tr-allow]').count(): pg.click('.trgate [data-a=tr-allow]'); pg.wait_for_timeout(800)
    ok(not pg.locator('[data-a=tr-go]').is_disabled(),'hari ini tombol Mulai aktif')
    wk=pg.locator('.wkc').inner_text(); ok('Kam, 10 Des sampai Min, 13 Des' in wk,'pekan pertama dipotong ke awal masa: '+wk.split('\n')[1][:60])
    ok('Lari 2 km' in wk and 'Jalan 1 km' in wk,'target pekan: lari 2 km dan jalan 1 km')
    ok('Push up 10 kali' in pg.locator('.fsck').inner_text() and 'Harvard step 1 menit' in pg.locator('.fsck').inner_text(),'ceklis harian: '+pg.locator('.fsck').inner_text().replace('\n',' · '))
    manual(pg,'lari',2.1,14)
    wk=pg.locator('.wkc').inner_text(); ok('✓ Lari 2 km' in wk and '○ Jalan 1 km' in wk,'lari 2,1 km mencentang target pekan lari saja')
    ok('Fisik 0/4' in pg.locator('.ahchips').inner_text(),'lari tidak mengubah poin harian fisik: '+pg.locator('.ahchips').inner_text().replace('\n',' '))
    # jalan di hari yang sama: muncul konfirmasi, ditolak -> tetap lari
    msgs=[]
    pg.once('dialog',lambda d:(msgs.append(d.message),d.dismiss()))
    manual(pg,'jalan',1.2,15)
    ok(msgs and 'Satu hari hanya menyimpan satu catatan' in msgs[0],'konfirmasi saat jenis berbeda di hari yang sama')
    ok('✓ Lari 2 km' in pg.locator('.wkc').inner_text(),'menolak konfirmasi: catatan lari tetap')
    # Harvard + push up -> poin harian fisik 4/4
    for _ in range(10): pg.click('[data-a=fs-c][data-k=pu]')
    pg.click('[data-a=fs-sv][data-k=pu]'); pg.wait_for_timeout(1200)
    ok('Fisik 2/4' in pg.locator('.ahchips').inner_text(),'push up 10 = 2 poin')
    pg.screenshot(path='n31_hp_fisik.png',full_page=True)
    c.close()
    # ---------- C. panitia: boleh mundur 2 hari, lalu peserta isi jalan di 11 Des ----------
    c,pa=ctxp(NOW,1280,900); pa.on('dialog',lambda d:d.accept()); loginA(pa,'kapro'); pa.wait_for_timeout(600)
    pa.click('.tabs button:has-text("Amyau & fisik")'); pa.wait_for_timeout(500)
    ok(pa.locator('#cf-pre239').count()==0 and pa.locator('#cf-amRef').count()==0,'panel panitia: preset LMD 239 dan bahan referensi dihapus')
    pa.click('summary:has-text("Atur masa pengisian")'); pa.fill('#cf-mundur','2'); pa.click('[data-a=cf-save]'); pa.wait_for_timeout(1200)
    c2,pg=ctxp(NOW); loginP(pg,mX); pg.wait_for_timeout(800)
    pg.click('[data-a=pt][data-k=ah]'); pg.wait_for_selector('.ahhead'); pg.click('[data-a=ay-day][data-d="2026-12-11"]'); pg.wait_for_timeout(300)
    pg.click('[data-a=ah-seg][data-k=fs]'); pg.wait_for_timeout(400)
    if pg.locator('.trgate [data-a=tr-nolok]').count(): pg.click('.trgate [data-a=tr-nolok]'); pg.wait_for_timeout(400)
    manual(pg,'jalan',1.2,15)
    wk=pg.locator('.wkc').inner_text(); ok('✓ Lari 2 km' in wk and '✓ Jalan 1 km' in wk,'jalan 1,2 km di 11 Des: kedua target pekan tercapai')
    c2.close()
    pa.reload(); pa.wait_for_timeout(1500); pa.click('.tabs button:has-text("Amyau & fisik")'); pa.wait_for_timeout(800)
    hd=pa.locator('.gtable thead').first.inner_text(); ok('Lari 2 km (pekan)' in hd and 'Jalan 1 km (pekan)' in hd and 'Harian lengkap' in hd,'kolom rekap baru')
    row=pa.locator('tr.rkr',has_text=mX['n']).inner_text(); ok(row.count('1/1')==2,'rekap peserta: lari 1/1, jalan 1/1 → '+row.replace('\t',' | ')[:120])
    pa.click('tr.rkr:has-text("%s")'%mX['n']); pa.wait_for_timeout(400)
    dt=pa.locator('.aybox:has(h3)').last.inner_text(); ok('Plank' not in dt and 'lari 2,1 km' in dt and 'jalan 1,2 km' in dt,'rincian harian tanpa plank/squat, jenis jalan/lari tampil')
    with pa.expect_download() as dl: pa.click('[data-a=rk-x]')
    f=dl.value; f.save_as('/tmp/rk31.xlsx'); z=zipfile.ZipFile('/tmp/rk31.xlsx'); wb=z.read('xl/workbook.xml').decode()
    names=re.findall(r'name="([^"]+)"',wb); ok('Fisik pekanan' in names,'lembar Excel: '+', '.join(names))
    ss=z.read('xl/sharedStrings.xml').decode() if 'xl/sharedStrings.xml' in z.namelist() else ''.join(z.read(n).decode() for n in z.namelist() if n.startswith('xl/worksheets/'))
    ok('Pekan lari 2 km tercapai' in ss and 'Total plank' not in ss and 'Squat' not in ss,'kolom Excel diperbarui')
    c.close()
    # ---------- D. terjemah Al-Qur'an tidak lagi berbingkai ----------
    c,pg=ctxp(NOW); pg.goto('http://localhost:8790/index.html'); pg.wait_for_timeout(1000)
    pg.click('[data-a=ibadah]'); pg.wait_for_timeout(600)
    if pg.locator('[data-t=tab][data-v=quran], [data-tab=quran]').count(): pg.locator('[data-t=tab][data-v=quran], [data-tab=quran]').first.click()
    else: pg.click('button:has-text("Al-Qur")')
    pg.wait_for_timeout(600); pg.locator('[data-t=qs][data-s="1"]').first.click(); pg.wait_for_selector('#qa-1 .tj',timeout=8000)
    bw=pg.locator('#qa-1 .tj').evaluate('e=>getComputedStyle(e).borderTopWidth+"/"+getComputedStyle(e).display')
    ok(bw.startswith('0px') and 'grid' not in bw,'terjemah tanpa bingkai/grid ('+bw+')')
    c.close(); b.close()
    print('error konsol:',errs[:5]); ok(not errs,'tidak ada error JS')
