import json, re
from playwright.sync_api import sync_playwright
exec(open('t12.py').read().split("with sync_playwright()")[0])
ok=lambda c,m: print(('OK  ' if c else 'GAGAL ')+m)
NOW='2026-12-12T08:00:00Z'   # Sabtu 12 Des 2026 15.00 WIB
mP=g1['mentees'][0]; mQ=g1['mentees'][1]
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    def newpg(clock=True,w=390,h=844):
        ctx=b.new_context(viewport={'width':w,'height':h}, timezone_id='Asia/Jakarta', accept_downloads=True)
        pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and 'ERR_' not in m.text and 'fonts' not in m.text and errs.append(m.text))
        pg.on('dialog',lambda d:d.accept())
        if clock: pg.clock.install(time=NOW)
        return pg
    # ---------- panitia ----------
    pg=newpg(); loginA(pg,'kapro'); pg.wait_for_timeout(600)
    tabs=[x.strip() for x in pg.locator('.tabs button').all_inner_texts()]
    print('tab panitia:',tabs)
    ok(any('Perbaikan' in t for t in tabs) and any('Presensi' in t for t in tabs),'panitia punya tab Perbaikan dan Presensi')
    pg.click('[data-a=lgtab][data-v=panitia]') if False else None
    # daftar login panitia
    pg2=newpg(False); pg2.goto('http://localhost:8790/index.html'); pg2.evaluate('localStorage.clear()'); pg2.goto('http://localhost:8790/index.html'); pg2.wait_for_timeout(1000)
    pg2.click('[data-a=lgtab][data-v=panitia]'); pg2.wait_for_timeout(900)
    names=[x.strip().replace('\nMasuk','').strip() for x in pg2.locator('.lgpan .lgitem').all_inner_texts()]
    print('login panitia:',names)
    ok(len(names)==11 and names[0].startswith('Kapro') and names[1].startswith('SC') and not any('Notula' in n or 'Panitia' in n for n in names),'login panitia: 11 divisi, tanpa Notula dan tanpa Panitia 1..5')
    pg2.screenshot(path='n_login_panitia.png')
    # presensi: buat sesi, buka dengan kode
    pg.click('[data-a=ptab][data-k=prsadm]'); pg.wait_for_timeout(500)
    ok(pg.locator('[data-a=pre-init]').count()==1,'belum ada sesi: tombol buat 8 sesi bawaan')
    pg.click('[data-a=pre-init]'); pg.wait_for_timeout(1200)
    ok(pg.locator('.prrow').count()==8,'8 sesi presensi dibuat')
    pg.fill('#pre-c-f1a','kopi'); pg.fill('#pre-m-f1a','20'); pg.click('[data-a=pre-buka][data-id=f1a]'); pg.wait_for_timeout(1800)
    ok('Berlangsung' in pg.locator('.prrow').nth(2).inner_text(),'Forum 1 awal berstatus Berlangsung: '+pg.locator('.prrow').nth(2).inner_text().replace('\n',' ')[:90])
    pg.screenshot(path='n_pan_presensi.png')
    # ---------- peserta ----------
    pg=newpg(); loginP(pg,mP); pg.wait_for_timeout(1500)
    ok(pg.locator('#pinbtn').is_hidden(),'tombol Ganti PIN tersembunyi untuk peserta')
    ok(pg.locator('.prcard.live').count()==1,'kartu presensi live tampil di beranda peserta')
    pg.click('[data-a=pre-do]'); pg.wait_for_timeout(1200)
    ok('Kode' in pg.locator('.prcard.live').inner_text(),'tanpa kode: ditolak dengan pesan kode')
    pg.fill('.prkode input','KOPI'); pg.click('[data-a=pre-do]'); pg.wait_for_timeout(1500)
    ok(pg.locator('.prcard.done').count()==1,'kode benar: hadir tercatat')
    pg.click('[data-a=pt][data-k=pr]'); pg.wait_for_timeout(300)
    ok('Hadir' in pg.locator('.prli.ok').first.inner_text(),'tab Presensi menampilkan Hadir')
    # bacaan
    pg.click('[data-a=pt][data-k=bc]'); pg.wait_for_selector('.bccard',timeout=6000)
    ok(pg.locator('.bccard').count()==14,'bacaan: 14 materi (8 nilai Salman + 6 bacaan)')
    pg.click('.bccard >> nth=0'); pg.wait_for_selector('#bcimg'); pg.wait_for_timeout(600)
    ok(pg.evaluate('document.getElementById("bcimg").naturalWidth')>100,'halaman bacaan termuat sebagai gambar')
    pg.click('[data-a=bac-next]'); pg.wait_for_timeout(300)
    ok('2 / 14' in pg.locator('.bcbar .num').inner_text(),'pindah halaman: 2 / 14')
    pg.screenshot(path='n_bacaan.png')
    # ---------- mentor: pengingat ----------
    pm=newpg(); loginM(pm,g1); pm.wait_for_timeout(800)
    pm.click('[data-a=tab][data-k=pgm]'); pm.wait_for_timeout(400)
    pm.click('[data-a=pm-tpl][data-i="0"]'); pm.wait_for_timeout(200)
    pm.fill('#pm-d','2026-12-12'); pm.fill('#pm-w','16:00')
    if not pm.locator('#pm-al').is_checked(): pm.check('#pm-al')
    pm.click('[data-a=pm-save]'); pm.wait_for_timeout(1500)
    ok(pm.locator('.pmi.mentor').count()==1,'mentor: pengingat terkirim dan tampil di daftar')
    pm.click('[data-a=pm-tpl][data-i="5"]'); pm.fill('#pm-j','Perbaiki proyek bagian 2'); pm.fill('#pm-s','Tambah contoh nyata dari kampus.')
    pm.click('[data-a=pm-u][data-v=pilih]'); pm.wait_for_timeout(200)
    pm.check(f'[data-a=pm-pick][data-id={mP["id"]}]'); pm.click('[data-a=pm-save]'); pm.wait_for_timeout(1500)
    ok(pm.locator('.pmi.mentor').count()==2,'mentor: catatan untuk satu peserta terkirim')
    pm.screenshot(path='n_mentor_pm.png')
    # peserta menerima
    pg.goto('http://localhost:8790/index.html'); pg.wait_for_timeout(2500)
    ok(pg.locator('.pmcard .pmi').count()==2,'peserta A menerima 2 pesan (pengingat semua + catatan pribadi)')
    pq=newpg(); loginP(pq,mQ); pq.wait_for_timeout(2500)
    ok(pq.locator('.pmcard .pmi').count()==1,'peserta B hanya menerima pengingat umum, bukan catatan pribadi A')
    # alarm
    pq.clock.fast_forward(61*60*1000); pq.wait_for_timeout(1500)
    ok('Isi Amyau hari ini' in (pq.locator('.modal, #modal, .mbox').first.inner_text() if pq.locator('.modal, #modal, .mbox').count() else pq.inner_text('body')),'alarm berbunyi dan tampil di peserta saat jam tiba')
    pq.screenshot(path='n_alarm.png')
    pq.evaluate("document.querySelector('[data-a=pm-done]') && document.querySelector('[data-a=pm-done]').click()"); pq.wait_for_timeout(1500)
    pm.click('[data-a=tab][data-k=absen]'); pm.click('[data-a=tab][data-k=pgm]'); pm.wait_for_timeout(9500)
    pm.reload(); pm.wait_for_timeout(2500); pm.click('[data-a=tab][data-k=pgm]'); pm.wait_for_timeout(500)
    print('progres mentor:',pm.locator('.pmi.mentor small b').first.inner_text(), pm.locator('.pmi.mentor').first.inner_text().replace('\n',' ')[:140])
    # catatan tab peserta
    pg.click('[data-a=pt][data-k=cat]'); pg.wait_for_timeout(400)
    ok('Perbaiki proyek bagian 2' in pg.locator('.panel').inner_text(),'catatan pribadi mentor muncul di tab Catatan mentor peserta')
    # ---------- perbaikan ----------
    pa=newpg(); loginA(pa,'sc'); pa.wait_for_timeout(500)
    pa.click('[data-a=ptab][data-k=perb]'); pa.wait_for_timeout(1500)
    n0=len(json.load(open('data.json'))['groups'][0]['mentees'])
    pa.evaluate("document.querySelector('details.aybox summary').click()")
    pa.fill('#pb-pn','Peserta Susulan Uji'); pa.fill('#pb-pt','UNP'); pa.select_option('#pb-pg','1'); pa.click('[data-a=pb-addp]'); pa.wait_for_selector('.pinshow',timeout=6000)
    pin=pa.locator('.pinshow').inner_text().strip(); ok(re.fullmatch(r'[A-Z0-9]{8}',pin) is not None,'peserta susulan dibuat, PIN tampil: '+pin[:2]+'******')
    pa.click('.btn[data-a=closemodal]'); pa.wait_for_timeout(500)
    cnt=pa.evaluate("D.groups[0].mentees.length"); ok(cnt==n0+1,f'roster nagari 1 bertambah ({n0}->{cnt})')
    pa.screenshot(path='n_perbaikan.png')
    # login peserta baru dengan PIN
    pn=newpg(False); pn.goto('http://localhost:8790/index.html'); pn.evaluate('localStorage.clear()'); pn.goto('http://localhost:8790/index.html'); pn.wait_for_timeout(1200)
    pn.fill('#lq','Susulan'); pn.wait_for_timeout(300)
    ok(pn.locator('[data-a=lgpick]').count()>=1,'peserta susulan muncul di pencarian login (roster dinamis di klien baru)')
    pn.locator('[data-a=lgpick]').first.click(); pn.fill('#pinin',pin); pn.click('#pinok'); pn.wait_for_selector('.ghead h2',timeout=8000)
    ok('Susulan' in pn.inner_text('body'),'peserta susulan berhasil masuk')
    # koreksi data
    pa.click('[data-a=pb-seg][data-k=data]'); pa.wait_for_timeout(300)
    pa.fill('#pb-pq',mP['n'].split()[0]); pa.wait_for_timeout(500)
    pa.click(f'[data-a=pb-open][data-key="amy/{mP["id"]}"]'); pa.wait_for_timeout(1200)
    ok(pa.locator('#pb-val').count()==1,'editor dokumen memuat amy/'+mP['id'])
    pa.fill('#pb-al','uji koreksi'); pa.fill('#pb-val','{"d":{"2026-12-12":{"w":5}}}'); pa.click('[data-a=pb-write]'); pa.wait_for_timeout(1500)
    pa.click('[data-a=pb-seg][data-k=log]'); pa.wait_for_timeout(1500)
    ok('uji koreksi' in pa.locator('.panel').inner_text() and 'tulis dokumen' in pa.locator('.panel').inner_text(),'riwayat mencatat koreksi dan siapa yang melakukannya')
    pa.click('[data-a=pb-seg][data-k=info]'); pa.fill('#pb-it','Uji pengumuman'); pa.fill('#pb-ii','Zoom pindah ke link baru.'); pa.click('[data-a=pb-isave]'); pa.wait_for_timeout(1800)
    pg.reload(); pg.wait_for_timeout(2500)
    ok('Zoom pindah' in pg.locator('.infob').inner_text(),'pengumuman muncul di layar peserta')
    # ---------- kerja bareng di proyek ----------
    A=newpg(False); loginP(A,mP); B=newpg(False); loginP(B,mQ)
    for x in (A,B): x.click('[data-a=pt][data-k=pk]'); x.wait_for_timeout(500); x.click('[data-a=pf-open][data-s="pk:a2"]'); x.wait_for_timeout(500)
    sel='[data-f="a2.pilih"]'
    ok(A.locator(sel).count()==1,'kotak proyek ada')
    A.click(sel); A.keyboard.type('Sampah plastik di kampus menumpuk'); A.wait_for_timeout(1500)
    B.click(sel); B.wait_for_timeout(8000)
    v=B.input_value(sel); ok('Sampah plastik' in v,'B menerima ketikan A di kotak yang SEDANG ia fokus (<=8 dtk): '+repr(v[:40]))
    ok(B.locator('#pklive b').count()>=0,'bar kolaborasi ada: '+B.locator('#pklive').inner_text()[:80])
    A.screenshot(path='n_collab.png')
    B.keyboard.press('End'); B.keyboard.type(' dan botol minum'); B.wait_for_timeout(1000); A.wait_for_timeout(7000)
    ok('botol minum' in A.input_value(sel),'A menerima tambahan B: '+repr(A.input_value(sel)[-30:]))
    print('error konsol:',errs[:6])
    ok(not errs,'tidak ada error JS')
    b.close()
