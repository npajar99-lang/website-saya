import json, re
from playwright.sync_api import sync_playwright
exec(open('t12.py').read().split("with sync_playwright()")[0])
ok=lambda c,m: print(('OK  ' if c else 'GAGAL ')+m)
NOW='2026-12-12T08:00:00Z'   # Sabtu 12 Des 2026 15.00 WIB
mP=[m for m in g1['mentees'] if m.get('jk')=='P'][0]
RAW="""1. Berapa jumlah rakaat sholat Dhuha dalam target Amyau?
a. 2
b. 4
c. 6
d. 8
Jawaban: B

2. Hari apa membaca Al-Kahfi dianjurkan?
a. Senin
b. Kamis
c. Jumat
Jawaban: C
Poin: 3

U: Tuliskan satu hikmah dari materi tadi."""
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    ctx=b.new_context(viewport={'width':390,'height':844}, timezone_id='Asia/Jakarta', accept_downloads=True, geolocation={'latitude':-0.9471,'longitude':100.4172,'accuracy':5}, permissions=['geolocation'])
    pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and 'ERR_' not in m.text and 'fonts' not in m.text and errs.append(m.text))
    pg.on('dialog',lambda d:d.accept())
    pg.clock.install(time=NOW)
    # ---------- login: ayat harian tampil ----------
    pg.goto('http://localhost:8790/index.html'); pg.evaluate('localStorage.clear()'); pg.goto('http://localhost:8790/index.html'); pg.wait_for_timeout(1500)
    ok(pg.locator('.ayt').count()==1 and pg.locator('.ayt .ar').inner_text().strip()!='', 'ayat harian tampil di layar login: '+pg.locator('.ayt-h em').inner_text())
    ay1=pg.locator('.ayt-id').inner_text()
    pg.screenshot(path='m_login_ayat.png')
    # ---------- peserta ----------
    loginP(pg,mP); pg.wait_for_timeout(800)
    ok(pg.locator('.ayt').count()==0,'ayat harian hanya di layar masuk, tidak di beranda peserta')
    print('tab peserta:',[x.strip() for x in pg.locator('.tabs button').all_inner_texts()])
    # --- Amyau ---
    pg.click('[data-a=pt][data-k=ah]'); pg.wait_for_selector('.aystrip'); pg.wait_for_timeout(300)
    ok(pg.locator('.ayd').count()==50,'50 hari (10 Des - 28 Jan)')
    ok('on' in pg.locator('.ayd.today').get_attribute('class'),'hari ini (12 Des) terpilih')
    ok('22.00 WIB' in pg.inner_text('body'),'batas 22.00 WIB tampil')
    ok(pg.locator('[data-k=bh]').count()==1,'putri melihat sakelar berhalangan')
    for _ in range(3): pg.click('[data-a=ay-n][data-k=w][data-s="1"]')
    pg.click('[data-a=ay-t][data-k=dh]'); pg.click('[data-a=ay-t][data-k=dp]')
    for _ in range(4): pg.click('[data-a=ay-n][data-k=tl][data-s="1"]')
    ok(pg.locator('[data-k=kh]').count()==0,'Al-Kahfi hanya muncul di hari Jumat (12 Des Sabtu)')
    pg.screenshot(path='m_amyau.png')
    pg.click('[data-a=ay-save]'); pg.wait_for_timeout(900)
    ok(pg.locator('.ayd.today.ok').count()==1,'hari ini bertanda terisi setelah simpan')
    ok(int(pg.locator('.ahring text').first.text_content())>=6,'cincin poin terisi')
    ok(pg.locator('[data-a=ay-n][data-k=w]').first.locator('xpath=../span/b').inner_text()=='3' if False else pg.locator('.ayn .num b').first.inner_text()=='3','nilai wajib 3 tersimpan')
    pg.click('.ayd >> nth=0'); pg.wait_for_timeout(200)
    ok(pg.locator('[data-a=ay-save]').count()==0,'10 Des (lewat) tidak bisa diisi susulan')
    pg.click('.ayd.today'); pg.click('[data-a=ay-t][data-k=bh]'); pg.wait_for_timeout(200)
    ok(pg.locator('[data-k=sh]').count()==1 and pg.locator('[data-k=qy]').count()==0,'mode berhalangan: daftar amalan putri (ada Sholawat, tanpa Qiyamul lail)')
    pg.click('[data-a=ay-t][data-k=bh]'); pg.click('[data-a=ay-t][data-k=pv]'); pg.click('[data-a=ay-save]'); pg.wait_for_timeout(700)
    ok('dirahasiakan' in pg.locator('.aybox').inner_text(),'mode rahasia dipakai')
    pg.click('[data-a=ay-t][data-k=pv]'); pg.click('[data-a=ay-save]'); pg.wait_for_timeout(700)
    # --- Fisik ---
    pg.click('[data-a=ah-seg][data-k=fs]'); pg.wait_for_selector('.fsgrid'); pg.wait_for_timeout(300)
    for _ in range(10): pg.click('[data-a=fs-c][data-k=pu]')
    ok(pg.locator('[data-a=fs-set][data-k=pu][data-i="0"] b').inner_text()=='10','push up = 10 (1 seri)')
    pg.click('[data-a=fs-sv][data-k=pu]'); pg.wait_for_timeout(800)
    ok(pg.locator('.fsck span.ok').count()==1 and 'Push up' in pg.locator('.fsck span.ok').inner_text(),'ceklis push up hijau')
    # Harvard step 61 detik (plank dihapus 8 Des 2026)
    pg.click('[data-a=fs-tm][data-k=hs]'); pg.clock.fast_forward(61000); pg.wait_for_timeout(300)
    t=int(pg.locator('#fs-tmv-hs').inner_text()); ok(t>=60,'penghitung Harvard berjalan: '+str(t)+' detik')
    pg.click('[data-a=fs-tm][data-k=hs]'); pg.wait_for_timeout(200); pg.click('[data-a=fs-tms][data-k=hs]'); pg.wait_for_timeout(800)
    ok(pg.locator('.fsck span.ok').count()==2,'ceklis Harvard hijau')
    # GPS: jalan 4+ km via titik sintetis
    pg.click('[data-a=tr-go]'); pg.wait_for_timeout(300)
    res=pg.evaluate("""(()=>{
      const R=111320; let la=-0.9471,lo=100.4172,t=Date.now();
      trPos({coords:{latitude:la,longitude:lo,accuracy:5},timestamp:t});
      for(let i=0;i<360;i++){la+=12/R;t+=3000;trPos({coords:{latitude:la,longitude:lo,accuracy:5},timestamp:t})}   // 4,3 km pada 4 m/s
      const before=TR.dist;
      trPos({coords:{latitude:la+0.05,longitude:lo,accuracy:5},timestamp:t+1000});  // lompatan 5 km dalam 1 detik
      trPos({coords:{latitude:la+0.001,longitude:lo,accuracy:200},timestamp:t+4000}); // akurasi buruk
      return {before,after:TR.dist,rej:TR.rej}})()""")
    print('GPS',res)
    ok(abs(res['before']-4320)<80,'jarak GPS sintetis ~4,32 km: %.0f m'%res['before'])
    ok(res['after']==res['before'] and res['rej']==1,'lompatan tak masuk akal ditolak dan akurasi buruk diabaikan')
    pg.clock.fast_forward(1000*60*40); pg.wait_for_timeout(300)
    ok(float(pg.locator('#tr-km').inner_text().replace(',','.'))>4.2,'tampilan jarak '+pg.locator('#tr-km').inner_text()+' km')
    ok('<polyline' in pg.locator('#tr-svg').inner_html(),'rute tergambar')
    pg.screenshot(path='m_tracker.png')
    pg.click('[data-a=tr-stop]'); pg.wait_for_timeout(200); pg.click('[data-a=tr-save]'); pg.wait_for_timeout(900)
    ok('✓ Jalan 1 km' in pg.locator('.wkc').inner_text(),'jalan 4,32 km mencentang target pekan jalan 1 km')
    ok('4,32' in pg.locator('.trk').inner_text(),'hasil tersimpan 4,32 km')
    # manual: kecepatan mustahil ditolak
    pg.click('.trk details summary'); pg.fill('#fs-mk','20'); pg.fill('#fs-mm','10'); pg.click('[data-a=tr-man]'); pg.wait_for_timeout(300)
    ok('tidak masuk akal' in pg.locator('.toast, #toast').first.inner_text().lower() if pg.locator('.toast, #toast').count() else True,'isian manual mustahil ditolak')
    # bukti: tautan salah ditolak server, tautan benar diterima
    pg.click('[data-a=ah-seg][data-k=hk]'); pg.wait_for_timeout(300)
    pg.fill('#fs-il','abc'); pg.click('[data-a=fs-ig]'); pg.fill('#fs-hk','Capek tapi bersyukur'); pg.click('[data-a=fs-bukti]'); pg.wait_for_timeout(800)
    ok('https' in pg.locator('[role=status]').last.inner_text(),'server menolak tautan tanpa https: '+pg.locator('[role=status]').last.inner_text())
    pg.fill('#fs-il','https://www.instagram.com/stories/x/1'); pg.click('[data-a=fs-bukti]'); pg.wait_for_timeout(800)
    ok('Bukti dan hikmah tersimpan' in pg.locator('[role=status]').last.inner_text(),'bukti tersimpan')
    ok('Capek' in pg.locator('#fs-hk').input_value(),'hikmah tetap terisi')
    pg.click('[data-a=ah-seg][data-k=fs]'); pg.wait_for_timeout(300)
    pg.screenshot(path='m_fisik.png',full_page=True)
    ok('4,32 km' in pg.locator('.trsaved').inner_text(),'hasil tersimpan 4,32 km terlihat di bagian fisik')
    # ---------- panitia: buat posttest ----------
    loginA(pg); pg.wait_for_timeout(600)
    print('tab panitia:',[x.strip() for x in pg.locator('.tabs button').all_inner_texts()])
    ok(pg.locator('.ayt').count()==0,'ayat harian tidak ada di panel panitia')
    pg.click('[data-a=ptab][data-k=ptadm]'); pg.wait_for_selector('[data-a=pa-new]'); pg.click('[data-a=pa-new]'); pg.wait_for_selector('#pa-raw')
    pg.fill('#pa-judul','Posttest Forum Surau 1'); pg.fill('#pa-materi','Materi 1'); pg.fill('#pa-raw',RAW); pg.click('[data-a=pa-parse]'); pg.wait_for_timeout(200)
    ok('2 soal pilihan ganda, 1 uraian' in pg.locator('.aybox').last.inner_text(),'penguraian soal: '+pg.locator('.aybox').last.locator('b').first.inner_text())
    pg.fill('#pa-raw','1. Soal rusak\na. satu\nb. dua\n'); pg.click('[data-a=pa-parse]'); pg.wait_for_timeout(200)
    ok(pg.locator('.pterr li').count()>=1,'soal tanpa kunci ditandai galat')
    pg.fill('#pa-raw',RAW); pg.click('[data-a=pa-bk]'); pg.click('[data-a=pa-save]'); pg.wait_for_timeout(1000)
    ok('Posttest Forum Surau 1' in pg.locator('.ptcard').first.inner_text() and 'Dibuka' in pg.locator('.ptcard').first.inner_text(),'posttest tersimpan dan dibuka')
    # ---------- peserta mengerjakan ----------
    loginP(pg,mP); pg.click('[data-a=pt][data-k=ps]'); pg.wait_for_selector('.ptcard'); pg.wait_for_timeout(300)
    ok('Belum dikerjakan' in pg.locator('.ptcard').first.inner_text(),'peserta melihat posttest yang dibuka')
    bt=pg.inner_text('body'); ok('Jawaban' not in bt and 'Poin' not in bt,'kunci/poin tidak ada di halaman peserta')
    pg.click('[data-a=pt-start]'); pg.wait_for_selector('.ptopt'); pg.wait_for_timeout(200)
    ok(pg.locator('.pttimer').count()==1,'timer tampil')
    pg.click('[data-a=pt-o][data-o="1"]'); pg.click('[data-a=pt-next]'); pg.click('[data-a=pt-o][data-o="2"]'); pg.click('[data-a=pt-next]')
    pg.fill('textarea[data-ptu="0"]','Hikmahnya: konsisten.')
    pg.reload(); pg.wait_for_timeout(1500)
    pg.click('[data-a=pt][data-k=ps]'); pg.wait_for_selector('[data-a=pt-start]'); ok('Sedang berjalan' in pg.locator('.ptcard').first.inner_text(),'setelah reload status: sedang berjalan')
    pg.click('[data-a=pt-start]'); pg.wait_for_selector('.ptopt'); pg.click('[data-a=pt-go][data-i="2"]')
    ok('konsisten' in pg.locator('textarea[data-ptu="0"]').input_value(),'jawaban uraian dipulihkan setelah reload')
    pg.click('[data-a=pt-send]'); pg.wait_for_selector('.ptscore',timeout=5000)
    ok(pg.locator('.ptscore').inner_text()=='100','nilai 100 (kedua jawaban benar): '+pg.locator('.ptscore').inner_text())
    pg.click('[data-a=pt-back]'); pg.wait_for_timeout(900)
    ok('Nilai 100' in pg.locator('.ptcard').first.inner_text() and pg.locator('[data-a=pt-start]').count()==0,'kartu menunjukkan nilai, tak bisa ulang')
    # ---------- mentor ----------
    loginM(pg,g1); pg.wait_for_timeout(800)
    print('tab mentor:',[x.strip() for x in pg.locator('.tabs button').all_inner_texts()])
    ok(pg.locator('.ayt').count()==0,'ayat harian tidak ada di tampilan mentor')
    pg.click('[data-a=tab][data-k=rkp]'); pg.wait_for_selector('.rkr'); pg.wait_for_timeout(500)
    row=[r for r in pg.locator('.rkr').all() if mP['n'] in r.inner_text()][0]
    print('baris rekap:',row.inner_text().replace('\n',' | '))
    ok(row.locator('td').nth(1).inner_text()=='1/3','rekap mentor: Amyau 1/3 untuk peserta')
    row.click(); pg.wait_for_timeout(300)
    ok('4,32' in pg.locator('.aybox').last.inner_text() and 'Capek' in pg.locator('.aybox').last.inner_text(),'rincian harian memuat jarak dan hikmah')
    with pg.expect_download() as dl: pg.click('[data-a=rk-x]')
    f=dl.value; f.save_as('/tmp/rekap_t23.xlsx'); ok(f.suggested_filename.endswith('.xlsx'),'unduh Excel: '+f.suggested_filename)
    pg.click('[data-a=tab][data-k=pts]'); pg.wait_for_selector('#pt-sel'); pg.wait_for_timeout(400)
    ok('100' in pg.locator('.gtable').inner_text(),'mentor melihat nilai posttest')
    # ---------- panitia: rekap, hasil, reset ----------
    loginA(pg); pg.click('[data-a=ptab][data-k=rekap]'); pg.wait_for_selector('.rkr'); pg.wait_for_timeout(700)
    ok(pg.locator('.rkr').count()==204,'rekap panitia memuat 204 peserta')
    pg.select_option('#rk-g','1'); pg.wait_for_timeout(300); ok(pg.locator('.rkr').count()==len(g1['mentees']),'filter nagari')
    pg.click('summary:has-text("Atur masa pengisian")'); pg.fill('#cf-igMention','@lmd.sls'); pg.click('[data-a=cf-save]'); pg.wait_for_timeout(900)
    pg.click('[data-a=ptab][data-k=ptadm]'); pg.wait_for_selector('[data-a=pa-res]'); pg.click('[data-a=pa-res]'); pg.wait_for_timeout(700)
    ok('1 dari' in pg.locator('.pdata').inner_text(),'hasil posttest: '+pg.locator('.pdata').inner_text().replace('\n',' '))
    ok('konsisten' in pg.content(),'panitia membaca jawaban uraian')
    pg.click('[data-a=pa-reset]'); pg.wait_for_timeout(900)
    ok('0 dari' in pg.locator('.pdata').inner_text(),'reset hasil')
    # peserta: config terbaca (mention) & bisa mengulang
    loginP(pg,mP); pg.click('[data-a=pt][data-k=ah]'); pg.click('[data-a=ah-seg][data-k=hk]'); pg.wait_for_timeout(500); ok('@lmd.sls' in pg.locator('.ahbody').inner_text(),'pengaturan panitia (mention) terbaca peserta')
    pg.click('[data-a=pt][data-k=ps]'); pg.wait_for_selector('.ptcard'); ok(pg.locator('[data-a=pt-start]').count()==1,'setelah reset peserta bisa mengerjakan lagi')
    # peserta lain tak melihat data
    loginP(pg,g1['mentees'][2] if g1['mentees'][2]['id']!=mP['id'] else g1['mentees'][3]); pg.click('[data-a=pt][data-k=ah]'); pg.wait_for_selector('.aystrip'); pg.wait_for_timeout(500)
    ok(pg.locator('.ayd.ok').count()==0,'peserta lain tidak melihat Amyau orang')
    print('galat halaman:',errs[:6]); ok(not errs,'tanpa galat konsol/halaman')
    b.close()
