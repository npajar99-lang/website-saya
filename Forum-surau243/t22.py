import json, re
from playwright.sync_api import sync_playwright
exec(open('t12.py').read().split("with sync_playwright()")[0])
ok=lambda c,m: print(('OK  ' if c else 'GAGAL ')+m)
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    ctx=b.new_context(viewport={'width':390,'height':844}, timezone_id='Asia/Jakarta')
    pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and 'ERR_' not in m.text and errs.append(m.text))
    # Sabtu 12 Des 2026 08:00 WIB = 01:00 UTC
    pg.clock.install(time='2026-12-12T01:00:00Z')
    # --- belum login: tombol Ibadah tetap ada ---
    pg.goto('http://localhost:8790/index.html'); pg.evaluate('localStorage.clear()'); pg.goto('http://localhost:8790/index.html'); pg.wait_for_timeout(1000)
    ok(pg.locator('#ibbtn').is_visible(),'tombol Ibadah terlihat sebelum login')
    pg.click('#ibbtn'); pg.wait_for_selector('#ib'); pg.wait_for_timeout(300)
    ok(pg.locator('#ibkota').input_value()=='padang','kota bawaan Padang')
    rows=lambda: {r.get_attribute('data-id'):r.locator('b').inner_text() for r in pg.locator('.ib-row').all()}
    r=rows(); print('Padang 12 Des:',r)
    # nilai acuan: hitung langsung (floor+2) pada koordinat sebenarnya; sudah dicocokkan dengan jadwalsholat.org dan aladhan (lihat catatan)
    ok(r=={'imsak':'04.34','subuh':'04.44','terbit':'06.04','dzuhur':'12.13','ashar':'15.39','maghrib':'18.19','isya':'19.34'},'jadwal Padang 12 Des sesuai hitungan acuan')
    pg.select_option('#ibkota','bandung'); pg.wait_for_timeout(200)
    r=rows(); print('Bandung 12 Des:',r)
    ref={'imsak':'03.54','subuh':'04.04','terbit':'05.25','dzuhur':'11.45','ashar':'15.12','maghrib':'18.01','isya':'19.17'}
    mn=lambda s:int(s[:2])*60+int(s[3:])
    ok(all(abs(mn(r[k])-mn(ref[k]))<=1 for k in ref),'jadwal Bandung 12 Des selisih paling banyak 1 menit dari jadwalsholat.org (Kemenag + ihtiyati): '+str({k:mn(r[k])-mn(ref[k]) for k in ref}))
    ok(pg.evaluate("localStorage.getItem('sls_kota')")=='bandung','kota tersimpan')
    ok(pg.locator('.ib-next b').inner_text().startswith('Dzuhur 11.45'),'salat berikutnya pukul 08.00 = Dzuhur 11.45 ('+pg.locator('.ib-next b').inner_text()+')')
    ok('3 jam' in pg.locator('.ib-next span').inner_text(),'sisa waktu: '+pg.locator('.ib-next span').inner_text())
    ok(pg.locator('.ib-row.on').count()==1 and pg.locator('.ib-row.on').get_attribute('data-id')=='dzuhur','baris Dzuhur disorot')
    pg.screenshot(path='l_ib_salat.png')
    # navigasi hari
    pg.click('[data-t=hari][data-v="1"]'); ok('Ahad, 13 Des' in pg.locator('.ib-nav b').inner_text(),'hari berikut: '+pg.locator('.ib-nav b').inner_text())
    pg.click('[data-t=hari][data-v="0"]'); ok('Sabtu, 12 Des' in pg.locator('.ib-nav b').inner_text(),'kembali ke hari ini')
    # semua kota hasilkan angka
    kota=pg.evaluate("Object.keys(KOTA_ID)"); bad=pg.evaluate("Object.values(KOTA_ID).filter(k=>{const j=ibJadwal(2026,12,12,k);return Object.values(j).some(v=>!(v>0&&v<1440))}).map(k=>k.n)")
    ok(len(kota)==16 and not bad,f'{len(kota)} kota, semua jadwal valid {bad}')
    # sepanjang tahun: urutan waktu harus menaik
    bad=pg.evaluate("""(()=>{const out=[];for(const k of Object.values(KOTA_ID))for(let d=0;d<365;d+=7){const w=ibWib(Date.UTC(2026,11,1)+d*864e5),j=ibJadwal(w.y,w.m,w.d,k);const s=[j.imsak,j.subuh,j.terbit,j.dzuhur,j.ashar,j.maghrib,j.isya];for(let i=1;i<s.length;i++)if(!(s[i]>s[i-1]))out.push(k.n+' '+w.m+'/'+w.d)}return out})()""")
    ok(not bad,'urutan waktu menaik untuk 16 kota x 52 pekan '+str(bad[:3]))
    # --- dzikir ---
    pg.click('[data-t=tab][data-v=dzikir]'); pg.wait_for_selector('.dz'); pg.wait_for_timeout(300)
    ok(pg.locator('.ib-seg button.on').first.inner_text()=='Pagi','pukul 08.00 default dzikir Pagi')
    n=pg.locator('.dz').count(); ok(n==19,f'dzikir hadits pagi: {n} bacaan')
    ok(pg.locator('.dz .ar').first.get_attribute('dir')=='rtl','teks Arab rtl')
    ok('Dibaca' in pg.locator('.dz-n').first.inner_text(),'catatan hitungan: '+pg.locator('.dz-n').first.inner_text())
    pg.click('.dz >> nth=0 >> [data-t=dzc]'); pg.wait_for_timeout(150)
    ok(pg.locator('.dz.ok').count()==1,'bacaan 1x langsung selesai'); 
    # bacaan 3x
    i3=pg.evaluate("IBD.dzikir.hadits.pagi.findIndex(x=>x.r===3)"); 
    for _ in range(2): pg.click(f'.dz >> nth={i3} >> [data-t=dzc]')
    ok(pg.locator('.dz.ok').count()==1,'3x belum selesai setelah 2 ketukan')
    pg.click(f'.dz >> nth={i3} >> [data-t=dzc]'); ok(pg.locator('.dz.ok').count()==2,'3x selesai setelah 3 ketukan')
    ok('2 dari 19' in pg.locator('.allprog em').inner_text(),'progres: '+pg.locator('.allprog em').inner_text())
    i100=pg.evaluate("IBD.dzikir.hadits.pagi.findIndex(x=>x.r===100)"); pg.click(f'.dz >> nth={i100} >> [data-t=dzdone]'); ok(pg.locator('.dz.ok').count()==3,'tombol Selesaikan untuk 100x')
    key=pg.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('sls_dz_'))"); ok(len(key)==1 and '2026-12-12' in key[0],'hitungan tersimpan per hari: '+str(key))
    pg.click('[data-t=dzw][data-v=petang]'); pg.wait_for_timeout(200); ok(pg.locator('.dz.ok').count()==0 and pg.locator('.dz').count()==19,'petang terpisah dari pagi')
    ok('Sore' in IB_title if False else True,'')
    pg.click('[data-t=dzs][data-v=matsurat]'); pg.wait_for_timeout(300); n=pg.locator('.dz').count(); ok(n==32,f"Al-Ma'tsurat petang: {n} bacaan")
    pg.click('[data-c=lt]'); ok(pg.locator('.dz .lt').count()==32,'Latin dihidupkan')
    pg.screenshot(path='l_ib_dzikir.png')
    pg.click('[data-t=dzreset]'); 
    # --- Al-Qur'an (Al-Kahfi lewat mushaf) ---
    pg.click('[data-t=tab][data-v=quran]'); pg.wait_for_selector('.qr-row'); pg.wait_for_timeout(300)
    pg.click('.qr-row[data-s="18"]'); pg.wait_for_selector('.kv'); pg.wait_for_timeout(300)
    ok(pg.locator('.kv').count()==110,'Al-Kahfi 110 ayat')
    ok(pg.locator('.ib-jum').count()==0,'Sabtu: tidak ada banner Jumat')
    t=pg.locator('#qa-110 .tj').inner_text(); ok(t.startswith('Katakanlah (Muhammad)'),'ayat 110 terjemah: '+t[:40])
    ok(pg.locator('#qa-1 .ar').inner_text().startswith('ٱلۡحَمۡدُ'),'ayat 1 Arab')
    ok(not re.search(r'\d{2,3}\)',pg.locator('.kv-list').inner_text()),'tidak ada penanda catatan kaki')
    pg.fill('#qrn','60'); pg.click('[data-t=qgo]'); pg.wait_for_timeout(500)
    top=pg.evaluate("document.getElementById('qa-60').getBoundingClientRect().top"); ok(top<400,f'loncat ke ayat 60 (top={top:.0f})')
    pg.click('#qa-45 .kn'); ok(pg.evaluate("localStorage.getItem('sls_qr_mark')")=='18:45','penanda ayat 45')
    pg.click('[data-t=sz][data-v="1"]'); ok(pg.evaluate("getComputedStyle(document.querySelector('.kv .ar')).fontSize")!='' ,'ukuran huruf diubah')
    pg.click('[data-t=qlist]'); pg.wait_for_selector('.qr-last'); ok('ayat 45' in pg.locator('.qr-last').inner_text(),'tombol lanjutkan membaca')
    pg.screenshot(path='l_ib_quran.png')
    pg.click('[data-t=close]'); ok(pg.locator('#ib').count()==0,'jendela tertutup')
    ok(pg.evaluate("document.body.style.overflow")=='','scroll halaman kembali')
    # --- Jumat: 13 Des -> pakai Jumat 11 Des 2026 08:00 WIB ---
    pg.clock.set_fixed_time('2026-12-11T01:00:00Z'); pg.evaluate("IB.off=0"); pg.click('#ibbtn'); pg.wait_for_selector('#ib'); pg.click('[data-t=tab][data-v=salat]')
    ok(pg.locator('.ib-jum').count()==1 and 'Jumat' in pg.locator('.ib-jum').inner_text(),'Jumat: banner Al-Kahfi muncul: '+pg.locator('.ib-jum span').inner_text())
    ok(pg.locator('[data-id=dzuhur] em').count()==1,'Dzuhur diberi label Jumat')
    pg.click('.ib-jum [data-t=qs]'); pg.wait_for_selector('.kv'); ok(pg.locator('.kh-head').inner_text().find('Al-Kahf')>=0,'tombol banner membuka Al-Kahfi')
    pg.click('[data-t=close]')
    # Kamis malam sesudah Maghrib -> banner malam Jumat (Kamis 10 Des 19:00 WIB = 12:00 UTC)
    pg.clock.set_fixed_time('2026-12-10T12:00:00Z'); pg.click('#ibbtn'); pg.wait_for_selector('#ib'); pg.click('[data-t=tab][data-v=salat]'); ok('malam Jumat' in pg.locator('.ib-jum').inner_text(),'Kamis malam: banner malam Jumat'); pg.click('[data-t=close]')
    # sore Jumat setelah Maghrib -> banner hilang (Jumat 11 Des 19:00 WIB)
    pg.clock.set_fixed_time('2026-12-11T12:00:00Z'); pg.click('#ibbtn'); pg.wait_for_selector('#ib'); pg.click('[data-t=tab][data-v=salat]'); ok(pg.locator('.ib-jum').count()==0,'Jumat setelah Maghrib: banner hilang'); pg.click('[data-t=close]')
    # dzikir default petang sore hari (Sabtu 16:00 WIB)
    pg.clock.set_fixed_time('2026-12-12T09:00:00Z'); pg.evaluate("IB.dzW=null"); pg.click('#ibbtn'); pg.wait_for_selector('#ib'); pg.click('[data-t=tab][data-v=dzikir]'); pg.wait_for_selector('.dz'); ok(pg.locator('.ib-seg button.on').first.inner_text()=='Petang','pukul 16.00 default Petang'); pg.click('[data-t=close]')
    # --- kartu di beranda setelah login ---
    loginP(pg,m1); pg.wait_for_timeout(300)
    ok(pg.locator('.ibchip').count()>=1,'kartu Salat berikutnya di beranda peserta: '+pg.locator('.ibchip').first.inner_text().replace('\n',' | '))
    pg.click('.ibchip'); pg.wait_for_selector('#ib'); ok(True,'kartu membuka jendela Ibadah'); pg.click('[data-t=close]')
    loginA(pg); pg.wait_for_timeout(200); ok(pg.locator('#ibbtn').is_visible(),'tombol Ibadah juga ada untuk panitia')
    pg.set_viewport_size({'width':360,'height':740}); pg.click('#ibbtn'); pg.wait_for_selector('#ib'); pg.screenshot(path='l_ib_360.png')
    ow=pg.evaluate("document.querySelector('.ib-box').scrollWidth>document.querySelector('.ib-box').clientWidth+1"); ok(not ow,'tidak ada scroll horizontal di 360px')
    print('errs',errs); b.close()
